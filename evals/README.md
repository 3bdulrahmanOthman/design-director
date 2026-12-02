# Evaluation Protocol

The package has two kinds of tests:

1. **Static contract tests** — package structure, metadata, manifests, and invariants.
2. **Behavioral eval scenarios** — runtime experiments that must be executed by a capable agent/runtime.

A behavioral scenario is not considered passed because a markdown file exists. Record the actual tool calls, provider states, context/action cost, produced artifacts, and visual/UX evidence.

## Minimum benchmark dimensions

- quality
- distinctiveness
- product fit
- evidence quality
- tool calls
- research actions
- screenshots
- context usage
- refinement rounds
- human interventions
- recovery correctness

## CP10 Benchmark Protocol

CP10 separates **benchmark readiness** from **live quality proof**.

The fixed suite compares a `baseline-v1` arm with a `candidate-v2` arm using the same task input and project truth. Subjective dimensions use blind pairwise review; resource measurements are recorded independently.

A static package may only report:

`contractReadiness = VERIFIED`

It must report:

`qualityMeasurement = NOT_RUN`

until a target-runtime execution has produced actual rendered artifacts, provider evidence, resource counters, and (where applicable) human pairwise review.

The benchmark intentionally includes UI, marketing sites, poster, thumbnail, logo/vector, SVG/procedural, motion, 3D and stress cases so that success cannot be achieved by optimizing one frontend archetype.

## CP11 Stress Protocol

CP11 is a separate evaluation-only stress layer. It covers provider failure, evidence freshness/conflict, malformed input, missing assets, RTL/localization, long sessions, concurrency, budget exhaustion, and artifact safety. Offline packages may validate the contracts and scenario fixtures, but must report target-runtime stress execution as `NOT_RUN` until observed evidence exists.
