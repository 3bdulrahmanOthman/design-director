# Source Registry Strategy

The registry is a router, not a browsing checklist.

Each source should record:

```text
id
domain
roles
homepage
bestFor
avoidFor
freshnessDays
accessMode
inspectionCost
confidence
selectionNotes
dedupeKey
```

Prefer a source when it answers the current question with fewer calls and stronger evidence than alternatives.

Tier semantics:
- Tier 1 — high-signal curated or real-product sources for routine routing.
- Tier 2 — specialized/context-dependent sources for narrower questions.
- Tier 3 — exploratory/open-discovery candidates that should earn trust through inspection.

Curated sources are not a hard whitelist. New high-quality sources may be added when open discovery finds strong evidence.


## Maintenance

Registry entries are advisory routing metadata. Re-check availability, access mode, plan requirements, and page structure at runtime; do not treat a source record as proof of current access.


Additional registered specialized sources include SaaSUI/SaaSFrame for SaaS product surfaces and Codrops for creative-coding/experimental interaction. Treat them as advisory and runtime-check their availability.
