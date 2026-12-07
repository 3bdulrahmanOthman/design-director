# Adaptive Module Architecture

**Status:** Proposal and documentation phase; not runtime-approved.  
**Parent:** [#31 — Modular Design Director Architecture](https://github.com/3bdulrahmanOthman/design-director/issues/31)  
**Related feature:** [#29 — Visual Expression Planning & VEB](https://github.com/3bdulrahmanOthman/design-director/issues/29)  
**Branch:** `architecture/adaptive-module-loading`  
**Reviewed baseline:** `main` at `caf37bdad41124b2f39a873e49bb859c0dc25436`.

## Objective

Evolve Design Director into one installable, modular, context-aware Skill:

**One Skill → Existing Adaptive Routing → Module Index/Resolver → On-demand Modules → Executable Tools → Durable State.**

The resolver consumes existing operation, task-class, task-mode, output-class, domain-selection and capability decisions. It does not replace those authorities.

## CP0 / AM-00 and CP1 / AM-01 results

- [Baseline audit](./BASELINE-AUDIT.md)
- [Workflow authority map](./WORKFLOW-AUTHORITY-MAP.md)
- [Initial result](./CP0-AM01-RESULT.md)
- [Machine-readable Module Index — 131 modules](./MODULE-INDEX.json)
- [Machine-readable Contract Ownership Index — 72 records](./CONTRACT-OWNERSHIP.json)
- [Human-readable ownership summary](./CONTRACT-OWNERSHIP-INDEX.md)

The current Module Index is an initial inventory proposal, not an executable resolver and not proof of host file reads. Activation triggers are candidates for AM-02/AM-04 validation.

## Architecture documents

- [Target architecture](./ARCHITECTURE.md)
- [Module Index specification](./MODULE-INDEX-SPEC.md)
- [Canonical contract ownership](./CONTRACT-OWNERSHIP.md)
- [Progressive-loading policy](./LOADING-POLICY.md)
- [Context budget and load trace](./CONTEXT-BUDGET-AND-TRACE.md)
- [Migration plan](./MIGRATION-PLAN.md)
- [Evaluation plan](./EVALUATION-PLAN.md)
- [Proposed architecture decisions](./DECISIONS.md)

## Work tracking

- [#32 AM-00 — Rebaseline current main and audit routing/contract ownership](https://github.com/3bdulrahmanOthman/design-director/issues/32)
- [#33 AM-01 — Define Module Index, dependency graph and contract ownership index](https://github.com/3bdulrahmanOthman/design-director/issues/33)
- [#34 AM-02 — Extend adaptive workflow routing and module resolution](https://github.com/3bdulrahmanOthman/design-director/issues/34)
- [#35 AM-03 — Refactor the Entry Skill and progressive-loading policy](https://github.com/3bdulrahmanOthman/design-director/issues/35)
- [#36 AM-04 — Add context budgets, load traces and deterministic query tools](https://github.com/3bdulrahmanOthman/design-director/issues/36)
- [#37 AM-05 — Integrate durable state, phase packets and recovery/resume](https://github.com/3bdulrahmanOthman/design-director/issues/37)
- [#38 AM-06 — Evaluate host loading behavior and run baseline/candidate regressions](https://github.com/3bdulrahmanOthman/design-director/issues/38)
- [#39 AM-07 — Verify release boundary, reconciliation and integration readiness](https://github.com/3bdulrahmanOthman/design-director/issues/39)

## Non-negotiable boundaries

- One installable `design-director` Skill remains the entry point.
- Existing canonical paths, IDs, registries, schemas, providers and validators remain authoritative.
- Existing routing remains independent: Operation, Task Class, Task Mode, Output Class, Domain Selection and Capability.
- Domain selection stays bounded by the existing maximum of three active domains.
- Domain, capability, provider, contract and module remain distinct concepts.
- Domain Packs compose existing files; there are no per-domain Skills or copied domain folders.
- Optional modules do not load transitively without an explicit trigger.
- Markdown links alone do not imply content loading.
- Schemas/templates are resources; validators should execute and return compact results.
- Actual file reads and token use require host telemetry; planned loading is not proof.
- Design State and Context Packets store compact decisions and references, not complete conversation transcripts.
- Existing QA, Package Integrity, System Governance, provider/recovery, Handoff and release rules remain in force.
- #29 retains its own VEP/VEB scope; this work provides its modular-loading foundation.
- No runtime or release activation before reviewed integration acceptance.

## Status semantics

All documents in this directory are maintainer proposal material. They do not change the installed Skill or public release. Implementation code, when authorized, must follow the repository's exact `experimental/` boundary and existing governance tests.
