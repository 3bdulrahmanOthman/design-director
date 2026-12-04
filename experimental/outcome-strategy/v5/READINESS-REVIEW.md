# v5 readiness review

Status: documentation review of the v5 package. It covers the Option A documentation changes made on top of the earlier head `16ab34f` (PR #28 Draft). This file does not name the commit that contains it, because a document cannot record its own commit hash; the commit is identified in the pull request and in the branch history. This file, `results/FINAL-REPORT.md`, `results/CURRENT-REPORT.md`, `README.md` and `v5/PACKAGE.md` are documentation. Static review only. No v5 session has run and no model output exists. The Option A documentation changes themselves changed no protocol, schema, fixture, check or evidence. A later correction (see "Contract defects") changed `lib/verify-v5.mjs`, added reference fixtures and one coverage check to `validate-v5.mjs`; the schema, protocol and every pinned file are unchanged. It does not cross the owner-review gate. Recommendation stays REVISE, confidence REDUCED, reviewer independence NOT_ESTABLISHED.

Evidence classes used below: STATIC_VALIDATION (validator, fixtures, mutation exercise), NOT_RUN (not executed), NOT_AVAILABLE (host does not provide it), NOT_ESTABLISHED (existing evidence cannot establish it). Nothing here is OBSERVED capability evidence.

## Two separate decisions

| Question | Decision | Basis |
|---|---|---|
| Is the package ready for owner review? | YES, after the documentation corrections and validation recorded here. | The files, schemas, fixtures, preflight and ingest code agree with each other and `validate-v5.mjs` passes (STATIC_VALIDATION). The limits are written down in PACKAGE.md and CONTRADICTIONS.md. |
| Is it ready for a real v5 session? | NO. Owner approval is still required. | The owner-review stop gate has not been crossed and no approval exists. No real freeze plan, committed plan or prepared session inputs exist at this head (only fixture data). Preflight has run only on temporary test repositories. Several limits (C1, C5, C7 to C10) cannot be removed by the validator and need an owner decision to accept. |

A passing validator proves the protocol files and structural checks are internally consistent. It does not prove that Outcome Strategy improves design quality, that an agent received exactly the declared inputs, that the freeze plan reflects what an agent saw, that the read-back was independently observed, that a reviewer is independent, that file ingest works on a real session, or that the capability's value justifies its cost.

## Findings by priority

### P1: blocks a real session (not defects in the files)
1. Owner review and explicit approval of the v5 package are pending. Pushing the package is not approval. Owner-review blocker.
2. No real run has been prepared: no committed freeze plan for real inputs, no pre-session `preflight.mjs` run on real data, no session reports. Real-evaluation blocker, to be done only after approval.
3. Items the owner must accept or resolve before a real session: C1 (what hashes cannot prove), C5, C7, C8, C9, C10 below.

### P2: documentation inconsistencies found in this review (all resolved, wording and documentation only)
1. `v5/PROTOCOL.md` line 3 named `PRESERVED-HASHES.json`. The pinned file is `PRESERVED-HASHES.txt`. The filename correction is already implemented (wording only, in an earlier documentation commit, on the owner's approval). Neither PROTOCOL.md nor CONTRADICTIONS.md is hash-pinned.
2. `v5/CONTRADICTIONS.md` said PR #28 and PR #30 stay Draft. PR #30 is merged (merge commit `caf37bd`, main CI success). The PR #30 status correction is already implemented in the same commit. No logic, schema, fixture, check or hash changed.
3. `results/FINAL-REPORT.md` opened with Evaluation 1 as the main result, and its Evaluation 3 "Verification" paragraph describes PR #30 as Draft. Resolved through the owner-authorized one-time re-baseline and the current-report restructuring: `results/FINAL-REPORT.md` now opens with the current status and Evaluation 3 as the primary evaluation, and the historical records of Evaluations 1, 2 and 3 follow, preserved as they were (the old text is a byte-identical tail of the new file). The PR #30 "Draft" wording is kept as a historical statement, and the current-status section states that PR #30 was merged at `caf37bd`. `results/CURRENT-REPORT.md`, added earlier under the superseded Option B, is now a small pointer to FINAL-REPORT.md with no figures.
4. `README.md` (experiment root) said no v4 session had run and described the first evaluation as the current decision. The README status correction remains implemented, and the README now links primarily to `results/FINAL-REPORT.md`.

#### One-time hash re-baselines (two entries)
The owner explicitly authorized two one-time re-baselines in `PRESERVED-HASHES.txt`. (1) `results/FINAL-REPORT.md`, so Evaluation 3 can be the current report while the historical evaluation records are preserved. (2) `results/README.md`, for description consistency: its row for `FINAL-REPORT.md` said every number in it is traceable to a scorecard and a run, which no longer holds now that the report also states repository and release metadata (PR #30 merge commit, 1117 payload files, 1118 packaged entries). Only that one row was reworded; it was not an unintended change. Exactly two entries changed, the other 477 pins are unchanged, and the total remains 479. `validate-v5.mjs` was not changed, no check was weakened and no exclusion was added. Both files are protected by their updated hashes. These are not ongoing exemptions: any later change to either file must fail the preserved-file check unless separately authorized and re-baselined. Changing any pinned file still fails validation.

### P3: known limits and small risks
1. C3 and C4 (below).
2. Mutation survivors M02, M03 (defensive catch backstops, equivalence not established) and M30 (killed only through the schema `maxItems`; the `verifyRunSet` upper-bound check is not independently proven).
3. The mutation exercise is one-off. It is not a persisted CI gate and was not re-run for the classification-only update.

## C1 to C11

| Item | Disposition | Class |
|---|---|---|
| C1 run record, schema, ingest and disk layout for the three-stage flow | Built and exercised on synthetic data only. Open for a real run: a report's `filesReceived` is the session's own claim, the plan and read-back come from the coordinator's side, manifest hashes are tamper evidence only, and ingest has never handled a real session. | Implemented static control; inherent evidence limitation |
| C2 v4 documents are pinned, v5 stays in `v5/` | Resolved by an owner decision. Nothing open. | Owner decision made |
| C3 v4 template record is READY with an open MATERIAL unknown | Open, unchanged by design. `templates/outcome-strategy.json` is a v4 artifact; v5 readiness rules reject its shape. Risk: a reader copies the v4 template. Mitigated by a warning in the README. The v5 model records are `v5/fixtures/valid`. | Remaining inconsistency; frozen v4 evidence |
| C4 v4 and v5 schemas coexist | Open, intentional so v4 evidence keeps its hashes. Integration would have to choose a canonical schema and retire the other. No canonical change is authorised. Not a blocker for a session. | Owner decision pending (integration only) |
| C5 "same prompt" for both arms is an assertion | Open. Identical by construction (one prompt file, checked to contain no strategy wording). What a session actually received is NOT_ESTABLISHED. | Inherent evidence limitation |
| C6 noise floor | Resolved by an owner decision and built: Part A runs exactly twice per arm, four samples, largest difference as the bound. It is an approximate bound, not a variance or significance estimate. | Owner decision made; implemented static control |
| C7 structural validity of a change is not goodness | Open. Apply proves the final list equals Part A plus validated changes. It cannot show a MODIFY is correct; that rests on blind review, which carries the reduced-confidence limit. | Inherent evidence limitation |
| C8 readiness is structural | Open. The checks cannot establish the semantic truth of an unlisted unknown or of a stated non-blocking reason. | Inherent evidence limitation |
| C9 nine invention controls | Open. Nine items (4 positive, 5 negative) are a sanity check on the reviewer. No detection rate may be quoted. Whether to add controls before a real session is an owner decision. | Inherent evidence limitation; owner decision pending |
| C10 cost and latency | Open. Host usage is NOT_AVAILABLE. Cost is computed from text (chars/4) at a stated reference price, not billed cost. Latency is spawn-to-report and includes queueing. | Inherent evidence limitation |
| C11 gate scope | Accepted as designed (one gate). Operational risk: a v5 failure fails `validate.mjs` and can block pushes to the experiment branch. | Accepted design; operational risk |

## Mutation exercise (STATIC_VALIDATION, one-off)

30 mutations, 27 killed, 3 survived. M13 is classified equivalent, with its documented reason (`git ls-tree <commit> -- <exact path>` returns at most one entry). M02 and M03 survived as defensive catch backstops; equivalence is not established and no test was added. M30 was killed only through the schema `maxItems` constraint, so the `verifyRunSet` upper-bound check is not independently proven. The harness was not re-run for the classification-only update. The mutation score is not a proof of validator correctness and says nothing about the capability's value.

## Contract defects

**Correction after a later technical review.** The sentence that stood here, "No defect in the v5 logic or evidence contract was found in this review that requires a change before owner review", was wrong about reference coverage. The review found that `lib/verify-v5.mjs` did not resolve every reference, although `PACKAGE.md` said it did. Confirmed gaps, each shown by a scratch test where a bogus reference passed: `activation.evidenceRefs` and `activation.materialQuestion.evidenceRefs`; `downstreamImplications[].traceRefs` (one valid ref was enough for EVIDENCE, nothing was checked for INFERENCE); `marketCommunication.claims[].claimRef` (pattern only) and `proofRefs`; `claimRefs`, positioning, objection, primary action, conversion event, activation, ongoing value and success signal refs; `userJobRef`, `successCriteriaRefs`, `audienceRef`, `preservedRefs`, cross-profile `traceRefs`, assumption and conflict `evidenceRefs`, and `proofGaps[].claimRef`. This was fixed and tested: the verifier now resolves every element of every reference field (rules in the `lib/verify-v5.mjs` row of PACKAGE.md), 31 reference fixtures were added (1 valid, 30 invalid, including bogus-next-to-valid), and `validate-v5.mjs` now fails if a schema reference field is not covered. The previous verifier fails 58 of the new negative checks (one-off comparison). Limits that remain: the text of a `designProgram.<path>` cannot be checked against the input, and `domainSelectionId` and `actionId` are not checked. This is STATIC_VALIDATION only. The mutation exercise below was not re-run, and its figures are unchanged. The older paragraph continues below as originally written.

No defect in the v5 logic or evidence contract was found in this review that requires a change before owner review. The P2 items are wording and status inconsistencies. The one structural conflict found was that `results/FINAL-REPORT.md` is hash-pinned. On the owner's latest decision (Option A, superseding the earlier Option B) it was restructured and its pin was re-baselined once, and the pin of `results/README.md` once, as described above. No other pin and no check was changed.

## Owner-review checklist before any real session

1. Review the full v5 package (PACKAGE.md, PROTOCOL.md, CONTRADICTIONS.md, MUTATION-REPORT.md, this file).
2. Review the P2 documentation corrections (items 1 to 4) and the one-time hash re-baselines (two entries).
3. Accept or resolve C1, C5, C7, C8, C9 and C10, or ask for more work.
4. Give explicit approval before any v5 session. Until then none runs.
