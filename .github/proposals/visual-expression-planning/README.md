# Visual Expression Planning — Proposal

> **Status:** PROPOSED / EXPERIMENTAL  
> **Runtime activation:** NONE  
> **Tracking:** [Issue #29 — Add Visual Expression Planning and Visual Exploration Board](https://github.com/3bdulrahmanOthman/design-director/issues/29)  
> **Branch:** experiment/visual-expression-planning

## Why this proposal exists

Design Director already has Visual World, Visual Concepts, Creative Brief, Asset Plan, Motion/Interaction Contracts, Visual Workbench, Visual Inspection, North-Star Composition, and strong QA. The proposal addresses the translation gap between those decisions and a concrete, distinctive, section-by-section visual experience.

The proposed solution is not “add more effects” or “generate more components.” It is a bounded planning and exploration process:

1. **Visual Expression Plan (VEP):** describes how the approved creative direction should become a coherent page and section composition.
2. **Visual Exploration Board (VEB):** an optional project-scoped artifact used to explore foundations, needed components, patterns, treatments, styleframes, and page assembly.
3. **Existing Visual Workbench:** supplies provider-neutral workspace/artifact operations. It remains the provider capability; VEB is the artifact/process that may use it.

## Decisions already agreed in the discussion

- Distinctive, premium art direction is the default ambition for public-facing, brand-sensitive, marketing, launch, editorial, and experiential work where visual identity matters.
- Operational and data-heavy products should prioritize clarity, hierarchy, task success, accessibility, and performance without lowering craft quality.
- Premium does not mean dark UI, glass, glow, 3D, heavy animation, or decorative density.
- Composition comes before componentization.
- Bento is one possible composition pattern, never the default.
- Components are created when repetition, shared behavior, or consistency justifies them.
- The VEB is internal by default and only created when exploration is materially useful.
- When a VEB is justified, ask once whether it should be retained and delivered as a standalone reviewable/editable artifact or used internally only—unless the user already explicitly requested an editable/design-library deliverable.
- A VEB deliverable is not automatically a React component library or Storybook. Production implementation is a separate explicit scope.
- The work must reuse current contracts and providers; no parallel Visual Workbench capability.
- No private or client project name, file, artifact, or benchmark belongs in this repository. Any maintainer comparison against a private project stays outside the repository.

## Documents

| Document | Responsibility |
|---|---|
| [RFC.md](RFC.md) | VEP-1 audit result: verified gap, minimal contract outline, integration cost, maintainer decisions |
| [SPEC.md](SPEC.md) | Proposed behavior, lifecycle, plan/board content, routing, user prompt, QA, boundaries |
| [CONTRACT-MAP.md](CONTRACT-MAP.md) | Current source-of-truth ownership and exact gaps to verify |
| [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md) | Checkpoints, candidate files, sequencing, release boundaries |
| [EVALUATION-PLAN.md](EVALUATION-PLAN.md) | Scenarios, negative cases, baseline/candidate comparison, evidence rules |
| [prototype/](prototype/README.md) | VEP-2: schema, template, standalone validator, fixtures (not wired into npm test) |
| [guidance/](guidance/README.md) | VEP-3: draft guidance for ambition, composition, effects, iconography and the board lifecycle |
| [scenarios/](scenarios/README.md) | VEP-4: static scenario pack; rendered and live results are NOT_RUN |
| [DECISION-REVIEW-BRIEF.md](DECISION-REVIEW-BRIEF.md) | Brief for RFC decisions 5 to 9: alternatives, recommendation, consequences, approvals needed |
| [VEB-CONTENTS-OUTLINE.md](VEB-CONTENTS-OUTLINE.md) | Approved outline of board contents and order (Dec 4), with the delivery-format policy. Not a mockup; no board is built |
| [RECOMMENDATION.md](RECOMMENDATION.md) | Draft recommendation for the maintainer |

## Non-runtime boundary

Everything in this directory is maintainer proposal material. Do not add it to SKILL.md, the progressive-disclosure map, runtime capability/domain registries, public README, canonical architecture, release manifest, or installable skill payload during this proposal phase.

Do not implement the proposal merely by creating many files. First verify current contracts, identify the smallest missing contract, and demonstrate that each proposed artifact changes a downstream decision.

## Intended decision

After architecture audit and evaluation, recommend one:
- **INTEGRATE:** bounded native optional workflow with evidence of value.
- **REVISE:** useful direction, but contracts, routing, or cost need refinement.
- **REJECT:** existing contracts already suffice or benefits do not justify added complexity.

No outcome is preselected.
