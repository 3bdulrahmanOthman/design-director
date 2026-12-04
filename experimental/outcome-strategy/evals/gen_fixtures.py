#!/usr/bin/env python3
"""Generate contract fixtures for the Outcome Strategy experiment.

Positive fixtures exercise the three valid paths (MARKET_COMMUNICATION,
PRODUCT_EXPERIENCE, NONE). Negative fixtures each violate exactly one rule and
declare the error the validator must raise.
"""
import copy
import json
import os

BASE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

with open(os.path.join(BASE, "templates/outcome-strategy.json")) as f:
    MKT = json.load(f)

CONTEXT = {
    "designProgramId": "dp-example-001",
    "refs": [
        "dp-example-001",
        "ds-example-001",
        "brief-001",
        "brief-002",
        "brief-003",
        "claim-001",
        "claim-002",
        "claim-003",
    ],
}

PROD = {
    "schemaVersion": 2,
    "id": "os-example-002",
    "designProgramId": "dp-example-002",
    "domainSelectionId": None,
    "profile": "PRODUCT_EXPERIENCE",
    "status": "READY",
    "activation": {
        "decision": "ACTIVE",
        "reasonCodes": ["OUTPUT_CLASS", "MATERIAL_QUESTION"],
        "note": "Dashboard where the definition of a successful morning decision is not recorded in the Design Program.",
        "evidenceRefs": ["dp-example-002"],
    },
    "inactiveReason": None,
    "audienceContext": {"audienceRef": "designProgram.audience", "decisionRoles": []},
    "marketCommunication": None,
    "productExperience": {
        "userJobRef": "designProgram.primaryJob",
        "desiredOutcome": {
            "statement": "Place agents correctly on the first attempt each morning.",
            "status": "INFERRED",
            "successCriteriaRefs": ["successCriteria[0]"],
            "evidenceRefs": ["dp-example-002"],
        },
        "taskSuccess": {
            "statement": "Every queue is covered before the first shift starts.",
            "criteria": ["All queues assigned", "No queue below minimum coverage", "Reassignment is reversible"],
            "recoveryRequirement": "An agent can undo an assignment and the queue returns to its previous state.",
        },
        "activation": {
            "applicable": True,
            "reason": "The first morning is where the team decides whether the dashboard replaces the manual process.",
            "statement": "First successful morning plan built from the dashboard alone.",
            "firstMeaningfulValue": "A complete coverage plan saved without touching the three spreadsheets.",
            "evidenceRefs": ["brief-002"],
        },
        "ongoingValue": {
            "applicable": True,
            "reason": "The team plans every morning, so repeated use is the value model.",
            "statement": "Daily plans stay accurate as queue volume changes.",
            "retentionModel": "Daily operational use, not engagement mechanics.",
            "evidenceRefs": [],
        },
        "successSignals": [
            {"signal": "Plans completed before shift start", "kind": "PROPOSED", "evidenceRefs": []},
            {"signal": "Manual tab reconciliation steps per morning", "kind": "PROPOSED", "evidenceRefs": []},
        ],
        "guardrails": [
            {"guardrail": "No engagement prompts during an active incident.", "reason": "The team's job is coverage, not time in the tool."}
        ],
    },
    "assumptions": [
        {
            "id": "asm-101",
            "statement": "The team plans once per morning and does not re-plan hourly.",
            "basis": "INFERRED",
            "impact": "Decides whether the plan view is a snapshot or a live board.",
            "evidenceRefs": ["brief-002"],
        }
    ],
    "unknowns": [],
    "conflicts": [],
    "proofGaps": [],
    "userQuestions": [],
    "downstreamImplications": [
        {
            "id": "di-101",
            "target": "HIERARCHY",
            "implication": "Lead the dashboard with coverage gaps, not with queue volume totals.",
            "rationale": "The desired outcome is a coverage decision, so the unanswered question must sit at the top.",
            "traceRefs": ["dp-example-002"],
            "basis": "EVIDENCE",
        }
    ],
    "limitations": ["Static fixture: no telemetry or session evidence available."],
}

