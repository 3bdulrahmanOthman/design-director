#!/usr/bin/env node
// Craft Floor contract gate (PHASE-06, upgrade-foundation).
//
// Enforces schemas/craft-review.schema.json plus the policy invariants that a
// JSON schema alone cannot express:
//   1. disposition consistency — the recorded craftDisposition must follow from
//      the recorded dimensions: any BLOCKED dimension forces BLOCKED, otherwise
//      any REFINE forces REFINE, only all-PASS (or justified NOT_APPLICABLE) is
//      FINISH_ELIGIBLE — a "technically valid but visually weak" result can
//      never be recorded as finished;
//   2. per-dimension evidence floor — every PASS/REFINE/BLOCKED dimension cites
//      evidence; every NOT_APPLICABLE carries a real justification (fail
//      closed: an unevidenced pass is not a pass);
//   3. rendered-evidence boundary — a FINISH_ELIGIBLE disposition requires
//      rendered evidence whose attestation validates against the canonical
//      schemas/render-attestation.schema.json with a matching sha (a craft
//      declaration is never proof of actual visual quality; rendering stays
//      host-bound: the gate never fabricates or re-runs renders);
//   4. grounded findings — placeholder lexicon in any dimension note is blocked;
//   5. reconciliation, not supersession — the quality rubric owns severity
//      grading, multi-lens evaluation owns the CP18 lenses, the visual-comp
//      record owns composition evidence, the asset plan owns per-asset
//      decisions, and no universal numeric score exists anywhere in this
//      contract (master contract §8).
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
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) out.push(`${at}:pattern`);
    if (schema.minimum != null && value < schema.minimum) out.push(`${at}:minimum`);
  }
  if (typeof value === 'number') {
    if (schema.minimum != null && value < schema.minimum) out.push(`${at}:minimum`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems != null && value.length < schema.minItems) out.push(`${at}:minItems`);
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

// ---------- craft floor policy (deterministic) ----------
const DIMENSION_KEYS = [
  'typography', 'layoutAndRhythm', 'densityAndHierarchy', 'surfacesAndDepth',
  'imageryAndAssets', 'motionAndInteraction', 'microCraftAndOpticalAlignment'
];
const PLACEHOLDER_LEXICON = /\blorem\b|\bipsum\b|\bplaceholder\b|\bdummy\b|\btbd\b|\bxxx\b|coming soon|sample text|example text|lorem ipsum/i;
const NA_JUSTIFICATION_MIN = 20;

// Returns policy errors; empty array means the review is admissible.
function craftReviewErrors(r) {
  const out = [];
  const dims = r.dimensions ?? {};

  // (1) Disposition must follow from the recorded dimensions: the floor is
  // per-dimension, and a weak dimension can never hide behind a finish claim.
  let computed = 'FINISH_ELIGIBLE';
  if (DIMENSION_KEYS.some(k => dims[k]?.status === 'BLOCKED')) computed = 'BLOCKED';
  else if (DIMENSION_KEYS.some(k => dims[k]?.status === 'REFINE')) computed = 'REFINE';
  if (r.craftDisposition !== computed) out.push('disposition-mismatch');

  // (2) Per-dimension evidence floor; NOT_APPLICABLE is a justified judgment.
  for (const k of DIMENSION_KEYS) {
    const d = dims[k];
    if (!d) continue;
    if (d.status === 'NOT_APPLICABLE') {
      if ((d.note ?? '').trim().length < NA_JUSTIFICATION_MIN) out.push(`not-applicable-justification-required:${k}`);
    } else if (!Array.isArray(d.evidenceRefs) || d.evidenceRefs.length === 0) {
      out.push(`dimension-evidence-required:${k}`);
    }
    if (PLACEHOLDER_LEXICON.test(d.note ?? '')) out.push(`placeholder-note-blocked:${k}`);
  }

  // (3) Review-level evidence fail-closed.
  if (!Array.isArray(r.evidenceRefs) || r.evidenceRefs.length === 0) out.push('evidence-required');

  // (4) Rendered-evidence boundary: a finish claim requires rendered evidence
  // bound through the canonical render-attestation machinery.
  if (r.craftDisposition === 'FINISH_ELIGIBLE') {
    if (!Array.isArray(r.renderedEvidence) || r.renderedEvidence.length === 0) {
      out.push('rendered-evidence-required');
    } else {
      for (const re of r.renderedEvidence) {
        const att = re.attestation;
        const attErrors = att ? validateSchema(att, attestationSchema) : ['missing'];
        for (const e of attErrors) out.push(`rendered-evidence:attestation-invalid:${re.id}:${e}`);
        if (att && att.renderedSha256 !== re.renderedSha256) {
          out.push(`rendered-evidence:sha-mismatch:${re.id}`);
        }
      }
    }
  }
  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/craft-review.schema.json',
  'schemas/render-attestation.schema.json',
  'qa/craft-floor.md',
  'evals/fixtures/craft-review/valid.finish-eligible.json',
  'evals/fixtures/craft-review/valid.refine.json',
  'evals/fixtures/craft-review/weak-claimed-finished.json',
  'evals/fixtures/craft-review/finish-without-render.json',
  'evals/fixtures/craft-review/forged-render-attestation.json',
  'evals/fixtures/craft-review/unjustified-not-applicable.json',
  'evals/fixtures/craft-review/pass-without-evidence.json',
  'evals/fixtures/craft-review/placeholder-note.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/craft-review.schema.json');
const attestationSchema = readJson('schemas/render-attestation.schema.json');
const visualCompSchema = readJson('schemas/visual-comp.schema.json');
const assetPlanSchema = readJson('schemas/asset-plan.schema.json');
const refAnalysis = readJson('schemas/reference-analysis.schema.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');

need(skill.includes('schemas/craft-review.schema.json'), 'skill:schema-reference');
need(skill.includes('qa/craft-floor.md'), 'skill:guidance-reference');
need(/craft floor/i.test(skill), 'skill:routing-term');
need(arch.includes('## 26.10 Craft floor'), 'architecture:craft-floor-section');
need(arch.includes('schemas/craft-review.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['craft-review']), 'isolation-manifest:craft-review-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');
need(read('scripts/validate-schemas.mjs').includes("'schemas/craft-review.schema.json'"), 'presence-list:craft-review');

// ---------- reconciliation / separation asserts ----------
// The quality rubric owns the diagnostic dimensions and severity grading; the
// craft floor's dimensions align with it and never re-own its vocabulary.
const rubric = read('qa/quality-rubric.md');
for (const term of ['typography', 'rhythm/density', 'hierarchy', 'craft', 'imagery/assets', 'motion', 'composition', 'critical | major | minor | observation']) {
  need(rubric.includes(term), `quality-rubric:must-retain:${term}`);
}
const craftVocab = read('creative/craft.md');
for (const op of ['polish', 'critique', 'typeset', 'layout', 'animate', 'delight']) {
  need(craftVocab.includes(op), `craft-vocabulary:must-retain:${op}`);
}
// No score worship (master contract §8): no universal numeric score field, and
// the rubric-owned severity vocabulary is not re-owned here.
for (const k of ['score', 'overallScore', 'rating', 'numericScore']) {
  need(!(k in (schema.properties ?? {})), `craft-review:must-not-own-score-field:${k}`);
}
need(!('severity' in (schema.properties ?? {})), 'craft-review:must-not-own-rubric-field:severity');
// The visual-comp record owns composition evidence and its rendered-evidence
// binding; the craft review consumes the attestation machinery, not the
// composition contract.
for (const k of ['fidelityIntent', 'evidenceClass']) {
  need(visualCompSchema.required?.includes(k), `visual-comp:must-retain:${k}`);
}
for (const k of ['fidelityIntent', 'evidenceClass', 'targetViewports', 'contentVolume', 'compositionEligibility', 'mediumStrategySnapshot']) {
  need(!(k in (schema.properties ?? {})), `craft-review:must-not-own-visual-comp-field:${k}`);
}
// The asset plan owns per-asset decision fields.
for (const k of ['assets', 'imageNative']) need(assetPlanSchema.required?.includes(k), `asset-plan:must-retain:${k}`);
for (const k of ['assets', 'assetKind', 'provenance', 'generationRequired', 'qualityImpact', 'finalEligibility']) {
  need(!(k in (schema.properties ?? {})), `craft-review:must-not-own-asset-plan-field:${k}`);
}
// Identity/territory chain intact (PHASE-02).
need(refAnalysis.required?.includes('creativeTerritory'), 'territory:analysis-must-still-own-territory');
// Render-attestation machinery is intact and actually consumed.
for (const k of ['sourceSha256', 'renderedSha256', 'renderer', 'viewport']) {
  need(attestationSchema.required?.includes(k), `render-attestation:must-retain:${k}`);
}
// The floor is per-dimension: all seven dimensions are schema-required, and the
// four-value status vocabulary is exactly the phase contract.
need(DIMENSION_KEYS.every(k => schema.properties?.dimensions?.required?.includes(k)), 'craft-review:all-dimensions-required');
need(schema.properties?.dimensions?.properties?.typography?.properties?.status?.enum?.join('|') === 'PASS|REFINE|BLOCKED|NOT_APPLICABLE', 'craft-review:status-vocabulary');

// ---------- guidance content ----------
const guidance = read('qa/craft-floor.md');
for (const term of [
  'schemas/craft-review.schema.json', 'scripts/validate-craft-review.mjs',
  'PASS', 'REFINE', 'BLOCKED', 'NOT_APPLICABLE', 'FINISH_ELIGIBLE',
  'qa/quality-rubric.md', 'creative/craft.md',
  'schemas/render-attestation.schema.json', 'fail closed',
  'does not replace or overwrite', 'No implementation leakage', 'No score worship'
]) need(guidance.includes(term), `guidance:${term}`);
need(!/use\s+figma\s+api|use\s+stitch\s+prompt|write\s+(?:a\s+)?react\s+component|apply\s+(?:this\s+)?tailwind\s+class|build\s+(?:the\s+)?html\s+structure/i.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positives pass; negatives blocked for the RIGHT reason ----------
const fixtures = Object.fromEntries([
  ['validFinish', 'evals/fixtures/craft-review/valid.finish-eligible.json'],
  ['validRefine', 'evals/fixtures/craft-review/valid.refine.json'],
  ['weakClaimedFinished', 'evals/fixtures/craft-review/weak-claimed-finished.json'],
  ['finishWithoutRender', 'evals/fixtures/craft-review/finish-without-render.json'],
  ['forgedAttestation', 'evals/fixtures/craft-review/forged-render-attestation.json'],
  ['unjustifiedNA', 'evals/fixtures/craft-review/unjustified-not-applicable.json'],
  ['passWithoutEvidence', 'evals/fixtures/craft-review/pass-without-evidence.json'],
  ['placeholderNote', 'evals/fixtures/craft-review/placeholder-note.json']
].map(([k, f]) => [k, readJson(f)]));

const positiveControls = [fixtures.validFinish, fixtures.validRefine];
for (const [i, r] of positiveControls.entries()) {
  for (const e of validateSchema(r, schema)) errors.push(`positive[${i}]:schema:${e}`);
  for (const e of craftReviewErrors(r)) errors.push(`positive[${i}]:policy:${e}`);
}

// All negatives must be structurally schema-valid — every rejection below
// must come from the policy invariants, not from missing fields (no tautology).
const negatives = [
  ['weak-claimed-finished', fixtures.weakClaimedFinished, ['disposition-mismatch'],
    ['rendered-evidence-required', 'dimension-evidence-required', 'not-applicable-justification-required', 'placeholder-note-blocked']],
  ['finish-without-render', fixtures.finishWithoutRender, ['rendered-evidence-required'],
    ['disposition-mismatch', 'placeholder-note-blocked', 'dimension-evidence-required']],
  ['forged-attestation', fixtures.forgedAttestation, ['rendered-evidence:'],
    ['rendered-evidence-required', 'disposition-mismatch', 'placeholder-note-blocked']],
  ['unjustified-not-applicable', fixtures.unjustifiedNA, ['not-applicable-justification-required:motionAndInteraction'],
    ['rendered-evidence-required', 'disposition-mismatch', 'dimension-evidence-required:motionAndInteraction']],
  ['pass-without-evidence', fixtures.passWithoutEvidence, ['dimension-evidence-required:layoutAndRhythm'],
    ['rendered-evidence-required', 'disposition-mismatch', 'not-applicable-justification-required']],
  ['placeholder-note', fixtures.placeholderNote, ['placeholder-note-blocked:surfacesAndDepth'],
    ['rendered-evidence-required', 'disposition-mismatch', 'dimension-evidence-required:surfacesAndDepth']]
];
for (const [name, r, expected, forbidden] of negatives) {
  for (const e of validateSchema(r, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
  const policy = craftReviewErrors(r);
  for (const frag of expected) {
    need(policy.some(e => e.startsWith(frag)), `negative-not-blocked:${name}:expected:${frag}:got:${JSON.stringify(policy)}`);
  }
  for (const frag of forbidden) {
    need(!policy.some(e => e.startsWith(frag)), `negative-misfire:${name}:forbidden:${frag}:got:${JSON.stringify(policy)}`);
  }
}

// Detector separation: the same checks that block each negative pass the
// positive records (the contract is the policy, not the grammar).
need(positiveControls.every(r => craftReviewErrors(r).length === 0), 'detector:positive-control-failed');

if (errors.length) {
  console.error('CRAFT_FLOOR_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('CRAFT_FLOOR_CONTRACT_OK reviews=8 dimensions=7 negatives=6 failClosed=true renderAttestation=BOUND');
