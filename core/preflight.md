# Preflight

Create a compact preflight record before meaningful tool work.

```json
{
  "taskClass": "STANDARD",
  "operationIntentId": "operation-intent-001",
  "requestedOperation": "CREATE",
  "operationIntentSource": "INFERRED",
  "operationIntentStatus": "RESOLVED",
  "product": "",
  "surface": "",
  "platform": "",
  "audience": "",
  "primaryJob": "",
  "knowns": [],
  "importantUnknowns": [],
  "requiredCapabilities": [],
  "optionalCapabilities": [],
  "providerStates": [],
  "budgetMode": "STANDARD",
  "humanGateNeeded": false,
  "blockers": [],
  "nextAction": ""
}
```

Infer from project files before asking the user. Ask only when ambiguity changes the design materially or when a consequential external action needs approval.

Operation Intent is a separate typed artifact resolved by `core/operation-routing.md`; preflight carries only its compact identity and routing fields. Keep it independent from taskClass and task mode.

Field identity is canonical in `schemas/preflight.schema.json`. Do not redefine preflight fields locally; the reconciliation audit fails on drift.
