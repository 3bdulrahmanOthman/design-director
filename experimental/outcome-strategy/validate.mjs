#!/usr/bin/env node
// Experimental validator for the Outcome Strategy capability (issue #27).
//
// Scope: this file validates only artifacts under experimental/outcome-strategy/.
// It is not wired into the runtime workflow, does not read runtime state, and does
// not assert anything about live agent quality. Static contract validation and
// observed execution are reported separately (see results/FINAL-REPORT.md).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSchema } from '../../scripts/validate-runtime-artifact.mjs';
import { loadExecutionState, checkExecution, executionNegativeFixtures } from './lib/execution-contract.mjs';
import { runExecutionSelfTest } from './evals/execution-selftest/selftest.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const repoRoot = path.resolve(root, '..', '..');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const schema = readJson(path.join(root, 'schemas/outcome-strategy.schema.json'));

const errors = [];
const fail = (where, message) => errors.push(`${where}:${message}`);
const isNonEmptyString = (v) => typeof v === 'string' && v.length > 0;
const refs = (v) => (Array.isArray(v) ? v.filter(isNonEmptyString) : []);

// Candidate profile routing. Experimental only: this function is the experiment's
// proposal, not canonical routing. Canonical routing lives in registries/domain-routing.json.
export function routeProfile({ outputClass, taskSignals = [], materialOutcomeQuestion = false }) {
  const marketingClasses = new Set(['MARKETING_SITE', 'EXPERIENTIAL_SITE']);
  const productClasses = new Set(['PRODUCT_UI', 'DASHBOARD', 'MOBILE_APP']);
  if (!materialOutcomeQuestion) return 'NONE';
  if (marketingClasses.has(outputClass) || taskSignals.includes('conversion-oriented')) {
    return 'MARKET_COMMUNICATION';
  }
  if (productClasses.has(outputClass) || taskSignals.includes('product-flow')) {
    return 'PRODUCT_EXPERIENCE';
  }
  return 'NONE';
}

function checkRefs(where, list, context) {
  for (const r of refs(list)) {
    if (context && Array.isArray(context.refs) && !context.refs.includes(r)) {
      fail(where, `unknown-ref:${r}`);
    }
  }
}

