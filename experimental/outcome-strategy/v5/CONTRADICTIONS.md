# v5 remaining contradictions

Status: static review only. No session has run. `node v5/validate-v5.mjs` passing means the v5 files agree with each other. It says nothing about whether the strategy adds value.

Frame from the owner: v5 is a simple, verifiable contract that shows whether the strategy adds real value. If v5 ends with limited value and cost above benefit, the recommendation is to reject the capability.

Each item names where the conflict is, why it matters, and what resolves it. Nothing here was resolved by editing v1-v4.

## C1. Run record, schema, ingest and on-disk layout for the three-stage flow (built, static only)
- Built under v5/: `schemas/run-set.v5.schema.json` and `schemas/freeze-plan.v5.schema.json` (additionalProperties false throughout, validated inside `verifyRunSet`); `lib/runset.mjs`; `lib/runset-disk.mjs` (layout version 3); `lib/plan-commit.mjs`; `lib/ingest-files.mjs` (reads session report files, verifies, persists, re-reads). `frozen` is derived from the freeze rule, never taken from a session. The v4 run record, execution contract and ingest are untouched and not reused.
- Everything is exercised on synthetic data (FX ids, the 39 fixtures as files, synthetic reports). That proves the contract. It does not prove the ingestion of a real run, and fixture data is not evidence of value.
- What this does NOT establish (all remain NOT_ESTABLISHED):
  - That a real session received only what the protocol says. A report's `filesReceived` is the session's own claim. Hashes prove content, not exposure.
  - That the freeze plan was fixed before outputs were read. It is a hashed file committed to git, and its commit date is checked against the first spawn, but the commit date, the spawn times and the file times all come from the coordinator's side. The plan does not independently prove what any agent saw.
  - That the read-back after Pass B is honest. Ingest takes it from the stored file, so the check shows consistency with the stored artifact, not that nothing outside the harness changed it.
  - Reviewer independence (confidence REDUCED). Model identity and host usage are NOT_AVAILABLE unless a session reports them.
  - Manifest hashes and file times are tamper evidence only. Whoever controls the directory controls them.
  - That the git commit is reachable by a reviewer. Verification of the commit and of the source blobs is mandatory for a real run (read-back and the pre-session gate reject a missing record or repository), but it only proves the plan and source files match a commit in the repository supplied to the check.

## C2. v4 documents describe v4 only, and are pinned (decided: v5 stays in v5/, README pointer only)
- Where: `EVALUATION-PLAN.md`, `ARCHITECTURE-DECISIONS.md`, `SPEC.md`.
- Conflict: v5 preserves every file outside `v5/`, `validate.mjs` and `README.md` by hash (479 files). So v5 cannot add a section to those documents without breaking its own preservation check. The v5 plan lives in `v5/PROTOCOL.md` and the README points to it.
- Decision (owner, made): keep v5 documents inside `v5/`. The v4 plan documents stay pinned by hash. The only link from the v4 documents is the README pointer. Nothing is open here.

## C3. The v4 template record is READY with an open MATERIAL unknown
- Where: `templates/outcome-strategy.json` (status READY, unknown unk-001 MATERIAL, userQuestions without ids).
- Conflict: v5 readiness semantics reject this shape (every MATERIAL or BLOCKING unknown needs a linked question and the decision it blocks, or a non-blocking reason). The v4 template is a v4 artifact and stays unchanged. The v5 template is the fixtures in `v5/fixtures/valid`.
- Impact: anyone reading the v4 template as a model gets the pattern v5 rejects.

## C4. v4 schema and prompt are bound by hash to v4 run records
- Where: `schemas/outcome-strategy.schema.json`, `EXPERIMENT-PROMPT.md`, `results/runs/`.
- Conflict: v5 needs a changed schema (`schemaVersion` 5, `supportRefs`, `implicationRef`, question ids, null statements). The canonical v4 schema cannot change without invalidating v4 evidence, and the owner has not authorised a canonical schema change. v5 therefore carries its own schema copy.
- Impact: two schemas now exist. If the capability were ever integrated, one would have to be chosen and the other retired. Not authorised here.

## C5. "Same prompt" for baseline and candidate Part A is an assertion, not a measurement
- Where: `v5/prompts/PASS-A-BASE-DESIGN.prompt.txt`.
- Both arms use this one file, so the prompts are identical by construction, and the validator checks the prompt has no strategy wording. What no file can prove is what a session actually received. Session provenance records the files sent and their hashes, taken from the session's own report, and independence stays NOT_ESTABLISHED.

## C6. Noise floor (decided by the owner, built)
- Decision: Part A runs exactly twice per scenario per arm (`PROTOCOL.md` section 7): four samples, no third run in v5, because the formula is defined on exactly four. Candidate run 1 is the frozen Part A by index. More runs would be a new version with its own formula.
- Built: the exact formula (`lib/noise-floor.mjs`, RUBRIC-1): per dimension, bound = largest difference among the four Part A samples; an improvement counts only when the effect is strictly greater; no averaging or pooling. runIndex and the frozen flag are carried by the artifact schema, the RunSet schema, the run set, the disk layout and the file ingest (see C1).
- Still true: with two runs per arm this is an approximate bound for comparison, not a variance or significance estimate.

## C7. Pass B cannot see which decisions are good, only which exist
- Where: `v5/lib/apply-changes.mjs`, `v5/lib/verify-v5.mjs`.
- Apply is deterministic and proves the final list equals Part A plus validated changes. It does not prove a MODIFY is correct. Change quality is scored by RUBRIC-3 with a blind reviewer, so it inherits the reduced-confidence limit. A "valid" change set is not a good one.

## C8. Readiness is checked structurally, not semantically
- Where: `v5/lib/verify-v5.mjs`.
- The validator checks a MATERIAL unknown is linked or reasoned. It cannot check that the stated nonBlockingReason is true, or that an unknown the record did not list was not material. The expectations for OS5-01, 04, 05 and 08 test the known v4 failures only.

## C9. Invention controls are small
- Where: `v5/rubric/invention-controls.json`: one control scenario (9 items: 4 positive, 5 negative).
- Rates over nine items are not a measured detection rate. Treat controls as a sanity check on the reviewer, not a calibration. More controls are needed before any rate is quoted.

## C10. Cost and latency are computed from text only
- Host usage is NOT_AVAILABLE. Cost is "this text at reference price X" (chars/4, $2 input / $10 output per MTok, Claude Sonnet 5.5, read 2026-12-04), not a bill. Latency is spawn-to-report and includes queueing.

## C11. Gate scope
- `validate.mjs` now runs `validate-v5.mjs` and prints its line. A v5 failure fails the v4 gate. That is deliberate (one gate), but a v5 problem will block pushes on the experiment branch.

## Not contradictions, but open
- Contract commits are pushed to `experiment/outcome-strategy` (PR #28 stays Draft; PR #30 was merged into `main` as `caf37bd` and `main` was then merged into this branch; no experiment content is on `main`). The owner reviews on GitHub before any session. Pushing is not approval, and no evaluation session has run.
- Scenario OS5-13 (solo notes app, Teams absent, expected NONE) is new in v5. It has no v4 counterpart.
