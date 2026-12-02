#!/usr/bin/env node
// Responsive Inference contract gate (PHASE-09, upgrade-foundation).
//
// Enforces schemas/responsive-inference.schema.json plus the policy invariants
// a JSON schema alone cannot express:
//   1. mode separation — RECONSTRUCTION (literal coordinate matching is valid,
//      B1) requires a declared reconstruction target; DESIGN_INFERENCE must
//      record the nine transformation-rule categories of the phase contract;
//   2. the phase's critical invariant — a design-inference artifact that
//      simply copies one reference width and scales every coordinate
//      proportionally is flagged and blocked: it is a trace, not inference
//      (deterministic proportional-scale vs structural-transformation
//      detector over the recorded rule statements);
//   3. hypothesis discipline — an inference is a hypothesis until verified
//      against multiple viewport evidence points: any VERIFIED rule requires
//      viewport evidence points at >=2 distinct widths, each grounded;
//   4. evidence boundary — record, rule, viewport-point, and target evidence
//      are fail-closed, and placeholder filler in any statement is blocked.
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

// ---------- responsive-inference policy (deterministic) ----------
// The nine rule categories of the phase contract (§13), as canonical ids.
const RULE_CATEGORIES = [
  'container-behavior',       // container/max-width behavior
  'grid-layout',             // grid/flex relationships
  'type-scale',              // type scale and line-height relationships
  'spacing-scale',           // spacing scale
  'breakpoint-hypotheses',   // breakpoint hypotheses
  'image-behavior',          // image cropping/scaling behavior
  'navigation-transformation', // navigation transformation
  'card-list-transformation',  // card/list transformation
  'mobile-hierarchy'         // mobile hierarchy changes
];
const PLACEHOLDER_LEXICON = /\blorem\b|\bipsum\b|\bplaceholder\b|\bdummy\b|\btbd\b|\bxxx\b|coming soon|sample text|example text|lorem ipsum/i;

// Proportional-scale vocabulary: statements that express the transformation
// as a pure uniform scaling of the reference width/coordinates.
const PROPORTIONAL_SCALE_LEXICON = [
  /\bproportional(?:ly)?\b/i,
  /\buniform(?:ly)?\s+scal/i,
  /\bscal(?:e|ed|ing)\s+by\s+(?:the\s+)?(?:width\s+)?ratio/i,
  /\bscale\s+factor\b/i,
  /\bratio\s+of\s+(?:the\s+)?(?:reference\s+)?width\b/i,
  /\bpercentage\s+of\s+(?:the\s+)?(?:reference|original|desktop)\b/i,
  /\bsame\s+(?:layout|coordinates|geometry)\s+(?:at|across|for)\s+(?:every|all|each)\b/i
];
// Structural-transformation vocabulary: statements that express a real
// responsive transformation (things that change non-linearly between
// viewports: reflow, wrapping, collapse, reordering, navigation switching...).
const STRUCTURAL_TRANSFORM_LEXICON = [
  /\bbreakpoint/i, /\bwrap/i, /\breflow/i, /\bstacks?\b/i, /\bcollapse/i,
  /\bdrawer\b/i, /\bhamburger/i, /\bsingle[- ]column/i, /\b(?:two|three|multi)[ -]column/i,
  /\bmax[- ]?width\b/i, /\bfluid\b/i, /\bclamp\b/i, /\breorder/i, /\bhide[sd]?\b/i,
  /\btransform(?:s|ed)?\b/i, /\bbecomes?\b/i, /\bswitch(?:es)?\s+to\b/i,
  /\bmoves?\s+(?:below|above|under)\b/i, /\btruncat/i, /\bcrop/i, /\bobject[- ]?fit/i,
  /\bmodular\s+scale\b/i, /\bline[- ]?height\b/i,
  /\bdrop(?:s|ped)?\s+(?:the\s+)?(?:sidebar|columns|grid|cards)\b/i,
  /\bfull[- ]?bleed\b/i, /\bhierarch(?:y|ic\w*)\s+(?:changes?|flips?|reorder)/i,
  /\bpriorit(?:y|ies)\s+(?:changes?|reorder|differ)/i
];
const hitsAny = (text, list) => list.some(re => re.test(text));

