# CP14 — Medium Strategy + Output Class

## Goal

Make output classification and medium selection canonical and enforceable before provider routing or executable generation.

## Scope

- define canonical `outputClass` values in `schemas/output-class.schema.json`
- add `PRODUCT_GUIDE_SITE` as an explanatory/product-guide web class
- define task policy in `registries/output-classes.json`
- define provider-neutral medium selection in `schemas/medium-strategy.schema.json`
- bind CDIR and Generation Request artifacts to `mediumStrategyId`
- persist compact medium strategy state references
- make fidelity target/minimum explicit
- make fallback loss, quality impact, and final-deliverable eligibility explicit
- reject incompatible output-class/medium combinations
- reject degraded/specification-only final-deliverable claims
- add negative fixtures and deterministic contract validation

## Non-goals

Reference fidelity, creative-search diversity, expanded visual research routing, judge calibration, and package-wide semantic QA remain later checkpoints.

## Boundary rule

Providers satisfy an already-selected semantic medium; they do not choose the medium. A fallback may preserve execution only when the selected medium and required fidelity remain intact. `DEGRADED_RENDER` and `SPECIFICATION_ONLY` are not final-deliverable eligible by default.
