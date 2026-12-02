#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const exists = (f) => fs.existsSync(path.join(root, f));

function typeMatches(value, type) {
  if (type === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
  if (type === 'array') return Array.isArray(value);
  if (type === 'string') return typeof value === 'string';
  if (type === 'integer') return Number.isInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (type === 'boolean') return typeof value === 'boolean';
  if (type === 'null') return value === null;
  return true;
}

function resolveRef(ref) {
  if (!ref) return null;
  const target = ref.startsWith('./') || ref.startsWith('../')
    ? path.resolve(root, ref)
    : path.resolve(root, 'schemas', ref);
  if (!target.startsWith(root + path.sep) && target !== root) return null;
  if (!fs.existsSync(target)) return null;
  return JSON.parse(fs.readFileSync(target, 'utf8'));
}

function validateSchema(value, schema, at = '$', seen = new Set()) {
  const out = [];
  if (schema.$ref) {
    const resolved = resolveRef(schema.$ref);
    if (!resolved) return [`${at}:unresolved-ref:${schema.$ref}`];
    const key = `${schema.$ref}:${at}`;
    if (seen.has(key)) return out;
    return validateSchema(value, resolved, at, new Set([...seen, key]));
  }
  const types = Array.isArray(schema.type) ? schema.type : schema.type ? [schema.type] : [];
  if (types.length && !types.some((t) => typeMatches(value, t))) return [`${at}:type`];
  if (schema.const !== undefined && JSON.stringify(value) !== JSON.stringify(schema.const)) out.push(`${at}:const`);
  if (schema.enum && !schema.enum.some((v) => JSON.stringify(v) === JSON.stringify(value))) out.push(`${at}:enum`);
  if (typeof value === 'string') {
    if (schema.minLength != null && value.length < schema.minLength) out.push(`${at}:minLength`);
    if (schema.maxLength != null && value.length > schema.maxLength) out.push(`${at}:maxLength`);
  }
  if (typeof value === 'number') {
    if (schema.minimum != null && value < schema.minimum) out.push(`${at}:minimum`);
    if (schema.maximum != null && value > schema.maximum) out.push(`${at}:maximum`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems != null && value.length < schema.minItems) out.push(`${at}:minItems`);
    if (schema.maxItems != null && value.length > schema.maxItems) out.push(`${at}:maxItems`);
    if (schema.uniqueItems) {
      const seenValues = new Set(value.map((v) => JSON.stringify(v)));
      if (seenValues.size !== value.length) out.push(`${at}:uniqueItems`);
    }
    if (schema.items) value.forEach((v, i) => out.push(...validateSchema(v, schema.items, `${at}[${i}]`, seen)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of schema.required ?? []) if (!(key in value)) out.push(`${at}:missing:${key}`);
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) if (!schema.properties?.[key]) out.push(`${at}:unknown:${key}`);
    }
    for (const [key, child] of Object.entries(schema.properties ?? {})) {
      if (key in value) out.push(...validateSchema(value[key], child, `${at}.${key}`, seen));
    }
  }
  for (const sub of schema.allOf ?? []) out.push(...validateSchema(value, sub, at, seen));
  return out;
}

const searchSchema = json('schemas/creative-search.schema.json');
const conceptSchema = json('schemas/visual-concept.schema.json');
const stateSchema = json('schemas/design-state.schema.json');

for (const f of [
  'creative/creative-search.md',
  'core/creative-search.md',
  'templates/creative-search.json',
  'templates/CREATIVE-SEARCH.md',
  'schemas/creative-search.schema.json',
  'scripts/validate-cp16-creative-search.mjs',
  'evals/fixtures/contracts/cp16/creative-search-valid.json',
  'evals/fixtures/contracts/cp16/vc-cp16-a.json',
  'evals/fixtures/contracts/cp16/vc-cp16-b.json',
  'evals/fixtures/contracts/cp16/vc-cp16-c.json',
  'evals/fixtures/contracts/cp16/vc-cp16-cosmetic.json',
  'evals/fixtures/contracts/cp16/creative-search-invalid-territory-missing.json',
  'evals/fixtures/contracts/cp16/creative-search-invalid-territory-cosmetic.json',
  'evals/fixtures/contracts/cp16/creative-search-invalid-territory-self-report.json',
  'evals/fixtures/contracts/cp16/creative-search-invalid-territory-no-question.json'
]) if (!exists(f)) fail(`missing:${f}`);

