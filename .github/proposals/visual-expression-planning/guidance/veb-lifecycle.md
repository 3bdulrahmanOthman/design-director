# Visual Exploration Board lifecycle and the one-time question (draft)

Extends: `capabilities/visual-workbench.md` only if an operation is shown to be missing. Records: `plan.board`, `plan.ledger`. The VEB has no schema (RFC section 3). It is a lifecycle over existing workbench operations, inspection units and package artifacts.

## States (`board.status`)
| State | Meaning | Required | Forbidden |
|---|---|---|---|
| NOT_USED | no board built | nothing | artifact refs, inspection refs |
| INTERNAL | board built and used for exploration, not delivered | artifact refs that resolve to a retrieved artifact | claiming it is a deliverable |
| DELIVERABLE | board built and retained as a separate deliverable | retrieved artifact refs, and the user chose delivery or asked for it | an unretrieved artifact |
| BLOCKED | a board was wanted but the exact operation or permission is missing | `limitation` stating what is missing and what was done instead | artifact refs, claiming a native editable board |

## Is a board worth building
Build one only when it can change a decision. Signals: material uncertainty, novelty, complexity, public visibility, several high-impact visual choices, or an explicit request. Do not build one because a provider is available. A SIMPLE task gets no board unless the user asked for one (validator: `board:simple-task-board`).

## Depth scales with the task
| Task | Minimum board |
|---|---|
| One high-impact uncertainty | style tile plus one styleframe |
| Marketing or launch page | style tile, composition options for the hero and one defining section, selected styleframes |
| Product UI | the above plus only the components and states the task needs |
| Broad direction change | full set: foundations, component gallery, pattern gallery, treatment explorations, styleframes, page assembly preview |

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

## Fallback when no suitable operation exists
Use exact operation and permission, not provider name. If it is missing:
- do not claim a native editable board;
- use an allowed alternative only with the fidelity loss stated;
- otherwise give a bounded specification-only path or escalate the missing capability;
- record BLOCKED with a `limitation`.
A rendered HTML prototype is a degraded path, allowed only when the task permits it and the loss is recorded. It is not the default substitute.

## What a delivered board is not
Not production code, not a Storybook, not a React component library. Those are separate downstream scopes that need their own request and validation. Do not describe a board as one (scenario VE-N17).

## Ledger
`plan.ledger` keeps selected decisions and material rejections only: `selected`, `rejected[]` with reasons, `rationale`, `evidenceRefs`. It is not a log of every attempt. Each entry names a section id (`ledger:unknown-section`) and its evidence resolves (`ledger:unresolved-evidence`). Compare candidates on product fit, clarity, composition, distinctiveness, accessibility, performance and feasibility. No single aggregate score decides.

## Boundaries
Board lineage uses existing fields (`generation-result.lineage`, `visual-inspection-session.units[]`, `design-package.artifacts[]`). No lineage field is added (RFC decision 6). A selected variant is told from a not-selected one by package artifact status (SELECTED against SUPERSEDED or CANDIDATE); there is no REJECTED status, and rejection reasons stay in the ledger. `prototype/validate-bindings.mjs` shows this for two boards in one workspace. Passing does not prove lineage works uniformly across providers.

Contents and order of a board: see `../VEB-CONTENTS-OUTLINE.md`. It is an outline, not a design.

## Honest evidence
A board is claimed only from a retrieved artifact. A provider call without a retrieved artifact is not completion (`board:claimed-without-artifact`, `board:artifact-unretrieved`). Rendered and live provider runs are NOT_RUN for this proposal.
