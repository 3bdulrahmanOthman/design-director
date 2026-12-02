# Audit Coverage Ledger

The Audit Coverage Ledger is a check-level completeness record for systematic audits. It complements `qa/design-coverage.md`; it does not replace output-class surface coverage, craft review, whole-page review, or package integrity.

## When to use it

Use it for AUDIT operations and for any review with multiple independent required checks, especially cross-file, cross-surface, accessibility, responsive, consistency, or release-readiness audits. A focused CRITIQUE or a single targeted check routed outside the AUDIT operation does not need a ledger.

## Record contract

Create a ledger using `schemas/audit-coverage.schema.json` and `templates/audit-coverage.json`.

- Define the subject and bounded scope before checking.
- Each scope item has one unique ID and an explicit `required` flag.
- Create exactly one check for every scope item. Never silently drop a check.
- Record `PASS`, `FAIL`, `NOT_APPLICABLE`, `BLOCKED`, or `NOT_CHECKED`.
- PASS and FAIL require at least one concrete evidence reference and a grounded note.
- NOT_APPLICABLE requires a specific reason in the note; it cannot be used to hide a difficult check.
- BLOCKED and NOT_CHECKED never count as completed.
- FAIL must be classified as DEFECT or OWNER_DECISION. A non-blocking IMPROVEMENT may be recorded on a PASS check, but must not disguise a failed requirement.
- DEFECT findings require severity. OWNER_DECISION identifies a decision that belongs to the project owner; it is not automatically a defect.
- Evidence references must resolve to artifacts, file/line ranges, browser captures, or other inspectable records. The validator checks that references are present and unique; the auditor must verify that each target actually resolves. A citation string without a retrievable target is not sufficient evidence.

The ledger records the auditor's declared coverage; it does not cryptographically prove reviewer identity, independence, or evidence authenticity. Continue to use the existing independent-review and provenance gates for those claims.

## Completion semantics

The validator recomputes coverage from the scope and checks; authors must not hand-edit the summary to claim completion.

- `INCOMPLETE / BLOCKED`: at least one required check is NOT_CHECKED or BLOCKED.
- `COMPLETE_WITH_FINDINGS / FINDINGS`: all required checks are terminal, but at least one check FAILs.
- `COMPLETE / PASS`: every required check is PASS or justified NOT_APPLICABLE and no check FAILs.

Optional checks are tracked but do not reduce required coverage. A completed audit may still contain findings; completion means the declared scope was checked, not that the subject is flawless. Findings do not authorize changes. A separate user instruction is required before editing the audited subject.

## Relationship to existing QA

- Design Coverage: whether required deliverable surfaces are represented.
- Audit Coverage: whether declared review checks were actually examined.
- Craft Floor: whether visual craft dimensions meet the required floor.
- Whole-Page Review: whether page-level composition works as a whole.
- Package Integrity: whether all final package contracts and evidence are valid.

Never merge these records into a single score or treat one as a substitute for another.


## Optional objective measurements

When a declared check requires objective UI/image measurements, attach a separate Visual Metrics record using schemas/visual-metrics.schema.json and qa/visual-metrics.md. The ledger owns check completeness; the metrics record owns raw measurement provenance. Do not require metrics for qualitative checks or checks that cannot be measured with available capabilities.