const primary = new Set(['composition','visual-metaphor','hierarchy','imagery','spatial']);
const allAxes = new Set(['composition','visual-metaphor','hierarchy','density','typography','imagery','interaction','motion','spatial','signature','medium']);

// PHASE-03 territory-level search: an exploratory search must open materially
// different visual territories, not only different concepts inside one world.
// Territory axes are deliberately disjoint from the CP16 concept axes above;
// each maps to the concept prose fields that carry that territory decision.
const territoryAxisEnum = ['spatial-grammar','visual-metaphor','imagery-language','material-depth-model','typographic-composition','interaction-motion-mechanism'];
const territoryFields = {
  'spatial-grammar': (c) => c.spatialIntent ?? '',
  'visual-metaphor': (c) => c.visualMetaphor ?? '',
  'imagery-language': (c) => c.imagery ?? '',
  'material-depth-model': (c) => c.shapeSurface ?? '',
  'typographic-composition': (c) => c.typography ?? '',
  'interaction-motion-mechanism': (c) => `${c.interactionCharacter ?? ''} ${c.motionIntent ?? ''}`
};
// Color-only, font-only, radius-only, icon-only, shadow-only, and wording-only
// changes do not count as territory diversity: cosmetic vocabulary is filtered
// before comparison, so a palette or typeface swap leaves the token set equal.
const TERRITORY_STOPWORDS = new Set(('a,an,the,and,or,but,if,then,else,when,while,for,to,of,in,on,at,by,with,from,as,is,are,was,were,be,been,being,it,its,this,that,these,those,they,them,their,there,here,we,our,you,your,not,no,yes,so,such,than,too,very,can,will,just,also,each,any,all,some,more,most,much,many,few,both,every,either,neither,other,another,same,only,own,about,above,after,again,against,before,below,between,during,further,into,through,under,until,up,down,out,off,over,once,how,what,which,who,whom,why,where,has,have,had,does,do,did,doing,done,per,via,amid,along,around,because,since,although,though,instead,rather,quite,even,ever,never,always,often,still,yet,now,next,first,last,one,two,three,used,uses,using,like').split(','));
const TERRITORY_COSMETIC = new Set(('color,colour,palette,hue,gradient,tone,accent,dark,light,warm,cool,neon,muted,pastel,vibrant,saturated,monochrome,charcoal,font,typeface,serif,sans,grotesk,mono,monospace,slab,script,display,condensed,rounded,italic,bold,weight,radius,shadow,icon,icons,word,wording,copy,text,pill,corner,corners,opacity,blur').split(','));
function territoryTokens(s) {
  return String(s).toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 4 && !TERRITORY_STOPWORDS.has(t) && !TERRITORY_COSMETIC.has(t));
}
function territoryTokenSet(concept, axis) {
  return new Set(territoryTokens(territoryFields[axis](concept)));
}
function territoryDiffs(mapA, mapB, declaredAxes) {
  return declaredAxes.filter((axis) => {
    const sa = mapA.get(axis), sb = mapB.get(axis);
    if (!sa || !sb) return false;
    if (sa.size !== sb.size) return true;
    for (const t of sa) if (!sb.has(t)) return true;
    return false;
  }).sort();
}

