#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const readJson=(f)=>JSON.parse(read(f));
const errors=[];
const need=(ok,msg)=>{if(!ok)errors.push(msg);};

function validateSchema(value,schema,at='$'){
  const out=[];
  const types=Array.isArray(schema.type)?schema.type:(schema.type?[schema.type]:[]);
  const ok=(t)=>({
    object:value!==null&&typeof value==='object'&&!Array.isArray(value),
    array:Array.isArray(value), string:typeof value==='string',
    number:typeof value==='number'&&Number.isFinite(value), integer:Number.isInteger(value),
    boolean:typeof value==='boolean', null:value===null
  }[t]??true);
  if(types.length&&!types.some(ok)) return [`${at}:type`];
  if(schema.const!==undefined&&JSON.stringify(value)!==JSON.stringify(schema.const))out.push(`${at}:const`);
  if(schema.enum&&!schema.enum.some((x)=>JSON.stringify(x)===JSON.stringify(value)))out.push(`${at}:enum`);
  if(typeof value==='string'){
    if(schema.minLength!=null&&value.length<schema.minLength)out.push(`${at}:minLength`);
    if(schema.maxLength!=null&&value.length>schema.maxLength)out.push(`${at}:maxLength`);
  }
  if(typeof value==='number'){
    if(schema.minimum!=null&&value<schema.minimum)out.push(`${at}:minimum`);
    if(schema.maximum!=null&&value>schema.maximum)out.push(`${at}:maximum`);
  }
  if(Array.isArray(value)){
    if(schema.minItems!=null&&value.length<schema.minItems)out.push(`${at}:minItems`);
    if(schema.maxItems!=null&&value.length>schema.maxItems)out.push(`${at}:maxItems`);
    if(schema.items)value.forEach((v,i)=>out.push(...validateSchema(v,schema.items,`${at}[${i}]`)));
  }
  if(value!==null&&typeof value==='object'&&!Array.isArray(value)){
    for(const k of schema.required??[])if(!(k in value))out.push(`${at}:missing:${k}`);
    const props=schema.properties??{};
    if(schema.additionalProperties===false)for(const k of Object.keys(value))if(!props[k])out.push(`${at}:unknown:${k}`);
    for(const [k,sub] of Object.entries(props))if(k in value)out.push(...validateSchema(value[k],sub,`${at}.${k}`));
  }
  return out;
}

for(const f of [
  'creative/synthesis.md','creative/creative-brief.md','creative/visual-concepts.md','creative/art-direction.md',
  'schemas/creative-brief.schema.json','schemas/visual-concept.schema.json',
  'templates/creative-brief.json','templates/visual-concept.json','templates/CREATIVE-BRIEF.md','templates/VISUAL-CONCEPT.md','templates/visual-concept.yaml'
])need(fs.existsSync(path.join(root,f)),`missing:${f}`);

const pairs=[
  ['schemas/creative-brief.schema.json','templates/creative-brief.json'],
  ['schemas/visual-concept.schema.json','templates/visual-concept.json']
];
for(const [sf,tf] of pairs){
  let schema,sample;
  try{schema=readJson(sf);sample=readJson(tf);}catch(e){errors.push(`${tf}:json:${e.message}`);continue;}
  for(const err of validateSchema(sample,schema))errors.push(`${tf}:${err}`);
}

const brief=readJson('templates/creative-brief.json');
const concept=readJson('templates/visual-concept.json');
need(brief.designProgramId&&brief.designProgramId.length>0,'brief:designProgramId');
need(brief.visualThesis.length>=20,'brief:thesis-too-short');
need(Array.isArray(brief.antiPatterns)&&brief.antiPatterns.length>=1,'brief:antiPatterns');
need(Array.isArray(brief.evidenceRefs),'brief:evidenceRefs');
need(Array.isArray(brief.inferences),'brief:inferences');
need(concept.creativeBriefId===brief.id,'concept:brief-link');
need(concept.outputClass,'concept:outputClass');
need(Array.isArray(concept.distinctiveMoves)&&concept.distinctiveMoves.length>=2,'concept:distinctiveMoves');
const axes=new Set(concept.distinctiveMoves.map(x=>x.axis));
need(axes.size>=2,'concept:distinctive-axis-diversity');
need(concept.visualThesis===brief.visualThesis,'concept:thesis-traceability');
need(Array.isArray(concept.antiPatterns)&&concept.antiPatterns.length>0,'concept:antiPatterns');

