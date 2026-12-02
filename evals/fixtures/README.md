# Evaluation Fixtures

This directory is **evaluation-only**. It is not design knowledge and must not be loaded during normal design execution.

## Runtime isolation

`design-director` must not load this directory during ordinary tasks. Load a selected fixture only when explicitly running or debugging an evaluation.

## Fixture classes

- `benchmarks/regression/` — known failure cases and permanent regression guards.
- `benchmarks/new-project/` — clean-room projects used to test generalization.

Fixtures are not style references. A regression fixture may intentionally contain weak, flawed, or negative examples.
