# CP0 — Conflict Report

This is the pre-rewrite conflict map. The conflicts are intentional in the v1 baseline and become blockers only if left unresolved during migration.

## C-01 — Implementation Authority Leak

Current runtime contracts still expose `implementation` and `motion_implementation` as active capabilities, and `providers/project-runtime.md` explicitly allows project-local modification. In v2 these become downstream handoff/implementation concerns.

Resolution: remove the two capabilities after migration; keep only implementation handoff; reframe project-runtime/playwright/rendered-prototype as downstream/preview infrastructure.

## C-02 — Visual Generation / Canvas Conflation

`visual_canvas` and `visual_generation` overlap, while `asset_generation` is the only route to `approved-image-generator`. This forces full visual artifacts into UI/canvas semantics.

Resolution: canonicalize `visual_workbench`, `visual_artifact_generation`, and `visual_inspection`. Image generation becomes an optional provider, not a foundation.

## C-03 — Direction vs Visual Concept

`direction.schema.json`, `DIRECTION.md`, `direction.yaml`, and `ART-DIRECTION.md` form one v1 direction model. V2 needs a distinct creative brief → visual concept → CDIR chain.

Resolution: introduce `visual-concept.schema.json`; keep direction as a compatibility bridge only.

## C-04 — Design System as False End State

The current lifecycle and handoff language can make systemization look like the universal endpoint. That is wrong for posters, logos, motion, and 3D artifacts.

Resolution: `Design Package` becomes the universal final output; the design system is a task-specific child artifact.

## C-05 — HTML Render as Creative Fallback

`rendered-prototype` is currently attached to `visual_canvas`/`visual_generation`. Without a dedicated canvas, that path can turn creative exploration into project HTML.

Resolution: rendered prototype becomes preview/verification infrastructure, never the creative default. Without a visual execution provider, return a specification-only state.

## C-06 — Critique Without Creative Search

Current critique is strong on localized issues but does not force independent candidate search, reject-all, or concept-level pivot.

Resolution: add Creative Search + independent Design/UX/Production judges + root-cause pivot.

## C-07 — Taste Without Persistent Memory

`creative/taste.md` stores taste vocabulary but not durable accepted/rejected artifact history.

Resolution: add core/taste-memory.md and schemas/taste-memory.schema.json; retrieve task-relevant memory only.

## C-08 — Domain Coverage Declared, Not Fully Materialized

`registries/domains.json` declares social/campaign and other packs, while the repository does not have a one-file-per-domain pack for every declared domain.

Resolution: do not multiply files blindly. Add domain files only when the domain introduces materially different design reasoning; otherwise compose from shared creative modules.


## Conflict Exit Criteria

- one canonical capability name per semantic need
- no implementation capability in the Director registry
- no direct HTML-first creative fallback
- direction schema is compatibility-only
- Design Package is universal final design output
- generator and evaluator are logically separate
- 3D/motion are selected by medium strategy, not defaults
- v2 state can trace concepts/branches/artifacts
- all v1 evidence remains immutable
