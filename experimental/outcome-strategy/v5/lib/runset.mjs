// v5 run set: every Part A run of one scenario, the single frozen Part A, Pass B and the apply result.
// `frozen` is derived from the owner's freeze rule, never taken from a session's report. verifyRunSet recomputes
// every hash and cross-checks each claimed flag against the derived one. Static only: nothing here runs a model.
import { hashJson, verifyPartAArtifact, verifyPassBProvenance } from './artifact.mjs';

export const MIN_RUNS_PER_ARM = 2;
export const FREEZE_RULE = 'CANDIDATE_RUN_1';
// The freeze rule: the frozen Part A is CANDIDATE run 1, by index, never by quality.
export const deriveFrozen = (arm, runIndex) => arm === 'CANDIDATE' && runIndex === 1;

// Ingest one Part A session report. runIndex comes from the spawn plan; frozen is derived; hashes are recomputed.
export function ingestPartA({ scenarioId, arm, runIndex, inputHash, promptHash, decisions, session, createdAt }) {
  return {
    schemaVersion: 5, kind: 'PART_A', arm, scenarioId, runIndex, frozen: deriveFrozen(arm, runIndex),
    inputHash, promptHash, outputHash: hashJson(decisions), session, createdAt,
    strategyVisibleInPass: false, decisions
  };
}

// Ingest the Pass B session report. It is bound to the frozen run and to nothing else.
export function ingestPassB({ frozenArtifact, record, session }) {
  return {
    runId: `${frozenArtifact.scenarioId}:CANDIDATE:B1`, partARunIndex: frozenArtifact.runIndex,
    partAOutputHash: frozenArtifact.outputHash, inputHash: frozenArtifact.inputHash, session, record
  };
}

export function buildRunSet({ scenarioId, freezePlan, artifacts, passB, apply, frozenPartAAfterPassB }) {
  return { schemaVersion: 5, kind: 'RUN_SET', scenarioId, freezePlan, partARuns: artifacts, ...(passB ? { passB } : {}), ...(apply ? { apply } : {}), ...(frozenPartAAfterPassB ? { frozenPartAAfterPassB } : {}) };
}

export function verifyRunSet(rs, expected = {}) {
  const errors = [];
  const e = (c) => errors.push(`runset:${c}`);
  if (rs?.schemaVersion !== 5 || rs?.kind !== 'RUN_SET') e('wrong-kind');
  const runs = Array.isArray(rs?.partARuns) ? rs.partARuns : [];
  if (!runs.length) { e('no-part-a-runs'); return errors; }

  for (const a of runs) {
    for (const x of verifyPartAArtifact(a, expected)) errors.push(`${x}@${a?.arm}#${a?.runIndex}`);
    if (a?.scenarioId !== rs.scenarioId) e(`scenario-mismatch:${a?.arm}#${a?.runIndex}`);
  }
  // Run indexes: present, unique and contiguous from 1, at least two per arm.
  for (const arm of ['BASELINE', 'CANDIDATE']) {
    const mine = runs.filter((a) => a?.arm === arm);
    const idx = mine.map((a) => a.runIndex);
    if (mine.length < MIN_RUNS_PER_ARM) e(`fewer-than-two-runs:${arm}`);
    if (idx.some((i) => !Number.isInteger(i) || i < 1)) e(`run-index-missing-or-invalid:${arm}`);
    else {
      if (new Set(idx).size !== idx.length) e(`duplicate-run-index:${arm}`);
      const sorted = [...idx].sort((p, q) => p - q);
      if (sorted.some((v, k) => v !== k + 1)) e(`run-index-not-contiguous:${arm}`);
    }
  }
  // Frozen: exactly one, CANDIDATE run 1, and every claimed flag equals the derived one.
  for (const a of runs) if (typeof a?.frozen === 'boolean' && a.frozen !== deriveFrozen(a.arm, a.runIndex)) e(`frozen-flag-mismatch:${a.arm}#${a.runIndex}`);
  const frozen = runs.filter((a) => a?.frozen === true);
  if (frozen.some((a) => a.arm === 'BASELINE')) e('baseline-frozen');
  const candFrozen = frozen.filter((a) => a.arm === 'CANDIDATE');
  if (candFrozen.length !== 1) e(`frozen-count:CANDIDATE:${candFrozen.length}`);
  const fz = candFrozen.length === 1 ? candFrozen[0] : null;

  // Independence and sameness: separate sessions, one prompt, one input.
  const agents = runs.map((a) => a?.session?.agentId);
  if (new Set(agents).size !== agents.length) e('part-a-session-reused');
  if (new Set(runs.map((a) => a?.promptHash)).size > 1) e('prompt-hash-differs-between-runs');
  if (new Set(runs.map((a) => a?.inputHash)).size > 1) e('input-hash-differs-between-runs');

  // The freeze rule is recorded before the first Part A session is spawned.
  const fp = rs.freezePlan;
  if (fp?.rule !== FREEZE_RULE || Number.isNaN(Date.parse(fp?.recordedAt))) e('freeze-plan-missing');
  else {
    const first = Math.min(...runs.map((a) => Date.parse(a?.session?.spawnedAt)));
    if (Date.parse(fp.recordedAt) > first) e('freeze-plan-after-first-spawn');
  }

  // Pass B: bound to the frozen run only, separate session, never a rewrite.
  if (rs.passB) {
    if (!fz) e('passB-without-frozen-part-a');
    else {
      for (const x of verifyPassBProvenance(rs.passB, fz)) errors.push(x);
      if (rs.passB.partARunIndex !== 1) e('passB-not-on-run-1');
      if (agents.includes(rs.passB?.session?.agentId)) e('passB-session-is-a-part-a-session');
    }
    // Identical decision lists can occur across arms; only a different candidate run counts, and only when it differs from the frozen one.
    const other = runs.find((a) => a?.arm === 'CANDIDATE' && !a.frozen && a.outputHash === rs.passB.partAOutputHash && (!fz || a.outputHash !== fz.outputHash));
    if (other) e(`passB-on-non-frozen-run:${other.arm}#${other.runIndex}`);
  }
  // Frozen means unchanged after Pass B and apply.
  if (fz && rs.apply) {
    if (rs.apply.appliedFromPartAHash !== fz.outputHash) e('apply-not-from-frozen-part-a');
  }
  if (fz && rs.frozenPartAAfterPassB) {
    if (hashJson(rs.frozenPartAAfterPassB) !== fz.outputHash) e('frozen-part-a-rewritten-after-pass-b');
  } else if (fz && rs.passB) e('frozen-snapshot-after-pass-b-missing');
  return errors;
}
