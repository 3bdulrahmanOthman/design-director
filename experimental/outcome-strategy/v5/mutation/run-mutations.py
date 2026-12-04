#!/usr/bin/env python3
# One-off mutation harness for the v5 validator. Not part of any gate and not run by CI.
# For each mutation: replace an exact code string in a real v5 file, run validate-v5.mjs, restore the file.
# A mutation is KILLED when the validator exits non-zero or prints a failure. Output: mutation/results.json
# Usage (from the repository root): python3 experimental/outcome-strategy/v5/mutation/run-mutations.py
import json, os, subprocess, sys
V5 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(V5)
# (id, file, old, new, rule targeted, note)
M = [
("M01","lib/runset.mjs","    if (planErrs.length === 0) planDependentChecks(fp);","    planDependentChecks(fp);","P1-1 verifyRunSet stops plan-dependent checks when the plan is invalid"),
("M02","lib/runset.mjs","  try { return verifyRunSetInner(rs, expected); } catch (x) { return [`runset:internal-error:${x?.message}`]; }","  return verifyRunSetInner(rs, expected);","P1-1 catch backstop in verifyRunSet"),
("M03","lib/runset-disk.mjs","  try { return readRunSetInner(dir, expected, opts); } catch (x) { return { errors: [`disk:internal-error:${x?.message}`], runSet: undefined, derived: undefined, planCommitVerified: false }; }","  return readRunSetInner(dir, expected, opts);","P1-1 catch backstop in readRunSet"),
("M04","lib/runset.mjs","  const fpIsObject = fp && typeof fp === 'object' && !Array.isArray(fp);","  const fpIsObject = true;","P1-1 non-object plan guard"),
("M05","lib/runset.mjs","  for (const k of ['input', 'partAPrompt', 'passBPrompt', 'passBSchema']) { const pe = validateRepoPath(plan?.sourcePaths?.[k]); if (pe) e(`source-path-invalid:${k}:${pe}`); }\n","","P1-3 plan source path validation in verifyFreezePlan"),
("M06","lib/runset.mjs","  if (!rs.passB && rs.apply !== undefined) e('apply-without-pass-b');\n","","P1-2 in-memory orphan Apply"),
("M07","lib/runset.mjs","  if (!rs.passB && rs.frozenPartAAfterPassB !== undefined) e('frozen-readback-without-pass-b');\n","","P1-2 in-memory orphan frozen read-back"),
("M08","lib/runset-disk.mjs","    if (present.includes('apply.json')) e('apply-without-pass-b');\n","","P1-2 disk orphan Apply"),
("M09","lib/runset-disk.mjs","    if (present.includes('frozen-readback.json')) e('frozen-readback-without-pass-b');\n","","P1-2 disk orphan frozen read-back"),
("M10","lib/runset-disk.mjs","    if (planOk) for (const x of verifySourceBlobs(","    if (false) for (const x of verifySourceBlobs(","P1-3 source blobs verified on read-back"),
("M11","lib/plan-commit.mjs","    if (sha256(blob.stdout) !== files?.[k]) e(`source-hash-differs-from-declared:${k}`);","","P1-3 blob hash compared with declared hash"),
("M12","lib/plan-commit.mjs","    if (m[2] !== 'blob' || !['100644', '100755'].includes(m[1])) { e(`source-not-a-regular-file:${k}`); continue; }","","P1-3 symlink or directory rejected"),
("M13","lib/plan-commit.mjs","    if (entry.length !== 1) { e(`source-not-in-commit:${k}`); continue; }","    if (entry.length < 1) { e(`source-not-in-commit:${k}`); continue; }","P1-3 ls-tree single-entry check"),
("M14","lib/plan-commit.mjs","  if (seg.some((x) => x === '' || x === '.' || x === '..' || x.toLowerCase() === '.git')) return 'traversal-empty-or-dot-segment';","","P1-3 traversal, empty, dot and .git segments in validateRepoPath"),
("M15","lib/plan-commit.mjs","  if (!/^[A-Za-z0-9_][A-Za-z0-9._/-]*$/.test(p)) return 'illegal-characters-or-leading-char';","","P1-3 character set and leading character in validateRepoPath"),
("M16","lib/preflight.mjs","    const se = verifySourceBlobs({ repoDir, commit, files: plan.files, sourcePaths: plan.sourcePaths });\n    for (const x of se) errors.push(`preflight:${x}`);","    const se = [];","P1-4 preflight binds declared hashes to committed blobs"),
("M17","lib/preflight.mjs","    const ce = verifyPlanCommitted({ repoDir, commit, relPath: planRelPath, planSha256: planHash });\n    for (const x of ce) errors.push(`preflight:${x}`);","    const ce = [];","P1-4 preflight checks the plan is in the commit"),
("M18","lib/preflight.mjs","    if (dirty) e('tracked-files-have-uncommitted-changes'); else pass('tracked-files-clean');","    pass('tracked-files-clean');","P1-4 tracked files have no uncommitted change"),
("M19","lib/preflight.mjs","      else if (sha256(fs.readFileSync(f)) !== plan.files[k]) e(`worktree-source-differs-from-declared:${k}`);","","P1-4 working-tree source files equal declared hashes"),
("M20","lib/preflight.mjs","else if (sha256(fs.readFileSync(inputPath)) !== plan.files.input) e('input-file-differs-from-declared');","","P1-4 input file equals declared hash"),
("M21","lib/preflight.mjs","      if (any.length) e('session-reports-already-exist');","      if (false) e('session-reports-already-exist');","P1-4 existing session reports rejected"),
("M22","lib/preflight.mjs","      if (!(t <= Date.parse(now))) e('commit-dated-in-the-future');","","P1-4 future-dated commit rejected"),
("M23","lib/preflight.mjs","    if (planBytes.toString('utf8') !== serialize(plan)) e('plan-file-not-canonical'); else","    if (false) e('plan-file-not-canonical'); else","P1-4 plan file must be canonical"),
("M24","lib/preflight.mjs","    if (pe.length) return { ok: false, errors, checks };","","P1-4 preflight stops after an invalid plan"),
("M25","preflight.mjs","process.exit(r.ok ? 0 : 1);","process.exit(0);","P1-4 CLI exit code follows the result"),
("M26","lib/preflight.mjs","    if (!reportsDir) e('reports-dir-required');","    if (false) e('reports-dir-required');","Round 4 reportsDir is mandatory in the API"),
("M27","lib/preflight.mjs","    else if (!fs.existsSync(reportsDir) || !fs.statSync(reportsDir).isDirectory()) e('reports-dir-missing-or-not-a-directory');","","Round 4 reportsDir must be an existing directory"),
("M28","preflight.mjs","reportsDir: get('reports') });","reportsDir: undefined });","Round 4 CLI passes --reports through"),
("M29","preflight.mjs","const get = (k) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : undefined; };","const get = (k) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : (k === 'reports' ? '/' : undefined); };","Round 4 CLI: a missing --reports is rejected, not defaulted"),
("M30","lib/runset.mjs","    if (mine.length > MAX_RUNS_PER_ARM) e(`more-than-two-runs:${arm}`);","","Round 4 exactly two runs per arm in verifyRunSet (upper bound)"),
]
out = []
for mid, f, old, new, rule in M:
    s = open(f).read()
    if old not in s:
        out.append(dict(id=mid, file=f, rule=rule, status="NOMATCH", caught_by=""))
        print("NOMATCH", mid); continue
    open(f, 'w').write(s.replace(old, new, 1))
    try:
        r = subprocess.run(['node', 'validate-v5.mjs'], capture_output=True, text=True, timeout=100)
        r.stdout = r.stdout + '\n' + r.stderr if False else r.stdout
    finally:
        open(f, 'w').write(s)
    allout = (r.stdout + '\n' + r.stderr).strip().split('\n')
    lines = [l for l in allout if l.strip()]
    fired = r.returncode != 0 or 'FAIL' in r.stdout or 'FAIL' in r.stderr
    first = lines[1] if fired and len(lines) > 1 else ''
    out.append(dict(id=mid, file=f, rule=rule, status="KILLED" if fired else "SURVIVED", caught_by=first[:170], failures=max(0, len(lines) - 1)))
    print(mid, out[-1]["status"], first[:110]); sys.stdout.flush()
json.dump(out, open('mutation/results.json', 'w'), indent=2)
print("survived:", [o["id"] for o in out if o["status"] != "KILLED"])
