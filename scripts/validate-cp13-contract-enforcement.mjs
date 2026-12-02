#!/usr/bin/env node
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const errors = [];
const fail = (message) => errors.push(message);
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const json = (file) => JSON.parse(read(file));
const exists = (file) => fs.existsSync(path.join(root, file));

const loadSchema = (file) => json(file);

function typeMatches(value, type) {
  if (type === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
  if (type === 'array') return Array.isArray(value);
  if (type === 'string') return typeof value === 'string';
  if (type === 'integer') return Number.isInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (type === 'boolean') return typeof value === 'boolean';
  if (type === 'null') return value === null;
  return true;
}

function resolveRef(ref) {
  if (!ref) return null;
  const target = ref.startsWith('./') || ref.startsWith('../')
    ? path.resolve(root, ref)
    : path.resolve(root, 'schemas', ref);
  if (!target.startsWith(root + path.sep) && target !== root) return null;
  return JSON.parse(fs.readFileSync(target, 'utf8'));
}

function validateSchema(value, schema, at = '$', stack = new Set()) {
  const out = [];
  if (schema.$ref) {
    const resolved = resolveRef(schema.$ref);
    if (!resolved) return [`${at}:unresolved-ref:${schema.$ref}`];
    const key = `${schema.$ref}:${at}`;
    if (!stack.has(key)) out.push(...validateSchema(value, resolved, at, new Set([...stack, key])));
    return out;
  }

  const types = Array.isArray(schema.type) ? schema.type : schema.type ? [schema.type] : [];
  if (types.length && !types.some((t) => typeMatches(value, t))) return [`${at}:type`];
  if (schema.const !== undefined && JSON.stringify(value) !== JSON.stringify(schema.const)) out.push(`${at}:const`);
  if (schema.enum && !schema.enum.some((v) => JSON.stringify(v) === JSON.stringify(value))) out.push(`${at}:enum`);
  if (typeof value === 'string' && schema.minLength != null && value.length < schema.minLength) out.push(`${at}:minLength`);
  if (Array.isArray(value)) {
    if (schema.minItems != null && value.length < schema.minItems) out.push(`${at}:minItems`);
    if (schema.items) value.forEach((item, i) => out.push(...validateSchema(item, schema.items, `${at}[${i}]`, stack)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of schema.required ?? []) if (!(key in value)) out.push(`${at}:missing:${key}`);
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) if (!schema.properties?.[key]) out.push(`${at}:unknown:${key}`);
    }
    for (const [key, child] of Object.entries(schema.properties ?? {})) {
      if (key in value) out.push(...validateSchema(value[key], child, `${at}.${key}`, stack));
    }
  }
  for (const sub of schema.allOf ?? []) out.push(...validateSchema(value, sub, at, stack));
  if (schema.if) {
    const conditionErrors = validateSchema(value, schema.if, at, stack);
    if (conditionErrors.length === 0 && schema.then) out.push(...validateSchema(value, schema.then, at, stack));
    if (conditionErrors.length > 0 && schema.else) out.push(...validateSchema(value, schema.else, at, stack));
  }
  return out;
}

const gateSchema = loadSchema('schemas/gate.schema.json');
const stateSchema = loadSchema('schemas/design-state.schema.json');
const decisionSchema = loadSchema('schemas/decision.schema.json');
const designProgramSchema = loadSchema('schemas/design-program.schema.json');

const allowedTransitions = new Map([
  ['PENDING', new Set(['RECOMMENDED', 'HUMAN_REVIEW_REQUIRED', 'REJECTED'])],
  ['RECOMMENDED', new Set(['HUMAN_REVIEW_REQUIRED', 'APPROVED', 'REJECTED', 'REOPENED'])],
  ['HUMAN_REVIEW_REQUIRED', new Set(['APPROVED', 'REJECTED', 'REOPENED'])],
  ['APPROVED', new Set(['SUPERSEDED', 'REOPENED'])],
  ['REJECTED', new Set(['REOPENED'])],
  ['REOPENED', new Set(['RECOMMENDED', 'HUMAN_REVIEW_REQUIRED', 'REJECTED'])],
  ['SUPERSEDED', new Set()]
]);

