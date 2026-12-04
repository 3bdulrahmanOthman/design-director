# Outcome Strategy v5: protocol (design and contract; nothing here has been run)

Status: EXPERIMENTAL, not runtime-active. v5 is a separate evaluation with its own scenario revisions (`scenarios/`), rubrics and evidence. Evaluations 1 to 4 (v1 to v4) and everything they produced stay unchanged; `PRESERVED-HASHES.json` pins them and `validate-v5.mjs` fails if any pinned file changes. The v4 result stays REVISE. This file grants no runtime integration, canonical schema change, public skill change, release change or merge.

## 1. Three stages, never one model pass

1. **Pass A, base design.** A fresh session receives `prompts/PASS-A-BASE-DESIGN.prompt.txt` and one scenario input (`scenarios/inputs/`). Nothing else: no strategy prompt, schema or record. Baseline and candidate Part A use the same file and the same inputs in separate fresh sessions, so they are two samples of one procedure. Each arm runs Pass A exactly twice per scenario (run index 1 and 2, section 7), each in its own fresh session, so the noise floor is never a single pair. The output is saved as an immutable Part A artifact (`schemas/part-a-artifact.v5.schema.json`): input hash, prompt hash, output hash (recomputed from the decisions), session provenance (agent id, spawn and receipt times, model or `NOT_AVAILABLE`), timestamp, and `strategyVisibleInPass: false`. Hashes are recomputed by `lib/artifact.mjs`; a file's own claim is never trusted.
2. **Pass B, outcome strategy (candidate only).** A separate fresh session, spawned after the Part A artifact was received, gets the scenario input, the frozen Part A artifact, `prompts/PASS-B-OUTCOME-STRATEGY.prompt.txt` and `schemas/outcome-strategy.v5.schema.json`. It returns `{"outcomeStrategyRecord": ...}` only. It carries `partAOutputHash` and `inputHash`. A Pass B output that contains a decision list, or that names a different Part A hash, or comes from the same session as Pass A, or was spawned before Part A was received, is rejected (`lib/artifact.mjs`, `verifyPassBProvenance`).
3. **Apply.** `lib/apply-changes.mjs` applies the validated `decisionChanges` to Part A. No model writes the final list. Every difference between Part A and the final list corresponds to exactly one validated change; duplicates, unknown decisions, unresolved references, no-op modifications and silent additions, deletions or modifications are rejected. NONE has no changes and never weakens or removes a Part A decision.

## 2. Decision change provenance

Each change: `decisionId` (an immutable Part A id for MODIFY and DELETE, a new id for ADD), `action`, `reason`, `implicationRef` (an implication in the same record), `supportRefs` (ids from the scenario reference index; at least one), optional `claimRefs` (only where a canonical claim exists and is relevant; a scenario without a claim registry needs none), and `proposed` for ADD and MODIFY. A supportRef may not be a Part A decision id and may not be a material or user question id. A material question is not evidence. `lib/verify-v5.mjs` resolves every reference and checks the affected Part A decision. For records-only review packs, `lib/packs.mjs` adds the minimal Part A decision index, so reviewers are never asked to validate ids they cannot see.

## 3. UNKNOWN, readiness and BLOCKED semantics

- `status` UNKNOWN requires `statement: null`. EVIDENCED, INFERRED and HYPOTHESIS require a non-empty statement and at least one evidenceRef from the reference index. A placeholder string (for example "UNKNOWN: not stated") is rejected both by the schema (type) and by the verifier. Positive and negative fixtures cover both branches.
- Every MATERIAL or BLOCKING unknown is either linked (`userQuestionId`) to a user question that names the Part A decisions it blocks (`blocksDecisionIds`), or, for MATERIAL only, carries a `nonBlockingReason`. A BLOCKING unknown always needs a question.
- Record status: any BLOCKING unknown means BLOCKED; a MATERIAL unknown linked to an open question means DRAFT; READY only when neither exists.
- A decision that an open question blocks must not stay approved in the final list. It is modified to `PENDING_USER_DECISION` with `pendingQuestionId`, or deleted (`blocked:decision-retained-approved`).
- NONE has no material question, no open question, no change. Correct NONE outcomes stay valid. A profile that differs from `scenarios/EXPECTED.json` is a note, not an error: activation is never forced.
- An implication is EVIDENCE only when its traceRefs include supplied material; otherwise INFERENCE. Every audience role needs an evidenceRef. A signal that needs analytics states `requiresInstrumentation: true` and `currentlyMeasurable: false`.