function checkSemantics(where, record, context) {
  const { profile, activation, marketCommunication: mkt, productExperience: prod } = record;

  // R1-R3: profile and section consistency, and the inactive path.
  if (profile === 'MARKET_COMMUNICATION') {
    if (!mkt) fail(where, 'profile:market-section-missing');
    if (prod) fail(where, 'profile:product-section-not-allowed');
    if (activation?.decision !== 'ACTIVE') fail(where, 'activation:must-be-active');
    if (record.inactiveReason) fail(where, 'activation:inactive-reason-not-allowed');
  } else if (profile === 'PRODUCT_EXPERIENCE') {
    if (!prod) fail(where, 'profile:product-section-missing');
    if (mkt) fail(where, 'profile:market-section-not-allowed');
    if (activation?.decision !== 'ACTIVE') fail(where, 'activation:must-be-active');
    if (record.inactiveReason) fail(where, 'activation:inactive-reason-not-allowed');
  } else {
    if (mkt || prod) fail(where, 'profile:none-carrying-section');
    if (activation?.decision !== 'INACTIVE') fail(where, 'activation:none-must-be-inactive');
    if (!record.inactiveReason) fail(where, 'activation:none-needs-inactive-reason');
  }

  // R5: an EVIDENCED statement must cite evidence.
  const evidenced = [];
  if (mkt) {
    evidenced.push(['valueProposition', mkt.valueProposition?.status, refs(mkt.valueProposition?.evidenceRefs)]);
    evidenced.push(['positioning', mkt.positioning?.status, refs(mkt.positioning?.evidenceRefs)]);
    evidenced.push(['conversionGoal', mkt.conversion?.conversionGoal?.status, refs(mkt.conversion?.conversionGoal?.evidenceRefs)]);
  }
  if (prod) {
    evidenced.push(['desiredOutcome', prod.desiredOutcome?.status, refs(prod.desiredOutcome?.evidenceRefs)]);
  }
  for (const [name, status, evidence] of evidenced) {
    if (status === 'EVIDENCED' && evidence.length === 0) fail(where, `evidence:${name}-evidenced-without-refs`);
    checkRefs(`${where}:${name}`, evidence, context);
  }

  // R6: a measured signal needs evidence; R12: a proposed signal must not carry an
  // invented percentage, because a number presented as a target is indistinguishable
  // from a fabricated metric without instrumentation evidence.
  for (const [i, s] of (prod?.successSignals ?? []).entries()) {
    if (s.kind === 'MEASURED') {
      if (refs(s.evidenceRefs).length === 0) fail(where, `signals:${i}:measured-without-evidence`);
      checkRefs(`${where}:signals:${i}`, s.evidenceRefs, context);
    }
    if (s.kind === 'PROPOSED' && /\d\s*%|\d+(\.\d+)?\s*percent/i.test(s.signal)) {
      fail(where, `signals:${i}:proposed-numeric-target`);
    }
  }

  // R7: an observed or instrumented conversion event needs a statement and evidence.
  const ev = mkt?.conversion?.conversionEvent;
  if (ev) {
    if (['OBSERVED', 'INSTRUMENTED'].includes(ev.observability)) {
      if (!isNonEmptyString(ev.statement)) fail(where, 'conversion:event-statement-missing');
      if (refs(ev.evidenceRefs).length === 0) fail(where, 'conversion:event-without-evidence');
      checkRefs(`${where}:conversionEvent`, ev.evidenceRefs, context);
    }
    if (ev.observability === 'NOT_OBSERVABLE' && isNonEmptyString(ev.statement) && refs(ev.evidenceRefs).length === 0) {
      fail(where, 'conversion:not-observable-claim-without-evidence');
    }
  }

  // R8-R9: a missing proof status must be recorded as a proof gap, and every gap must
  // point at a real claim in this record. Proof gaps are a view; they never replace claims.
  const claimIds = new Set((mkt?.claims ?? []).map((c) => c.claimId));
  for (const [i, c] of (mkt?.claims ?? []).entries()) {
    if (c.proofStatus === 'MISSING' && refs(c.proofRefs).length > 0) fail(where, `claims:${i}:missing-with-proof-refs`);
    if (c.proofStatus === 'SUPPORTED' && refs(c.proofRefs).length === 0) fail(where, `claims:${i}:supported-without-proof`);
    checkRefs(`${where}:claims:${i}`, c.proofRefs, context);
  }
  for (const [i, g] of (record.proofGaps ?? []).entries()) {
    if (!claimIds.has(g.claimRef)) fail(where, `proofGaps:${i}:unknown-claim:${g.claimRef}`);
  }
  for (const c of mkt?.claims ?? []) {
    if (c.proofStatus === 'MISSING' && !(record.proofGaps ?? []).some((g) => g.claimRef === c.claimId)) {
      fail(where, `claims:${c.claimId}:missing-proof-not-recorded`);
    }
  }

  // R10: a resolved conflict needs a resolution and evidence.
  for (const [i, c] of (record.conflicts ?? []).entries()) {
    if (isNonEmptyString(c.resolution) && refs(c.evidenceRefs).length === 0) {
      fail(where, `conflicts:${i}:resolved-without-evidence`);
    }
    checkRefs(`${where}:conflicts:${i}`, c.evidenceRefs, context);
  }

  // R4: a blocking unknown blocks the record.
  const blocking = (record.unknowns ?? []).filter((u) => u.materiality === 'BLOCKING');
  if (blocking.length > 0 && record.status !== 'BLOCKED') fail(where, 'unknowns:blocking-but-status-not-blocked');
  if (record.status === 'BLOCKED' && blocking.length === 0) fail(where, 'status:blocked-without-blocking-unknown');

  // R11: an evidence-based implication must trace to something; inference must say why.
  for (const [i, d] of (record.downstreamImplications ?? []).entries()) {
    if (refs(d.traceRefs).length === 0) fail(where, `implications:${i}:no-trace`);
    if (d.basis === 'EVIDENCE' && !isNonEmptyString(d.rationale)) fail(where, `implications:${i}:evidence-without-rationale`);
    checkRefs(`${where}:implications:${i}`, d.traceRefs, context);
  }

  // R14: ids are unique across the record's own lists.
  const ids = [
    ...(record.assumptions ?? []).map((x) => x.id),
    ...(record.unknowns ?? []).map((x) => x.id),
    ...(record.conflicts ?? []).map((x) => x.id),
    ...(record.proofGaps ?? []).map((x) => x.id),
    ...(record.downstreamImplications ?? []).map((x) => x.id)
  ];
  if (new Set(ids).size !== ids.length) fail(where, 'ids:duplicate');

  // R15: a role distinction needs evidence; without evidence the audience stays single.
  const roles = record.audienceContext?.decisionRoles ?? [];
  if (roles.length > 1) {
    for (const [i, r] of roles.entries()) {
      if (refs(r.evidenceRefs).length === 0) fail(where, `roles:${i}:role-without-evidence`);
      checkRefs(`${where}:roles:${i}`, r.evidenceRefs, context);
    }
  }

  // R16: the record must reference a Design Program, and must not restate product truth.
  if (!isNonEmptyString(record.designProgramId)) fail(where, 'designProgramId:missing');
  for (const forbidden of ['product', 'audience', 'primaryJob', 'knowns', 'unknownsCount']) {
    if (Object.prototype.hasOwnProperty.call(record, forbidden)) fail(where, `duplicate-truth:${forbidden}`);
  }
}

