# Decision Review Brief: RFC decisions 5 to 9

- Status: FOR MAINTAINER DECISION. Nothing in this brief is implemented, and no decision is taken on the maintainer's behalf.
- Scope: proposal stage only. No PR for #29, no payload, schema, SKILL.md, registry or manifest change.
- Base checked: main a26c20e, plus branch head at the time of writing.
- Related: RFC.md section 9, CONTRACT-MAP.md, EVALUATION-PLAN.md.
- Outcome (Dec 4): the maintainer decided all five as option A with limits, and three further items. They are recorded in RFC.md section 9 and guidance/review-and-handoff-conventions.md. This brief stays as the record of the options considered.

## 0. Source of truth and mockups

There are no approved feature-specific mockups. Issue #29, the existing Design Director design-system contracts and the repository conventions (`.github/PROJECT-GOVERNANCE.md`, validators, fixtures, release gates) are the source of truth. This brief does not invent a mockup, cite a reference that was not supplied, or treat any visual direction in the proposal as approved. The "Fieldnote" examples in `guidance/` and the fixtures are fictional test data, not design direction.

Where an approved mockup would change a decision here:

| Decision | Would a mockup change it | How |
|---|---|---|
| 5 Motion references | Possibly | A motion mockup showing choreography shared across sections would argue for addressable motion records (option B). Without one, names are enough. |
| 6 Board lineage | Unlikely | Lineage is provider and artifact identity, not appearance. |
| 7 Whole-page review | Possibly | A mockup of how a reviewer sees a failing section would show whether prose naming suffices or a structured section finding is needed. |
| 8 Generation Brief intake | Possibly | A mockup that fixes how section-level direction reaches the generator would settle typed list versus pass-through. |
| 9 ADR | No | Governance, not design. |
| Board delivery (not in 5 to 9) | Yes | What a delivered board must look like and contain, and how the one-time question is presented, are product decisions a mockup would fix. The current text is a proposal. |

## 1. Facts verified for this brief

Each was read from the files on the branch, which equal main for these paths.

- `schemas/motion.schema.json` has ten required string fields (purpose, trigger, initial, transition, settle, duration, easing, stagger, interruptibility, reducedMotion), `additionalProperties: false`, and no id.
- `schemas/interaction-contract.schema.json` has `motionRefs[] { transitionId, motionRef }`. `motionRef` is a free string (minLength 1). CP21 DECISIONS: motion refs "may only point at an existing behavioral transition" and the motion schema stays unchanged. `validate-cp22-interaction-resilience.mjs` cross-checks a reduced-motion entry by comparing `motionRef` strings. No script resolves a `motionRef` to a motion record, because motion records have no id.
- `creative/motion.md` defines motion by "motion family" and points at the motion schema. CDIR has a `motion` object `{level, purpose[], fallback, choreography}`.
- `schemas/generation-result.schema.json`: `lineage {baseArtifactId, relation}` with relation in base, variant, edit, composition, retrieval, degraded-specification; `provenance {source, providerEvidenceRef}`; `artifact.locator`. `schemas/visual-inspection-session.schema.json` units carry `{id, locator, purpose, status, attempts, evidenceRefs, ...}`. Neither has a workspace or branch id.
- `schemas/whole-page-review.schema.json`: `scales[] {scale, status, note, evidenceRefs}` with scale in COMPONENT, SECTION, WHOLE_PAGE. `scripts/validate-whole-page-review.mjs` emits `scale-duplicate` when a scale appears twice and `scale-required` when one is missing.
- `schemas/generation-request.schema.json`: `inputRefs` is closed (`additionalProperties: false`) with required keys designProgram, creativeBrief, visualConcept, cdir, references, assets. Only `scripts/validate-schemas.mjs` references `inputRefs`.
- `handoff-record` and `design-package.handoff` carry `acceptanceCriteria` as arrays of non-empty strings. `validate-cp9-handoff-qa.mjs` checks only that the array is non-empty.
- `.github/PROJECT-GOVERNANCE.md`: an ADR is warranted for a consequential decision on authority, lifecycle, contract shape, compatibility or provider strategy. `docs/decisions/` is the home for accepted ADRs and does not exist yet. A proposed decision stays in an issue or discussion until accepted. `.github/ADR-TEMPLATE.md` exists.
- A `system-relationship` schema exists (`schemas/system-relationship.schema.json`).

