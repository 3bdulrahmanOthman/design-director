# Conventions for motion, review, handoff and generation intake (draft)

Records decisions taken by the maintainer on Dec 4 (RFC section 9). Each is a convention or a limit. None changes a canonical schema.

## Motion references
- A section's `motionRefs[]` are the `motionRef` strings of the interaction contracts bound to the same program. The prototype context key is `motionRefNames`.
- The motion schema is not modified. It carries no id.
- Limit, stated plainly: a matching `motionRef` name does not prove it reaches a real motion record. The check proves the section and the interaction contract use the same name. It is not complete.

## Whole-page review
- Name the section in the SECTION scale note, by its plan id (for example `SEC-integrations`).
- `evidenceRefs` stay references to actual visual evidence. They must not hold section or acceptance ids.
- An additive field (a list of section findings) stays a later possibility, only if rendered evaluation shows text notes are not enough.
- Static check: `prototype/validate-bindings.mjs` (review codes). It checks the convention, not the quality of the review.

## Handoff acceptance
- Acceptance criteria stay plain strings. Prefix each one with the section and acceptance ids: `SEC-hero / ACC-hero-1: criterion text`.
- Every acceptance item of a MATERIAL section must be carried by one criterion, and a prefix must name an id the plan declares, under the section that owns it.
- No schema change. Static check: `handoff:*` codes in `prototype/validate-vep.mjs`, when the context supplies `handoffCriteria`.

## System relationship
- The plan's `basis` may carry `systemRelationshipId`, a reference to an existing system-relationship record. The plan never copies that record's data.
- The field exists in the experimental schema only.

## Generation intake (future requirement, not implemented)
- Direction: an optional reference to the plan from the Generation Request input references.
- The canonical Generation Request schema is not changed now.
- Requirement recorded for integration: adding the reference is not enough. The generation path must read the plan and translate its decisions into the actual output. A reference that nothing reads would pass validation and change nothing. Integration must show the translation, and rendered evidence must show it in the result.

## Board lineage
- No new field. The static fixture `prototype/bindings/fixtures/lineage/valid/two-boards-one-workspace-selected-vs-superseded.json` uses existing fields only.
- Limit: passing does not prove lineage works uniformly across providers.
- Finding: there is no REJECTED status on package artifacts. A variant that was not chosen is SUPERSEDED or CANDIDATE. Rejection reasons are ledger text and are not tied to an artifact id.

## ADR
- Deferred to the integration decision. The decisions stay in the RFC and issue #29. The ADR is created with the real integration changes.
