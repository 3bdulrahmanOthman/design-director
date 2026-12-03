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
    "schemaVersion": 1,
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
    "schemaVersion": 1,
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

for kind, payload in (("valid", VALID), ("invalid", INVALID)):
    d = os.path.join(BASE, "evals/fixtures", kind)
    os.makedirs(d, exist_ok=True)
    for name, doc in payload.items():
        with open(os.path.join(d, name), "w") as f:
            json.dump(doc, f, indent=2)
            f.write("\n")

print(f"valid={len(VALID)} invalid={len(INVALID)}")
