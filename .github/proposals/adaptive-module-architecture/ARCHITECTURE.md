# Target Architecture

## 1. One installable Skill

Design Director remains one installable Skill with one `SKILL.md` entry point. Domain-specific expertise is composed from existing guidance modules. Domains do not become separate Skills.

The intended layers are:

```text
One Design Director Skill
  └─ Entry Skill / authority / invariants
      └─ Adaptive Workflow Router
          ├─ Operation Routing
          ├─ Task Classification
          ├─ Output Class
          ├─ Domain Selection (max 3 active)
          └─ Capability Requirements
              └─ Module Index / Resolver
                  ├─ Core Modules
                  ├─ Domain Modules
                  ├─ Capability Modules
                  ├─ Policies
                  └─ Contract / Schema / Validator references
                      └─ Executable Tools
                          ├─ Registry queries
                          ├─ Schema and reference validation
                          ├─ Artifact compilers
                          ├─ Provider adapters
                          └─ Render / inspection operations
                              └─ Durable Design State
                                  ├─ Program and phase
                                  ├─ Decisions and stable IDs
                                  ├─ Artifact and evidence refs
                                  ├─ Gates and approvals
                                  └─ Recovery / resume point
```

This is a control and loading architecture, not an instruction to execute every layer on every task.

## 2. Keep routing dimensions independent

| Dimension | Question | Existing authority |
|---|---|---|
| Operation | What action is requested? | `core/operation-routing.md` |
| Task class | How much workflow is justified? | Existing task classification / preflight |
| Output class | What kind of deliverable is expected? | Design Program / output-class rules |
| Domain | Which design specialization is active? | `core/domain-routing.md`, `registries/domains.json` |
| Capability | Which operation must be performed? | Capability registry and `capabilities/broker.md` |
| Provider | Which exact executor can perform that operation? | Existing Ports / Adapters / Providers / Broker |
| Module | Which instructions/knowledge must enter context? | New Module Index and Resolver |
| Contract | Who owns a canonical decision or record? | Existing schemas and a new ownership index |

A domain is not a provider. A capability is not a domain. A module is not a contract. Selecting a domain does not automatically call a provider.

Preserve the existing maximum of three active domains. Do not create a second complexity classifier that overrides task class or output class.

## 3. Adaptive Workflow Router

The router composes an execution plan from:

- operation and task class;
- output class and requested deliverable;
- active domain selection;
- material unknowns and uncertainty;
- user constraints and references;
- required capabilities;
- current Design State and prior approved decisions.

The router chooses the minimum sufficient workflow. It may activate a research, exploration, review or recovery path when justified. It must preserve direct/simple paths.

## 4. Module Index and Resolver

The Module Index is a machine-readable catalogue of existing canonical resources. It records module identity, path, purpose, activation triggers, required and conditional dependencies, contracts, schemas, validators, outputs and explicit non-responsibilities.

The Resolver:
1. receives the router's execution plan;
2. selects modules whose triggers match;
3. recursively resolves only required dependencies;
4. evaluates optional dependencies only when their trigger is satisfied;
5. checks graph and path validity;
6. emits a compact ordered load plan with reasons and expected cost.

The dependency graph must be acyclic. A Markdown link does not create an implicit load dependency. No recursive "read all linked files" rule is permitted.

## 5. Domain Packs are composed, not duplicated

Examples:

- Web marketing can compose existing creative brief, content, art direction, concept, reference, design, and QA modules.
- Product UI can compose experience architecture, content/entity, interaction, resilience, data visualization and UX QA modules.
- Brand identity can compose Visual World, identity/creative direction, typography, imagery, illustration and system relationship modules.
- Editorial can compose narrative, content, typography, imagery and page-composition guidance.
- Motion/3D can compose existing motion, interaction, visual-world, medium, production and performance guidance.

The module catalogue selects from existing paths. A new domain guidance file is justified only when a real knowledge gap is proven. Do not create `domains/<domain>/SKILL.md` files or copy canonical content into domain folders.

## 6. Capability Modules and Provider Operations

