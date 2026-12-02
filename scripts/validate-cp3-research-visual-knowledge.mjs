#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const readJson = (f) => JSON.parse(read(f));
const errors = [];
const need = (ok, msg) => { if (!ok) errors.push(msg); };
function validateSchema(value, schema, at='$') {
  const out=[];
  const types=Array.isArray(schema.type)?schema.type:(schema.type?[schema.type]:[]);
  const ok=(t)=>({
    object:value!==null&&typeof value==='object'&&!Array.isArray(value),
    array:Array.isArray(value),
    string:typeof value==='string',
    number:typeof value==='number'&&Number.isFinite(value),
    integer:Number.isInteger(value),
    boolean:typeof value==='boolean',
    null:value===null
  }[t]??true);
  if(types.length&&!types.some(ok)) return [`${at}:type`];
  if(schema.const!==undefined && JSON.stringify(value)!==JSON.stringify(schema.const)) out.push(`${at}:const`);
  if(schema.enum && !schema.enum.some((x)=>JSON.stringify(x)===JSON.stringify(value))) out.push(`${at}:enum`);
  if(typeof value==='string' && schema.minLength!=null && value.length<schema.minLength) out.push(`${at}:minLength`);
  if(Array.isArray(value)) {
    if(schema.minItems!=null && value.length<schema.minItems) out.push(`${at}:minItems`);
    if(schema.items) value.forEach((v,i)=>out.push(...validateSchema(v,schema.items,`${at}[${i}]`)));
  }
  if(value!==null && typeof value==='object' && !Array.isArray(value)) {
    for(const k of schema.required??[]) if(!(k in value)) out.push(`${at}:missing:${k}`);
    if(schema.additionalProperties===false) for(const k of Object.keys(value)) if(!schema.properties?.[k]) out.push(`${at}:unknown:${k}`);
    for(const [k,sub] of Object.entries(schema.properties??{})) if(k in value) out.push(...validateSchema(value[k],sub,`${at}.${k}`));
  }
  return out;
}

const canonicalResearchFiles = [
  'research/router.md',
  'research/evidence.md',
  'research/visual-knowledge.md',
  'research/reference-synthesis.md',
  'research/reference-board.md',
  'research/selection.md',
  'research/visual-decomposition.md',
  'research/visual-tournament.md',
  'research/visual-genome.md',
  'research/quality.md',
  'research/budget.md',
  'research/freshness.md',
  'research/reference-roles.md',
];
for (const f of canonicalResearchFiles) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schemaTemplatePairs = [
  ['schemas/visual-evidence.schema.json', 'templates/visual-evidence.json'],
  ['schemas/visual-genome.schema.json', 'templates/visual-genome.json'],
  ['schemas/reference-board.schema.json', 'templates/reference-board.json'],
];
for (const [schemaFile, templateFile] of schemaTemplatePairs) {
  const schema = readJson(schemaFile);
  const sample = readJson(templateFile);
  need(schema.type === 'object', `${schemaFile}:type`);
  for (const err of validateSchema(sample, schema)) errors.push(`${templateFile}:${err}`);
}

const skill = read('SKILL.md');
for (const term of [
  'Research and Visual Knowledge',
  'Classify the question before source routing',
  'user-provided references',
  'Visual Knowledge',
  'visual evidence',
  'visual decomposition',
  'visual genome',
  'reference synthesis',
  'reference board',
  'portable principle',
  'context limit',
  'decision impact'
]) need(skill.toLowerCase().includes(term.toLowerCase()), `skill:${term}`);
for (const f of ['research/visual-knowledge.md','research/reference-synthesis.md','research/reference-board.md']) {
  need(skill.includes(f), `skill-disclosure:${f}`);
}

const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const term of [
  'Visual Knowledge continuity',
  '# 16. Research and Visual Knowledge',
  'Visual Genome',
  '## 16.4 Reference synthesis',
  'Reference Board',
  'User-provided references'
]) need(arch.includes(term), `architecture:${term}`);

