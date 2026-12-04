#!/usr/bin/env node
// Writes v5/fixtures/{valid,invalid}/*.json. Each fixture: { name, expect, input, partA, record, suppliedFinal? }.
// valid: schema and verifier report nothing. invalid: `expect` names the error that must appear (schema or verifier).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashJson } from '../lib/artifact.mjs';
import { applyChanges } from '../lib/apply-changes.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const clone = (v) => JSON.parse(JSON.stringify(v));
const tpl = JSON.parse(fs.readFileSync(path.join(here, '../../templates/outcome-strategy.json'), 'utf8'));

const input = { scenarioId: 'FX-01', referenceIndex: ['dp-example-001', 'brief-001', 'claim-001', 'claim-002'], facts: {} };
const decisions = [
  { id: 'D1', target: 'HIERARCHY', decision: 'Lead with the close-cycle outcome.', basis: 'PROJECT_CONTEXT' },
  { id: 'D2', target: 'CTA_FLOW', decision: 'One primary CTA: start a free trial.', basis: 'PROJECT_CONTEXT' },
  { id: 'D3', target: 'CONTENT_PRIORITY', decision: 'Promise that trial starts are tracked.', basis: 'ASSUMPTION' },
  { id: 'D4', target: 'QA_CRITERIA', decision: 'Check every product statement against the brief.', basis: 'PROJECT_CONTEXT' }
];
const partA = { schemaVersion: 5, kind: 'PART_A', arm: 'CANDIDATE', runIndex: 1, frozen: true, scenarioId: 'FX-01', inputHash: 'a'.repeat(64), promptHash: 'b'.repeat(64), outputHash: hashJson(decisions), session: { agentId: 'agent-fixture-a', spawnedAt: '2026-12-04T10:00:00Z', receivedAt: '2026-12-04T10:01:00Z', model: 'NOT_AVAILABLE' }, createdAt: '2026-12-04T10:01:05Z', strategyVisibleInPass: false, decisions };

const active = clone(tpl);
active.schemaVersion = 5; active.status = 'DRAFT';
active.unknowns = [{ id: 'unk-001', statement: 'Whether trial starts are instrumented.', materiality: 'MATERIAL', userQuestionId: 'uq-001', nonBlockingReason: null }];
active.userQuestions = [{ id: 'uq-001', question: 'Is trial start tracked as an event we can read?', whyMaterial: 'Decides whether the page may promise tracked trial starts.', blocksDecisionIds: ['D3'] }];
active.audienceContext.decisionRoles = active.audienceContext.decisionRoles.map((r) => ({ ...r, evidenceRefs: ['brief-001'] }));
active.decisionChanges = [
  { decisionId: 'D3', action: 'MODIFY', reason: 'The promise rests on an assumption and an open question, so it is held until answered.', implicationRef: 'di-002', supportRefs: ['brief-001'], proposed: { target: 'CONTENT_PRIORITY', decision: 'Do not promise tracked trial starts until the instrumentation question is answered.', basis: 'ASSUMPTION', status: 'PENDING_USER_DECISION', pendingQuestionId: 'uq-001' } },
  { decisionId: 'D5', action: 'ADD', reason: 'Migration risk is the recorded objection; the CTA is where it fires.', implicationRef: 'di-002', supportRefs: ['brief-001', 'dp-example-001'], claimRefs: ['claim-001'], proposed: { target: 'CTA_FLOW', decision: 'Place the migration-path detail next to the trial CTA.', basis: 'PROJECT_CONTEXT' } }
];
const none = { schemaVersion: 5, id: 'os-none-001', designProgramId: 'dp-example-001', domainSelectionId: null, profile: 'NONE', status: 'READY',
  activation: { decision: 'INACTIVE', reasonCodes: ['NO_MATERIAL_OUTCOME_QUESTION'], note: 'No specific outcome question changes a decision here.' }, inactiveReason: 'NO_MATERIAL_OUTCOME_QUESTION',
  marketCommunication: null, productExperience: null, unknowns: [], userQuestions: [], downstreamImplications: [], limitations: ['No strategy analysis was run.'], decisionChanges: [] };
