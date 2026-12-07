#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
const body = skill.slice(skill.indexOf('\n---\n', 4) + 5);
const lines = body.split(/\r?\n/).length;
const forbidden = [
  'must run the full lifecycle',
  'always research',
  'load all tools',
  'use every MCP',
  'always generate 3 directions'
];
for (const phrase of forbidden) {
  if (skill.toLowerCase().includes(phrase)) {
    console.error(`CONTEXT_BAD_PATTERN: ${phrase}`);
    process.exit(2);
  }
}
// AM-03 replaces the saturated 480-line legacy entrypoint with a 150–200 body-line
// router. Specialist contracts stay in their canonical owner modules and are
// checked there by the test suite; the Entry Skill only routes to those owners.
// Keep both boundaries enforced in this context audit and validate-skill.mjs.
if (lines < 150 || lines > 200) {
  console.error(`SKILL_BODY_OUTSIDE_AM03_TARGET:${lines}`);
  process.exit(2);
}
const requiredConcepts = ['progressive disclosure','capability-first','smallest workflow','recovery','rationale','research','tool loading','domain pack','visual_artifact_generation','visual_inspection','context eviction','overview first','targeted regions','no material progress means stop','rendered evidence','validate-runtime-artifact.mjs','render again (mandatory for visual candidates)','validation record','render attestation'];
for (const c of requiredConcepts) if (!skill.toLowerCase().includes(c)) {
  console.error(`SKILL_MISSING_CONCEPT:${c}`); process.exit(2);
}
const inspection = fs.readFileSync(path.join(root, 'capabilities/visual-inspection.md'), 'utf8');
const inspectionRequired = ['same artifact','same unit','no new evidence','maxAttemptsPerUnit','maxExpansions','maxStalledActions','stalled','REUSED','UNRESOLVED','context eviction','validate-visual-inspection.mjs','mandatory rendered inspection','validate-rendered-evidence.mjs','Edge, Chrome, or Chromium headless','render attestation'];
for (const c of inspectionRequired) if (!inspection.toLowerCase().includes(c.toLowerCase())) {
  console.error(`INSPECTION_MISSING_CONCEPT:${c}`); process.exit(2);
}
const efficiency = fs.readFileSync(path.join(root, 'policies/efficiency.md'), 'utf8');
for (const c of ['visualReads','visualRetries','visualExpansions']) if (!efficiency.includes(c)) {
  console.error(`EFFICIENCY_MISSING_CONCEPT:${c}`); process.exit(2);
}
console.log(`CONTEXT_OK lines=${lines}`);