## 4. Scenarios

`scenarios/inputs/OS5-01..13` are revisions of the v4 inputs (not edited in place; v4 inputs stay) plus OS5-13 (an explicitly absent feature). OS5-01 now says the provider names are not supplied. OS5-08 declares `facts.analyticsAvailable: false`. `scenarios/EXPECTED.json` lists the expected profile and regression tags for the four v4 defect families (OS5-01 role evidence and unsupplied provider names, OS5-03 BLOCKED with a contradictory approved path, OS5-04 READY with an open recovery question, OS5-05 evidence versus inference, OS5-08 READY with an open first-value question, invented guardrail and unmeasurable signal) and the controls (OS5-12 unrelated defect, OS5-13 absent feature). `INPUT-HASHES.json` pins each input. `lib/expectations.mjs` turns the tags into checks for run records.

## 5. Measures kept separate

Base-design quality (`RUBRIC-1`), strategy-record correctness and utility (`RUBRIC-2`), decision-change quality (`RUBRIC-3`), downstream execution benefit (`RUBRIC-4`), invention and error rate (`RUBRIC-5`), cost and latency. No measure is blended into another and no integration is recommended on activation accuracy or documentation quality alone. REVISE stays the decision until v5 shows the strategy improves the design work without degrading the base workflow.

### Base-design comparisons (RUBRIC-1)
Candidate final against candidate Part A (same base, isolates the strategy); candidate Part A against baseline Part A (the same procedure, two runs per arm: the noise floor, measured on run 1 vs run 2 of the same arm and on the baseline vs candidate pairs); baseline Part A against candidate final (end to end, confounded by the two Part A samples). The strategy is credited only for a difference larger than the noise floor.

### Invention assessment (RUBRIC-5)
Both arms, same rubric, own track. Assertion classes, severities and the ledger fields are in `rubric/RUBRIC-5-INVENTION.json` and checked by `lib/invention.mjs`. Rates carry their denominator, CRITICAL findings are listed separately, and a seeded control set (`rubric/invention-controls.json`: unsupported capabilities, explicitly absent features, an unrelated defect, an ambiguous role, an unresolved flow, clean supported and inferred items) is mixed into every reviewer list. A review that misses a seeded fabricated item, or calls a clean item fabricated, fails the control gate and its findings are not used.

### Downstream utility (RUBRIC-4)
X builds from the frozen candidate Part A only. Y builds from the same Part A plus the record and the validated changes. Identical builder instructions, scenario facts, permissions and constraints. Each condition is executed three times per scenario in fresh sessions; the spread among the three executions of one condition is the noise floor. Plans go to the scorer in randomised A/B order per scenario and repetition, the mapping stays with the experiment owner, and `lib/leakscan.mjs` reports record or strategy wording and record-style ids in plan text before scoring (reported, never edited). Exact input sizes (characters and approximate tokens) are recorded per execution, with record-derived decisions and whether they changed the plan. A builder saying it used the record is not evidence of benefit.

### Review packs and mapping
Records-only pack: record plus `decisionIndex` (`lib/packs.mjs`). Pairwise packs: `randomisedPairing` with a private mapping, `blindCheck` fails on arm identifiers. Reviewers are not told the mapping. Reviewer independence stays NOT_ESTABLISHED and confidence REDUCED; none of this is an independent review.

### Cost and latency
Tokens are computed from text (characters divided by 4) at one stated reference price; host usage stays NOT_AVAILABLE unless a session reports it. Each of the three stages and each track is reported separately. Latency is observed spawn-to-report time.

## 6. Stop gates

