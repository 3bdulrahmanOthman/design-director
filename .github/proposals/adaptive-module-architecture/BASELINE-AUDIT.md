# AM-00 — Current Main Baseline and Architecture Audit

**Status:** Static source audit completed; host/runtime loading evidence not available in this pass.  
**Reviewed source:** `main` at `caf37bdad41124b2f39a873e49bb859c0dc25436`.  
**Work branch:** `architecture/adaptive-module-loading`, based on the reviewed main SHA.  
**Related feature:** #29 remains separately scoped.

## 1. Scope and evidence

This audit re-read the current entry Skill, canonical routing files, domain/capability/output/operation registries, context/state/recovery contracts, creative contracts, QA/handoff/system-governance modules, relevant schemas/templates/validators, architecture reference, release boundary and the existing test runner.

The Git tree at the reviewed SHA contains **1,138 tracked files**. Direct file counts for the major architectural areas were:

| Area | Files |
|---|---:|
| `core/` | 18 |
| `creative/` | 29 |
| `research/` | 20 |
| `capabilities/` | 18 |
| `policies/` | 10 |
| `qa/` | 27 |
| `handoff/` | 5 |
| `providers/` | 15 |
| `ports/` | 6 |
| `adapters/` | 1 |
| `schemas/` | 78 |
| `templates/` | 66 |
| `registries/` | 11 |
| `scripts/` | 63 |
| `tests/` | 8 |

The numbers are repository inventory counts, not counts of files automatically injected into model context.

### Entry Skill and existing disclosure map

- `SKILL.md`: 496 total lines, including frontmatter; 480 body lines.
- `scripts/validate-skill.mjs` and `scripts/context-audit.mjs` enforce the 480-body-line ceiling.
- The existing Progressive Disclosure Map spans approximately 142 lines and declares 132 Markdown references.
- 131 of those paths resolve to actual Markdown files in the source tree; one path is the dynamic provider pattern `providers/<resolved-provider>.md`.
- The existing disclosure map is not proof that every listed file is read at activation. The Skill itself says not to preload all tools/references/domains.
- The map and the reconciliation validator do create a maintenance burden: every eligible Markdown module must be indexed, and the list consumes entrypoint body lines.

### Domain and routing inventory

- `registries/domains.json`: 10 domain IDs.
- `registries/domain-routing.json`: 18 output-class routes, 10 activation signals, `maxActiveDomains = 3`.
- `schemas/domain-selection.schema.json`, `templates/domain-selection.json`, and `scripts/validate-cp17-domain-research-routing.mjs` already define and validate the durable Domain Selection.
- The repository does **not** currently contain physical `domains/` or `domain-packs/` directories. Domain packs are reasoning selections/compositions of existing canonical modules, not separate installable Skills.

Domain IDs:

`product-ui`, `web-marketing`, `brand-identity`, `editorial-content`, `illustration`, `3d-experiential`, `motion-graphics`, `data-visualization`, `creative-coding`, `social-campaign`.

### Operation, task and output routing inventory

- Operations are owned by `registries/operations.json` and resolved by `core/operation-routing.md` / `schemas/operation-intent.schema.json`.
- Task-class vocabulary is owned by `core/task-classification.md`: TRIVIAL, SIMPLE, STANDARD, COMPLEX, EXPLORATORY.
- Reconstruction vs design inference is a separate task-mode contract in `core/responsive-inference.md` and `schemas/responsive-inference.schema.json`.
- Output-class definitions and per-class behavior are owned by `schemas/output-class.schema.json` and `registries/output-classes.json`.
- These dimensions must remain independent. A Module Resolver must not become a second task classifier, operation router, output-class registry or domain selector.

### Capability/provider inventory

- `registries/capabilities.json` contains 16 semantic capability records.
- The canonical capability-shape contract is `schemas/capability.schema.json`.
- Capability requirements/escalation use `schemas/capability-requirement.schema.json`, `core/capability-escalation.md` and `scripts/validate-capability-escalation.mjs`.
- `capabilities/broker.md` resolves capability → exact operation → provider probe → best-fit provider → minimal operation → compact result.
- Provider cards live in `providers/*.md`; ports live in `ports/*.md`. There is no separate canonical `providers.json` registry.
- Four recognized capabilities currently have no execution provider: `procedural_visual_generation`, `vector_artifact_generation`, `motion_artifact_generation`, and `3d_artifact_generation`. Their explicit specification-only/degradation semantics must be preserved.
- Provider cards are loaded only after the exact required operation and provider have been resolved. Do not load all provider cards at entry.

### Durable state and recovery inventory

- `schemas/design-state.schema.json` owns the canonical state shape; `core/state.md` explains compact reference-based state.
- `schemas/context-packet.schema.json` and `core/context-packets.md` already define phase-scoped PROGRAM / EVIDENCE / CREATIVE / GENERATION / JUDGE / HANDOFF packets.
- `capabilities/recovery.md`, `capabilities/recovery-matrix.json`, `schemas/recovery-record.schema.json`, and `core/model-handoff.md` define bounded recovery, state preservation and resume.
- The new architecture must reuse these systems, not create another memory database, state schema or transcript archive.

## 2. Canonical workflow authority

`core/director.md` explicitly declares itself authoritative for the canonical creative path and for other guidance files.

Its current order is:

```text
Intent / Operation Intent / classification / preflight
→ Design Program (non-trivial)
→ Domain and Research Plan (when needed)
→ Visual Knowledge + Reference Intelligence (when relevant)
→ Visual World (non-trivial visual work)
→ Visual Synthesis → Design Hypothesis → Creative Brief
→ Visual Concepts (when justified)
→ Creative Search + diversity gate (when justified)
→ Medium Strategy (when visual execution is in scope)
→ CDIR → Generation Brief → exact-operation routing
→ generate/edit → retrieve → render/inspect → independent evaluation
→ refine/pivot → converge → Design Package → implementation handoff
```

