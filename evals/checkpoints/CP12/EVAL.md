# CP12 — Release Evaluation

Evaluate the release package as a whole.

1. Run the full static suite.
2. Run schema, architecture, reconciliation, isolation, and final audits.
3. Validate the CP12 release manifest against the payload tree.
4. Verify README/MANIFEST/Architecture/Changelog metrics against the actual package.
5. Verify CP10 and CP11 remain explicit about live execution state.
6. Verify no active legacy capability or frontend implementation authority remains.
7. Verify release artifacts are reproducible and free of repository control metadata such as `.git/` or `node_modules/`.

A PASS means contract/release-package readiness only; it is not a live-runtime quality claim.