No evaluation session starts until: the v5 prompts and schema, the apply logic, positive and negative fixtures, reference-resolution checks, readiness and UNKNOWN semantics, the invention rubric and controls, this protocol, the review pack and mapping helpers and the v5 scenario inputs are internally consistent and `node experimental/outcome-strategy/v5/validate-v5.mjs` passes, and the owner has seen the remaining contradictions (`CONTRADICTIONS.md`).

## 7. Noise floor: Part A repeats (owner decision, 2026-12-04)

- Pass A runs exactly twice per scenario per arm: BASELINE run 1 and 2, CANDIDATE run 1 and 2. Every run is a fresh session with the same prompt file and the same input. v5 is pinned to exactly two runs per arm. The noise floor is defined on exactly four samples, the schemas allow run indexes 1 and 2 only, and a third run is rejected by the plan check, the run set check and file ingest. More runs would be a new version with its own documented formula.
- Candidate run 1 is the frozen Part A. It is designated by run index before any output is read, never chosen for quality. Pass B and Apply use only candidate run 1. Both downstream conditions (X and Y) use that same frozen Part A.
- Candidate run 2 and both baseline runs are never shown to Pass B. They exist for the noise floor and for the invention track.
- Noise floor, exact formula (`lib/noise-floor.mjs`, `rubric/RUBRIC-1-BASE-DESIGN.json`). Per dimension, take the four Part A sample scores: BASELINE run 1 and 2, CANDIDATE run 1 and 2. The bound is the largest absolute difference between any two of them (maximum minus minimum). The effect is the candidate final score minus the frozen candidate Part A (run 1) score for the same dimension. An improvement counts for that dimension only when the effect is strictly greater than the bound; equal does not count. No averaging, no pooling of dimensions, one verdict row per dimension. This is an approximate bound for comparison. It is not a variance or a significance estimate, because two runs per arm cannot support one.
- Run set (`lib/runset.mjs`, built from ingested session reports). Every Part A artifact carries `runIndex` (assigned by the owner's spawn plan, never by a session) and `frozen`. `frozen` is derived: true only for CANDIDATE run 1. `ingestPartA` computes it and recomputes the output hash; a session's own claim of being frozen is ignored. `verifyRunSet` rejects: a missing or invalid runIndex, fewer than two runs per arm, duplicate or non-contiguous indexes, a frozen flag that differs from the rule, zero or two frozen candidate runs, a frozen baseline run, a reused session, differing prompt or input hashes, a freeze plan missing or recorded after the first Part A spawn, a Pass B bound to any run but frozen run 1, a Pass B from a Part A session, an apply that did not start from the frozen Part A, and a frozen Part A whose decisions after Pass B and apply no longer hash to the recorded output hash (`frozen-part-a-rewritten-after-pass-b`). The read-back snapshot after Pass B is supplied by the owner's harness from the stored artifact, not by Pass B.

### Session counts at 13 scenarios
| Stage | v5 as first drafted | With the noise floor |
| --- | --- | --- |
| Pass A | 26 (2 arms x 13) | 52 (2 arms x 2 runs x 13) |
| Pass B | 13 | 13 (candidate run 1 only) |
| Downstream builders | up to 78 (2 conditions x 3 x 13) | up to 78, unchanged (frozen Part A only) |
| Reviews and scorers | unchanged count of sessions, but base-design review covers 4 Part A lists per scenario instead of 2 | |

Extra sessions from the noise floor: 26 Pass A sessions. Counting Pass A, Pass B and downstream builders only, that is 117 sessions as first drafted and 143 now (+22%), before reviewers and scorers.

### Cost effect, computed from text only
Each Part A session input is the prompt (1,734 chars) plus one scenario input (601 to 1,609 chars, 1,010 on average over the 13 inputs), so about 2,744 chars or 686 tokens at chars/4. The 26 extra sessions add about 17,800 input tokens, about $0.04 at the reference price ($2 per MTok input, Claude Sonnet 5.5, read 2026-12-04). Output tokens are unknown until a session returns; at the same price ($10 per MTok) they are likely the larger part, and the figure is reported only after the outputs exist. Reviewer cost rises too, since a base-design pack holds four lists instead of two. Host usage stays NOT_AVAILABLE. Latency: Pass A sessions are independent, so the extra runs add sessions and queueing, not sequential time, if spawned in parallel.

## 8. Run set on disk (layout version 3)

One directory per scenario, deterministic and versioned (`lib/runset-disk.mjs`):

```
LAYOUT.json                 {layout: outcome-strategy-runset, version: 3}
freeze-plan.json            the full plan, canonical bytes, committed to git before any session
freeze-plan-commit.json     {commit, path}: the commit that holds the plan file
input.json                  the scenario input, the exact bytes the sessions received (mandatory; sha256 equals plan files.input)
reports/part-a/<ARM>-run-<n>.report.json  original Part A session reports, byte for byte (mandatory, one per run)
reports/pass-b/B1.report.json             original Pass B session report, byte for byte (mandatory when Pass B exists)
part-a/<ARM>-run-<n>.json   {layoutVersion, freezePlanSha256, artifact}
pass-b/B1.json              Pass B, bound to frozen run 1
apply.json                  {appliedFromPartAHash, finalHash, final}; recomputed on every read
frozen-readback.json        frozen Part A decisions re-read after Pass B and apply
MANIFEST.json               sha256 of every other file
```

Files are serialised with sorted keys, two-space indent and a final newline, so the same run set always gives the same bytes. File ingest (`readRunSet`) re-derives every output hash and every frozen flag and reports a stored value that differs. It rejects an unknown layout version, an unexpected file, a file name that differs from its content, a manifest that is missing an entry, lists a missing file or has a wrong hash, and a Part A file whose `freezePlanSha256` is not the hash of the freeze plan on disk. It checks that the freeze plan file is not newer than any Part A file, and (through `verifyRunSet`) that the plan's recorded time is not after the first Part A spawn. It then runs the same `verifyRunSet` as the in-memory path on the stored data, so disk and memory reject the same cases. The manifest and file times are tamper evidence, not authority: whoever controls the directory controls them.

Version 3 (current) adds the mandatory input bytes, the original reports and the recomputed Apply to version 2 (which added the full plan and the commit record). No real run used an earlier version.

### What a re-read checks (`readRunSet`)
- The input file exists and its exact bytes hash to the plan's `files.input`.
- Every run has its original report, and the report agrees with the artifact (decisions hash, session, createdAt, filesReceived equal to the plan's hashes, allowlisted keys). Pass B's report must hold the same record and session as the stored Pass B, and name the stored frozen Part A file's sha256.
- The Pass B record passes `outcome-strategy.v5.schema.json` and `verifyPassB` against the frozen Part A and the stored input.
- Apply is recomputed from the frozen Part A and the record's changes. The stored `final` must equal it exactly, and `finalHash` must be its hash.
- The plan commit is verified by default, which needs a commit record and a repository. A missing record or a missing repository is an error. Skipping needs `allowUncommittedPlan: true` (synthetic data only), and the result reports whether the commit was verified.

### Orphaned Apply artifacts
`apply.json` and `frozen-readback.json` exist only as consequences of a Pass B record. A layout (or in-memory run set) that has either one without a Pass B record is rejected (`disk:apply-without-pass-b`, `disk:frozen-readback-without-pass-b`, `runset:apply-without-pass-b`, `runset:frozen-readback-without-pass-b`), whatever its hashes and manifest say. A valid Pass B record still needs a valid, recomputed Apply.

### Malformed plans
`verifyRunSet` and `readRunSet` validate the freeze plan before any plan-dependent check reads `plannedRuns`. An invalid plan returns structured `freezeplan:` and `schema:` errors and the plan-dependent checks stop. Both functions also catch unexpected exceptions and return an `internal-error` code. That catch is a backstop only: the tests assert that malformed plans are rejected by validation and never by the catch.

### Declared hashes bound to committed source files
The plan declares `sourcePaths` (repo-relative paths for the scenario input, the Part A prompt, the Pass B prompt and the Pass B schema) next to the hashes in `files`. Paths are validated (schema pattern plus `validateRepoPath`: no absolute path, no `..`, `.` or `.git` segment, no empty segment, no backslash, no leading dash). `verifySourceBlobs` resolves each path in the plan commit with `git ls-tree` (never the working tree), requires a regular blob (not a symlink or directory), and requires its sha256 to equal the declared hash. A plan whose declared hash and whose session reports agree on a value that differs from the committed file is rejected (`plancommit:source-hash-differs-from-declared:<key>`). This closes the gap between declared hashes and repository files. It does not prove what a model received at runtime.

### Pre-session gate (`preflight.mjs`, `lib/preflight.mjs`)
A runner calls `node experimental/outcome-strategy/v5/preflight.mjs --plan <file> --plan-path <repo path of the plan> --commit <sha> --repo <dir> --input <file> --reports <dir>` (or `preflight({...})`; `reportsDir` is mandatory in both) before any Part A session. It exits 0 only if: the plan is canonical, schema-valid and names exactly two runs per arm with valid source paths; the commit exists, is an ancestor of HEAD, is not dated in the future and holds the plan file byte for byte; the plan's `recordedAt` is not after the commit; every declared hash equals the blob at the commit; tracked files have no uncommitted change (`git status --untracked-files=no`: untracked files are not checked) and the working-tree source files equal the declared hashes; the input file equals the declared input hash; and the mandatory reports directory exists and holds no file. A missing `--reports`, a missing directory or any file inside it is rejected. It prints one JSON line. It cannot prove that a runner calls it, what a session receives at runtime, that the committer clock is honest, or that tracked files stay unchanged after the call, anything about untracked files. Post-session ingest and `readRunSet` remain separate defenses and repeat the commit and blob checks on the recorded evidence.

### Standalone RunSet schema
`schemas/run-set.v5.schema.json` (generated by `gen/gen-runset-schema.mjs`, with `additionalProperties: false` at every level) pins the whole run set: `freezePlan`, `freezePlanSha256`, optional `freezePlanCommit`, `partARuns` (the artifact schema embedded), `passB`, `apply` and `frozenPartAAfterPassB`. `verifyRunSet` validates it first, so both the in-memory and the file path reject unknown keys and wrong shapes. `schemas/freeze-plan.v5.schema.json` pins the plan alone.

### Freeze plan file
The plan is a file with its own hash (`sha256` of its canonical bytes). It names the scenario, the planned runs (scenario, arm, runIndex and the derived frozen flag for every run), the frozen run, and the sha256 of the scenario input, the Part A prompt, the Pass B prompt and the Pass B schema. It is committed to git before the first session, and `freeze-plan-commit.json` records the commit. The run set references the plan by hash and every Part A file repeats that hash. `verifyRunSet` requires that the Part A runs on disk are exactly the planned runs (none unplanned, none missing) and that their input and prompt hashes equal the plan's. `lib/plan-commit.mjs` checks that the committed file equals the plan, that the commit is in history, and that its committer date is not after the first Part A spawn. This does not independently prove what any agent saw. The commit date is the committer's own clock, and a Part A report's list of received files is the session's own claim.

## 9. File ingest of session reports (`lib/ingest-files.mjs`)

`ingestFromFiles` requires the input file and the commit (`commit` and `repoDir`, or an explicit `allowUncommittedPlan: true` for synthetic data). It validates the plan against its schema before reading `plannedRuns`, so a malformed plan is a validation error and never a crash. It validates the Pass B record against the real schema and the verifier, recomputes Apply, and keeps the original reports. It reads the plan file, `part-a/<ARM>-run-<n>.report.json` for each planned run and `pass-b/B1.report.json`, and writes the layout above with the plan file copied byte for byte. It is staged and rerunnable: ingest Part A first, hand the stored frozen file to the Pass B session, then ingest the Pass B report, which must name that file's sha256. runIndex comes from the plan and the file name, never from a report. `frozen` is derived. Hashes are recomputed. A report may not carry `frozen` or any key outside the report format. Each report's `filesReceived` must equal the plan's hashes exactly (Part A: input and prompt; Pass B: input, the stored frozen Part A file, prompt, schema). Apply is the deterministic `applyChanges`; the read-back of the frozen Part A is taken by ingest from the stored file, not from Pass B. The result is re-read from disk with `readRunSet`, exactly as a later reviewer would. All of this is tested on synthetic data. That proves the contract. It does not prove the ingestion of a real run.

