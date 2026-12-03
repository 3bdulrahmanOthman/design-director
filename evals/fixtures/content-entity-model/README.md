# Content and Entity Model Fixtures

Evaluation-only fixtures for CP25. They are never loaded during normal design execution and are not content or schema references.

- `valid/` holds two positive bundles: a content-heavy site and a product catalog. A bundle may carry a `journeyMap` that the record's screen and journey references resolve against.
- `omitted/` holds a simple single-product candidate where activation is intentionally omitted. The validator checks that the candidate's structure supports no activation signal.
- `invalid/` holds one bundle per targeted defect, including a single-entity record that claims activation and a record with an implementation field.
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp25-content-entity-model.mjs` checks every file.

All records are synthetic.
