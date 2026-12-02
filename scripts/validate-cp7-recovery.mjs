#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const json=(f)=>JSON.parse(read(f));
const need=(ok,msg)=>{if(!ok){console.error(`CP7_RECOVERY_BAD:${msg}`);process.exitCode=2;}};
const errors=[];
const fail=(m)=>errors.push(m);
const matrix=json('capabilities/recovery-matrix.json');
if(matrix.schemaVersion!==2) fail('matrix:schemaVersion');
const d=matrix.defaults;
for(const k of ['preserveDurableState','noSuccessWithoutEvidence','neverAutoAuthenticate','neverAutoPayOrUpgrade','neverAutoGlobalConfiguration','neverOverwriteApprovedArtifact']) if(d[k]!==true) fail(`matrix:default:${k}`);
if(d.maxTransientRetries!==1) fail('matrix:default:maxTransientRetries');
const validSide=new Set(['none','read','write','destructive','system','global']);
const validResume=new Set(['resume-same-operation','resume-before-next-step','replan','stop','human']);
for(const [i,r] of matrix.rules.entries()){
  for(const k of ['provider','failure','operation','first','fallback','humanWhen','maxTransientRetries','sideEffectClass','resumeStrategy']) if(r[k]===undefined) fail(`rule:${i}:missing:${k}`);
  if(!validSide.has(r.sideEffectClass)) fail(`rule:${i}:sideEffectClass`);
  if(!validResume.has(r.resumeStrategy)) fail(`rule:${i}:resumeStrategy`);
  if(r.maxTransientRetries<0 || r.maxTransientRetries>1) fail(`rule:${i}:retry-bound`);
}
const rec=json('templates/RECOVERY-RECORD.json');
const required=['schemaVersion','id','designProgramId','phase','capability','operation','provider','observedState','failureClass','attempt','action','actionStatus','nextAction','risk','humanApproval','statePreservation','evidence'];
for(const k of required) if(!(k in rec)) fail(`template:missing:${k}`);
if(rec.statePreservation?.preserved!==true) fail('template:state-not-preserved');
if(rec.attempt>2) fail('template:attempt-bound');
if(rec.humanApproval?.required!==false) fail('template:unexpected-human-gate');
const recovery=read('capabilities/recovery.md');
for(const term of ['one additional attempt','Never overwrite an `APPROVED`, `SELECTED`','exact required operation','A provider failure never authorizes replacing an approved artifact','SPECIFICATION_ONLY','recovery record']) if(!recovery.includes(term)) fail(`policy:${term}`);
if(!recovery.includes('Human action is required for')) fail('policy:human-gate');
const skill=read('SKILL.md');
for(const term of ['schemas/recovery-record.schema.json','one transient retry','preserve the latest durable design state','Never overwrite an approved/selected artifact','Auth, payment/seat changes']) if(!skill.includes(term)) fail(`skill:${term}`);
const broker=read('capabilities/broker.md'); if(!broker.includes('recovery policy')||!broker.includes('persist state')) fail('broker:recovery-handoff');
const state=json('schemas/design-state.schema.json');
for(const k of ['recoveryId','recoveryStatus','recoveryAttemptCount','recoveryProvider','recoveryNextAction','recoveryPreservedArtifactRefs','recoveryLimitations','resumePoint','resumeAllowed']) if(!state.properties[k]) fail(`state:${k}`);
const checkpoint=read('evals/checkpoints/CP7.md'); if(!checkpoint.startsWith('# CP7 — Recovery')||!checkpoint.includes('Status: PASS')) fail('checkpoint');
for(const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) {const t=read(`evals/checkpoints/CP7/${f}`);if(!t.startsWith('# CP7 — Recovery'))fail(`checkpoint-pack:${f}`);}
for(const f of ['transient-retry.json','auth-human-required.json','mismatched-fallback.json','approved-artifact-preserved.json','no-provider-degrade.json']) if(!fs.existsSync(path.join(root,'evals/fixtures/recovery/cp7',f))) fail(`fixture:${f}`);
// Static negative contract assertions: forbidden recovery behavior must not be canonical.
for(const f of ['capabilities/recovery.md','SKILL.md','capabilities/broker.md','DESIGN-DIRECTOR-ARCHITECTURE.md']){
  const t=read(f);
  if(/(?:^|\n)(?!.*\bNever\b).*retry indefinitely|(?:^|\n)(?!.*\bNever\b).*infinite retries|(?<!Never )automatically authenticate|(?<!Never )automatic payment|(?<!Never )auto-upgrade seat/i.test(t)) fail(`unsafe-language:${f}`);
}
if(errors.length){console.error('CP7_RECOVERY_CONTRACT_FAIL'); for(const e of errors) console.error(e); process.exit(2);}
console.log(`CP7_RECOVERY_OK rules=${matrix.rules.length} recoverySchema=present stateExtensions=9 fixtures=5`);