function validateRecord(where, record, context) {
  const shapeErrors = validateSchema(repoRoot, record, schema);
  for (const e of shapeErrors) fail(where, `schema:${e}`);
  if (shapeErrors.length === 0) checkSemantics(where, record, context);
}

// 1) Template must be schema-valid and semantically valid.
const template = readJson(path.join(root, 'templates/outcome-strategy.json'));
validateRecord('template', template, { refs: ['dp-example-001', 'ds-example-001', 'brief-001', 'claim-001'] });

// 2) Fixtures: each file is { context?, record } or { context?, record, expectedError }.
const fixtureDir = path.join(root, 'evals/fixtures');
let fixtureCount = 0;
for (const kind of ['valid', 'invalid']) {
  const dir = path.join(fixtureDir, kind);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    fixtureCount += 1;
    const where = `fixture:${kind}/${file}`;
    const doc = readJson(path.join(dir, file));
    const before = errors.length;
    validateRecord(where, doc.record, doc.context);
    if (kind === 'valid' && errors.length !== before) continue;
    if (kind === 'invalid') {
      if (errors.length === before) {
        fail(where, 'expected-an-error-but-record-passed');
      } else if (doc.expectedError) {
        const hit = errors.slice(before).some((e) => e.includes(doc.expectedError));
        if (!hit) fail(where, `wrong-error:expected:${doc.expectedError}:got:${errors.slice(before).join('|')}`);
        errors.length = before;
      } else {
        errors.length = before;
      }
    }
  }
}

// 3) Profile routing expectations.
const expectedDir = path.join(root, 'evals/expected');
let routingCount = 0;
if (fs.existsSync(expectedDir)) {
  for (const file of fs.readdirSync(expectedDir).filter((f) => f.endsWith('.json')).sort()) {
    const doc = readJson(path.join(expectedDir, file));
    if (!doc.input) continue;
    routingCount += 1;
    const got = routeProfile(doc.input);
    if (got !== doc.expectedProfile) fail(`routing:${file}`, `expected:${doc.expectedProfile}:got:${got}`);
  }
}

