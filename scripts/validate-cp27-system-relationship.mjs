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


const semver = (v) => String(v).split('.').map(Number);
const cmp = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; };
const dups = (xs) => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))];

function validateRelationship(r, bundle) {
  const out = [];
  const anchors = r.anchors ?? [];
  const changes = r.changes ?? [];
  const by = (d) => anchors.filter(a => a.disposition === d);
  const identity = (a) => a.kind === 'IDENTITY';
  for (const d of dups(anchors.map(a => a.id))) out.push(`relationship:duplicate-anchor:${d}`);
  for (const d of dups(changes.map(a => a.id))) out.push(`relationship:duplicate-change:${d}`);
  const mutating = changes.some(c => c.kind !== 'ADD');
  const mode = r.mode;
  if (['ADOPT', 'EXTEND', 'EVOLVE', 'REPLACE'].includes(mode) && !r.systemSourceIntakeId) out.push(`relationship:intake-required:${mode}`);
  // Mode semantics and invalid combinations.
  if (mode === 'ADOPT') {
    if (changes.length) out.push('relationship:adopt-with-changes');
    if (r.isolation.productionMutation !== 'NONE') out.push('relationship:adopt-mutates-system');
    if (by('MAY_EVOLVE').length || by('MUST_NOT_INHERIT').length) out.push('relationship:adopt-with-evolve-anchors');
    if (!by('RETAIN').length) out.push('relationship:retained-anchor-required');
    if (r.consumers.affected || r.migration.required) out.push('relationship:adopt-affects-consumers');
  }
  if (mode === 'EXTEND') {
    if (!changes.length) out.push('relationship:extend-without-changes');
    if (mutating) out.push('relationship:extend-not-additive');
    if (by('MUST_NOT_INHERIT').length) out.push('relationship:extend-with-uninherited');
    if (!by('RETAIN').length) out.push('relationship:retained-anchor-required');
    if (r.consumers.affected || r.migration.required) out.push('relationship:extend-affects-consumers');
  }
  if (mode === 'EVOLVE') {
    if (!by('RETAIN').some(identity)) out.push('relationship:evolve-without-identity-anchor');
    if (!by('MAY_EVOLVE').length) out.push('relationship:evolve-without-evolving-anchor');
    if (by('MUST_NOT_INHERIT').length) out.push('relationship:evolve-with-uninherited');
    if (!changes.length) out.push('relationship:evolve-without-changes');
  }
  if (mode === 'NEW_DIRECTION') {
    if (!by('MUST_NOT_INHERIT').some(identity)) out.push('relationship:new-direction-without-uninherited-identity');
    if (by('RETAIN').some(identity)) out.push('relationship:new-direction-retains-identity');
    if (!by('RETAIN').length) out.push('relationship:new-direction-without-retained-baseline');
    if (!r.directionApprovalRef) out.push('relationship:new-direction-without-direction-approval');
    if (r.isolation.productionMutation !== 'NONE') out.push('relationship:new-direction-mutates-system');
  }
  if (mode === 'REPLACE') {
    if (!by('MUST_NOT_INHERIT').length) out.push('relationship:replace-without-uninherited');
    if (!changes.some(c => c.kind === 'REMOVE' || c.kind === 'DEPRECATE')) out.push('relationship:replace-without-retirement');
    if (!r.directionApprovalRef) out.push('relationship:replace-without-direction-approval');
  }
  if (mode === 'PARALLEL') {
    if (r.isolation.productionMutation !== 'NONE') out.push('relationship:parallel-mutates-production');
    if (!r.isolation.scope) out.push('relationship:parallel-without-scope');
    if (r.consumers.affected) out.push('relationship:parallel-affects-consumers');
    if (r.migration.required) out.push('relationship:parallel-with-migration');
    if (changes.length) out.push('relationship:parallel-with-changes');
  }
  // Consumer impact requires an explicit, approved migration plan.
  if (['EVOLVE', 'REPLACE'].includes(mode) && r.consumers.affected) {
    if (!r.migration.required) out.push('relationship:migration-required-for-consumers');
    else if (!r.migration.steps.length) out.push('relationship:migration-without-steps');
    if (r.migration.approval.status === 'NOT_REQUESTED') out.push('relationship:migration-approval-not-requested');
    if (r.status === 'DECIDED' && r.migration.approval.status !== 'APPROVED') out.push('relationship:decided-without-approved-migration');
  }
  if (r.migration.approval.status === 'APPROVED' && !r.migration.approval.ref) out.push('relationship:approval-without-ref');
  if (r.consumers.affected && !r.consumers.descriptions.length) out.push('relationship:consumers-undescribed');
  if (r.isolation.productionMutation !== 'NONE' && !r.isolation.scope) out.push('relationship:mutation-without-scope');
  // A retained anchor is not modified by the change set.
  for (const a of by('RETAIN')) if (a.targetId && changes.some(c => c.targetId === a.targetId && c.kind !== 'ADD')) out.push(`relationship:retained-target-changed:${a.id}`);
  for (const a of by('MUST_NOT_INHERIT')) if (a.targetId && by('RETAIN').some(b => b.targetId === a.targetId)) out.push(`relationship:anchor-contradiction:${a.id}`);
  // Evidence resolves against the supplied intake summary and open questions block a decision.
  const intake = bundle.intake;
  if (intake) {
    const facts = new Set((intake.facts ?? []).map(f => f.id));
    const conflicts = new Set((intake.conflicts ?? []).map(f => f.id));
    for (const e of r.decisionEvidence) {
      if (e.kind === 'INTAKE_FACT' && !facts.has(e.ref)) out.push(`relationship:evidence-unresolved:${e.id}`);
      if (e.kind === 'INTAKE_CONFLICT' && !conflicts.has(e.ref)) out.push(`relationship:evidence-unresolved:${e.id}`);
    }
    if (r.status === 'DECIDED' && (intake.unresolvedQuestions ?? []).some(q => q.blocking)) out.push('relationship:decided-with-blocking-question');
    if (r.systemSourceIntakeId && r.systemSourceIntakeId !== intake.id) out.push('relationship:intake-id-mismatch');
  } else if (r.decisionEvidence.some(e => e.kind.startsWith('INTAKE_')) && !r.systemSourceIntakeId) out.push('relationship:intake-evidence-without-intake');
  return out;
}

