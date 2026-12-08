#!/usr/bin/env node
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {compileGenerationRequest,compileHandoffRecord} from '../scripts/compilers.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..');
const json=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
function generationInput(){return json('experimental/adaptive-module-architecture/fixtures/generation-compiler-input.json');}
test('generation compiler produces a provider-neutral canonical request from active records',()=>{
 const input=generationInput(),request=compileGenerationRequest(input,{root});
 assert.equal(request.designProgramId,input.designProgram.id);assert.equal(request.mediumStrategyId,input.mediumStrategy.id);
 assert.equal(request.medium,input.mediumStrategy.medium);assert.equal(request.operation,'generate-artifact');
 assert.equal(request.generationBrief.visualThesis,input.cdir.visualThesis);
 assert.deepEqual(request.generationBrief.hierarchy,input.cdir.hierarchy);
 assert.ok(request.generationBrief.visualGrammar.length>0);
 assert.deepEqual(request.generationBrief.acceptanceCriteria,input.designProgram.successCriteria);
 assert.equal(request.status,'DRAFT');assert.equal('provider' in request,false);assert.equal('prompt' in request,false);
});
test('generation compiler blocks mismatched or inactive upstream records',()=>{
 const mismatch=generationInput();mismatch.cdir.mediumStrategyId='different-medium';assert.throws(()=>compileGenerationRequest(mismatch,{root}),/GENERATION_MEDIUM_BINDING_MISMATCH/);
 const inactive=generationInput();inactive.visualConcept.status='CANDIDATE';assert.throws(()=>compileGenerationRequest(inactive,{root}),/VISUAL_CONCEPT_NOT_SELECTED/);
});
test('generation compiler rejects mismatched CDIR lineage',()=>{
 const mismatch=generationInput();mismatch.cdir.visualConceptId='another-concept';
 assert.throws(()=>compileGenerationRequest(mismatch,{root}),/GENERATION_LINEAGE_MISMATCH/);
});
test('compiler CLI rejects input and output paths outside the repository root',()=>{
 const script='experimental/adaptive-module-architecture/scripts/compilers.mjs';
 const fixture='experimental/adaptive-module-architecture/fixtures/generation-compiler-input.json';
 const inputEscape=spawnSync(process.execPath,[script,'generation','--input','../package.json','--out','.tmp/escaped.json'],{cwd:root,encoding:'utf8'});
 assert.notEqual(inputEscape.status,0);assert.match(inputEscape.stderr,/PATH_OUTSIDE_ROOT/);
 const outputEscape=spawnSync(process.execPath,[script,'generation','--input',fixture,'--out','../escaped.json'],{cwd:root,encoding:'utf8'});
 assert.notEqual(outputEscape.status,0);assert.match(outputEscape.stderr,/PATH_OUTSIDE_ROOT/);
});
test('generation compiler rejects missing acceptance criteria rather than inventing them',()=>{
 const input=generationInput();input.acceptanceCriteria=[];input.designProgram.successCriteria=[];assert.throws(()=>compileGenerationRequest(input,{root}),/GENERATION_BRIEF_INCOMPLETE/);
});
test('handoff compiler extracts only the implementation record from an approved package',()=>{
 const pkg=json('evals/fixtures/handoff/cp9/design-package-ready.json'),record=compileHandoffRecord(pkg,{root});
 assert.equal(record.sourceDesignRef,pkg.id);assert.equal(record.status,'READY');
 assert.equal(record.implementationBoundary,'DOWNSTREAM_IMPLEMENTATION');
 assert.deepEqual(record.decisionRefs,pkg.handoff.implementation.decisionRefs);
 assert.deepEqual(record.acceptanceCriteria,pkg.handoff.implementation.acceptanceCriteria);
 assert.deepEqual(record.openIssues,pkg.handoff.implementation.openIssues);
});
test('handoff compiler rejects package integrity bound to a different package or output class',()=>{
 const wrongPackage=json('evals/fixtures/handoff/cp9/design-package-ready.json');wrongPackage.integrity.packageId='another-package';
 assert.throws(()=>compileHandoffRecord(wrongPackage,{root}),/PACKAGE_INTEGRITY_BINDING_MISMATCH/);
 const wrongClass=json('evals/fixtures/handoff/cp9/design-package-ready.json');wrongClass.integrity.outputClass='MARKETING_SITE';
 assert.throws(()=>compileHandoffRecord(wrongClass,{root}),/PACKAGE_INTEGRITY_BINDING_MISMATCH/);
});
test('handoff compiler blocks draft, unapproved or integrity-failed packages',()=>{
 const pkg=json('evals/fixtures/handoff/cp9/design-package-ready.json');pkg.integrity.status='BLOCK';
 assert.throws(()=>compileHandoffRecord(pkg,{root}),/PACKAGE_INTEGRITY_NOT_PASS/);
 const notReady=json('evals/fixtures/handoff/cp9/design-package-ready.json');notReady.status='APPROVED';
 assert.throws(()=>compileHandoffRecord(notReady,{root}),/DESIGN_PACKAGE_NOT_HANDOFF_READY/);
});
