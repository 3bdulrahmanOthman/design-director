Blocking conditions are derived from the active output-class contract; `handoff_ready` is never a status shortcut.

# Final Design Package

The final package is a verified delivery boundary, not a summary document. Before `APPROVED` or `HANDOFF_READY`, the package must pass the output-class coverage profile, every required QA record, independent multi-lens evaluation, artifact validity, claim provenance, and required approval gates.

The canonical integrity record is `schemas/package-integrity.schema.json`. The deterministic CP19 validator recomputes these conditions from the package instead of trusting `integrity.status`.

The CP19 final-state check also applies the output-class `systemization` policy from `registries/output-classes.json`: `REQUIRED` needs an approved, evidenced system record; `TASK_APPROPRIATE` needs either a compiled/approved system or a reasoned and evidenced `NOT_APPLICABLE` decision; `NOT_REQUIRED` does not force a system. This check applies to `APPROVED` and `HANDOFF_READY`, not draft/review packages.

`APPROVED` means design acceptance is complete. `HANDOFF_READY` additionally requires a ready handoff and final-deliverable eligibility. A degraded or specification-only medium remains blocked unless the medium strategy explicitly permits final delivery.

For page-scale subjects, final approval additionally consumes the canonical whole-page review (`schemas/whole-page-review.schema.json`, guidance `qa/whole-page-review.md`): before `APPROVED` or `HANDOFF_READY`, the page must carry a whole-page review whose `finishDisposition` is `FINAL_ELIGIBLE`, and the package's design QA record — one of the `requiredQa` records the CP19 package-integrity gate enforces — may only claim page-level design acceptance on top of it. A page may not be approved solely because every section individually passed.

CP19 is an internal-consistency boundary, not a cryptographic provenance oracle. Opaque `evidenceRefs`, `reviewId`, `judgeResultIds`, and gate identifiers must be resolved against the host's durable state/evidence store before they are treated as authentic external evidence. CP19 does not claim that a non-empty reference proves the referenced record exists.

When a system is compiled under System Intelligence, the package `designSystem` record may also identify it with the optional `systemVersion`, `systemProofRef`, and `systemGovernanceRef`. These are binding fields, not a new gate: omitting all three keeps the existing record valid. When bound, the CP29 validator (`scripts/validate-cp29-package-system-binding.mjs`) requires that references resolve, that the proof and governance versions match `systemVersion`, that an `APPROVED` system names a `PROVEN` proof for that exact version, and that a final package does not carry a draft, deprecated, retired, or ungoverned system. Proof and governance records are described in `qa/design-system.md`. Schema validation alone is never proof.
