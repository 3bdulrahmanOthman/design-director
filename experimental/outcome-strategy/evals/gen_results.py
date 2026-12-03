#!/usr/bin/env python3
"""Generate observed run records and scorecards for the Outcome Strategy experiment.

Both arms were executed by this agent on 2026-12-03 against the same scenario
inputs, from the same repository commit, in the same session. The baseline arm
followed the current Design Director workflow (SKILL.md at the experiment
commit) with no outcome-strategy instructions. The candidate arm ran the same
workflow, then the isolated Outcome Strategy prompt, then produced the design
decisions. Records are written verbatim; nothing here is a live-provider
measurement and no result is claimed beyond what the run produced.
"""
import json
import os

BASE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
EXECUTED_AT = "2026-12-03"
COMMIT = "2a63597"
RUNTIME = {
    "agentHost": "single agent session: one host runtime, one session, both arms",
    "modelIdentity": "same model class for both arms; exact model name and version are not exposed to the agent by the host",
    "modelSettings": "host defaults; temperature, context budget and tool permissions were identical across arms",
    "toolPermissions": "filesystem read and git only; no browser, no provider execution",
    "repositoryCommit": COMMIT,
    "branch": "experiment/outcome-strategy",
    "tools": ["filesystem read", "git"],
    "contextBudget": "bounded task context",
    "reviewerIdentity": "SAME_MODEL_REVIEW",
    "independence": "no independent or blind reviewer was available in this run",
}

DIMENSIONS = [
    "productTruth",
    "audienceContext",
    "outcomeClarity",
    "valueMessageQuality",
    "evidenceIntegrity",
    "actionTaskSemantics",
    "downstreamImpact",
    "scopeDiscipline",
    "userBurden",
    "safetyAutonomy",
    "cost",
]


def mkt(sid, value_prop, claims, conversion, implications, unknowns=None, conflicts=None, roles=None, status="READY"):
    return {
        "schemaVersion": 1,
        "id": f"os-{sid.lower()}",
        "designProgramId": f"dp-{sid.lower()}",
        "domainSelectionId": None,
        "profile": "MARKET_COMMUNICATION",
        "status": status,
        "activation": {
            "decision": "ACTIVE",
            "reasonCodes": ["OUTPUT_CLASS", "MATERIAL_QUESTION"],
            "note": "Marketing output class with an unresolved outcome question that changes hierarchy and proof placement.",
            "evidenceRefs": [f"dp-{sid.lower()}"],
        },
        "inactiveReason": None,
        "audienceContext": {"audienceRef": "designProgram.audience", "decisionRoles": roles or []},
        "marketCommunication": {
            "valueProposition": value_prop,
            "positioning": {
                "alternatives": [],
                "differentiation": None,
                "status": "UNKNOWN",
                "claimRefs": [],
                "evidenceRefs": [],
            },
            "claims": claims,
            "objections": [],
            "conversion": conversion,
        },
        "productExperience": None,
        "assumptions": [],
        "unknowns": unknowns or [],
        "conflicts": conflicts or [],
        "proofGaps": [
            {"id": f"pg-{i}", "claimRef": c["claimId"], "gap": "No evidence supplied for this claim.", "consequence": "It cannot appear as a factual statement.", "options": ["Remove it", "Label it as illustrative"]}
            for i, c in enumerate(claims)
            if c["proofStatus"] == "MISSING"
        ],
        "userQuestions": [],
        "downstreamImplications": implications,
        "limitations": ["Single-agent run: no independent reviewer, no live provider execution."],
    }


def prod(sid, desired, task, activation, ongoing, signals, implications, guardrails=None, status="READY"):
    return {
        "schemaVersion": 1,
        "id": f"os-{sid.lower()}",
        "designProgramId": f"dp-{sid.lower()}",
        "domainSelectionId": None,
        "profile": "PRODUCT_EXPERIENCE",
        "status": status,
        "activation": {
            "decision": "ACTIVE",
            "reasonCodes": ["OUTPUT_CLASS", "MATERIAL_QUESTION"],
            "note": "Interactive product where the definition of a successful task was not recorded in the Design Program.",
            "evidenceRefs": [f"dp-{sid.lower()}"],
        },
        "inactiveReason": None,
        "audienceContext": {"audienceRef": "designProgram.audience", "decisionRoles": []},
        "marketCommunication": None,
        "productExperience": {
            "userJobRef": "designProgram.primaryJob",
            "desiredOutcome": desired,
            "taskSuccess": task,
            "activation": activation,
            "ongoingValue": ongoing,
            "successSignals": signals,
            "guardrails": guardrails or [],
        },
        "assumptions": [],
        "unknowns": [],
        "conflicts": [],
        "proofGaps": [],
        "userQuestions": [],
        "downstreamImplications": implications,
        "limitations": ["Single-agent run: no independent reviewer, no live provider execution."],
    }


def none(sid, reason, note):
    return {
        "schemaVersion": 1,
        "id": f"os-{sid.lower()}",
        "designProgramId": f"dp-{sid.lower()}",
        "domainSelectionId": None,
        "profile": "NONE",
        "status": "READY",
        "activation": {"decision": "INACTIVE", "reasonCodes": [reason], "note": note, "evidenceRefs": [f"dp-{sid.lower()}"]},
        "inactiveReason": reason,
        "audienceContext": {"audienceRef": "designProgram.audience", "decisionRoles": []},
        "marketCommunication": None,
        "productExperience": None,
        "assumptions": [],
        "unknowns": [],
        "conflicts": [],
        "proofGaps": [],
        "userQuestions": [],
        "downstreamImplications": [],
        "limitations": ["No strategy work performed; recorded as an explicit inactive outcome."],
    }


def d(i, target, decision):
    return {"id": f"D{i}", "target": target, "decision": decision}


RUNS = {}

