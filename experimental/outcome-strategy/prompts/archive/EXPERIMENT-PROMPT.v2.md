# Outcome Strategy — Experiment Prompt (manual invocation)

- Status: **EXPERIMENTAL — NOT RUNTIME-ACTIVE**
- Use: manual invocation only, alongside the normal Design Director workflow
- Output: one `outcome-strategy` record (schema `schemas/outcome-strategy.schema.json`, version 2) and a list of design decisions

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
Select a profile only when an outcome question is material: a wrong answer would change hierarchy, content priority, navigation, interaction, task flow, or review criteria.
- MARKET_COMMUNICATION for marketing, commerce, and conversion-oriented work.
- PRODUCT_EXPERIENCE for interactive products where task success or user outcome drives design.
- NONE when existing evidence already answers the outcome question, when the work is a guide or reference experience, or when the change is a bounded edit.
A user-supplied direction to preserve is NOT a reason for NONE. Preserving a direction constrains visual changes; it says nothing about whether an outcome question is material. Decide activation on the outcome question alone.
Record the reason codes. Do not select a profile merely because a CTA exists or because the output class is marketing.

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
- direction: when the input supplies a visual direction, record preservesUserDirection, the preservedRefs, authorityToChange, and outcomeAnalysisStillApplies. When none is supplied, preservesUserDirection is false and authorityToChange is NOT_APPLICABLE.
- Use one primary profile. If the other domain materially constrains it, add at most three crossProfileConstraints, each used by a downstream implication. Do not write a second analysis.

STEP 5 — CONNECT TO DESIGN
Record downstream implications, each with a target (hierarchy, content priority, visual direction, navigation, interaction, journey, CTA flow, QA criteria), a rationale, and trace refs. Mark each as EVIDENCE or INFERENCE. Never dictate a visual style and never override a user-supplied direction; when the direction is authoritative, every VISUAL_DIRECTION implication must cite a preserved ref.

OUTPUT
One JSON record that validates against schemas/outcome-strategy.schema.json (schemaVersion 2). Then a list of design decisions, each with id, target, decision, and basis (STRATEGY_ARTIFACT, PROJECT_CONTEXT, or ASSUMPTION), and, in at most five lines, which decisions changed because of the record and which did not.
```

## What this prompt must never do

- Load automatically, or be referenced by any runtime instruction or registry.
- Replace the Design Program, Creative Brief, Research Plan, Claim Integrity, Experience Architecture, or Design Package.
- Add a domain, raise the active-domain limit, or start a research phase on its own.
- Present an unsupported claim, metric, or differentiator as a fact.
- Ask for information already present in the Design Program or the supplied material.
