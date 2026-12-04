# Visual Expression Planning — Existing Contract Map

This map is a starting audit against main at the proposal branch point. CP1 must re-check every file and validator at implementation time. It describes current responsibilities and candidate gaps; it does not authorize duplicate schemas.

## Upstream creative authority

| Existing contract | Current ownership | Reuse rule | Candidate gap to verify |
|---|---|---|---|
| core/design-program.md + Design Program schema | Product, audience, task, output class, constraints, knowns/unknowns, success criteria, quality target | Use as task truth; do not create another task/product brief | Whether VEP needs only a reference to the program plus expression-specific data |
| research/visual-knowledge.md and research/reference-intelligence.md | Visual evidence, reference roles, transferable signals, identity anchors, preserve/evolve/reinvent | Reuse evidence and reference IDs | Ensure VEP does not replace moodboards/reference boards or misstate reference inspection |
| creative/visual-world.md + visual-world schema | Subject-grounded world: metaphor, material language, spatial grammar, typography, palette roles, surface, depth, imagery, diagrams, motion, signature mechanism, novelty, anti-goals | Treat as global visual language context | Section-level translation and explicit per-section expression may be missing |
| creative/synthesis.md | Converts product truth and evidence into a visual thesis and hypothesis | Reuse reasoning and OBSERVED/INFERRED/HYPOTHESIZED distinction | Ensure the VEP carries implications without repeating synthesis |
| creative/creative-brief.md + schema | Message, emotional/perceptual target, product character, hero idea, composition/hierarchy/density, typography, color, surface, imagery, signature, constraints | Keep as the top-level creative contract | VEP should refine, not replace, this brief |
| creative/visual-concepts.md + concept schema | Concrete visual hypothesis: focal anchor, composition, hierarchy, visual language, imagery, interaction, motion, spatial intent, signature, anti-patterns, distinctive moves | Selected concept remains creative direction authority | VEP needs to map concept decisions to actual section compositions and explorations |

## Section, component, and pattern ownership

| Existing contract | Current ownership | Reuse rule | Candidate gap to verify |
|---|---|---|---|
| creative/section-contract.md | Minimal guidance: purpose, content model, hierarchy, responsive transformation, states, accessibility, assets, interaction/motion | Extend this guidance if possible | Does not currently define a machine-checkable section expression or requirement-to-render trace |
| creative/design-system.md + Design System schema/capability | Stable foundations, tokens, patterns, components, states, responsive rules after direction convergence | Use only when actual systemization is justified | Do not turn temporary VEB explorations into a permanent design system |
| creative/experience-architecture.md and IA/journey/content schemas | Pre-design product structure, roles/jobs, navigation, user journeys, screens, content/entity relationships when justified | Feed screen/page requirements into VEP | No duplication of screen maps or content models |
| creative/interaction-contracts.md + interaction schemas | Behavioral states/events/transitions and resilience | Reference contracts by ID | Do not put visual effect timing or state behavior in VEP |
| schemas/motion.schema.json + creative/motion.md | Visual motion choreography and reduced motion | Reference motion records by ID | Do not reproduce timing/easing in VEP |
| creative/content.md | Message hierarchy, density, microcopy, reading flow, truncation, localization/RTL | Use for content requirements | VEP should express content-to-composition impact, not duplicate content rules |

## Visual expression, assets, and generation