const synthesis=read('creative/synthesis.md');
for(const term of [
  'Design Program','Visual Knowledge','Visual Thesis','Creative Brief','Visual Concept(s)',
  'OBSERVED','INFERRED','HYPOTHESIZED','Do not make a trend collage','provider prompt','implementation code'
])need(synthesis.includes(term),`synthesis:${term}`);

const cb=read('creative/creative-brief.md');
for(const term of [
  'canonical creative contract','Visual Thesis','Design Program','Visual Knowledge',
  'Creative Brief vs Design System','evidence','unresolved questions'
])need(cb.toLowerCase().includes(term.toLowerCase()),`brief-doc:${term}`);

const vc=read('creative/visual-concepts.md');
for(const term of [
  'Visual Concept','creative hypothesis','Concept diversity','color swap','font swap',
  'generic AI/default','signature moment','provider-specific prompt','framework code'
])need(vc.includes(term),`concept-doc:${term}`);

const art=read('creative/art-direction.md');
for(const term of [
  'canonical order','Visual World','Creative Search','Medium Strategy','Design Hypothesis','Creative Brief','Visual Concept(s)','Evidence / inference / hypothesis',
  'Distinctiveness','Anti-template gate','No implementation leakage'
])need(art.includes(term),`art-direction:${term}`);
need(!art.includes('implementation implications'), 'art-direction:legacy-implementation-phrase');

const skill=read('SKILL.md');
for(const f of ['creative/synthesis.md','creative/creative-brief.md','creative/visual-concepts.md'])need(skill.includes(f),`skill-disclosure:${f}`);
for(const term of ['Visual Synthesis','Creative Brief','Visual Concept(s)','creative synthesis'])need(skill.toLowerCase().includes(term.toLowerCase()),`skill-term:${term}`);

const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for(const term of [
  '# 18. Art Direction / Creative Synthesis','## 18.1 Canonical creative chain','## 18.3 Creative Brief',
  '## 18.4 Visual Concepts','## 18.5 Anti-generic gate','## 18.6 Evidence / inference / hypothesis boundary',
  'schemas/creative-brief.schema.json','schemas/visual-concept.schema.json'
])need(arch.includes(term),`architecture:${term}`);

const state=readJson('schemas/design-state.schema.json');
for(const k of ['creativeBriefId','creativeBriefStatus','visualConceptIds','visualConceptStatus','visualThesis'])need(Boolean(state.properties?.[k]),`state:${k}`);

const cdir=readJson('schemas/cdir.schema.json');
for(const k of ['creativeBriefId','visualConceptId'])need(Boolean(cdir.properties?.[k]),`cdir-trace:${k}`);

const map=readJson('docs/CP0-CANONICAL-AUTHORITY.json');
need(map.canonicalConcepts.visual_knowledge==='research/visual-knowledge.md','canonical-map:visual-knowledge');
for(const f of [
  'creative/synthesis.md','creative/creative-brief.md','creative/visual-concepts.md',
  'schemas/creative-brief.schema.json','schemas/visual-concept.schema.json',
  'templates/CREATIVE-BRIEF.md','templates/VISUAL-CONCEPT.md','templates/creative-brief.json',
  'templates/visual-concept.json','templates/visual-concept.yaml','scripts/validate-cp4-art-direction.mjs'
])need(map.newFiles.includes(f),`canonical-map:new-file:${f}`);

// Provider-agnostic contract: the canonical creative artifacts must not become provider prompts.
for(const f of ['creative/synthesis.md','creative/creative-brief.md','creative/visual-concepts.md','creative/art-direction.md']){
  const t=read(f).toLowerCase();
  const forbiddenDirectivePatterns=[
    /\buse\s+figma\s+api\b/,
    /\buse\s+stitch\s+prompt\b/,
    /\bwrite\s+(?:a\s+)?react\s+component\b/,
    /\bapply\s+(?:this\s+)?tailwind\s+class\b/,
    /\bbuild\s+(?:the\s+)?html\s+structure\b/
  ];
  for(const re of forbiddenDirectivePatterns) need(!re.test(t),`provider-leak:${f}:${re}`);
}

const cp4Map=map;
const cp4=read('evals/checkpoints/canonical-map.json');
need(cp4.includes('"id": "CP4"'),'checkpoint-map:cp4');
const summary=read('evals/checkpoints/CP4.md');
need(summary.includes('# CP4 — Art Direction'),'checkpoint-summary:title');

for(const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md'])
  need(read(`evals/checkpoints/CP4/${f}`).includes('# CP4 — Art Direction'),'checkpoint-pack:'+f);

if(errors.length){
  console.error('CP4_ART_DIRECTION_FAIL');
  for(const e of errors)console.error(e);
  process.exit(2);
}
console.log('CP4_ART_DIRECTION_OK');
