# Visual Expression Planning: RFC (VEP-1)

- Status: PROPOSED / EXPERIMENTAL. Runtime activation: NONE.
- Issue: #29. Branch: experiment/visual-expression-planning. Base: main a26c20e (merge base verified equal to main head).
- Stage: proposal only. This RFC changes no payload file, no SKILL.md, no registry, no manifest and no public claim.
- Naming: phases in these documents are VEP-1 to VEP-8. They are not the repository's release checkpoints (CP0 to CP29). A repo checkpoint number (next free: CP30) is assigned only if the proposal is integrated.
- Design mocks: none were supplied for this phase. This RFC rests on the issue text and on the contracts that exist on main. If mocks are supplied later, they override this document where they differ.
- Private names: nothing in this directory names a private or client project. One earlier line in README.md did, and it was reworded. The earlier wording remains in git history on this branch.

## 1. What is being decided

Whether Design Director needs a section-level plan between an approved creative direction and generation, and a way to explore that plan as rendered artifacts before full-page assembly. The outcome is one of INTEGRATE, REVISE or REJECT (README.md). This RFC does not choose one. It states the smallest contract that could justify INTEGRATE and what each choice costs.

## 2. Verified gap

Verified against main (see CONTRACT-MAP.md, section "Verification against main a26c20e"):

1. No record describes a page section. `creative/section-contract.md` is 13 lines of guidance. No schema carries a section id, a dominant visual idea or a per-section acceptance criterion.
2. The concept layer is page-level. `visual-concept`, `creative-brief`, `visual-world` and `cdir.composition` each describe the whole design (one focal anchor, one composition strategy). `visual-comp.focalHierarchy` and `sectionTransitions` are single strings.
3. QA cannot name a failing section. `whole-page-review` has one status per scale.
4. Handoff acceptance is free text and cannot be traced to a section.
5. Effects and iconography have no structured guidance beyond `effects.md` (5 lines) and `illustration.md` (12 lines). Nothing separates interface icons, pictograms, diagrams and imagery.

The same audit found things that already work and must not be rebuilt: asset ownership (`asset-plan`), behavior (`interaction-contract`), motion parameters (`motion`), board lineage (`generation-result.lineage`), inspection units (`visual-inspection-session`), the component and pattern layer (`design-system`), and concept-level traceability (`design-package.conceptBinding`).

## 3. Proposal in one paragraph

Add one optional record, the Visual Expression Plan (VEP). It holds page-level expression and a list of Section Expression entries nested inside it. Each entry points to existing records by id (IA node or screen, asset plan assets, interaction contract, motion family) and carries only what no current record holds: the section's dominant visual idea, composition choice, focal anchor, reading path, text-to-visual balance, effect and iconography selection records, responsive transformation, and observable acceptance items with an evidence slot. A Visual Decision Ledger is nested in the plan. The Visual Exploration Board (VEB) gets no schema. It is a lifecycle and a set of rules over existing workbench operations, inspection units and package artifacts.

## 4. Minimal contract outline (not a schema file)

`visual-expression-plan` (single canonical record, nested sections):

| Field | Purpose | Producer | Consumer |
|---|---|---|---|
| `id`, `designProgramId`, `status` | identity, program binding, DRAFT / APPROVED / SUPERSEDED | Director | all gates |
| `activation` `{status: PLANNED, SKIPPED or NOT_APPLICABLE, reason}` | simple tasks record a skip with a reason, not a plan | Director | validator, QA |
| `basis` `{visualWorldId, creativeBriefId, visualConceptId, referenceAnalysisId?, systemRelationshipId?, screenMapRef?, assetPlanId?, mediumStrategyId?}` | upstream ids, never copied text | Director | validator (resolves each declared id) |
| `ambition` `{class: EXPRESSIVE, FUNCTIONAL or MIXED, rationale}` | Visual Ambition Calibration result with its reason | Director | QA, evaluation |
| `page` `{narrative, focalSequence, rhythm{repeatedGrammar, justification}, antiGenericMoves[]}` | page narrative and cross-section rhythm | Director | whole-page review |
| `sections[]` | one entry per material section | Director | below |
| `ledger[]` `{id, sectionId, selected, rejected[], rationale, evidenceRefs[]}` | selected decisions and material rejections only | Director | package, QA |
| `board` `{status: NOT_USED, INTERNAL, DELIVERABLE or BLOCKED, userChoice{asked, answer, source}, artifactRefs[], inspectionRefs[], limitation}` | board state, one-time question outcome, honest degradation | Director | package, validator |
| `limitations[]` | known gaps | Director | handoff |

