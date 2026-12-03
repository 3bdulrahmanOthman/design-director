# CP24 — User Journey, Task Flow, and Screen Map Contracts

Status: PASS

## Specification

The canonical record is `schemas/journey-screen-map.schema.json`; guidance is `creative/experience-architecture.md`; the deterministic gate is `scripts/validate-cp24-journey-screen-map.mjs`.

Required semantic invariants:
1. Role, job, screen, route, and journey ids are unique; step ids are unique within a journey.
2. A journey's role and job exist, and the job belongs to that role.
3. Entry, transition, and ending references resolve to steps of the same journey; every step names an existing screen.
4. Every step is reachable from the entry step; a step with no outgoing transition is an ending.
5. A failure-prone step has a failure transition. A non-recovery journey has a reachable success ending.
6. A recovery journey names another existing journey it recovers; no other journey does.
7. Every job has a critical journey; every screen is used by a step; every critical screen is visited by a critical journey; screen parents have no cycle.
8. Each activation signal is supported by the declared model, and a record that declares recovery-critical activation has a recovery journey.
9. When linked to an Information Architecture record, screen route ids match page route ids, every page has a screen, and a step never uses a screen its role cannot see.
10. The validator checks declared records only and carries no observed findings.
