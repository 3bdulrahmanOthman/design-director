# Medium Strategy

Medium Strategy is the canonical decision between a task's `outputClass` and the visual medium used to express it. It is provider-neutral and must be selected before provider routing or executable generation.

Canonical schema: `schemas/medium-strategy.schema.json`.
Canonical output classes: `schemas/output-class.schema.json` with task policy in `registries/output-classes.json`.

## Sequence

```text
Design Program
    ↓
outputClass
    ↓
Output-Class Policy
    ↓
Medium Strategy
    ↓
required fidelity
    ↓
capability requirements
    ↓
exact provider operation
```

The provider never chooses the medium. A provider may satisfy a selected medium; it may not silently replace it with a different modality.

## Output Class

`outputClass` names the requested deliverable family. It is not a provider, not a file format, and not a visual style.

The current canonical classes include `PRODUCT_GUIDE_SITE`, which is distinct from `MARKETING_SITE`: a guide site is allowed to optimize for explanation, information architecture, product education, and editorial narrative rather than conversion-first presentation.

## Medium

The current provider-neutral media are:

```text
WEB_EXPERIENCE
EDITORIAL_WEB_EXPERIENCE
CANVAS_UI
EDITORIAL_COMPOSITION
RASTER_ARTIFACT
VECTOR_ARTIFACT
DIAGRAM_CANVAS
MOTION_TIMELINE
THREE_D_SCENE
PROCEDURAL_SYSTEM
PRESENTATION_LAYOUT
SPECIFICATION_ONLY
DEGRADED_RENDER
```

Use the simplest medium that can credibly express the objective. `SPECIFICATION_ONLY` is a deliberate outcome when executable visual production is unavailable or not required; it is not evidence of a generated artifact.

## Fidelity

Fidelity is explicit:

```text
SPECIFICATION
CONCEPT
PROTOTYPE
NATIVE_EDITABLE
PRODUCTION_READY
```

`targetFidelity` states the requested outcome. `minimumFidelity` states the lowest acceptable outcome for this task. A strategy must never claim a lower target than its minimum.

## Capability fit

The strategy records `requiredCapabilities` and `optionalCapabilities`. These are semantic capabilities, not provider names. Provider routing happens only after the medium decision.

For product and guide websites, a typical strategy is:

```text
WEB_EXPERIENCE
→ visual_artifact_generation
→ visual_inspection
→ optional visual_workbench / browser_recon / typography_research
```

For logos:

```text
VECTOR_ARTIFACT
→ vector_artifact_generation
→ visual_inspection
```

For motion:

```text
MOTION_TIMELINE
→ motion_artifact_generation
→ visual_inspection
```

For 3D:

```text
THREE_D_SCENE
→ 3d_artifact_generation
→ visual_inspection
```

## Fallback contract

Fallback is part of the medium decision, not an implementation afterthought.

Every fallback declares:

```yaml
mode:
preservedIntent:
lostCapabilities:
qualityImpact:
finalDeliverableEligible:
```

Rules:

- `EXACT_ALTERNATE_PROVIDER` and `EXACT_ALTERNATE_INTERFACE` may remain final-deliverable eligible when the exact medium and fidelity are preserved.
- `DEGRADED_RENDER` is not final-deliverable eligible by default.
- `SPECIFICATION_ONLY` is never final-deliverable eligible.
- a fallback must state what intent remains and what capability was lost.
- a lower-fidelity result must never be presented as equivalent to the requested final medium.

## State binding

After medium selection, durable state may carry only compact references:

```text
mediumStrategyId
mediumStrategyStatus
medium
targetFidelity
minimumFidelity
finalDeliverableEligible
```

The state values must match the referenced canonical Medium Strategy and the active Design Program's `outputClass`.

## Completion rule

A medium strategy is `READY` only when the selected medium is allowed for the output class, its fidelity contract is coherent, and its fallback semantics are explicit.

`READY` does not mean an artifact exists. Artifact evidence remains the responsibility of the generation/inspection contracts.
