#!/usr/bin/env node
// Finish + Whole-Page Review contract gate (PHASE-08, upgrade-foundation).
//
// Enforces schemas/whole-page-review.schema.json plus the policy invariants a
// JSON schema alone cannot express:
//   1. three-scale review — component, section, and whole-page quality are
//      recorded separately, every time (no scale may be skipped or merged);
//   2. the whole-page questions are answered — the eight page-level questions
//      of the phase contract (authored identity, focal sequence, intentional
//      rhythm variation, imagery sufficiency, systematic repetition, signature
//      mechanism, world consistency top-to-bottom, composed genericity) must
//      each be answered with a grounded assessment;
//   3. disposition follows from the record — any BLOCKED scale or UNMET check
//      forces BLOCKED, any REFINE scale or CONCERN check forces REFINE, and
//      only an all-PASS/all-MET record may claim FINAL_ELIGIBLE;
//   4. the phase's critical invariant — a page may not be FINAL_ELIGIBLE
//      solely because every section (or component) individually passed: a
//      finish claim requires the WHOLE_PAGE scale itself, not just the local
//      scales below it;
//   5. rendered-evidence boundary — a FINAL_ELIGIBLE claim requires rendered
//      whole-page evidence bound through the canonical render-attestation
//      machinery; a desk-checked page review is never proof of visual quality
//      on its own. The gate never fabricates or re-runs renders (host-bound).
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

// ---------- whole-page review policy (deterministic) ----------
// The three scales of the phase contract; every one is recorded every time.
const SCALES = ['COMPONENT', 'SECTION', 'WHOLE_PAGE'];
// The eight whole-page questions of the phase contract (§13), as canonical ids.
// `composed-genericity` is phrased as an inversion: MET means the page does
// NOT become generic when its sections are viewed together.
const PAGE_QUESTIONS = [
  'authored-visual-identity',
  'focal-sequence',
  'intentional-rhythm-variation',
  'imagery-sufficiency',
  'systematic-repetition',
  'signature-mechanism',
  'world-consistency',
  'composed-genericity'
];
const PLACEHOLDER_LEXICON = /\blorem\b|\bipsum\b|\bplaceholder\b|\bdummy\b|\btbd\b|\bxxx\b|coming soon|sample text|example text|lorem ipsum/i;

