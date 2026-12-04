#!/usr/bin/env node
// PROTOTYPE (VEP-2). Standalone validator for the Visual Expression Plan outline.
// Proposal material: not in the release payload and not wired into npm test.
// Usage:
//   node validate-vep.mjs              run every fixture and check it against expectations.json
//   node validate-vep.mjs <bundle.json> validate one {plan, context} bundle and print findings
//
// Scope: deterministic structure only. It cannot judge whether a composition is distinctive,
// whether a render shows the intended idea, or whether an effect is justified. Those stay with
// rendered inspection and independent or human review.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(fs.readFileSync(path.join(here, 'visual-expression-plan.schema.json'), 'utf8'));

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

const has = (v) => typeof v === 'string' && v.trim().length > 0;
const dupes = (list) => list.filter((x, i) => list.indexOf(x) !== i);

// context shape (declared records only; the validator never reads anything else):
//   records:    { visualWorldIds, creativeBriefIds, visualConceptIds, referenceAnalysisIds, systemRelationshipIds, screenMapIds, assetPlanIds, mediumStrategyIds }
//   sourceIds, assetIds, interactionIds, motionRefNames, evidenceIds, inspectionUnitIds: string[]
//   motionRefNames: the motionRef strings of the interaction contracts bound to this program. LIMIT: a motionRef is a name. The motion schema
//     has no id, so a matching name does not prove the name reaches a real motion record. This check is not complete.
//   handoffCriteria (optional): the handoff acceptanceCriteria strings, each written "SEC-x / ACC-y: criterion". Checked when present.
//   artifacts:  [{ id, retrieved }]   retrieved = a real artifact was returned by the workbench operation
//   taskComplexity: SIMPLE | STANDARD | COMPLEX
//   explicitBoardRequest: boolean     the user already asked for an editable board, Figma, a design library or a showcase
//   priorBoardQuestions: integer      times the board-delivery question was already asked for this task
export function validatePlan(bundle) {
  const plan = bundle.plan;
  const ctx = bundle.context ?? {};
  const rec = ctx.records ?? {};
  const schemaErrors = validateSchema(plan, schema).map(e => `schema${e.replace(/^\$/, '')}`);
  if (schemaErrors.length) return schemaErrors;
  const out = [];
  const list = (k) => ctx[k] ?? [];
  const sections = plan.sections;
  const skipped = plan.activation.status !== 'PLANNED';

  // Activation: a skipped plan is an honest record of a simple task, not a hollow plan.
  if (skipped) {
    if (sections.length) out.push('activation:skipped-with-sections');
    if (plan.ledger.length) out.push('activation:skipped-with-ledger');
    if (plan.board.status !== 'NOT_USED') out.push('activation:skipped-with-board');
  } else if (!sections.length) out.push('activation:planned-without-sections');

  // Basis ids must resolve to declared upstream records.
  const basisMap = [
    ['visualWorldId', 'visualWorldIds'], ['creativeBriefId', 'creativeBriefIds'], ['visualConceptId', 'visualConceptIds'],
    ['referenceAnalysisId', 'referenceAnalysisIds'], ['systemRelationshipId', 'systemRelationshipIds'], ['screenMapRef', 'screenMapIds'], ['assetPlanId', 'assetPlanIds'], ['mediumStrategyId', 'mediumStrategyIds']
  ];
  for (const [field, key] of basisMap) {
    const v = plan.basis[field];
    if (v !== undefined && !(rec[key] ?? []).includes(v)) out.push(`basis:unresolved:${field}`);
  }

  // Identity.
  for (const d of new Set(dupes(sections.map(s => s.id)))) out.push(`section:duplicate-id:${d}`);
  const accIds = sections.flatMap(s => (s.acceptance ?? []).map(a => a.id));
  for (const d of new Set(dupes(accIds))) out.push(`acceptance:duplicate-id:${d}`);
  const fxIds = sections.flatMap(s => (s.effects ?? []).map(a => a.id));
  for (const d of new Set(dupes(fxIds))) out.push(`effect:duplicate-id:${d}`);
  const icIds = sections.flatMap(s => (s.iconography ?? []).map(a => a.id));
  for (const d of new Set(dupes(icIds))) out.push(`iconography:duplicate-id:${d}`);
  for (const d of new Set(dupes(plan.ledger.map(l => l.id)))) out.push(`ledger:duplicate-id:${d}`);

  const sectionIds = new Set(sections.map(s => s.id));
  const checkRefs = (s, field, known, code) => {
    const refs = s[field] ?? [];
    for (const d of new Set(dupes(refs))) out.push(`ref:duplicate:${s.id}:${field}:${d}`);
    for (const r of refs) if (!known.includes(r)) out.push(`${code}:${s.id}:${r}`);
  };

  for (const s of sections) {
    checkRefs(s, 'sourceRefs', list('sourceIds'), 'ref:unresolved-source');
    checkRefs(s, 'assetRefs', list('assetIds'), 'ref:unresolved-asset');
    checkRefs(s, 'interactionRefs', list('interactionIds'), 'ref:unresolved-interaction');
    checkRefs(s, 'motionRefs', list('motionRefNames'), 'ref:unresolved-motion');
    if (s.materiality === 'MATERIAL') {
      for (const f of ['purpose', 'dominantIdea', 'compositionPattern', 'focalAnchor', 'readingPath', 'textVisualBalance', 'responsive', 'accessibility']) {
        if (!has(s[f])) out.push(`section:missing-expression:${s.id}:${f}`);
      }
      if (!s.sourceRefs.length) out.push(`section:no-source:${s.id}`);
      if (!(s.acceptance ?? []).length) out.push(`section:no-acceptance:${s.id}`);
    }
    for (const a of s.acceptance ?? []) {
      if (a.status === 'OBSERVED') {
        if (!a.evidenceRef) out.push(`acceptance:observed-without-evidence:${a.id}`);
        else if (!list('evidenceIds').includes(a.evidenceRef)) out.push(`acceptance:unresolved-evidence:${a.id}`);
      } else if (a.evidenceRef) out.push(`acceptance:${a.status.toLowerCase()}-with-evidence:${a.id}`);
    }
    for (const ic of s.iconography ?? []) {
      if (ic.role === 'SEMANTIC' && !has(ic.accessibleName)) out.push(`iconography:semantic-without-name:${ic.id}`);
      if (ic.kind === 'DIAGRAM') {
        if (ic.role === 'DECORATIVE') out.push(`iconography:decorative-diagram:${ic.id}`);
        if (!has(ic.encodes)) out.push(`iconography:diagram-encodes-nothing:${ic.id}`);
      }
      if (ic.assetRef && !list('assetIds').includes(ic.assetRef)) out.push(`ref:unresolved-asset:${s.id}:${ic.assetRef}`);
    }
  }

  // Interface icons must read as one family across the whole plan.
  const ui = sections.flatMap(s => (s.iconography ?? []).filter(i => i.kind === 'INTERFACE_ICON'));
  if (new Set(ui.map(i => `${i.family}|${i.strokeFill}`)).size > 1) out.push('iconography:inconsistent-interface-family');

  // Rhythm: a composition repeated across material sections must be declared and justified.
  const material = sections.filter(s => s.materiality === 'MATERIAL' && has(s.compositionPattern));
  const counts = new Map();
  for (const s of material) counts.set(s.compositionPattern.trim().toLowerCase(), (counts.get(s.compositionPattern.trim().toLowerCase()) ?? 0) + 1);
  const repeated = [...counts.values()].some(n => n >= 3);
  const r = plan.page.rhythm;
  if (repeated && !r.repeatedGrammar) out.push('rhythm:repeat-undeclared');
  if (r.repeatedGrammar && !has(r.justification)) out.push('rhythm:repeat-without-justification');
  if (!r.repeatedGrammar && r.justification) out.push('rhythm:justification-without-repeat');

  // Ledger.
  for (const l of plan.ledger) {
    if (l.sectionId !== 'PAGE' && !sectionIds.has(l.sectionId)) out.push(`ledger:unknown-section:${l.id}`);
    for (const e of l.evidenceRefs) if (!list('evidenceIds').includes(e)) out.push(`ledger:unresolved-evidence:${l.id}`);
  }

  // Handoff acceptance convention (no schema change): criteria are plain strings, so a prefix carries the ids.
  // Form: "SEC-<id> / ACC-<id>: criterion". Checked only when the context supplies handoffCriteria.
  if (Array.isArray(ctx.handoffCriteria) && !skipped) {
    const accById = new Map(sections.flatMap(s => (s.acceptance ?? []).map(a => [a.id, s.id])));
    const carried = new Set();
    for (const c of ctx.handoffCriteria) {
      const m = /^(SEC-[a-z0-9-]+) \/ (ACC-[a-z0-9-]+): \S/.exec(c);
      if (!m) { out.push(`handoff:criterion-without-prefix:${String(c).slice(0, 24)}`); continue; }
      if (!accById.has(m[2])) out.push(`handoff:unknown-acceptance:${m[2]}`);
      else if (accById.get(m[2]) !== m[1]) out.push(`handoff:section-mismatch:${m[2]}`);
      carried.add(m[2]);
    }
    for (const s of sections) if (s.materiality === 'MATERIAL') for (const a of s.acceptance ?? []) if (!carried.has(a.id)) out.push(`handoff:acceptance-not-carried:${a.id}`);
  }

  // Board lifecycle: internal by default, one question at most, no board claimed without a retrieved artifact.
  const b = plan.board;
  const c = b.userChoice;
  const explicit = ctx.explicitBoardRequest === true;
  const prior = Number.isInteger(ctx.priorBoardQuestions) ? ctx.priorBoardQuestions : 0;
  if (c.asked) {
    if (!['INTERNAL', 'DELIVER'].includes(c.answer)) out.push('board:question-answer-invalid');
    if (explicit) out.push('board:question-after-explicit-request');
    if (prior >= 1) out.push('board:question-repeated');
    if (b.status === 'NOT_USED') out.push('board:question-without-board');
    if (!c.source) out.push('board:choice-without-source');
  } else {
    if (!['NONE', 'EXPLICIT_REQUEST'].includes(c.answer)) out.push('board:answer-without-question');
    if (c.answer === 'EXPLICIT_REQUEST') {
      if (!explicit) out.push('board:explicit-request-unsupported');
      if (!c.source) out.push('board:choice-without-source');
    }
  }
  if (explicit && !c.asked && c.answer !== 'EXPLICIT_REQUEST') out.push('board:explicit-request-not-recorded');
  const deliverChosen = ['DELIVER', 'EXPLICIT_REQUEST'].includes(c.answer);
  if (b.status === 'DELIVERABLE' && !deliverChosen) out.push('board:deliverable-without-choice');
  if (b.status === 'INTERNAL' && deliverChosen) out.push('board:internal-contradicts-choice');
  if (ctx.taskComplexity === 'SIMPLE' && b.status !== 'NOT_USED' && !explicit) out.push('board:simple-task-board');
  if (['INTERNAL', 'DELIVERABLE'].includes(b.status)) {
    if (!b.artifactRefs.length) out.push('board:claimed-without-artifact');
    for (const a of b.artifactRefs) {
      const art = (ctx.artifacts ?? []).find(x => x.id === a);
      if (!art) out.push(`board:artifact-unresolved:${a}`);
      else if (art.retrieved !== true) out.push(`board:artifact-unretrieved:${a}`);
    }
  } else {
    if (b.artifactRefs.length) out.push('board:artifacts-on-unbuilt-board');
    if (b.inspectionRefs.length) out.push('board:inspection-on-unbuilt-board');
  }
  if (b.status === 'BLOCKED' && !has(b.limitation)) out.push('board:blocked-without-limitation');
  for (const u of b.inspectionRefs) if (!list('inspectionUnitIds').includes(u)) out.push(`board:inspection-unresolved:${u}`);
  return out;
}