### Correction to earlier text
RFC decision 7 recommended "per-section entries only if a section id is genuinely missing". The validator forbids a repeated scale, so per-section entries cannot be added as more `scales` items. That recommendation was incomplete. It is restated correctly under decision 7.

---

## Decision 5: Motion references

**Problem.** A section must say which motion it uses. The motion record has no id, so no reference to it can be resolved.

**Current proposed behavior.** `sections[].motionRefs[]` holds names. The prototype resolves them against a declared list (`context.motionFamilies`). RFC recommended naming through the interaction contract's existing `motionRef` convention first.

**Alternatives.**
| | Option | What changes |
|---|---|---|
| A | Reference by name through interaction contracts. A section's `motionRefs` must each equal a `motionRef` string in an interaction contract bound to the same program. | Nothing in existing schemas. |
| B | Add an optional `id` to `motion.schema.json` and reference it. | One schema field, motion fixtures, CP0 authority entry for `motion_contract`, reconcile audit R15 terms, counts. |
| C | Carry motion intent in section prose and record a limitation. | Nothing, but nothing is checkable. |

**Recommendation: A.** It adds no contract change, uses a convention CP21 and CP22 already rely on, and keeps motion owned by the motion and interaction contracts. B is justified only if A fails in practice: two sections need to share one motion record, or a typo in a name cannot be caught. C is a fallback for tasks with no interaction contract.

**Consequences.**
- Architecture: none under A. The plan consumes names it does not own.
- Implementation: the prototype context key `motionFamilies` should be renamed (for example `motionRefNames`) and its source documented as the interaction contract. The repo's own term is `motionRef`, not "motion family" in schemas.
- Limit of A: a name resolves only to another reference, not to a motion record. The check proves the section and the interaction contract agree, not that a motion record exists.
- Schema: none under A. Under B, one optional field with a migration note.
- Guidance: composition and effects drafts already say "reference, do not copy". Add one sentence to say where names come from.
- Board lifecycle: none.
- Scenarios: VE-02 (motion justified), VE-N12 (reduced motion). Under A the fixtures stay as they are. Under B add a negative fixture for an unknown motion id.
- Risks: A leaves silent mismatch if the interaction contract is absent. Mitigation is the C path with a limitation, which the validator can require.
- Dependencies: CP21 and CP22 contracts, and decision 8 if motion intent is compiled into the Generation Brief.

**Approval needed before implementation:** yes to confirm A. B needs explicit approval because it changes an existing schema.

---

## Decision 6: Board lineage fields

**Problem.** A board is a set of workbench artifacts and variants. Can the existing records say which workspace and branch an artifact belongs to, and how a selected variant relates to the rejected ones?

**Current proposed behavior.** No lineage field. `board.artifactRefs[]` resolves to retrieved artifacts. `board.inspectionRefs[]` resolves to inspection units. Lineage comes from `generation-result.lineage`, `provenance.providerEvidenceRef` and `artifact.locator`.

**Alternatives.**
| | Option | What changes |
|---|---|---|
| A | No new field. Workspace and branch identity stay inside provider-specific `locator` and `providerEvidenceRef`. | Nothing. |
| B | Optional `workspaceRef` and `branchRef` on `generation-result.provenance`. | One schema, its fixtures, the provider adapters that fill it. |
| C | Record workspace and branch in the plan's ledger or board object. | Competing record of workbench state in the plan. |

**Recommendation: A for now, and decide again after a deterministic fixture.** The question is empirical: does `baseArtifactId` plus `relation` plus `locator` distinguish two boards in the same workspace and a rejected from a selected variant? That can be tested statically at the proposal stage with a fixture set before any provider run. C is not recommended because it duplicates workbench authority, which the proposal sets out to avoid.