`sections[]` entry:

| Field | Purpose |
|---|---|
| `id`, `materiality` (MATERIAL, SUPPORTING or NOT_APPLICABLE, with reason) | stable id; non-material sections can be recorded without full detail |
| `sourceRefs[]` | IA node, screen or content entity ids (traceability start) |
| `purpose`, `dominantIdea`, `compositionPattern`, `focalAnchor`, `readingPath`, `textVisualBalance` | the new content |
| `assetRefs[]` | asset-plan asset ids (no asset data here) |
| `effects[]` | effect selection records: purpose, target, treatment, intensity, combination, contrast, performance, static fallback, reduced motion |
| `iconography[]` | `kind` enum (interface icon, pictogram, spot illustration, technical illustration, diagram, photography, product UI fragment, 3D or procedural) plus family, stroke or fill, size, semantic or decorative, accessible name, RTL behavior, provenance via asset ref |
| `interactionRefs[]`, `motionRefs[]` | ids into existing records (see decision 5 for motion) |
| `responsive`, `accessibility`, `performance` | per-section statements, not breakpoint lists |
| `acceptance[]` | `{id, criterion, status: PLANNED, OBSERVED or UNRESOLVED, evidenceRef?}` |

Validator invariants (deterministic, fail closed): unique section and acceptance ids; every declared ref resolves and no ref duplicates; a MATERIAL section has a dominant idea, a focal anchor and at least one acceptance item; OBSERVED requires an evidence ref; `page.rhythm.repeatedGrammar` requires a justification when the same `compositionPattern` repeats across material sections; a board in DELIVERABLE or INTERNAL state requires `artifactRefs` resolving to a retrieved artifact, and BLOCKED or NOT_USED must not carry artifact refs (no false editable-board claim); `userChoice.asked` is true at most once and is not set when the user's request already named Figma, Storybook or a design library; a SKIPPED plan carries no sections. What the validator cannot decide stays outside it: whether a composition is distinctive, whether a render shows the idea, whether an effect is justified. Those stay with rendered inspection and independent or human review.

## 5. Where this sits, and what it changes at integration

Position in the chain (architecture 18.1): after Concepts (and Creative Search when used), before Medium Strategy and CDIR. It is a dynamic step, not a mandatory one.

Existing records that would need a narrow change if integrated (none now):

| Record | Gap | Smallest change |
|---|---|---|
| `generation-request.inputRefs` | closed key set, no plan reference | decision 8: direction is one optional key; not changed now. The generation path must also read the plan |
| `whole-page-review` | one status per scale, no section id | decision 7: no schema change; section ids in the SECTION note. The validator forbids a repeated scale, so repeated SECTION entries are not an option |
| `handoff-record` and `design-package.handoff` | acceptance criteria are strings | optional structured criterion that carries a section id and acceptance id |
| `motion` | no `id`, so it cannot be referenced | decision 5: no change; reference `motionRef` names (limit: not complete) |
| `design-package.artifacts` | none needed | list the plan and any retained board as artifacts |
| workbench evidence | no workspace or branch id field | see decision 6 |

Guidance to extend, not replace: `section-contract.md`, `effects.md`, `illustration.md`, `image-direction.md`, `visual-concepts.md`, `generation-brief.md`, `qa/whole-page-review.md`, `qa/craft-floor.md`, `handoff/implementation.md`, `handoff/design-package.md`. `capabilities/visual-workbench.md` changes only if an operation is shown to be missing. No new capability registry entry and no new provider class are proposed.

## 6. What integration would cost (so it can be priced now)

These are facts about the current release gates, listed so the cost is visible. None is incurred in this stage.

