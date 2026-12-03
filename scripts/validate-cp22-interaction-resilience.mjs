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

const USER_KINDS = new Set(['USER_INTENT']);
const FAILURE_STATE_KINDS = new Set(['ERROR', 'OFFLINE', 'TIMEOUT', 'PERMISSION']);

// Deterministic rules over a record and the Interaction Contract it references.
// Everything is a pure function of the two declared documents.
function validateRecord(r, c) {
  const out = [];
  const states = new Map((c.states ?? []).map(s => [s.id, s]));
  const events = new Map((c.events ?? []).map(e => [e.id, e]));
  const transitions = new Map((c.transitions ?? []).map(t => [t.id, t]));
  const trs = c.transitions ?? [];
  const signals = c.activation?.signals ?? [];

  if (r.contractRef?.id !== c.id) out.push(`contract:ref-mismatch:${r.contractRef?.id}`);

  const evKind = (t) => events.get(t.event)?.kind;
  const isUserTransition = (t) => USER_KINDS.has(evKind(t)) || (evKind(t) === 'CANCEL' && events.get(t.event)?.source === 'USER');

  // Reachability over the contract graph, so a recovery state that no path enters is caught here too.
  const reach = new Set();
  const init = c.initialStateId;
  if (states.has(init)) {
    reach.add(init);
    const queue = [init];
    while (queue.length) {
      const cur = queue.shift();
      for (const t of trs) if (t.from === cur && states.has(t.to) && !reach.has(t.to)) { reach.add(t.to); queue.push(t.to); }
    }
  }

  // Applicability is explicit and follows the contract's own declarations.
  const failureProne = signals.includes('ASYNC_OPERATION') || [...states.values()].some(s => s.lifecycle === 'TRANSIENT') || [...events.values()].some(e => e.kind === 'FAILURE');
  const hasUser = trs.some(isUserTransition);
  const rec = r.recovery ?? {}, acc = r.accessibility ?? {};
  const recApplies = r.applicability?.recovery?.applies === true;
  const accApplies = r.applicability?.accessibility?.applies === true;
  if (failureProne && !recApplies) out.push('applicability:recovery-required');
  if (hasUser && !accApplies) out.push('applicability:accessibility-required');
  if (!recApplies && ((rec.stateCoverage ?? []).length || (rec.operations ?? []).length)) out.push('applicability:content-when-not-applicable:recovery');
  if (!accApplies && ((acc.stateAccess ?? []).length || (acc.transitionAccess ?? []).length || (acc.reducedMotion ?? []).length)) out.push('applicability:content-when-not-applicable:accessibility');

  if (recApplies) {
    for (const sc of rec.stateCoverage ?? []) {
      if (!states.has(sc.stateId)) { out.push(`recovery:unknown-state:${sc.stateId}`); continue; }
      if (FAILURE_STATE_KINDS.has(sc.kind) && !reach.has(sc.stateId)) out.push(`recovery:unreachable-error-state:${sc.stateId}`);
    }
    const ops = rec.operations ?? [];
    const opByState = new Map(ops.map(o => [o.stateId, o]));
    for (const s of states.values()) if (s.lifecycle === 'TRANSIENT' && !opByState.has(s.id)) out.push(`recovery:operation-missing:${s.id}`);
    for (const o of ops) {
      const s = states.get(o.stateId);
      if (!s) { out.push(`operation:unknown-state:${o.id}:${o.stateId}`); continue; }
      if (s.lifecycle !== 'TRANSIENT') out.push(`operation:state-not-transient:${o.id}`);
      const failTargets = new Set();
      const declared = new Set(o.failureTransitionIds ?? []);
      for (const id of declared) {
        const t = transitions.get(id);
        if (!t) { out.push(`operation:unknown-transition:${o.id}:${id}`); continue; }
        if (t.from !== o.stateId || evKind(t) !== 'FAILURE') out.push(`operation:bad-failure-transition:${o.id}:${id}`);
        else failTargets.add(t.to);
      }
      for (const t of trs) if (t.from === o.stateId && evKind(t) === 'FAILURE' && !declared.has(t.id)) out.push(`operation:failure-transition-uncovered:${o.id}:${t.id}`);
      for (const ft of failTargets) if (!reach.has(ft)) out.push(`recovery:unreachable-error-state:${ft}`);
      const paths = o.recoveryPaths ?? [];
      for (const p of paths) {
        const t = transitions.get(p.transitionId);
        if (!t) { out.push(`operation:unknown-transition:${o.id}:${p.transitionId}`); continue; }
        if (p.kind === 'RETRY' && !(failTargets.has(t.from) && t.to === o.stateId)) out.push(`operation:retry-mismatch:${o.id}:${p.transitionId}`);
        if (p.kind === 'CANCEL' && !(t.from === o.stateId && evKind(t) === 'CANCEL')) out.push(`operation:cancel-mismatch:${o.id}:${p.transitionId}`);
        if (p.kind === 'EXIT' && !(failTargets.has(t.from) && t.to !== o.stateId)) out.push(`operation:exit-mismatch:${o.id}:${p.transitionId}`);
      }
      const has = (k) => paths.some(p => p.kind === k);
      if (!has('RETRY') && !o.retryNotApplicableReason) out.push(`operation:retry-required:${o.id}`);
      if (!has('RETRY') && !has('EXIT') && o.retryNotApplicableReason) out.push(`operation:exit-required:${o.id}`);
      if (s.interruption === 'CANCELLABLE' && !has('CANCEL')) out.push(`operation:cancel-required:${o.id}`);
      if (has('RETRY') && o.idempotency === 'NOT_IDEMPOTENT') out.push(`operation:retry-not-idempotent:${o.id}`);
    }
  }

  if (accApplies) {
    const sa = new Map();
    for (const e of acc.stateAccess ?? []) {
      if (!states.has(e.stateId)) out.push(`a11y:unknown-state:${e.stateId}`);
      sa.set(e.stateId, e);
    }
    for (const s of states.values()) if (!sa.has(s.id)) out.push(`a11y:state-access-missing:${s.id}`);
    const ta = new Map();
    for (const e of acc.transitionAccess ?? []) {
      if (!transitions.has(e.transitionId)) out.push(`a11y:unknown-transition:${e.transitionId}`);
      ta.set(e.transitionId, e);
      if ((e.focus?.behavior === 'MOVE' || e.focus?.behavior === 'RESTORE') && !e.focus.target) out.push(`a11y:focus-target-required:${e.transitionId}`);
      if (e.announcement?.mode && e.announcement.mode !== 'NONE' && !e.announcement.text) out.push(`a11y:announcement-text-required:${e.transitionId}`);
    }
    for (const t of trs) {
      const e = ta.get(t.id);
      const user = isUserTransition(t);
      const visibleChange = states.get(t.to)?.lifecycle === 'TRANSIENT' || ['FAILURE', 'SUCCESS'].includes(evKind(t));
      if (!e) { if (user || visibleChange) out.push(`a11y:transition-access-missing:${t.id}`); continue; }
      if (user) {
        if (!(e.inputs ?? []).includes('KEYBOARD')) out.push(`a11y:pointer-only:${t.id}`);
        else if (!(e.keys ?? []).length) out.push(`a11y:keys-missing:${t.id}`);
        if (signals.includes('MULTI_STEP') && t.from !== t.to && e.focus?.behavior === 'NOT_APPLICABLE') out.push(`a11y:focus-required:${t.id}`);
      }
      if (visibleChange && (e.announcement?.mode ?? 'NONE') === 'NONE') out.push(`a11y:announcement-required:${t.id}`);
    }
    const mr = new Map((acc.reducedMotion ?? []).map(e => [e.transitionId, e]));
    for (const m of c.motionRefs ?? []) {
      const e = mr.get(m.transitionId);
      if (!e) out.push(`a11y:reduced-motion-missing:${m.transitionId}`);
      else if (e.motionRef !== m.motionRef) out.push(`a11y:reduced-motion-ref-mismatch:${m.transitionId}`);
    }
    const known = new Set((c.motionRefs ?? []).map(m => m.transitionId));
    for (const e of acc.reducedMotion ?? []) if (!known.has(e.transitionId)) out.push(`a11y:reduced-motion-unknown:${e.transitionId}`);
  }
  return out;
}

