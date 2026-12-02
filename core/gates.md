# Gate Manager

Gates are canonical stateful boundaries for material decisions or consequential actions. The schema is `schemas/gate.schema.json`; the runtime must validate a gate before advancing across its boundary.

## Gate record

A canonical gate contains:

```text
schemaVersion, id, purpose, type, status, options, selected,
rationale, evidence, humanRequired, approvalSource, actorRef,
approvedAt, authorityContextHash, timestamp, reopened, nextState
```

Do not redefine gate fields locally. Templates, state records, architecture examples, and validators must agree with the canonical schema.

## Gate state machine

```text
PENDING
  → RECOMMENDED
  → HUMAN_REVIEW_REQUIRED   (when humanRequired=true)
  → APPROVED                (after explicit approval)

PENDING → REJECTED
RECOMMENDED → REJECTED | REOPENED
HUMAN_REVIEW_REQUIRED → REJECTED | REOPENED | APPROVED
APPROVED → SUPERSEDED | REOPENED
REJECTED → REOPENED
REOPENED → RECOMMENDED | HUMAN_REVIEW_REQUIRED | REJECTED
SUPERSEDED → terminal
```

A `humanRequired=true` gate MUST NOT transition directly from `RECOMMENDED` to `APPROVED`. The only valid approval source is `USER` or an explicitly authorized `HOST_POLICY`. `SYSTEM` cannot approve a human-required gate.

For `humanRequired=false`, an approved gate still needs an explicit `approvalSource`; `SYSTEM` is allowed only for a gate that is explicitly non-human and within host policy. The approval actor is not trusted from the gate alone: the runtime binds `actorRef + approvalSource + gate type` to a host-supplied authority context whose hash is recorded as `authorityContextHash`.

## Approval evidence

`APPROVED` requires:

- `selected` to identify the approved option;
- non-empty `evidence`;
- non-null `approvalSource`;
- `actorRef` and `approvedAt` when human approval is required;
- a transition record that identifies the prior state and approval actor type.

Do not equate `selected`, `recommended`, or `nextState` with approval.

## Runtime advancement rule

Before crossing a material boundary:

```text
load previous durable state + candidate state
→ validate both canonical schemas
→ compare previous/current gate states
→ validate state transition evidence
→ verify approval authority against host context
→ require phase-transition evidence when phase changes
→ persist transition evidence
→ advance
```

If any validation fails, the Director stays at the current durable phase and records a blocker. It must not continue on the assumption that a later phase will repair an invalid gate. `scripts/validate-runtime-transition.mjs` is the deterministic host-boundary check for this comparison; it is intentionally passed a host-supplied authority context rather than trusting authority claims embedded in the candidate state.

## Runtime validation

Before advancing, validate the gate against the canonical schema and the state transition; do not rely on descriptive status text.
