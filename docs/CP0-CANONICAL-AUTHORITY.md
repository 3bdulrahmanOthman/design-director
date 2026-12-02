# CP0 — Canonical Architecture Reconciliation

**Baseline:** design-director v1.2.8 / package v1.0.0
**Target:** v2 Creative Design Engine rewrite
**Baseline files reconciled:** 252

## Decision
The outer architecture is preserved. The creative middle is rewritten. Frontend implementation authority is removed from the Design Director and replaced by a strict implementation handoff. Legacy v1 concepts remain only as explicit compatibility bridges until the migration is complete.

## Action Counts

| Action | Count | Meaning |
|---|---:|---|
| KEEP | 59 |  |
| EXTEND | 73 |  |
| REWRITE | 34 |  |
| MOVE | 2 |  |
| DEPRECATE | 3 |  |
| REMOVE_AFTER_MIGRATION | 3 |  |
| HISTORY | 78 | immutable baseline |

## Files That Will Actually Disappear

- `capabilities/implementation.md` → removed after all references migrate; replacement is `handoff/implementation.md`.
- `capabilities/motion-implementation.md` → removed after all references migrate; replacement is `handoff/motion.md + external implementation agent`.
- `capabilities/visual-generation.md` → removed after all references migrate; replacement is `visual-artifact-generation + visual-inspection`.

## Deprecated During Compatibility Window

- `schemas/direction.schema.json` → `schemas/visual-concept.schema.json`.
- `templates/DIRECTION.md` → `templates/VISUAL-CONCEPT.md`.
- `templates/direction.yaml` → `templates/visual-concept.yaml`.

## Renamed / Moved

- `capabilities/canvas.md` → `capabilities/visual-workbench.md`.
- `templates/ART-DIRECTION.md` → `templates/CREATIVE-BRIEF.md`.

## Canonical Sources

| Concept | Single canonical source | Legacy/secondary sources |
|---|---|---|
| `entrypoint` | `SKILL.md` | explicit mirrors/legacy bridges only |
| `architecture` | `DESIGN-DIRECTOR-ARCHITECTURE.md` | explicit mirrors/legacy bridges only |
| `design_program` | `core/design-program.md` | explicit mirrors/legacy bridges only |
| `state` | `schemas/design-state.schema.json` | explicit mirrors/legacy bridges only |
| `capabilities` | `registries/capabilities.json` | explicit mirrors/legacy bridges only |
| `domains` | `registries/domains.json` | explicit mirrors/legacy bridges only |
| `visual_knowledge` | `research/visual-genome.md` | explicit mirrors/legacy bridges only |
| `creative_brief` | `schemas/creative-brief.schema.json` | explicit mirrors/legacy bridges only |
| `visual_concept` | `schemas/visual-concept.schema.json` | explicit mirrors/legacy bridges only |
| `cdir` | `schemas/cdir.schema.json` | explicit mirrors/legacy bridges only |
| `medium_strategy` | `schemas/medium-strategy.schema.json` | explicit mirrors/legacy bridges only |
| `visual_artifact` | `schemas/visual-artifact.schema.json` | explicit mirrors/legacy bridges only |
| `design_package` | `schemas/design-package.schema.json` | explicit mirrors/legacy bridges only |
| `taste_memory` | `schemas/taste-memory.schema.json` | explicit mirrors/legacy bridges only |
| `artifact_branch` | `schemas/artifact-branch.schema.json` | explicit mirrors/legacy bridges only |
| `review_findings` | `schemas/review.schema.json` | explicit mirrors/legacy bridges only |
| `motion_contract` | `schemas/motion.schema.json` | explicit mirrors/legacy bridges only |
| `design_system` | `schemas/design-system.schema.json` | explicit mirrors/legacy bridges only |
| `asset_manifest` | `schemas/asset-manifest.schema.json` | explicit mirrors/legacy bridges only |
| `evidence` | `schemas/evidence.schema.json` | explicit mirrors/legacy bridges only |
| `gates` | `schemas/gate.schema.json` | explicit mirrors/legacy bridges only |
| `preflight` | `schemas/preflight.schema.json` | explicit mirrors/legacy bridges only |
| `provider_state` | `schemas/provider-state.schema.json` | explicit mirrors/legacy bridges only |
| `research_sources` | `research/source-registry.json` | explicit mirrors/legacy bridges only |
| `checkpoint_identity` | `evals/checkpoints/canonical-map.json` | explicit mirrors/legacy bridges only |

