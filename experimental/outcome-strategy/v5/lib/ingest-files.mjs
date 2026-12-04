// File-based ingest of session reports into the on-disk run set layout. Static only: it reads files that a coordinator saved
// from sessions; it never runs one. What it checks is what the files say. A session's own report of what it received is a
// claim, and the hashes in it prove content, not exposure.
//
// Inputs
//   planPath     the freeze plan file (canonical bytes, committed to git before any session)
//   inputPath    the scenario input file the sessions received (mandatory; stored byte for byte)
//   reportsDir/part-a/<ARM>-run-<n>.report.json   one per planned run
//   reportsDir/pass-b/B1.report.json              the Pass B report
//   repoDir + commit {id, path}                   mandatory: the git commit holding the plan file. Skipped only with allowUncommittedPlan: true
//                                                 (synthetic data), which the caller must say explicitly and which the result reports.
// Part A report: {schemaVersion:5, kind:'PART_A_REPORT', scenarioId, arm, runIndex, filesReceived:[{role,sha256}], decisions, session, createdAt}
// Pass B report: {schemaVersion:5, kind:'PASS_B_REPORT', scenarioId, filesReceived:[{role,sha256}], record, session}
// runIndex comes from the file name and the plan, never from the report. frozen is derived. Hashes are recomputed.
// The original reports are kept byte for byte under reports/ in the output layout.
import fs from 'node:fs';
import path from 'node:path';
import { sha256, hashJson } from './artifact.mjs';
import { ingestPartA, ingestPassB, buildRunSet, verifyFreezePlan, serialize, verifyPassBAndApply } from './runset.mjs';
import { writeRunSet, writeManifest, readRunSet, partAFileName } from './runset-disk.mjs';
import { applyChanges } from './apply-changes.mjs';
import { PART_A_KEYS, PASS_B_KEYS, sameFiles, partAReportRel, PASS_B_REPORT_REL } from './reports.mjs';

const REPORT_RE = /^(BASELINE|CANDIDATE)-run-([0-9]+)\.report\.json$/;

