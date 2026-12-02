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
  const target = ref.startsWith('./') || ref.startsWith('../') ? path.resolve(root, ref) : path.resolve(root, 'schemas', ref);
  if (!target.startsWith(root + path.sep) && target !== root) return null;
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
  if (schema.if) {
    const cond = validateSchema(value, schema.if, at, seen);
    if (cond.length === 0 && schema.then) out.push(...validateSchema(value, schema.then, at, seen));
    if (cond.length > 0 && schema.else) out.push(...validateSchema(value, schema.else, at, seen));
  }
  return out;
}

const analysisSchema = json('schemas/reference-analysis.schema.json');
const fidelitySchema = json('schemas/reference-fidelity.schema.json');
const designProgramSchema = json('schemas/design-program.schema.json');
const stateSchema = json('schemas/design-state.schema.json');
const visualConceptSchema = json('schemas/visual-concept.schema.json');

// PHASE-02 separation contract: territory is decided inside the analysis
// alongside the identity anchors (clearly separated fields), never re-owned
// by the fidelity schema, and never redefining identity-owned fields.
for (const k of ['identityAnchors', 'keep', 'develop', 'reject', 'invent']) {
  if (!analysisSchema.required.includes(k)) fail(`territory:identity-contract-weakened:${k}`);
}
if (!analysisSchema.required.includes('creativeTerritory')) fail('territory:analysis-must-require-territory');
const territoryProps = analysisSchema.properties.creativeTerritory?.properties ?? {};
for (const k of ['identityAnchors', 'keep', 'develop', 'reject', 'invent', 'identitySensitivity', 'referenceMode']) {
  if (k in territoryProps) fail(`territory:must-not-redefine-identity-field:${k}`);
}
if ('creativeTerritory' in fidelitySchema.properties) fail('territory:fidelity-must-not-own-territory');
if (!('territoryConformance' in fidelitySchema.properties)) fail('territory:fidelity-conformance-field-missing');

for (const f of [
  'research/reference-intelligence.md',
  'research/reference-synthesis.md',
  'research/reference-roles.md',
  'research/visual-decomposition.md',
  'schemas/reference-analysis.schema.json',
  'schemas/reference-fidelity.schema.json',
  'templates/reference-analysis.json',
  'templates/reference-fidelity.json',
  'templates/REFERENCE-INTELLIGENCE.md',
  'scripts/validate-cp15-reference-intelligence.mjs'
]) if (!exists(f)) fail(`missing:${f}`);

for (const [name, value, schema] of [
  ['analysis-template', json('templates/reference-analysis.json'), analysisSchema],
  ['fidelity-template', json('templates/reference-fidelity.json'), fidelitySchema],
  ['design-program-template', json('templates/design-program.json'), designProgramSchema],
  ['visual-concept-template', json('templates/visual-concept.json'), visualConceptSchema]
]) for (const e of validateSchema(value, schema)) fail(`${name}:schema:${e}`);

function validateAnalysis(a, label) {
  for (const e of validateSchema(a, analysisSchema)) fail(`${label}:schema:${e}`);
  const ids = new Set();
  const core = [];
  for (const x of a.identityAnchors) {
    if (ids.has(x.id)) fail(`${label}:duplicate-anchor:${x.id}`);
    ids.add(x.id);
    if (x.importance === 'CORE') core.push(x);
    if (['REJECT','INVENT'].includes(x.treatment) && !x.gateId) fail(`${label}:material-change-without-gate:${x.id}`);
  }
  if (a.identitySensitivity === 'IDENTITY_DEFINING' && core.length === 0) fail(`${label}:identity-defining-without-core-anchor`);
  if (a.referenceMode === 'PRESERVE') {
    for (const x of core) if (x.treatment !== 'KEEP') fail(`${label}:preserve-core-not-kept:${x.id}`);
  }
  if (a.referenceMode === 'EVOLVE') {
    if (!core.some((x) => ['KEEP','DEVELOP'].includes(x.treatment))) fail(`${label}:evolve-has-no-core-continuity`);
  }
  if (a.referenceMode === 'REINVENT') {
    // The analysis schema is intentionally permissive; the mode requires explicit departure in the artifact prose.
    if (!a.invent.length && !a.reject.length) fail(`${label}:reinvent-without-explicit-departure`);
  }
  const buckets = new Set([
    ...a.keep.map(() => 'KEEP'), ...a.develop.map(() => 'DEVELOP'),
    ...a.reject.map(() => 'REJECT'), ...a.invent.map(() => 'INVENT')
  ]);
  if (!buckets.size) fail(`${label}:no-treatment-decisions`);
  validateTerritory(a, label);
}

