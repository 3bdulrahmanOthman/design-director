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
import { checkDecisionBoundary } from './lib/decision-boundary.mjs';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const repoRoot = path.resolve(root, '..', '..');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const schema = readJson(path.join(root, 'schemas/outcome-strategy.schema.json'));
// Version 2 records are the evaluated first candidate. They stay checkable under the schema and
// rules they were produced against; new records are version 3.
const schemaV2 = readJson(path.join(root, 'schemas/archive/outcome-strategy.v2.schema.json'));
// Version 3 records (the second evaluation) stay checkable under their own archived schema.
const schemaV3 = readJson(path.join(root, 'schemas/archive/outcome-strategy.v3.schema.json'));
const schemaFor = (record) => (record?.schemaVersion === 2 ? schemaV2 : record?.schemaVersion === 3 ? schemaV3 : schema);

const errors = [];
const fail = (where, message) => errors.push(`${where}:${message}`);
const isNonEmptyString = (v) => typeof v === 'string' && v.length > 0;
const refs = (v) => (Array.isArray(v) ? v.filter(isNonEmptyString) : []);

// Candidate profile routing. Experimental only: this function is the experiment's
// proposal, not canonical routing. Canonical routing lives in registries/domain-routing.json.
//
// Activation needs a specific material question. Output class, a CTA, a task signal, a
// question that can merely be formulated, an offered list of sections, and a preserved or
// changed visual direction are not reasons to activate, and none of them is an input here:
// the direction never reaches this function, so it cannot influence the result.
//
// materialQuestion is either true (legacy flag: the scenario author asserts a specific,
// grounded question exists) or an object:
//   { specific, changesDecision, groundedRefs: [], resolvedByExistingEvidence }
export function isMaterialQuestion(q) {
  if (q === true) return true;
  if (!q || typeof q !== 'object') return false;
  return (
    q.specific === true &&
    q.changesDecision === true &&
    Array.isArray(q.groundedRefs) &&
    q.groundedRefs.length > 0 &&
    q.resolvedByExistingEvidence !== true
  );
}

