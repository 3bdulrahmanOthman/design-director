#!/usr/bin/env node
// Asset Ambition contract gate (PHASE-04, upgrade-foundation).
//
// Enforces schemas/asset-plan.schema.json plus the policy invariants that a
// JSON schema alone cannot express:
//   1. role/importance vs mere presence — an image-native direction whose
//      asset list carries no MATERIAL asset is a vacuous plan and is BLOCKED;
//   2. no silent degradation — a MATERIAL asset whose required generation is
//      unavailable can never be FINAL_ELIGIBLE through a fallback, and a
//      generic substitute is blocked outright (master contract §7:
//      IMAGE_NATIVE direction + no image generation != generic gradient);
//   3. decision-path enforcement — an image-native direction with unmet
//      generation must record one of the three contract resolutions
//      (escalate capability / pivot direction / stop as not-final-eligible);
//   4. evidence boundary — material assets, image-native plans, and
//      resolutions without evidence fail closed;
//   5. reconciliation, not supersession — the asset-manifest lifecycle
//      contract (REFERENCE|PLACEHOLDER|EXTERNAL|GENERATED|PRODUCTION) stays
//      owned by schemas/asset-manifest.schema.json; the asset plan owns the
//      source-class/decision layer only.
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

// ---------- asset-ambition policy (deterministic) ----------
const UNSHIPPABLE_KINDS = new Set(['REFERENCE', 'PLACEHOLDER']);

// Returns policy errors; empty array means the plan is admissible.
function assetPlanErrors(plan, knownCapabilities) {
  const out = [];
  const unmet = a => a.generationRequired === true && a.generationAvailable === false;
  const materialAssets = plan.assets.filter(a => a.importance === 'MATERIAL');
  const unmetMaterial = materialAssets.filter(unmet);
  const unmetAny = plan.assets.filter(unmet);

  // (1) Image-native claims must name real capabilities (capability ids, never providers).
  if (plan.imageNative === true) {
    if (!Array.isArray(plan.requiredImageCapabilities) || plan.requiredImageCapabilities.length === 0) {
      out.push('image-native-capabilities-required');
    } else {
      for (const c of plan.requiredImageCapabilities) {
        if (!knownCapabilities.has(c)) out.push(`capability-unknown:${c}`);
      }
    }
    // (2) Presence is not importance: an image-native plan whose assets are
    // all supporting/cosmetic has no material asset requirement at all.
    if (materialAssets.length === 0) out.push('image-native-without-material-asset');
    if (!Array.isArray(plan.evidenceRefs) || plan.evidenceRefs.length === 0) out.push('plan-evidence-required');
  }

  // (3) Unmet generation on a MATERIAL asset forces the decision path.
  if (unmetMaterial.length > 0) {
    if (!plan.resolution) out.push('resolution-required');
    else {
      if (!Array.isArray(plan.resolution.evidenceRefs) || plan.resolution.evidenceRefs.length === 0) out.push('resolution-evidence-required');
    }
  } else if (plan.resolution) {
    out.push('resolution-unjustified');
  }

  // (4) Per-asset rules.
  for (const a of plan.assets) {
    if (unmet(a) && a.importance === 'MATERIAL') {
      // A generic (or procedural-dressed) substitute is never the quality
      // class an image-native material asset requires — blocked outright,
      // regardless of bookkeeping elsewhere in the plan.
      if (a.fallback && a.fallback.kind === 'GENERIC_SUBSTITUTE') out.push('generic-substitute-blocked');
      // No fallback preserves the generation quality class while the
      // capability is unavailable: the slot is not final-eligible.
      if (a.finalEligibility === 'FINAL_ELIGIBLE') out.push('unmet-generation-not-final-eligible');
    }
    // Any importance: a high-impact degradation cannot silently ship as final.
    if (unmet(a) && (a.qualityImpact === 'HIGH' || a.qualityImpact === 'UNKNOWN') && a.finalEligibility === 'FINAL_ELIGIBLE') {
      out.push('high-impact-degradation-final-eligible');
    }
    // Role/importance carries the decision: material assets need evidence.
    if (a.importance === 'MATERIAL' && (!Array.isArray(a.evidenceRefs) || a.evidenceRefs.length === 0)) {
      out.push('evidence-required');
    }
    // Reconciliation with the manifest lifecycle: reference/placeholder kinds
    // are promotion paths, never final claims.
    if (UNSHIPPABLE_KINDS.has(a.assetKind) && a.finalEligibility === 'FINAL_ELIGIBLE') {
      out.push('non-shippable-kind-final-eligible');
    }
  }
  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/asset-plan.schema.json',
  'schemas/asset-manifest.schema.json',
  'creative/assets.md',
  'evals/fixtures/asset-plan/valid.json',
  'evals/fixtures/asset-plan/silent-generic-substitute.json',
  'evals/fixtures/asset-plan/silent-final-eligible.json',
  'evals/fixtures/asset-plan/missing-resolution.json',
  'evals/fixtures/asset-plan/no-evidence.json',
  'evals/fixtures/asset-plan/presence-without-material.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/asset-plan.schema.json');
