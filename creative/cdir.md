# Creative Design Intermediate Representation (CDIR)

CDIR is the canonical provider-neutral representation between **design reasoning** and **visual execution**.

It exists so the Design Director can reason once and then route the same design decision to Figma, Stitch, a visual canvas, an image/artifact generator, SVG/procedural rendering, motion tooling, or a 3D environment without rewriting the design logic around a provider.

## Boundary

```text
Design Program
  ↓
Visual Knowledge + Reference Intelligence
  ↓
Visual World
  ↓
Visual Synthesis → Design Hypothesis → Creative Brief
  ↓
Visual Concept(s)
  ↓
Creative Search (when justified)
  ↓
Medium Strategy
  ↓
CDIR
  ↓
Generation Brief
  ↓
provider compiler / capability operation
  ↓
artifact
```

CDIR is **semantic**, not CSS, HTML, Figma API calls, or an image prompt.

## Required concepts

A valid CDIR records:

```text
schemaVersion
id
designProgramId
outputClass
visualThesis
composition
hierarchy
elements
visualGrammar
assets
interaction
motion
spatial
responsive
accessibility
performance
references
constraints
fallback
```

## Element model

Elements describe meaningful visual objects and their relationships, not framework components. Each element may include:

```text
id
role
kind
content
position
scale
visualTreatment
relationship
assetRef
interactionRef
motionRef
```

The representation intentionally allows `position`, `scale`, and treatment to remain qualitative or parameterized; it must not collapse into implementation-specific pixel rules prematurely.

## Composition model

Composition should capture the major spatial idea first:

```text
focalAnchor
readingOrder
primaryAxis
balance
depth
density
negativeSpace
majorZones
```

## Medium neutrality

CDIR can describe multiple mediums in one experience:

```text
2D UI
SVG
procedural visual
image
motion
3D
interactive canvas
```

The `outputClass` and the canonical `mediumStrategyId` determine which subset is active. A CDIR must not bypass Medium Strategy or introduce a provider-specific medium.

## Medium binding

Every executable CDIR carries `mediumStrategyId` and must resolve it to a `READY` Medium Strategy whose `outputClass` matches the CDIR.

## Fallback

Every material creative artifact must have an explicit fallback or an explicit `NONE` decision. The fallback must preserve the design intent rather than silently downgrade to generic HTML.

## Source of truth

CDIR is derived from approved/active design reasoning. It does not replace the Design Program or final Design Package.
