# Contract Ownership Index — AM-01 Summary

The machine-readable inventory is [`CONTRACT-OWNERSHIP.json`](./CONTRACT-OWNERSHIP.json).

## Scope

The initial index contains **72 records** across entry/routing, program/research, creative direction, assets, interaction/motion, medium/CDIR/generation, workbench/inspection, system governance, QA/package, handoff, state and recovery.

Each record separates the roles that are often conflated:

- **Record shape:** canonical JSON Schema, when one exists.
- **Policy / guidance:** the canonical Markdown procedure or decision policy.
- **Registry / catalog:** IDs, routes, allowed values, required operations, provider membership or output-class rules.
- **Producer:** the phase/module that creates or updates the canonical artifact.
- **Consumer:** the phase/module that reads the record by ID/reference.
- **Validator:** deterministic executable check, when one exists.
- **Not owner:** explicit nearby concepts that this record does not redefine.

A concept may have multiple role-specific authorities, but it must not have two owners for the same role. The index does not move or duplicate the underlying schema/guidance.

## Examples of important ownership splits

| Concern | Shape / catalog authority | Policy / execution authority | Consumer boundary |
|---|---|---|---|
| Operation Intent | `schemas/operation-intent.schema.json`, `registries/operations.json` | `core/operation-routing.md` | Task class/output class remain separate |
| Domain routing | `registries/domains.json`, `registries/domain-routing.json`, Domain Selection schema | `core/domain-routing.md`, CP17 validator | Resolver consumes selected domains; max 3 |
| Capabilities | `registries/capabilities.json`, capability schemas | `capabilities/broker.md`, escalation policy | Provider selected after exact operation |
| Visual World | `schemas/visual-world.schema.json` | `creative/visual-world.md` | Does not own concept-level brief fields |
| Asset | Asset Plan and Asset Manifest schemas | `creative/assets.md`, `handoff/assets.md` | Plan owns source/eligibility; Manifest owns lifecycle |
| Interaction / Motion | Interaction, Resilience and Motion schemas | `creative/interaction-contracts.md`, `creative/motion.md` | Interaction owns behavior; Motion owns presentation timing |
| Execution | Medium Strategy, CDIR, Generation Request/Result schemas | `creative/medium-strategy.md`, `creative/cdir.md`, Generation Brief and Capability Broker | Provider prompts remain transient |
| QA | Review/Judge/Craft/Whole-Page/Claim/Package schemas | Existing QA guidance and validators | No parallel VEP critic or aggregate score |
| Handoff | Design Package and Handoff Record schemas | `handoff/design-package.md`, `handoff/implementation.md` | Implementation remains downstream |
| Durable execution | Design State, Context Packet, Recovery, Model Handoff schemas | `core/state.md`, `core/context-packets.md`, `capabilities/recovery.md` | Store compact IDs/refs, not transcript |

## Status and limits

- Source baseline: `main` at `caf37bdad41124b2f39a873e49bb859c0dc25436`.
- All referenced owner and validator paths in the 72 records were checked against the source tree.
- This index is a proposal artifact, not a runtime dependency.
- Producer/consumer records are an initial static mapping; AM-02 and later behavioral traces must refine any relationship that is only inferred from static contracts.
- Historical v1.2.8 CP0 authority documents are excluded as current ownership sources.
