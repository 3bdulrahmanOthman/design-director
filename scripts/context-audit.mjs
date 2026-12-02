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
// Body-line ceiling. Re-baselined 450 -> 455 by PHASE-01 (upgrade-foundation,
// 2026-10-06, ledger-recorded): the previous 450 was exactly saturated and the
// phase must add the Visual World routing line. Re-baselined 455 -> 460 by
// PHASE-06 (upgrade-foundation, 2026-10-06, ledger-recorded): the 455 ceiling
// was nearly saturated (454) and the phase must add the Craft Floor routing
// paragraph and its progressive-disclosure map entry. The ceiling stays enforced.
// Re-baselined 460 -> 480 by CP20 (2026-11-29, ledger-recorded): reference-intake
// and Site Review routing plus their four disclosure-map entries require the extra
// lines. validate-skill.mjs enforces the same 480 ceiling.
if (lines > 480) {
  console.error(`SKILL_TOO_LONG:${lines}`);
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
