#!/usr/bin/env node
// Visual World contract gate (PHASE-01, upgrade-foundation).
//
// Enforces schemas/visual-world.schema.json plus the policy invariants that a
// JSON schema alone cannot express:
//   1. shallow-world rejection — a world made only of generic aesthetic
//      adjectives ("dark + modern + premium") with no concrete subject,
//      method, and grammar is BLOCKED (GAP-VIS-01);
//   2. grounding — worldThesis must be tied to the world's own concrete
//      fields, not float above them;
//   3. evidence boundary — a world without evidenceRefs fails closed.
//
// The gate also proves non-duplication: the Visual World layer must not
// restate the fields owned by the Creative Brief / Visual Concept chain
// (visualThesis, visualMetaphor, signatureMoment, antiPatterns) and must not
// overwrite the reference identity contract.
// Fail-closed: any structural or policy failure exits 2.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const readJson = f => JSON.parse(read(f));
const errors = [];
const need = (ok, msg) => { if (!ok) errors.push(msg); };

// ---------- mini JSON-Schema validator (subset used by this repo's contracts) ----------
function validateSchema(value, schema, at = '$') {
  const out = [];
  const types = Array.isArray(schema.type) ? schema.type : (schema.type ? [schema.type] : []);
  const ok = (t) => ({
    object: value !== null && typeof value === 'object' && !Array.isArray(value),
    array: Array.isArray(value), string: typeof value === 'string',
    number: typeof value === 'number' && Number.isFinite(value), integer: Number.isInteger(value),
    boolean: typeof value === 'boolean', null: value === null
  }[t] ?? true);
  if (types.length && !types.some(ok)) return [`${at}:type`];
  if (schema.const !== undefined && JSON.stringify(value) !== JSON.stringify(schema.const)) out.push(`${at}:const`);
  if (schema.enum && !schema.enum.some((x) => JSON.stringify(x) === JSON.stringify(value))) out.push(`${at}:enum`);
  if (typeof value === 'string') {
    if (schema.minLength != null && value.length < schema.minLength) out.push(`${at}:minLength`);
    if (schema.maxLength != null && value.length > schema.maxLength) out.push(`${at}:maxLength`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems != null && value.length < schema.minItems) out.push(`${at}:minItems`);
    if (schema.maxItems != null && value.length > schema.maxItems) out.push(`${at}:maxItems`);
    if (schema.items) value.forEach((v, i) => out.push(...validateSchema(v, schema.items, `${at}[${i}]`)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const k of schema.required ?? []) if (!(k in value)) out.push(`${at}:missing:${k}`);
    const props = schema.properties ?? {};
    if (schema.additionalProperties === false) for (const k of Object.keys(value)) if (!props[k]) out.push(`${at}:unknown:${k}`);
    for (const [k, sub] of Object.entries(props)) if (k in value) out.push(...validateSchema(value[k], sub, `${at}.${k}`));
  }
  return out;
}

// ---------- shallow-world detector (deterministic) ----------
const WORLD_STRING_FIELDS = [
  'worldThesis', 'subjectMatter', 'physicalOrCulturalMetaphor', 'materialLanguage',
  'spatialGrammar', 'typographicVoice', 'paletteRoles', 'surfaceBehavior', 'depthModel',
  'imageryLanguage', 'diagramLanguage', 'motionLanguage', 'signatureMechanism', 'noveltyIntent'
];
const GROUNDING_FIELDS = ['subjectMatter', 'materialLanguage', 'spatialGrammar', 'typographicVoice'];
const STOPWORDS = new Set(('a,an,the,and,or,but,if,then,else,when,while,for,to,of,in,on,at,by,with,from,as,is,are,was,were,be,been,being,it,its,this,that,these,those,they,them,their,there,here,we,our,you,your,he,she,his,her,not,no,yes,so,such,than,too,very,can,will,just,also,each,any,all,some,more,most,much,many,few,both,every,either,neither,other,another,same,only,own,about,above,after,again,against,before,below,between,during,further,into,through,under,until,up,down,out,off,over,once,how,what,which,who,whom,why,where,has,have,had,does,do,did,doing,done,get,gets,got,make,makes,made,like,likes,unlike,across,per,via,within,without,toward,towards,onto,upon,amid,along,around,because,since,although,though,instead,rather,quite,even,ever,never,always,often,still,yet,now,new,next,first,last,one,two,three,his,hers,ours,yours,them,use,used,uses,using').split(','));
const GENERIC_TERMS = new Set(('dark,light,bright,modern,contemporary,premium,luxury,luxurious,high,end,clean,minimal,minimalist,simple,sleek,elegant,elegance,bold,vibrant,muted,professional,playful,sophisticated,classic,timeless,fresh,crisp,refined,polished,warm,cool,soft,subtle,rich,smooth,strong,dynamic,edgy,retro,futuristic,aesthetic,aesthetics,beautiful,stunning,quality,unique,creative,innovative,stylish,trendy,world,vibe,tone,look,feels,feel,style,styling,design,designed,digital,product,products,surface,surfaces,experience,experiences,interface,interfaces,visual,visuals,layout,color,colors,colour,colours,pattern,patterns,texture,textures,decoration,decorative,brand,branding,throughout,everywhere,overall,general,perfect,ideal,great,good,better,best,nice,lovely,gorgeous,dramatic,breathing,spacious,airy,generous,friendly,approachable,trustworthy,premium,exclusive').split(','));

function tokenize(s) {
  return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length >= 4 && !STOPWORDS.has(t) && !GENERIC_TERMS.has(t));
}
function intersection(a, b) {
  const set = new Set(b);
  return [...new Set(a)].filter(t => set.has(t));
}

