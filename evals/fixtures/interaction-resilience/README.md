# Interaction Resilience Fixtures

Evaluation-only fixtures for CP22. They are never loaded during normal design execution and are not behavior or accessibility references.

Each file is a bundle with a `contract` (an Interaction Contract) and a `record` (the resilience record that refers to it).

- `valid/` holds three positive bundles: an asynchronous save flow, a multi-step form, and a simple disclosure.
- `invalid/` holds one bundle per targeted defect.
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp22-interaction-resilience.mjs` checks every file.

All records are synthetic.
