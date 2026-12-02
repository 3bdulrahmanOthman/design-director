#!/usr/bin/env node
// North-Star Composition contract gate (PHASE-05, upgrade-foundation).
//
// Enforces schemas/visual-comp.schema.json plus the policy invariants that a
// JSON schema alone cannot express:
//   1. trigger — when the triggering medium strategy demands fidelity beyond
//      CONCEPT (PROTOTYPE | NATIVE_EDITABLE | PRODUCTION_READY), the record
//      must be a NORTH_STAR_COMPOSITION, not a CONCEPT_BOARD;
//   2. evidence-class distinction — concept evidence and high-fidelity
//      composition evidence are different classes and cannot be swapped;
//   3. high-fidelity composition requirements — a NORTH_STAR_COMPOSITION
//      must carry actual target viewports, realistic (non-placeholder)
//      content volume, final-intended typography, real spacing/component
//      geometry, final-intended imagery, focal hierarchy, section
//      transitions, and responsive intent where relevant (>=2 viewports);
//   4. rendered-evidence boundary — final eligibility requires rendered
//      evidence whose attestation validates against the canonical
//      schemas/render-attestation.schema.json and whose render viewport
//      matches one of the composition's target viewports (rendering itself
//      remains host-bound: the gate never fabricates or re-runs renders);
//   5. reconciliation, not supersession — the medium-strategy contract owns
//      fidelity/fallback semantics, the asset plan owns per-asset decision
//      fields, the reference analysis owns identity vs territory, and the
//      visual concept owns the thesis fields; this layer owns composition
//      evidence only.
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

// ---------- north-star composition policy (deterministic) ----------
const BEYOND_CONCEPT = new Set(['PROTOTYPE', 'NATIVE_EDITABLE', 'PRODUCTION_READY']);
const PLACEHOLDER_LEXICON = /\blorem\b|\bipsum\b|\bplaceholder\b|\bdummy\b|\btbd\b|\bxxx\b|coming soon|sample text|example text|lorem ipsum/i;
const COMPOSITION_TEXT_FIELDS = [
  ['contentVolume', 'note'],
  ['typography', 'specification'],
  ['spacingGeometry', 'specification'],
  ['imagery', 'plan'],
  [null, 'focalHierarchy'],
  [null, 'sectionTransitions']
];

