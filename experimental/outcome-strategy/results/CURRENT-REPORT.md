# Outcome Strategy experiment: current report

This is the primary entry point for the current state and decision of the experiment. Status: **REVISE, confidence REDUCED. Reviewer independence NOT_ESTABLISHED.** Nothing here supports runtime integration.

[`FINAL-REPORT.md`](FINAL-REPORT.md) is preserved unmodified (it is pinned by sha256 in `../v5/PRESERVED-HASHES.txt`) as the source of historical detail and of the results of the earlier evaluations. It opens with Evaluation 1 and its Evaluation 3 "Verification" paragraph still describes PR #30 as Draft; both are historical wording and are superseded by this file. This file is a documentation addition. It changes no evidence, run record, scorecard, mapping or hash.

## 1. Current decision and confidence

**REVISE**, confidence REDUCED. The experiment has not established that Outcome Strategy improves design decisions or downstream artifacts enough to justify integration. On decisions alone the candidate was not preferred (Track A: baseline 9, candidate 0, no clear difference 3), the strategy records show critical findings (Track B), the records show no demonstrated downstream benefit (Track C), and the arms cost about 4.4 times as much at a reference price. Nothing here supports runtime integration.

## 2. Current evidence status

| Class | Status |
|---|---|
| OBSERVED runs | Evaluations 1, 2 and 3 each ran as separate fresh sessions, one pass per arm over all scenarios, model identity not exposed. Same model family across arms and reviewers. |
| INDEPENDENT_REVIEW | One reviewer or scorer per track. Independence NOT_ESTABLISHED, confidence REDUCED. The Track B reviewer was not blind to the method. |
| COMPUTED_FROM_TEXT | Token and cost figures (chars/4, one reference price). Not billing and not host telemetry. |
| Host token and billing data | NOT_AVAILABLE |
| RENDERED_ARTIFACT | NOT_RUN. No rendered artifacts exist. |
| STATIC_VALIDATION | Validators, fixtures and mutation tests show files and checks agree with each other. They are not evidence of capability value. |
| Repeat evaluation | NOT_RUN. No repeat evaluation sufficient to establish robust results. |
| v5 session | NOT_RUN. See section 6. |
| 2026-12-03 first pass | Unverified execution provenance, kept under `historical-2026-12-03/`, excluded from every figure. |

## 3. Evaluation 3 (schema v4): the latest observed evaluation

12 scenarios (OS4-01 to OS4-12), a prompt split into Part A (complete base design decisions) and Part B (strategy, conditional), fresh separate sessions. Tracks A, B and C are separate results from separate sessions. They are never merged into one score, and none of this is merged with Evaluations 1 or 2. Details, per-scenario results and costs are in the Evaluation 3 section of [`FINAL-REPORT.md`](FINAL-REPORT.md).

## 4. Tracks A, B and C

**Track A, decisions only** (one reviewer, independence NOT_ESTABLISHED, confidence REDUCED): 12 scenarios. Baseline preferred 9, candidate preferred 0, no clear difference 3. Candidate critical findings 4, baseline critical findings 0. The four critical findings are all on the candidate side and all of the form "invents a capability or step the input does not support": OS4-01, OS4-03, OS4-05, OS4-08. The OS4-01 one (provider names) is overstated: the decision assumes two providers exist and names none.

**Track B, records only** (one reviewer, not blind to the method, independence not established): activation judged correct in 11 of 12; OS4-08 was marginal. The five NONE records were clean. 15 critical findings across seven active records.

**Track C, downstream plans** (two execution sessions, one scorer): record side better 1, no-record side better 2, no clear difference 6. Three plan texts leaked record wording. No demonstrated general downstream benefit. Scope: 9 of the 12 scenarios (the 7 with an active record plus controls OS4-10 and OS4-12); OS4-06, OS4-07 and OS4-11 were not part of Track C.

