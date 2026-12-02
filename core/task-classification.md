# Task Classification

Use the smallest class that accurately describes the task.

| Class | Typical behavior |
|---|---|
| TRIVIAL | direct edit + targeted check |
| SIMPLE | infer → minimal research if needed → generate/edit → check |
| STANDARD | preflight → focused research → direction → generate → critique → gate if material |
| COMPLEX | product/UX + research + art direction + canvas + critique + system/QA as justified |
| EXPLORATORY | stronger novelty search + multiple directions + comparative critique |

Escalate class only when uncertainty, novelty, scope, risk, or explicit user requirements justify it.

Operation Intent is a separate request axis (`core/operation-routing.md`): it describes what the user wants done and does not determine complexity.

The task class is not the task mode. Tasks that reproduce an existing design at declared geometry or derive responsive behavior from references additionally resolve the canonical task mode (`RECONSTRUCTION` vs `DESIGN_INFERENCE`) per `core/responsive-inference.md` and `schemas/responsive-inference.schema.json`; this file keeps owning class vocabulary.
