Blocking conditions are derived from the active output-class contract; `handoff_ready` is never a status shortcut.

# Final Design Package

The final package is a verified delivery boundary, not a summary document. Before `APPROVED` or `HANDOFF_READY`, the package must pass the output-class coverage profile, every required QA record, independent multi-lens evaluation, artifact validity, claim provenance, and required approval gates.

The canonical integrity record is `schemas/package-integrity.schema.json`. The deterministic CP19 validator recomputes these conditions from the package instead of trusting `integrity.status`.

`APPROVED` means design acceptance is complete. `HANDOFF_READY` additionally requires a ready handoff and final-deliverable eligibility. A degraded or specification-only medium remains blocked unless the medium strategy explicitly permits final delivery.

For page-scale subjects, final approval additionally consumes the canonical whole-page review (`schemas/whole-page-review.schema.json`, guidance `qa/whole-page-review.md`): before `APPROVED` or `HANDOFF_READY`, the page must carry a whole-page review whose `finishDisposition` is `FINAL_ELIGIBLE`, and the package's design QA record — one of the `requiredQa` records the CP19 package-integrity gate enforces — may only claim page-level design acceptance on top of it. A page may not be approved solely because every section individually passed.

CP19 is an internal-consistency boundary, not a cryptographic provenance oracle. Opaque `evidenceRefs`, `reviewId`, `judgeResultIds`, and gate identifiers must be resolved against the host's durable state/evidence store before they are treated as authentic external evidence. CP19 does not claim that a non-empty reference proves the referenced record exists.
