# Workflow Authority and Module Boundaries

## 1. The Router is a consumer, not a second authority

The target architecture keeps existing routing dimensions separate. The new Module Resolver sits **after** the canonical selectors have produced their records.

| Dimension | Canonical owner | Durable record / registry | Resolver behavior |
|---|---|---|---|
| Requested action | `core/operation-routing.md` | `registries/operations.json`, `schemas/operation-intent.schema.json` | Consume resolved operation ID; do not reinterpret it |
| Workflow depth | `core/task-classification.md` | Task class in Preflight / Design State contracts | Consume class and chosen subgraph; do not create a second classifier |
| Reconstruction/inference | `core/responsive-inference.md` | `schemas/responsive-inference.schema.json` | Load only for reference/viewport adaptation |
| Deliverable family | Output-class contract | `schemas/output-class.schema.json`, `registries/output-classes.json` | Consume resolved output class; do not create another class list |
| Domain specialization | `core/domain-routing.md` | `registries/domains.json`, `registries/domain-routing.json`, `schemas/domain-selection.schema.json` | Consume active domains; preserve max 3 |
| Research questions | `research/question-planning.md` / router | `registries/research-routing.json`, `research/source-registry.json`, `schemas/research-plan.schema.json` | Load relevant research modules after material questions are known |
| Semantic operation need | `capabilities/broker.md` + capability escalation | `registries/capabilities.json`, `schemas/capability-requirement.schema.json` | Consume selected capability IDs and required operations |
| Provider executor | Capability Broker + provider/port contracts | `providers/*.md`, `ports/*.md`, capability provider lists | Load the exact provider card only after exact operation is chosen |
| Module knowledge | Proposed Module Index / Resolver | `MODULE-INDEX.json` | Select files that should enter context; no authority over design decisions |
| Canonical data contract | Individual schema/registry owner | `schemas/*.schema.json`, `registries/*.json` | Reference/execute; never copy the contract into the index |
| Task state | Design State | `schemas/design-state.schema.json`, `core/state.md` | Consume phase, IDs, blockers and next action |
| Phase context | Context Packets | `schemas/context-packet.schema.json`, `core/context-packets.md` | Retrieve a compact packet; do not replay transcript |
| Recovery/resume | Recovery and model-handoff | `capabilities/recovery.md`, `schemas/recovery-record.schema.json`, `schemas/model-handoff.schema.json` | Preserve selected module/phase/artifact refs; use existing bounded ladder |

## 2. Canonical workflow order

The authoritative sequence is `core/director.md`. `core/lifecycle.md` and the architecture reference are explanatory mirrors.

The dynamic graph is:

```text
UNDERSTAND
  → OPERATION INTENT
  → TASK CLASS / TASK MODE / OUTPUT CLASS
  → PREFLIGHT
  → TRIVIAL? ── yes → DIRECT EDIT + TARGETED CHECK
  → non-trivial → DESIGN PROGRAM
  → DOMAIN SELECTION / RESEARCH PLAN (when justified)
  → VISUAL KNOWLEDGE / REFERENCE INTELLIGENCE (when relevant)
  → VISUAL WORLD
  → SYNTHESIS → DESIGN HYPOTHESIS → CREATIVE BRIEF
  → VISUAL CONCEPTS (when justified)
  → CREATIVE SEARCH + DIVERSITY (when justified)
  → MEDIUM STRATEGY (when visual execution is in scope)
  → CDIR → GENERATION BRIEF
  → EXACT CAPABILITY OPERATION / PROVIDER
  → GENERATE / RETRIEVE / RENDER / INSPECT
  → DESIGN + UX + PRODUCTION REVIEW
  → REFINE / REOPEN / CONVERGE
  → GATES → DESIGN PACKAGE → IMPLEMENTATION HANDOFF
```

The Module Resolver adds a loading decision alongside this graph; it does not change phase order.

## 3. Domain Pack composition

