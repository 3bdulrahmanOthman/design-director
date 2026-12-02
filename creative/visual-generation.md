# Visual Generation Policy

Visual generation is an execution phase after visual reasoning and medium selection are ready.

## Canonical flow

```text
creative brief
→ visual concept(s) when justified
→ medium strategy
→ CDIR
→ generation brief
→ capability routing
→ artifact generation
→ artifact retrieval
→ visual inspection
→ critique
→ refine / pivot
```

Generation is **not prompt-first**. The Design Director reasons into a provider-neutral artifact request; a provider adapter compiles that request into its own transient instructions.

## Artifact classes

- structured product/UI design
- poster
- thumbnail/social graphic
- editorial composition
- brand/creative visual
- vector-first graphic
- motion artifact
- 3D scene
- procedural visual

Specialized vector, motion, 3D, and procedural capabilities may execute through their own semantic contracts.

## Generation requirements

Before an executable generation call, require:

- active Design Program
- active Creative Brief when creative reasoning is material
- Visual Concept/CDIR when their task class requires them
- relevant references/evidence
- real content when available
- output dimensions/format when material
- current medium strategy
- task-appropriate acceptance criteria

## Provider independence

Do not require GPT Image, Figma, Stitch, or any vendor. The broker resolves semantic operations against exact provider state.

## No-provider rule

If no suitable execution provider exists, produce the highest-value provider-neutral specification permitted by the task and explicitly mark the artifact capability gap. Do not silently fall back to HTML.

## Rendered-prototype rule

`rendered-prototype` is a degraded artifact evidence route. It is never the default creative exploration engine when a dedicated workbench or artifact generator exists. It may be used only when the task permits a rendered prototype or when no suitable native artifact path is available and the loss is explicitly recorded.

## Artifact evidence rule

Never claim a visual artifact was generated, selected, inspected, or matched to the rationale without artifact evidence. A prompt, file name, provider response summary, or design-system document is not sufficient evidence.

## Variants / edits

Edits and variants create new lineage nodes. Do not overwrite selected/approved artifacts silently. Preserve base → variant/edit relationships.

## Medium-specific macro rules

- Product UI: macro structure → hierarchy → interaction → component detail.
- Poster/editorial/social: whole composition → focal hierarchy → type/image relationship → micro detail.
- Motion: story/choreography → scenes → timing → implementation artifact.
- 3D: spatial thesis → scene → camera/light/material → interaction → polish.
- Vector/logo: symbolic territory → geometry → path refinement → production checks.
- Procedural visuals: visual role → field/geometry → parameters → responsive behavior → performance.