**Cost** (COMPUTED_FROM_TEXT at a reference price, not actual billing or host telemetry): baseline $0.0623, candidate $0.2746, about 4.4x.

## 5. Unresolved findings and limitations

- OS4-01: an END_USER role without evidence references (a real candidate contract violation).
- OS4-03: the prompt says to keep `valueProposition.statement` null when UNKNOWN, but the schema requires a non-empty string. A prompt and schema inconsistency in the build, not fixed in v4 because run records bind the prompt and schema hashes.
- The four layers are produced in one model pass. This does not prove Part A was written independently of, or before, the strategy analysis.
- Reviewer independence is not established for any track.
- No host-reported token or billing data. No rendered artifacts. No repeat evaluation sufficient to establish robust results.
- Discrimination (the owner's hard gate: stay NONE when the strategy is immaterial, activate when it is material) was judged met, but on thin evidence. One control (OS4-12, a real but immaterial server-side sync failure) stayed NONE with the base list intact, and OS4-04 activated on a grounded material question. It is one pass, and OS4-04 changed both input and prompt relative to OS3-04, so this does not show reliable discrimination.
- The Evaluation 3 "Verification" paragraph in `FINAL-REPORT.md` describes PR #30 as Draft. That paragraph is a historical record from the time it was written. PR #30 has since been merged into main (merge commit `caf37bd`), and the current release counts are 1117 payload files and 1118 packaged entries, with `experimental/` excluded from the payload.

## 6. v5 has not been executed

v5 (see `v5/PACKAGE.md`, `v5/PROTOCOL.md`, `v5/CONTRADICTIONS.md`, `v5/MUTATION-REPORT.md`, `v5/READINESS-REVIEW.md`) is design and static validation only. **No v5 evaluation session has run and no v5 model output exists.** A passing v5 validator shows that the v5 files and structural checks agree with each other. It does not show that Outcome Strategy improves design quality, that an agent received exactly the declared inputs, that the freeze plan reflects what an agent saw, that a read-back was independently observed, that a reviewer is independent, that file ingest works on a real session, or that the value justifies the cost. The mutation exercise (30 mutations, 27 killed, 3 survived) is one-off and is not a proof of validator correctness. The owner-review gate stays in force before any real v5 session.


## 7. Earlier evaluations (separate, not comparable)

Each used different scenarios, prompt and schema, and a different review shape. Their raw outputs, run records, scorecards and mappings are unchanged. Full text: [`FINAL-REPORT.md`](FINAL-REPORT.md).

- **Evaluation 1 (schema v2, 8 scenarios, 16 runs):** one blind reviewer preferred the candidate in 7 of 8 (baseline in OS2-07), with independence not established. The reviewer saw the strategy records, so record-heavy output favoured the candidate on traceability. About 4x computed cost. 6 of 8 active candidate records had no recorded basis for activation, a significant defect of that version. This result does not support the later designs.
- **Evaluation 2 (schema v3, 11 scenarios, 22 runs):** a decisions-only blind review (records withheld) preferred the baseline in 11 of 11. The activation defect was fixed in the observed outputs, with one contract finding remaining. The reviewer did not see the records.
- The 2026-12-03 first pass has unverified execution provenance and is excluded from every figure (`historical-2026-12-03/`).

## 8. Where the evidence lives

| Need | Path |
|---|---|
| Computed summaries | `SUMMARY.json` (Evaluation 1), `SUMMARY-v3.json` (Evaluation 2), `SUMMARY-v4.json` (Evaluation 3) |
| Contract conformance | `ARTIFACT-CONFORMANCE.json` |
| Run records, raw outputs, scorecards, review packs | `runs/`, `outputs/`, `scorecards*/`, `review*/`, `sessions/` |
| Historical detail of all three evaluations | `FINAL-REPORT.md` |
| v5 package and readiness review | `../v5/PACKAGE.md`, `../v5/READINESS-REVIEW.md` |
