# Generation Contract

Generation is a semantic execution contract between the Design Director and an available visual execution provider.

## Boundary

```text
approved/active Creative Brief + Visual Concept + CDIR
                    ↓
             Generation Request
                    ↓
             provider broker
                    ↓
           provider operation(s)
                    ↓
              Generation Result
                    ↓
       retrieve + visual inspection
```

The canonical request is **not a prompt**. It includes `mediumStrategyId` so execution is bound to the selected provider-neutral medium rather than inferred from the provider. Provider-specific prompts, API payloads, tool arguments, and editor commands are transient compiled representations and must never become the source of truth.

## Required generation flow

1. Confirm the active design inputs exist.
2. Classify the requested artifact and operation.
3. Compile the active design reasoning into a provider-neutral Generation Request.
4. Resolve the exact semantic operation through the capability broker.
5. Execute only against a provider whose exact operation, permissions, auth, and quota are currently usable.
6. Record the observed provider operation and artifact evidence.
7. Retrieve the artifact before making visual quality claims.
8. Route the artifact to visual inspection whenever a visual gate is required.
9. Preserve lineage for edits, variants, and compositions.
10. If execution is unavailable, use an explicit degraded/specification-only result according to task policy.

## Operations

Canonical semantic operations are: `generate-artifact`, `retrieve-artifact`, `edit-artifact`, `generate-variant`, `compose-artifact`.

A provider may implement only a subset. The broker must match the exact required operation; capability membership alone is insufficient.

## Medium binding

Before execution, resolve the referenced Medium Strategy and require:

```text
request.outputClass == strategy.outputClass
request.mediumStrategyId == active strategy id
request.medium == strategy.medium
```

A mismatch is a blocking contract error.

## Artifact evidence

A successful executable generation result must record, when available:

```text
provider
operation
artifact id / locator
preview / capture
dimensions or medium
observed timestamp
lineage
provenance
inspection status
limitations
```

A prompt, rationale, or provider claim is not artifact evidence.

## No-provider path

When no executable provider can satisfy the exact operation:

```text
required capability
→ provider probe
→ no viable operation
→ explicit capability gap
→ specification-only or task-approved degradation
```

Do not silently route a poster to a dashboard renderer, an editable UI request to a screenshot-only provider, or a full visual artifact request to a project HTML fallback merely because another tool exists.

## Fallback hierarchy

Fallback is semantic, not opportunistic:

1. exact alternate provider
2. exact alternate interface for equivalent operation
3. approved lower-fidelity provider when the task explicitly permits it
4. specification-only result
5. human action

A fallback must preserve the design intent and declare what was lost. `DEGRADED_RENDER` and `SPECIFICATION_ONLY` are not final-deliverable eligible unless a later task-specific authorization contract explicitly overrides that default.

## Variants and edits

Variants and edits must preserve lineage:

```text
base artifact
   ├── variant A
   ├── variant B
   └── edited v2
```

Never overwrite a selected or approved artifact without a new lineage node.

## Provider independence

The Director does not name or depend on a particular model/vendor. A host may provide native image generation, a design canvas, vector tooling, motion tooling, 3D tooling, or none of them.

## Runtime artifact schema gate + validation attestation

Every runtime artifact produced by the workflow (`reference-analysis`, `reference-fidelity`, `medium-strategy`, `creative-search`, `gate`, `evaluation` (judge result), `design-package`, `coverage`, `claim`, `package-integrity`, `visual-inspection-session`) must validate against its canonical schema **before the next phase, evaluation, or gate references it**:

```text
produce runtime artifact
→ validate against canonical schema (scripts/validate-runtime-artifact.mjs)
→ FAIL CLOSED if invalid
→ trusted validation record emitted by the validator (--attest)
→ only artifacts with a valid, matching validation record may be advanced
```

The binding registry is `registries/runtime-artifact-bindings.json`. An invalid artifact, a missing required artifact, a wrong enum/shape, or an unbound artifact type is a `BLOCK`, not a warning. A gate is **not** enough being schema-valid: a `RECOMMENDED`/`APPROVED` gate must carry `validationRecords`, and the gate rule recomputes each record (artifact SHA-256, artifact re-validation, validator identity/version, `result == PASS`) and requires every `.json` evidence entry to be covered. No record, a record for a different SHA, a record for a different artifact, or a non-PASS record blocks the transition.

## Enforcement levels — do not conflate

```text
DETERMINISTIC INTEGRITY (repo-provable)
  schema conformance · SHA-256 recomputation · attestation presence/match
  chain resolution (gate → validation records → artifacts · package → moves →
  attestations → judge records) · re-render byte equality (deterministic renderer)

HOST ATTESTATION (needs trusted host/renderer)
  that an attestation was genuinely produced by the named tool rather than
  hand-crafted with correct hashes — narrowed to near-deterministic by
  re-render verification, fully closed only by a host-verified renderer

SEMANTIC VISUAL JUDGMENT (needs independent judge/model/human)
  whether the pixels actually show the claimed move or identity — the repo
  enforces that the judgment exists, is bound to a trusted render, and is
  independently recorded; it cannot prove the observation itself
```

## Mandatory visual iteration

When the candidate is a visual artifact (board, page, canvas, raster, diagram, UI composition), the following loop is mandatory — `Reason → write artifact → pass` without rendering is not a valid completion:

```text
generate → render → inspect → compare → refine / reject → render again
```

A visual candidate may not reach a convergence gate, final evaluation, or the final package until the rendered-evidence gate passes (`scripts/validate-rendered-evidence.mjs`): source artifact + rendered output + renderer-issued render attestation + inspection session with matching evidence hashes. Rendering uses the environment's actually-available renderer (local headless browser via `scripts/render-visual-artifact.mjs`); a rendering-tool limitation must be declared explicitly, never hidden behind a silent fallback to text-only inspection.

## Completion

Generation is not complete when a call returns successfully. Completion of an executable generation step requires:

```text
request accepted
+ operation actually executed
+ artifact observed/retrieved
+ required inspection evidence captured
+ state updated
```

If any required evidence is missing, the status must remain partial or degraded rather than `COMPLETE`.
