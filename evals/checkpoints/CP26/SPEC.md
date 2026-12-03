# CP26 — System Source Intake Contracts

Status: PASS

## Specification

The canonical record is `schemas/system-source-intake.schema.json`; guidance is `research/system-source-intake.md`; the deterministic gate is `scripts/validate-cp26-system-source-intake.mjs`.

Required semantic invariants:
1. Source, fact, and conflict ids are unique.
2. Observations come only from inspected sources. An unavailable or denied source has a reason and an unresolved question that names it.
3. Every expected source type has a source entry. Stance matches source type.
4. Documentation or design sources older than the implementation are marked stale.
5. Observations that differ require a conflict record, and a conflict requires real disagreement. Open conflicts surface as questions.
6. A resolved value exists only without a conflict or from an adjudicated conflict whose authoritative source holds it. Adjudication follows the authority map unless it overrides it.
7. Fact basis equals the basis derived from observation stances.
8. The authority map is per category, never one universal order, and intent never outranks observation for observed-behavior categories.
9. The schema carries no provider or tool vocabulary.
10. The validator checks declared records only.