function validateSystem(ds, rel) {
  const out = [];
  if (rel && ds.relationshipId !== undefined && ds.relationshipId !== null && ds.relationshipId !== rel.id) out.push('system:relationship-id-mismatch');
  const tokens = ds.tokenContract?.tokens ?? [];
  const comps = ds.componentContracts ?? [];
  const pats = ds.patternContracts ?? [];
  for (const d of dups(tokens.map(t => t.id))) out.push(`token:duplicate-id:${d}`);
  for (const d of dups(comps.map(t => t.id))) out.push(`component:duplicate-id:${d}`);
  for (const d of dups(pats.map(t => t.id))) out.push(`pattern:duplicate-id:${d}`);
  const tokenById = new Map(tokens.map(t => [t.id, t]));
  const axes = ds.tokenContract?.axes ?? {};
  for (const t of tokens) {
    if (t.layer === 'PRIMITIVE') {
      if (!t.value) out.push(`token:primitive-without-value:${t.id}`);
      if (t.aliasOf) out.push(`token:primitive-alias:${t.id}`);
      if (t.variants.length) out.push(`token:primitive-variants:${t.id}`);
    } else {
      if (!t.aliasOf && !t.value) out.push(`token:semantic-without-source:${t.id}`);
      if (t.aliasOf) {
        const target = tokenById.get(t.aliasOf);
        if (!target) out.push(`token:alias-unresolved:${t.id}`);
        else if (target.category !== t.category) out.push(`token:alias-category-mismatch:${t.id}`);
      }
    }
    const seen = new Set();
    for (const v of t.variants) {
      if (!(axes[v.axis] ?? []).includes(v.value)) out.push(`token:variant-undeclared:${t.id}:${v.axis}=${v.value}`);
      const key = `${v.axis}=${v.value}`;
      if (seen.has(key)) out.push(`token:variant-duplicate:${t.id}:${key}`);
      seen.add(key);
      const target = tokenById.get(v.aliasOf);
      if (!target) out.push(`token:variant-alias-unresolved:${t.id}`);
      else if (target.category !== t.category) out.push(`token:alias-category-mismatch:${t.id}`);
    }
  }
  // Alias lineage: no cycles, and every semantic token ends at a primitive.
  for (const t of tokens) {
    const chain = new Set([t.id]);
    let cur = t;
    while (cur.aliasOf) {
      if (chain.has(cur.aliasOf)) { out.push(`token:alias-cycle:${t.id}`); break; }
      chain.add(cur.aliasOf);
      const next = tokenById.get(cur.aliasOf);
      if (!next) break;
      cur = next;
    }
  }
  const compById = new Map(comps.map(c => [c.id, c]));
  for (const c of comps) {
    if (!c.states.includes(c.defaultState)) out.push(`component:default-state-unknown:${c.id}`);
    for (const d of dups(c.states)) out.push(`component:duplicate-state:${c.id}:${d}`);
    for (const d of dups(c.variants)) out.push(`component:duplicate-variant:${c.id}:${d}`);
    if (!c.anatomy.some(a => a.required)) out.push(`component:no-required-part:${c.id}`);
    for (const t of c.tokens) {
      const tk = tokenById.get(t);
      if (!tk) out.push(`component:token-unresolved:${c.id}:${t}`);
      else if (tk.layer !== 'SEMANTIC') out.push(`component:primitive-token-used:${c.id}:${t}`);
    }
    for (const p of c.properties) {
      if (p.type === 'ENUM' && !p.values.length) out.push(`component:enum-without-values:${c.id}:${p.name}`);
      if (p.type !== 'ENUM' && p.values.length) out.push(`component:values-on-non-enum:${c.id}:${p.name}`);
    }
    for (const d of dups(c.properties.map(p => p.name))) out.push(`component:duplicate-property:${c.id}:${d}`);
    if (c.states.length > 1 && !c.accessibility.keyboard.length) out.push(`component:interactive-without-keyboard:${c.id}`);
    if (c.states.length > 1 && !c.responsive.length) out.push(`component:no-responsive-rule:${c.id}`);
  }
  const patById = new Map(pats.map(p => [p.id, p]));
  for (const p of pats) {
    for (const x of p.composition) {
      if (x.min < 0 || x.max < x.min) out.push(`pattern:bad-cardinality:${p.id}:${x.ref}`);
      if (x.refKind === 'COMPONENT' && !compById.has(x.ref)) out.push(`pattern:component-unresolved:${p.id}:${x.ref}`);
      if (x.refKind === 'PATTERN' && !patById.has(x.ref)) out.push(`pattern:pattern-unresolved:${p.id}:${x.ref}`);
    }
    if (!p.composition.some(x => x.min >= 1)) out.push(`pattern:no-required-member:${p.id}`);
    const stack = [p.id]; const seen = new Set();
    const walk = (id) => { for (const x of patById.get(id)?.composition ?? []) if (x.refKind === 'PATTERN') { if (x.ref === p.id) return true; if (!seen.has(x.ref)) { seen.add(x.ref); if (walk(x.ref)) return true; } } return false; };
    if (walk(p.id)) out.push(`pattern:cycle:${p.id}`);
    void stack;
  }
  // Version and compatibility.
  const v = ds.version;
  if (v) {
    const allIds = new Set([...tokens, ...comps, ...pats].map(x => x.id));
    if (v.previous === null) {
      if (v.change !== 'NONE' || v.removedIds.length) out.push('version:initial-with-change');
    } else {
      const c = cmp(v.current, v.previous);
      if (c < 0) out.push('version:downgrade');
      const [cm, cn] = semver(v.current), [pm, pn] = semver(v.previous);
      if (v.change === 'BREAKING' && cm <= pm) out.push('version:breaking-without-major-bump');
      if (v.change === 'ADDITIVE' && !(cm === pm && cn > pn)) out.push('version:additive-without-minor-bump');
      if (v.change === 'NONE' && (cm !== pm || cn !== pn)) out.push('version:none-with-bump');
    }
    if (v.removedIds.length && v.change !== 'BREAKING') out.push('version:removal-not-breaking');
    if (v.change === 'BREAKING' && !v.breakingChanges.length) out.push('version:breaking-without-description');
    if (v.change !== 'BREAKING' && v.breakingChanges.length) out.push('version:breaking-description-without-break');
    for (const id of v.removedIds) if (allIds.has(id)) out.push(`version:removed-still-present:${id}`);
    for (const d of v.deprecations) {
      if (!allIds.has(d.id)) out.push(`version:deprecation-unknown:${d.id}`);
      if (d.replacementId && !allIds.has(d.replacementId)) out.push(`version:deprecation-replacement-unresolved:${d.id}`);
      if (d.replacementId === d.id) out.push(`version:deprecation-self-replacement:${d.id}`);
      if (cmp(d.sinceVersion, v.current) > 0) out.push(`version:deprecation-from-future:${d.id}`);
    }
    if (rel) {
      if (['ADOPT', 'EXTEND', 'PARALLEL'].includes(rel.mode) && v.change === 'BREAKING') out.push(`version:breaking-under-${rel.mode}`);
      if (rel.mode === 'ADOPT' && v.change !== 'NONE') out.push('version:adopt-with-change');
      if (v.change === 'BREAKING' && rel.mode === 'EVOLVE' && !rel.migration.required) out.push('version:breaking-without-migration');
    }
  }
  return out;
}

