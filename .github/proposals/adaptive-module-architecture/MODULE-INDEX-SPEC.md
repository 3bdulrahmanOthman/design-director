# Module Index Specification

**Status:** Proposed contract; not yet a runtime schema.

## 1. Purpose

The Module Index describes how existing canonical resources are discovered, selected, loaded, executed or referenced. It is not a replacement for domain registries, capability registries, provider registries, JSON Schemas or contract documents.

## 2. Proposed module record

```json
{
  "id": "visual-expression",
  "kind": "creative",
  "path": "creative/visual-expression.md",
  "purpose": "Translate an approved creative direction into material page and section expressions.",
  "loadPolicy": "CONDITIONAL",
  "activation": [
    {
      "signal": "material-section-uncertainty",
      "when": "A material section choice could change the visual outcome."
    }
  ],
  "requires": [
    "visual-world",
    "creative-brief"
  ],
  "optional": [
    "visual-concepts",
    "creative-search",
    "illustration",
    "effects"
  ],
  "contracts": [
    "visual-expression-plan"
  ],
  "schemas": [
    "schemas/visual-expression-plan.schema.json"
  ],
  "templates": [
    "templates/visual-expression-plan.json"
  ],
  "validators": [
    "scripts/validate-visual-expression.mjs"
  ],
  "produces": [
    "visual-expression-plan"
  ],
  "consumes": [
    "design-program",
    "visual-world",
    "creative-brief",
    "visual-concept"
  ],
  "owns": [
    "section-level-visual-expression"
  ],
  "notResponsibleFor": [
    "asset-provenance",
    "interaction-state-machine",
    "motion-parameters",
    "provider-execution"
  ],
  "estimatedTokens": null,
  "measurementKind": "UNMEASURED"
}
```

This is an explanatory example only. IDs, paths, dependency semantics and allowed fields must be validated against the actual repository before adopting a schema.

## 3. Required fields and semantics

| Field | Required meaning |
|---|---|
| `id` | Stable unique module ID |
| `kind` | `core`, `domain`, `capability`, `policy`, `creative`, `qa`, `handoff`, `tool-reference` or another reviewed kind |
| `path` | Existing canonical path; no duplicate file copy |
| `purpose` | Short explanation of the knowledge or action |
| `loadPolicy` | Eager entry, required, conditional, explicit-only, execute-only or reference-only semantics |
| `activation` | Machine-checkable/inspectable trigger and human-readable reason |
| `requires` | Dependencies that must load before this module when the module is selected |
| `optional` | Dependencies that are evaluated but not loaded without an independent trigger |
| `contracts` | Canonical contracts consumed or produced |
| `schemas/templates/validators` | Exact related resources; these are not auto-read merely because referenced |
| `produces/consumes` | Artifact/data flow |
| `owns` | Responsibilities this module is authoritative for, if any |
| `notResponsibleFor` | Explicit boundaries against duplication |
| `estimatedTokens` | Optional estimate with measurement quality clearly identified |

## 4. Dependency rules

1. A required dependency is resolved only after its owning module is selected.
2. An optional dependency does not load because another module references it; its own activation trigger must match.
3. Schema, template and validator paths are execution references, not automatic content reads.
4. A tool marked execute-only is invoked through the host/runtime. Its source is not loaded into the model context unless the task is to inspect or modify the tool.
5. A module may not require itself, and cycles are rejected.
6. Unknown IDs, missing paths and duplicate IDs are hard validation failures.
7. Cross-domain references do not activate the referenced domain automatically; the domain router remains authoritative and enforces the maximum-three-domain rule.
8. No module may claim ownership of a contract already owned elsewhere.
9. Markdown hyperlinks do not create dependencies.
10. Dependencies are shallow and bounded; no unbounded recursive expansion.

## 5. Resolution algorithm

```text
ExecutionPlan
  → match direct activation triggers
  → select required modules
  → resolve required dependency closure
  → evaluate optional dependencies independently
  → verify graph is acyclic and bounded
  → compute ordered module list
  → emit load reasons and token estimates
  → host loads selected content / executes selected tools
  → trace actual operations
```

The Resolver must not claim that a planned file was read. Planned loading and actual host reads are separate events.

## 6. Composition rules

- A Domain Pack is a set of references to existing modules, not a copied domain folder.
- A Capability Pack is independent of Domain selection.
- Provider instructions are selected after exact capability/operation and medium/fidelity are known.
- Policies remain authoritative and are loaded according to their trigger and criticality.
- QA modules are selected by output class, risk and required evidence.
- Handoff modules are loaded when the task reaches a handoff deliverable or an explicit handoff request.

## 7. Validation

The future validator should check:
- JSON/schema validity;
- unique IDs and resolvable paths;
- dependency DAG and bounded depth;
- required vs optional dependency semantics;
- domain and capability IDs resolve to existing registries;
- contract owner uniqueness;
- schema/template/validator references resolve;
- no private or experimental module is selected into a release-bound map;
- entrypoint dependencies are bounded;
- estimated token fields carry measurement metadata.

## 8. Migration compatibility

Do not rename existing canonical files in the first migration. The Module Index points to current paths. File moves, if ever necessary, require an explicit alias/migration map and full reference/validator reconciliation.
