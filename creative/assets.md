# Asset Direction

Asset intelligence should decide between:

1. existing project assets
2. curated external references/placeholders
3. generated assets
4. temporary placeholder when the final asset cannot yet be produced

Every production-relevant asset must retain provenance and a promotion path from placeholder/reference to production-ready.

For external assets, record source, license/usage status, attribution requirements when relevant, and whether the asset is approved for commercial shipping. Never silently turn a reference or placeholder into a production claim.

## Asset plan (PHASE-04 Asset Ambition)

For directions where asset quality materially affects the outcome, create the canonical asset plan in `schemas/asset-plan.schema.json` (enforced by `scripts/validate-asset-ambition.mjs`, fail closed).

Each asset is classified by source class:

`REAL | GENERATED | EXTRACTED | REFERENCE | PLACEHOLDER | PROCEDURAL`

Every asset carries: `role`, `type`, `importance` (`MATERIAL | SUPPORTING | COSMETIC`), provenance, `generationRequired`, `generationAvailable`, `fallback`, `qualityImpact`, and `finalEligibility`. Presence in a list is not importance: an image-native direction whose assets are all supporting or cosmetic is invalid — at least one `MATERIAL` asset must carry the image-native requirement.

The decision rules, enforced (fail closed):

- A `MATERIAL` asset with `generationRequired: true` and `generationAvailable: false` forces an explicit plan-level resolution: `ESCALATE` (capability escalation), `PIVOT` (a direction whose medium/asset requirements can be met), or `STOP_NOT_FINAL_ELIGIBLE`. No resolution recorded is blocking.
- No fallback can make that asset `FINAL_ELIGIBLE` while the capability is unavailable, and a generic substitute (`GENERIC_SUBSTITUTE`) is blocked outright: a generic gradient cannot silently satisfy an image-native asset requirement.
- Any asset degraded with `qualityImpact: HIGH` (or `UNKNOWN`) cannot be `FINAL_ELIGIBLE`.
- Evidence is part of the decision: `MATERIAL` assets, image-native plans, and resolutions without evidence references fail closed.
- `REFERENCE` and `PLACEHOLDER` kinds are promotion paths, never final claims — they cannot be `FINAL_ELIGIBLE`.

Reconciliation with the asset manifest: the manifest (`schemas/asset-manifest.schema.json`, statuses `REFERENCE | PLACEHOLDER | EXTERNAL | GENERATED | PRODUCTION`) owns the lifecycle/promotion layer (`status`, `temporary`, `productionReady`, `finalPath`); the asset plan owns the source-class and decision layer (`assetKind`, importance, generation and eligibility decisions). Neither replaces the other. Typical mapping: `REAL` → `EXTERNAL`/`PRODUCTION`, `GENERATED` → `GENERATED` (→ `PRODUCTION` once promoted), `EXTRACTED` → `EXTERNAL` (with provenance), `REFERENCE` → `REFERENCE`, `PLACEHOLDER` → `PLACEHOLDER`, `PROCEDURAL` → `GENERATED`/`PRODUCTION` per its promotion state. Required image capabilities are named as capability ids (for example `asset_generation`), never as vendors or providers.

