# CP14 — Medium Strategy + Output Class — Decisions

Accepted:

- `schemas/output-class.schema.json` is the canonical list of deliverable classes.
- `registries/output-classes.json` holds output-class policy without duplicating authority in prose.
- `PRODUCT_GUIDE_SITE` is a first-class explanatory web output class distinct from `MARKETING_SITE`.
- Medium is provider-neutral and selected before provider routing.
- CDIR and Generation Request must bind to the selected `mediumStrategyId`.
- Fidelity is explicit through target and minimum levels.
- Fallbacks must disclose preserved intent, lost capability, quality impact, and final-deliverable eligibility.
- degraded and specification-only fallbacks are final-ineligible by default.
- Medium Strategy references remain compact in durable state.

Rejected:

- provider names as medium values
- automatic provider-driven medium changes
- treating a lower-fidelity render as an equivalent final deliverable
- adding task-specific visual style to the output-class contract
- requiring a native/editable provider for every output class
