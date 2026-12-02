# CP13 — Contract Enforcement Foundation — Evaluation

1. Validate the v2 gate schema and canonical alignment.
2. Require durable `transitionHistory` in the design state.
3. Reject `SYSTEM` approval of a human-required gate.
4. Reject direct `RECOMMENDED → APPROVED` for human-required gates.
5. Require approval source, actor reference, timestamp, evidence, and authority-context binding for approved gates.
6. Resolve the approval actor against a host-supplied authority context and reject unknown or mismatched actors/sources/types.
7. Require a transition record whose `from` equals the previous durable gate status.
8. Require phase-transition evidence when `currentPhase` changes.
9. Require approved decisions to reference an approved gate with an approval transition.
10. Reject schema-invalid design-program output classes until a later checkpoint explicitly adds them.
11. Run positive and negative runtime-boundary fixtures plus the existing static suite.
