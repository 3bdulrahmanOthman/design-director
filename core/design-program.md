# Design Program

`Design Program` is the canonical task-level design plan created after intent inference and preflight. It answers **what design problem is being solved, for whom, on what surface, under which constraints, and what quality bar must be met**.

It is not a provider prompt, a design system, or an implementation plan. It is the smallest durable contract that allows downstream creative work to remain grounded in product truth.

## Lifecycle

```text
user intent
  ↓
preflight
  ↓
design program
  ↓
visual knowledge / UX model as needed
  ↓
creative synthesis
```

## Required identity

A valid Design Program records:

```text
schemaVersion
id
task
outputClass
product
audience
primaryJob
surface
platform
constraints
knowns
unknowns
successCriteria
requiredCapabilities
optionalCapabilities
qualityTarget
```


## Canonical Output Class

`outputClass` is defined by `schemas/output-class.schema.json`; do not invent new values locally. The machine-readable task policy is `registries/output-classes.json`. `PRODUCT_GUIDE_SITE` is the canonical class for a professional product/documentation guide experience and is intentionally distinct from `MARKETING_SITE`.

For every non-trivial task, resolve the output class before provider routing. Unknown classes are blocking until the canonical schema and policy registry are updated.

## `outputClass`

The output class controls the downstream contract. Examples include:

```text
PRODUCT_UI
DASHBOARD
MARKETING_SITE
MOBILE_APP
POSTER
THUMBNAIL
EDITORIAL
LOGO
BRAND_SYSTEM
ILLUSTRATION
SVG_GRAPHIC
DIAGRAM
MOTION_GRAPHIC
3D_EXPERIENCE
EXPERIENTIAL_SITE
PRESENTATION
SOCIAL_GRAPHIC
```

Do not force product-UI deliverables onto poster, motion, brand, or 3D tasks.

## Decision rules

- `knowns` contain project truth that should not be re-invented downstream.
- `unknowns` contain only unresolved facts that could change a design decision.
- `requiredCapabilities` are material to the requested outcome.
- `optionalCapabilities` may improve the result but are never silent prerequisites.
- `qualityTarget` describes the bar, not an implementation technique.
- The Design Program must remain provider-neutral.

## Reference-aware tasks

When a user-supplied, project-owned, or otherwise material visual reference exists, resolve `referenceMode` before research or creative synthesis:

```text
PRESERVE | EVOLVE | REINVENT
```

When a reference is used, bind the program to `referenceAnalysisId`. Never silently treat a material identity reference as generic inspiration.

## Existing-system tasks

When the project already contains or documents a design system, bind the program to `systemSourceIntakeId`. The field is optional and is not a lifecycle stage; tasks without an existing system omit it. See `research/system-source-intake.md`.

## Quality gate

A Design Program is ready when the next design decision can be made without guessing the task itself.
