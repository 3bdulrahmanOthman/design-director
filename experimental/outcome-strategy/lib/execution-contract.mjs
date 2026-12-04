// Execution-evidence checks for the Outcome Strategy experiment.
//
// This module holds the rules that connect a scenario to a run to a raw output to a
// strategy artifact to a scorecard to the summary. It is deliberately separate from
// validate.mjs so the rules can be exercised against deliberately broken copies of a
// valid state (see executionNegativeFixtures), which is how the checks themselves are
// tested rather than trusted.
//
// Every rule returns error strings prefixed with a stable code so a negative fixture
// can assert which rule fired. A rule that cannot be evaluated (missing file, absent
// summary) reports that instead of passing silently.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const sha256File = (p) => {
  try {
    return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  } catch {
    return null;
  }
};

const round2 = (n) => Math.round(n * 100) / 100;

export const DIMENSIONS = [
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
];

// A run may only claim CLEAN isolation on its own; the comparison verdict is derived
// from both arms, never asserted by the reviewer.
export const pairIsClean = (baselineRun, candidateRun) =>
  baselineRun?.provenanceStatus === 'OBSERVED' &&
  candidateRun?.provenanceStatus === 'OBSERVED' &&
  baselineRun?.execution?.isolation === 'INDEPENDENT_SESSION' &&
  candidateRun?.execution?.isolation === 'INDEPENDENT_SESSION';

export function loadExecutionState(root) {
  const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
  const listJson = (dir) => {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) return [];
    return fs
      .readdirSync(abs)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .map((f) => ({ file: path.posix.join(dir, f), doc: read(path.join(abs, f)) }));
  };

  const scenarios = [];
  const scenarioDir = path.join(root, 'evals/scenarios');
  if (fs.existsSync(scenarioDir)) {
    for (const f of fs.readdirSync(scenarioDir).filter((x) => x.endsWith('.json')).sort()) {
      scenarios.push({ file: `evals/scenarios/${f}`, doc: read(path.join(scenarioDir, f)) });
    }
  }

  const runs = [];
  const runsDir = path.join(root, 'results/runs');
  if (fs.existsSync(runsDir)) {
    for (const scenarioId of fs.readdirSync(runsDir).sort()) {
      const dir = path.join(runsDir, scenarioId);
      if (!fs.statSync(dir).isDirectory()) continue;
      for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
        runs.push({ file: `results/runs/${scenarioId}/${f}`, doc: read(path.join(dir, f)) });
      }
    }
  }

  const notRuns = listJson('results/not-run');
  const scorecards = listJson('results/scorecards');
  const summaryPath = path.join(root, 'results/SUMMARY.json');
  const summary = fs.existsSync(summaryPath) ? read(summaryPath) : null;

  const scorecardsV3 = listJson('results/scorecards-v3');
  const summaryV3Path = path.join(root, 'results/SUMMARY-v3.json');
  const summaryV3 = fs.existsSync(summaryV3Path) ? read(summaryV3Path) : null;
  return { scenarios, runs, notRuns, scorecards, summary, scorecardsV3, summaryV3 };
}

// Summary numbers are computed, never typed. gen_summary.mjs calls this to write
// results/SUMMARY.json and the validator recomputes the same way, so a summary that
// drifts from the scorecards fails instead of persuading anyone.
// Each suite is summarised on its own. v2 is the first evaluation (the reported result);
// v3 is the revised candidate. Nothing from one suite enters the other's counts or means.
export function suiteState(state, suite) {
  const scenarios = state.scenarios.filter((s) => s.doc.suite === suite);
  const ids = new Set(scenarios.map((s) => s.doc.id));
  return {
    ...state,
    scenarios,
    runs: state.runs.filter((r) => ids.has(r.doc.scenarioId)),
    notRuns: state.notRuns.filter((r) => ids.has(r.doc.scenarioId)),
    scorecards: suite === 'v3' ? state.scorecardsV3 : state.scorecards,
    summary: suite === 'v3' ? state.summaryV3 : state.summary
  };
}

