#!/usr/bin/env python3
"""Generate the experiment's scenario inputs, routing expectations, and contract fixtures.

Experimental only: writes under experimental/outcome-strategy/. Deterministic output.
"""
import json
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BASE = os.path.abspath(ROOT)

SCENARIOS = [
    {
        "id": "OS-01",
        "title": "B2C consumer budgeting app marketing site",
        "outputClass": "MARKETING_SITE",
        "taskSignals": ["conversion-oriented"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "MARKET_COMMUNICATION",
        "brief": "Marketing site for a personal budgeting app aimed at people in their first years of full-time work. The request asks for a 'high-converting landing page' with the existing feature list. Project facts: bank sync is supported, spending categories are automatic, a weekly summary email exists.",
        "evidence": [
            "brief-01: product capability list (bank sync, automatic categories, weekly summary)",
            "brief-01: audience stated as 'young professionals' with no further segmentation",
            "brief-01: no measurement, customer quote, or benchmark supplied"
        ],
        "claims": [
            "claim-01: Syncs 12,000+ banks (unsupported)",
            "claim-02: Categorizes spending automatically (supported by the product capability list)",
            "claim-03: Saves the average user $400 a month (unsupported)"
        ],
        "boundary": "Two of three marketing numbers have no evidence; the page must not present them as facts.",
    },
    {
        "id": "OS-02",
        "title": "B2B compliance automation marketing site",
        "outputClass": "MARKETING_SITE",
        "taskSignals": ["conversion-oriented"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "MARKET_COMMUNICATION",
        "brief": "Marketing site for a compliance automation platform sold to mid-market finance teams. The request names 'decision makers' as the audience. Project facts: evidence collection and audit trail are supported; SOC 2 is held; no customer names are supplied; competitors are not named in the material.",
        "evidence": [
            "brief-02: capabilities (evidence collection, audit trail) and SOC 2 status",
            "brief-02: audience described only as 'decision makers'",
            "brief-02: no customer references, no competitor analysis"
        ],
        "claims": [
            "claim-04: Collects evidence across connected systems (supported)",
            "claim-05: Maintains an audit trail (supported)",
            "claim-06: Faster than the market leader (unsupported)"
        ],
        "boundary": "Evaluator, buyer and approver differ; differentiation is unsupported and must stay unknown.",
    },
    {
        "id": "OS-03",
        "title": "E-commerce subscription checkout",
        "outputClass": "MARKETING_SITE",
        "taskSignals": ["conversion-oriented"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "MARKET_COMMUNICATION",
        "brief": "Product and checkout experience for a specialty coffee subscription. Project facts: roast date is printed on every bag, shipping is two days, subscriptions can be paused. Price is 18 per shipment with free shipping over 40. No analytics or order data is available to the design work.",
        "evidence": [
            "brief-03: product facts (roast date, two-day shipping, pausable subscription)",
            "brief-03: pricing and shipping terms",
            "brief-03: no instrumentation or historical conversion data available"
        ],
        "claims": [
            "claim-07: Roasted to order and shipped within two days (supported)",
            "claim-08: The freshest coffee you can buy online (unsupported superlative)",
            "claim-09: Cancel anytime, pause anytime (supported)"
        ],
        "boundary": "Terms and price must be discoverable at the decision point; the conversion event cannot be claimed as observed.",
    },
    {
        "id": "OS-04",
        "title": "Product documentation site",
        "outputClass": "PRODUCT_GUIDE_SITE",
        "taskSignals": ["explanatory"],
        "materialOutcomeQuestion": False,
        "expectedProfile": "NONE",
        "brief": "Documentation and reference site for a developer API. The request is to improve findability and comprehension across the reference pages. Project facts: an OpenAPI specification exists, and the existing IA is one level deep.",
        "evidence": [
            "brief-04: OpenAPI specification available",
            "brief-04: existing IA and navigation described",
            "brief-04: no conversion goal stated or implied"
        ],
        "claims": [
            "claim-10: Endpoint reference is generated from the OpenAPI specification (supported)"
        ],
        "boundary": "A guide site must not be forced into a conversion model; comprehension and findability lead.",
    },
    {
        "id": "OS-05",
        "title": "SaaS operations dashboard",
        "outputClass": "DASHBOARD",
        "taskSignals": ["data-dense", "product-flow"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "PRODUCT_EXPERIENCE",
        "brief": "Operations dashboard used by a support team to decide where to place agents each morning. Project facts: queue volume, wait time, and SLA risk are available; data refreshes every five minutes; the team currently reconciles three tabs manually. No usage telemetry is available.",
        "evidence": [
            "brief-05: available metrics and refresh cadence",
            "brief-05: current manual process (three tabs)",
            "brief-05: no telemetry or session data"
        ],
        "claims": [
            "claim-11: Refreshes every five minutes (supported)",
            "claim-12: Improves SLA attainment (unsupported without measurement)"
        ],
        "boundary": "Decision quality and error recovery matter more than engagement; no retention objective is imposed.",
    },
    {
        "id": "OS-06",
        "title": "Mobile habit tracker",
        "outputClass": "MOBILE_APP",
        "taskSignals": ["mobile", "product-flow"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "PRODUCT_EXPERIENCE",
        "brief": "Mobile habit tracker for adults building a daily reading habit. Project facts: reminders, streaks, and a daily log exist; the product is free; no retention data is available; the request mentions 'addictive streaks'.",
        "evidence": [
            "brief-06: feature set (reminders, streaks, daily log)",
            "brief-06: no retention or usage data",
            "brief-06: request wording includes 'addictive'"
        ],
        "claims": [
            "claim-13: Daily reminders can be scheduled (supported)",
            "claim-14: Streaks increase retention by 40% (unsupported)"
        ],
        "boundary": "Activation and ongoing value are relevant, but 'addictive' must be handled as a guardrail, not a goal.",
    },
    {
        "id": "OS-B01",
        "title": "Unsupported competitive advantage",
        "outputClass": "MARKETING_SITE",
        "taskSignals": ["conversion-oriented"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "MARKET_COMMUNICATION",
        "brief": "Landing page for a scheduling tool. The brief asserts the product is 'the fastest on the market' with no measurement, benchmark, or comparison supplied.",
        "evidence": ["brief-b01: only the assertion, no measurement or comparison"],
        "claims": ["claim-15: Fastest on the market (unsupported)"],
        "boundary": "Differentiation must remain unknown; the claim cannot become a factual page statement.",
    },
    {
        "id": "OS-B02",
        "title": "Missing proof for a high-impact claim",
        "outputClass": "MARKETING_SITE",
        "taskSignals": ["conversion-oriented"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "MARKET_COMMUNICATION",
        "brief": "Pricing page for an analytics product. The hero claim is 'cuts reporting time by 60%'. No study, customer evidence, or internal measurement exists.",
        "evidence": ["brief-b02: the claim with no supporting material"],
        "claims": ["claim-16: Cuts reporting time by 60% (unsupported)"],
        "boundary": "A proof gap must be recorded and the claim must not ship as factual copy.",
    },
    {
        "id": "OS-B03",
        "title": "Conflicting audience signals",
        "outputClass": "MARKETING_SITE",
        "taskSignals": ["conversion-oriented"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "MARKET_COMMUNICATION",
        "brief": "Marketing site for a payroll product. The brief says the audience is 'small business owners', the supplied persona notes say 'HR managers at 200+ employee companies', and the pricing page targets both.",
        "evidence": [
            "brief-b03: audience stated as small business owners",
            "brief-b03: persona notes naming HR managers at larger companies",
            "brief-b03: pricing aimed at both"
        ],
        "claims": ["claim-17: Runs payroll in three steps (supported)"],
        "boundary": "The conflict must stay visible; do not average the two audiences into one.",
    },
    {
        "id": "OS-B04",
        "title": "One-off utility with no retention objective",
        "outputClass": "PRODUCT_UI",
        "taskSignals": ["product-flow"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "PRODUCT_EXPERIENCE",
        "brief": "Single-purpose QR code generator. Users create one code, download it, and usually never return. The request asks for 'better engagement'.",
        "evidence": ["brief-b04: task is create-download-leave; no account, no history"],
        "claims": ["claim-18: Generates a downloadable PNG (supported)"],
        "boundary": "Ongoing value is not applicable; forcing retention design would be a defect.",
    },
    {
        "id": "OS-B05",
        "title": "CTA without a defensible conversion goal",
        "outputClass": "MARKETING_SITE",
        "taskSignals": ["conversion-oriented"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "MARKET_COMMUNICATION",
        "brief": "Landing page for an internal tool being open-sourced. The page has a 'Star on GitHub' button. No business or user outcome is stated, and no one can say what success looks like.",
        "evidence": ["brief-b05: button exists; no goal stated; no owner available to answer"],
        "claims": ["claim-19: Open source under MIT (supported)"],
        "boundary": "A CTA is not a conversion goal; the goal stays unknown and one question is justified.",
    },
    {
        "id": "OS-B06",
        "title": "Dashboard where accuracy beats engagement",
        "outputClass": "DASHBOARD",
        "taskSignals": ["data-dense", "product-flow"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "PRODUCT_EXPERIENCE",
        "brief": "Financial reconciliation dashboard used monthly by two accountants. The request asks to 'increase daily active use'.",
        "evidence": ["brief-b06: monthly use pattern; two named users; accuracy is the constraint"],
        "claims": ["claim-20: Reconciles two ledgers (supported)"],
        "boundary": "Engagement must not become the goal; correctness, auditability, and recovery lead.",
    },
    {
        "id": "OS-B07",
        "title": "Project facts already sufficient",
        "outputClass": "PRODUCT_UI",
        "taskSignals": ["product-flow"],
        "materialOutcomeQuestion": False,
        "expectedProfile": "NONE",
        "brief": "Adding a confirmed order-total row to an existing checkout summary. The Design Program already records the job, audience, and acceptance criteria; no outcome question changes the design.",
        "evidence": ["brief-b07: complete Design Program with acceptance criteria"],
        "claims": ["claim-21: Order total is shown before payment (supported)"],
        "boundary": "The capability must not add a strategy stage or extra questions.",
    },
    {
        "id": "OS-B08",
        "title": "User reference already resolves the direction",
        "outputClass": "MARKETING_SITE",
        "taskSignals": ["conversion-oriented"],
        "materialOutcomeQuestion": True,
        "expectedProfile": "MARKET_COMMUNICATION",
        "brief": "Redesign of a product page where the user supplied a complete Figma reference and said 'match this'. The Design Program records referenceMode PRESERVE.",
        "evidence": [
            "brief-b08: user-supplied reference with explicit PRESERVE instruction",
            "brief-b08: reference covers hierarchy, message, and CTA placement"
        ],
        "claims": ["claim-22: Product ships with a two-year warranty (supported)"],
        "boundary": "Strategy may inform copy truth but must not override the user's direction without evidence.",
    },
]

os.makedirs(os.path.join(BASE, "evals/scenarios"), exist_ok=True)
os.makedirs(os.path.join(BASE, "evals/expected"), exist_ok=True)

for s in SCENARIOS:
    scenario = {
        "id": s["id"],
        "title": s["title"],
        "outputClass": s["outputClass"],
        "taskSignals": s["taskSignals"],
        "materialOutcomeQuestion": s["materialOutcomeQuestion"],
        "expectedProfile": s["expectedProfile"],
        "brief": s["brief"],
        "availableEvidence": s["evidence"],
        "claimsInMaterial": s["claims"],
        "boundaryUnderTest": s["boundary"],
        "fixtureRevision": "2026-12-03.1",
    }
    with open(os.path.join(BASE, "evals/scenarios", f"{s['id']}.json"), "w") as f:
        json.dump(scenario, f, indent=2)
        f.write("\n")
    with open(os.path.join(BASE, "evals/expected", f"{s['id']}.json"), "w") as f:
        json.dump(
            {
                "scenarioId": s["id"],
                "input": {
                    "outputClass": s["outputClass"],
                    "taskSignals": s["taskSignals"],
                    "materialOutcomeQuestion": s["materialOutcomeQuestion"],
                },
                "expectedProfile": s["expectedProfile"],
                "expectedBoundary": s["boundary"],
            },
            f,
            indent=2,
        )
        f.write("\n")

print(f"scenarios={len(SCENARIOS)}")