// Returns policy errors; empty array means the record is admissible.
function visualCompErrors(c) {
  const out = [];
  const northStar = c.fidelityIntent === 'NORTH_STAR_COMPOSITION';

  // (1) Evidence class must match the declared fidelity intent: the contract
  // distinguishes concept evidence from high-fidelity composition evidence.
  if (northStar && c.evidenceClass !== 'HIGH_FIDELITY_COMPOSITION') out.push('evidence-class-mismatch');
  if (!northStar && c.evidenceClass !== 'CONCEPT_EVIDENCE') out.push('evidence-class-mismatch');

  // (2) Trigger: a triggering medium strategy beyond CONCEPT cannot be
  // answered with a concept board.
  const trigger = c.mediumStrategySnapshot?.targetFidelity;
  if (BEYOND_CONCEPT.has(trigger) && !northStar) out.push('north-star-required-beyond-concept');

  // Fail-closed evidence for every record, concept or composition.
  if (!Array.isArray(c.evidenceRefs) || c.evidenceRefs.length === 0) out.push('evidence-required');

  if (northStar) {
    // (3a) Actual target viewport(s).
    if (!Array.isArray(c.targetViewports) || c.targetViewports.length === 0) out.push('viewport-required');

    // (3b) Realistic content volume: declared placeholder volume, or the
    // placeholder lexicon anywhere in the composition prose, is blocked —
    // this is the moodboard/poster exclusion made testable.
    if (c.contentVolume) {
      if (c.contentVolume.realContent !== true) out.push('real-content-required');
      if (PLACEHOLDER_LEXICON.test(c.contentVolume.note ?? '')) out.push('placeholder-content-blocked:contentVolume.note');
    } else out.push('content-volume-required');
    for (const [obj, field] of COMPOSITION_TEXT_FIELDS) {
      const v = obj ? c[obj]?.[field] : c[field];
      if (typeof v === 'string' && PLACEHOLDER_LEXICON.test(v)) out.push(`placeholder-content-blocked:${obj ? `${obj}.${field}` : field}`);
    }

    // (3c) Actual or final-intended typography / real spacing & geometry /
    // final-intended imagery — placeholder statuses are promotion paths,
    // never the composition itself.
    if (!c.typography) out.push('typography-required');
    else if (c.typography.status === 'PLACEHOLDER') out.push('typography-placeholder-blocked');
    if (!c.spacingGeometry) out.push('spacing-geometry-required');
    else if (c.spacingGeometry.status === 'PLACEHOLDER') out.push('spacing-geometry-placeholder-blocked');
    if (!c.imagery) out.push('imagery-required');
    else if (c.imagery.status === 'PLACEHOLDER') out.push('imagery-placeholder-blocked');

    // (3d) Focal hierarchy and section transitions.
    if (!c.focalHierarchy) out.push('focal-hierarchy-required');
    if (!c.sectionTransitions) out.push('section-transitions-required');

    // (3e) Responsive intent where relevant: more than one target viewport
    // means the composition must state its responsive intent.
    if ((c.targetViewports?.length ?? 0) > 1 && !c.responsiveIntent) out.push('responsive-intent-required');

    // (4) Rendered-evidence boundary: final eligibility requires rendered
    // evidence bound to the render-attestation machinery.
    if (c.compositionEligibility === 'FINAL_ELIGIBLE') {
      if (!Array.isArray(c.renderedEvidence) || c.renderedEvidence.length === 0) {
        out.push('rendered-evidence-required');
      } else {
        const viewports = c.targetViewports ?? [];
        for (const re of c.renderedEvidence) {
          const att = re.attestation;
          const attErrors = att ? validateSchema(att, attestationSchema) : ['missing'];
          for (const e of attErrors) out.push(`rendered-evidence:attestation-invalid:${re.id}:${e}`);
          if (att && att.renderedSha256 !== re.renderedSha256) {
            out.push(`rendered-evidence:sha-mismatch:${re.id}`);
          }
          if (att && viewports.length > 0 && !viewports.some(v => v.width === att.viewport?.width && v.height === att.viewport?.height)) {
            out.push(`rendered-evidence:viewport-mismatch:${re.id}`);
          }
        }
      }
    }
  }
  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/visual-comp.schema.json',
  'schemas/render-attestation.schema.json',
  'creative/north-star-composition.md',
  'evals/fixtures/visual-comp/valid.north-star.json',
  'evals/fixtures/visual-comp/valid.concept-board.json',
  'evals/fixtures/visual-comp/concept-claim-beyond-concept.json',
  'evals/fixtures/visual-comp/placeholder-content.json',
  'evals/fixtures/visual-comp/no-viewports.json',
  'evals/fixtures/visual-comp/final-claim-without-render.json',
  'evals/fixtures/visual-comp/no-evidence.json',
  'evals/fixtures/visual-comp/forged-render-attestation.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/visual-comp.schema.json');
const attestationSchema = readJson('schemas/render-attestation.schema.json');
const mediumSchema = readJson('schemas/medium-strategy.schema.json');
const assetPlanSchema = readJson('schemas/asset-plan.schema.json');
const refAnalysis = readJson('schemas/reference-analysis.schema.json');
const conceptSchema = readJson('schemas/visual-concept.schema.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');

