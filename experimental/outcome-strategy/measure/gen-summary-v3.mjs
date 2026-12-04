#!/usr/bin/env node
// Writes results/SUMMARY-v3.json for the revised candidate (schema v3). Computed from files.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadExecutionState, suiteState, computeSummary } from '../lib/execution-contract.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const state = suiteState(loadExecutionState(root), 'v3');
const commit = execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim();
const summary = computeSummary(state, {
  commit,
  generatedAt: new Date().toISOString(),
  evidenceClasses: [
    { class: 'STATIC_CONTRACT_VALIDATION', status: 'OBSERVED', detail: 'node validate.mjs checks schema v3, activation, direction and constraint rules, scenarios, hashes and this summary against the files. It says nothing about output quality.' },
    { class: 'NEGATIVE_FIXTURES', status: 'OBSERVED', detail: '48 fixtures (including the three required D2 cases and 20 new invalid ones) and 26 routing expectations including negative and boundary cases for unjustified activation.' },
    { class: 'OBSERVED_RUNS', status: 'OBSERVED', detail: '22 runs (11 scenarios x baseline and revised candidate) from two fresh separate sessions, one per arm, each covering all 11 scenarios in one pass. Same model family, model identity not exposed. Scenarios inside an arm are not isolated from each other.' },
    { class: 'INDEPENDENT_REVIEW', status: 'OBSERVED', detail: 'One blind pairwise review in a fresh separate session, decisions only (strategy records withheld), A/B mapping withheld until it returned. Reviewer independence from the arms is NOT established, so confidence is REDUCED. Not a method comparison of the record, and not comparable to the v2 review.' },
    { class: 'RENDERED_ARTIFACT', status: 'NOT_RUN', detail: 'The experiment produces strategy records and design decisions, not pages. Nothing was rendered.' },
    { class: 'COST_MEASUREMENT', status: 'OBSERVED', detail: 'Tokens and cost are COMPUTED_FROM_TEXT (chars/4, one reference price, "this text at reference price X"). Host-reported usage is NOT_AVAILABLE. Session latency is in results/sessions/SESSIONS-v3.json; per-run latency is NOT_AVAILABLE.' },
    { class: 'HISTORICAL_FIRST_PASS', status: 'NOT_AVAILABLE', detail: 'The 2026-12-03 pass is excluded. The v2 evaluation (results/SUMMARY.json) is a separate result and is not combined with this one.' }
  ],
  recommendation: {
    decision: 'REVISE',
    confidence: 'REDUCED',
    basis: 'On decisions only, the blind reviewer preferred the baseline in all 11 scenarios. The revised candidate fixed the activation defect (6 of 11 active with a recorded material question each; 5 inactive; one remaining contract finding) but its design decisions were not preferred. Because strategy records were withheld, this does not measure the value of the record itself. One reviewer of unestablished independence, same model family, one pass per arm. Neither this result nor the v2 result (candidate preferred in 7 of 8, records included) supports integration, and the two are not comparable.',
    unresolved: [
      'Whether the candidate value lies in the record (traceability, unknowns, proof gaps) rather than in the decisions, which this review did not test.',
      'Why the candidate wrote shorter decision lists than the baseline in product-flow scenarios.',
      'OS3-04: the candidate recorded NONE where the scenario expected PRODUCT_EXPERIENCE.',
      'A reviewer of established independence, repeat runs, and a review that sees records as well as decisions.',
      'One remaining conformance finding (OS3-02 value proposition without refs).'
    ]
  },
  limitations: [
    'Decisions-only review: strategy records, activation and tool use were withheld from the reviewer.',
    'Different scenario set and a revised prompt: not comparable to the v2 evaluation.',
    'Same model family across arms and reviewer; model identity not exposed by any session.',
    'One session per arm covered all 11 scenarios, so scenarios are not isolated from each other.',
    'Reviewer independence not established; one reviewer, one pass, no inter-rater measure.',
    'Cost is computed from text at a reference price, not billed cost. Latency includes spawn queueing.',
    'No rendered artifact exists.'
  ]
});
fs.writeFileSync(path.join(root, 'results/SUMMARY-v3.json'), `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ dimensions: summary.dimensions, usage: summary.usage, verdicts: summary.verdicts, crit: summary.criticalFindings, runs: summary.runs }, null, 0));
