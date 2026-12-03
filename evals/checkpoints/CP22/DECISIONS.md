# CP22 — Interaction Resilience Contracts

Status: PASS

## Decisions

- Recovery and accessibility are one separate subcontract record that references CP21 state and transition ids. It never redefines behavior, so the CP21 schema is unchanged.
- Applicability is explicit and derived from the contract. A flow with an asynchronous operation cannot declare recovery not applicable, and a record that declares it not applicable cannot carry recovery content. Static artwork activates neither section.
- Reduced motion is a link to a Motion Contract id plus a behavior choice (static substitute, reduce, none needed). It carries no duration or easing, so it cannot replace the Motion Contract.
- The validator reasons over declared records. Rendered keyboard, focus, and screen-reader behavior stays with UX Judge, accessibility review, and Site Review, which this record feeds and does not duplicate.
- Guidance extends `creative/interaction-contracts.md`. No new SKILL.md disclosure line is added.
