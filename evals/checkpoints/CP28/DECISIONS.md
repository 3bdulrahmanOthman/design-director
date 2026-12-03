# CP28 — System Proof and Governance Contracts

Status: PASS

## Decisions

- Proof reuses `render-attestation` and links to existing Whole-Page Review, Craft Floor, Site Review, and package-integrity results. It adds no renderer and no new review engine.
- Structural evidence is recorded apart from proof and never counts toward coverage, so schema validation alone is never system proof.
- Partial and unproven dispositions are valid, honest outcomes.
- Drift classification extends the four classes of `qa/drift.md` and adds no general drift engine.
- Migration and deprecation records carry source and target version and consumer impact, and `MIGRATE` stays a plan.
- Guidance extends `qa/design-system.md` and `qa/drift.md`. No new SKILL.md disclosure line is added.
