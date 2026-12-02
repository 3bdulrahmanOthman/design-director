# Design Coverage

Coverage is the output-class contract for what the final artifact must actually represent. A package is incomplete when it shows only a hero, sample, or prose while required task surfaces remain unrepresented.

`registries/package-integrity.json` owns required QA and the required surface profile for every output class. A required surface reaches `PASS` only when it has at least one artifact reference and one evidence reference. `NOT_APPLICABLE` cannot satisfy a required surface.

For sites and product guides, coverage is surface-complete rather than page-count-complete: the record must represent every required task surface, not merely the first screen. `PRODUCT_GUIDE_SITE` requires overview, core workflow, feature detail, implementation guidance, reference/resources, and navigation coverage.

Coverage is checked after generation/inspection and before package `APPROVED` or `HANDOFF_READY` status. Missing or partial surfaces keep the package at `REVIEW`/`BLOCK`; they do not become exceptions merely because a hero looks strong.
