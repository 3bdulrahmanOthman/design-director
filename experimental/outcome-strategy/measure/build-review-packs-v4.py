#!/usr/bin/env python3
"""Builds the v4 track A and track B reviewer packs from the two returned session files.

Track A: paired decision lists only, labelled A and B, order randomised per scenario, ids
renumbered neutrally, questions and every record field removed. The mapping is written to a
separate private file and is not given to the reviewer.
Track B: the candidate's Outcome Strategy records alone, one per scenario.
Nothing is edited except the decision ids (renumbered) in track A."""
import json, os, secrets, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = sys.argv[1]
base = json.load(open(os.path.join(R, 'results/sessions/v4-baseline-session.json')))['scenarios']
cand = json.load(open(os.path.join(R, 'results/sessions/v4-candidate-session.json')))
rng = secrets.SystemRandom()
paired, mapping = [], {}
def clean(ds): return [{'id': f'd{i+1}', 'target': d['target'], 'decision': d['decision'], 'basis': d['basis']} for i, d in enumerate(ds)]
for sid in sorted(base):
    b, c = clean(base[sid]['designDecisions']), clean(cand[sid]['designDecisions'])
    flip = rng.random() < 0.5
    first, second = ('CANDIDATE', 'BASELINE') if flip else ('BASELINE', 'CANDIDATE')
    lists = {'BASELINE': b, 'CANDIDATE': c}
    paired.append({'scenarioId': sid, 'A': lists[first], 'B': lists[second]})
    mapping[sid] = {'A': first, 'B': second}
os.makedirs(OUT + '/trackA', exist_ok=True); os.makedirs(OUT + '/private', exist_ok=True); os.makedirs(OUT + '/trackB', exist_ok=True)
json.dump({'pairs': paired}, open(OUT + '/trackA/paired.json', 'w'), indent=2, ensure_ascii=False)
json.dump(mapping, open(OUT + '/private/MAPPING-v4.json', 'w'), indent=2)
json.dump({'records': [{'scenarioId': sid, 'outcomeStrategyRecord': cand[sid]['outcomeStrategyRecord']} for sid in sorted(cand)]}, open(OUT + '/trackB/records.json', 'w'), indent=2, ensure_ascii=False)
print('A/B first=CANDIDATE in', sum(1 for m in mapping.values() if m['A'] == 'CANDIDATE'), 'of', len(mapping))