// PHASE-03 separation contract: territory-level search extends concept
// diversity inside the search layer; it never re-owns identity decisions.
// Identity/territory *ownership* stays in the reference-analysis contract
// (PHASE-02); the search schema consumes neither.
if (!searchSchema.properties.territorySearch) fail('territory:schema-must-declare-territory-search');
const schemaTerritoryAxes = new Set(searchSchema.properties.territorySearch?.properties?.axes?.items?.enum ?? []);
for (const axis of territoryAxisEnum) if (!schemaTerritoryAxes.has(axis)) fail(`territory:schema-axis-missing:${axis}`);
// `visual-metaphor` is deliberately both a concept axis and a territory axis;
// the rest must be new, so territory search is not a re-hash of concept axes.
const newTerritoryAxes = territoryAxisEnum.filter((axis) => !allAxes.has(axis));
if (newTerritoryAxes.length < 3) fail('territory:axes-not-distinct-from-concept-axes');
for (const k of ['identityAnchors','creativeTerritory','identitySensitivity','referenceMode']) {
  if (k in searchSchema.properties) fail(`territory:search-must-not-own-identity-field:${k}`);
}
const referenceAnalysisSchema = json('schemas/reference-analysis.schema.json');
if (!referenceAnalysisSchema.required.includes('creativeTerritory')) fail('territory:analysis-must-still-own-territory');

function conceptAxisMap(concept, label) {
  for (const e of validateSchema(concept, conceptSchema)) fail(`${label}:schema:${e}`);
  const map = new Map();
  for (const move of concept.distinctiveMoves ?? []) {
    if (map.has(move.axis)) fail(`${label}:duplicate-axis:${move.axis}`);
    map.set(move.axis, move.key.trim().toLowerCase());
  }
  const axes = [...map.keys()];
  if (axes.length < 3) fail(`${label}:insufficient-distinctive-axes:${axes.length}`);
  if (!axes.some((a) => primary.has(a))) fail(`${label}:no-primary-distinctive-axis`);
  return map;
}

function pairsFor(ids) {
  const pairs = [];
  for (let i=0;i<ids.length;i++) for (let j=i+1;j<ids.length;j++) pairs.push([ids[i],ids[j]]);
  return pairs;
}

