#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] ?? '.');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const skill = read('SKILL.md').toLowerCase();
const requiredTerms = [
  ['stitch routing','stitch'],['figma routing','figma'],['searxng recovery','searxng'],['60fps recovery','60fps'],
  ['agent-browser','agent-browser'],['rationale guard','artifact evidence'],['progressive disclosure','progressive disclosure'],
  ['design domains','domain packs'],['visual artifact generation','visual_artifact_generation'],['evidence conflicts','conflicting evidence'],['evidence conflict handling','resolve conflicts explicitly']
];
for (const [name, term] of requiredTerms) {
  if (!skill.includes(term)) { console.error(`BEHAVIOR_CONTRACT_MISSING:${name}`); process.exit(2); }
}
const scenarios = JSON.parse(read('evals/scenarios.json')).scenarios;
if (scenarios.length < 28) { console.error(`SCENARIOS_TOO_FEW:${scenarios.length}`); process.exit(2); }
const scenarioIds = new Set();
for (const s of scenarios) {
  if (!s.id || !s.domain || !s.input || !s.critical) { console.error(`SCENARIO_INCOMPLETE:${s.id ?? '<unknown>'}`); process.exit(2); }
  if (scenarioIds.has(s.id)) { console.error(`SCENARIO_DUPLICATE:${s.id}`); process.exit(2); }
  scenarioIds.add(s.id);
}
for (const id of ['conflicting-evidence','stale-cache','malformed-content','long-session']) {
  if (!scenarioIds.has(id)) { console.error(`STRESS_SCENARIO_MISSING:${id}`); process.exit(2); }
}
const evals = JSON.parse(read('evals/evals.json')).evals;
if (evals.length < 36) { console.error(`EVALS_TOO_FEW:${evals.length}`); process.exit(2); }
const evalIds = new Set(evals.map((e) => e.id));
for (const id of ['recovery-006','recovery-007','recovery-008','efficiency-006']) {
  if (!evalIds.has(id)) { console.error(`STRESS_EVAL_MISSING:${id}`); process.exit(2); }
}
console.log(`BEHAVIOR_CONTRACT_OK evals=${evals.length} scenarios=${scenarios.length} runtime=EXTERNAL`);
