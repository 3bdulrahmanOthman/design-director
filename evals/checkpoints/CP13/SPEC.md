# CP13 — Contract Enforcement Foundation

## Goal

Make material approval and state progression a **boundary-enforced transition**, not a descriptive convention. CP13 must prevent a candidate state from advancing when it is schema-invalid, lacks a matching transition from the previous durable state, or claims approval from an authority that is not supplied by the host.

## Scope

- version the canonical gate record to schema v2
- distinguish recommendation, human review, approval, rejection, reopening, and supersession
- record approval source, actor reference, approval timestamp, evidence, and `authorityContextHash`
- bind durable state gates to the canonical gate schema
- bind approved decisions to an explicit approved gate
- require durable transition history
- compare previous and candidate durable states before material progression
- require a matching phase-transition evidence record when `currentPhase` changes
- resolve approval actors against a host-supplied authority context and bind the exact context hash
- add negative fixtures for forged user approval, self-approval, illegal transitions, missing approval evidence, missing transition evidence, and phase-advance bypasses

## Non-goals

Creative-search diversity, medium strategy, visual research expansion, multi-judge calibration, and full-surface coverage remain later checkpoints. CP13 does not redesign those layers.

## Boundary rule

The host owns the authority context. The candidate state may reference it, but cannot define its own authority merely by declaring `approvalSource=USER` or `actorRef=...`.
