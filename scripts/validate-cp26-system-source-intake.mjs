#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const exists = (f) => fs.existsSync(path.join(root, f));

function validateSchema(value, rule, at = '$') {
  const out = [];
  const types = Array.isArray(rule.type) ? rule.type : rule.type ? [rule.type] : [];
  const matches = (type) => ({
    object: value !== null && typeof value === 'object' && !Array.isArray(value),
    array: Array.isArray(value), string: typeof value === 'string',
    integer: Number.isInteger(value), number: typeof value === 'number' && Number.isFinite(value),
    boolean: typeof value === 'boolean', null: value === null
  }[type] ?? true);
  if (types.length && !types.some(matches)) return [`${at}:type`];
  if (rule.const !== undefined && JSON.stringify(value) !== JSON.stringify(rule.const)) out.push(`${at}:const`);
  if (rule.enum && !rule.enum.some(x => JSON.stringify(x) === JSON.stringify(value))) out.push(`${at}:enum`);
  if (typeof value === 'string') {
    if (rule.minLength != null && value.length < rule.minLength) out.push(`${at}:minLength`);
    if (rule.pattern && !(new RegExp(rule.pattern).test(value))) out.push(`${at}:pattern`);
  }
  if (Array.isArray(value)) {
    if (rule.minItems != null && value.length < rule.minItems) out.push(`${at}:minItems`);
    if (rule.uniqueItems && new Set(value.map(x => JSON.stringify(x))).size !== value.length) out.push(`${at}:uniqueItems`);
    if (rule.items) value.forEach((x, i) => out.push(...validateSchema(x, rule.items, `${at}[${i}]`)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of rule.required ?? []) if (!(key in value)) out.push(`${at}:missing:${key}`);
    if (rule.additionalProperties === false) for (const key of Object.keys(value)) if (!(key in (rule.properties ?? {}))) out.push(`${at}:unknown:${key}`);
    for (const [key, child] of Object.entries(rule.properties ?? {})) if (key in value) out.push(...validateSchema(value[key], child, `${at}.${key}`));
  }
  return out;
}


function deref(node, defs) {
  if (Array.isArray(node)) return node.map(x => deref(x, defs));
  if (node && typeof node === 'object') {
    if (typeof node.$ref === 'string' && node.$ref.startsWith('#/$defs/')) return deref(defs[node.$ref.slice(8)], defs);
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, deref(v, defs)]));
  }
  return node;
}

const STANCE_BY_TYPE = {
  REPOSITORY: ['OBSERVED_IMPLEMENTATION'],
  CONSUMING_APPLICATION: ['OBSERVED_IMPLEMENTATION'],
  COMPONENT_WORKBENCH: ['OBSERVED_RENDERED', 'DOCUMENTED_CLAIM'],
  DESIGN_FILE: ['INTENDED_DESIGN'],
  DOCUMENTATION: ['DOCUMENTED_CLAIM']
};
const OBSERVED_CATEGORIES = new Set(['COMPONENT_BEHAVIOR', 'THEME_WIRING', 'FONT', 'GLOBAL_STYLE', 'COMPONENT_API', 'TOKEN_VALUE']);
const NON_OBSERVED_TYPES = new Set(['DESIGN_FILE', 'DOCUMENTATION']);
const BASIS_BY_STANCE = { OBSERVED_IMPLEMENTATION: 'OBSERVED', OBSERVED_RENDERED: 'OBSERVED', INTENDED_DESIGN: 'INTENDED', DOCUMENTED_CLAIM: 'DOCUMENTED' };