function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }

function main() {
  const arg = process.argv[2];
  if (arg) {
    const found = validatePlan(readJson(arg));
    if (found.length) { console.error('VEP_VALIDATION=FAIL'); for (const f of found) console.error(`- ${f}`); process.exit(2); }
    console.log('VEP_VALIDATION=PASS');
    return;
  }
  const errors = [];
  const fx = path.join(here, 'fixtures');
  const files = (d) => fs.existsSync(path.join(fx, d)) ? fs.readdirSync(path.join(fx, d)).filter(f => f.endsWith('.json')).sort() : [];
  const expectations = readJson(path.join(fx, 'expectations.json'));
  const valid = files('valid');
  const invalid = files('invalid');
  for (const f of valid) for (const e of validatePlan(readJson(path.join(fx, 'valid', f)))) errors.push(`valid:${f}:${e}`);
  for (const f of invalid) {
    const expected = expectations.invalid?.[f];
    if (!expected) { errors.push(`invalid:${f}:no-expectation`); continue; }
    const found = validatePlan(readJson(path.join(fx, 'invalid', f)));
    if (!found.some(c => c.startsWith(expected))) errors.push(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
  }
  for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) errors.push(`expectations:missing-fixture:${f}`);
  for (const m of expectations.requiredValid ?? []) if (!valid.includes(m)) errors.push(`fixtures:missing-valid:${m}`);
  // Coverage self-check: every rule code this validator can emit is exercised by an expectation,
  // and every expectation names a code the validator actually emits. Schema codes are produced
  // dynamically from the schema path, so they are matched by their `schema` prefix.
  const declared = Object.values(expectations.invalid ?? {});
  const src = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  const emitted = new Set([
    ...[...src.matchAll(/out\.push\(['`]([a-z]+:[a-z-]+)/g)].map(m => m[1]),
    ...[...src.matchAll(/checkRefs\(.*, '(ref:[a-z-]+)'\)/g)].map(m => m[1]),
    'acceptance:planned-with-evidence' // built from the status name: planned or skipped-with-evidence
  ]);
  const covers = (a, b) => a === b || a.startsWith(`${b}:`) || b.startsWith(`${a}:`);
  for (const c of emitted) if (!declared.some(d => covers(d, c))) errors.push(`coverage:no-expectation:${c}`);
  for (const d of declared) if (!d.startsWith('schema') && ![...emitted].some(c => covers(d, c))) errors.push(`coverage:unknown-code:${d}`);
  // The template must at least be structurally valid against the schema.
  const tpl = path.join(here, 'visual-expression-plan.template.json');
  if (!fs.existsSync(tpl)) errors.push('template:missing');
  else for (const e of validateSchema(readJson(tpl), schema)) errors.push(`template:schema${e.replace(/^\$/, '')}`);
  if (errors.length) {
    console.error('VEP_PROTOTYPE_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('VEP_PROTOTYPE_VALIDATION=PASS');
  console.log(`fixtures valid=${valid.length} invalid=${invalid.length}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