- `SKILL.md` body is exactly 480 lines, and the ceiling of 480 is enforced in two scripts (`scripts/context-audit.mjs` and `scripts/validate-skill.mjs`). Any routing line or progressive-disclosure map entry needs a recorded ceiling bump, as earlier phases did. The least costly route is one index entry for the plan guidance and no new routing paragraph, which still needs a bump of a few lines.
- `docs/release/RELEASE-CONTRACT.json` states strict-equality counts (schemas 78, guidanceFiles 125, guidanceModulesLoaded 124, checkpoints 30, architectureSections 62, staticEvaluations 62, among others). One schema, one or two guidance files and one checkpoint change at least four of them.
- `docs/release/RELEASE-MANIFEST.json` must be regenerated with `scripts/build-release-manifest.mjs`, never by hand.
- A CP29-style pack is the precedent: schema, template, validator, valid and invalid fixtures, `package.json` script, `tests/run-tests.mjs` and `validate-package.mjs` wiring, `evals/checkpoints/CPn/` pack, `canonical-map.json`, ledger row, fixtures manifest. CP29 touched 41 files.
- Open PR #28 (Outcome Strategy) edits `tests/run-tests.mjs`, `scripts/build-release-manifest.mjs`, `scripts/validate-cp12-release.mjs`, `scripts/validate-reconciliation.mjs` and `.github/PROJECT-GOVERNANCE.md`. Integration must follow it or rebase over it. This proposal stage touches none of those files.
- Accepting the design shape warrants an ADR (`.github/ADR-TEMPLATE.md`; `docs/decisions/` does not exist yet). Decision 9: it is created with the integration changes, not before.

## 7. Risks

- Duplicate ownership: the section record could drift into restating concept, asset or motion data. Mitigation: refs only, enforced by the validator, and every field in section 4 has a named consumer.
- Plan as paperwork: a valid plan is not a good design. Mitigation: OBSERVED requires rendered evidence, and the evaluation compares rendered baseline and candidate output, not plan prose.
- Cost on simple tasks: mitigated by the SKIPPED activation state and the no-board path, tested by scenarios VE-07 and VE-N16.
- Ambition drift into one aesthetic: `ambition.class` carries a reason, and negative scenarios VE-N08 and VE-N20 test effect stacking and accessibility loss.
- Release churn: see section 6.
- Evidence honesty: no live provider or rendered run exists for this proposal. All such evaluation is NOT_RUN (EVALUATION-PLAN.md section 9) and stays so until run.
- History: a private project name appeared in an earlier README line. The current tree is clean; removing it from history would need a rewrite, which repository governance forbids without explicit maintainer authorization.

## 8. Answers to SPEC section 20 (open decisions for CP1)

| # | Question | Answer in this RFC | Basis |
|---|---|---|---|
| 1 | Section Expression nested or separate? | Nested in one plan with stable section ids | no consumer outside the plan needs independent addressing today; acceptance ids already give a stable handle |
| 2 | Can workbench refs, variants and inspection sessions represent a board without a new schema? | Yes for lineage and inspection. Partial for workspace or branch ids (see decision 6) | `generation-result.lineage`, `visual-inspection-session.units[]`, `design-package.artifacts[]` |
| 3 | Generation Brief: typed section reference list or consume the plan by id? | Not decided. Needs a maintainer choice at integration (decision 8) | `inputRefs` is closed; a one-key addition is the cheapest, CDIR pass-through is lossy |
| 4 | Composition vocabulary registry-backed? | No. Guidance only; `compositionPattern` is a short string with an `other` path | a registry would lock patterns in and add a counted file |
| 5 | Which dimensions are deterministic? | Structure, resolution of refs, uniqueness, repetition justification, board-claim consistency, skip semantics. Not distinctiveness, rendered fidelity or visual quality | section 4 |
| 6 | Minimal VEB per task class and a valid no-board path | No board for simple tasks, internal board when exploration changes a decision, deliverable only on user choice or explicit request. Contents are the minimum decision-relevant set of parts for the actual uncertainty, up to the full set in SPEC section 10; no fixed set is assumed per task class (VEB-CONTENTS-OUTLINE.md section 3) | SPEC sections 10, 14, 18 |

## 9. Maintainer decisions

Previously agreed and applied here: proposal stage only; prototype schema and fixtures in this directory; nested sections; no board schema; ledger nested; guidance-only vocabulary; extend whole-page review instead of adding a review type; VEP-n naming with a repo CP only at integration; no SKILL.md change now.

Decided on Dec 4 after DECISION-REVIEW-BRIEF.md. All five are option A, with the limits below. None changes a canonical schema.

