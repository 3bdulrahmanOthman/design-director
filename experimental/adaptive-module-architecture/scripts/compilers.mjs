#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateSchema } from '../../../scripts/validate-runtime-artifact.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT=path.resolve(HERE,'../../..');
const readJson=(root,p)=>JSON.parse(fs.readFileSync(path.resolve(root,p),'utf8'));
const writeJson=(file,value)=>{fs.mkdirSync(path.dirname(path.resolve(file)),{recursive:true});fs.writeFileSync(path.resolve(file),JSON.stringify(value,null,2)+'\n');};
const fail=(code,detail='')=>{throw new Error(detail?code+':'+detail:code);};
const nonEmpty=s=>typeof s==='string'&&s.trim().length>0;
const strings=a=>Array.isArray(a)&&a.every(nonEmpty);
const unique=a=>[...new Set(a)];
function validate(root,value,schemaPath,label){const schema=readJson(root,schemaPath),errors=validateSchema(root,value,schema);if(errors.length)fail('CANONICAL_SCHEMA_VALIDATION_FAILED',label+':'+errors.join(','));}
function requireRecord(value,name){if(!value||typeof value!=='object'||Array.isArray(value))fail('INPUT_RECORD_REQUIRED',name);}
function validateGenerationInputs(root,input){
 requireRecord(input,'generation input');
 const records=['designProgram','creativeBrief','visualConcept','cdir','mediumStrategy'];
 for(const name of records)requireRecord(input[name],name);
 const schemaByRecord={designProgram:'schemas/design-program.schema.json',creativeBrief:'schemas/creative-brief.schema.json',visualConcept:'schemas/visual-concept.schema.json',cdir:'schemas/cdir.schema.json',mediumStrategy:'schemas/medium-strategy.schema.json'};
 for(const [name,schema] of Object.entries(schemaByRecord))validate(root,input[name],schema,name);
 const {designProgram:p,creativeBrief:b,visualConcept:v,cdir:c,mediumStrategy:m}=input;
 if(b.designProgramId!==p.id||v.creativeBriefId!==b.id||c.designProgramId!==p.id)fail('GENERATION_LINEAGE_MISMATCH');
 if(v.outputClass!==p.outputClass||c.outputClass!==p.outputClass||m.outputClass!==p.outputClass)fail('GENERATION_OUTPUT_CLASS_MISMATCH');
 if(m.designProgramId!==p.id||c.mediumStrategyId!==m.id)fail('GENERATION_MEDIUM_BINDING_MISMATCH');
 if(m.status!=='READY')fail('MEDIUM_STRATEGY_NOT_READY',m.status);
 if(!['ACTIVE','APPROVED'].includes(b.status))fail('CREATIVE_BRIEF_NOT_ACTIVE',b.status);
 if(!['SELECTED','APPROVED'].includes(v.status))fail('VISUAL_CONCEPT_NOT_SELECTED',v.status);
 if(!nonEmpty(input.artifactClass)||!['generate-artifact','retrieve-artifact','edit-artifact','generate-variant','compose-artifact'].includes(input.operation))fail('GENERATION_OPERATION_INPUT_INVALID');
 if(!['none','artifact-required','artifact-and-inspection-required'].includes(input.qualityGate))fail('GENERATION_QUALITY_GATE_REQUIRED');
 if(!input.fallback||typeof input.fallback!=='object')fail('GENERATION_FALLBACK_REQUIRED');
 if(!strings(input.references)||!strings(input.assets)||!strings(input.contentAnchors)||input.contentAnchors.length===0)fail('GENERATION_REFERENCE_OR_ANCHOR_LIST_INVALID');\n if(input.acceptanceCriteria!=null&&!strings(input.acceptanceCriteria))fail('GENERATION_ACCEPTANCE_CRITERIA_INVALID');\n if(input.objective!=null&&!nonEmpty(input.objective))fail('GENERATION_OBJECTIVE_INVALID');
 if(input.dimensions!=null&&typeof input.dimensions!=='object')fail('GENERATION_DIMENSIONS_INVALID');
 if(input.constraints!=null&&!strings(input.constraints))fail('GENERATION_CONSTRAINTS_INVALID');
}
export function compileGenerationRequest(input,{root=DEFAULT_ROOT}={}){
 validateGenerationInputs(root,input);
 const {designProgram:p,creativeBrief:b,visualConcept:v,cdir:c,mediumStrategy:m}=input;
 const grammar=Object.values(c.visualGrammar||{}).filter(nonEmpty);
 if(!grammar.length)fail('GENERATION_VISUAL_GRAMMAR_EMPTY');
 if(!Array.isArray(c.hierarchy)||!c.hierarchy.length||!strings(c.hierarchy))fail('GENERATION_HIERARCHY_EMPTY');
 const constraints=unique([...(p.constraints||[]),...(b.constraints||[]),...(c.constraints||[]),...(input.constraints||[])]);
 const request={
  schemaVersion:1,id:input.id,designProgramId:p.id,creativeBriefId:b.id,visualConceptId:v.id,cdirId:c.id,
  outputClass:p.outputClass,artifactClass:input.artifactClass,operation:input.operation,
  mediumStrategyId:m.id,medium:m.medium,
  generationBrief:{objective:input.objective??p.task,visualThesis:c.visualThesis,hierarchy:[...c.hierarchy],visualGrammar:grammar,contentAnchors:[...input.contentAnchors],acceptanceCriteria:[...(input.acceptanceCriteria??p.successCriteria??[])]},
  inputRefs:{designProgram:p.id,creativeBrief:b.id,visualConcept:v.id,cdir:c.id,references:[...input.references],assets:[...input.assets]},
  ...(input.dimensions?{dimensions:input.dimensions}:{}),constraints,qualityGate:input.qualityGate,
  editOf:input.editOf??null,variantOf:input.variantOf??null,fallback:input.fallback,status:'DRAFT'
 };
 if(!nonEmpty(request.id)||!nonEmpty(request.generationBrief.objective)||!strings(request.generationBrief.acceptanceCriteria)||!request.generationBrief.acceptanceCriteria.length)fail('GENERATION_BRIEF_INCOMPLETE');
 validate(root,request,'schemas/generation-request.schema.json','generation-request');
 return request;
}
export function compileHandoffRecord(packageValue,{root=DEFAULT_ROOT}={}){
 validate(root,packageValue,'schemas/design-package.schema.json','design-package');
 if(packageValue.status!=='HANDOFF_READY')fail('DESIGN_PACKAGE_NOT_HANDOFF_READY',packageValue.status);
 if(packageValue.integrity?.status!=='PASS')fail('PACKAGE_INTEGRITY_NOT_PASS',packageValue.integrity?.status);
 if(packageValue.qa?.decision!=='PASS')fail('PACKAGE_QA_NOT_PASS',packageValue.qa?.decision);
 if(packageValue.approvedDirection?.status!=='APPROVED')fail('PACKAGE_DIRECTION_NOT_APPROVED');
 const h=packageValue.handoff,impl=h?.implementation;
 if(h?.status!=='READY'||impl?.status!=='READY')fail('PACKAGE_HANDOFF_NOT_READY');
 if(impl.sourceDesignRef!==packageValue.id)fail('HANDOFF_SOURCE_REF_MISMATCH');
 if(impl.implementationBoundary!=='DOWNSTREAM_IMPLEMENTATION')fail('HANDOFF_BOUNDARY_INVALID');
 if(!Array.isArray(impl.acceptanceCriteria)||impl.acceptanceCriteria.length===0)fail('HANDOFF_ACCEPTANCE_CRITERIA_MISSING');
 const record={status:impl.status,sourceDesignRef:packageValue.id,implementationBoundary:impl.implementationBoundary,decisionRefs:[...(impl.decisionRefs||[])],acceptanceCriteria:[...impl.acceptanceCriteria],openIssues:[...(impl.openIssues||[])],implementationNotes:[...(impl.implementationNotes||[])],doNotRedesign:[...(impl.doNotRedesign||[])]};
 validate(root,record,'schemas/handoff-record.schema.json','handoff-record');
 return record;
}
function argsOf(argv){const out={_:[]};for(let i=0;i<argv.length;i++){const a=argv[i];if(!a.startsWith('--'))out._.push(a);else{const k=a.slice(2),v=argv[i+1];if(v==null||v.startsWith('--'))out[k]=true;else{out[k]=v;i++;}}}return out;}
function help(){return ['AM-04 focused compilers','generation --input INPUT.json --out GENERATION-REQUEST.json','handoff --input DESIGN-PACKAGE.json --out HANDOFF-RECORD.json','Generation input requires canonical designProgram, creativeBrief, visualConcept, cdir, mediumStrategy plus artifactClass, operation, qualityGate, fallback, references, assets and contentAnchors.','Handoff input is an already validated HANDOFF_READY Design Package.',''].join('\n');}
async function main(){const a=argsOf(process.argv.slice(2)),cmd=a._[0],root=path.resolve(a.root||DEFAULT_ROOT);if(!cmd||cmd==='help'||a.help){process.stdout.write(help());return;}if(!a.input||!a.out)fail('INPUT_AND_OUTPUT_PATHS_REQUIRED');const input=readJson(root,a.input);const result=cmd==='generation'?compileGenerationRequest(input,{root}):cmd==='handoff'?compileHandoffRecord(input,{root}):(fail('COMMAND_UNKNOWN',cmd),null);writeJson(path.resolve(root,a.out),result);process.stdout.write(JSON.stringify({ok:true,command:cmd,output:a.out,id:result.id||result.sourceDesignRef,status:result.status},null,2)+'\n');}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
