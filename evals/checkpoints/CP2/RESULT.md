# CP2 — Capability

Status: PASS (contract-level)

## Review

The v2 capability layer is canonicalized. Legacy active capability IDs and their capability files are removed from the runtime surface. Visual workbench, full visual artifact generation, and visual inspection are separate semantic capabilities. Procedural/vector/motion/3D capabilities are recognized without mandatory providers and degrade explicitly when execution is unavailable.

## Verification

- `npm test` — PASS
- `npm run cp2:audit` — PASS
- `npm run validate` — PASS
- `npm run schema:audit` — PASS
- `npm run architecture:audit` — PASS
- `npm run behavior:audit` — PASS
- `npm run reconcile:audit` — PASS
- `npm run final:audit` — PASS
- legacy capability files — absent
- active registry legacy IDs — absent

## Checkpoint Identity

Commit: to be recorded after final tree verification.

Working tree: CLEAN expected.
