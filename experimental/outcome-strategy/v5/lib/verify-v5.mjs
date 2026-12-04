// Reference, provenance, readiness and BLOCKED checks for a v5 Pass B record against the immutable Part A
// artifact and the scenario input. Schema shape is checked separately (validateSchema). Pure functions.
import { applyChanges, checkChangesAgainstPartA, checkSuppliedFinal } from './apply-changes.mjs';

const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
// Reference-bearing field names in the v5 record schema. validate-v5.mjs checks that every schema property named
// *Ref or *Refs is either listed here or handled by a dedicated rule (see HANDLED_ELSEWHERE), so a new reference
// field cannot be added to the schema without the verifier being extended.
export const RESOLVED_REF_FIELDS = ['evidenceRefs', 'proofRefs', 'successCriteriaRefs', 'preservedRefs', 'claimRefs', 'claimRef', 'userJobRef', 'audienceRef', 'traceRefs'];
export const HANDLED_ELSEWHERE = ['supportRefs', 'implicationRef']; // decisionChanges rules, lines under "Changes against Part A"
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
    // (Every traceRefs element must also resolve, for EVIDENCE and INFERENCE: see walkRefs.)
    if (i.basis === 'EVIDENCE' && !(i.traceRefs ?? []).some((r) => refIndex.has(r))) errors.push(`implication:evidence-without-supplied-ref:${i.id}`);
  }

  // Every element of every reference field must resolve. External refs (evidence, proof, claim, criteria, preserved
  // direction) resolve against the scenario referenceIndex only. traceRefs may also name record-local ids.
  // designProgram.<path> resolves to the supplied Design Program (the record's designProgramId must be in the index and
  // equal input.designProgram.id when the input carries one); the path text itself is not checkable because the input
  // carries only the Design Program id, class and note.
  const localTrace = new Set([mqId, ...questions.keys(), ...(record.assumptions ?? []).map((a) => a.id), ...(record.unknowns ?? []).map((u) => u.id),
    ...(record.conflicts ?? []).map((c) => c.id), ...(record.proofGaps ?? []).map((g) => g.id), ...(record.crossProfileConstraints ?? []).map((c) => c.id)].filter(nonEmpty));
  const dpOk = refIndex.has(record.designProgramId) && (input.designProgram?.id === undefined || input.designProgram.id === record.designProgramId);
  if (record.designProgramId !== undefined && !dpOk) errors.push(`ref:designProgramId:unresolved:${record.designProgramId}`);
  const resolveRefs = (refs, path, allowLocal, skipSelf) => {
    for (const r of refs) {
      if (!nonEmpty(r)) { errors.push(`ref:${path}:empty`); continue; }
      if (refIndex.has(r) || (allowLocal && r !== skipSelf && localTrace.has(r))) continue;
      errors.push(`ref:${path}:unresolved:${r}`);
    }
  };
  const resolveDp = (r, path) => {
    if (!nonEmpty(r)) return errors.push(`ref:${path}:empty`);
    if (/^designProgram\./.test(r)) { if (!dpOk) errors.push(`ref:${path}:design-program-unresolved:${r}`); }
    else if (!refIndex.has(r)) errors.push(`ref:${path}:unresolved:${r}`);
  };
  const walkRefs = (o, path, parent) => {
    if (Array.isArray(o)) return o.forEach((v, i) => walkRefs(v, `${path}[${i}]`, parent));
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      const here = path ? `${path}.${k}` : k;
      if (k === 'decisionChanges') continue; // supportRefs, claimRefs, implicationRef: rules above
      if (k === 'downstreamImplications') {
        for (const [n, i] of (v ?? []).entries()) resolveRefs(i.traceRefs ?? [], `downstreamImplications[${n}].traceRefs`, true, i.id);
        continue;
      }
      if (k === 'audienceRef' || k === 'userJobRef') { if (v !== undefined) resolveDp(v, here); continue; }
      if (k === 'claimRef') { if (typeof v === 'string') resolveRefs([v], here, false); continue; }
      if (k === 'traceRefs' && Array.isArray(v)) { resolveRefs(v, here, true); continue; }
      const coveredByWalk = k === 'evidenceRefs' && o.statement !== undefined && ['EVIDENCED', 'INFERRED', 'HYPOTHESIS', 'UNKNOWN'].includes(o.status);
      if (['evidenceRefs', 'proofRefs', 'successCriteriaRefs', 'preservedRefs', 'claimRefs'].includes(k) && Array.isArray(v)) { if (!coveredByWalk) resolveRefs(v, here, false); continue; }
      walkRefs(v, here, o);
    }
  };
  walkRefs(record, '', null);
  for (const [n, c] of (record.crossProfileConstraints ?? []).entries()) for (const x of c.impactImplicationIds ?? []) if (!impl.has(x)) errors.push(`ref:crossProfileConstraints[${n}].impactImplicationIds:unresolved:${x}`);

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
