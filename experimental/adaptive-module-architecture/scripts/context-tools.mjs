#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT=path.resolve(HERE,'../../..');
export const INDEX_PATH='.github/proposals/adaptive-module-architecture/MODULE-INDEX.json';
export const OWNERSHIP_PATH='.github/proposals/adaptive-module-architecture/CONTRACT-OWNERSHIP.json';
export const EVENTS=['DISCOVERED','PLANNED','READ','EXECUTED','OUTPUT_RETURNED','OUTPUT_INJECTED','REUSED'];
export const MEASUREMENTS=['ACTUAL_HOST_TOKENS','TOKENIZER_ESTIMATE','CHAR_ESTIMATE','UNMEASURED'];
const fail=(c,d='')=>{throw new Error(d?c+':'+d:c);};
const readJson=(r,p)=>JSON.parse(fs.readFileSync(path.join(r,p),'utf8'));
const relSafe=v=>typeof v==='string'&&v.length>0&&!path.isAbsolute(v)&&!v.split(/[\\/]/).includes('..');
const compact=v=>JSON.stringify(v,null,2)+'
';

function checkCycles(modules,errors){
 const byId=new Map(modules.map(m=>[m.id,m])),visiting=new Set(),visited=new Set();
 function visit(id,chain=[]){if(visiting.has(id)){errors.push('REQUIRED_DEPENDENCY_CYCLE:'+[...chain,id].join('->'));return;}if(visited.has(id))return;const m=byId.get(id);if(!m)return;visiting.add(id);for(const dep of m.requiresModules||[])visit(dep,[...chain,id]);visiting.delete(id);visited.add(id);}
 for(const m of modules)visit(m.id);
}
export function validateModuleIndex({root=DEFAULT_ROOT}={}){
 const errors=[],index=readJson(root,INDEX_PATH),ownership=readJson(root,OWNERSHIP_PATH),modules=Array.isArray(index.modules)?index.modules:[];
 if(!modules.length)errors.push('MODULE_INDEX_EMPTY');
 const ids=new Set(),paths=new Set();
 for(const m of modules){
  if(!m.id||ids.has(m.id))errors.push('MODULE_ID_DUPLICATE_OR_EMPTY:'+m.id);ids.add(m.id);
  if(!m.path||paths.has(m.path))errors.push('MODULE_PATH_DUPLICATE_OR_EMPTY:'+m.path);paths.add(m.path);
  if(!m.kind||!m.loadPolicy||!m.activationTrigger)errors.push('MODULE_ACTIVATION_METADATA_MISSING:'+m.id);
  if(!relSafe(m.path)||!fs.existsSync(path.join(root,m.path)))errors.push('MODULE_PATH_UNRESOLVED:'+m.id+':'+m.path);
  for(const dep of [...(m.requiresModules||[]),...(m.conditionalModules||[])])if(!modules.some(x=>x.id===dep))errors.push('MODULE_DEPENDENCY_UNKNOWN:'+m.id+':'+dep);
  for(const c of m.contractRefs||[])if(!ownership.contracts?.some(x=>x.id===c))errors.push('CONTRACT_REF_UNKNOWN:'+m.id+':'+c);
 }
 checkCycles(modules,errors);
 let resourcePathCount=0;
 for(const [kind,records] of Object.entries(index.resources||{}))for(const item of Array.isArray(records)?records:[]){
  const p=typeof item==='string'?item:item.path;if(!p)continue;resourcePathCount++;
  if(!relSafe(p)||(!p.includes('<')&&!fs.existsSync(path.join(root,p))))errors.push('RESOURCE_PATH_UNRESOLVED:'+kind+':'+p);
 }
 return {ok:errors.length===0,moduleCount:modules.length,contractCount:ownership.contracts?.length||0,resourcePathCount,errors};
}
export function queryCatalog({root=DEFAULT_ROOT,catalog='modules',id,kind,trigger,search,limit=20}={}){
 const index=readJson(root,INDEX_PATH),ownership=readJson(root,OWNERSHIP_PATH);let records=[];
 if(catalog==='modules')records=(index.modules||[]).map(({id,kind,path,loadPolicy,activationTrigger,purpose,requiresModules,conditionalModules,contractRefs})=>({id,kind,path,loadPolicy,activationTrigger,purpose,requiresModules,conditionalModules,contractRefs}));
 else if(catalog==='domains')records=Object.entries(index.domainPolicy?.domains||{}).map(([id,v])=>({id,compose:v.compose||[],conditional:v.conditional||[],selectionAuthority:v.selectionAuthority}));
 else if(catalog==='capabilities')records=(index.capabilityBindings||[]).map(x=>({capabilityId:x.capabilityId,guidanceModuleIds:x.guidanceModuleIds,portModuleIds:x.portModuleIds}));
 else if(catalog==='contracts')records=(ownership.contracts||[]).map(({id,area,authority,producers,consumers,validators,notOwner})=>({id,area,authority,producers,consumers,validators,notOwner}));
 else if(catalog==='resources')records=Object.entries(index.resources||{}).flatMap(([kind,items])=>(items||[]).map(x=>typeof x==='string'?{kind,path:x}:{kind,...x}));
 else fail('UNKNOWN_CATALOG',catalog);
 const q=(search||'').toLowerCase();records=records.filter(x=>(!id||x.id===id||x.capabilityId===id)&&(!kind||x.kind===kind)&&(!trigger||String(x.activationTrigger||'').toLowerCase().includes(trigger.toLowerCase()))&&(!q||JSON.stringify(x).toLowerCase().includes(q)));
 const n=Math.max(1,Math.min(100,Number(limit)||20));return {catalog,count:records.length,limit:n,results:records.slice(0,n)};
}
export function queryRegistry({root=DEFAULT_ROOT,registryPath,id,search,limit=20}={}) {
 const index=readJson(root,INDEX_PATH);
 const allowed=(index.resources?.registries||[]).map(x=>x.path);
 if(!registryPath||!allowed.includes(registryPath))fail('REGISTRY_NOT_INDEXED',registryPath||'missing');
 if(!relSafe(registryPath)||!fs.existsSync(path.join(root,registryPath)))fail('REGISTRY_PATH_UNRESOLVED',registryPath);
 if(!id&&!search)fail('REGISTRY_QUERY_REQUIRES_ID_OR_SEARCH');
 const source=readJson(root,registryPath),matches=[];
 function visit(value,keyPath='
 if(!EVENTS.includes(e.event))fail('TRACE_EVENT_UNKNOWN',e.event);
 if(!e.runId||!e.host||!e.phase)fail('TRACE_REQUIRED_FIELD_MISSING','runId/host/phase');
 if(!MEASUREMENTS.includes(e.measurementKind))fail('TRACE_MEASUREMENT_KIND_UNKNOWN',e.measurementKind);
 if(e.bytes!=null&&(!Number.isInteger(e.bytes)||e.bytes<0))fail('TRACE_BYTES_INVALID');
 if(e.tokenCount!=null&&(!Number.isFinite(e.tokenCount)||e.tokenCount<0))fail('TRACE_TOKEN_COUNT_INVALID');
 if(e.measurementKind!=='UNMEASURED'&&e.tokenCount==null)fail('MEASURED_EVENT_REQUIRES_COUNT');
 if(e.measurementKind==='UNMEASURED'&&e.tokenCount!=null)fail('UNMEASURED_MUST_NOT_HAVE_TOKEN_COUNT');
 if((e.event==='READ'||e.event==='OUTPUT_INJECTED')&&!e.evidenceRef)fail('CONTENT_INJECTION_REQUIRES_HOST_EVIDENCE_REF');
 if(e.event==='READ'&&!e.path&&!e.moduleId)fail('READ_REQUIRES_PATH_OR_MODULE');
 if(!e.recordedAt||Number.isNaN(Date.parse(e.recordedAt)))fail('TRACE_TIMESTAMP_INVALID');
 if(e.event==='REUSED'&&!e.reusedFromEventId)fail('REUSE_REQUIRES_PROVENANCE');
 if(e.path&&!relSafe(e.path))fail('TRACE_PATH_MUST_BE_REPOSITORY_RELATIVE');
 if(e.promptContent||e.fileContent||e.secret)fail('TRACE_MUST_NOT_STORE_CONTENT_OR_SECRETS');
}
export function appendTraceEvent({root=DEFAULT_ROOT,tracePath='.tmp/adaptive-load-trace.jsonl',event}={}){
 const row={...event,recordedAt:event.recordedAt||new Date().toISOString()};assertEvent(row);if(!relSafe(tracePath))fail('TRACE_OUTPUT_PATH_INVALID',tracePath);
 const target=path.join(root,tracePath);fs.mkdirSync(path.dirname(target),{recursive:true});
 fs.appendFileSync(target,JSON.stringify(row)+'
',{encoding:'utf8',flag:'a'});
 return {ok:true,tracePath,eventId:row.eventId||null,event:row.event,measurementKind:row.measurementKind};
}
export function summarizeTrace({root=DEFAULT_ROOT,tracePath='.tmp/adaptive-load-trace.jsonl'}={}){
 const target=path.join(root,tracePath);if(!fs.existsSync(target))return {eventCount:0,byEvent:{},byMeasurementKind:{},bytesByEvent:{},tokenCountsByMeasurementKind:{},duplicateUnchangedReads:[],unmeasuredReads:0};
 const rows=fs.readFileSync(target,'utf8').split(/\r?\n/).filter(Boolean).map((line,i)=>{try{return JSON.parse(line);}catch{fail('TRACE_JSON_INVALID','line '+(i+1));}});
/).filter(Boolean).map((line,i)=>{try{return JSON.parse(line);}catch{fail('TRACE_JSON_INVALID','line '+(i+1));}});
 const byEvent={},byMeasurementKind={},bytesByEvent={},tokenCountsByMeasurementKind={},seen=new Map(),eventIds=new Map(),duplicates=[];let unmeasuredReads=0;
 for(const [rowIndex,row] of rows.entries()){assertEvent(row);if(row.eventId){if(eventIds.has(row.eventId))fail('TRACE_EVENT_ID_DUPLICATE',row.eventId);eventIds.set(row.eventId,rowIndex);}byEvent[row.event]=(byEvent[row.event]||0)+1;byMeasurementKind[row.measurementKind]=(byMeasurementKind[row.measurementKind]||0)+1;
  if(row.bytes!=null)bytesByEvent[row.event]=(bytesByEvent[row.event]||0)+row.bytes;
  if(row.tokenCount!=null)tokenCountsByMeasurementKind[row.measurementKind]=(tokenCountsByMeasurementKind[row.measurementKind]||0)+row.tokenCount;
  if(row.event==='READ'){if(row.measurementKind==='UNMEASURED')unmeasuredReads++;if(row.moduleId&&row.sourceHash){const key=[row.runId,row.moduleId,row.sourceHash].join('|');if(seen.has(key))duplicates.push({moduleId:row.moduleId,sourceHash:row.sourceHash,firstEventId:seen.get(key),duplicateEventId:row.eventId||null,reason:'Same module and source hash read more than once in one run.'});else seen.set(key,row.eventId||null);}}
 }
 for(const [rowIndex,row] of rows.entries())if(row.event==='REUSED'&&(!eventIds.has(row.reusedFromEventId)||eventIds.get(row.reusedFromEventId)>=rowIndex))fail('TRACE_REUSE_SOURCE_NOT_FOUND_OR_NOT_PRIOR',row.reusedFromEventId);
 return {eventCount:rows.length,byEvent,byMeasurementKind,bytesByEvent,tokenCountsByMeasurementKind,duplicateUnchangedReads:duplicates,unmeasuredReads};
}
export function evaluateBudget(input){
 if(!input||!input.phase||!input.budget||!input.observed)fail('BUDGET_INPUT_INCOMPLETE');
 const {softLimit,hardLimit,unit}=input.budget,o=input.observed;
 if(!['TOKENS','BYTES'].includes(unit)||!Number.isFinite(softLimit)||!Number.isFinite(hardLimit)||softLimit<0||hardLimit<softLimit)fail('BUDGET_LIMITS_INVALID');
 if(!Number.isFinite(o.value)||o.value<0)fail('BUDGET_OBSERVATION_INVALID');
 if(!['ACTUAL_HOST_TOKENS','TOKENIZER_ESTIMATE','CHAR_ESTIMATE'].includes(o.measurementKind))fail('BUDGET_MEASUREMENT_KIND_INVALID');
 if(unit==='TOKENS'&&o.measurementKind==='CHAR_ESTIMATE')fail('CHAR_ESTIMATE_CANNOT_BE_TREATED_AS_TOKENS');
 if(unit==='BYTES'&&o.measurementKind!=='CHAR_ESTIMATE')fail('TOKEN_MEASUREMENT_CANNOT_BE_TREATED_AS_BYTES');
 const status=o.value>hardLimit?'HARD_OVERFLOW':o.value>softLimit?'SOFT_OVERFLOW':'WITHIN_BUDGET';
 const actions=status==='WITHIN_BUDGET'?['CONTINUE']:status==='SOFT_OVERFLOW'?['TARGETED_QUERY','COMPACT_PRIOR_PHASE_STATE','SUMMARIZE_NON_CRITICAL_OUTPUT']:['PRESERVE_REQUIRED_CONSTRAINTS','TARGETED_RETRIEVAL','COMPACT_PRIOR_PHASE_STATE','PAUSE_OR_ESCALATE'];
 return {phase:input.phase,unit,observed:o,softLimit,hardLimit,status,actions,criticalConstraintsDisposition:'PRESERVED_NO_AUTOMATIC_DROPS'};
}
function argsOf(argv){const out={_:[]};for(let i=0;i<argv.length;i++){const a=argv[i];if(!a.startsWith('--')){out._.push(a);continue;}const k=a.slice(2),v=argv[i+1];if(v==null||v.startsWith('--'))out[k]=true;else{out[k]=v;i++;}}return out;}
function help(){return ['AM-04 context tools','validate [--root PATH]','query --catalog modules|domains|capabilities|contracts|resources [--id ID] [--kind KIND] [--trigger TEXT] [--search TEXT] [--limit N]
registry --registry registries/capabilities.json --id ID [--limit N]','trace --event EVENT --run-id ID --host HOST --phase PHASE [--module-id ID] [--path REL] [--measurement-kind KIND] [--bytes N] [--token-count N] [--evidence-ref REF] [--reused-from-event-id ID] [--trace-path REL]','summarize [--trace-path REL]','budget --input JSON',''].join('
');}
async function main(){
 const a=argsOf(process.argv.slice(2)),cmd=a._[0],root=path.resolve(a.root||DEFAULT_ROOT);if(!cmd||cmd==='help'||a.help){process.stdout.write(help());return;}let result;
 if(cmd==='validate')result=validateModuleIndex({root});
 else if(cmd==='query')result=queryCatalog({root,catalog:a.catalog,id:a.id,kind:a.kind,trigger:a.trigger,search:a.search,limit:a.limit});
 else if(cmd==='trace'){const num=v=>v==null?null:Number(v);const event={event:a.event,runId:a['run-id'],host:a.host,hostVersion:a['host-version']||null,model:a.model||null,modelVersion:a['model-version']||null,phase:a.phase,moduleId:a['module-id']||null,path:a.path||null,trigger:a.trigger||null,reason:a.reason||null,bytes:num(a.bytes),tokenCount:num(a['token-count']),measurementKind:a['measurement-kind']||'UNMEASURED',sourceHash:a['source-hash']||null,evidenceRef:a['evidence-ref']||null,reusedFromEventId:a['reused-from-event-id']||null,eventId:a['event-id']||null};result=appendTraceEvent({root,tracePath:a['trace-path']||'.tmp/adaptive-load-trace.jsonl',event});}
 else if(cmd==='registry')result=queryRegistry({root,registryPath:a.registry,id:a.id,search:a.search,limit:a.limit});
 else if(cmd==='registry')result=queryRegistry({root,registryPath:a.registry,id:a.id,search:a.search,limit:a.limit});
 else if(cmd==='summarize')result=summarizeTrace({root,tracePath:a['trace-path']||'.tmp/adaptive-load-trace.jsonl'});
 else if(cmd==='budget'){if(!a.input)fail('BUDGET_INPUT_REQUIRED');result=evaluateBudget(readJson(root,a.input));}
 else fail('COMMAND_UNKNOWN',cmd);
 process.stdout.write(compact(result));if(result.ok===false||result.errors?.length)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
){
  if(Array.isArray(value)){value.forEach((v,i)=>visit(v,keyPath+'['+i+']'));return;}
  if(!value||typeof value!=='object')return;
  const stableId=value.id??value.capabilityId??value.domainId??null;
  if((id&&(stableId===id||keyPath.endsWith('.'+id)))||(!id&&search&&JSON.stringify(value).toLowerCase().includes(search.toLowerCase())))matches.push({key:keyPath,record:value});
  for(const [k,v] of Object.entries(value))if(v&&typeof v==='object')visit(v,keyPath+'.'+k);
 }
 visit(source);
 const n=Math.max(1,Math.min(50,Number(limit)||20));
 return {registryPath,count:matches.length,limit:n,results:matches.slice(0,n)};
}
function assertEvent(e){
 if(!EVENTS.includes(e.event))fail('TRACE_EVENT_UNKNOWN',e.event);
 if(!e.runId||!e.host||!e.phase)fail('TRACE_REQUIRED_FIELD_MISSING','runId/host/phase');
 if(!MEASUREMENTS.includes(e.measurementKind))fail('TRACE_MEASUREMENT_KIND_UNKNOWN',e.measurementKind);
 if(e.bytes!=null&&(!Number.isInteger(e.bytes)||e.bytes<0))fail('TRACE_BYTES_INVALID');
 if(e.tokenCount!=null&&(!Number.isFinite(e.tokenCount)||e.tokenCount<0))fail('TRACE_TOKEN_COUNT_INVALID');
 if(e.measurementKind==='ACTUAL_HOST_TOKENS'&&e.tokenCount==null)fail('ACTUAL_TOKENS_REQUIRE_COUNT');
 if(e.measurementKind==='UNMEASURED'&&e.tokenCount!=null)fail('UNMEASURED_MUST_NOT_HAVE_TOKEN_COUNT');
 if(e.event==='READ'&&!e.evidenceRef)fail('READ_REQUIRES_HOST_EVIDENCE_REF');
 if(e.event==='REUSED'&&!e.reusedFromEventId)fail('REUSE_REQUIRES_PROVENANCE');
 if(e.path&&!relSafe(e.path))fail('TRACE_PATH_MUST_BE_REPOSITORY_RELATIVE');
 if(e.promptContent||e.fileContent||e.secret)fail('TRACE_MUST_NOT_STORE_CONTENT_OR_SECRETS');
}
export function appendTraceEvent({root=DEFAULT_ROOT,tracePath='.tmp/adaptive-load-trace.jsonl',event}={}){
 assertEvent(event);if(!relSafe(tracePath))fail('TRACE_OUTPUT_PATH_INVALID',tracePath);
 const target=path.join(root,tracePath);fs.mkdirSync(path.dirname(target),{recursive:true});
 const row={...event,recordedAt:event.recordedAt||new Date().toISOString()};
 fs.appendFileSync(target,JSON.stringify(row)+'
',{encoding:'utf8',flag:'a'});
 return {ok:true,tracePath,eventId:row.eventId||null,event:row.event,measurementKind:row.measurementKind};
}
export function summarizeTrace({root=DEFAULT_ROOT,tracePath='.tmp/adaptive-load-trace.jsonl'}={}){
 const target=path.join(root,tracePath);if(!fs.existsSync(target))return {eventCount:0,byEvent:{},byMeasurementKind:{},duplicateUnchangedReads:[],unmeasuredReads:0};
 const rows=fs.readFileSync(target,'utf8').split(/\r?
/).filter(Boolean).map((line,i)=>{try{return JSON.parse(line);}catch{fail('TRACE_JSON_INVALID','line '+(i+1));}});
 const byEvent={},byMeasurementKind={},seen=new Map(),duplicates=[];let unmeasuredReads=0;
 for(const row of rows){assertEvent(row);byEvent[row.event]=(byEvent[row.event]||0)+1;byMeasurementKind[row.measurementKind]=(byMeasurementKind[row.measurementKind]||0)+1;
  if(row.event==='READ'){if(row.measurementKind==='UNMEASURED')unmeasuredReads++;if(row.moduleId&&row.sourceHash){const key=[row.runId,row.moduleId,row.sourceHash].join('|');if(seen.has(key))duplicates.push({moduleId:row.moduleId,sourceHash:row.sourceHash,firstEventId:seen.get(key),duplicateEventId:row.eventId||null,reason:'Same module and source hash read more than once in one run.'});else seen.set(key,row.eventId||null);}}
 }
 return {eventCount:rows.length,byEvent,byMeasurementKind,duplicateUnchangedReads:duplicates,unmeasuredReads};
}
export function evaluateBudget(input){
 if(!input||!input.phase||!input.budget||!input.observed)fail('BUDGET_INPUT_INCOMPLETE');
 const {softLimit,hardLimit,unit}=input.budget,o=input.observed;
 if(!['TOKENS','BYTES'].includes(unit)||!Number.isFinite(softLimit)||!Number.isFinite(hardLimit)||softLimit<0||hardLimit<softLimit)fail('BUDGET_LIMITS_INVALID');
 if(!Number.isFinite(o.value)||o.value<0)fail('BUDGET_OBSERVATION_INVALID');
 if(!['ACTUAL_HOST_TOKENS','TOKENIZER_ESTIMATE','CHAR_ESTIMATE'].includes(o.measurementKind))fail('BUDGET_MEASUREMENT_KIND_INVALID');
 if(unit==='TOKENS'&&o.measurementKind==='CHAR_ESTIMATE')fail('CHAR_ESTIMATE_CANNOT_BE_TREATED_AS_TOKENS');
 const status=o.value>hardLimit?'HARD_OVERFLOW':o.value>softLimit?'SOFT_OVERFLOW':'WITHIN_BUDGET';
 const actions=status==='WITHIN_BUDGET'?['CONTINUE']:status==='SOFT_OVERFLOW'?['TARGETED_QUERY','COMPACT_PRIOR_PHASE_STATE','SUMMARIZE_NON_CRITICAL_OUTPUT']:['PRESERVE_REQUIRED_CONSTRAINTS','TARGETED_RETRIEVAL','COMPACT_PRIOR_PHASE_STATE','PAUSE_OR_ESCALATE'];
 return {phase:input.phase,unit,observed:o,softLimit,hardLimit,status,actions,criticalConstraintsDisposition:'PRESERVED_NO_AUTOMATIC_DROPS'};
}
function argsOf(argv){const out={_:[]};for(let i=0;i<argv.length;i++){const a=argv[i];if(!a.startsWith('--')){out._.push(a);continue;}const k=a.slice(2),v=argv[i+1];if(v==null||v.startsWith('--'))out[k]=true;else{out[k]=v;i++;}}return out;}
function help(){return ['AM-04 context tools','validate [--root PATH]','query --catalog modules|domains|capabilities|contracts|resources [--id ID] [--kind KIND] [--trigger TEXT] [--search TEXT] [--limit N]','registry --registry registries/capabilities.json --id ID [--limit N]','trace --event EVENT --run-id ID --host HOST --phase PHASE [--module-id ID] [--path REL] [--measurement-kind KIND] [--bytes N] [--token-count N] [--evidence-ref REF] [--reused-from-event-id ID] [--trace-path REL]','summarize [--trace-path REL]','budget --input JSON',''].join('
');}
async function main(){
 const a=argsOf(process.argv.slice(2)),cmd=a._[0],root=path.resolve(a.root||DEFAULT_ROOT);if(!cmd||cmd==='help'||a.help){process.stdout.write(help());return;}let result;
 if(cmd==='validate')result=validateModuleIndex({root});
 else if(cmd==='query')result=queryCatalog({root,catalog:a.catalog,id:a.id,kind:a.kind,trigger:a.trigger,search:a.search,limit:a.limit});
 else if(cmd==='trace'){const num=v=>v==null?null:Number(v);const event={event:a.event,runId:a['run-id'],host:a.host,hostVersion:a['host-version']||null,model:a.model||null,modelVersion:a['model-version']||null,phase:a.phase,moduleId:a['module-id']||null,path:a.path||null,trigger:a.trigger||null,reason:a.reason||null,bytes:num(a.bytes),tokenCount:num(a['token-count']),measurementKind:a['measurement-kind']||'UNMEASURED',sourceHash:a['source-hash']||null,evidenceRef:a['evidence-ref']||null,reusedFromEventId:a['reused-from-event-id']||null,eventId:a['event-id']||null};result=appendTraceEvent({root,tracePath:a['trace-path']||'.tmp/adaptive-load-trace.jsonl',event});}
 else if(cmd==='summarize')result=summarizeTrace({root,tracePath:a['trace-path']||'.tmp/adaptive-load-trace.jsonl'});
 else if(cmd==='budget'){if(!a.input)fail('BUDGET_INPUT_REQUIRED');result=evaluateBudget(readJson(root,a.input));}
 else fail('COMMAND_UNKNOWN',cmd);
 process.stdout.write(compact(result));if(result.ok===false||result.errors?.length)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
