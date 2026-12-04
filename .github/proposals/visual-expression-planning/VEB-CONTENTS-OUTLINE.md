# Visual Exploration Board: contents and ordering outline

- Status: information architecture approved by the maintainer on Dec 4 (see section 6), with the changes applied here. Information outline only.
- This is not a mockup and not a visual design. No approved feature-specific mockups exist. The outline starts from issue #29 (section "Visual Exploration Board") and SPEC.md section 10, and uses only the contracts that exist on main. It says what a board contains and in what order. It says nothing about how it looks.
- The delivery-format policy is in section 4. No board is built until the experience is designed after the remaining evaluation outputs are approved.
- No board has been built. No rendered artifact exists. All rendered and live evaluation is NOT_RUN.

## 1. What the board is for

A project-scoped place to compare real rendered alternatives for the decisions that could change the result, before the full page is committed. Internal by default. A delivered board is a design and exploration artifact. It is not a production design system, a React component package or a Storybook (issue #29, section 4).

## 2. Reading order (approved)

The board is read decision first: what was chosen and what was rejected, then the evidence. The summary links to evidence. It does not repeat every detail. Page composition and space are defined first, then the components those compositions need. Every part exists only if the task needs it (section 3).

| # | Part | Answers | Contains | Source records it points to |
|---|---|---|---|---|
| 0 | Cover and decision summary | What was explored, what was chosen, what is still open | Task and program ids, the plan id, the selected direction in one sentence, open limitations, internal links to the parts below | `visual-expression-plan` (id, ambition, limitations), design program |
| 1 | Decision ledger | What was chosen, what was rejected and why | A derived short version: selected decisions and material rejections only, each tied to a section id and linked to the part that shows the evidence | plan `ledger[]` (the approved original stays in the plan and the design package) |
| 2 | Foundations and style tiles | Does the direction hold when applied to real surfaces | One part with two internal sections. 2a Definition: palette roles, type, grid, spacing, borders, surfaces, elevation and materiality. 2b Application: the same foundations applied to real project content, not swatches | visual world, creative brief, selected visual concept, design system when one exists |
| 3 | Composition options for high-impact areas | Which spatial arrangement carries the section's dominant idea | Two or three materially different compositions for the sections where the choice matters (usually the hero and one defining section), each with its reading path | plan `sections[]` (dominantIdea, compositionPattern, readingPath) |
| 4 | Components the task needs | Which units those compositions justify by repetition or shared behavior | Only needed components, relevant variants and states, slots, keyboard and focus notes, responsive change | design system, interaction contract |
| 5 | Patterns | How components combine into a recurring solution | Real patterns on realistic content, not on ideal placeholder data | design system patterns, content entity model |
| 6 | Treatments | Which effects, icon family, illustration and diagram direction fit | Candidates on real project surfaces. Selected and rejected, with reasons | plan `effects[]`, `iconography[]`, asset plan |
| 7 | Styleframes | Does the riskiest region work at high fidelity | High-fidelity frames for the hero and the few regions that carry the most risk, with real content and near-final assets | asset plan, plan acceptance items |
| 8 | Page assembly preview | Does the whole page hold together | Selected section compositions assembled in order, to check rhythm, repetition, hierarchy, transitions and the signature moment | whole-page review inputs, journey and screen map |
| 9 | Content and responsive stress | Does it survive real content and narrow widths | Whole-output test: long and short text, variable counts, missing content, RTL where relevant, narrow and wide viewports. Results link to the affected parts and do not repeat their detail | plan `responsive`, content entity model |

Composition (part 3) comes before components (part 4). That follows the principle in issue #29 (composition first, components second) and departs from the order of the issue's list, which names components first. This is a maintainer decision (section 6, question 1).

## 3. Which parts a task gets

| Task class | Parts included | Notes |
|---|---|---|
| Simple, one section, no material uncertainty | none | No board. Plan activation is SKIPPED. Scenario VE-07 and VE-N16. |
| One high-impact uncertainty | 0, plus only the parts that explore that uncertainty (and 1 if delivered, or if useful) | The set depends on the uncertainty. Examples: a composition uncertainty needs part 3 (composition options), not just a styleframe; an iconography uncertainty needs part 6 (treatments); a foundations uncertainty needs part 2. No fixed set applies. |
| Public marketing or launch page | 0, plus the parts its uncertainties need (and 1 if delivered, or if useful). Typical starting point: 2, 3, 6, 7, 8 | A starting profile, not a fixed set. Components and patterns only if the design system lacks them. |
| Product UI with new components | 0, plus the parts its uncertainties need (and 1 if delivered, or if useful). Typical starting point: 0 to 9 | A starting profile, not a fixed set. Components limited to those the task needs. |
| Broad direction change | all, when the uncertainties span them | The full set is the upper bound, not a default. |

Rule for every row: Include the minimum decision-relevant set of board parts required to explore the actual uncertainty. Do not assume every high-impact uncertainty requires the same fixed set of parts. Part 0 is mandatory whenever a board exists, because it carries the decision. Part 1 (the decision ledger) is mandatory for a delivered board and optional for an internal board where it is useful. When part 1 is included it follows part 0 directly. The canonical ledger always stays in the Visual Expression Plan (maintainer decision, Dec 4).

Part 9 is its own part, not notes on other parts. It is included whenever the plan states a content or locale risk, not only for product UI.

## 4. Internal and delivered boards

| | Internal board | Delivered board |
|---|---|---|
| Purpose | Settle decisions | Settle decisions and be reviewed or edited by the user |
| Contents | Parts the task needs | The same, trimmed to selected explorations and material alternatives |
| Cover and decision summary (part 0) | Mandatory | Mandatory |
| Decision ledger (part 1) | Optional, included where useful, directly after part 0 | Mandatory, directly after part 0. A derived short version. The approved original stays in the Visual Expression Plan and the Design Package. The board is never a second source of decisions |
| Discarded variants | Not kept | Not kept. Only material rejections, in the ledger |
| Goes into the design package | Selected decisions and evidence | Selected decisions, evidence and the retrieved board artifact |
| Board status in the plan | INTERNAL | DELIVERABLE |
| Required evidence | A retrieved artifact for every part claimed | The same |

### Delivery-format policy (maintainer decision, Dec 4)

Delivery follows what the user asked for.

| The user asked for | The board is |
|---|---|
| A Figma board | A native, editable and retrievable Figma file. Not an image, a PDF or a text description |
| A real design library | An explicit delivery with its own scope. The board is not automatically a production design system |
| A React component library or Storybook | A separate implementation scope, not part of the board |
| Nothing named | Issue #29's optional question applies: keep and deliver the board, or use it internally only |

BLOCKED rule: if no provider can create and retrieve the requested format, the board status is BLOCKED and no board is claimed. A text specification is not an equivalent substitute and must not be described as one. An alternative may be offered to the user. It is not adopted in place of the request without the user's agreement.

## 5. Where each part's evidence lives (no new fields)

- Artifact identity and variants: the workbench result's `artifact.artifactId`, `artifact.locator`, `lineage.baseArtifactId` and `lineage.relation`.
- Which variant was chosen: package artifact `status` (SELECTED for the chosen variant, SUPERSEDED or CANDIDATE for the others). There is no REJECTED status. Reasons for rejection are text in the ledger.
- Rendered evidence: inspection session units and the render attestation machinery that already exist.
- Static check: `prototype/validate-bindings.mjs` shows two boards in one workspace separated by lineage root and a selected variant told from a superseded one. That is a fixture. It does not prove lineage works the same across providers.

## 6. Decisions on the seven approval questions (maintainer, Dec 4)

1. Part order: composition before components. Page composition and space are defined first, then the components those compositions need.
2. Reading order: decision first, with the Decision Ledger directly after the Cover and Decision Summary (section 2). A summary plus internal links to evidence is enough. Details are not front-loaded.
3. Foundations and style tiles stay one part, with the definition of the foundations separated internally from their application to real content (parts 2a and 2b).
4. Content and responsive stress stays its own part 9. It links to the affected parts instead of repeating detail.
5. The ledger appears in the delivered board as a derived short version. The approved original stays in the plan and the design package.
6. Delivery format follows the request (section 4 policy, including the BLOCKED rule).
7. No approved mockup exists. None is invented and no visual reference is made up. This outline is the informational reference. A later approved mockup wins where it conflicts, and only those points change. It does not trigger a redesign of the rest.

Still not approved: building the board itself, and any integration into the runtime. The experience is designed after the remaining evaluation outputs are approved.

## 7. What this outline does not do

It does not choose a provider, a file format, a screen layout, a naming scheme for frames or any visual treatment. It does not claim any part has been built, rendered or reviewed.
