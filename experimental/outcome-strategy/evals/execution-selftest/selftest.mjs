// Self-test for the execution-evidence rules.
//
// The rules in lib/execution-contract.mjs are the part of this experiment that decides
// whether a number may be reported. Trusting them because they look right is the same
// mistake as trusting a record because the file exists, so this builds a small valid
// state in a temp directory, requires zero errors from it, then breaks one thing per
// rule and requires that rule to fire. Nothing here touches results/ and nothing here
// is evidence: it tests the checker, not the capability.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  checkExecution,
  computeSummary,
  executionNegativeFixtures,
  loadExecutionState,
  sha256File
} from '../../lib/execution-contract.mjs';

const writeJson = (p, doc) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `${JSON.stringify(doc, null, 2)}\n`);
};

const scenario = (id) => ({
  id,
  suite: 'v2',
  title: `Self-test scenario ${id}`,
  outputClass: 'MARKETING_SITE',
  taskSignals: ['conversion-oriented'],
  materialOutcomeQuestion: true,
  expectedProfile: 'MARKET_COMMUNICATION',
  runsExpected: true,
  brief: 'Fixture brief used only to exercise the validator.',
  fixtureRevision: 'selftest'
});

export function runExecutionSelfTest({ artifactDoc, validateArtifact }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'os-exec-selftest-'));
  const at = (rel) => path.join(dir, rel);

  writeJson(at('evals/scenarios/OS2-01.json'), scenario('OS2-01'));
  writeJson(at('evals/scenarios/OS2-02.json'), scenario('OS2-02'));
  fs.mkdirSync(at('prompts'), { recursive: true });
  fs.writeFileSync(at('prompts/EXPERIMENT-PROMPT.md'), 'self-test prompt\n');
  fs.mkdirSync(at('results/outputs/OS2-01'), { recursive: true });
  fs.writeFileSync(at('results/outputs/OS2-01/baseline.raw.txt'), '{"designDecisions":[]}\n');
  writeJson(at('results/outputs/OS2-01/candidate.artifact.json'), artifactDoc);

  const hashes = {
    scenario: sha256File(at('evals/scenarios/OS2-01.json')),
    prompt: sha256File(at('prompts/EXPERIMENT-PROMPT.md')),
    raw: sha256File(at('results/outputs/OS2-01/baseline.raw.txt')),
    artifact: sha256File(at('results/outputs/OS2-01/candidate.artifact.json'))
  };

  const execution = (arm, rawPath, rawSha) => ({
    executedAt: '2026-12-04T03:00:00+02:00',
    isolation: 'SAME_SESSION_SEQUENTIAL',
    agentHost: 'validator self-test fixture, not a run',
    model: { status: 'NOT_AVAILABLE', value: null, settings: 'not applicable to a fixture' },
    contextBudget: 'not applicable to a fixture',
    toolPermissions: ['filesystem read'],
    repository: { commit: '91c5e01', branch: 'experiment/outcome-strategy' },
    inputs: {
      scenarioRef: 'evals/scenarios/OS2-01.json',
      scenarioSha256: hashes.scenario,
      promptRef: 'prompts/EXPERIMENT-PROMPT.md',
      promptSha256: hashes.prompt
    },
    rawOutput: { path: rawPath, sha256: rawSha, transcriptRef: null },
    measurement: {
      hostReported: { status: 'NOT_AVAILABLE', reason: 'fixture' },
      computed: {
        status: 'COMPUTED_FROM_TEXT',
        notBillingTelemetry: true,
        counting: { method: 'chars-div-4', version: '1', approximate: true, description: 'fixture' },
        inputTextSha256: [hashes.scenario],
        outputTextSha256: rawSha,
        inputTokens: 1000,
        outputTokens: 500,
        cost: {
          currency: 'USD',
          amount: 0.0125,
          referencePrice: { label: 'fixture', inputPerMTok: 5, outputPerMTok: 15, source: 'https://example.com/price', retrievedAt: '2026-12-04', applicability: 'REFERENCE_PRICE_MODEL_IDENTITY_UNKNOWN' }
        }
      },
      latency: { status: 'OBSERVED', startedAt: '2026-12-04T12:00:00+02:00', endedAt: '2026-12-04T12:00:05+02:00', seconds: 5, scope: 'fixture' }
    },
    observations: {
      measurementStatus: 'MEASURED',
      toolCalls: 0,
      researchActions: 0,
      userQuestions: 0,
      humanInterventions: 0,
      artifactsWritten: 1
    },
    limitations: ['Self-test fixture: no execution took place.']
  });

  writeJson(at('results/runs/OS2-01/baseline.json'), {
    schemaVersion: 1,
    runId: 'OS2-01:BASELINE',
    scenarioId: 'OS2-01',
    arm: 'BASELINE',
    provenanceStatus: 'OBSERVED',
    reason: 'Self-test fixture standing in for an observed run.',
    execution: execution('BASELINE', 'results/outputs/OS2-01/baseline.raw.txt', hashes.raw),
    designProgramId: artifactDoc.designProgramId,
    designDecisions: [{ id: 'D1', target: 'HIERARCHY', decision: 'Fixture decision.', basis: 'PROJECT_CONTEXT' }],
    limitations: ['Self-test fixture.']
  });

  writeJson(at('results/runs/OS2-01/candidate.json'), {
    schemaVersion: 1,
    runId: 'OS2-01:CANDIDATE',
    scenarioId: 'OS2-01',
    arm: 'CANDIDATE',
    provenanceStatus: 'OBSERVED',
    reason: 'Self-test fixture standing in for an observed run.',
    execution: execution('CANDIDATE', 'results/outputs/OS2-01/candidate.artifact.json', hashes.artifact),
    designProgramId: artifactDoc.designProgramId,
    designDecisions: [{ id: 'D1', target: 'HIERARCHY', decision: 'Fixture decision.', basis: 'STRATEGY_ARTIFACT' }],
    strategyArtifact: {
      path: 'results/outputs/OS2-01/candidate.artifact.json',
      sha256: hashes.artifact,
      recordId: artifactDoc.id
    },
    limitations: ['Self-test fixture.']
  });

  for (const arm of ['BASELINE', 'CANDIDATE']) {
    writeJson(at(`results/not-run/OS2-02.${arm}.json`), {
      schemaVersion: 1,
      runId: `OS2-02:${arm}`,
      scenarioId: 'OS2-02',
      arm,
      provenanceStatus: 'NOT_RUN',
      reason: 'Self-test fixture: declares an arm that was never executed.',
      designProgramId: artifactDoc.designProgramId,
      designDecisions: [],
      limitations: ['Self-test fixture.']
    });
  }

  const dimensions = {};
  for (const dim of [
    'productTruth',
    'audienceContext',
    'outcomeClarity',
    'valueMessageQuality',
    'evidenceIntegrity',
    'actionTaskSemantics',
    'downstreamImpact',
    'scopeDiscipline',
    'userBurden',
    'safetyAutonomy',
    'cost'
  ]) {
    dimensions[dim] = { baseline: 2, candidate: 3 };
  }

  writeJson(at('results/scorecards/OS2-01.json'), {
    schemaVersion: 1,
    scenarioId: 'OS2-01',
    rubricRef: 'evals/rubric/scorecard-rubric.json',
    reviewer: {
      identity: 'SAME_MODEL_REVIEW',
      sessionRef: 'validator self-test',
      blindPresentation: false,
      mappingWithheldFromReviewer: false,
      materialsSeen: ['fixture'],
      provenanceNote: 'Self-test fixture; no review took place.'
    },
    arms: { baselineRunRef: 'OS2-01:BASELINE', candidateRunRef: 'OS2-01:CANDIDATE' },
    comparisonVerdict: 'LIMITED',
    confidence: 'REDUCED',
    dimensions,
    criticalFindings: [],
    finding: 'Fixture finding.',
    changedDecisions: 1,
    decisionCount: 1
  });

  const deps = { root: dir, validateArtifact };
  const state = loadExecutionState(dir);

  writeJson(
    at('results/SUMMARY.json'),
    computeSummary(state, {
      commit: '91c5e01',
      generatedAt: '2026-12-04T03:00:00+02:00',
      evidenceClasses: [
        { class: 'STATIC_CONTRACT_VALIDATION', status: 'OBSERVED', detail: 'fixture' },
        { class: 'NEGATIVE_FIXTURES', status: 'OBSERVED', detail: 'fixture' },
        { class: 'OBSERVED_RUNS', status: 'NOT_RUN', detail: 'fixture' },
        { class: 'INDEPENDENT_REVIEW', status: 'NOT_RUN', detail: 'fixture' },
        { class: 'RENDERED_ARTIFACT', status: 'NOT_AVAILABLE', detail: 'fixture' },
        { class: 'COST_MEASUREMENT', status: 'NOT_AVAILABLE', detail: 'fixture' },
        { class: 'HISTORICAL_FIRST_PASS', status: 'OBSERVED', detail: 'fixture' }
      ],
      recommendation: { decision: 'REVISE', confidence: 'LOW', basis: 'fixture', unresolved: ['fixture'] },
      limitations: ['Self-test fixture.']
    })
  );

  const fullState = loadExecutionState(dir);
  // A state that satisfies every rule must produce zero errors. If it does not, the
  // rules are wrong and every negative fixture below proves nothing.
  const validErrors = checkExecution(fullState, deps);
  const summaryErrors = validErrors.length === 0 ? [] : checkExecution(fullState, deps);
  const cases = executionNegativeFixtures(fullState, deps);
  fs.rmSync(dir, { recursive: true, force: true });

  return { validErrors, summaryErrors, cases };
}