const router = read('research/router.md');
for (const term of ['Only claim visual inspection','accessible upload, screenshot, or URL','not automatically as an asset licensed for reuse']) need(router.includes(term), `router-reference-intake:${term}`);
for (const q of ['PRODUCT_UX','COMPOSITION','TYPOGRAPHY','IMAGERY','NAVIGATION','CONVERSION','MOTION','3D_SPATIAL','INTERACTION','MOBILE','BRAND','SOCIAL','CREATIVE_CODING','FRESH_TREND']) {
  need(router.includes(q), `router-class:${q}`);
}

const knowledge = read('research/visual-knowledge.md');
for (const term of [
  'OBSERVATION','INFERENCE','PRINCIPLE','Transferability',
  'non-transferable identity','Do not chase a fixed number of references',
  'unresolved conflicts','design impacts'
]) need(knowledge.includes(term), `visual-knowledge:${term}`);

const evidence = read('research/evidence.md');
for (const term of ['observation','inference','portable principle','inspection mode','artifact locator','exact or approximate region']) {
  need(evidence.toLowerCase().includes(term.toLowerCase()), `evidence:${term}`);
}

const synthesis = read('research/reference-synthesis.md');
for (const term of ['role mapping','signal extraction','cross-reference comparison','project-specific','do-not-copy']) {
  need(synthesis.toLowerCase().includes(term.toLowerCase()), `synthesis:${term}`);
}

const board = read('research/reference-board.md');
for (const term of ['decision instrument','role of each reference','what can be transferred','what must not be copied','Do not select references to satisfy a numeric quota','coverage gaps','known conflicts']) {
  need(board.includes(term), `board:${term}`);
}

const genome = read('research/visual-genome.md');
for (const term of ['focalStructure','typographyVoice','colorRelationships','surfaceMaterial','motionCharacter','spatialCharacter','transferablePrinciples','nonTransferableCharacteristics','evidenceRefs']) {
  need(genome.includes(term), `genome:${term}`);
}

const state = readJson('schemas/design-state.schema.json');
for (const key of ['researchStatus','researchQuestionIds','visualKnowledgeId','referenceBoardId']) need(Boolean(state.properties?.[key]), `state-property:${key}`);

const registry = readJson('research/source-registry.json');
need(registry.routingPolicy === 'curated-first-open-second', 'registry:routingPolicy');
need(registry.selectionPolicy?.maxSourcesPerQuestion === 3, 'registry:maxSourcesPerQuestion');
need(registry.selectionPolicy?.maxSameRole === 2, 'registry:maxSameRole');
need(registry.selectionPolicy?.openDiscoveryAfterCuratedFailure === true, 'registry:openDiscoveryAfterCuratedFailure');

const cpMap = readJson('evals/checkpoints/canonical-map.json');
const cp3 = cpMap.checkpoints.find((x) => x.id === 'CP3');
need(cp3?.name === 'Research / Visual Knowledge', 'checkpoint:cp3-name');
const cp3Summary = read('evals/checkpoints/CP3.md');
need(cp3Summary.includes('# CP3 — Research / Visual Knowledge'), 'checkpoint:summary-title');
for (const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) {
  need(read(`evals/checkpoints/CP3/${f}`).includes('# CP3 — Research / Visual Knowledge'), `checkpoint-pack:${f}`);
}

// Prevent accidental reintroduction of quota-driven or gallery-driven research behavior.
for (const f of canonicalResearchFiles) {
  const t = read(f).toLowerCase();
  need(!/must (visit|browse|inspect) all|exactly \d+ references|minimum \d+ references/.test(t), `quota-language:${f}`);
}
need(!read('research/router.md').toLowerCase().includes('browse all sources'), 'router:search-all-regression');
need(!read('research/reference-board.md').toLowerCase().includes('gallery is the source of truth'), 'board:gallery-authority-regression');

if (errors.length) {
  console.error('CP3_RESEARCH_VISUAL_KNOWLEDGE_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('CP3_RESEARCH_VISUAL_KNOWLEDGE_OK');