const required = [
  'creative/interaction-contracts.md',
  'schemas/interaction-resilience.schema.json',
  'templates/interaction-resilience.json',
  'scripts/validate-cp22-interaction-resilience.mjs',
  'evals/checkpoints/CP22.md',
  'evals/checkpoints/CP22/SPEC.md',
  'evals/checkpoints/CP22/EVAL.md',
  'evals/checkpoints/CP22/RESULT.md',
  'evals/checkpoints/CP22/DECISIONS.md',
  'evals/fixtures/interaction-resilience/README.md',
  'evals/fixtures/interaction-resilience/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const schema = json('schemas/interaction-resilience.schema.json');
const template = json('templates/interaction-resilience.json');
const templateContract = json('templates/interaction-contract.json');
if (schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') fail('schema:draft-2020-12-required');
for (const e of validateSchema(template, schema)) fail(`template:schema:${e}`);
for (const k of schema.required ?? []) if (!(k in template)) fail(`template:missing:${k}`);
for (const e of validateRecord(template, templateContract)) fail(`template:${e}`);

// The subcontract refers to behavior and never redefines it, and it never carries motion values.
const behavioral = new Set(['states', 'events', 'guards', 'transitions', 'effects']);
for (const k of Object.keys(schema.properties ?? {})) if (behavioral.has(k)) fail(`separation:resilience-schema-owns-behavior:${k}`);
const motionValues = ['duration', 'easing', 'stagger', 'settle'];
const rmProps = Object.keys(schema.properties.accessibility.properties.reducedMotion.items.properties);
for (const k of motionValues) if (rmProps.includes(k)) fail(`separation:reduced-motion-carries-motion-value:${k}`);

const fixtureRoot = 'evals/fixtures/interaction-resilience';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
for (const f of ['async-save-flow.json', 'multi-step-form.json', 'simple-component.json']) if (!valid.includes(f)) fail(`fixtures:missing-valid:${f}`);
for (const f of valid) {
  const b = json(`${fixtureRoot}/valid/${f}`);
  for (const e of validateSchema(b.record, schema)) fail(`valid:${f}:schema:${e}`);
  for (const e of validateRecord(b.record, b.contract)) fail(`valid:${f}:${e}`);
}
for (const f of invalid) {
  const expected = expectations.invalid?.[f];
  if (!expected) { fail(`invalid:${f}:no-expectation`); continue; }
  const b = json(`${fixtureRoot}/invalid/${f}`);
  const found = [...validateSchema(b.record, schema).map(e => `schema${e.replace(/^\$/, '')}`), ...validateRecord(b.record, b.contract)];
  if (!found.some(c => c.startsWith(expected))) fail(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
  if (found.length === 0) fail(`invalid:${f}:not-rejected`);
}
for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) fail(`expectations:missing-fixture:${f}`);
const declared = Object.values(expectations.invalid ?? {});
for (const c of ['recovery:unreachable-error-state', 'operation:retry-required', 'operation:cancel-required', 'a11y:pointer-only', 'a11y:announcement-required', 'a11y:focus-required', 'a11y:reduced-motion-missing', 'applicability:recovery-required', 'applicability:content-when-not-applicable:recovery', 'recovery:operation-missing', 'a11y:state-access-missing', 'operation:unknown-transition', 'contract:ref-mismatch']) {
  if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);
}
if (!declared.includes('schema.accessibility.reducedMotion[0]:unknown:duration')) fail('expectations:uncovered-schema-rule:reduced-motion-duration');

const guidance = read('creative/interaction-contracts.md');
for (const phrase of ['schemas/interaction-resilience.schema.json', 'validate-cp22-interaction-resilience.mjs', 'schemas/motion.schema.json']) if (!guidance.includes(phrase)) fail(`guidance:missing:${phrase}`);
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['Interaction Resilience', 'CP22', 'schemas/interaction-resilience.schema.json']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const ux = read('qa/ux-judge.md');
if (!ux.includes('schemas/interaction-resilience.schema.json')) fail('ux-judge:not-wired');
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP22' && /Resilience/.test(x.name))) fail('checkpoint-map:CP22-missing');
const fixtureManifest = json('evals/fixtures/manifest.json');
if (!fixtureManifest.classes?.['interaction-resilience']) fail('isolation-manifest:interaction-resilience-class');

finish();
function finish() {
  if (errors.length) {
    console.error('CP22_INTERACTION_RESILIENCE_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP22_INTERACTION_RESILIENCE_VALIDATION=PASS');
  console.log(`Interaction resilience schema/template, recovery and accessibility rules, motion separation, fixtures (valid=${valid.length} invalid=${invalid.length}), and CP22 wiring verified.`);
}
