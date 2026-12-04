# Outcome Strategy — Experimental Specification

- Status: **PROPOSED / EXPERIMENTAL**
- Runtime activation: **NONE**
- Decision state: **REVISE** (evaluation 1 complete with limits; D1 and D2 approved 2026-12-04; revised candidate evaluated 2026-12-04: baseline preferred on decisions only, records not reviewed)
- Tracking: [Issue #27](https://github.com/3bdulrahmanOthman/design-director/issues/27)

## 1. Thesis

Design quality should be judged against the outcome the experience is meant to enable—not only against the requested artifact, visual direction, or feature list.

The candidate capability tests whether Design Director can make that connection more explicit:

`product truth → user / business context → desired outcome → value and evidence → experience decisions → observed review`

The capability must remain subordinate to the existing Design Program and reuse the current evidence, claim, research, experience, creative, and package contracts.

## 2. Problem statement

The current architecture already captures much of the required context. The experiment is not justified by a lack of audience inference or by the absence of conversion-related concepts.

The candidate gap is the explicit, traceable relationship between:
- what the product can truthfully do;
- whose need or decision is being served;
- what meaningful outcome the product or experience enables;
- which value proposition or experience mechanism supports that outcome;
- what evidence supports the claims being communicated;
- what action or task indicates progress or completion;
- how the design should change because of this understanding.

The experiment must establish whether this relationship is genuinely missing, or whether existing contracts already express it sufficiently.

## 3. Existing-contract map

| Existing authority | Already owns | Experiment must not duplicate |
|---|---|---|
| `core/design-program.md` and Design Program schema | Task, output class, product, audience, primary job, surface/platform, constraints, knowns/unknowns, success criteria, required/optional capabilities | A second product, audience, user-job, or generic success-criteria model |
| Domain Selection and `registries/domain-routing.json` | Output-class/task-signal routing and bounded active domains | A parallel domain router or a new domain merely to host this experiment |
| Research Plan and research routing | Material questions, evidence resolution, source-role selection, bounded research | A mandatory research stage or duplicated source registry |
| Claim schema and Claim Integrity | Claim provenance and integrity | A second claim/evidence authority |
| `creative/creative-brief.md` | Core message as part of visual thesis, perceptual intent, metaphor, composition, hierarchy, grammar, and boundaries | A second creative brief or visual thesis |
| Experience Architecture / journey and screen contracts | Roles, journeys, information architecture, and task/flow structure when warranted | A mandatory journey model for every task |
| Package integrity and Design Package | Required output-class coverage, proof/content/conversion coverage, delivery and handoff | A replacement package or duplicated coverage system |
| Existing Design / UX / Production review | Review observations, findings, evidence, and decisions | A new universal judge lifecycle |

**Verification status: COMPLETE.** Every row above was checked against the current files and validators at `main` @ `a26c20e`. The verified detail, including the three rows that are only partially equivalent, is in [ARCHITECTURE-REVIEW.md](ARCHITECTURE-REVIEW.md) §2 and §3. Corrections that follow from it:

- `designProgram.successCriteria` is a free-text acceptance list, not an outcome model; `designProgram.audience` is one free-text string with no decision roles.
- `registries/package-integrity.json` owns marketing-site **surface coverage** ids (`HERO`, `VALUE_CONTENT`, `PROOF`, `CONVERSION`, `FOOTER`) that must reach PASS with artifact and evidence refs. It does not model a value proposition, a claim-to-proof map, or a conversion event.
- The Design Program schema is closed (`additionalProperties: false`) and is a canonical runtime contract. This experiment therefore references the Design Program by id and never extends it.

## 4. Candidate capability boundary

`Outcome Strategy` is a task-scoped, optional analysis capability. It is not:
- a separate Skill, agent, product, or repository;
- a universal marketing strategist or analytics system;
- a mandatory intake questionnaire;
- a new lifecycle or a replacement for Preflight, Design Program, Creative Brief, Research Plan, or Design Package;
- a reason to raise the active-domain limit;
- permission to invent positioning, differentiation, customer research, proof, metrics, or business outcomes.

It should activate only when a material task outcome is not already adequately represented and the capability can change a downstream design decision.

## 5. Candidate profiles

### 5.1 MARKET_COMMUNICATION

**Purpose:** help a marketing or commerce experience communicate product value clearly and support an informed decision.

Potential concerns:

1. **Decision context** — distinguish end user, evaluator, buyer, approver, and other decision participants when evidence indicates they differ.
2. **Value proposition** — connect a relevant audience need/problem to a product capability and a meaningful benefit.
3. **Positioning and alternatives** — explain the status quo or relevant alternatives and any supported differentiation. Do not invent a competitive advantage.
4. **Claim-to-proof relationship** — map each material claim to evidence already available through project truth, supplied material, or valid research. Reuse Claim Integrity rather than defining another claim authority.
5. **Objections and trust** — identify decision-critical questions, risks, limitations, and information needed for an informed choice.
6. **Conversion model** — distinguish:
   - `conversionGoal`: the intended business/user outcome (e.g. purchase, qualified demo request, completed registration);
   - `primaryAction`: the interface action that advances the user toward that goal (e.g. CTA);
   - `conversionEvent`: the observed event that demonstrates completion, if instrumentation/evidence exists.

A CTA click is not automatically a completed conversion. A conversion event must not be claimed as observed unless real instrumentation or other reliable evidence exists.

**Candidate activation contexts:** marketing websites, product marketing pages, product launches, commerce and purchase journeys, and explicit conversion-focused tasks. Output class is a signal, not a sufficient reason by itself to force a full strategy analysis.

**Not applicable examples:** documentation pages whose purpose is learning/reference, an isolated visual edit, or a site whose existing evidence already resolves the relevant value and decision questions.

### 5.2 PRODUCT_EXPERIENCE

**Purpose:** connect a digital product experience to the outcomes users are trying to achieve while using it.

Potential concerns:

1. **User job and context** — reuse the Design Program's primary job and any role/journey contracts already available.
2. **Desired outcome** — describe what a successful result means from the user's perspective.
3. **Task success** — define what correct, complete, and recoverable task completion means for the relevant flow.
4. **Activation** — identify the first meaningful value moment only when onboarding or initial adoption is material.
5. **Ongoing value / retention** — include only when the product's value proposition depends on repeated use. Do not impose retention on one-off utilities or occasional transactional services.
6. **Success signals and guardrails** — propose observable signals and counter-signals that could test the desired outcome. Clearly distinguish proposed signals from measured metrics and actual findings.

**Candidate activation contexts:** product UI, dashboards, mobile apps, workflow tools, and other interactive products where the intended user outcome materially affects information architecture, interaction, feedback, or task design.

**Not applicable examples:** static posters, logos, decorative assets, and simple edits with no meaningful product interaction.

### 5.3 Neither profile

A task may need neither profile. In particular:
- a product guide may need information clarity and findability rather than conversion strategy;
- a one-off utility may need task success but no retention objective;
- a dashboard may prioritize correctness, decision quality, and error recovery over engagement;
- an artifact task may need a creative brief but no product-outcome analysis.

Do not force one of the two profiles just to produce an artifact.

## 6. Evidence and uncertainty rules

The capability reuses the repository's canonical evidence and provenance vocabulary; it introduces no competing enum.

- Canonical claim record: `schemas/claim.schema.json` — `kind` (`FACTUAL`, `ILLUSTRATIVE`, `PLACEHOLDER`, `REFERENCE`), `provenance.mode` (`EVIDENCE`, `SOURCE`, `USER`, `GENERATED`, `EXPLICIT_NONE`), `scope`, `evidenceRefs`.
- Canonical research evidence: `schemas/evidence.schema.json`.
- Statement-level status in the candidate artifact uses `EVIDENCED | INFERRED | HYPOTHESIS | UNKNOWN`, mapped to the claim vocabulary as: `EVIDENCED` → `EVIDENCE`/`SOURCE`/`USER`; `INFERRED` and `HYPOTHESIS` → `GENERATED` with an explicit label; `UNKNOWN` → `EXPLICIT_NONE`. A statement marked `EVIDENCED` without an evidence reference is invalid.

Rules:
- Separate observed project facts, user-confirmed facts, inference, hypotheses, unknowns, and conflicts using the canonical vocabulary.
- Bind claims and decisions to existing evidence references wherever possible.
- Inference is not user research. A hypothesis is not an observed fact.
- Absence of proof is a recorded proof gap, not a reason to generate a testimonial, statistic, customer logo, certification, or case study.
- Unsupported differentiation remains unknown.
- Conflicting audience or product signals remain visible until resolved.
- User clarification is requested only when unresolved information materially changes the design decision and cannot be responsibly inferred.
- A valid `NOT_APPLICABLE` / inactive outcome is required.

## 7. Routing principles

The prototype may document candidate routing, but must not modify canonical routing during the experiment.

Candidate routing rules (reason codes reuse the existing Domain Selection vocabulary `OUTPUT_CLASS`, `TASK_SIGNAL`, `EXPLICIT_USER_INTENT`, `MATERIAL_QUESTION`):
1. Start from the existing Design Program and Domain Selection.
2. Inspect the existing evidence and current contracts before deciding that a strategy profile is needed.
3. Select a profile only when output class, task intent, and a material unresolved outcome question support it.
4. A Marketing Site may activate `MARKET_COMMUNICATION`; this must not be inferred solely from the presence of a CTA.
5. Product UI, Dashboard, or Mobile App may activate `PRODUCT_EXPERIENCE`; do not require activation/retention fields when irrelevant.
6. Product Guide, Editorial, Brand, and Artifact work may activate neither.
7. Preserve the existing active-domain budget and research stop rules.
8. Record why a profile was selected or omitted.

### 7.1 Activation requires a specific material question (schema v3)

The first evaluation found that six of eight active candidate records carried no recorded basis for activating. That is a significant defect of the contract, not a limitation to be noted: nothing in version 2 stopped a record from being active because its output class was marketing or product. Version 3 closes it.

A profile is active only when the record carries `activation.materialQuestion`: a specific question, answerable for this project, that can change a named downstream decision, grounded in cited project truth, and not already answered by existing evidence. These are never reasons to activate:

- the output class (marketing site, product UI, dashboard, mobile app);
- a CTA or primary action existing;
- a conversion-oriented or product-flow task signal;
- a generic outcome question being formulable (what is the goal, improve conversion, increase engagement);
- the prompt or template offering more sections to fill;
- a preserved or changed visual direction.

The validator enforces this: an active record needs a material question, the question must cite evidence, must not be flagged as already resolved, must not match known generic patterns, and must be cited by at least one downstream implication (otherwise it changes no decision). Reason codes must include `MATERIAL_QUESTION` or `EXPLICIT_USER_INTENT`; `OUTPUT_CLASS` and `TASK_SIGNAL` alone fail. An inactive record carries no question and an inactive reason code. The candidate routing function takes a question descriptor, never the direction, and returns `NONE` unless the question is specific, decision-changing, grounded and unresolved. Negative and boundary tests for each of these are in `evals/fixtures/invalid/` and `evals/expected/OS3-R*.json`.

The generic-question patterns are a pattern list, not a judgment of quality. They stop the obvious cases. Whether a question that passes is genuinely material remains a reviewer judgment.

### 7.2 Direction is independent of activation (D2)

Two separate decisions: (a) is an outcome question material enough to justify the strategy; (b) must the visual direction be preserved, extended, evolved or changed. `direction.disposition` records (b) as `PRESERVE`, `EXTEND`, `EVOLVE`, `CHANGE` or `NOT_APPLICABLE`. Preservation is an authority constraint on visual decisions, not an activation rule. Required cases, each a valid fixture:

- a marketing project with an identity to preserve whose value proposition and conversion objective still need analysis: active, direction `PRESERVE`;
- a bounded visual edit with a clear direction and no material outcome question: inactive, direction `PRESERVE`, outcome analysis not applicable for a reason other than the preservation;
- a product experience where task success needs analysis while the visual direction stays unchanged: active, direction `PRESERVE`.

### 7.3 Mixed outcomes (D1)

One primary profile (`MARKET_COMMUNICATION`, `PRODUCT_EXPERIENCE` or `NONE`) plus a small number of secondary constraints from the other profile, only when they materially affect the primary outcome. A constraint is a single bounded sentence with its relevance, source references and the downstream implications it changes. It cannot carry a value proposition, conversion goal or success signals, so it cannot become a second profile or a second source of truth. `NONE` stays lightweight and takes no constraints. The limit of three is an initial upper bound with the reasoning in `ARCHITECTURE-DECISIONS.md` D1, not a measured optimum. Slots are never filled for their own sake.

## 8. Downstream influence

If the capability proves useful, it may inform:
- page/message hierarchy and content priorities;
- information architecture and decision support;
- CTA placement and action hierarchy;
- task flow, interaction feedback, empty/error/recovery states;
- trust, disclosure, comparison, and proof presentation;
- Creative Brief message and perceptual strategy;
- relevant Design/UX review criteria.

It must not dictate a visual style, replace reference intelligence, or override user-provided design direction without a material reason.

## 9. Ethical and quality guardrails

- No deceptive urgency, false scarcity, disguised advertising, hidden fees/limitations, forced choice, preselected consent, obstruction, or intentionally confusing cancellation.
- Do not optimize clicks at the expense of successful outcomes, user autonomy, accessibility, trust, or task correctness.
- Make material costs, terms, limitations, and consequences discoverable at the point they matter.
- Do not frame a business metric as a user benefit without evidence.
- Treat accessibility, privacy, security, and user safety as constraints/guardrails, not tradeable conversion friction.

## 10. Candidate artifact shape — not a final schema

The prototype may explore one task-scoped artifact with:
- identity and links to the existing Design Program / Domain Selection;
- selected profile or explicit inactive reason;
- outcome statements and their audience/context references;
- relevant claims/value statements and references to canonical evidence/claim records;
- conversion distinctions for Market Communication, or task/activation/ongoing-value sections for Product Experience;
- assumptions, unknowns, conflicts, and evidence gaps;
- downstream design implications;
- traceability from each material recommendation to evidence or a clearly labeled hypothesis.

Do not finalize property names, requiredness, enums, or schema version until the evaluation identifies the smallest useful contract.

Constraints confirmed by the architecture review: the artifact is a separate task-scoped record, not a Design Program field (that schema is closed), and it references Design Program, claim, evidence, and experience-architecture ids instead of restating them.

## 11. Open design questions

The experiment must answer:

Status after the architecture review: (1) resolved in the prototype — one shared record with profile-specific sections, because both profiles share the same activation, evidence, uncertainty, and traceability envelope; (2) resolved — an optional capability selected per task, never a mandatory stage; (3) resolved — Design Program, Domain Selection, claim, and evidence ids are reused directly with no adapter; (4) resolved — decision roles are a short list that references the single Design Program audience; (5) decided (D1, approved 2026-12-04) — one primary profile plus at most three bounded secondary constraints, each with relevance, source and downstream impact; whether the bound of three is right is unmeasured; (6) resolved — a value proposition may only be `EVIDENCED` with an evidence reference, otherwise `INFERRED`, `HYPOTHESIS`, or `UNKNOWN`; (7) open, needs evaluation — this is the central evaluation question.

1. Is one shared artifact with profile-specific branches clearer than two separate artifacts?
2. Is `Outcome Strategy` a required capability only for selected task types, or an optional capability activated by material uncertainty?
3. Which current evidence and claim identifiers can be reused without adapters?
4. How should multiple audiences/decision roles be represented without creating duplicate persona models?
5. How should the capability handle products with both acquisition and in-product outcomes?
6. What minimum evidence is needed before a value proposition can be presented as a fact?
7. Does the capability improve downstream artifacts enough to justify context, latency, and reasoning cost?

## 12. Research basis

These sources inform the hypothesis; they do not prove that this implementation will improve Design Director. The evaluation must test that claim. Each source was re-verified against its live page, and the verification level and limit are recorded in [ARCHITECTURE-REVIEW.md](ARCHITECTURE-REVIEW.md) §5.

- Nielsen Norman Group, [Minimize Design Risk by Focusing on Outcomes Not Features](https://www.nngroup.com/articles/outcomes-vs-features/) (2016): distinguish the problem an output solves from the output itself. Body read.
- GOV.UK Service Manual, [Learning about users and their needs](https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs): user needs are expressed independently of a proposed solution. Body read.
- GOV.UK Service Standard, [Understand users and their needs](https://www.gov.uk/service-manual/service-standard/point-1-understand-user-needs): understand the full context of what the user is trying to achieve, and test assumptions early. Body read.
- Rodden, Hutchinson & Fu, CHI 2010, [Measuring the User Experience on a Large Scale](https://doi.org/10.1145/1753326.1753687): HEART, mapping product goals to user-centered signals and metrics. DOI and title verified; abstract not inspected from this environment.
- Federal Trade Commission, [Bringing Dark Patterns to Light](https://search.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf) (staff report, September 2022): design practices can obscure or subvert consumer choice and autonomy. The earlier `ftc.gov/reports/...` URL did not resolve; this is the verified report location.

## 13. Exit decision

The experiment ends with exactly one recommendation:
- **INTEGRATE** — evidence supports a bounded native optional capability; define the migration and ADR required.
- **REVISE** — evidence suggests value but the profiles, contract, routing, or cost need another experiment.
- **REJECT** — existing contracts are sufficient, benefits are not material, or complexity/cost exceeds observed value.

No option is preselected. A decision must cite actual run records and limitations.