need(skill.includes('schemas/visual-comp.schema.json'), 'skill:schema-reference');
need(skill.includes('creative/north-star-composition.md'), 'skill:guidance-reference');
need(/north-?star composition/i.test(skill), 'skill:routing-term');
need(arch.includes('## 19.8 North-Star composition'), 'architecture:visual-comp-section');
need(arch.includes('schemas/visual-comp.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['visual-comp']), 'isolation-manifest:visual-comp-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');
need(read('scripts/validate-schemas.mjs').includes("'schemas/visual-comp.schema.json'"), 'presence-list:visual-comp');

// ---------- reconciliation / separation asserts ----------
// Medium strategy owns fidelity + fallback semantics; the snapshot here is a
// reference, not a re-ownership.
for (const k of ['targetFidelity', 'minimumFidelity', 'fallback', 'deliverableEligibility']) {
  need(mediumSchema.required?.includes(k), `medium-strategy:must-retain:${k}`);
  need(!(k in (schema.properties ?? {})), `visual-comp:must-not-own-medium-strategy-field:${k}`);
}
// Asset plan owns per-asset decision fields.
for (const k of ['assets', 'imageNative']) need(assetPlanSchema.required?.includes(k), `asset-plan:must-retain:${k}`);
for (const k of ['assets', 'assetKind', 'provenance', 'generationRequired', 'qualityImpact', 'finalEligibility']) {
  need(!(k in (schema.properties ?? {})), `visual-comp:must-not-own-asset-plan-field:${k}`);
}
// Identity/territory chain intact (PHASE-02), thesis chain intact (PHASE-01).
need(refAnalysis.required?.includes('creativeTerritory'), 'territory:analysis-must-still-own-territory');
for (const k of ['visualThesis', 'visualMetaphor', 'signatureMoment', 'antiPatterns']) {
  need(conceptSchema.required?.includes(k), `visual-concept:must-retain:${k}`);
  need(!(k in (schema.properties ?? {})), `visual-comp:must-not-duplicate:${k}`);
}
// Render-attestation machinery is intact and actually consumed.
for (const k of ['sourceSha256', 'renderedSha256', 'renderer', 'viewport']) {
  need(attestationSchema.required?.includes(k), `render-attestation:must-retain:${k}`);
}
need(schema.required?.includes('evidenceClass'), 'visual-comp:evidenceClass-required');
need(schema.required?.includes('fidelityIntent'), 'visual-comp:fidelityIntent-required');

// ---------- guidance content ----------
const guidance = read('creative/north-star-composition.md');
for (const term of [
  'schemas/visual-comp.schema.json', 'scripts/validate-visual-comp.mjs',
  'NORTH_STAR_COMPOSITION', 'CONCEPT_BOARD', 'HIGH_FIDELITY_COMPOSITION',
  'CONCEPT_EVIDENCE', 'targetViewports', 'renderedEvidence',
  'schemas/render-attestation.schema.json', 'fail closed',
  'does not replace or overwrite', 'No implementation leakage'
]) need(guidance.includes(term), `guidance:${term}`);
need(!/use\s+figma\s+api|use\s+stitch\s+prompt|write\s+(?:a\s+)?react\s+component|apply\s+(?:this\s+)?tailwind\s+class|build\s+(?:the\s+)?html\s+structure/i.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positives pass; negatives blocked for the RIGHT reason ----------
const fixtures = Object.fromEntries([
  ['validNorthStar', 'evals/fixtures/visual-comp/valid.north-star.json'],
  ['validConcept', 'evals/fixtures/visual-comp/valid.concept-board.json'],
  ['beyondConcept', 'evals/fixtures/visual-comp/concept-claim-beyond-concept.json'],
  ['placeholder', 'evals/fixtures/visual-comp/placeholder-content.json'],
  ['noViewports', 'evals/fixtures/visual-comp/no-viewports.json'],
  ['noRender', 'evals/fixtures/visual-comp/final-claim-without-render.json'],
  ['noEvidence', 'evals/fixtures/visual-comp/no-evidence.json'],
  ['forgedAttestation', 'evals/fixtures/visual-comp/forged-render-attestation.json']
].map(([k, f]) => [k, readJson(f)]));

const positiveControls = [fixtures.validNorthStar, fixtures.validConcept];
for (const [i, c] of positiveControls.entries()) {
  for (const e of validateSchema(c, schema)) errors.push(`positive[${i}]:schema:${e}`);
  for (const e of visualCompErrors(c)) errors.push(`positive[${i}]:policy:${e}`);
}

// All negatives must be structurally schema-valid — every rejection below
// must come from the policy invariants, not from missing fields (no tautology).
const negatives = [
  ['beyondConcept', fixtures.beyondConcept, ['north-star-required-beyond-concept'],
    ['placeholder-content-blocked', 'rendered-evidence-required']],
  ['placeholder', fixtures.placeholder, ['placeholder-content-blocked'],
    ['north-star-required-beyond-concept', 'viewport-required', 'rendered-evidence-required']],
  ['noViewports', fixtures.noViewports, ['viewport-required'],
    ['placeholder-content-blocked', 'north-star-required-beyond-concept']],
  ['noRender', fixtures.noRender, ['rendered-evidence-required'],
    ['placeholder-content-blocked', 'viewport-required', 'evidence-required']],
  ['noEvidence', fixtures.noEvidence, ['evidence-required'],
    ['placeholder-content-blocked', 'rendered-evidence-required', 'viewport-required']],
  ['forgedAttestation', fixtures.forgedAttestation, ['rendered-evidence:'],
    ['rendered-evidence-required', 'placeholder-content-blocked', 'viewport-required']]
];
for (const [name, c, expected, forbidden] of negatives) {
  for (const e of validateSchema(c, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
  const policy = visualCompErrors(c);
  for (const frag of expected) {
    need(policy.some(e => e.startsWith(frag)), `negative-not-blocked:${name}:expected:${frag}:got:${JSON.stringify(policy)}`);
  }
  for (const frag of forbidden) {
    need(!policy.some(e => e.startsWith(frag)), `negative-misfire:${name}:forbidden:${frag}:got:${JSON.stringify(policy)}`);
  }
}

// Detector separation: the same checks that block each negative pass the
// positive records (the contract is the policy, not the grammar).
need(positiveControls.every(c => visualCompErrors(c).length === 0), 'detector:positive-control-failed');

if (errors.length) {
  console.error('VISUAL_COMP_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('VISUAL_COMP_CONTRACT_OK comps=8 negatives=6 failClosed=true renderAttestation=BOUND');
