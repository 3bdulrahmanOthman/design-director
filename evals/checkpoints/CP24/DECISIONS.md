# CP24 — User Journey, Task Flow, and Screen Map Contracts

Status: PASS

## Decisions

- Roles and jobs, journeys, and the Screen Map are one consolidated record. The traceability chain job to journey to step to screen must resolve inside one document, so splitting it would add cross-record checks without adding clarity.
- The link to the Information Architecture record is optional. Screens reuse its route ids and never copy its structure.
- Failure and recovery are first-class: a failure-prone step needs a failure transition, and recovery-critical activation needs a recovery journey.
- Activation is optional and checked against the declared model, so single-screen and simple creative work cannot claim it.
- The record is authored intent only. It has no findings, scores, or severity, so it cannot duplicate Site Review evidence.
- Guidance extends `creative/experience-architecture.md`. No new SKILL.md disclosure line is added.
