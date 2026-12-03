# CP24 — User Journey, Task Flow, and Screen Map Contracts

Status: PASS

## Evaluation Plan

Positive cases: a multi-screen dashboard with a branch, a failure path, a retry, and a recovery journey; a role-based workflow with admin and member jobs and role-aware screens.

Negative cases (one targeted defect each): unresolved endpoint; orphan step; dead-end step; missing failure path; no reachable success; job tied to the wrong role; unknown recovery target; unknown screen; orphan screen; screen parent cycle; job without a critical journey; uncovered critical screen; missing recovery journey; single-screen record claiming activation; unknown route in the architecture; architecture page without a screen; screen not visible to the role; duplicate journey id; duplicate screen id; activation without signals.

All fixtures are evaluation-only and must never be loaded during normal design execution.
