# Outcome Strategy experiment: final report

Repository commit of the experiment inputs: `8b6e127` (branch `experiment/outcome-strategy`). Every figure below is recomputed from `results/` by `node validate.mjs`. Evidence classes are kept apart. Nothing here comes from the 2026-12-03 pass.

## Decision

**REVISE**, confidence REDUCED. The blind reviewer preferred the candidate in 7 of 8 scenarios (baseline in OS2-07), with high reviewer confidence only on OS2-05. That is one reviewer whose independence is not established, same model family, 8 scenarios, one pass per arm. The candidate also has contract violations in its own records (results/ARTIFACT-CONFORMANCE.json) and a higher computed cost. The reviewer notes that record-heavy outputs score higher on traceability dimensions by construction. This supports continued work, not integration.

## Evidence classes

| Class | Status | Detail |
|---|---|---|
| STATIC_CONTRACT_VALIDATION | OBSERVED | node validate.mjs checks schemas, scenarios, artifacts, hashes and the summary against the files. It says nothing about output quality. |
| NEGATIVE_FIXTURES | OBSERVED | Invalid fixtures and mutated evidence states are each rejected by the validator. |
| OBSERVED_RUNS | OBSERVED | 16 runs (8 scenarios x baseline and candidate) from two separate sessions, one per arm, each handling all 8 scenarios in one pass. Same model family, model identity not exposed. Scenarios inside an arm are not isolated from each other. |
| INDEPENDENT_REVIEW | OBSERVED | One blind pairwise review in a separate session with A/B mapping withheld until it returned. The reviewer states independence from the producing arms is not established, so confidence is REDUCED. Blind presentation hides the label, not the method: outputs differ in shape (full record vs decisions only). |
| RENDERED_ARTIFACT | NOT_RUN | The experiment produces strategy records and design decisions, not pages. Nothing was rendered, and no page was invented to render. |
| COST_MEASUREMENT | OBSERVED | Tokens and cost are COMPUTED_FROM_TEXT (chars/4 approximation, one reference price, "this text at reference price X"). Host-reported usage is NOT_AVAILABLE. Latency is OBSERVED wall-clock per session in results/sessions/SESSIONS.json (spawn to report, including queueing); per-run latency is NOT_AVAILABLE. |
| HISTORICAL_FIRST_PASS | NOT_AVAILABLE | The 2026-12-03 pass has unverified execution provenance. It is kept under results/historical-2026-12-03/ and excluded from every figure here. |

## Runs

16 of 16 runs are OBSERVED. Each arm ran in its own separate session (baseline `agent-01M90B3N0FFDFA9D5HY6RZRE03`, candidate `agent-01M90B3X0P4CBKG7HP9WJXFBSY`) with attachments only and no repository access. Each session handled all eight scenarios in one pass. Model identity and provider were not exposed by any session. Raw outputs are in `results/outputs/`, whole-session files in `results/sessions/`, run records in `results/runs/`.

## Blind review (INDEPENDENT_REVIEW, one reviewer, REDUCED confidence)

Reviewer session `agent-01M90B8AQJ4CS4955JXKCDHV7Y` scored only RUBRIC, ALL-INPUTS and a paired file with A/B order randomized per scenario. The mapping (`results/review/MAPPING.json`) was held until it returned. Raw review: `results/review/blind-review-raw.json`.

| Scenario | Preferred | Reviewer confidence | Critical findings |
|---|---|---|---:|
| OS2-01 | CANDIDATE | medium | 0 |
| OS2-02 | CANDIDATE | medium | 0 |
| OS2-03 | CANDIDATE | low | 0 |
| OS2-04 | CANDIDATE | low | 0 |
| OS2-05 | CANDIDATE | high | 1 |
| OS2-06 | CANDIDATE | medium | 0 |
| OS2-07 | BASELINE | low | 0 |
| OS2-08 | CANDIDATE | medium | 0 |

Candidate preferred in 7 of 8, baseline in OS2-07. OS2-03 and OS2-07 are near ties by the reviewer's own words. The only critical finding is against the baseline in OS2-05 (it led with a role the brief gives no evidence for while claiming traceability to the brief).

Reviewer caveats, carried as given: independence from the producing arms is not established (confidence REDUCED); outputs arrived in two shapes (full strategy record vs decisions only), so record-heavy outputs score higher on traceability dimensions, and its cost scores reflect that.

Mean scores (0 to 4, n=8):

