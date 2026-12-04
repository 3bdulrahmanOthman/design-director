# v5 readiness review

Status: documentation review of the v5 package, unchanged since branch head `0e66706` (PR #28, Draft). This file and `results/CURRENT-REPORT.md` are documentation added on top of that head. Static review only. No v5 session has run and no model output exists. This file changes no protocol, schema, fixture, check or evidence. It does not cross the owner-review gate. Recommendation stays REVISE, confidence REDUCED, reviewer independence NOT_ESTABLISHED.

Evidence classes used below: STATIC_VALIDATION (validator, fixtures, mutation exercise), NOT_RUN (not executed), NOT_AVAILABLE (host does not provide it), NOT_ESTABLISHED (existing evidence cannot establish it). Nothing here is OBSERVED capability evidence.

## Two separate decisions

| Question | Decision | Basis |
|---|---|---|
| Is the package ready for owner review? | YES, with the open documentation items in P2 listed for the owner. | The files, schemas, fixtures, preflight and ingest code agree with each other and `validate-v5.mjs` passes (STATIC_VALIDATION). The limits are written down in PACKAGE.md and CONTRADICTIONS.md. |
| Is it ready for a real v5 session? | NO. | The owner-review stop gate has not been crossed and no approval exists. No real freeze plan, committed plan or prepared session inputs exist at this head (only fixture data). Preflight has run only on temporary test repositories. Several limits (C1, C5, C7 to C10) cannot be removed by the validator and need an owner decision to accept. |

A passing validator proves the protocol files and structural checks are internally consistent. It does not prove that Outcome Strategy improves design quality, that an agent received exactly the declared inputs, that the freeze plan reflects what an agent saw, that the read-back was independently observed, that a reviewer is independent, that file ingest works on a real session, or that the capability's value justifies its cost.

## Findings by priority

### P1: blocks a real session (not defects in the files)
1. Owner review and explicit approval of the v5 package are pending. Pushing the package is not approval. Owner-review blocker.
2. No real run has been prepared: no committed freeze plan for real inputs, no pre-session `preflight.mjs` run on real data, no session reports. Real-evaluation blocker, to be done only after approval.
3. Items the owner must accept or resolve before a real session: C1 (what hashes cannot prove), C5, C7, C8, C9, C10 below.

### P2: documentation inconsistencies found in this review (items 1 and 2 corrected, wording only; items 3 and 4 explained below)
1. `v5/PROTOCOL.md` line 3 named `PRESERVED-HASHES.json`. The pinned file is `PRESERVED-HASHES.txt`. Corrected (wording only) in a later documentation commit on the owner's approval. Neither PROTOCOL.md nor CONTRADICTIONS.md is hash-pinned.
2. `v5/CONTRADICTIONS.md` ("Not contradictions, but open") said PR #28 and PR #30 stay Draft. PR #30 is merged (merge commit `caf37bd`, main CI success). Corrected (wording only) in the same commit. No logic, schema, fixture, check or hash changed.
3. `results/FINAL-REPORT.md` opens with Evaluation 1 as the main result and its Evaluation 3 "Verification" paragraph describes PR #30 as Draft. Both are stale. The file is pinned by hash in `PRESERVED-HASHES.txt` and was preserved unmodified (sha256 unchanged). The current status and decision are in the new `results/CURRENT-REPORT.md`, an independent documentation addition that is not pinned and changes no evidence. `validate-v5.mjs` checks each listed hash and does not require the set of files to match exactly, so adding it needed no change to the 479 pins and no validator change.
4. `README.md` (experiment root) said no v4 session had run and described the first evaluation as the current decision. Corrected in this revision (README is not pinned).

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

No defect in the v5 logic or evidence contract was found in this review that requires a change before owner review. The P2 items are wording and status inconsistencies. The one structural conflict found was that `results/FINAL-REPORT.md` is hash-pinned. On the owner's decision it was left unmodified and `results/CURRENT-REPORT.md` was added as the primary current-status document. No pin, hash or check was changed.

## Owner-review checklist before any real session

1. Review the full v5 package (PACKAGE.md, PROTOCOL.md, CONTRADICTIONS.md, MUTATION-REPORT.md, this file).
2. Decide the P2 wording corrections (items 1 and 2).
3. Accept or resolve C1, C5, C7, C8, C9 and C10, or ask for more work.
4. Give explicit approval before any v5 session. Until then none runs.
