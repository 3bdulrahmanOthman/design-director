#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runPlan, deriveStreak } from './validate-visual-inspection.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const errors = [];
const fail = (m) => errors.push(m);

const efficiency = read('policies/efficiency.md');
for (const term of [
  'decision value per context unit',
  'purpose', 'expected new information or artifact', 'downstream decision', 'stop condition',
  'Raw tool transcripts never cross', 'Screenshot economy', 'Escalate exactly one dimension at a time',
  'Marginal-value stop'
]) if (!efficiency.includes(term)) fail(`policy:${term}`);

const packets = read('core/context-packets.md');
for (const term of ['PROGRAM','EVIDENCE','CREATIVE','GENERATION','JUDGE','HANDOFF','Raw tool transcripts', 'Rehydration']) if (!packets.includes(term)) fail(`packets:${term}`);

const budgetPolicy = read('policies/budgets.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
const rows = { FAST:['8','4','2','1','2'], STANDARD:['16','8','4','2','4'], DEEP:['28','12','8','4','6'] };
for (const [mode, vals] of Object.entries(rows)) {
  const line = new RegExp(`\| ${mode} \| ${vals[0]} \| ${vals[1]} \| ${vals[2]} \| ${vals[3]} \| ${vals[4]} \|`);
  if (!line.test(efficiency) || !line.test(budgetPolicy)) fail(`budget:${mode}:policy-drift`);
}
if (!/## 37\.1 Budget escalation/.test(arch) || !/selectively increase one budget dimension/.test(arch)) fail('architecture:selective-escalation');
if (!/screenshot/i.test(arch) || !/Context economy/i.test(arch)) fail('architecture:efficiency-sections');

const budgetSchema = json('schemas/efficiency-budget.schema.json');
if (budgetSchema.properties?.schemaVersion?.const !== 1) fail('budget-schema:version');
for (const k of ['mode','contextPackets','toolActions','screenshotCaptures','visualReads','visualRetries','visualExpansions','parallelBranches','majorIterations','escalations']) if (!budgetSchema.required.includes(k)) fail(`budget-schema:required:${k}`);
const budgetTemplate = json('templates/efficiency-budget.json');
for (const k of budgetSchema.required) if (!(k in budgetTemplate)) fail(`budget-template:missing:${k}`);

const packetSchema = json('schemas/context-packet.schema.json');
for (const k of ['schemaVersion','type','phase','goal','requiredRefs','payload','decisionTarget','expiresAfterPhase']) if (!packetSchema.required.includes(k)) fail(`packet-schema:required:${k}`);
const packetTemplate = json('templates/context-packet.json');
for (const k of packetSchema.required) if (!(k in packetTemplate)) fail(`packet-template:missing:${k}`);

const recSchema = json('schemas/efficiency-record.schema.json');
for (const k of recSchema.required) if (!(k in json('templates/EFFICIENCY-RECORD.json'))) fail(`record-template:missing:${k}`);

const tests = [
  ['bounded-research.json', 'research budget must be bounded'],
  ['raw-output-not-forwarded.json', 'raw output must not be forwarded'],
  ['provider-preload-blocked.json', 'provider preload is demand-driven'],
  ['screenshot-dedup.json', 'unchanged screenshot must be reused'],
  ['parallel-bound.json', 'parallelism must be bounded'],
  ['selective-escalation.json', 'escalation must be selective']
];
for (const [f] of tests) if (!fs.existsSync(path.join(root,'evals/fixtures/efficiency/cp8',f))) fail(`fixture:${f}`);

// Visual-inspection guard harness: executable regression for the bounded
// visual-inspection contract (duplicate blocking, eviction, stall breaker,
// positive reinspection). Plans live in evals/fixtures/visual-inspection/.
let planFilesCount = 0;
{
  const planDir = 'evals/fixtures/visual-inspection';
  const planFiles = fs.readdirSync(path.join(root, planDir)).filter((f) => f.endsWith('.json')).sort();
  planFilesCount = planFiles.length;
  if (planFiles.length < 2) fail('visual-inspection-harness:plans-too-few');
  const visSchema = json('schemas/visual-inspection-session.schema.json');
  for (const f of planFiles) {
    const plan = json(`${planDir}/${f}`);
    const session = plan.session ?? {};
    for (const k of visSchema.required) if (!(k in session)) fail(`visual-inspection-harness:${f}:session-missing:${k}`);
    for (const k of Object.keys(session)) if (!visSchema.properties[k]) fail(`visual-inspection-harness:${f}:session-unknown:${k}`);
    for (const unit of session.units ?? []) {
      for (const k of visSchema.properties.units.items.required) if (!(k in unit)) fail(`visual-inspection-harness:${f}:unit-missing:${k}`);
      for (const k of Object.keys(unit)) if (!visSchema.properties.units.items.properties[k]) fail(`visual-inspection-harness:${f}:unit-unknown:${k}`);
    }
    try {
      const finalSession = runPlan(plan);
      if (plan.finalStatus != null && finalSession.status !== plan.finalStatus) fail(`visual-inspection-harness:${f}:final-status:${finalSession.status}!=${plan.finalStatus}`);
      if (plan.finalStreak != null && deriveStreak(finalSession) !== plan.finalStreak) fail(`visual-inspection-harness:${f}:final-streak`);
    } catch (e) {
      fail(`visual-inspection-harness:${f}:${e.message}`);
    }
  }
}

const skill = read('SKILL.md');
for (const term of ['policies/efficiency.md','core/context-packets.md','budget envelope','context packet','one dimension at a time','unchanged screenshots']) if (!skill.includes(term)) fail(`skill:${term}`);

const checkpoint = read('evals/checkpoints/CP8.md');
if (!checkpoint.startsWith('# CP8 — Efficiency') || !checkpoint.includes('Status: PASS')) fail('checkpoint:identity');
for (const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) {
  const t = read(`evals/checkpoints/CP8/${f}`);
  if (!t.startsWith('# CP8 — Efficiency')) fail(`checkpoint-pack:${f}:identity`);
}

if (errors.length) { console.error('CP8_EFFICIENCY_CONTRACT_FAIL'); for (const e of errors) console.error(e); process.exit(2); }
console.log(`CP8_EFFICIENCY_OK budgets=3 packetFamilies=6 fixtures=6 visualInspectionPlans=${planFilesCount}`);
