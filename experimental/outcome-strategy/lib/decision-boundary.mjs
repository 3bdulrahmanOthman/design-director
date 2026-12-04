// Prompt-contract boundary check (version 4). Pure functions, no I/O.
//
// A candidate output has three parts: baseDecisions (the base workflow's complete design
// decisions, produced before and independently of the strategy), outcomeStrategyRecord,
// and designDecisions (the final list). The strategy may only change the base list through
// record.decisionChanges, and every change needs a reason and a reference. Profile NONE
// stops strategy analysis; it never reduces the base list.
//
// This checks the shape of the boundary. It does not judge whether decisions are good:
// task coverage and decision quality are reviewed, not counted (see EVALUATION-PLAN.md).

const idOf = (d) => d?.id;
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

export function diffDecisions(base, final) {
  const b = new Map((base ?? []).map((d) => [idOf(d), d]));
  const f = new Map((final ?? []).map((d) => [idOf(d), d]));
  const out = [];
  for (const [id, d] of f) {
    if (!b.has(id)) out.push({ id, action: 'ADD' });
    else if (JSON.stringify([b.get(id).target, b.get(id).decision]) !== JSON.stringify([d.target, d.decision])) out.push({ id, action: 'MODIFY' });
  }
  for (const id of b.keys()) if (!f.has(id)) out.push({ id, action: 'DELETE' });
  return out;
}

export function checkDecisionBoundary(output) {
  const errors = [];
  const base = output?.baseDecisions;
  const final = output?.designDecisions;
  const record = output?.outcomeStrategyRecord;
  if (!Array.isArray(base) || base.length === 0) errors.push('decision-boundary:base-decisions-missing');
  if (!Array.isArray(final) || final.length === 0) errors.push('decision-boundary:final-decisions-missing');
  if (!record) errors.push('decision-boundary:record-missing');
  if (errors.length) return errors;
  for (const [label, list] of [['base', base], ['final', final]]) {
    const seen = new Set();
    for (const d of list) {
      if (!nonEmpty(d.id)) errors.push(`decision-boundary:${label}-decision-without-id`);
      else if (seen.has(d.id)) errors.push(`decision-boundary:${label}-duplicate-id:${d.id}`);
      else seen.add(d.id);
    }
  }
  const changes = record.decisionChanges ?? [];
  const diff = diffDecisions(base, final);
  const listed = new Map(changes.map((c) => [c.decisionId, c]));
  if (listed.size !== changes.length) errors.push('decision-boundary:duplicate-change-entry');

  if (record.profile === 'NONE') {
    if (changes.length > 0) errors.push('decision-boundary:none-with-changes');
    for (const x of diff) errors.push(`decision-boundary:none-changed-base:${x.action}:${x.id}`);
  }
  for (const x of diff) {
    const c = listed.get(x.id);
    if (!c) errors.push(`decision-boundary:silent-${x.action.toLowerCase()}:${x.id}`);
    else if (c.action !== x.action) errors.push(`decision-boundary:change-action-mismatch:${x.id}:${c.action}!=${x.action}`);
  }
  for (const c of changes) {
    if (!diff.some((x) => x.id === c.decisionId)) errors.push(`decision-boundary:change-without-diff:${c.decisionId}`);
  }
  return errors;
}
