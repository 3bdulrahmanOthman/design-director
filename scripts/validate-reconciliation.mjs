#!/usr/bin/env node
// R02–R17 static regression suite. Runtime/provider execution is intentionally external.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(root, f));
const errors = [];
const fail = (id, msg) => errors.push(`${id}:${msg}`);
const VERSION = JSON.parse(read('package.json')).version;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
function section(text, heading) {
  const idx = text.indexOf(heading);
  if (idx < 0) return '';
  const rest = text.slice(idx + heading.length);
  const next = rest.search(/^#{1,6} /m);
  return next < 0 ? rest : rest.slice(0, next);
}
function yamlTopLevelKeys(block) {
  return [...new Set(block.split(/\r?\n/).map((line) => {
    const m = line.match(/^([A-Za-z][A-Za-z0-9]*):(?:\s|$)/);
    return m?.[1] ?? null;
  }).filter(Boolean))];
}
function yamlNestedKeys(block, wrapper) {
  const lines = block.split(/\r?\n/);
  const start = lines.findIndex((line) => new RegExp(`^${wrapper}:\\s*$`).test(line));
  if (start < 0) return [];
  const out=[];
  for (let i=start+1;i<lines.length;i++) {
    const line=lines[i];
    if (/^[A-Za-z][A-Za-z0-9]*:/.test(line)) break;
    const m=line.match(/^  ([A-Za-z][A-Za-z0-9]*):(?:\s|$)/);
    if (m) out.push(m[1]);
  }
  return [...new Set(out)];
}
function codeBlockAfter(text, heading, fence='yaml') {
  const sec = section(text, heading);
  return (sec.match(new RegExp('```' + fence + '\\n([\\s\\S]*?)```')) || [])[1] || '';
}
function validateJsonSchema(value, schema, pathName = '$') {
  const errs = [];
  const types = Array.isArray(schema.type) ? schema.type : (schema.type ? [schema.type] : []);
  const typeOk = (t) => ({
    object: value !== null && typeof value === 'object' && !Array.isArray(value),
    array: Array.isArray(value),
    string: typeof value === 'string',
    number: typeof value === 'number' && Number.isFinite(value),
    integer: Number.isInteger(value),
    boolean: typeof value === 'boolean',
    null: value === null
  }[t] ?? true);
  if (types.length && !types.some(typeOk)) return [`${pathName}:type`];
  if (schema.enum && !schema.enum.some((x) => JSON.stringify(x) === JSON.stringify(value))) errs.push(`${pathName}:enum`);
  if (typeof value === 'string') {
    if (schema.minLength != null && value.length < schema.minLength) errs.push(`${pathName}:minLength`);
    if (schema.maxLength != null && value.length > schema.maxLength) errs.push(`${pathName}:maxLength`);
  }
  if (typeof value === 'number') {
    if (schema.minimum != null && value < schema.minimum) errs.push(`${pathName}:minimum`);
    if (schema.maximum != null && value > schema.maximum) errs.push(`${pathName}:maximum`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems != null && value.length < schema.minItems) errs.push(`${pathName}:minItems`);
    if (schema.maxItems != null && value.length > schema.maxItems) errs.push(`${pathName}:maxItems`);
    if (schema.items) value.forEach((v,i) => errs.push(...validateJsonSchema(v, schema.items, `${pathName}[${i}]`)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const k of (schema.required || [])) if (!(k in value)) errs.push(`${pathName}:missing:${k}`);
    const props = schema.properties || {};
    for (const [k,v] of Object.entries(value)) {
      if (schema.additionalProperties === false && !(k in props)) errs.push(`${pathName}:unknown:${k}`);
      if (props[k]) errs.push(...validateJsonSchema(v, props[k], `${pathName}.${k}`));
    }
  }
  return errs;
}

// ---------- R02: version sync + stale-current references ----------
{
  const allowHistorical = new Set(['CHANGELOG.md','docs/CORRECTION-REPORT.md','docs/CONTRACT-RECONCILIATION.md','evals/REGRESSION-CORRECTIONS.md']);
  for (const p of walk(root)) {
    const rel = path.relative(root,p).replace(/\\/g,'/');
    if (!/\.(md|json)$/.test(rel) || allowHistorical.has(rel)) continue;
    const text = fs.readFileSync(p,'utf8');
    if (/\b1\.2\.[0-6]\b/.test(text)) fail('R02', `stale-version-in-current-file:${rel}`);
  }
  if (!read('SKILL.md').includes(`version: "${VERSION}"`)) fail('R02','skill-metadata-version');
  if (JSON.parse(read('evals/evals.json')).version !== VERSION) fail('R02','evals-version');
  if (!read('MANIFEST.md').startsWith(`# design-director v${VERSION} Manifest`)) fail('R02','manifest-version');
  if (!read('DESIGN-DIRECTOR-ARCHITECTURE.md').includes(`**Architecture version:** \`${VERSION}\``)) fail('R02','architecture-version');
}

// ---------- R03: direction templates ↔ schema exact top-level keys ----------
{
  const schema=JSON.parse(read('schemas/direction.schema.json'));
  const required=new Set(schema.required);
  const props=new Set(Object.keys(schema.properties));
  for (const f of ['templates/ART-DIRECTION.md','templates/direction.yaml']) {
    const text=read(f);
    const block=f.endsWith('.yaml')?text:((text.match(/```ya?ml\n([\s\S]*?)```/)||[])[1]||'');
    const keys=new Set(yamlTopLevelKeys(block));
    for(const k of required) if(!keys.has(k)) fail('R03',`${f}:missing:${k}`);
    for(const k of keys) if(!props.has(k)) fail('R03',`${f}:unknown:${k}`);
  }
}

// ---------- R04: human gate canonical contract ----------
{
  const gate=JSON.parse(read('schemas/gate.schema.json')); const fields=gate.required; const tpl=read('templates/HUMAN-GATE.md');
  const block=(tpl.match(/```yaml\n([\s\S]*?)```/)||[])[1]||''; const keys=yamlNestedKeys(block,'gate');
  for(const f of fields) if(!keys.includes(f)) fail('R04',`template:missing:${f}`);
  for(const k of keys) if(!gate.properties[k]) fail('R04',`template:unknown:${k}`);
  const arch=codeBlockAfter(read('DESIGN-DIRECTOR-ARCHITECTURE.md'),'## 30.3');
  const akeys=yamlNestedKeys(arch,'gate'); for(const f of fields) if(!akeys.includes(f)) fail('R04',`architecture-30.3:missing:${f}`);
  const core=read('core/gates.md'); for(const f of fields) if(!core.includes(f)) fail('R04',`core-gates:missing:${f}`);
}

// ---------- R05: budget ceiling consistency ----------
{
  // Ceiling-only policy: compare numeric upper bounds, not historical min-max ranges.
  const pair=(text)=>{
    const searches=text.match(/(?:research query|search) ceiling:\s*(\d+)/i)?.[1];
    const inspections=text.match(/(?:focused )?inspection ceiling:\s*(\d+)/i)?.[1];
    return searches&&inspections?[searches,inspections]:null;
  };
  const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md'), pol=read('policies/budgets.md'), res=read('research/budget.md');
  const expected={FAST:['2','3'],STANDARD:['4','6'],DEEP:['8','12']};
  const sec=(t,re)=>{const m=t.match(re);if(!m)return null;const rest=t.slice(m.index+m[0].length);const n=rest.search(/^##+ /m);return n<0?rest:rest.slice(0,n);};
  const inline=(t)=>{const o={};for(const m of t.matchAll(/-\s*(FAST|STANDARD|DEEP):\s*up to\s*(\d+)\s*searches?\s*and\s*(\d+)\s*focused inspections?/gi))o[m[1].toUpperCase()]=[m[2],m[3]];return o;};
  for(const mode of ['FAST','STANDARD','DEEP']){
    const aS=sec(arch,new RegExp(`## 15\\.\\d+ ${mode}`,'m')), pS=sec(pol,new RegExp(`## ${mode}`,'m')), r=inline(res)[mode];
    const a=aS?pair(aS):null; const p=pS?pair(pS):null;
    for(const [label,v] of [['architecture',a],['policies',p],['research',r]]){if(!v||!v[0]||!v[1]){fail('R05',`${label}:${mode}:unparseable`);continue;}if(v[0]!==expected[mode][0]||v[1]!==expected[mode][1])fail('R05',`${label}:${mode}:got-${v[0]}/${v[1]}-expected-${expected[mode][0]}/${expected[mode][1]}`);}
  }
}

// ---------- R06: provider/source namespaces and recovery refs ----------
{
  const cards=new Set(fs.readdirSync(path.join(root,'providers')).filter(f=>f.endsWith('.md')).map(f=>f.slice(0,-3)));
  const sources=JSON.parse(read('research/source-registry.json')).sources; const srcIds=new Set(sources.map(s=>s.id));
  for(const id of srcIds) if(cards.has(id)) fail('R06',`namespace-collision:source-provider:${id}`);
  const matrix=JSON.parse(read('capabilities/recovery-matrix.json'));
  for(const rule of matrix.rules){for(const fb of rule.fallback||[]){if(!/^[a-z0-9-]+$/.test(fb))fail('R06',`recovery-matrix:id-format:${rule.provider}:${fb}`);if(!cards.has(fb))fail('R06',`recovery-matrix:unknown-provider:${fb}`);else if(srcIds.has(fb))fail('R06',`recovery-matrix:source-as-provider:${fb}`);}}
  const caps=JSON.parse(read('registries/capabilities.json')).capabilities;
  for(const [id,v] of Object.entries(caps)){for(const p of [...(v.providers||[]),...(v.fallback||[])])if(srcIds.has(p))fail('R06',`capability:${id}:source-as-provider:${p}`);}
}

// ---------- R07: evidence architecture example ↔ canonical schema exactness ----------
{
  const schema=JSON.parse(read('schemas/evidence.schema.json')); const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md'); const block=codeBlockAfter(arch,'## 16.8 Canonical evidence example');
  const keys=yamlNestedKeys(block,'evidence'); const props=Object.keys(schema.properties);
  for(const k of schema.required) if(!keys.includes(k)) fail('R07',`architecture:missing:${k}`);
  for(const k of keys) if(!props.includes(k)) fail('R07',`architecture:unknown:${k}`);
  const unique=[...new Set(keys)]; if(unique.length!==props.length) fail('R07','architecture:duplicate-or-missing-properties');
  if(!arch.includes('decisionImpact:')) fail('R07','architecture:missing:decisionImpact');
}

// ---------- R08: canonical state example must satisfy actual JSON Schema constraints ----------
{
  const schema=JSON.parse(read('schemas/design-state.schema.json')); const tpl=read('core/state.md'); const block=(tpl.match(/```json\n([\s\S]*?)```/)||[])[1];
  if(!block) fail('R08','no-json-example'); else {try{const obj=JSON.parse(block);for(const e of validateJsonSchema(obj,schema))fail('R08',e);}catch{fail('R08','invalid-json');}}
  const archBlock=codeBlockAfter(read('DESIGN-DIRECTOR-ARCHITECTURE.md'),'## 13.1'); const akeys=yamlNestedKeys(archBlock,'state'); for(const k of schema.required) if(!akeys.includes(k)) fail('R08',`architecture-13.1:missing:${k}`);
  for(const k of akeys) if(!schema.properties[k]) fail('R08',`architecture-13.1:unknown:${k}`);
}

// ---------- R09: Stitch/Figma semantics ----------
{
  const allow=new Set(['CHANGELOG.md','docs/CORRECTION-REPORT.md','docs/FINAL-STATIC-REVIEW.md','evals/REGRESSION-CORRECTIONS.md']);
  for(const p of walk(root)){const rel=path.relative(root,p).replace(/\\/g,'/');if(!rel.endsWith('.md')||allow.has(rel))continue;if(/interchangeable/i.test(fs.readFileSync(p,'utf8')))fail('R09',`interchangeable-wording:${rel}`);}
  const workbench=read('capabilities/visual-workbench.md'); if(!/Stitch[\s\S]{0,250}Preferred for rapid visual exploration/.test(workbench))fail('R09','workbench:stitch-job-fit'); if(!/Figma[\s\S]{0,250}Preferred when the task requires an editable structured design artifact/.test(workbench))fail('R09','workbench:figma-job-fit');
}

// ---------- R10: critique severity enum ----------
{
  const canonical=['critical','major','minor','observation'];
  const critique=read('qa/critique.md');
  if(!/severity:\s*critical\|major\|minor\|observation/.test(critique))fail('R10','critique:enum');
  const review=JSON.parse(read('schemas/review.schema.json'));
  const reviewEnum=review.properties.findings.items.properties.severity.enum;
  if(JSON.stringify(reviewEnum)!==JSON.stringify(canonical))fail('R10',`review-schema:enum-drift:${JSON.stringify(reviewEnum)}`);
  const rubric=read('qa/quality-rubric.md');
  if(!/critical \| major \| minor \| observation/.test(rubric))fail('R10','rubric:enum');
  if(/CRITICAL|MAJOR|MINOR|OBSERVATION/.test(rubric))fail('R10','rubric:uppercase-enum');
  const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md');
  const severityBlock=(arch.match(/Severity:\s*\n\n```text\n([\s\S]*?)```/)||[])[1]||'';
  const archTokens=severityBlock.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(JSON.stringify(archTokens)!==JSON.stringify(canonical))fail('R10',`architecture:enum-drift:${JSON.stringify(archTokens)}`);
}

// ---------- R11: source routing completeness ----------
{
  const sources=JSON.parse(read('research/source-registry.json')).sources; const router=read('research/router.md');
  for(const s of sources){ if(!router.includes(s.name)) fail('R11',`router:missing-name:${s.name}`); if(!router.includes(s.name.split('.')[0])) fail('R11',`router:missing-id-family:${s.id}`); }
}

// ---------- R12: module-index coverage + progressive-loading integrity ----------
{
  const skill = read('SKILL.md');
  const indexPath = '.github/proposals/adaptive-module-architecture/MODULE-INDEX.json';
  if (!exists(indexPath)) fail('R12','module-index-missing');
  else {
    const index = JSON.parse(read(indexPath));
    if (!Array.isArray(index.modules) || !index.modules.length) fail('R12','module-index-empty');
    const ids = new Set();
    const paths = new Set();
    for (const module of index.modules || []) {
      if (!module.id || ids.has(module.id)) fail('R12',`module-id-duplicate-or-empty:${module.id}`);
      ids.add(module.id);
      if (!module.path || paths.has(module.path)) fail('R12',`module-path-duplicate-or-empty:${module.path}`);
      paths.add(module.path);
      if (!module.kind || !module.loadPolicy || !module.activationTrigger) fail('R12',`module-trigger-or-policy-missing:${module.id}`);
      if (!exists(module.path)) fail('R12',`module-path-missing:${module.id}:${module.path}`);
      for (const dependency of [...(module.requiresModules || []), ...(module.conditionalModules || [])]) {
        if (!(index.modules || []).some((candidate) => candidate.id === dependency)) fail('R12',`unknown-module-dependency:${module.id}:${dependency}`);
      }
    }
    const referencedModuleIds = [...new Set([...skill.matchAll(/\b(?:core|capabilities|research|creative|qa|policies)\.[a-z0-9-]+\b/g)].map((match) => match[0]))];
    for (const id of referencedModuleIds) {
      const module = (index.modules || []).find((candidate) => candidate.id === id);
      if (!module) fail('R12',`entry-module-id-unknown:${id}`);
      if (!module.activationTrigger || !skill.includes(module.activationTrigger)) fail('R12',`entry-module-trigger-missing:${id}:${module.activationTrigger}`);
    }
    // The index is a repository-side discovery catalogue; it is not installed-host runtime proof.
    for (const directory of ['core','capabilities','policies','research','creative','qa','handoff','ports','adapters']) {
      const absolute = path.join(root,directory);
      if (!fs.existsSync(absolute)) continue;
      for (const entry of fs.readdirSync(absolute,{withFileTypes:true})) {
        if (!entry.isFile() || !entry.name.endsWith('.md') || entry.name.toLowerCase() === 'readme.md') continue;
        const relative = `${directory}/${entry.name}`;
        if (!paths.has(relative)) fail('R12',`unindexed-guidance-module:${relative}`);
      }
    }
    for (const id of ['core.lifecycle','core.operation-routing','core.task-classification','core.preflight','core.domain-routing','core.design-program','core.context-packets','core.state','capabilities.broker','capabilities.recovery']) {
      if (!ids.has(id)) fail('R12',`core-route-module-missing:${id}`);
    }
    if (/^##\s+\d+\.\s+Progressive disclosure map/im.test(skill)) fail('R12','legacy-path-catalog-remains');
    if (!skill.includes('MODULE-INDEX.json') || !skill.includes('core/lifecycle.md')) fail('R12','entry-router-owner-reference-missing');
    if (!skill.includes('A Markdown link is a reference, never a load trigger')) fail('R12','implicit-link-loading-not-blocked');
    if (!skill.includes('not installed-host runtime wiring')) fail('R12','experimental-index-boundary-not-stated');
  }
}

// ---------- R13: full operational repo-tree guard ----------
{
  const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md'); const blocks=[...arch.matchAll(/```text\n([\s\S]*?)```/g)].map(m=>m[1]); const tree=blocks.find(b=>b.includes('design-director/')); if(!tree)fail('R13','no-tree-block'); else{
    const listed=new Set(); const lines=tree.split(/\r?\n/);
    for(const line of lines){const m=line.match(/^[│ ]*[├└]──\s+(.+?)\s*$/);if(!m)continue;const raw=m[1]; if(raw==='design-director/')continue;
      const prefix=line.slice(0,line.indexOf(m[0]??'')); void prefix;
    }
    // Parse the tree by 4-column depth segments used by the canonical block.
    const stack=[]; for(const line of lines){const match=line.match(/^(.*?)[├└]──\s+(.+)\s*$/); if(!match)continue; const left=match[1]; const depth=(left.match(/(?:│   |    )/g)||[]).length; const name=match[2]; while(stack.length>depth)stack.pop(); const relParts=[...stack,name]; let rel=relParts.join('/').replace(/\/+/g,'/'); rel=rel.replace(/\/$/,''); if(rel) listed.add(rel); if(name.endsWith('/')) stack.push(name.slice(0,-1)); }
    // Root-level contract: every actual top-level file/dir except node tooling artifacts must appear in the tree.
    // HOST_SESSION_ARTIFACTS is the named host-session-artifacts category (ledger decision DR-05,
    // PRE-00 2026-10-06; DR-03 applies it to .zcode/): local tooling session state (agent workflow
    // drafts/runs, browser-automation profiles) that is not operational repo content and is excluded
    // from reconciliation walks. Do not extend this set with ad-hoc names; new categories need a
    // recorded decision. The former broad *.zip suffix exemption was removed with this decision.
    const HOST_SESSION_ARTIFACTS = new Set(['.mimosa', '.v2c', '.zcode', '.playwright-mcp']);
    // NON_ARCHITECTURE_ROOTS is the named experimental-capability category (issue #27 decision,
    // recorded in .github/PROJECT-GOVERNANCE.md): isolated experiment content that is not
    // runtime-active, so it is outside the canonical architecture tree contract. Mirrored in
    // scripts/build-release-manifest.mjs and scripts/validate-cp12-release.mjs, which exclude
    // the same category from the release payload.
    const NON_ARCHITECTURE_ROOTS = new Set(['experimental']);
    for(const e of fs.readdirSync(root)){if(e==='.git'||e==='node_modules'||HOST_SESSION_ARTIFACTS.has(e)||NON_ARCHITECTURE_ROOTS.has(e))continue;if(!listed.has(e))fail('R13',`tree-missing-root:${e}`);}
    // File-listed directories must be exact; opaque operational pack directories are at least required to exist and be named by the tree.
    const exactDirs=['core','capabilities','policies','research','creative','schemas'];
    for(const d of exactDirs){const actual=fs.readdirSync(path.join(root,d)).sort();const listedFiles=[...listed].filter(x=>x.startsWith(`${d}/`)&&!x.slice(d.length+1).includes('/')).map(x=>x.slice(d.length+1)).sort();for(const a of actual)if(!listedFiles.includes(a))fail('R13',`tree-missing:${d}/${a}`);for(const l of listedFiles)if(!actual.includes(l))fail('R13',`tree-extra:${d}/${l}`);}
    const requiredDirs=['ports','adapters','providers','qa','handoff','registries','templates','scripts','tests','evals','docs']; for(const d of requiredDirs){if(!fs.existsSync(path.join(root,d)))fail('R13',`missing-dir:${d}`);if(!listed.has(d))fail('R13',`tree-missing-dir:${d}`);}
  }
}

// ---------- R14: provider card contract completeness by explicit fields ----------
{
  const files=fs.readdirSync(path.join(root,'providers')).filter(f=>f.endsWith('.md'));
  for(const f of files){const text=read(`providers/${f}`);
    if(!/^Role:\s*\S.+/m.test(text))fail('R14',`${f}:role`);
    if(!/^Capability:\s*.+/m.test(text))fail('R14',`${f}:capability`);
    if(!/(^## Failure|^Failure modes:|^Failure handling:|^If unavailable|^## Failure \/ fallback)/m.test(text))fail('R14',`${f}:failure-contract`);
    if(!/(^Fallback:\s*.+|^## Failure \/ fallback)/m.test(text))fail('R14',`${f}:fallback-contract`);
    if(!/(^Recovery:\s*.+|^## Recovery\b)/m.test(text))fail('R14',`${f}:recovery-contract`);
  }
}

// ---------- R15: motion contract terminology ----------
{
  const canonical=['purpose','trigger','initial','transition','settle','duration','easing','stagger','interruptibility']; for(const f of ['DESIGN-DIRECTOR-ARCHITECTURE.md','capabilities/motion.md','creative/motion.md']){const t=read(f).toLowerCase();for(const x of canonical)if(!t.includes(x))fail('R15',`${f}:missing:${x}`);if(!/reduced[\s_-]?motion/.test(t))fail('R15',`${f}:missing:reducedMotion`);} const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md');if(/duration_range|easing_character/.test(arch))fail('R15','architecture:legacy-motion-fields');if(/visual change/.test(read('creative/motion.md')))fail('R15','creative:legacy-motion-fields');JSON.parse(read('schemas/motion.schema.json'));
}

// ---------- R16: eval ID convention ----------
{
  const evals=JSON.parse(read('evals/evals.json')).evals; const perClass={}; for(const e of evals){if(!/^(capability|recovery|efficiency|design|verification|generalization|autonomy|assets|typography|motion)-\d{3}$/.test(e.id))fail('R16',`bad-id:${e.id}`);const [prefix,num]=e.id.split('-');if(prefix!==e.class)fail('R16',`class-mismatch:${e.id}:${e.class}`);(perClass[prefix]=perClass[prefix]||[]).push(Number(num));if(e.legacyId&&e.legacyId===e.id)fail('R16',`legacy-id-equals-id:${e.id}`);}for(const [cls,nums] of Object.entries(perClass)){nums.sort((a,b)=>a-b);nums.forEach((n,i)=>{if(n!==i+1)fail('R16',`non-contiguous:${cls}:${n}`);});}
}

// ---------- R17: preflight contract consistency ----------
{
  const schema=JSON.parse(read('schemas/preflight.schema.json')); const required=schema.required;
  const core=read('core/preflight.md'); const coreBlock=(core.match(/```json\n([\s\S]*?)```/)||[])[1];
  if(!coreBlock)fail('R17','core-preflight:no-json-example'); else try{const obj=JSON.parse(coreBlock);for(const e of validateJsonSchema(obj,schema))fail('R17',e);}catch{fail('R17','core-preflight:invalid-json');}
  if(!core.includes('schemas/preflight.schema.json'))fail('R17','core-preflight:no-canonical-pointer');
  const arch=codeBlockAfter(read('DESIGN-DIRECTOR-ARCHITECTURE.md'),'# 7. Preflight Contract'); const keys=yamlNestedKeys(arch,'preflight');
  for(const f of required)if(!keys.includes(f))fail('R17',`architecture-7:missing:${f}`);for(const k of keys)if(!schema.properties[k])fail('R17',`architecture-7:unknown:${k}`);
  const skill=read('SKILL.md'); const skillBlock=(skill.match(/## 3\. Preflight[\s\S]*?Preflight must produce a compact state containing(?: the canonical fields)?:\n\n```text\n([\s\S]*?)```/)||[])[1]||'';
  if(!skillBlock)fail('R17','skill-preflight:no-canonical-summary');
  const skillKeys=skillBlock.split(',').map(x=>x.trim()).filter(Boolean);
  if(JSON.stringify(skillKeys)!==JSON.stringify(required))fail('R17',`skill-preflight:field-drift:${JSON.stringify(skillKeys)}`);
}

if(errors.length){console.error('RECONCILIATION_FAIL');for(const e of errors)console.error(e);process.exit(2);} console.log(`RECONCILIATION_OK version=${VERSION} R02..R17`);
