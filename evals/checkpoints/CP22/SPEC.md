# CP22 — Interaction Resilience Contracts

Status: PASS

## Specification

The canonical record is `schemas/interaction-resilience.schema.json`; guidance is the resilience section of `creative/interaction-contracts.md`; the deterministic gate is `scripts/validate-cp22-interaction-resilience.mjs`. A record refers to exactly one Interaction Contract by id.

Required semantic invariants:
1. The record's `contractRef.id` equals the contract id.
2. Recovery applies when the contract declares an asynchronous operation, a transient state, or a failure event. Accessibility applies when any transition is driven by user intent.
3. A section that does not apply carries no content.
4. Every transient state has an operation entry. An operation names failure transitions that leave its state on a failure event, and every failure transition of that state is listed.
5. Error-class states and failure targets are reachable from the initial state.
6. A retry path leads from a failure target back into the operation state; a cancel path leaves the operation state on a cancel event; an exit path leaves a failure target to another state.
7. An operation has a retry path or a stated reason it has none (then it needs an exit path). A cancellable operation has a cancel path. A retry path on a non-idempotent operation is rejected.
8. Every state has an accessible name and role.
9. Every user-driven transition has a keyboard input with keys.
10. A transition into a transient state, or on a success or failure event, announces the change.
11. In a multi-step flow, a step-changing user transition declares focus behavior; move and restore name a target.
12. Every motion reference in the contract has a reduced-motion entry that carries the same motion id and no motion values.
13. The validator checks declared records only. It does not prove built behavior.
