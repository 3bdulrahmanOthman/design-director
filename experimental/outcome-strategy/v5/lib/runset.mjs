// v5 run set: every Part A run of one scenario, the single frozen Part A, Pass B and the apply result.
// `frozen` is derived from the owner's freeze rule, never taken from a session's report. verifyRunSet recomputes
// every hash and cross-checks each claimed flag against the derived one. Static only: nothing here runs a model.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { hashJson, sha256, verifyPartAArtifact, verifyPassBProvenance } from './artifact.mjs';
import { validateSchema } from '../../../../scripts/validate-runtime-artifact.mjs';
import { verifyPassB } from './verify-v5.mjs';
import { applyChanges } from './apply-changes.mjs';
import { validateRepoPath } from './plan-commit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const FREEZE_SCHEMA = JSON.parse(fs.readFileSync(path.join(here, '..', 'schemas', 'freeze-plan.v5.schema.json'), 'utf8'));
const PASSB_SCHEMA = JSON.parse(fs.readFileSync(path.join(here, '..', 'schemas', 'outcome-strategy.v5.schema.json'), 'utf8'));
const REPO_ROOT = path.join(here, '..', '..', '..', '..');
const RUNSET_SCHEMA = JSON.parse(fs.readFileSync(path.join(here, '..', 'schemas', 'run-set.v5.schema.json'), 'utf8'));
// Canonical file bytes: sorted keys, two-space indent, final newline. A freeze plan file must be exactly these bytes.
const stable = (v) => (Array.isArray(v) ? v.map(stable) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stable(v[k])])) : v);
export const serialize = (v) => `${JSON.stringify(stable(v), null, 2)}\n`;

// v5 is pinned to exactly two runs per arm. The noise floor is defined on exactly four Part A samples (two per arm), the schemas allow
// exactly two indexes (1 and 2), and any third run is rejected. A different run count would be a new version with its own formula.
export const MIN_RUNS_PER_ARM = 2;
export const MAX_RUNS_PER_ARM = 2;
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

export function buildRunSet({ scenarioId, freezePlan, freezePlanSha256, freezePlanCommit, artifacts, passB, apply, frozenPartAAfterPassB }) {
  return { schemaVersion: 5, kind: 'RUN_SET', scenarioId, freezePlan, freezePlanSha256: freezePlanSha256 ?? (freezePlan ? sha256(serialize(freezePlan)) : undefined), ...(freezePlanCommit ? { freezePlanCommit } : {}), partARuns: artifacts, ...(passB ? { passB } : {}), ...(apply ? { apply } : {}), ...(frozenPartAAfterPassB ? { frozenPartAAfterPassB } : {}) };
}

// The freeze plan names every run (scenario, arm, runIndex) and which one is frozen, before any session.
export function verifyFreezePlan(plan) {
  const errors = [];
  const e = (c) => errors.push(`freezeplan:${c}`);
  // Schema validation comes before anything reads plannedRuns, so a malformed plan is a validation error and never a crash.
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) { e('schema:$:type'); return errors; }
  for (const x of validateSchema(REPO_ROOT, plan, FREEZE_SCHEMA)) errors.push(`freezeplan:schema:${x}`);
  if (plan?.kind !== 'FREEZE_PLAN' || plan?.schemaVersion !== 5) e('wrong-kind');
  if (plan?.rule !== FREEZE_RULE) e('wrong-rule');
  const runs = Array.isArray(plan?.plannedRuns) ? plan.plannedRuns.filter((r) => r && typeof r === 'object') : [];
  if (runs.some((r) => r?.scenarioId !== plan?.scenarioId)) e('planned-run-scenario-mismatch');
  for (const arm of ['BASELINE', 'CANDIDATE']) {
    const idx = runs.filter((r) => r?.arm === arm).map((r) => r.runIndex);
    if (idx.length < MIN_RUNS_PER_ARM) e(`fewer-than-two-planned-runs:${arm}`);
    if (idx.length > MAX_RUNS_PER_ARM) e(`more-than-two-planned-runs:${arm}`);
    if (new Set(idx).size !== idx.length) e(`duplicate-planned-run:${arm}`);
    if ([...idx].sort((p, q) => p - q).some((v, k) => v !== k + 1)) e(`planned-run-indexes-not-contiguous:${arm}`);
  }
  for (const r of runs) if (r?.frozen !== deriveFrozen(r?.arm, r?.runIndex)) e(`planned-frozen-flag-differs-from-rule:${r?.arm}#${r?.runIndex}`);
  const fr = runs.filter((r) => r?.frozen === true);
  if (fr.length !== 1) e(`planned-frozen-count:${fr.length}`);
  if (plan?.frozenRun?.arm !== 'CANDIDATE' || plan?.frozenRun?.runIndex !== 1) e('frozen-run-not-candidate-1');
  if (Number.isNaN(Date.parse(plan?.recordedAt))) e('bad-recordedAt');
  for (const k of ['input', 'partAPrompt', 'passBPrompt', 'passBSchema']) { const pe = validateRepoPath(plan?.sourcePaths?.[k]); if (pe) e(`source-path-invalid:${k}:${pe}`); }
  return errors;
}

