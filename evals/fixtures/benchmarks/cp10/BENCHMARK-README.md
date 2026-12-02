# CP10 Benchmark Fixtures

These fixtures define the offline benchmark contract for the v2 creative engine.

They are evaluation-only and must never be loaded as design inspiration during a normal run.

The benchmark compares two arms:

- `baseline-v1` — the pre-rewrite behavior.
- `candidate-v2` — the v2 creative-design harness.

No static fixture is evidence that a live model/provider produced a high-quality artifact.
Live quality, resource usage and blind pairwise results must be recorded only after a real target-runtime execution.
