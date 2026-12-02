#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

function usage() {
  console.error('Usage: node scripts/validate-runtime-transition.mjs PREVIOUS_STATE NEXT_STATE AUTHORITY_CONTEXT');
  process.exit(2);
}
if (args.length !== 3) usage();

const [previousFile, nextFile, authorityFile] = args;
const readJson = (file) => JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const schema = (file) => JSON.parse(read(file));
const errors = [];
const fail = (message) => errors.push(message);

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
  const target = ref.startsWith('./') || ref.startsWith('../')
    ? path.resolve(root, ref)
    : path.resolve(root, 'schemas', ref);
  if (!target.startsWith(root + path.sep)) return null;
  try { return JSON.parse(fs.readFileSync(target, 'utf8')); } catch { return null; }
}

function validateSchema(value, spec, at = '$', stack = new Set()) {
  const out = [];
  if (spec.$ref) {
    const resolved = resolveRef(spec.$ref);
    if (!resolved) return [`${at}:unresolved-ref:${spec.$ref}`];
    const key = `${spec.$ref}:${at}`;
    if (!stack.has(key)) out.push(...validateSchema(value, resolved, at, new Set([...stack, key])));
    return out;
  }
  const types = Array.isArray(spec.type) ? spec.type : spec.type ? [spec.type] : [];
  if (types.length && !types.some((t) => typeMatches(value, t))) return [`${at}:type`];
  if (spec.const !== undefined && JSON.stringify(value) !== JSON.stringify(spec.const)) out.push(`${at}:const`);
  if (spec.enum && !spec.enum.some((v) => JSON.stringify(v) === JSON.stringify(value))) out.push(`${at}:enum`);
  if (typeof value === 'string' && spec.minLength != null && value.length < spec.minLength) out.push(`${at}:minLength`);
  if (Array.isArray(value)) {
    if (spec.minItems != null && value.length < spec.minItems) out.push(`${at}:minItems`);
    if (spec.items) value.forEach((item, i) => out.push(...validateSchema(item, spec.items, `${at}[${i}]`, stack)));
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of spec.required ?? []) if (!(key in value)) out.push(`${at}:missing:${key}`);
    if (spec.additionalProperties === false) {
      for (const key of Object.keys(value)) if (!spec.properties?.[key]) out.push(`${at}:unknown:${key}`);
    }
    for (const [key, child] of Object.entries(spec.properties ?? {})) {
      if (key in value) out.push(...validateSchema(value[key], child, `${at}.${key}`, stack));
    }
  }
  for (const sub of spec.allOf ?? []) out.push(...validateSchema(value, sub, at, stack));
  if (spec.if) {
    const condition = validateSchema(value, spec.if, at, stack);
    if (condition.length === 0 && spec.then) out.push(...validateSchema(value, spec.then, at, stack));
    if (condition.length > 0 && spec.else) out.push(...validateSchema(value, spec.else, at, stack));
  }
  return out;
}