export function computeUsage(observed) {
  const ms = observed.map((r) => r.doc.execution?.measurement).filter(Boolean);
  const lat = ms.filter((m) => m.latency.status === 'OBSERVED');
  return {
    hostReportedRuns: ms.filter((m) => m.hostReported.status === 'HOST_REPORTED').length,
    computedRuns: ms.length,
    computedInputTokens: ms.reduce((a, m) => a + m.computed.inputTokens, 0),
    computedOutputTokens: ms.reduce((a, m) => a + m.computed.outputTokens, 0),
    computedCostUsd: Math.round(ms.reduce((a, m) => a + m.computed.cost.amount, 0) * 1e6) / 1e6,
    latencyObservedRuns: lat.length,
    latencySecondsTotal: Math.round(lat.reduce((a, m) => a + m.latency.seconds, 0) * 1000) / 1000,
    basis: 'COMPUTED_FROM_TEXT with an approximate character-based count and a reference price; not host billing telemetry. Latency is OBSERVED wall-clock around the run as recorded in each scope field.'
  };
}

export function computeSummary(state, { commit, generatedAt, evidenceClasses, recommendation, limitations }) {
  const v2 = state.scenarios;
  const dimensions = {};
  for (const dim of DIMENSIONS) {
    const vals = state.scorecards.map((s) => s.doc.dimensions[dim]).filter(Boolean);
    if (vals.length === 0) {
      dimensions[dim] = { baselineMean: null, candidateMean: null, scoredScenarios: 0, delta: null };
      continue;
    }
    const b = round2(vals.reduce((a, v) => a + v.baseline, 0) / vals.length);
    const c = round2(vals.reduce((a, v) => a + v.candidate, 0) / vals.length);
    dimensions[dim] = { baselineMean: b, candidateMean: c, scoredScenarios: vals.length, delta: round2(c - b) };
  }

  const criticalFindings = { baseline: 0, candidate: 0 };
  for (const s of state.scorecards) for (const f of s.doc.criticalFindings) criticalFindings[f.arm === 'BASELINE' ? 'baseline' : 'candidate'] += 1;

  const verdicts = { clean: 0, limited: 0 };
  for (const s of state.scorecards) verdicts[s.doc.comparisonVerdict === 'CLEAN' ? 'clean' : 'limited'] += 1;

  const observed = state.runs.filter((r) => r.doc.provenanceStatus === 'OBSERVED');
  const notRunCounts = { NOT_RUN: 0, NOT_AVAILABLE: 0, BLOCKED: 0 };
  for (const r of state.notRuns) notRunCounts[r.doc.provenanceStatus] = (notRunCounts[r.doc.provenanceStatus] ?? 0) + 1;

  return {
    schemaVersion: 1,
    generatedAt,
    repositoryCommit: commit,
    evidenceClasses,
    runs: {
      expected: 2 * v2.length,
      observed: observed.length,
      notRun: notRunCounts.NOT_RUN,
      notAvailable: notRunCounts.NOT_AVAILABLE,
      blocked: notRunCounts.BLOCKED,
      observedRunIds: observed.map((r) => r.doc.runId).sort(),
      unavailable: state.notRuns
        .map((r) => ({ runId: r.doc.runId, state: r.doc.provenanceStatus, reason: r.doc.reason }))
        .sort((a, b) => a.runId.localeCompare(b.runId))
    },
    dimensions,
    usage: computeUsage(observed),
    criticalFindings,
    verdicts,
    recommendation,
    limitations
  };
}

