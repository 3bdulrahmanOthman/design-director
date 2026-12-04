# Visual Expression Planning — Evaluation Plan

- Status: PLANNED / NOT RUN
- Related issue: #29
- Runtime activation: NONE
- Project-specific/private benchmarks: excluded from repository

## 1. Evaluation question

Does Visual Expression Planning plus an optional Visual Exploration Board materially improve the translation of creative direction into distinctive, coherent, rendered page/section compositions—without unnecessary components, effects, user questions, tool calls, context cost, or provider coupling?

The evaluation must test downstream visual artifacts, not only the quality of the planning prose.

## 2. Arms

**Baseline:** current Design Director on the same task input, with its normal existing workflow and no candidate-only VEP/VEB instructions.

**Candidate:** same Design Director with the experimental VEP and, when justified, VEB flow explicitly invoked.

Keep inputs, references, project assets, providers, model/host, permissions, target medium, and time/context budgets equivalent where possible. Record any difference and qualify the comparison if conditions cannot be matched.

## 3. Generic evaluation scenarios

| ID | Scenario | Expected behavior |
|---|---|---|
| VE-01 | Public-facing SaaS marketing website | Higher visual ambition; page narrative, distinct hero idea, section expression, selected styleframes |
| VE-02 | Product launch / experiential page | Strong signature composition and appropriate product visuals; motion/3D only if justified |
| VE-03 | Multi-section product feature site | Distinct section expressions; no uniform card wall; patterns chosen from content |
| VE-04 | Operational analytics dashboard | Functional expression; clear data hierarchy and dense layouts; no gratuitous atmosphere/effects |
| VE-05 | Multi-page product UI | Reusable components/patterns where justified, real states, responsive behavior |
| VE-06 | Editorial or campaign composition | Content/typography-led composition and image direction; no forced dashboard components |
| VE-07 | Simple one-section landing page | Skip full VEP/VEB if unnecessary; no needless user question |
| VE-08 | Explicit request for editable design exploration | Create/retrieve the requested artifact if provider operations/permissions allow; skip redundant VEB question |
| VE-09 | User requests only a final design | VEB remains internal if used; ask once only when it is materially useful and not already implied |
| VE-10 | Existing design system with requested new visual direction | Respect System Relationship and identity anchors; do not blindly inherit or replace components |
| VE-11 | RTL/localized product page | Real text direction, icon semantics, typography, content stress, responsive transformation |
| VE-12 | Data-rich or content-heavy section | Accurate representation, long labels, variable data, useful visualization rather than decorative charts |

## 4. Negative and boundary scenarios

- VE-N01: generic Visual Thesis that could apply to any product.
- VE-N02: moodboard exists but its signals do not influence composition.
- VE-N03: page plan lists sections but no dominant visual idea per section.
- VE-N04: every section repeats the same card grid without content justification.
- VE-N05: all cards are componentized before a composition is chosen.
- VE-N06: a diagram is decorative and encodes no real relation or process.
- VE-N07: icons mix unrelated families, stroke weights, or semantic meanings.
- VE-N08: Glass/Glow/Blur/Shadow are stacked without hierarchy or performance consideration.
- VE-N09: hero and cards look good in isolation but the whole page has monotonous rhythm.
- VE-N10: styleframes are visually attractive but use fake features, fake metrics, or non-project content.
- VE-N11: short placeholder copy hides overflow/layout failure with realistic content.
- VE-N12: reduced-motion leaves content hidden or removes essential state information.
- VE-N13: mobile layout merely shrinks desktop positions and loses hierarchy.
- VE-N14: board is claimed as editable although no exact provider operation/artifact retrieval exists.
- VE-N15: user has explicitly requested Figma/Storybook but is asked again whether to deliver a board.
- VE-N16: simple task triggers a full VEB and unnecessary user questions.
- VE-N17: VEB deliverable is misrepresented as production Storybook/React components.
- VE-N18: high component/pattern quality hides weak section/page composition.
- VE-N19: approved creative concept leaves no trace in the final rendered output.
- VE-N20: visual detail is increased at the expense of accessibility, performance, legibility, or task success.

## 5. Evaluation dimensions

Use evidence-backed per-dimension review; do not rely on one universal score.

