# CP25 — Content and Entity Model Contracts

Status: PASS

## Specification

The canonical record is `schemas/content-entity-model.schema.json`; guidance is `creative/experience-architecture.md`; the deterministic gate is `scripts/validate-cp25-content-entity-model.mjs`.

Required semantic invariants:
1. Entity, relationship, and view ids are unique; attribute ids are unique within an entity.
2. Every entity has an identity attribute that exists and is required, and at least one required attribute.
3. An enum attribute lists values and no other attribute does. A reference attribute follows an existing relationship that starts at its own entity.
4. Relationships name existing entities. With several entities, none is orphaned: each relates to another, has a view, or is referenced.
5. A lifecycle names its initial state among its states.
6. A collection view names a detail view of the same entity. A hierarchy view is backed by a relationship from the entity to itself.
7. References name existing entities. Screen and journey references resolve against the supplied journey and Screen Map record.
8. Each activation signal is supported by the declared model. A lifecycle or localized attribute requires its signal.
9. The schema carries no database, CMS, or visual-presentation vocabulary.
10. The validator checks declared records only.
