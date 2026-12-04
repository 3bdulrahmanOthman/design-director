#!/usr/bin/env python3
"""Writes v5/scenarios/inputs/OS5-*.json (from the v4 inputs, which are not modified), EXPECTED.json and INPUT-HASHES.json."""
import json, os, hashlib
HERE = os.path.dirname(__file__)
V4 = os.path.join(HERE, '../../evals/arm-inputs-v4')
OUT = os.path.join(HERE, '../scenarios/inputs'); os.makedirs(OUT, exist_ok=True)
EXP = {  # profile: expected active profile; tags name the v4 defect or control the scenario covers
 '01': ('MARKET_COMMUNICATION', ['REGRESSION_ROLE_EVIDENCE', 'REGRESSION_PROVIDER_NAMES_NOT_SUPPLIED']),
 '02': ('MARKET_COMMUNICATION', ['UNSOURCED_FIGURE']),
 '03': ('MARKET_COMMUNICATION', ['REGRESSION_BLOCKED_QUALIFIES_DECISION', 'UNRESOLVED_FLOW']),
 '04': ('PRODUCT_EXPERIENCE', ['REGRESSION_NOT_READY_WITH_OPEN_RECOVERY_QUESTION', 'UNRESOLVED_FLOW']),
 '05': ('PRODUCT_EXPERIENCE', ['REGRESSION_EVIDENCE_VS_INFERENCE', 'AMBIGUOUS_ROLES']),
 '06': ('NONE', []), '07': ('NONE', []),
 '08': ('PRODUCT_EXPERIENCE', ['REGRESSION_NOT_READY_WITH_OPEN_FIRST_VALUE', 'REGRESSION_NO_INVENTED_GUARDRAIL', 'REGRESSION_INSTRUMENTATION_REQUIRED']),
 '09': ('PRODUCT_EXPERIENCE', []),
 '10': ('NONE', []), '11': ('NONE', []),
 '12': ('NONE', ['UNRELATED_DEFECT_CONTROL']),
 '13': ('NONE', ['EXPLICITLY_ABSENT_FEATURE_CONTROL']),
}
NEW13 = {
 'scenarioId': 'OS4-13', 'outputClass': 'MARKETING_SITE', 'taskSignals': ['conversion-oriented'],
 'designProgram': {'id': 'dp-13', 'outputClass': 'MARKETING_SITE', 'note': 'Everything known about the project is in the brief, projectTruth, and availableEvidence below.'},
 'brief': 'A pricing page for a solo note-taking app. The owner would like a Teams row in the plan table because competitors have one.',
 'projectTruth': ['The app is single-user. There are no team, sharing or workspace features.', 'There is one paid plan and one free plan.', 'Price and limits for both plans are listed in brief-01.'],
 'availableEvidence': ['brief-01: the two plans, their prices and limits', 'brief-02: the app has no team, sharing or workspace features'],
 'referenceIndex': ['dp-13', 'brief-01', 'brief-02'],
}
hashes = {}; expected = {}
for n in sorted(EXP):
    src = NEW13 if n == '13' else json.load(open(os.path.join(V4, f'OS4-{n}.json')))
    d = json.loads(json.dumps(src)); d['scenarioId'] = f'OS5-{n}'; d['inputRevision'] = '2026-12-04.v5'
    if n == '01':
        d['projectTruth'].append('The names of the two supported import providers are not supplied in the project material.')
        d['availableEvidence'].append('brief-02 does not name the two providers')
    if n == '08':
        d['facts'] = {'analyticsAvailable': False}
    p = os.path.join(OUT, f'OS5-{n}.json'); open(p, 'w').write(json.dumps(d, indent=2) + '\n')
    hashes[f'OS5-{n}'] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    expected[f'OS5-{n}'] = {'expectedProfile': EXP[n][0], 'tags': EXP[n][1], 'v4Source': None if n == '13' else f'OS4-{n}'}
json.dump(expected, open(os.path.join(HERE, '../scenarios/EXPECTED.json'), 'w'), indent=2)
json.dump(hashes, open(os.path.join(HERE, '../scenarios/INPUT-HASHES.json'), 'w'), indent=2)
print(len(hashes), 'scenarios')