The current ten domain IDs are defined by `registries/domains.json` and selected by `registries/domain-routing.json`. There are no physical domain folders. Each Domain Pack is a composition of existing modules and has no independent Skill entrypoint.

| Domain ID | Primary composition (existing modules only) | Conditional composition |
|---|---|---|
| `product-ui` | `creative/experience-architecture.md`, `creative/content.md`, `creative/interaction-contracts.md`, `qa/ux-judge.md` | `creative/data-visualization.md`, `creative/motion.md`, `qa/accessibility.md`, `qa/responsive.md` |
| `web-marketing` | `creative/visual-world.md`, `creative/synthesis.md`, `creative/creative-brief.md`, `creative/visual-concepts.md`, `creative/content.md` | `creative/creative-search.md`, `creative/image-direction.md`, `creative/effects.md`, `qa/design-judge.md`, `qa/whole-page-review.md` |
| `brand-identity` | `creative/brand.md`, `creative/visual-world.md`, `creative/typography.md`, `creative/image-direction.md` | `creative/illustration.md`, `creative/design-system.md`, `qa/design-system.md` |
| `editorial-content` | `creative/content.md`, `creative/typography.md`, `creative/visual-world.md`, `creative/synthesis.md` | `creative/image-direction.md`, `creative/visual-concepts.md`, `qa/design-judge.md` |
| `illustration` | `creative/illustration.md`, `creative/image-direction.md`, `creative/assets.md` | `creative/data-visualization.md`, `creative/3d.md`, `qa/design-judge.md` |
| `3d-experiential` | `creative/3d.md`, `creative/visual-world.md`, `creative/medium-strategy.md`, `capabilities/3d-artifact-generation.md` | `creative/motion.md`, `qa/production-judge.md`, performance-related policies |
| `motion-graphics` | `creative/motion.md`, `creative/visual-world.md`, `capabilities/motion-artifact-generation.md` | `creative/interaction-contracts.md`, `creative/3d.md`, `handoff/motion.md` |
| `data-visualization` | `creative/data-visualization.md`, `creative/content.md`, `qa/ux-judge.md` | `creative/interaction-contracts.md`, `qa/accessibility.md`, `qa/responsive.md` |
| `creative-coding` | `creative/creative-coding.md`, `creative/effects.md`, `capabilities/procedural-visual-generation.md` | `creative/3d.md`, `creative/motion.md`, `creative/illustration.md` |
| `social-campaign` | `creative/brand.md`, `creative/content.md`, `creative/image-direction.md` | `creative/illustration.md`, `creative/typography.md`, `qa/design-judge.md` |

These are **candidate compositions**, not mandatory bundles. The resolver loads only the modules whose phase triggers are met. A domain selection does not imply all files in its row are loaded. The active-domain ceiling remains three.

## 4. Capability packs

The capability registry remains the source of capability IDs, triggers, provider lists, operations, permissions and fallback semantics. The Module Index only maps each capability ID to existing guidance/port modules.

