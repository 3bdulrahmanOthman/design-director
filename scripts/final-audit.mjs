#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2]??'.');
const read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const errors=[];
const pkg=JSON.parse(read('package.json'));

// evaluation-only isolation: fixture trees must never be part of the normal progressive disclosure map.
const skillText = read('SKILL.md');
if (/evals\/(?:fixtures\/)?benchmarks/.test(skillText)) errors.push('evaluation-only-isolation:SKILL-references-fixtures');
if (fs.existsSync(path.join(root,'benchmarks'))) errors.push('evaluation-only-isolation:legacy-top-level-benchmarks');
const fixtureManifest = JSON.parse(read('evals/fixtures/manifest.json'));
if (fixtureManifest.loadDuringNormalDesign !== false) errors.push('evaluation-only-isolation:manifest');

const skill=read('SKILL.md');
const evals=JSON.parse(read('evals/evals.json'));
const caps=JSON.parse(read('registries/capabilities.json')).capabilities;
const src=JSON.parse(read('research/source-registry.json')).sources;
const domains=JSON.parse(read('registries/domains.json')).domains;
const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md');
const manifest=read('MANIFEST.md');
const VERSION=pkg.version;
if(!/^\d+\.\d+\.\d+$/.test(VERSION)) errors.push('package.version-format');
if(!skill.includes(`version: "${VERSION}"`)) errors.push('skill.metadata.version');
if(evals.version!==VERSION) errors.push('evals.version');
if(!manifest.startsWith(`# design-director v${VERSION} Manifest`)) errors.push('manifest.version');
if(!arch.includes(`**Architecture version:** \`${VERSION}\``)) errors.push('architecture.version');
for(const id of ['research','browser_recon','visual_workbench','visual_artifact_generation','visual_inspection','procedural_visual_generation','vector_artifact_generation','motion_artifact_generation','3d_artifact_generation','asset_research','asset_generation','typography_research','motion_research','design_system','visual_qa','ux_qa']) if(!caps[id]) errors.push(`capability:${id}`);
for(const id of ['visual_canvas','visual_generation','motion_implementation','implementation']) if(caps[id]) errors.push(`legacy-active-capability:${id}`);
if(!fs.existsSync(path.join(root,'schemas','asset-manifest.schema.json'))) errors.push('schema:asset-manifest');
for(const provider of ['rendered-prototype','internal-design-system']) if(!fs.existsSync(path.join(root,'providers',provider+'.md'))) errors.push(`provider_card:${provider}`);
if(src.some(s=>!s.homepage)) errors.push('sources.homepage');
if(Object.keys(caps).some(id=>caps[id].providers?.some(p=>['typewolf','fonts-in-use','motionographer'].includes(p)))) errors.push('provider-source-boundary');
if(!caps.asset_generation?.degradation?.includes('placeholder')) errors.push('asset_generation.degradation');
if(src.length<20) errors.push('sources.count');
if(domains.length<10) errors.push('domains.count');

for(const term of ['MINIMUM','CAPABILITY','RECOVERY','PROGRESSIVE','EVIDENCE','ART DIRECTION','VISUAL GENERATION','TYPOGRAPHY','MOTION','ASSET','CRITIQUE','HUMAN GATE','OBSERVABILITY','EVALUATION']){
 if(!arch.toUpperCase().includes(term)) errors.push(`architecture:${term}`);
}
const bench=read('evals/fixtures/benchmarks/new-project/rosewood-museum/BENCHMARK-REVIEW.md');
if(!/Runtime provider evidence state:\s*(NOT_RUN|PARTIAL|VERIFIED)/i.test(bench)) errors.push('benchmark.runtime-provider-disclosure');
// Canonical checkpoint map must exist, be complete, and carry the release version.
const cpMap=JSON.parse(read('evals/checkpoints/canonical-map.json'));
if(!Array.isArray(cpMap.checkpoints)||cpMap.checkpoints.length<15) errors.push('checkpoint-map.incomplete');
if(cpMap.version!==VERSION) errors.push('checkpoint-map.version');
for(const cp of cpMap.checkpoints ?? []){const dir=path.join(root,'evals','checkpoints',cp.id); for(const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) if(!fs.existsSync(path.join(dir,f))) errors.push(`${cp.id}/${f}`); if(!fs.existsSync(path.join(root,'evals','checkpoints',`${cp.id}.md`))) errors.push(`${cp.id}.summary`);}
// Restaurant POS regression benchmark package (architecture §56).
for(const f of ['RUN-INPUT.md','PROJECT-TRUTH.md','EXPECTED-DIRECTOR-OUTPUT.md','RUN-RESULT.md']) if(!fs.existsSync(path.join(root,'evals','fixtures','benchmarks','regression','restaurant-pos',f))) errors.push(`pos-benchmark:${f}`);
const posResult=read('evals/fixtures/benchmarks/regression/restaurant-pos/RUN-RESULT.md');
if(!/resource usage/i.test(posResult)) errors.push('pos-benchmark.resource-usage-contract');
if(!/CONTRACT-LEVEL/i.test(posResult)) errors.push('pos-benchmark.no-live-claim');
if(!fs.existsSync(path.join(root,'LICENSE'))) errors.push('LICENSE');
const evalDomains = JSON.parse(read('evals/generalization-matrix.json')).domains;
if(evalDomains.length < 11) errors.push('generalization-matrix.domains');
if(errors.length){console.error('FINAL_AUDIT_FAIL'); for(const e of errors) console.error(e); process.exit(2);}
console.log(`FINAL_AUDIT_OK version=${pkg.version} checkpoints=${cpMap.checkpoints.length} capabilities=${Object.keys(caps).length} sources=${src.length} runtimeDomains=${domains.length} evaluationDomains=${evalDomains.length}`);