// Returns policy errors; empty array means the record is admissible.
function wholePageReviewErrors(r) {
  const out = [];

  // (0) Record-level evidence fail-closed.
  if (!Array.isArray(r.evidenceRefs) || r.evidenceRefs.length === 0) out.push('evidence-required');

  // (1) Three-scale review: component, section, and whole page, separately,
  // every time. No scale may be skipped, duplicated, or merged.
  const scales = Array.isArray(r.scales) ? r.scales : [];
  const seen = new Set();
  for (const s of scales) {
    if (seen.has(s.scale)) { out.push(`scale-duplicate:${s.scale}`); continue; }
    seen.add(s.scale);
  }
  for (const scale of SCALES) {
    if (!seen.has(scale)) { out.push(`scale-required:${scale}`); continue; }
    const s = scales.find(x => x.scale === scale);
    if ((s.note ?? '').trim().length < 10) out.push(`scale-note-required:${scale}`);
    if (!Array.isArray(s.evidenceRefs) || s.evidenceRefs.length === 0) out.push(`scale-evidence-required:${scale}`);
    if (PLACEHOLDER_LEXICON.test(s.note ?? '')) out.push(`scale-placeholder-blocked:${scale}`);
  }

  // (2) The eight whole-page questions are answered, each with a grounded
  // assessment (evidence for the record, a real note — never filler).
  const checks = Array.isArray(r.wholePageChecks) ? r.wholePageChecks : [];
  const answered = new Set();
  for (const c of checks) {
    if (answered.has(c.question)) { out.push(`whole-page-question-duplicate:${c.question}`); continue; }
    answered.add(c.question);
  }
  for (const q of PAGE_QUESTIONS) {
    if (!answered.has(q)) { out.push(`whole-page-question-required:${q}`); continue; }
    const c = checks.find(x => x.question === q);
    if ((c.note ?? '').trim().length < 10) out.push(`whole-page-note-required:${q}`);
    if (!Array.isArray(c.evidenceRefs) || c.evidenceRefs.length === 0) out.push(`whole-page-check-evidence-required:${q}`);
    if (PLACEHOLDER_LEXICON.test(c.note ?? '')) out.push(`whole-page-placeholder-blocked:${q}`);
  }

  // (3) Disposition follows from the record: BLOCKED > REFINE > FINAL_ELIGIBLE.
  const blocked = scales.some(s => seen.has(s.scale) && s.status === 'BLOCKED')
    || checks.some(c => answered.has(c.question) && c.assessment === 'UNMET');
  const refine = scales.some(s => seen.has(s.scale) && s.status === 'REFINE')
    || checks.some(c => answered.has(c.question) && c.assessment === 'CONCERN');
  const computed = blocked ? 'BLOCKED' : (refine ? 'REFINE' : 'FINAL_ELIGIBLE');
  if (r.finishDisposition !== computed) {
    out.push(`disposition-mismatch:expected:${computed}:declared:${r.finishDisposition}`);
  }

  // (4) The phase's critical invariant: a page is never FINAL_ELIGIBLE solely
  // because every section/component individually passed — the finish claim
  // itself requires the whole-page scale to have been reviewed.
  if (r.finishDisposition === 'FINAL_ELIGIBLE' && !seen.has('WHOLE_PAGE')) {
    out.push('final-eligible:whole-page-scale-required');
  }

  // (5) Rendered-evidence boundary for finish claims.
  const rendered = Array.isArray(r.renderedEvidence) ? r.renderedEvidence : [];
  if (r.finishDisposition === 'FINAL_ELIGIBLE' && rendered.length === 0) {
    out.push('rendered-evidence-required');
  }
  for (const item of rendered) {
    for (const e of validateSchema(item.attestation, attestationSchema)) {
      out.push(`rendered-evidence:attestation-invalid:${item.id}:${e}`);
    }
    if (item.attestation && item.attestation.renderedSha256 !== item.renderedSha256) {
      out.push(`rendered-evidence:sha-mismatch:${item.id}`);
    }
  }
  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/whole-page-review.schema.json',
  'qa/whole-page-review.md',
  'qa/final-design-package.md',
  'evals/fixtures/whole-page-review/valid.finish-eligible.json',
  'evals/fixtures/whole-page-review/valid.refine-whole-page.json',
  'evals/fixtures/whole-page-review/section-only-finish.json',
  'evals/fixtures/whole-page-review/composed-genericity-claimed-eligible.json',
  'evals/fixtures/whole-page-review/final-claim-without-render.json',
  'evals/fixtures/whole-page-review/forged-render-attestation.json',
  'evals/fixtures/whole-page-review/missing-component-scale.json',
  'evals/fixtures/whole-page-review/unanswered-page-question.json',
  'evals/fixtures/whole-page-review/placeholder-note.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/whole-page-review.schema.json');
const craftSchema = readJson('schemas/craft-review.schema.json');
const bolderSchema = readJson('schemas/bolder-pass.schema.json');
const visualCompSchema = readJson('schemas/visual-comp.schema.json');
const assetPlanSchema = readJson('schemas/asset-plan.schema.json');
const refAnalysis = readJson('schemas/reference-analysis.schema.json');
const attestationSchema = readJson('schemas/render-attestation.schema.json');
const packageSchema = readJson('schemas/design-package.schema.json');
const integrityRegistry = readJson('registries/package-integrity.json');
const antiPatterns = readJson('registries/anti-patterns.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');