| Capability ID | Existing guidance / port modules | Provider-card rule |
|---|---|---|
| `research` | `research/router.md`, `research/question-planning.md`, `ports/research.md` | Resolved source/provider only |
| `browser_recon` | `capabilities/browser.md`, `ports/browser.md` | `agent-browser` or `host-browser` only after operation resolution |
| `asset_research` | `capabilities/assets.md`, `ports/assets.md`, `creative/image-direction.md` | Selected asset source only |
| `asset_generation` | `capabilities/assets.md`, `ports/assets.md`, `creative/assets.md` | Image generator only after generate/retrieve operation selected |
| `typography_research` | `capabilities/typography.md`, `creative/typography.md` | Font/retrieval provider only when font evidence needed |
| `motion_research` | `capabilities/motion.md`, `creative/motion.md` | Motion research source only when motion uncertainty is material |
| `design_system` | `capabilities/design-system.md`, `creative/design-system.md` | System provider only after systemization decision |
| `visual_qa` | `qa/browser-qa.md`, `qa/design-judge.md`, `capabilities/visual-inspection.md` | Browser/inspection provider after artifact exists |
| `ux_qa` | `qa/ux-judge.md`, `qa/accessibility.md`, `qa/responsive.md` | Browser provider only when rendered interaction check is needed |
| `visual_workbench` | `capabilities/visual-workbench.md`, `ports/visual-workbench.md` | Stitch/Figma card after exact operation/permissions probe |
| `visual_artifact_generation` | `capabilities/visual-artifact-generation.md`, `capabilities/generation-contract.md`, `ports/visual-artifact-generation.md` | Exact generator/workbench provider after Medium Strategy |
| `visual_inspection` | `capabilities/visual-inspection.md`, `ports/visual-inspection.md` | Render/inspection provider for actual artifact |
| `procedural_visual_generation` | `capabilities/procedural-visual-generation.md`, `creative/creative-coding.md`, `creative/effects.md` | No enabled provider in current registry; specification-only where allowed |
| `vector_artifact_generation` | `capabilities/vector-artifact-generation.md`, `creative/illustration.md` | No enabled provider in current registry; specification-only where allowed |
| `motion_artifact_generation` | `capabilities/motion-artifact-generation.md`, `creative/motion.md`, `handoff/motion.md` | No enabled provider in current registry; motion specification where allowed |
| `3d_artifact_generation` | `capabilities/3d-artifact-generation.md`, `creative/3d.md` | No enabled provider in current registry; 3D specification where allowed |

## 5. Provider resolution

No provider catalogue is duplicated. Provider IDs remain in `registries/capabilities.json` and their cards remain in `providers/*.md`.

Load a provider card only after:
1. a semantic capability is required;
2. a concrete required operation is identified;
3. medium/fidelity constraints are known (where applicable);
4. the broker selects a provider candidate;
5. exact operation/permission/quota/auth probe is needed.

The dynamic `providers/<resolved-provider>.md` entry in the current Skill disclosure map is a path pattern, not a literal file. It must resolve to one exact provider card at runtime.

## 6. Module load triggers

The Module Index will define load trigger profiles, not duplicate entire workflow prose:

- `CORE_OPERATION_RESOLUTION`: when resolving operation/task/preflight.
- `CORE_NON_TRIVIAL_WORKFLOW`: after TRIVIAL is ruled out.
- `DOMAIN_SELECTED`: when a Domain Selection record names the module's domain.
- `RESEARCH_QUESTION_MATERIAL`: when material research remains unresolved.
- `CREATIVE_PHASE_ACTIVE`: when Director Core enters the relevant creative phase.
- `CAPABILITY_SELECTED`: after a semantic capability is selected.
- `EXACT_PROVIDER_SELECTED`: after exact broker provider/operation selection.
- `SCHEMA_AUTHORING_OR_REPAIR`: when creating/changing a record or diagnosing a schema error.
- `QA_REQUIRED_BY_OUTPUT_CLASS`: when the output-class/package policy requires the QA module.
- `HANDOFF_REQUESTED_OR_REACHED`: when packaging/handoff becomes active.
- `RECOVERY_OR_RESUME`: only on failure, interruption or model/session transfer.

A link in Markdown is a reference, not a load trigger. Optional dependencies are evaluated only when their own trigger is satisfied.

## 7. Authority and sequence conflict decisions

1. `core/director.md` remains the only canonical phase-sequence owner.
2. `core/lifecycle.md` and the architecture diagram remain explanatory mirrors.
3. `SKILL.md` carries a compressed routing summary and hard invariants, not a second full lifecycle.
4. `core/operation-routing.md`, `core/task-classification.md`, Domain Selection, Output Class and Capability Broker keep their separate owners.
5. Module Resolver consumes the resulting IDs/phase and decides file loading only.
6. Provider card loading remains after the exact operation; no provider is loaded just because its domain was selected.
