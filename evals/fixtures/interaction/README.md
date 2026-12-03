# Interaction Contract Fixtures

Evaluation-only fixtures for CP21. They are never loaded during normal design execution and are not style or behavior references.

- `valid/` holds three positive records: a simple component, a multi-step form, and an asynchronous product flow.
- `invalid/` holds one record per targeted defect (unreachable state, undefined event, invalid endpoint, contradictory transitions, dead end, terminal with outgoing transition, transient state without feedback, cancellable state without a cancel path, reversible transition without undo, guard reading a missing field, unused event, unknown motion transition, missing initial state, motion property on a transition, and an activation with no signals).
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp21-interaction-contracts.mjs` checks every file.

All records are synthetic.
