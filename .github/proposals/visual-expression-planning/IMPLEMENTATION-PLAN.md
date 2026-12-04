# Visual Expression Planning — Implementation Plan

- Status: PROPOSED; checkpoints are not started.
- Related issue: #29.
- Runtime impact: none during proposal/experiment.

## Phase 0 — Baseline and release-boundary audit

Before edits:
- Confirm the branch base and compare with latest main.
- Read current guidance, schemas, templates, validators, registries, progressive-disclosure map, package boundaries, and evaluation conventions.
- Identify whether PRs or open issues have changed any relevant contracts.
- Verify that proposal documents remain under .github/ and are excluded from the installable skill package.
- Do not copy or reimplement the Outcome Strategy experiment or stack on its PR.

Exit: a precise, current contract map with no unverified claims.

## CP1 — Architecture / contract audit

Tasks:
- Validate CONTRACT-MAP.md against actual schemas and validators, not file descriptions alone.
- Identify where Visual Thesis, references/moodboards, page narrative/content plan, section dominant idea, and visual acceptance currently enter/leave the chain.
- Inspect whether the North-Star Composition and Generation Brief already carry any missing section-level detail.
- Inspect whether existing workbench artifact refs, variants, branch IDs, inspection sessions, and design package refs can represent a VEB without a new schema.
- Decide whether a VEP schema is required and whether Section Expression should be nested or independently addressable.
- Decide whether one concise Visual Decision Ledger can live inside VEB metadata or must be a separate artifact.
- Confirm where the one-time board-delivery question belongs so it does not become a repeated questionnaire.
- Check that the existing Skill progressive-disclosure budget has room for the selected optional guidance; do not expand the entrypoint indiscriminately.

Deliverables:
- Accepted/revised RFC.
- Contract ownership and gap map.
- Minimal proposed schema outline (not necessarily a schema file yet).
- Updated issue acceptance criteria if the audit materially changes scope.

Exit: no proposed field/contract lacks an owner, consumer, and justification.

## CP2 — Visual Expression Plan and Section Expression

Tasks:
- Define page-level narrative, focal hierarchy, composition intent, section order/rhythm, visual signature, responsive strategy, and anti-generic decisions.
- Define the Section Expression contract: purpose, content, dominant visual idea, composition, hierarchy, focal anchor, text-to-visual balance, asset/component/pattern refs, effect/iconography intent, motion/interaction refs, responsive transformation, accessibility/performance constraints, evidence and acceptance.
- Bind source requirements and content to section IDs and downstream acceptance/evidence.
- Define valid omission/NOT_APPLICABLE semantics for non-material attributes.
- Add positive/negative fixtures and deterministic checks for stable IDs, valid refs, required expression, and traceability.
- Avoid duplicating Visual Concept, Asset Plan, Motion, Interaction, or North-Star data.

Exit: a VEP can explain what the page and each material section should look like and why, with enough precision to guide exploration.

## CP3 — Visual language and treatments

Tasks:
- Expand Effects & Material Grammar with purpose, target, behavior, intensity, combination, performance, contrast, fallback, and reduced motion.
- Establish iconography taxonomy: interface icons, pictograms, illustration, diagrams, product UI, photography, 3D/procedural assets.
- Define consistency requirements: visual family, stroke/fill, scale, optical alignment, semantics, accessibility names, directionality/RTL, provenance and license.
- Keep semantic diagrams distinct from decorative motifs.
- Reuse Asset Plan for source/provenance/quality decisions.
- Add examples and anti-examples that demonstrate why an effect or icon is selected, not only what it looks like.

Exit: treatments are chosen because they serve hierarchy, meaning, materiality, feedback, or storytelling—not because they are fashionable.

## CP4 — Visual Exploration Board lifecycle

Tasks:
- Define when a board is worthwhile: complexity, novelty, uncertainty, output class, public visibility, high-impact visual decisions, or explicit user request.
- Define minimum/expanded board profiles rather than one giant board. A profile is a starting point; the parts follow the actual uncertainty, not a fixed set per task class.
- Define foundations/style tiles, project-specific component gallery, composition/pattern gallery, treatment/asset exploration, styleframes, and page assembly preview. Each part is used only when the actual uncertainty calls for it; the cover and summary are always present when a board exists, and the ledger is mandatory for a delivered board and optional for an internal one.
- Define how alternatives are branched, compared, selected, rejected, and retained.
- Reuse existing Visual Workbench operations and artifact lineage.
- Reuse existing Visual Inspection sessions and render attestations.
- Define the internal-by-default lifecycle and one-time user-facing delivery question.
- Distinguish a VEB deliverable from Figma component libraries, Storybook, and React production code.
- Define fallback/blocked behavior when no suitable editable workbench operation is available.