function validateSearch(search, label) {
  for (const e of validateSchema(search, searchSchema)) fail(`${label}:schema:${e}`);
  if (search.requestedDirectionCount !== search.conceptRefs.length) fail(`${label}:direction-count-binding:${search.requestedDirectionCount}/${search.conceptRefs.length}`);
  const ids = search.conceptRefs.map((x) => x.id);
  if (new Set(ids).size !== ids.length) fail(`${label}:duplicate-concept-id`);
  const conceptMap = new Map();
  const conceptAxisMaps = new Map();
  const conceptTerritoryMaps = new Map();
  for (const ref of search.conceptRefs) {
    const p = path.resolve(root, ref.ref);
    if (!p.startsWith(root + path.sep) || !fs.existsSync(p)) { fail(`${label}:unresolved-concept:${ref.ref}`); continue; }
    const c = JSON.parse(fs.readFileSync(p,'utf8'));
    if (c.id !== ref.id) fail(`${label}:concept-id-mismatch:${ref.id}/${c.id}`);
    if (c.creativeSearchId !== search.id) fail(`${label}:concept-search-binding:${ref.id}`);
    if (c.outputClass !== search.outputClass) fail(`${label}:concept-output-binding:${ref.id}`);
    conceptMap.set(c.id,c);
    conceptAxisMaps.set(c.id,conceptAxisMap(c,`${label}:concept:${c.id}`));
    conceptTerritoryMaps.set(c.id, new Map(territoryAxisEnum.map((axis) => [axis, territoryTokenSet(c, axis)])));
  }
  const expectedPairs = pairsFor(ids).map(([a,b]) => `${a}::${b}`).sort();
  const actualPairs = search.pairwiseComparisons.map((x) => `${x.a}::${x.b}`).sort();
  if (JSON.stringify(expectedPairs) !== JSON.stringify(actualPairs)) fail(`${label}:pairwise-coverage`);
  // PHASE-03: an EXPLORE search is exploratory and must open materially
  // different visual territories (question-first, bounded, pivot once).
  const territory = search.territorySearch ?? null;
  if (search.searchMode === 'EXPLORE' && !territory) fail(`${label}:territory:required-for-explore`);
  if (territory && !search.pairwiseComparisons.every((x) => 'territoryDifferingAxes' in (x ?? {}) && 'territoryStatus' in (x ?? {}))) {
    fail(`${label}:territory:comparison-incomplete`);
  }
  if (!territory && search.pairwiseComparisons.some((x) => 'territoryDifferingAxes' in (x ?? {}) || 'territoryStatus' in (x ?? {}))) {
    fail(`${label}:territory:comparison-without-territory-search`);
  }
  const declaredTerritoryAxes = territory ? [...new Set(territory.axes ?? [])] : [];
  const byPair = new Map(search.pairwiseComparisons.map((x) => [`${x.a}::${x.b}`,x]));
  for (const [a,b] of pairsFor(ids)) {
    const key = `${a}::${b}`;
    const rec = byPair.get(key);
    if (!rec) continue;
    const ma = conceptAxisMaps.get(a), mb = conceptAxisMaps.get(b);
    if (!ma || !mb) continue;
    const diffs = [...allAxes].filter((axis) => ma.get(axis) !== mb.get(axis)).sort();
    const primaryDiffs = diffs.filter((axis) => primary.has(axis)).sort();
    if (JSON.stringify(recdiffs(rec.differingAxes)) !== JSON.stringify(diffs)) fail(`${label}:computed-diversity-mismatch:${key}`);
    if (JSON.stringify(recdiffs(rec.primaryDifferingAxes)) !== JSON.stringify(primaryDiffs)) fail(`${label}:computed-primary-diversity-mismatch:${key}`);
    const shouldDistinct = diffs.length >= search.diversityRule.minDistinctAxes && primaryDiffs.length >= search.diversityRule.minDistinctPrimaryAxes;
    const expectedStatus = shouldDistinct ? 'DISTINCT' : 'TOO_SIMILAR';
    if (rec.status !== expectedStatus) fail(`${label}:pair-status-mismatch:${key}:${rec.status}/${expectedStatus}`);
    if (rec.status === 'DISTINCT') {
      if (diffs.length < 3 || primaryDiffs.length < 1) fail(`${label}:false-distinct:${key}`);
    }
    if (territory) {
      const ta = conceptTerritoryMaps.get(a), tb = conceptTerritoryMaps.get(b);
      if (ta && tb) {
        const tDiffs = territoryDiffs(ta, tb, declaredTerritoryAxes);
        if (JSON.stringify(recdiffs(rec.territoryDifferingAxes)) !== JSON.stringify(tDiffs)) {
          fail(`${label}:territory:computed-mismatch:${key}`);
        }
        const territoryDistinct = tDiffs.length >= territory.minDistinctTerritoryAxes;
        const expectedTerritoryStatus = territoryDistinct ? 'DISTINCT' : 'TOO_SIMILAR';
        if (rec.territoryStatus !== expectedTerritoryStatus) fail(`${label}:territory:status-mismatch:${key}:${rec.territoryStatus}/${expectedTerritoryStatus}`);
        if (rec.territoryStatus === 'DISTINCT' && !territoryDistinct) fail(`${label}:territory:false-distinct:${key}`);
        if (rec.territoryStatus === 'TOO_SIMILAR' && territoryDistinct) fail(`${label}:territory:false-similar:${key}`);
      }
    }
  }
  const hasTooSimilar = search.pairwiseComparisons.some((x) => x.status === 'TOO_SIMILAR');
  if (search.status === 'CONVERGED' && hasTooSimilar) fail(`${label}:converged-with-too-similar`);
  if (territory) {
    const territoryTooSimilar = search.pairwiseComparisons.some((x) => x.territoryStatus === 'TOO_SIMILAR');
    if (search.status === 'CONVERGED' && territoryTooSimilar) fail(`${label}:territory:converged-with-territory-too-similar`);
    if (!(typeof territory.question === 'string' && territory.question.trim().endsWith('?'))) fail(`${label}:territory:question-shape`);
    if (!Array.isArray(territory.evidenceRefs) || territory.evidenceRefs.length === 0) fail(`${label}:territory:evidence-required`);
    if (territory.minDistinctTerritoryAxes > declaredTerritoryAxes.length) fail(`${label}:territory:minimum-exceeds-declared-axes`);
    // The search may reject all candidates and pivot once within the declared bound.
    if (search.pivotPolicy.maxPivots > 1) fail(`${label}:territory:pivot-bound-exceeded:${search.pivotPolicy.maxPivots}`);
  }
  if (search.pivotCount > search.pivotPolicy.maxPivots) fail(`${label}:pivot-budget-exceeded:${search.pivotCount}/${search.pivotPolicy.maxPivots}`);
  if (search.status === 'CONVERGED' && !search.selectedConceptId) fail(`${label}:converged-without-selection`);
  if (search.selectedConceptId && !ids.includes(search.selectedConceptId)) fail(`${label}:unknown-selected-concept`);
  if (search.rejectionPolicy.insufficientDiversity === 'REJECT_ALL_AND_PIVOT') {
    if (!search.rejectionPolicy.rejectAllAllowed || !search.pivotPolicy.enabled) fail(`${label}:pivot-policy-incomplete`);
    if (search.pivotPolicy.maxPivots < 1) fail(`${label}:pivot-budget-zero`);
  }
}

