// Pre-session gate. A future runner calls this BEFORE it starts any Part A session. Static only: it reads files and git, it never
// runs a model. It is separate from post-session verification (readRunSet), which stays as its own defense.
//
// What it enforces (all must pass, or ok is false):
//   plan        the plan file is canonical, matches the freeze-plan schema, names exactly two runs per arm, valid source paths
//   commit      the commit exists, is an ancestor of HEAD, is not dated in the future, and holds the plan file with identical bytes
//   sources     every declared hash (input, Part A prompt, Pass B prompt, Pass B schema) equals the git blob at the plan commit
//   worktree    the working-tree files a runner would hand to a session equal those hashes, and tracked files have no uncommitted change
//   input       the input file given to the runner equals the declared input hash
//   fresh       no session report exists yet in the reports directory
// What it cannot prove: what a session later receives at runtime, that the runner really calls it, that the committer clock is honest,
// or that tracked files stay unchanged after the call (untracked files are not checked). Post-session ingest re-checks the recorded reports, still as the session's own claim.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { sha256 } from './artifact.mjs';
import { verifyFreezePlan, serialize } from './runset.mjs';
import { verifyPlanCommitted, verifySourceBlobs, validateRepoPath } from './plan-commit.mjs';

const git = (repoDir, args) => spawnSync('git', ['-C', repoDir, ...args], { encoding: 'buffer' });

export function preflight({ planPath, inputPath, repoDir, commit, planRelPath, reportsDir, now = new Date().toISOString() }) {
  const errors = [];
  const e = (c) => errors.push(`preflight:${c}`);
  const checks = [];
  const pass = (c) => checks.push(c);
  try {
    // plan
    const planBytes = planPath && fs.existsSync(planPath) ? fs.readFileSync(planPath) : null;
    if (!planBytes) { e('plan-missing'); return { ok: false, errors, checks }; }
    let plan;
    try { plan = JSON.parse(planBytes.toString('utf8')); } catch { e('plan-unreadable'); return { ok: false, errors, checks }; }
    const pe = verifyFreezePlan(plan);
    for (const x of pe) errors.push(`preflight:${x}`);
    if (pe.length) return { ok: false, errors, checks };
    if (planBytes.toString('utf8') !== serialize(plan)) e('plan-file-not-canonical'); else pass('plan-valid-and-canonical');
    const planHash = sha256(planBytes);

    // repository and commit
    if (!repoDir || !fs.existsSync(repoDir) || git(repoDir, ['rev-parse', '--git-dir']).status !== 0) { e('repo-dir-missing-or-not-a-repository'); return { ok: false, errors, checks }; }
    const rp = validateRepoPath(planRelPath);
    if (rp) { e(`plan-rel-path-invalid:${rp}`); return { ok: false, errors, checks }; }
    const ce = verifyPlanCommitted({ repoDir, commit, relPath: planRelPath, planSha256: planHash });
    for (const x of ce) errors.push(`preflight:${x}`);
    if (!ce.length) pass('plan-committed-and-in-history');
    if (!ce.length) {
      const t = Date.parse(git(repoDir, ['show', '-s', '--format=%cI', commit]).stdout.toString().trim());
      if (!(t <= Date.parse(now))) e('commit-dated-in-the-future');
      if (Date.parse(plan.recordedAt) > t + 1000) e('plan-recordedAt-after-commit'); else pass('plan-recorded-before-commit');
    }

    // sources at the commit
    const se = verifySourceBlobs({ repoDir, commit, files: plan.files, sourcePaths: plan.sourcePaths });
    for (const x of se) errors.push(`preflight:${x}`);
    if (!se.length) pass('sources-bound-to-committed-blobs');

    // working tree: what a runner would hand to a session
    const dirty = git(repoDir, ['status', '--porcelain', '--untracked-files=no']).stdout.toString().trim();
    if (dirty) e('tracked-files-have-uncommitted-changes'); else pass('tracked-files-clean');
    for (const k of ['partAPrompt', 'passBPrompt', 'passBSchema', 'input']) {
      const f = path.join(repoDir, plan.sourcePaths[k]);
      if (!fs.existsSync(f) || fs.lstatSync(f).isSymbolicLink()) e(`worktree-source-missing-or-symlink:${k}`);
      else if (sha256(fs.readFileSync(f)) !== plan.files[k]) e(`worktree-source-differs-from-declared:${k}`);
    }
    // the input file the runner will give to sessions
    if (!inputPath || !fs.existsSync(inputPath)) e('input-path-missing');
    else if (sha256(fs.readFileSync(inputPath)) !== plan.files.input) e('input-file-differs-from-declared');
    else pass('input-matches-declared');

    // fresh: no session has produced a report yet
    if (!reportsDir) e('reports-dir-required');
    else if (!fs.existsSync(reportsDir) || !fs.statSync(reportsDir).isDirectory()) e('reports-dir-missing-or-not-a-directory');
    else {
      const any = []; const walk = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); fs.statSync(p).isDirectory() ? walk(p) : any.push(p); } }; walk(reportsDir);
      if (any.length) e('session-reports-already-exist'); else pass('no-session-reports-yet');
    }
  } catch (x) { e(`internal-error:${x?.message}`); }
  return { ok: errors.length === 0, errors, checks };
}
