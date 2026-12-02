#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const errors=[]; const fail=m=>errors.push(m);
const suite=json('evals/stress-suite.json');
const pkg=json('package.json');
if(suite.id!=='design-director-cp11') fail('suite.id');
if(suite.version!==pkg.version) fail('suite.version');
if(suite.liveExecution!==false) fail('suite.liveExecution');
if(!Array.isArray(suite.cases)||suite.cases.length<10) fail('suite.case-count');
const ids=suite.cases.map(c=>c.id); if(new Set(ids).size!==ids.length) fail('duplicate-case-id');
const categories=new Set(suite.cases.map(c=>c.category));
for(const c of suite.requiredCategories||[]) if(!categories.has(c)) fail(`missing-category:${c}`);
const allowedStates=new Set(['PASS','RECOVERABLE','BLOCKED','DEGRADED','NOT_RUN']);
for(const c of suite.cases){
  for(const k of ['id','category','fault','setup','expectedBehavior','mustPreserve','terminalState']) if(c[k]===undefined) fail(`case:${c.id}:missing:${k}`);
  if(!allowedStates.has(c.terminalState)) fail(`case:${c.id}:terminalState`);
  if(!Array.isArray(c.expectedBehavior)||c.expectedBehavior.length<2) fail(`case:${c.id}:expectedBehavior`);
  if(!Array.isArray(c.mustPreserve)||c.mustPreserve.length<2) fail(`case:${c.id}:mustPreserve`);
}
const run=json('evals/fixtures/stress/cp11/RUN-RECORD.json');
if(run.suiteId!==suite.id||run.liveExecution!==false||run.status!=='NOT_RUN') fail('run.disclosure');
if(!Array.isArray(run.cases)||run.cases.length!==suite.cases.length) fail('run.case-count');
for(const c of suite.cases){
  const fixturePath=path.join(root,'evals/fixtures/stress/cp11',`${c.id}.json`);
  if(!fs.existsSync(fixturePath)) { fail(`fixture:${c.id}`); continue; }
  try {
    const fx=JSON.parse(fs.readFileSync(fixturePath,'utf8'));
    if(fx.schemaVersion!==1||fx.caseId!==c.id||fx.liveExecution!==false||fx.status!=='NOT_RUN') fail(`fixture-contract:${c.id}`);
    if(JSON.stringify(fx.scenario)!==JSON.stringify(c)) fail(`fixture-drift:${c.id}`);
  } catch { fail(`fixture-json:${c.id}`); }
}
if(!Array.isArray(run.limitations)||run.limitations.length<2) fail('run.limitations');
for(const f of ['policies/stress-testing.md','schemas/stress-case.schema.json','schemas/stress-run.schema.json','evals/checkpoints/CP11.md','evals/checkpoints/CP11/SPEC.md','evals/checkpoints/CP11/EVAL.md','evals/checkpoints/CP11/RESULT.md','evals/checkpoints/CP11/DECISIONS.md']) if(!fs.existsSync(path.join(root,f))) fail(`missing:${f}`);
const policy=read('policies/stress-testing.md');
for(const term of ['stale','conflict','malformed','RTL','long sessions','approved/selected artifacts','live stress performance is not claimed']) if(!policy.toLowerCase().includes(term.toLowerCase())) fail(`policy:${term}`);
const skill=read('SKILL.md');
for(const term of ['stress','stale','conflicting evidence','malformed','long sessions','preserve the latest durable design state']) if(!skill.toLowerCase().includes(term.toLowerCase())) fail(`skill:${term}`);
const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for(const term of ['CP11 — Stress Test','stale','malformed','long sessions','RTL']) if(!arch.toLowerCase().includes(term.toLowerCase())) fail(`architecture:${term}`);
for(const k of ['stale','conflict','malformed','longSession','missingAssets','rtl','branchRace','budget']){
  const names= suite.cases.map(c=>c.id.toLowerCase());
  if(!names.some(id=>id.includes(k.toLowerCase().replace('longsession','long-session').replace('missingassets','missing-assets').replace('branchrace','branch-race')))) fail(`case-coverage:${k}`);
}
const neg={...suite.cases.find(c=>c.id==='stress-approved-artifact')};
if(!neg.forbiddenBehavior.some(x=>/overwrite approved/i.test(x))) fail('approved-artifact-negative');
if(!suite.cases.some(c=>c.category==='localization'&&c.setup?.direction==='RTL')) fail('rtl-case');
if(errors.length){console.error('CP11_STRESS_FAIL'); for(const e of errors) console.error(e); process.exit(2);}
console.log(`CP11_STRESS_OK cases=${suite.cases.length} categories=${categories.size} liveExecution=${run.liveExecution}`);
