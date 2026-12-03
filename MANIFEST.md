# design-director v2.1.0 Manifest

## Core

122 guidance files are maintained across core, capability, policy, research, creative, QA, and handoff surfaces. Of these, 121 operational modules are loaded on demand; the remaining file is a navigation index.

- intent inference and Design Program creation
- adaptive planning, Operation Intent routing, and task/output classification
- capability-first routing with exact-operation provider probing
- question-first research, Visual Knowledge, and Reference Intelligence
- check-level Audit Coverage Ledger, separate from output-class Design Coverage
- optional concept-level Design Dials for variance, motion, and density trade-offs
- evidence-bound objective Visual Metrics without universal aggregate scoring
- dependency-free UI source metrics collector for common CSS/Tailwind consistency signals
- Reference Intelligence with explicit PRESERVE / EVOLVE / REINVENT modes and evidence-backed fidelity
- Reference Intake precedence: user references first, material-uncertainty research, or an original direction without mandatory browsing
- optional Site Review across pages, viewports, and safe journeys with explicit browser/screenshot/source evidence boundaries
- bounded Creative Search with computed pairwise diversity and reject/pivot semantics
- Visual World, Visual Synthesis, Design Hypothesis, Creative Brief, Visual Concepts, Creative Search, Medium Strategy, and provider-neutral CDIR
- generation orchestration with artifact evidence and lineage
- independent design / UX / production critique
- root-cause refinement, pivot, convergence, and recovery
- context economy, bounded budgets, and progressive disclosure
- Design Package compilation, design-system extraction, and implementation handoff
- decision, taste, rejection, reference, and artifact memory
- human gates and explicit degraded-capability paths
- canonical output classes and provider-neutral Medium Strategy with fallback deliverable eligibility
- durable Creative Search state and structured diversity axes

## Active semantic capabilities

16 capabilities are registered in `registries/capabilities.json`; providers are resolved only when the exact operation exists.

- `research`
- `browser_recon`
- `asset_research`
- `asset_generation`
- `typography_research`
- `motion_research`
- `design_system`
- `visual_qa`
- `ux_qa`
- `visual_workbench`
- `visual_artifact_generation`
- `visual_inspection`
- `procedural_visual_generation`
- `vector_artifact_generation`
- `motion_artifact_generation`
- `3d_artifact_generation`

Legacy `visual_canvas`, `visual_generation`, `implementation`, and `motion_implementation` are not active capabilities.

## Optional provider surface

- 15 provider cards under `providers/`
- 12 explicit provider states
- optional visual research / browser / workbench / generation / vector / motion / 3D providers
- no provider is a foundation dependency

## Research / visual knowledge

- 20 curated source families
- question-first research budgets (`FAST`, `STANDARD`, `DEEP`)
- visual evidence, decomposition, Visual Genome, reference synthesis, and reference boards
- freshness and conflict handling
- marginal-value stopping

## Domain packs (on demand)

10 runtime domains:

- product UI/UX
- marketing/web
- brand identity
- editorial/content
- illustration
- 3D/experiential
- motion graphics
- data visualization
- creative coding
- social/campaign

## Creative output classes

The design engine can classify and design for:

- product UI / dashboards / mobile UI
- marketing websites
- posters / social graphics / thumbnails
- logos / brand systems / SVG graphics
- editorial / illustration / data visualization
- motion graphics
- 3D / experiential experiences
- procedural / shader-based visual effects

The appropriate deliverable is task-specific; not every task requires a Design System.

## Schemas

69 JSON schemas cover design program, CDIR, creative brief, visual concepts, Creative Search, generation, critique, recovery, efficiency, benchmark, stress, handoff, design state, motion, QA, and supporting contracts.

## Evaluation

- 62 static evaluations
- 28 behavioral scenarios (runtime-external)
- 18 cross-modality benchmark cases
- 12 stress scenarios
- blind-pairwise subjective protocol
- weak-model resilience matrix
- evaluation fixture isolation

## Checkpoints

CP0–CP12 document the staged release lineage. CP13–CP20 record post-release contract/design-engine hardening. For the current integrated candidate, CP3 is recorded as `PASS (contract-level)`, CP17 as `PASS (contract + deterministic routing harness)`, CP20 as `PASS (contract + deterministic semantic validator + local fixture review)`, and CP12 release acceptance is `NOT_RUN` (see the checkpoint ledger and release result). The inspected `main` commit `85f0bbac151b266543fdc6b4d51a1346670d6af0` passed push-triggered CI run #2 (run ID `46958939385`). The earlier candidate record for PR #1 described a failed `renderer-security` attempt as run #14; preserve that as historical evidence, not as the result for this main-head commit. CP10 live quality/resource/pairwise execution, CP11 target-runtime stress execution, and live provider/runtime evidence remain `NOT_RUN` until observed in a capable host runtime.

## Package integrity

The installable skill payload inventory and per-file SHA-256 values are recorded in:

- `docs/release/RELEASE-MANIFEST.json`
- `docs/release/RELEASE-CHECKLIST.md`
- `docs/release/RELEASE-NOTES.md`

The Skills CLI installs the skill directly from this repository. The manifest is used for reproducible package-integrity checks; it is not a GitHub Release asset.
