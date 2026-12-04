#!/usr/bin/env node
// Writes results/SUMMARY.json. Numbers come from computeSummary over the run records and scorecards.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadExecutionState, suiteState, computeSummary } from '../lib/execution-contract.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const full = loadExecutionState(root);
const state = suiteState(full, 'v2');
const commit = execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim();
const summary = computeSummary(state, {
  commit,
  generatedAt: new Date().toISOString(),
  evidenceClasses: [
    { class: 'STATIC_CONTRACT_VALIDATION', status: 'OBSERVED', detail: 'node validate.mjs checks schemas, scenarios, artifacts, hashes and the summary against the files. It says nothing about output quality.' },
    { class: 'NEGATIVE_FIXTURES', status: 'OBSERVED', detail: 'Invalid fixtures and mutated evidence states are each rejected by the validator.' },
    { class: 'OBSERVED_RUNS', status: 'OBSERVED', detail: '16 runs (8 scenarios x baseline and candidate) from two separate sessions, one per arm, each handling all 8 scenarios in one pass. Same model family, model identity not exposed. Scenarios inside an arm are not isolated from each other.' },
    { class: 'INDEPENDENT_REVIEW', status: 'OBSERVED', detail: 'One blind pairwise review in a separate session with A/B mapping withheld until it returned. The reviewer states independence from the producing arms is not established, so confidence is REDUCED. Blind presentation hides the label, not the method: outputs differ in shape (full record vs decisions only).' },
    { class: 'RENDERED_ARTIFACT', status: 'NOT_RUN', detail: 'The experiment produces strategy records and design decisions, not pages. Nothing was rendered, and no page was invented to render.' },
    { class: 'COST_MEASUREMENT', status: 'OBSERVED', detail: 'Tokens and cost are COMPUTED_FROM_TEXT (chars/4 approximation, one reference price, "this text at reference price X"). Host-reported usage is NOT_AVAILABLE. Latency is OBSERVED wall-clock per session in results/sessions/SESSIONS.json (spawn to report, including queueing); per-run latency is NOT_AVAILABLE.' },
    { class: 'HISTORICAL_FIRST_PASS', status: 'NOT_AVAILABLE', detail: 'The 2026-12-03 pass has unverified execution provenance. It is kept under results/historical-2026-12-03/ and excluded from every figure here.' }
  ],
  recommendation: {
    decision: 'REVISE',
    confidence: 'REDUCED',
    basis: 'The blind reviewer preferred the candidate in 7 of 8 scenarios (baseline in OS2-07), with high reviewer confidence only on OS2-05. That is one reviewer whose independence is not established, same model family, 8 scenarios, one pass per arm. The candidate also has contract violations in its own records (results/ARTIFACT-CONFORMANCE.json) and a higher computed cost. The reviewer notes that record-heavy outputs score higher on traceability dimensions by construction. This supports continued work, not integration.',
    unresolved: [
      'Repeat runs: one pass per arm cannot separate method from variance.',
      'Reviewer from a different model family, or a human.',
      'Whether decisions-only baseline plus a thin evidence field closes the gap at lower cost.',
      'Candidate conformance failures (activation basis, valueProposition refs, inferred assumptions without evidence).',
      'Architectural decisions D1 and D2 in ARCHITECTURE-DECISIONS.md need owner approval.'
    ]
  },
  limitations: [
    'Same model family across arms and reviewer; model identity not exposed by any session.',
    'One session per arm covered all 8 scenarios, so scenarios are not isolated from each other.',
    'Latency includes spawn queueing; tool-call counts and host token usage are not exposed.',
    'Cost is computed from text at a reference price, not billed cost.',
    'Reviewer scores are one blind opinion; ties on OS2-03 and OS2-07 are near.',
    'No rendered artifact exists.'
  ]
});
fs.writeFileSync(path.join(root, 'results/SUMMARY.json'), `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ dimensions: summary.dimensions, usage: summary.usage, verdicts: summary.verdicts, crit: summary.criticalFindings }, null, 1));