export function ingestFromFiles({ planPath, reportsDir, outDir, inputPath, repoDir, allowUncommittedPlan = false, commit }) {
  const errors = [];
  const e = (c) => errors.push(`ingest:${c}`);
  const readJ = (p, label) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { e(`unreadable:${label}`); return undefined; } };

  // 1. The plan: canonical bytes, schema-valid, and the source of truth for which runs exist. Nothing reads plannedRuns before this passes.
  const planBytes = planPath && fs.existsSync(planPath) ? fs.readFileSync(planPath) : null;
  if (!planBytes) { e('plan-missing'); return { errors }; }
  const plan = readJ(planPath, 'plan');
  if (plan === undefined) return { errors };
  const planErrs = verifyFreezePlan(plan);
  for (const x of planErrs) errors.push(`ingest:${x}`);
  if (planErrs.length) return { errors };
  if (planBytes.toString('utf8') !== serialize(plan)) e('plan-file-not-canonical');

  // 1b. The commit and the input are mandatory for any real-run path.
  if (!allowUncommittedPlan) {
    if (!commit?.id || !commit?.path) e('plan-commit-not-supplied');
    if (!repoDir) e('plancommit-repo-dir-missing');
  }
  if (!inputPath || !fs.existsSync(inputPath)) e('input-path-missing');
  if (errors.length) return { errors };

  // 2. Reports on disk must be exactly the planned runs.
  const dirA = path.join(reportsDir, 'part-a');
  const found = fs.existsSync(dirA) ? fs.readdirSync(dirA).sort() : [];
  const planned = plan.plannedRuns.map((r) => `${r.arm}-run-${r.runIndex}.report.json`);
  for (const f of found) if (!planned.includes(f)) e(`unplanned-report:part-a/${f}`);
  for (const f of planned) if (!found.includes(f)) e(`report-missing:part-a/${f}`);

  // 3. Part A reports to artifacts.
  const artifacts = [];
  const reportBytes = {};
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
    reportBytes[partAReportRel(arm, runIndex)] = fs.readFileSync(path.join(dirA, f));
    artifacts.push(ingestPartA({ scenarioId: plan.scenarioId, arm, runIndex, inputHash: plan.files.input, promptHash: plan.files.partAPrompt, decisions: rep.decisions, session: rep.session, createdAt: rep.createdAt }));
  }
  if (errors.length) return { errors };

  // 4. The scenario input must be the planned file. It is stored as the exact bytes, so its hash is the hash the sessions got.
  const inputBytes = fs.readFileSync(inputPath);
  if (sha256(inputBytes) !== plan.files.input) e('input-file-hash-differs-from-plan');
  let inputObj;
  try { inputObj = JSON.parse(inputBytes.toString('utf8')); } catch { e('unreadable:input'); }
  if (errors.length) return { errors };

  // 5. Persist Part A, the plan, the input and the original reports byte for byte.
  fs.rmSync(outDir, { recursive: true, force: true });
  const base = buildRunSet({ scenarioId: plan.scenarioId, freezePlan: plan, freezePlanSha256: sha256(planBytes), freezePlanCommit: commit ? { commit: commit.id, path: commit.path } : undefined, artifacts });
  writeRunSet(outDir, { runSet: base }, { planBytes, inputBytes, reports: reportBytes });
  const frozen = artifacts.find((a) => a.frozen);

  // 6. Pass B: bound to the stored frozen file, not to a path the session chose.
  const passBPath = path.join(reportsDir, 'pass-b', 'B1.report.json');
  const repB = fs.existsSync(passBPath) ? readJ(passBPath, 'pass-b/B1.report.json') : undefined;
  if (!repB) { if (!fs.existsSync(passBPath)) e('pass-b-report-missing'); return { errors, outDir }; }
  for (const k of Object.keys(repB)) if (!PASS_B_KEYS.has(k)) e(`pass-b-unexpected-key:${k}`);
  if (repB.kind !== 'PASS_B_REPORT' || repB.schemaVersion !== 5) e('pass-b-wrong-kind');
  if (repB.scenarioId !== plan.scenarioId) e('pass-b-scenario-differs-from-plan');
  const frozenFileSha = sha256(fs.readFileSync(path.join(outDir, partAFileName(frozen.arm, frozen.runIndex))));
  if (!sameFiles(repB, { input: plan.files.input, 'part-a-artifact': frozenFileSha, prompt: plan.files.passBPrompt, schema: plan.files.passBSchema })) e('pass-b-files-received-differ-from-plan-or-frozen-part-a');
  if (!repB.record || typeof repB.record !== 'object' || Array.isArray(repB.record)) { e('pass-b-no-record'); return { errors, outDir }; }
  const passB = ingestPassB({ frozenArtifact: frozen, record: repB.record, session: repB.session });

  // 7. Apply (deterministic, no model). The Pass B record is validated against the real schema and the verifier before anything
  //    is persisted for it, and the stored final list is the recomputed one.
  const ap = applyChanges(frozen.decisions, Array.isArray(repB.record.decisionChanges) ? repB.record.decisionChanges : []);
  if (ap.errors.length) for (const x of ap.errors) e(`apply-rejected:${x}`);
  const apply = ap.final ? { appliedFromPartAHash: frozen.outputHash, finalHash: hashJson(ap.final), final: ap.final } : undefined;
  for (const x of verifyPassBAndApply({ input: inputObj, frozen, passB, apply })) e(x);
  if (errors.length) return { errors, outDir };
  const stored = JSON.parse(fs.readFileSync(path.join(outDir, partAFileName(frozen.arm, frozen.runIndex)), 'utf8')).artifact;
  const put = (rel, v) => { fs.mkdirSync(path.dirname(path.join(outDir, rel)), { recursive: true }); fs.writeFileSync(path.join(outDir, rel), serialize(v)); };
  put('pass-b/B1.json', passB);
  put('apply.json', apply);
  put('frozen-readback.json', stored.decisions);
  fs.mkdirSync(path.dirname(path.join(outDir, PASS_B_REPORT_REL)), { recursive: true });
  fs.writeFileSync(path.join(outDir, PASS_B_REPORT_REL), fs.readFileSync(passBPath));
  writeManifest(outDir);

  // 8. Re-check from disk, exactly as a later reviewer would, with the same commit rules.
  const back = readRunSet(outDir, { inputHash: plan.files.input, promptHash: plan.files.partAPrompt }, { repoDir, allowUncommittedPlan });
  for (const x of back.errors) errors.push(x);
  return { errors, outDir, planCommitVerified: back.planCommitVerified };
}
