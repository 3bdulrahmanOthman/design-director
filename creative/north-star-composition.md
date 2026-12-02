# North-Star Composition

The North-Star composition is the canonical, high-fidelity artifact contract for the intended visual experience: `schemas/visual-comp.schema.json`, enforced by `scripts/validate-visual-comp.mjs` (suite row `visual-comp-contract`).

## When a North-Star composition is required

A concept board is enough while the work is exploratory. When the triggering medium strategy demands fidelity beyond an abstract concept board — `targetFidelity` `PROTOTYPE`, `NATIVE_EDITABLE`, or `PRODUCTION_READY` — the output class demands visual confidence, and a `NORTH_STAR_COMPOSITION` record is required. The record carries a `mediumStrategySnapshot` (`outputClass` + `targetFidelity`) as the trigger reference; the medium strategy itself (`schemas/medium-strategy.schema.json`) keeps ownership of fidelity and fallback semantics. This record does not replace or overwrite the medium-strategy, asset-plan, visual-world, or visual-concept contracts.

## Concept evidence vs high-fidelity composition evidence

These are different evidence classes and cannot be swapped:

- `fidelityIntent: CONCEPT_BOARD` with `evidenceClass: CONCEPT_EVIDENCE` — directional evidence: palette, mood, metaphor. Legitimate for exploration.
- `fidelityIntent: NORTH_STAR_COMPOSITION` with `evidenceClass: HIGH_FIDELITY_COMPOSITION` — evidence of the intended visual experience.

A North-Star composition is not a moodboard and not an SVG poster. A concept board may remain vague; a North-Star composition may not.

## Required content of a NORTH_STAR_COMPOSITION

- `targetViewports` — the actual target viewport(s) with real width/height and a label.
- `contentVolume` — realistic content volume (`realContent: true`); placeholder lexicon (lorem ipsum, dummy text, TBD, sample text) anywhere in the composition prose is blocked.
- `typography` — actual or final-intended typography (`FINAL_INTENDED`); `PLACEHOLDER` status is a promotion path, never the composition.
- `spacingGeometry` — real spacing and component geometry (`REAL`).
- `imagery` — final-intended imagery/assets (`FINAL_INTENDED`), referencing the owning asset plan (`assetPlanId`) when the imagery comes from one.
- `focalHierarchy` — what the eye reaches first, second, third.
- `sectionTransitions` — how sections hand over to each other.
- `responsiveIntent` — required whenever more than one target viewport is declared; `NOT_APPLICABLE` is allowed only with a note on a single fixed viewport.

## Rendered-evidence boundary

Rendering itself is host-bound: this gate never fabricates, re-runs, or judges pixels. What the contract enforces is the evidence boundary:

- `compositionEligibility: FINAL_ELIGIBLE` requires at least one `renderedEvidence` entry carrying `renderedRef`, `renderedSha256`, `inspectionSessionRef`, and an `attestation` object that validates against `schemas/render-attestation.schema.json` (the canonical render-attestation machinery).
- The attestation's `renderedSha256` must match the entry's `renderedSha256`, and the attestation's render viewport must equal one of the composition's `targetViewports` — rendered evidence is bound to this composition, not to any render.
- Evidence is fail closed: a composition record without `evidenceRefs`, or a final-eligibility claim without rendered evidence, is rejected. Semantic/aesthetic quality is not proven by this gate — it remains owned by critique lenses, rendered-evidence inspection, and package review.

## No implementation leakage

The composition record describes the intended visual experience. It does not contain implementation code, provider commands, or tool payloads. Provider choice stays with the broker; no provider, model, or tool name is part of this contract.
