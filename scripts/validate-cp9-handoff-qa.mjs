#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2]??'.');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const exists=f=>fs.existsSync(path.join(root,f));
const errors=[]; const fail=m=>errors.push(m);

const files=[
 'handoff/design-package.md','handoff/package.md','handoff/implementation.md','handoff/assets.md','handoff/motion.md',
 'qa/final-design-package.md','qa/handoff-fidelity.md','qa/definition-of-done.md','qa/approval.md','qa/verification.md','qa/drift.md',
 'schemas/design-package.schema.json','schemas/design-qa-report.schema.json','schemas/handoff-record.schema.json',
 'templates/design-package.json','templates/design-qa-report.json','templates/handoff-record.json',
 'core/state.md','schemas/design-state.schema.json','templates/state.json',
 'evals/checkpoints/CP9.md','evals/checkpoints/CP9/SPEC.md','evals/checkpoints/CP9/EVAL.md','evals/checkpoints/CP9/RESULT.md','evals/checkpoints/CP9/DECISIONS.md',
 'evals/fixtures/handoff/cp9/design-package-ready.json','evals/fixtures/handoff/cp9/poster-package.json','evals/fixtures/handoff/cp9/blocked-package.json'
];
for(const f of files) if(!exists(f)) fail(`missing:${f}`);

for(const f of ['schemas/design-package.schema.json','schemas/design-qa-report.schema.json','schemas/handoff-record.schema.json']) { try{json(f)}catch{fail(`invalid-json:${f}`);} }
const pkg=json('schemas/design-package.schema.json');
for(const k of ['schemaVersion','id','outputClass','status','designProgramId','approvedDirection','artifacts','qa','handoff','knownExceptions']) if(!pkg.required.includes(k)) fail(`package-schema:required:${k}`);
const qsch=json('schemas/design-qa-report.schema.json');
for(const k of ['status','scope','findings','evidenceRefs','limitations']) if(!qsch.required.includes(k)) fail(`qa-schema:required:${k}`);
const hsch=json('schemas/handoff-record.schema.json');
for(const k of ['status','sourceDesignRef','implementationBoundary','decisionRefs','acceptanceCriteria','openIssues']) if(!hsch.required.includes(k)) fail(`handoff-schema:required:${k}`);

function checkReport(r,label){
  if(!r||typeof r!=='object') { fail(`${label}:missing`); return; }
  for(const k of qsch.required) if(!(k in r)) fail(`${label}:missing:${k}`);
  if(!['NOT_APPLICABLE','NOT_RUN','PASS','REFINE','BLOCK','PARTIAL'].includes(r.status)) fail(`${label}:status`);
  if(!Array.isArray(r.scope)||!Array.isArray(r.findings)||!Array.isArray(r.evidenceRefs)||!Array.isArray(r.limitations)) fail(`${label}:shape`);
  for(const [i,f] of r.findings.entries()){
    for(const k of ['id','severity','rootCause','status','observation','evidenceRefs']) if(!(k in f)) fail(`${label}:finding[${i}]:${k}`);
    if(!['INFO','MINOR','MAJOR','CRITICAL'].includes(f.severity)) fail(`${label}:finding[${i}]:severity`);
    if(!['OPEN','RESOLVED','ACCEPTED_EXCEPTION'].includes(f.status)) fail(`${label}:finding[${i}]:status`);
    if(!Array.isArray(f.evidenceRefs)||f.evidenceRefs.length<1) fail(`${label}:finding[${i}]:evidence`);
  }
}
function checkPackage(p,label){
  if(!p||typeof p!=='object') { fail(`${label}:invalid`); return; }
  for(const k of pkg.required) if(!(k in p)) fail(`${label}:missing:${k}`);
  if(p.schemaVersion!==1||!p.id||!p.designProgramId) fail(`${label}:identity`);
  if(!['DRAFT','REVIEW','APPROVED','HANDOFF_READY','SUPERSEDED'].includes(p.status)) fail(`${label}:status`);
  if(!p.approvedDirection?.id||!p.approvedDirection?.decisionRef||p.approvedDirection?.status!=='APPROVED') fail(`${label}:approved-direction`);
  if(!Array.isArray(p.artifacts)) fail(`${label}:artifacts`);
  for(const [i,a] of p.artifacts.entries()){
    for(const k of ['id','type','status','evidenceRefs']) if(!(k in a)) fail(`${label}:artifact[${i}]:${k}`);
    if(!Array.isArray(a.evidenceRefs)||a.evidenceRefs.length<1) fail(`${label}:artifact[${i}]:evidence`);
  }
  for(const k of ['design','ux','production','responsive','accessibility','drift']) checkReport(p.qa?.[k],`${label}:qa:${k}`);
  if(!['PASS','REFINE','BLOCK'].includes(p.qa?.decision)) fail(`${label}:qa-decision`);
  if(!p.handoff?.implementation) fail(`${label}:handoff`);
  if(p.handoff.implementation.implementationBoundary!=='DOWNSTREAM_IMPLEMENTATION') fail(`${label}:boundary`);
  if(!Array.isArray(p.handoff.acceptanceCriteria)||p.handoff.acceptanceCriteria.length<1) fail(`${label}:handoff-criteria`);
  if(!Array.isArray(p.knownExceptions)) fail(`${label}:exceptions`);
  const blocking=Object.entries(p.qa||{}).filter(([k])=>['design','ux','production','responsive','accessibility','drift'].includes(k)).flatMap(([k,r])=>(r?.findings||[]).filter(f=>f.status==='OPEN'&&(f.severity==='MAJOR'||f.severity==='CRITICAL')).map(f=>`${k}:${f.id}`));
  if((p.status==='APPROVED'||p.status==='HANDOFF_READY')&&blocking.length) fail(`${label}:open-blockers:${blocking.join(',')}`);
  if(p.status==='HANDOFF_READY'&&(p.qa.decision!=='PASS'||p.handoff.status!=='READY')) fail(`${label}:invalid-handoff-ready`);
}