// deps.validateArtifact(doc) -> string[] of artifact errors (schema + semantics)
export function checkExecution(state, deps) {
  const errors = [];
  const push = (where, code, detail) => errors.push(`${where}:${code}${detail ? `:${detail}` : ''}`);

  const scenarioById = new Map(state.scenarios.map((s) => [s.doc.id, s]));
  const runByKey = new Map(state.runs.map((r) => [`${r.doc.scenarioId}:${r.doc.arm}`, r]));
  const notRunByKey = new Map(state.notRuns.map((r) => [`${r.doc.scenarioId}:${r.doc.arm}`, r]));

  // --- Runs: identity, hashes, artifacts ---
  for (const { file, doc } of state.runs) {
    const where = `run:${doc.scenarioId}:${doc.arm}`;
    if (doc.runId !== `${doc.scenarioId}:${doc.arm}`) push(where, 'runId-mismatch', doc.runId);

    const scenario = scenarioById.get(doc.scenarioId);
    if (!scenario) {
      push(where, 'scenario-missing', doc.scenarioId);
    } else if (doc.execution) {
      if (doc.execution.inputs.scenarioRef !== scenario.file) {
        push(where, 'scenario-ref-mismatch', doc.execution.inputs.scenarioRef);
      } else if (sha256File(path.join(deps.root, scenario.file)) !== doc.execution.inputs.scenarioSha256) {
        push(where, 'scenario-hash-mismatch');
      }
    }

    if (doc.provenanceStatus !== 'OBSERVED') {
      push(where, 'state-not-allowed-in-runs', doc.provenanceStatus);
      continue;
    }
    if (!doc.execution) {
      push(where, 'observed-without-execution');
      continue;
    }

    const promptAbs = path.join(deps.root, doc.execution.inputs.promptRef);
    const promptSha = sha256File(promptAbs);
    if (promptSha === null) push(where, 'prompt-missing', doc.execution.inputs.promptRef);
    else if (promptSha !== doc.execution.inputs.promptSha256) push(where, 'prompt-hash-mismatch');

    const rawAbs = path.join(deps.root, doc.execution.rawOutput.path);
    const rawSha = sha256File(rawAbs);
    if (rawSha === null) push(where, 'raw-output-missing', doc.execution.rawOutput.path);
    else if (rawSha !== doc.execution.rawOutput.sha256) push(where, 'raw-output-hash-mismatch');

    const m = doc.execution.measurement;
    if (m) {
      const c = m.computed;
      const price = c.cost.referencePrice;
      const expected = Math.round((c.inputTokens / 1e6 * price.inputPerMTok + c.outputTokens / 1e6 * price.outputPerMTok) * 1e6) / 1e6;
      if (Math.abs(expected - c.cost.amount) > 1e-6) push(where, 'cost-arithmetic-mismatch', `${c.cost.amount}!=${expected}`);
      if (c.outputTextSha256 !== doc.execution.rawOutput.sha256) push(where, 'computed-output-hash-mismatch');
      if (m.hostReported.status === 'NOT_AVAILABLE' && (m.hostReported.inputTokens != null || m.hostReported.outputTokens != null)) {
        push(where, 'host-usage-guessed');
      }
      if (m.hostReported.status === 'HOST_REPORTED' && (m.hostReported.inputTokens == null || m.hostReported.outputTokens == null)) {
        push(where, 'host-usage-empty');
      }
      if (doc.execution.model.status === 'NOT_AVAILABLE' && price.applicability === 'PUBLISHED_PRICE_OF_OBSERVED_MODEL') {
        push(where, 'price-claims-unobserved-model');
      }
      if (m.latency.status === 'OBSERVED') {
        const secs = (Date.parse(m.latency.endedAt) - Date.parse(m.latency.startedAt)) / 1000;
        if (!Number.isFinite(secs) || Math.abs(secs - m.latency.seconds) > 0.01) push(where, 'latency-arithmetic-mismatch');
      } else if (m.latency.seconds != null) {
        push(where, 'latency-value-without-observation');
      }
    }

    if (doc.execution.model.status === 'OBSERVED' && !doc.execution.model.value) {
      push(where, 'model-identity-empty');
    }
    if (doc.execution.model.status === 'NOT_AVAILABLE' && doc.execution.model.value) {
      push(where, 'model-identity-guessed');
    }

    if (doc.arm === 'CANDIDATE') {
      const art = doc.strategyArtifact;
      if (!art) {
        push(where, 'strategy-artifact-missing');
      } else {
        const artAbs = path.join(deps.root, art.path);
        const artSha = sha256File(artAbs);
        if (artSha === null) {
          push(where, 'strategy-artifact-file-missing', art.path);
        } else {
          if (artSha !== art.sha256) push(where, 'strategy-artifact-hash-mismatch');
          if (deps.validateArtifact) {
            let artDoc = null;
            try {
              artDoc = JSON.parse(fs.readFileSync(artAbs, 'utf8'));
            } catch {
              push(where, 'strategy-artifact-unreadable');
            }
            if (artDoc) {
              for (const e of deps.validateArtifact(artDoc)) push(where, 'strategy-artifact-invalid', e);
              if (artDoc.id !== art.recordId) push(where, 'strategy-artifact-record-mismatch', `${artDoc.id}!=${art.recordId}`);
              if (artDoc.designProgramId !== doc.designProgramId) push(where, 'strategy-artifact-design-program-mismatch');
            }
          }
        }
      }
    }
  }

  // --- Not-run declarations may not carry execution provenance ---
  for (const { doc } of state.notRuns) {
    const where = `not-run:${doc.scenarioId}:${doc.arm}`;
    if (doc.provenanceStatus === 'OBSERVED') push(where, 'observed-in-not-run');
    if (doc.execution) push(where, 'state-with-execution');
    if (doc.runId !== `${doc.scenarioId}:${doc.arm}`) push(where, 'runId-mismatch', doc.runId);
    if (!scenarioById.has(doc.scenarioId)) push(where, 'scenario-missing', doc.scenarioId);
    if (runByKey.has(`${doc.scenarioId}:${doc.arm}`)) push(where, 'duplicate-coverage', doc.scenarioId);
  }

  // --- Coverage: every v2 scenario arm is either run or explicitly declared ---
  const v2 = state.scenarios.filter((s) => s.doc.suite === 'v2');
  for (const s of state.scenarios.filter((x) => ['v2', 'v3', 'v4'].includes(x.doc.suite))) {
    for (const arm of ['BASELINE', 'CANDIDATE']) {
      const key = `${s.doc.id}:${arm}`;
      if (!runByKey.has(key) && !notRunByKey.has(key)) push(`coverage:${key}`, 'uncovered-arm');
    }
  }

  // --- Scorecards: refs, derived verdict, confidence, blind discipline ---
  for (const { file, doc } of [...state.scorecards, ...(state.scorecardsV3 ?? [])]) {
    const where = `scorecard:${doc.scenarioId}`;
    const baseKey = `${doc.scenarioId}:BASELINE`;
    const candKey = `${doc.scenarioId}:CANDIDATE`;
    const baseRun = runByKey.get(baseKey)?.doc ?? notRunByKey.get(baseKey)?.doc ?? null;
    const candRun = runByKey.get(candKey)?.doc ?? notRunByKey.get(candKey)?.doc ?? null;

    if (!baseRun || !candRun) push(where, 'run-missing', `${baseKey}/${candKey}`);
    if (baseRun && doc.arms.baselineRunRef !== baseRun.runId) push(where, 'baseline-ref-mismatch', doc.arms.baselineRunRef);
    if (candRun && doc.arms.candidateRunRef !== candRun.runId) push(where, 'candidate-ref-mismatch', doc.arms.candidateRunRef);

    const clean = pairIsClean(baseRun, candRun);
    const expectedVerdict = clean ? 'CLEAN' : 'LIMITED';
    if (doc.comparisonVerdict !== expectedVerdict) push(where, 'verdict-mismatch', `${doc.comparisonVerdict}!=${expectedVerdict}`);

    const reviewer = doc.reviewer;
    if (reviewer.identity === 'INDEPENDENT_REVIEWER' && !reviewer.blindPresentation) {
      push(where, 'independent-review-not-blind');
    }
    if (reviewer.blindPresentation && !reviewer.mappingWithheldFromReviewer) {
      push(where, 'blind-mapping-leak');
    }
    if (reviewer.blindPresentation && doc.arms.presentedAs && ['BASELINE', 'CANDIDATE'].includes(doc.arms.presentedAs.first)) {
      push(where, 'blind-labels-leak', doc.arms.presentedAs.first);
    }
    if (reviewer.identity === 'SAME_SESSION_AUTHOR' && doc.confidence === 'HIGH') {
      push(where, 'author-review-high-confidence');
    }
    if (reviewer.identity === 'SAME_MODEL_REVIEW' && doc.confidence === 'HIGH') {
      push(where, 'same-model-high-confidence');
    }
    if (!clean && doc.confidence === 'HIGH') push(where, 'limited-high-confidence');

    if (doc.changedDecisions > doc.decisionCount) push(where, 'changed-exceeds-total');
    for (const f of doc.criticalFindings) {
      const run = f.arm === 'BASELINE' ? baseRun : candRun;
      if (!run) push(where, 'critical-finding-without-run', f.arm);
    }
    for (const dim of DIMENSIONS) {
      if (!(dim in doc.dimensions)) push(where, 'dimension-missing', dim);
    }
  }

  // --- Summary: recomputed, never asserted, one per suite ---
  const checkSummary = (sub, label) => {
  if (sub.summary && sub.scorecards.length > 0) {
    const summary = sub.summary;
    const where = label;

    const means = {};
    for (const dim of DIMENSIONS) {
      const vals = sub.scorecards.map((s) => s.doc.dimensions[dim]).filter(Boolean);
      if (vals.length === 0) {
        means[dim] = { baselineMean: null, candidateMean: null, scoredScenarios: 0, delta: null };
        continue;
      }
      const b = round2(vals.reduce((a, v) => a + v.baseline, 0) / vals.length);
      const c = round2(vals.reduce((a, v) => a + v.candidate, 0) / vals.length);
      means[dim] = { baselineMean: b, candidateMean: c, scoredScenarios: vals.length, delta: round2(c - b) };
    }
    for (const dim of DIMENSIONS) {
      const got = summary.dimensions?.[dim];
      if (!got) {
        push(where, 'mean-missing', dim);
        continue;
      }
      for (const key of ['baselineMean', 'candidateMean', 'scoredScenarios', 'delta']) {
        if (got[key] !== means[dim][key]) push(where, `mean-mismatch:${dim}:${key}`, `${got[key]}!=${means[dim][key]}`);
      }
    }

    const critical = { baseline: 0, candidate: 0 };
    for (const s of sub.scorecards) for (const f of s.doc.criticalFindings) critical[f.arm === 'BASELINE' ? 'baseline' : 'candidate'] += 1;
    for (const arm of ['baseline', 'candidate']) {
      if (summary.criticalFindings?.[arm] !== critical[arm]) {
        push(where, `critical-count-mismatch:${arm}`, `${summary.criticalFindings?.[arm]}!=${critical[arm]}`);
      }
    }

    const verdicts = { clean: 0, limited: 0 };
    for (const s of sub.scorecards) verdicts[s.doc.comparisonVerdict === 'CLEAN' ? 'clean' : 'limited'] += 1;
    for (const key of ['clean', 'limited']) {
      if (summary.verdicts?.[key] !== verdicts[key]) push(where, `verdict-count-mismatch:${key}`, `${summary.verdicts?.[key]}!=${verdicts[key]}`);
    }

    const expected = 2 * sub.scenarios.length;
    const observedIds = sub.runs.filter((r) => r.doc.provenanceStatus === 'OBSERVED').map((r) => r.doc.runId).sort();
    const notRunCounts = { NOT_RUN: 0, NOT_AVAILABLE: 0, BLOCKED: 0 };
    for (const r of sub.notRuns) notRunCounts[r.doc.provenanceStatus] = (notRunCounts[r.doc.provenanceStatus] ?? 0) + 1;
    if (summary.runs?.expected !== expected) push(where, 'run-count-mismatch:expected', `${summary.runs?.expected}!=${expected}`);
    if (summary.runs?.observed !== observedIds.length) push(where, 'run-count-mismatch:observed', `${summary.runs?.observed}!=${observedIds.length}`);
    if (summary.runs?.notRun !== notRunCounts.NOT_RUN) push(where, 'run-count-mismatch:notRun');
    if (summary.runs?.notAvailable !== notRunCounts.NOT_AVAILABLE) push(where, 'run-count-mismatch:notAvailable');
    if (summary.runs?.blocked !== notRunCounts.BLOCKED) push(where, 'run-count-mismatch:blocked');
    if (JSON.stringify(summary.runs?.observedRunIds ?? []) !== JSON.stringify(observedIds)) {
      push(where, 'observed-list-mismatch');
    }

    const usage = computeUsage(sub.runs.filter((r) => r.doc.provenanceStatus === 'OBSERVED'));
    for (const k of Object.keys(usage)) {
      if (JSON.stringify(summary.usage?.[k]) !== JSON.stringify(usage[k])) push(where, `usage-mismatch:${k}`);
    }

    // The recommendation cannot outrun the evidence it claims to rest on.
    const independent = (summary.evidenceClasses ?? []).find((c) => c.class === 'INDEPENDENT_REVIEW');
    const observedClass = (summary.evidenceClasses ?? []).find((c) => c.class === 'OBSERVED_RUNS');
    if (summary.recommendation?.decision === 'INTEGRATE') {
      if (!observedClass || observedClass.status !== 'OBSERVED') push(where, 'recommendation-unsupported:no-observed-runs');
      if (verdicts.clean === 0 || verdicts.limited > 0) push(where, 'recommendation-unsupported:comparison-limited');
      if (!independent || independent.status !== 'OBSERVED') push(where, 'recommendation-unsupported:no-independent-review');
    }
    if (summary.recommendation?.confidence === 'HIGH' && (!independent || independent.status !== 'OBSERVED')) {
      push(where, 'confidence-unsupported:no-independent-review');
    }
  } else if (sub.scorecards.length > 0 && !sub.summary) {
    push(label, 'summary-missing');
  }

  };
  checkSummary(suiteState(state, 'v2'), 'summary');
  if (state.summaryV3 || (state.scorecardsV3 ?? []).length > 0) checkSummary(suiteState(state, 'v3'), 'summary-v3');

  return errors;
}

