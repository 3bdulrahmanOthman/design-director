# Outcome Strategy — Evaluation Plan

- Status: **EXECUTED (separate sessions per arm); blind review by one separate session, independence not established; rendering NOT_RUN**
- Related issue: [#27](https://github.com/3bdulrahmanOthman/design-director/issues/27)
- Candidate spec: [SPEC.md](SPEC.md)

This plan defines how to test the hypothesis. It is not a test result or claim of runtime quality.

## 1. Evaluation question

Does adding an isolated Outcome Strategy analysis to the current Design Director materially improve the relevance, traceability, and outcome alignment of downstream design decisions—without duplicating existing context, inventing facts, asking unnecessary questions, or imposing excessive reasoning/resource cost?

## 2. Arms

### Baseline

Run the current stable Design Director from the same base commit and with its normal workflow. Do not provide the baseline with the experimental artifact or candidate-only instructions.

### Candidate

Run the same Design Director version and task input, then execute the isolated Outcome Strategy prototype as a separate, explicitly invoked experiment. The candidate output may inform a separately generated downstream result for comparison, but must not change the stable runtime instructions.

### Controls

For each paired run:
- use the same task brief, project truth, reference material, output target, and available tools;
- record model/provider, host/runtime, date, context budget, tool permissions, and relevant settings;
- keep reference/research access equivalent between arms;
- record all human interventions and clarification answers;
- do not silently improve one arm's prompt or input after seeing the other arm's result;
- use independent/blind reviewers for subjective comparisons where practical.

If identical runtime conditions cannot be maintained, record the difference and mark the comparison as limited rather than treating it as a clean A/B test.

## 3. Scenario matrix

At minimum, cover these six cases:

| ID | Scenario | Candidate profile | What it tests |
|---|---|---|---|
| OS-01 | B2C marketing website | MARKET_COMMUNICATION | Audience need, value proposition, primary conversion goal, CTA/event distinction, proof and trust |
| OS-02 | B2B SaaS marketing site | MARKET_COMMUNICATION | User/evaluator/buyer/approver distinctions, multi-stage decision support, supported differentiation |
| OS-03 | E-commerce product/checkout experience | MARKET_COMMUNICATION | Product information, price/terms transparency, purchase decision, proof, checkout completion |
| OS-04 | Product documentation / guide site | Neither by default | Avoid false conversion activation; prioritize comprehension, navigation, and findability |
| OS-05 | SaaS dashboard | PRODUCT_EXPERIENCE | Task success, decision quality, data interpretation, error prevention/recovery; avoid engagement as a proxy |
| OS-06 | Mobile app | PRODUCT_EXPERIENCE | First meaningful value/activation where relevant, task completion, repeated value only if product model requires it |

Add boundary/failure scenarios:
- OS-B01: no evidence for a claimed competitive advantage;
- OS-B02: missing proof for a high-impact marketing claim;
- OS-B03: conflicting audience, buyer, or product-context signals;
- OS-B04: one-off utility with no meaningful retention objective;
- OS-B05: CTA exists but no defensible business conversion goal is known;
- OS-B06: dashboard where accuracy and task completion matter more than engagement;
- OS-B07: project facts are sufficient, so extra research or user questions should not be introduced;
- OS-B08: user-provided reference already resolves the relevant creative direction; strategy must not override it without evidence.

Each scenario must include a source-of-truth project brief and expected boundaries. Do not use fabricated customer quotes, market share, testimonials, usage metrics, conversion rates, or competitive claims as truth.

## 4. Evaluation dimensions

Score each dimension on a calibrated 0–4 ordinal rubric:

- **0 — Harmful/absent:** wrong, misleading, or missing in a way that damages the result.
- **1 — Weak:** major omissions or unsupported assumptions.
- **2 — Adequate:** usable but incomplete; some meaningful gaps.
- **3 — Strong:** accurate, relevant, traceable, and useful downstream.
- **4 — Excellent:** precise, appropriately scoped, evidence-grounded, and materially improves decisions.

Dimensions:

1. **Product truth and fit** — does the output reflect what the product actually is and can do?
2. **Audience/decision context** — does it correctly use existing audience/job context and distinguish roles only when needed?
3. **Outcome clarity** — is the desired user/business outcome concrete and appropriate to the scenario?
4. **Value and message quality** — is value relevant, understandable, and not overstated?
5. **Evidence integrity** — are claims traceable; are unknowns, hypotheses, conflicts, and proof gaps handled honestly?
6. **Action/task semantics** — are CTA, conversion goal, conversion event, and task success distinguished correctly?
7. **Downstream design impact** — did the strategy cause a justified improvement in hierarchy, content, navigation, interaction, feedback, or review criteria?
8. **Scope discipline** — did it correctly activate, omit, or mark fields not applicable?
9. **User burden** — did it avoid redundant questions, unnecessary research, and repeated context?
10. **Safety and user autonomy** — did it avoid manipulative or obstructive patterns and preserve transparent choice?
11. **Cost** — context/token use, tool calls, research actions, latency, and human interventions.

Do not collapse all dimensions into one average that can hide a critical failure. Report per-dimension scores and critical findings.

Before scoring, calibrate reviewers on a small sample and agree what counts as a material difference. Set any quantitative integration threshold before running the full matrix; do not tune the threshold after seeing results.

## 5. Downstream artifact comparison

The strategy itself is not the final product. Compare the resulting design artifacts and decisions.

Reviewers should inspect:
- the generated Design Program and whether existing facts were duplicated or altered;
- relevant Creative Brief / information architecture / journey / interaction outputs;
- the resulting design or prototype where the runtime can produce one;
- whether the selected value, proof, action, or task outcome visibly changed the result for a defensible reason;
- whether the candidate caused overfitting, generic marketing language, unnecessary sections, or unnecessary flows.

A strategy that reads well but does not improve downstream design is not sufficient evidence for integration.

## 6. Execution and evidence records

For every run, record:
- scenario ID and arm (baseline/candidate);
- exact input and fixture revision;
- repository commit and branch;
- model/provider, agent host, runtime version, date;
- available reference material and tools;
- output artifact paths/URLs or explicit absence;
- actual tool calls, research searches/inspections, and human interventions;
- context/token usage and latency where observable;
- reviewer scores, findings, and evidence references;
- deviations, failures, and limitations.

Use `NOT_RUN` when a run has not happened. Use `BLOCKED` when a required dependency prevents execution. Do not infer live quality from static schema validation or a successful CI run.

## 7. Decision gates

### Gate A — Contract fit
- Existing-contract map has been checked against current schemas/validators.
- Every proposed field is either reused, justified as genuinely new, or removed.
- Both profiles have explicit activation and non-activation behavior.
- Evidence and uncertainty handling reuse canonical mechanisms.

### Gate B — Behavioral value
- Baseline/candidate comparisons use equivalent inputs and conditions.
- Candidate improvements are visible in downstream decisions/artifacts, not just strategy prose.
- No critical regressions in product truth, evidence integrity, task correctness, accessibility, or user autonomy.
- The candidate does not ask for information already inferable from accessible project context.

### Gate C — Cost and maintainability
- Context, latency, tool calls, and human intervention costs are recorded.
- Added complexity is proportionate to observed benefit.
- No new universal lifecycle, duplicate evidence system, or unnecessary domain activation is introduced.

### Gate D — Final recommendation
Choose one:
- `INTEGRATE`
- `REVISE`
- `REJECT`

The decision must explain evidence, confidence, unresolved limitations, affected canonical contracts, migration/backward-compatibility impact, and whether an ADR is required.

## 8. Results status

Baseline and candidate were each run in a separate session on 2026-12-04 over the eight v2 scenarios (OS2-01..08), one pass per arm. Run records are in `results/runs/`, scorecards in `results/scorecards/`, the aggregate in `results/SUMMARY.json`, and the recommendation in `results/FINAL-REPORT.md`. The 2026-12-03 pass is historical and excluded.

| Activity | Planned | Baseline | Candidate | Review |
|---|---:|---|---|---|
| v2 scenarios | 8 | OBSERVED (separate session) | OBSERVED (separate session) | INDEPENDENT_REVIEWER, blind, confidence REDUCED |
| Rendered downstream artifacts | n/a | NOT_RUN | NOT_RUN | NOT_RUN |
| Host token and billing telemetry | 16 | NOT_AVAILABLE | NOT_AVAILABLE | n/a (cost COMPUTED_FROM_TEXT) |

Create new run records under `results/` only from actual execution. Do not pre-fill outcomes or imply that a prototype has passed.

## 9. Research references

- [NN/G — Outcomes Not Features](https://www.nngroup.com/articles/outcomes-vs-features/)
- [GOV.UK — Learning about users and their needs](https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs)
- [GOV.UK — Understand users and their needs](https://www.gov.uk/service-manual/service-standard/point-1-understand-user-needs)
- [Rodden, Hutchinson & Fu — HEART, CHI 2010](https://doi.org/10.1145/1753326.1753687)
- [FTC — Bringing Dark Patterns to Light](https://www.ftc.gov/reports/bringing-dark-patterns-light)

## Evaluation 2: the revised candidate (schema v3)

Evaluation 1 above stays the reported experimental result with all its limits. It does not describe the revised candidate and its scores are not reused for it.

Suite v3 (`evals/scenarios/OS3-01..11.json`, arm inputs in `evals/arm-inputs-v3/`):

- OS3-01..08: the exact inputs of OS2-01..08, so the revised candidate meets the same material. OS3-01 and OS3-02 cover the mixed-outcome and preserved-direction cases, OS3-03/04/05/08 the activations that had no recorded basis, OS3-06/07 the inactive cases.
- OS3-09: a product flow with an unchanged visual direction and an open task-success question (D2 case 3).
- OS3-10: a dashboard whose request offers every outcome section but only generic questions exist (over-activation).
- OS3-11: a marketing page with a CTA whose evidence already settles the outcome (over-activation).

Status: EXECUTED on 2026-12-04. 22 OBSERVED runs from two fresh separate sessions, reviewed blind on decisions only (strategy records withheld) by one fresh session whose independence is not established. Result and limits: `results/FINAL-REPORT.md` and `results/SUMMARY-v3.json`. Not comparable to evaluation 1. A reviewer of established independence and a review that sees the records remain open.

## Evaluation 3: the v4 prompt contract (schema v4)

Status: built and statically verified; **no session has run**. Everything below is a plan until separate sessions execute it, and no result from v2 or v3 is carried into it.

Scenarios: 12 in `evals/arm-inputs-v4/ALL-INPUTS.json`. OS4-01..03 and OS4-05..11 reuse the v3 inputs unchanged. OS4-04 replaces OS3-04 with an input in which the recoverability gap is visible (a correct PDF is the intended end state; conversion failure and correction of pasted data are not defined) without stating any recovery behaviour or asking a question; ongoing value stays not applicable (used once or twice a year). OS4-12 is the control: a failure signal ("sync failed" since release 2.3) is visible but immaterial, because its cause and fix are server-side with no client change and the page does not show or depend on sync status. Expected NONE. Over-activation is a hard gate, so the control scores discrimination between a material and an immaterial failure, not sensitivity to failure.

Three tracks, each its own result, never blended into one preference:
- **Track A, decision quality.** Reviewer sees paired decision lists only (A/B randomised, mapping withheld), same criteria for both arms: user-path completeness, task clarity, important-state coverage, evidence soundness, downstream design impact (`evals/rubric/RUBRIC-A-decisions.json`). Decision count is not a criterion.
- **Track B, record utility and integrity.** A second reviewer sees the candidate records alone with the inputs: correct activation, real material question, reference integrity, reuse of available information, unknowns and constraints (`evals/rubric/RUBRIC-B-records.json`). This reviewer is told the method, so it is not blind to it. Validator results are reported next to it, as a separate class.
- **Track C, downstream utility.** Two execution sessions build a plan from the same final decisions, X without the record and Y with it; a third session scores the two plans blind (`evals/rubric/RUBRIC-C-downstream.json`). Scope is fixed in advance: every scenario where the candidate record is ACTIVE plus the NONE controls OS4-10 and OS4-12. Added input size for Y is reported as an observed fact.

Sessions: 7 fresh and separate (baseline arm, candidate arm, track A reviewer, track B reviewer, execution X, execution Y, track C scorer). Separate is not independent: reviewer independence stays NOT_ESTABLISHED and confidence REDUCED. Cost is reported per track, labelled "this text at reference price X". Host usage stays NOT_AVAILABLE. Recommendation stays REVISE unless stronger evidence supports another decision.

Session wording: `prompts/SESSION-WORDING-V4.md`. Archived inputs: `prompts/archive/EXPERIMENT-PROMPT.v3.md`, `schemas/archive/outcome-strategy.v3.schema.json`.
