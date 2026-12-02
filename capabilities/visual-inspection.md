# Visual Inspection Capability

Capture, retrieve, compare, and inspect visual artifacts so design claims can be checked against the actual result.

## Canonical operations

- `capture`
- `retrieve`
- `inspect`
- `compare`

## Scope

This capability supplies artifact evidence. It does not replace the logical Design Judge, UX Judge, or Production Judge.

The provider may supply screenshots, rendered states, canvas previews, or structured artifact metadata. The Director/evaluator interprets those observations.

## Provider classes

- `stitch` — canvas/screen artifact retrieval and preview
- `figma` — frame/selection/artifact inspection
- `playwright` — rendered application capture and comparison
- `host-browser` — reduced-rigor rendered capture/inspection

## Evidence requirements

At a material gate, preserve enough evidence to answer:

- what artifact was inspected
- which version/state was inspected
- viewport/state where relevant
- what was observed
- what decision the observation changed

Never treat a generation prompt, design-system file, or provider claim as visual inspection evidence.

## Mandatory rendered inspection

For a **visual candidate artifact** (board, page, canvas, diagram, raster, UI composition), inspection must be raster, not descriptive. Before the candidate may reach a convergence gate, final evaluation, or the final package:

```text
source artifact → rendered output (raster)
→ bounded inspection session → evidenceHash / evidenceRef
→ inspection result
```

Rendering uses the environment's actually-available renderer: local headless browser via `scripts/render-visual-artifact.mjs` (Edge, Chrome, or Chromium headless), independent of any MCP layer. The inspection session must record the render in its `renders` array (artifact ref, rendered ref, rendered SHA-256, renderer, `attestationRef`). The session alone is not trusted: the rendered output must be backed by a **render attestation issued by the renderer itself** (`<render>.attestation.json`: source path + SHA, rendered path + SHA, renderer identity/version, viewport, command, timestamp). The rendered-evidence gate recomputes both hashes and mandatorily re-renders the source with the attested browser family/version and compares bytes — a session claiming `artifact A → render B` is blocked, and a hand-forged attestation with correct hashes is caught by the re-render check. Enforcement is executable: `scripts/validate-rendered-evidence.mjs MANIFEST.json` → `RENDERED_EVIDENCE_OK` or `RENDERED_EVIDENCE_BLOCKED` (exit 2). A missing render, missing/invalid session, missing/mismatched attestation, or hash mismatch blocks the candidate. A rendering-tool limitation must be declared explicitly (`DEGRADED_RENDER`/`SPECIFICATION_ONLY` semantics) — never silently replaced by text-only inspection.

## Bounded inspection state

Visual inspection is stateful. A material inspection runs as a bounded session (`schemas/visual-inspection-session.schema.json`), not as free-form re-reading.

```text
CREATE UNIT → INSPECT ONCE → RECORD EVIDENCE → PROGRESS
```

If the same result is `same artifact identity + same artifact version + same unit + same purpose + no new evidence`, the inspection action is **blocked** — immediately, not after a retry count. The unit outcome is then one of:

- `REUSED` — existing evidence already answers the purpose
- `UNRESOLVED` — evidence exists but does not answer the purpose (bounded, with terminalReason)
- `STOPPED` / `STALLED` — a ceiling or the stall breaker ended the session

This enforcement is executable, not advisory: every inspection action is gated by `scripts/validate-visual-inspection.mjs` (session state + requested action → `ALLOW` or `BLOCK:<outcome>`; a blocked action must not be executed and consumes no budget).

A retry is a semantic duplicate unless a **different real failure** occurred: only a recorded transient/provider failure may be retried, within existing recovery semantics (one transient retry) and the per-unit attempt ceiling. The attempt ceiling (`maxAttemptsPerUnit`, default 2) governs transient retries and expansions — it is never a license to repeat an unproductive read.

Per-session/per-unit budgets are explicit and conservative:

- `maxAttemptsPerUnit` (default 2) — transient retries plus expansions per unit
- `maxExpansions` (default 1) — region/crop/zoom expansions per unit
- `maxStalledActions` (default 3) — session-level consecutive no-progress actions before `STALLED`

Every inspection action must produce material progress — at least one of: new evidence, new evidence hash, artifact/version change, new inspection unit, state transition, `nextUnit` change, or phase transition. A new unit counts as progress only once it records evidence; creating further evidence-less units never resets the stall breaker (this is what stops endless slice-and-read loops). If none occurs, the session reaches a terminal state (`STALLED` / `STOPPED`) with a `terminalReason`; it does not continue on the same path.

Context eviction is not a state change. Losing an image from model context does not change artifact identity, artifact version, or accumulated evidence, and it never authorizes an automatic re-read of the same artifact — the guard rejects such a request as a semantic duplicate. Rehydrate from the durable artifact reference, existing evidence, existing capture/ref id, or the session's `lastEvidenceHash` instead. If the required detail is not recoverable from durable state, the outcome is a bounded `UNRESOLVED` unit — not indefinite re-reading.

Large artifacts progress overview-first:

```text
overview → identify the uncertain/high-value region → inspect only that region
→ record evidence → move to the next unit
```

Bulk slicing/upscaling (slice all → upscale all → read all → re-read slices) is forbidden without a specific recorded reason per region. Use the smallest useful representation of each unit.

Artifact/version change resets the guard: inspecting the same region of a changed artifact (`artifactVersion` moved) is new material state and is allowed, as is any inspection that produces new evidence.

## Critique boundary

Inspection produces observations and evidence. It does not independently decide whether a design passes. The Critique layer consumes the frozen artifact evidence and applies the Design, UX, and Production Judge contracts.
