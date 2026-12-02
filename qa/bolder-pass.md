# Bolder Pass and Anti-Slop

A conservative result can satisfy every contract and still be indistinct. The remedy
is contextual amplification, not hardcoded style bans. This contract turns the
anti-pattern list into a decision and bounds the amplification that follows from it.

## Source of truth

Canonical artifact:

```text
schemas/bolder-pass.schema.json
```

Enforcement:

```text
scripts/validate-bolder-pass.mjs
```

## The contextual anti-slop check

Inspect the subject artifact against the canonical pattern vocabulary in
`registries/anti-patterns.json` (guided by `qa/anti-patterns.md`). This is a
contextual check, not a blacklist: no technique — gradients, cards, glass, large
type, imagery — is banned outright. Each detected pattern is a finding with a
disposition:

```text
JUSTIFIED     the context legitimizes the pattern; the justification names the
              concrete reason (semantic role, brief requirement, subject matter)
UNJUSTIFIED   the pattern is present and nothing in the context legitimizes it
```

A finding without evidence is not a finding; a `JUSTIFIED` label without a real
justification (20 characters minimum of concrete reasoning) is rejected. Findings
may only reference pattern ids that exist in the registry — the record never
defines a private pattern vocabulary.

## Classification

```text
SAFE          no unjustified generic pattern remains; the result is distinct
GENERIC       an unjustified generic pattern is present
FORGETTABLE   nothing specifically sloppy, but the result is safe and indistinct
```

Classification is consistent with the findings: `SAFE` with an `UNJUSTIFIED`
finding is blocked; `GENERIC` with no recorded finding is blocked. The
classification note must be grounded prose, never placeholder text.

## The Bolder Pass

When the result is `SAFE`, `GENERIC`, or `FORGETTABLE` — that is, every classified
result — run exactly one bounded Bolder Pass. The bound is the contract:

- amplify **1–2 meaningful axes** selected from the Visual World
  (`creative/visual-world.md`, `schemas/visual-world.schema.json`): the world's
  language axes — material, spatial grammar, typographic voice, palette roles,
  surface behavior, depth, imagery, diagram, motion, and the signature mechanism;
- each axis amplification states a **concrete mechanism** with evidence, not
  escalation vocabulary: "make it bolder, more dramatic, make it pop" is blocked;
  intensity words pass only when they ride on a real mechanism;
- the pass **respects identity anchors** (referenced by label — the pass never
  redefines or overwrites the reference identity), **UX and accessibility**, and
  **production constraints** — each recorded as a checked note with evidence;
- identity anchors, anti-goals, and the subject matter itself are never
  amplifiable axes: they are constraints the pass operates within.

The Bolder Pass is not "make it more dramatic". It is one deliberate, subject-
grounded move on the smallest set of axes that changes how the result is
remembered.

## Evidence boundary (fail closed)

A record without `evidenceRefs` is not usable. A Bolder/Anti-Slop declaration is
never proof of visual success on its own: finish semantics stay owned by the Craft
Floor (`schemas/craft-review.schema.json`), composition evidence by the North-Star
composition record (`schemas/visual-comp.schema.json`), and rendered proof by the
render-attestation machinery. This record carries no finish or eligibility claim
and no numeric score of any kind.

## Relationship to existing contracts (non-duplication)

The Bolder Pass and Anti-Slop layer does not replace or overwrite any existing
contract:

- `registries/anti-patterns.json` and `qa/anti-patterns.md` remain the canonical
  pattern vocabulary; this contract consumes and extends them, never forks them;
- the Visual World (`schemas/visual-world.schema.json`) remains the owner of the
  axes; the pass amplifies within the established world, it never re-decides the
  world thesis, the subject matter, or the identity anchors;
- the Craft Floor owns the per-dimension finish floor; the quality rubric
  (`qa/quality-rubric.md`) keeps severity grading; multi-lens evaluation keeps
  the lenses;
- the asset plan and medium strategy keep their own decision fields.

## No implementation leakage

The Bolder Pass states design intent and mechanisms in medium-neutral terms. It
must not prescribe React components, CSS values, Figma operations, HTML structure,
provider-specific prompts, or frontend implementation. Implementation implications
are derived later during handoff.

## No score worship

Distinctiveness is recorded as a classification plus findings plus bounded moves —
never as one opaque universal score.
