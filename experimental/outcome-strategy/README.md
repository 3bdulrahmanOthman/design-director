# Outcome Strategy — Experimental Capability

> **Status: PROPOSED / EXPERIMENTAL — NOT RUNTIME-ACTIVE. Recommendation: REVISE (confidence REDUCED). Not complete and not ready for integration.**

Related work: [Issue #27](https://github.com/3bdulrahmanOthman/design-director/issues/27)  
Experiment branch: `experiment/outcome-strategy`

## Purpose

Evaluate whether an explicit outcome-strategy capability improves how Design Director connects product truth, audience needs, intended outcomes, value, evidence, and downstream design decisions.

This is an experiment inside the Design Director repository—not a second published skill, separate agent, or parallel workflow.

## Safety boundary

- Nothing in this directory is loaded by the normal skill workflow.
- Do not add references to this experiment from `SKILL.md`, Preflight, Capability Routing, runtime registries, or release manifests during the experiment.
- Do not change canonical runtime schemas or existing capability behavior before a positive evaluation and an explicit integration decision.
- A written specification or passing static check is not evidence of improved live agent behavior.

## Experiment files

| File | Purpose |
|---|---|
| [SPEC.md](SPEC.md) | Problem framing, candidate profiles, contract boundaries, activation rules, and open decisions |
| [ARCHITECTURE-REVIEW.md](ARCHITECTURE-REVIEW.md) | Verified contract map against the current repository, boundary decisions, and research-basis verification |
| [EVALUATION-PLAN.md](EVALUATION-PLAN.md) | Baseline/candidate protocol, scenarios, scoring, and decision gates |
| [EXPERIMENT-PROMPT.md](EXPERIMENT-PROMPT.md) | Manual invocation prompt; the only supported way to run the capability |
| [schemas/](schemas/) | `outcome-strategy.schema.json` — the candidate record contract |
| [templates/](templates/) | A schema-valid example record |
| [evals/](evals/) | Scenarios, expected routing, fixtures, rubric, and the deterministic generator scripts |
| [validate.mjs](validate.mjs) | Static contract, routing, and run-pair validator for this directory only |
| [results/](results/) | Observed run records, scorecards, summary, and the final recommendation |

## Candidate profiles

1. `MARKET_COMMUNICATION` — product value, decision context, positioning when evidenced, claim-to-proof, trust/objections, and conversion.
2. `PRODUCT_EXPERIENCE` — user jobs, desired outcomes, task success, activation and ongoing value when relevant, and success signals/guardrails.

The profiles are alternatives selected by task context, not two mandatory stages. A task may legitimately activate neither.

## Current decision

**REVISE**, confidence REDUCED. Reviewer independence is NOT_ESTABLISHED. The experiment has not shown that Outcome Strategy improves design decisions or downstream artifacts enough to justify integration. No runtime integration is approved, and nothing in this directory is loaded by the normal Design Director workflow.

## Current evidence status

| Item | Status |
|---|---|
| Latest observed evaluation | Evaluation 3 (schema v4, 12 scenarios). See [results/FINAL-REPORT.md](results/FINAL-REPORT.md), the primary report. |
| Evaluations 1 and 2 | Historical and non-comparable: earlier, separate, not comparable to Evaluation 3 or to each other. Preserved as they were in FINAL-REPORT.md. |
| Recommendation | REVISE, confidence REDUCED. |
| v5 | The next protocol: design and static validation only. **No v5 session has run and no v5 model output exists.** |
| Static validation and mutation testing | Show the files and checks agree with each other. They are not evidence that the capability has value. |
| Rendered artifacts | NOT_RUN |
| Host token and billing data | NOT_AVAILABLE. Costs are computed from text at a reference price. |
| Owner-review gate | In force. No real v5 session may run before the owner reviews the v5 package and approves explicitly. |

## Evaluation 3 in short (three separate tracks, never one score)

- Track A, decisions only: baseline preferred in 9 of 12, candidate in 0, no clear difference in 3. Candidate critical findings 4, baseline 0.
- Track B, records only: activation judged correct in 11 of 12 (OS4-08 marginal), the five NONE records clean, 15 critical findings across seven active records. The reviewer was not blind to the method.
- Track C, downstream plans: record side better in 1, no-record side better in 2, no clear difference in 6. Three plan texts leaked record wording. No demonstrated general downstream benefit.
- Computed cost at a reference price: baseline $0.0623, candidate $0.2746 (about 4.4x). Not billing and not host telemetry.

## Where to read more

| Need | File |
|---|---|
| Primary report: current status and decision with Evaluation 3 first, then the full historical records of Evaluations 1 to 3 (hash-pinned; the PR #30 "Draft" wording inside the historical Evaluation 3 record is historical, PR #30 was merged at `caf37bd`) | [results/FINAL-REPORT.md](results/FINAL-REPORT.md) |
| Pointer only (compatibility entry, no figures; points to FINAL-REPORT.md) | [results/CURRENT-REPORT.md](results/CURRENT-REPORT.md) |
| Evaluation plan | [EVALUATION-PLAN.md](EVALUATION-PLAN.md) |
| Architecture decisions | [ARCHITECTURE-DECISIONS.md](ARCHITECTURE-DECISIONS.md) |
| v5 package index | [v5/PACKAGE.md](v5/PACKAGE.md) |
| v5 protocol, open contradictions, mutation report | [v5/PROTOCOL.md](v5/PROTOCOL.md), [v5/CONTRADICTIONS.md](v5/CONTRADICTIONS.md), [v5/MUTATION-REPORT.md](v5/MUTATION-REPORT.md) |
| v5 readiness review (owner review and real-session readiness decided separately) | [v5/READINESS-REVIEW.md](v5/READINESS-REVIEW.md) |

The v4 template `templates/outcome-strategy.json` is READY with an open MATERIAL unknown. v5 readiness rules reject that shape. Do not copy it as a model; v5 examples are in `v5/fixtures/valid` (see C3 in `v5/CONTRADICTIONS.md`).

## How to work on this experiment

1. Read [SPEC.md](SPEC.md), [ARCHITECTURE-REVIEW.md](ARCHITECTURE-REVIEW.md), and [EVALUATION-PLAN.md](EVALUATION-PLAN.md).
2. Run `node validate.mjs` from this directory for the static contract checks. It also runs `v5/validate-v5.mjs`, so a v5 failure fails this gate.
3. Regenerate scenarios, fixtures, or run records with the scripts in `evals/` when the contract changes; they are deterministic.
4. Map every proposed datum to an existing canonical contract before adding a new field.
5. Record observed outputs, runtime/provider, tool calls, context/resource cost, reviewer evidence, and limitations. Generated or synthetic data is never evidence.
6. Do not start a v5 session without explicit owner approval.
7. Make an explicit `INTEGRATE`, `REVISE`, or `REJECT` recommendation from observed evidence only.

Do not create an ADR while the decision is still proposed. If integration is accepted and materially changes architecture or contract boundaries, create an ADR in the canonical `docs/decisions/` location as required by repository governance.
