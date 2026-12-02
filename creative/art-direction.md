# Art Direction Engine

Art Direction is the creative decision layer between research and visual execution.

The canonical order is owned by `core/director.md`. Art Direction operates here:

```text
Design Program (non-trivial)
→ Domain / Research Plan (when needed)
→ Visual Knowledge + Reference Intelligence
→ Visual World
→ Visual Synthesis → Design Hypothesis → Creative Brief
→ Visual Concept(s)
→ Creative Search (when justified)
→ Medium Strategy
→ CDIR
→ Generation Brief → execution
```

## Source of truth

The canonical creative artifacts are:

- `core/design-program.md`
- `creative/synthesis.md`
- `schemas/creative-brief.schema.json`
- `schemas/visual-concept.schema.json`
- `schemas/cdir.schema.json`

Legacy `direction` artifacts remain compatibility bridges only during the staged migration. They are not the v2 source of truth.

## Art-direction responsibilities

Art Direction must establish:

```text
product character
visual thesis
visual metaphor
focal anchor
composition
hierarchy
visual rhythm/density
typography voice
color behavior
shape/surface language
imagery behavior
interaction character
motion intent
spatial intent
signature moment
anti-patterns
```

It must explain the relationship between major choices rather than listing isolated styling adjectives.

## Evidence / inference / hypothesis

Separate:

```text
observed evidence
inference
creative hypothesis
```

Research can support a decision without fully determining it. Creative hypotheses are tested through artifacts.

## Distinctiveness

A concept is not materially distinct when its main difference is only:

```text
color
font
radius
shadow
minor spacing
```

Meaningful alternatives change the way the experience is organized, perceived, or expressed.

## Anti-template gate

Before generation, every non-trivial concept must answer:

1. What would a generic AI solution probably do?
2. What deliberate creative move rejects that default?
3. What signature moment makes the concept recognizable?

A concept that cannot answer all three is not ready for generation.

## No implementation leakage

Art direction must not prescribe:

- React components
- CSS values
- Figma operations
- HTML structure
- provider-specific prompts
- frontend implementation

Implementation implications are derived later during handoff.


## Optional Design Dials

When variance, motion, or density is a material unresolved trade-off, load creative/design-dials.md and bind a validated Design Dials record to the concept. Dials clarify intent; they do not replace art direction, Visual World, or evidence-backed critique, and are omitted when they do not change a decision.