// PHASE-02 (identity vs territory): identity anchors constrain what must stay
// recognizably related to the reference; `creativeTerritory` records where
// original exploration is allowed. Every mode must carry a territory, its
// evidence is fail-closed, and the territory must add exploration space beyond
// the identity surface — a territory that only restates the reference is the
// reference-as-full-design-solution failure (GAP-VIS-02) and is BLOCKED.
const TERRITORY_STOPWORDS = new Set(('a,an,the,and,or,but,if,then,else,when,while,for,to,of,in,on,at,by,with,from,as,is,are,was,were,be,been,being,it,its,this,that,these,those,they,them,their,there,here,we,our,you,your,not,no,yes,so,such,than,too,very,can,will,just,also,each,any,all,some,more,most,much,many,few,both,every,either,neither,other,another,same,only,own,about,above,after,again,against,before,below,between,during,further,into,through,under,until,up,down,out,off,over,once,how,what,which,who,whom,why,where,has,have,had,does,do,did,doing,done,per,via,amid,along,around,because,since,although,though,instead,rather,quite,even,ever,never,always,often,still,yet,now,next,first,last,one,two,three').split(','));
function territoryTokens(s) {
  return String(s).toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 4 && !TERRITORY_STOPWORDS.has(t));
}
function validateTerritory(a, label) {
  const t = a.creativeTerritory;
  if (!t) { fail(`${label}:territory:required`); return; }
  if (!Array.isArray(t.evidenceRefs) || t.evidenceRefs.length === 0) fail(`${label}:territory:evidence-required`);
  const identityTokens = new Set([
    ...a.identityAnchors.flatMap((x) => [x.rationale, x.dimension]),
    ...a.keep, ...a.develop, ...a.reject, ...a.invent
  ].flatMap(territoryTokens));
  const space = [
    t.permittedExplorationSpace,
    ...t.novelMetaphors, ...t.alternateSpatialGrammars,
    ...t.imageryMaterialDirections, ...t.signatureOpportunities
  ].flatMap(territoryTokens);
  const novel = [...new Set(space)].filter((tok) => !identityTokens.has(tok));
  if (novel.length < 3) fail(`${label}:territory:reference-as-full-solution:${novel.length}`);
}

