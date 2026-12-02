# CP0 — File-by-File Migration Matrix

This matrix covers every baseline file. `HISTORY` means immutable v1 evidence and is not rewritten.

| File | Action | Authority | Replacement | Conflict | Delete After |
|---|---|---|---|---|---|
| `.gitattributes` | KEEP | repo | none | none | never |
| `.gitignore` | KEEP | repo | none | none | never |
| `ARCHITECTURE-REVIEW-RESULT.md` | REWRITE | architecture review result | v2 rewrite status + runtime truth | v1.2.8 contract-complete language would be false for v2 | after v2 migration |
| `CHANGELOG.md` | KEEP | repo | none | none | never |
| `DESIGN-DIRECTOR-ARCHITECTURE.md` | REWRITE | architecture contract | v2 architecture | current lifecycle/registry/end-state conflict with v2 | after v2 migration |
| `LICENSE` | KEEP | repo | none | none | never |
| `MANIFEST.md` | REWRITE | release manifest | v2 capability/output boundary | currently lists implementation as optional capability | after v2 migration |
| `PROVENANCE.md` | KEEP | repo | none | none | never |
| `README.md` | REWRITE | public docs | v2 model + no frontend authority | public architecture is v1-shaped | after v2 migration |
| `SKILL.md` | REWRITE | skill entrypoint | v2 core routing + CDIR + design-only boundary | current skill explicitly exposes implementation and v1 capabilities | after v2 migration |
| `adapters/aos.md` | KEEP | adapters | none | none | never |
| `adapters/standalone.md` | KEEP | adapters | none | none | never |
| `capabilities/README.md` | EXTEND | capability catalog | new semantic capability IDs and aliases | must stop presenting v1 implementation capabilities as active | never |
| `capabilities/assets.md` | EXTEND | capability layer | modality-aware asset strategy | none material | never |
| `capabilities/broker.md` | KEEP | capability layer | none | none | never |
| `capabilities/browser.md` | KEEP | capability layer | none | none | never |
| `capabilities/canvas.md` | MOVE | capability layer | capabilities/visual-workbench.md | filename and semantics too canvas/provider-centric; should be semantic capability | after migration |
| `capabilities/design-system.md` | EXTEND | capability layer | compile-only from approved direction | must not become creative source | never |
| `capabilities/implementation.md` | REMOVE_AFTER_MIGRATION | legacy capability | handoff/implementation.md | violates design-only authority boundary | remove after refs migrate |
| `capabilities/motion-implementation.md` | REMOVE_AFTER_MIGRATION | legacy capability | handoff/motion.md + external implementation agent | violates design-only authority boundary | remove after refs migrate |
| `capabilities/motion.md` | EXTEND | capability layer | experience-level motion artifact capability | currently component-level | never |
| `capabilities/provider-state.md` | KEEP | capability layer | none | none | never |
| `capabilities/recovery-matrix.json` | KEEP | capability layer | none | none | never |
| `capabilities/recovery.md` | KEEP | capability layer | none | none | never |
| `capabilities/typography.md` | KEEP | capability layer | none | none | never |
| `capabilities/visual-generation.md` | REMOVE_AFTER_MIGRATION | legacy capability | visual-artifact-generation + visual-inspection | conflates canvas/UI generation and full-artifact generation | remove after refs migrate |
| `core/adaptive-planning.md` | REWRITE | planning policy | adaptive creative search + convergence | current planning has direction count but no root-cause/pivot model | after v2 migration |
| `core/decision-memory.md` | EXTEND | decision memory | link taste/rejection/artifact memory | none material | never |
| `core/director.md` | REWRITE | core director | Design Program + Creative Engine orchestration | current director ends around v1 flow | after v2 migration |
| `core/gates.md` | EXTEND | human gates | creative convergence/identity gates | none material | never |
| `core/intent.md` | EXTEND | intent | capture design-only output class | minor extension | never |
| `core/lifecycle.md` | REWRITE | lifecycle | v2 lifecycle through design package + handoff | contains implementation as director stage | after v2 migration |
| `core/preflight.md` | EXTEND | preflight | include medium/tool availability and design package target | none material | never |
| `core/reasoning-routing.md` | REWRITE | reasoning routing | route reasoning by complexity and medium, not implementation | current wording includes deterministic implementation | after v2 migration |
| `core/state.md` | REWRITE | state | v2 state with design program, CDIR, branches, artifact state | current state lacks v2 creative state | after v2 migration |
| `core/task-classification.md` | EXTEND | task classification | add modality/output-class inference | must not collapse all work to product UI | never |
| `creative/3d.md` | EXTEND | 3d strategy | complexity ladder + spatial hypothesis | currently thin | never |
| `creative/art-direction.md` | REWRITE | creative intelligence | visual synthesis + thesis + concept constraints | description currently can pass as finished direction | after v2 migration |
| `creative/assets.md` | EXTEND | creative intelligence | none | none | never |
| `creative/brand.md` | EXTEND | creative intelligence | none | none | never |
| `creative/content.md` | EXTEND | creative intelligence | none | none | never |
| `creative/craft.md` | REWRITE | design craft | visual craft + root-cause refinement | currently titled/frontend-oriented | after v2 migration |
| `creative/creative-coding.md` | EXTEND | procedural visual strategy | primitive contracts + provider-neutral execution | currently thin | never |
| `creative/data-visualization.md` | EXTEND | creative intelligence | none | none | never |
| `creative/design-system.md` | EXTEND | creative intelligence | none | none | never |
| `creative/effects.md` | EXTEND | effects strategy | procedural primitives + performance | currently descriptive | never |
| `creative/illustration.md` | EXTEND | creative intelligence | none | none | never |
| `creative/image-direction.md` | EXTEND | image strategy | full-composition image artifact mode | currently asset-centered | never |
| `creative/motion.md` | REWRITE | motion design intelligence | motion thesis/storyboard/choreography | insufficient for motion-heavy experience design | after v2 migration |
| `creative/section-contract.md` | EXTEND | section/page contract | motion/effects/3D/responsive hooks | current section-first contract is narrow | never |
| `creative/taste.md` | KEEP | taste vocabulary | core/taste-memory.md stores persistence; this stays aesthetic vocabulary | avoid duplicate persistent memory | never |
| `creative/typography.md` | EXTEND | creative intelligence | none | none | never |
| `creative/visual-generation.md` | REWRITE | creative generation policy | CDIR-aware generation, exploration, no HTML-first | UI-centric macro-first flow | after v2 migration |
| `docs/CONTRACT-RECONCILIATION.md` | REWRITE | contract docs | v2 canonical-source map + legacy bridge policy | v1 map becomes wrong after rewrite | after v2 migration |
| `docs/CORRECTION-REPORT.md` | KEEP | historical/release documentation | do not rewrite evidence; add v2 docs separately | immutable baseline evidence | never |
| `docs/FEATURE-COVERAGE-AUDIT.md` | REWRITE | coverage docs | v2 capability/domain coverage | v1 coverage | after v2 migration |
| `docs/FINAL-COMPLETENESS-AUDIT.md` | KEEP | historical/release documentation | do not rewrite evidence; add v2 docs separately | immutable baseline evidence | never |
| `docs/FINAL-STATIC-REVIEW.md` | KEEP | historical/release documentation | do not rewrite evidence; add v2 docs separately | immutable baseline evidence | never |
| `docs/INSTALL.md` | KEEP | historical/release documentation | do not rewrite evidence; add v2 docs separately | immutable baseline evidence | never |
| `docs/assets/architecture-dark.svg` | KEEP | docs/history | none | non-canonical release/audit evidence | never |
| `docs/assets/architecture-light.svg` | KEEP | docs/history | none | non-canonical release/audit evidence | never |
| `docs/assets/hero-dark.svg` | KEEP | docs/history | none | non-canonical release/audit evidence | never |
| `docs/assets/hero-light.svg` | KEEP | docs/history | none | non-canonical release/audit evidence | never |
| `docs/build-plan.md` | REWRITE | plan docs | v2 migration/checkpoint plan | v1 implementation plan | after v2 migration |
| `docs/checkpoints.md` | REWRITE | checkpoint docs | v2 CP0+ lineage; preserve v1 ledger separately | checkpoint names/purpose will change | after v2 migration |
| `docs/research-basis.md` | KEEP | historical/release documentation | do not rewrite evidence; add v2 docs separately | immutable baseline evidence | never |
| `evals/CHECKPOINT-LEDGER.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/README.md` | KEEP | repo | none | none | never |
| `evals/REGRESSION-CORRECTIONS.md` | KEEP | repo | none | none | never |
| `evals/checkpoints/CP0.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP0/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP0/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP0/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP0/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP1.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP1/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP1/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP1/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP1/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP10.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP10/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP10/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP10/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP10/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP11.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP11/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP11/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP11/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP11/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP12.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP12/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP12/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP12/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP12/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP2.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP2/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP2/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP2/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP2/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP3.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP3/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP3/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP3/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP3/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP4.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP4/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP4/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP4/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP4/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP5.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP5/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP5/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP5/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP5/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP6.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP6/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP6/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP6/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP6/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP7.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP7/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP7/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP7/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP7/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP8.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP8/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP8/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP8/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP8/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP9.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP9/DECISIONS.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP9/EVAL.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP9/RESULT.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/CP9/SPEC.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/checkpoints/canonical-map.json` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/evals.json` | EXTEND | eval catalog | add creative search/modality/weak-model/artifact evals | current catalog underweights creative generation | never |
| `evals/fixtures/README.md` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/fixtures/benchmarks/new-project/rosewood-museum/BENCHMARK-REVIEW.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/benchmarks/new-project/rosewood-museum/EXPECTED-DIRECTOR-OUTPUT.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/benchmarks/new-project/rosewood-museum/PROJECT-TRUTH.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/benchmarks/new-project/rosewood-museum/RUN-INPUT.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/benchmarks/new-project/rosewood-museum/RUN-RESULT.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/benchmarks/regression/restaurant-pos/EXPECTED-DIRECTOR-OUTPUT.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/benchmarks/regression/restaurant-pos/PROJECT-TRUTH.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/benchmarks/regression/restaurant-pos/RUN-INPUT.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/benchmarks/regression/restaurant-pos/RUN-RESULT.md` | EXTEND | permanent regression benchmark | CP10 suite binding | live execution pending |
| `evals/fixtures/manifest.json` | HISTORY | immutable v1 evidence | none | none | never |
| `evals/generalization-matrix.json` | EXTEND | generalization matrix | add poster/logo/motion/3D/SVG/weak-model | coverage too narrow | never |
| `evals/scenarios.json` | REWRITE | scenario catalog | new v2 modality/absence/judge/pivot scenarios | current scenarios include implementation authority | after v2 migration |
| `handoff/assets.md` | EXTEND | handoff | none | none | never |
| `handoff/implementation.md` | REWRITE | implementation handoff | strict downstream handoff, no implementation authority | good destination but semantics need sharpening | never |
| `handoff/package.md` | REWRITE | design package | universal task-shaped final package | currently too narrow / DESIGN.md-centric | after v2 migration |
| `package-lock.json` | EXTEND | tests/package | none | v1 expectations need v2 extension | never |
| `package.json` | EXTEND | tests/package | none | v1 expectations need v2 extension | never |
| `policies/autonomy.md` | KEEP | policies | none | none | never |
| `policies/budgets.md` | KEEP | policies | none | none | never |
| `policies/context-economy.md` | KEEP | policies | none | none | never |
| `policies/fallbacks.md` | KEEP | policies | none | none | never |
| `policies/observability.md` | KEEP | policies | none | none | never |
| `policies/quotas.md` | KEEP | policies | none | none | never |
| `policies/security.md` | KEEP | policies | none | none | never |
| `policies/token-economy.md` | KEEP | policies | none | none | never |
| `ports/assets.md` | KEEP | ports | none | none | never |
| `ports/browser.md` | KEEP | ports | none | none | never |
| `ports/canvas.md` | KEEP | ports | none | none | never |
| `ports/research.md` | KEEP | ports | none | none | never |
| `providers/60fps.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/agent-browser.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/approved-image-generator.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/approved-image-search.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/figma.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/font-metadata.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/host-browser.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/internal-design-system.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/playwright.md` | EXTEND | provider contract | reclassify downstream implementation/preview vs design authority | current cards imply design-director can modify implementation | never |
| `providers/project-runtime.md` | EXTEND | provider contract | reclassify downstream implementation/preview vs design authority | current cards imply design-director can modify implementation | never |
| `providers/rendered-prototype.md` | EXTEND | provider contract | reclassify downstream implementation/preview vs design authority | current cards imply design-director can modify implementation | never |
| `providers/searxng.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/stitch.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/visual-research.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `providers/web-retrieval.md` | KEEP | provider contract | none | provider may require v2 capability metadata update | never |
| `qa/accessibility.md` | EXTEND | accessibility QA | motion/3D fallbacks + design-level checks | none material | never |
| `qa/anti-patterns.md` | EXTEND | anti-slop | generic AI pattern diagnostics before and after generation | none material | never |
| `qa/approval.md` | EXTEND | qa | none | none | never |
| `qa/browser-qa.md` | EXTEND | browser QA | implementation fidelity only when downstream artifact exists | must not imply design ownership | never |
| `qa/critique.md` | REWRITE | quality evaluation | independent design/UX/production judges + multi-scale | current combined critique too weak for v2 | after v2 migration |
| `qa/definition-of-done.md` | REWRITE | completion contract | task-shaped design package; implementation only as downstream handoff | current DoD allows implementation in scope | after v2 migration |
| `qa/design-system.md` | EXTEND | system QA | validate compile result from approved design | none material | never |
| `qa/drift.md` | EXTEND | qa | none | none | never |
| `qa/quality-rubric.md` | REWRITE | quality evaluation | calibrated dimensions + examples + no opaque score | current rubric lacks calibration | after v2 migration |
| `qa/rationale-guard.md` | EXTEND | qa | none | none | never |
| `qa/responsive.md` | EXTEND | responsive QA | desktop/tablet/mobile composition validation | none material | never |
| `qa/verification.md` | EXTEND | artifact verification | verify creative artifacts, CDIR, package claims | none material | never |
| `registries/anti-patterns.json` | EXTEND | registry | none | none | never |
| `registries/capabilities.json` | REWRITE | capability registry | new canonical IDs + explicit legacy aliases | hardcodes v1 visual/implementation IDs | after v2 migration |
| `registries/domains.json` | EXTEND | domain registry | add output/modality metadata and actual pack inventory | architecture declares domain packs not all present | never |
| `research/budget.md` | EXTEND | research | none | none | never |
| `research/evidence.md` | EXTEND | research | none | none | never |
| `research/freshness.md` | EXTEND | research | none | none | never |
| `research/quality.md` | EXTEND | research quality | reference quality/transferability | none material | never |
| `research/reference-roles.md` | EXTEND | research | none | none | never |
| `research/router.md` | EXTEND | research router | motion/3D/effect precedent routing | none material | never |
| `research/selection.md` | EXTEND | reference selection | signal coverage + diversity | none material | never |
| `research/source-registry.json` | EXTEND | research | none | none | never |
| `research/source-registry.md` | EXTEND | research | none | none | never |
| `research/visual-decomposition.md` | EXTEND | visual decomposition | feed visual genome and synthesis | none material | never |
| `research/visual-genome.md` | REWRITE | visual knowledge | signals + transferable principles + limits + synthesis | currently descriptive decomposition only | after v2 migration |
| `research/visual-tournament.md` | REWRITE | creative search research | candidate comparison + convergence | currently implementation-plausibility oriented | after v2 migration |
| `schemas/asset-manifest.schema.json` | KEEP | schema | none | none | never |
| `schemas/capability.schema.json` | KEEP | schema | none | none | never |
| `schemas/decision.schema.json` | KEEP | schema | none | none | never |
| `schemas/design-intent.schema.json` | KEEP | schema | none | none | never |
| `schemas/design-state.schema.json` | EXTEND | state schema | designProgram/cdir/medium/branches/artifacts | missing v2 fields | never |
| `schemas/design-system.schema.json` | EXTEND | design system schema | compile from approved package | none material | never |
| `schemas/direction.schema.json` | DEPRECATE | legacy schema | schemas/visual-concept.schema.json | v1 direction is too generic / clashes with new concept artifact | after compatibility window |
| `schemas/evidence.schema.json` | KEEP | schema | none | none | never |
| `schemas/gate.schema.json` | KEEP | schema | none | none | never |
| `schemas/motion.schema.json` | EXTEND | motion schema | experience choreography + existing component contract | current fields are usable but insufficient alone | never |
| `schemas/preflight.schema.json` | KEEP | schema | none | none | never |
| `schemas/provider-state.schema.json` | KEEP | schema | none | none | never |
| `schemas/qa.schema.json` | KEEP | schema | none | none | never |
| `schemas/review.schema.json` | EXTEND | review/finding schema | judge role, scale, root cause, calibration refs | avoid adding duplicate visual-finding schema | never |
| `schemas/source.schema.json` | KEEP | schema | none | none | never |
| `scripts/context-audit.mjs` | EXTEND | validation tooling | none | may encode v1 ids | never |
| `scripts/final-audit.mjs` | REWRITE | validation tooling | v2 canonical IDs + deprecation bridge checks | hardcodes v1 surfaces | after v2 migration |
| `scripts/run-checkpoints.mjs` | EXTEND | validation tooling | none | may encode v1 ids | never |
| `scripts/run-clean-benchmark.mjs` | EXTEND | validation tooling | none | may encode v1 ids | never |
| `scripts/validate-architecture-coverage.mjs` | REWRITE | validation tooling | v2 canonical IDs + deprecation bridge checks | hardcodes v1 surfaces | after v2 migration |
| `scripts/validate-behavior.mjs` | EXTEND | validation tooling | none | may encode v1 ids | never |
| `scripts/validate-evaluation-isolation.mjs` | EXTEND | validation tooling | none | may encode v1 ids | never |
| `scripts/validate-manifests.mjs` | REWRITE | validation tooling | v2 canonical IDs + deprecation bridge checks | hardcodes v1 surfaces | after v2 migration |
| `scripts/validate-package.mjs` | EXTEND | package validation | new v2 required files and legacy-bridge rules | v1 tree will otherwise fail drift after rewrite | never |
| `scripts/validate-reconciliation.mjs` | REWRITE | validation tooling | v2 canonical IDs + deprecation bridge checks | hardcodes v1 surfaces | after v2 migration |
| `scripts/validate-schemas.mjs` | REWRITE | validation tooling | v2 canonical IDs + deprecation bridge checks | hardcodes v1 surfaces | after v2 migration |
| `scripts/validate-skill.mjs` | EXTEND | validation tooling | none | may encode v1 ids | never |
| `templates/ART-DIRECTION.md` | MOVE | creative brief template | templates/CREATIVE-BRIEF.md | current template follows v1 direction schema instead of creative brief | after migration |
| `templates/ASSET-REQUEST.md` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/DECISION.md` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/DESIGN.md` | REWRITE | compiled design-system template | compile-only output, not creative source | current name/content can be mistaken for entire design package | never |
| `templates/DIRECTION.md` | DEPRECATE | legacy template | templates/VISUAL-CONCEPT.md | v1 direction template | after compatibility window |
| `templates/HUMAN-GATE.md` | EXTEND | human gate template | creative convergence fields | none material | never |
| `templates/RECOVERY-PROMPT.md` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/RESEARCH.md` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/REVIEW.md` | REWRITE | review template | independent judge/finding format | predates v2 judge model | after v2 migration |
| `templates/asset-manifest.json` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/design-intent.json` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/design-system.json` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/direction.yaml` | DEPRECATE | legacy template | templates/visual-concept.yaml | v1 direction template | after compatibility window |
| `templates/qa-report.json` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/review.json` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `templates/state.json` | EXTEND | template | none | schema/template semantics may be superseded | never |
| `tests/run-tests.mjs` | EXTEND | test harness | v2 migration + creative search + modality tests | v1-only test expectations | never |

## Planned New Files

- `core/design-program.md`
- `core/taste-memory.md`
- `core/design-branching.md`
- `core/stopping.md`
- `creative/synthesis.md`
- `creative/visual-concepts.md`
- `creative/cdir.md`
- `creative/medium-strategy.md`
- `creative/motion-choreography.md`
- `creative/spatial-scene.md`
- `creative/procedural-visuals.md`
- `capabilities/visual-workbench.md`
- `capabilities/visual-artifact-generation.md`
- `capabilities/visual-inspection.md`
- `capabilities/procedural-visual-generation.md`
- `capabilities/vector-artifact-generation.md`
- `capabilities/motion-artifact-generation.md`
- `capabilities/3d-artifact-generation.md`
- `capabilities/design-lint.md`
- `handoff/motion.md`
- `schemas/design-program.schema.json`
- `schemas/creative-brief.schema.json`
- `schemas/visual-concept.schema.json`
- `schemas/cdir.schema.json`
- `schemas/medium-strategy.schema.json`
- `schemas/visual-artifact.schema.json`
- `schemas/design-package.schema.json`
- `schemas/taste-memory.schema.json`
- `schemas/artifact-branch.schema.json`
- `templates/CREATIVE-BRIEF.md`
- `templates/VISUAL-CONCEPT.md`
- `templates/visual-concept.yaml`
- `templates/DESIGN-PACKAGE.md`
- `templates/MOTION-PACKAGE.md`
- `templates/3D-PACKAGE.md`
- `templates/LOGO-PACKAGE.md`
- `templates/POSTER-PACKAGE.md`
- `scripts/validate-cp0-reconciliation.mjs`
