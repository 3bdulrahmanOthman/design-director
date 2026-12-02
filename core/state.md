# Canonical State

Prefer compact durable state over replaying raw history.

```json
{
  "operationIntentId": null,
  "requestedOperation": null,
  "operationIntentSource": null,
  "operationIntentStatus": null,
  "auditCoverageId": null,
  "auditCoverageStatus": null,
  "goal": "",
  "constraints": [],
  "knowns": [],
  "openQuestions": [],
  "evidence": [],
  "decisions": [],
  "approvedDecisions": [],
  "rejectedDirections": [],
  "selectedDirection": null,
  "activeCapabilities": [],
  "activeProviders": [],
  "gates": [],
  "currentPhase": "",
  "budget": {},
  "blockers": [],
  "nextAction": "",
  "designPackageId": null,
  "designPackageStatus": null,
  "handoffStatus": null,
  "transitionHistory": [],
  "evaluationStatus": "NOT_STARTED",
  "evaluationReviewId": null,
  "evaluationJudgeResultIds": [],
  "evaluationCalibrationRefs": [],
  "evaluationRequiredJudgeLenses": ["DESIGN", "UX", "PRODUCTION"],
  "evaluationDecision": null
}
```

After a material phase:

```text
raw interactions → evidence/decisions/state → raw context can be dropped
```


## v2 creative-state extension

The durable state contract now requires the evaluation fields below; other v2 extensions remain optional and compact.

```text
designProgramId
designProgramStatus
outputClass
cdirId
cdirStatus
creativeBriefId
creativeBriefStatus
visualConceptIds
visualConceptStatus
visualThesis
creativeBranches
artifactRefs
generationRequestId
generationStatus
generationResultIds
generationProvider
generationArtifactIds
generationLimitations
designPackageId
designPackageStatus
handoffStatus
```

Operation Intent and Audit Coverage are independent, optional state references: `operationIntentId` / `requestedOperation` / `operationIntentSource` / `operationIntentStatus` preserve the requested action without mixing it into task complexity; `auditCoverageId` / `auditCoverageStatus` preserve a multi-check audit's coverage state. Their full records remain separate artifacts.

The v2 fields reference canonical artifacts rather than replaying their full contents into state. `Design Program` is the task contract; `CDIR` is the provider-neutral creative representation.

Medium Strategy fields are compact references to the canonical strategy artifact:

```text
mediumStrategyId
mediumStrategyStatus
medium
targetFidelity
minimumFidelity
finalDeliverableEligible
```

When `mediumStrategyStatus` is `READY`, the strategy must resolve to the active `Design Program` `outputClass`; the selected medium and fidelity values are not independently editable copies. A degraded/specification-only strategy keeps `finalDeliverableEligible=false` by default.

`gates[]` uses `schemas/gate.schema.json` as its canonical item contract. `approvedDecisions[]` reference `schemas/decision.schema.json`; an approved decision must carry an `approvalGateId` that resolves to an approved gate in the same durable state.

`transitionHistory[]` is compact transition evidence. It records the state boundary, actor type, and gate reference when a material approval is involved.

Recovery-state extensions are also optional and compact:

```text
recoveryId
recoveryStatus
recoveryAttemptCount
recoveryProvider
recoveryNextAction
recoveryPreservedArtifactRefs
recoveryLimitations
resumePoint
resumeAllowed
```

Recovery fields reference `schemas/recovery-record.schema.json`. A recoverable session must preserve the last durable phase and resume point; a blocked/degraded session must record the limitation explicitly.

Research-state extensions are also optional and compact:

```text
researchStatus
researchQuestionIds
visualKnowledgeId
referenceBoardId
```

`Visual Knowledge` and `Reference Board` are referenced by id; their full contents remain in their canonical artifacts.


## Runtime transition enforcement

A candidate durable state is never accepted in isolation for a material progression. Compare it with the immediately previous durable state and validate the transition before advancing. Any changed gate status must have a matching transition record whose `from` equals the previous gate status and whose `to` equals the candidate status. Any phase change requires transition evidence. Approved human-required gates must also bind to a host-supplied approval authority context; `actorRef` inside the artifact is not sufficient proof by itself.

Use `scripts/validate-runtime-transition.mjs PREVIOUS NEXT AUTHORITY_CONTEXT` as the deterministic boundary check. A blocked result is terminal for that attempted advancement: remain at the previous phase and record the blocker.


## Evaluation state

The durable state also records output-class-aware evaluation:

```text
evaluationStatus
evaluationReviewId
evaluationJudgeResultIds
evaluationCalibrationRefs
evaluationRequiredJudgeLenses
evaluationDecision
```