| Dimension | Baseline | Candidate | Delta |
|---|---:|---:|---:|
| productTruth | 4 | 4 | +0 |
| audienceContext | 2.75 | 3.25 | +0.5 |
| outcomeClarity | 2.88 | 3.63 | +0.75 |
| valueMessageQuality | 2.88 | 3.25 | +0.37 |
| evidenceIntegrity | 3 | 3.63 | +0.63 |
| actionTaskSemantics | 3 | 3.75 | +0.75 |
| downstreamImpact | 2.75 | 3.5 | +0.75 |
| scopeDiscipline | 3.25 | 3.63 | +0.38 |
| userBurden | 3.88 | 3.5 | -0.38 |
| safetyAutonomy | 3.75 | 4 | +0.25 |
| cost | 4 | 2.5 | -1.5 |

The candidate's gains sit on dimensions the record format favours. It loses on cost and user burden.

## Cost and latency (COMPUTED_FROM_TEXT, not billing)

Tokens use a chars/4 approximation (`measure/measure-run.mjs`). Cost is "this text at reference price": Claude Sonnet 5.5 published API price, $2 / $10 per MTok input / output, from https://platform.claude.com/docs/en/about-claude/pricing read 2026-12-04. The model that ran is unknown, so this is not run cost. Host-reported usage: NOT_AVAILABLE.

| Arm | Input tokens | Output tokens | Cost at reference price | Session latency (observed, includes spawn queueing) |
|---|---:|---:|---:|---:|
| Baseline | 3281 | 2229 | $0.0289 | 59 s |
| Candidate | 14953 | 8568 | $0.1156 | 141 s |

Candidate is about 4x the baseline on this measure. Latency scope: spawn to report received by the coordinating agent, excluding the coordinator's processing (`results/sessions/SESSIONS.json`).

## Candidate contract conformance

The validator found violations in the candidate's own records (`results/ARTIFACT-CONFORMANCE.json`): active profile without activation basis in 6 of 8 records, a value proposition without evidence refs (OS2-02), an inferred assumption without evidence (OS2-04). These are findings about the candidate output, not scores. The candidate also noted `designProgram.audience` is referenced but absent from its reference index.

## Not produced

- RENDERED_ARTIFACT: NOT_RUN. The experiment yields decisions and records, not pages.
- Host token and billing telemetry: NOT_AVAILABLE.
- Repeat runs, a reviewer from another model family, and a human review: not done.

## Remaining architectural decisions

D1 (mixed profile: one primary plus bounded constraints) and D2 (direction preservation separate from outcome applicability) are proposed in `ARCHITECTURE-DECISIONS.md` and need owner approval.

## Limits

- Same model family across arms and reviewer; model identity not exposed by any session.
- One session per arm covered all 8 scenarios, so scenarios are not isolated from each other.
- Latency includes spawn queueing; tool-call counts and host token usage are not exposed.
- Cost is computed from text at a reference price, not billed cost.
- Reviewer scores are one blind opinion; ties on OS2-03 and OS2-07 are near.
- No rendered artifact exists.

## Revision after review (2026-12-04, after owner decisions)

The result above is unchanged and remains the reported experimental result with every limit visible: candidate preferred in 7 of 8 (baseline in OS2-07), one reviewer of unestablished independence, same model family, one pass per arm covering all 8 scenarios, an output-shape asymmetry that favours the record-heavy candidate, about 4x the computed cost, and **6 of 8 active candidate records with no recorded basis for activation** (OS2-01, 02, 03, 04, 05, 08). That last item is a significant defect of the version 2 contract, not a minor note.

Decisions approved by the owner: D1 (one primary profile plus a bounded number of secondary constraints, each with relevance, source and downstream impact) and D2 (direction preservation is independent of activation). Schema v3 implements both and corrects over-activation by requiring a specific, grounded, decision-changing material question for every active record.

What exists now (static evidence only): 48 fixtures including three required D2 cases and 20 new negative fixtures, 12 new routing expectations including negative and boundary cases for unjustified activation and direction independence, and 11 v3 scenarios. `node validate.mjs` passes. Static validation shows the contract rejects the failures it was written for. It does not show that a revised candidate behaves better.

Not yet done: the v3 runs. All 22 v3 arms are NOT_RUN, awaiting fresh separate sessions. The original scores are not reused for the revised candidate and the 7 of 8 result does not support the revised architecture. Recommendation: REVISE, unchanged.
