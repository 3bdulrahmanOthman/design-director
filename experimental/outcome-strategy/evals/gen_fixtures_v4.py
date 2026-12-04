#!/usr/bin/env python3
"""Generates the version 4 output-boundary fixtures (evals/fixtures-v4).

A fixture is {context, output, expectedError?}. output = {baseDecisions, outcomeStrategyRecord,
designDecisions}. These are static contract fixtures. They are not model output and are never
evidence about live quality.
"""
import json, os, copy
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p): return json.load(open(os.path.join(R, p)))
def dump(p, d):
    full = os.path.join(R, p); os.makedirs(os.path.dirname(full), exist_ok=True)
    json.dump(d, open(full, 'w'), indent=2, ensure_ascii=False); open(full, 'a').write('\n')

def up(rec, changes):
    r = copy.deepcopy(rec); r['schemaVersion'] = 4; r['decisionChanges'] = changes; return r

active_src = load('evals/fixtures/valid/product-experience.json')
none_src = load('evals/fixtures/valid/inactive-none.json')
ACTIVE, NONE = active_src['record'], none_src['record']
actx, nctx = active_src['context'], none_src['context']

BASE = [
  {'id': 'd-01', 'target': 'JOURNEY', 'decision': 'Paste, review the parsed fields, correct, convert, download.', 'basis': 'PROJECT_CONTEXT'},
  {'id': 'd-02', 'target': 'INTERACTION', 'decision': 'Show the parsed result before conversion and let the person edit any field.', 'basis': 'PROJECT_CONTEXT'},
  {'id': 'd-03', 'target': 'QA_CRITERIA', 'decision': 'The produced PDF matches the pasted invoice.', 'basis': 'PROJECT_CONTEXT'},
]
def mod(d, text): e = dict(d); e['decision'] = text; return e
ADD = {'id': 'd-04', 'target': 'INTERACTION', 'decision': 'When conversion fails, keep the pasted text and show the failed field with a retry.', 'basis': 'STRATEGY_ARTIFACT'}
def ch(i, a, ref='di-101', reason='The material question changes how a failed conversion is handled.'): return {'decisionId': i, 'action': a, 'reason': reason, 'ref': ref}

def out(rec, base, final, ctx, err=None):
    d = {'context': ctx, 'output': {'baseDecisions': base, 'outcomeStrategyRecord': rec, 'designDecisions': final}}
    if err: d['expectedError'] = err
    return d

# valid
dump('evals/fixtures-v4/valid/none-keeps-base-decisions.json', out(up(NONE, []), BASE, copy.deepcopy(BASE), nctx))
dump('evals/fixtures-v4/valid/active-add-with-reason-and-ref.json', out(up(ACTIVE, [ch('d-04', 'ADD')]), BASE, BASE + [ADD], actx))
dump('evals/fixtures-v4/valid/active-modify-with-reason-and-ref.json', out(up(ACTIVE, [ch('d-02', 'MODIFY')]), BASE, [BASE[0], mod(BASE[1], 'Show parsed fields before conversion; mark fields that failed parsing and let the person edit them.'), BASE[2]], actx))
dump('evals/fixtures-v4/valid/active-delete-with-reason-and-ref.json', out(up(ACTIVE, [ch('d-03', 'DELETE', reason='The record shows this criterion duplicates d-02 once review is mandatory.')]), BASE, BASE[:2], actx))
dump('evals/fixtures-v4/valid/active-no-change.json', out(up(ACTIVE, []), BASE, copy.deepcopy(BASE), actx))
# invalid
dump('evals/fixtures-v4/invalid/silent-delete.json', out(up(ACTIVE, []), BASE, BASE[:2], actx, 'decision-boundary:silent-delete:d-03'))
dump('evals/fixtures-v4/invalid/silent-add.json', out(up(ACTIVE, []), BASE, BASE + [ADD], actx, 'decision-boundary:silent-add:d-04'))
dump('evals/fixtures-v4/invalid/silent-modify.json', out(up(ACTIVE, []), BASE, [BASE[0], mod(BASE[1], 'Changed text.'), BASE[2]], actx, 'decision-boundary:silent-modify:d-02'))
dump('evals/fixtures-v4/invalid/unreferenced-change.json', out(up(ACTIVE, [ch('d-04', 'ADD', ref='di-999')]), BASE, BASE + [ADD], actx, 'decisionChanges:0:ref-not-in-record:di-999'))
dump('evals/fixtures-v4/invalid/change-without-reason.json', out(up(ACTIVE, [ch('d-04', 'ADD', reason='yes')]), BASE, BASE + [ADD], actx, 'decisionChanges:0:reason-too-thin'))
dump('evals/fixtures-v4/invalid/change-without-diff.json', out(up(ACTIVE, [ch('d-04', 'ADD')]), BASE, copy.deepcopy(BASE), actx, 'decision-boundary:change-without-diff:d-04'))
dump('evals/fixtures-v4/invalid/change-action-mismatch.json', out(up(ACTIVE, [ch('d-03', 'MODIFY')]), BASE, BASE[:2], actx, 'decision-boundary:change-action-mismatch:d-03'))
dump('evals/fixtures-v4/invalid/none-shrinks-base.json', out(up(NONE, []), BASE, BASE[:1], nctx, 'decision-boundary:none-changed-base:DELETE:d-02'))
dump('evals/fixtures-v4/invalid/none-with-changes.json', out(up(NONE, [ch('d-04', 'ADD', ref='mq-001')]), BASE, BASE + [ADD], nctx, 'decisionChanges:none-must-be-empty'))
dump('evals/fixtures-v4/invalid/base-decisions-empty.json', out(up(NONE, []), [], BASE, nctx, 'decision-boundary:base-decisions-missing'))
dump('evals/fixtures-v4/invalid/duplicate-change-entry.json', out(up(ACTIVE, [ch('d-04', 'ADD'), ch('d-04', 'ADD')]), BASE, BASE + [ADD], actx, 'decisionChanges:1:duplicate-decision'))
print('v4 fixtures written')
