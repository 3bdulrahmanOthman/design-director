# VEP-2 prototype: Visual Expression Plan

Proposal material. Not part of the release payload and not wired into `npm test`.

Files:
- `visual-expression-plan.schema.json`: structural schema for the plan outlined in RFC section 4.
- `visual-expression-plan.template.json`: a schema-valid starting shape. Ids contain `replace-me` and must be replaced.
- `validate-vep.mjs`: standalone validator exporting `validatePlan({plan, context})`.
- `make-fixtures.py`: regenerates `fixtures/` (one base bundle plus one targeted defect per negative case).
- `fixtures/valid`, `fixtures/invalid`, `fixtures/expectations.json`: each invalid fixture maps to a finding code prefix.

Run:
    node validate-vep.mjs              # all fixtures, plus a check that every rule code has an expectation
    node validate-vep.mjs bundle.json  # one {plan, context} bundle

Scope: deterministic structure only (references resolve, ids are unique, evidence matches status, board gating, question-once rules). It cannot judge whether a composition is distinctive or a render shows the intended idea. Rendered and live evaluation are NOT_RUN.

Each negative fixture targets a rule the schema does not already enforce, so the validator code is what fires.

Scenario pack: see `../scenarios/` (VEP-4).