function validateFidelity(f, a, label) {
  for (const e of validateSchema(f, fidelitySchema)) fail(`${label}:schema:${e}`);
  if (f.referenceAnalysisId !== a.id) fail(`${label}:analysis-binding:${f.referenceAnalysisId}`);
  if (f.referenceMode !== a.referenceMode) fail(`${label}:mode-binding`);
  // Rendered-evidence rule (P0-3): identity fidelity may not rest on prose.
  const rendered = (f.renderedEvidence ?? []).filter((e) => e.kind === 'rendered');
  if (rendered.length === 0) fail(`${label}:no-rendered-evidence`);
  const renderedIds = new Set(rendered.map((e) => e.id));
  for (const e of f.renderedEvidence ?? []) {
    if (e.kind !== 'rendered') continue;
    if (!e.renderedRef) fail(`${label}:rendered-without-ref:${e.id}`);
    if (!/^[0-9a-f]{64}$/.test(e.renderedSha256 ?? '')) fail(`${label}:rendered-without-sha256:${e.id}`);
    if (!e.inspectionSessionRef) fail(`${label}:rendered-without-session:${e.id}`);
  }
  const anchors = new Map(a.identityAnchors.map((x) => [x.id, x]));
  let drift = 0, unknown = 0;
  for (const x of f.anchorAssessments) {
    const a0 = anchors.get(x.anchorId);
    if (!a0) { fail(`${label}:unknown-anchor:${x.anchorId}`); continue; }
    if (x.treatment !== a0.treatment) fail(`${label}:treatment-mismatch:${x.anchorId}`);
    if (x.materiality === 'IDENTITY_DEFINING' && ['MATCH','ACCEPTED_EVOLUTION'].includes(x.status)
      && !x.evidenceRefs.some((r) => renderedIds.has(r))) {
      fail(`${label}:identity-anchor-without-rendered-evidence:${x.anchorId}`);
    }
    if (x.status === 'DRIFT' && x.materiality !== 'NONE') drift++;
    if (x.status === 'UNKNOWN') unknown++;
    if (x.materiality === 'IDENTITY_DEFINING' && ['DRIFT','UNKNOWN'].includes(x.status) && !x.gateId) {
      fail(`${label}:identity-fidelity-gap-without-gate:${x.anchorId}`);
    }
    if (a.referenceMode === 'PRESERVE' && a0.importance === 'CORE' && ['DRIFT','UNKNOWN'].includes(x.status)) {
      fail(`${label}:preserve-core-fidelity-fail:${x.anchorId}`);
    }
    if (a.referenceMode === 'EVOLVE' && a0.importance === 'CORE' && x.treatment === 'KEEP' && x.status !== 'MATCH') {
      fail(`${label}:evolve-kept-anchor-not-matched:${x.anchorId}`);
    }
    if (['REJECT','INVENT'].includes(x.treatment) && ['DRIFT','UNKNOWN'].includes(x.status) && !x.gateId) {
      fail(`${label}:rejected-invented-anchor-needs-gate:${x.anchorId}`);
    }
  }
  if (f.materialDriftCount !== drift) fail(`${label}:materialDriftCount:${f.materialDriftCount}/${drift}`);
  if (f.unknownCount !== unknown) fail(`${label}:unknownCount:${f.unknownCount}/${unknown}`);
  if (f.overallStatus === 'PASS' && (drift > 0 || unknown > 0)) fail(`${label}:pass-with-open-fidelity-findings`);
  if (f.referenceMode === 'REINVENT' && f.overallStatus === 'PASS') {
    const departure = f.departureRationale?.trim() ?? '';
    if (!departure && f.anchorAssessments.some((x) => ['DRIFT','UNKNOWN'].includes(x.status))) fail(`${label}:reinvent-pass-without-departure-rationale`);
  }
  // PHASE-02: a PASS on an EVOLVE subject must record how the subject used the
  // granted creative territory, with evidence — identity fidelity alone does
  // not prove the non-identity territory actually moved.
  const tc = f.territoryConformance;
  if (f.referenceMode === 'EVOLVE' && f.overallStatus === 'PASS') {
    if (!tc) fail(`${label}:territory:conformance-required-for-evolve-pass`);
    else {
      if (tc.status === 'NOT_ASSESSABLE') fail(`${label}:territory:conformance-not-assessed-for-evolve-pass`);
      if (tc.status === 'TERRITORY_EXPANDED' && !(typeof tc.note === 'string' && tc.note.trim().length >= 10)) fail(`${label}:territory:expansion-without-note`);
    }
  }
}

const validAnalysis = json('templates/reference-analysis.json');
const validFidelity = json('templates/reference-fidelity.json');
validateAnalysis(validAnalysis, 'analysis-valid');
validateFidelity(validFidelity, validAnalysis, 'fidelity-valid');

// Negative cases: real expect-reject through the actual validators above —
// not shape assertions. Each fixture must be BLOCKED for the named reason,
// and must not trip unrelated invariants (no tautologies).
const CP15_NEGATIVES = 'evals/fixtures/contracts/cp15';
function expectReject(file, label, expectedFragments, forbiddenFragments = []) {
  const value = json(`${CP15_NEGATIVES}/${file}`);
  const before = errors.length;
  if (file.startsWith('analysis-')) validateAnalysis(value, label);
  else validateFidelity(value, validAnalysis, label);
  const produced = errors.slice(before);
  errors.length = before;
  for (const frag of expectedFragments) {
    if (!produced.some((e) => e.includes(frag))) fail(`${label}:not-blocked:expected:${frag}:got:${JSON.stringify(produced)}`);
  }
  for (const frag of forbiddenFragments) {
    if (produced.some((e) => e.includes(frag))) fail(`${label}:misfire:${frag}`);
  }
}

expectReject('analysis-invalid-preserve-core-development.json', 'negative-preserve',
  ['preserve-core-not-kept:anchor-core']);
expectReject('analysis-invalid-core-reject-no-gate.json', 'negative-gate',
  ['material-change-without-gate:anchor-core']);