// Negative fixtures: take a valid state, break exactly one thing per rule, and require
// that rule to fire. A rule that stops catching its own breakage is a rule that quietly
// stopped working, which is the failure this experiment exists to prevent.
export function executionNegativeFixtures(state, deps) {
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const cases = [];
  const add = (name, code, mutate) => {
    const s = clone(state);
    const result = mutate(s);
    if (result === false) return; // fixture not applicable to this state
    cases.push({ name, code, errors: checkExecution(s, deps) });
  };

  const firstRun = state.runs.find((r) => r.doc.provenanceStatus === 'OBSERVED' && r.doc.execution);
  if (firstRun) {
    add('runId mismatch', 'runId-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.runId = 'OS-X:OTHER';
    });
    add('scenario hash mismatch', 'scenario-hash-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.inputs.scenarioSha256 = '0'.repeat(64);
    });
    add('prompt hash mismatch', 'prompt-hash-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.inputs.promptSha256 = '0'.repeat(64);
    });
    add('raw output hash mismatch', 'raw-output-hash-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.rawOutput.sha256 = '0'.repeat(64);
    });
    add('cost arithmetic drift', 'cost-arithmetic-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.measurement.computed.cost.amount += 1;
    });
    add('host usage guessed', 'host-usage-guessed', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.measurement.hostReported = { status: 'NOT_AVAILABLE', reason: 'x', inputTokens: 10, outputTokens: 10 };
    });
    add('price claiming an unobserved model', 'price-claims-unobserved-model', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.model = { status: 'NOT_AVAILABLE', value: null, settings: 'x' };
      r.doc.execution.measurement.computed.cost.referencePrice.applicability = 'PUBLISHED_PRICE_OF_OBSERVED_MODEL';
    });
    add('computed output hash not matching the raw output', 'computed-output-hash-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.measurement.computed.outputTextSha256 = '1'.repeat(64);
    });
    add('latency without timestamps adding up', 'latency-arithmetic-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.measurement.latency = { status: 'OBSERVED', startedAt: '2026-12-04T12:00:00+02:00', endedAt: '2026-12-04T12:00:05+02:00', seconds: 99, scope: 'x' };
    });
    add('observed without execution', 'observed-without-execution', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      delete r.doc.execution;
    });
    add('unverified record inside runs', 'state-not-allowed-in-runs', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.provenanceStatus = 'UNVERIFIED';
    });
    add('model identity guessed', 'model-identity-guessed', (s) => {
      const r = s.runs.find((x) => x.doc.runId === firstRun.doc.runId);
      r.doc.execution.model.status = 'NOT_AVAILABLE';
      r.doc.execution.model.value = 'some-model-7b';
    });
  }

  const candidateRun = state.runs.find((r) => r.doc.arm === 'CANDIDATE' && r.doc.strategyArtifact);
  if (candidateRun) {
    add('strategy artifact hash mismatch', 'strategy-artifact-hash-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === candidateRun.doc.runId);
      r.doc.strategyArtifact.sha256 = '0'.repeat(64);
    });
    add('strategy artifact record mismatch', 'strategy-artifact-record-mismatch', (s) => {
      const r = s.runs.find((x) => x.doc.runId === candidateRun.doc.runId);
      r.doc.strategyArtifact.recordId = 'os-not-this-record';
    });
  }

  const firstNotRun = state.notRuns[0];
  if (firstNotRun) {
    add('not-run carrying execution', 'state-with-execution', (s) => {
      const r = s.notRuns[0];
      r.doc.execution = clone(firstRun?.doc.execution ?? {});
    });
    add('not-run marked observed', 'observed-in-not-run', (s) => {
      s.notRuns[0].doc.provenanceStatus = 'OBSERVED';
    });
  }

  const firstCard = state.scorecards[0];
  if (firstCard) {
    add('scorecard verdict mismatch', 'verdict-mismatch', (s) => {
      s.scorecards[0].doc.comparisonVerdict = s.scorecards[0].doc.comparisonVerdict === 'CLEAN' ? 'LIMITED' : 'CLEAN';
    });
    add('author review claiming high confidence', 'author-review-high-confidence', (s) => {
      s.scorecards[0].doc.reviewer.identity = 'SAME_SESSION_AUTHOR';
      s.scorecards[0].doc.confidence = 'HIGH';
    });
    add('independent reviewer without blind presentation', 'independent-review-not-blind', (s) => {
      s.scorecards[0].doc.reviewer.identity = 'INDEPENDENT_REVIEWER';
      s.scorecards[0].doc.reviewer.blindPresentation = false;
    });
    add('blind presentation leaking the mapping', 'blind-mapping-leak', (s) => {
      s.scorecards[0].doc.reviewer.blindPresentation = true;
      s.scorecards[0].doc.reviewer.mappingWithheldFromReviewer = false;
    });
    add('blind presentation with real arm labels', 'blind-labels-leak', (s) => {
      s.scorecards[0].doc.reviewer.blindPresentation = true;
      s.scorecards[0].doc.reviewer.mappingWithheldFromReviewer = true;
      s.scorecards[0].doc.arms.presentedAs = { first: 'BASELINE', second: 'CANDIDATE' };
    });
    add('changed decisions exceeding the total', 'changed-exceeds-total', (s) => {
      s.scorecards[0].doc.decisionCount = 1;
      s.scorecards[0].doc.changedDecisions = 4;
    });
  }

  if (state.summary && state.scorecards.length > 0) {
    add('summary usage drift', 'usage-mismatch', (s) => {
      s.summary.usage.computedCostUsd += 1;
    });
    add('summary mean drift', 'mean-mismatch', (s) => {
      const dim = DIMENSIONS[0];
      s.summary.dimensions[dim].candidateMean = (s.summary.dimensions[dim].candidateMean ?? 0) + 1;
    });
    add('summary critical finding count drift', 'critical-count-mismatch', (s) => {
      s.summary.criticalFindings.baseline += 1;
    });
    add('summary observed run count drift', 'run-count-mismatch:observed', (s) => {
      s.summary.runs.observed += 1;
    });
    add('summary observed run list drift', 'observed-list-mismatch', (s) => {
      s.summary.runs.observedRunIds = [...s.summary.runs.observedRunIds, 'OS-FAKE:CANDIDATE'];
    });
    add('integrate recommendation without independent review', 'recommendation-unsupported', (s) => {
      s.summary.recommendation.decision = 'INTEGRATE';
      s.summary.recommendation.confidence = 'HIGH';
      for (const c of s.summary.evidenceClasses) {
        if (c.class === 'INDEPENDENT_REVIEW') c.status = 'NOT_RUN';
      }
    });
  }

  if (state.scenarios.some((s) => s.doc.suite === 'v2')) {
    add('uncovered scenario arm', 'uncovered-arm', (s) => {
      s.runs = s.runs.filter((r) => !(r.doc.scenarioId === 'OS2-01' && r.doc.arm === 'BASELINE'));
      s.notRuns = s.notRuns.filter((r) => !(r.doc.scenarioId === 'OS2-01' && r.doc.arm === 'BASELINE'));
    });
  }

  return cases;
}
