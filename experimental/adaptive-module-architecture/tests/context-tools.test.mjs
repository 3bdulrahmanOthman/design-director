#!/usr/bin/env node
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {resolveModulePlan} from '../scripts/resolve-modules.mjs';
import {validateModuleIndex,queryCatalog,appendTraceEvent,summarizeTrace,evaluateBudget,queryRegistry,evaluatePlanTrace,INDEX_PATH,OWNERSHIP_PATH} from '../scripts/context-tools.mjs';
const fixtureRoot=()=>{const root=fs.mkdtempSync(path.join(os.tmpdir(),'dd-am04-'));fs.mkdirSync(path.join(root,'.github/proposals/adaptive-module-architecture'),{recursive:true});fs.mkdirSync(path.join(root,'core'),{recursive:true});fs.writeFileSync(path.join(root,'core/a.md'),'# A');fs.writeFileSync(path.join(root,'core/b.md'),'# B');fs.writeFileSync(path.join(root,INDEX_PATH),JSON.stringify({modules:[{id:'core.a',kind:'CORE',path:'core/a.md',loadPolicy:'REQUIRED',activationTrigger:'A',requiresModules:['core.b'],conditionalModules:[],contractRefs:['a']},{id:'core.b',kind:'CORE',path:'core/b.md',loadPolicy:'CONDITIONAL',activationTrigger:'B',requiresModules:[],conditionalModules:[],contractRefs:[]}],domainPolicy:{domains:{'product-ui':{compose:['core.a'],conditional:[]}}},capabilityBindings:[{capabilityId:'visual_workbench',guidanceModuleIds:['core.a'],portModuleIds:[]}],resources:{registries:[{path:'registries/capabilities.json'}]}}));fs.writeFileSync(path.join(root,OWNERSHIP_PATH),JSON.stringify({contracts:[{id:'a'}]}));fs.mkdirSync(path.join(root,'registries'),{recursive:true});fs.writeFileSync(path.join(root,'registries/capabilities.json'),JSON.stringify({capabilities:{visual_workbench:{id:'visual_workbench',providers:['stitch']},visual_qa:{id:'visual_qa',providers:['playwright']}}}));return root;};
test('module index validation checks paths, references and required dependency graph',()=>{const root=fixtureRoot();assert.equal(validateModuleIndex({root}).ok,true);const p=path.join(root,INDEX_PATH),index=JSON.parse(fs.readFileSync(p,'utf8'));index.modules[1].requiresModules=['core.a'];fs.writeFileSync(p,JSON.stringify(index));assert.ok(validateModuleIndex({root}).errors.some(x=>x.startsWith('REQUIRED_DEPENDENCY_CYCLE:')));});
test('catalog query returns a bounded matching subset',()=>{const result=queryCatalog({root:fixtureRoot(),catalog:'modules',id:'core.a',limit:1});assert.equal(result.count,1);assert.equal(result.results.length,1);});
test('READ requires host evidence and duplicate unchanged reads are visible',()=>{const root=fixtureRoot(),tracePath='.tmp/events.jsonl',base={runId:'R1',host:'test-host',phase:'DESIGN',event:'READ',moduleId:'core.a',path:'core/a.md',measurementKind:'CHAR_ESTIMATE',bytes:3,tokenCount:3,sourceHash:'sha256:abc',evidenceRef:'host-log:42'};appendTraceEvent({root,tracePath,event:{...base,eventId:'E1'}});appendTraceEvent({root,tracePath,event:{...base,eventId:'E2'}});const summary=summarizeTrace({root,tracePath});assert.equal(summary.eventCount,2);assert.equal(summary.duplicateUnchangedReads.length,1);assert.throws(()=>appendTraceEvent({root,tracePath,event:{...base,evidenceRef:null}}),/READ_REQUIRES_HOST_EVIDENCE_REF/);});
test('budget labels evidence quality and never drops required constraints',()=>{assert.throws(()=>evaluateBudget({phase:'X',budget:{unit:'TOKENS',softLimit:10,hardLimit:20},observed:{value:15,measurementKind:'CHAR_ESTIMATE'}}),/CHAR_ESTIMATE_CANNOT_BE_TREATED_AS_TOKENS/);const r=evaluateBudget({phase:'X',budget:{unit:'TOKENS',softLimit:10,hardLimit:20},observed:{value:25,measurementKind:'ACTUAL_HOST_TOKENS'}});assert.equal(r.status,'HARD_OVERFLOW');assert.equal(r.criticalConstraintsDisposition,'PRESERVED_NO_AUTOMATIC_DROPS');});

