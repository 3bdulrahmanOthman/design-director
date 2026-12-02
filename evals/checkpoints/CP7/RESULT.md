# CP7 — Recovery

Status: PASS

Implemented:
- canonical recovery policy and ladder
- schema-valid recovery record
- versioned recovery matrix with default safety invariants
- recovery state extensions
- broker recovery handoff
- bounded retry and lineage preservation rules
- human-gated risky recovery actions
- explicit degraded/resumable states
- focused positive and negative fixtures

Important distinction:
A provider failure is not a design failure. CP7 preserves the design state and resumes from the affected phase whenever a safe recovery route exists.
