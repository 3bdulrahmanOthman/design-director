# System Relationship Fixtures

Evaluation-only fixtures for CP27. They are never loaded during normal design execution.

- `valid/` holds one bundle per relationship mode and a legacy design-system record without contracts. A bundle carries a relationship, a minimal intake summary for evidence resolution, and a design-system record.
- `invalid/` holds one bundle per targeted defect, covering mode combinations, migration approval, token lineage, component and pattern contracts, and compatibility.
- `expectations.json` maps each invalid file to the finding code it must raise. `scripts/validate-cp27-system-relationship.mjs` checks every file.

All records are synthetic.
