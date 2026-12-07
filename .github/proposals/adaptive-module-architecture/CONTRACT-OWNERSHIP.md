# Canonical Contract Ownership

## 1. Rule

Every canonical decision/artifact has one owner. Consumers may reference or derive from it, but they must not create a competing source of truth.

The machine-readable ownership index proposed for later work should contain metadata and references only. The actual schema and canonical content remain in existing files.

## 2. Ownership map

| Concern | Canonical owner | Consumer rule |
|---|---|---|
| Requested operation | Operation Intent / `core/operation-routing.md` | Router reads; modules do not redefine operations |
| Task classification | Existing task classification and preflight | Chooses workflow depth; domain does not override it |
| Output class / Design Program | Design Program and output-class contracts | All downstream plans reference the active program |
| Domain selection | `core/domain-routing.md`, `registries/domains.json`, Domain Selection schema/template/validator | Module resolver consumes the selected domains; max 3 |
| Capability selection/execution route | Capability registry, `capabilities/broker.md` | Select exact operation; provider chosen afterward |
| Provider operation | Ports, adapters and provider contracts | Executes only supported exact operations |
| Visual research evidence | Visual Knowledge / Reference Intelligence | Creative plans cite evidence; they do not re-observe or duplicate it |
| Reference Board | Reference Intelligence / Reference Board | Research evidence and transferable signals; distinct from VEB |
| Visual World | `creative/visual-world.md` and its schema | Global product-grounded visual/material/spatial language |
| Creative thesis | Creative Brief | Owns message, thesis, positioning and core expression rationale |
| Creative Concept | Visual Concepts / Creative Search | Owns concept-level creative hypothesis, alternatives and selection |
| Page/section expression | **VEP (new)** | Section-level translation of approved world/brief/concept |
| Board artifact operations | Visual Workbench + Generation Result lineage | VEB organizes a project exploration, but does not own provider execution |
| Asset provenance/lifecycle | Asset Plan / Asset Manifest | VEP references asset IDs and usage intent only |
| Typography | Typography guidance/capability | VEP references section-local role when materially needed |
| Data visualization | `creative/data-visualization.md` | VEP identifies use/placement; data encoding truth stays here |
| Illustration/icon grammar | Expanded `creative/illustration.md` | VEP declares section need; asset records own actual files/provenance |
| Effects/material treatment | Expanded `creative/effects.md` | VEP names selected treatment intent; does not own global visual world |
| Interaction state/events | Interaction Contracts and Resilience | VEP links references; never redefines behavior |
| Motion parameters | Motion Contract / `schemas/motion.schema.json` | VEP references existing `motionRef` where valid |
| Medium and fidelity | Medium Strategy | Selected before actual provider/board operations |
| Provider-neutral representation | CDIR | Consumes appropriate selected expression decisions; remains canonical execution representation |
| Generation instructions | Generation Brief / Generation Request | Compact selected decisions; does not contain full duplicated VEP |
| Generated artifact | Generation Result | Owns artifact IDs, version and lineage |
| Rendered evidence | Visual Inspection Session / Render Attestation | No rendered-quality claim without actual evidence |
| High-fidelity composition | North-Star Composition / visual-comp schema | Styleframes connect when required; no parallel standard |
| Design critique | Existing Design Judge / Critique | Evaluates observed artifact, can reference VEP acceptance |
| UX critique | UX Judge | Evaluates actual task behavior/content/accessibility |
| Production critique | Production Judge | Evaluates feasibility, performance, assets and maintenance |
| Bolder Pass / anti-patterns | Existing Bolder Pass and Anti-pattern Registry | No second generic ban list |
| Craft floor | Craft Floor and craft-review contract | Existing minimum quality standard |
| Whole-page quality | Whole-Page Review schema/guidance | Keep one COMPONENT, one SECTION, one WHOLE_PAGE scale |
| Coverage and audit scope | Design Coverage / Audit Coverage | Coverage is based on actual required surfaces/evidence |
| Truth and claim provenance | Claim Integrity / evidence contracts | Product screenshots, metrics and integrations stay truthfully typed |
| System adoption/evolution | CP26–29 System Source/Relationship/Proof/Governance/Package Binding | VEB cannot promote a component/system by appearance alone |
| Final design package | Design Package + Package Integrity | Includes selected artifacts/evidence by reference |
| Implementation acceptance | Implementation Handoff | Stable section/acceptance IDs survive downstream |
| Implementation drift | Handoff Fidelity / drift review | Compares actual implementation with approved design |
| Long-running state | Design State / Context Packets / Recovery | Stores compact status, decisions and refs, not whole transcript |

## 3. Important overlap resolutions

### Visual Concept vs VEP
Visual Concept owns the creative hypothesis and global concept direction. VEP owns how the approved direction expresses at page/section level.

### Visual World vs Effects/Illustration
Visual World owns global material/spatial grammar and identity. Effects and Illustration guidance explain available treatments/grammars. VEP selects section-local uses. Asset Plan owns actual asset files and provenance.

### Reference Board vs VEB
Reference Board captures research sources, observations and transferable signals. VEB tests actual project-specific expression candidates after creative direction.

### VEP vs CDIR
VEP is planning and traceability. CDIR is the canonical provider-neutral representation consumed downstream. Do not create a second IR.

### VEB vs Workbench
VEB decides what is worth exploring and how to record choices. Visual Workbench executes exact artifact operations. VEB is not another provider.

### VEB vs Design System / Storybook
A Board is an exploration/delivery artifact, not automatically a production design system or React/Storybook component library. CP26–29 own system relationships, proof and governance.

### VEP QA vs existing QA
No separate VEP critic, numeric visual score, approval state or final gate. Reuse Design/UX/Production Judges, Craft Floor, Bolder Pass, Whole-Page Review, Package Integrity and Handoff Fidelity.

## 4. Whole-Page Review constraint

The current Whole-Page Review contract expects one scale each for COMPONENT, SECTION and WHOLE_PAGE. Do not add multiple SECTION scale rows. Initially, section IDs belong in the SECTION finding note/evidence. A separate `sectionFindings[]` proposal is justified only if real review evidence proves the current convention insufficient.

## 5. Generation and asset boundary

A VEP draft can describe a visual asset need before an Asset Plan is final. The Asset Plan remains responsible for source class, provenance, license, fallback, quality impact and final eligibility. VEP binds the resolved Asset Plan ID later. A generation-ready plan must resolve required needs or declare a supported limitation/pivot/stop.

The Generation Request may gain an optional expression-plan reference only if a compiler resolves, validates freshness and actually consumes selected decisions while preserving Section/Acceptance IDs.