function validateBundle(b, relSchema, dsSchema) {
  const out = [];
  if (b.relationship) {
    for (const e of validateSchema(b.relationship, relSchema)) out.push(`schema.relationship${e.replace(/^\$/, '')}`);
    if (!out.length) out.push(...validateRelationship(b.relationship, b));
  }
  if (b.designSystem) {
    const e = validateSchema(b.designSystem, dsSchema).map(x => `schema.designSystem${x.replace(/^\$/, '')}`);
    out.push(...e);
    if (!e.length) out.push(...validateSystem(b.designSystem, b.relationship));
  }
  return out;
}

const required = [
  'schemas/system-relationship.schema.json',
  'templates/system-relationship.json',
  'scripts/validate-cp27-system-relationship.mjs',
  'evals/checkpoints/CP27.md',
  'evals/checkpoints/CP27/SPEC.md',
  'evals/checkpoints/CP27/EVAL.md',
  'evals/checkpoints/CP27/RESULT.md',
  'evals/checkpoints/CP27/DECISIONS.md',
  'evals/fixtures/system-relationship/README.md',
  'evals/fixtures/system-relationship/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const relSchema = json('schemas/system-relationship.schema.json');
const dsSchema = json('schemas/design-system.schema.json');
const template = json('templates/system-relationship.json');
for (const e of validateSchema(template, relSchema)) fail(`template:schema:${e}`);
for (const k of relSchema.required ?? []) if (!(k in template)) fail(`template:missing:${k}`);
if (relSchema.properties.mode.enum.includes('MIGRATE')) fail('schema:migrate-is-not-a-mode');
if (JSON.stringify(relSchema.properties.mode.enum) !== JSON.stringify(['ADOPT', 'EXTEND', 'EVOLVE', 'NEW_DIRECTION', 'REPLACE', 'PARALLEL'])) fail('schema:mode-set');
if (dsSchema.additionalProperties !== false) fail('design-system-schema:additional-properties-open');
for (const k of ['identity', 'tokens', 'typography', 'motion', 'components', 'usageRules', 'antiPatterns']) if (!dsSchema.required.includes(k)) fail(`design-system-schema:legacy-required-dropped:${k}`);
for (const k of ['version', 'tokenContract', 'componentContracts', 'patternContracts', 'relationshipId']) { if (!dsSchema.properties[k]) fail(`design-system-schema:missing:${k}`); if (dsSchema.required.includes(k)) fail(`design-system-schema:must-be-optional:${k}`); }
const legacy = json('templates/design-system.json');
// The legacy template keeps its placeholder shape and is not validated against value rules here.
void legacy;

const walk = (node, at) => {
  if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) {
    if (/figma|storybook|mcp|github|npm|sketch/i.test(k)) fail(`separation:provider-name-in-schema-key:${at}.${k}`);
    walk(v, `${at}.${k}`);
  }
};
walk(relSchema, '$');

