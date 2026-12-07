# Architecture Decisions — Proposed

| ID | Decision | Rationale | Status |
|---|---|---|---|
| D01 | Keep one installable Design Director Skill | Avoid duplicated entrypoints, conflicting skill activation and domain fragmentation | Proposed |
| D02 | Add a machine-readable Module Index | Make loading triggers/dependencies/owners explicit and verifiable | Proposed |
| D03 | Reuse existing operation/domain routing | Existing routing and max-three-domain invariant already exist | Proposed |
| D04 | Keep domain, capability, provider, contract and module distinct | Prevent routing/provider/ownership confusion | Proposed |
| D05 | Compose domain packs from existing canonical files | Avoid copied guidance and path drift | Proposed |
| D06 | Preserve existing schema/provider/QA/Handoff paths | Avoid breaking stable IDs and validators | Proposed |
| D07 | Make optional dependencies truly conditional | Prevent transitive loading explosion | Proposed |
| D08 | Treat scripts as deterministic execution tools | Keep code/large registries out of model context; return compact results | Proposed |
| D09 | Reuse Design State, Context Packets and Recovery | Avoid a duplicate memory/state system | Proposed |
| D10 | Use 150–200 body lines as an entrypoint target, not a cognitive law | Local optimization measured by token/load/retention tests; Anthropic recommends under 500 lines | Proposed |
| D11 | Integrate VEP/VEB through the module system, but keep #29 independently scoped | Prevent a second skill and avoid duplicating the feature's acceptance scope | Proposed |
| D12 | Keep QA/Handoff/Package and System Governance canonical | VEP feeds evidence and references; no duplicate reviewer/approval state | Proposed |
| D13 | Separate VEB planning from VEB provider execution | Planning can happen before medium strategy; actual operations wait for medium/fidelity/exact capability | Proposed |
| D14 | Do not assume all hosts load Skills identically | Must test actual host behavior and report telemetry limitations | Proposed |
| D15 | Keep experimental docs/runtime out of release until accepted | Preserve PR #30 governance and review boundary | Proposed |

No decision in this file authorizes runtime activation or a release change. Accepted ADRs must be produced through the repository's architecture/governance process.


## AM-00 / AM-01 decisions added after current-main audit

| ID | Decision | Rationale | Status |
|---|---|---|---|
| D16 | The Module Resolver consumes existing routing outputs; it does not become a second classifier/router authority. | Current main already owns Operation, Task Class, Task Mode, Output Class, Domain Selection and Capability routing separately. | Proposed |
| D17 | Keep `core/director.md` as the only canonical phase-sequence owner. | Lifecycle/architecture/entrypoint summaries are explanatory mirrors, not alternate workflow authorities. | Proposed |
| D18 | Domain Packs are composed references to existing modules; no physical domain folder or Skill-per-domain is created. | Current main has ten domain IDs and no `domains/` folder; domain routing already enforces max three active domains. | Proposed |
| D19 | The Module Index is a resource catalogue; schemas, templates, registries and scripts are not prompt modules. | Deterministic tools can execute validators/queries and return compact outputs without reading full source into context. | Proposed |
| D20 | Provider cards load only after the broker resolves a capability and exact operation. | Provider identity is executor selection, not a domain or initial routing concern. | Proposed |
| D21 | Initial module hard-dependency edges remain empty unless a true content dependency is demonstrated. | Workflow phase dependencies are satisfied by canonical artifacts/state references; Markdown links do not trigger recursive loading. | Proposed |
| D22 | AM-00…AM-07 names are used for this initiative's tasks; repository CP0–CP29 identifiers remain untouched. | Avoid collision with the repository's existing checkpoint/evaluation namespace. | Proposed |

The initial AM-00/AM-01 inventories are documented in [CP0-AM01-RESULT.md](./CP0-AM01-RESULT.md). They are not runtime approvals.
