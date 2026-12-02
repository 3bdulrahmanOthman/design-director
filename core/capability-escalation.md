# Capability Escalation

Detect when the current runtime lacks a capability the workflow needs, and route through the host capability/model catalog instead of silently degrading quality. The skill is single-model friendly; escalation is an ask to the host, never an invention.

## The canonical record

A material capability need is recorded as a capability requirement in `schemas/capability-requirement.schema.json` (gate `scripts/validate-capability-escalation.mjs`, suite row `capability-escalation-contract`):

- `capability` — a semantic id from `registries/capabilities.json`. Provider and model names never appear in the record; they live in host/provider catalogs.
- `importance` — `REQUIRED` (the output depends on this capability's quality class), `PREFERRED` (materially better with it, deliverable without), or `OPTIONAL` (never escalates; degrade or drop).
- `reason` and `outputDependency` — why the capability is needed and which output class or phase step depends on it. A declared `outputClass` must exist in `registries/output-classes.json`.
- `currentAvailability` — the provider-state vocabulary plus `UNKNOWN`. Availability is evidence-bound: a concrete state requires `HOST_CATALOG` or `PROVIDER_PROBE` provenance with evidence refs; `UNKNOWN` pairs only with `UNKNOWN` provenance. Unknown is a valid state — recorded as `UNKNOWN`, never assumed, and an unknown availability never asserts a quality impact (`qualityImpact.level: UNKNOWN`).
- `fallbackClass` — `PRESERVES_QUALITY_CLASS` only when a replacement still meets the required quality bar; otherwise `DEGRADED_WITH_DECLARED_LOSS` (the loss is explicit) or `NO_FALLBACK`.
- `qualityImpact` — the effect on the requested output's quality class if the capability is not satisfied at its declared importance.
- `escalation.eligibility` — `ELIGIBLE` (the resolver asks the host catalog; the host's answer re-enters as host-catalog evidence), `NOT_ELIGIBLE` (no host path: degrade with declared loss or stop), or `NOT_REQUIRED`.

## Escalation semantics

- A `REQUIRED` capability that is not available must escalate: the resolver asks the host for real availability/catalog data. Silent degradation is blocked in every shape — no escalation path, an asserted `NONE` impact, or a claimed quality-preserving fallback (which would make `REQUIRED` meaningless).
- The resolver never fabricates a better model, provider, tool, quota, or credential state. Without host-catalog evidence the only outcome is an escalation request to the host (`--resolve` mode exits 3 with `ESCALATION_REQUEST_REQUIRED`); the host's answer re-enters as provenance-evidenced availability.
- User control is explicit at the escalation outcome: `SWITCH` to a host-offered capability, `CONTINUE` as-is, `FALLBACK` with the declared loss, `PAUSE` for the user to act, or `STOP`.
- Escalation routes through `capabilities/broker.md` (smallest viable provider action, task fit first) and `capabilities/recovery.md` (state preservation, bounded retries, human gates); it does not replace or overwrite them.
- Single-model execution remains valid when the current model can meet the required quality: `PREFERRED` and `OPTIONAL` needs are how a one-model workflow stays honest without escalation theater.
- Unknown host capability facts are recorded as `UNKNOWN`, never assumed (master contract §12).

## Boundaries

- The canonical capability registry (`registries/capabilities.json`) and the CP2 unbacked-no-degradation check stay canonical; a recognized-but-unbacked capability is recorded honestly (`UNSUPPORTED`, catalog-proven, degraded with declared loss) — it never routes to an unrelated provider just to avoid declaring the limitation.
- Escalation changes which capability instance serves a step; it does not weaken any quality contract: rendered evidence, Asset Ambition, North-Star, Craft Floor, Anti-Slop, Whole-Page, Territory, Visual World, and Responsive Inference boundaries all still apply to whatever executes.
- Fail closed: an unevidenced availability claim, an ungrounded reason, a placeholder note, or an invented capability id is a contract failure, not a warning. No score — importance and impact are declarations with evidence, not numbers. No implementation leakage.