| # | Decision | Taken | Limit that must stay attached |
|---|---|---|---|
| 5 | Motion references | A. Reference the Interaction Contract's `motionRef` strings. The Motion Schema is not modified. | A `motionRef` does not prove it reaches a real Motion Record, because the Motion Schema carries no id. The check is not complete. |
| 6 | Board lineage | A. No new fields. Static fixture built: two boards in one workspace, a selected variant told from a superseded one (`prototype/validate-bindings.mjs`). | Passing does not prove lineage works uniformly across providers. There is no REJECTED status, only SUPERSEDED or CANDIDATE. |
| 7 | Whole-page review | A, provisionally. Section ids go in the SECTION note. | `evidenceRefs` stay references to actual visual evidence and never hold section ids. An additive field (option B) stays a later possibility, only if rendered evaluation shows notes are not enough. |
| 8 | Generation Brief intake | A, as a direction only. The canonical Generation Request schema is not changed now. | Future requirement: adding the reference is not enough. The generation path must read the plan and translate its decisions into actual output. |
| 9 | ADR | Deferred to the integration decision. | Decisions stay in this RFC and in issue #29. The ADR is created with the real integration changes. |

Three further items, also decided on Dec 4:
- Handoff acceptance: an id prefix inside the criterion string (`SEC-hero / ACC-hero-1: ...`). No schema change.
- System relationship: the plan references the existing system-relationship record by id, in the experimental schema only. It never copies its data.
- Board delivery format: no approved mockups. Start from issue #29 and the current design system. Before any final delivery format is approved, the board contents and ordering are laid out in VEB-CONTENTS-OUTLINE.md.

Board outline and delivery decisions, Dec 4 (the answers to the seven approval questions; detail in VEB-CONTENTS-OUTLINE.md sections 2, 4 and 6):

| # | Decision |
|---|---|
| B1 | Composition options come before components. Composition and space are defined first, then the components they need. |
| B2 | Decision-first reading order: cover and summary; decision ledger; foundations and style tiles; composition options; components; patterns; treatments; styleframes; page assembly preview; content and responsive stress. The summary links to evidence. Details are not front-loaded. |
| B3 | Foundations and style tiles stay one part, with the definition separated from the application to real content. |
| B4 | Content and responsive stress stays its own part 9, linking to the affected parts. |
| B5 | A delivered board carries a derived short ledger (part 1, mandatory when delivered). For an internal board it is optional where useful. Part 0 is mandatory whenever a board exists. Where included, the ledger follows the cover and summary. The approved original stays in the plan and the design package. |
| B6 | Delivery follows the request: Figma board means a native, editable, retrievable Figma file; a design library is a separate explicit scope; a React library or Storybook is a separate implementation scope. If no provider can create and retrieve the requested format the state is BLOCKED, a text specification is not an equivalent substitute, and an alternative is offered but not adopted without the user's agreement. If no format is named, issue #29's optional question applies. |
| B7 | No approved mockups exist and none is invented. The outline is the informational reference. A later approved mockup wins where they conflict, and only those points change. |

Verification status: `npm test` is NOT_CONFIRMED_LOCALLY. The renderer-security test fails on a screenshot timeout in the sandbox browser, and fails the same way on a clean checkout of main (a26c20e), so this is not shown to be a regression from this branch. It must run in an environment with a real browser before any integration.

Still open: design mocks (none exist), and what the rendered evaluation must prove before it runs. Not approved: building the board, and any runtime integration.

## 10. Next phases (this stage)

- VEP-2: prototype `visual-expression-plan.schema.json`, a template, a standalone validator and valid and invalid fixtures in this directory. They are not wired into `npm test` and are not in the payload.
- VEP-3: draft the visual language guidance (effects and material grammar, iconography taxonomy, composition vocabulary and anti-generic criteria) as documents here.
- VEP-4: draft the VEB lifecycle, one-time question rules and fallbacks; test the gating cases as fixtures.
- VEP-5 to VEP-8 in IMPLEMENTATION-PLAN.md map to content stress, binding, quality evaluation and the readiness recommendation. At this stage they remain planned, and evaluation of rendered output is NOT_RUN.

## 11. Exit condition for VEP-1

Met when: each proposed field has a producer, consumer and reason (section 4); the audit corrections are recorded (CONTRACT-MAP.md); the cost of integration is stated (section 6); and the maintainer decisions are explicit (section 9). Nothing in this document authorizes runtime change.
