# Reference Intelligence

Reference Intelligence is the canonical reasoning layer for reference-aware design. It sits after evidence selection/decomposition and before creative synthesis.

## Contract

```text
reference evidence
→ reference analysis
→ identity anchors
→ KEEP / DEVELOP / REJECT / INVENT
→ creative synthesis
→ actual artifact
→ fidelity assessment
```

The canonical machine records are:

- `schemas/reference-analysis.schema.json`
- `schemas/reference-fidelity.schema.json`

## Modes

`PRESERVE`, `EVOLVE`, and `REINVENT` are explicit task decisions. Do not silently switch modes because a provider is unavailable or because a generated result is visually attractive.

## Identity sensitivity

Use `LOW`, `MATERIAL`, or `IDENTITY_DEFINING`. Identity-defining references receive the strongest fidelity treatment and may require a human gate for material change.

## Anchor model

Anchors should be concrete enough to assess against an artifact. Good anchors describe relationships or signatures that can be observed; weak anchors are vague adjectives such as "premium" or "modern".

## Fidelity is downstream evidence

Reference analysis does not prove fidelity. Fidelity is a separate assessment of the actual concept, artifact, or package. Do not mark `PASS` when the subject is unavailable or when material visual evidence is missing.

## Rendered fidelity evidence

For a visual reference on an EVOLVE or PRESERVE task, the fidelity record must rest on rendered evidence, not prose:

- extract the CORE identity anchors and resolve `KEEP / DEVELOP / REJECT / INVENT` for each;
- bind each `IDENTITY_DEFINING` anchor assessment (`MATCH`, `ACCEPTED_EVOLUTION`) to a rendered-evidence item (`kind: "rendered"`) that carries the rendered artifact ref, its SHA-256, and the inspection session that observed it;
- material identity drift must be visible and proven the same way; `textual` items may supplement but never substitute;
- fidelity without rendered evidence is invalid and is blocked by `scripts/validate-runtime-artifact.mjs` (semantic rule `fidelity:no-rendered-evidence` / `fidelity:identity-anchor-without-rendered-evidence`) and by the CP15 harness.

## Identity vs creative territory

Identity is not territory. The identity anchors constrain what must remain recognizably related to the reference; the creative territory records where original exploration is allowed. A reference must never become the full design solution.

Both halves live in `schemas/reference-analysis.schema.json` as clearly separated fields of one analysis — never as duplicate surfaces:

```text
IDENTITY (existing anchor model)
- preserved traits            → identity anchors with treatment KEEP
- protected relationships     → CORE anchors + PRESERVE/EVOLVE continuity rules
- material anchors            → MATERIAL importance + gate requirements
- typography/brand anchors    → typography, brand-mark, material dimensions

TERRITORY (creativeTerritory object)
- permitted exploration space → permittedExplorationSpace
- novel metaphors             → novelMetaphors
- alternate spatial grammars  → alternateSpatialGrammars
- imagery/material directions → imageryMaterialDirections
- signature opportunities     → signatureOpportunities
```

Rules enforced by `scripts/validate-cp15-reference-intelligence.mjs`:

- every analysis, in every mode (`PRESERVE`, `EVOLVE`, `REINVENT`), must record a `creativeTerritory` — identity constraints must never erase creative territory freedom;
- territory evidence is fail-closed: an empty `evidenceRefs` blocks the analysis;
- the territory must add exploration space beyond the identity surface. A territory whose vocabulary only restates the identity anchors, keep/develop lists, and rationales is the reference-as-full-design-solution failure and is BLOCKED;
- the Visual World layer (`creative/visual-world.md`) inherits territory context; it never re-decides identity semantics and never re-owns `creativeTerritory`;
- `schemas/reference-fidelity.schema.json` may record `territoryConformance` for the actual subject. An `EVOLVE` subject with `overallStatus: "PASS"` must record conformance with evidence — identity fidelity alone does not prove the non-identity territory actually moved. Territory ownership stays with the analysis; fidelity only assesses conformance.

`EVOLVE` must be able to preserve identity while changing non-identity territory: core anchors stay `KEEP`/`DEVELOP` while the territory names metaphors, spatial grammars, imagery directions, and signature opportunities the reference itself does not contain.

## Multi-reference analysis workflow

When the user supplies several images, URLs, screenshots, or existing pages, do not collapse them into one moodboard impression. Treat each reference as a separate evidence source and assign it a decision role before synthesis.

For each source:
1. Confirm the source is actually accessible and inspectable; record source type and provenance.
2. Identify the requested role: identity, composition, navigation, typography, imagery, interaction, motion, spatial/material language, content hierarchy, or responsive behavior.
3. Decompose observable regions/states rather than describing the whole source with adjectives.
4. Separate direct observation from interpretation and portable principle; record context limits and any uncertainty.
5. Record what must remain recognizable, what may evolve, what must not be copied, and where original invention is expected.
6. Compare references by role. Prefer the strongest evidence for each question; do not let one visually attractive source dominate unrelated decisions.

A reference board is a synthesis tool, not a list of links. Each entry must say what signal is being transferred, the rule for applying it to this product, and what is explicitly not being copied. Combine complementary signals into a new project-specific direction; do not reproduce a reference page section-for-section.

## Inspiration vs implementation evidence

A screenshot may support visual composition and hierarchy analysis, but it cannot prove interaction behavior, responsive reflow, keyboard accessibility, loading states, or runtime performance. A live website can support those claims only when the host actually inspected the relevant route, viewport, and interaction. Route such validation through `research/site-review.md`; do not infer browser evidence from a URL or source title.

When a user provides a design they like, treat it as the primary creative input. Search externally only for unanswered material questions, not to replace the user's taste with trendier examples. If the user chooses an original direction, use Design Director's own Visual World and synthesis process without manufacturing reference evidence.

## Research economy

Only analyze dimensions that can materially influence the design. However, a user-provided identity reference on an identity-sensitive task must trigger reference-mode resolution before research is declared unnecessary.