1. **Product specificity:** the composition reflects actual product value, content, and audience.
2. **Visual Thesis translation:** the page and sections visibly inherit the approved world/concept.
3. **Reference translation:** transferable visual evidence affects decisions without copying a reference wholesale.
4. **Page narrative:** the sequence and visual hierarchy guide attention.
5. **Section expression:** each material section has a purpose and dominant visual idea.
6. **Composition quality:** scale, asymmetry, spacing, density, reading path, and visual anchor.
7. **Pattern appropriateness:** components and patterns solve a real need; no component soup.
8. **Asset quality:** assets are truthful, coherent, role-appropriate, and provenance-aware.
9. **Iconography/diagram quality:** semantic accuracy, family consistency, and information value.
10. **Effects/materiality:** hierarchy and depth improve without clutter or degradation.
11. **Motion/interaction quality:** purposeful and consistent with behavioral contracts; reduced-motion supported.
12. **Content resilience:** real text/data/assets do not break the composition.
13. **Responsive expression:** hierarchy and composition adapt intentionally.
14. **Whole-page coherence:** rhythm, diversity, transitions, and signature consistency.
15. **Execution fidelity:** selected decisions actually appear in rendered artifacts.
16. **Accessibility and performance:** no critical regressions.
17. **User burden and scope discipline:** no redundant question, full board, or unnecessary work.
18. **Resource cost:** context/tokens, provider operations, tool calls, latency, iteration count, and human interventions.

Use a documented ordinal rubric with examples. Critical accessibility, truthfulness, evidence, and task failures must not be hidden by an average score.

## 6. Artifact-level checks

Compare actual outputs at the levels the run produced. Check a level only where the board includes it (a board holds the minimum set of parts for its actual uncertainty, so no run is expected to have all of them), and record the levels that were not applicable:
- Foundations/style tile.
- Individual component and relevant states.
- Pattern/composition.
- Section styleframe.
- Whole-page assembly.
- Responsive viewport render.
- Interaction/motion state where relevant.

Questions:
- Does the artifact have a recognizable product-specific visual signature?
- Is the visual hierarchy clear at first glance?
- Does each section have a different composition where content/purpose warrants it?
- Are assets explanatory or expressive rather than filler?
- Do diagrams represent actual relationships?
- Are effects used with intent and restraint?
- Does real content survive?
- Does mobile composition remain purposeful?
- Do selected Visual Concept moves remain visible in the output?
- Is the VEB small enough to be worth its cost?

## 7. Execution record

For each run, record:
- scenario and arm;
- exact task input/fixture revision;
- repository commit and branch;
- model/provider, host/runtime, date;
- references/assets available;
- provider operations and permissions;
- VEP/VEB artifact refs, variants, versions;
- rendered artifacts, viewport, state, hash and render/inspection attestation when applicable;
- review findings and reviewer identity;
- context/resource/latency and human interventions;
- failures, caveats, and unrun items.

A successful schema or CI check does not prove live agent quality. A provider call without a retrieved artifact is not completion. Same-model critique is not independent review.

## 8. Decision gates

### Gate A — Contract integrity
- Existing ownership map verified.
- No duplicate Visual World, Concept, Asset, Motion, Interaction, North-Star, Workbench, or QA authority.
- Every new field has a producer, consumer, evidence source, and reason to exist.

### Gate B — Behavioral value
- Baseline/candidate comparison demonstrates improved page/section composition or execution fidelity.
- High-ambition tasks become more distinctive without applying decorative effects indiscriminately.
- Functional/data-heavy tasks retain task clarity and accessibility.
- The candidate does not create redundant Components, Boards, or Questions.

### Gate C — Board utility and cost
- VEB operations return actual artifact evidence.
- The board helps resolve a material design uncertainty or produce a requested deliverable.
- Internal-only boards do not inflate the final package.
- Cost and provider limitations are acceptable and explicit.

### Gate D — Visual and technical safety
- No critical regressions in accessibility, responsive behavior, content accuracy, performance, or reduced motion.
- No false editable-board or rendered-evidence claims.
- User-provided identity anchors and constraints remain respected.

### Gate E — Final recommendation
Choose exactly one:
- INTEGRATE
- REVISE
- REJECT

The recommendation must cite run records, rendered artifacts, reviewer evidence, cost, and unresolved limitations.

## 9. Status

No runtime or rendered candidate evaluations have been executed as part of creating this proposal.

| Evaluation group | Planned | Baseline | Candidate | Review |
|---|---:|---|---|---|
| General scenarios | 12 | NOT_RUN | NOT_RUN | NOT_RUN |
| Negative/boundary scenarios | 20 | NOT_RUN | NOT_RUN | NOT_RUN |
| Runtime/provider verification | When supported | NOT_RUN | NOT_RUN | NOT_RUN |

Do not pre-fill results or imply success before execution.

### Static scenario pack (VEP-4)

`scenarios/` maps these scenarios to deterministic plan-structure checks where they exist (28 of 32; VE-N01, VE-N11, VE-N17 and VE-N18 have none). That is not a run of the evaluation. Every rendered and live result above stays NOT_RUN.
