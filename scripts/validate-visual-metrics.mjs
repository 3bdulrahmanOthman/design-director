#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { collectUiSourceMetrics } from './measure-ui-source.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const readJson=f=>JSON.parse(fs.readFileSync(path.resolve(f),'utf8'));
const HEX64=/^[0-9a-f]{64}$/;
const categories=new Set(['COLOR','TYPOGRAPHY','SHAPE','SHADOW','SPACING','CONTRAST','RESPONSIVE','IMAGE','MOTION','ACCESSIBILITY','OTHER']);
const scopes=new Set(['SOURCE','RENDERED','RESPONSIVE_RENDER','IMAGE']);

export function validateVisualMetrics(r){
 const e=[],need=(v,c)=>{if(!v)e.push(c);};
 const object=(v,c)=>{need(v!==null&&typeof v==='object'&&!Array.isArray(v),c);return v!==null&&typeof v==='object'&&!Array.isArray(v);};
 const keys=(v,allowed,c)=>{if(object(v,c))for(const key of Object.keys(v))if(!allowed.includes(key))e.push(c+'.unknown:'+key);};
 keys(r,['schemaVersion','id','subject','scope','measurementMethod','measuredAt','measurements','limitations','notes'],'record');
 need(r?.schemaVersion===1,'schemaVersion');
 need(typeof r?.id==='string'&&r.id.length>0,'id');
 keys(r?.subject,['artifactType','artifactRef','artifactSha256'],'subject');
 need(typeof r?.subject?.artifactType==='string'&&r.subject.artifactType.length>0,'subject.artifactType');
 need(typeof r?.subject?.artifactRef==='string'&&r.subject.artifactRef.length>0,'subject.artifactRef');
 need(typeof r?.subject?.artifactSha256==='string'&&HEX64.test(r.subject.artifactSha256),'subject.artifactSha256');
 need(scopes.has(r?.scope),'scope');
 keys(r?.measurementMethod,['tool','version','procedure','environment'],'measurementMethod');
 need(['tool','version','procedure','environment'].every(k=>typeof r?.measurementMethod?.[k]==='string'&&r.measurementMethod[k].trim().length>=(k==='procedure'?10:1)),'measurementMethod');
 need(typeof r?.measuredAt==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(r.measuredAt)&&Number.isFinite(Date.parse(r.measuredAt)),'measuredAt');
 need(Array.isArray(r?.measurements)&&r.measurements.length>0,'measurements');
 need(Array.isArray(r?.limitations),'limitations');
 if(Array.isArray(r?.limitations))for(const [i,limitation] of r.limitations.entries())need(typeof limitation==='string'&&limitation.length>=5,'limitations.item:'+i);
 if(r?.notes!==undefined)need(typeof r.notes==='string','notes');
 const ids=new Set();
 const measurements=Array.isArray(r?.measurements)?r.measurements:[];
 for(const [index,m] of measurements.entries()){
  if(!m||typeof m!=='object'||Array.isArray(m)){e.push('measurement.object:'+index);continue;}
  keys(m,['id','category','label','status','value','unit','evidenceRefs','limitation'],'measurement:'+index);
  need(typeof m.id==='string'&&m.id.length>0,'measurement.id:'+index);
  if(ids.has(m.id))e.push('measurement.id.duplicate:'+m.id);
  ids.add(m.id);
  need(categories.has(m.category),'measurement.category:'+m.id);
  need(typeof m.label==='string'&&m.label.length>0,'measurement.label:'+m.id);
  need(Array.isArray(m.evidenceRefs),'measurement.evidenceRefs:'+m.id);
  if(m.value!==undefined)need((typeof m.value==='number'&&Number.isFinite(m.value))||typeof m.value==='string','measurement.value-type:'+m.id);
  if(m.unit!==undefined)need(typeof m.unit==='string'&&m.unit.length>0,'measurement.unit-type:'+m.id);
  if(m.limitation!==undefined)need(typeof m.limitation==='string'&&m.limitation.length>=10,'measurement.limitation-type:'+m.id);
  if(Array.isArray(m.evidenceRefs))for(const ref of m.evidenceRefs){
   need(typeof ref==='string'&&ref.length>0,'measurement.evidence-ref-type:'+m.id);
   if(r.scope==='SOURCE'&&(typeof ref!=='string'||!/^source-audit:.+#sha256=[0-9a-f]{64}$/.test(ref)))e.push('measurement.evidence-format:'+m.id+':'+ref);
  }
  if(m.status==='OBSERVED'){
   need((typeof m.value==='number'&&Number.isFinite(m.value))||(typeof m.value==='string'),'measurement.value:'+m.id);
   need(typeof m.unit==='string'&&m.unit.length>0,'measurement.unit:'+m.id);
   need(Array.isArray(m.evidenceRefs)&&m.evidenceRefs.length>0,'measurement.evidence-required:'+m.id);
  }else if(m.status==='NOT_MEASURABLE'){
   need(typeof m.limitation==='string'&&m.limitation.trim().length>=10,'measurement.limitation:'+m.id);
  }else e.push('measurement.status:'+m.id);
 }
 if(r!==null&&typeof r==='object'&&!Array.isArray(r))for(const k of ['score','overallScore','qualityScore','grade'])need(!(k in r),'aggregate-score-forbidden:'+k);
 return e;
}

// Actual verification is intentionally separate from structural validation.
// It resolves every source evidence reference, checks its SHA-256, and recomputes
// the complete source-tree digest using the same deterministic scanner.
export function verifySourceEvidence(record,sourceRoot){
 const errors=[];
 if(record?.scope!=='SOURCE'){errors.push('evidence-verification.scope-must-be-SOURCE');return errors;}
 if(record?.subject?.artifactType!=='ui-source-tree'){errors.push('evidence-verification.subject-type-mismatch');return errors;}
 if(typeof record?.subject?.artifactRef!=='string'||!record.subject.artifactRef.trim()){errors.push('evidence-verification.artifact-ref-invalid');return errors;}
 if(typeof record?.subject?.artifactSha256!=='string'||!HEX64.test(record.subject.artifactSha256)){errors.push('evidence-verification.subject-digest-invalid');return errors;}
 if(typeof sourceRoot!=='string'||!sourceRoot.trim()){errors.push('evidence-verification.source-root-invalid');return errors;}
 if(!Array.isArray(record?.measurements)){errors.push('evidence-verification.measurements-invalid');return errors;}
 const base=path.resolve(sourceRoot);
 const declaredRoot=path.resolve(process.cwd(),record?.subject?.artifactRef??'');
 if(declaredRoot!==base){errors.push('evidence-verification.artifact-ref-mismatch');return errors;}
 if(!fs.existsSync(base)||!fs.statSync(base).isDirectory()){errors.push('evidence-verification.source-root-missing');return errors;}
 let recomputed;
 let scanned;
 try{scanned=collectUiSourceMetrics(base,{includeSourceIndex:true});recomputed=scanned.subject.artifactSha256;}
 catch(err){errors.push('evidence-verification.scan-failed:'+err.message);return errors;}
 if(recomputed!==record?.subject?.artifactSha256)errors.push('evidence-verification.subject-digest-mismatch');
 const seen=new Set();
 const realBase=fs.realpathSync(base);
 for(const [index,m] of (record?.measurements??[]).entries()){
  if(!m||typeof m!=='object'||Array.isArray(m)){errors.push('evidence-verification.measurement-invalid:'+index);continue;}
  if(m.status!=='OBSERVED')continue;
  if(!Array.isArray(m.evidenceRefs)){errors.push('evidence-verification.evidence-refs-invalid:'+index);continue;}
  for(const ref of m.evidenceRefs){
   const match=/^source-audit:(.+)#sha256=([0-9a-f]{64})$/.exec(ref);
   if(!match){errors.push('evidence-verification.ref-format:'+index+':'+ref);continue;}
   const relative=match[1];
   if(path.isAbsolute(relative)||relative.split(/[\\/]/).includes('..')){errors.push('evidence-verification.path-unsafe:'+relative);continue;}
   const absolute=path.resolve(base,relative);
   const relativeToBase=path.relative(base,absolute);
   if(!relativeToBase||relativeToBase==='..'||relativeToBase.startsWith('..'+path.sep)||path.isAbsolute(relativeToBase)){errors.push('evidence-verification.path-escape:'+relative);continue;}
   const evidenceKey=relative+'#'+match[2].toLowerCase();
   if(seen.has(evidenceKey))continue;
   seen.add(evidenceKey);
   if(!scanned.includedSourceHashes?.has(relative)){errors.push('evidence-verification.file-not-included:'+relative);continue;}
   if(!fs.existsSync(absolute)||!fs.lstatSync(absolute).isFile()){errors.push('evidence-verification.file-missing:'+relative);continue;}
   const realFile=fs.realpathSync(absolute);
   const realRelative=path.relative(realBase,realFile);
   if(!realRelative||realRelative==='..'||realRelative.startsWith('..'+path.sep)||path.isAbsolute(realRelative)){errors.push('evidence-verification.symlink-escape:'+relative);continue;}
   const actual=crypto.createHash('sha256').update(fs.readFileSync(absolute)).digest('hex');
   if(actual.toLowerCase()!==match[2].toLowerCase())errors.push('evidence-verification.hash-mismatch:'+relative);
  }
 }
 return errors;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2);
 const verifyIndex=args.indexOf('--verify-source');
 const sourceRoot=verifyIndex>=0?args[verifyIndex+1]:null;
 if(verifyIndex>=0&&(!sourceRoot||sourceRoot.startsWith('--'))){console.error('Usage: node scripts/validate-visual-metrics.mjs RECORD.json [--verify-source SOURCE_ROOT]');process.exit(2);}
 const file=args.find((x,i)=>!x.startsWith('--')&&i!==verifyIndex+1)??'templates/visual-metrics.json';
 const record=readJson(file);
 const errors=validateVisualMetrics(record);
 if(errors.length){console.error('VISUAL_METRICS_STRUCTURAL_FAIL');for(const x of errors)console.error(x);process.exit(2);}
 console.log('VISUAL_METRICS_STRUCTURAL_OK');
 if(verifyIndex>=0){
  const evidenceErrors=verifySourceEvidence(record,sourceRoot);
  if(evidenceErrors.length){console.error('VISUAL_METRICS_EVIDENCE_FAIL');for(const x of evidenceErrors)console.error(x);process.exit(3);}
  console.log('VISUAL_METRICS_EVIDENCE_OK');
 }
}