// Structured errors only. The catch is a backstop: the tests assert that malformed input is rejected by validation, never by this catch.
export function verifyRunSet(rs, expected = {}) {
  try { return verifyRunSetInner(rs, expected); } catch (x) { return [`runset:internal-error:${x?.message}`]; }
}
function verifyRunSetInner(rs, expected = {}) {
  const errors = [];
  const e = (c) => errors.push(`runset:${c}`);
  if (rs?.schemaVersion !== 5 || rs?.kind !== 'RUN_SET') e('wrong-kind');
  for (const x of validateSchema(path.join(here, '..', '..', '..', '..'), rs, RUNSET_SCHEMA)) errors.push(`runset:schema:${x}`);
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
    if (mine.length > MAX_RUNS_PER_ARM) e(`more-than-two-runs:${arm}`);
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

  // The freeze plan: a full file with a hash, naming every run. The run set references it by hash.
  const fp = rs.freezePlan;
  const fpIsObject = fp && typeof fp === 'object' && !Array.isArray(fp);
  if (!fpIsObject || fp.rule !== FREEZE_RULE || Number.isNaN(Date.parse(fp.recordedAt))) e('freeze-plan-missing');
  else {
    // The plan is validated before anything reads plannedRuns. An invalid plan stops the plan-dependent checks.
    const planErrs = verifyFreezePlan(fp);
    for (const x of planErrs) errors.push(`runset:${x}`);
    if (fp.scenarioId !== rs.scenarioId) e('freeze-plan-scenario-mismatch');
    if (rs.freezePlanSha256 !== sha256(serialize(fp))) e('freeze-plan-hash-mismatch');
    if (planErrs.length === 0) planDependentChecks(fp);
  }
  function planDependentChecks(fp) {
    const planned = new Set((fp.plannedRuns ?? []).map((r) => `${r.arm}#${r.runIndex}`));
    const have = new Set(runs.map((a) => `${a?.arm}#${a?.runIndex}`));
    for (const k of have) if (!planned.has(k)) e(`unplanned-run:${k}`);
    for (const k of planned) if (!have.has(k)) e(`planned-run-missing:${k}`);
    if (fp.files) for (const a of runs) {
      if (a?.inputHash !== fp.files.input) e(`input-hash-differs-from-plan:${a?.arm}#${a?.runIndex}`);
      if (a?.promptHash !== fp.files.partAPrompt) e(`prompt-hash-differs-from-plan:${a?.arm}#${a?.runIndex}`);
    }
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
  // Apply and the read-back snapshot only exist as consequences of a Pass B record. Without Pass B they are orphans, whatever their hashes say.
  if (!rs.passB && rs.apply !== undefined) e('apply-without-pass-b');
  if (!rs.passB && rs.frozenPartAAfterPassB !== undefined) e('frozen-readback-without-pass-b');
  // Frozen means unchanged after Pass B and apply.
  if (fz && rs.apply) {
    if (rs.apply.appliedFromPartAHash !== fz.outputHash) e('apply-not-from-frozen-part-a');
  }
  if (fz && rs.frozenPartAAfterPassB) {
    if (hashJson(rs.frozenPartAAfterPassB) !== fz.outputHash) e('frozen-part-a-rewritten-after-pass-b');
  } else if (fz && rs.passB) e('frozen-snapshot-after-pass-b-missing');
  return errors;
}

// Pass B record against the real schema and the verifier, then Apply recomputed from the frozen Part A and the record's changes.
// The stored final list must equal the recomputed one exactly. A stored finalHash alone proves nothing.
export function verifyPassBAndApply({ input, frozen, passB, apply }) {
  const errors = [];
  const e = (c) => errors.push(`passb:${c}`);
  const record = passB?.record;
  if (!record || typeof record !== 'object' || Array.isArray(record)) { e('record-missing-or-not-object'); return errors; }
  if (!frozen) { e('no-frozen-part-a'); return errors; }
  const schemaErrs = validateSchema(REPO_ROOT, record, PASSB_SCHEMA);
  for (const x of schemaErrs) errors.push(`passb:schema:${x}`);
  if (!input || typeof input !== 'object') { e('input-missing'); return errors; }
  if (!schemaErrs.length) for (const x of verifyPassB({ input, partA: frozen, record, suppliedFinal: apply?.final })) errors.push(`passb:verify:${x}`);
  const ap = applyChanges(frozen.decisions, Array.isArray(record.decisionChanges) ? record.decisionChanges : []);
  if (ap.errors.length) { for (const x of ap.errors) errors.push(`apply:recompute-rejected:${x}`); return errors; }
  if (!apply) { errors.push('apply:missing'); return errors; }
  if (apply.final === undefined) errors.push('apply:final-missing');
  else if (hashJson(apply.final) !== hashJson(ap.final)) errors.push('apply:final-differs-from-recomputed');
  if (apply.finalHash !== hashJson(ap.final)) errors.push('apply:finalHash-differs-from-recomputed');
  return errors;
}
