# Research Question Planning

Research is planned from material design questions, not from a fixed browse stage. The canonical machine contract is `schemas/research-plan.schema.json`; source-role routing is `registries/research-routing.json`.

## Sequence

```text
task + output class + references
        ↓
material design questions
        ↓
question class
        ↓
decision impact / materiality
        ↓
source roles
        ↓
adaptive depth + budget
        ↓
focused evidence
        ↓
changed decision or explicit no-change
```

## Mandatory restraint

Do not manufacture questions to fill a research quota. `NOT_NEEDED` is a valid plan for direct edits or cases where project/user evidence already answers the decision.

For identity-sensitive work with a material reference, `BRAND` and `IMAGERY` are material unless the user-provided evidence already resolves them. For `PRODUCT_GUIDE_SITE`, `COMPOSITION` is material whenever page hierarchy remains unresolved.

## Reference resolution and evidence binding

Follow `research/router.md`'s reference-intake policy before external discovery. If a relevant user/project reference is already available, inspect it first. A material question resolved by supplied evidence uses `resolvedBy: USER_EVIDENCE` and must bind one or more stable `evidenceRefs`; it does not need external `sourceRoles`. A material question assigned to `RESEARCH` must have at least one role allowed for its question class. Do not label an unresolved material question `ASSUMPTION` or `NOT_APPLICABLE` to bypass research.

For identity-sensitive work, an active plan must account for both `BRAND` and `IMAGERY`: each must either be researched as material or explicitly resolved by bound user/project evidence. For `PRODUCT_GUIDE_SITE`, `COMPOSITION` must be researched or resolved by evidence when hierarchy is material. A `NOT_NEEDED` plan remains valid when the evidence already resolves the decisions, but its rationale must explain why no search/inspection is needed.

## Source-role selection

Question classes map to source roles before a concrete source is selected. Every role identifier must exist in `research/source-registry.json` (enforced by CP17); the registry is advisory for choosing a concrete source, not optional for role integrity. If no curated source fits, use the configured open-discovery fallback. The selected provider/source must still match the actual question.

## Stop

Stop when the decision is answered, evidence converges, new evidence is unlikely to change the decision, or the bounded budget is exhausted. Never continue because more sources are available.
