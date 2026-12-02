# CP14 — Medium Strategy + Output Class — Evaluation

1. Validate canonical output-class schema and registry alignment.
2. Accept `PRODUCT_GUIDE_SITE` as a canonical class.
3. Reject unknown output classes.
4. Validate the Medium Strategy schema and template.
5. Reject mediums not allowed for the selected output class.
6. Require explicit target/minimum fidelity and reject an invalid fidelity ordering.
7. Require explicit fallback loss, quality impact, and final-deliverable eligibility.
8. Reject `DEGRADED_RENDER` and `SPECIFICATION_ONLY` fallbacks marked final-eligible.
9. Bind design state to the selected medium strategy and output class.
10. Bind CDIR and Generation Request records to `mediumStrategyId` and selected medium.
11. Reject generation requests whose medium differs from the referenced Medium Strategy.
12. Reject degraded generation results marked final-deliverable eligible.
13. Run the full regression suite in post-release hardening mode.
