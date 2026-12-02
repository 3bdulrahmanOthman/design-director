# Visual World

The Visual World is the subject-grounded creative-world layer between the Design Program and the Creative Brief. It describes the territory the design inhabits — subject matter, metaphor, materiality, space, type, palette roles, surface, depth, imagery, diagram, motion, signature mechanism, novelty intent, identity anchors, and anti-goals — so that downstream creative artifacts inherit a specific world instead of a stack of styling adjectives.

## Source of truth

Canonical artifact:

```text
schemas/visual-world.schema.json
```

Enforcement:

```text
scripts/validate-visual-world.mjs
```

## What each field means

```text
worldThesis                the specific, subject-grounded proposition that explains why the world looks and behaves as it does
subjectMatter              what the design is actually about: the real subject, content, and audience context
physicalOrCulturalMetaphor the physical or cultural analogy that organizes the world (e.g. a tasting lab, an archive, a workshop floor)
materialLanguage           the materials and finishes the world is made of, in medium-neutral terms
spatialGrammar             how space is organized: columns, stacks, grids, layering, reading order
typographicVoice           how type speaks: classification, contrast, numerals, density, case
paletteRoles               what each color is for, not just which colors exist
surfaceBehavior            how surfaces behave: matte/gloss, texture, weight, how light sits on them
depthModel                 how depth is created (stacking, layering, shadow, perspective) and what is flat
imageryLanguage            how photography/illustration is made and treated
diagramLanguage            how data, diagrams, and annotations are drawn
motionLanguage             how the world moves: transitions, tempo, interruptibility, reduced-motion behavior
signatureMechanism         the repeatable mechanism that generates recognizable signature moments (distinct from any single concept's signatureMoment)
noveltyIntent              what this world deliberately does differently from the generic default, and why
identityAnchors            identity anchors inherited from the active reference identity contract (labels/ids, not new fidelity semantics)
antiGoals                  what this world refuses to be, regardless of how competent an execution would be
```

## Relationship to existing contracts (non-duplication)

The Visual World is a creative-world layer. It does not replace or overwrite any existing contract:

- `schemas/visual-concept.schema.json` and `schemas/creative-brief.schema.json` remain the owners of `visualThesis`, `visualMetaphor`, `signatureMoment`, and `antiPatterns`. The world record deliberately uses different field names — `worldThesis`, `physicalOrCulturalMetaphor`, `signatureMechanism`, `antiGoals` — because they operate at a different altitude: the world is context; the brief and concepts are decisions. The Visual Concept chain must stay consistent with the active world, but the world never re-states or re-decides the concept-level fields.
- The reference identity contract (`schemas/reference-analysis.schema.json`, `schemas/reference-fidelity.schema.json`) is untouched. `identityAnchors` in a world record only names anchors defined by that contract; it never redefines fidelity semantics, and it does not overwrite the reference identity.
- The world is not a medium strategy, a generation request, or a provider prompt. It contains no implementation code.

## Shallow worlds are invalid

A world that contains only generic qualities — `dark + modern + premium`, `clean minimal elegant` — without a concrete subject, method, and grammar is not a visual world and must not reach the Creative Brief. `scripts/validate-visual-world.mjs` rejects:

- a `worldThesis` made of generic aesthetic adjectives rather than a subject-grounded proposition;
- a `subjectMatter` that names no concrete subject;
- a thesis that is not grounded in the world's own concrete fields (subject, material, spatial grammar, typographic voice);
- a world whose combined vocabulary is too thin to describe a specific territory.

## Evidence boundary (fail closed)

A world record without `evidenceRefs` is not usable for creative downstream work. The world must be attributable to observed evidence, inference, or explicitly recorded creative hypothesis, in the same evidence discipline as the rest of art direction. `scripts/validate-visual-world.mjs` fails closed when the evidence references are absent.

## Workflow position

```text
Design Program → Visual Knowledge / Reference Intelligence → Visual World → Visual Synthesis → Design Hypothesis → Creative Brief → Visual Concept(s) → Creative Search (when justified) → Medium Strategy → CDIR
```

The Visual World is created for non-trivial visual work after relevant Visual Knowledge / Reference Intelligence and before Visual Synthesis and the Creative Brief and is loaded on demand only, like every other module in the progressive disclosure map.

## No implementation leakage

The Visual World must not prescribe React components, CSS values, Figma operations, HTML structure, provider-specific prompts, or frontend implementation. Implementation implications are derived later during handoff.
