# v5 mutation-testing report

Status: one-off, run by hand. It is not part of any gate and CI does not run it. It shows that each listed rule is guarded by at least one test in `validate-v5.mjs`. It does not show that the tests are complete, and it says nothing about model output or value.

Method: `mutation/run-mutations.py` replaces one exact code string in a real v5 file, runs `node experimental/outcome-strategy/v5/validate-v5.mjs`, and restores the file. A mutation is KILLED when the validator fails. The raw results are in `mutation/results.json` (first failing check per mutation, from the run recorded below). After the run the tree was compared with a backup copy: no difference.

**The mutation harness was NOT re-run for this revision.** This revision only reclassifies the results recorded in the round-4 run (`mutation/results.json`, raw fields unchanged; a `classification` field was added to M02, M03, M13 and M30). No v5 logic or test changed.

Run recorded here: 30 mutations, 27 killed, 3 survived: 1 classified equivalent (M13) and 2 left as survived (M02, M03: defensive catch backstops, equivalence not established, no test added). The first run (round 3, 25 mutations: M01 to M25) had 5 survivors; M15 and M24 were then closed with new tests (noted below). M26 to M30 were added in round 4.

| ID | File | Rule targeted | Test that caught it (first failing check) | Status |
| --- | --- | --- | --- | --- |
| M01 | `lib/runset.mjs` | P1-1 verifyRunSet stops plan-dependent checks when the plan is invalid | `readRunSet:malformed-plan:plannedRuns-string` | KILLED |
| M02 | `lib/runset.mjs` | P1-1 catch backstop in verifyRunSet | `-` | SURVIVED. Defensive; equivalence not established. No test reaches the catch: validation rejects every malformed plan I tried first, so removing the catch changes nothing the tests observe. Whether some other input could throw past validation is not proven. No test was added. |
| M03 | `lib/runset-disk.mjs` | P1-1 catch backstop in readRunSet | `-` | SURVIVED. Defensive; equivalence not established. Same as M02 for readRunSet. |
| M04 | `lib/runset.mjs` | P1-1 non-object plan guard | `runset:freeze-plan-missing` | KILLED |
| M05 | `lib/runset.mjs` | P1-3 plan source path validation in verifyFreezePlan | `readRunSet:malformed-plan:sourcePaths-dotgit` | KILLED |
| M06 | `lib/runset.mjs` | P1-2 in-memory orphan Apply | `orphan:verifyRunSet-apply` | KILLED |
| M07 | `lib/runset.mjs` | P1-2 in-memory orphan frozen read-back | `orphan:verifyRunSet-readback` | KILLED |
| M08 | `lib/runset-disk.mjs` | P1-2 disk orphan Apply | `orphan:apply-altered-hash-recomputed` | KILLED |
| M09 | `lib/runset-disk.mjs` | P1-2 disk orphan frozen read-back | `orphan:readback-without-pass-b` | KILLED |
| M10 | `lib/runset-disk.mjs` | P1-3 source blobs verified on read-back | `binding:declared-partAPrompt-altered-consistently` | KILLED |
| M11 | `lib/plan-commit.mjs` | P1-3 blob hash compared with declared hash | `binding:declared-partAPrompt-altered-consistently` | KILLED |
| M12 | `lib/plan-commit.mjs` | P1-3 symlink or directory rejected | `binding:path-is-symlink` | KILLED |
| M13 | `lib/plan-commit.mjs` | P1-3 ls-tree single-entry check | `-` | EQUIVALENT (`git ls-tree <commit> -- <exact path>` returns at most one entry, so `!== 1` and `< 1` behave the same for every reachable input.) |
| M14 | `lib/plan-commit.mjs` | P1-3 traversal, empty, dot and .git segments in validateRepoPath | `readRunSet:malformed-plan:sourcePaths-dotgit` | KILLED |
| M15 | `lib/plan-commit.mjs` | P1-3 character set and leading character in validateRepoPath | `validateRepoPath` | KILLED (Survived in the first run (round 3). Fixed: direct validateRepoPath test added. Now killed.) |
| M16 | `lib/preflight.mjs` | P1-4 preflight binds declared hashes to committed blobs | `preflight:mis-bound-partAPrompt` | KILLED |
| M17 | `lib/preflight.mjs` | P1-4 preflight checks the plan is in the commit | `preflight:plan-uncommitted` | KILLED |
| M18 | `lib/preflight.mjs` | P1-4 tracked files have no uncommitted change | `preflight:worktree-dirty` | KILLED |
| M19 | `lib/preflight.mjs` | P1-4 working-tree source files equal declared hashes | `preflight:worktree-source-edited` | KILLED |
| M20 | `lib/preflight.mjs` | P1-4 input file equals declared hash | `preflight:input-file-differs` | KILLED |
| M21 | `lib/preflight.mjs` | P1-4 existing session reports rejected | `preflight:session-reports-already-exist` | KILLED |
| M22 | `lib/preflight.mjs` | P1-4 future-dated commit rejected | `preflight:commit-in-the-future` | KILLED |
| M23 | `lib/preflight.mjs` | P1-4 plan file must be canonical | `preflight:plan-not-canonical` | KILLED |
| M24 | `lib/preflight.mjs` | P1-4 preflight stops after an invalid plan | `preflight:plan-not-an-object` | KILLED (Survived in the first run (round 3). Fixed: every preflight rejection is now asserted not to be an internal-error. Now killed.) |
| M25 | `preflight.mjs` | P1-4 CLI exit code follows the result | `preflight:cli-missing-reports` | KILLED |
| M26 | `lib/preflight.mjs` | Round 4 reportsDir is mandatory in the API | `preflight:reports-dir-required` | KILLED |
| M27 | `lib/preflight.mjs` | Round 4 reportsDir must be an existing directory | `preflight:reports-dir-nonexistent` | KILLED |
| M28 | `preflight.mjs` | Round 4 CLI passes --reports through | `preflight:cli-empty-reports-succeeds` | KILLED |
| M29 | `preflight.mjs` | Round 4 CLI: a missing --reports is rejected, not defaulted | `preflight:cli-missing-reports` | KILLED |
| M30 | `lib/runset.mjs` | Round 4 exactly two runs per arm in verifyRunSet (upper bound, the `more-than-two-runs` check) | `disk:third-run-file` | KILLED only through the schema constraint. The raw result shows the schema (`maxItems`) rejected the third run before the `MAX_RUNS_PER_ARM` check in `verifyRunSet` was reached. The extra check in `verifyRunSet` is not independently proven. No test isolating it was added. |

Notes
- "Test that caught it" is the first failing check name the validator printed. Other checks may also fail for the same mutation.
- M30: counted as killed because the validator failed, but the failing check is the schema rejecting the third run. Read it as evidence for the schema constraint, not for the `verifyRunSet` upper-bound check.
- M29 is the CLI default case: a runner that omits `--reports` must not be given a default.
- Only M13 is classified equivalent, because `git ls-tree <commit> -- <exact path>` returns at most one entry, so `!== 1` and `< 1` behave the same for every reachable input. M02 and M03 are survivors with equivalence not established: they are defensive code that the current tests do not exercise.
- Counts used elsewhere (PACKAGE.md, PR #28 body): 30 mutations, 27 killed (M30 only through the schema), 3 survived (M13 equivalent, M02 and M03 equivalence not established).