function recdiffs(v) { return [...(v ?? [])].sort(); }

validateSearch(json('templates/creative-search.json'),'template');
validateSearch(json('evals/fixtures/contracts/cp16/creative-search-valid.json'),'valid');

const negativeSecondary = json('evals/fixtures/contracts/cp16/creative-search-invalid-secondary-only.json');
const n1 = negativeSecondary.conceptRefs[0], n2 = negativeSecondary.conceptRefs[1];
const c1 = json(n1.ref), c2 = json(n2.ref);
const m1=conceptAxisMap(c1,'negative-secondary:a'), m2=conceptAxisMap(c2,'negative-secondary:b');
const d=[...allAxes].filter((axis)=>m1.get(axis)!==m2.get(axis));
if (d.length >= 3 && d.some((a)=>primary.has(a))) fail('negative-secondary:fixture-not-invalid');

const negativeSelf = json('evals/fixtures/contracts/cp16/creative-search-invalid-self-report.json');
const sA=json(negativeSelf.conceptRefs[0].ref), sB=json(negativeSelf.conceptRefs[1].ref);
const smA=conceptAxisMap(sA,'negative-self:a'), smB=conceptAxisMap(sB,'negative-self:b');
const actualD=[...allAxes].filter((axis)=>smA.get(axis)!==smB.get(axis));
const declared=negativeSelf.pairwiseComparisons[0];
if (JSON.stringify(recdiffs(declared.differingAxes))===JSON.stringify(recdiffs(actualD))) fail('negative-self-report:accepted');

// PHASE-03 detector separation (fixture sanity): the cosmetic concept shares
// vc-cp16-a's territory token set on every axis (it differs only in palette,
// typeface names, and move keys), while the valid template's a/b pair differs
// on at least the declared minimum of territory axes. The negative below is
// therefore blocked by the diversity rule, not by fixture noise.
const cosmeticConcept = json('evals/fixtures/contracts/cp16/vc-cp16-cosmetic.json');
const baseConcept = json('evals/fixtures/contracts/cp16/vc-cp16-a.json');
for (const axis of territoryAxisEnum) {
  const baseSet = territoryTokenSet(baseConcept, axis);
  const cosmeticSet = territoryTokenSet(cosmeticConcept, axis);
  if (territoryDiffs(new Map([[axis, baseSet]]), new Map([[axis, cosmeticSet]]), [axis]).length !== 0) {
    fail('negative-territory-cosmetic:fixture-not-cosmetic');
  }
}
const templateA = json('evals/fixtures/contracts/cp16/vc-cp16-a.json');
const templateB = json('evals/fixtures/contracts/cp16/vc-cp16-b.json');
const templateTerritorySearch = json('templates/creative-search.json').territorySearch;
const templateControlDiffs = territoryDiffs(
  new Map(territoryAxisEnum.map((axis) => [axis, territoryTokenSet(templateA, axis)])),
  new Map(territoryAxisEnum.map((axis) => [axis, territoryTokenSet(templateB, axis)])),
  templateTerritorySearch.axes
);
if (templateControlDiffs.length < templateTerritorySearch.minDistinctTerritoryAxes) {
  fail(`positive-control:template-territory-not-diverse:${templateControlDiffs.length}`);
}

