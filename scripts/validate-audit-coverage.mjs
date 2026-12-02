#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const input = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'templates/audit-coverage.json');
const fail = (m) => { console.error(`AUDIT_COVERAGE_FAIL:${m}`); process.exitCode = 2; };
let ledger;
try { ledger = JSON.parse(fs.readFileSync(input, 'utf8')); } catch (e) { fail(`json:${e.message}`); process.exit(2); }
if (!ledger || typeof ledger !== 'object' || Array.isArray(ledger)) { fail('root-object'); process.exit(2); }
const allowedTop = new Set(['schemaVersion','id','subject','scope','checks','coverage','completion','decision']);
for (const key of Object.keys(ledger)) if (!allowedTop.has(key)) fail(`unknown-property:${key}`);
const statuses = new Set(['NOT_CHECKED','PASS','FAIL','NOT_APPLICABLE','BLOCKED']);
const classes = new Set(['DEFECT','IMPROVEMENT','OWNER_DECISION']);
if (ledger.schemaVersion !== 1) fail('schema-version');
if (typeof ledger.id !== 'string' || !ledger.id.trim()) fail('id');
if (typeof ledger.subject !== 'string' || !ledger.subject.trim()) fail('subject');
if (!Array.isArray(ledger.scope) || !ledger.scope.length) { fail('scope-empty'); process.exit(2); }
if (!Array.isArray(ledger.checks) || !ledger.checks.length) { fail('checks-empty'); process.exit(2); }
const scopeIds = Array.isArray(ledger.scope) ? ledger.scope.map(x => x?.id) : [];
const checkIds = Array.isArray(ledger.checks) ? ledger.checks.map(x => x?.scopeId) : [];
if (scopeIds.some(x => typeof x !== 'string' || !x.trim()) || new Set(scopeIds).size !== scopeIds.length) fail('scope-empty-or-duplicate');
if (checkIds.some(x => typeof x !== 'string' || !x.trim()) || new Set(checkIds).size !== checkIds.length) fail('checks-empty-or-duplicate');
for (const item of ledger.scope ?? []) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) { fail('scope-item-type'); continue; }
  for (const key of Object.keys(item)) if (!['id','requirement','required'].includes(key)) fail(`scope-unknown-property:${key}`);
  if (typeof item.requirement !== 'string' || !item.requirement.trim() || typeof item.required !== 'boolean') fail(`scope-contract:${item.id}`);
}
if (process.exitCode) process.exit(2);
if (!(ledger.scope ?? []).some(x => x.required === true)) fail('no-required-checks');
if (scopeIds.length !== checkIds.length || scopeIds.some(id => !checkIds.includes(id)) || checkIds.some(id => !scopeIds.includes(id))) fail('scope-check-bijection');
const scopeById = new Map((ledger.scope ?? []).map(x => [x.id, x]));
for (const check of ledger.checks ?? []) {
  if (!check || typeof check !== 'object' || Array.isArray(check)) { fail('check-item-type'); continue; }
  for (const key of Object.keys(check)) if (!['scopeId','status','evidenceRefs','note','findingClass','severity'].includes(key)) fail(`check-unknown-property:${key}`);
  const scope = scopeById.get(check.scopeId);
  if (!scope) { fail(`unknown-scope:${check.scopeId}`); continue; }
  if (!statuses.has(check.status)) { fail(`status:${check.scopeId}`); continue; }
  if (!Array.isArray(check.evidenceRefs) || check.evidenceRefs.some(x => typeof x !== 'string' || !x.trim()) || new Set(check.evidenceRefs).size !== check.evidenceRefs.length) fail(`evidence-refs:${check.scopeId}`);
  if (typeof check.note !== 'string') fail(`note-type:${check.scopeId}`);
  const hasNote = typeof check.note === 'string' && check.note.trim().length > 0;
  if (['PASS','FAIL'].includes(check.status) && (!hasNote || !check.evidenceRefs?.length)) fail(`evidence-required:${check.scopeId}`);
  if (['NOT_APPLICABLE','BLOCKED'].includes(check.status) && !hasNote) fail(`rationale-required:${check.scopeId}`);
  if (check.status === 'FAIL' && !['DEFECT','OWNER_DECISION'].includes(check.findingClass)) fail(`failed-check-classification:${check.scopeId}`);
  if (check.findingClass && !classes.has(check.findingClass)) fail(`finding-class:${check.scopeId}`);
  if (check.status === 'FAIL' && check.findingClass === 'DEFECT' && !['CRITICAL','MAJOR','MINOR','INFO'].includes(check.severity)) fail(`defect-severity:${check.scopeId}`);
  if (check.severity && check.findingClass !== 'DEFECT') fail(`severity-requires-defect:${check.scopeId}`);
  if (check.status === 'PASS' && check.findingClass && check.findingClass !== 'IMPROVEMENT') fail(`pass-finding-must-be-improvement:${check.scopeId}`);
  if (check.status === 'NOT_CHECKED' && (check.evidenceRefs?.length || check.findingClass || check.severity || hasNote)) fail(`unchecked-has-result:${check.scopeId}`);
  if (['NOT_APPLICABLE','BLOCKED'].includes(check.status) && (check.findingClass || check.severity)) fail(`non-result-has-finding-class:${check.scopeId}`);
  if (check.status === 'FAIL' && check.findingClass === 'IMPROVEMENT') fail(`failed-requirement-cannot-be-improvement:${check.scopeId}`);
}
if (process.exitCode) process.exit(2);
const required = (ledger.scope ?? []).filter(x => x.required);
const completed = required.filter(s => ['PASS','FAIL','NOT_APPLICABLE'].includes((ledger.checks ?? []).find(c => c.scopeId === s.id)?.status));
const incomplete = required.some(s => ['NOT_CHECKED','BLOCKED'].includes((ledger.checks ?? []).find(c => c.scopeId === s.id)?.status));
const failed = (ledger.checks ?? []).some(c => c.status === 'FAIL');
const expectedCompletion = incomplete ? 'INCOMPLETE' : failed ? 'COMPLETE_WITH_FINDINGS' : 'COMPLETE';
const expectedDecision = incomplete ? 'BLOCKED' : failed ? 'FINDINGS' : 'PASS';
const percent = required.length ? Math.round((completed.length / required.length) * 10000) / 100 : 0;
if (!ledger.coverage || typeof ledger.coverage !== 'object' || Array.isArray(ledger.coverage)) fail('coverage-object');
for (const key of Object.keys(ledger.coverage ?? {})) if (!['requiredChecks','completedRequiredChecks','percent'].includes(key)) fail(`coverage-unknown-property:${key}`);
if (ledger.coverage?.requiredChecks !== required.length) fail('coverage-required-count');
if (ledger.coverage?.completedRequiredChecks !== completed.length) fail('coverage-completed-count');
if (ledger.coverage?.percent !== percent) fail('coverage-percent');
if (ledger.completion !== expectedCompletion) fail(`completion:${ledger.completion}!=${expectedCompletion}`);
if (ledger.decision !== expectedDecision) fail(`decision:${ledger.decision}!=${expectedDecision}`);
if (process.exitCode) process.exit(2);
console.log(`AUDIT_COVERAGE_OK required=${required.length} completed=${completed.length} coverage=${percent}% completion=${expectedCompletion} decision=${expectedDecision}`);
