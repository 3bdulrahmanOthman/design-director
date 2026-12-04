# Visual Exploration Board lifecycle and the one-time question (draft)

Extends: `capabilities/visual-workbench.md` only if an operation is shown to be missing. Records: `plan.board`, `plan.ledger`. The VEB has no schema (RFC section 3). It is a lifecycle over existing workbench operations, inspection units and package artifacts.

## States (`board.status`)
| State | Meaning | Required | Forbidden |
|---|---|---|---|
| NOT_USED | no board built | nothing | artifact refs, inspection refs |
| INTERNAL | board built and used for exploration, not delivered | artifact refs that resolve to a retrieved artifact | claiming it is a deliverable |
| DELIVERABLE | board built and retained as a separate deliverable | retrieved artifact refs, and the user chose delivery or asked for it | an unretrieved artifact |
| BLOCKED | a board was wanted but no provider can create and retrieve the requested format | `limitation` stating what is missing, and any alternative that was only offered | artifact refs, claiming a native editable board |

## Is a board worth building
Build one only when it can change a decision. Signals: material uncertainty, novelty, complexity, public visibility, several high-impact visual choices, or an explicit request. Do not build one because a provider is available. A SIMPLE task gets no board unless the user asked for one (validator: `board:simple-task-board`).

## Depth scales with the uncertainty
Include the minimum decision-relevant set of board parts required to explore the actual uncertainty. Do not assume every high-impact uncertainty requires the same fixed set of parts. Examples: a composition uncertainty needs composition options, not just a styleframe; an iconography uncertainty needs treatments. The rows below are starting profiles, not fixed sets.

| Task | Typical starting profile |
|---|---|
| One high-impact uncertainty | only the parts that explore it, with the cover and summary (and the ledger if delivered, or if useful) |
| Marketing or launch page | usually style tile, composition options for the hero and one defining section, selected styleframes, when those are what is uncertain |
| Product UI | the above plus only the components and states the task needs |
| Broad direction change | the full set only where the uncertainties span it: foundations, component gallery, pattern gallery, treatment explorations, styleframes, page assembly preview |

Show selected explorations and material alternatives only. Keep alternatives and iterations bounded. Stop when acceptance is met and more exploration has low expected value.

## The one-time question
Default is internal. Ask once, only when both hold:
1. a board is materially justified, and
2. the user has not already asked for an editable board, a design library, a component showcase, Storybook or Figma.

Prompt (from SPEC section 14): ask whether the board should be delivered as a separate editable or reviewable artifact, or kept internal with only the selected design and required handoff artifacts delivered.

Outcomes recorded in `board.userChoice`:
| asked | answer | Then |
|---|---|---|
| false | NONE | internal use or no board |
| false | EXPLICIT_REQUEST | the user's own request is the answer; `source` cites it; do not ask |
| true | INTERNAL | status INTERNAL |
| true | DELIVER | status DELIVERABLE |

Deterministic: never ask after an explicit request (`board:question-after-explicit-request`), never ask twice (`board:question-repeated`), a question needs a board (`board:question-without-board`), the choice needs a source (`board:choice-without-source`), DELIVERABLE needs a choice (`board:deliverable-without-choice`), INTERNAL must not contradict a delivery choice (`board:internal-contradicts-choice`), an explicit request must be recorded and must be real (`board:explicit-request-not-recorded`, `board:explicit-request-unsupported`).

## Delivery format and fallback (maintainer decision, Dec 4)
Delivery follows what the user asked for.
- Figma board requested: a native, editable and retrievable Figma file. Not an image, a PDF or a text description.
- Real design library requested: an explicit delivery with its own scope. The board is not automatically a production design system.
- React component library or Storybook requested: a separate implementation scope, not part of the board.
- No format named: issue #29's optional question applies (keep and deliver the board, or internal use only).

Use exact operation and permission, not provider name. If no provider can create and retrieve the requested format:
- the state is BLOCKED, with a `limitation` stating what is missing;
- do not claim a board, and do not claim a native editable board;
- a text specification is not an equivalent substitute and is not described as one;
- an alternative may be offered to the user, but it is not adopted in place of the request without the user's agreement, and the fidelity loss is stated in the offer.
A rendered HTML prototype is such an alternative, never the default substitute.

## What a delivered board is not
Not production code, not a Storybook, not a React component library. Those are separate downstream scopes that need their own request and validation. Do not describe a board as one (scenario VE-N17).

## Ledger
The approved original is `plan.ledger`, inside the plan and the design package. The ledger part is mandatory for a delivered board and optional for an internal board where it is useful. Where present it is a derived short version only, directly after the cover and summary. It is never a second source of decisions.

`plan.ledger` keeps selected decisions and material rejections only: `selected`, `rejected[]` with reasons, `rationale`, `evidenceRefs`. It is not a log of every attempt. Each entry names a section id (`ledger:unknown-section`) and its evidence resolves (`ledger:unresolved-evidence`). Compare candidates on product fit, clarity, composition, distinctiveness, accessibility, performance and feasibility. No single aggregate score decides.

## Boundaries
Board lineage uses existing fields (`generation-result.lineage`, `visual-inspection-session.units[]`, `design-package.artifacts[]`). No lineage field is added (RFC decision 6). A selected variant is told from a not-selected one by package artifact status (SELECTED against SUPERSEDED or CANDIDATE); there is no REJECTED status, and rejection reasons stay in the ledger. `prototype/validate-bindings.mjs` shows this for two boards in one workspace. Passing does not prove lineage works uniformly across providers.

Contents and order of a board: see `../VEB-CONTENTS-OUTLINE.md`. It is an outline, not a design. Composition comes before components, and the ledger comes right after the summary.

## Honest evidence
A board is claimed only from a retrieved artifact. A provider call without a retrieved artifact is not completion (`board:claimed-without-artifact`, `board:artifact-unretrieved`). Rendered and live provider runs are NOT_RUN for this proposal.
