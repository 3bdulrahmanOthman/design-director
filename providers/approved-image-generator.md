# Image Generator Provider Card

Role: optional raster/graphic visual generation provider.

Capability: `asset_generation`, `visual_artifact_generation`.

Supported semantic operations:

- generate
- generate-artifact
- edit-artifact (when provider supports editing)
- generate-variant (when provider supports variants)
- retrieve
- retrieve-artifact

Use for:

- posters
- thumbnails
- editorial artwork
- hero imagery
- visual concept exploration
- other raster-first visual artifacts

This provider is optional. `design-director` must remain fully functional when it is absent, unauthenticated, quota-limited, or paid.

No account/billing changes.
Preserve prompt/brief/asset provenance.
Never claim generation without provider evidence.

Failure modes: not connected, auth required, quota exhausted, paid access required, unsafe/degraded output.

Recovery: one transient retry; then explicit alternate provider/degradation or human action.


Fallback: approved-image-search or agent-browser only for asset-research degradation; no fallback may be presented as generated full visual artwork.

## Generation evidence contract
Full visual generation consumes a Generation Request or compiled transient provider instructions derived from it. Preserve request/result lineage and return artifact evidence; a prompt is never completion evidence.
