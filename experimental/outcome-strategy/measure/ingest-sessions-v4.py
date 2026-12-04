#!/usr/bin/env python3
"""Turn the two returned session files into per-scenario run records.

Slices each scenario out of a session file unchanged (no editing of content), writes it
as the run's raw output, builds the record with provenance, then calls
measure-run.mjs to attach the measurement. Nothing here invents a result: every
decision, record, and timestamp comes from the returned files."""
import hashlib, json, os, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def dump(p, d):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(d, open(p, 'w'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
COMMIT = sys.argv[1]
PRICE = ['--price-label', 'Claude Sonnet 5.5 published API price, reference only (model identity unknown)',
         '--input-per-mtok', '2', '--output-per-mtok', '10',
         '--price-source', 'https://platform.claude.com/docs/en/about-claude/pricing',
         '--price-retrieved', '2026-12-04']
arms = {
 'BASELINE': dict(session='results/sessions/v4-baseline-session.json', prompt='prompts/BASELINE-INSTRUCTIONS-V4.md',
                  spawned='2026-12-04T14:30:50+02:00', received='2026-12-04T14:32:14+02:00',
                  own=('14:30:54', '14:32:09'), agent='agent-01M90GJCDPM9X17VZ8413Q976A'),
 'CANDIDATE': dict(session='results/sessions/v4-candidate-session.json', prompt='EXPERIMENT-PROMPT.md',
                   spawned='2026-12-04T14:30:50+02:00', received='2026-12-04T14:32:57+02:00',
                   own=('14:30:54', '14:32:50'), agent='agent-01M90GJDEDJ9JDMFBPNVWY5N5M'),
}
for arm, a in arms.items():
    sess = json.load(open(os.path.join(R, a['session']))); sess = sess if 'scenarios' in sess else {'scenarios': {k: v for k, v in sess.items() if k.startswith('OS4-')}}
    sess['scenarios'] = {k: v for k, v in sess['scenarios'].items()}
    extra = [os.path.join(R, a['prompt'])]
    for sid, slice_ in sess['scenarios'].items():
        body = slice_
        low = arm.lower()
        raw = f'results/outputs/{sid}/{low}.raw.json'
        dump(os.path.join(R, raw), slice_)
        rec = {
          'schemaVersion': 1, 'runId': f'{sid}:{arm}', 'scenarioId': sid, 'arm': arm,
          'provenanceStatus': 'OBSERVED',
          'reason': 'One scenario slice of a single separate-session pass over all twelve v4 scenarios; the session is the unit of execution and the slice is unedited.',
          'execution': {
            'executedAt': a['spawned'], 'isolation': 'INDEPENDENT_SESSION',
            'agentHost': f"Separate task-agent session {a['agent']}, spawned by the coordinating agent with attachments only and no repository access. Host as reported by the session: Linux x86_64 sandbox; model and provider not exposed.",
            'model': {'status': 'NOT_AVAILABLE', 'value': None, 'settings': 'Not exposed by the host; defaults. Same model family as the other arm and the reviewer is a setup fact stated by the coordinator, not an observed model identity.'},
            'contextBudget': 'Not exposed by the host.',
            'toolPermissions': ['bash (date, cat, local scripting) with no repository, network, or other material'],
            'repository': {'commit': COMMIT, 'branch': 'experiment/outcome-strategy'},
            'inputs': {'scenarioRef': f'evals/scenarios/{sid}.json', 'scenarioSha256': sha(os.path.join(R, f'evals/scenarios/{sid}.json')),
                       'promptRef': a['prompt'], 'promptSha256': sha(os.path.join(R, a['prompt']))},
            'rawOutput': {'path': raw, 'sha256': sha(os.path.join(R, raw)), 'transcriptRef': a['session']},
            'observations': {'measurementStatus': 'NOT_AVAILABLE', 'toolCalls': None, 'researchActions': None,
                             'userQuestions': len(body.get('questions', [])) if arm == 'BASELINE' else len(body.get('outcomeStrategyRecord', {}).get('userQuestions', [])),
                             'humanInterventions': 0, 'artifactsWritten': 1 if arm == 'CANDIDATE' else 0},
            'limitations': [
              'The session handled all twelve scenarios in one pass, so scenarios within an arm are not isolated from each other.',
              'The arm saw ALL-INPUTS.json, which is derived from the scenario file without its expected-profile and documentation fields; scenarioSha256 hashes the full scenario file.',
              'Tool-call and research counts are not exposed by the host.',
              'Latency is recorded at session level in results/sessions/SESSIONS-v4.json, not per scenario.']
          },
          'designProgramId': json.load(open(os.path.join(R, f'evals/scenarios/{sid}.json')))['referenceIndex'][0],
          'designDecisions': [dict(id=d['id'], target=d['target'], decision=d['decision'], basis=d['basis']) for d in (body['designDecisions'])],
          'limitations': ['Single pass over twelve scenarios in one session; same model family as the other arm.']}
        if arm == 'CANDIDATE':
            art = f'results/outputs/{sid}/candidate.artifact.json'
            dump(os.path.join(R, art), body['outcomeStrategyRecord'])
            rec['strategyArtifact'] = {'path': art, 'sha256': sha(os.path.join(R, art)), 'recordId': body['outcomeStrategyRecord']['id']}
        out = f'results/runs/{sid}/{low}.json'
        dump(os.path.join(R, out), rec)
        # drop the not-run declaration this record replaces
        nr = os.path.join(R, f'results/not-run/{sid}.{arm}.json')
        if os.path.exists(nr): os.remove(nr)
        inp = extra + [os.path.join(R, f'evals/arm-inputs-v4/{sid}.json')]
        subprocess.run(['node', os.path.join(R, 'measure/measure-run.mjs'), '--record', os.path.join(R, out),
                        '--inputs', *inp, '--output', os.path.join(R, raw), *PRICE], check=True)
dump(os.path.join(R, 'results/sessions/SESSIONS-v4.json'), {
  'note': 'Latency per session. OBSERVED wall-clock around each delegated session by the coordinating agent (spawn to report received), which includes spawn queueing and excludes the coordinator\'s own processing. The session\'s own start and end times are also recorded as the session reported them.',
  'sessions': {arm: {'agent': a['agent'], 'spawnedAt': a['spawned'], 'reportReceivedAt': a['received'],
                      'sessionReportedStartEnd': list(a['own']),
                      'observedSeconds': (int(a['received'][11:13])*3600+int(a['received'][14:16])*60+int(a['received'][17:19])) - (int(a['spawned'][11:13])*3600+int(a['spawned'][14:16])*60+int(a['spawned'][17:19])),
                      'status': 'OBSERVED'} for arm, a in arms.items()}})
