#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const fail = (m) => { console.error(`OPERATION_ROUTING_FAIL:${m}`); process.exit(2); };
const registry = JSON.parse(read('registries/operations.json'));
const schema = JSON.parse(read('schemas/operation-intent.schema.json'));
if (registry?.schemaVersion !== 1 || !registry.operations || typeof registry.operations !== 'object' || Array.isArray(registry.operations)) fail('registry-root');
if (process.exitCode) process.exit(2);
const input = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'templates/operation-intent.json');
let intent;
try { intent = JSON.parse(fs.readFileSync(input, 'utf8')); } catch (e) { fail(`intent-json:${e.message}`); }
if (!intent || typeof intent !== 'object' || Array.isArray(intent)) fail('intent-object');
const expected = ['CREATE','REDESIGN','CRITIQUE','AUDIT','POLISH','HARDEN','ADAPT','OPTIMIZE','SPECIFY'];
const actual = Object.keys(registry.operations);
if (JSON.stringify(actual) !== JSON.stringify(expected)) fail('operation-registry-order-or-set');
const schemaOperations = schema?.properties?.operation?.enum;
if (!Array.isArray(schemaOperations) || JSON.stringify(schemaOperations) !== JSON.stringify([...expected, null])) fail('schema-registry-drift');
if (!Array.isArray(schema.required) || schema.required.join('|') !== 'schemaVersion|id|operation|source|confidence|status|scope|requestedOutcome|rationale|constraints|alternatives') fail('schema-required-contract');
for (const id of expected) {
  const p = registry.operations[id];
  for (const key of ['label','intent','activate','avoid','defaultDeliverable']) if (p[key] === undefined) fail(`${id}:missing:${key}`);
  if (!Array.isArray(p.activate) || !p.activate.length || !Array.isArray(p.avoid) || !p.avoid.length) fail(`${id}:empty-routing-contract`);
}
if (!Array.isArray(registry.operations.CRITIQUE?.avoid) || registry.operations.CRITIQUE.avoid.every(x => !/modify|edit/i.test(x))) fail('critique-edit-boundary-missing');
if (!Array.isArray(registry.operations.AUDIT?.avoid) || registry.operations.AUDIT.avoid.every(x => !/modify|edit/i.test(x))) fail('audit-edit-boundary-missing');
if (process.exitCode) process.exit(2);
for (const key of Object.keys(intent)) if (!['schemaVersion','id','operation','source','confidence','status','scope','requestedOutcome','rationale','constraints','alternatives'].includes(key)) fail(`unknown-property:${key}`);
if (intent.schemaVersion !== 1 || typeof intent.id !== 'string' || !intent.id.trim()) fail('identity');
if (!['USER_EXPLICIT','INFERRED'].includes(intent.source)) fail('source');
if (typeof intent.confidence !== 'number' || intent.confidence < 0 || intent.confidence > 1) fail('confidence');
if (typeof intent.scope !== 'string' || !intent.scope.trim() || typeof intent.requestedOutcome !== 'string' || !intent.requestedOutcome.trim() || typeof intent.rationale !== 'string' || !intent.rationale.trim()) fail('intent-text');
if (!Array.isArray(intent.constraints) || intent.constraints.some(x => typeof x !== 'string') || !Array.isArray(intent.alternatives) || intent.alternatives.some(x => typeof x !== 'string' || !x.trim()) || new Set(intent.alternatives).size !== intent.alternatives.length) fail('intent-arrays');
if (intent.operation !== null && typeof intent.operation !== 'string') fail('operation-type');
if (intent.operation !== null && !expected.includes(intent.operation)) fail('unknown-operation');
if (intent.status === 'RESOLVED') {
  if (!expected.includes(intent.operation)) fail('resolved-operation-required');
  if (intent.alternatives.length) fail('resolved-intent-has-alternatives');
} else if (intent.status === 'NEEDS_CLARIFICATION') {
  if (intent.operation !== null || intent.alternatives.length < 2) fail('clarification-requires-null-operation-and-two-alternatives');
} else fail('status');
if (process.exitCode) process.exit(2);
if (!read('core/operation-routing.md').includes('Task class') || !read('core/operation-routing.md').includes('Task mode')) fail('orthogonal-dimensions-not-documented');
if (!read('core/director.md').includes('Operation Intent')) fail('director-not-integrated');
if (!read('core/preflight.md').includes('operationIntentId')) fail('preflight-not-integrated');
if (!read('SKILL.md').includes('core/operation-routing.md')) fail('skill-entrypoint-not-integrated');
console.log(`OPERATION_ROUTING_OK operations=${expected.length} status=${intent.status}`);
