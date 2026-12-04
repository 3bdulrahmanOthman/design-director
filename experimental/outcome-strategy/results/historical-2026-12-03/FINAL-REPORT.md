# Outcome Strategy — Final Report

- Experiment: [Issue #27](https://github.com/3bdulrahmanOthman/design-director/issues/27)
- Branch: `experiment/outcome-strategy` (from `main` @ `a26c20e`; experiment commits on top)
- Date: 2026-12-03
- Recommendation: **REVISE**

## 1. Recommendation

**REVISE.** The capability produced a real, traceable improvement in downstream design decisions without duplicating an existing contract, inventing product truth, or adding user questions. It is not ready for integration because the evidence is a single-agent, same-model evaluation with no blind review and no rendered artifacts, and because the cost increase was measured only in artifacts, not in live runtime budget.

This is not a rejection. Gate A (contract fit) and Gate B (behavioral value) pass on the evidence collected. Gate C (cost) is only partially measured. Gate D is what this report sets.

## 2. What the capability adds

Five things that do not exist anywhere in the repository today (verified in [ARCHITECTURE-REVIEW.md](ARCHITECTURE-REVIEW.md) §3):

1. A profile decision with an explicit `NONE` path and a reason code, so a task can legitimately receive no strategy work.
2. The conversion triple — `conversionGoal`, `primaryAction`, `conversionEvent` — with observability states, so a button click can never be recorded as a completed conversion.
3. A conditional product-experience ladder (`desiredOutcome` → `taskSuccess` → `activation` → `ongoingValue` → `successSignals`/`guardrails`) where activation and retention can be explicitly not applicable.
4. Decision-role distinctions (evaluator, buyer, approver) that reference the single Design Program audience rather than replacing it.
5. A traceable chain from intended outcome to specific downstream design implications, each bound to evidence or labelled as inference.

## 3. What it reuses

Everything else. The record references the Design Program id (product, audience, primaryJob, successCriteria, knowns, unknowns), the Domain Selection id, claim ids from `schemas/claim.schema.json`, evidence refs, and experience-architecture ids. It adds no product model, no audience model, no job model, no second claim authority, no research stage, and no domain. It does not extend the Design Program schema, which is closed.

Provenance reuses the canonical claim vocabulary: `EVIDENCED` maps to `EVIDENCE`/`SOURCE`/`USER`, `INFERRED` and `HYPOTHESIS` map to `GENERATED` with a label, `UNKNOWN` maps to `EXPLICIT_NONE`.

## 4. What changed downstream

Fourteen scenarios (six primary, eight boundary) were run in both arms with the same inputs, from the same commit, in one session. **40 of 46 recorded design decisions changed** between arms. Per-dimension results (`results/SUMMARY.json`):

| Dimension | Baseline mean | Candidate mean | Improved / equal / regressed |
|---|---:|---:|---|
| Product truth | 3.14 | 3.14 | 0 / 14 / 0 |
| Audience and decision context | 2.14 | 3.00 | 11 / 3 / 0 |
| Outcome clarity | 1.93 | 3.00 | 10 / 4 / 0 |
| Value and message quality | 2.21 | 2.93 | 10 / 4 / 0 |
| Evidence integrity | 2.00 | 3.50 | 10 / 4 / 0 |
| Action and task semantics | 1.93 | 3.14 | 10 / 4 / 0 |
| Downstream design impact | 2.07 | 3.00 | 10 / 4 / 0 |
| Scope discipline | 3.00 | 4.00 | 11 / 3 / 0 |
| User burden | 3.71 | 3.79 | 2 / 11 / 1 |
| Safety and user autonomy | 2.79 | 4.00 | 11 / 3 / 0 |
| Cost (higher is cheaper) | 4.00 | 3.14 | 0 / 2 / 12 |

The changes are concrete, not prose:

- **OS-01 (B2C marketing site):** the baseline printed "12,000+ banks" and "saves $400 a month" as page proof; the candidate recorded both as proof gaps and moved the hero from the feature list to the weekly answer.
- **OS-03 (subscription checkout):** price, shipping threshold, and pause terms moved to the decision point; a superlative headline was replaced with the evidenced roast-date promise.
- **OS-05 (operations dashboard):** the candidate defined task success and recovery, which changed the leading module, added a reversible assignment preview, and rewrote the QA criteria away from engagement.
- **OS-06 (habit app):** "addictive streaks" was treated as a guardrail; the first-session flow ends in a logged day, and reminder escalation after a missed day was removed.
- **OS-B04 (one-off utility):** activation and ongoing value were marked not applicable, and the baseline's account prompt and recent-codes shelf were removed as unjustified work.
- **OS-B03 (conflicting audiences):** the conflict stayed visible; the page did not average two audiences into "growing businesses".

## 5. Which scenarios succeeded, and which did not

**Succeeded (12 of 14):** OS-01, OS-02, OS-03, OS-05, OS-06, OS-B01, OS-B02, OS-B03, OS-B04, OS-B05, OS-B06, OS-B08. In every scenario with an evidence problem, the candidate removed or relabelled the unsupported claim and the baseline published it. In the two user-direction scenarios (OS-B08) the candidate changed one copy line and left the supplied direction intact.

**No change, correctly (2 of 14):** OS-04 (documentation site) and OS-B07 (bounded checkout edit). Both produced `profile: NONE`, no strategy sections, no questions, and no added cost. The inactive path held.

**Weakest result:** OS-B03 on user burden (4 → 3). The candidate deferred audience-specific content rather than resolving the conflict, which leaves more of the page unsettled. That is the honest cost of not inventing a resolution, but it is a real cost.

**Baseline critical findings (11 of 14 scenarios):** unsupported factual claims presented as proof (OS-01, OS-02, OS-B01, OS-B02), hidden cost and cancellation terms (OS-03), no definition of task success (OS-05), an engagement success criterion applied to a monthly task (OS-B06), dark-pattern-adjacent acceptance criteria (OS-06), retention mechanics on a one-off utility (OS-B04), a button treated as a goal (OS-B05), and two conflicting audiences averaged together (OS-B03).

## 6. Does the benefit justify the cost

Cost rose in 12 of 14 scenarios: one extra reasoning artifact per run, no additional tool calls, no additional research actions, no additional user questions. No scenario regressed on product truth, evidence integrity, task correctness, or user autonomy.

That is proportionate for work where an unsupported claim or a wrong outcome model would ship. It is not proportionate as a default for bounded edits, which is why the `NONE` path is part of the contract rather than an afterthought. What was **not** measured: token cost, latency, and live runtime budget against a real model and provider. Those remain `NOT_RUN`.

## 7. Evidence classes (what is and is not proven)

| Evidence class | Status |
|---|---|
| Static contract validation (`validate.mjs`: schema, 14 fixtures, 14 routing expectations, 14 scenario/run pairs) | **PASS** |
| Deterministic fixture evaluation (positive, negative, not-applicable, evidence-failure, boundary) | **PASS** |
| Observed agent execution (14 scenarios × 2 arms, single agent, one session) | **EXECUTED** |
| Independent or blind pairwise review | **NOT_RUN** — no distinct reviewer authority was available |
| Live provider execution and rendered artifacts | **NOT_RUN** |
| Human visual or design review | **NOT_RUN** |

A passing static validator is not evidence of live agent quality, and this report does not present it as such. The scores are `SAME_MODEL_REVIEW` with `REDUCED` confidence.

## 8. What integration would require

1. **Independent evidence.** Blind pairwise review of the downstream artifacts by a distinct reviewer authority, and at least one rendered artifact per primary scenario, before any claim of quality improvement.
2. **Cost measurement.** Token, latency, and tool-call deltas measured on a live runtime, not inferred.
3. **A bounded migration.** The record would need a home in the package or handoff path and a routing rule that reuses `registries/domain-routing.json` signals; both are canonical contract changes and need an ADR and a release contract update.
4. **Two open questions from the specification remain open:** products with both acquisition and in-product outcomes, and whether one record or two is clearer at scale.

## 9. Unresolved limitations

- Single agent, single session, same model class for generation and scoring. The exact model name and version were not exposed to the agent by the host, and are recorded as such in every run record rather than guessed.
- No rendered design artifacts: downstream impact is judged on the design decisions and the recorded rationale, not on a rendered page.
- Scenario inputs were written for this experiment and are not drawn from real client work.
- The evaluation cannot separate the capability's contribution from the agent's own care in the candidate arm; the only control is that the baseline arm received no strategy instructions and the same inputs.

## 10. Artifacts

- [README.md](README.md), [SPEC.md](SPEC.md), [ARCHITECTURE-REVIEW.md](ARCHITECTURE-REVIEW.md), [EVALUATION-PLAN.md](EVALUATION-PLAN.md), [EXPERIMENT-PROMPT.md](EXPERIMENT-PROMPT.md)
- `schemas/outcome-strategy.schema.json`, `templates/outcome-strategy.json`
- `evals/scenarios/` (14), `evals/expected/` (14), `evals/fixtures/` (3 valid, 11 invalid), `evals/rubric/scorecard-rubric.json`
- `results/baseline/` (14), `results/candidate/` (14), `results/scorecards/` (14), `results/SUMMARY.json`
- `validate.mjs` (static contract + routing + run-pair validator)
