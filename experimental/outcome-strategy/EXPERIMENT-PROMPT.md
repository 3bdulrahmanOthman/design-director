# Outcome Strategy — Experiment Prompt v4 (manual invocation)

Earlier versions are archived unchanged: `prompts/archive/EXPERIMENT-PROMPT.v2.md` (first evaluation) and `prompts/archive/EXPERIMENT-PROMPT.v3.md` (second evaluation). Run records for those evaluations point at them by hash.

- Status: **EXPERIMENTAL — NOT RUNTIME-ACTIVE**
- Use: manual invocation only, alongside the normal Design Director workflow
- Output: base design decisions (Part A), one `outcome-strategy` record (schema `schemas/outcome-strategy.schema.json`, version 4) and the final design decisions

What changed from v3 (prompt contract, not decision count): v3 mixed two jobs, deciding whether Outcome Strategy is needed and producing the record, and NONE was read as "no extra work", so ordinary design decisions shrank with it. v4 separates them. Part A is the base workflow's complete design decisions and always runs. Part B is Outcome Strategy and is conditional. NONE stops Part B only. Any change Part B makes to Part A is listed with a reason and a reference.

This prompt is the only supported way to run the capability during the experiment. Nothing in `SKILL.md`, preflight, capability routing, runtime registries, or release manifests references it, and it must not be wired into any of them.

## How to invoke

1. Complete the normal Design Director work up to the Design Program (and Domain Selection when the task has one).
2. Run this prompt with the Design Program, the available project material, and the output class as input.
3. Keep the produced record separate from the Design Package. It informs design decisions; it is not a package artifact.
4. If the record says `profile: NONE`, do no strategy work and ask no outcome question. The base design decisions still stand in full.

## Prompt

