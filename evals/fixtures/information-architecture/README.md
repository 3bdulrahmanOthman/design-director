# Information Architecture Fixtures

Evaluation-only fixtures for CP23. They are never loaded during normal design execution and are not structure or navigation references.

- `valid/` holds three positive records: a simple site, a multi-screen dashboard, and role-dependent navigation.
- `invalid/` holds one record per targeted defect, including a single-screen record that claims activation.
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp23-information-architecture.mjs` checks every file.

All records are synthetic.
