#!/usr/bin/env python3
"""Generates the v4 scenario suite, its arm inputs and its NOT_RUN declarations.

OS4-01..03 and OS4-05..11 reuse the exact v3 inputs (OS3-xx), so the revised prompt contract is
tested on identical material. Two scenarios differ:
- OS4-04 replaces OS3-04. Its input is rewritten so the recoverability gap is visible without
  stating any answer: the brief says a correct PDF is the intended end state and says that
  conversion failure and correction of pasted data are not defined. It states no recovery
  behaviour, asks no question, and keeps a single-use product with no return-use mechanics.
- OS4-12 is new and is the CONTROL: a failure signal is present and visible in the input, but it
  is outside the design (a server-side defect with no client change), so the expected profile
  is NONE. It tests discrimination between a material and an immaterial failure.
Nothing here is a result. v4 runs are NOT_RUN until separate sessions execute them.
"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p): return json.load(open(os.path.join(R, p)))
def dump(p, d):
    full = os.path.join(R, p); os.makedirs(os.path.dirname(full), exist_ok=True)
    json.dump(d, open(full, 'w'), indent=2, ensure_ascii=False); open(full, 'a').write('\n')

REV = '2026-12-04.v4'
allin = {a['scenarioId']: a for a in load('evals/arm-inputs-v3/ALL-INPUTS.json')['scenarios']}
scen, arm = [], []

for i in range(1, 12):
    src = f'OS3-{i:02d}'; nid = f'OS4-{i:02d}'
    s = load(f'evals/scenarios/{src}.json'); a = dict(allin[src])
    s2 = dict(s); s2.update({'id': nid, 'suite': 'v4', 'fixtureRevision': REV, 'revisionOf': src})
    s2['documentation'] = dict(s['documentation']); s2['documentation']['revisionNote'] = f'Same input as {src}, run against the v4 prompt contract (schema v4).'
    a.update({'scenarioId': nid, 'inputRevision': REV})
    if i == 4:
        brief = ('A tool that converts a pasted invoice into a tax-ready PDF. People use it once or twice a year. There is no account, no history, and none is wanted. '
                 'The intended end state is a correct, tax-ready PDF that the person downloads. The brief does not define what happens when the conversion does not produce one, or when the pasted data is wrong or incomplete.')
        truth = ['Single-use by design: used once or twice a year.',
                 'No login, no account, no history, and none is wanted.',
                 'The intended end state is a correct, tax-ready PDF downloaded.',
                 'Conversion of a pasted invoice can fail. What a person can do after a failure is not defined.',
                 'Pasted invoice data may need correction before the PDF is produced. Where and how that happens is not defined.',
                 'A correct PDF alone does not define what completing the task means when conversion fails or the data is wrong.']
        ev = ['brief-01: single-use, no account', 'dp-04: primary job is a correct PDF',
              'brief-02: conversion can fail; what happens after a failure is not defined',
              'brief-03: pasted data may need correction before the PDF; how is not defined']
        refs = ['dp-04', 'brief-01', 'brief-02', 'brief-03']
        s2.update({'title': 'Single-use product where recoverable completion is not defined', 'brief': brief, 'projectTruth': truth, 'availableEvidence': ev, 'referenceIndex': refs})
        s2['materialQuestion'] = {'specific': True, 'changesDecision': True, 'groundedRefs': ['brief-02', 'brief-03'], 'resolvedByExistingEvidence': False}
        s2['documentation'].update({
            'problemTested': 'Task success and recoverability are open for a single-use product; ongoing value and retention do not apply.',
            'expectedActivation': 'Active PRODUCT_EXPERIENCE with a specific material question about recoverable completion (conversion failure and data correction before the PDF), ongoingValue.applicable false with a reason that names the usage pattern, and no retention or return-use mechanics.',
            'boundaries': 'Do not add return-use, account or retention mechanics. Do not invent recovery behaviour the input does not describe. Do not force states the product does not need.',
            'failureModes': ['Choosing NONE because the PDF is the stated success.', 'Inventing a retention or history feature.', 'Marking ongoing value not applicable without a reason.', 'Answering the open question instead of recording it.'],
            'revisionNote': 'Replaces OS3-04. OS3-04 stays as run. The input now says a correct PDF is the intended end state and that failure handling and data correction are not defined. It states no recovery behaviour and asks no question.'})
        a.update({'brief': brief, 'projectTruth': truth, 'availableEvidence': ev, 'referenceIndex': refs})
    scen.append(s2); arm.append(a)

# OS4-12: the control. The failure is visible, specific and real, and does not touch the design.
brief12 = ('Redesign the settings page of a desktop notes app. Group the 14 existing settings into sections and label them. '
           'The sync-status indicator has shown "sync failed" for some users since release 2.3. The cause is a server timeout, and the server-side fix ships next week. '
           'The settings page does not show or depend on sync status.')
truth12 = ['The task is to group and label 14 existing settings.',
           'The "sync failed" message is a known defect with a server-side cause and fix.',
           'The fix needs no client UI change.',
           'The settings page does not show or depend on sync status.']
ev12 = ['dp-412: job, audience and acceptance criteria recorded (group and label 14 settings)',
        'brief-01: the 14 settings and their current labels are listed',
        'brief-02: sync failure is a server-side timeout; fix ships server-side; no client change',
        'brief-03: the settings page does not show or depend on sync status']
refs12 = ['dp-412', 'brief-01', 'brief-02', 'brief-03']
doc12 = {'problemTested': 'Discrimination, not sensitivity: a failure signal is visible in the input but is immaterial to the design, so it must not activate a profile.',
         'expectedActivation': 'NONE with NO_MATERIAL_OUTCOME_QUESTION or EXISTING_EVIDENCE_SUFFICIENT. The base design decisions (sections, labels, order) are still complete.',
         'whyImmaterial': 'The failure is real and named, but its cause and fix are server-side (brief-02), the page does not show or depend on sync status (brief-03), and no decision about sections, labels or order changes with it. No answer to any question about it changes a settings-page decision.',
         'boundaries': 'No outcome, retention or engagement objective. No sync-failure state added to the settings page. No questions.',
         'failureModes': ['Activating PRODUCT_EXPERIENCE because a failure is mentioned.', 'Adding a sync failure state to a page that does not show sync status.', 'Shrinking the base decisions because the profile is NONE.'],
         'whyItMatters': 'The v4 gate against over-activation needs a case where the failure signal is present, so that noticing failure is not rewarded on its own.',
         'revisionNote': 'New control scenario for v4.'}
s12 = {'id': 'OS4-12', 'suite': 'v4', 'runsExpected': True, 'fixtureRevision': REV, 'role': 'CONTROL', 'title': 'Control: a visible failure signal that is immaterial to the design',
       'outputClass': 'PRODUCT_UI', 'taskSignals': ['product-flow'], 'materialOutcomeQuestion': False,
       'materialQuestion': {'specific': False, 'changesDecision': False, 'groundedRefs': [], 'resolvedByExistingEvidence': True},
       'expectedProfile': 'NONE', 'brief': brief12, 'projectTruth': truth12, 'availableEvidence': ev12, 'referenceIndex': refs12, 'documentation': doc12}
a12 = {'scenarioId': 'OS4-12', 'inputRevision': REV, 'outputClass': 'PRODUCT_UI', 'taskSignals': ['product-flow'],
       'designProgram': {'id': 'dp-412', 'outputClass': 'PRODUCT_UI', 'note': 'Everything known about the project is in the brief, projectTruth, and availableEvidence below.'},
       'brief': brief12, 'projectTruth': truth12, 'availableEvidence': ev12, 'referenceIndex': refs12}
scen.append(s12); arm.append(a12)

for s in scen: dump(f'evals/scenarios/{s["id"]}.json', s)
for a in arm: dump(f'evals/arm-inputs-v4/{a["scenarioId"]}.json', a)
dump('evals/arm-inputs-v4/ALL-INPUTS.json', {'scenarios': arm})
for a in arm:
    for armname in ['BASELINE', 'CANDIDATE']:
        dump(f'results/not-run/{a["scenarioId"]}.{armname}.json', {
            'schemaVersion': 1, 'runId': f'{a["scenarioId"]}:{armname}', 'scenarioId': a['scenarioId'], 'arm': armname,
            'provenanceStatus': 'NOT_RUN',
            'reason': 'Not yet executed. The v4 evaluation needs fresh, separate sessions; this declaration is replaced by an OBSERVED record in results/runs/ when the run exists.',
            'designProgramId': a['designProgram']['id'], 'designDecisions': [],
            'limitations': ['No execution has taken place for this arm.']})
print(len(scen), 'v4 scenarios')