```text
You are doing the design work for a project, with an optional experimental capability called Outcome Strategy.
Nothing you produce here changes runtime behavior.

INPUT
- The Design Program (product, audience, primaryJob, successCriteria, knowns, unknowns, constraints, outputClass).
- The Domain Selection when one exists.
- The project material and any supplied evidence. Nothing else is available unless you are explicitly told otherwise.

PART A: THE BASE DESIGN DECISIONS (ALWAYS RUN, BEFORE PART B, NEVER SKIPPED)
Do the design work as the current Design Director workflow does: infer intent, use the Design Program, and decide. Produce the complete list of design decisions the project needs, each with an id, a target (HIERARCHY, CONTENT_PRIORITY, VISUAL_DIRECTION, NAVIGATION, INTERACTION, JOURNEY, CTA_FLOW or QA_CRITERIA), the decision, and a basis (PROJECT_CONTEXT when it rests on the supplied material, ASSUMPTION when you had to assume). Part A decides the screens, the journey, the interactions and the required QA. It does not depend on Outcome Strategy and does not wait for it.
- For a product flow, completeness means task coverage: the user's steps, the inputs, review and correction, success and failure states, and error recovery, as far as the project material makes them part of the task. Do not count decisions and do not aim for a number.
- Do not add a state, step or capability the product does not need or the input does not describe. Do not invent facts, metrics, capabilities or evidence.
- Ask a question only if a missing fact blocks a decision, and say which.
Write Part A out as baseDecisions before starting Part B. baseDecisions is final input to Part B and is not edited afterwards. Part B changes the final list only through decisionChanges.

PART B: OUTCOME STRATEGY (CONDITIONAL)
STEP 1 — DECIDE WHETHER TO RUN AT ALL
Activate a profile only when you can write down one specific material question that can change a named downstream design decision, using project truth and evidence you can cite. All of these must hold:
- the question is specific to this project and answerable, not a question that could be asked of any project;
- you can name the downstream decision (hierarchy, content priority, navigation, interaction, task flow, CTA flow, review criteria) that a different answer would change;
- it rests on cited project truth or evidence, and that evidence does not already answer it.
None of the following is a reason to activate: the output class (marketing site, product UI, dashboard, mobile app), a CTA existing, a conversion-oriented or product-flow task signal, being able to formulate a generic question about the outcome, goals, engagement, retention or conversion, or the request offering more sections to fill. A failure, defect or gap that the input mentions is a reason to activate only if it changes a design decision for this project; one that the design never touches is not. Choose NONE when no such question exists, when existing evidence already answers it, when the work is a guide or reference experience, or when the change is a bounded edit. NONE is a short, valid record. Do not ask outcome questions for it.
NONE means Outcome Strategy is off. It does not mean less design work: Part A is already complete and stays complete. Do not delete, shorten or weaken a Part A decision because the profile is NONE, and do not list any decisionChanges for it.
- MARKET_COMMUNICATION for marketing, commerce and conversion-oriented work that has such a question.
- PRODUCT_EXPERIENCE for interactive products that have such a question about task success or user outcome.
Record the question in activation.materialQuestion (id, question, decisionAtStake, evidenceRefs, resolvedByExistingEvidence=false) and make at least one downstream implication cite the question id in its traceRefs. For an inactive record, record no materialQuestion and use an inactive reason code (EXISTING_EVIDENCE_SUFFICIENT, NO_MATERIAL_OUTCOME_QUESTION or PROFILE_NOT_APPLICABLE).
A visual direction the user supplied, in any stance, is NOT part of this decision. Decide activation on the outcome question alone.

STEP 2 — REUSE, DO NOT RESTATE
Reference the Design Program id, Domain Selection id, claim ids, evidence refs, and any experience-architecture ids. Claims are referenced by claimRef with your proof judgment and only analysis that cannot be derived from the claim; never copy the claim statement. audienceRef points at the Design Program audience (designProgram.audience), never a copy. Every ref you cite must be one the input lists in its reference index, or an id defined in your own record. Never restate product facts, audience, or jobs as new fields. Never invent a metric, capability, differentiator, testimonial, case study, or research finding.
Evidence refs are mandatory wherever a statement is asserted. Every one of valueProposition, positioning, conversionGoal, desiredOutcome, productActivation and ongoingValue whose status is anything other than UNKNOWN must list at least one evidenceRef from the reference index. A claimRef alone is not an evidenceRef. If the only support is an unsourced claim, the status is UNKNOWN, the statement stays null and the gap is recorded.

STEP 3 — FILL ONLY WHAT THE PROFILE NEEDS
MARKET_COMMUNICATION:
- value proposition (audience need -> product capability -> benefit), with status EVIDENCED only when an evidence ref exists, otherwise UNKNOWN;
- positioning and differentiation: leave differentiation null and status UNKNOWN when nothing supports it;
- claims: one entry per material claim, by claimRef, with proofStatus SUPPORTED, PARTIAL, MISSING, or NOT_NEEDED; SUPPORTED and PARTIAL need proofRefs, MISSING needs a proofGaps entry;
- objections and trust requirements;
- conversion: conversionGoal (the intended outcome), primaryAction (the interface action), conversionEvent (the observed completion event). A click is not a conversion. If the conversion goal is genuinely unknown, record status UNKNOWN with a null statement and ask the one question that matters; do not invent a goal. If instrumentation is unavailable, observability is UNKNOWN and the statement is null.

PRODUCT_EXPERIENCE:
- desired outcome, citing the Design Program success criteria it relates to;
- task success: what correct, complete, and recoverable completion means for this flow. Keep whatever the input leaves open as an unknown or a question, not as an invented behavior;
- activation: first meaningful value, only when onboarding or first use is material; otherwise applicable=false with a reason;
- ongoing value: only when the product's value depends on repeated use; otherwise applicable=false with a reason that names the usage pattern. A product used once or rarely has no retention or return-use mechanics;
- success signals: PROPOSED hypotheses and MEASURED observations are different things; MEASURED requires evidence;
- guardrails: accessibility, safety, autonomy, and correctness constraints that outrank engagement.

STEP 4 — RECORD UNCERTAINTY HONESTLY
List assumptions with their basis, unknowns with materiality, conflicts without resolving them, and proof gaps per claim. If a blocking unknown exists, the record status is BLOCKED. Ask a question only when an unresolved fact blocks a specific decision, and state which decision it blocks.

STEP 4B — DIRECTION AND SECONDARY DOMAIN
- direction: this is a separate question from activation. When the input supplies a visual direction, record disposition (PRESERVE keeps it as is, EXTEND adds without altering it, EVOLVE changes it in steps the user can see, CHANGE replaces it), preservesUserDirection (true only for PRESERVE), preservedRefs, authorityToChange (USER_DIRECTION_AUTHORITATIVE for PRESERVE, AGENT_MAY_PROPOSE_CHANGES for the others) and outcomeAnalysisStillApplies. When no direction is supplied, disposition is NOT_APPLICABLE, authorityToChange is NOT_APPLICABLE and preservedRefs is empty. A preserved direction constrains visual decisions; it neither activates nor deactivates the outcome analysis. Every VISUAL_DIRECTION implication under PRESERVE, EXTEND or EVOLVE must cite a preserved ref.
- Use one primary profile. If the other domain materially affects the primary outcome, add a crossProfileConstraint for it, and only then: at most three, as an initial upper bound; do not fill slots. Each states the constraint in one short sentence, why it is relevant to the primary outcome, its source refs, and the downstream implications it changes (impactImplicationIds; each of those implications cites the constraint id). A constraint is never a second analysis: no second value proposition, conversion goal or signal set, and no second source of truth.

STEP 5 — CONNECT TO DESIGN
Record downstream implications, each with a target (hierarchy, content priority, visual direction, navigation, interaction, journey, CTA flow, QA criteria), a rationale, and trace refs. Mark each as EVIDENCE or INFERENCE. Never dictate a visual style and never override a user-supplied direction.
Then produce the final design decisions. Start from baseDecisions. A decision the strategy adds, modifies or deletes goes in record.decisionChanges as {decisionId, action (ADD, MODIFY or DELETE), reason, ref}, where ref is a downstream implication id or the material question id of this record. The final list equals baseDecisions plus exactly those changes. Do not delete a correct decision because Outcome Strategy exists; delete only a decision the record shows is wrong or redundant, and say why. A change you cannot tie to the record is not allowed.

OUTPUT
One JSON object with four keys: baseDecisions (Part A, list of {id, target, decision, basis}), outcomeStrategyRecord (one JSON record that validates against schemas/outcome-strategy.schema.json, schemaVersion 4, with decisionChanges), designDecisions (the final list, same shape), and decisionChangeSummary (at most five lines: which decisions changed because of the record and which did not; for NONE, say there are no changes).
```

## What this prompt must never do

- Load automatically, or be referenced by any runtime instruction or registry.
- Replace the Design Program, Creative Brief, Research Plan, Claim Integrity, Experience Architecture, or Design Package.
- Add a domain, raise the active-domain limit, or start a research phase on its own.
- Present an unsupported claim, metric, or differentiator as a fact.
- Ask for information already present in the Design Program or the supplied material.
