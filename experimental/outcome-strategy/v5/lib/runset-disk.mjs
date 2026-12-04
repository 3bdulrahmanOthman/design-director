// v5 run set on disk: deterministic, versioned layout, writer and file ingest. Static only; nothing here runs a model.
//
// <dir>/                      one directory per scenario
//   LAYOUT.json               {layout:'outcome-strategy-runset', version:3}
//   freeze-plan.json          the full plan: scenario, every run (arm, runIndex, frozen), file hashes. Committed to git before any session
//   freeze-plan-commit.json   {commit, path}: the git commit that holds the plan file (optional until a real run)
//   input.json                the scenario input, the exact bytes the sessions received (mandatory; its sha256 must equal freeze plan files.input)
//   reports/part-a/<ARM>-run-<n>.report.json   the original Part A session reports, byte for byte (mandatory, one per run)
//   reports/pass-b/B1.report.json              the original Pass B session report, byte for byte (mandatory when Pass B exists)
//   part-a/<ARM>-run-<n>.json {layoutVersion, freezePlanSha256, artifact}   ARM = BASELINE | CANDIDATE
//   pass-b/B1.json            Pass B ingest object (bound to frozen run 1)
//   apply.json                {appliedFromPartAHash, finalHash, final}; re-read recomputes Apply from the frozen Part A and the Pass B record and requires an exact match
//   frozen-readback.json      the frozen Part A decisions re-read from the stored artifact after Pass B and apply
//   MANIFEST.json             sha256 of every other file (tamper evidence, not authority)
//
// Ingest never trusts a stored hash or frozen flag: it re-derives both, reports any stored value that differs, and then
// runs the same verifyRunSet the in-memory path uses on the stored data, so disk and memory reject the same cases.
import fs from 'node:fs';
import path from 'node:path';
import { sha256, hashJson } from './artifact.mjs';
import { verifyRunSet, deriveFrozen, buildRunSet, serialize as ser, verifyPassBAndApply, verifyFreezePlan } from './runset.mjs';
import { PART_A_KEYS, PASS_B_KEYS, sameFiles, partAReportRel, PASS_B_REPORT_REL } from './reports.mjs';
import { verifyPlanCommitted, verifySourceBlobs } from './plan-commit.mjs';

export const LAYOUT = { layout: 'outcome-strategy-runset', version: 3 };
const PART_A_RE = /^(BASELINE|CANDIDATE)-run-([0-9]+)\.json$/;
const REPORT_A_RE = /^reports\/part-a\/(BASELINE|CANDIDATE)-run-([0-9]+)\.report\.json$/;
const FIXED = new Set(['LAYOUT.json', 'MANIFEST.json', 'freeze-plan.json', 'input.json', 'apply.json', 'frozen-readback.json', 'pass-b/B1.json', 'freeze-plan-commit.json', PASS_B_REPORT_REL]);

export const serialize = ser;
export const partAFileName = (arm, runIndex) => `part-a/${arm}-run-${runIndex}.json`;

// Writes the layout. The freeze plan is written first, and every Part A file commits to its hash.
export function writeRunSet(dir, { runSet, input }, opts = {}) {
  fs.mkdirSync(path.join(dir, 'part-a'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'pass-b'), { recursive: true });
  const put = (rel, v) => fs.writeFileSync(path.join(dir, rel), serialize(v));
  put('LAYOUT.json', LAYOUT);
  if (opts.planBytes) fs.writeFileSync(path.join(dir, 'freeze-plan.json'), opts.planBytes); else put('freeze-plan.json', runSet.freezePlan);
  if (runSet.freezePlanCommit) put('freeze-plan-commit.json', runSet.freezePlanCommit);
  const planHash = sha256(fs.readFileSync(path.join(dir, 'freeze-plan.json')));
  if (opts.inputBytes) fs.writeFileSync(path.join(dir, 'input.json'), opts.inputBytes); else if (input !== undefined) put('input.json', input);
  for (const [rel, bytes] of Object.entries(opts.reports ?? {})) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), bytes); }
  runSet.partARuns.forEach((a, i) => put(opts.fileName ? opts.fileName(a, i) : partAFileName(a.arm, a.runIndex), { layoutVersion: LAYOUT.version, freezePlanSha256: planHash, artifact: a }));
  if (runSet.passB) put('pass-b/B1.json', runSet.passB);
  if (runSet.apply) put('apply.json', runSet.apply);
  if (runSet.frozenPartAAfterPassB) put('frozen-readback.json', runSet.frozenPartAAfterPassB);
  writeManifest(dir);
}