const fixtureRoot = 'evals/fixtures/system-relationship';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
for (const m of ['adopt', 'extend', 'evolve', 'new-direction', 'replace', 'parallel', 'legacy-system-only']) if (!valid.includes(`${m}.json`)) fail(`fixtures:missing-valid:${m}`);
for (const f of valid) {
  const found = validateBundle(json(`${fixtureRoot}/valid/${f}`), relSchema, dsSchema);
  for (const e of found) fail(`valid:${f}:${e}`);
}
for (const f of invalid) {
  const expected = expectations.invalid?.[f];
  if (!expected) { fail(`invalid:${f}:no-expectation`); continue; }
  const found = validateBundle(json(`${fixtureRoot}/invalid/${f}`), relSchema, dsSchema);
  if (!found.some(c => c.startsWith(expected))) fail(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
}
for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) fail(`expectations:missing-fixture:${f}`);
const declared = Object.values(expectations.invalid ?? {});
for (const c of ['relationship:adopt-with-changes', 'relationship:adopt-mutates-system', 'relationship:extend-not-additive', 'relationship:evolve-without-identity-anchor', 'relationship:migration-required-for-consumers', 'relationship:new-direction-retains-identity', 'relationship:new-direction-without-uninherited-identity', 'relationship:replace-without-retirement', 'relationship:decided-without-approved-migration', 'relationship:parallel-mutates-production', 'relationship:parallel-affects-consumers', 'relationship:retained-target-changed', 'relationship:evidence-unresolved', 'relationship:decided-with-blocking-question', 'schema.relationship.mode:enum', 'token:alias-unresolved', 'token:alias-cycle', 'token:primitive-alias', 'token:variant-undeclared', 'token:alias-category-mismatch', 'component:primitive-token-used', 'component:token-unresolved', 'component:default-state-unknown', 'component:enum-without-values', 'component:interactive-without-keyboard', 'pattern:component-unresolved', 'pattern:cycle', 'pattern:bad-cardinality', 'version:breaking-without-major-bump', 'version:removal-not-breaking', 'version:removed-still-present', 'version:breaking-under-EXTEND', 'version:deprecation-replacement-unresolved', 'schema.designSystem.tokenContract.tokens[0]:unknown']) {
  if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);
}