// Returns policy errors; empty array means the record is admissible.
function responsiveInferenceErrors(r) {
  const out = [];

  // (0) Record-level evidence fail-closed.
  if (!Array.isArray(r.evidenceRefs) || r.evidenceRefs.length === 0) out.push('evidence-required');

  // (0b) Delivery scope. A reference capture's pixel size is evidence of the
  // captured viewport, never the product's maximum size. Multi-screen delivery
  // must declare a viewport matrix (reference anchor + a wider delivery viewport
  // + a mobile viewport) and carry the nine inference rule categories; a fixed
  // reference geometry may not be treated as the delivery maximum.
  const scope = r.deliveryScope;
  if (!['REFERENCE_GEOMETRY_ONLY', 'MULTI_SCREEN'].includes(scope)) out.push('delivery-scope:invalid');
  const needsInference = r.taskMode === 'DESIGN_INFERENCE' || scope === 'MULTI_SCREEN';
  if (scope === 'MULTI_SCREEN') {
    const delivery = Array.isArray(r.deliveryViewports) ? r.deliveryViewports : [];
    if (delivery.length < 2) out.push('multi-screen:delivery-viewports-required');
    else {
      if (!delivery.some(v => Number(v.width) > Number(r.referenceViewport?.width ?? 0))) out.push('multi-screen:must-exceed-reference-width');
      if (!delivery.some(v => Number(v.width) <= 480)) out.push('multi-screen:mobile-viewport-required');
      if (!delivery.some(v => v.role === 'REFERENCE_ANCHOR')) out.push('multi-screen:reference-anchor-required');
    }
  }

  // (1) Mode separation.
  if (r.taskMode === 'RECONSTRUCTION') {
    // Literal coordinate matching (B1) is valid only against a declared
    // reconstruction target — the geometry being reproduced.
    if (!r.reconstructionTarget) out.push('reconstruction:target-required');
    else if (!Array.isArray(r.reconstructionTarget.evidenceRefs) || r.reconstructionTarget.evidenceRefs.length === 0) {
      out.push('reconstruction:evidence-required');
    } else if (PLACEHOLDER_LEXICON.test(r.reconstructionTarget.note ?? '')) {
      out.push('reconstruction:placeholder-blocked');
    }
  }
  if (needsInference) {
    // The nine transformation-rule categories are recorded, exactly once each.
    const rules = Array.isArray(r.inferredRules) ? r.inferredRules : [];
    const seen = new Set();
    for (const rule of rules) {
      if (seen.has(rule.category)) { out.push(`inference:rule-duplicate:${rule.category}`); continue; }
      seen.add(rule.category);
    }
    for (const category of RULE_CATEGORIES) {
      if (!seen.has(category)) out.push(`inference:rule-required:${category}`);
    }
    // Every rule is grounded: evidence cited, statement not filler.
    for (const rule of rules) {
      if (!Array.isArray(rule.evidenceRefs) || rule.evidenceRefs.length === 0) out.push(`inference:rule-evidence-required:${rule.id}`);
      if (PLACEHOLDER_LEXICON.test(rule.statement ?? '')) out.push(`inference:placeholder-blocked:${rule.id}`);
    }
  }

  // (2) The phase's critical invariant: a design-inference artifact that
  // simply copies one reference width and scales every coordinate
  // proportionally is a trace, not inference — flagged and blocked. The
  // detector is deterministic: when the recorded transformation story is
  // pure proportional-scale vocabulary with no structural transformation
  // content anywhere, the record describes a scaled screenshot.
  if (needsInference && Array.isArray(r.inferredRules) && r.inferredRules.length > 0) {
    const statements = r.inferredRules.map(x => x.statement ?? '');
    const proportional = statements.filter(s => hitsAny(s, PROPORTIONAL_SCALE_LEXICON)).length;
    const structural = statements.filter(s => hitsAny(s, STRUCTURAL_TRANSFORM_LEXICON)).length;
    if (proportional > 0 && structural === 0) out.push('inference:proportional-scaling-blocked');
  }

  // (3) Hypothesis discipline: an inference stays a hypothesis until verified
  // against multiple viewport evidence points — VERIFIED requires >=2
  // distinct viewport widths, each grounded.
  const points = Array.isArray(r.viewportEvidencePoints) ? r.viewportEvidencePoints : [];
  for (const p of points) {
    if (!Array.isArray(p.evidenceRefs) || p.evidenceRefs.length === 0) out.push(`viewport-point:evidence-required:${p.id}`);
    if (PLACEHOLDER_LEXICON.test(p.note ?? '')) out.push(`viewport-point:placeholder-blocked:${p.id}`);
  }
  const distinctWidths = new Set(points.map(p => p.width)).size;
  if (needsInference && Array.isArray(r.inferredRules)) {
    for (const rule of r.inferredRules) {
      if (rule.status === 'VERIFIED' && distinctWidths < 2) out.push(`verification:multi-viewport-required:${rule.id}`);
    }
  }

  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/responsive-inference.schema.json',
  'core/responsive-inference.md',
  'evals/fixtures/responsive-inference/valid.design-inference.json',
  'evals/fixtures/responsive-inference/valid.reconstruction.json',
  'evals/fixtures/responsive-inference/proportional-scaling-trace.json',
  'evals/fixtures/responsive-inference/verified-single-viewport.json',
  'evals/fixtures/responsive-inference/missing-rule-category.json',
  'evals/fixtures/responsive-inference/mode-confused-reconstruction.json',
  'evals/fixtures/responsive-inference/multi-screen-without-delivery.json',
  'evals/fixtures/responsive-inference/placeholder-statement.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/responsive-inference.schema.json');
