# Interaction Contracts

An Interaction Contract is the behavioral model of a component or flow: what states exist, who owns them, which events can occur, which guarded transitions move between states, and what observable effects result. It answers **what happens**, not **how it looks while it happens**.

Canonical record: `schemas/interaction-contract.schema.json`. Template: `templates/interaction-contract.json`. Deterministic gate: `scripts/validate-cp21-interaction-contracts.mjs`.

## Boundary with Motion

`schemas/motion.schema.json` remains the visual Motion Contract (trigger, initial, transition, settle, duration, easing, interruptibility, reduced motion). It is a presentation layer. An Interaction Contract never carries duration, easing, stagger, or settle fields. A transition may point to a motion record through `motionRefs`, and that reference may only name an existing behavioral transition. A motion record never defines states, events, guards, or transitions.

## When to activate

Optional and proportionate. Activate only when at least one signal is true and record it in `activation.signals`:

- `STATEFUL_COMPONENT`: the component owns state other behavior depends on.
- `MULTI_STEP`: the task spans steps whose order, retention, or return matters.
- `ASYNC_OPERATION`: a request, timer, or external event completes later.
- `ROLE_OR_PERMISSION_GATED`: available behavior depends on who the user is.
- `IRREVERSIBLE_OR_DESTRUCTIVE`: an action cannot be undone.

Do not activate for static artwork, posters, simple graphics, or components with no meaningful state beyond a pressed or hovered look. A record with no activation signal is invalid. The contract is never a mandatory lifecycle stage.

## What the record holds

- **States** with stable ids, a lifecycle (`INITIAL`, `STEADY`, `TRANSIENT`, `TERMINAL`), an owner (`COMPONENT`, `PARENT`, `SERVER`, `USER_SESSION`), and invariants. A `TRANSIENT` state declares how it handles interruption: `CANCELLABLE`, `QUEUE`, `IGNORE`, or `NOT_INTERRUPTIBLE`.
- **Events** with a kind, a source, and a typed payload. Payload fields are named and typed so guards can read them.
- **Guards** that read declared payload fields. They are descriptions of conditions, not code.
- **Effects** with a kind (`FEEDBACK`, `REQUEST`, `STATE_WRITE`, `NAVIGATION`, `ANNOUNCEMENT`) and whether the user can observe them.
- **Transitions** from a state, on an event, optionally behind a guard, to a state, with effects, an evaluation priority, and reversibility.

Use stable ids. Never use a display label as an identifier.

## Deterministic rules

The validator rejects: duplicate ids; zero or several initial states; transitions that name an unknown state, event, guard, or effect; guards that read a payload field the event does not declare; unused events, guards, or effects; unreachable states; non-terminal states with no outgoing transition; terminal states with outgoing transitions; transient states entered without observable feedback; cancellable transient states with no `CANCEL` path; reversible transitions without a correct undo transition; and contradictory transitions.

Contradiction is decided by order, not by guessing: for one `(from, event)` pair, priorities must be unique, guards must be distinct, at most one transition may be unguarded, and the unguarded fallback must have the lowest precedence (highest priority number). Anything else is ambiguous behavior and is rejected.

## Limits

The validator reasons over the declared record only. It does not prove that a built interface behaves as declared, that guards are logically exclusive, or that a runtime implements the contract. Behavior observed in a rendered artifact still belongs to UX Judge, accessibility review, and Site Review. Recovery coverage, keyboard, focus, and accessibility semantics live in the separate resilience subcontract described below.

## Resilience subcontract (recovery, keyboard, focus, accessibility)

An Interaction Resilience record (`schemas/interaction-resilience.schema.json`, template `templates/interaction-resilience.json`, gate `scripts/validate-cp22-interaction-resilience.mjs`) refers to one Interaction Contract by id and adds what the happy path leaves out. It refers to states and transitions by stable id and never redefines them.

Applicability is explicit. Recovery applies when the contract has an asynchronous operation, a transient state, or a failure event. Accessibility applies when a transition is driven by user intent. A section that does not apply carries a reason and no content, so static artwork and simple components never receive runtime states.

- **Recovery**: state coverage (loading, empty, success, error, offline, timeout, permission) where it applies; for each asynchronous operation, its failure transitions, a retry, cancel, or exit path, and its idempotency expectation. A non-idempotent operation does not get a retry path.
- **Accessibility**: an accessible name and role per state; keyboard keys, focus behavior (retain, move, restore), and an announcement per transition; announcements for loading, success, and failure changes; focus management for step changes in multi-step flows.
- **Reduced motion**: a link to the Motion Contract id plus a behavior choice. The record carries no duration or easing and never replaces `schemas/motion.schema.json`.

The gate rejects an unreachable error state, an operation with no retry or no cancel path, a pointer-only interaction, a silent failure or loading change, unmanaged focus in a multi-step flow, a missing reduced-motion link, and recovery content on a record that says it does not apply. It checks declared records only. UX Judge, accessibility review, and Site Review keep ownership of rendered keyboard, focus, and screen-reader inspection; this record is the authored intent they review against.

Downstream implementation stays outside this skill. Do not turn a contract into framework code here.