**Consequences.**
- Architecture: A keeps the workbench as the owner of artifact identity.
- Implementation: A needs nothing. The static fixture test would be a validator plus fixtures inside the proposal directory.
- Limit of A: `locator` format is provider-defined, so lineage identity across providers is not deterministic. A BLOCKED board would map to relation `degraded-specification`; that mapping should be verified against the generation validator before it is relied on. (Note, Dec 4: this brief predates the delivery-format decision. A BLOCKED board claims no board, and a text specification is not an equivalent substitute; see RFC.md section 9. Any use of `degraded-specification` for a board needs that rule checked first.)
- Schema: none under A. B adds two optional strings.
- Guidance: `veb-lifecycle.md` already says no lineage field until evidence needs one.
- Board lifecycle: selection and rejection stay in `plan.ledger`; variants stay in lineage.
- Scenarios: VE-N14 (board claimed editable). A lineage fixture could add a stronger check. No new scenario is required.
- Risks: A may prove insufficient only at a live provider run, which is NOT_RUN.
- Dependencies: provider adapters and the visual workbench capability.

**Approval needed before implementation:** yes before any field is added (B). Running the static lineage fixture test under A needs no schema change, but is new proposal work, so confirm before starting.

---

## Decision 7: Whole-page review shape

**Problem.** QA cannot name a failing section. The SECTION scale has one entry for all sections.

**Current proposed behavior.** The proposal has no change to the review record. RFC recommended per-section entries only if needed.

**Alternatives.**
| | Option | What changes |
|---|---|---|
| A | No schema change. Section ids from the plan are written in the SECTION note and its `evidenceRefs`. | Guidance only. |
| B | Optional `sectionFindings[] {sectionId, status, note, evidenceRefs}` next to `scales`. The three-scale invariant stays. | One additive schema field, validator rules, fixtures. |
| C | Optional `expressionPlanRef` on the review, with finding details left in prose. | One additive field, little gain over A. |
| D | Several SECTION entries in `scales`, one per section. | Breaks the validator's `scale-duplicate` invariant and the "three scales" contract. Not recommended. |

**Recommendation: A at the proposal stage; B at integration only if rendered review shows prose naming does not locate the failure.** B is additive and keeps every existing invariant. D should be ruled out.

**Consequences.**
- Architecture: A and B keep the whole-page and finish contract intact. The critical invariant (a page is not FINAL_ELIGIBLE because each section passed) is untouched.
- Implementation: A is guidance. B needs schema, validator and fixtures, including a check that each `sectionId` resolves to the plan.
- Schema: none under A. B adds one optional array.
- Guidance: extend `qa/whole-page-review.md` with how to name a section.
- Board lifecycle: none directly. Page assembly preview inspection feeds the review's rendered evidence.
- Scenarios: VE-N09 (monotonous rhythm), VE-N18 (component quality masks page weakness), VE-N19. These need rendered review in any case. B would make a failure attributable to a section.
- Risks: A depends on reviewer discipline. B adds a second place that can drift from the plan.
- Dependencies: the plan's section ids, and the rendered evidence machinery, which is host-bound.

**Approval needed before implementation:** yes. Any schema or validator change here needs his approval. Option D needs a decision to change a validated invariant.

---

## Decision 8: Generation Brief intake

**Problem.** Approved section decisions must reach generation without leaking provider instructions and without being flattened.

**Current proposed behavior.** None implemented. RFC recommended one optional key in `inputRefs`.

**Alternatives.**
| | Option | What changes |
|---|---|---|
| A | Optional `inputRefs.expressionPlan` (string or null). | One optional property. Existing required keys and fixtures stay valid. |
| B | CDIR pass-through: compile section decisions into existing CDIR fields (`composition.majorZones`, `elements`, `motion`, `interaction`) and `generationBrief.acceptanceCriteria`. | No new field. Section structure is lost: `majorZones` is a string list, there is no per-section dominant idea or acceptance link. |
| C | A typed section list inside `generationBrief`. | Closed object changes; larger contract change; copies plan data into the brief. |

**Recommendation: A.** It keeps one source of section structure, adds one optional string, and leaves the brief provider-neutral. Section acceptance criteria can still be compiled into `generationBrief.acceptanceCriteria` strings prefixed with section and acceptance ids. That needs no schema change, though it is only a convention.

