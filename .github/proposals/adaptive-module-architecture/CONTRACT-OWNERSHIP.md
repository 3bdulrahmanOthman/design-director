# Canonical Contract Ownership

## 1. Rule

Every canonical decision/artifact has one owner **per responsibility role**. Record shape, routing policy, catalog/registry, evidence, execution and downstream review may be separate roles. The ownership index records those separations explicitly rather than pretending one file owns every aspect of a concept.

The machine-readable index is [`CONTRACT-OWNERSHIP.json`](./CONTRACT-OWNERSHIP.json). It currently contains 72 initial records, each with authority roles, producers, consumers, validator references and non-owner boundaries. It is an audited proposal index, not a replacement schema or runtime service.

## 2. Human-readable ownership map

| Concern | Canonical authority | Consumer rule |
|---|---|---|
| Entry and activation | `SKILL.md` | Core authority and routing summary only |
| Workflow sequence | `core/director.md` | `core/lifecycle.md` and architecture are explanatory mirrors |
| Operation | Operation Intent schema + operations registry + `core/operation-routing.md` | Router consumes resolved operation |
| Task class | `core/task-classification.md` | Domain and capability selection do not redefine it |
| Task mode | Responsive Inference schema + `core/responsive-inference.md` | Used only for reconstruction/design-inference tasks |
| Output class | Output Class schema + `registries/output-classes.json` | Drives deliverable and QA/coverage policy |
| Domain IDs/routes | `registries/domains.json` + `registries/domain-routing.json` | Domain Selection schema records selected domains; maximum three |
| Capability catalog | `registries/capabilities.json` + Capability schema | Broker resolves exact operation/provider after capability selection |
| Provider details | Exact `providers/*.md` card and port contracts | Never choose or load all provider cards before exact operation |
| Design Program | Design Program schema + `core/design-program.md` | All downstream artifacts reference current program |
| Research | Research Plan / Source Registry / Evidence contracts | Research produces evidence and decision impact, not VEB |
| Reference identity/fidelity | Reference Analysis and Reference Fidelity schemas | Reference Board remains a research evidence board |
| Visual World | Visual World schema + `creative/visual-world.md` | Global world/material/spatial grammar |
| Creative thesis/brief | Creative Brief schema + `creative/creative-brief.md` | Owns message, thesis and global creative reasoning |
| Visual Concept | Visual Concept schema + `creative/visual-concepts.md` | Owns concept hypothesis and signature |
| Creative Search | Creative Search schema + `creative/creative-search.md` | Owns bounded concept diversity and search state |
| Page/section expression | Future VEP under #29 | Section-level translation; not a second CDIR |
| Reference Board | `research/reference-board.md` | Research evidence, not project expression exploration |
| Visual Exploration Board | #29 using Visual Workbench | Project-scoped exploration artifact; no new provider |
| Asset Plan | Asset Plan schema + `creative/assets.md` | Owns source class, provenance, licensing, fallback and final eligibility |
| Asset lifecycle | Asset Manifest schema + `handoff/assets.md` | Owns promotion/status/final-path lifecycle |
| Effects/Illustration | `creative/effects.md`, `creative/illustration.md` | Guidance for visual treatment; actual asset file/provenance stays in Asset Plan |
| Typography / data visualization | Existing typography and data-viz guidance | VEP references section use; does not redefine fonts or data truth |
| Interaction / resilience | Interaction Contract and Resilience schemas | State/events/transitions and recovery/accessibility intent |
| Motion | Motion schema + `creative/motion.md` | Owns timing/easing/choreography; VEP references only |
| Medium Strategy | Medium Strategy schema + `creative/medium-strategy.md` | Selected before provider operations |
| CDIR | CDIR schema + `creative/cdir.md` | Canonical provider-neutral execution representation |
| Generation | Generation Request/Result schemas and Generation Brief | Selected VEP decisions are compiled; entire VEP is not copied |
| Visual Workbench | Workbench guidance + port + provider cards | Actual create/edit/variant/retrieve operations |
| Visual Inspection | Inspection Session + Render Attestation | Actual rendered evidence and artifact inspection |
| QA | Existing Design/UX/Production Judges, Craft Floor, Bolder Pass, Whole-Page, Site Review and coverage | No parallel VEP critic or universal score |
| Package / claims | Design Package + Package Integrity + Claim Integrity | Final approval remains conjunctive |
| Handoff | Handoff Record + `handoff/implementation.md` | Design Director does not implement frontend code |
| Handoff fidelity | `qa/handoff-fidelity.md` | Detect downstream drift/reopen design when required |
| System governance | CP26–CP29 System Source/Relationship/Proof/Governance/Package Binding | VEB cannot promote or mutate production systems by appearance |
| State / recovery | Design State, Context Packets, Recovery, Model Handoff | Compact IDs/refs/checkpoints, not conversation copies |

## 3. Required boundary rules

### Visual Concept vs VEP
Visual Concept owns the creative hypothesis and global concept direction. VEP owns how the approved direction expresses at page/section level.

### Visual World vs Effects/Illustration
Visual World owns global material/spatial grammar and identity. Effects and Illustration explain available treatments/grammars. VEP selects section-local use. Asset Plan owns actual asset files/provenance/license.

### Reference Board vs VEB
Reference Board captures research sources, observations and transferable signals. VEB tests project-specific expression candidates after direction is selected.

### VEP vs CDIR
VEP is planning and traceability. CDIR is the canonical provider-neutral execution representation. Do not create a second IR.

### VEB vs Workbench
VEB organizes what to explore and why. Visual Workbench executes exact artifact operations. VEB is not a provider.

### VEB vs Design System / Storybook
A Board is not automatically a production Design System or React/Storybook library. CP26–29 own system relationship, proof and governance.

### VEP QA vs existing QA
No separate VEP critic, numeric score, approval state or final gate. Reuse existing judges, Craft Floor, Bolder Pass, Whole-Page Review, Package Integrity and Handoff Fidelity.

## 4. Whole-Page Review constraint

The current Whole-Page Review contract expects one scale each for COMPONENT, SECTION and WHOLE_PAGE. Do not add multiple SECTION scale rows. Initially put section IDs in the one SECTION finding note/evidence. A separate `sectionFindings[]` record is only justified if rendered reviews prove the current convention insufficient.

## 5. Generation and asset boundary

A VEP draft may describe a visual asset need before an Asset Plan is final. Asset Plan remains responsible for source class, provenance, license, fallback, quality impact and eligibility. VEP binds resolved asset IDs later. A generation-ready plan resolves required assets or declares a supported limitation/pivot/stop.

An optional Generation Request expression-plan reference is valid only if the compiler resolves the plan, validates freshness, consumes selected decisions and preserves Section/Acceptance IDs.
