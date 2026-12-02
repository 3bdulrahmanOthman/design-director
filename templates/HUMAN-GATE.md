# Human Gate

Gate records are canonical in `schemas/gate.schema.json`. A gate is a stateful approval boundary, not a synonym for a selected option.

```yaml
gate:
  schemaVersion: 2
  id:
  purpose:
  type: DESIGN_DECISION
  status: HUMAN_REVIEW_REQUIRED
  options: []
  selected:
  rationale:
  evidence: []
  humanRequired: true
  approvalSource:
  actorRef:
  approvedAt:
  authorityContextHash:
  timestamp:
  reopened: false
  nextState:
```

For `humanRequired: true`, the gate may reach `APPROVED` only after an actual user or authorized host-policy approval. The Director must never infer or self-record that approval from its own recommendation.

`RECOMMENDED` is not approval. `HUMAN_REVIEW_REQUIRED` is not approval. A human approval must have an explicit approval source, actor reference, and approval timestamp.

Use only for material decisions or consequential external actions.
