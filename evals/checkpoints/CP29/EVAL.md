# CP29 — Package System Binding

Status: PASS

## Evaluation Plan

Positive cases: a fully bound approved package, a legacy unbound package, and a draft package with a compiled system.

Negative cases (one targeted defect each): reference without version; unresolved proof; proof version mismatch; unresolved governance; governance version mismatch; retired system; governance and proof disagreement; approved without proof; approved with a partial proof; final without governance; final with draft, deprecated, or ungoverned system; binding on a not-applicable system; malformed version.

All fixtures are evaluation-only and must never be loaded during normal design execution.
