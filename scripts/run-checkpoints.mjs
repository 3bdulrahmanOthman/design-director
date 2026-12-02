#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cpDir = path.join(root,'evals','checkpoints');
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const mapPath = path.join(cpDir,'canonical-map.json');
const map = JSON.parse(fs.readFileSync(mapPath,'utf8'));
const expected = Array.isArray(map.checkpoints) ? map.checkpoints.map(c => c.id) : [];
if (expected.length < 20 || expected.some((id,i)=>id !== `CP${i}`)) { console.error('CHECKPOINT_MAP_INCOMPLETE'); process.exit(2); }
const missing = expected.filter(x=>!fs.existsSync(path.join(cpDir,`${x}.md`)));
if (missing.length) { console.error(`CHECKPOINTS_MISSING:${missing.join(',')}`); process.exit(2); }

// R01 — semantic checkpoint identity: every summary/pack file must reference the
// canonical checkpoint id + name from canonical-map.json (single source of truth).
const byId = new Map(map.checkpoints.map((c) => [c.id, c]));
if (map.checkpoints.length !== expected.length || expected.some((id) => !byId.has(id))) {
  console.error('CHECKPOINT_MAP_INCOMPLETE'); process.exit(2);
}
const bad = [];
for (const cp of expected) {
  const canon = byId.get(cp);
  const topic = norm(canon.name);
  const titleOf = (text) => {
    const m = text.match(/^#\s+(CP\d+)\s*[—–-]\s*(.+)$/m);
    return m ? { id: m[1], topic: norm(m[2]) } : null;
  };
  const files = [`${cp}.md`, ...map.artifacts.map((a) => `${cp}/${a}`)];
  for (const f of files) {
    const p = path.join(cpDir, f);
    if (!fs.existsSync(p)) { bad.push(`${f}:missing`); continue; }
    const t = fs.readFileSync(p, 'utf8');
    const title = titleOf(t);
    if (!title) { bad.push(`${f}:no-canonical-title`); continue; }
    if (title.id !== cp) bad.push(`${f}:id-mismatch:${title.id}`);
    if (!title.topic.startsWith(topic) && !topic.startsWith(title.topic)) bad.push(`${f}:topic-drift:${title.topic}`);
  }
  const summaryPath=path.join(cpDir,`${cp}.md`);
  const t=fs.readFileSync(summaryPath,'utf8');
  const statusLine = t.match(/^Status: (.+)$/m)?.[1];
  const allowedStatuses = ['NOT_RUN','PASS','PASS (contract-level)','PASS (contract + deterministic boundary harness)','PASS (contract + deterministic medium-output harness)','PASS (contract + deterministic fidelity harness)','PASS (contract + deterministic creative-search/diversity harness)','PASS (contract + deterministic routing harness)','PASS (contract + deterministic multi-lens/calibration harness)','PASS (contract + deterministic final-package integrity harness)','PASS (contract + deterministic semantic validator + local live fixture review)','PASS (contract-level release candidate; runtime pending)','PASS (release candidate)'];
  const statusOk = allowedStatuses.includes(statusLine);
  if (!statusOk) bad.push(`${cp}:status`);
  for (const term of ['Review','Status:']) if (!t.includes(term)) bad.push(`${cp}:${term}`);
  if (cp === 'CP12' && !/## (?:Verified|Contract-verified)\b/m.test(t)) bad.push('CP12:Verified');
}
const bench=path.join(root,'evals','fixtures','benchmarks','new-project','rosewood-museum');
for (const f of ['PROJECT-TRUTH.md','RUN-INPUT.md','EXPECTED-DIRECTOR-OUTPUT.md','RUN-RESULT.md']) if(!fs.existsSync(path.join(bench,f))) bad.push(`benchmark:${f}`);
const posBench=path.join(root,'evals','fixtures','benchmarks','regression','restaurant-pos');
for (const f of ['RUN-INPUT.md','PROJECT-TRUTH.md','EXPECTED-DIRECTOR-OUTPUT.md','RUN-RESULT.md']) if(!fs.existsSync(path.join(posBench,f))) bad.push(`pos-benchmark:${f}`);
if(bad.length){ console.error(`CHECKPOINT_REVIEW_BAD:${bad.join(',')}`); process.exit(2); }
console.log(`CHECKPOINTS_OK count=${expected.length} benchmark=rosewood-museum+restaurant-pos map=${map.checkpoints.length}`);
