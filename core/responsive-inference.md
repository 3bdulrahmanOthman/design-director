# Responsive Inference — Task Mode Contract

Canonical artifact: `schemas/responsive-inference.schema.json`. Gate: `scripts/validate-responsive-inference.mjs` (fail closed; any structural or policy failure blocks).

## Why two task modes exist

Exact reconstruction and design inference are different tasks with different validity rules. Literal coordinate matching is valid for reconstruction because reproduction is the task (benchmark B1). Deriving reusable design rules from references is inference, and a trace that reproduces coordinates without understanding the rules that generated them is not inference (benchmark B2 consumes these rules).

Resolve the task mode when the task touches reference reproduction or responsive behavior, alongside — never instead of — the task class in `core/task-classification.md`. The class (`TRIVIAL`…`EXPLORATORY`) bounds workflow depth; the mode bounds what counts as valid evidence.

## RECONSTRUCTION

The declared reference geometry is the target. Literal coordinate matching is the correct method here. The record declares `referenceViewport` plus a grounded `reconstructionTarget` (the geometry being reproduced, with evidence). Evidence fails closed: a reconstruction target without evidence is blocked.

### Reference capture size is not a delivery size

A reference screenshot's pixel dimensions are the captured viewport, never the product's maximum size. A 1200×900 capture does not mean the shipped UI is 1200×900, and a 1440×900 anchor does not cap FHD/QHD delivery.

`RECONSTRUCTION` permits literal coordinate matching only at the declared reference anchor. When the task targets screens beyond that anchor, declare `deliveryScope: MULTI_SCREEN` and a `deliveryViewports` matrix containing the reference anchor, at least one delivery viewport wider than `referenceViewport.width`, and at least one mobile viewport (≤480 wide). A multi-screen record must also carry all nine `inferredRules` categories.

Use a fluid width capped by `max-width` (or a documented fluid maximum), centered with auto margins; do not upscale a fixed reference layout to fill a larger screen. Define container behavior, sidebar/detail clamps, grid reflow, type/spacing scale, and breakpoint hypotheses. Let margins, whitespace, and grid behavior absorb extra width; keep body text to a readable measure. `REFERENCE_GEOMETRY_ONLY` is valid only for a fidelity exercise that intentionally stops at the reference geometry.

Note on 4K: a 3840×2160 display is usually a 1920×1080 CSS viewport at 200% scale. Design and test in CSS pixels, verify device-pixel-ratio 2, and cap the shell rather than targeting 3840 CSS pixels.

Test a 200% zoom/short-height proxy as well (for example 1280×720 CSS for a 2560×1440 delivery, or 960×540 for 1920×1080). At short heights the shell must reflow or scroll, and fixed overlays such as docks or bars must clear content rather than cover it; hidden or covered content is a failure.

## DESIGN_INFERENCE

The record declares `referenceViewport` and records transformation rules in all nine categories, exactly once each:

```text
container-behavior          container/max-width behavior
grid-layout                 grid/flex relationships
type-scale                  type scale and line-height relationships
spacing-scale               spacing scale
breakpoint-hypotheses       breakpoint hypotheses
image-behavior              image cropping/scaling behavior
navigation-transformation   navigation transformation
card-list-transformation    card/list transformation
mobile-hierarchy            mobile hierarchy changes
```

Every rule states a concrete transformation with cited evidence and a status:

- `HYPOTHESIS` — plausible from the evidence recorded so far.
- `VERIFIED` — confirmed against **multiple viewport evidence points**: a rule may only be marked `VERIFIED` when the record carries viewport evidence points at two or more distinct widths, each grounded with its own evidence. This is the hypothesis boundary of the contract, and it fails closed.

## The critical invariant: no proportional-scale traces

A design-inference record that simply copies one reference width and scales every coordinate proportionally is flagged and blocked. If the recorded rule statements express pure proportional-scale vocabulary ("scales by the width ratio", "proportionally", "uniform scale factor") and no statement carries structural transformation content (breakpoints, wrapping, reflow, collapse, single-column stacks, navigation switching, image cropping, hierarchy changes), the artifact is a scaled trace of one reference — not inference — and the gate blocks it regardless of how many viewports the record lists.

## Evidence boundary

- Record-level, rule-level, viewport-point-level, and reconstruction-target evidence are all fail closed: empty evidence blocks.
- Viewport evidence points record observed widths with grounded notes; a `VERIFIED` rule needs points at ≥2 distinct widths.
- Placeholder filler in any statement is blocked; findings must be grounded.
- No score: rules carry statuses and evidence, never a numeric confidence score.
- Verification evidence is observation evidence (references, captures, measurements). Rendered-evidence attestation machinery stays owned by the finish/composition contracts (PHASE-05/06/08); this contract does not make finish or eligibility claims.

## Boundaries

This contract does not replace or overwrite `qa/responsive.md` (which remains the QA stress checklist for evaluating responsive output, including its `NOT_APPLICABLE` scope-marking for non-responsive outputs), the composition record's `responsiveIntent` field (composition evidence, PHASE-05), the reference identity/territory contracts (PHASE-02), or the task class vocabulary. B2 benchmark runs consume DESIGN_INFERENCE records; B1 reconstruction runs consume RECONSTRUCTION records — neither benchmark is executed by this gate.

No implementation leakage: the record describes design rules, never code, framework, or provider specifics. No provider or model is assumed; viewport observations come from whatever evidence the host can actually produce, recorded as observed.