function validateRecord(r) {
  const out = [];
  const sources = Array.isArray(r.sources) ? r.sources : [];
  const facts = Array.isArray(r.facts) ? r.facts : [];
  const conflicts = Array.isArray(r.conflicts) ? r.conflicts : [];
  const questions = Array.isArray(r.unresolvedQuestions) ? r.unresolvedQuestions : [];
  const authority = Array.isArray(r.authorityMap) ? r.authorityMap : [];
  const dup = (xs) => xs.filter((x, i) => xs.indexOf(x) !== i);
  for (const d of new Set(dup(sources.map(s => s.id)))) out.push(`sources:duplicate-id:${d}`);
  for (const d of new Set(dup(facts.map(s => s.id)))) out.push(`facts:duplicate-id:${d}`);
  for (const d of new Set(dup(conflicts.map(s => s.id)))) out.push(`conflicts:duplicate-id:${d}`);
  const sourceById = new Map(sources.map(s => [s.id, s]));
  const factById = new Map(facts.map(f => [f.id, f]));

  // Sources: honest status, stance that matches the source type, freshness by date.
  for (const s of sources) {
    if (!(STANCE_BY_TYPE[s.type] ?? []).includes(s.stance)) out.push(`source:stance-type-mismatch:${s.id}`);
    if (s.status === 'INSPECTED') {
      if (!s.inspectedAt) out.push(`source:inspected-at-required:${s.id}`);
      if (!s.freshness) out.push(`source:freshness-required:${s.id}`);
      if (s.unavailableReason !== undefined) out.push(`source:reason-on-inspected:${s.id}`);
    } else {
      if (!s.unavailableReason) out.push(`source:unavailable-reason-required:${s.id}`);
      if (!questions.some(q => (q.sourceIds ?? []).includes(s.id))) out.push(`source:unavailable-not-bounded:${s.id}`);
    }
  }
  const implementationDates = sources.filter(s => s.status === 'INSPECTED' && s.stance === 'OBSERVED_IMPLEMENTATION' && s.lastChangedAt).map(s => s.lastChangedAt);
  const newestImplementation = implementationDates.sort().at(-1);
  for (const s of sources) {
    if (s.status === 'INSPECTED' && NON_OBSERVED_TYPES.has(s.type) && s.lastChangedAt && newestImplementation && s.lastChangedAt < newestImplementation && s.freshness !== 'STALE') out.push(`source:stale-not-marked:${s.id}`);
  }
  const types = new Set(sources.map(s => s.type));
  for (const t of r.activation?.expectedSourceTypes ?? []) if (!types.has(t)) out.push(`coverage:expected-source-missing:${t}`);

  // Authority map: per category, never one universal hierarchy, and intent never outranks observation for observed facts.
  for (const d of new Set(dup(authority.map(a => a.category)))) out.push(`authority:duplicate-category:${d}`);
  if (authority.length >= 3 && new Set(authority.map(a => JSON.stringify(a.order))).size === 1) out.push('authority:universal-hierarchy');
  for (const a of authority) {
    if (!OBSERVED_CATEGORIES.has(a.category)) continue;
    const firstNonObserved = a.order.findIndex(t => NON_OBSERVED_TYPES.has(t));
    const lastObserved = a.order.reduce((acc, t, i) => (NON_OBSERVED_TYPES.has(t) ? acc : i), -1);
    if (firstNonObserved !== -1 && lastObserved > firstNonObserved) out.push(`authority:intent-above-observed:${a.category}`);
  }
  const authorityFor = new Map(authority.map(a => [a.category, a.order]));

  // Facts: observations only from inspected sources, basis derived from stances, conflicts recorded not overwritten.
  const conflictByFact = new Map(conflicts.map(c => [c.factId, c]));
  for (const c of conflicts) if (!factById.has(c.factId)) out.push(`conflict:unknown-fact:${c.id}:${c.factId}`);
  for (const f of facts) {
    const obs = f.observations ?? [];
    let valid = true;
    for (const o of obs) {
      const s = sourceById.get(o.sourceId);
      if (!s) { out.push(`observation:unknown-source:${f.id}:${o.sourceId}`); valid = false; }
      else if (s.status !== 'INSPECTED') { out.push(`source:uninspected-with-observations:${f.id}:${o.sourceId}`); valid = false; }
    }
    if (!valid) continue;
    const bases = new Set(obs.map(o => BASIS_BY_STANCE[sourceById.get(o.sourceId).stance]));
    const derived = bases.size > 1 ? 'MIXED' : [...bases][0];
    if (f.basis !== derived) out.push(`fact:basis-mismatch:${f.id}`);
    if (!authorityFor.has(f.category)) out.push(`authority:category-rule-missing:${f.category}`);
    const values = new Set(obs.map(o => o.value));
    const conflict = conflictByFact.get(f.id);
    if (values.size > 1 && !conflict) out.push(`fact:conflict-unrecorded:${f.id}`);
    if (values.size <= 1 && conflict) out.push(`conflict:no-disagreement:${conflict.id}`);
    if (f.resolvedValue !== undefined) {
      if (conflict && conflict.status === 'OPEN') out.push(`fact:resolved-with-open-conflict:${f.id}`);
      if (conflict && conflict.status === 'ADJUDICATED' && conflict.adjudication) {
        const auth = obs.find(o => o.sourceId === conflict.adjudication.authoritativeSourceId);
        if (auth && auth.value !== f.resolvedValue) out.push(`fact:resolved-not-from-authority:${f.id}`);
      }
      if (conflict && conflict.status === 'ACCEPTED_DIVERGENCE') out.push(`fact:resolved-with-accepted-divergence:${f.id}`);
      if (!conflict && !obs.some(o => o.value === f.resolvedValue)) out.push(`fact:resolved-not-observed:${f.id}`);
    }
    if (conflict) {
      if (conflict.status === 'ADJUDICATED') {
        const adj = conflict.adjudication;
        if (!adj) out.push(`conflict:adjudication-required:${conflict.id}`);
        else {
          const authObs = obs.find(o => o.sourceId === adj.authoritativeSourceId);
          if (!authObs) out.push(`conflict:authority-not-an-observer:${conflict.id}`);
          else {
            const order = authorityFor.get(f.category) ?? [];
            const rank = (id) => { const i = order.indexOf(sourceById.get(id).type); return i === -1 ? Infinity : i; };
            const best = Math.min(...obs.map(o => rank(o.sourceId)));
            if (rank(adj.authoritativeSourceId) > best && !adj.overridesAuthorityMap) out.push(`conflict:authority-rule-violated:${conflict.id}`);
          }
        }
      } else if (conflict.adjudication) out.push(`conflict:adjudication-on-unadjudicated:${conflict.id}`);
    }
  }
  for (const q of questions) {
    for (const id of q.sourceIds ?? []) if (!sourceById.has(id)) out.push(`question:unknown-source:${q.id}:${id}`);
    for (const id of q.factIds ?? []) if (!factById.has(id)) out.push(`question:unknown-fact:${q.id}:${id}`);
  }
  for (const c of conflicts) if (c.status === 'OPEN' && !questions.some(q => (q.factIds ?? []).includes(c.factId))) out.push(`conflict:open-not-surfaced:${c.id}`);
  return out;
}

