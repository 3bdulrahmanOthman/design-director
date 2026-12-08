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
const TRACE_KEYS=new Set(['event','eventId','runId','host','hostVersion','model','modelVersion','phase','moduleId','path','trigger','reason','bytes','tokenCount','measurementKind','sourceHash','evidenceRef','reusedFromEventId','recordedAt']);
const NL=String.fromCharCode(10);
const CR=String.fromCharCode(13);
const fail=(code,detail='')=>{throw new Error(detail?code+':'+detail:code);};
const relSafe=value=>typeof value==='string'&&value.length>0&&!path.isAbsolute(value)&&!/^[A-Za-z]:/.test(value)&&!value.split(/[\\/]/).includes('..');
const repoPath=(root,value,label='path')=>{
 if(!relSafe(value))fail('REPOSITORY_PATH_INVALID',label+':'+String(value));
 const base=path.resolve(root),target=path.resolve(base,value),relative=path.relative(base,target);
 if(relative==='..'||relative.startsWith('..'+path.sep)||path.isAbsolute(relative))fail('REPOSITORY_PATH_INVALID',label+':'+value);
 return target;
};
const readJson=(root,p)=>JSON.parse(fs.readFileSync(repoPath(root,p,'read'),'utf8'));
const compact=value=>JSON.stringify(value,null,2)+NL;

