# Visual Expression Planning — Specification

- Status: **PROPOSED / EXPERIMENTAL**
- Runtime activation: **NONE**
- Related issue: [#29](https://github.com/3bdulrahmanOthman/design-director/issues/29)

## 1. Design problem

The current creative chain can describe a specific visual world, thesis, concept, imagery, composition, surface, motion, and signature. However, a model may still translate that direction into a generic implementation pattern: an ordinary hero, uniform cards, repeated section rhythm, thin decorative borders, generic icons, vague glow, or motion described but not meaningfully choreographed.

The missing capability is not another moodboard, design system, effects list, or component library. It is a **traceable translation layer** from approved creative intent to specific visual decisions at page and section level, plus a bounded way to explore those decisions as actual rendered artifacts before full-page assembly.

## 2. Intended outcome

Given an approved Design Program and creative direction, Design Director should be able to:
- Explain the overall visual narrative and focal hierarchy of the page or experience.
- Give each material section a distinct purpose and dominant visual idea.
- Choose a composition pattern based on product/content fit rather than habit.
- Define which actual visuals, assets, diagrams, effects, icons, interactions, and motion are needed in each section.
- Explore high-impact uncertainties through actual visual variants/styleframes.
- Validate components and patterns in context with realistic content and responsive states.
- Assemble and inspect the whole page before claiming the direction is successful.
- Preserve only meaningful selected decisions and evidence.
- Deliver the VEB only when requested or when the user opts to retain it.

The intended quality target for suitable public-facing/brand-sensitive work is distinctive, product-specific, premium art direction. That target must not turn into a universal aesthetic or an excuse for decorative excess.

## 3. Three concepts that must remain distinct

### 3.1 Visual Expression Plan (VEP) — planning record

A provider-neutral, decision-oriented plan that translates the approved Visual World/Concept into page- and section-level expression.

It answers:
- What is the page's visual narrative?
- What should users notice first, second, and next?
- What is each section's dominant visual idea?
- What composition and visual evidence communicate its purpose?
- Which assets, components, patterns, effects, and behaviors are required?
- How should the section transform responsively?
- What evidence would show that the requirement was fulfilled?

The VEP is not a prompt, implementation plan, component library, or visual artifact.

### 3.2 Visual Exploration Board (VEB) — optional exploration artifact

A project-scoped artifact that may contain rendered explorations, visual comparisons, selected components/patterns, styleframes, and a page assembly preview.

It is not automatically:
- a production design system;
- a public page;
- a React component package;
- a Storybook;
- a complete frontend implementation.

### 3.3 Visual Workbench — existing provider capability

The existing capability and port remain responsible for provider-neutral operations such as create/open workspace, create/edit artifact, branch/variant, retrieve artifact, and apply design context.

Do not introduce a second provider capability just to represent VEB. The VEB is a task-level artifact/process that may use the existing Visual Workbench when its operations and permissions are actually available.

## 4. Lifecycle placement

Candidate lifecycle:

Design Program
→ Visual Knowledge / Reference Intake / Reference Intelligence
→ Visual World
→ Visual Synthesis / Creative Brief / Visual Concept(s)
→ **Visual Expression Plan**
→ **Visual Exploration Board, when materially justified**
→ selected styleframes/compositions
→ existing Asset Plan / Motion / Interaction / Medium Strategy / CDIR / Generation
→ North-Star Composition where fidelity requires it
→ rendered inspection / critique / refinement
→ Design Package and implementation handoff

This is a dynamic graph, not a mandatory linear checklist. A small task may move directly from Creative Concept to generation or final composition. A full VEB is not justified merely because a workbench provider is available.

## 5. Visual Ambition Calibration

The Director should infer ambition from output class, product context, brand sensitivity, novelty, public visibility, supplied references, task intent, and production constraints.

### Higher expression ambition by default
Where visual identity and public impression materially matter:
- marketing/public websites;
- product launches;
- brand experiences;
- campaign/editorial work;
- experiential and visual storytelling work;
- product showcases where the visual presentation is part of the product value.

The expected bar includes distinctive composition, intentional visual anchors, appropriate custom assets, cohesive materiality, and purposeful interaction/motion when relevant—even if the user only asks for a “good” design.

### Functional expression by default
For operational dashboards, admin tools, data-heavy products, utilities, and high-consequence workflows:
- prioritize task clarity, information hierarchy, accurate data representation, accessibility, error prevention/recovery, and performance;
- retain strong craft, meaningful visual identity, carefully designed density, and polished interaction;
- do not force atmospheric effects, large illustrations, 3D, or decorative motion.

### Calibration constraints
- Do not infer “premium” as dark mode, glassmorphism, glow, gradients, 3D, or animation.
- Do not let ambition override user identity anchors, accessibility, platform constraints, performance, or production feasibility.
- Do not ask the user to choose an ambition level unless the trade-off is genuinely material and cannot be inferred.

## 6. Visual Expression Plan content

The final schema shape is deliberately not fixed until the contract audit. The plan should conceptually contain the following.

### 6.1 Page-level expression
- Page/experience purpose and narrative sequence.
- Overall visual thesis reference (do not duplicate the thesis string).
- Focal anchor and reading path.
- Dominant composition strategy.
- Density and rhythm across sections.
- Repeated versus intentionally varied layout grammar.
- Visual signature mechanism reference.
- Anti-generic moves / rejected defaults.
- Responsive expression principles.
- Accessibility and performance guardrails.
- Reference/evidence references and confidence/assumption boundaries.

### 6.2 Section-level expression

For each material section:
- Stable section ID and source requirement/content references.
- Purpose and audience/user task.
- Core message/content hierarchy.
- Dominant visual idea or visual metaphor.
- Composition pattern and spatial arrangement.
- Focal anchor and reading path.
- Text-to-visual balance and content density.
- Required visual assets/diagrams/UI fragments, using existing asset IDs where available.
- Components and patterns needed, with references rather than duplicate component APIs.
- Effects/material treatment, with purpose and intensity limits.
- Iconography/illustration/diagram direction where relevant.
- Interaction and motion references to existing contracts.
- Responsive transformation, not only a list of breakpoints.
- Accessibility, contrast, keyboard, reduced-motion, localization/RTL, and performance concerns where relevant.
- Acceptance criteria that can be checked on the rendered section.
- Evidence references and unresolved questions.

### 6.3 Traceability
Every material section should trace:
source requirement/content → section purpose → dominant visual idea → composition/assets/behavior → acceptance criterion → observed artifact/evidence.

A requirement may be intentionally not applicable, but the reason must be explicit. A page with required sections cannot pass solely because the hero and footer look polished.

## 7. Composition Intelligence

The composition vocabulary may include:
- product-led / full-bleed hero;
- split, asymmetric, editorial, or overlapping hero;
- layered product showcase;
- bento/feature mosaic;
- editorial narrative / long-form sequence;
- comparison/pricing composition;
- data-rich dashboard or table composition;
- architecture/network/relationship diagram;
- ecosystem map;
- interactive product preview;
- image-led or 3D/spatial composition;
- other project-specific constructions.

Rules:
1. Patterns are references and building blocks, not templates to impose.
2. Choose composition from section purpose, actual content, user decision/task, brand, and medium.
3. Bento is optional. It is useful when multiple related capabilities benefit from parallel comparison and variable emphasis; it is not a synonym for modern design.
4. Composition variation must be meaningful, not merely a different card radius or color.
5. Page rhythm is evaluated across the entire experience, not by counting unique section layouts.
6. A diagram must communicate real relationships/data; decorative lines and nodes are not a diagram.
7. Do not add charts unless they encode meaningful information.

## 8. Effects and material grammar

Expand the short Effects Direction guidance into a reasoned vocabulary, not a catalog of effects to apply automatically.

### Candidate families
- **Surface:** matte/gloss, opacity, translucency, glass, blur, borders, texture.
- **Lighting:** ambient, rim, directional, highlight, specular response.
- **Atmosphere:** gradient fields, grain/noise, vignette, background texture.
- **Depth:** elevation, shadows, overlapping layers, perspective, spatial separation.
- **Focus:** glow/highlight, contrast separation, selected/active emphasis.
- **Feedback:** hover, pressed, focus-visible, selected, loading, success/error treatment.
- **Diagram treatment:** grid, connectors, annotations, nodes, signal paths, focal highlighting.

### Effect selection record
For each material effect:
- purpose and semantic/visual role;
- target surface/element/region;
- treatment and expected visual behavior;
- intensity/density range or qualitative limit;
- interaction with neighboring effects;
- contrast/readability impact;
- performance/rendering cost;
- static and reduced-motion fallback;
- evidence/reference or explicit creative hypothesis.

### Effect governance
- Avoid effects without a clear hierarchy, feedback, material, atmosphere, or storytelling role.
- Avoid applying the same glow, blur, shadow, or glass treatment to every card.
- Avoid effect stacking that reduces contrast, text legibility, or content priority.
- Avoid effects that require expensive rendering without adequate visual value.
- Effects do not compensate for weak composition or missing real content.
- Reduced-motion must not hide content or remove essential state information.

## 9. Iconography, illustration, diagrams, and imagery

These categories must not be conflated.

### Interface icons
Used for controls, navigation, status, and actions. Prefer a consistent available library where it fits. Specify family/style, stroke/fill, weight, size scale, optical alignment, semantic role, labels, and active/disabled states.

### Pictograms
Larger symbolic visuals representing a concept or capability. They may need custom construction and a more expressive visual grammar than interface icons.

### Illustrations
Spot, editorial, abstract, geometric, technical, or isometric imagery. Define shape grammar, line/fill behavior, palette, perspective, scale, and animation suitability.

### Diagrams and infographics
Must represent actual system relationships, processes, data, or hierarchy. Define nodes, connectors, arrow semantics, labels, legend, reading direction, density, responsive transformation, and text alternatives.

### Product UI fragments
Use real product screenshots, faithful UI mockups, or deliberately simplified but truthful UI fragments. Do not fabricate product capabilities or real usage metrics.

### Photography, 3D, and procedural imagery
Use when the product/visual concept warrants them. Record source/provenance/licensing, crop, focal behavior, responsiveness, rendering constraints, and fallback using the existing asset authority.

## 10. Visual Exploration Board contents

The VEB is assembled only to the depth required by the task.

### A. Foundations / Style Tiles
- actual applications of palette roles, typography, grid, spacing, borders, surfaces, elevation, and material treatments;
- not just token swatches;
- examples must use project content and representative UI/imagery.

### B. Project-specific Component Gallery
- only components that the task needs;
- relevant variants, states, slots, behavior, keyboard/focus, accessibility, and responsive changes;
- avoid turning every unique visual element into a reusable component;
- do not pre-build a large general-purpose library before the page direction is understood.

### C. Pattern / Composition Gallery
- examples of components combined into real patterns;
- section composition variants for high-impact areas;
- demonstrate hierarchy, density, text-to-visual balance, and responsive change.

### D. Effects / Iconography / Asset Explorations
- compare relevant treatments on actual project surfaces;
- show coherent icon families and illustration/diagram direction;
- record selected versus rejected treatments and why.

### E. Styleframes
- high-fidelity render/prototype of high-impact or uncertain areas;
- usually hero and one or more visually defining sections, not every section;
- include real content and near-final assets when fidelity is claimed.

### F. Page Assembly Preview
- assemble selected section compositions into the complete page/experience;
- inspect rhythm, repetition, continuity, hierarchy, density, transitions, and signature moments;
- verify the page as a whole before convergence.

The board should show selected explorations and only material alternatives; it is not a gallery of every discarded attempt.

## 11. Component, Pattern, Template, and Page boundaries

Keep the levels separate:
- **Component:** reusable UI unit with a focused purpose/API/states.
- **Pattern:** composition of components that solves a recurring interface/content problem.
- **Section composition:** project-specific organization of content, patterns, assets, and behavior within a section.
- **Page template:** larger page-level structure that may be reused for related pages.
- **Page:** the actual product experience populated with real content and constraints.

Create components after repeated structure, shared behavior, or consistency needs are demonstrated. Exploration can begin with bespoke composition; componentization must not suppress creative range.

## 12. Content stress and resilience

A component/pattern is not considered validated merely because it looks good with ideal placeholder data.

Where relevant, test:
- short/long titles and descriptions;
- missing/optional content;
- variable counts and labels;
- realistic product data, numbers, currencies, dates, and charts;
- real or production-intended imagery aspect ratios;
- localization and RTL;
- narrow mobile and wide desktop layouts;
- loading, empty, success, error, disabled, focus, and permission states where behavior requires them.

The visual plan must identify how content changes layout and composition. Content is not an afterthought to styling.

## 13. Styleframe comparison and Visual Decision Ledger

Styleframes are used to resolve high-impact questions before page-wide implementation.

For each material candidate, capture:
- candidate/reference and artifact identity;
- section/purpose;
- composition and visual axes varied;
- selected/rejected status;
- rationale tied to product/brand/user needs;
- trade-offs and feasibility;
- evidence and rendered preview;
- unresolved risks.

Compare alternatives on product fit, message/content clarity, composition strength, distinctiveness, reference fit, experience consequences, accessibility, performance, and production feasibility.

Do not use one opaque aggregate score as the sole decision. Keep the number of alternatives bounded and pivot only when the current direction fails on a material issue.

## 14. VEB user-facing delivery decision

Default: internal exploration, not a final deliverable.

Ask exactly once only when:
- the task complexity/uncertainty materially justifies creating a VEB; and
- the user has not already explicitly requested an editable board, design library, component showcase, or Storybook.

Suggested prompt:
“I’m going to use a Visual Exploration Board to test the visual direction, key components, patterns, and section compositions before finalizing the design. Would you like me to include the board as a separate editable/reviewable deliverable, or keep it internal and deliver only the selected design and its required handoff artifacts?”

Choices:
- **Keep internal:** use the board for exploration; retain selected decisions and evidence in the Design Package; do not hand off all discarded variants.
- **Deliver the board:** retain the relevant workspace/artifact, selected components/patterns/styleframes, key alternatives, and decision record as a separate design deliverable.

If the user explicitly asks for Figma/Storybook/component library/design showcase, treat that as the answer and do not ask again.

A delivered VEB is not production code. A production React component library or Storybook is an independent downstream implementation deliverable that requires explicit scope and validation.

If the exact visual workbench operation or permission is unavailable:
- do not claim a native editable board;
- use an allowed alternative only with explicit fidelity/quality impact;
- otherwise the board state is BLOCKED. A text specification is not an equivalent substitute. An alternative may be offered, and is not adopted without the user's agreement (maintainer decision of Dec 4, recorded in RFC.md section 9; it supersedes the original wording of this bullet).

## 15. Provider-neutral integration

Use existing Visual Workbench operations:
- create/open workspace;
- create/edit artifact;
- branch/variant;
- retrieve artifact;
- apply design context.

Choose providers by exact operation and task fit:
- rapid visual exploration may suit a fast visual workspace;
- structured editable component/variable/layout work may require an editable design workspace;
- code-based component stories/testing are downstream implementation tooling, not a replacement for design exploration.

No specific vendor is mandatory. Do not use project HTML as the default substitute for a native visual workspace. A rendered prototype is an alternative that may be offered with its loss stated. It is not adopted in place of the request without the user's agreement (RFC.md section 9, Dec 4).

## 16. Generation and handoff binding

Do not duplicate existing contracts. Reference them:
- Asset Plan owns asset source, provenance, role, importance, availability, fallback, and final eligibility.
- Motion Contract owns visual motion parameters and reduced-motion behavior.
- Interaction Contract/Resilience owns behavioral states, events, transitions, recovery, keyboard, focus, and accessibility.
- Generation Brief/CDIR owns provider-neutral execution intent and visual grammar.
- North-Star Composition owns high-fidelity composition requirements and render evidence.
- Design Package owns durable final artifacts and integrity.
- Implementation Handoff owns downstream implementation boundaries and acceptance criteria.

The VEP/Section Expression should bind to these existing IDs/artifacts. It should not copy their full data into a competing object.

A material planned visual requirement must be represented in handoff acceptance criteria. Where downstream implementation evidence is available, map it to a rendered artifact, viewport, state, inspection result, or explicit unresolved limitation.

## 17. Visual craft and quality validation

Strengthen the existing judges/reviews rather than adding a new universal judge immediately.

Review these dimensions with evidence:
- **Specificity:** does the design reflect this product, audience, content, and identity?
- **Composition:** clear focal hierarchy, visual path, spatial organization, and purposeful scale.
- **Visual anchors:** memorable, product-specific focal elements.
- **Section expression:** each material section has a clear dominant visual idea.
- **Diversity and rhythm:** sections do not repeat a single template without justification.
- **Asset quality:** appropriate, coherent, truthful, and correctly sourced.
- **Iconography/diagrams:** semantically clear and visually consistent.
- **Materiality/effects:** support hierarchy and do not obscure content.
- **Typography/content:** real content fits and remains readable.
- **Interaction/motion:** purposeful, accessible, interruptible where appropriate, and usable with reduced motion.
- **Responsive behavior:** composition is redesigned appropriately rather than proportionally shrunk.
- **Whole-page coherence:** components and sections form one intentional experience.
- **Execution fidelity:** rendered results reflect selected decisions and acceptance criteria.

Keep the existing Craft Floor as a minimum quality gate. Do not confuse “passes the floor” with “is distinctive.” Use the Bolder Pass and Whole-Page Review in their existing roles.

## 18. Progressive disclosure and cost control

- Load VEP guidance only for non-trivial visual work where section-level translation can affect the outcome.
- Create VEB only when material uncertainty, novelty, complexity, or requested deliverable justifies it.
- Keep component count, styleframe count, and iteration count bounded.
- Explore only alternatives that can materially change the result.
- Reuse user-supplied references and project assets first.
- Do not run research when current project evidence already answers the decision.
- Do not create every possible component state if the task does not require it.
- Stop when the design meets acceptance and further exploration has low expected value.

## 19. Candidate artifacts and schema strategy

Do not create schemas until CP1 verifies the smallest sufficient representation.

Candidate:
- one Visual Expression Plan schema with page-level narrative and a collection of Section Expression records;
- optional VEB artifact/manifest only if existing workspace artifact references and decision records cannot represent it adequately;
- references to existing Asset Plan, Motion, Interaction, Generation, North-Star, and Design Package objects.

Prefer one canonical plan with nested/referenced sections over many tiny schemas. Reuse existing stable IDs. Do not create a separate Component Library schema unless production design-system scope is explicitly requested and existing Design System contracts are insufficient.

## 20. Open decisions for CP1

1. Should Section Expression be nested in one Visual Expression Plan or have a separately addressable schema? Choose based on actual reuse/traceability needs.
2. Can current workbench artifact refs, variants, and visual-inspection sessions represent VEB lineage without a new VEB schema?
3. Does the Generation Brief need a typed section-level reference list or can it consume the VEP by ID?
4. Should any specific composition vocabulary be registry-backed, or remain guidance to avoid locking in patterns?
5. Which dimensions can be evaluated deterministically and which require observed renders or human/independent review?
6. What is the minimal VEB contents for each task class/complexity, including a valid no-board path?

## 21. Exit condition

The proposal is ready for implementation only when:
- CP1 identifies exact gaps and no duplicate ownership;
- the minimal contract shape is justified;
- the VEB lifecycle and one-time user question are unambiguous;
- evaluation cases and success/stop criteria are defined;
- release and progressive-disclosure impact is understood.

No runtime integration is implied by this specification.
