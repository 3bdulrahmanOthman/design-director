#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const exists = (f) => fs.existsSync(path.join(root, f));
const unique = (xs) => new Set(xs).size === xs.length;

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
  if (typeof value === 'number') {
    if (rule.minimum != null && value < rule.minimum) out.push(`${at}:minimum`);
    if (rule.maximum != null && value > rule.maximum) out.push(`${at}:maximum`);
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
  for (const child of rule.allOf ?? []) out.push(...validateSchema(value, child, at));
  if (rule.if) {
    const condition = validateSchema(value, rule.if, at);
    if (!condition.length && rule.then) out.push(...validateSchema(value, rule.then, at));
    if (condition.length && rule.else) out.push(...validateSchema(value, rule.else, at));
  }
  return out;
}

// Deterministic semantic rules. Every rule is a pure function of the declared record:
// the validator never invents states, events, or evidence.
function validateRecord(r) {
  const out = [];
  const states = Array.isArray(r.states) ? r.states : [];
  const events = Array.isArray(r.events) ? r.events : [];
  const guards = Array.isArray(r.guards) ? r.guards : [];
  const effects = Array.isArray(r.effects) ? r.effects : [];
  const transitions = Array.isArray(r.transitions) ? r.transitions : [];
  const motionRefs = Array.isArray(r.motionRefs) ? r.motionRefs : [];

  for (const [name, list] of [['states', states], ['events', events], ['guards', guards], ['effects', effects], ['transitions', transitions]]) {
    if (!unique(list.map(x => x.id))) out.push(`${name}:duplicate-id`);
  }
  const stateById = new Map(states.map(s => [s.id, s]));
  const eventById = new Map(events.map(e => [e.id, e]));
  const guardById = new Map(guards.map(g => [g.id, g]));
  const effectById = new Map(effects.map(e => [e.id, e]));
  const transitionById = new Map(transitions.map(t => [t.id, t]));

  // State inventory and initial state.
  const initials = states.filter(s => s.lifecycle === 'INITIAL');
  if (initials.length !== 1) out.push(`initial:exactly-one-required:${initials.length}`);
  if (!stateById.has(r.initialStateId)) out.push(`initial:unknown-state:${r.initialStateId}`);
  else if (stateById.get(r.initialStateId).lifecycle !== 'INITIAL') out.push(`initial:not-initial-lifecycle:${r.initialStateId}`);

  // Event payload typing.
  for (const e of events) {
    const names = (e.payload ?? []).map(p => p.name);
    if (!unique(names)) out.push(`event:duplicate-payload-field:${e.id}`);
  }

  // Guards read declared, typed payload fields.
  for (const g of guards) {
    for (const read of g.readsPayload ?? []) {
      const ev = eventById.get(read.eventId);
      if (!ev) out.push(`guard:unknown-event:${g.id}:${read.eventId}`);
      else if (!(ev.payload ?? []).some(p => p.name === read.field)) out.push(`guard:unknown-payload-field:${g.id}:${read.eventId}.${read.field}`);
    }
  }

  // Transition references.
  for (const t of transitions) {
    if (!stateById.has(t.from)) out.push(`transition:unknown-from:${t.id}:${t.from}`);
    if (!stateById.has(t.to)) out.push(`transition:unknown-to:${t.id}:${t.to}`);
    if (!eventById.has(t.event)) out.push(`transition:unknown-event:${t.id}:${t.event}`);
    if (t.guard !== undefined && !guardById.has(t.guard)) out.push(`transition:unknown-guard:${t.id}:${t.guard}`);
    for (const f of t.effects ?? []) if (!effectById.has(f)) out.push(`transition:unknown-effect:${t.id}:${f}`);
  }

  // Orphan definitions: an unused event, guard, or effect is dead model.
  const usedEvents = new Set(transitions.map(t => t.event));
  const usedGuards = new Set(transitions.map(t => t.guard).filter(Boolean));
  const usedEffects = new Set(transitions.flatMap(t => t.effects ?? []));
  for (const e of events) if (!usedEvents.has(e.id)) out.push(`event:unused:${e.id}`);
  for (const g of guards) if (!usedGuards.has(g.id)) out.push(`guard:unused:${g.id}`);
  for (const f of effects) if (!usedEffects.has(f.id)) out.push(`effect:unused:${f.id}`);

  // Contradictory transitions: for one (from, event) pair the evaluation order must be unambiguous.
  const groups = new Map();
  for (const t of transitions) {
    const key = `${t.from}::${t.event}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  for (const [key, group] of groups) {
    if (group.length < 2) continue;
    if (!unique(group.map(t => t.priority))) out.push(`transitions:duplicate-priority:${key}`);
    const guarded = group.filter(t => t.guard !== undefined);
    const unguarded = group.filter(t => t.guard === undefined);
    if (unguarded.length > 1) out.push(`transitions:multiple-unguarded:${key}`);
    if (!unique(guarded.map(t => t.guard))) out.push(`transitions:duplicate-guard:${key}`);
    if (unguarded.length === 1 && guarded.length) {
      const maxGuardedPriority = Math.max(...guarded.map(t => t.priority));
      if (unguarded[0].priority <= maxGuardedPriority) out.push(`transitions:unguarded-not-last:${key}`);
    }
  }

  // Terminal states have no outgoing behavior; every other state must lead somewhere.
  const outgoing = new Map(states.map(s => [s.id, []]));
  for (const t of transitions) if (outgoing.has(t.from)) outgoing.get(t.from).push(t);
  for (const s of states) {
    const outs = outgoing.get(s.id) ?? [];
    if (s.lifecycle === 'TERMINAL' && outs.length) out.push(`terminal:outgoing-transition:${s.id}`);
    if (s.lifecycle !== 'TERMINAL' && !outs.length) out.push(`state:dead-end:${s.id}`);
  }

  // Reachability from the initial state.
  if (stateById.has(r.initialStateId)) {
    const seen = new Set([r.initialStateId]);
    const queue = [r.initialStateId];
    while (queue.length) {
      const cur = queue.shift();
      for (const t of outgoing.get(cur) ?? []) if (stateById.has(t.to) && !seen.has(t.to)) { seen.add(t.to); queue.push(t.to); }
    }
    for (const s of states) if (!seen.has(s.id)) out.push(`state:unreachable:${s.id}`);
  }

  // Observable feedback for every transition into a transient state.
  for (const t of transitions) {
    const target = stateById.get(t.to);
    if (target?.lifecycle === 'TRANSIENT') {
      const feedback = (t.effects ?? []).map(id => effectById.get(id)).some(e => e && e.kind === 'FEEDBACK' && e.observable === true);
      if (!feedback) out.push(`transient:feedback-required:${t.id}`);
    }
  }

  // Interruption: a cancellable transient state must have an explicit cancel path.
  for (const s of states) {
    if (s.lifecycle === 'TRANSIENT' && s.interruption === 'CANCELLABLE') {
      const hasCancel = (outgoing.get(s.id) ?? []).some(t => eventById.get(t.event)?.kind === 'CANCEL');
      if (!hasCancel) out.push(`interruption:cancel-path-required:${s.id}`);
    }
  }

  // Reversibility: a reversible transition names the transition that restores its origin.
  for (const t of transitions) {
    if (t.reversible) {
      const undo = transitionById.get(t.undoTransitionId);
      if (!t.undoTransitionId) out.push(`reversible:undo-required:${t.id}`);
      else if (!undo) out.push(`reversible:undo-unknown:${t.id}:${t.undoTransitionId}`);
      else if (undo.from !== t.to || undo.to !== t.from) out.push(`reversible:undo-mismatch:${t.id}`);
    } else if (t.undoTransitionId !== undefined) {
      out.push(`undo:without-reversible:${t.id}`);
    }
  }

  // Motion is a presentation layer only: it may reference a behavioral transition and nothing else.
  for (const m of motionRefs) if (!transitionById.has(m.transitionId)) out.push(`motion:unknown-transition:${m.transitionId}`);

  return out;
}

const required = [
  'creative/interaction-contracts.md',
  'schemas/interaction-contract.schema.json',
  'templates/interaction-contract.json',
  'scripts/validate-cp21-interaction-contracts.mjs',
  'evals/checkpoints/CP21.md',
  'evals/checkpoints/CP21/SPEC.md',
  'evals/checkpoints/CP21/EVAL.md',
  'evals/checkpoints/CP21/RESULT.md',
  'evals/checkpoints/CP21/DECISIONS.md',
  'evals/fixtures/interaction/README.md',
  'evals/fixtures/interaction/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const schema = json('schemas/interaction-contract.schema.json');
const template = json('templates/interaction-contract.json');
if (schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') fail('schema:draft-2020-12-required');
for (const e of validateSchema(template, schema)) fail(`template:schema:${e}`);
for (const k of schema.required ?? []) if (!(k in template)) fail(`template:missing:${k}`);
for (const e of validateRecord(template)) fail(`template:${e}`);

// The behavioral contract must stay separate from the visual Motion Contract.
const motion = json('schemas/motion.schema.json');
const behavioralFields = new Set(['states', 'events', 'guards', 'transitions', 'effects']);
for (const k of Object.keys(motion.properties ?? {})) if (behavioralFields.has(k)) fail(`separation:motion-schema-owns-behavior:${k}`);
const motionOnly = ['duration', 'easing', 'stagger', 'settle', 'reducedMotion'];
const transitionProps = Object.keys(schema.properties.transitions.items.properties);
for (const k of motionOnly) if (transitionProps.includes(k)) fail(`separation:transition-carries-motion-property:${k}`);

// Fixtures: positive records must pass cleanly; each negative record must raise exactly its declared code.
const fixtureRoot = 'evals/fixtures/interaction';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
const requiredValid = ['simple-component.json', 'multi-step-form.json', 'async-product-flow.json'];
for (const f of requiredValid) if (!valid.includes(f)) fail(`fixtures:missing-valid:${f}`);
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
const requiredInvalidCodes = [
  'states:duplicate-id', 'state:unreachable', 'transition:unknown-event', 'transition:unknown-to', 'transition:unknown-from',
  'transitions:duplicate-priority', 'transitions:unguarded-not-last', 'state:dead-end', 'terminal:outgoing-transition',
  'transient:feedback-required', 'interruption:cancel-path-required', 'reversible:undo-required', 'reversible:undo-mismatch',
  'guard:unknown-payload-field', 'event:unused', 'motion:unknown-transition', 'initial:exactly-one-required'
];
const declared = Object.values(expectations.invalid ?? {});
for (const c of requiredInvalidCodes) if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);
for (const c of ['schema.activation.signals:minItems', 'schema.transitions[0]:unknown:duration']) if (!declared.includes(c)) fail(`expectations:uncovered-schema-rule:${c}`);

// Wiring and boundaries.
const guidance = read('creative/interaction-contracts.md');
for (const phrase of ['schemas/interaction-contract.schema.json', 'schemas/motion.schema.json', 'optional', 'validate-cp21-interaction-contracts.mjs']) if (!guidance.includes(phrase)) fail(`guidance:missing:${phrase}`);
const skill = read('SKILL.md');
if (!skill.includes('creative/interaction-contracts.md')) fail('skill:not-wired:creative/interaction-contracts.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['Interaction Contracts', 'CP21', 'schemas/interaction-contract.schema.json']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const ux = read('qa/ux-judge.md');
if (!ux.includes('schemas/interaction-contract.schema.json')) fail('ux-judge:not-wired');
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP21' && /Interaction/.test(x.name))) fail('checkpoint-map:CP21-missing');
const fixtureManifest = json('evals/fixtures/manifest.json');
if (!fixtureManifest.classes?.interaction) fail('isolation-manifest:interaction-class');
if (fixtureManifest.loadDuringNormalDesign !== false) fail('isolation-manifest:load-during-normal-design');

finish();
function finish() {
  if (errors.length) {
    console.error('CP21_INTERACTION_CONTRACTS_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP21_INTERACTION_CONTRACTS_VALIDATION=PASS');
  console.log(`Interaction contract schema/template, state/event/transition/guard semantics, reachability, contradiction rules, motion separation, fixtures (valid=${valid.length} invalid=${invalid.length}), and CP21 wiring verified.`);
}
