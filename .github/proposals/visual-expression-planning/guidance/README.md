# VEP-3 guidance drafts

Status: DRAFT proposal material. Runtime activation: NONE. Nothing here is in the release payload, `SKILL.md`, the progressive-disclosure map or any registry.

These drafts show what guidance an integrated Visual Expression Plan would carry. Each names the existing `creative/` or `qa/` file it would extend, so integration is an edit of existing guidance, not a new authority. Examples use a fictional scheduling product, "Fieldnote". Enum names match `prototype/visual-expression-plan.schema.json`.

| Draft | Would extend | Plan fields it informs |
|---|---|---|
| [ambition-calibration.md](ambition-calibration.md) | `creative/visual-concepts.md` | `ambition`, `activation` |
| [composition-vocabulary.md](composition-vocabulary.md) | `creative/section-contract.md` | `sections[].compositionPattern`, `page.rhythm`, `page.antiGenericMoves` |
| [effects-and-material-grammar.md](effects-and-material-grammar.md) | `creative/effects.md` | `sections[].effects[]` |
| [iconography-taxonomy.md](iconography-taxonomy.md) | `creative/illustration.md` | `sections[].iconography[]` |
| [review-and-handoff-conventions.md](review-and-handoff-conventions.md) | `qa/whole-page-review.md`, `handoff/design-package.md`, `creative/generation-brief.md` (conventions only) | `motionRefs`, `basis.systemRelationshipId`, handoff criteria |
| [veb-lifecycle.md](veb-lifecycle.md) | `capabilities/visual-workbench.md` only if an operation is missing | `board`, `ledger` |

Rules for every draft:
- Guidance explains how to choose. It is not a catalog to apply.
- A deterministic rule is marked as such and maps to a validator code in `prototype/validate-vep.mjs`. Everything else is judgment and is checked by rendered inspection or independent review.
- No claim here is evidence. Rendered and live evaluation are NOT_RUN.
