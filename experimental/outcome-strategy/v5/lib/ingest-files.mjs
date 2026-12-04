// File-based ingest of session reports into the on-disk run set layout. Static only: it reads files that a coordinator saved
// from sessions; it never runs one. What it checks is what the files say. A session's own report of what it received is a
// claim, and the hashes in it prove content, not exposure.
//
// Inputs
//   planPath     the freeze plan file (canonical bytes, committed to git before any session)
//   reportsDir/part-a/<ARM>-run-<n>.report.json   one per planned run
//   reportsDir/pass-b/B1.report.json              the Pass B report
// Part A report: {schemaVersion:5, kind:'PART_A_REPORT', scenarioId, arm, runIndex, filesReceived:[{role,sha256}], decisions, session, createdAt}
// Pass B report: {schemaVersion:5, kind:'PASS_B_REPORT', scenarioId, filesReceived:[{role,sha256}], record, session}
// runIndex comes from the file name and the plan, never from the report. frozen is derived. Hashes are recomputed.
import fs from 'node:fs';
import path from 'node:path';
import { sha256, hashJson } from './artifact.mjs';
import { ingestPartA, ingestPassB, buildRunSet, verifyFreezePlan, serialize, deriveFrozen } from './runset.mjs';
import { writeRunSet, writeManifest, readRunSet, partAFileName } from './runset-disk.mjs';
import { applyChanges } from './apply-changes.mjs';

const REPORT_RE = /^(BASELINE|CANDIDATE)-run-([0-9]+)\.report\.json$/;
const PART_A_ROLES = ['input', 'prompt'];
const PASS_B_ROLES = ['input', 'part-a-artifact', 'prompt', 'schema'];
const PART_A_KEYS = new Set(['schemaVersion', 'kind', 'scenarioId', 'arm', 'runIndex', 'filesReceived', 'decisions', 'session', 'createdAt']);
const PASS_B_KEYS = new Set(['schemaVersion', 'kind', 'scenarioId', 'filesReceived', 'record', 'session']);

const rolesOf = (r) => (Array.isArray(r?.filesReceived) ? r.filesReceived.map((f) => f?.role).sort() : []);
const sameFiles = (report, want) => {
  const got = Object.fromEntries((report?.filesReceived ?? []).map((f) => [f?.role, f?.sha256]));
  const roles = Object.keys(want).sort();
  return JSON.stringify(rolesOf(report)) === JSON.stringify(roles) && roles.every((k) => got[k] === want[k]);
};

