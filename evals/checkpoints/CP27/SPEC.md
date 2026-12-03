# CP27 — System Relationship Modes and Contract Strengthening

Status: PASS

## Specification

Records: `schemas/system-relationship.schema.json` and the strengthened `schemas/design-system.schema.json`. Guidance: `creative/design-system.md`. Gate: `scripts/validate-cp27-system-relationship.mjs`.

Required semantic invariants:
1. `ADOPT` has no changes, no mutation, and no consumer impact. `EXTEND` is additive only.
2. `EVOLVE` keeps an identity anchor and names what may evolve. `NEW_DIRECTION` names uninherited identity, retains no identity, and carries direction approval.
3. `REPLACE` retires something and carries direction approval. `EVOLVE` and `REPLACE` with affected consumers need a migration plan, and a decided record needs it approved.
4. `PARALLEL` has no production mutation, consumer impact, migration, or changes, and names its scope.
5. A retained anchor is not changed. Evidence resolves, and a decided record has no blocking open question.
6. Alias lineage resolves, has no cycle, stays in one category, and variants use declared axes. Primitives carry no alias or variants.
7. Components use semantic tokens, have a valid default state, enum values, keyboard support when interactive, and usage and anti-usage.
8. Pattern members resolve, cardinality is valid, and patterns do not cycle.
9. Removals are breaking, breaking changes bump the major version, additive changes bump the minor version, and `ADOPT`, `EXTEND`, and `PARALLEL` carry no breaking change.
10. The validator checks declared records only.