checkPackage(json('templates/design-package.json'),'template');
checkPackage(json('evals/fixtures/handoff/cp9/design-package-ready.json'),'ready');
const poster=json('evals/fixtures/handoff/cp9/poster-package.json'); checkPackage(poster,'poster');
if(poster.outputClass!=='POSTER') fail('poster:class');
if(poster.designSystem?.status!=='NOT_APPLICABLE') fail('poster:design-system');
if(poster.qa.ux.status!=='NOT_APPLICABLE'||poster.qa.responsive.status!=='NOT_APPLICABLE') fail('poster:irrelevant-qa');
const blocked=json('evals/fixtures/handoff/cp9/blocked-package.json'); checkPackage(blocked,'blocked');
if(blocked.status==='HANDOFF_READY') fail('blocked:ready');
if(!blocked.qa.design.findings.some(f=>f.severity==='MAJOR'&&f.status==='OPEN')) fail('blocked:fixture');

const state=json('schemas/design-state.schema.json');
for(const k of ['designPackageId','designPackageStatus','handoffStatus']) if(!state.required.includes(k)||!state.properties[k]) fail(`state:${k}`);
const st=json('templates/state.json'); for(const k of ['designPackageId','designPackageStatus','handoffStatus']) if(!(k in st)) fail(`state-template:${k}`);
const coreState=read('core/state.md'); for(const k of ['designPackageId','designPackageStatus','handoffStatus']) if(!coreState.includes(k)) fail(`state-doc:${k}`);

const impl=read('handoff/implementation.md').toLowerCase(); for(const t of ['outside `design-director` authority','downstream','must not silently redesign']) if(!impl.includes(t)) fail(`handoff-doc:${t}`);
const pkgDoc=read('handoff/design-package.md').toLowerCase(); for(const t of ['output-class','handoff_ready','design.md','known exceptions']) if(!pkgDoc.includes(t)) fail(`package-doc:${t}`);
const qaDoc=read('qa/final-design-package.md').toLowerCase(); for(const t of ['blocking','output-class','handoff_ready']) if(!qaDoc.includes(t)) fail(`qa-doc:${t}`);
const fidelity=read('qa/handoff-fidelity.md'); for(const t of ['APPROVED_EVOLUTION','IMPLEMENTATION_DEFECT','DESIGN_REOPEN_REQUIRED','UNRESOLVED']) if(!fidelity.includes(t)) fail(`fidelity:${t}`);
const skill=read('SKILL.md'); for(const t of ['Design Package','schemas/design-package.schema.json','implementation_handoff']) if(!skill.includes(t)) fail(`skill:${t}`);
const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md'); for(const t of ['Design Package','schemas/design-package.schema.json','downstream']) if(!arch.toLowerCase().includes(t.toLowerCase())) fail(`architecture:${t}`);
const caps=json('registries/capabilities.json').capabilities; for(const legacy of ['implementation','motion_implementation','visual_generation','visual_canvas']) if(caps[legacy]) fail(`legacy-active:${legacy}`);

const cp=read('evals/checkpoints/CP9.md'); if(!cp.startsWith('# CP9 — Handoff/QA')||!cp.includes('Status: PASS')) fail('cp9-summary');
for(const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) if(!read(`evals/checkpoints/CP9/${f}`).startsWith('# CP9 — Handoff/QA')) fail(`cp9-pack:${f}`);

if(errors.length){console.error('CP9_HANDOFF_QA_FAIL'); for(const e of errors)console.error(e); process.exit(2);}
console.log('CP9_HANDOFF_QA_OK package=canonical qa=separate outputClassAware=true boundary=downstream negativePaths=2');
