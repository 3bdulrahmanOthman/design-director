# CP22 — Interaction Resilience Contracts

Status: PASS

## Evaluation Plan

Positive cases: an asynchronous save flow with retry, cancel, exit, and announcements; a multi-step form with managed focus and a reduced-motion link; a simple disclosure that declares recovery not applicable.

Negative cases (one targeted defect each): unreachable error state; missing retry; missing cancel; pointer-only interaction; silent failure state change; unmanaged focus in a multi-step flow; missing reduced-motion link; async flow declaring recovery not applicable; static claim with recovery content; transient state without an operation; state without an accessible name; unknown transition reference; contract reference mismatch; reduced-motion entry carrying a duration; retry on a non-idempotent operation; retry path in the wrong direction.

All fixtures are evaluation-only and must never be loaded during normal design execution.