| Existing contract | Current ownership | Reuse rule | Candidate gap to verify |
|---|---|---|---|
| creative/effects.md | Concise policy for purposeful effects and rejecting harmful/unnecessary effects | Expand existing guidance | Needs effect families, selection criteria, intensity, combinations, performance and fallbacks |
| creative/illustration.md | Shape grammar, line/fill, palette, scale, icon/illustration consistency, animation suitability | Separate categories within guidance | Interface icons, pictograms, diagrams, illustration and imagery distinctions may be underspecified |
| creative/image-direction.md | Image subject, crop, composition, language, aspect ratio, contrast, responsive crop, provenance | Reuse for image roles | Connect the image/visual role to section composition |
| creative/assets.md + asset-plan schema | Asset role/type/importance/source/provenance/generation/fallback/quality/final eligibility | Remains canonical asset authority | Section reference/binding, not another asset manifest |
| creative/generation-brief.md + generation-request schema | Provider-neutral execution brief and acceptance criteria | Compile from approved VEP/section decisions | Verify whether section-level detail is preserved or lost in current request shape |
| creative/cdir.md | Provider-neutral creative direction representation | Use existing CDIR compiler | Do not turn VEP into a provider prompt |
| capabilities/visual-artifact-generation.md | Actual artifact generation operations and evidence | Reuse exact operation routing | Do not assume provider capability or promote degraded output |
| capabilities/visual-workbench.md + ports/visual-workbench.md | Workspace/artifact create, edit, variant, retrieve, apply design context | Existing provider capability for VEB | The task-level VEB lifecycle and contents are not the same as provider operations |
| capabilities/visual-inspection.md | Rendered/raster inspection, evidence hashes/attestations, bounded sessions | Use for board/styleframe/section/page inspection | Need clear inspection scope across component, pattern, section, page and viewport |
| creative/north-star-composition.md + visual-comp schema | High-fidelity composition, real content, final geometry, rendered evidence | Use for page/section compositions when required fidelity is beyond concept | VEB is exploratory and does not replace the North-Star artifact |

## QA, handoff, and evidence ownership

| Existing contract | Current ownership | Reuse rule | Candidate gap to verify |
|---|---|---|---|
| qa/craft-floor.md + craft-review schema | Minimum per-dimension craft disposition with evidence | Keep as floor, not a distinctiveness guarantee | Need stronger evidence-based distinctiveness/section expression review |
| qa/bolder-pass.md | One bounded amplification of Visual World axes | Use to challenge safe/generic work | Do not replace structural composition planning with a Bolder Pass |
| qa/whole-page-review.md + schema | Component, section, and whole-page quality at separate scales | Extend review questions only where a real gap exists | Need explicit review of section dominant idea, cross-section rhythm and expression traceability |
| qa/design-judge.md / ux-judge.md / production-judge.md | Design, UX, and production review lenses | Extend relevant existing lenses before inventing a new judge | Determine whether any missing dimension cannot fit current review artifact |
| schemas/coverage-record.schema.json and package-integrity registry | Output-class and required-surface coverage | Reuse coverage and claims | Section-level coverage should not be confused with existing output-class surface coverage |
| handoff/implementation.md and handoff schemas | Approved design decisions, implementation boundary, acceptance and open issues | Reference plan/section requirements | Material section expression should map to downstream implementation acceptance/evidence |
| handoff/design-package.md | Durable final handoff contents | Include VEB only when selected as deliverable | Internal VEB should not automatically bloat final package |

## Likely minimal change set — subject to CP1

1. Expand existing Section Contract guidance and decide whether it needs one canonical VEP schema with nested Section Expression records.
2. Expand existing Effects Direction and Illustration/Iconography guidance.
3. Add a VEB task-level specification and delivery lifecycle while reusing Visual Workbench provider operations and evidence.
4. Connect VEP references into existing Generation Brief/CDIR/Asset Plan/Motion/Interaction/North-Star and handoff artifacts.
5. Extend existing QA guidance/fixtures to inspect expression quality and traceability.

Do not assume these changes require a new capability registry entry. Prefer an optional creative planning subphase unless a real routing distinction is demonstrated.

## Explicit non-duplication rules

- No second Visual World, Creative Brief, Visual Concept, Asset Plan, Motion schema, Interaction schema, or Design System model.
- No new provider capability while the existing Visual Workbench operations suffice.
- No mandatory VEB for simple tasks.
- No VEB-as-Storybook conflation.
- No new universal score or separate Judge unless evaluation shows the existing review contracts cannot express a necessary decision.

