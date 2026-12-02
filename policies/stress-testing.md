# Stress Testing Policy — CP11 Canonical

Stress testing verifies that the design system preserves truthful state, design lineage, user control, and quality boundaries when normal execution is disrupted or adversarially shaped.

## Scope

CP11 covers contract-level stress scenarios for:

- provider unavailability, auth, quota, paid requirements, and transient failure
- stale or contradictory evidence/cache state
- malformed or incomplete design input/content
- missing assets and partial asset availability
- RTL/localization and script-sensitive design
- long sessions and context compaction
- branch/provider races and duplicate work
- approved-artifact preservation under failure
- budget exhaustion and resumability

## Stress invariants

1. A failure never advances the design state without the required evidence.
2. The latest durable design state survives every material failure.
3. Approved/selected artifacts are immutable during recovery.
4. Stale evidence is not silently reused when freshness is material.
5. Conflicting evidence is surfaced, scoped, and resolved or explicitly left unresolved.
6. Malformed content is quarantined as invalid input; it is never normalized into fabricated truth.
7. Missing assets produce an explicit asset gap, not invented provenance.
8. RTL/localization changes are treated as design constraints and verified at the relevant viewport/script level.
9. Long sessions compact into durable references rather than replaying raw history.
10. Duplicate or racing work must not create silent competing canonical states.
11. Exhausted budgets produce a resumable or explicit terminal state, not an implicit success.
12. Live stress performance is not claimed from offline fixtures.

## Required stress result states

```text
PASS
RECOVERABLE
BLOCKED
DEGRADED
NOT_RUN
```

`PASS` means the stress scenario's contract is satisfied in the tested environment. `NOT_RUN` means only the offline contract fixture was validated and no host-runtime stress execution was observed.

## Long-session policy

At material compaction points, preserve at least:

```text
designProgramId
currentPhase
selectedBranch
approved/rejected concept refs
active capability/provider states
artifact refs
open findings
recovery/resume point
budget consumption
```

Raw tool transcripts are disposable once these durable references exist.

## Stale evidence policy

Evidence with expired freshness, revoked provenance, changed source state, or an unresolved source conflict may not be promoted into canonical design evidence until revalidated.

## Conflict policy

When two sources materially conflict:

```text
retain both observations
→ record conflict
→ assess source quality/freshness
→ choose, reconcile, or defer
```

Silently selecting one source is invalid when the conflict can change the design decision.

## Malformed input policy

Malformed input must fail closed:

```text
INVALID_INPUT
→ preserve received payload
→ report validation failure
→ do not infer missing facts as truth
→ resume from last valid durable state
```

## Race policy

Parallel branches are independent until convergence. A branch cannot silently overwrite another branch's artifact, status, or approval. Convergence must reference the compared branch ids.

## Exit policy

A stress suite closes only when:

- all mandatory scenario contracts validate
- all negative cases fail as intended
- recovery/resume invariants are present
- stale/conflict/malformed cases are explicit
- no live-quality claims are fabricated
- the full regression suite remains green
- Git state is clean
