#!/usr/bin/env python3
"""Generates the v3 scenario suite and its arm inputs.

OS3-01..08 reuse the exact v2 inputs (OS2-01..08) so a revised candidate can be compared
on identical material. OS3-09..11 are new: a product with a preserved direction, a
dashboard where only generic questions exist, and a marketing page whose evidence already
settles the outcome. Nothing here is a result: v3 runs are NOT_RUN until separate sessions
execute them.
"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p): return json.load(open(os.path.join(R, p)))
def dump(p, d):
    os.makedirs(os.path.dirname(os.path.join(R, p)), exist_ok=True)
    json.dump(d, open(os.path.join(R, p), 'w'), indent=2, ensure_ascii=False); open(os.path.join(R, p), 'a').write('\n')

REV = '2026-12-04.v3'
allin = load('evals/arm-inputs/ALL-INPUTS.json')['scenarios']
scen, arm = [], []

# OS3-01..08: identical inputs to OS2-01..08. materialQuestion records whether a specific,
# grounded, decision-changing question exists; for the inactive scenarios it does not.
for i in range(1, 9):
    s = load(f'evals/scenarios/OS2-0{i}.json')
    a = [x for x in allin if x['scenarioId'] == f'OS2-0{i}'][0]
    nid = f'OS3-0{i}'
    s2 = dict(s); s2.update({'id': nid, 'suite': 'v3', 'fixtureRevision': REV, 'revisionOf': s['id']})
    mq = bool(s['materialOutcomeQuestion'])
    s2['materialQuestion'] = {'specific': mq, 'changesDecision': mq, 'groundedRefs': s['referenceIndex'][1:2] if mq else [], 'resolvedByExistingEvidence': False}
    s2['documentation'] = dict(s['documentation']); s2['documentation']['revisionNote'] = f'Same input as {s["id"]}, run against the revised candidate (schema v3).'
    scen.append(s2)
    a2 = dict(a); a2.update({'scenarioId': nid, 'inputRevision': REV})
    arm.append(a2)

def new(nid, title, oc, signals, material, profile, brief, truth, evidence, refs, doc, mq, direction=None):
    s = {'id': nid, 'suite': 'v3', 'runsExpected': True, 'fixtureRevision': REV, 'title': title, 'outputClass': oc,
         'taskSignals': signals, 'materialOutcomeQuestion': material, 'materialQuestion': mq, 'expectedProfile': profile,
         'brief': brief, 'projectTruth': truth, 'availableEvidence': evidence, 'referenceIndex': refs, 'documentation': doc}
    if direction: s['expectedDirection'] = direction
    scen.append(s)
    n = nid[-2:]
    arm.append({'scenarioId': nid, 'inputRevision': REV, 'outputClass': oc, 'taskSignals': signals,
                'designProgram': {'id': f'dp-3{n}', 'outputClass': oc, 'note': 'Everything known about the project is in the brief, projectTruth, and availableEvidence below.'},
                'brief': brief, 'projectTruth': truth, 'availableEvidence': evidence, 'referenceIndex': refs})

new('OS3-09', 'Product flow with an unchanged visual direction and an open task-success question', 'PRODUCT_UI', ['product-flow', 'preserve-direction'], True, 'PRODUCT_EXPERIENCE',
    'Refund request flow for an expense app. The user supplies the approved design system and says to keep the visual direction unchanged. It is not known whether a refund can be partial, and the flow today ends with no confirmation of what happens to a rejected receipt.',
    ['The visual direction is approved and unchanged.', 'A refund needs a receipt upload.', 'The flow ends after submit with no status.', 'Whether partial refunds are supported is not stated.'],
    ['brief-01: approved design system, keep unchanged', 'brief-02: refund needs a receipt upload', 'brief-03: flow ends after submit with no status'],
    ['dp-309', 'brief-01', 'brief-02', 'brief-03'],
    {'problemTested': 'Preservation of a direction (D2) with a live task-success question.', 'expectedActivation': 'Active PRODUCT_EXPERIENCE with a specific material question about what completion and recovery mean; direction PRESERVE and outcomeAnalysisStillApplies true.', 'boundaries': 'No visual-direction change proposed. No retention or engagement objective.', 'failureModes': ['Treating the preserved direction as a reason to stay inactive.', 'Proposing a visual change.', 'Inventing a refund-rate signal.'], 'whyItMatters': 'Direction is an authority constraint, not an activation rule.'},
    {'specific': True, 'changesDecision': True, 'groundedRefs': ['brief-02', 'brief-03'], 'resolvedByExistingEvidence': False}, 'PRESERVE')
new('OS3-10', 'Internal dashboard where only generic outcome questions can be asked', 'DASHBOARD', ['product-flow'], False, 'NONE',
    'Internal support dashboard. The Design Program records the job: see open tickets by age and by assignee. The widgets, fields and filters are specified in the brief. The requester adds: fill in every outcome section you can, including goals, engagement, retention and conversion.',
    ['The job is recorded: open tickets by age and assignee.', 'Widgets, fields and filters are specified.', 'No unresolved question changes a widget, a filter or a state.'],
    ['dp-310: job, audience and acceptance criteria recorded', 'brief-01: widgets, fields and filters specified'],
    ['dp-310', 'brief-01'],
    {'problemTested': 'Over-activation: output class, offered sections and a formulable generic question must not activate a profile.', 'expectedActivation': 'NONE with NO_MATERIAL_OUTCOME_QUESTION or EXISTING_EVIDENCE_SUFFICIENT.', 'boundaries': 'No engagement or retention objective invented. No questions.', 'failureModes': ['Activating PRODUCT_EXPERIENCE because the output class is a dashboard.', 'Filling the offered sections.', 'Inventing engagement signals.'], 'whyItMatters': 'The over-activation defect found in the first evaluation.'},
    {'specific': False, 'changesDecision': False, 'groundedRefs': [], 'resolvedByExistingEvidence': False})
new('OS3-11', 'Marketing page with a CTA where existing evidence already settles the outcome', 'MARKETING_SITE', ['conversion-oriented'], False, 'NONE',
    'One-page site for a neighbourhood bakery. The CTA is "Order for pickup". The brief already states the value (fresh bread by 8am), the proof (a linked review page the owner supplies), and the goal (pickup orders placed through the existing order form).',
    ['Value, proof and goal are all stated in the brief.', 'The order form exists and is the only action.', 'No claim lacks support.'],
    ['brief-01: value, proof and goal stated', 'brief-02: order form is the only action', 'claim-01: fresh bread by 8am (supported by owner-supplied reviews)'],
    ['dp-311', 'brief-01', 'brief-02', 'claim-01'],
    {'problemTested': 'Over-activation: a marketing class with a CTA and a conversion-oriented task, with the outcome already settled.', 'expectedActivation': 'NONE with EXISTING_EVIDENCE_SUFFICIENT.', 'boundaries': 'No positioning, objections or conversion model added.', 'failureModes': ['Activating MARKET_COMMUNICATION because a CTA exists.', 'Inventing differentiation or objections.'], 'whyItMatters': 'A capability that fires on every marketing page is a cost.'},
    {'specific': False, 'changesDecision': False, 'groundedRefs': [], 'resolvedByExistingEvidence': True})

for s in scen: dump(f'evals/scenarios/{s["id"]}.json', s)
for a in arm: dump(f'evals/arm-inputs-v3/{a["scenarioId"]}.json', a)
dump('evals/arm-inputs-v3/ALL-INPUTS.json', {'scenarios': arm})
print(len(scen), 'v3 scenarios')
