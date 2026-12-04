// Deterministic application of validated decision changes (v5). Pure functions, no I/O, no model.
// The final list is never written by a model. It is Part A plus exactly the validated changes.
const same = (a, b) => JSON.stringify([a.target, a.decision, a.basis, a.status ?? null, a.pendingQuestionId ?? null]) === JSON.stringify([b.target, b.decision, b.basis, b.status ?? null, b.pendingQuestionId ?? null]);
const norm = (d) => ({ id: d.id, target: d.target, decision: d.decision, basis: d.basis, ...(d.status ? { status: d.status } : {}), ...(d.pendingQuestionId ? { pendingQuestionId: d.pendingQuestionId } : {}) });
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

// Checks the changes against Part A only (existence, duplicates, shape). Reference checks live in verify-v5.mjs.
export function checkChangesAgainstPartA(partA, changes) {
  const errors = [];
  const ids = new Set(partA.map((d) => d.id));
  if (ids.size !== partA.length) errors.push('apply:part-a-duplicate-id');
  const seen = new Set();
  for (const c of changes ?? []) {
    if (seen.has(c.decisionId)) errors.push(`apply:duplicate-change:${c.decisionId}`);
    seen.add(c.decisionId);
    if (c.action === 'ADD') {
      if (ids.has(c.decisionId)) errors.push(`apply:add-collides-with-part-a:${c.decisionId}`);
      if (!c.proposed) errors.push(`apply:missing-proposed:${c.decisionId}`);
    } else if (c.action === 'MODIFY' || c.action === 'DELETE') {
      if (!ids.has(c.decisionId)) errors.push(`apply:unknown-decision:${c.decisionId}`);
      if (c.action === 'MODIFY' && !c.proposed) errors.push(`apply:missing-proposed:${c.decisionId}`);
      if (c.action === 'DELETE' && c.proposed) errors.push(`apply:proposed-on-delete:${c.decisionId}`);
      if (c.action === 'MODIFY' && c.proposed && ids.has(c.decisionId)) {
        const base = partA.find((d) => d.id === c.decisionId);
        if (same(base, c.proposed)) errors.push(`apply:no-op-modify:${c.decisionId}`);
      }
    } else errors.push(`apply:bad-action:${c.decisionId}`);
    if (c.proposed) for (const k of ['target', 'decision', 'basis']) if (!nonEmpty(c.proposed[k])) errors.push(`apply:proposed-incomplete:${c.decisionId}`);
    if (c.proposed?.status === 'PENDING_USER_DECISION' && !nonEmpty(c.proposed.pendingQuestionId)) errors.push(`apply:pending-without-question:${c.decisionId}`);
    if (c.proposed?.pendingQuestionId && c.proposed.status !== 'PENDING_USER_DECISION') errors.push(`apply:question-without-pending:${c.decisionId}`);
  }
  return errors;
}

// Returns { final, errors }. Order: Part A order, modified in place, deleted removed, added appended in change order.
export function applyChanges(partA, changes) {
  const errors = checkChangesAgainstPartA(partA, changes);
  if (errors.length) return { final: null, errors };
  const byId = new Map((changes ?? []).map((c) => [c.decisionId, c]));
  const final = [];
  for (const d of partA) {
    const c = byId.get(d.id);
    if (!c) final.push(norm(d));
    else if (c.action === 'MODIFY') final.push(norm({ id: d.id, ...c.proposed }));
  }
  for (const c of changes ?? []) if (c.action === 'ADD') final.push(norm({ id: c.decisionId, ...c.proposed }));
  return { final, errors: [] };
}

// Compares a supplied final list (a fixture, or a model-written list that must not exist in v5) with the applied result.
// Every difference between Part A and the supplied final list must correspond to exactly one validated change.
export function diffAgainstPartA(partA, final) {
  const b = new Map(partA.map((d) => [d.id, norm(d)]));
  const f = new Map((final ?? []).map((d) => [d.id, norm(d)]));
  const out = [];
  for (const [id, d] of f) {
    if (!b.has(id)) out.push({ id, action: 'ADD' });
    else if (!same(b.get(id), d)) out.push({ id, action: 'MODIFY' });
  }
  for (const id of b.keys()) if (!f.has(id)) out.push({ id, action: 'DELETE' });
  return out;
}

export function checkSuppliedFinal(partA, changes, final) {
  const errors = [];
  const { final: applied, errors: applyErrors } = applyChanges(partA, changes);
  errors.push(...applyErrors);
  if (!applied) return errors;
  if (JSON.stringify(applied) !== JSON.stringify((final ?? []).map(norm))) {
    const listed = new Map((changes ?? []).map((c) => [c.decisionId, c.action]));
    for (const x of diffAgainstPartA(partA, final)) {
      if (!listed.has(x.id)) errors.push(`final:silent-${x.action.toLowerCase()}:${x.id}`);
      else if (listed.get(x.id) !== x.action) errors.push(`final:action-mismatch:${x.id}`);
    }
    for (const c of changes ?? []) if (!diffAgainstPartA(partA, final).some((x) => x.id === c.decisionId)) errors.push(`final:change-not-reflected:${c.decisionId}`);
    if (!errors.some((e) => e.startsWith('final:'))) errors.push('final:not-equal-to-applied-list');
  }
  return errors;
}