const required = [
  'research/system-source-intake.md',
  'schemas/system-source-intake.schema.json',
  'templates/system-source-intake.json',
  'scripts/validate-cp26-system-source-intake.mjs',
  'evals/checkpoints/CP26.md',
  'evals/checkpoints/CP26/SPEC.md',
  'evals/checkpoints/CP26/EVAL.md',
  'evals/checkpoints/CP26/RESULT.md',
  'evals/checkpoints/CP26/DECISIONS.md',
  'evals/fixtures/system-source-intake/README.md',
  'evals/fixtures/system-source-intake/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const rawSchema = json('schemas/system-source-intake.schema.json');
const schema = deref(rawSchema, rawSchema.$defs ?? {});
const template = json('templates/system-source-intake.json');
if (rawSchema.$schema !== 'https://json-schema.org/draft/2020-12/schema') fail('schema:draft-2020-12-required');
for (const e of validateSchema(template, schema)) fail(`template:schema:${e}`);
for (const k of rawSchema.required ?? []) if (!(k in template)) fail(`template:missing:${k}`);
for (const e of validateRecord(template)) fail(`template:${e}`);

// Providers stay optional: the schema names semantic source types, never a vendor or integration.
const vendor = /figma|storybook|mcp|github|npm|sketch|zeroheight/i;
const walk = (node, at) => {
  if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) {
    if (vendor.test(k)) fail(`separation:provider-name-in-schema-key:${at}.${k}`);
    if (typeof v === 'string' && k === 'enum') continue;
    if (Array.isArray(v) && k === 'enum') { for (const x of v) if (typeof x === 'string' && vendor.test(x)) fail(`separation:provider-name-in-schema-enum:${at}:${x}`); continue; }
    walk(v, `${at}.${k}`);
  }
};
walk(rawSchema, '$');

