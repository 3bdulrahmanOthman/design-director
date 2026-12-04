#!/usr/bin/env python3
"""Generates v5/schemas/outcome-strategy.v5.schema.json from the v4 schema (which is not modified).
Changes: version 5; UNKNOWN statements are null and nothing else may be null (both branches in the
schema); decisionChanges carry provenance; userQuestions and unknowns can be linked; success signals
can declare instrumentation; role evidence is required."""
import json, copy, os
HERE = os.path.dirname(__file__)
s = json.load(open(os.path.join(HERE, '../../schemas/outcome-strategy.schema.json')))
s['title'] = 'Outcome Strategy record (experimental, version 5)'
s['description'] = 'Pass B output of the v5 protocol. It never contains or rewrites Part A decisions; it proposes changes by reference. See v5/PROTOCOL.md.'
P = s['properties']
P['schemaVersion'] = {'type': 'integer', 'const': 5}

STATUS = ['EVIDENCED', 'INFERRED', 'HYPOTHESIS', 'UNKNOWN']
def fix_statements(o):
    if isinstance(o, dict):
        pr = o.get('properties')
        if pr and 'statement' in pr and 'status' in pr and pr['status'].get('enum') == STATUS:
            pr['statement'] = {'type': ['string', 'null'], 'description': 'Null exactly when status is UNKNOWN. Never a placeholder string.'}
            o.setdefault('allOf', []).extend([
                {'if': {'properties': {'status': {'const': 'UNKNOWN'}}, 'required': ['status']}, 'then': {'properties': {'statement': {'type': 'null'}}, 'required': ['statement']}},
                {'if': {'properties': {'status': {'enum': ['EVIDENCED', 'INFERRED', 'HYPOTHESIS']}}, 'required': ['status']}, 'then': {'properties': {'statement': {'type': 'string', 'minLength': 1}}, 'required': ['statement']}},
            ])
        for v in o.values(): fix_statements(v)
    elif isinstance(o, list):
        for v in o: fix_statements(v)
fix_statements(P)
# the v4 rule that made a non-null statement mandatory for known statuses is now in the branch above
s['allOf'] = [r for r in s['allOf'] if 'conversionGoal' not in json.dumps(r)]

ref = {'type': 'string', 'minLength': 1}
P['audienceContext']['properties']['decisionRoles']['items']['required'] = ['role', 'description', 'evidenceRefs']
P['audienceContext']['properties']['decisionRoles']['items']['properties']['evidenceRefs']['minItems'] = 1

P['decisionChanges'] = {
  'type': 'array',
  'description': 'Proposed changes to immutable Part A decisions. Each is applied by v5/lib/apply-changes.mjs; the model never rewrites the list. Empty when the strategy changed nothing. A NONE record always has an empty list.',
  'items': {'type': 'object', 'additionalProperties': False,
    'required': ['decisionId', 'action', 'reason', 'implicationRef', 'supportRefs'],
    'properties': {
      'decisionId': {**ref, 'description': 'MODIFY and DELETE: an id in the immutable Part A artifact. ADD: a new id that is not in Part A.'},
      'action': {'enum': ['ADD', 'MODIFY', 'DELETE']},
      'reason': {**ref, 'description': 'The concrete change and why. Not a restatement of the question.'},
      'implicationRef': {**ref, 'description': 'An id in this record downstreamImplications.'},
      'supportRefs': {'type': 'array', 'minItems': 1, 'uniqueItems': True, 'items': ref, 'description': 'Ids from the scenario reference index (evidence, project truth, Design Program, brief). Not a decision id, not a question id.'},
      'claimRefs': {'type': 'array', 'uniqueItems': True, 'items': {'type': 'string', 'pattern': '^claim-[A-Za-z0-9-]+$'}, 'description': 'Optional. Only where a canonical claim exists and is relevant.'},
      'proposed': {'type': 'object', 'additionalProperties': False, 'required': ['target', 'decision', 'basis'],
        'description': 'The decision as it will read after the change. Required for ADD and MODIFY, forbidden for DELETE.',
        'properties': {
          'target': {'enum': ['HIERARCHY', 'CONTENT_PRIORITY', 'VISUAL_DIRECTION', 'NAVIGATION', 'INTERACTION', 'JOURNEY', 'CTA_FLOW', 'QA_CRITERIA']},
          'decision': ref, 'basis': {'enum': ['PROJECT_CONTEXT', 'ASSUMPTION']},
          'status': {'enum': ['PENDING_USER_DECISION']}, 'pendingQuestionId': ref}}}}}

P['userQuestions'] = {'type': 'array', 'items': {'type': 'object', 'additionalProperties': False,
  'required': ['id', 'question', 'whyMaterial', 'blocksDecisionIds'],
  'properties': {'id': ref, 'question': ref, 'whyMaterial': ref,
                 'blocksDecisionIds': {'type': 'array', 'minItems': 1, 'uniqueItems': True, 'items': ref, 'description': 'Part A decisions that cannot be treated as approved until this is answered.'}}}}
P['unknowns'] = {'type': 'array', 'items': {'type': 'object', 'additionalProperties': False,
  'required': ['id', 'statement', 'materiality'],
  'properties': {'id': ref, 'statement': ref, 'materiality': {'enum': ['BLOCKING', 'MATERIAL', 'MINOR']},
                 'userQuestionId': {'type': ['string', 'null'], 'description': 'Links a MATERIAL or BLOCKING unknown to a user question in this record.'},
                 'nonBlockingReason': {'type': ['string', 'null'], 'description': 'MATERIAL only: why work can proceed safely without an answer.'}}}}
sig = P['productExperience']['properties']['successSignals']['items']
sig['properties']['requiresInstrumentation'] = {'type': 'boolean'}
sig['properties']['currentlyMeasurable'] = {'type': 'boolean'}
json.dump(s, open(os.path.join(HERE, '../schemas/outcome-strategy.v5.schema.json'), 'w'), indent=2)
print('written')
