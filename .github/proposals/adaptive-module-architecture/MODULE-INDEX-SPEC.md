# Module Index Specification

**Status:** Initial inventory created at `MODULE-INDEX.json`; resolver contract and activation behavior remain subject to AM-02/AM-04 evaluation.  
**Source baseline:** `caf37bdad41124b2f39a873e49bb859c0dc25436`.

## 1. Purpose

The Module Index describes how existing canonical resources are discovered, selected, loaded, executed or referenced. It does not replace the domain registry, capability registry, provider cards, schemas, templates, or canonical contract owners.

The initial index contains:

- 131 actual Markdown paths from the existing Progressive Disclosure Map;
- 1 dynamic provider-card path pattern;
- 10 compositional Domain Packs using existing modules;
- 16 Capability Bindings;
- 13 provider cards referenced by the current capability registry;
- 2 additional provider cards present in the repository but not referenced by the active capability registry (not auto-routed);
- resource references for 78 schemas, 66 templates, 11 registries and 63 scripts.

The index is proposal metadata, not runtime wiring. It must be queried by deterministic tooling; it must not be dumped wholesale into the model context.

## 2. Module record in the initial inventory

A current entry follows this shape:

```json
{
  "id": "creative.visual-world",
  "kind": "CREATIVE",
  "path": "creative/visual-world.md",
  "loadPolicy": "CONDITIONAL",
  "activationTrigger": "NON_TRIVIAL_VISUAL_WORK_AFTER_EVIDENCE",
  "requiresModules": [],
  "conditionalModules": [],
  "dependencyPolicy": "NO_IMPLICIT_TRANSITIVE_LOAD",
  "measurement": {
    "tokenCount": null,
    "measurementKind": "UNMEASURED"
  },
  "purpose": "creative guidance for Visual World; see canonical source for authoritative details.",
  "purposeSource": "PATH_DERIVED_LABEL_NOT_DUPLICATED_GUIDANCE",
  "contractRefs": ["visual-world"],
  "producesContracts": ["visual-world"],
  "consumesContracts": ["visual-knowledge"],
  "notResponsibleFor": [
    "redefining canonical schema, registry, policy or evidence ownership recorded in CONTRACT-OWNERSHIP.json",
    "loading other modules solely because a Markdown link points to them"
  ]
}
```

The above is a shape illustration. The actual current values in `MODULE-INDEX.json` are the source for the inventory. Purpose labels are short path-derived discovery text, not duplicate guidance. Contract IDs come from the separate ownership index; producer and consumer references do not transfer ownership to the Module.

## 3. Dependency fields

- `requiresModules`: explicit hard module prerequisites; recursively resolved only after the selected module's own trigger matches.
- `conditionalModules`: optional module references; their own activation trigger must independently match.
- `dependencyPolicy`: prevents implicit transitive expansion from Markdown links.
- `phasePrerequisites` are not module dependencies. They are durable artifacts/state references governed by `core/director.md`.

The initial inventory intentionally has no inferred hard module edges. The dependency graph is therefore empty and acyclic until AM-02 establishes any real module-to-module prerequisite. Domain Pack composition is not a hard dependency edge.

## 3. Resource records are not prompt modules

The index has separate resource catalogues:

| Resource | Initial count | Default handling |
|---|---:|---|
| Markdown guidance modules | 131 | Read only after trigger |
| Provider-card pattern | 1 | Resolve one exact path after broker selection |
| Schemas | 78 | Load when authoring/changing a contract; execute validators for validation where available |
| Templates | 66 | Load when creating or explicitly editing that record |
| Registries | 11 | Router query or targeted lookup, not full prompt loading |
| Scripts | 63 | Execute only; read source only for tool maintenance/debugging |

A Schema reference does not cause its contents to enter context. A validator reference does not imply source-code loading. A module/registry being discovered or planned does not prove it was read.

## 4. Domain Packs

A Domain Pack is a reference composition over existing canonical modules. There are ten current domain IDs in `registries/domains.json`; no physical `domains/` directory or separate Skill per domain is created.

Domain selection remains owned by:
- `registries/domains.json` for domain IDs;
- `registries/domain-routing.json` for output-class/signal routes and the maximum of three;
- `schemas/domain-selection.schema.json` for the durable selection record;
- `core/domain-routing.md` and `scripts/validate-cp17-domain-research-routing.mjs` for policy/enforcement.

The `domainPacks` section lists candidate `compose` and `conditional` module IDs. It does not mean every listed module is loaded whenever the domain is active. Every member still requires its phase trigger.

## 5. Capability Bindings

A Capability Binding maps an existing semantic capability ID to relevant guidance and port modules.

The capability registry remains the owner of:
- capability IDs and categories;
- triggers and required/optional operations;
- provider membership;
- permissions, auth, cost and fallback/recovery semantics.

The Module Index only identifies guidance/port modules. It does not create a second capability schema or a new provider list. Four current capabilities have no enabled provider and must retain their existing specification-only/degradation behavior.

## 6. Provider card loading

Provider cards remain in `providers/*.md`; provider membership remains in `registries/capabilities.json`. There is no new `providers.json`.

Load one provider card only after:
1. a semantic capability is selected;
2. the exact operation is known;
3. medium/fidelity are known where relevant;
4. the Capability Broker selects a provider candidate;
5. the exact operation/permission/auth/quota probe requires the provider card.

`providers/<resolved-provider>.md` is a dynamic path pattern, not a literal file. Cards present but absent from current capability membership remain non-routed references.

## 7. Dependencies

The initial inventory deliberately does not infer module-to-module hard dependencies from Markdown links. It distinguishes:

- `requiresModules`: explicit hard module prerequisites, recursively resolvable after selection;
- `conditionalModules`: optional references whose own trigger must independently match;
- phase prerequisites: prior durable artifact/state references, governed by `core/director.md`, not a reason to reload every upstream module.

The current initial module entries have no inferred hard module edges. AM-02 must add an edge only when the exact file dependency is justified, then validate the graph is acyclic and bounded.

## 8. Activation triggers

The initial index includes explicit trigger labels for the principal workflow paths and trigger profiles for each module family. These labels are **provisional selectors**, not yet validated against host behavior.

AM-02/AM-04 must:
- test triggers against task scenarios;
- distinguish modules selected vs actually read;
- ensure optional modules are not transitively loaded;
- preserve the direct/TRIVIAL path;
- verify the existing max-three-domain rule remains unchanged.

## 9. Measurement fields

Token count defaults to null and `UNMEASURED`. Later traces must distinguish actual host/model token telemetry, tokenizer estimates, character estimates and unavailable measurement. Never label estimates as actual tokens.

## 10. Validation rules

The future validator should check:
- unique module IDs and paths;
- every path/provider pattern/resource reference resolves;
- every capability/domain ID exists in its canonical registry;
- every `contractRef` resolves in `CONTRACT-OWNERSHIP.json`;
- hard dependency graph has no cycles and respects an explicit bound;
- optional dependencies are not auto-expanded;
- provider cards are only selected via the broker;
- no private/experimental-only module appears in release-bound maps;
- measurement metadata labels actual vs estimated vs unmeasured values.

## 11. Migration compatibility

Do not rename canonical files during AM-01. The Module Index points to current paths. File moves require an explicit alias/migration map and full reference/validator reconciliation.
