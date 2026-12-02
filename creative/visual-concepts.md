# Visual Concepts

A Visual Concept is a concrete creative hypothesis derived from the Creative Brief.

It is more specific than a thesis but remains provider-neutral and pre-implementation.

## Canonical artifact

`schemas/visual-concept.schema.json`

## A concept must define

```text
concept
visual thesis
visual metaphor
focal anchor
composition
hierarchy
visual language
shape/surface language
typography voice
color behavior
imagery behavior
interaction character
motion intent
spatial intent
signature moment
anti-patterns
rationale
```

## Concept diversity

When multiple concepts are justified, each pair must differ on at least three structured axes, including at least one primary axis (composition, visual metaphor, hierarchy, imagery, or spatial).

Valid axes include:

```text
composition
visual metaphor
hierarchy
density
typography voice
imagery behavior
interaction character
motion character
spatial strategy
signature
medium direction
```

The following do **not** count as meaningful diversity on their own:

```text
color swap
font swap
radius change
shadow change
icon change
minor spacing change
```

## Anti-generic test

For each concept, record:

1. the likely generic AI/default solution
2. the deliberate move that avoids it
3. the single signature moment that makes the concept recognizable

If those cannot be answered, the concept is not ready.

## Concept comparison

Do not pick a concept because it is “prettier”. Compare against:

- product fit
- message clarity
- visual distinctiveness
- compositional strength
- evidence/reference fit
- UX consequences when relevant
- production implications

The formal scoring/evaluation engine is introduced later; CP4 defines the decision vocabulary, not the final judge.

## Provider independence

A Visual Concept must never contain:

- a provider-specific prompt
- Figma operations
- HTML/CSS instructions
- framework code

It may describe a medium intent, but the actual provider/renderer is selected downstream.


## Optional Design Dials

A concept may bind designDials using schemas/design-dials.schema.json. Use the three axes only when they clarify a material choice or user preference. Dials do not count as Creative Search diversity by themselves and cannot override product, accessibility, platform, or user constraints. See creative/design-dials.md.