export function ingestFromFiles({ planPath, reportsDir, outDir, inputPath, repoDir, requireCommit = false, commit }) {
  const errors = [];
  const e = (c) => errors.push(`ingest:${c}`);
  const readJ = (p, label) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { e(`unreadable:${label}`); return undefined; } };

  // 1. The plan: canonical bytes, valid, and the source of truth for which runs exist.
  const planBytes = fs.existsSync(planPath) ? fs.readFileSync(planPath) : null;
  if (!planBytes) { e('plan-missing'); return { errors }; }
  const plan = readJ(planPath, 'plan');
  if (!plan) return { errors };
  if (planBytes.toString('utf8') !== serialize(plan)) e('plan-file-not-canonical');
  for (const x of verifyFreezePlan(plan)) errors.push(`ingest:${x}`);

  // 2. Reports on disk must be exactly the planned runs.
  const dirA = path.join(reportsDir, 'part-a');
  const found = fs.existsSync(dirA) ? fs.readdirSync(dirA).sort() : [];
  const planned = (plan.plannedRuns ?? []).map((r) => `${r.arm}-run-${r.runIndex}.report.json`);
  for (const f of found) if (!planned.includes(f)) e(`unplanned-report:part-a/${f}`);
  for (const f of planned) if (!found.includes(f)) e(`report-missing:part-a/${f}`);

  // 3. Part A reports to artifacts.
  const artifacts = [];
  for (const f of planned.filter((x) => found.includes(x))) {
    const [, arm, idx] = REPORT_RE.exec(f);
    const runIndex = Number(idx);
    const rep = readJ(path.join(dirA, f), `part-a/${f}`);
    if (!rep) continue;
    for (const k of Object.keys(rep)) if (!PART_A_KEYS.has(k)) e(`report-unexpected-key:${f}:${k}`);
    if (rep.kind !== 'PART_A_REPORT' || rep.schemaVersion !== 5) e(`report-wrong-kind:${f}`);
    if (rep.scenarioId !== plan.scenarioId) e(`report-scenario-differs-from-plan:${f}`);
    if (rep.arm !== arm || rep.runIndex !== runIndex) e(`report-claim-differs-from-plan-and-filename:${f}`);
    if (!sameFiles(rep, { input: plan.files.input, prompt: plan.files.partAPrompt })) e(`report-files-received-differ-from-plan:${f}`);
    if (!Array.isArray(rep.decisions)) { e(`report-no-decisions:${f}`); continue; }
    artifacts.push(ingestPartA({ scenarioId: plan.scenarioId, arm, runIndex, inputHash: plan.files.input, promptHash: plan.files.partAPrompt, decisions: rep.decisions, session: rep.session, createdAt: rep.createdAt }));
  }
  if (errors.length) return { errors };

  // 4. The scenario input, if supplied, must be the planned file.
  let inputObj;
  if (inputPath) {
    const buf = fs.readFileSync(inputPath);
    if (sha256(buf) !== plan.files.input) e('input-file-hash-differs-from-plan');
    inputObj = JSON.parse(buf.toString('utf8'));
  }
  if (errors.length) return { errors };

  // 5. Persist Part A and the plan byte for byte.
  fs.rmSync(outDir, { recursive: true, force: true });
  const base = buildRunSet({ scenarioId: plan.scenarioId, freezePlan: plan, freezePlanSha256: sha256(planBytes), freezePlanCommit: commit ? { commit: commit.id, path: commit.path } : undefined, artifacts });
  writeRunSet(outDir, { runSet: base, input: inputObj }, { planBytes });
  const frozen = artifacts.find((a) => a.frozen);

  // 6. Pass B: bound to the stored frozen file, not to a path the session chose.
  const repB = readJ(path.join(reportsDir, 'pass-b', 'B1.report.json'), 'pass-b/B1.report.json');
  if (!repB) { e('pass-b-report-missing'); return { errors, outDir }; }
  for (const k of Object.keys(repB)) if (!PASS_B_KEYS.has(k)) e(`pass-b-unexpected-key:${k}`);
  if (repB.kind !== 'PASS_B_REPORT' || repB.schemaVersion !== 5) e('pass-b-wrong-kind');
  if (repB.scenarioId !== plan.scenarioId) e('pass-b-scenario-differs-from-plan');
  const frozenFileSha = sha256(fs.readFileSync(path.join(outDir, partAFileName(frozen.arm, frozen.runIndex))));
  if (!sameFiles(repB, { input: plan.files.input, 'part-a-artifact': frozenFileSha, prompt: plan.files.passBPrompt, schema: plan.files.passBSchema })) e('pass-b-files-received-differ-from-plan-or-frozen-part-a');
  if (!repB.record || typeof repB.record !== 'object') { e('pass-b-no-record'); return { errors, outDir }; }
  const passB = ingestPassB({ frozenArtifact: frozen, record: repB.record, session: repB.session });

  // 7. Apply (deterministic, no model) and the read-back of the stored frozen file after Pass B and apply.
  const ap = applyChanges(frozen.decisions, repB.record.decisionChanges ?? []);
  if (ap.errors.length) for (const x of ap.errors) e(`apply-rejected:${x}`);
  const stored = JSON.parse(fs.readFileSync(path.join(outDir, partAFileName(frozen.arm, frozen.runIndex)), 'utf8')).artifact;
  const put = (rel, v) => { fs.mkdirSync(path.dirname(path.join(outDir, rel)), { recursive: true }); fs.writeFileSync(path.join(outDir, rel), serialize(v)); };
  put('pass-b/B1.json', passB);
  if (ap.final) put('apply.json', { appliedFromPartAHash: frozen.outputHash, finalHash: hashJson(ap.final), final: ap.final });
  put('frozen-readback.json', stored.decisions);
  writeManifest(outDir);

  // 8. Re-check from disk, exactly as a later reviewer would.
  const back = readRunSet(outDir, { inputHash: plan.files.input, promptHash: plan.files.partAPrompt }, { repoDir, requireCommit });
  for (const x of back.errors) errors.push(x);
  return { errors, outDir };
}
