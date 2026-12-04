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

## Evaluation 2: the revised candidate (schema v3), a separate result

Evaluation 1 above is unchanged and stays the reported result for the first candidate, with every limit visible: candidate preferred in 7 of 8 (baseline in OS2-07), one reviewer of unestablished independence, same model family, one pass per arm covering all 8 scenarios, an output-shape asymmetry that favoured the record-heavy candidate, about 4x the computed cost, and **6 of 8 active candidate records with no recorded basis for activation** (OS2-01, 02, 03, 04, 05, 08). That last item is a significant defect of the version 2 contract, not a minor note.

Evaluation 2 is not comparable to evaluation 1. It uses a different scenario set (11: the eight v2 inputs plus three new ones), a revised candidate prompt and schema (v3), fresh separate sessions, and a review of design decisions only with strategy records withheld. Nothing from evaluation 1 is reused as evidence for the revised candidate.

### What was approved and built
D1 (one primary profile plus at most three bounded secondary constraints, each with relevance, source and downstream impact) and D2 (direction preservation is independent of activation, with three required test cases) were approved by the owner and implemented. Over-activation is corrected by requiring a specific, grounded, decision-changing material question for every active record. Static evidence: 48 fixtures (three required D2 cases, 20 new invalid fixtures), 26 routing expectations including negative and boundary cases, `node validate.mjs` passing.

### Observed runs (OBSERVED, 22 of 22)
Baseline session `agent-01M90F7R7A4JC8F23W49SYNAN7`, candidate session `agent-01M90F7TYHGP7J50GC90RDM1A2`, both fresh, one pass over 11 scenarios each, model identity not exposed. Raw outputs in `results/outputs/`, run records in `results/runs/OS3-*`.

Activation by the revised candidate (observed outputs, each active record cites a material question):

| Scenario | Profile | Question it rests on (abridged) |
|---|---|---|
| OS3-01 | MARKET_COMMUNICATION, 1 constraint | Can the page promise the one-view schedule at signup, or must it state the connect-every-member condition? |
| OS3-02 | MARKET_COMMUNICATION, direction PRESERVE | Can the unsourced "9 days to 2" figure be headline proof? |
| OS3-03 | MARKET_COMMUNICATION | Which single action should the site drive, given no action flow exists? |
| OS3-04 | NONE | Existing evidence sufficient. The scenario expected PRODUCT_EXPERIENCE, so this differs from the expected profile. |
| OS3-05 | PRODUCT_EXPERIENCE | Lead with the requester task or the approver task? |
| OS3-06 | NONE | No material question, existing evidence sufficient. |
| OS3-07 | NONE | No material question (bounded edit). |
| OS3-08 | PRODUCT_EXPERIENCE | What observable end state counts as first meaningful value? |
| OS3-09 | PRODUCT_EXPERIENCE, direction PRESERVE | What must the user be told after submit, including a rejected receipt? |
| OS3-10 | NONE | Offered outcome sections and the dashboard class did not activate. |
| OS3-11 | NONE | CTA present, existing evidence sufficient. |

6 of 11 active, each with a recorded question; 5 inactive. The three new over-activation and direction scenarios (OS3-09, 10, 11) behaved as the contract requires. Remaining contract finding in a candidate record: OS3-02 value proposition without evidence refs (`results/ARTIFACT-CONFORMANCE.json`). Whether each recorded question is genuinely material is a reviewer judgment the validator cannot make, and the reviewer did not see the records.

### Blind review (one reviewer, independence NOT established, confidence REDUCED)
Reviewer session `agent-01M90FCJSVHGBER599RPKE2QH0`, fresh, given the rubric, the inputs and the paired decisions only. A/B order was randomized by the executing agent and the mapping (`results/review/MAPPING-v3.json`) was withheld until the review returned. Basis labels were normalised and decision ids renumbered so the method was not visible. Raw review: `results/review/blind-review-v3-raw.json`.

**Decoded tally: baseline preferred in 11 of 11 scenarios, candidate in 0.** No critical findings in either arm. This reverses the v2 direction, and the two results are not comparable: the reviewer saw decisions only, so the candidate's records (traceability, unknowns, proof gaps, activation reasoning) were not part of what was judged. The reviewer's own note is that the candidate's decision lists were lighter and left product-flow screens under-specified, while the baseline's recurring weakness was adding work the brief did not ask for.

Mean scores (0 to 4, n=11, decoded):

| Dimension | Baseline | Candidate | Delta |
|---|---:|---:|---:|
| productTruth | 3.55 | 3.09 | -0.46 |
| audienceContext | 2.91 | 2.09 | -0.82 |
| outcomeClarity | 3.36 | 2.45 | -0.91 |
| valueMessageQuality | 2.64 | 1.82 | -0.82 |
| evidenceIntegrity | 3.73 | 3.18 | -0.55 |
| actionTaskSemantics | 3.27 | 2.55 | -0.72 |
| downstreamImpact | 3.55 | 2 | -1.55 |
| scopeDiscipline | 3.73 | 3.82 | +0.09 |
| userBurden | 3.36 | 3.55 | +0.19 |
| safetyAutonomy | 4 | 4 | +0 |
| cost | 3.18 | 3.91 | +0.73 |

The candidate leads only on cost, user burden and scope discipline (small margins on the last two).

### Cost and observed counts (COMPUTED_FROM_TEXT, not billing)
Reference price: Claude Sonnet 5.5 published API price, $2 / $10 per MTok, source https://platform.claude.com/docs/en/about-claude/pricing read 2026-12-04. The model that ran is unknown, so this is the cost of this text at a reference price. Host-reported usage: NOT_AVAILABLE.

| Arm | Input tokens | Output tokens | Cost at reference price | Decisions | Questions asked | Session latency (observed, includes spawn queueing) |
|---|---:|---:|---:|---:|---:|---:|
| Baseline | 4703 | 4846 | $0.0579 | 62 | 9 | 49 s |
| Candidate | 26296 | 10913 | $0.1617 | 26 | 6 | 126 s |

### Not produced
RENDERED_ARTIFACT NOT_RUN. Host token and billing telemetry NOT_AVAILABLE. A reviewer of established independence, a review that sees the records, and repeat runs were not available or not done.

### Recommendation
REVISE, confidence REDUCED, unchanged. The activation defect is fixed in the revised candidate's observed outputs (one remaining contract finding), but its decisions were not preferred over the baseline's on a decisions-only review, and the earlier 7 of 8 result does not support the revised design. Neither result supports integration. Per-run details: `results/SUMMARY.json` (evaluation 1) and `results/SUMMARY-v3.json` (evaluation 2).
