// Review-pack helpers (v5): the minimal immutable Part A index for records-only packs, and randomised A/B pairing
// with a mapping that is held privately by the experiment owner. Pure functions; the rng is injected so tests are deterministic.
import { hashJson } from './artifact.mjs';

export function decisionIndex(partAArtifact) {
  const decisions = partAArtifact.decisions.map(({ id, target, decision, basis }) => ({ id, target, decision, basis }));
  return { partAOutputHash: partAArtifact.outputHash, indexHash: hashJson(decisions), decisions };
}

// Every decision id that a record cites must be in the index the records-only reviewer receives.
export function recordsOnlyPack({ record, partAArtifact }) {
  const index = decisionIndex(partAArtifact);
  const cited = new Set([
    ...(record.decisionChanges ?? []).map((c) => c.decisionId),
    ...(record.userQuestions ?? []).flatMap((q) => q.blocksDecisionIds ?? [])
  ]);
  const known = new Set(index.decisions.map((d) => d.id));
  const added = new Set((record.decisionChanges ?? []).filter((c) => c.action === 'ADD').map((c) => c.decisionId));
  const missing = [...cited].filter((id) => !known.has(id) && !added.has(id));
  return { pack: { record, decisionIndex: index }, missing };
}

export function randomisedPairing(items, rng = Math.random) {
  const pairs = [];
  const mapping = {};
  for (const it of items) {
    const flip = rng() < 0.5;
    pairs.push({ id: it.id, A: flip ? it.second : it.first, B: flip ? it.first : it.second });
    mapping[it.id] = { A: flip ? it.secondLabel : it.firstLabel, B: flip ? it.firstLabel : it.secondLabel };
  }
  return { pairs, mapping };
}

// Strips arm identifiers from anything a reviewer sees. Fails closed on known identifying keys.
export function blindCheck(pairs) {
  const errors = [];
  const bad = /"(arm|usedFromRecord|session|agentId|promptHash|BASELINE|CANDIDATE|outcomeStrategyRecord)"|\b(BASELINE|CANDIDATE)\b/;
  for (const p of pairs) if (bad.test(JSON.stringify(p))) errors.push(`blind:identifying-content:${p.id}`);
  return errors;
}
