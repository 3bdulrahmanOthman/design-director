# Journey and Screen Map Fixtures

Evaluation-only fixtures for CP24. They are never loaded during normal design execution and are not journey or screen references.

Each file is a bundle with an optional `architecture` (an Information Architecture record) and a `record` (the journey and Screen Map record).

- `valid/` holds two positive bundles: a multi-screen dashboard and a role-based workflow.
- `invalid/` holds one bundle per targeted defect, including a single-screen record that claims activation.
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp24-journey-screen-map.mjs` checks every file.

All records are synthetic.