test('canonical registry query requires an indexed path and returns the exact stable record',()=>{const root=fixtureRoot();const result=queryRegistry({root,registryPath:'registries/capabilities.json',id:'visual_workbench'});assert.equal(result.count,1);assert.equal(result.results[0].record.id,'visual_workbench');assert.throws(()=>queryRegistry({root,registryPath:'registries/not-indexed.json',id:'x'}),/REGISTRY_NOT_INDEXED/);});

test('trace summary accounts for returned payload size separately from file reads',()=>{const root=fixtureRoot(),tracePath='.tmp/output.jsonl';appendTraceEvent({root,tracePath,event:{runId:'R2',host:'test-host',phase:'EXECUTION',event:'OUTPUT_RETURNED',bytes:128,tokenCount:null,measurementKind:'UNMEASURED'}});const summary=summarizeTrace({root,tracePath});assert.equal(summary.bytesByEvent.OUTPUT_RETURNED,128);assert.equal(summary.unmeasuredReads,0);});

test('budget rejects mixing token measurements with byte limits',()=>{assert.throws(()=>evaluateBudget({phase:'X',budget:{unit:'BYTES',softLimit:10,hardLimit:20},observed:{value:15,measurementKind:'TOKENIZER_ESTIMATE'}}),/TOKEN_MEASUREMENT_CANNOT_BE_TREATED_AS_BYTES/);});

test('trace requires output injection evidence and rejects content-bearing fields',()=>{const root=fixtureRoot(),tracePath='.tmp/guardrails.jsonl';assert.throws(()=>appendTraceEvent({root,tracePath,event:{runId:'R3',host:'test-host',phase:'LOAD',event:'OUTPUT_INJECTED',measurementKind:'UNMEASURED',tokenCount:null,evidenceRef:null}}),/OUTPUT_INJECTION_REQUIRES_HOST_EVIDENCE_REF/);assert.throws(()=>appendTraceEvent({root,tracePath,event:{runId:'R3',host:'test-host',phase:'LOAD',event:'DISCOVERED',measurementKind:'UNMEASURED',tokenCount:null,fileContent:'private'}}),/TRACE_FIELD_NOT_ALLOWED/);});
test('REUSED trace events must reference a prior recorded event',()=>{const root=fixtureRoot(),tracePath='.tmp/reuse.jsonl';appendTraceEvent({root,tracePath,event:{event:'READ',eventId:'READ-1',runId:'R4',host:'test-host',phase:'LOAD',moduleId:'core.a',path:'core/a.md',measurementKind:'UNMEASURED',tokenCount:null,evidenceRef:'host-log:1'}});appendTraceEvent({root,tracePath,event:{event:'REUSED',eventId:'REUSE-1',runId:'R4',host:'test-host',phase:'EXECUTION',moduleId:'core.a',measurementKind:'UNMEASURED',tokenCount:null,reusedFromEventId:'READ-1'}});assert.equal(summarizeTrace({root,tracePath}).eventCount,2);});

const repositoryRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const loadFixture=name=>JSON.parse(fs.readFileSync(path.join(repositoryRoot,'experimental/adaptive-module-architecture/fixtures',name),'utf8'));
const traceEvent=(event,runId,eventId,moduleId,extra={})=>({event,runId,eventId,host:'fixture-host',phase:'LOAD',moduleId,measurementKind:'UNMEASURED',tokenCount:null,recordedAt:'2026-12-08T00:00:00.000Z',...(event==='READ'?{evidenceRef:'fixture-host-log:'+eventId}:{}),...(event==='REUSED'?{reusedFromEventId:extra.reusedFromEventId}:{}),...extra});
test('simple task trace matches the direct plan without creative or unrelated reads',()=>{
 const plan=resolveModulePlan(loadFixture('trivial-edit-input.json'),{root:repositoryRoot}),runId='SIMPLE-TRACE';
 const events=[
  traceEvent('READ','PRIOR','P1','core.operation-routing'),
  traceEvent('REUSED',runId,'R1','core.operation-routing',{reusedFromEventId:'P1'}),
  traceEvent('READ','PRIOR','P2','core.task-classification'),
  traceEvent('REUSED',runId,'R2','core.task-classification',{reusedFromEventId:'P2'}),
  traceEvent('READ',runId,'R3','qa.browser-qa')
 ];
 const result=evaluatePlanTrace({root:repositoryRoot,plan,events,runId});
 assert.equal(result.status,'PASS');assert.deepEqual(result.unexpectedReads,[]);assert.deepEqual(result.unnecessaryReads,[]);
});
test('complex task trace requires planned modules and rejects an unselected creative read',()=>{
 const plan=resolveModulePlan(loadFixture('nova-input.json'),{root:repositoryRoot}),runId='COMPLEX-TRACE';
 const events=plan.selectedModules.filter(x=>x.plannedDisposition==='PLANNED_READ').map((x,i)=>traceEvent('READ',runId,'C'+i,x.moduleId));
 const pass=evaluatePlanTrace({root:repositoryRoot,plan,events,runId});
 assert.equal(pass.status,'PASS');assert.equal(pass.missingPlannedReads.length,0);
 const unexpected=[...events,traceEvent('READ',runId,'UNEXPECTED','creative.data-visualization')];
 const failResult=evaluatePlanTrace({root:repositoryRoot,plan,events:unexpected,runId});
 assert.equal(failResult.status,'FAIL');assert.ok(failResult.unexpectedReads.some(x=>x.moduleId==='creative.data-visualization'));
});
test('scenario evaluation refuses to claim a pass when host read telemetry is unavailable',()=>{
 const plan=resolveModulePlan(loadFixture('trivial-edit-input.json'),{root:repositoryRoot});
 assert.equal(evaluatePlanTrace({root:repositoryRoot,plan,events:[],telemetryAvailable:false}).status,'UNVERIFIABLE_HOST_TELEMETRY_UNAVAILABLE');
});

test('trace readers reject repository path traversal',()=>{
 const root=fixtureRoot();
 assert.throws(()=>summarizeTrace({root,tracePath:'../outside.jsonl'}),/REPOSITORY_PATH_INVALID/);
});

test('plan trace evaluation rejects mismatched module and source paths',()=>{
 const plan={selectedModules:[{moduleId:'qa.browser-qa',plannedDisposition:'PLANNED_READ'}]};
 const event={event:'READ',eventId:'MISMATCH-1',runId:'MISMATCH',host:'fixture-host',phase:'LOAD',moduleId:'qa.browser-qa',path:'core/director.md',measurementKind:'UNMEASURED',tokenCount:null,evidenceRef:'fixture-host-log:MISMATCH-1',recordedAt:'2026-12-08T00:00:00.000Z'};
 const result=evaluatePlanTrace({root:repositoryRoot,plan,events:[event],runId:'MISMATCH'});
 assert.equal(result.status,'FAIL');assert.equal(result.unexpectedReads[0].reason,'MODULE_ID_PATH_MISMATCH');
});
test('plan trace evaluation rejects duplicate module entries in a load plan',()=>{
 const plan={selectedModules:[{moduleId:'qa.browser-qa',plannedDisposition:'PLANNED_READ'},{moduleId:'qa.browser-qa',plannedDisposition:'PLANNED_READ'}]};
 assert.throws(()=>evaluatePlanTrace({root:repositoryRoot,plan,events:[],runId:'DUPLICATE'}),/LOAD_PLAN_DUPLICATE_MODULE/);
});