Capability modules describe when/how an operation is used. Existing provider adapters execute exact operations through the broker. The system should only load the relevant operation contract and provider instructions after the needed capability and medium/fidelity are understood.

Examples include Research, Visual Workbench, Generation, Inspection, Typography, Assets, Motion, QA, Recovery and Handoff. Existing owners remain canonical.

## 7. Executable tools

Scripts should own deterministic operations:

- Module Index validation and dependency graph checking.
- Targeted registry queries.
- Schema and cross-reference validation.
- Compilation of compact execution/handoff supplements.
- Context/load measurement where instrumentation is available.
- Release and reconciliation checks.

The agent receives relevant results, not full script source, full registries or all schemas.

## 8. Durable Design State

Reuse `schemas/design-state.schema.json`, `schemas/context-packet.schema.json`, existing state and recovery guidance. State stores:

- active operation, task class, output class and domains;
- active module IDs and current phase;
- selected decisions and stable contract IDs;
- artifact, provider and rendered-evidence references;
- gate/approval status;
- next action and resumable checkpoint.

Full artifacts remain in their canonical locations. State does not duplicate canonical payloads or store full conversation history.

## 9. QA, Package and Handoff remain authoritative

No second QA engine or visual critic is introduced. Existing Design/UX/Production Judges, Craft Floor, Bolder Pass, Whole-Page Review, Site Review, Design Coverage, Claim Integrity, Package Integrity, System Proof/Governance, Design Package, Handoff and Handoff Fidelity remain the sources of quality and completion decisions.

VEP/VEB from #29 will feed these systems through references and acceptance/evidence IDs. It will not create parallel approvals, scores, asset records or handoff contracts.

## 10. Failure and fallback

If a required module is missing, a schema cannot resolve, or an exact provider operation is unavailable, the resolver/broker must return a typed and honest failure. It must not silently skip a hard requirement, invent a provider capability or claim an artifact was created. Reuse existing recovery/resume rules and preserve completed artifact lineage.


## 11. Current-main baseline and resolver boundaries

The initial source audit is recorded in [BASELINE-AUDIT.md](./BASELINE-AUDIT.md) and [WORKFLOW-AUTHORITY-MAP.md](./WORKFLOW-AUTHORITY-MAP.md). It confirms:

- The current entrypoint has 480 body lines under a 480-line enforced ceiling; the disclosure map contains 131 actual Markdown paths plus one dynamic provider-card path pattern.
- The Module Index inventory in [MODULE-INDEX.json](./MODULE-INDEX.json) maps those 131 existing files, composes 10 Domain Packs from those files, binds 16 semantic capabilities, and records 13 provider cards referenced by the current capability registry. Two other provider cards are present but are not registered by an active capability and are not auto-routed.
- The resource catalogue references 78 schemas, 66 templates, 11 registries and 63 executable scripts. They are not prompt modules and are not read wholesale by the resolver.
- The repository has no physical `domains/` or `domain-packs/` directories. Domain Packs are compositions of existing modules; do not create one Skill or copied file tree per domain.
- Existing Operation Intent, Task Class, Task Mode, Output Class, Domain Selection, Capability Broker, Provider State, Design State, Context Packets and Recovery remain separate authorities.

The resolver must consume their outputs. It must not rerun classification, choose another domain, redefine output classes or make provider decisions. The canonical phase order remains `core/director.md`.

The initial Module Index uses `requiresModules` / `conditionalModules` fields but does not infer hard edges from Markdown links. Existing phase prerequisites are carried by durable artifact/state references, so the initial hard-module graph is empty. AM-02 may add a required edge only when a real dependency is established and tested. A Domain Pack's `compose` list is a candidate composition, not an eager load list.

The Contract Ownership Index contains 72 initial records. Authority paths and validator paths were checked against the reviewed source tree. External host/downstream actors and the future Issue #29 VEP module are identified separately; producer/consumer relationships remain subject to refinement from runtime traces.

**Status:** static source inventory only. This section does not claim that the Module Index is executed, that a host read these files, or that any context/token saving has been measured.