const guidance = read('creative/design-system.md');
for (const phrase of ['ADOPT', 'EXTEND', 'EVOLVE', 'NEW_DIRECTION', 'REPLACE', 'PARALLEL', 'MIGRATE', 'schemas/system-relationship.schema.json']) if (!guidance.includes(phrase)) fail(`guidance:missing:${phrase}`);
if (!read('capabilities/design-system.md').includes('relationship')) fail('capability-doc:not-reconciled');
if (!read('qa/design-system.md').includes('compatib')) fail('qa-doc:not-reconciled');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['System Relationship', 'CP27', 'schemas/system-relationship.schema.json']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const program = json('schemas/design-program.schema.json');
for (const k of ['systemRelationshipMode', 'systemRelationshipId']) { if (!program.properties?.[k]) fail(`design-program:${k}-missing`); if (program.required?.includes(k)) fail(`design-program:${k}-must-be-optional`); }
if (JSON.stringify(program.properties.systemRelationshipMode.enum.filter(Boolean)) !== JSON.stringify(relSchema.properties.mode.enum)) fail('design-program:mode-set-mismatch');
const cap = json('registries/capabilities.json');
void cap;
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP27')) fail('checkpoint-map:CP27-missing');
const fixtureManifest = json('evals/fixtures/manifest.json');
if (!fixtureManifest.classes?.['system-relationship']) fail('isolation-manifest:system-relationship-class');

finish();
function finish() {
  if (errors.length) {
    console.error('CP27_SYSTEM_RELATIONSHIP_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP27_SYSTEM_RELATIONSHIP_VALIDATION=PASS');
  console.log(`System relationship modes, token, component, pattern, and compatibility contracts, fixtures (valid=${valid.length} invalid=${invalid.length}), and CP27 wiring verified.`);
}