function checkRequiredCycles(modules,errors){
 const byId=new Map(modules.map(module=>[module.id,module]));
 const visiting=new Set(),visited=new Set();
 function visit(id,chain=[]){
  if(visiting.has(id)){errors.push('REQUIRED_DEPENDENCY_CYCLE:'+[...chain,id].join('->'));return;}
  if(visited.has(id))return;
  const module=byId.get(id);if(!module)return;
  visiting.add(id);
  for(const dependency of module.requiresModules||[])visit(dependency,[...chain,id]);
  visiting.delete(id);visited.add(id);
 }
 for(const module of modules)visit(module.id);
}
export function validateModuleIndex({root=DEFAULT_ROOT}={}){
 const errors=[],index=readJson(root,INDEX_PATH),ownership=readJson(root,OWNERSHIP_PATH);
 const modules=Array.isArray(index.modules)?index.modules:[];
 if(!modules.length)errors.push('MODULE_INDEX_EMPTY');
 const ids=new Set(),paths=new Set();
 for(const module of modules){
  if(!module.id||ids.has(module.id))errors.push('MODULE_ID_DUPLICATE_OR_EMPTY:'+module.id);
  ids.add(module.id);
  if(!module.path||paths.has(module.path))errors.push('MODULE_PATH_DUPLICATE_OR_EMPTY:'+module.path);
  paths.add(module.path);
  if(!module.kind||!module.loadPolicy||!module.activationTrigger)errors.push('MODULE_ACTIVATION_METADATA_MISSING:'+module.id);
  if(!relSafe(module.path)||!fs.existsSync(path.join(root,module.path)))errors.push('MODULE_PATH_UNRESOLVED:'+module.id+':'+module.path);
  for(const dependency of [...(module.requiresModules||[]),...(module.conditionalModules||[])])
   if(!modules.some(candidate=>candidate.id===dependency))errors.push('MODULE_DEPENDENCY_UNKNOWN:'+module.id+':'+dependency);
  for(const contractId of module.contractRefs||[])
   if(!ownership.contracts?.some(contract=>contract.id===contractId))errors.push('CONTRACT_REF_UNKNOWN:'+module.id+':'+contractId);
 }
 checkRequiredCycles(modules,errors);
 let resourcePathCount=0;
 for(const [kind,records] of Object.entries(index.resources||{})){
  for(const item of Array.isArray(records)?records:[]){
   const resourcePath=typeof item==='string'?item:item.path;
   if(!resourcePath)continue;
   resourcePathCount++;
   if(!relSafe(resourcePath)||(!resourcePath.includes('<')&&!fs.existsSync(path.join(root,resourcePath))))
    errors.push('RESOURCE_PATH_UNRESOLVED:'+kind+':'+resourcePath);
  }
 }
 return {ok:errors.length===0,moduleCount:modules.length,contractCount:ownership.contracts?.length||0,resourcePathCount,errors};
}
export function queryCatalog({root=DEFAULT_ROOT,catalog='modules',id,kind,trigger,search,limit=20}={}){
 const index=readJson(root,INDEX_PATH),ownership=readJson(root,OWNERSHIP_PATH);
 let records=[];
 if(catalog==='modules')records=(index.modules||[]).map(({id,kind,path,loadPolicy,activationTrigger,purpose,requiresModules,conditionalModules,contractRefs})=>({id,kind,path,loadPolicy,activationTrigger,purpose,requiresModules,conditionalModules,contractRefs}));
 else if(catalog==='domains')records=Object.entries(index.domainPolicy?.domains||{}).map(([id,value])=>({id,compose:value.compose||[],conditional:value.conditional||[],selectionAuthority:value.selectionAuthority}));
 else if(catalog==='capabilities')records=(index.capabilityBindings||[]).map(value=>({capabilityId:value.capabilityId,guidanceModuleIds:value.guidanceModuleIds,portModuleIds:value.portModuleIds}));
 else if(catalog==='contracts')records=(ownership.contracts||[]).map(({id,area,authority,producers,consumers,validators,notOwner})=>({id,area,authority,producers,consumers,validators,notOwner}));
 else if(catalog==='resources')records=Object.entries(index.resources||{}).flatMap(([resourceKind,items])=>(items||[]).map(item=>typeof item==='string'?{kind:resourceKind,path:item}:{kind:resourceKind,...item}));
 else fail('UNKNOWN_CATALOG',catalog);
 const query=(search||'').toLowerCase();
 records=records.filter(record=>(!id||record.id===id||record.capabilityId===id)&&(!kind||record.kind===kind)&&(!trigger||String(record.activationTrigger||'').toLowerCase().includes(trigger.toLowerCase()))&&(!query||JSON.stringify(record).toLowerCase().includes(query)));
 const boundedLimit=Math.max(1,Math.min(100,Number(limit)||20));
 return {catalog,count:records.length,limit:boundedLimit,results:records.slice(0,boundedLimit)};
}
export function queryRegistry({root=DEFAULT_ROOT,registryPath,id,search,limit=20}={}){
 const index=readJson(root,INDEX_PATH);
 const allowed=(index.resources?.registries||[]).map(item=>typeof item==='string'?item:item.path);
 if(!registryPath||!allowed.includes(registryPath))fail('REGISTRY_NOT_INDEXED',registryPath||'missing');
 if(!relSafe(registryPath)||!fs.existsSync(path.join(root,registryPath)))fail('REGISTRY_PATH_UNRESOLVED',registryPath);
 if(!id&&!search)fail('REGISTRY_QUERY_REQUIRES_ID_OR_SEARCH');
 const source=readJson(root,registryPath),matches=[];
 function visit(value,keyPath='$'){
  if(Array.isArray(value)){value.forEach((item,index)=>visit(item,keyPath+'['+index+']'));return;}
  if(!value||typeof value!=='object')return;
  const stableId=value.id??value.capabilityId??value.domainId??null;
  if((id&&(stableId===id||keyPath.endsWith('.'+id)))||(!id&&search&&JSON.stringify(value).toLowerCase().includes(search.toLowerCase())))
   matches.push({key:keyPath,record:value});
  for(const [key,child] of Object.entries(value))if(child&&typeof child==='object')visit(child,keyPath+'.'+key);
 }
 visit(source);
 const boundedLimit=Math.max(1,Math.min(50,Number(limit)||20));
 return {registryPath,count:matches.length,limit:boundedLimit,results:matches.slice(0,boundedLimit)};
}
function assertEvent(event){
 for(const key of Object.keys(event))if(!TRACE_KEYS.has(key))fail('TRACE_FIELD_NOT_ALLOWED',key);
 if(!EVENTS.includes(event.event))fail('TRACE_EVENT_UNKNOWN',event.event);
 if(!event.runId||!event.host||!event.phase)fail('TRACE_REQUIRED_FIELD_MISSING','runId/host/phase');
 if(!MEASUREMENTS.includes(event.measurementKind))fail('TRACE_MEASUREMENT_KIND_UNKNOWN',event.measurementKind);
 if(event.bytes!=null&&(!Number.isInteger(event.bytes)||event.bytes<0))fail('TRACE_BYTES_INVALID');
 if(event.tokenCount!=null&&(!Number.isFinite(event.tokenCount)||event.tokenCount<0))fail('TRACE_TOKEN_COUNT_INVALID');
 if(event.measurementKind!=='UNMEASURED'&&event.tokenCount==null)fail('MEASURED_EVENT_REQUIRES_COUNT');
 if(event.measurementKind==='UNMEASURED'&&event.tokenCount!=null)fail('UNMEASURED_MUST_NOT_HAVE_TOKEN_COUNT');
 if(event.event==='READ'&&!event.evidenceRef)fail('READ_REQUIRES_HOST_EVIDENCE_REF');
 if(event.event==='OUTPUT_INJECTED'&&!event.evidenceRef)fail('OUTPUT_INJECTION_REQUIRES_HOST_EVIDENCE_REF');
 if(event.event==='READ'&&!event.path&&!event.moduleId)fail('READ_REQUIRES_PATH_OR_MODULE');
 if(!event.recordedAt||Number.isNaN(Date.parse(event.recordedAt)))fail('TRACE_TIMESTAMP_INVALID');
 if(event.event==='REUSED'&&!event.reusedFromEventId)fail('REUSE_REQUIRES_PROVENANCE');
 if(event.path&&!relSafe(event.path))fail('TRACE_PATH_MUST_BE_REPOSITORY_RELATIVE');
 if(event.promptContent||event.fileContent||event.secret)fail('TRACE_MUST_NOT_STORE_CONTENT_OR_SECRETS');
}
export function appendTraceEvent({root=DEFAULT_ROOT,tracePath='.tmp/adaptive-load-trace.jsonl',event}={}){
 const row={...event,recordedAt:event?.recordedAt||new Date().toISOString()};
 assertEvent(row);
 if(!relSafe(tracePath))fail('TRACE_OUTPUT_PATH_INVALID',tracePath);
 const target=repoPath(root,tracePath,'trace-output');
 fs.mkdirSync(path.dirname(target),{recursive:true});
 fs.appendFileSync(target,JSON.stringify(row)+NL,{encoding:'utf8',flag:'a'});
 return {ok:true,tracePath,eventId:row.eventId||null,event:row.event,measurementKind:row.measurementKind};
}
export function summarizeTrace({root=DEFAULT_ROOT,tracePath='.tmp/adaptive-load-trace.jsonl'}={}){
 const empty={eventCount:0,byEvent:{},byMeasurementKind:{},bytesByEvent:{},tokenCountsByMeasurementKind:{},duplicateUnchangedReads:[],unmeasuredReads:0};
 const target=repoPath(root,tracePath,'trace-input');
 if(!fs.existsSync(target))return empty;
 const rows=fs.readFileSync(target,'utf8').split(NL).map(line=>line.endsWith(CR)?line.slice(0,-1):line).filter(Boolean)
  .map((line,index)=>{try{return JSON.parse(line);}catch{fail('TRACE_JSON_INVALID','line '+(index+1));}});
 const byEvent={},byMeasurementKind={},bytesByEvent={},tokenCountsByMeasurementKind={};
 const seen=new Map(),eventIds=new Map(),duplicates=[];
 let unmeasuredReads=0;
 for(const [rowIndex,row] of rows.entries()){
  assertEvent(row);
  if(row.eventId){
   if(eventIds.has(row.eventId))fail('TRACE_EVENT_ID_DUPLICATE',row.eventId);
   eventIds.set(row.eventId,rowIndex);
  }
  byEvent[row.event]=(byEvent[row.event]||0)+1;
  byMeasurementKind[row.measurementKind]=(byMeasurementKind[row.measurementKind]||0)+1;
  if(row.bytes!=null)bytesByEvent[row.event]=(bytesByEvent[row.event]||0)+row.bytes;
  if(row.tokenCount!=null)tokenCountsByMeasurementKind[row.measurementKind]=(tokenCountsByMeasurementKind[row.measurementKind]||0)+row.tokenCount;
  if(row.event==='READ'){
   if(row.measurementKind==='UNMEASURED')unmeasuredReads++;
   if(row.moduleId&&row.sourceHash){
    const key=[row.runId,row.moduleId,row.sourceHash].join('|');
    if(seen.has(key))duplicates.push({moduleId:row.moduleId,sourceHash:row.sourceHash,firstEventId:seen.get(key),duplicateEventId:row.eventId||null,reason:'Same module and source hash read more than once in one run.'});
    else seen.set(key,row.eventId||null);
   }
  }
 }
 for(const [rowIndex,row] of rows.entries()){
  if(row.event==='REUSED'&&(!eventIds.has(row.reusedFromEventId)||eventIds.get(row.reusedFromEventId)>=rowIndex))
   fail('TRACE_REUSE_SOURCE_NOT_FOUND_OR_NOT_PRIOR',row.reusedFromEventId);
 }
 return {eventCount:rows.length,byEvent,byMeasurementKind,bytesByEvent,tokenCountsByMeasurementKind,duplicateUnchangedReads:duplicates,unmeasuredReads};
}
export function evaluatePlanTrace({root=DEFAULT_ROOT,plan,events=[],runId,telemetryAvailable=true}={}){
 if(!telemetryAvailable)return {status:'UNVERIFIABLE_HOST_TELEMETRY_UNAVAILABLE',reason:'The host does not expose auditable per-file read events.',expectedReads:0,observedReads:0,missingPlannedReads:[],unexpectedReads:[],unnecessaryReads:[]};
 if(!plan||!Array.isArray(plan.selectedModules))fail('LOAD_PLAN_INVALID');
 if(!runId)fail('TRACE_RUN_ID_REQUIRED');
 if(!Array.isArray(events))fail('TRACE_EVENTS_INVALID');
 const index=readJson(root,INDEX_PATH),byPath=new Map((index.modules||[]).map(module=>[module.path,module.id]));
 const selectedIds=plan.selectedModules.map(module=>module.moduleId);\n if(new Set(selectedIds).size!==selectedIds.length)fail('LOAD_PLAN_DUPLICATE_MODULE');\n const expected=new Map(plan.selectedModules.map(module=>[module.moduleId,module]));
 const relevant=events.filter(event=>!runId||event.runId===runId);
 const eventIds=new Map();
 for(const [i,event] of events.entries()){
  assertEvent(event);
  if(event.eventId){if(eventIds.has(event.eventId))fail('TRACE_EVENT_ID_DUPLICATE',event.eventId);eventIds.set(event.eventId,i);}
 }
 for(const [i,event] of events.entries())if(event.event==='REUSED'&&(!eventIds.has(event.reusedFromEventId)||eventIds.get(event.reusedFromEventId)>=i))fail('TRACE_REUSE_SOURCE_NOT_FOUND_OR_NOT_PRIOR',event.reusedFromEventId);
 const observed=new Map(),unexpectedReads=[],unnecessaryReads=[];
 for(const event of relevant){
  if(!['READ','REUSED'].includes(event.event))continue;
  const pathModuleId=event.path?byPath.get(event.path)||null:null;\n  if(event.moduleId&&pathModuleId&&event.moduleId!==pathModuleId){unexpectedReads.push({eventId:event.eventId||null,moduleId:event.moduleId,path:event.path,event:event.event,reason:'MODULE_ID_PATH_MISMATCH'});continue;}\n  const moduleId=event.moduleId||pathModuleId;\n  if(!moduleId||!expected.has(moduleId)){unexpectedReads.push({eventId:event.eventId||null,moduleId,path:event.path||null,event:event.event,reason:moduleId?'MODULE_NOT_SELECTED':'READ_NOT_BOUND_TO_INDEXED_MODULE'});continue;}
  const planned=expected.get(moduleId);
  if(planned.plannedDisposition==='REUSE_ALREADY_LOADED'&&event.event==='READ')unnecessaryReads.push({moduleId,eventId:event.eventId||null,reason:'Plan required reuse, but the host performed a new content read.'});
  const entries=observed.get(moduleId)||[];entries.push(event);observed.set(moduleId,entries);
 }
 const missingPlannedReads=[];
 for(const [moduleId,planned] of expected){const entries=observed.get(moduleId)||[];if(!entries.length)missingPlannedReads.push({moduleId,plannedDisposition:planned.plannedDisposition});}
 const status=unexpectedReads.length||unnecessaryReads.length||missingPlannedReads.length?'FAIL':'PASS';
 return {status,runId:runId||null,expectedReads:[...expected.values()].filter(x=>x.plannedDisposition==='PLANNED_READ').length,expectedReuses:[...expected.values()].filter(x=>x.plannedDisposition==='REUSE_ALREADY_LOADED').length,observedReads:relevant.filter(x=>x.event==='READ').length,observedReuses:relevant.filter(x=>x.event==='REUSED').length,missingPlannedReads,unexpectedReads,unnecessaryReads,telemetryEvidence:'REFERENCES_REQUIRE_HOST_SIDE_INSPECTION'};
}
export function evaluateBudget(input){
 if(!input||!input.phase||!input.budget||!input.observed)fail('BUDGET_INPUT_INCOMPLETE');
 const {softLimit,hardLimit,unit}=input.budget,observed=input.observed;
 if(!['TOKENS','BYTES'].includes(unit)||!Number.isFinite(softLimit)||!Number.isFinite(hardLimit)||softLimit<0||hardLimit<softLimit)fail('BUDGET_LIMITS_INVALID');
 if(!Number.isFinite(observed.value)||observed.value<0)fail('BUDGET_OBSERVATION_INVALID');
 if(!['ACTUAL_HOST_TOKENS','TOKENIZER_ESTIMATE','CHAR_ESTIMATE'].includes(observed.measurementKind))fail('BUDGET_MEASUREMENT_KIND_INVALID');
 if(unit==='TOKENS'&&observed.measurementKind==='CHAR_ESTIMATE')fail('CHAR_ESTIMATE_CANNOT_BE_TREATED_AS_TOKENS');
 if(unit==='BYTES'&&observed.measurementKind!=='CHAR_ESTIMATE')fail('TOKEN_MEASUREMENT_CANNOT_BE_TREATED_AS_BYTES');
 const status=observed.value>hardLimit?'HARD_OVERFLOW':observed.value>softLimit?'SOFT_OVERFLOW':'WITHIN_BUDGET';
 const actions=status==='WITHIN_BUDGET'?['CONTINUE']:status==='SOFT_OVERFLOW'?['TARGETED_QUERY','COMPACT_PRIOR_PHASE_STATE','SUMMARIZE_NON_CRITICAL_OUTPUT']:['PRESERVE_REQUIRED_CONSTRAINTS','TARGETED_RETRIEVAL','COMPACT_PRIOR_PHASE_STATE','PAUSE_OR_ESCALATE'];
 return {phase:input.phase,unit,observed,softLimit,hardLimit,status,actions,criticalConstraintsDisposition:'PRESERVED_NO_AUTOMATIC_DROPS'};
}
function argsOf(argv){
 const out={_:[]};
 for(let index=0;index<argv.length;index++){
  const arg=argv[index];
  if(!arg.startsWith('--')){out._.push(arg);continue;}
  const key=arg.slice(2),value=argv[index+1];
  if(value==null||value.startsWith('--'))out[key]=true;
  else{out[key]=value;index++;}
 }
 return out;
}
function help(){
 return ['AM-04 context tools','validate [--root PATH]',
  'query --catalog modules|domains|capabilities|contracts|resources [--id ID] [--kind KIND] [--trigger TEXT] [--search TEXT] [--limit N]',
  'registry --registry registries/capabilities.json --id ID [--limit N]',
  'trace --event EVENT --run-id ID --host HOST --phase PHASE [--module-id ID] [--path REL] [--measurement-kind KIND] [--bytes N] [--token-count N] [--evidence-ref REF] [--reused-from-event-id ID] [--trace-path REL]',
  'summarize [--trace-path REL]','evaluate --plan PLAN.json --trace-path REL --run-id ID [--telemetry-available true|false]','budget --input JSON',''].join(NL);
}
async function main(){
 const args=argsOf(process.argv.slice(2)),command=args._[0],root=path.resolve(args.root||DEFAULT_ROOT);
 if(!command||command==='help'||args.help){process.stdout.write(help()+NL);return;}
 let result;
 if(command==='validate')result=validateModuleIndex({root});
 else if(command==='query')result=queryCatalog({root,catalog:args.catalog,id:args.id,kind:args.kind,trigger:args.trigger,search:args.search,limit:args.limit});
 else if(command==='registry')result=queryRegistry({root,registryPath:args.registry,id:args.id,search:args.search,limit:args.limit});
 else if(command==='trace'){
  const number=value=>value==null?null:Number(value);
  const event={event:args.event,runId:args['run-id'],host:args.host,hostVersion:args['host-version']||null,model:args.model||null,modelVersion:args['model-version']||null,phase:args.phase,moduleId:args['module-id']||null,path:args.path||null,trigger:args.trigger||null,reason:args.reason||null,bytes:number(args.bytes),tokenCount:number(args['token-count']),measurementKind:args['measurement-kind']||'UNMEASURED',sourceHash:args['source-hash']||null,evidenceRef:args['evidence-ref']||null,reusedFromEventId:args['reused-from-event-id']||null,eventId:args['event-id']||null};
  result=appendTraceEvent({root,tracePath:args['trace-path']||'.tmp/adaptive-load-trace.jsonl',event});
 }else if(command==='summarize')result=summarizeTrace({root,tracePath:args['trace-path']||'.tmp/adaptive-load-trace.jsonl'});
 else if(command==='evaluate'){if(!args.plan)fail('LOAD_PLAN_PATH_REQUIRED');const plan=readJson(root,args.plan),tracePath=args['trace-path']||'.tmp/adaptive-load-trace.jsonl',target=repoPath(root,tracePath,'trace-input');const events=fs.existsSync(target)?fs.readFileSync(target,'utf8').split(NL).filter(Boolean).map((line,i)=>{try{return JSON.parse(line);}catch{fail('TRACE_JSON_INVALID','line '+(i+1));}}):[];result=evaluatePlanTrace({root,plan,events,runId:args['run-id'],telemetryAvailable:args['telemetry-available']!=='false'});}
 else if(command==='budget'){if(!args.input)fail('BUDGET_INPUT_REQUIRED');result=evaluateBudget(readJson(root,args.input));}
 else fail('COMMAND_UNKNOWN',command);
 process.stdout.write(compact(result));
 if(result.ok===false||result.errors?.length||result.status==='FAIL')process.exitCode=1;else if(result.status==='UNVERIFIABLE_HOST_TELEMETRY_UNAVAILABLE')process.exitCode=2;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)
 main().catch(error=>{process.stderr.write(error.message+NL);process.exitCode=1;});
