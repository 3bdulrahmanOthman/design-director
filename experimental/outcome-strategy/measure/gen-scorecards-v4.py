#!/usr/bin/env python3
"""Builds results/scorecards-v4/*.json and results/SUMMARY-v4.json from files only.
Tracks A, B and C stay separate. Nothing is averaged across tracks."""
import json, os, glob
R = os.path.join(os.path.dirname(__file__), '..', 'results')
L = lambda p: json.load(open(os.path.join(R, p)))
A = L('review-v4/track-A-review-raw.json')['scenarios']
B = L('review-v4/track-B-review-raw.json')['scenarios']
MA = L('review-v4/MAPPING-v4-trackA.json')
S = L('review-v4/track-C-scorer-raw.json')
MC = L('review-v4/MAPPING-v4-trackC.json')
ADIM = ['userPathCompleteness', 'taskClarity', 'importantStateCoverage', 'evidenceSoundness', 'downstreamDesignImpact']
BDIM = ['correctActivation', 'realMaterialQuestion', 'referenceIntegrity', 'reuseOfAvailableInformation', 'unknownsAndConstraints']
CDIM = ['taskStepCoverage', 'failureAndRecoveryHandling', 'faithfulnessToInput', 'actionability', 'unneededWork']
cs = {c['scenarioId']: c for c in S['scenarios']}
os.makedirs(os.path.join(R, 'scorecards-v4'), exist_ok=True)
ids = sorted(A)
agg = {'A': {'BASELINE': [0]*5, 'CANDIDATE': [0]*5}, 'C': {'X': [0]*5, 'Y': [0]*5}}
tally = {'BASELINE': 0, 'CANDIDATE': 0, 'none': 0}
ctally = {'X_no_record': 0, 'Y_record': 0, 'neither': 0}
crit = {'BASELINE': 0, 'CANDIDATE': 0}
for sid in ids:
    m = MA[sid]; a = A[sid]
    bw = a['betterOverall']; bw = m[bw] if bw in ('A', 'B') else 'none'
    tally[bw] += 1
    scores = {}
    for lab in 'AB':
        arm = m[lab]; scores[arm] = {d: a['scores'][lab][d] for d in ADIM}
        for i, d in enumerate(ADIM): agg['A'][arm][i] += a['scores'][lab][d]
    for f in a.get('criticalFindings', []): crit[m[f['list']]] += 1
    card = {'scenarioId': sid,
            'trackA_decisionsOnly': {'betterOverall': bw, 'confidence': a['confidence'], 'scoresByArm': scores, 'reviewerNote': a['note'], 'criticalFindings': a.get('criticalFindings')},
            'trackB_recordsOnly': {'scores': B[sid]['scores'], 'criticalFindings': B[sid]['criticalFindings'], 'worthProducing': B[sid]['worthProducing']}}
    if sid in cs:
        c = cs[sid]; mm = MC['mapping'][sid]
        bp = c['betterPlan']; bpc = {'X': 'X_no_record', 'Y': 'Y_record'}[mm[bp]] if bp in ('A', 'B') else 'neither'
        ctally[bpc] += 1
        sc = {mm[l]: c['scores'][l] for l in 'AB'}
        for l in 'AB':
            for i, d in enumerate(CDIM): agg['C'][mm[l]][i] += c['scores'][l][d]
        card['trackC_downstream'] = {'better': bpc, 'differInSubstance': c['differInSubstance'], 'differenceThatMatters': c['differenceThatMatters'], 'differenceCorrectAgainstInput': c.get('differenceCorrectAgainstInput'), 'confidence': c.get('confidence'), 'scoresByCondition': sc, 'usedFromRecordCountInY': len(MC['usedFromRecord_Y'][sid])}
    else:
        card['trackC_downstream'] = 'NOT_IN_SCOPE'
    json.dump(card, open(os.path.join(R, 'scorecards-v4', sid + '.json'), 'w'), indent=1)
n = len(ids)
bact = [B[s]['scores']['correctActivation'] for s in ids]
summary = {
  'schemaVersion': 1, 'evaluation': 'v4 (schema v4, Part A / Part B split)',
  'note': 'Tracks A, B and C are separate results from separate sessions and are never blended into one score.',
  'trackA_decisionsOnly': {'scenarios': n, 'preferred': tally, 'meanScoreBaseline': dict(zip(ADIM, [round(x/n, 2) for x in agg['A']['BASELINE']])), 'criticalFindingsByArm': crit, 'meanScoreCandidate': dict(zip(ADIM, [round(x/n, 2) for x in agg['A']['CANDIDATE']])), 'limits': ['one reviewer, one pass', 'style of decision lists differs between arms so blinding may leak', 'independence NOT_ESTABLISHED, confidence REDUCED', 'the reviewer called OS4-01 d7 provider naming a critical finding; that is overstated (it assumes names exist, invents none)']},
  'trackB_recordsOnly': {'scenarios': n, 'activationScore4Count': sum(1 for x in bact if x == 4), 'activationScoreBelow4': [s for s in ids if B[s]['scores']['correctActivation'] < 4], 'criticalFindingsActiveRecords': sum(len(B[s]['criticalFindings']) for s in ids if any(B[s]['scores'][d] < 4 for d in BDIM) or B[s]['criticalFindings']), 'criticalFindingsInactiveRecords': sum(len(B[s]['criticalFindings']) for s in ['OS4-06', 'OS4-07', 'OS4-10', 'OS4-11', 'OS4-12']), 'limits': ['reviewer not blind to the method', 'decision ids D1..D9 withheld from the pack, so referenceIntegrity capped at 3 where ids appear; every cited id exists in the candidate output', 'independence NOT_ESTABLISHED, confidence REDUCED']},
  'trackC_downstream': {'scenarios': len(cs), 'better': ctally, 'sumScoresByCondition': {'X_no_record': dict(zip(CDIM, agg['C']['X'])), 'Y_record': dict(zip(CDIM, agg['C']['Y']))}, 'differInSubstanceCount': sum(1 for c in cs.values() if c['differInSubstance']), 'recordLeaksInPlanText': MC['leaksInPlanText'], 'limits': ['one scorer, one pass; single X and Y runs', 'Y received a longer input, so input size and record are confounded', 'three plan texts leak record wording (Y, OS4-01, 04, 08)', 'independence NOT_ESTABLISHED, confidence REDUCED']},
  'recommendation': {'decision': 'REVISE', 'confidence': 'REDUCED'}
}
json.dump(summary, open(os.path.join(R, 'SUMMARY-v4.json'), 'w'), indent=1)
print(json.dumps(summary, indent=1)[:3500])
