# Design System Compilation

The approved direction is the source of truth. Compile a design system in this order:

```text
principles
→ visual language
→ foundations
→ semantic tokens
→ patterns
→ components
→ states
→ responsive rules
```

## Semantic requirement

Document not only values but purpose. A token/component rule should explain what role it serves and when it should or should not be used.

Do not create a component library before the visual/product language is approved.

Shared identity-defining system changes require a material gate.

## Relationship to an existing system

When a project already has a system, resolve the relationship before compiling. Record it in `schemas/system-relationship.schema.json` (optional; omit for new products), grounded in a System Source Intake record (`research/system-source-intake.md`). The six modes:

- `ADOPT`: use the system as is. No changes, no mutation, no consumer impact.
- `EXTEND`: add to the system. Changes are additive only and never modify or remove existing contracts.
- `EVOLVE`: change the system while keeping its identity. Needs a retained identity anchor and an evolving anchor. When consumers are affected, an explicit migration plan and approval are required before the relationship is decided.
- `NEW_DIRECTION`: a new identity that does not inherit the old one. Name the identity anchors that must not be inherited, keep only non-identity baselines such as accessibility and platform conventions, and reopen the approved direction.
- `REPLACE`: retire the system. Needs retirement changes, a migration plan, and approval when consumers are affected.
- `PARALLEL`: explore beside the system. Isolated from production: no mutation, no consumer impact, no migration.

`MIGRATE` is a transition plan inside `EVOLVE` or `REPLACE`, never a mode.

Contracts the compiler produces stay inside the existing design-system record. Tokens carry primitive and semantic layers with alias lineage and theme, brand, density, and platform variants. Components declare anatomy, variants, properties, states, semantic tokens, interaction reference, accessibility, responsive behavior, usage, and anti-usage. Patterns declare composition and rules. Version metadata records compatibility, removals, and deprecations. The deterministic gate is `scripts/validate-cp27-system-relationship.mjs`. Direction-first compilation and the material gate for identity changes still apply.
