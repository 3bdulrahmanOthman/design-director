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

**REVISE** (2026-12-04, confidence REDUCED). Sixteen runs from separate sessions and one blind independent-reviewer pass (independence not established, same model family) preferred the candidate in 7 of 8 scenarios, at about 4x the computed cost and with contract violations in its own records. Nothing was rendered. The 2026-12-03 evaluation is superseded: see [results/historical-2026-12-03/](results/historical-2026-12-03/) and its classification. Current evidence: [results/FINAL-REPORT.md](results/FINAL-REPORT.md). No runtime integration is approved, and none of this directory is loaded by the runtime.

### Revision 2026-12-04 (after the first evaluation)

D1 (mixed outcomes: one primary profile plus bounded secondary constraints) and D2 (direction is independent of activation) were approved. The over-activation defect (6 of 8 active candidate records had no recorded activation basis) is treated as significant and corrected in schema v3 by requiring a specific material question. Static validation and fixtures cover all three. The revised candidate was then evaluated separately (22 observed runs, decisions-only blind review, reviewer independence not established): the baseline was preferred in 11 of 11 scenarios, the activation defect was fixed in the observed outputs with one contract finding remaining, and the review did not see the strategy records. The two evaluations are not comparable. The first evaluation's result (candidate preferred in 7 of 8, with its limits) stands as reported and does not prove the revised design.

### Revision 2026-12-04, v4 (after the second evaluation)

The owner's review of the v3 report found a prompt contract problem: Outcome Strategy and the base design work were fused, so `NONE` shrank ordinary design decisions. Version 4 splits them (ARCHITECTURE-DECISIONS.md D4), rewrites the OS3-04 scenario as OS4-04 so its recoverability gap is visible, adds a control scenario (OS4-12), and plans three separate tracks (decision quality, record utility, downstream utility). The v4 candidate and its checks are built; no v4 session has run. Status of each evaluation is kept separate in `results/FINAL-REPORT.md` and EVALUATION-PLAN.md.

## How to work on this experiment

1. Read [SPEC.md](SPEC.md), [ARCHITECTURE-REVIEW.md](ARCHITECTURE-REVIEW.md), and [EVALUATION-PLAN.md](EVALUATION-PLAN.md).
2. Run `node validate.mjs` from this directory for the static contract checks.
3. Regenerate scenarios, fixtures, or run records with the scripts in `evals/` when the contract changes; they are deterministic.
4. Map every proposed datum to an existing canonical contract before adding a new field.
5. Run baseline and candidate on equivalent scenario inputs.
6. Record observed outputs, runtime/provider, tool calls, context/resource cost, reviewer evidence, and limitations.
7. Make an explicit `INTEGRATE`, `REVISE`, or `REJECT` recommendation.

Do not create an ADR while the decision is still proposed. If integration is accepted and materially changes architecture or contract boundaries, create an ADR in the canonical `docs/decisions/` location as required by repository governance.

### v4 results (evaluation 3)
Tracks A (decisions only), B (records only) and C (downstream plans) are separate results in `results/FINAL-REPORT.md` (Evaluation 3). Per-scenario scorecards are in `results/scorecards-v4/`, the computed summary in `results/SUMMARY-v4.json` (built by `measure/gen-scorecards-v4.py`), and the raw reviewer and execution outputs, A/B mappings and packs as sent in `results/review-v4/`. Recommendation: REVISE, confidence REDUCED. CI ran and passed on this branch (runs #65, #66).

### v5 (contract and design only, nothing run)
v5 is a separate evaluation in `v5/`: Part A and Part B as separate fresh sessions, a deterministic apply step, required change provenance, null statements for UNKNOWN, a direct invention track and a redesigned downstream test. Read `v5/PROTOCOL.md` and `v5/CONTRADICTIONS.md`; run `node v5/validate-v5.mjs` (also run by `validate.mjs`). v1-v4 files, results and the REVISE decision are unchanged. The static validator checks that the v5 files agree with each other; it is not evidence about the strategy. No v5 session has run.
