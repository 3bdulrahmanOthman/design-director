# v5 remaining contradictions

Status: static review only. No session has run. `node v5/validate-v5.mjs` passing means the v5 files agree with each other. It says nothing about whether the strategy adds value.

Frame from the owner: v5 is a simple, verifiable contract that shows whether the strategy adds real value. If v5 ends with limited value and cost above benefit, the recommendation is to reject the capability.

Each item names where the conflict is, why it matters, and what resolves it. Nothing here was resolved by editing v1-v4.

## C1. Run record, ingest and on-disk layout for the three-stage flow (decided and built, static only)
- Built: `lib/runset.mjs` (`ingestPartA`, `ingestPassB`, `buildRunSet`, `verifyRunSet`), `runIndex` and `frozen` in `schemas/part-a-artifact.v5.schema.json`, and the checks in `lib/artifact.mjs`. `frozen` is derived from the freeze rule (CANDIDATE run 1), never taken from a session. Each rule is exercised by mutation in `validate-v5.mjs` (missing runIndex, two frozen runs, a frozen Part A rewritten after Pass B, and 20 more).
- The v4 run record, execution contract and ingest are untouched. v5 does not reuse them, so a v5 run is not a v4 run record.
- What this does NOT establish (all remain NOT_ESTABLISHED):
  - That a real session received only what the protocol says. Provenance (agent id, times, model) is whatever the session or the coordinator reports. The hashes prove content, not who saw what.
  - That the freeze rule was fixed before outputs were read. The freeze plan has a timestamp, checked against the first spawn time, but both times come from the coordinator's own clock and records.
  - That the read-back snapshot after Pass B is honest. `frozenPartAAfterPassB` is supplied by the harness from the stored artifact. If the same party wrote both, the check proves consistency only.
  - Reviewer independence. It stays NOT_ESTABLISHED and confidence REDUCED.
  - That any file loads into a real run. No v5 run set exists from a real session, and the ingest has been exercised only on synthetic FX data, which is never evidence.
  - Model identity and host usage: NOT_AVAILABLE unless a session reports them.
  - Disk layout and file ingest are now designed and built (`lib/runset-disk.mjs`, PROTOCOL section 8). They are tamper evidence only. A file's mtime and the manifest can be rewritten by whoever controls the directory, and a coordinator who writes the freeze plan late can also set its time.

## C2. v4 documents describe v4 only, and are pinned (decided: v5 stays in v5/, README pointer only)
- Where: `EVALUATION-PLAN.md`, `ARCHITECTURE-DECISIONS.md`, `SPEC.md`.
- Conflict: v5 preserves every file outside `v5/`, `validate.mjs` and `README.md` by hash (479 files). So v5 cannot add a section to those documents without breaking its own preservation check. The v5 plan lives in `v5/PROTOCOL.md` and the README points to it.
- Decision for the owner: keep v5 documents inside `v5/` (current), or allow a scoped unpin of the v4 plan documents.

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

## C6. Noise floor (decided by the owner, built into the protocol)
- Decision: Part A runs at least twice per scenario per arm (`PROTOCOL.md` section 7). Candidate run 1 is the frozen Part A by index. With two runs the floor is a rough bound, not a variance estimate, and reports must say that.
- Still open under C1: the run record, artifact schema and ingest do not yet carry `runIndex` and `frozen`.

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
- Whether v5 contract commits are pushed before the owner has read this list. Nothing is pushed.
- Scenario OS5-13 (solo notes app, Teams absent, expected NONE) is new in v5. It has no v4 counterpart.
