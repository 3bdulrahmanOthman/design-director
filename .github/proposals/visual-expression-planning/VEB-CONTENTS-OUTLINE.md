# Visual Exploration Board: contents and ordering outline

- Status: DRAFT for maintainer review. Information outline only.
- This is not a mockup and not a visual design. No approved feature-specific mockups exist. The outline starts from issue #29 (section "Visual Exploration Board") and SPEC.md section 10, and uses only the contracts that exist on main. It says what a board contains and in what order. It says nothing about how it looks.
- Nothing here fixes a delivery format. A final format needs his approval (see section 6).
- No board has been built. No rendered artifact exists. All rendered and live evaluation is NOT_RUN.

## 1. What the board is for

A project-scoped place to compare real rendered alternatives for the decisions that could change the result, before the full page is committed. Internal by default. A delivered board is a design and exploration artifact. It is not a production design system, a React component package or a Storybook (issue #29, section 4).

## 2. Reading order (proposed)

The board is read from the decision it supports down to the evidence, not from the largest artifact to the smallest. Every part exists only if the task needs it (section 3).

| # | Part | Answers | Contains | Source records it points to |
|---|---|---|---|---|
| 0 | Cover and decision summary | What was explored, what was chosen, what is still open | Task and program ids, the plan id, the selected direction in one sentence, open limitations | `visual-expression-plan` (id, ambition, limitations), design program |
| 1 | Foundations and style tiles | Does the direction hold when applied to real surfaces | Palette roles, type, grid, spacing, borders, surfaces, elevation and materiality, each applied to project content rather than swatches | visual world, creative brief, selected visual concept, design system when one exists |
| 2 | Composition options for high-impact areas | Which spatial arrangement carries the section's dominant idea | Two or three materially different compositions for the sections where the choice matters (usually the hero and one defining section), each with its reading path | plan `sections[]` (dominantIdea, compositionPattern, readingPath) |
| 3 | Components the task needs | Which units are justified by repetition or shared behavior | Only needed components, relevant variants and states, slots, keyboard and focus notes, responsive change | design system, interaction contract |
| 4 | Patterns | How components combine into a recurring solution | Real patterns on realistic content, not on ideal placeholder data | design system patterns, content entity model |
| 5 | Treatments | Which effects, icon family, illustration and diagram direction fit | Candidates on real project surfaces. Selected and rejected, with reasons | plan `effects[]`, `iconography[]`, asset plan |
| 6 | Styleframes | Does the riskiest region work at high fidelity | High-fidelity frames for the hero and the few regions that carry the most risk, with real content and near-final assets | asset plan, plan acceptance items |
| 7 | Page assembly preview | Does the whole page hold together | Selected section compositions assembled in order, to check rhythm, repetition, hierarchy, transitions and the signature moment | whole-page review inputs, journey and screen map |
| 8 | Decision ledger | Why this and not that | Selected decisions and material rejections only, each tied to a section id | plan `ledger[]` |
| 9 | Content and responsive stress | Does it survive real content and narrow widths | Long and short text, variable counts, missing content, RTL where relevant, narrow and wide viewports | plan `responsive`, content entity model |

Parts 2 and 3 are ordered so that composition comes before components. That departs from the issue's list, which names components before the pattern and composition gallery. See section 6, question 1.

## 3. Which parts a task gets

| Task class | Parts included | Notes |
|---|---|---|
| Simple, one section, no material uncertainty | none | No board. Plan activation is SKIPPED. Scenario VE-07 and VE-N16. |
| One high-impact uncertainty | 0, 1 (one style tile), 6 (one styleframe), 8 | The minimum useful board. |
| Public marketing or launch page | 0, 1, 2, 5, 6, 7, 8 | Components and patterns only if the design system lacks them. |
| Product UI with new components | 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 | Components limited to those the task needs. |
| Broad direction change | all | The full set. |

Part 9 is included whenever the plan states a content or locale risk, not only for product UI.

## 4. Internal and delivered boards

| | Internal board | Delivered board |
|---|---|---|
| Purpose | Settle decisions | Settle decisions and be reviewed or edited by the user |
| Contents | Parts the task needs | The same, trimmed to selected explorations and material alternatives |
| Discarded variants | Not kept | Not kept. Only material rejections, in the ledger |
| Goes into the design package | Selected decisions and evidence | Selected decisions, evidence and the retrieved board artifact |
| Board status in the plan | INTERNAL | DELIVERABLE |
| Required evidence | A retrieved artifact for every part claimed | The same |

If no provider operation can create and retrieve an editable board, the status is BLOCKED and no board is claimed. A specification-only path may stand in, with its fidelity loss recorded.

## 5. Where each part's evidence lives (no new fields)

- Artifact identity and variants: the workbench result's `artifact.artifactId`, `artifact.locator`, `lineage.baseArtifactId` and `lineage.relation`.
- Which variant was chosen: package artifact `status` (SELECTED for the chosen variant, SUPERSEDED or CANDIDATE for the others). There is no REJECTED status. Reasons for rejection are text in the ledger.
- Rendered evidence: inspection session units and the render attestation machinery that already exist.
- Static check: `prototype/validate-bindings.mjs` shows two boards in one workspace separated by lineage root and a selected variant told from a superseded one. That is a fixture. It does not prove lineage works the same across providers.

## 6. Questions for approval before a delivery format is approved

1. Order of parts 2 and 3. The issue lists components, then patterns and compositions. The principle in the same issue is composition first, components second. This outline puts composition options first. Keep that, or follow the issue's list?
2. Reading order. This outline starts with a decision summary and ends with the ledger and stress results. Is a board meant to be read from decisions to evidence, or from foundations up to the page?
3. Style tile and foundations as one part, or two? Issue #29 treats them as one.
4. Whether part 9 (content and responsive stress) is a separate part of the board or notes attached to each part.
5. Whether a delivered board carries the ledger, or the ledger lives only in the design package.
6. How a user who asked for Figma or a design library receives the board, given that the outline names no provider.
7. Whether any approved mockup of the board exists or is coming. If one does, it overrides this outline wherever they differ.

## 7. What this outline does not do

It does not choose a provider, a file format, a screen layout, a naming scheme for frames or any visual treatment. It does not claim any part has been built, rendered or reviewed.
