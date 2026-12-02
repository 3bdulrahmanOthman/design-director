# Craft Floor

The craft floor is the minimum quality baseline a visual result must clear before it is treated as finished. Structural correctness (coverage, gates, schema validity) does not guarantee craftsmanship; this contract makes under-crafted results explicit and blocks them from a finish claim.

It is a floor, not a style guide: it records minimum per-dimension quality with evidence, and it never replaces contextual judgment with hardcoded aesthetic bans. It also never reduces quality to a single numeric score — dimensions stay separate so the failing dimension is never masked.

## When it applies

Record a canonical craft review (`schemas/craft-review.schema.json`, gate `scripts/validate-craft-review.mjs`) for a visual result before it is claimed finished — normally against the inspected North-Star composition or the rendered artifact it produced. One review covers one subject artifact (`subject.artifactType` + `subject.artifactId`).

## Dimensions

Every dimension is recorded, every time; `NOT_APPLICABLE` is a recorded judgment with a justification, never a silent omission:

```text
typography                        role clarity, scale rhythm, real content, numerals, licensing
layout and rhythm                 grid/geometry intent, spacing system, alignment structure
density and hierarchy             information density vs breathing room, focal order, contrast steps
surfaces/material/depth           surface behavior, material language, depth model coherence
imagery/assets                    asset quality class, treatment coherence, provenance-respecting use
motion/interaction cues           purpose-driven motion, state communication, reduced-motion (when applicable)
micro-craft and optical alignment optical corrections, edge/detail quality, consistent detail decisions
```

Each dimension records exactly one status:

```text
PASS             verified against observed evidence at the floor
REFINE           usable direction, specific craft debt recorded
BLOCKED          floor not met; progression on this subject is unsafe
NOT_APPLICABLE   justified in the note (e.g. motion on a static artifact)
```

Vocabulary alignment: the dimensions deliberately align with `qa/quality-rubric.md` (typography, rhythm/density, hierarchy, craft, imagery/assets, motion) and reuse the craft operations vocabulary from `creative/craft.md` (typeset, layout, animate, polish, delight) when describing refinement work. Severity grading of individual findings remains owned by the quality rubric and the critique contract; the craft review records the per-dimension floor status only.

## Disposition

```text
craftDisposition: FINISH_ELIGIBLE | REFINE | BLOCKED
```

The disposition must be consistent with the dimensions: any `BLOCKED` dimension forces `BLOCKED`; otherwise any `REFINE` dimension forces `REFINE`; only dimensions that are all `PASS` (or justified `NOT_APPLICABLE`) can be `FINISH_ELIGIBLE`. A "technically valid but visually weak" result is one with `REFINE`/`BLOCKED` dimensions — it can never be recorded as finish-eligible.

## Evidence boundary (fail closed)

- Every `PASS`, `REFINE`, or `BLOCKED` dimension must cite evidence — what was observed, and where. A pass claimed without evidence is not a pass.
- Every `NOT_APPLICABLE` must carry a real justification note.
- A `FINISH_ELIGIBLE` disposition requires rendered evidence bound through the canonical `schemas/render-attestation.schema.json` machinery (attestation validated against the schema, matching sha) — a craft declaration is desk-checkable prose and is never treated as proof of actual visual quality on its own. Rendering itself stays host-bound: the gate never fabricates or re-runs renders.
- Placeholder text in any dimension note is rejected; craft findings must be grounded in the actual artifact.

## What this does not own

The craft floor does not replace or overwrite the Visual World contract (world-level thesis), the reference identity/territory contracts, the asset plan (per-asset decision fields), the North-Star composition record (composition evidence and its own rendered-evidence binding), the quality rubric (severity-graded findings), or multi-lens evaluation (CP18 lenses and calibration). It owns the per-dimension craft floor over a subject artifact only. No implementation leakage: the review speaks in design decisions and observed evidence, not in provider operations.

## No score worship

No universal numeric score exists anywhere in this contract. A result finishes when each dimension individually clears the floor with evidence — not when an aggregate number says so.