function canonicalize(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function sha256Json(value) {
  return crypto.createHash('sha256').update(canonicalize(value)).digest('hex');
}

const previous = readJson(previousFile);
const next = readJson(nextFile);
const authority = readJson(authorityFile);
const stateSchema = schema('schemas/design-state.schema.json');
const gateSchema = schema('schemas/gate.schema.json');
const authoritySchema = schema('schemas/approval-authority-context.schema.json');

for (const [name, value, spec] of [['previous', previous, stateSchema], ['next', next, stateSchema], ['authority', authority, authoritySchema]]) {
  validateSchema(value, spec).forEach((e) => fail(`${name}:schema:${e}`));
}

const authorityHash = sha256Json(authority);
const actors = new Map((authority.actors ?? []).map((actor) => [actor.actorRef, actor]));
const allowedTransitions = new Map([
  ['PENDING', new Set(['RECOMMENDED', 'HUMAN_REVIEW_REQUIRED', 'REJECTED'])],
  ['RECOMMENDED', new Set(['APPROVED', 'HUMAN_REVIEW_REQUIRED', 'REJECTED', 'REOPENED'])],
  ['HUMAN_REVIEW_REQUIRED', new Set(['APPROVED', 'REJECTED', 'REOPENED'])],
  ['APPROVED', new Set(['SUPERSEDED', 'REOPENED'])],
  ['REJECTED', new Set(['REOPENED'])],
  ['REOPENED', new Set(['RECOMMENDED', 'HUMAN_REVIEW_REQUIRED', 'REJECTED'])],
  ['SUPERSEDED', new Set()]
]);

function approvedTransition(gateId) {
  return (next.transitionHistory ?? []).find((tr) => tr.gateRef === gateId && tr.to === 'APPROVED');
}

function verifyApprovedGate(gate, previousGate) {
  if (gate.status !== 'APPROVED') return;
  if (!gate.approvalSource || !gate.actorRef || !gate.approvedAt || !gate.authorityContextHash) {
    fail(`gate:${gate.id}:approval-proof-incomplete`);
    return;
  }
  if (gate.authorityContextHash !== authorityHash) fail(`gate:${gate.id}:authority-context-hash-mismatch`);
  const authorityActor = actors.get(gate.actorRef);
  if (!authorityActor) {
    fail(`gate:${gate.id}:actor-not-authorized:${gate.actorRef}`);
    return;
  }
  if (authorityActor.approvalSource !== gate.approvalSource) fail(`gate:${gate.id}:approval-source-authority-mismatch`);
  if (!authorityActor.allowedGateTypes?.includes(gate.type) && !authorityActor.allowedGateTypes?.includes('*')) {
    fail(`gate:${gate.id}:actor-not-authorized-for-type:${gate.type}`);
  }
  if (gate.humanRequired && !['USER', 'HOST_POLICY'].includes(gate.approvalSource)) {
    fail(`gate:${gate.id}:human-required-nonhuman-source:${gate.approvalSource}`);
  }
  if (gate.humanRequired && previousGate?.status !== 'HUMAN_REVIEW_REQUIRED') {
    fail(`gate:${gate.id}:human-approval-did-not-start-from-human-review`);
  }
  const tr = approvedTransition(gate.id);
  if (!tr) {
    fail(`gate:${gate.id}:missing-approved-transition-record`);
    return;
  }
  if (tr.from !== (previousGate?.status ?? 'HUMAN_REVIEW_REQUIRED')) fail(`gate:${gate.id}:transition-from-does-not-match-previous-state`);
  if (tr.gateRef !== gate.id) fail(`gate:${gate.id}:transition-gate-ref-mismatch`);
  if (!Array.isArray(tr.evidenceRefs) || tr.evidenceRefs.length === 0) fail(`gate:${gate.id}:transition-evidence-missing`);
  const actorType = authorityActor.actorType;
  if (gate.approvalSource !== actorType) fail(`gate:${gate.id}:source-actor-type-mismatch`);
  if (tr.actorType !== actorType) fail(`gate:${gate.id}:transition-actor-type-mismatch`);
}

const prevGates = new Map((previous.gates ?? []).map((g) => [g.id, g]));
const nextGates = new Map((next.gates ?? []).map((g) => [g.id, g]));

for (const [id, gate] of nextGates) {
  const previousGate = prevGates.get(id);
  if (previousGate && previousGate.status !== gate.status) {
    const matching = (next.transitionHistory ?? []).filter((tr) => tr.gateRef === id && tr.from === previousGate.status && tr.to === gate.status);
    if (matching.length === 0) fail(`gate:${id}:status-change-without-matching-transition:${previousGate.status}->${gate.status}`);
    const allowed = allowedTransitions.get(previousGate.status);
    if (!allowed?.has(gate.status)) fail(`gate:${id}:illegal-runtime-transition:${previousGate.status}->${gate.status}`);
  }
  if (gate.status === 'APPROVED') verifyApprovedGate(gate, previousGate);
}

for (const tr of next.transitionHistory ?? []) {
  const current = nextGates.get(tr.gateRef);
  const previousGate = prevGates.get(tr.gateRef);
  if (!tr.gateRef) continue;
  if (!current) { fail(`transition:${tr.gateRef}:dangling-gate`); continue; }
  if (previousGate && previousGate.status === current.status && tr.from !== tr.to) {
    fail(`transition:${tr.gateRef}:transition-does-not-reflect-state-change:${tr.from}->${tr.to}`);
  }
  if (tr.from === 'RECOMMENDED' && tr.to === 'APPROVED' && current.humanRequired) {
    fail(`transition:${tr.gateRef}:direct-recommended-to-approved-for-human-gate`);
  }
}

if (previous.currentPhase !== next.currentPhase) {
  const matches = (next.transitionHistory ?? []).filter((tr) => tr.from === previous.currentPhase && tr.to === next.currentPhase && !tr.gateRef);
  const gatedMatches = (next.transitionHistory ?? []).filter((tr) => tr.from === previous.currentPhase && tr.to === next.currentPhase && tr.gateRef);
  if (matches.length === 0 && gatedMatches.length === 0) fail(`phase:${previous.currentPhase}->${next.currentPhase}:missing-runtime-transition-evidence`);
  if (previous.blockers?.length && !next.blockers?.length) {
    // Clearing a blocker is allowed only with explicit evidence in the phase transition record.
    const transition = matches[0] ?? gatedMatches[0];
    if (!transition?.evidenceRefs?.length) fail(`phase:${previous.currentPhase}->${next.currentPhase}:blocker-clear-without-evidence`);
  }
}

const prevApproved = new Map((previous.approvedDecisions ?? []).filter((d) => d.status === 'approved').map((d) => [d.id, d]));
for (const decision of next.approvedDecisions ?? []) {
  if (decision.status !== 'approved') continue;
  if (!decision.approvalGateId) { fail(`decision:${decision.id}:approved-without-approvalGateId`); continue; }
  const gate = nextGates.get(decision.approvalGateId);
  if (!gate || gate.status !== 'APPROVED') fail(`decision:${decision.id}:approved-without-approved-gate`);
  if (!prevApproved.has(decision.id)) {
    const tr = approvedTransition(decision.approvalGateId);
    if (!tr) fail(`decision:${decision.id}:new-approved-decision-without-approval-transition`);
  }
}

if (errors.length) {
  console.error('RUNTIME_TRANSITION_BLOCKED');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log(`RUNTIME_TRANSITION_OK previousPhase=${previous.currentPhase} nextPhase=${next.currentPhase} authorityBound=true gateTransitionsBound=true`);