function semanticGate(gate, label, transitions = [], sink = errors) {
  const add = (message) => sink.push(message);
  if (!gate || typeof gate !== 'object') { add(`${label}:missing`); return; }
  const schemaErrors = validateSchema(gate, gateSchema);
  schemaErrors.forEach((e) => add(`${label}:schema:${e}`));

  if (gate.status === 'APPROVED') {
    if (gate.selected == null) add(`${label}:approved-without-selected`);
    if (gate.evidence?.length < 1) add(`${label}:approved-without-evidence`);
    if (!gate.approvalSource) add(`${label}:approved-without-approval-source`);
    if (gate.humanRequired) {
      if (!['USER', 'HOST_POLICY'].includes(gate.approvalSource)) add(`${label}:human-required-approved-by:${gate.approvalSource}`);
      if (!gate.actorRef) add(`${label}:human-required-missing-actorRef`);
      if (!gate.approvedAt) add(`${label}:human-required-missing-approvedAt`);
    }
  }
  if (gate.status === 'HUMAN_REVIEW_REQUIRED') {
    if (!gate.humanRequired) add(`${label}:human-review-without-human-required`);
    if (gate.approvalSource !== null) add(`${label}:human-review-has-approval-source`);
  }
  if (gate.status === 'REOPENED' && gate.reopened !== true) add(`${label}:reopened-status-without-reopened-flag`);
  if (gate.status === 'RECOMMENDED' && gate.approvalSource != null) add(`${label}:recommended-has-approval-source`);

  for (const tr of transitions) {
    const allowed = allowedTransitions.get(tr.from);
    if (!allowed || !allowed.has(tr.to)) add(`${label}:illegal-transition:${tr.from}->${tr.to}`);
    if (tr.to === 'APPROVED') {
      if (!tr.gateRef || tr.gateRef !== gate.id) add(`${label}:approval-transition-gate-ref`);
      if (!Array.isArray(tr.evidenceRefs) || tr.evidenceRefs.length < 1) add(`${label}:approval-transition-evidence`);
      if (gate.humanRequired && !['USER', 'HOST_POLICY'].includes(tr.actorType)) add(`${label}:human-approval-transition-by:${tr.actorType}`);
      if (gate.humanRequired && tr.from !== 'HUMAN_REVIEW_REQUIRED') add(`${label}:human-approval-from:${tr.from}`);
    }
  }
}

function loadFixture(name) {
  const file = `evals/fixtures/contracts/cp13/${name}`;
  if (!exists(file)) { fail(`missing-fixture:${file}`); return null; }
  try { return json(file); } catch { fail(`invalid-json:${file}`); return null; }
}

// Positive and negative gate cases.
const humanReview = loadFixture('gate-human-review-required.json');
if (humanReview) semanticGate(humanReview, 'gate-human-review-required');
const humanApproved = loadFixture('gate-human-approved.json');
if (humanApproved) semanticGate(humanApproved, 'gate-human-approved', [{from:'HUMAN_REVIEW_REQUIRED',to:'APPROVED',actorType:'USER',gateRef:humanApproved.id,evidenceRefs:['artifact-001']}]);
const nonHumanApproved = loadFixture('gate-nonhuman-approved.json');
if (nonHumanApproved) semanticGate(nonHumanApproved, 'gate-nonhuman-approved');

const invalidSelf = loadFixture('gate-invalid-self-approval.json');
if (invalidSelf) {
  const local=[];
  semanticGate(invalidSelf, 'gate-invalid-self-approval', [], local);
  if (local.length === 0) fail('negative-fixture:self-approval-was-accepted');
}
const invalidDirect = loadFixture('gate-invalid-direct-approval.json');
if (invalidDirect) {
  const local=[];
  semanticGate(invalidDirect, 'gate-invalid-direct-approval', [{from:'RECOMMENDED',to:'APPROVED',actorType:'USER',gateRef:invalidDirect.id,evidenceRefs:['artifact-001']}], local);
  if (local.length === 0) fail('negative-fixture:direct-human-approval-was-accepted');
}
const invalidReopen = loadFixture('gate-invalid-reopen-flag.json');
if (invalidReopen) {
  const local=[];
  semanticGate(invalidReopen, 'gate-invalid-reopen-flag', [], local);
  if (local.length === 0) fail('negative-fixture:bad-reopen-state-was-accepted');
}
const invalidEvidence = loadFixture('gate-invalid-evidence.json');
if (invalidEvidence) {
  const local=[];
  semanticGate(invalidEvidence, 'gate-invalid-evidence', [], local);
  if (local.length === 0) fail('negative-fixture:missing-approval-evidence-was-accepted');
}

function validateStateFixture(name, shouldPass) {
  const state = loadFixture(name);
  if (!state) return;
  const local=[];
  validateSchema(state, stateSchema).forEach((e) => local.push(`${name}:schema:${e}`));
  const gates = new Map();
  for (const [index, gate] of (state.gates ?? []).entries()) {
    semanticGate(gate, `${name}:gate[${index}]`, (state.transitionHistory ?? []).filter((t) => t.gateRef === gate.id), local);
    if (gates.has(gate.id)) local.push(`${name}:duplicate-gate-id:${gate.id}`);
    gates.set(gate.id, gate);
  }
  for (const decision of state.approvedDecisions ?? []) {
    validateSchema(decision, decisionSchema).forEach((e) => local.push(`${name}:decision:${e}`));
    if (decision.status === 'approved') {
      const gate = gates.get(decision.approvalGateId);
      if (!gate) local.push(`${name}:approved-decision-dangling-gate:${decision.approvalGateId}`);
      else if (gate.status !== 'APPROVED') local.push(`${name}:approved-decision-gate-not-approved:${decision.approvalGateId}`);
    }
  }
  for (const tr of state.transitionHistory ?? []) {
    const gate = tr.gateRef ? gates.get(tr.gateRef) : null;
    if (tr.to === 'APPROVED') {
      if (!gate) local.push(`${name}:transition-dangling-gate:${tr.gateRef}`);
      else {
        const allowed = allowedTransitions.get(tr.from);
        if (!allowed?.has(tr.to)) local.push(`${name}:transition-illegal:${tr.from}->${tr.to}`);
        if (gate.humanRequired && tr.from !== 'HUMAN_REVIEW_REQUIRED') local.push(`${name}:human-approval-from:${tr.from}`);
        if (gate.humanRequired && !['USER', 'HOST_POLICY'].includes(tr.actorType)) local.push(`${name}:human-approval-actor:${tr.actorType}`);
      }
    }
  }
  const failed = local.length > 0;
  if (shouldPass && failed) local.forEach((e)=>fail(e));
  if (!shouldPass && !failed) fail(`${name}:expected-fail`);
}