This must not be replaced by a new generic STANDARD/COMPLEX/EXPLORATORY router. Existing task class already handles workflow depth; output class/domain/capability/operation each remain their own authority.

## 3. Existing module and execution infrastructure

### Markdown guidance candidates

- 131 actual paths are already discoverable through the current Skill disclosure map.
- The map includes core, research, creative, capabilities, handoff, providers (dynamic pattern), QA, policies, ports and adapters.
- Most current paths can become Module Index entries without moving files.
- The capability registry plus module index should compose domain/capability packs from existing files rather than create parallel folders.

### Machine-readable resources

At the reviewed source, the repository has:
- 78 canonical JSON Schemas;
- 66 templates;
- 11 registries;
- 63 scripts, including 55 `scripts/validate-*.mjs` files.

These are not all context modules. Schema/template references should be invoked only for authoring or a concrete validation need; deterministic validators should be executed and return compact findings. Registries should be queried narrowly where tooling permits.

### Existing QA and handoff authorities

The architecture already owns:
- Design / UX / Production Judges and reviewer-independence policy;
- Bolder Pass and Anti-pattern Registry;
- Craft Floor;
- Whole-Page Review (one COMPONENT, one SECTION, one WHOLE_PAGE scale);
- Design Coverage and Audit Coverage;
- Claim Integrity, Render Attestation and Visual Inspection;
- Package Integrity and output-class policies;
- Design Package, Implementation Handoff, Handoff Fidelity and Definition of Done;
- CP26–CP29 System Source Intake, System Relationship, System Proof/Governance and Package System Binding.

The Module Index must connect to these owners and must not add a parallel QA engine, score, approval state machine or handoff schema.

## 4. Workflow documentation overlap

| File | Actual authority / role | Required treatment |
|---|---|---|
| `core/director.md` | Sole canonical phase-order authority | Keep authoritative |
| `core/lifecycle.md` | Dynamic graph illustration of the Director sequence | Mirror and point to Director Core; do not become a second sequence owner |
| `DESIGN-DIRECTOR-ARCHITECTURE.md` | Maintainer reference; declares it mirrors Director Core | Keep as architecture reference, reconcile its diagram when sequence changes |
| `SKILL.md` | Compact entrypoint and workflow summary | Retain only minimum route and invariants; avoid a second full manual |
| `creative/visual-world.md`, `creative/cdir.md`, `creative/generation-brief.md` | Local phase subsequences and contract boundaries | Keep scoped subsequences; do not require each to reproduce the full lifecycle |
| `creative/art-direction.md` | Domain guidance with a creative chain summary | Review during migration to ensure it does not contradict Director Core |

## 5. Historical documents that must not be treated as current authority

`docs/CP0-CANONICAL-AUTHORITY.md`, `docs/CP0-CANONICAL-AUTHORITY.json`, `docs/CP0-RESULT.md`, and `docs/CP0-CONFLICT-REPORT.md` describe a **v1.2.8 → v2 migration baseline**. Their historical canonical-source map includes names such as the older `visual_generation` / `visual_canvas` capability aliases. The current main has since completed CP2–CP29. These documents are historical evidence and must not be reused as the current Contract Ownership Index without reconciliation.

`docs/CP0-DECISIONS.md` explicitly updates the current creative sequence and says the current canonical order belongs to `core/director.md`.

## 6. Existing validation and governance constraints

- `scripts/validate-skill.mjs`: validates frontmatter, name/version, Disclosure Map paths/duplicates, ports coverage, and 480-body-line ceiling.
- `scripts/context-audit.mjs`: rejects anti-pattern instructions and requires key concepts; inspects selected high-risk modules/policies.
- `scripts/validate-reconciliation.mjs`: R02–R17 checks version, canonical examples, provider/source namespaces, disclosure coverage, full architecture tree, registries and cross-document consistency.
- `tests/run-tests.mjs`: runs package/security/schema/routing/CP0–CP29/recovery/efficiency/Handoff/QA/release/experimental-boundary/reconciliation/benchmark/final audits.
- PR #30 protects the exact `experimental/` release boundary through `tests/experimental-boundary.test.mjs`. Do not introduce ad hoc release exclusions.

## 7. Gaps evidenced by this audit

1. No machine-readable Module Index currently maps all discovered guidance modules to stable module IDs, load policy and activation reasons.
2. No separate Module Resolver currently composes a phase-specific list from the existing Operation/Task/Output/Domain/Capability records.
3. No machine-readable contract ownership index connects canonical artifacts, schemas, templates, validators, producers and consumers as one auditable map.
4. No explicit dependency graph contract exists for module dependencies; Markdown links/disclosure references are not sufficient to distinguish mandatory dependencies from optional related reading.
5. No load-trace contract currently distinguishes discovered paths from actual content reads, script execution and returned tool output per host.
6. Existing context economy, CP8 efficiency budgets and Context Packets are useful foundations, but they do not provide per-module actual token attribution in every host.
7. Current disclosure maintenance is coupled to a large entrypoint map and reconciliation coverage checks, creating a reason to move the inventory into a machine-readable proposal first and only then update the installed entrypoint.

## 8. Explicitly unverified in CP0

This static source audit does **not** prove:
- which paths Qoder/Codex/Claude actually read into model context;
- per-file actual token usage in a host that does not expose it;
- that a Module Index file will automatically be executed by a host;
- live provider behavior or artifact operations;
- runtime visual quality.

Those are AM-04 and AM-06/AM-07 evidence requirements. This report records repository truth only.
