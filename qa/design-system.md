# Design-System QA

Verify the compiled system against the approved direction:
- semantic token purpose
- typography roles
- component states
- responsive rules
- accessibility semantics
- reuse/consistency
- drift from approved identity

A system can be internally consistent and still be wrong if it drifted from the approved visual thesis.

When a system relationship record exists, also verify:
- the relationship mode matches what the work actually did, and retained anchors were not changed
- compatibility metadata is honest: removals are breaking, breaking changes bump the major version, and affected consumers have an approved migration
- components consume semantic tokens, not primitives
- a parallel exploration did not touch the production system

## System Proof

A structurally valid design-system record is not proof that the system works. When system proof is in scope, record it in `schemas/system-proof.schema.json` (optional; omit when no system is compiled). The record is evidence-linked and reuses existing mechanisms instead of adding new ones:

- Rendered evidence is bound through the canonical `render-attestation` schema, with a matching sha and viewport. Rendering stays host-bound; the gate never fabricates a render.
- Review evidence points to existing records: Whole-Page Review (`qa/whole-page-review.md`), Craft Floor (`qa/craft-floor.md`), Site Review (`research/site-review.md`), and the package-integrity gate for the delivered package. A proven item needs a passing review reference and none blocked.
- Requirements trace each token, component, pattern, theme, responsive condition, and accessibility need to a rendered artifact. Every component, pattern, and theme in the system needs a requirement, and every state of a required component must appear in proven context.
- Schema validation, contract validators, and lint are recorded as structural evidence. They never count toward coverage, and a record claiming `PROVEN` with only structural evidence is rejected.
- A partial or unproven disposition is a valid honest outcome and carries its limitations. Proof for another system version is stale.

## System Governance

Lifecycle is recorded in `schemas/system-governance.schema.json` (optional), gated by `scripts/validate-cp28-system-proof-governance.mjs`: version and status, owner, provenance, approval, change history, compatibility notes for consuming products, themes, platforms, and variants, deprecation with consumer impact, and migration plans with source and target version. Approving a version needs approval evidence and a proven system for that exact version. Breaking changes need a major bump and approval. A deprecation with consumer impact needs an approved migration that covers every affected consumer and ends no earlier than removal. Consumer use of deprecated, removed, or stale contracts is flagged. Drift classification extends `qa/drift.md`.