// Negative cases: real expect-reject through validateSearch above — not shape
// assertions. Each fixture must be BLOCKED for the named reason and must not
// trip unrelated invariants (no tautologies).
function expectReject(file, label, expectedFragments, forbiddenFragments = []) {
  const value = json(`evals/fixtures/contracts/cp16/${file}`);
  const before = errors.length;
  validateSearch(value, label);
  const produced = errors.slice(before);
  errors.length = before;
  for (const frag of expectedFragments) {
    if (!produced.some((e) => e.includes(frag))) fail(`${label}:not-blocked:expected:${frag}:got:${JSON.stringify(produced)}`);
  }
  for (const frag of forbiddenFragments) {
    if (produced.some((e) => e.includes(frag))) fail(`${label}:misfire:${frag}`);
  }
}

expectReject('creative-search-invalid-territory-missing.json', 'negative-territory-missing',
  ['territory:required-for-explore'], ['territory:computed-mismatch', 'territory:status-mismatch']);
expectReject('creative-search-invalid-territory-cosmetic.json', 'negative-territory-cosmetic',
  ['territory:status-mismatch', 'territory:false-distinct'],
  ['territory:computed-mismatch', 'territory:question-shape', 'territory:evidence-required']);
expectReject('creative-search-invalid-territory-self-report.json', 'negative-territory-self-report',
  ['territory:computed-mismatch'], ['territory:false-distinct', 'territory:evidence-required']);
expectReject('creative-search-invalid-territory-no-question.json', 'negative-territory-no-question',
  ['territory:question-shape', 'territory:evidence-required'], ['territory:status-mismatch', 'territory:computed-mismatch']);

if (!stateSchema.properties.creativeSearchId || !stateSchema.properties.creativeSearchStatus || !stateSchema.properties.creativeSearchConceptIds) fail('state-creative-search-binding');

const arch=read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const t of ['Creative Search','schemas/creative-search.schema.json','materially distinct','primary axis','REJECT_ALL_AND_PIVOT','territory']) if(!arch.includes(t)) fail(`architecture:${t}`);
const core=read('core/director.md');
for (const t of ['creative search','smallest sufficient creative plan','concepts']) if(!core.toLowerCase().includes(t.toLowerCase())) fail(`director:${t}`);
const coreSearch=read('core/creative-search.md');
for (const t of ['territory','question','pivot once']) if(!coreSearch.toLowerCase().includes(t.toLowerCase())) fail(`core-creative-search:${t}`);
const creativeSearch=read('creative/creative-search.md');
for (const t of ['territory','spatial-grammar','typographic-composition']) if(!creativeSearch.toLowerCase().includes(t.toLowerCase())) fail(`creative-creative-search:${t}`);
const skill=read('SKILL.md').toLowerCase();
for (const t of ['creative search','creative-search.schema.json','materially distinct','reject-all','materially different territories']) if(!skill.includes(t)) fail(`skill:${t}`);

const map=json('evals/checkpoints/canonical-map.json');
const cp16=map.checkpoints.find((x)=>x.id==='CP16');
if(!cp16 || cp16.name!=='Creative Search + Diversity') fail('checkpoint-map:CP16');
for(const f of ['CP16.md','CP16/SPEC.md','CP16/EVAL.md','CP16/RESULT.md','CP16/DECISIONS.md']) if(!exists(`evals/checkpoints/${f}`)) fail(`checkpoint:${f}`);

if(errors.length){ console.error('CP16_CREATIVE_SEARCH_FAIL'); for(const e of errors) console.error(e); process.exit(2); }
console.log('CP16_CREATIVE_SEARCH_OK searchSpace=ENFORCED diversity=min3+primary1 pairwise=COMPUTED territory=ENFORCED negatives=expect-reject stateBinding=checked');