validateStateFixture('state-valid-human-approval.json', true);
validateStateFixture('state-invalid-self-approval.json', false);
validateStateFixture('state-invalid-dangling-approval-gate.json', false);
validateStateFixture('state-invalid-direct-transition.json', false);

const validProgram = loadFixture('design-program-valid.json');
if (validProgram) {
  const errs = validateSchema(validProgram, designProgramSchema);
  if (errs.length) errs.forEach((e) => fail(`design-program-valid:schema:${e}`));
}
const invalidProgram = loadFixture('design-program-invalid-output-class.json');
if (invalidProgram) {
  const errs = validateSchema(invalidProgram, designProgramSchema);
  if (!errs.some((e) => e.includes('outputClass:enum'))) fail('design-program:unsupported-output-class-was-accepted');
}


function runRuntimeFixture(previous, next, authority, shouldPass, label) {
  const runtimeScript = path.join(root, 'scripts/validate-runtime-transition.mjs');
  const r = spawnSync(process.execPath, [runtimeScript,
    path.join(root, 'evals/fixtures/contracts/cp13', previous),
    path.join(root, 'evals/fixtures/contracts/cp13', next),
    path.join(root, 'evals/fixtures/contracts/cp13', authority)
  ], {encoding:'utf8'});
  const passed = r.status === 0;
  if (passed !== shouldPass) {
    fail(`runtime-fixture:${label}:unexpected-${passed ? 'pass' : 'fail'}\n${r.stdout}${r.stderr}`);
  }
}

runRuntimeFixture('runtime-previous-human-review.json', 'runtime-next-human-approved.json', 'authority-context.json', true, 'human-approval-and-phase-advance');
runRuntimeFixture('runtime-previous-recommended.json', 'runtime-invalid-direct-approval.json', 'authority-context.json', false, 'direct-human-approval');
runRuntimeFixture('runtime-previous-human-review.json', 'runtime-invalid-forged-user.json', 'authority-context.json', false, 'forged-user-authority');
runRuntimeFixture('runtime-previous-human-review.json', 'runtime-invalid-missing-approval-transition.json', 'authority-context.json', false, 'missing-approval-transition');

const authority = loadFixture('authority-context.json');
if (!authority) fail('missing authority context fixture');
else {
  const authoritySchema = loadSchema('schemas/approval-authority-context.schema.json');
  validateSchema(authority, authoritySchema).forEach((e) => fail(`authority-context:schema:${e}`));
}

// Contract text/authority alignment.
const gatesDoc = read('core/gates.md');
for (const term of ['RECOMMENDED','HUMAN_REVIEW_REQUIRED','APPROVED','approvalSource','actorRef','approvedAt','authorityContextHash','state machine','validate the gate','persist transition evidence','previous durable state']) {
  if (!gatesDoc.includes(term)) fail(`core-gates:missing:${term}`);
}
const stateDoc = read('core/state.md');
for (const term of ['gates[]','schemas/gate.schema.json','approvedDecisions[]','approvalGateId','transitionHistory[]','previous durable state','validate-runtime-transition.mjs']) {
  if (!stateDoc.includes(term)) fail(`core-state:missing:${term}`);
}
const skill = read('SKILL.md');
for (const term of ['schemas/gate.schema.json','RECOMMENDED','HUMAN_REVIEW_REQUIRED','explicit `USER`','authority context','persist actor/source','timestamp','previous durable state']) {
  if (!skill.includes(term)) fail(`skill-gate-enforcement:missing:${term}`);
}
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const term of ['schemaVersion: 2','approvalSource','HUMAN_REVIEW_REQUIRED','Gate transition enforcement','Runtime-bound approval authority','persist transition evidence','previous durable state']) {
  if (!arch.includes(term)) fail(`architecture-gate-enforcement:missing:${term}`);
}

if (errors.length) {
  console.error('CP13_CONTRACT_ENFORCEMENT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('CP13_CONTRACT_ENFORCEMENT_OK gates=v2 transition-state=enforced approval-authority=explicit negative-fixtures=PASS artifact-schema-rejection=PASS');