need(skill.includes('schemas/whole-page-review.schema.json'), 'skill:schema-reference');
need(skill.includes('qa/whole-page-review.md'), 'skill:guidance-reference');
need(/whole-page review/i.test(skill), 'skill:routing-term');
need(arch.includes('## 26.12 Finish + whole-page review'), 'architecture:whole-page-review-section');
need(arch.includes('schemas/whole-page-review.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['whole-page-review']), 'isolation-manifest:whole-page-review-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');
need(read('scripts/validate-schemas.mjs').includes("'schemas/whole-page-review.schema.json'"), 'presence-list:whole-page-review');

// ---------- reconciliation / separation asserts ----------
// The craft floor owns the per-dimension subject-artifact floor; this record
// owns the page-scale composition review and must not re-own craft dimensions.
need(craftSchema.properties?.craftDisposition !== undefined, 'craft-review:must-retain:craftDisposition');
const CRAFT_DIMENSIONS = ['typography', 'layoutAndRhythm', 'densityAndHierarchy', 'surfacesAndDepth', 'imageryAndAssets', 'motionAndInteraction', 'microCraftAndOpticalAlignment'];
need(!('dimensions' in (schema.properties ?? {})), 'whole-page-review:must-not-own-craft-floor:dimensions');
for (const d of CRAFT_DIMENSIONS) {
  need(d in (craftSchema.properties?.dimensions?.properties ?? {}), `craft-review:must-retain:${d}`);
  need(!(d in (schema.properties ?? {})), `whole-page-review:must-not-own-craft-dimension:${d}`);
}
// The Bolder Pass owns distinctiveness classification; this record must not
// re-own the classification/finding/pass machinery.
need(bolderSchema.properties?.classification !== undefined, 'bolder-pass:must-retain:classification');
for (const k of ['classification', 'classificationNote', 'slopFindings', 'bolderPass']) {
  need(!(k in (schema.properties ?? {})), `whole-page-review:must-not-own-bolder-field:${k}`);
}
// Pattern vocabulary stays owned by the canonical anti-patterns registry
// (extended, never forked); a page review references, it does not define.
const KNOWN_PATTERN_IDS = ['generic-ai-hero', 'component-wall', 'default-dashboard', 'meaningless-gradient', 'default-typography', 'random-motion', 'hairline-overuse', 'placeholder-leak', 'fabricated-proof', 'identical-tile-repeat', 'default-ai-imagery', 'monotone-section-rhythm', 'unearned-eyebrow-hero', 'decorative-data-graphics'];
const registryIds = new Set((antiPatterns.patterns ?? []).map(p => p.id));
for (const id of KNOWN_PATTERN_IDS) need(registryIds.has(id), `anti-patterns:must-retain:${id}`);
need(!('patterns' in (schema.properties ?? {})), 'whole-page-review:must-not-own-pattern-vocabulary');
// Composition/asset ownership intact (PHASE-04/05 chain).
for (const k of ['fidelityIntent', 'evidenceClass']) need(visualCompSchema.required?.includes(k), `visual-comp:must-retain:${k}`);
for (const k of ['fidelityIntent', 'evidenceClass', 'mediumStrategySnapshot']) {
  need(!(k in (schema.properties ?? {})), `whole-page-review:must-not-own-visual-comp-field:${k}`);
}
for (const k of ['assets', 'imageNative']) need(assetPlanSchema.required?.includes(k), `asset-plan:must-retain:${k}`);
for (const k of ['assets', 'assetKind', 'imageNative', 'generationRequired', 'qualityImpact']) {
  need(!(k in (schema.properties ?? {})), `whole-page-review:must-not-own-asset-plan-field:${k}`);
}
// No score worship (master contract §8).
for (const k of ['score', 'overallScore', 'rating', 'numericScore', 'pageScore']) {
  need(!(k in (schema.properties ?? {})), `whole-page-review:must-not-own-score-field:${k}`);
}
// Identity/territory chain intact (PHASE-02).
need(refAnalysis.required?.includes('creativeTerritory'), 'territory:analysis-must-still-own-territory');
// Render-attestation machinery is intact (PHASE-05/06 evidence boundary).
for (const k of ['sourceSha256', 'renderedSha256', 'renderer', 'viewport']) {
  need(attestationSchema.required?.includes(k), `render-attestation:must-retain:${k}`);
}
// CP19 consumption path: the whole-page review feeds final approval through
// the package boundary — the package schema and the required-QA policy stay
// intact, and `qa/final-design-package.md` defines the precondition explicitly.
need(packageSchema.required?.includes('integrity'), 'package:must-retain:integrity');
need(packageSchema.required?.includes('qa'), 'package:must-retain:qa');
need(Array.isArray(integrityRegistry.outputClasses?.PRODUCT_UI?.requiredQa) && integrityRegistry.outputClasses.PRODUCT_UI.requiredQa.length > 0, 'package-integrity:must-retain:requiredQa');
const finalPackageGuidance = read('qa/final-design-package.md');
need(/whole-page review/i.test(finalPackageGuidance), 'final-design-package:whole-page-consumption-path');
need(finalPackageGuidance.includes('schemas/whole-page-review.schema.json'), 'final-design-package:schema-reference');

// ---------- guidance content ----------
const guidance = read('qa/whole-page-review.md');
for (const term of [
  'schemas/whole-page-review.schema.json', 'scripts/validate-whole-page-review.mjs',
  'COMPONENT', 'SECTION', 'WHOLE_PAGE', 'whole page',
  'FINAL_ELIGIBLE', 'finishDisposition',
  'authored-visual-identity', 'focal-sequence', 'intentional-rhythm-variation', 'imagery-sufficiency',
  'systematic-repetition', 'signature-mechanism', 'world-consistency', 'composed-genericity',
  'qa/final-design-package.md', 'qa/craft-floor.md', 'schemas/craft-review.schema.json',
  'render-attestation', 'fail closed', 'every section individually passed',
  'does not replace or overwrite', 'No implementation leakage', 'No score worship'
]) need(guidance.includes(term), `guidance:${term}`);
need(!/use\s+figma\s+api|use\s+stitch\s+prompt|write\s+(?:a\s+)?react\s+component|apply\s+(?:this\s+)?tailwind\s+class|build\s+(?:the\s+)?html\s+structure/i.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positives pass; negatives blocked for the RIGHT reason ----------
const fixtures = Object.fromEntries([
  ['validFinish', 'evals/fixtures/whole-page-review/valid.finish-eligible.json'],
  ['validRefine', 'evals/fixtures/whole-page-review/valid.refine-whole-page.json'],
  ['sectionOnlyFinish', 'evals/fixtures/whole-page-review/section-only-finish.json'],
  ['composedGenericityClaimedEligible', 'evals/fixtures/whole-page-review/composed-genericity-claimed-eligible.json'],
  ['finalClaimWithoutRender', 'evals/fixtures/whole-page-review/final-claim-without-render.json'],
  ['forgedRenderAttestation', 'evals/fixtures/whole-page-review/forged-render-attestation.json'],
  ['missingComponentScale', 'evals/fixtures/whole-page-review/missing-component-scale.json'],
  ['unansweredPageQuestion', 'evals/fixtures/whole-page-review/unanswered-page-question.json'],
  ['placeholderNote', 'evals/fixtures/whole-page-review/placeholder-note.json']
].map(([k, f]) => [k, readJson(f)]));

const positiveControls = [fixtures.validFinish, fixtures.validRefine];
for (const [i, r] of positiveControls.entries()) {
  for (const e of validateSchema(r, schema)) errors.push(`positive[${i}]:schema:${e}`);
  for (const e of wholePageReviewErrors(r)) errors.push(`positive[${i}]:policy:${e}`);
}

// All negatives must be structurally schema-valid — every rejection below
// must come from the policy invariants, not from missing fields (no tautology).
const negatives = [
  ['section-only-finish', fixtures.sectionOnlyFinish, ['scale-required:WHOLE_PAGE', 'final-eligible:whole-page-scale-required', 'whole-page-question-required:'],
    ['disposition-mismatch', 'rendered-evidence', 'scale-required:COMPONENT', 'scale-required:SECTION']],
  ['composed-genericity-claimed-eligible', fixtures.composedGenericityClaimedEligible, ['disposition-mismatch'],
    ['whole-page-question-required', 'scale-required', 'rendered-evidence', 'final-eligible:whole-page-scale-required']],
  ['final-claim-without-render', fixtures.finalClaimWithoutRender, ['rendered-evidence-required'],
    ['disposition-mismatch', 'whole-page-question-required', 'scale-required', 'final-eligible:whole-page-scale-required']],
  ['forged-render-attestation', fixtures.forgedRenderAttestation, ['rendered-evidence:attestation-invalid'],
    ['disposition-mismatch', 'rendered-evidence-required', 'rendered-evidence:sha-mismatch', 'final-eligible:whole-page-scale-required']],
  ['missing-component-scale', fixtures.missingComponentScale, ['scale-required:COMPONENT'],
    ['disposition-mismatch', 'whole-page-question-required', 'scale-required:SECTION', 'scale-required:WHOLE_PAGE']],
  ['unanswered-page-question', fixtures.unansweredPageQuestion, ['whole-page-question-required:signature-mechanism'],
    ['disposition-mismatch', 'scale-required', 'whole-page-question-required:focal-sequence']],
  ['placeholder-note', fixtures.placeholderNote, ['scale-placeholder-blocked:SECTION'],
    ['disposition-mismatch', 'rendered-evidence', 'whole-page-placeholder-blocked', 'scale-evidence-required']]
];
for (const [name, r, expected, forbidden] of negatives) {
  for (const e of validateSchema(r, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
  const policy = wholePageReviewErrors(r);
  for (const frag of expected) {
    need(policy.some(e => e.startsWith(frag)), `negative-not-blocked:${name}:expected:${frag}:got:${JSON.stringify(policy)}`);
  }
  for (const frag of forbidden) {
    need(!policy.some(e => e.startsWith(frag)), `negative-misfire:${name}:forbidden:${frag}:got:${JSON.stringify(policy)}`);
  }
}

// Detector separation: the same checks that block each negative pass the
// positive records (the contract is the policy, not the grammar).
need(positiveControls.every(r => wholePageReviewErrors(r).length === 0), 'detector:positive-control-failed');

if (errors.length) {
  console.error('WHOLE_PAGE_REVIEW_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('WHOLE_PAGE_REVIEW_CONTRACT_OK records=9 negatives=7 failClosed=true scales=3 questions=8 renderAttestation=BOUND');