NONE_RECORD = {
    "schemaVersion": 2,
    "id": "os-example-003",
    "designProgramId": "dp-example-003",
    "domainSelectionId": None,
    "profile": "NONE",
    "status": "READY",
    "activation": {
        "decision": "INACTIVE",
        "reasonCodes": ["NO_MATERIAL_OUTCOME_QUESTION"],
        "note": "Guide site: the Design Program already records the job and the acceptance criteria; no outcome question changes the design.",
        "evidenceRefs": ["dp-example-003"],
    },
    "inactiveReason": "NO_MATERIAL_OUTCOME_QUESTION",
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

CONTEXT_PROD = {"designProgramId": "dp-example-002", "refs": ["dp-example-002", "brief-002"]}
CONTEXT_NONE = {"designProgramId": "dp-example-003", "refs": ["dp-example-003"]}

VALID = {
    "market-communication.json": {"context": CONTEXT, "record": MKT},
    "product-experience.json": {"context": CONTEXT_PROD, "record": PROD},
    "inactive-none.json": {"context": CONTEXT_NONE, "record": NONE_RECORD},
}


def mut(src, fn):
    out = copy.deepcopy(src)
    fn(out)
    return out


INVALID = {}

INVALID["evidenced-without-refs.json"] = {
    "context": CONTEXT,
    "expectedError": "evidence:valueProposition-evidenced-without-refs",
    "record": mut(
        MKT,
        lambda r: r["marketCommunication"]["valueProposition"].update({"evidenceRefs": []}),
    ),
}

INVALID["missing-proof-not-recorded.json"] = {
    "context": CONTEXT,
    "expectedError": "claims:claim-002:missing-proof-not-recorded",
    "record": mut(MKT, lambda r: r.update({"proofGaps": []})),
}

INVALID["inactive-with-section.json"] = {
    "context": CONTEXT_NONE,
    "expectedError": "profile:none-carrying-section",
    "record": mut(NONE_RECORD, lambda r: r.update({"marketCommunication": copy.deepcopy(MKT["marketCommunication"])})),
}

INVALID["measured-without-evidence.json"] = {
    "context": CONTEXT_PROD,
    "expectedError": "signals:0:measured-without-evidence",
    "record": mut(
        PROD,
        lambda r: r["productExperience"]["successSignals"][0].update({"kind": "MEASURED"}),
    ),
}

INVALID["blocking-unknown-ready.json"] = {
    "context": CONTEXT_PROD,
    "expectedError": "unknowns:blocking-but-status-not-blocked",
    "record": mut(
        PROD,
        lambda r: r.update(
            {"unknowns": [{"id": "unk-101", "statement": "Shift start time is unknown.", "materiality": "BLOCKING", "question": "When does the first shift start?"}]}
        ),
    ),
}

INVALID["resolved-conflict-without-evidence.json"] = {
    "context": CONTEXT_PROD,
    "expectedError": "conflicts:0:resolved-without-evidence",
    "record": mut(
        PROD,
        lambda r: r.update(
            {
                "conflicts": [
                    {
                        "id": "cf-101",
                        "statements": ["The team plans once per morning.", "The team re-plans hourly during incidents."],
                        "resolution": "Plans are daily; incidents are handled outside the plan view.",
                        "evidenceRefs": [],
                    }
                ]
            }
        ),
    ),
}

INVALID["proposed-numeric-target.json"] = {
    "context": CONTEXT_PROD,
    "expectedError": "signals:0:proposed-numeric-target",
    "record": mut(
        PROD,
        lambda r: r["productExperience"]["successSignals"][0].update({"signal": "Increase daily plans by 35%"}),
    ),
}

INVALID["role-without-evidence.json"] = {
    "context": CONTEXT_PROD,
    "expectedError": "roles:0:role-without-evidence",
    "record": mut(
        PROD,
        lambda r: r.update(
            {
                "audienceContext": {
                    "audienceRef": "designProgram.audience",
                    "decisionRoles": [
                        {"role": "END_USER", "description": "Support agent."},
                        {"role": "APPROVER", "description": "Support manager.", "evidenceRefs": ["brief-002"]},
                    ],
                }
            }
        ),
    ),
}

INVALID["duplicate-truth.json"] = {
    "context": CONTEXT,
    "expectedError": "duplicate-truth:product",
    "record": mut(MKT, lambda r: r.update({"product": "Ledgerly budgeting app"})),
}

INVALID["supported-without-proof.json"] = {
    "context": CONTEXT,
    "expectedError": "claims:0:supported-without-proof",
    "record": mut(MKT, lambda r: r["marketCommunication"]["claims"][0].update({"proofRefs": []})),
}

INVALID["unknown-ref.json"] = {
    "context": CONTEXT,
    "expectedError": "unknown-ref:brief-999",
    "record": mut(MKT, lambda r: r["marketCommunication"]["valueProposition"].update({"evidenceRefs": ["brief-999"]})),
}

DIRECTION = {
    "preservesUserDirection": True,
    "preservedRefs": ["brief-003"],
    "authorityToChange": "USER_DIRECTION_AUTHORITATIVE",
    "outcomeAnalysisStillApplies": True,
    "constraint": "Typography, palette, and grid are fixed by the supplied direction.",
    "note": "The user supplied a direction and expects it kept; the outcome question is unaffected.",
}

MIXED = mut(
    MKT,
    lambda r: r.update(
        {
            "direction": copy.deepcopy(DIRECTION),
            "crossProfileConstraints": [
                {
                    "id": "xp-001",
                    "from": "PRODUCT_EXPERIENCE",
                    "constraint": "The promised close-cycle benefit has to be delivered at the first in-product moment, so the page may not promise a benefit the product does not produce on day one.",
                    "rationale": "The conversion goal is a trial signup, and the promise is checked against the product during the trial.",
                    "traceRefs": ["claim-001", "brief-003"],
                }
            ],
        }
    ),
)
MIXED["downstreamImplications"].append(
    {
        "id": "di-003",
        "target": "CONTENT_PRIORITY",
        "implication": "Keep the close-cycle outcome above the feature list and inside the preserved direction.",
        "rationale": "The cross-profile constraint ties the page promise to what the product delivers first.",
        "traceRefs": ["xp-001"],
        "basis": "INFERENCE",
    }
)

VALID["market-communication-mixed.json"] = {"context": CONTEXT, "record": MIXED}

VALID["market-communication-unknown-goal.json"] = {
    "context": CONTEXT,
    "record": mut(
        MKT,
        lambda r: r["marketCommunication"]["conversion"]["conversionGoal"].update(
            {"statement": None, "status": "UNKNOWN", "evidenceRefs": []}
        ),
    ),
}

INVALID["preserved-direction-disables-outcomes.json"] = {
    "context": CONTEXT,
    "expectedError": "direction:preserved-but-outcome-analysis-dropped",
    "record": mut(MIXED, lambda r: r["activation"].update({"decision": "INACTIVE"})),
}

INVALID["visual-direction-ignores-preservation.json"] = {
    "context": CONTEXT,
    "expectedError": "implications:3:visual-ignores-preserved-direction",
    "record": mut(
        MIXED,
        lambda r: r["downstreamImplications"].append(
            {
                "id": "di-004",
                "target": "VISUAL_DIRECTION",
                "implication": "Move to a dark editorial palette with a display serif.",
                "rationale": "A different palette would test better.",
                "traceRefs": ["claim-001"],
                "basis": "INFERENCE",
            }
        ),
    ),
}

INVALID["preserved-direction-without-refs.json"] = {
    "context": CONTEXT,
    "expectedError": "direction:preserved-without-refs",
    "record": mut(MIXED, lambda r: r["direction"].update({"preservedRefs": []})),
}

INVALID["cross-profile-on-none.json"] = {
    "context": CONTEXT_NONE,
    "expectedError": "crossProfile:not-allowed-for-none",
    "record": mut(
        NONE_RECORD,
        lambda r: r.update({"crossProfileConstraints": copy.deepcopy(MIXED["crossProfileConstraints"])}),
    ),
}

INVALID["cross-profile-unreferenced.json"] = {
    "context": CONTEXT,
    "expectedError": "crossProfile:0:unreferenced",
    "record": mut(MIXED, lambda r: r.update({"downstreamImplications": [r["downstreamImplications"][0]]})),
}

INVALID["claim-statement-copied.json"] = {
    "context": CONTEXT,
    "expectedError": "schema:$.marketCommunication.claims[0]:unknown:statement",
    "record": mut(
        MKT,
        lambda r: r["marketCommunication"]["claims"][0].update(
            {"statement": "Reconciles connected accounts automatically."}
        ),
    ),
}

INVALID["unknown-goal-invented.json"] = {
    "context": CONTEXT,
    "expectedError": "conversion:unknown-goal-statement-without-evidence",
    "record": mut(
        MKT,
        lambda r: r["marketCommunication"]["conversion"]["conversionGoal"].update(
            {"statement": "Increase trial signups.", "status": "UNKNOWN", "evidenceRefs": []}
        ),
    ),
}

INVALID["assumption-inferred-without-evidence.json"] = {
    "context": CONTEXT,
    "expectedError": "assumptions:0:inferred-without-evidence",
    "record": mut(MKT, lambda r: r["assumptions"][0].update({"evidenceRefs": []})),
}

INVALID["active-without-audience.json"] = {
    "context": CONTEXT,
    "expectedError": "audience:missing-for-active",
    "record": mut(MKT, lambda r: r.pop("audienceContext", None)),
}

for kind, payload in (("valid", VALID), ("invalid", INVALID)):
    d = os.path.join(BASE, "evals/fixtures", kind)
    os.makedirs(d, exist_ok=True)
    for name, doc in payload.items():
        with open(os.path.join(d, name), "w") as f:
            json.dump(doc, f, indent=2)
            f.write("\n")

print(f"valid={len(VALID)} invalid={len(INVALID)}")
