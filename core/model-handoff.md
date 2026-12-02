# Model Handoff

Enable checkpointed, state-preserving handoff from one model to another without losing design decisions or evidence. A stronger model can help only if the transition preserves state, artifacts, and phase position.

## The canonical record

A model handoff is recorded as a checkpoint in `schemas/model-handoff.schema.json` (gate `scripts/validate-model-handoff.mjs`, suite row `model-handoff-contract`):

- `checkpoint` — checkpoint identity/version (`checkpointId`) and the durable `stateRef` it preserves. The checkpoint is the resume authority: the destination model resumes from it, it never reconstructs the history from memory, session context, or raw transcripts.
- `reason` — why the handoff is happening: `ESCALATION_SWITCH` (following a capability-escalation `SWITCH` outcome — the escalation records must be referenced), `CAPABILITY_LIMIT`, `CONTEXT_LIMIT`, `SESSION_BOUNDARY`, `HOST_DIRECTED`, or `USER_REQUESTED`.
- `stateSnapshot` — the preserved design state: current phase, task/output class, Visual World, identity/territory decisions, creative search candidates and the selected concept, asset plan, North-Star artifact references, QA findings, gate state, evaluation results, decisions made, unresolved uncertainties, evidence references, and pending recovery/escalation records.
- `completeness` — a per-section preservation declaration. `PRESERVED` requires the matching snapshot refs to be non-empty; `ABSENT_JUSTIFIED` requires a grounded justification (the section does not exist yet at this phase position). Nothing is silently dropped.
- `requiredModelCharacteristics` — what the destination must be able to do, expressed as semantic capability ids from `registries/capabilities.json` with importance. Provider-neutral: the record never names a model or provider and never asserts availability.
- `resumePoint` — where the destination continues, consistent with the durable state's resume-point vocabulary (`core/state.md`).
- `disposition` — `READY` (the checkpoint is complete enough to resume from) or `BLOCKED` with a `blockedReason`.

## Handoff semantics

- Fail closed on completeness: a `READY` handoff with an unpreserved section, an unjustified absence, or a declared-absent section that actually has refs is blocked. If state/evidence cannot be preserved, the handoff is `BLOCKED` — a `BLOCKED` checkpoint must not be consumed as a resume authority.
- The destination model resumes from the checkpoint: load the durable state, resolve the referenced artifacts, continue at the `resumePoint`. A record that describes the transition as reconstructing the history from memory is blocked — that is a silent workflow restart, not a handoff.
- The handoff consumes capability escalation; it does not replace it or redefine capability availability. Pending escalation records are carried in the snapshot; the escalation lifecycle, availability evidence, and the user's `SWITCH`/`CONTINUE`/`FALLBACK`/`PAUSE`/`STOP` control remain owned by `schemas/capability-requirement.schema.json` (`core/capability-escalation.md`).
- The host owns model availability and selection. The record expresses capability requirements, handoff reason, and state requirements; it never fabricates host availability, quota, credentials, or provider state, and never names a provider or model.
- A model switch is not independent review. Reviewer independence is owned by the independent-reviewer semantics (PHASE-12) and the evaluation lens/calibration machinery; this record makes no independence claim and implies none.
- The handoff acquires no ownership over finish eligibility, visual-quality scoring, asset lifecycle, or render attestation — those stay with the craft floor, whole-page review, asset plan, and render-attestation contracts, all of which still apply to whatever model executes.
- Reuse, do not duplicate, the resume-point infra: `core/state.md` (durable state + `resumePoint`), `core/context-packets.md` (the `HANDOFF` packet type), and `schemas/recovery-record.schema.json` (`statePreservation` with `checkpointId`/`resumePoint`). The CP9 design→implementation handoff (`schemas/handoff-record.schema.json`) is a different concept and stays untouched.

## Boundaries

- Escalation, broker, and recovery routing still govern capability problems (`capabilities/broker.md`, `capabilities/recovery.md`); a handoff is the state-preserving bridge between models, not a workaround for a missing capability (degradation still follows the recovery ladder).
- Raw tool transcripts never cross the boundary when a durable reference can represent them (`core/context-packets.md`); the snapshot carries references, not replays.
- Fail closed: an unpreserved state section, an ungrounded justification, a placeholder note, an invented capability id, or a fabricated host claim is a contract failure, not a warning. No score — no implementation leakage.
