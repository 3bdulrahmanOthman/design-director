# CP0 — v2 Canonical Architecture Reconciliation Result

**Baseline:** `design-director` v1.2.8 / package version 1.0.0 archive
**Target:** v2 Creative Design Engine
**Baseline files reconciled:** 252

## Status

**PASS — canonical reconciliation complete.**

The existing outer architecture is preserved. The creative middle is scheduled for a controlled rewrite. Frontend implementation authority is removed from the v2 design boundary. No provider (image model, Figma, Stitch, Canvas, 3D, Motion) is mandatory.

## File actions

| Action | Count |
|---|---:|
| KEEP | 59 |
| EXTEND | 73 |
| REWRITE | 34 |
| MOVE | 2 |
| DEPRECATE | 3 |
| REMOVE_AFTER_MIGRATION | 3 |
| HISTORY | 78 |
| **Total** | **252** |

## Files that will disappear after migration

- `capabilities/implementation.md`
- `capabilities/motion-implementation.md`
- `capabilities/visual-generation.md`

## Files moved/renamed

- `capabilities/canvas.md` → `capabilities/visual-workbench.md`
- `templates/ART-DIRECTION.md` → `templates/CREATIVE-BRIEF.md`

## Compatibility bridges

- `schemas/direction.schema.json` → deprecated in favor of `schemas/visual-concept.schema.json`
- `templates/DIRECTION.md` → deprecated in favor of `templates/VISUAL-CONCEPT.md`
- `templates/direction.yaml` → deprecated in favor of `templates/visual-concept.yaml`

## New planned v2 files

38 files are planned as new v2 surfaces. These are not yet implemented; they are part of the migration contract only.

## Canonical invariants

1. One canonical source per concept.
2. `Design Package` is the universal design output; `DESIGN.md` is a compiled child artifact for applicable product/UI work.
3. Frontend implementation is outside `design-director` authority.
4. `visual_workbench` and `visual_artifact_generation` are separate semantic capabilities.
5. Image generation is optional.
6. 3D and motion are medium decisions, never defaults.
7. Generator and evaluator are logically separate.
8. Legacy v1 direction/implementation capability IDs are compatibility-only during migration.
9. v1 checkpoint/benchmark evidence remains immutable.
10. No v2 creative implementation starts before this canonical map remains green.

## Verification

Baseline suite after staging:

- `npm test` — PASS (all existing tests)
- `npm run validate` — PASS
- `npm run reconcile:audit` — PASS
- `node scripts/validate-cp0-reconciliation.mjs` — PASS

The v2 validator reports:

`CP0_RECONCILIATION_OK baseline=252 actions={KEEP:59,EXTEND:73,REWRITE:34,MOVE:2,HISTORY:78,DEPRECATE:3,REMOVE_AFTER_MIGRATION:3} new=38`

## Important boundary

This checkpoint reconciles the migration plan only. It does **not** claim that v2 runtime behavior, live providers, visual generation quality, or the new creative engine have been implemented yet.
