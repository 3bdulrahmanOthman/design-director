#!/usr/bin/env node
// Bolder Pass + Anti-Slop contract gate (PHASE-07, upgrade-foundation).
//
// Enforces schemas/bolder-pass.schema.json plus the policy invariants that a
// JSON schema alone cannot express:
//   1. contextual anti-slop, not a style blacklist — detected patterns must use
//      the canonical `registries/anti-patterns.json` vocabulary (the registry is
//      extended, never forked), every finding cites evidence, and a JUSTIFIED
//      disposition requires a real justification: context can legitimize a
//      pattern, so no technique is banned outright;
//   2. classification consistency — SAFE is only admissible when no finding is
//      left UNJUSTIFIED; GENERIC requires at least one recorded finding (a
//      generic-pattern result with nothing recorded is a lie of omission);
//   3. one bounded Bolder Pass — exactly one pass, amplifying 1–2 meaningful
//      axes selected from the Visual World's amplifiable language axes
//      (identity anchors, anti-goals, and the subject itself are never
//      amplifiable — they are constraints), each with a concrete mechanism and
//      evidence, respecting identity anchors, UX/accessibility, and production
//      constraints;
//   4. purposeful amplification, not "make it more dramatic" — an amplification
//      mechanism that is escalation vocabulary without concrete content is
//      blocked (the escalation detector allows intensity words only when they
//      ride on a real mechanism);
//   5. no finish semantics — this record owns distinctiveness only: it carries
//      no finish/eligibility claim, no per-dimension floor, and no score; visual
//      success stays owned by the craft floor, the composition record, and the
//      render-attestation machinery (a Bolder/Anti-Slop declaration is never
//      proof of visual quality on its own).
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

// ---------- bolder pass / anti-slop policy (deterministic) ----------
// Amplifiable axes are the Visual World's language/grammar fields — the world's
// sensory and structural decisions. NOT amplifiable: subjectMatter/worldThesis/
// physicalOrCulturalMetaphor/noveltyIntent (upstream world decisions — changing
// them is REOPEN/refinement territory, not a bounded pass) and identityAnchors/
// antiGoals (constraints the pass must respect, never amplify).
const AMPLIFIABLE_AXES = [
  'materialLanguage', 'spatialGrammar', 'typographicVoice', 'paletteRoles',
  'surfaceBehavior', 'depthModel', 'imageryLanguage', 'diagramLanguage',
  'motionLanguage', 'signatureMechanism'
];
const AXES_BOUND = { min: 1, max: 2 };
const JUSTIFICATION_MIN = 20;
const PLACEHOLDER_LEXICON = /\blorem\b|\bipsum\b|\bplaceholder\b|\bdummy\b|\btbd\b|\bxxx\b|coming soon|sample text|example text|lorem ipsum/i;
const STOPWORDS = new Set(('a an and are as at be by for from has have in into is it its of on or so that the their then these this to up was were will with without so very really more most'.split(' ')));
// Escalation vocabulary: intensity words that mean "louder" without saying how.
// They are allowed only when the mechanism carries concrete content beyond them.
// (No /g flag: this regex is used with .test(), which is stateful under /g.)
const ESCALATION_LEXICON = /\bbold(?:er|est)?\b|\bmore dramatic\b|\bpunch(?:y|ier|iest)\b|\bpop(?:s|ping)?\b|\bwow(?:factor)?\b|\beye[- ]catching\b|\bstands? out\b|\bmake it (?:pop|sing|cool(?:er)?)\b|\bjazz (?:it )?up\b|\bspice (?:it )?up\b|\bsizzle\b|\bjuice (?:it )?up\b/i;

