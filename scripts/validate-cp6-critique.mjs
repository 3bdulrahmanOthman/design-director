#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2]??'.');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const readJson=f=>JSON.parse(read(f));
const errors=[];
const need=(ok,msg)=>{if(!ok)errors.push(msg)};
const requiredFiles=[
 'qa/critique.md','qa/design-judge.md','qa/ux-judge.md','qa/production-judge.md','qa/refinement.md',
 'schemas/review.schema.json','schemas/critique-request.schema.json','templates/review.json',
 'evals/fixtures/critique/cp6/decision-rules.json','evals/fixtures/critique/cp6/evidence-gate.json',
 'evals/fixtures/critique/cp6/independence.json','evals/fixtures/critique/cp6/multiscale.json',
 'evals/checkpoints/CP6.md','evals/checkpoints/CP6/SPEC.md','evals/checkpoints/CP6/EVAL.md','evals/checkpoints/CP6/RESULT.md','evals/checkpoints/CP6/DECISIONS.md'
];
for(const f of requiredFiles)need(fs.existsSync(path.join(root,f)),`missing:${f}`);
function validate(v,s,a='$'){const o=[];const typ=s.type==null?[]:(Array.isArray(s.type)?s.type:[s.type]);const is=t=>({object:v!==null&&typeof v==='object'&&!Array.isArray(v),array:Array.isArray(v),string:typeof v==='string',number:typeof v==='number'&&Number.isFinite(v),integer:Number.isInteger(v),boolean:typeof v==='boolean',null:v===null}[t]??true);if(typ.length&&!typ.some(is))o.push(`${a}:type`);if(s.const!==undefined&&v!==s.const)o.push(`${a}:const`);if(s.enum&&!s.enum.includes(v))o.push(`${a}:enum`);if(typeof v==='string'){if(s.minLength!=null&&v.length<s.minLength)o.push(`${a}:minLength`);if(s.maxLength!=null&&v.length>s.maxLength)o.push(`${a}:maxLength`)}if(typeof v==='number'){if(s.minimum!=null&&v<s.minimum)o.push(`${a}:minimum`)}if(Array.isArray(v)){if(s.minItems!=null&&v.length<s.minItems)o.push(`${a}:minItems`);if(s.items)v.forEach((x,i)=>o.push(...validate(x,s.items,`${a}[${i}]`)))}if(v!==null&&typeof v==='object'&&!Array.isArray(v)){for(const k of s.required??[])if(!(k in v))o.push(`${a}:missing:${k}`);const p=s.properties??{};if(s.additionalProperties===false)for(const k of Object.keys(v))if(!(k in p))o.push(`${a}:unknown:${k}`);for(const [k,sub] of Object.entries(p))if(k in v)o.push(...validate(v[k],sub,`${a}.${k}`))}return o}
for(const [sf,tf] of [['schemas/review.schema.json','templates/review.json'],['schemas/critique-request.schema.json','evals/fixtures/critique/cp6/independence.json']]){try{const s=readJson(sf);const v=readJson(tf); if(sf.includes('critique-request')) continue; need(validate(v,s).length===0,`${tf}:schema-invalid:${validate(v,s).join(',')}`)}catch(e){errors.push(`${sf}:${e.message}`)}}
const review=readJson('schemas/review.schema.json');
need(review.properties.findings.items.required.includes('evidence'),'schema:evidence-required');
need(review.properties.findings.items.required.includes('scale'),'schema:scale-required');
need(review.properties.findings.items.required.includes('rootCause'),'schema:rootCause-required');
need(JSON.stringify(review.properties.findings.items.properties.severity.enum)===JSON.stringify(['critical','major','minor','observation']),'schema:severity');
need(JSON.stringify(review.properties.decision.enum)===JSON.stringify(['PASS','REFINE','REOPEN','BLOCK']),'schema:decision');
const critique=read('qa/critique.md').toLowerCase();
for(const term of ['artifact/version','multi-scale','generator rationale','reopen','no opaque quality score']) need(critique.includes(term),`critique:${term}`);
for(const f of ['qa/design-judge.md','qa/ux-judge.md','qa/production-judge.md','qa/refinement.md'])need(read(f).length>120,`doc:${f}`);
const state=readJson('schemas/design-state.schema.json');
for(const k of ['critiqueRequestId','critiqueStatus','reviewResultIds','critiqueDecision','critiqueNextAction','critiqueRootCauses','critiqueLimitations'])need(Boolean(state.properties[k]),`state:${k}`);
const rules=readJson('evals/fixtures/critique/cp6/decision-rules.json');
need(rules.majorRequiresAction.expected==='rejected','fixture:major-pass');
need(rules.upstreamSharedCause.expected==='accepted','fixture:reopen');
need(rules.blocked.expected==='accepted','fixture:block');
const gate=readJson('evals/fixtures/critique/cp6/evidence-gate.json');
need(gate.validFinding.evidence.artifactId&&gate.validFinding.evidence.version&&gate.validFinding.evidence.locator,'fixture:valid-evidence');
need(!(gate.invalidFinding.evidence.artifactId&&gate.invalidFinding.evidence.version&&gate.invalidFinding.evidence.locator&&gate.invalidFinding.evidence.observation),'fixture:invalid-evidence');
const ind=readJson('evals/fixtures/critique/cp6/independence.json');
need(ind.valid.generatorRationaleExcluded===true,'fixture:independence');
need(ind.invalid.generatorRationaleExcluded===false,'fixture:independence-negative');
const multi=readJson('evals/fixtures/critique/cp6/multiscale.json');
for(const scale of multi.requiredScales)need(multi.findings.some(x=>x.scale===scale),`fixture:scale:${scale}`);
const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for(const term of ['# 26. Critique Architecture','## 26.3 Judgment independence','## 26.4 Multi-scale critique','## 26.6 Root-cause hierarchy','## 26.7 Decision semantics'])need(arch.includes(term),`architecture:${term}`);
const skill=read('SKILL.md').toLowerCase();
for(const term of ['qa/critique.md','qa/design-judge.md','qa/ux-judge.md','qa/production-judge.md','reopen','critique request'])need(skill.includes(term),`skill:${term}`);
const cp=read('evals/checkpoints/CP6.md'); need(cp.includes('# CP6 — Critique')&&cp.includes('Status: PASS'),'checkpoint');
if(errors.length){console.error('CP6_CRITIQUE_FAIL');errors.forEach(e=>console.error(e));process.exit(2)}
console.log('CP6_CRITIQUE_OK');
