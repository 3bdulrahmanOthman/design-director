# System Proof and Governance Fixtures

Evaluation-only fixtures for CP28. They are never loaded during normal design execution.

- `valid/` holds four positive bundles: a proven and governed system, an honest partial proof, a deprecation with migration, and classified drift. A bundle may carry a design system, a proof, and governance records. Attestations are synthetic and are not real renders.
- `invalid/` holds one bundle per targeted defect across proof, versioning, deprecation, migration, consumer usage, and drift.
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp28-system-proof-governance.mjs` checks every file.

All records are synthetic.
