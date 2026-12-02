#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { collectUiSourceMetrics } from '../scripts/measure-ui-source.mjs';
import { validateVisualMetrics, verifySourceEvidence } from '../scripts/validate-visual-metrics.mjs';

const hash='0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
const valid={
 schemaVersion:1,id:'visual-metrics-example',
 subject:{artifactType:'ui-source-tree',artifactRef:'.',artifactSha256:hash},
 scope:'SOURCE',
 measurementMethod:{tool:'project-source-audit',version:'1.0.0',procedure:'Count distinct literal color values, font-size declarations, radius/shadow families, and token usage in the declared source scope.',environment:'Node.js; repository working tree at the measured revision'},
 measuredAt:'2026-11-28T00:00:00Z',
 measurements:[
  {id:'color-count',category:'COLOR',label:'Distinct literal color values',status:'OBSERVED',value:8,unit:'distinct values',evidenceRefs:['source-audit:src/styles.css#sha256='+hash]},
  {id:'rendered-contrast',category:'CONTRAST',label:'Text/background contrast pairs',status:'NOT_MEASURABLE',evidenceRefs:[],limitation:'No rendered browser capture was available for this measurement.'}
 ],
 limitations:['Source token counts do not establish visual quality or prove that rendered colors are used together.'],
 notes:'Raw observations only; interpret them against the product, direction, and rendered evidence.'
};
assert.deepEqual(validateVisualMetrics(valid),[]);
assert.doesNotThrow(()=>validateVisualMetrics('not-an-object'));
assert(validateVisualMetrics('not-an-object').length>0);
assert.doesNotThrow(()=>validateVisualMetrics({...valid,measurements:'not-an-array'}));
assert(validateVisualMetrics({...valid,measurements:'not-an-array'}).includes('measurements'));
assert.doesNotThrow(()=>validateVisualMetrics({...valid,limitations:'not-an-array'}));
assert(validateVisualMetrics({...valid,limitations:'not-an-array'}).includes('limitations'));
assert.doesNotThrow(()=>validateVisualMetrics({...valid,measurements:[{...valid.measurements[0],evidenceRefs:{bad:true}},valid.measurements[1]]}));
assert(validateVisualMetrics({...valid,measurements:[{...valid.measurements[0],evidenceRefs:{bad:true}},valid.measurements[1]]}).includes('measurement.evidenceRefs:color-count'));
assert(validateVisualMetrics({...valid,measuredAt:'not-a-date'}).includes('measuredAt'));
assert(validateVisualMetrics({...valid,subject:{...valid.subject,artifactSha256:'bad'}}).includes('subject.artifactSha256'));
assert(validateVisualMetrics({...valid,subject:{...valid.subject,artifactSha256:hash.toUpperCase()}}).includes('subject.artifactSha256'));
assert(validateVisualMetrics({...valid,measurements:[{...valid.measurements[0],evidenceRefs:['source-audit:src/styles.css#sha256='+hash.toUpperCase()]},valid.measurements[1]]}).some(x=>x.startsWith('measurement.evidence-format')));
assert(validateVisualMetrics({...valid,measurements:[...valid.measurements,valid.measurements[0]]}).some(x=>x.startsWith('measurement.id.duplicate')));
assert(validateVisualMetrics({...valid,measurements:[{...valid.measurements[0],evidenceRefs:[]},valid.measurements[1]]}).includes('measurement.evidence-required:color-count'));
assert(validateVisualMetrics({...valid,measurements:[{...valid.measurements[1],limitation:'short'}]}).includes('measurement.limitation:rendered-contrast'));
assert(validateVisualMetrics({...valid,measurements:[{...valid.measurements[0],evidenceRefs:['source-audit:src/styles.css']} ,valid.measurements[1]]}).some(x=>x.startsWith('measurement.evidence-format')));
assert(validateVisualMetrics({...valid,score:9}).includes('record.unknown:score'));
assert(validateVisualMetrics({...valid,unexpected:true}).includes('record.unknown:unexpected'));
assert(validateVisualMetrics({...valid,limitations:['bad']}).includes('limitations.item:0'));
assert(validateVisualMetrics({...valid,measurements:[{...valid.measurements[0],unexpected:true},valid.measurements[1]]}).includes('measurement:0.unknown:unexpected'));
assert(validateVisualMetrics({...valid,measurements:[null]}).includes('measurement.object:0'));
assert(validateVisualMetrics({...valid,measurements:[{...valid.measurements[1],evidenceRefs:['not-a-source-ref'] }]}).some(x=>x.startsWith('measurement.evidence-format')));
assert(validateVisualMetrics({...valid,measurements:[{...valid.measurements[1],value:{bad:true}}]}).includes('measurement.value-type:rendered-contrast'));

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dd-source-metrics-'));
try {
 const css=path.join(tmp,'styles.css');
 const tsx=path.join(tmp,'view.tsx');
 const binary=path.join(tmp,'binary.css');
 const outOfScope=path.join(tmp,'notes.txt');
 fs.writeFileSync(css,':root { color: #fff; background: #111111; font-size: 16px; border-radius: 8px; box-shadow: 0 2px 4px #000; }\n.button { font-size: 14px; border-radius: 4px; box-shadow: 0 1px 2px #000; }\n');
 fs.writeFileSync(tsx,'<div className="text-sm rounded-lg shadow-md p-[13px]" style={{ color: "red" }} />\n');
 fs.writeFileSync(binary,Buffer.from([0x00,0xff,0x00,0x01]));
 fs.writeFileSync(outOfScope,'not part of the UI source scan');
 const measured=collectUiSourceMetrics(tmp);
 const value=id=>measured.measurements.find(x=>x.id===id).value;
 assert.equal(measured.scope,'SOURCE');
 assert.equal(value('source-files-scanned'),2);
 assert.equal(value('source-bytes-scanned'),fs.statSync(css).size+fs.statSync(tsx).size);
 assert.equal(value('distinct-colors'),3);
 assert.equal(value('distinct-font-sizes'),3);
 assert.equal(value('distinct-radii'),3);
 assert.equal(value('distinct-shadows'),3);
 assert.equal(value('arbitrary-utilities'),1);
 assert.equal(value('important-declarations'),0);
 assert.equal(value('inline-style-attributes'),1);
 assert(measured.limitations.some(x=>x.includes('1 candidate file')));
 assert(measured.measurements.every(x=>x.status==='OBSERVED'&&x.evidenceRefs.length>0));
 assert(measured.measurements.every(x=>x.evidenceRefs.every(ref=>/^source-audit:.+#sha256=[a-f0-9]{64}$/.test(ref))));
 assert.deepEqual(validateVisualMetrics(measured),[]);
 const wrongRoot=structuredClone(measured);
 wrongRoot.subject.artifactRef='.';
 assert(verifySourceEvidence(wrongRoot,tmp).includes('evidence-verification.artifact-ref-mismatch'));
 const malformedEvidence=structuredClone(measured);
 malformedEvidence.measurements[0].evidenceRefs={bad:true};
 assert(verifySourceEvidence(malformedEvidence,tmp).includes('evidence-verification.evidence-refs-invalid:0'));
 const malformedMeasurements=structuredClone(measured);
 malformedMeasurements.measurements='bad';
 assert(verifySourceEvidence(malformedMeasurements,tmp).includes('evidence-verification.measurements-invalid'));
 const evidenceErrors=verifySourceEvidence(measured,tmp);
 assert.deepEqual(evidenceErrors,[]);
 const outOfScopeRecord=structuredClone(measured);
 const outOfScopeHash=(await import('node:crypto')).createHash('sha256').update(fs.readFileSync(outOfScope)).digest('hex');
 outOfScopeRecord.measurements[0].evidenceRefs=['source-audit:notes.txt#sha256='+outOfScopeHash];
 assert(verifySourceEvidence(outOfScopeRecord,tmp).includes('evidence-verification.file-not-included:notes.txt'));
 const forged=structuredClone(measured);
 forged.measurements[0].evidenceRefs[0]=forged.measurements[0].evidenceRefs[0].replace(/#sha256=[a-f0-9]{64}/,'#sha256='+'0'.repeat(64));
 assert(verifySourceEvidence(forged,tmp).some(x=>x.startsWith('evidence-verification.hash-mismatch')));
 fs.appendFileSync(css,'/* changed after measurement */\n');
 const stale=verifySourceEvidence(measured,tmp);
 assert(stale.includes('evidence-verification.subject-digest-mismatch'));
 assert(stale.some(x=>x.startsWith('evidence-verification.hash-mismatch')));
} finally { fs.rmSync(tmp,{recursive:true,force:true}); }
console.log('VISUAL_METRICS_TESTS_OK');
