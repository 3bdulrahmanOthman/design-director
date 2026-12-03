# CP21 — Interaction State, Event, and Transition Contracts

Status: PASS (contract + deterministic semantic validator + fixtures)

## Specification

The canonical record is `schemas/interaction-contract.schema.json`; guidance is `creative/interaction-contracts.md`; the deterministic gate is `scripts/validate-cp21-interaction-contracts.mjs`.

Required semantic invariants:
1. Ids are unique within states, events, guards, effects, and transitions.
2. Exactly one state has lifecycle `INITIAL`, and `initialStateId` names it.
3. Every transition names an existing state, event, optional guard, and effects.
4. A guard may read only payload fields declared by an existing event.
5. Every event, guard, and effect is used by at least one transition.
6. Every state is reachable from the initial state; non-terminal states have an outgoing transition; terminal states have none.
7. For one `(from, event)` pair, priorities are unique, guards are distinct, at most one transition is unguarded, and the unguarded fallback has the lowest precedence.
8. A transition into a `TRANSIENT` state carries at least one observable `FEEDBACK` effect.
9. A `CANCELLABLE` transient state has an outgoing transition on a `CANCEL` event.
10. A reversible transition names an undo transition that goes back from its target to its origin.
11. `motionRefs` name existing transitions and carry no behavioral fields; transitions carry no motion properties.
12. Activation requires at least one declared signal.
13. The validator only checks declared records. It never fabricates states, events, or evidence.
