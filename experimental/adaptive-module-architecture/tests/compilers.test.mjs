#!/usr/bin/env node
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compileGenerationRequest,compileHandoffRecord} from '../scripts/compilers.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..');
const json=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
function generationInput(){
 const p=json('templates/design-program.json');
 const b=json('templates/creative-brief.json');b.designProgramId=p.id;b.status='ACTIVE';
 const v=json('templates/visual-concept.json');v.creativeBriefId=b.id;v.outputClass=p.outputClass;v.status='SELECTED';
 const c=json('templates/cdir.json');c.designProgramId=p.id;c.creativeBriefId=b.id;c.visualConceptId=v.id;c.outputClass=p.outputClass;c.mediumStrategyId='medium-ready-001';c.visualGrammar={typography:'Distinctive type hierarchy',color:'Restrained palette',shape:'Clear geometry',surface:'Matte surface',imagery:'Real product imagery',signature:'Strong focal moment'};
 const m=json('templates/medium-strategy.json');m.id='medium-ready-001';m.designProgramId=p.id;m.outputClass=p.outputClass;m.status='READY';
 return {id:'generation-compiled-test',designProgram:p,creativeBrief:b,visualConcept:v,cdir:c,mediumStrategy:m,artifactClass:'STRUCTURED_VISUAL',operation:'generate-artifact',qualityGate:'artifact-and-inspection-required',fallback:{mode:'specification-only',description:'Only when no exact provider operation is available.',preservedIntent:['approved hierarchy'],lostCapabilities:['executable artifact'],qualityImpact:'HIGH',finalDeliverableEligible:false,authorizationRef:null},references:['reference-001'],assets:['asset-001'],contentAnchors:['primary job','product name']};
}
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
test('handoff compiler blocks draft, unapproved or integrity-failed packages',()=>{
 const pkg=json('evals/fixtures/handoff/cp9/design-package-ready.json');pkg.integrity.status='BLOCK';
 assert.throws(()=>compileHandoffRecord(pkg,{root}),/PACKAGE_INTEGRITY_NOT_PASS/);
 const notReady=json('evals/fixtures/handoff/cp9/design-package-ready.json');notReady.status='APPROVED';
 assert.throws(()=>compileHandoffRecord(notReady,{root}),/DESIGN_PACKAGE_NOT_HANDOFF_READY/);
});