expectReject('analysis-invalid-territory-missing.json', 'negative-territory-missing',
  ['territory:required']);
expectReject('analysis-invalid-territory-collapsed.json', 'negative-territory-collapsed',
  ['territory:reference-as-full-solution'], ['territory:evidence-required']);
expectReject('analysis-invalid-territory-no-evidence.json', 'negative-territory-no-evidence',
  ['territory:evidence-required'], ['reference-as-full-solution']);

// P0-3 negative: fidelity resting on textual claims only (no rendered evidence) must be rejected.
expectReject('fidelity-invalid-claim-only-evidence.json', 'negative-claim-only-fidelity',
  ['no-rendered-evidence', 'identity-anchor-without-rendered-evidence:anchor-002']);
expectReject('fidelity-invalid-pass-with-drift.json', 'negative-fidelity',
  ['no-rendered-evidence', 'pass-with-open-fidelity-findings']);
expectReject('fidelity-invalid-evolve-pass-without-territory-conformance.json', 'negative-territory-conformance',
  ['territory:conformance-required-for-evolve-pass'], ['no-rendered-evidence']);

const validProgram = json('templates/design-program.json');
if (validProgram.referenceMode !== 'EVOLVE' || validProgram.referenceAnalysisId !== validAnalysis.id) fail('program-reference-binding');
if (!stateSchema.properties.referenceMode || !stateSchema.properties.referenceAnalysisId || !stateSchema.properties.referenceFidelityId) fail('state-reference-fields');
if (!visualConceptSchema.properties.referenceAnalysisId || !visualConceptSchema.properties.fidelityAssessmentId) fail('concept-reference-fields');

const refDoc = read('research/reference-intelligence.md');
const refDocLower = refDoc.toLowerCase();
for (const term of ['preserve','evolve','reinvent','keep','develop','reject','invent','fidelity is downstream evidence','identity-defining']) {
  if (!refDocLower.includes(term)) fail(`reference-intelligence:${term}`);
}
for (const term of ['Identity vs creative territory', 'creativeTerritory', 'Identity is not territory', 'full design solution', 'territoryConformance']) {
  if (!refDoc.includes(term)) fail(`reference-intelligence:territory:${term}`);
}
const synthesis = read('research/reference-synthesis.md');
const synthesisLower = synthesis.toLowerCase();
for (const term of ['reference identity','transfer principles, not identity','reference conflict','divergence before convergence']) if (!synthesisLower.includes(term)) fail(`reference-synthesis:${term}`);

const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const term of ['Reference Intelligence','reference-analysis.schema.json','reference-fidelity.schema.json','PRESERVE','EVOLVE','REINVENT','KEEP / DEVELOP / REJECT / INVENT','fidelity assessment']) if (!arch.includes(term)) fail(`architecture-reference:${term}`);
for (const term of ['Identity is not territory', 'creativeTerritory', 'territoryConformance']) if (!arch.includes(term)) fail(`architecture-reference:territory:${term}`);
const skill = read('SKILL.md');
for (const term of ['Reference Intelligence','PRESERVE','EVOLVE','REINVENT','reference-analysis.schema.json','reference-fidelity.schema.json']) if (!skill.includes(term)) fail(`skill-reference:${term}`);
for (const term of ['creativeTerritory', 'Identity is not territory']) if (!skill.includes(term)) fail(`skill-reference:territory:${term}`);

const cpMap = json('evals/checkpoints/canonical-map.json');
const cp15 = cpMap.checkpoints.find((x) => x.id === 'CP15');
if (!cp15 || cp15.name !== 'Reference Intelligence + Fidelity') fail('checkpoint-map:CP15');
const summary = read('evals/checkpoints/CP15.md');
if (!summary.includes('# CP15 — Reference Intelligence + Fidelity')) fail('checkpoint-summary:CP15');
for (const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) if (!read(`evals/checkpoints/CP15/${f}`).includes('# CP15 — Reference Intelligence + Fidelity')) fail(`checkpoint-pack:${f}`);

if (errors.length) {
  console.error('CP15_REFERENCE_INTELLIGENCE_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log(`CP15_REFERENCE_INTELLIGENCE_OK modes=3 treatments=4 fidelity=ENFORCED territory=ENFORCED negatives=expect-reject stateBinding=checked`);
