# CP21 — Interaction State, Event, and Transition Contracts

Status: PASS (contract + deterministic semantic validator + fixtures)

## Evaluation Plan

Positive cases: a simple stateful component; a multi-step form with guarded and fallback transitions; an asynchronous save flow with cancellation, retry, a terminal publish state, and reversible transitions.

Negative cases (one targeted defect each): duplicate state id; unreachable state; undefined event; invalid transition endpoint (target and origin); duplicate evaluation priority; unguarded transition shadowing a guarded one; dead-end state; terminal state with an outgoing transition; transient state without observable feedback; cancellable state without a cancel path; reversible transition without undo; reversible transition with a wrong undo; guard reading a missing payload field; unused event; motion reference to an unknown transition; missing initial state; motion property on a transition; activation without signals.

All fixtures are evaluation-only and must never be loaded during normal design execution.
