# Capability Recovery — CP7 Canonical Policy

Recovery preserves the design objective, durable state, artifact lineage, and user control while minimizing side effects, repeated context, and irreversible changes. Recovery is a first-class runtime protocol, not a prose fallback note.

## Recovery invariants

1. Preserve the latest durable design state before any material recovery action.
2. Retry only when the failure is plausibly transient and the exact operation is safe/idempotent.
3. Default transient retry budget is one additional attempt.
4. Never retry indefinitely.
5. Never overwrite an `APPROVED`, `SELECTED`, or otherwise immutable artifact during recovery.
6. Every recovery action produces a recovery record.
7. Alternate providers are valid only when they satisfy the exact required operation and task-fit constraints.
8. A provider switch must create new artifact lineage; it must not silently replace the original branch.
9. Authentication, payment/seat changes, system-wide configuration, destructive repair, and account creation require human action unless an explicit host policy already authorizes the exact action.
10. A successful tool call without an observed artifact/evidence remains unsuccessful for artifact-producing work.
11. Degraded/specification-only output must state what capability was lost and what remains deliverable.
12. Recovery must leave a resumable state or an explicit terminal stop state.

## Canonical recovery ladder

```text
DETECT FAILURE
  ↓
PERSIST DURABLE STATE
  ↓
CLASSIFY FAILURE + RISK
  ↓
ONE SAFE TRANSIENT RETRY (when justified)
  ↓
RECONNECT / REFRESH
  ↓
ALTERNATE INTERFACE
  ↓
ALTERNATE PROVIDER
  ↓
POLICY-APPROVED LOCAL REPAIR / START / INSTALL
  ↓
HUMAN ACTION
  ↓
TASK-APPROVED DEGRADATION
  ↓
STOP WITH RESUME POINT
```

Do not take a higher-risk step when a lower-risk path can satisfy the objective.

## Failure classes

```text
TRANSIENT
NETWORK
CONFIGURED_DOWN
NOT_INSTALLED
NOT_CONNECTED
AUTH_REQUIRED
PERMISSION_REQUIRED
QUOTA_LIMITED
PAID_REQUIRED
MISCONFIGURED
UNSUPPORTED
READ_ONLY
TEMPORARILY_FAILED
```

## Recovery actions

```text
PROBE
RETRY
RECONNECT
ALTERNATE_INTERFACE
ALTERNATE_PROVIDER
REPAIR
START
INSTALL
HUMAN
DEGRADE
STOP
RESUME
```

## Risk policy

| Action | Default risk | Auto allowed | Notes |
|---|---|---|---|
| Probe | none | yes | exact operation only |
| One transient retry | low | yes | only for transient/idempotent work |
| Reconnect/refresh | low | yes when local/session-safe | never fabricate auth success |
| Alternate interface | low–medium | yes | exact operation must remain satisfied |
| Alternate provider | medium | yes when policy permits | preserve branch lineage |
| Start existing local service | medium | policy-dependent | no Docker/system changes by implication |
| Install dependency | high | only when pre-approved | otherwise human |
| Reconfigure global/system service | high | no by default | human |
| Authentication / payment / seat change | high | no by default | human |
| Destructive repair | critical | no by default | human |

## State preservation

Before a material recovery action, persist at least:

```text
goal
currentPhase
selectedDirection / selectedConcept
creativeBranchId
artifactRefs
generationRequestId / critiqueRequestId when present
activeCapabilities
activeProviders
blockers
nextAction
recoveryStatus
recoveryAttemptCount
resumePoint
```

The recovery record references these durable artifacts rather than replaying raw tool logs.

## Artifact safety

Recovery must be append-only with respect to material creative artifacts. A provider failure never authorizes replacing an approved artifact in-place. Use a new version/branch and compare it later.

## Alternate provider policy

An alternate provider is admissible only when:

```text
exact capability match
+ exact operation match
+ task fit
+ permission/auth/quota fit
+ artifact-type compatibility
+ user/client constraints preserved
```

“Any available tool” is not a valid fallback.

## Degraded mode

Degradation is explicit and typed:

```text
SPECIFICATION_ONLY
RENDER_ONLY
READ_ONLY_RESEARCH
STATIC_FALLBACK
MOTION_SPECIFICATION_ONLY
3D_SPECIFICATION_ONLY
VECTOR_SPECIFICATION_ONLY
```

The degraded result must state:

```text
what was requested
what capability was unavailable
what was preserved
what was lost
what can resume later
```

## Human recovery gate

Human action is required for:

```text
authentication
payment / seat upgrade
account creation
global configuration changes
unapproved install
destructive repair
policy escalation
accepting a materially reduced result when the task does not pre-authorize degradation
```

The agent should present the smallest actionable human request and then pause.

## Recovery record

Every material recovery attempt must conform to `schemas/recovery-record.schema.json`. At minimum record:

```text
id
designProgramId
phase
capability
operation
provider
observedState
failureClass
attempt
action
actionStatus
nextAction
risk
humanApproval
statePreservation
evidence
```

## Resume semantics

A recovered session resumes from the latest durable node, not from the beginning of the conversation.

```text
RECOVERED
  ↓
RESUME_AT_PHASE
  ↓
REPROBE_EXACT_OPERATION
  ↓
CONTINUE
```

If the provider or capability changed, re-run only the affected routing decision. Do not discard unrelated design work.