const manifestSchema = readJson('schemas/asset-manifest.schema.json');
const capRegistry = readJson('registries/capabilities.json').capabilities;
const knownCapabilities = new Set(Object.keys(capRegistry));
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');

need(skill.includes('schemas/asset-plan.schema.json'), 'skill:schema-reference');
need(skill.toLowerCase().includes('asset plan'), 'skill:routing-term');
need(arch.includes('## 23.3 Asset plan'), 'architecture:asset-plan-section');
need(arch.includes('schemas/asset-plan.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['asset-plan']), 'isolation-manifest:asset-plan-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');

// ---------- reconciliation, not supersession ----------
const manifestStatusEnum = manifestSchema.properties?.assets?.items?.properties?.status?.enum;
need(JSON.stringify(manifestStatusEnum) === JSON.stringify(['REFERENCE', 'PLACEHOLDER', 'EXTERNAL', 'GENERATED', 'PRODUCTION']), 'asset-manifest:must-retain:status-enum');
for (const k of ['id', 'role', 'status', 'provenance', 'temporary', 'productionReady']) {
  need(manifestSchema.properties?.assets?.items?.required?.includes(k), `asset-manifest:must-retain:${k}`);
}
// The asset plan owns the source-class/decision layer; the manifest owns the
// lifecycle/promotion layer. Neither may absorb the other's fields.
for (const k of ['status', 'productionReady', 'temporary', 'finalPath', 'placeholderPath']) {
  need(!(k in (schema.properties?.assets?.items?.properties ?? {})), `asset-plan:must-not-own-manifest-field:${k}`);
}
for (const k of ['creativeTerritory', 'identityAnchors', 'keep', 'develop', 'reject', 'invent']) {
  need(!(k in (schema.properties?.assets?.items?.properties ?? {})) && !(k in (schema.properties ?? {})), `asset-plan:must-not-own-identity-field:${k}`);
}
// PHASE-02 ownership contract stays intact.
const refAnalysis = readJson('schemas/reference-analysis.schema.json');
need(refAnalysis.required?.includes('creativeTerritory'), 'territory:analysis-must-still-own-territory');
// PHASE-01 visual-world surface stays intact.
need(fs.existsSync(path.join(root, 'schemas/visual-world.schema.json')), 'visual-world:must-still-exist');

// Phase fields must actually be carried by every asset (schema-level).
for (const k of ['role', 'type', 'importance', 'assetKind', 'provenance', 'generationRequired', 'generationAvailable', 'fallback', 'qualityImpact', 'finalEligibility']) {
  need(schema.properties?.assets?.items?.required?.includes(k), `asset-plan:asset-must-carry:${k}`);
}
need(JSON.stringify(schema.properties?.assets?.items?.properties?.assetKind?.enum) === JSON.stringify(['REAL', 'GENERATED', 'EXTRACTED', 'REFERENCE', 'PLACEHOLDER', 'PROCEDURAL']), 'asset-plan:must-retain:asset-kind-enum');

// validate-schemas presence list must know the new schema.
need(read('scripts/validate-schemas.mjs').includes("'schemas/asset-plan.schema.json'"), 'presence-list:asset-plan');

// ---------- guidance content ----------
const guidance = read('creative/assets.md');
for (const term of [
  'schemas/asset-plan.schema.json', 'scripts/validate-asset-ambition.mjs', 'assetKind',
  'MATERIAL', 'finalEligibility', 'generationRequired', 'generationAvailable',
  'REAL | GENERATED | EXTRACTED | REFERENCE | PLACEHOLDER | PROCEDURAL',
  'generic substitute', 'fail closed'
]) need(guidance.includes(term), `guidance:${term}`);
need(!/use\s+figma\s+api|use\s+stitch\s+prompt|write\s+(?:a\s+)?react\s+component|apply\s+(?:this\s+)?tailwind\s+class|build\s+(?:the\s+)?html\s+structure/i.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positive passes; negatives blocked for the RIGHT reason ----------
const valid = readJson('evals/fixtures/asset-plan/valid.json');
const silentGeneric = readJson('evals/fixtures/asset-plan/silent-generic-substitute.json');
const silentFinal = readJson('evals/fixtures/asset-plan/silent-final-eligible.json');
const missingResolution = readJson('evals/fixtures/asset-plan/missing-resolution.json');
const noEvidence = readJson('evals/fixtures/asset-plan/no-evidence.json');
const presenceWithoutMaterial = readJson('evals/fixtures/asset-plan/presence-without-material.json');

const validSchemaErrors = validateSchema(valid, schema);
for (const e of validSchemaErrors) errors.push(`valid:schema:${e}`);
const validPolicyErrors = assetPlanErrors(valid, knownCapabilities);
for (const e of validPolicyErrors) errors.push(`valid:policy:${e}`);

// Every negative must be structurally schema-valid — the rejection below must
// come from the policy invariants, not from missing fields (no tautology).
for (const [name, fx] of [['silent-generic-substitute', silentGeneric], ['silent-final-eligible', silentFinal], ['missing-resolution', missingResolution], ['no-evidence', noEvidence], ['presence-without-material', presenceWithoutMaterial]]) {
  for (const e of validateSchema(fx, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
}

const genericPolicy = assetPlanErrors(silentGeneric, knownCapabilities);
need(genericPolicy.includes('generic-substitute-blocked'), `negative-not-blocked:silent-generic-substitute:${JSON.stringify(genericPolicy)}`);
need(!genericPolicy.some(e => e === 'unmet-generation-not-final-eligible' || e === 'resolution-required' || e === 'evidence-required'), 'negative-misfire:silent-generic-substitute');

const finalPolicy = assetPlanErrors(silentFinal, knownCapabilities);
need(finalPolicy.includes('unmet-generation-not-final-eligible'), `negative-not-blocked:silent-final-eligible:${JSON.stringify(finalPolicy)}`);
need(!finalPolicy.some(e => e === 'generic-substitute-blocked' || e === 'resolution-required' || e === 'high-impact-degradation-final-eligible'), 'negative-misfire:silent-final-eligible');

const resolutionPolicy = assetPlanErrors(missingResolution, knownCapabilities);
need(resolutionPolicy.includes('resolution-required'), `negative-not-blocked:missing-resolution:${JSON.stringify(resolutionPolicy)}`);
need(!resolutionPolicy.some(e => e === 'generic-substitute-blocked' || e === 'unmet-generation-not-final-eligible' || e === 'evidence-required'), 'negative-misfire:missing-resolution');

const evidencePolicy = assetPlanErrors(noEvidence, knownCapabilities);
need(evidencePolicy.includes('evidence-required'), `negative-not-blocked:no-evidence:${JSON.stringify(evidencePolicy)}`);
need(!evidencePolicy.some(e => e === 'resolution-required' || e === 'unmet-generation-not-final-eligible' || e === 'generic-substitute-blocked' || e === 'resolution-evidence-required'), 'negative-misfire:no-evidence');

const presencePolicy = assetPlanErrors(presenceWithoutMaterial, knownCapabilities);
need(presencePolicy.includes('image-native-without-material-asset'), `negative-not-blocked:presence-without-material:${JSON.stringify(presencePolicy)}`);
need(!presencePolicy.some(e => e === 'plan-evidence-required' || e === 'resolution-required' || e === 'evidence-required'), 'negative-misfire:presence-without-material');

// The detector must actually separate: the admissible plan passes the exact
// same checks that block each negative.
need(validPolicyErrors.length === 0, `detector:positive-control:${JSON.stringify(validPolicyErrors)}`);

if (errors.length) {
  console.error('ASSET_AMBITION_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('ASSET_AMBITION_CONTRACT_OK plans=6 assets=10 negatives=5 failClosed=true');
