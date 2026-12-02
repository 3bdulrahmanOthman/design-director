#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2]??'.');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const errors=[];
const caps=JSON.parse(read('registries/capabilities.json')).capabilities;
const canonical={
 visual_workbench:['stitch','figma'],
 visual_artifact_generation:['stitch','figma','approved-image-generator'],
 visual_inspection:['stitch','figma','playwright','host-browser'],
 procedural_visual_generation:[],
 vector_artifact_generation:[],
 motion_artifact_generation:[],
 '3d_artifact_generation':[]
};
for(const [id,expectedProviders] of Object.entries(canonical)){
  if(!caps[id]) errors.push(`missing:${id}`);
  else {
    const actual=caps[id].providers||[];
    if(JSON.stringify(actual)!==JSON.stringify(expectedProviders)) errors.push(`providers:${id}:expected=${expectedProviders.join(',')}:actual=${actual.join(',')}`);
    if(!Array.isArray(caps[id].requiredOperations)||caps[id].requiredOperations.length===0) errors.push(`operations:${id}`);
    if(actual.length===0 && !(caps[id].degradation||[]).some(x=>/specification|unavailable|unverified/i.test(x))) errors.push(`unbacked-no-degradation:${id}`);
  }
}
// At least one declared provider must advertise every required operation for an executable capability.
const providerTexts=new Map();
for(const f of fs.readdirSync(path.join(root,'providers')).filter(x=>x.endsWith('.md'))){
  const txt=read(`providers/${f}`);
  const ops=[];
  for(const m of txt.matchAll(/^[-*]\s*`?([a-z0-9-]+)`?(?:\s|$)/gmi)) ops.push(m[1]);
  for(const m of txt.matchAll(/^\s*[-*]\s*([a-z0-9-]+)\s*(?:$|\()/gmi)) ops.push(m[1]);
  providerTexts.set(f.replace(/\.md$/,''),new Set(ops));
}
for(const [id,v] of Object.entries(caps)){
  if(!['visual_workbench','visual_artifact_generation','visual_inspection'].includes(id)) continue;
  if(!(v.providers||[]).length) continue;
  for(const op of v.requiredOperations||[]){
    if(!(v.providers||[]).some(provider=>providerTexts.get(provider)?.has(op))) errors.push(`operation-uncovered:${id}:${op}`);
  }
}
for(const legacy of ['visual_canvas','visual_generation','motion_implementation','implementation']) if(caps[legacy]) errors.push(`legacy-active:${legacy}`);
const banned=['capabilities/canvas.md','capabilities/visual-generation.md','capabilities/implementation.md','capabilities/motion-implementation.md','ports/canvas.md'];
for(const f of banned) if(fs.existsSync(path.join(root,f))) errors.push(`legacy-file-present:${f}`);
const workbench=read('capabilities/visual-workbench.md');
for(const phrase of ['provider-neutral','create-or-open-workspace','branch-or-variant','retrieve-artifact','Never claim a native workbench artifact']) if(!workbench.includes(phrase)) errors.push(`workbench-missing:${phrase}`);
const gen=read('capabilities/visual-artifact-generation.md');
for(const phrase of ['Image generation is optional','generate-artifact','retrieve-artifact','Never claim an artifact matches the design rationale without inspecting the artifact']) if(!gen.includes(phrase)) errors.push(`generation-missing:${phrase}`);
const inspect=read('capabilities/visual-inspection.md');
for(const phrase of ['capture','retrieve','inspect','compare','does not replace the logical Design Judge']) if(!inspect.includes(phrase)) errors.push(`inspection-missing:${phrase}`);
const skill=read('SKILL.md');
for(const id of ['visual_workbench','visual_artifact_generation','visual_inspection','procedural_visual_generation','vector_artifact_generation','motion_artifact_generation','3d_artifact_generation']) if(!skill.includes(id)) errors.push(`skill-missing:${id}`);
for(const id of ['visual_canvas','visual_generation','motion_implementation']) { const re=new RegExp('\\b'+id+'\\b'); if(re.test(skill)) errors.push(`skill-active-legacy-term:${id}`); }
const pkg=JSON.parse(read('package.json')); if(!pkg.scripts['cp2:audit']) errors.push('package-script:cp2:audit');
if(errors.length){console.error('CP2_CAPABILITY_LAYER_FAIL');for(const e of errors)console.error(e);process.exit(2);} console.log('CP2_CAPABILITY_LAYER_OK');