## Critical Conflicts

### implementation_authority

Affected files: `SKILL.md`, `DESIGN-DIRECTOR-ARCHITECTURE.md`, `core/lifecycle.md`, `capabilities/implementation.md`, `capabilities/motion-implementation.md`, `providers/project-runtime.md`, `providers/rendered-prototype.md`, `registries/capabilities.json`, `scripts/final-audit.mjs`, `scripts/validate-manifests.mjs`, `scripts/validate-architecture-coverage.mjs`, `evals/evals.json`, `evals/scenarios.json`

### visual_generation_authority

Affected files: `SKILL.md`, `DESIGN-DIRECTOR-ARCHITECTURE.md`, `capabilities/visual-generation.md`, `capabilities/canvas.md`, `creative/visual-generation.md`, `providers/rendered-prototype.md`, `providers/stitch.md`, `registries/capabilities.json`, `scripts/final-audit.mjs`, `scripts/validate-manifests.mjs`, `scripts/validate-architecture-coverage.mjs`

### direction_authority

Affected files: `DESIGN-DIRECTOR-ARCHITECTURE.md`, `templates/ART-DIRECTION.md`, `templates/DIRECTION.md`, `templates/direction.yaml`, `schemas/direction.schema.json`, `scripts/validate-reconciliation.mjs`, `scripts/validate-schemas.mjs`, `evals/REGRESSION-CORRECTIONS.md`

### design_system_end_state

Affected files: `DESIGN-DIRECTOR-ARCHITECTURE.md`, `core/lifecycle.md`, `qa/definition-of-done.md`, `handoff/package.md`, `templates/DESIGN.md`


## New Canonical Concepts

- `core/design-program.md`
- `core/taste-memory.md`
- `core/design-branching.md`
- `core/stopping.md`
- `creative/synthesis.md`
- `creative/visual-concepts.md`
- `creative/cdir.md`
- `creative/medium-strategy.md`
- `creative/motion-choreography.md`
- `creative/spatial-scene.md`
- `creative/procedural-visuals.md`
- `capabilities/visual-workbench.md`
- `capabilities/visual-artifact-generation.md`
- `capabilities/visual-inspection.md`
- `capabilities/procedural-visual-generation.md`
- `capabilities/vector-artifact-generation.md`
- `capabilities/motion-artifact-generation.md`
- `capabilities/3d-artifact-generation.md`
- `capabilities/design-lint.md`
- `handoff/motion.md`
- `schemas/design-program.schema.json`
- `schemas/creative-brief.schema.json`
- `schemas/visual-concept.schema.json`
- `schemas/cdir.schema.json`
- `schemas/medium-strategy.schema.json`
- `schemas/visual-artifact.schema.json`
- `schemas/design-package.schema.json`
- `schemas/taste-memory.schema.json`
- `schemas/artifact-branch.schema.json`
- `templates/CREATIVE-BRIEF.md`
- `templates/VISUAL-CONCEPT.md`
- `templates/visual-concept.yaml`
- `templates/DESIGN-PACKAGE.md`
- `templates/MOTION-PACKAGE.md`
- `templates/3D-PACKAGE.md`
- `templates/LOGO-PACKAGE.md`
- `templates/POSTER-PACKAGE.md`
- `scripts/validate-cp0-reconciliation.mjs`

## Rule
No v2 implementation phase begins until all canonical concepts have exactly one source of truth and all files marked `REMOVE_AFTER_MIGRATION` or `DEPRECATE` are either migrated or explicitly bridged.


## CP2 update

Capability authority migrated from v1 names to:

- `visual_workbench`
- `visual_artifact_generation`
- `visual_inspection`
- `procedural_visual_generation`
- `vector_artifact_generation`
- `motion_artifact_generation`
- `3d_artifact_generation`

The v1 capability names `visual_canvas`, `visual_generation`, `implementation`, and `motion_implementation` are no longer active registry authorities after CP2.
