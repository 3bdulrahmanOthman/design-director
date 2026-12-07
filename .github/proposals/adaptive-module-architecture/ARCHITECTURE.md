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