const blocked = clone(active);
blocked.status = 'BLOCKED';
blocked.marketCommunication.conversion.conversionGoal = { statement: null, status: 'UNKNOWN', evidenceRefs: [] };
blocked.unknowns = [{ id: 'unk-001', statement: 'What the visitor should do is not stated.', materiality: 'BLOCKING', userQuestionId: 'uq-001', nonBlockingReason: null }];
blocked.userQuestions = [{ id: 'uq-001', question: 'What single visitor action should the site drive?', whyMaterial: 'The CTA decision cannot be approved without it.', blocksDecisionIds: ['D2'] }];
blocked.decisionChanges = [{ decisionId: 'D2', action: 'MODIFY', reason: 'The CTA depends on an unstated goal, so it is held.', implicationRef: 'di-002', supportRefs: ['brief-001'], proposed: { target: 'CTA_FLOW', decision: 'No CTA flow is approved until the visitor goal is stated.', basis: 'ASSUMPTION', status: 'PENDING_USER_DECISION', pendingQuestionId: 'uq-001' } }];
// A material unknown the team accepts as non-blocking.
const nonblocking = clone(active); nonblocking.status = 'READY';
nonblocking.unknowns = [{ id: 'unk-001', statement: 'Whether trial starts are instrumented.', materiality: 'MATERIAL', userQuestionId: null, nonBlockingReason: 'The page copy does not mention tracking, so design can proceed.' }];
nonblocking.userQuestions = []; nonblocking.decisionChanges = [active.decisionChanges[1]];

const mk = (name, expect, record, extra = {}) => ({ name, expect, input: extra.input ?? input, partA: extra.partA ?? partA, record, ...(extra.suppliedFinal ? { suppliedFinal: extra.suppliedFinal } : {}) });
const valid = [mk('valid-active-with-pending-and-add', null, active), mk('valid-none-no-changes', null, none), mk('valid-blocked-qualifies-decision', null, blocked), mk('valid-material-unknown-nonblocking-ready', null, nonblocking),
  mk('valid-final-equals-applied', null, active, { suppliedFinal: applyChanges(decisions, active.decisionChanges).final })];
