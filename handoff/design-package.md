# Design Package Handoff

The final design package should contain only durable artifacts:
- approved direction / output-class contract
- DESIGN.md when applicable
- selected references/evidence
- design-system intent when applicable
- typography/motion/asset decisions when in scope
- coverage record for all required output surfaces
- claim/provenance records for factual or illustrative assertions
- approval/review/integrity record + known exceptions
- implementation notes

Do not hand off raw research transcripts or obsolete variants unless they are explicitly needed for history. `HANDOFF_READY` (`handoff_ready`) is blocked until the package integrity contract passes.

## Concept binding

The package must carry `conceptBinding`: the winning concept id, its creative search id, and the disposition of the winning direction's distinctive material moves (`ABSORBED`, `DECLINED`, `DEFERRED`, `REPLACED_BY_GATE`) with evidence. At least one distinctive move must be `ABSORBED` with artifact evidence; a declined or gate-replaced material property requires a gate id. A package whose winning concept left no trace in the final design fails the runtime artifact gate instead of passing silently.
