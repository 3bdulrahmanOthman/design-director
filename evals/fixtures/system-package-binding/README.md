# Package System Binding Fixtures

Evaluation-only fixtures for CP29. They are never loaded during normal design execution.

- `valid/` holds three positive bundles: a fully bound approved package, a legacy unbound package, and a draft package with a compiled system.
- `invalid/` holds one bundle per targeted defect. A bundle carries a package `designSystem` record and the proof and governance summaries it references.
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp29-package-system-binding.mjs` checks every file.

All records are synthetic.
