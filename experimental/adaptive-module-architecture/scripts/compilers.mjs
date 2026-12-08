#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateSchema } from '../../../scripts/validate-runtime-artifact.mjs';

const HERE=path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT=path.resolve(HERE,'../../..');
const NL=String.fromCharCode(10);
function resolveInsideRoot(root,file,operation){
 if(typeof file!=='string'||!file||path.isAbsolute(file)||/^[A-Za-z]:/.test(file)||file.split(/[\\\\/]/).includes('..'))
  fail('PATH_OUTSIDE_ROOT',operation+':'+String(file));
 const base=path.resolve(root),target=path.resolve(base,file),relative=path.relative(base,target);
 if(relative==='..'||relative.startsWith('..'+path.sep)||path.isAbsolute(relative))fail('PATH_OUTSIDE_ROOT',operation+':'+file);
 return target;
}
const readJson=(root,file)=>JSON.parse(fs.readFileSync(resolveInsideRoot(root,file,'read'),'utf8'));
const writeJson=(root,file,value)=>{const target=resolveInsideRoot(root,file,'write');fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,JSON.stringify(value,null,2)+NL);};
const fail=(code,detail='')=>{throw new Error(detail?code+':'+detail:code);};
const nonEmpty=value=>typeof value==='string'&&value.trim().length>0;
const strings=value=>Array.isArray(value)&&value.every(nonEmpty);
const unique=values=>[...new Set(values)];
function validate(root,value,schemaPath,label){
 const schema=readJson(root,schemaPath),errors=validateSchema(root,value,schema);
 if(errors.length)fail('CANONICAL_SCHEMA_VALIDATION_FAILED',label+':'+errors.join(','));
}
function requireRecord(value,name){
 if(!value||typeof value!=='object'||Array.isArray(value))fail('INPUT_RECORD_REQUIRED',name);
}
function validateGenerationInputs(root,input){
 requireRecord(input,'generation input');
 const schemaByRecord={
  designProgram:'schemas/design-program.schema.json',
  creativeBrief:'schemas/creative-brief.schema.json',
  visualConcept:'schemas/visual-concept.schema.json',
  cdir:'schemas/cdir.schema.json',
  mediumStrategy:'schemas/medium-strategy.schema.json'
 };
 for(const name of Object.keys(schemaByRecord))requireRecord(input[name],name);
 const program=input.designProgram;
 const acceptanceCriteria=input.acceptanceCriteria??program.successCriteria;
 if(acceptanceCriteria!=null&&!strings(acceptanceCriteria))fail('GENERATION_ACCEPTANCE_CRITERIA_INVALID');
 if(!Array.isArray(acceptanceCriteria)||acceptanceCriteria.length===0)fail('GENERATION_BRIEF_INCOMPLETE');
 for(const [name,schema] of Object.entries(schemaByRecord))validate(root,input[name],schema,name);
 const {creativeBrief:brief,visualConcept:concept,cdir,mediumStrategy:medium}=input;
 if(brief.designProgramId!==program.id||concept.creativeBriefId!==brief.id||cdir.designProgramId!==program.id||
  (cdir.creativeBriefId!=null&&cdir.creativeBriefId!==brief.id)||(cdir.visualConceptId!=null&&cdir.visualConceptId!==concept.id))
  fail('GENERATION_LINEAGE_MISMATCH');
 if(concept.outputClass!==program.outputClass||cdir.outputClass!==program.outputClass||medium.outputClass!==program.outputClass)
  fail('GENERATION_OUTPUT_CLASS_MISMATCH');
 if(medium.designProgramId!==program.id||cdir.mediumStrategyId!==medium.id)
  fail('GENERATION_MEDIUM_BINDING_MISMATCH');
 if(medium.status!=='READY')fail('MEDIUM_STRATEGY_NOT_READY',medium.status);
 if(!['ACTIVE','APPROVED'].includes(brief.status))fail('CREATIVE_BRIEF_NOT_ACTIVE',brief.status);
 if(!['SELECTED','APPROVED'].includes(concept.status))fail('VISUAL_CONCEPT_NOT_SELECTED',concept.status);
 if(!nonEmpty(input.id)||!nonEmpty(input.artifactClass)||!nonEmpty(input.operation))
  fail('GENERATION_OPERATION_INPUT_INVALID');
 const requestSchema=readJson(root,'schemas/generation-request.schema.json');
 if(!requestSchema.properties.operation.enum.includes(input.operation))fail('GENERATION_OPERATION_INPUT_INVALID',input.operation);
 if(!requestSchema.properties.qualityGate.enum.includes(input.qualityGate))fail('GENERATION_QUALITY_GATE_REQUIRED',String(input.qualityGate));
 requireRecord(input.fallback,'fallback');
 if(!strings(input.references)||!strings(input.assets)||!strings(input.contentAnchors)||input.contentAnchors.length===0)
  fail('GENERATION_REFERENCE_OR_ANCHOR_LIST_INVALID');
 if(input.acceptanceCriteria!=null&&!strings(input.acceptanceCriteria))fail('GENERATION_ACCEPTANCE_CRITERIA_INVALID');
 if(input.objective!=null&&!nonEmpty(input.objective))fail('GENERATION_OBJECTIVE_INVALID');
 if(input.dimensions!=null&&(!input.dimensions||typeof input.dimensions!=='object'||Array.isArray(input.dimensions)))
  fail('GENERATION_DIMENSIONS_INVALID');
 if(input.constraints!=null&&!strings(input.constraints))fail('GENERATION_CONSTRAINTS_INVALID');
}
export function compileGenerationRequest(input,{root=DEFAULT_ROOT}={}){
 validateGenerationInputs(root,input);
 const {designProgram:program,creativeBrief:brief,visualConcept:concept,cdir,mediumStrategy:medium}=input;
 const acceptanceCriteria=input.acceptanceCriteria??program.successCriteria;
 const grammar=Object.values(cdir.visualGrammar||{}).filter(nonEmpty);
 if(!grammar.length)fail('GENERATION_VISUAL_GRAMMAR_EMPTY');
 if(!Array.isArray(cdir.hierarchy)||!cdir.hierarchy.length||!strings(cdir.hierarchy))
  fail('GENERATION_HIERARCHY_EMPTY');
 const constraints=unique([...(program.constraints||[]),...(brief.constraints||[]),...(cdir.constraints||[]),...(input.constraints||[])]);
 const request={
  schemaVersion:1,id:input.id,designProgramId:program.id,creativeBriefId:brief.id,
  visualConceptId:concept.id,cdirId:cdir.id,outputClass:program.outputClass,
  artifactClass:input.artifactClass,operation:input.operation,mediumStrategyId:medium.id,medium:medium.medium,
  generationBrief:{
   objective:input.objective??program.task,visualThesis:cdir.visualThesis,
   hierarchy:[...cdir.hierarchy],visualGrammar:grammar,contentAnchors:[...input.contentAnchors],
   acceptanceCriteria:[...acceptanceCriteria]
  },
  inputRefs:{
   designProgram:program.id,creativeBrief:brief.id,visualConcept:concept.id,cdir:cdir.id,
   references:[...input.references],assets:[...input.assets]
  },
  ...(input.dimensions?{dimensions:input.dimensions}:{}),
  constraints,qualityGate:input.qualityGate,editOf:input.editOf??null,variantOf:input.variantOf??null,
  fallback:input.fallback,status:'DRAFT'
 };
 if(!nonEmpty(request.generationBrief.objective))fail('GENERATION_BRIEF_INCOMPLETE');
 validate(root,request,'schemas/generation-request.schema.json','generation-request');
 return request;
}
export function compileHandoffRecord(packageValue,{root=DEFAULT_ROOT}={}){
 validate(root,packageValue,'schemas/design-package.schema.json','design-package');
 if(packageValue.status!=='HANDOFF_READY')fail('DESIGN_PACKAGE_NOT_HANDOFF_READY',packageValue.status);
 if(packageValue.integrity?.status!=='PASS')fail('PACKAGE_INTEGRITY_NOT_PASS',packageValue.integrity?.status);
 if(packageValue.integrity?.packageId!==packageValue.id||packageValue.integrity?.outputClass!==packageValue.outputClass)
  fail('PACKAGE_INTEGRITY_BINDING_MISMATCH');
 if(packageValue.qa?.decision!=='PASS')fail('PACKAGE_QA_NOT_PASS',packageValue.qa?.decision);
 if(packageValue.approvedDirection?.status!=='APPROVED')fail('PACKAGE_DIRECTION_NOT_APPROVED');
 const handoff=packageValue.handoff,implementation=handoff?.implementation;
 if(handoff?.status!=='READY'||implementation?.status!=='READY')fail('PACKAGE_HANDOFF_NOT_READY');
 if(implementation.sourceDesignRef!==packageValue.id)fail('HANDOFF_SOURCE_REF_MISMATCH');
 if(implementation.implementationBoundary!=='DOWNSTREAM_IMPLEMENTATION')fail('HANDOFF_BOUNDARY_INVALID');
 if(!Array.isArray(implementation.acceptanceCriteria)||implementation.acceptanceCriteria.length===0)
  fail('HANDOFF_ACCEPTANCE_CRITERIA_MISSING');
 const record={
  status:implementation.status,sourceDesignRef:packageValue.id,
  implementationBoundary:implementation.implementationBoundary,
  decisionRefs:[...(implementation.decisionRefs||[])],
  acceptanceCriteria:[...implementation.acceptanceCriteria],
  openIssues:[...(implementation.openIssues||[])],
  implementationNotes:[...(implementation.implementationNotes||[])],
  doNotRedesign:[...(implementation.doNotRedesign||[])]
 };
 validate(root,record,'schemas/handoff-record.schema.json','handoff-record');
 return record;
}
function argsOf(argv){
 const result={_:[]};
 for(let index=0;index<argv.length;index++){
  const arg=argv[index];
  if(!arg.startsWith('--')){result._.push(arg);continue;}
  const key=arg.slice(2),value=argv[index+1];
  if(value==null||value.startsWith('--'))result[key]=true;
  else{result[key]=value;index++;}
 }
 return result;
}
function help(){
 return ['AM-04 focused compilers',
  'generation --input INPUT.json --out GENERATION-REQUEST.json',
  'handoff --input DESIGN-PACKAGE.json --out HANDOFF-RECORD.json',
  'Generation input requires canonical designProgram, creativeBrief, visualConcept, cdir, mediumStrategy plus artifactClass, operation, qualityGate, fallback, references, assets and contentAnchors.',
  'Handoff input is an already validated HANDOFF_READY Design Package.',''].join(NL);
}
async function main(){
 const args=argsOf(process.argv.slice(2)),command=args._[0],root=path.resolve(args.root||DEFAULT_ROOT);
 if(!command||command==='help'||args.help){process.stdout.write(help()+NL);return;}
 if(!args.input||!args.out)fail('INPUT_AND_OUTPUT_PATHS_REQUIRED');
 const input=readJson(root,args.input);
 let result;
 if(command==='generation')result=compileGenerationRequest(input,{root});
 else if(command==='handoff')result=compileHandoffRecord(input,{root});
 else fail('COMMAND_UNKNOWN',command);
 writeJson(root,args.out,result);
 process.stdout.write(JSON.stringify({ok:true,command,output:args.out,id:result.id||result.sourceDesignRef,status:result.status},null,2)+NL);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)
 main().catch(error=>{process.stderr.write(error.message+NL);process.exitCode=1;});
