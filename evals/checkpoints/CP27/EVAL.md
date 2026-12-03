# CP27 — System Relationship Modes and Contract Strengthening

Status: PASS

## Evaluation Plan

Positive cases: one bundle per mode, and a legacy design-system record with no contracts.

Negative cases (one targeted defect each): `MIGRATE` as a mode; adopt with changes; adopt that mutates; extend that modifies; evolve without identity anchor; consumers affected without migration; decided replace without approved migration; new direction retaining identity; new direction without uninherited identity; replace without retirement; parallel mutating production; parallel affecting consumers; retained target changed; unresolved evidence; blocking question on a decided record; unresolved, cyclic, mixed-category, and primitive aliases; undeclared variants; component using a primitive or unknown token; unknown default state; enum without values; interactive without keyboard; unresolved pattern member; pattern cycle; bad cardinality; breaking without major bump; removal not breaking; removed id still present; breaking under extend; unresolved deprecation replacement; unknown token field.

All fixtures are evaluation-only and must never be loaded during normal design execution.