const visualCompSchema = readJson('schemas/visual-comp.schema.json');
const refAnalysis = readJson('schemas/reference-analysis.schema.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
const taskClassification = read('core/task-classification.md');
const responsiveQa = read('qa/responsive.md');

need(skill.includes('schemas/responsive-inference.schema.json'), 'skill:schema-reference');
need(skill.includes('core/responsive-inference.md'), 'skill:guidance-reference');
need(/RECONSTRUCTION/.test(skill) && /DESIGN_INFERENCE/.test(skill), 'skill:routing-term');
need(arch.includes('## 7.2 Task modes: reconstruction vs design inference'), 'architecture:task-mode-section');
need(arch.includes('schemas/responsive-inference.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['responsive-inference']), 'isolation-manifest:responsive-inference-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');
need(read('scripts/validate-schemas.mjs').includes("'schemas/responsive-inference.schema.json'"), 'presence-list:responsive-inference');

// ---------- reconciliation / separation asserts ----------
// Task classification keeps its class vocabulary; the task mode is a separate
// axis, never a replacement for taskClass.
for (const cls of ['TRIVIAL', 'SIMPLE', 'STANDARD', 'COMPLEX', 'EXPLORATORY']) {
  need(taskClassification.includes(cls), `task-classification:must-retain:${cls}`);
}
// qa/responsive.md stays the QA stress checklist it already was (its
// NOT_APPLICABLE scope-marking rule for non-responsive outputs is retained);
// this contract owns task-mode inference semantics, not the QA checklist.
need(responsiveQa.includes('NOT_APPLICABLE'), 'responsive-qa:must-retain:NOT_APPLICABLE');
// The composition record owns responsive *intent* for composition evidence
// (PHASE-05); the inference record must not re-own it.
for (const k of ['fidelityIntent', 'evidenceClass']) need(visualCompSchema.required?.includes(k), `visual-comp:must-retain:${k}`);
need(visualCompSchema.properties?.responsiveIntent !== undefined, 'visual-comp:must-retain:responsiveIntent');
need(!('responsiveIntent' in (schema.properties ?? {})), 'responsive-inference:must-not-own-visual-comp-field:responsiveIntent');
for (const k of ['fidelityIntent', 'evidenceClass', 'mediumStrategySnapshot']) {
  need(!(k in (schema.properties ?? {})), `responsive-inference:must-not-own-visual-comp-field:${k}`);
}
// Identity/territory chain intact (PHASE-02).
need(refAnalysis.required?.includes('creativeTerritory'), 'territory:analysis-must-still-own-territory');
// No score worship (master contract §8).
for (const k of ['score', 'overallScore', 'rating', 'numericScore', 'confidenceScore']) {
  need(!(k in (schema.properties ?? {})), `responsive-inference:must-not-own-score-field:${k}`);
}

// ---------- guidance content ----------
const guidance = read('core/responsive-inference.md');
for (const term of [
  'schemas/responsive-inference.schema.json', 'scripts/validate-responsive-inference.mjs',
  'RECONSTRUCTION', 'DESIGN_INFERENCE',
  'container-behavior', 'grid-layout', 'type-scale', 'spacing-scale', 'breakpoint-hypotheses',
  'image-behavior', 'navigation-transformation', 'card-list-transformation', 'mobile-hierarchy',
  'HYPOTHESIS', 'VERIFIED', 'multiple viewport evidence points', 'proportionally',
  'B1', 'B2', 'qa/responsive.md', 'core/task-classification.md', 'responsiveIntent',
  'fail closed', 'does not replace or overwrite', 'No implementation leakage'
]) need(guidance.includes(term), `guidance:${term}`);
need(/no score/i.test(guidance), 'guidance:no-score');
need(!/use\s+figma\s+api|use\s+stitch\s+prompt|write\s+(?:a\s+)?react\s+component|apply\s+(?:this\s+)?tailwind\s+class|build\s+(?:the\s+)?html\s+structure/i.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positives pass; negatives blocked for the RIGHT reason ----------
const fixtures = Object.fromEntries([
  ['validInference', 'evals/fixtures/responsive-inference/valid.design-inference.json'],
  ['validReconstruction', 'evals/fixtures/responsive-inference/valid.reconstruction.json'],
  ['proportionalScalingTrace', 'evals/fixtures/responsive-inference/proportional-scaling-trace.json'],
  ['verifiedSingleViewport', 'evals/fixtures/responsive-inference/verified-single-viewport.json'],
  ['missingRuleCategory', 'evals/fixtures/responsive-inference/missing-rule-category.json'],
  ['modeConfusedReconstruction', 'evals/fixtures/responsive-inference/mode-confused-reconstruction.json'],
  ['multiScreenWithoutDelivery', 'evals/fixtures/responsive-inference/multi-screen-without-delivery.json'],
  ['placeholderStatement', 'evals/fixtures/responsive-inference/placeholder-statement.json']
].map(([k, f]) => [k, readJson(f)]));

const positiveControls = [fixtures.validInference, fixtures.validReconstruction];
for (const [i, r] of positiveControls.entries()) {
  for (const e of validateSchema(r, schema)) errors.push(`positive[${i}]:schema:${e}`);
  for (const e of responsiveInferenceErrors(r)) errors.push(`positive[${i}]:policy:${e}`);
}

// All negatives must be structurally schema-valid — every rejection below
// must come from the policy invariants, not from missing fields (no tautology).
const negatives = [
  ['proportional-scaling-trace', fixtures.proportionalScalingTrace, ['inference:proportional-scaling-blocked'],
    ['inference:rule-required', 'inference:rule-duplicate', 'verification:multi-viewport-required', 'evidence-required', 'inference:rule-evidence-required', 'viewport-point:evidence-required']],
  ['verified-single-viewport', fixtures.verifiedSingleViewport, ['verification:multi-viewport-required:'],
    ['inference:proportional-scaling-blocked', 'inference:rule-required', 'evidence-required', 'viewport-point:evidence-required']],
  ['missing-rule-category', fixtures.missingRuleCategory, ['inference:rule-required:mobile-hierarchy'],
    ['inference:proportional-scaling-blocked', 'inference:rule-required:container-behavior', 'verification:multi-viewport-required', 'disposition']],
  ['mode-confused-reconstruction', fixtures.modeConfusedReconstruction, ['reconstruction:target-required'],
    ['inference:rule-required', 'inference:proportional-scaling-blocked', 'verification:multi-viewport-required', 'evidence-required']],
  ['multi-screen-without-delivery', fixtures.multiScreenWithoutDelivery, ['multi-screen:delivery-viewports-required', 'inference:rule-required'],
    ['inference:proportional-scaling-blocked', 'reconstruction:target-required', 'evidence-required']],
  ['placeholder-statement', fixtures.placeholderStatement, ['inference:placeholder-blocked:'],
    ['inference:proportional-scaling-blocked', 'inference:rule-required', 'verification:multi-viewport-required', 'inference:rule-evidence-required']]
];
for (const [name, r, expected, forbidden] of negatives) {
  for (const e of validateSchema(r, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
  const policy = responsiveInferenceErrors(r);
  for (const frag of expected) {
    need(policy.some(e => e.startsWith(frag)), `negative-not-blocked:${name}:expected:${frag}:got:${JSON.stringify(policy)}`);
  }
  for (const frag of forbidden) {
    need(!policy.some(e => e.startsWith(frag)), `negative-misfire:${name}:forbidden:${frag}:got:${JSON.stringify(policy)}`);
  }
}

// Detector separation: the same checks that block each negative pass the
// positive records (the contract is the policy, not the grammar).
need(positiveControls.every(r => responsiveInferenceErrors(r).length === 0), 'detector:positive-control-failed');

if (errors.length) {
  console.error('RESPONSIVE_INFERENCE_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('RESPONSIVE_INFERENCE_CONTRACT_OK records=7 negatives=5 failClosed=true categories=9 modes=2 proportionalScaling=BLOCKED');