**Consequences.**
- Architecture: the plan becomes an optional input to generation, never a replacement for the brief or CDIR.
- Implementation: a schema property, one valid and one invalid generation fixture, and `validate-schemas.mjs`. Under B, only guidance and CDIR compile rules.
- Schema: A adds one optional property to a closed object, so existing records remain valid. C modifies the brief shape.
- Guidance: extend `creative/generation-brief.md` with how a section id is cited.
- Board lifecycle: a styleframe or selected composition is cited as an artifact; the plan carries the decision.
- Scenarios: VE-N19 (approved concept leaves no trace) benefits, because the chain from section to acceptance to rendered evidence has an id at each step.
- Risks: a referenced plan can go stale against the brief. Mitigation is validating that the id resolves.
- Dependencies: decision 5 (motion names) and the handoff acceptance convention below.

**Approval needed before implementation:** yes, because it changes a closed schema in a canonical contract.

---

## Decision 9: ADR

**Problem.** Whether accepting this proposal needs an Architecture Decision Record, and when.

**Current proposed behavior.** RFC said yes if the plan becomes a canonical contract.

**Alternatives.**
| | Option | What changes |
|---|---|---|
| A | No ADR now. Decide at integration. | Nothing. |
| B | Draft an ADR (template, status Proposed) inside the proposal directory. Move it to `docs/decisions/` only on acceptance. | One new proposal document. |
| C | Create `docs/decisions/` and a Proposed ADR now. | Outside the proposal boundary and contrary to the governance wording that proposed decisions stay in an issue or discussion. |

**Recommendation: B, drafted after decisions 5 to 8 are settled,** since the ADR must record them. C is not recommended. Governance says an ADR is warranted here because the plan adds a contract and changes the creative lifecycle.

**Consequences.**
- Architecture: none until accepted.
- Implementation: a single document. At acceptance, the ADR lands with the integration PR.
- Schema and guidance: none.
- Board lifecycle: the ADR should state the one-time question and the internal-by-default rule as lifecycle decisions.
- Scenarios: none.
- Risks: writing it before decisions 5 to 8 settle would record guesses.
- Dependencies: decisions 5 to 8.

**Approval needed before implementation:** yes to start the draft. Acceptance of the ADR is his.

---

## 2. Other items found while preparing this brief (not part of 5 to 9)

These need his view. None is decided here.

1. Handoff acceptance. `acceptanceCriteria` is `string[]` in `handoff-record` and `design-package.handoff`, checked only for non-empty. A convention such as a "SEC-x / ACC-y:" prefix gives traceability with no schema change. A structured criterion would be a schema change. Recommendation: convention first.
2. System Relationship. A `system-relationship` contract already exists. The plan's `basis` has no reference to it, and scenario VE-10 (existing design system, new direction) currently relies on a ledger entry. Optional `basis.systemRelationshipId` would let the validator check the id resolves. This is an addition to the prototype, not to the payload. Needs his approval.
3. Board delivery format. What a delivered board must contain and how the question is worded are proposed text, not approved design. This is the item most affected by a mockup.

## 3. Summary

| # | Decision | Recommended | Alternatives | Approval before implementation |
|---|---|---|---|---|
| 5 | Motion references | A: name through interaction contract | B: motion id; C: prose | Yes. B needs explicit approval |
| 6 | Board lineage | A: no field, test with static fixture | B: optional fields; C: in plan | Yes before any field |
| 7 | Whole-page review | A: ids in note and evidence, B at integration if needed | C: plan ref; D: repeat SECTION (not recommended) | Yes for any schema or validator change |
| 8 | Generation Brief intake | A: optional `inputRefs.expressionPlan` | B: CDIR pass-through; C: typed list | Yes |
| 9 | ADR | B: draft in proposal dir after 5 to 8 | A: later; C: not recommended | Yes to start |

## 4. What is not claimed

No rendered output, provider run or baseline comparison exists. Decision effects on scenarios are stated from the contracts and validators, not from a run. Rendered evaluation (B2) is not started.
