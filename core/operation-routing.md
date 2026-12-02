# Operation Intent Routing

Operation Intent is a lightweight request router, not a second task classifier or a workflow engine. Resolve it after understanding the request and before selecting the workflow.

## Keep the dimensions separate

- **Operation** answers what the user wants done: CREATE, REDESIGN, CRITIQUE, AUDIT, POLISH, HARDEN, ADAPT, OPTIMIZE, or SPECIFY.
- **Task class** answers how much uncertainty, novelty, scope, or risk the work contains: TRIVIAL, SIMPLE, STANDARD, COMPLEX, or EXPLORATORY.
- **Task mode** remains RECONSTRUCTION or DESIGN_INFERENCE when applicable.
- **Output class** remains the deliverable taxonomy in `schemas/output-class.schema.json`.

Never derive one dimension mechanically from another. An AUDIT can be SIMPLE or COMPLEX; a POLISH can be TRIVIAL; an ADAPT task can use DESIGN_INFERENCE; a SPECIFY task can have no visual generation.

## Resolution

1. Honor an explicit operation in the user's request.
2. Otherwise infer the narrowest operation that matches the requested outcome and current artifact state.
3. Record a compact `Operation Intent` using `schemas/operation-intent.schema.json`; use `templates/operation-intent.json` as the shape reference.
4. If two plausible operations would materially change the next action or authority boundary, set `NEEDS_CLARIFICATION` and ask one focused question. Do not ask merely because confidence is below an arbitrary numeric threshold.
5. If intent is clear, record `RESOLVED`; inferred intent must include a rationale. Never present an inference as an explicit user instruction.

The canonical operation definitions and phase guidance live in `registries/operations.json`. Keep this registry as the only operation-to-workflow mapping. This file explains how to resolve and consume it; it must not duplicate the phase lists.

## Authority and non-interference

- CRITIQUE and AUDIT are observation/reporting operations. They do not authorize edits.
- POLISH and HARDEN authorize only the scope implied by the request; preserve the approved direction unless evidence identifies a root cause outside that scope.
- OPTIMIZE requires a named objective and baseline or an explicit statement that no baseline exists. Never invent a metric.
- ADAPT requires explicit target context and transformation rules; do not use proportional coordinate scaling as inference.
- SPECIFY produces a specification/handoff and does not imply visual generation.
- CREATE and REDESIGN still use the existing adaptive lifecycle; operation routing does not bypass required gates, evidence, capability checks, or package integrity.

## Consumption and persistence

Carry `operationIntentId`, `requestedOperation`, `operationIntentSource`, and `operationIntentStatus` in durable Design State when state is maintained. Include the compact operation intent in the PROGRAM or phase context packet when it changes downstream decisions. Do not duplicate the full intent object in every packet.

A change of operation is a material intent change: supersede the prior intent, record the new one, and re-evaluate only affected phases. Do not silently reinterpret a CRITIQUE as REDESIGN or an AUDIT as permission to fix findings.
