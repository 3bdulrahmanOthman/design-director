# Outcome Strategy — Experimental Capability

> **Status: PROPOSED / EXPERIMENTAL — NOT RUNTIME-ACTIVE**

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
| [EVALUATION-PLAN.md](EVALUATION-PLAN.md) | Baseline/candidate protocol, scenarios, scoring, and decision gates |
| [results/](results/) | Observed run records and final recommendation; add only after execution |

## Candidate profiles

1. `MARKET_COMMUNICATION` — product value, decision context, positioning when evidenced, claim-to-proof, trust/objections, and conversion.
2. `PRODUCT_EXPERIENCE` — user jobs, desired outcomes, task success, activation and ongoing value when relevant, and success signals/guardrails.

The profiles are alternatives selected by task context, not two mandatory stages. A task may legitimately activate neither.

## Current decision

No runtime integration is approved. The experiment must first demonstrate measurable improvement over the current Design Director baseline without duplicating existing contracts, fabricating product truth, increasing unnecessary user questioning, or imposing irrelevant strategy work.

## How to work on this experiment

1. Read [SPEC.md](SPEC.md) and [EVALUATION-PLAN.md](EVALUATION-PLAN.md).
2. Map every proposed datum to an existing canonical contract before adding a new field.
3. Run baseline and candidate on equivalent scenario inputs.
4. Record observed outputs, runtime/provider, tool calls, context/resource cost, reviewer evidence, and limitations.
5. Make an explicit `INTEGRATE`, `REVISE`, or `REJECT` recommendation.

Do not create an ADR while the decision is still proposed. If integration is accepted and materially changes architecture or contract boundaries, create an ADR in the canonical `docs/decisions/` location as required by repository governance.
