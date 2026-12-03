# Design Drift QA

Detect drift between approved direction, design system, and implementation.

Check:
- typography
- color semantics
- shape/radius
- density/rhythm
- motion language
- signature elements
- component behavior

Classify each mismatch as intentional evolution, approved change, implementation defect, or unresolved design drift.

## System Governance

When a design system is under governance (`schemas/system-governance.schema.json`), the same four classes apply to system subjects, with traceable conditions instead of a second drift engine:

- intentional evolution must map to a recorded change history version
- approved change must carry an approval reference
- implementation defect and unresolved design drift carry evidence, never an approval, and stay open until resolved or reclassified
- a governed system cannot claim `GOVERNED` while an implementation defect or unresolved drift is open

Evidence for a finding points to existing review records or rendered evidence, not to schema validation alone.