export function routeProfile({ outputClass, taskSignals = [], materialOutcomeQuestion = false, materialQuestion }) {
  const marketingClasses = new Set(['MARKETING_SITE', 'EXPERIENTIAL_SITE']);
  const productClasses = new Set(['PRODUCT_UI', 'DASHBOARD', 'MOBILE_APP']);
  const material = materialQuestion !== undefined ? isMaterialQuestion(materialQuestion) : materialOutcomeQuestion === true;
  if (!material) return 'NONE';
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

// Questions that can be formulated for almost any project. They never justify activation.
const GENERIC_QUESTION = [
  /^\s*(what|which) (is|are) (the |our )?(main |primary |overall )?(outcome|outcomes|goal|goals|objective|objectives)\b/i,
  /\b(improve|increase|boost|maximi[sz]e|optimi[sz]e) (the )?(conversion|engagement|retention|sign-?ups?|growth)\b/i,
  /\bhow (can|do|should) we (make|help) (users|people|visitors) (more )?(engaged|convert)/i,
  /\bwhat should (the )?(page|app|dashboard|site|screen) (do|achieve)\??\s*$/i
];

function checkSemantics(where, record, context) {
  const { profile, activation, marketCommunication: mkt, productExperience: prod, direction } = record;
  const active = activation?.decision === 'ACTIVE';
  const implications = record.downstreamImplications ?? [];
  // Record-local ids (implications, constraints, gaps) are legal trace targets; everything
  // else must resolve in the canonical reference index for the scenario.
  const localIds = new Set([
    record.id,
    record.activation?.materialQuestion?.id,
    ...(record.assumptions ?? []).map((x) => x.id),
    ...(record.unknowns ?? []).map((x) => x.id),
    ...(record.conflicts ?? []).map((x) => x.id),
    ...(record.proofGaps ?? []).map((x) => x.id),
    ...(record.downstreamImplications ?? []).map((x) => x.id),
    ...(record.crossProfileConstraints ?? []).map((x) => x.id)
  ]);
  const known = (r) => !context || !Array.isArray(context.refs) || context.refs.includes(r) || localIds.has(r);

  // R1: profile and section consistency.
  if (profile === 'MARKET_COMMUNICATION') {
    if (!mkt) fail(where, 'profile:market-section-missing');
    if (prod) fail(where, 'profile:product-section-not-allowed');
  } else if (profile === 'PRODUCT_EXPERIENCE') {
    if (!prod) fail(where, 'profile:product-section-missing');
    if (mkt) fail(where, 'profile:market-section-not-allowed');
  } else if (mkt || prod) {
    fail(where, 'profile:none-carrying-section');
  }

  const v3 = record.schemaVersion >= 3;
  const reasonCodes = refs(activation?.reasonCodes);
  // R2: activation. A chosen profile is active; NONE is inactive and must say why.
  if (active) {
    if (profile === 'NONE') fail(where, 'activation:none-must-be-inactive');
    if (record.inactiveReason) fail(where, 'activation:inactive-reason-not-allowed');
    // R3: an active profile needs audience context, and it must be a reference, not a copy.
    if (!record.audienceContext) fail(where, 'audience:missing-for-active');
    const basis = refs(activation?.evidenceRefs);
    if (basis.length === 0 && !reasonCodes.includes('EXPLICIT_USER_INTENT')) {
      fail(where, 'activation:active-without-basis');
    }
    if (v3) {
      // R2b: activation rests on a specific material question that can change a named
      // downstream decision. Structural signals alone never qualify.
      if (!reasonCodes.includes('MATERIAL_QUESTION') && !reasonCodes.includes('EXPLICIT_USER_INTENT')) {
        fail(where, 'activation:structural-reasons-only');
      }
      const mq = activation?.materialQuestion;
      if (!mq) {
        fail(where, 'activation:active-without-material-question');
      } else {
        if (mq.resolvedByExistingEvidence) fail(where, 'activation:question-already-resolved');
        if (!/\?\s*$/.test(mq.question ?? '')) fail(where, 'activation:question-not-a-question');
        if (GENERIC_QUESTION.some((re) => re.test(mq.question ?? ''))) fail(where, 'activation:generic-question');
        for (const r of refs(mq.evidenceRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
        const changed = implications.filter((d) => refs(d.traceRefs).includes(mq.id));
        if (changed.length === 0) fail(where, 'activation:question-changes-no-decision');
      }
    }
  } else {
    if (profile !== 'NONE') fail(where, 'activation:profile-must-be-active');
    if (!record.inactiveReason) fail(where, 'activation:none-needs-inactive-reason');
    if (v3) {
      if (activation?.materialQuestion) fail(where, 'activation:inactive-with-material-question');
      const inactiveOk = ['EXISTING_EVIDENCE_SUFFICIENT', 'NO_MATERIAL_OUTCOME_QUESTION', 'PROFILE_NOT_APPLICABLE'];
      if (!reasonCodes.some((c) => inactiveOk.includes(c))) fail(where, 'activation:inactive-without-inactive-reason-code');
      if (reasonCodes.includes('MATERIAL_QUESTION')) fail(where, 'activation:inactive-claims-material-question');
    }
  }

  // R4: one evidence rule, applied everywhere. Anything asserted beyond UNKNOWN cites evidence.
  const asserted = [];
  if (mkt) {
    asserted.push(['valueProposition', mkt.valueProposition]);
    asserted.push(['positioning', mkt.positioning]);
    asserted.push(['conversionGoal', mkt.conversion?.conversionGoal]);
  }
  if (prod) {
    asserted.push(['desiredOutcome', prod.desiredOutcome]);
    asserted.push(['productActivation', prod.activation]);
    asserted.push(['ongoingValue', prod.ongoingValue]);
  }
  for (const [name, node] of asserted) {
    if (!node) continue;
    const status = node.status;
    const evidence = refs(node.evidenceRefs);
    if (status && status !== 'UNKNOWN' && evidence.length === 0) fail(where, `evidence:${name}-without-refs`);
    for (const r of evidence) if (!known(r)) fail(where, `unknown-ref:${r}`);
    for (const r of refs(node.claimRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
  }

  // R5: a genuinely unknown conversion goal may be recorded as unknown. An invented
  // statement is not evidence, so a statement recorded as UNKNOWN must cite something.
  const goal = mkt?.conversion?.conversionGoal;
  if (goal && goal.status === 'UNKNOWN' && isNonEmptyString(goal.statement) && refs(goal.evidenceRefs).length === 0) {
    fail(where, 'conversion:unknown-goal-statement-without-evidence');
  }

  // R6: claims are references into the canonical registry. Only the proof judgment and
  // additional analysis belong here.
  const claimIds = new Set((mkt?.claims ?? []).map((c) => c.claimRef));
  for (const [i, c] of (mkt?.claims ?? []).entries()) {
    if (!known(c.claimRef)) fail(where, `unknown-ref:${c.claimRef}`);
    if (['SUPPORTED', 'PARTIAL'].includes(c.proofStatus) && refs(c.proofRefs).length === 0) {
      fail(where, `claims:${i}:proof-status-without-proof`);
    }
    if (c.proofStatus === 'MISSING' && refs(c.proofRefs).length > 0) fail(where, `claims:${i}:missing-with-proof-refs`);
    for (const r of refs(c.proofRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
  }
  for (const [i, g] of (record.proofGaps ?? []).entries()) {
    if (!claimIds.has(g.claimRef)) fail(where, `proofGaps:${i}:unknown-claim:${g.claimRef}`);
  }
  for (const c of mkt?.claims ?? []) {
    if (c.proofStatus === 'MISSING' && !(record.proofGaps ?? []).some((g) => g.claimRef === c.claimRef)) {
      fail(where, `claims:${c.claimRef}:missing-proof-not-recorded`);
    }
  }

  // R7: a measured signal needs evidence; a proposed one must not carry an invented
  // percentage, because a number presented as a target is indistinguishable from a
  // fabricated metric without instrumentation evidence.
  for (const [i, s] of (prod?.successSignals ?? []).entries()) {
    if (s.kind === 'MEASURED') {
      if (refs(s.evidenceRefs).length === 0) fail(where, `signals:${i}:measured-without-evidence`);
      for (const r of refs(s.evidenceRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
    }
    if (s.kind === 'PROPOSED' && /\d\s*%|\d+(\.\d+)?\s*percent/i.test(s.signal)) {
      fail(where, `signals:${i}:proposed-numeric-target`);
    }
  }

  // R8: an observed or instrumented conversion event needs a statement and evidence.
  const ev = mkt?.conversion?.conversionEvent;
  if (ev) {
    if (['OBSERVED', 'INSTRUMENTED'].includes(ev.observability)) {
      if (!isNonEmptyString(ev.statement)) fail(where, 'conversion:event-statement-missing');
      if (refs(ev.evidenceRefs).length === 0) fail(where, 'conversion:event-without-evidence');
    }
    if (ev.observability === 'NOT_OBSERVABLE' && isNonEmptyString(ev.statement) && refs(ev.evidenceRefs).length === 0) {
      fail(where, 'conversion:not-observable-claim-without-evidence');
    }
    for (const r of refs(ev.evidenceRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
  }

  // R9: a resolved conflict needs a resolution and evidence.
  for (const [i, c] of (record.conflicts ?? []).entries()) {
    if (isNonEmptyString(c.resolution) && refs(c.evidenceRefs).length === 0) {
      fail(where, `conflicts:${i}:resolved-without-evidence`);
    }
    for (const r of refs(c.evidenceRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
  }

  // R10: a blocking unknown blocks the record.
  const blocking = (record.unknowns ?? []).filter((u) => u.materiality === 'BLOCKING');
  if (blocking.length > 0 && record.status !== 'BLOCKED') fail(where, 'unknowns:blocking-but-status-not-blocked');
  if (record.status === 'BLOCKED' && blocking.length === 0) fail(where, 'status:blocked-without-blocking-unknown');

  // R11: an evidence-based implication must trace to something; inference must say why.
  for (const [i, d] of implications.entries()) {
    if (refs(d.traceRefs).length === 0) fail(where, `implications:${i}:no-trace`);
    if (d.basis === 'EVIDENCE' && !isNonEmptyString(d.rationale)) fail(where, `implications:${i}:evidence-without-rationale`);
    for (const r of refs(d.traceRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
  }

  // R12: an INFERRED assumption rests on something; a HYPOTHESIS is allowed to rest on nothing.
  for (const [i, a] of (record.assumptions ?? []).entries()) {
    if (a.basis === 'INFERRED' && refs(a.evidenceRefs).length === 0) fail(where, `assumptions:${i}:inferred-without-evidence`);
    for (const r of refs(a.evidenceRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
  }

  // R13: direction preservation is not an outcome decision. Preserving a direction
  // constrains visual changes; it never by itself turns outcome analysis off, and a
  // visual implication that overrides an authoritative direction is a defect.
  if (direction) {
    const preserved = refs(direction.preservedRefs);
    if (!v3) {
      if (direction.preservesUserDirection) {
        if (preserved.length === 0) fail(where, 'direction:preserved-without-refs');
        for (const r of preserved) if (!known(r)) fail(where, `unknown-ref:${r}`);
        if (direction.authorityToChange === 'NOT_APPLICABLE') fail(where, 'direction:preserved-without-authority');
        if (!active && direction.outcomeAnalysisStillApplies) fail(where, 'direction:preserved-but-outcome-analysis-dropped');
        if (!active && refs(activation?.evidenceRefs).length === 0) fail(where, 'direction:inactive-without-outcome-evidence');
        if (direction.authorityToChange === 'USER_DIRECTION_AUTHORITATIVE') {
          for (const [i, d] of implications.entries()) {
            if (d.target === 'VISUAL_DIRECTION' && !refs(d.traceRefs).some((r) => preserved.includes(r))) {
              fail(where, `implications:${i}:visual-ignores-preserved-direction`);
            }
          }
        }
      } else if (direction.authorityToChange !== 'NOT_APPLICABLE') {
        fail(where, 'direction:authority-without-preservation');
      }
    } else {
      // D2: the direction stance is recorded on its own axis. It never decides activation.
      const disp = direction.disposition;
      const supplied = disp !== 'NOT_APPLICABLE';
      const expectedAuthority = { PRESERVE: 'USER_DIRECTION_AUTHORITATIVE', EXTEND: 'AGENT_MAY_PROPOSE_CHANGES', EVOLVE: 'AGENT_MAY_PROPOSE_CHANGES', CHANGE: 'AGENT_MAY_PROPOSE_CHANGES', NOT_APPLICABLE: 'NOT_APPLICABLE' }[disp];
      if (direction.preservesUserDirection !== (disp === 'PRESERVE')) fail(where, 'direction:preserves-flag-disposition-mismatch');
      if (direction.authorityToChange !== expectedAuthority) {
        if (disp === 'NOT_APPLICABLE') fail(where, 'direction:authority-without-preservation');
        else if (direction.authorityToChange === 'NOT_APPLICABLE') fail(where, 'direction:preserved-without-authority');
        else fail(where, 'direction:authority-disposition-mismatch');
      }
      if (supplied) {
        if (preserved.length === 0) fail(where, disp === 'PRESERVE' ? 'direction:preserved-without-refs' : 'direction:reference-without-refs');
        for (const r of preserved) if (!known(r)) fail(where, `unknown-ref:${r}`);
        if (!active && direction.outcomeAnalysisStillApplies) fail(where, 'direction:preserved-but-outcome-analysis-dropped');
        if (!active && refs(activation?.evidenceRefs).length === 0) fail(where, 'direction:inactive-without-outcome-evidence');
        if (active && !direction.outcomeAnalysisStillApplies) fail(where, 'direction:active-but-outcome-analysis-denied');
        if (['PRESERVE', 'EXTEND', 'EVOLVE'].includes(disp)) {
          for (const [i, d] of implications.entries()) {
            if (d.target === 'VISUAL_DIRECTION' && !refs(d.traceRefs).some((r) => preserved.includes(r))) {
              fail(where, `implications:${i}:visual-ignores-preserved-direction`);
            }
          }
        }
      } else if (preserved.length > 0) {
        fail(where, 'direction:refs-without-direction');
      }
    }
  }

  // R14: at most one bounded secondary-domain section, never a second analysis, and
  // never decoration: a constraint nothing downstream uses is not a constraint.
  const cross = record.crossProfileConstraints ?? [];
  if (cross.length > 0) {
    if (profile === 'NONE') fail(where, 'crossProfile:not-allowed-for-none');
    if (!active) fail(where, 'crossProfile:not-allowed-when-inactive');
    const seenText = new Set();
    const seenImpact = new Set();
    for (const [i, c] of cross.entries()) {
      if (c.from === profile) fail(where, `crossProfile:${i}:from-is-primary`);
      for (const r of refs(c.traceRefs)) if (!known(r)) fail(where, `unknown-ref:${r}`);
      if (!implications.some((d) => refs(d.traceRefs).includes(c.id))) fail(where, `crossProfile:${i}:unreferenced`);
      if (v3) {
        // D1: relevance, source and downstream impact are all explicit, and the impact is real.
        const impacts = refs(c.impactImplicationIds);
        for (const id of impacts) {
          const d = implications.find((x) => x.id === id);
          if (!d) fail(where, `crossProfile:${i}:impact-unknown:${id}`);
          else if (!refs(d.traceRefs).includes(c.id)) fail(where, `crossProfile:${i}:impact-not-traced:${id}`);
        }
        const text = (c.constraint ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
        if (seenText.has(text)) fail(where, `crossProfile:${i}:duplicate-constraint`);
        seenText.add(text);
        const key = [...impacts].sort().join('|');
        if (seenImpact.has(key)) fail(where, `crossProfile:${i}:no-distinct-impact`);
        seenImpact.add(key);
      }
    }
  }

  // R18 (version 4): the strategy never changes the base decisions silently. Each change is
  // listed once, names a reason, and points at an implication or the material question of this
  // record. A profile NONE record changes nothing: NONE stops strategy analysis only.
  if (record.schemaVersion >= 4) {
    const changes = record.decisionChanges ?? [];
    if (profile === 'NONE' && changes.length > 0) fail(where, 'decisionChanges:none-must-be-empty');
    const changeIds = new Set();
    const changeRefs = new Set([...(implications.map((d) => d.id)), record.activation?.materialQuestion?.id].filter(Boolean));
    for (const [i, c] of changes.entries()) {
      if (changeIds.has(c.decisionId)) fail(where, `decisionChanges:${i}:duplicate-decision`);
      changeIds.add(c.decisionId);
      if (!isNonEmptyString(c.reason) || c.reason.trim().length < 12) fail(where, `decisionChanges:${i}:reason-too-thin`);
      if (!changeRefs.has(c.ref)) fail(where, `decisionChanges:${i}:ref-not-in-record:${c.ref}`);
    }
  }

  // R15: ids are unique across the record's own lists.
  const ids = [
    ...(record.assumptions ?? []).map((x) => x.id),
    ...(record.unknowns ?? []).map((x) => x.id),
    ...(record.conflicts ?? []).map((x) => x.id),
    ...(record.proofGaps ?? []).map((x) => x.id),
    ...(record.downstreamImplications ?? []).map((x) => x.id),
    ...cross.map((x) => x.id)
  ];
  if (new Set(ids).size !== ids.length) fail(where, 'ids:duplicate');

  // R16: a role distinction needs evidence; without evidence the audience stays single.
  const roles = record.audienceContext?.decisionRoles ?? [];
  if (roles.length > 1) {
    for (const [i, r] of roles.entries()) {
      if (refs(r.evidenceRefs).length === 0) fail(where, `roles:${i}:role-without-evidence`);
      for (const ref of refs(r.evidenceRefs)) if (!known(ref)) fail(where, `unknown-ref:${ref}`);
    }
  }

  // R17: the record references a Design Program and never restates product truth.
  if (!isNonEmptyString(record.designProgramId)) fail(where, 'designProgramId:missing');
  for (const forbidden of ['product', 'audience', 'primaryJob', 'knowns', 'unknownsCount']) {
    if (Object.prototype.hasOwnProperty.call(record, forbidden)) fail(where, `duplicate-truth:${forbidden}`);
  }
}

function validateRecord(where, record, context) {
  const shapeErrors = validateSchema(repoRoot, record, schemaFor(record));
  for (const e of shapeErrors) fail(where, `schema:${e}`);
  if (shapeErrors.length === 0) checkSemantics(where, record, context);
}

// 1) Template must be schema-valid and semantically valid.
const template = readJson(path.join(root, 'templates/outcome-strategy.json'));
validateRecord('template', template, { refs: ['dp-example-001', 'ds-example-001', 'brief-001', 'claim-001', 'claim-002'] });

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

// 2b) Version 4 output-boundary fixtures: { output: {baseDecisions, outcomeStrategyRecord, designDecisions} }.
// The record is validated as a record first; the boundary rules then run on the whole output.
let boundaryCount = 0;
for (const kind of ['valid', 'invalid']) {
  const dir = path.join(root, 'evals/fixtures-v4', kind);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    boundaryCount += 1;
    const where = `fixture-v4:${kind}/${file}`;
    const doc = readJson(path.join(dir, file));
    const before = errors.length;
    validateRecord(where, doc.output.outcomeStrategyRecord, doc.context);
    for (const e of checkDecisionBoundary(doc.output)) fail(where, e);
    const got = errors.splice(before);
    if (kind === 'valid') { for (const e of got) errors.push(e); continue; }
    if (got.length === 0) fail(where, 'expected-an-error-but-output-passed');
    else if (!got.some((e) => e.includes(doc.expectedError))) fail(where, `wrong-error:expected:${doc.expectedError}:got:${got.join('|')}`);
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
    // D2: the stance on a supplied direction is independent of activation. Every variant
    // must route exactly as the input without a direction does.
    for (const disposition of doc.directionVariants ?? []) {
      const variant = routeProfile({ ...doc.input, direction: { disposition } });
      if (variant !== got) fail(`routing:${file}`, `direction-changed-routing:${disposition}:${variant}!=${got}`);
    }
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
    // v2 coverage (a run or a declared NOT_RUN per arm) is enforced in lib/execution-contract.mjs.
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
  const shapeErrors = validateSchema(repoRoot, doc, schemaFor(doc));
  if (shapeErrors.length) return shapeErrors.map((e) => `schema:${e}`);
  const saved = errors.length;
  checkSemantics('artifact', doc, undefined);
  return errors.splice(saved).map((e) => e.replace(/^artifact:/, ''));
};
const execDeps = { root, validateArtifact };
// Conformance of a candidate's own strategy record to the contract is an observed
// finding about the candidate, not an integrity error in the evidence. It is computed,
// stored in results/ARTIFACT-CONFORMANCE.json, and the stored file must match the
// recomputation, so it cannot drift from the artifacts. Set WRITE_FINDINGS=1 to refresh it.
const conformance = {};
for (const e of checkExecution(execState, execDeps)) {
  const m = e.match(/^run:([^:]+:[^:]+):strategy-artifact-invalid:(.*)$/);
  if (m) (conformance[m[1]] ??= []).push(m[2]);
  else fail('execution', e);
}
// Version 4 candidates also carry the prompt-contract boundary: the raw output must hold the
// base decisions, the record and the final decisions, and the strategy may change the base list
// only through decisionChanges. Findings are stored with the other conformance findings.
for (const { doc } of execState.runs) {
  if (doc.arm !== 'CANDIDATE' || !doc.scenarioId.startsWith('OS4-')) continue;
  const raw = readJson(path.join(root, doc.execution.rawOutput.path));
  for (const e of checkDecisionBoundary(raw)) (conformance[`${doc.scenarioId}:CANDIDATE`] ??= []).push(e);
  const recorded = JSON.stringify((doc.designDecisions ?? []).map((d) => [d.id, d.target, d.decision, d.basis]));
  const final = JSON.stringify((raw.designDecisions ?? []).map((d) => [d.id, d.target, d.decision, d.basis]));
  if (recorded !== final) fail(`run:${doc.scenarioId}:CANDIDATE`, 'run-decisions-differ-from-raw-output');
}
const conformancePath = path.join(root, 'results/ARTIFACT-CONFORMANCE.json');
const conformanceDoc = {
  note: 'Contract violations found in candidate strategy records by validate.mjs. These describe the candidate output. They are not integrity errors in the evidence and are not scores.',
  findings: Object.fromEntries(Object.entries(conformance).sort())
};
if (process.env.WRITE_FINDINGS === '1') fs.writeFileSync(conformancePath, `${JSON.stringify(conformanceDoc, null, 2)}\n`);
else if (Object.keys(conformance).length > 0 || fs.existsSync(conformancePath)) {
  const stored = fs.existsSync(conformancePath) ? readJson(conformancePath) : null;
  if (JSON.stringify(stored) !== JSON.stringify(conformanceDoc)) fail('results/ARTIFACT-CONFORMANCE.json', 'stale-or-missing');
}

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

// The v5 contract is a separate evaluation with its own validator (v5/validate-v5.mjs). It runs here so one
// gate covers both, and its result stays its own line: a v5 pass says nothing about v1-v4 evidence.
const v5 = spawnSync(process.execPath, [path.join(root, 'v5/validate-v5.mjs')], { encoding: 'utf8' });
const v5Line = (v5.stdout || '').trim().split('\n').pop();
if (v5.status !== 0) {
  fail('v5', `validate-v5-failed:${(v5.stderr || v5.stdout || '').trim().split('\n').slice(0, 4).join('|')}`);
}

if (errors.length) {
  console.error('OUTCOME_STRATEGY_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log(
  `OUTCOME_STRATEGY_CONTRACT_OK fixtures=${fixtureCount} boundary=${boundaryCount} routing=${routingCount} scenarios=${scenarioCount} execution=${execState.runs.length + execState.notRuns.length + execState.scorecards.length} negative=${negativeCount} v5="${v5Line}"`
);