function contentTokens(text) {
  return text
    .replace(new RegExp(ESCALATION_LEXICON.source, 'gi'), ' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter(t => t.length > 2 && !STOPWORDS.has(t));
}

// Returns policy errors; empty array means the record is admissible.
function bolderPassErrors(r, registryIds) {
  const out = [];

  // (0) Record-level evidence fail-closed.
  if (!Array.isArray(r.evidenceRefs) || r.evidenceRefs.length === 0) out.push('evidence-required');
  if (PLACEHOLDER_LEXICON.test(r.classificationNote ?? '')) out.push('placeholder-blocked:classificationNote');

  // (1) Findings use the canonical registry vocabulary and are grounded; a
  // JUSTIFIED disposition is a real contextual argument, not a label.
  const findings = r.slopFindings ?? [];
  for (const f of findings) {
    if (!registryIds.has(f.patternId)) out.push(`slop-finding:unknown-pattern-id:${f.patternId}`);
    if ((f.observation ?? '').trim().length < 10) out.push(`slop-finding:observation-required:${f.patternId}`);
    if (!Array.isArray(f.evidenceRefs) || f.evidenceRefs.length === 0) {
      out.push(`slop-finding:evidence-required:${f.patternId}`);
    }
    if (f.disposition === 'JUSTIFIED' && (f.justification ?? '').trim().length < JUSTIFICATION_MIN) {
      out.push(`slop-finding:justification-required:${f.patternId}`);
    }
    if (PLACEHOLDER_LEXICON.test(f.observation ?? '') || PLACEHOLDER_LEXICON.test(f.justification ?? '')) {
      out.push(`slop-finding:placeholder-blocked:${f.patternId}`);
    }
  }

  // (2) Classification consistency.
  if (r.classification === 'SAFE') {
    for (const f of findings) {
      if (f.disposition === 'UNJUSTIFIED') out.push(`safe-with-unjustified-finding:${f.patternId}`);
    }
  }
  if (r.classification === 'GENERIC' && findings.length === 0) {
    out.push('generic-classification-without-finding');
  }

  // (3) One bounded pass over 1–2 Visual World axes.
  const pass = r.bolderPass ?? {};
  const axes = Array.isArray(pass.axes) ? pass.axes : [];
  if (axes.length < AXES_BOUND.min) out.push('bolder-pass:axes-below-bound');
  if (axes.length > AXES_BOUND.max) out.push('bolder-pass:axes-exceed-bound');
  for (const a of axes) {
    if (!AMPLIFIABLE_AXES.includes(a.axis)) {
      out.push(`bolder-pass:axis-not-amplifiable:${a.axis}`);
      continue;
    }
    if ((a.mechanism ?? '').trim().length < 20) out.push(`bolder-pass:axis-mechanism-required:${a.axis}`);
    if (!Array.isArray(a.evidenceRefs) || a.evidenceRefs.length === 0) out.push(`bolder-pass:axis-evidence-required:${a.axis}`);
    if (PLACEHOLDER_LEXICON.test(a.mechanism ?? '')) out.push(`bolder-pass:placeholder-blocked:${a.axis}`);
    // Purposeful amplification: intensity without a mechanism is not a plan.
    if ((a.mechanism ?? '').trim().length >= 20 && ESCALATION_LEXICON.test(a.mechanism ?? '') && contentTokens(a.mechanism).length < 5) {
      out.push(`bolder-pass:escalation-without-mechanism:${a.axis}`);
    }
  }

  // (4) The pass respects identity anchors, UX/accessibility, production constraints.
  if (!Array.isArray(pass.identityAnchorRefs) || pass.identityAnchorRefs.length === 0) {
    out.push('bolder-pass:identity-anchor-refs-required');
  }
  for (const k of ['uxAccessibilityCheck', 'productionConstraintsCheck']) {
    const c = pass[k];
    if (!c || (c.note ?? '').trim().length < 10 || !Array.isArray(c.evidenceRefs) || c.evidenceRefs.length === 0) {
      out.push(`bolder-pass:constraint-required:${k}`);
    } else if (PLACEHOLDER_LEXICON.test(c.note ?? '')) {
      out.push(`bolder-pass:placeholder-blocked:${k}`);
    }
  }
  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/bolder-pass.schema.json',
  'registries/anti-patterns.json',
  'qa/bolder-pass.md',
  'evals/fixtures/bolder-pass/valid.generic-amplified.json',
  'evals/fixtures/bolder-pass/valid.safe-amplified.json',
  'evals/fixtures/bolder-pass/safe-with-unjustified-finding.json',
  'evals/fixtures/bolder-pass/generic-without-finding.json',
  'evals/fixtures/bolder-pass/unbounded-axes.json',
  'evals/fixtures/bolder-pass/justified-without-justification.json',
  'evals/fixtures/bolder-pass/unknown-pattern-id.json',
  'evals/fixtures/bolder-pass/identity-axis-amplification.json',
  'evals/fixtures/bolder-pass/escalation-without-mechanism.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/bolder-pass.schema.json');
const registry = readJson('registries/anti-patterns.json');
const worldSchema = readJson('schemas/visual-world.schema.json');
const craftSchema = readJson('schemas/craft-review.schema.json');
const visualCompSchema = readJson('schemas/visual-comp.schema.json');
const assetPlanSchema = readJson('schemas/asset-plan.schema.json');
const refAnalysis = readJson('schemas/reference-analysis.schema.json');
const attestationSchema = readJson('schemas/render-attestation.schema.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');

need(skill.includes('schemas/bolder-pass.schema.json'), 'skill:schema-reference');
need(skill.includes('qa/bolder-pass.md'), 'skill:guidance-reference');
need(/bolder pass/i.test(skill), 'skill:routing-term');
need(/anti-slop/i.test(skill), 'skill:routing-term-anti-slop');
need(arch.includes('## 26.11 Anti-slop and the Bolder Pass'), 'architecture:bolder-pass-section');
need(arch.includes('schemas/bolder-pass.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['bolder-pass']), 'isolation-manifest:bolder-pass-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');
need(read('scripts/validate-schemas.mjs').includes("'schemas/bolder-pass.schema.json'"), 'presence-list:bolder-pass');

// ---------- reconciliation / separation asserts ----------
// The anti-patterns registry is extended, never forked: the original pattern
// vocabulary must survive, and records may only reference registry ids.
const ORIGINAL_PATTERN_IDS = ['generic-ai-hero', 'component-wall', 'default-dashboard', 'meaningless-gradient', 'default-typography', 'random-motion', 'hairline-overuse', 'placeholder-leak', 'fabricated-proof'];
const registryIds = new Set((registry.patterns ?? []).map(p => p.id));
for (const id of ORIGINAL_PATTERN_IDS) need(registryIds.has(id), `anti-patterns:must-retain:${id}`);
for (const p of registry.patterns ?? []) {
  need(typeof p.signal === 'string' && p.signal.length > 0, `anti-patterns:must-retain-shape:${p.id}:signal`);
  need(['critical', 'major', 'minor'].includes(p.severity), `anti-patterns:must-retain-shape:${p.id}:severity`);
}
// No private pattern vocabulary in the record: findings reference, they do not define.
need(!('patterns' in (schema.properties ?? {})), 'bolder-pass:must-not-own-pattern-vocabulary');
// The world owns its axes: every amplifiable axis must exist in the Visual World
// schema, and the world's field set must stay intact (axis-source supersession probe).
for (const axis of AMPLIFIABLE_AXES) {
  need(axis in (worldSchema.properties ?? {}), `visual-world:must-retain:${axis}`);
  need(!(axis in (schema.properties ?? {})), `bolder-pass:must-not-own-world-axis:${axis}`);
}
for (const k of ['worldThesis', 'subjectMatter', 'identityAnchors', 'antiGoals']) {
  need(k in (worldSchema.properties ?? {}), `visual-world:must-retain:${k}`);
}
need(!('identityAnchors' in (schema.properties ?? {})), 'bolder-pass:must-not-own-identity-field:identityAnchors');
// The craft floor owns finish semantics and the per-dimension floor; this record
// owns distinctiveness only and carries no finish/eligibility claim.
need(craftSchema.properties?.craftDisposition !== undefined, 'craft-review:must-retain:craftDisposition');
for (const k of ['craftDisposition', 'dimensions', 'compositionEligibility', 'finalEligibility', 'finalDeliverableEligible']) {
  need(!(k in (schema.properties ?? {})), `bolder-pass:must-not-own-finish-field:${k}`);
}
// Composition/asset ownership intact (PHASE-05/04 chain).
for (const k of ['fidelityIntent', 'evidenceClass']) need(visualCompSchema.required?.includes(k), `visual-comp:must-retain:${k}`);
for (const k of ['assets', 'imageNative']) need(assetPlanSchema.required?.includes(k), `asset-plan:must-retain:${k}`);
for (const k of ['assets', 'assetKind', 'imageNative', 'generationRequired', 'qualityImpact']) {
  need(!(k in (schema.properties ?? {})), `bolder-pass:must-not-own-asset-plan-field:${k}`);
}
// No score worship (master contract §8).
for (const k of ['score', 'overallScore', 'rating', 'numericScore', 'slopScore']) {
  need(!(k in (schema.properties ?? {})), `bolder-pass:must-not-own-score-field:${k}`);
}
// Identity/territory chain intact (PHASE-02).
need(refAnalysis.required?.includes('creativeTerritory'), 'territory:analysis-must-still-own-territory');
// Render-attestation machinery is intact (PHASE-05/06 evidence boundary).
for (const k of ['sourceSha256', 'renderedSha256', 'renderer', 'viewport']) {
  need(attestationSchema.required?.includes(k), `render-attestation:must-retain:${k}`);
}

// ---------- guidance content ----------
const guidance = read('qa/bolder-pass.md');
for (const term of [
  'schemas/bolder-pass.schema.json', 'scripts/validate-bolder-pass.mjs',
  'SAFE', 'GENERIC', 'FORGETTABLE', 'Bolder Pass', 'anti-slop',
  'registries/anti-patterns.json', 'qa/anti-patterns.md',
  'creative/visual-world.md', 'schemas/visual-world.schema.json',
  'identity anchors', 'fail closed', '1–2',
  'does not replace or overwrite', 'No implementation leakage', 'No score worship'
]) need(guidance.includes(term), `guidance:${term}`);
need(!/use\s+figma\s+api|use\s+stitch\s+prompt|write\s+(?:a\s+)?react\s+component|apply\s+(?:this\s+)?tailwind\s+class|build\s+(?:the\s+)?html\s+structure/i.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positives pass; negatives blocked for the RIGHT reason ----------
const fixtures = Object.fromEntries([
  ['validGeneric', 'evals/fixtures/bolder-pass/valid.generic-amplified.json'],
  ['validSafe', 'evals/fixtures/bolder-pass/valid.safe-amplified.json'],
  ['safeWithUnjustified', 'evals/fixtures/bolder-pass/safe-with-unjustified-finding.json'],
  ['genericWithoutFinding', 'evals/fixtures/bolder-pass/generic-without-finding.json'],
  ['unboundedAxes', 'evals/fixtures/bolder-pass/unbounded-axes.json'],
  ['justifiedWithoutJustification', 'evals/fixtures/bolder-pass/justified-without-justification.json'],
  ['unknownPatternId', 'evals/fixtures/bolder-pass/unknown-pattern-id.json'],
  ['identityAxisAmplification', 'evals/fixtures/bolder-pass/identity-axis-amplification.json'],
  ['escalationWithoutMechanism', 'evals/fixtures/bolder-pass/escalation-without-mechanism.json']
].map(([k, f]) => [k, readJson(f)]));

const positiveControls = [fixtures.validGeneric, fixtures.validSafe];
for (const [i, r] of positiveControls.entries()) {
  for (const e of validateSchema(r, schema)) errors.push(`positive[${i}]:schema:${e}`);
  for (const e of bolderPassErrors(r, registryIds)) errors.push(`positive[${i}]:policy:${e}`);
}

// All negatives must be structurally schema-valid — every rejection below
// must come from the policy invariants, not from missing fields (no tautology).
const negatives = [
  ['safe-with-unjustified-finding', fixtures.safeWithUnjustified, ['safe-with-unjustified-finding:'],
    ['slop-finding:evidence-required', 'slop-finding:unknown-pattern-id', 'generic-classification-without-finding', 'bolder-pass:']],
  ['generic-without-finding', fixtures.genericWithoutFinding, ['generic-classification-without-finding'],
    ['safe-with-unjustified-finding', 'slop-finding:', 'bolder-pass:axes-']],
  ['unbounded-axes', fixtures.unboundedAxes, ['bolder-pass:axes-exceed-bound'],
    ['bolder-pass:axis-not-amplifiable', 'bolder-pass:escalation-without-mechanism', 'bolder-pass:axes-below-bound', 'bolder-pass:axis-evidence-required']],
  ['justified-without-justification', fixtures.justifiedWithoutJustification, ['slop-finding:justification-required:'],
    ['safe-with-unjustified-finding', 'slop-finding:unknown-pattern-id', 'slop-finding:evidence-required', 'generic-classification-without-finding']],
  ['unknown-pattern-id', fixtures.unknownPatternId, ['slop-finding:unknown-pattern-id:'],
    ['safe-with-unjustified-finding', 'generic-classification-without-finding', 'slop-finding:evidence-required', 'slop-finding:justification-required']],
  ['identity-axis-amplification', fixtures.identityAxisAmplification, ['bolder-pass:axis-not-amplifiable:identityAnchors'],
    ['bolder-pass:axes-exceed-bound', 'bolder-pass:axes-below-bound', 'bolder-pass:escalation-without-mechanism']],
  ['escalation-without-mechanism', fixtures.escalationWithoutMechanism, ['bolder-pass:escalation-without-mechanism:'],
    ['bolder-pass:axes-exceed-bound', 'bolder-pass:axis-not-amplifiable', 'bolder-pass:axis-evidence-required', 'safe-with-unjustified-finding']]
];
for (const [name, r, expected, forbidden] of negatives) {
  for (const e of validateSchema(r, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
  const policy = bolderPassErrors(r, registryIds);
  for (const frag of expected) {
    need(policy.some(e => e.startsWith(frag)), `negative-not-blocked:${name}:expected:${frag}:got:${JSON.stringify(policy)}`);
  }
  for (const frag of forbidden) {
    need(!policy.some(e => e.startsWith(frag)), `negative-misfire:${name}:forbidden:${frag}:got:${JSON.stringify(policy)}`);
  }
}

// Detector separation: the same checks that block each negative pass the
// positive records (the contract is the policy, not the grammar).
need(positiveControls.every(r => bolderPassErrors(r, registryIds).length === 0), 'detector:positive-control-failed');

if (errors.length) {
  console.error('BOLDER_PASS_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('BOLDER_PASS_CONTRACT_OK records=9 negatives=7 failClosed=true registry=EXTENDED_NOT_FORKED axes=BOUND_1_2');
