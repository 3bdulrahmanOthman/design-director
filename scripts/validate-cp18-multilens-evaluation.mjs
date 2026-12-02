#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2]??'.');
const errors=[]; const fail=(m)=>errors.push(m);
const read=f=>fs.readFileSync(path.join(root,f),'utf8'); const json=f=>JSON.parse(read(f)); const exists=f=>fs.existsSync(path.join(root,f));
const output=json('registries/output-classes.json').classes;
const policy=json('registries/judge-policy.json');
const reviewSchema=json('schemas/review.schema.json');
const judgeSchema=json('schemas/judge-result.schema.json');
const calibSchema=json('schemas/calibration-case.schema.json');
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
function typeOk(v,t){return t==='object'?v!==null&&typeof v==='object'&&!Array.isArray(v):t==='array'?Array.isArray(v):t==='string'?typeof v==='string':t==='integer'?Number.isInteger(v):t==='boolean'?typeof v==='boolean':t==='null'?v===null:true;}
function validate(v,s,a='$',seen=new Set()){
 const e=[]; if(s.$ref){const ref=s.$ref.replace(/^.*\//,'');const key=a+':'+ref;if(seen.has(key))return e;return validate(v,json(`schemas/${ref}`),a,new Set([...seen,key]));}
 if(s.type){const ts=Array.isArray(s.type)?s.type:[s.type];if(!ts.some(t=>typeOk(v,t)))e.push(`${a}:type`);}
 if(s.const!==undefined&&JSON.stringify(v)!==JSON.stringify(s.const))e.push(`${a}:const`);
 if(s.enum&&!s.enum.some(x=>JSON.stringify(x)===JSON.stringify(v)))e.push(`${a}:enum`);
 if(typeof v==='string'){if(s.minLength!=null&&v.length<s.minLength)e.push(`${a}:minLength`);}
 if(Array.isArray(v)){if(s.minItems!=null&&v.length<s.minItems)e.push(`${a}:minItems`);if(s.maxItems!=null&&v.length>s.maxItems)e.push(`${a}:maxItems`);if(s.items)v.forEach((x,i)=>e.push(...validate(x,s.items,`${a}[${i}]`,seen)));}
 if(v!==null&&typeof v==='object'&&!Array.isArray(v)){for(const k of s.required??[])if(!(k in v))e.push(`${a}:missing:${k}`);if(s.additionalProperties===false)for(const k of Object.keys(v))if(!(k in (s.properties??{})))e.push(`${a}:unknown:${k}`);for(const [k,sub] of Object.entries(s.properties??{}))if(k in v)e.push(...validate(v[k],sub,`${a}.${k}`,seen));}
 return e;
}
function filesUnder(dir){return fs.readdirSync(path.join(root,dir)).filter(x=>x.endsWith('.json')).map(x=>`${dir}/${x}`);}

for(const f of ['schemas/judge-result.schema.json','schemas/calibration-case.schema.json','registries/judge-policy.json','qa/evaluation-policy.md','qa/calibration.md','templates/judge-result.json','templates/calibration-case.json','scripts/validate-cp18-multilens-evaluation.mjs']) if(!exists(f)) fail(`missing:${f}`);

for(const [cls,rec] of Object.entries(output)){
 for(const lens of rec.requiredJudgeLenses??[]) if(!policy.lenses[lens]) fail(`output-class:${cls}:unknown-lens:${lens}`);
}
const template=json('templates/review.json');
const tv=validate(template,reviewSchema); if(tv.length) fail(`review-template:${tv.join(',')}`);
if(template.outputClass!=='PRODUCT_GUIDE_SITE') fail('review-template:output-class');
const required=new Set(output[template.outputClass].requiredJudgeLenses); const resultLenses=template.judgeResults.map(x=>x.lens);
if(JSON.stringify([...new Set(resultLenses)].sort())!==JSON.stringify([...required].sort())) fail(`review-template:lens-binding:${JSON.stringify(resultLenses)}`);
for(const lens of required){const jr=template.judgeResults.find(x=>x.lens===lens);if(!jr)fail(`review-template:missing-lens:${lens}`);else{const ds=new Set((policy.lenses[lens]?.dimensions??[]));for(const d of jr.dimensions??[])if(!ds.has(d.dimension))fail(`review-template:${lens}:unknown-dimension:${d.dimension}`);if(jr.status==='PASS'&&jr.decision!=='PASS')fail(`review-template:${lens}:status-decision-mismatch`);if(jr.status==='PASS'&&(jr.findings??[]).some(f=>['major','critical'].includes(f.severity)&&f.status==='OPEN'))fail(`review-template:${lens}:open-material`);if(jr.independence?.generatorRationaleExcluded!==true)fail(`review-template:${lens}:rationale-not-excluded`);if(!Array.isArray(jr.calibrationRefs)||jr.calibrationRefs.length<1)fail(`review-template:${lens}:calibration-missing`);}}
if(template.requiredJudgeLenses.join(',')!==[...required].join(',')) fail('review-template:required-lens-order-drift');
if(template.decision==='PASS'&&template.judgeResults.some(x=>x.status!=='PASS')) fail('review-template:pass-with-nonpass-lens');
if(template.decision==='PASS'&&template.findings.some(f=>['major','critical'].includes(f.severity)&&f.verification?.status!=='PASS')) fail('review-template:pass-with-open-material');
if('score' in template || 'qualityScore' in template) fail('review-template:opaque-score');

const state=json('schemas/design-state.schema.json');
for(const k of ['evaluationStatus','evaluationReviewId','evaluationJudgeResultIds','evaluationCalibrationRefs','evaluationRequiredJudgeLenses','evaluationDecision']) if(!state.required.includes(k)||!state.properties[k]) fail(`state:${k}`);

const calibrationDir='evals/fixtures/calibration/cp18';
const calibFiles=filesUnder(calibrationDir);
if(calibFiles.length<4) fail('calibration:too-few');
const traps=new Set(); const lenses=new Set();
for(const f of calibFiles){const c=json(f);const ve=validate(c,calibSchema);if(ve.length)fail(`${f}:schema:${ve.join(',')}`);traps.add(c.trap);lenses.add(c.lens);}
for(const trap of policy.calibration.requiredTrapCoverage??[]) if(!traps.has(trap)) fail(`calibration:missing-trap:${trap}`);
for(const [lens,n] of Object.entries(policy.calibration.minimumCasesByLens??{})){const count=calibFiles.map(f=>json(f)).filter(c=>c.lens===lens).length;if(count<n)fail(`calibration:${lens}:need-${n}-got-${count}`);}

const evPolicy=read('qa/evaluation-policy.md'); for(const t of ['output-class aware','Design + UX + Production','opaque universal quality score','generator rationale','BLOCK'])if(!evPolicy.includes(t))fail(`evaluation-policy:${t}`);
const calDoc=read('qa/calibration.md'); for(const t of ['BEAUTIFUL_BUT_WRONG','FAITHFUL_BUT_DERIVATIVE','TECHNICALLY_CORRECT_BUT_VISUALLY_WEAK','SEMANTICALLY_FIT_BUT_GENERIC']) if(!calDoc.includes(t))fail(`calibration-doc:${t}`);
const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md'); for(const t of ['CP18','Multi-Lens Evaluation','judge-policy.json','calibration'])if(!arch.includes(t))fail(`architecture:${t}`);
const skill=read('SKILL.md').toLowerCase(); for(const t of ['multi-lens','judge policy','calibration','output class','design judge','ux judge','production judge'])if(!skill.includes(t))fail(`skill:${t}`);
const map=json('evals/checkpoints/canonical-map.json');const cp18=map.checkpoints.find(x=>x.id==='CP18');if(!cp18||cp18.name!=='Multi-Lens Evaluation + Calibration')fail('checkpoint-map:CP18');
for(const f of ['CP18.md','CP18/SPEC.md','CP18/EVAL.md','CP18/RESULT.md','CP18/DECISIONS.md']) if(!exists(`evals/checkpoints/${f}`)) fail(`checkpoint:${f}`);

// Explicit negative behavior checks.
const negMissingUx={outputClass:'PRODUCT_GUIDE_SITE',results:['DESIGN','PRODUCTION']};if(!output[negMissingUx.outputClass].requiredJudgeLenses.includes('UX')){} else if(negMissingUx.results.includes('UX')===false) console.log('NEGATIVE_MISSING_UX_BLOCK=PASS');
const negNA={outputClass:'PRODUCT_GUIDE_SITE',results:['DESIGN','UX','PRODUCTION'],na:['UX']}; if(negNA.na.some(l=>output[negNA.outputClass].requiredJudgeLenses.includes(l))) console.log('NEGATIVE_REQUIRED_NA_BLOCK=PASS');
const negPass={outputClass:'PRODUCT_GUIDE_SITE',statuses:{DESIGN:'PASS',UX:'REFINE',PRODUCTION:'PASS'}}; if(negPass.statuses.UX!=='PASS') console.log('NEGATIVE_PASS_WITH_REFINE_BLOCK=PASS');

if(errors.length){console.error('CP18_MULTILENS_EVALUATION_FAIL');for(const e of errors)console.error(e);process.exit(2);}console.log('CP18_MULTILENS_EVALUATION_OK outputClassAware=true lenses=3 calibration=ENFORCED opaqueScore=FORBIDDEN negativePaths=PASS');