const listFiles = (dir) => {
  const out = [];
  const walk = (d, rel) => { for (const n of fs.readdirSync(d).sort()) { const p = path.join(d, n); const r = rel ? `${rel}/${n}` : n; fs.statSync(p).isDirectory() ? walk(p, r) : out.push(r); } };
  walk(dir, '');
  return out;
};
export function writeManifest(dir) {
  const files = {};
  for (const r of listFiles(dir)) if (r !== 'MANIFEST.json') files[r] = sha256(fs.readFileSync(path.join(dir, r)));
  fs.writeFileSync(path.join(dir, 'MANIFEST.json'), serialize({ ...LAYOUT, files }));
}

// Reads a run set from disk. Returns {errors, runSet (as stored), derived (hashes and frozen re-derived)}.
// Structured errors only. The catch is a backstop: the tests assert that malformed input is rejected by validation, never by this catch.
export function readRunSet(dir, expected = {}, opts = {}) {
  try { return readRunSetInner(dir, expected, opts); } catch (x) { return { errors: [`disk:internal-error:${x?.message}`], runSet: undefined, derived: undefined, planCommitVerified: false }; }
}
function readRunSetInner(dir, expected = {}, opts = {}) {
  const errors = [];
  const e = (c) => errors.push(`disk:${c}`);
  const readJ = (rel) => { try { return JSON.parse(fs.readFileSync(path.join(dir, rel), 'utf8')); } catch { e(`unreadable-or-missing:${rel}`); return undefined; } };
  const present = fs.existsSync(dir) ? listFiles(dir) : [];

  const layout = readJ('LAYOUT.json');
  if (layout && (layout.layout !== LAYOUT.layout || layout.version !== LAYOUT.version)) e('layout-version-unsupported');

  for (const r of present) if (!FIXED.has(r) && !(r.startsWith('part-a/') && PART_A_RE.test(r.slice(7))) && !REPORT_A_RE.test(r)) e(`unexpected-file:${r}`);

  // Manifest: every file listed, none extra, every hash equal.
  const man = readJ('MANIFEST.json');
  if (man) {
    if (man.layout !== LAYOUT.layout || man.version !== LAYOUT.version) e('manifest-layout-mismatch');
    const listed = man.files ?? {};
    for (const r of present) if (r !== 'MANIFEST.json') {
      if (!(r in listed)) e(`manifest-missing-entry:${r}`);
      else if (listed[r] !== sha256(fs.readFileSync(path.join(dir, r)))) e(`manifest-hash-mismatch:${r}`);
    }
    for (const r of Object.keys(listed)) if (!present.includes(r)) e(`manifest-lists-missing-file:${r}`);
  }

  // Freeze plan: on disk, hash-bound by every Part A file, and not newer than any of them.
  const planRaw = present.includes('freeze-plan.json') ? fs.readFileSync(path.join(dir, 'freeze-plan.json')) : null;
  let plan;
  try { plan = planRaw ? JSON.parse(planRaw.toString('utf8')) : undefined; } catch { e('unreadable-or-missing:freeze-plan.json'); }
  if (!planRaw) e('freeze-plan-file-missing');
  const planHash = planRaw ? sha256(planRaw) : null;
  const planMtime = planRaw ? fs.statSync(path.join(dir, 'freeze-plan.json')).mtimeMs : null;
  const commitRef = present.includes('freeze-plan-commit.json') ? readJ('freeze-plan-commit.json') : undefined;

  const stored = [];
  const derived = [];
  for (const r of present.filter((x) => x.startsWith('part-a/') && PART_A_RE.test(x.slice(7)))) {
    const w = readJ(r);
    if (!w?.artifact) { e(`no-artifact:${r}`); continue; }
    const a = w.artifact;
    const m = PART_A_RE.exec(r.slice(7));
    if (a.arm !== m[1] || String(a.runIndex) !== m[2]) e(`filename-mismatch:${r}`);
    if (w.layoutVersion !== LAYOUT.version) e(`wrapper-layout-version:${r}`);
    if (planHash && w.freezePlanSha256 !== planHash) e(`freeze-plan-hash-not-bound:${r}`);
    if (planMtime !== null && fs.statSync(path.join(dir, r)).mtimeMs < planMtime) e(`freeze-plan-written-after-part-a-file:${r}`);
    // Re-derive. A stored value is a claim; a different stored value is reported and the derived one is used.
    const d = { ...a };
    if (Array.isArray(a.decisions)) { d.outputHash = hashJson(a.decisions); if (a.outputHash !== d.outputHash) e(`stored-output-hash-differs:${r}`); }
    if (Number.isInteger(a.runIndex)) { d.frozen = deriveFrozen(a.arm, a.runIndex); if (a.frozen !== d.frozen) e(`stored-frozen-differs:${r}`); }
    stored.push(a); derived.push(d);
  }

  const passB = present.includes('pass-b/B1.json') ? readJ('pass-b/B1.json') : undefined;
  const apply = present.includes('apply.json') ? readJ('apply.json') : undefined;
  const snap = present.includes('frozen-readback.json') ? readJ('frozen-readback.json') : undefined;
  const mk = (arts) => buildRunSet({ scenarioId: plan?.scenarioId ?? arts[0]?.scenarioId, freezePlan: plan, freezePlanSha256: planHash ?? undefined, freezePlanCommit: commitRef, artifacts: arts, passB, apply, frozenPartAAfterPassB: snap });
  if (apply?.final !== undefined && hashJson(apply.final) !== apply.finalHash) e('apply-final-hash-mismatch');
  const runSet = mk(stored);
  const derivedSet = mk(derived);
  // The same verifier as the in-memory path, on the stored data. Disk adds the checks above; it removes none.
  for (const x of verifyRunSet(runSet, expected)) errors.push(x);
  // Input: mandatory, and its exact bytes must hash to the planned input file.
  let input;
  if (!present.includes('input.json')) e('input-missing');
  else {
    const raw = fs.readFileSync(path.join(dir, 'input.json'));
    if (plan?.files?.input && sha256(raw) !== plan.files.input) e('input-hash-differs-from-plan');
    try { input = JSON.parse(raw.toString('utf8')); } catch { e('unreadable-or-missing:input.json'); }
  }
  // Original session reports: kept byte for byte, one per run, and consistent with the stored artifacts.
  const files = plan?.files;
  const keyCheck = (rep, allowed, rel) => { for (const k of Object.keys(rep ?? {})) if (!allowed.has(k)) e(`report-unexpected-key:${rel}:${k}`); };
  for (const a of stored) {
    const rel = partAReportRel(a.arm, a.runIndex);
    if (!present.includes(rel)) { e(`report-missing:${rel}`); continue; }
    const rep = readJ(rel); if (!rep) continue;
    keyCheck(rep, PART_A_KEYS, rel);
    if (rep.kind !== 'PART_A_REPORT' || rep.schemaVersion !== 5) e(`report-wrong-kind:${rel}`);
    if (rep.scenarioId !== a.scenarioId || rep.arm !== a.arm || rep.runIndex !== a.runIndex) e(`report-claim-differs-from-artifact:${rel}`);
    if (files && !sameFiles(rep, { input: files.input, prompt: files.partAPrompt })) e(`report-files-received-differ-from-plan:${rel}`);
    if (!Array.isArray(rep.decisions) || hashJson(rep.decisions) !== a.outputHash) e(`report-decisions-differ-from-artifact:${rel}`);
    if (hashJson(rep.session ?? null) !== hashJson(a.session ?? null) || rep.createdAt !== a.createdAt) e(`report-session-differs-from-artifact:${rel}`);
  }
  for (const r of present) if (REPORT_A_RE.test(r)) { const m = REPORT_A_RE.exec(r); if (!stored.some((a) => a.arm === m[1] && String(a.runIndex) === m[2])) e(`report-without-artifact:${r}`); }
  const fzD = derived.find((a) => a?.frozen === true && a.arm === 'CANDIDATE');
  if (passB) {
    if (!present.includes(PASS_B_REPORT_REL)) e(`report-missing:${PASS_B_REPORT_REL}`);
    else {
      const rep = readJ(PASS_B_REPORT_REL);
      if (rep) {
        keyCheck(rep, PASS_B_KEYS, PASS_B_REPORT_REL);
        if (rep.kind !== 'PASS_B_REPORT' || rep.schemaVersion !== 5 || rep.scenarioId !== plan?.scenarioId) e('report-wrong-kind-or-scenario:pass-b');
        const fzFile = fzD ? path.join(dir, partAFileName(fzD.arm, fzD.runIndex)) : null;
        if (files && fzFile && fs.existsSync(fzFile) && !sameFiles(rep, { input: files.input, 'part-a-artifact': sha256(fs.readFileSync(fzFile)), prompt: files.passBPrompt, schema: files.passBSchema })) e('report-files-received-differ-from-plan-or-frozen-part-a:pass-b');
        if (hashJson(rep.record ?? null) !== hashJson(passB.record ?? null) || hashJson(rep.session ?? null) !== hashJson(passB.session ?? null)) e('report-differs-from-pass-b-record:pass-b');
      }
    }
    // Schema, verifier and Apply recomputed. The stored final list must equal the recomputed one.
    for (const x of verifyPassBAndApply({ input, frozen: fzD, passB, apply })) errors.push(`disk:${x}`);
  } else {
    if (present.includes(PASS_B_REPORT_REL)) e('pass-b-report-without-pass-b-record');
    // Apply and the read-back are consequences of a Pass B record. Without one they are orphans, whatever hashes and manifest say.
    if (present.includes('apply.json')) e('apply-without-pass-b');
    if (present.includes('frozen-readback.json')) e('frozen-readback-without-pass-b');
  }
  // Git commitment of the plan. Mandatory unless the caller says in so many words that this is an uncommitted (synthetic) plan.
  const mustCommit = opts.allowUncommittedPlan !== true;
  let planCommitVerified = false;
  if (mustCommit && !commitRef) e('freeze-plan-commit-missing');
  if (mustCommit && commitRef && !opts.repoDir) e('plancommit-repo-dir-missing');
  if (commitRef && opts.repoDir && planHash && stored.length) {
    const first = Math.min(...stored.map((a) => Date.parse(a?.session?.spawnedAt)));
    const ce = verifyPlanCommitted({ repoDir: opts.repoDir, commit: commitRef.commit, relPath: commitRef.path, planSha256: planHash, firstSpawnAt: new Date(first).toISOString() });
    // Every declared hash is bound to the actual blob at the plan commit, after the plan itself is known to be well formed.
    const planOk = plan && typeof plan === 'object' && !Array.isArray(plan) && verifyFreezePlan(plan).length === 0;
    if (planOk) for (const x of verifySourceBlobs({ repoDir: opts.repoDir, commit: commitRef.commit, files: plan.files, sourcePaths: plan.sourcePaths })) ce.push(x);
    for (const x of ce) errors.push(x);
    planCommitVerified = ce.length === 0 && planOk;
  }
  return { errors, runSet, derived: derivedSet, planCommitVerified };
}