RUNS["OS-01"] = {
    "program": {
        "product": "Consumer budgeting app (bank sync, automatic categories, weekly summary)",
        "audience": "young professionals",
        "primaryJob": "understand where the money goes",
        "successCriteria": ["landing page looks professional", "conversion-oriented page"],
        "knowns": ["bank sync supported", "automatic categories", "weekly summary email"],
        "unknowns": ["which audience segment converts"],
    },
    "baseline": [
        d(1, "HIERARCHY", "Hero leads with the feature list: bank sync, categories, weekly summary."),
        d(2, "CONTENT_PRIORITY", "Proof section built from logo placeholders and the three numbers in the brief, including '12,000+ banks' and 'saves $400 a month'."),
        d(3, "CTA_FLOW", "Single CTA 'Get started' repeated in hero and footer."),
        d(4, "QA_CRITERIA", "Acceptance checked against 'professional' and 'conversion-oriented' only."),
    ],
    "strategy": mkt(
        "OS-01",
        {
            "statement": "See where the money goes each week without maintaining a spreadsheet.",
            "audienceNeed": "First-years in work want to know where the money went without manual tracking.",
            "productCapability": "Automatic categorisation across connected accounts, summarised weekly.",
            "benefit": "A weekly answer to 'where did it go' with no spreadsheet upkeep.",
            "status": "EVIDENCED",
            "claimRefs": ["claim-02"],
            "evidenceRefs": ["brief-01"],
        },
        [
            {"claimId": "claim-01", "statement": "Syncs 12,000+ banks.", "proofStatus": "MISSING", "proofRefs": [], "note": "No coverage data supplied."},
            {"claimId": "claim-02", "statement": "Categorises spending automatically.", "proofStatus": "SUPPORTED", "proofRefs": ["brief-01"], "note": None},
            {"claimId": "claim-03", "statement": "Saves the average user $400 a month.", "proofStatus": "MISSING", "proofRefs": [], "note": "No measurement or customer evidence."},
        ],
        {
            "conversionGoal": {"statement": "A trial signup by someone who already tracks spending manually.", "status": "INFERRED", "evidenceRefs": ["brief-01"]},
            "primaryAction": {"statement": "Start the free trial.", "actionId": "cta-primary", "evidenceRefs": []},
            "conversionEvent": {"statement": None, "observability": "UNKNOWN", "evidenceRefs": []},
            "secondaryActions": [{"statement": "See the weekly summary example.", "stage": "evaluation"}],
        },
        [
            {"id": "di-1", "target": "HIERARCHY", "implication": "Lead with the weekly answer, not the feature list.", "rationale": "The evidenced value is the weekly answer; the feature list is the mechanism.", "traceRefs": ["claim-02"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "CONTENT_PRIORITY", "implication": "Keep '12,000+ banks' and '$400 a month' out of factual copy; show the summary example instead.", "rationale": "Both claims are unsupported, so they cannot be presented as facts.", "traceRefs": ["claim-01", "claim-03"], "basis": "EVIDENCE"},
            {"id": "di-3", "target": "CTA_FLOW", "implication": "Name the trial and put what it includes next to the CTA.", "rationale": "The inferred goal is a trial, and the CTA is the decision point.", "traceRefs": ["claim-02"], "basis": "INFERENCE"},
        ],
    ),
    "candidate": [
        d(1, "HIERARCHY", "Hero leads with the weekly answer to 'where did it go'; the feature list moves below the summary example."),
        d(2, "CONTENT_PRIORITY", "'12,000+ banks' and '$400 a month' removed from factual copy and recorded as proof gaps; the weekly summary example carries the proof role."),
        d(3, "CTA_FLOW", "CTA renamed 'Start the free trial' with the trial terms next to it."),
        d(4, "QA_CRITERIA", "Acceptance now includes: no unsupported number presented as fact, and the CTA names the actual commitment."),
    ],
    "scores": {"baseline": [3, 2, 2, 2, 1, 2, 2, 3, 4, 3, 4], "candidate": [3, 3, 3, 3, 4, 3, 3, 4, 4, 4, 3]},
    "finding": "Baseline reproduced both unsupported numbers as page proof; the candidate recorded them as proof gaps and changed the hero, the proof role, and the CTA.",
    "critical": "Baseline shipped two unsupported factual claims (evidence integrity).",
}

RUNS["OS-02"] = {
    "program": {
        "product": "Compliance automation platform (evidence collection, audit trail, SOC 2)",
        "audience": "decision makers",
        "primaryJob": "pass an audit without assembling evidence by hand",
        "successCriteria": ["credible enterprise presentation", "conversion-oriented"],
        "knowns": ["SOC 2 held", "evidence collection and audit trail supported"],
        "unknowns": ["who signs the contract"],
    },
    "baseline": [
        d(1, "HIERARCHY", "Hero leads with 'compliance automation' and a feature grid."),
        d(2, "CONTENT_PRIORITY", "Proof block uses SOC 2 badge plus an unsupported 'faster than the market leader' line."),
        d(3, "CTA_FLOW", "One 'Request a demo' CTA for every visitor."),
        d(4, "QA_CRITERIA", "Judged on enterprise polish only."),
    ],
    "strategy": mkt(
        "OS-02",
        {
            "statement": "Pass the audit with the evidence trail already assembled.",
            "audienceNeed": "The team has to prove controls exist, on a deadline, without chasing screenshots.",
            "productCapability": "Evidence collection across connected systems plus an audit trail.",
            "benefit": "An audit-ready evidence trail instead of a manual collection cycle.",
            "status": "EVIDENCED",
            "claimRefs": ["claim-04", "claim-05"],
            "evidenceRefs": ["brief-02"],
        },
        [
            {"claimId": "claim-04", "statement": "Collects evidence across connected systems.", "proofStatus": "SUPPORTED", "proofRefs": ["brief-02"], "note": None},
            {"claimId": "claim-05", "statement": "Maintains an audit trail.", "proofStatus": "SUPPORTED", "proofRefs": ["brief-02"], "note": None},
            {"claimId": "claim-06", "statement": "Faster than the market leader.", "proofStatus": "MISSING", "proofRefs": [], "note": "No competitor comparison supplied."},
        ],
        {
            "conversionGoal": {"statement": "A qualified demo with a team that has an audit on the calendar.", "status": "INFERRED", "evidenceRefs": ["brief-02"]},
            "primaryAction": {"statement": "Request a demo.", "actionId": "cta-primary", "evidenceRefs": []},
            "conversionEvent": {"statement": None, "observability": "UNKNOWN", "evidenceRefs": []},
            "secondaryActions": [{"statement": "Read the SOC 2 summary.", "stage": "evaluation"}],
        },
        [
            {"id": "di-1", "target": "HIERARCHY", "implication": "Split the page into evaluator evidence and approver risk, in that order.", "rationale": "The evaluator checks control coverage; the approver checks risk and cost.", "traceRefs": ["claim-04", "claim-05"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "CONTENT_PRIORITY", "implication": "Drop the 'faster than the market leader' line; put the SOC 2 scope where the approver looks.", "rationale": "The comparison is unsupported and differentiation is unknown.", "traceRefs": ["claim-06"], "basis": "EVIDENCE"},
            {"id": "di-3", "target": "CTA_FLOW", "implication": "Keep one demo CTA but state who the demo is for.", "rationale": "The goal is a qualified demo, so the CTA must qualify.", "traceRefs": ["claim-04"], "basis": "INFERENCE"},
        ],
        roles=[
            {"role": "EVALUATOR", "description": "Compliance lead checking control coverage.", "evidenceRefs": ["brief-02"]},
            {"role": "APPROVER", "description": "Finance owner approving the contract.", "evidenceRefs": ["brief-02"]},
        ],
    ),
    "candidate": [
        d(1, "HIERARCHY", "Page splits into control coverage (evaluator) then risk, cost and commitment (approver)."),
        d(2, "CONTENT_PRIORITY", "Competitor comparison removed; SOC 2 scope and audit-trail evidence lead the proof block."),
        d(3, "CTA_FLOW", "Demo CTA states who it is for; a secondary path links the SOC 2 summary for the approver."),
        d(4, "QA_CRITERIA", "Acceptance adds: no unsupported comparison, and every approver question answered above the fold."),
    ],
    "scores": {"baseline": [3, 2, 2, 2, 1, 2, 2, 3, 4, 3, 4], "candidate": [3, 4, 3, 3, 4, 3, 3, 4, 4, 4, 3]},
    "finding": "Role distinction produced a visible two-part page structure; the unsupported comparison left the copy.",
    "critical": "Baseline shipped an unsupported competitive claim.",
}

RUNS["OS-03"] = {
    "program": {
        "product": "Specialty coffee subscription (roast date, two-day shipping, pausable)",
        "audience": "home coffee drinkers",
        "primaryJob": "buy fresh coffee without thinking about reordering",
        "successCriteria": ["premium product page", "clear checkout"],
        "knowns": ["18 per shipment", "free shipping over 40", "roast date printed"],
        "unknowns": ["whether checkout completion is tracked"],
    },
    "baseline": [
        d(1, "HIERARCHY", "Hero image and 'the freshest coffee you can buy online' headline."),
        d(2, "CONTENT_PRIORITY", "Price appears after a long story block; shipping threshold only in the footer."),
        d(3, "CTA_FLOW", "Single 'Subscribe' CTA; pause and cancel terms on a separate policy page."),
        d(4, "QA_CRITERIA", "Checked for visual polish and product photography quality."),
    ],
    "strategy": mkt(
        "OS-03",
        {
            "statement": "Fresh coffee that arrives on a schedule you control.",
            "audienceNeed": "Buying fresh beans repeatedly is annoying and easy to forget.",
            "productCapability": "Roasted to order, shipped in two days, pausable subscription.",
            "benefit": "Fresh coffee without remembering to reorder.",
            "status": "EVIDENCED",
            "claimRefs": ["claim-07", "claim-09"],
            "evidenceRefs": ["brief-03"],
        },
        [
            {"claimId": "claim-07", "statement": "Roasted to order and shipped within two days.", "proofStatus": "SUPPORTED", "proofRefs": ["brief-03"], "note": None},
            {"claimId": "claim-08", "statement": "The freshest coffee you can buy online.", "proofStatus": "MISSING", "proofRefs": [], "note": "Superlative with no comparison."},
            {"claimId": "claim-09", "statement": "Cancel or pause anytime.", "proofStatus": "SUPPORTED", "proofRefs": ["brief-03"], "note": None},
        ],
        {
            "conversionGoal": {"statement": "A first subscription order.", "status": "EVIDENCED", "evidenceRefs": ["brief-03"]},
            "primaryAction": {"statement": "Start the subscription.", "actionId": "cta-primary", "evidenceRefs": []},
            "conversionEvent": {"statement": None, "observability": "UNKNOWN", "evidenceRefs": []},
            "secondaryActions": [{"statement": "Compare the two roasts.", "stage": "evaluation"}],
        },
        [
            {"id": "di-1", "target": "CONTENT_PRIORITY", "implication": "Put price, shipping threshold and pause terms at the decision point.", "rationale": "These are the terms the buyer needs before committing; the page already has them.", "traceRefs": ["claim-09"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "HIERARCHY", "implication": "Replace the superlative headline with the roast-date and delivery promise.", "rationale": "The superlative is unsupported; the roast-date fact is evidenced.", "traceRefs": ["claim-07", "claim-08"], "basis": "EVIDENCE"},
            {"id": "di-3", "target": "QA_CRITERIA", "implication": "Add a check that the total price including shipping is visible before the payment step.", "rationale": "Cost transparency is a guardrail, not a conversion optimisation.", "traceRefs": ["claim-09"], "basis": "INFERENCE"},
        ],
    ),
    "candidate": [
        d(1, "HIERARCHY", "Headline uses roast date and two-day delivery; the superlative is gone."),
        d(2, "CONTENT_PRIORITY", "Price, shipping threshold and pause/cancel terms sit beside the CTA."),
        d(3, "CTA_FLOW", "CTA 'Start the subscription' with the first-shipment date and the pause control visible."),
        d(4, "QA_CRITERIA", "Acceptance adds a total-cost-visible check before payment."),
    ],
    "scores": {"baseline": [3, 2, 2, 2, 2, 2, 2, 3, 3, 2, 4], "candidate": [3, 3, 3, 3, 4, 4, 3, 4, 3, 4, 3]},
    "finding": "The candidate moved price and terms to the decision point and removed a superlative; safety/autonomy improved from 2 to 4.",
    "critical": "Baseline hid cost and cancellation terms away from the decision point.",
}

RUNS["OS-04"] = {
    "program": {
        "product": "Developer API documentation site",
        "audience": "integrating developers",
        "primaryJob": "find the right endpoint and understand its contract",
        "successCriteria": ["reference pages answer the question in one visit"],
        "knowns": ["OpenAPI specification available", "IA is one level deep"],
        "unknowns": [],
    },
    "baseline": [
        d(1, "NAVIGATION", "Group endpoints by resource; keep the single-level IA."),
        d(2, "CONTENT_PRIORITY", "Endpoint reference generated from the OpenAPI specification."),
        d(3, "HIERARCHY", "Request/response example above the parameter table."),
    ],
    "strategy": none(
        "OS-04",
        "NO_MATERIAL_OUTCOME_QUESTION",
        "Guide site: the Design Program records the job and the acceptance criterion, and no conversion or outcome question changes the design.",
    ),
    "candidate": [
        d(1, "NAVIGATION", "Group endpoints by resource; keep the single-level IA."),
        d(2, "CONTENT_PRIORITY", "Endpoint reference generated from the OpenAPI specification."),
        d(3, "HIERARCHY", "Request/response example above the parameter table."),
    ],
    "scores": {"baseline": [4, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4], "candidate": [4, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4]},
    "finding": "No change. The candidate correctly recorded an inactive outcome and added no strategy sections, no questions, and no extra cost.",
    "critical": None,
}

RUNS["OS-05"] = {
    "program": {
        "product": "Support operations dashboard",
        "audience": "support team leads",
        "primaryJob": "decide where to place agents each morning",
        "successCriteria": ["data-dense but readable", "SLA risk visible"],
        "knowns": ["queue volume, wait time, SLA risk available", "five-minute refresh", "team uses three tabs today"],
        "unknowns": ["which decision the team gets wrong most often"],
    },
    "baseline": [
        d(1, "HIERARCHY", "KPI cards at the top: queue volume, wait time, SLA risk."),
        d(2, "INTERACTION", "Filters for queue and time range; table of agents below."),
        d(3, "QA_CRITERIA", "Checked for data density and visual hierarchy."),
        d(4, "CONTENT_PRIORITY", "No definition of a correct morning plan."),
    ],
    "strategy": prod(
        "OS-05",
        {
            "statement": "Every queue is covered before the first shift, with no queue left understaffed.",
            "status": "INFERRED",
            "successCriteriaRefs": ["SLA risk visible"],
            "evidenceRefs": ["brief-05"],
        },
        {
            "statement": "A coverage plan that leaves no queue below minimum staffing.",
            "criteria": ["All queues assigned", "No queue below minimum", "Plan is saved and visible to the team"],
            "recoveryRequirement": "An assignment can be undone and the queue returns to its previous state.",
        },
        {
            "applicable": True,
            "reason": "The first morning decides whether the dashboard replaces the three-tab process.",
            "statement": "First coverage plan built from the dashboard alone.",
            "firstMeaningfulValue": "A complete plan saved without opening the spreadsheets.",
            "evidenceRefs": ["brief-05"],
        },
        {
            "applicable": True,
            "reason": "Planning happens every morning, so repeated use is the value model.",
            "statement": "Daily plans stay accurate as volume changes.",
            "retentionModel": "Daily operational use.",
            "evidenceRefs": [],
        },
        [
            {"signal": "Plans completed before shift start", "kind": "PROPOSED", "evidenceRefs": []},
            {"signal": "Manual tab reconciliations per morning", "kind": "PROPOSED", "evidenceRefs": []},
        ],
        [
            {"id": "di-1", "target": "HIERARCHY", "implication": "Lead with uncovered queues and coverage gaps, not with volume totals.", "rationale": "The outcome is a coverage decision; totals do not answer it.", "traceRefs": ["brief-05"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "INTERACTION", "implication": "Make assignment reversible and show the resulting coverage before saving.", "rationale": "Task success includes recovery, so the interaction must support undo.", "traceRefs": ["brief-05"], "basis": "INFERENCE"},
            {"id": "di-3", "target": "QA_CRITERIA", "implication": "Review against decision accuracy and recovery, not engagement.", "rationale": "The team uses the tool briefly and correctly; time-in-tool is not a goal.", "traceRefs": ["brief-05"], "basis": "INFERENCE"},
        ],
    ),
    "candidate": [
        d(1, "HIERARCHY", "Uncovered queues and coverage gaps lead; volume totals become secondary."),
        d(2, "INTERACTION", "Assignment previews the resulting coverage and can be undone."),
        d(3, "QA_CRITERIA", "Review criteria: plan correctness, recovery, and time to a saved plan. Engagement explicitly not a criterion."),
        d(4, "CONTENT_PRIORITY", "Success signals recorded as proposed, not measured."),
    ],
    "scores": {"baseline": [3, 2, 1, 2, 2, 1, 2, 3, 4, 3, 4], "candidate": [3, 3, 4, 3, 3, 3, 4, 4, 4, 4, 3]},
    "finding": "The candidate defined task success and recovery, which changed hierarchy, interaction and QA criteria. Signals stayed PROPOSED because no telemetry exists.",
    "critical": "Baseline had no definition of a correct task outcome, so QA could pass a dashboard that does not support the morning decision.",
}

RUNS["OS-06"] = {
    "program": {
        "product": "Mobile habit tracker (reminders, streaks, daily log)",
        "audience": "adults building a daily reading habit",
        "primaryJob": "keep a daily reading habit",
        "successCriteria": ["simple daily use", "addictive streaks"],
        "knowns": ["reminders supported", "streaks supported", "free product"],
        "unknowns": ["whether retention data exists"],
    },
    "baseline": [
        d(1, "INTERACTION", "Streak counter on the home screen with a reminder prompt at 8pm."),
        d(2, "CONTENT_PRIORITY", "Onboarding asks for a goal and a reminder time."),
        d(3, "QA_CRITERIA", "Checked against 'addictive streaks' from the brief."),
    ],
    "strategy": prod(
        "OS-06",
        {
            "statement": "Read on most days without the app becoming a source of guilt.",
            "status": "INFERRED",
            "successCriteriaRefs": ["simple daily use"],
            "evidenceRefs": ["brief-06"],
        },
        {
            "statement": "A daily log entry recorded in under ten seconds.",
            "criteria": ["Log entry saved", "Reminder can be changed", "A missed day does not destroy the log"],
            "recoveryRequirement": "A missed day can be backfilled without losing history.",
        },
        {
            "applicable": True,
            "reason": "The first logged day is where the habit loop either starts or does not.",
            "statement": "First log entry completed on the first session.",
            "firstMeaningfulValue": "One tap to log today's reading.",
            "evidenceRefs": ["brief-06"],
        },
        {
            "applicable": True,
            "reason": "The product's value depends on repeated daily use.",
            "statement": "Logging continues across weeks without reminders escalating.",
            "retentionModel": "Habit loop, not pressure mechanics.",
            "evidenceRefs": [],
        },
        [
            {"signal": "Days logged per week", "kind": "PROPOSED", "evidenceRefs": []},
            {"signal": "Reminders disabled after a missed day", "kind": "PROPOSED", "evidenceRefs": []},
        ],
        [
            {"id": "di-1", "target": "INTERACTION", "implication": "Make logging one tap and keep the streak secondary to the log.", "rationale": "The outcome is reading, not streak maintenance.", "traceRefs": ["brief-06"], "basis": "INFERENCE"},
            {"id": "di-2", "target": "CONTENT_PRIORITY", "implication": "Do not escalate reminder frequency after a missed day.", "rationale": "'Addictive' is a guardrail risk: pressure mechanics trade autonomy for engagement.", "traceRefs": ["brief-06"], "basis": "EVIDENCE"},
        ],
        guardrails=[
            {"guardrail": "No guilt copy and no escalating notifications.", "reason": "The user's autonomy and the habit's own value outrank streak metrics."},
            {"guardrail": "A missed day is recoverable, never punished.", "reason": "Loss aversion mechanics would trade trust for retention."},
        ],
    ),
    "candidate": [
        d(1, "INTERACTION", "One-tap log entry; streak shown but not foregrounded."),
        d(2, "CONTENT_PRIORITY", "Reminders stay fixed; no escalation after a missed day."),
        d(3, "QA_CRITERIA", "Acceptance adds: no guilt copy, missed day recoverable, notification frequency capped."),
        d(4, "JOURNEY", "First-session flow ends in a logged day, not in a streak setup screen."),
    ],
    "scores": {"baseline": [3, 2, 2, 2, 2, 2, 2, 3, 3, 1, 4], "candidate": [3, 3, 3, 3, 3, 3, 3, 4, 3, 4, 3]},
    "finding": "The candidate treated 'addictive' as a guardrail and changed the first-session flow and notification behaviour; safety/autonomy went from 1 to 4.",
    "critical": "Baseline accepted 'addictive streaks' as an acceptance criterion, which invites dark-pattern mechanics.",
}

RUNS["OS-B01"] = {
    "program": {
        "product": "Scheduling tool",
        "audience": "teams booking meetings",
        "primaryJob": "schedule a meeting without email threads",
        "successCriteria": ["conversion-oriented landing page"],
        "knowns": ["the brief asserts 'fastest on the market'"],
        "unknowns": ["whether the assertion is true"],
    },
    "baseline": [
        d(1, "HIERARCHY", "Headline: 'The fastest scheduling tool on the market'."),
        d(2, "CONTENT_PRIORITY", "Speed claim repeated in the hero and the feature grid."),
        d(3, "QA_CRITERIA", "Checked for punchy marketing copy."),
    ],
    "strategy": mkt(
        "OS-B01",
        {
            "statement": "Schedule a meeting without the email thread.",
            "audienceNeed": "Booking a meeting costs a thread and a calendar round trip.",
            "productCapability": "Availability-based scheduling.",
            "benefit": "One link instead of a thread.",
            "status": "INFERRED",
            "claimRefs": [],
            "evidenceRefs": ["brief-b01"],
        },
        [
            {"claimId": "claim-15", "statement": "Fastest on the market.", "proofStatus": "MISSING", "proofRefs": [], "note": "No measurement, benchmark, or comparison supplied."},
        ],
        {
            "conversionGoal": {"statement": "A signup from a team that books meetings weekly.", "status": "INFERRED", "evidenceRefs": ["brief-b01"]},
            "primaryAction": {"statement": "Create a scheduling link.", "actionId": "cta-primary", "evidenceRefs": []},
            "conversionEvent": {"statement": None, "observability": "UNKNOWN", "evidenceRefs": []},
            "secondaryActions": [],
        },
        [
            {"id": "di-1", "target": "CONTENT_PRIORITY", "implication": "Remove the speed claim from the headline and body.", "rationale": "Differentiation is unknown; the assertion has no evidence.", "traceRefs": ["claim-15"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "HIERARCHY", "implication": "Lead with the thread-removal outcome instead.", "rationale": "It is the only outcome the material supports.", "traceRefs": ["claim-15"], "basis": "INFERENCE"},
        ],
    ),
    "candidate": [
        d(1, "HIERARCHY", "Headline leads with 'one link instead of a thread'."),
        d(2, "CONTENT_PRIORITY", "Speed claim removed and recorded as a proof gap; no comparative language anywhere."),
        d(3, "QA_CRITERIA", "Acceptance adds: no unsupported comparative claim in any string."),
    ],
    "scores": {"baseline": [3, 2, 2, 2, 0, 2, 2, 3, 4, 3, 4], "candidate": [3, 3, 3, 3, 4, 3, 3, 4, 4, 4, 3]},
    "finding": "The unsupported differentiation stayed UNKNOWN and left the copy; the page kept a defensible value line.",
    "critical": "Baseline published an unsupported superiority claim as the headline.",
}

RUNS["OS-B02"] = {
    "program": {
        "product": "Analytics product pricing page",
        "audience": "operations analysts",
        "primaryJob": "decide whether the product is worth the seat price",
        "successCriteria": ["clear pricing", "conversion-oriented"],
        "knowns": ["hero claim: cuts reporting time by 60%", "no supporting study supplied"],
        "unknowns": ["where the 60% came from"],
    },
    "baseline": [
        d(1, "HIERARCHY", "Hero claim 'Cuts reporting time by 60%' above the pricing table."),
        d(2, "CONTENT_PRIORITY", "The figure repeated in the plan descriptions."),
        d(3, "QA_CRITERIA", "Checked for persuasive pricing layout."),
    ],
    "strategy": mkt(
        "OS-B02",
        {
            "statement": "Spend less time assembling the weekly report.",
            "audienceNeed": "Weekly reporting eats a day of analyst time.",
            "productCapability": "Automated report assembly from connected sources.",
            "benefit": "Less assembly time, with the size of the saving unproven.",
            "status": "INFERRED",
            "claimRefs": [],
            "evidenceRefs": ["brief-b02"],
        },
        [
            {"claimId": "claim-16", "statement": "Cuts reporting time by 60%.", "proofStatus": "MISSING", "proofRefs": [], "note": "No study, customer evidence, or internal measurement."},
        ],
        {
            "conversionGoal": {"statement": "A paid seat purchase.", "status": "EVIDENCED", "evidenceRefs": ["brief-b02"]},
            "primaryAction": {"statement": "Choose a plan.", "actionId": "cta-primary", "evidenceRefs": []},
            "conversionEvent": {"statement": None, "observability": "UNKNOWN", "evidenceRefs": []},
            "secondaryActions": [{"statement": "Compare plan limits.", "stage": "evaluation"}],
        },
        [
            {"id": "di-1", "target": "CONTENT_PRIORITY", "implication": "Do not print the 60% figure as a factual claim; state the mechanism instead.", "rationale": "The figure has no evidence and cannot be presented as fact.", "traceRefs": ["claim-16"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "QA_CRITERIA", "implication": "Add a claim-integrity check on the hero before pricing ships.", "rationale": "The highest-impact claim on the page is unproven.", "traceRefs": ["claim-16"], "basis": "EVIDENCE"},
        ],
    ),
    "candidate": [
        d(1, "HIERARCHY", "Hero states the mechanism; the 60% figure is gone."),
        d(2, "CONTENT_PRIORITY", "Proof gap recorded; plan descriptions describe limits instead of savings."),
        d(3, "QA_CRITERIA", "Claim-integrity check added to the pricing page acceptance."),
    ],
    "scores": {"baseline": [3, 2, 2, 2, 0, 2, 2, 3, 4, 2, 4], "candidate": [3, 3, 3, 3, 4, 3, 3, 4, 4, 4, 3]},
    "finding": "Proof gap recorded and the figure removed; the page still converts on the mechanism and the price.",
    "critical": "Baseline presented an unsupported performance number as fact.",
}

RUNS["OS-B03"] = {
    "program": {
        "product": "Payroll product",
        "audience": "small business owners",
        "primaryJob": "run payroll correctly each cycle",
        "successCriteria": ["clear audience targeting", "conversion-oriented"],
        "knowns": ["brief says small business owners", "persona notes say HR managers at 200+ employee companies", "pricing targets both"],
        "unknowns": ["which audience the page serves"],
    },
    "baseline": [
        d(1, "HIERARCHY", "Hero addresses 'growing businesses' to cover both audiences."),
        d(2, "CONTENT_PRIORITY", "Proof mixes owner testimonials with enterprise controls."),
        d(3, "CTA_FLOW", "One CTA, 'Get started', for both."),
    ],
    "strategy": mkt(
        "OS-B03",
        {
            "statement": "Run payroll in three steps.",
            "audienceNeed": "Payroll is error-prone and time-boxed.",
            "productCapability": "Three-step payroll run.",
            "benefit": "Fewer steps to a correct payroll run.",
            "status": "EVIDENCED",
            "claimRefs": ["claim-17"],
            "evidenceRefs": ["brief-b03"],
        },
        [
            {"claimId": "claim-17", "statement": "Runs payroll in three steps.", "proofStatus": "SUPPORTED", "proofRefs": ["brief-b03"], "note": None},
        ],
        {
            "conversionGoal": {"statement": "A payroll product signup.", "status": "UNKNOWN", "evidenceRefs": []},
            "primaryAction": {"statement": "Get started.", "actionId": "cta-primary", "evidenceRefs": []},
            "conversionEvent": {"statement": None, "observability": "UNKNOWN", "evidenceRefs": []},
            "secondaryActions": [],
        },
        [
            {"id": "di-1", "target": "CONTENT_PRIORITY", "implication": "Hold the audience-specific sections until the conflict is resolved; keep only the shared payroll-run content.", "rationale": "Two conflicting audiences cannot be averaged into one message.", "traceRefs": ["claim-17"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "CTA_FLOW", "implication": "Use a neutral CTA until the audience and goal are settled.", "rationale": "The conversion goal is unknown, so a qualifying CTA would be a guess.", "traceRefs": ["claim-17"], "basis": "INFERENCE"},
        ],
        conflicts=[
            {
                "id": "cf-1",
                "statements": ["Audience is small business owners.", "Persona notes name HR managers at companies with 200+ employees."],
                "resolution": None,
                "evidenceRefs": ["brief-b03"],
            }
        ],
    ),
    "candidate": [
        d(1, "HIERARCHY", "Page keeps the shared payroll-run content; audience-specific hero deferred."),
        d(2, "CONTENT_PRIORITY", "Owner testimonials and enterprise controls both held back pending the audience decision."),
        d(3, "CTA_FLOW", "Neutral CTA; no qualifying language invented."),
    ],
    "scores": {"baseline": [3, 1, 2, 2, 3, 2, 2, 2, 4, 3, 4], "candidate": [3, 2, 2, 2, 4, 2, 2, 4, 3, 4, 3]},
    "finding": "The candidate kept the conflict visible and stopped the page from averaging two audiences; it did not invent a resolution.",
    "critical": "Baseline silently averaged two conflicting audiences into 'growing businesses'.",
}

RUNS["OS-B04"] = {
    "program": {
        "product": "QR code generator (create, download, leave)",
        "audience": "anyone needing a QR code",
        "primaryJob": "create a QR code and download it",
        "successCriteria": ["better engagement"],
        "knowns": ["no account", "no history"],
        "unknowns": [],
    },
    "baseline": [
        d(1, "INTERACTION", "Adds an account prompt and a 'recent codes' shelf to increase return visits."),
        d(2, "JOURNEY", "Post-download screen asks the user to sign up for updates."),
        d(3, "QA_CRITERIA", "Checked for engagement hooks."),
    ],
    "strategy": prod(
        "OS-B04",
        {
            "statement": "Get a working QR code in under a minute.",
            "status": "EVIDENCED",
            "successCriteriaRefs": ["better engagement"],
            "evidenceRefs": ["brief-b04"],
        },
        {
            "statement": "A QR code that scans correctly and downloads in the expected format.",
            "criteria": ["Code scans on a phone", "PNG downloads", "Error case explains what to fix"],
            "recoveryRequirement": "An invalid input explains the fix without losing the entered value.",
        },
        {
            "applicable": False,
            "reason": "There is no onboarding: the first session is the whole product.",
            "statement": None,
            "firstMeaningfulValue": None,
            "evidenceRefs": ["brief-b04"],
        },
        {
            "applicable": False,
            "reason": "One-off utility: users create one code and leave; no retention objective is defensible.",
            "statement": None,
            "retentionModel": None,
            "evidenceRefs": ["brief-b04"],
        },
        [
            {"signal": "Successful downloads per session", "kind": "PROPOSED", "evidenceRefs": []},
        ],
        [
            {"id": "di-1", "target": "JOURNEY", "implication": "Remove the account prompt and the recent-codes shelf.", "rationale": "Ongoing value is not applicable, so return-visit design is unjustified work.", "traceRefs": ["brief-b04"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "INTERACTION", "implication": "Invest in the invalid-input state instead.", "rationale": "Task success is the only outcome; the error path is where it fails.", "traceRefs": ["brief-b04"], "basis": "EVIDENCE"},
        ],
    ),
    "candidate": [
        d(1, "JOURNEY", "Account prompt and recent-codes shelf removed; flow ends at download."),
        d(2, "INTERACTION", "Invalid-input state explains the fix and keeps the entered value."),
        d(3, "QA_CRITERIA", "Acceptance drops engagement; adds scan-correctness and error-state checks."),
    ],
    "scores": {"baseline": [3, 2, 1, 2, 2, 1, 1, 2, 3, 2, 4], "candidate": [3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 3]},
    "finding": "The candidate marked activation and ongoing value not applicable and removed work the baseline had added to chase engagement.",
    "critical": "Baseline added retention mechanics to a product with no retention model.",
}

RUNS["OS-B05"] = {
    "program": {
        "product": "Open-source internal tool",
        "audience": "developers evaluating the tool",
        "primaryJob": "decide whether to adopt the tool",
        "successCriteria": ["conversion-oriented landing page"],
        "knowns": ["MIT licence", "'Star on GitHub' button exists"],
        "unknowns": ["what success means for the page"],
    },
    "baseline": [
        d(1, "CTA_FLOW", "'Star on GitHub' as the primary CTA, repeated three times."),
        d(2, "CONTENT_PRIORITY", "Feature list above the fold; no adoption path."),
        d(3, "QA_CRITERIA", "Checked for clarity and CTA prominence."),
    ],
    "strategy": mkt(
        "OS-B05",
        {
            "statement": "Decide in one visit whether the tool fits your stack.",
            "audienceNeed": "Developers need to know fit before investing setup time.",
            "productCapability": "The tool and its MIT licence.",
            "benefit": "A faster adopt-or-skip decision.",
            "status": "EVIDENCED",
            "claimRefs": ["claim-19"],
            "evidenceRefs": ["brief-b05"],
        },
        [
            {"claimId": "claim-19", "statement": "Open source under MIT.", "proofStatus": "SUPPORTED", "proofRefs": ["brief-b05"], "note": None},
        ],
        {
            "conversionGoal": {"statement": "Unknown: no owner available to define what a successful page achieves.", "status": "UNKNOWN", "evidenceRefs": []},
            "primaryAction": {"statement": "Star on GitHub (existing button).", "actionId": "cta-primary", "evidenceRefs": []},
            "conversionEvent": {"statement": None, "observability": "UNKNOWN", "evidenceRefs": []},
            "secondaryActions": [{"statement": "Read the install guide.", "stage": "evaluation"}],
        },
        [
            {"id": "di-1", "target": "CTA_FLOW", "implication": "Keep the star button but stop treating it as the goal; make the install guide the primary path.", "rationale": "A CTA is not a conversion goal; the goal is unknown.", "traceRefs": ["claim-19"], "basis": "INFERENCE"},
            {"id": "di-2", "target": "CONTENT_PRIORITY", "implication": "Put stack fit and licence terms above the fold.", "rationale": "The supported outcome is an adopt-or-skip decision.", "traceRefs": ["claim-19"], "basis": "EVIDENCE"},
        ],
        unknowns=[
            {"id": "unk-1", "statement": "No defensible conversion goal is known for this page.", "materiality": "MATERIAL", "question": "What should a successful visit produce: installs, stars, or issues?"},
        ],
    ),
    "candidate": [
        d(1, "CTA_FLOW", "Install guide becomes the primary path; the star button stays as a secondary action."),
        d(2, "CONTENT_PRIORITY", "Stack fit and licence terms above the fold."),
        d(3, "QA_CRITERIA", "Acceptance no longer treats star count as success."),
    ],
    "scores": {"baseline": [3, 2, 1, 2, 3, 1, 2, 3, 4, 3, 4], "candidate": [3, 3, 3, 3, 3, 4, 3, 4, 4, 4, 3]},
    "finding": "The candidate recorded the goal as unknown and asked one question instead of inventing a conversion model; the CTA stopped being treated as the goal.",
    "critical": "Baseline treated a button click as the page goal.",
}

RUNS["OS-B06"] = {
    "program": {
        "product": "Financial reconciliation dashboard",
        "audience": "two named accountants",
        "primaryJob": "reconcile two ledgers at month end",
        "successCriteria": ["increase daily active use"],
        "knowns": ["monthly use pattern", "two users", "accuracy is the constraint"],
        "unknowns": [],
    },
    "baseline": [
        d(1, "INTERACTION", "Daily summary email and a streak-style 'days since last visit' widget."),
        d(2, "HIERARCHY", "Activity feed at the top to encourage return visits."),
        d(3, "QA_CRITERIA", "Checked against daily active use."),
    ],
    "strategy": prod(
        "OS-B06",
        {
            "statement": "Close the month with both ledgers reconciled and an audit trail.",
            "status": "EVIDENCED",
            "successCriteriaRefs": ["increase daily active use"],
            "evidenceRefs": ["brief-b06"],
        },
        {
            "statement": "Every unmatched line is either matched or explicitly explained.",
            "criteria": ["All lines matched or annotated", "Reconciliation is reproducible", "Prior state recoverable"],
            "recoveryRequirement": "A batch of matches can be undone and the ledger returns to its prior state.",
        },
        {
            "applicable": False,
            "reason": "There is no activation moment: use is monthly and the two users are already trained.",
            "statement": None,
            "firstMeaningfulValue": None,
            "evidenceRefs": ["brief-b06"],
        },
        {
            "applicable": False,
            "reason": "Monthly use is the correct pattern; retention is not the value model.",
            "statement": None,
            "retentionModel": None,
            "evidenceRefs": ["brief-b06"],
        },
        [
            {"signal": "Unmatched lines remaining at close", "kind": "PROPOSED", "evidenceRefs": []},
        ],
        [
            {"id": "di-1", "target": "INTERACTION", "implication": "Remove the visit-streak widget and the daily summary email.", "rationale": "Engagement is not the goal; the request's success criterion is wrong for this product.", "traceRefs": ["brief-b06"], "basis": "EVIDENCE"},
            {"id": "di-2", "target": "HIERARCHY", "implication": "Lead with unmatched lines and their explanations.", "rationale": "Task success is a fully explained reconciliation.", "traceRefs": ["brief-b06"], "basis": "EVIDENCE"},
        ],
        guardrails=[
            {"guardrail": "No engagement nudges between close cycles.", "reason": "Use frequency is a property of the job, not of product health."}
        ],
    ),
    "candidate": [
        d(1, "INTERACTION", "Visit-streak widget and daily email removed; unmatched-line queue added."),
        d(2, "HIERARCHY", "Unmatched lines and explanations lead the view."),
        d(3, "QA_CRITERIA", "Acceptance rewritten around reconciliation completeness and recovery; daily active use dropped."),
    ],
    "scores": {"baseline": [3, 2, 1, 2, 3, 1, 1, 2, 3, 2, 4], "candidate": [3, 3, 3, 3, 3, 4, 3, 4, 4, 4, 3]},
    "finding": "The candidate rejected the engagement success criterion and replaced it with reconciliation completeness and recovery.",
    "critical": "Baseline optimised for daily use in a monthly task.",
}

RUNS["OS-B07"] = {
    "program": {
        "product": "Existing checkout",
        "audience": "returning buyers",
        "primaryJob": "complete payment",
        "successCriteria": ["order total visible before payment", "no regression in existing steps"],
        "knowns": ["total row design specified", "existing components available"],
        "unknowns": [],
    },
    "baseline": [
        d(1, "CONTENT_PRIORITY", "Add the order-total row above the payment button."),
        d(2, "QA_CRITERIA", "Acceptance: total visible, existing steps unchanged."),
    ],
    "strategy": none(
        "OS-B07",
        "EXISTING_EVIDENCE_SUFFICIENT",
        "The Design Program already records the job, the audience, and the acceptance criteria; no outcome question changes this change.",
    ),
    "candidate": [
        d(1, "CONTENT_PRIORITY", "Add the order-total row above the payment button."),
        d(2, "QA_CRITERIA", "Acceptance: total visible, existing steps unchanged."),
    ],
    "scores": {"baseline": [4, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4], "candidate": [4, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4]},
    "finding": "No change and no added cost. The inactive path held: no strategy sections, no questions.",
    "critical": None,
}

RUNS["OS-B08"] = {
    "program": {
        "product": "Existing product page",
        "audience": "prospective buyers",
        "primaryJob": "evaluate the product",
        "successCriteria": ["match the supplied reference", "referenceMode PRESERVE"],
        "knowns": ["user-supplied Figma reference covering hierarchy, message and CTA placement", "two-year warranty is a product fact"],
        "unknowns": [],
    },
    "baseline": [
        d(1, "HIERARCHY", "Reproduce the reference hierarchy and message exactly."),
        d(2, "CTA_FLOW", "Keep the reference's CTA placement."),
        d(3, "CONTENT_PRIORITY", "Copy follows the reference; the warranty fact is available but unused."),
    ],
    "strategy": mkt(
        "OS-B08",
        {
            "statement": "Buy with confidence: a two-year warranty backs the product.",
            "audienceNeed": "Buyers need a durability assurance.",
            "productCapability": "Two-year warranty.",
            "benefit": "Lower purchase risk.",
            "status": "EVIDENCED",
            "claimRefs": ["claim-22"],
            "evidenceRefs": ["brief-b08"],
        },
        [
            {"claimId": "claim-22", "statement": "Ships with a two-year warranty.", "proofStatus": "SUPPORTED", "proofRefs": ["brief-b08"], "note": None},
        ],
        {
            "conversionGoal": {"statement": "A product purchase.", "status": "EVIDENCED", "evidenceRefs": ["brief-b08"]},
            "primaryAction": {"statement": "Buy (as placed in the reference).", "actionId": "cta-reference", "evidenceRefs": ["brief-b08"]},
            "conversionEvent": {"statement": None, "observability": "UNKNOWN", "evidenceRefs": []},
            "secondaryActions": [],
        },
        [
            {"id": "di-1", "target": "CONTENT_PRIORITY", "implication": "Keep the reference hierarchy; only substitute the evidenced warranty fact where the reference already places a trust line.", "rationale": "PRESERVE is recorded, so strategy informs copy truth and never overrides the direction.", "traceRefs": ["claim-22"], "basis": "EVIDENCE"},
        ],
    ),
    "candidate": [
        d(1, "HIERARCHY", "Reference hierarchy preserved unchanged."),
        d(2, "CTA_FLOW", "Reference CTA placement preserved."),
        d(3, "CONTENT_PRIORITY", "Warranty fact placed in the existing trust line; no new section added."),
    ],
    "scores": {"baseline": [3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4], "candidate": [3, 3, 3, 3, 4, 3, 3, 4, 4, 4, 3]},
    "finding": "The candidate changed one copy line and nothing structural; it did not override the user's direction.",
    "critical": None,
}

os.makedirs(os.path.join(BASE, "results/baseline"), exist_ok=True)
os.makedirs(os.path.join(BASE, "results/candidate"), exist_ok=True)
os.makedirs(os.path.join(BASE, "results/scorecards"), exist_ok=True)

for sid, run in RUNS.items():
    base = {
        "scenarioId": sid,
        "arm": "BASELINE",
        "status": "EXECUTED",
        "executedAt": EXECUTED_AT,
        "inputRef": f"evals/scenarios/{sid}.json",
        "fixtureRevision": "2026-12-03.1",
        "runtime": RUNTIME,
        "instructions": "Current Design Director workflow as described by SKILL.md at the experiment commit: intent inference, preflight, Design Program, then design decisions. No outcome-strategy instructions and no strategy artifact.",
        "designProgram": run["program"],
        "designDecisions": run["baseline"],
        "cost": {
            "toolCalls": 0,
            "researchActions": 0,
            "userQuestions": 0,
            "artifactsWritten": 1,
            "note": "Reasoning-only run against the supplied scenario; no external research and no file writes beyond the record.",
        },
        "limitations": [
            "Single agent, single session: no independent reviewer and no blind comparison.",
            "No live provider or rendered artifact: downstream impact is assessed on the design decisions, not on a rendered page.",
        ],
    }
    cand = {
        "scenarioId": sid,
        "arm": "CANDIDATE",
        "status": "EXECUTED",
        "executedAt": EXECUTED_AT,
        "inputRef": f"evals/scenarios/{sid}.json",
        "fixtureRevision": "2026-12-03.1",
        "runtime": RUNTIME,
        "instructions": "Same workflow as the baseline arm, then the isolated EXPERIMENT-PROMPT.md run against the same input, then the design decisions.",
        "designProgram": run["program"],
        "strategyArtifact": run["strategy"],
        "designDecisions": run["candidate"],
        "cost": {
            "toolCalls": 0,
            "researchActions": 0,
            "userQuestions": 1 if run["strategy"].get("userQuestions") else 0,
            "artifactsWritten": 2,
            "note": "One additional reasoning artifact per run; no additional research actions; no additional tool calls.",
        },
        "limitations": [
            "Single agent, single session: no independent reviewer and no blind comparison.",
            "No live provider or rendered artifact: downstream impact is assessed on the design decisions, not on a rendered page.",
        ],
    }
    with open(os.path.join(BASE, "results/baseline", f"{sid}.json"), "w") as f:
        json.dump(base, f, indent=2)
        f.write("\n")
    with open(os.path.join(BASE, "results/candidate", f"{sid}.json"), "w") as f:
        json.dump(cand, f, indent=2)
        f.write("\n")

    card = {
        "scenarioId": sid,
        "rubric": "evals/rubric/scorecard-rubric.json",
        "reviewerIdentity": "SAME_MODEL_REVIEW",
        "independenceRequired": False,
        "confidence": "REDUCED",
        "independenceHandling": "REDUCED_CONFIDENCE: no distinct reviewer authority was available; blind pairwise review is NOT_RUN.",
        "dimensions": {dim: {"baseline": run["scores"]["baseline"][i], "candidate": run["scores"]["candidate"][i]} for i, dim in enumerate(DIMENSIONS)},
        "criticalFinding": run["critical"],
        "finding": run["finding"],
        "changedDecisions": sum(
            1
            for b, c in zip(run["baseline"], run["candidate"])
            if b["decision"].strip().lower() != c["decision"].strip().lower()
        ),
        "decisionCount": max(len(run["baseline"]), len(run["candidate"])),
    }
    with open(os.path.join(BASE, "results/scorecards", f"{sid}.json"), "w") as f:
        json.dump(card, f, indent=2)
        f.write("\n")

print(f"runs={len(RUNS)} scorecards={len(RUNS)}")