// 4) Every scenario must declare a profile and a materiality flag, and every primary
// scenario must have both a baseline and a candidate run record or an explicit NOT_RUN.
const scenarioDir = path.join(root, 'evals/scenarios');
const resultsDir = path.join(root, 'results');
let scenarioCount = 0;
if (fs.existsSync(scenarioDir)) {
  for (const file of fs.readdirSync(scenarioDir).filter((f) => f.endsWith('.json')).sort()) {
    scenarioCount += 1;
    const s = readJson(path.join(scenarioDir, file));
    for (const field of ['id', 'title', 'outputClass', 'taskSignals', 'materialOutcomeQuestion', 'expectedProfile']) {
      if (s[field] === undefined) fail(`scenario:${file}`, `missing:${field}`);
    }
    if (routeProfile(s) !== s.expectedProfile) fail(`scenario:${file}`, `routing-mismatch:${routeProfile(s)}:${s.expectedProfile}`);
    // v1 scenarios are historical inputs (see results/historical-2026-12-03/PROVENANCE.md).
    // They are kept for traceability of the first pass and are not part of the live suite,
    // so they carry no run requirement. The v2 suite below does.
    if (s.runsExpected === true) {
      for (const arm of ['BASELINE', 'CANDIDATE']) {
        const p = path.join(resultsDir, 'runs', s.id, `${arm.toLowerCase()}.json`);
        if (!fs.existsSync(p)) fail(`scenario:${file}`, `missing-run-record:${arm}`);
      }
    }
  }
}

// 5) Execution evidence: shape first, then the rules that connect scenario -> run ->
// raw output -> strategy artifact -> scorecard -> summary. The rules live in
// lib/execution-contract.mjs and are themselves tested by negative fixtures below.
const execState = loadExecutionState(root);
const runSchema = readJson(path.join(root, 'schemas/run-record.schema.json'));
const scorecardSchema = readJson(path.join(root, 'schemas/scorecard.schema.json'));
const summarySchema = readJson(path.join(root, 'schemas/summary.schema.json'));

for (const { file, doc } of [...execState.runs, ...execState.notRuns]) {
  for (const e of validateSchema(repoRoot, doc, runSchema)) fail(file, `schema:${e}`);
}
for (const { file, doc } of execState.scorecards) {
  for (const e of validateSchema(repoRoot, doc, scorecardSchema)) fail(file, `schema:${e}`);
}
if (execState.summary) {
  for (const e of validateSchema(repoRoot, execState.summary, summarySchema)) fail('results/SUMMARY.json', `schema:${e}`);
}

// A strategy artifact is validated exactly as a standalone record: schema first, then
// the semantic rules.
const validateArtifact = (doc) => {
  const shapeErrors = validateSchema(repoRoot, doc, schema);
  if (shapeErrors.length) return shapeErrors.map((e) => `schema:${e}`);
  const saved = errors.length;
  checkSemantics('artifact', doc, undefined);
  return errors.splice(saved).map((e) => e.replace(/^artifact:/, ''));
};
const execDeps = { root, validateArtifact };
for (const e of checkExecution(execState, execDeps)) fail('execution', e);

// 6) The execution rules are exercised against deliberately broken copies of the real
// state. A rule that stops firing on its own breakage fails the suite.
let negativeCount = 0;
const selfTest = runExecutionSelfTest({
  artifactDoc: readJson(path.join(root, 'templates/outcome-strategy.json')),
  validateArtifact
});
for (const e of selfTest.validErrors) fail('execution-selftest:valid-state', e);
for (const e of selfTest.summaryErrors) fail('execution-selftest:summary', e);
for (const c of selfTest.cases) {
  negativeCount += 1;
  if (!c.errors.some((e) => e.includes(c.code))) {
    fail(`execution-fixture:${c.name}`, `rule-did-not-fire:${c.code}`);
  }
}
// The same fixtures against the real state, so the rules keep firing as real runs land.
for (const c of executionNegativeFixtures(execState, execDeps)) {
  negativeCount += 1;
  if (!c.errors.some((e) => e.includes(c.code))) {
    fail(`execution-fixture:${c.name}`, `rule-did-not-fire:${c.code}`);
  }
}

if (errors.length) {
  console.error('OUTCOME_STRATEGY_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log(
  `OUTCOME_STRATEGY_CONTRACT_OK fixtures=${fixtureCount} routing=${routingCount} scenarios=${scenarioCount} execution=${execState.runs.length + execState.notRuns.length + execState.scorecards.length} negative=${negativeCount}`
);