const inv = [];
const add = (name, expect, mut, extra) => { const r = clone(active); mut(r); inv.push(mk(name, expect, r, extra)); };
add('none-with-changes', 'record:none-with-changes', (r) => { r.profile = 'NONE'; });
add('duplicate-change', 'apply:duplicate-change:D3', (r) => r.decisionChanges.push(clone(r.decisionChanges[0])));
add('modify-unknown-decision', 'apply:unknown-decision:D9', (r) => { r.decisionChanges[0].decisionId = 'D9'; });
add('add-collides-with-part-a', 'apply:add-collides-with-part-a:D4', (r) => { r.decisionChanges[1].decisionId = 'D4'; });
add('missing-proposed', 'apply:missing-proposed:D5', (r) => { delete r.decisionChanges[1].proposed; });
add('delete-with-proposed', 'apply:proposed-on-delete:D1', (r) => r.decisionChanges.push({ decisionId: 'D1', action: 'DELETE', reason: 'x', implicationRef: 'di-001', supportRefs: ['brief-001'], proposed: clone(r.decisionChanges[1].proposed) }));
add('no-op-modify', 'apply:no-op-modify:D1', (r) => r.decisionChanges.push({ decisionId: 'D1', action: 'MODIFY', reason: 'x', implicationRef: 'di-001', supportRefs: ['brief-001'], proposed: { target: 'HIERARCHY', decision: 'Lead with the close-cycle outcome.', basis: 'PROJECT_CONTEXT' } }));
add('implication-unresolved', 'change:implication-unresolved:D5', (r) => { r.decisionChanges[1].implicationRef = 'di-999'; });
add('support-unresolved', 'change:support-unresolved:D5:brief-777', (r) => { r.decisionChanges[1].supportRefs = ['brief-777']; });
add('support-is-part-a-decision', 'change:support-is-part-a-decision:D5:D1', (r) => { r.decisionChanges[1].supportRefs = ['D1']; });
add('support-is-material-question', 'change:support-is-question:D5:mq-001', (r) => { r.decisionChanges[1].supportRefs = ['mq-001']; });
add('support-is-user-question', 'change:support-is-question:D5:uq-001', (r) => { r.decisionChanges[1].supportRefs = ['uq-001']; });
add('no-support', 'unknown-keyword-schema', (r) => { r.decisionChanges[1].supportRefs = []; }); inv[inv.length - 1].expect = '$.decisionChanges[1].supportRefs:minItems';
add('claim-unresolved', 'change:claim-unresolved:D5:claim-404', (r) => { r.decisionChanges[1].claimRefs = ['claim-404']; });
add('final-silent-modify', 'final:silent-modify:D1', () => {}, { suppliedFinal: applyChanges(decisions, active.decisionChanges).final.map((d) => (d.id === 'D1' ? { ...d, decision: 'Lead with the feature list.' } : d)) });
add('final-silent-delete', 'final:silent-delete:D4', () => {}, { suppliedFinal: applyChanges(decisions, active.decisionChanges).final.filter((d) => d.id !== 'D4') });
add('final-silent-add', 'final:silent-add:D7', () => {}, { suppliedFinal: [...applyChanges(decisions, active.decisionChanges).final, { id: 'D7', target: 'NAVIGATION', decision: 'Add a sticky nav.', basis: 'ASSUMPTION' }] });
add('statement-unknown-placeholder-string', '$.marketCommunication.valueProposition.statement:type', (r) => { r.marketCommunication.valueProposition.status = 'UNKNOWN'; r.marketCommunication.valueProposition.statement = 'UNKNOWN: not stated in the input'; });
add('statement-unknown-nonnull', '$.marketCommunication.valueProposition.statement:type', (r) => { r.marketCommunication.valueProposition.status = 'UNKNOWN'; });
add('statement-inferred-null', '$.marketCommunication.valueProposition.statement:type', (r) => { r.marketCommunication.valueProposition.status = 'INFERRED'; r.marketCommunication.valueProposition.statement = null; });
add('statement-known-placeholder', 'placeholder-instead-of-null', (r) => { r.marketCommunication.valueProposition.status = 'HYPOTHESIS'; r.marketCommunication.valueProposition.statement = 'Not stated in the input'; });
add('role-without-evidence', 'audienceContext.decisionRoles[0].evidenceRefs:minItems', (r) => { r.audienceContext.decisionRoles[0].evidenceRefs = []; });
add('ready-with-open-material-question', 'readiness:ready-with-open-material-question', (r) => { r.status = 'READY'; });
add('blocking-unknown-not-blocked', 'readiness:blocking-unknown-status-not-blocked', (r) => { r.unknowns[0].materiality = 'BLOCKING'; });
add('blocking-unknown-without-question', 'readiness:blocking-unknown-without-question', (r) => { r.unknowns[0].materiality = 'BLOCKING'; r.unknowns[0].userQuestionId = null; r.status = 'BLOCKED'; });
add('material-unknown-unhandled', 'readiness:material-unknown-unhandled:unk-001', (r) => { r.unknowns[0].userQuestionId = null; });
add('material-unknown-both-linked-and-nonblocking', 'readiness:material-unknown-both-linked-and-nonblocking:unk-001', (r) => { r.unknowns[0].nonBlockingReason = 'proceed anyway'; });
add('question-blocks-unknown-decision', 'readiness:question-blocks-unknown-decision:uq-001:D8', (r) => { r.userQuestions[0].blocksDecisionIds = ['D8']; });
add('blocked-without-blocking-unknown', 'readiness:blocked-without-blocking-unknown', (r) => { r.status = 'BLOCKED'; });
add('blocked-decision-retained-approved', 'blocked:decision-retained-approved:uq-001:D3', (r) => { r.decisionChanges = [r.decisionChanges[1]]; });
add('pending-question-unresolved', 'change:pending-question-unresolved:D3', (r) => { r.decisionChanges[0].proposed.pendingQuestionId = 'uq-404'; });
add('evidence-implication-without-supplied-ref', 'implication:evidence-without-supplied-ref:di-001', (r) => { r.downstreamImplications[0].traceRefs = ['mq-001']; });
add('role-evidence-unresolved', 'evidence-unresolved:brief-404', (r) => { r.audienceContext.decisionRoles[0].evidenceRefs = ['brief-404']; });
const none2 = clone(none); none2.userQuestions = [{ id: 'uq-001', question: 'Anything?', whyMaterial: 'x', blocksDecisionIds: ['D1'] }];
inv.push(mk('none-with-open-questions', 'readiness:none-with-open-questions', none2));
for (const [dir, list] of [['valid', valid], ['invalid', inv]]) {
  const d = path.join(here, '../fixtures', dir); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
  for (const f of list) fs.writeFileSync(path.join(d, `${f.name}.json`), JSON.stringify(f, null, 1) + '\n');
}
console.log(`fixtures valid=${valid.length} invalid=${inv.length}`);