Exit: the VEB has an explicit lifecycle and artifact evidence, and cannot be falsely claimed from prose.

## CP5 — Component, pattern, and content stress validation

Tasks:
- Define when an exploration element becomes a reusable Component.
- Test actual states/variants only where relevant.
- Test patterns with realistic content and data.
- Include long text, variable counts, missing content, image aspect ratios, numerals/currencies, localization/RTL, and responsive layouts as relevant.
- Compare multiple composition options where uncertainty is material.
- Validate the selected pattern in a real section, not only in isolation.
- Ensure component gallery success cannot mask weak section or page composition.

Exit: components and patterns remain usable in real content and the intended product context.

## CP6 — Generation, North-Star, QA, and handoff binding

Tasks:
- Compile VEP decisions into the existing Generation Brief/CDIR without provider-specific instructions leaking into canonical artifacts.
- Reference Asset Plan IDs, Motion IDs, Interaction IDs, and North-Star Composition IDs.
- Ensure material requirements map into implementation acceptance criteria.
- Extend existing package/coverage contracts only if a real traceability gap remains.
- Keep Design Director's implementation boundary unchanged.
- Verify that selected distinctive moves appear in rendered evidence before marking them absorbed/implemented.

Requirement recorded Dec 4 (maintainer): a reference from the Generation Request to the plan is not enough. The generation path must read the plan and translate its decisions into the actual output, and rendered evidence must show it. The canonical Generation Request schema is not changed during the proposal stage.

Exit: approved visual decisions survive generation and downstream implementation handoff.

## CP7 — Visual quality evaluation

Tasks:
- Extend existing Design Judge/Craft Floor/Whole-Page Review where necessary.
- Evaluate product-specific expression, visual anchors, composition, section rhythm, asset fit, icon/diagram quality, surface/materiality, responsive behavior, motion, and execution fidelity.
- Preserve per-dimension evidence and disposition; do not invent one universal score.
- Add negative fixtures: generic hero, same-grid repeated sections, decorative diagram, icon-family inconsistency, effect stacking, fake product UI, and high polish with incorrect content.
- Separate static plan checks from rendered visual review and independent/human judgment.

Exit: a visually coherent but generic design is not misrepresented as distinctive merely because it passes the technical floor.

## CP8 — Integration readiness

Tasks:
- Run relevant static validators, fixtures, architecture audit, behavior audit, release audit, and coverage audit.
- Test simple-task no-board behavior and explicit VEB deliverable behavior.
- Test one-time question gating and explicit-request skip path.
- Test exact provider operation/permission handling and no-provider fallback.
- Test live rendered inspection when an appropriate host/provider is available.
- Record all unrun/blocked tests honestly.
- Produce INTEGRATE / REVISE / REJECT recommendation.
- Only after maintainer approval should runtime references, registries, canonical architecture, release manifests, and public claims be updated.
- If an accepted decision materially changes lifecycle/authority/contract shape, create an ADR using repository governance.

Exit: a reviewable PR and evidence-backed integration recommendation; do not merge without approval.

## Candidate file changes — not a pre-approved file list

Likely existing guidance to review/extend:
- creative/section-contract.md
- creative/effects.md
- creative/illustration.md
- creative/image-direction.md
- creative/assets.md
- creative/visual-concepts.md
- creative/generation-brief.md
- capabilities/visual-workbench.md (only if an actual provider operation boundary is missing)
- capabilities/visual-inspection.md (only if inspection scope or evidence linkage is missing)
- qa/craft-floor.md
- qa/whole-page-review.md
- qa/design-judge.md
- handoff/implementation.md
- handoff/design-package.md

Potential schema only if justified:
- schemas/visual-expression-plan.schema.json (page plan with nested/referenced Section Expressions)
- a VEB board/manifest schema only if existing artifact refs, variants, and decision records cannot cover it.

Likely validation work:
- one focused validator and fixtures only where deterministic invariants exist;
- reuse existing rendered-evidence, inspection, package-integrity, and QA scripts wherever possible.

Do not edit SKILL.md until the final progressive-disclosure/routing decision is approved. Do not create a new capability registry entry just to name this planning phase.

## Work decomposition

Keep one parent Feature issue (#29) during CP1. Split into child issues only when the contract audit shows independently reviewable work packages with clear dependencies and acceptance criteria. This avoids premature issue fragmentation and prevents duplicate source-of-truth work.
