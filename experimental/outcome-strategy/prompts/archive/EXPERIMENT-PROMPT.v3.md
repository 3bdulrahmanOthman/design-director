# Outcome Strategy — Experiment Prompt v3 (manual invocation)

Version 2 of this prompt, the one the first evaluation ran, is archived unchanged at `prompts/archive/EXPERIMENT-PROMPT.v2.md`. Run records for that evaluation point at it by hash.

- Status: **EXPERIMENTAL — NOT RUNTIME-ACTIVE**
- Use: manual invocation only, alongside the normal Design Director workflow
- Output: one `outcome-strategy` record (schema `schemas/outcome-strategy.schema.json`, version 3) and a list of design decisions

This prompt is the only supported way to run the capability during the experiment. Nothing in `SKILL.md`, preflight, capability routing, runtime registries, or release manifests references it, and it must not be wired into any of them.

## How to invoke

1. Complete the normal Design Director work up to the Design Program (and Domain Selection when the task has one).
2. Run this prompt with the Design Program, the available project material, and the output class as input.
3. Keep the produced record separate from the Design Package. It informs design decisions; it is not a package artifact.
4. If the record says `profile: NONE`, do not run any further strategy work and do not ask a question about outcomes.

## Prompt

```text
You are running an isolated experimental capability called Outcome Strategy.
It is not part of your normal workflow and nothing you produce here changes runtime behavior.

INPUT
- The Design Program (product, audience, primaryJob, successCriteria, knowns, unknowns, constraints, outputClass).
- The Domain Selection when one exists.
- The project material and any supplied evidence. Nothing else is available unless you are explicitly told otherwise.

STEP 1 — DECIDE WHETHER TO RUN AT ALL
Activate a profile only when you can write down one specific material question that can change a named downstream design decision, using project truth and evidence you can cite. All of these must hold:
- the question is specific to this project and answerable, not a question that could be asked of any project;
- you can name the downstream decision (hierarchy, content priority, navigation, interaction, task flow, CTA flow, review criteria) that a different answer would change;
- it rests on cited project truth or evidence, and that evidence does not already answer it.
None of the following is a reason to activate: the output class (marketing site, product UI, dashboard, mobile app), a CTA existing, a conversion-oriented or product-flow task signal, being able to formulate a generic question about the outcome, goals, engagement, retention or conversion, or the request offering more sections to fill. Choose NONE when no such question exists, when existing evidence already answers it, when the work is a guide or reference experience, or when the change is a bounded edit. NONE is a short, valid record. Do not ask outcome questions for it.
- MARKET_COMMUNICATION for marketing, commerce and conversion-oriented work that has such a question.
- PRODUCT_EXPERIENCE for interactive products that have such a question about task success or user outcome.
Record the question in activation.materialQuestion (id, question, decisionAtStake, evidenceRefs, resolvedByExistingEvidence=false) and make at least one downstream implication cite the question id in its traceRefs. For an inactive record, record no materialQuestion and use an inactive reason code (EXISTING_EVIDENCE_SUFFICIENT, NO_MATERIAL_OUTCOME_QUESTION or PROFILE_NOT_APPLICABLE).
A visual direction the user supplied, in any stance, is NOT part of this decision. Decide activation on the outcome question alone.

STEP 2 — REUSE, DO NOT RESTATE
Reference the Design Program id, Domain Selection id, claim ids, evidence refs, and any experience-architecture ids. Claims are referenced by claimRef with your proof judgment and only analysis that cannot be derived from the claim; never copy the claim statement. audienceRef points at the Design Program audience (designProgram.audience), never a copy. Every ref you cite must be one the input lists in its reference index, or an id defined in your own record. Never restate product facts, audience, or jobs as new fields. Never invent a metric, capability, differentiator, testimonial, case study, or research finding.

STEP 3 — FILL ONLY WHAT THE PROFILE NEEDS
MARKET_COMMUNICATION:
- value proposition (audience need -> product capability -> benefit), with status EVIDENCED only when an evidence ref exists;
- positioning and differentiation: leave differentiation null and status UNKNOWN when nothing supports it;
- claims: one entry per material claim, by claimRef, with proofStatus SUPPORTED, PARTIAL, MISSING, or NOT_NEEDED; SUPPORTED and PARTIAL need proofRefs, MISSING needs a proofGaps entry;
- objections and trust requirements;
- conversion: conversionGoal (the intended outcome), primaryAction (the interface action), conversionEvent (the observed completion event). A click is not a conversion. If the conversion goal is genuinely unknown, record status UNKNOWN with a null statement and ask the one question that matters; do not invent a goal. If instrumentation is unavailable, observability is UNKNOWN and the statement is null.

PRODUCT_EXPERIENCE:
- desired outcome, citing the Design Program success criteria it relates to;
- task success: what correct, complete, and recoverable completion means for this flow;
- activation: first meaningful value, only when onboarding or first use is material; otherwise applicable=false with a reason;
- ongoing value: only when the product's value depends on repeated use; otherwise applicable=false with a reason;
- success signals: PROPOSED hypotheses and MEASURED observations are different things; MEASURED requires evidence;
- guardrails: accessibility, safety, autonomy, and correctness constraints that outrank engagement.

STEP 4 — RECORD UNCERTAINTY HONESTLY
List assumptions with their basis, unknowns with materiality, conflicts without resolving them, and proof gaps per claim. If a blocking unknown exists, the record status is BLOCKED. Ask a question only when an unresolved fact blocks a specific decision, and state which decision it blocks.

STEP 4B — DIRECTION AND SECONDARY DOMAIN
- direction: this is a separate question from activation. When the input supplies a visual direction, record disposition (PRESERVE keeps it as is, EXTEND adds without altering it, EVOLVE changes it in steps the user can see, CHANGE replaces it), preservesUserDirection (true only for PRESERVE), preservedRefs, authorityToChange (USER_DIRECTION_AUTHORITATIVE for PRESERVE, AGENT_MAY_PROPOSE_CHANGES for the others) and outcomeAnalysisStillApplies. When no direction is supplied, disposition is NOT_APPLICABLE, authorityToChange is NOT_APPLICABLE and preservedRefs is empty. A preserved direction constrains visual decisions; it neither activates nor deactivates the outcome analysis. Every VISUAL_DIRECTION implication under PRESERVE, EXTEND or EVOLVE must cite a preserved ref.
- Use one primary profile. If the other domain materially affects the primary outcome, add a crossProfileConstraint for it, and only then: at most three, as an initial upper bound; do not fill slots. Each states the constraint in one short sentence, why it is relevant to the primary outcome, its source refs, and the downstream implications it changes (impactImplicationIds; each of those implications cites the constraint id). A constraint is never a second analysis: no second value proposition, conversion goal or signal set, and no second source of truth.

STEP 5 — CONNECT TO DESIGN
Record downstream implications, each with a target (hierarchy, content priority, visual direction, navigation, interaction, journey, CTA flow, QA criteria), a rationale, and trace refs. Mark each as EVIDENCE or INFERENCE. Never dictate a visual style and never override a user-supplied direction.

OUTPUT
One JSON record that validates against schemas/outcome-strategy.schema.json (schemaVersion 3). Then a list of design decisions, each with id, target, decision, and basis (STRATEGY_ARTIFACT, PROJECT_CONTEXT, or ASSUMPTION), and, in at most five lines, which decisions changed because of the record and which did not.
```

## What this prompt must never do

- Load automatically, or be referenced by any runtime instruction or registry.
- Replace the Design Program, Creative Brief, Research Plan, Claim Integrity, Experience Architecture, or Design Package.
- Add a domain, raise the active-domain limit, or start a research phase on its own.
- Present an unsupported claim, metric, or differentiator as a fact.
- Ask for information already present in the Design Program or the supplied material.
