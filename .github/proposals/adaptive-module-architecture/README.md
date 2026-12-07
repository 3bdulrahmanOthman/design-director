# Adaptive Module Architecture

**Status:** Proposal and documentation phase; not runtime-approved.  
**Parent:** [#31 — Modular Design Director Architecture](https://github.com/3bdulrahmanOthman/design-director/issues/31)  
**Related feature:** [#29 — Visual Expression Planning & VEB](https://github.com/3bdulrahmanOthman/design-director/issues/29)  
**Branch:** `architecture/adaptive-module-loading`  
**Base:** `main` at `caf37bdad41124b2f39a873e49bb859c0dc25436`.

## Objective

Evolve Design Director into one installable, modular, context-aware Skill:

**One Skill → Adaptive Router → On-demand Modules → Executable Tools → Durable State.**

The design must reduce irrelevant context while preserving the full current workflow, all canonical contract owners, provider neutrality, evidence integrity, QA, Design Package and Handoff behavior.

This is not a proposal to create one installable Skill per domain, a specialist-agent pool, a second provider system, a parallel memory store, or a replacement for existing routing.

## Documents

- [Architecture](./ARCHITECTURE.md)
- [Module Index specification](./MODULE-INDEX-SPEC.md)
- [Contract ownership](./CONTRACT-OWNERSHIP.md)
- [Progressive-loading policy](./LOADING-POLICY.md)
- [Context budget and load trace](./CONTEXT-BUDGET-AND-TRACE.md)
- [Migration plan](./MIGRATION-PLAN.md)
- [Evaluation plan](./EVALUATION-PLAN.md)
- [Architecture decisions](./DECISIONS.md)

## Work tracking

- [#32 CP0 — Baseline and contract audit](https://github.com/3bdulrahmanOthman/design-director/issues/32)
- [#33 CP1 — Module Index and ownership](https://github.com/3bdulrahmanOthman/design-director/issues/33)
- [#34 CP2 — Adaptive resolver](https://github.com/3bdulrahmanOthman/design-director/issues/34)
- [#35 CP3 — Entry Skill and progressive loading](https://github.com/3bdulrahmanOthman/design-director/issues/35)
- [#36 CP4 — Context budgets, traces and tools](https://github.com/3bdulrahmanOthman/design-director/issues/36)
- [#37 CP5 — Durable state and recovery](https://github.com/3bdulrahmanOthman/design-director/issues/37)
- [#38 CP6 — Host and regression evaluation](https://github.com/3bdulrahmanOthman/design-director/issues/38)
- [#39 CP7 — Release and integration readiness](https://github.com/3bdulrahmanOthman/design-director/issues/39)

## Non-negotiable boundaries

- One installable `design-director` Skill remains the entry point.
- Existing canonical files and stable IDs remain authoritative unless a reviewed migration proves otherwise.
- Domain selection stays bounded by the existing maximum of three active domains.
- Domain, capability, provider, contract and module remain distinct concepts.
- Optional modules do not load transitively without an explicit trigger.
- Markdown links alone do not imply content loading.
- The resolver must not read every schema, registry or reference up front.
- Scripts handle deterministic work and return compact outputs.
- Design State and Context Packets store compact decisions and references, not complete conversation transcripts.
- Existing QA, Package Integrity, System Governance, provider/recovery, Handoff and release rules remain in force.
- #29 retains its own VEP/VEB scope; this work provides its modular-loading foundation.
- No runtime or release activation before reviewed integration acceptance.

## Status semantics

All documents in this directory are maintainer proposal material. They do not change the installed Skill or public release. Implementation code, when authorized, must follow the repository's exact `experimental/` boundary and existing governance tests.