## Verification against main a26c20e (VEP-1, phase A)

Checked against the actual schemas, validators, registries and guidance on main at a26c20e, not against file descriptions. The experiment branch has the same merge base as main and carries no change outside this directory.

Confirmed:
- `creative/section-contract.md` is guidance only (13 lines). No schema models a page section except IA nodes, `visual-comp` (page-level strings), `whole-page-review` (a scale enum) and `model-handoff`. A section-level record does not exist today.
- `asset-plan` assets carry stable `id`, `role`, `importance`, `finalEligibility` and have no section field. A one-way reference from a section to asset ids needs no change to the asset plan.
- `design-system` already has `componentContracts` and `patternContracts`. The component and pattern layer exists after direction convergence, so a VEB must not model a second one.
- `interaction-contract` already references motion through `motionRefs[].motionRef`. This is the precedent for reference-by-id.
- `generation-result.lineage` has `baseArtifactId` and a `relation` enum (`base | variant | edit | composition | retrieval | degraded-specification`). It covers variant lineage for board artifacts.
- `design-package.artifacts[]` is a free-typed list (`id`, `type`, `status`, `evidenceRefs`, `provider`, `version`, `path`). A retained board or plan can be listed there with no schema change.
- `design-package.conceptBinding.distinctiveMoves[]` is the existing traceability precedent: move, rendered artifact id, render attestation id, judge ref, disposition `ABSORBED | DECLINED | DEFERRED | REPLACED_BY_GATE`. It works at concept level only.

Corrections to the map above:
1. **Motion has no id.** `schemas/motion.schema.json` has no `id` property and rejects additional properties, so a motion record cannot be referenced by id today. The "reference motion records by ID" rule is not satisfiable without either adding an id to the motion contract or referencing a motion family by name through an interaction contract or CDIR `motion`. This is a contract change and needs a maintainer decision before CP6-style binding.
2. **Generation Brief intake is closed.** `generation-request.inputRefs` is an object with a fixed key set and `additionalProperties: false`. A plan reference cannot ride in `inputRefs` without a schema change. `cdir.references` carries only `id`, `role`, `principle`. `cdir.composition.majorZones` is a list of strings, so section-level detail would be lossy there.
3. **North-Star composition is page-level.** `visual-comp.focalHierarchy` and `sectionTransitions` are single strings, with no per-section record and no section ids.
4. **Whole-page review has one status per scale.** `scales[]` records `COMPONENT`, `SECTION` and `WHOLE_PAGE` once each, with no section id, so it cannot say which section failed. Its subject is limited to `VISUAL_COMP | RENDERED_ARTIFACT | DESIGN_ARTIFACT`. Section-level findings would need either per-section scale entries or a reference to a section record.
5. **Handoff acceptance is free text.** `handoff-record.acceptanceCriteria` and `design-package.handoff.acceptanceCriteria` are string lists. Nothing ties a criterion to a section, so the issue's "material section requirements map to implementation acceptance" cannot be checked today.
6. **Workbench identifiers are partial.** `capabilities/visual-workbench.md` expects workspace, artifact, version or branch ids and a preview. `generation-result` carries `artifact.{artifactId,locator,preview}`, `lineage`, and `provenance.providerEvidenceRef`. There is no named workspace or branch id field. Whether `providerEvidenceRef` is enough for board lineage is not decided here.
7. **Visual inspection is unit-addressable.** `visual-inspection-session.units[]` has `id`, `locator`, `purpose`, `status`. A section or styleframe can be an inspection unit without a new schema.
8. **No release or runtime path touches `.github/`.** `build-release-manifest.mjs` and `validate-cp12-release.mjs` skip `.github/` in both the git and walk paths, so these proposal documents stay out of the payload.

Open items this audit did not close: whether `providerEvidenceRef` can carry board lineage (decision 6 in RFC.md), and whether the motion id gap should be closed in the motion contract (decision 5 in RFC.md).