const fixtureRoot = 'evals/fixtures/system-source-intake';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
for (const f of ['missing-source.json', 'stale-docs.json', 'conflicting-tokens.json', 'contradictory-component-behavior.json']) if (!valid.includes(f)) fail(`fixtures:missing-valid:${f}`);
for (const f of valid) {
  const rec = json(`${fixtureRoot}/valid/${f}`);
  for (const e of validateSchema(rec, schema)) fail(`valid:${f}:schema:${e}`);
  for (const e of validateRecord(rec)) fail(`valid:${f}:${e}`);
}
for (const f of invalid) {
  const expected = expectations.invalid?.[f];
  if (!expected) { fail(`invalid:${f}:no-expectation`); continue; }
  const rec = json(`${fixtureRoot}/invalid/${f}`);
  const found = [...validateSchema(rec, schema).map(e => `schema${e.replace(/^\$/, '')}`), ...validateRecord(rec)];
  if (!found.some(c => c.startsWith(expected))) fail(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
  if (found.length === 0) fail(`invalid:${f}:not-rejected`);
}
for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) fail(`expectations:missing-fixture:${f}`);
const declared = Object.values(expectations.invalid ?? {});
for (const c of ['source:uninspected-with-observations', 'source:unavailable-reason-required', 'source:unavailable-not-bounded', 'coverage:expected-source-missing', 'fact:conflict-unrecorded', 'conflict:no-disagreement', 'fact:resolved-with-open-conflict', 'fact:resolved-not-from-authority', 'conflict:authority-not-an-observer', 'conflict:authority-rule-violated', 'conflict:open-not-surfaced', 'authority:universal-hierarchy', 'authority:intent-above-observed', 'authority:category-rule-missing', 'source:stale-not-marked', 'fact:basis-mismatch', 'source:stance-type-mismatch', 'sources:duplicate-id', 'observation:unknown-source']) {
  if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);
}
for (const c of ['schema.activation.signals:minItems', 'schema.sources[0]:unknown:figmaFileKey']) if (!declared.includes(c)) fail(`expectations:uncovered-schema-rule:${c}`);

const guidance = read('research/system-source-intake.md');
for (const phrase of ['schemas/system-source-intake.schema.json', 'validate-cp26-system-source-intake.mjs', 'Reference Intelligence', 'optional']) if (!guidance.includes(phrase)) fail(`guidance:missing:${phrase}`);
const skill = read('SKILL.md');
if (!skill.includes('research/system-source-intake.md')) fail('skill:not-wired:research/system-source-intake.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['System Source Intake', 'CP26', 'schemas/system-source-intake.schema.json']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const program = json('schemas/design-program.schema.json');
if (!program.properties?.systemSourceIntakeId) fail('design-program:systemSourceIntakeId-missing');
if (program.required?.includes('systemSourceIntakeId')) fail('design-program:systemSourceIntakeId-must-be-optional');
const programDoc = read('core/design-program.md');
if (!programDoc.includes('systemSourceIntakeId')) fail('design-program-doc:not-wired');
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP26' && /System Source/.test(x.name))) fail('checkpoint-map:CP26-missing');
const fixtureManifest = json('evals/fixtures/manifest.json');
if (!fixtureManifest.classes?.['system-source-intake']) fail('isolation-manifest:system-source-intake-class');

finish();
function finish() {
  if (errors.length) {
    console.error('CP26_SYSTEM_SOURCE_INTAKE_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP26_SYSTEM_SOURCE_INTAKE_VALIDATION=PASS');
  console.log(`System source intake schema/template, per-fact authority, conflict, freshness, stance, availability, and provider-neutrality rules, fixtures (valid=${valid.length} invalid=${invalid.length}), and CP26 wiring verified.`);
}
