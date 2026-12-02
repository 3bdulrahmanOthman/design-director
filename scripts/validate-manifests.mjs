#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] ?? '.');
const cap = JSON.parse(fs.readFileSync(path.join(root,'registries/capabilities.json'),'utf8'));
const states = ['AVAILABLE','READ_ONLY','UNAVAILABLE','MISCONFIGURED','AUTH_REQUIRED','PERMISSION_REQUIRED','QUOTA_LIMITED','INSTALLABLE','STARTABLE','PAID_REQUIRED','UNSUPPORTED','TEMPORARILY_FAILED'];
const providerFiles = new Set(fs.readdirSync(path.join(root,'providers')).filter(x=>x.endsWith('.md')).map(x=>x.slice(0,-3)));
const capabilities = cap.capabilities;
const required = ['research','browser_recon','visual_workbench','visual_artifact_generation','visual_inspection','procedural_visual_generation','vector_artifact_generation','motion_artifact_generation','3d_artifact_generation','asset_research','asset_generation','typography_research','motion_research','design_system','visual_qa','ux_qa'];
for (const id of required) if(!capabilities[id]) { console.error(`ARCH_CAPABILITY_MISSING:${id}`); process.exit(2); }
for (const legacy of ['visual_canvas','visual_generation','motion_implementation','implementation']) if(capabilities[legacy]) { console.error(`LEGACY_CAPABILITY_ACTIVE:${legacy}`); process.exit(2); }
for (const [id,v] of Object.entries(capabilities)) {
  for (const field of ['id','purpose','category','providers','requiredOperations','fallback','recovery','autonomy','costClass','prerequisites','permissions','auth']) if(v[field]===undefined){console.error(`CAPABILITY_INVALID:${id}:missing:${field}`);process.exit(2);}
  if(v.id!==id){console.error(`CAPABILITY_INVALID:${id}:id-mismatch`);process.exit(2);}
  for(const p of [...(v.providers||[]),...(v.fallback||[])]) if(!providerFiles.has(p)){console.error(`CAPABILITY_PROVIDER_UNKNOWN:${id}:${p}`);process.exit(2);}
  if((v.providers?.length??0)===0 && !(v.degradation||[]).some(x=>/specification|unsupported|unavailable/i.test(x))) {console.error(`CAPABILITY_UNBACKED_WITHOUT_DEGRADATION:${id}`);process.exit(2);}
  if(v.providers?.includes('typewolf') || v.providers?.includes('fonts-in-use') || v.providers?.includes('motionographer')) {console.error(`PROVIDER_SOURCE_MIX:${id}`);process.exit(2);}
}
const anti=JSON.parse(fs.readFileSync(path.join(root,'registries/anti-patterns.json'),'utf8')); if(!Array.isArray(anti.patterns)||anti.patterns.length<5){console.error('ANTI_PATTERNS_TOO_FEW');process.exit(2);}
const src=JSON.parse(fs.readFileSync(path.join(root,'research/source-registry.json'),'utf8')); const sourceIds=new Set(src.sources.map(s=>s.id));
for(const s of src.sources) for(const k of ['id','name','roles','tier','freshnessDays','confidence','accessMode','bestFor','avoidFor','inspectionCost']) if(s[k]===undefined){console.error(`SOURCE_INVALID:${s.id}:missing:${k}`);process.exit(2);}
const matrix=JSON.parse(fs.readFileSync(path.join(root,'evals/generalization-matrix.json'),'utf8')); if(matrix.domains.length<11||matrix.antiConvergenceChecks.length<4){console.error('GENERALIZATION_MATRIX_TOO_SMALL');process.exit(2);}
const domains=JSON.parse(fs.readFileSync(path.join(root,'registries/domains.json'),'utf8')); if(!Array.isArray(domains.domains)||domains.domains.length<10){console.error('DOMAIN_REGISTRY_TOO_SMALL');process.exit(2);}
if(!capabilities.asset_generation.degradation?.includes('placeholder')){console.error('ASSET_DEGRADATION_MISSING');process.exit(2);}
const ps=JSON.parse(fs.readFileSync(path.join(root,'schemas/provider-state.schema.json'),'utf8')); if(!ps.properties?.state?.enum?.includes('PAID_REQUIRED')){console.error('PROVIDER_STATE_MISSING_PAID_REQUIRED');process.exit(2);}
const cards=providerFiles; const recovery=JSON.parse(fs.readFileSync(path.join(root,'capabilities/recovery-matrix.json'),'utf8'));
for(const rule of recovery.rules) for(const fb of rule.fallback||[]) { if(!/^[a-z0-9-]+$/.test(fb)){console.error(`RECOVERY_PROVIDER_ID_FORMAT:${rule.provider}:${fb}`);process.exit(2);} if(!cards.has(fb)){console.error(`RECOVERY_FALLBACK_UNKNOWN:${rule.provider}:${fb}`);process.exit(2);} if(sourceIds.has(fb)){console.error(`RECOVERY_SOURCE_AS_PROVIDER:${rule.provider}:${fb}`);process.exit(2);} }
for(const [id,v] of Object.entries(capabilities)) for(const p of [...(v.providers||[]),...(v.fallback||[])]) if(sourceIds.has(p)&&!cards.has(p)){console.error(`CAP_SOURCE_AS_PROVIDER:${id}:${p}`);process.exit(2);}
console.log(`MANIFESTS_OK capabilities=${Object.keys(capabilities).length} sources=${src.sources.length} states=${states.length} domains=${matrix.domains.length} domainPacks=${domains.domains.length} recoveryRules=${recovery.rules.length}`);
