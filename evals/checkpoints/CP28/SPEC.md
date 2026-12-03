# CP28 — System Proof and Governance Contracts

Status: PASS

## Specification

Records: `schemas/system-proof.schema.json` and `schemas/system-governance.schema.json`. Guidance: `qa/design-system.md` and `qa/drift.md`. Gate: `scripts/validate-cp28-system-proof-governance.mjs`.

Required semantic invariants:
1. Proof items carry an attestation valid against `schemas/render-attestation.schema.json` with matching sha and viewport. Structural evidence never counts as proof.
2. A proven item needs a passing review reference and no blocked one. Review kinds are Whole-Page Review, Craft Floor, Site Review, and package-integrity.
3. `PROVEN` requires every required requirement covered by proven items, every state of a required component shown, and every required token exercised. Every component, pattern, and theme has a requirement. Proof for another system version is stale.
4. Change history increases, breaking changes bump the major version and carry approval, and the last entry is the current version.
5. An approved version needs approval evidence and a proven system for that exact version.
6. A deprecation with consumer impact needs a migration covering every affected consumer, ending no earlier than removal, and approved when impact is high. A removal that is due is not left in the system.
7. A breaking change needs a migration for each consumer supported at the current version.
8. Consumer use of deprecated, removed, or stale contracts is flagged unless managed.
9. Drift uses the four classes of `qa/drift.md`. Approved change carries approval; defect and unresolved drift carry evidence and never approval; a governed system has none open.
10. The validator checks declared records only.
