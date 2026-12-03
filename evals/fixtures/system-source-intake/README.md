# System Source Intake Fixtures

Evaluation-only fixtures for CP26. They are never loaded during normal design execution and are not references for real systems.

- `valid/` holds four positive records: conflicting tokens, stale documentation, a missing design file, and contradictory component behavior.
- `invalid/` holds one record per targeted defect, including a provider-specific field and activation without signals.
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp26-system-source-intake.mjs` checks every file.

All records are synthetic.
