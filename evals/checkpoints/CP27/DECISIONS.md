# CP27 — System Relationship Modes and Contract Strengthening

Status: PASS

## Decisions

- `MIGRATE` is not a mode. It is a migration plan inside `EVOLVE` or `REPLACE`, and the schema rejects it as a mode.
- No new compiler. The existing design-system record gains optional contracts, so legacy records stay valid and direction-first compilation is unchanged.
- Existing consumers are protected by requiring an approved migration when `EVOLVE` or `REPLACE` affects them.
- `PARALLEL` is isolated from production by construction, and promotion would be a separate relationship decision.
- Compatibility metadata is checked for honesty (removals, major bumps), not for correctness of the real system.
- Guidance extends `creative/design-system.md`. No new SKILL.md disclosure line is added.
