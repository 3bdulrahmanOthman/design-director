# CP21 — Interaction State, Event, and Transition Contracts

Status: PASS (contract + deterministic semantic validator + fixtures)

## Decisions

- The Interaction Contract is a new, separate record. `schemas/motion.schema.json` is unchanged and remains the visual presentation layer; a motion reference may only point at an existing behavioral transition.
- Contradictions are decided by explicit evaluation priority, unique guards, and a lowest-precedence fallback, not by trying to prove guard exclusivity, which is not deterministically decidable from descriptions.
- Activation is optional and signal-driven. A record with no activation signal is invalid, so static artwork cannot carry a contract.
- Unused events, guards, and effects are rejected so a contract cannot carry dead model.
- Recovery, keyboard, focus, and accessibility semantics are deferred to the separate subcontract in issue #16 and will reference these stable state and transition ids.
- Guidance lives in `creative/interaction-contracts.md` and is routed through the SKILL progressive-disclosure map with a single entry, to stay within the enforced SKILL body-line ceiling.
