// Reference, provenance, readiness and BLOCKED checks for a v5 Pass B record against the immutable Part A
// artifact and the scenario input. Schema shape is checked separately (validateSchema). Pure functions.
import { applyChanges, checkChangesAgainstPartA, checkSuppliedFinal } from './apply-changes.mjs';

const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
const PLACEHOLDER = /^\s*(unknown|n\/a|none|tbd|not (stated|given|supplied|provided))\b/i;

export function verifyPassB({ input, partA, record, suppliedFinal }) {
  const errors = [];
  const decisions = partA.decisions;
  const decisionIds = new Set(decisions.map((d) => d.id));
  const refIndex = new Set(input.referenceIndex ?? []);
  const impl = new Set((record.downstreamImplications ?? []).map((i) => i.id));
  const questions = new Map((record.userQuestions ?? []).map((q) => [q.id, q]));
  const mqId = record.activation?.materialQuestion?.id;
  const changes = record.decisionChanges ?? [];

  // NONE means no strategy changes.
  if (record.profile === 'NONE' && changes.length > 0) errors.push('record:none-with-changes');
  if (record.profile === 'NONE' && record.activation?.materialQuestion) errors.push('record:none-with-material-question');

  // Changes against Part A, then provenance.
  errors.push(...checkChangesAgainstPartA(decisions, changes));
  for (const c of changes) {
    if (!impl.has(c.implicationRef)) errors.push(`change:implication-unresolved:${c.decisionId}`);
    if (!Array.isArray(c.supportRefs) || c.supportRefs.length === 0) errors.push(`change:no-support:${c.decisionId}`);
    for (const r of c.supportRefs ?? []) {
      if (decisionIds.has(r)) errors.push(`change:support-is-part-a-decision:${c.decisionId}:${r}`);
      else if (r === mqId || questions.has(r)) errors.push(`change:support-is-question:${c.decisionId}:${r}`);
      else if (!refIndex.has(r)) errors.push(`change:support-unresolved:${c.decisionId}:${r}`);
    }
    for (const r of c.claimRefs ?? []) if (!refIndex.has(r)) errors.push(`change:claim-unresolved:${c.decisionId}:${r}`);
    if (c.proposed?.pendingQuestionId && !questions.has(c.proposed.pendingQuestionId)) errors.push(`change:pending-question-unresolved:${c.decisionId}`);
  }
  for (const i of record.downstreamImplications ?? []) {
    // EVIDENCE must rest on supplied material; otherwise it is INFERENCE.
    if (i.basis === 'EVIDENCE' && !(i.traceRefs ?? []).some((r) => refIndex.has(r))) errors.push(`implication:evidence-without-supplied-ref:${i.id}`);
  }

  // Roles, statements and placeholders.
  for (const [n, r] of (record.audienceContext?.decisionRoles ?? []).entries()) {
    const refs = (r.evidenceRefs ?? []).filter(nonEmpty);
    if (refs.length === 0) errors.push(`roles:${n}:role-without-evidence`);
    for (const x of refs) if (!refIndex.has(x)) errors.push(`roles:${n}:evidence-unresolved:${x}`);
  }
  const walk = (o, path) => {
    if (Array.isArray(o)) return o.forEach((v, i) => walk(v, `${path}[${i}]`));
    if (!o || typeof o !== 'object') return;
    if ('statement' in o && 'status' in o && ['EVIDENCED', 'INFERRED', 'HYPOTHESIS', 'UNKNOWN'].includes(o.status)) {
      if (o.status === 'UNKNOWN' && o.statement !== null) errors.push(`statement:${path}:unknown-must-be-null`);
      if (o.status !== 'UNKNOWN' && !nonEmpty(o.statement)) errors.push(`statement:${path}:known-needs-statement`);
      if (typeof o.statement === 'string' && PLACEHOLDER.test(o.statement)) errors.push(`statement:${path}:placeholder-instead-of-null`);
      if (o.status !== 'UNKNOWN') {
        const refs = (o.evidenceRefs ?? []).filter(nonEmpty);
        if (refs.length === 0) errors.push(`statement:${path}:known-without-evidence`);
        for (const x of refs) if (!refIndex.has(x)) errors.push(`statement:${path}:evidence-unresolved:${x}`);
      }
    }
    for (const [k, v] of Object.entries(o)) walk(v, `${path}.${k}`);
  };
  walk(record.marketCommunication, 'marketCommunication');
  walk(record.productExperience, 'productExperience');

  // Success signals that need analytics.
  for (const [n, s] of (record.productExperience?.successSignals ?? []).entries()) {
    if (s.requiresInstrumentation === true && s.currentlyMeasurable !== false) errors.push(`signal:${n}:instrumentation-needed-but-measurable-implied`);
    if (s.kind === 'MEASURED' && s.requiresInstrumentation === true) errors.push(`signal:${n}:measured-needs-instrumentation`);
    if (input.facts?.analyticsAvailable === false && s.kind === 'PROPOSED' && s.requiresInstrumentation !== true) errors.push(`signal:${n}:assumes-analytics-the-input-says-absent`);
  }

  // Readiness semantics.
  const unknowns = record.unknowns ?? [];
  for (const u of unknowns) {
    if (u.materiality === 'MINOR') continue;
    const linked = nonEmpty(u.userQuestionId);
    if (linked && !questions.has(u.userQuestionId)) errors.push(`readiness:unknown-question-unresolved:${u.id}`);
    if (u.materiality === 'BLOCKING' && !linked) errors.push(`readiness:blocking-unknown-without-question:${u.id}`);
    if (u.materiality === 'MATERIAL' && !linked && !nonEmpty(u.nonBlockingReason)) errors.push(`readiness:material-unknown-unhandled:${u.id}`);
    if (u.materiality === 'MATERIAL' && linked && nonEmpty(u.nonBlockingReason)) errors.push(`readiness:material-unknown-both-linked-and-nonblocking:${u.id}`);
  }
  for (const q of questions.values()) {
    for (const d of q.blocksDecisionIds ?? []) if (!decisionIds.has(d) && !changes.some((c) => c.decisionId === d && c.action === 'ADD')) errors.push(`readiness:question-blocks-unknown-decision:${q.id}:${d}`);
  }
  const hasBlocking = unknowns.some((u) => u.materiality === 'BLOCKING');
  const hasOpenMaterial = unknowns.some((u) => u.materiality === 'MATERIAL' && nonEmpty(u.userQuestionId));
  if (hasBlocking && record.status !== 'BLOCKED') errors.push('readiness:blocking-unknown-status-not-blocked');
  if (!hasBlocking && hasOpenMaterial && record.status === 'READY') errors.push('readiness:ready-with-open-material-question');
  if (record.status === 'BLOCKED' && !hasBlocking) errors.push('readiness:blocked-without-blocking-unknown');
  if (record.profile === 'NONE' && (unknowns.some((u) => u.materiality !== 'MINOR') || questions.size > 0)) errors.push('readiness:none-with-open-questions');

  // A question that blocks a decision must leave that decision unapproved in the final list.
  const applied = applyChanges(decisions, changes);
  if (applied.final) {
    const final = new Map(applied.final.map((d) => [d.id, d]));
    for (const q of questions.values()) for (const d of q.blocksDecisionIds ?? []) {
      const f = final.get(d);
      if (f && !(f.status === 'PENDING_USER_DECISION' && f.pendingQuestionId === q.id)) errors.push(`blocked:decision-retained-approved:${q.id}:${d}`);
    }
  }
  if (suppliedFinal) errors.push(...checkSuppliedFinal(decisions, changes, suppliedFinal));
  return errors;
}
