#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] ?? '.');
const arch = fs.readFileSync(path.join(root,'DESIGN-DIRECTOR-ARCHITECTURE.md'),'utf8');
const requiredPaths = [
  'core/intent.md','core/adaptive-planning.md','core/gates.md','core/reasoning-routing.md','core/operation-routing.md',
  'capabilities/design-system.md','capabilities/visual-workbench.md','capabilities/visual-artifact-generation.md','capabilities/visual-inspection.md',
  'capabilities/procedural-visual-generation.md','capabilities/vector-artifact-generation.md','capabilities/motion-artifact-generation.md','capabilities/3d-artifact-generation.md',
  'policies/observability.md','policies/security.md','qa/audit-coverage.md','qa/accessibility.md','qa/quality-rubric.md','qa/rationale-guard.md','qa/approval.md',
  'handoff/implementation.md','handoff/motion.md','research/freshness.md','research/selection.md','research/reference-roles.md','research/visual-decomposition.md','research/visual-tournament.md',
  'creative/brand.md','creative/illustration.md','creative/3d.md','creative/effects.md','creative/creative-coding.md','creative/content.md','creative/data-visualization.md','creative/image-direction.md','creative/craft.md','core/domain-routing.md','research/question-planning.md',
  'creative/synthesis.md','creative/creative-brief.md','creative/visual-concepts.md','creative/medium-strategy.md','creative/cdir.md','qa/evaluation-policy.md','qa/calibration.md','schemas/operation-intent.schema.json','schemas/audit-coverage.schema.json','registries/operations.json','scripts/validate-operation-routing.mjs','scripts/validate-audit-coverage.mjs','schemas/judge-result.schema.json','schemas/calibration-case.schema.json','registries/judge-policy.json','scripts/validate-cp18-multilens-evaluation.mjs','qa/design-coverage.md','qa/claim-integrity.md','schemas/coverage-record.schema.json','schemas/claim.schema.json','schemas/package-integrity.schema.json','registries/package-integrity.json','scripts/validate-cp19-package-integrity.mjs'
];
const missing=requiredPaths.filter(p=>!fs.existsSync(path.join(root,p)));
const cpDirs=[];
for (const n of ['CP0','CP1','CP2','CP3','CP4','CP5','CP6','CP7','CP8','CP9','CP10','CP11','CP12','CP13','CP14','CP15','CP16','CP17','CP18','CP19']) {
  for (const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) if(!fs.existsSync(path.join(root,'evals','checkpoints',n,f))) missing.push(`evals/checkpoints/${n}/${f}`);
}
const caps=JSON.parse(fs.readFileSync(path.join(root,'registries/capabilities.json'),'utf8')).capabilities;
const requiredCaps=['research','browser_recon','visual_workbench','visual_artifact_generation','visual_inspection','procedural_visual_generation','vector_artifact_generation','motion_artifact_generation','3d_artifact_generation','asset_research','asset_generation','typography_research','motion_research','design_system','visual_qa','ux_qa'];
for(const x of requiredCaps) if(!caps[x]) missing.push(`capability:${x}`);
for(const legacy of ['visual_canvas','visual_generation','motion_implementation','implementation']) if(caps[legacy]) missing.push(`legacy-active-capability:${legacy}`);
if(!/CP2/.test(arch)) missing.push('architecture:CP2');
if(!/CP14/.test(arch)) missing.push('architecture:CP14');
if(!/CP15/.test(arch)) missing.push('architecture:CP15');
if(!/CP16/.test(arch)) missing.push('architecture:CP16');
if(!/CP17/.test(arch)) missing.push('architecture:CP17');
if(!/CP18/.test(arch)) missing.push('architecture:CP18');
if(!/CP19/.test(arch)) missing.push('architecture:CP19');
if(missing.length){ console.error('ARCHITECTURE_COVERAGE_BAD'); for(const x of missing) console.error(x); process.exit(2); }
console.log(`ARCHITECTURE_COVERAGE_OK capabilities=${Object.keys(caps).length}`);