// Returns policy errors; empty array means the world is specific enough.
function shallowWorldErrors(w) {
  const out = [];
  if (!Array.isArray(w.evidenceRefs) || w.evidenceRefs.length === 0) out.push('evidence-required');
  const thesis = tokenize(w.worldThesis);
  if (thesis.length < 3) out.push('shallow-world:thesis-generic');
  const subject = tokenize(w.subjectMatter);
  if (subject.length < 2) out.push('shallow-world:subject-generic');
  const groundingPool = GROUNDING_FIELDS.flatMap(f => tokenize(w[f]));
  if (thesis.length >= 3 && intersection(thesis, groundingPool).length < 1) out.push('shallow-world:ungrounded-thesis');
  const union = new Set(WORLD_STRING_FIELDS.flatMap(f => tokenize(w[f])));
  if (union.size < 20) out.push('shallow-world:thin-vocabulary');
  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/visual-world.schema.json',
  'creative/visual-world.md',
  'evals/fixtures/visual-world/valid.world.json',
  'evals/fixtures/visual-world/shallow-adjective-stack.world.json',
  'evals/fixtures/visual-world/no-evidence.world.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/visual-world.schema.json');
const concept = readJson('schemas/visual-concept.schema.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');

need(skill.includes('schemas/visual-world.schema.json'), 'skill:schema-reference');
need(skill.includes('creative/visual-world.md'), 'skill:guidance-reference');
need(skill.toLowerCase().includes('visual world'), 'skill:routing-term');
need(arch.includes('## 18.8 Visual World'), 'architecture:visual-world-section');
need(arch.includes('schemas/visual-world.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['visual-world']), 'isolation-manifest:visual-world-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');

// ---------- non-duplication / reference identity contract intact ----------
const conceptOwned = ['visualThesis', 'visualMetaphor', 'signatureMoment', 'antiPatterns'];
for (const k of conceptOwned) {
  need(concept.required?.includes(k), `visual-concept:must-retain:${k}`);
  need(!(k in (schema.properties ?? {})), `visual-world:must-not-duplicate:${k}`);
}
need(schema.required?.includes('worldThesis'), 'visual-world:worldThesis-required');
need(schema.required?.includes('signatureMechanism'), 'visual-world:signatureMechanism-required');
need(schema.required?.includes('antiGoals'), 'visual-world:antiGoals-required');
const refAnalysis = readJson('schemas/reference-analysis.schema.json');
for (const k of ['identityAnchors', 'keep', 'develop', 'reject', 'invent']) need(refAnalysis.required?.includes(k), `reference-analysis:must-retain:${k}`);
const refFidelity = readJson('schemas/reference-fidelity.schema.json');
for (const k of ['anchorAssessments', 'overallStatus']) need(refFidelity.required?.includes(k), `reference-fidelity:must-retain:${k}`);
need('renderedEvidence' in (refFidelity.properties ?? {}), 'reference-fidelity:must-retain:renderedEvidence');

// ---------- guidance content ----------
const guidance = read('creative/visual-world.md');
for (const term of [
  'schemas/visual-world.schema.json', 'scripts/validate-visual-world.mjs', 'worldThesis', 'subjectMatter',
  'signatureMechanism', 'antiGoals', 'Shallow worlds are invalid', 'fail closed',
  'does not replace or overwrite', 'No implementation leakage'
]) need(guidance.includes(term), `guidance:${term}`);
need(!/use\s+figma\s+api|use\s+stitch\s+prompt|write\s+(?:a\s+)?react\s+component|apply\s+(?:this\s+)?tailwind\s+class|build\s+(?:the\s+)?html\s+structure/i.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positive passes; negatives blocked for the RIGHT reason ----------
const valid = readJson('evals/fixtures/visual-world/valid.world.json');
const shallow = readJson('evals/fixtures/visual-world/shallow-adjective-stack.world.json');
const noEvidence = readJson('evals/fixtures/visual-world/no-evidence.world.json');

const validSchemaErrors = validateSchema(valid, schema);
for (const e of validSchemaErrors) errors.push(`valid.world:schema:${e}`);
const validPolicyErrors = shallowWorldErrors(valid);
for (const e of validPolicyErrors) errors.push(`valid.world:policy:${e}`);

// Both negatives must be structurally schema-valid — the rejection below must
// come from the policy invariants, not from missing fields (no tautology).
for (const e of validateSchema(shallow, schema)) errors.push(`shallow.world:must-be-schema-valid:${e}`);
for (const e of validateSchema(noEvidence, schema)) errors.push(`no-evidence.world:must-be-schema-valid:${e}`);

const shallowPolicy = shallowWorldErrors(shallow);
need(shallowPolicy.some(e => e.startsWith('shallow-world')), `negative-not-blocked:shallow-adjective-stack:${JSON.stringify(shallowPolicy)}`);
need(!shallowPolicy.includes('evidence-required'), 'negative-misfire:shallow-fixture-blocked-on-evidence');

const noEvidencePolicy = shallowWorldErrors(noEvidence);
need(noEvidencePolicy.includes('evidence-required'), `negative-not-blocked:no-evidence:${JSON.stringify(noEvidencePolicy)}`);
need(!noEvidencePolicy.some(e => e.startsWith('shallow-world')), 'negative-misfire:no-evidence-fixture-blocked-on-shallowness');

// The detector must actually separate: a schema-valid but shallow world is
// rejected while the concrete world passes the exact same checks.
need(validPolicyErrors.length === 0 && shallowPolicy.length > 0, 'detector:no-separation');

if (errors.length) {
  console.error('VISUAL_WORLD_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('VISUAL_WORLD_CONTRACT_OK worlds=3 fields=16 negatives=2 failClosed=true');
