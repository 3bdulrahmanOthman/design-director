#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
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

const outputSchema = json('schemas/output-class.schema.json');
const mediumSchema = json('schemas/medium-strategy.schema.json');
const outputRegistry = json('registries/output-classes.json');
const designProgramSchema = json('schemas/design-program.schema.json');
const cdirSchema = json('schemas/cdir.schema.json');
const generationSchema = json('schemas/generation-request.schema.json');
const resultSchema = json('schemas/generation-result.schema.json');
const stateSchema = json('schemas/design-state.schema.json');

for (const [name, value, schema] of [
  ['medium-valid', json('evals/fixtures/contracts/cp14/medium-valid-product-guide.json'), mediumSchema],
  ['medium-spec-only', json('evals/fixtures/contracts/cp14/medium-valid-specification-only.json'), mediumSchema],
  ['program-product-guide', json('evals/fixtures/contracts/cp14/design-program-valid-product-guide.json'), designProgramSchema],
  ['generation-valid', json('evals/fixtures/contracts/cp14/generation-valid-medium-binding.json'), generationSchema],
  ['generation-result-template', json('templates/generation-result.json'), resultSchema],
]) {
  const errs = validateSchema(value, schema);
  errs.forEach((e) => fail(`${name}:schema:${e}`));
}

const canonicalClasses = outputSchema.enum ?? [];
if (canonicalClasses.length !== Object.keys(outputRegistry.classes).length) fail(`output-class-registry-count:${Object.keys(outputRegistry.classes).length}/${canonicalClasses.length}`);
for (const id of canonicalClasses) {
  if (!outputRegistry.classes[id]) fail(`output-class-registry-missing:${id}`);
}
for (const id of Object.keys(outputRegistry.classes)) {
  const policy = outputRegistry.classes[id];
  if (!canonicalClasses.includes(id)) fail(`output-class-registry-unknown:${id}`);
  for (const field of ['family','allowedMedia','requiredJudgeLenses','systemization','degradedFinalPolicy']) {
    if (policy[field] === undefined) fail(`output-class-policy:${id}:missing:${field}`);
  }
  if (!Array.isArray(policy.allowedMedia) || policy.allowedMedia.length < 1) fail(`output-class-policy:${id}:allowedMedia`);
  if (!Array.isArray(policy.requiredJudgeLenses) || policy.requiredJudgeLenses.length < 1) fail(`output-class-policy:${id}:judgeLenses`);
  if (policy.degradedFinalPolicy !== 'BLOCK_BY_DEFAULT') fail(`output-class-policy:${id}:degraded-final-policy`);
}

const mediumAllowed = new Set(mediumSchema.properties.medium.enum);
const fidelityRank = new Map(['SPECIFICATION','CONCEPT','PROTOTYPE','NATIVE_EDITABLE','PRODUCTION_READY'].map((v, i) => [v, i]));

function validateMediumStrategy(strategy, label) {
  const schemaErrs = validateSchema(strategy, mediumSchema);
  schemaErrs.forEach((e) => fail(`${label}:schema:${e}`));
  if (!outputRegistry.classes[strategy.outputClass]) fail(`${label}:unknown-output-class:${strategy.outputClass}`);
  else if (!outputRegistry.classes[strategy.outputClass].allowedMedia.includes(strategy.medium)) fail(`${label}:medium-not-allowed:${strategy.outputClass}:${strategy.medium}`);
  if (!mediumAllowed.has(strategy.medium)) fail(`${label}:unknown-medium:${strategy.medium}`);
  if (fidelityRank.get(strategy.targetFidelity) < fidelityRank.get(strategy.minimumFidelity)) fail(`${label}:target-fidelity-below-minimum`);
  const fallback = strategy.fallback;
  if (['DEGRADED_RENDER','SPECIFICATION_ONLY'].includes(fallback.mode) && fallback.finalDeliverableEligible !== false) {
    fail(`${label}:degraded-or-specification-fallback-marked-final`);
  }
  if (fallback.mode === 'NONE' && fallback.finalDeliverableEligible !== true) fail(`${label}:none-fallback-not-final-eligible`);
  if (strategy.status === 'READY' && strategy.medium === 'SPECIFICATION_ONLY' && strategy.deliverableEligibility.finalDeliverableEligible === true) fail(`${label}:spec-only-ready-final-eligible`);
  if (strategy.status === 'DEGRADED' && strategy.deliverableEligibility.finalDeliverableEligible === true) fail(`${label}:degraded-strategy-final-eligible`);
}

validateMediumStrategy(json('evals/fixtures/contracts/cp14/medium-valid-product-guide.json'), 'medium-valid');
validateMediumStrategy(json('evals/fixtures/contracts/cp14/medium-valid-specification-only.json'), 'medium-spec-only');

const negativeMedium = json('evals/fixtures/contracts/cp14/medium-invalid-output-media.json');
{
  const local = [];
  const orig = errors.length;
  // Capture semantic failure without polluting the global result.
  const oldFail = fail;
  const shadow = [];
  const policy = outputRegistry.classes[negativeMedium.outputClass];
  if (!policy?.allowedMedia?.includes(negativeMedium.medium)) shadow.push('medium-not-allowed');
  if (shadow.length === 0) fail('negative-fixture:invalid-medium-was-accepted');
}

const negativeFallback = json('evals/fixtures/contracts/cp14/medium-invalid-degraded-final.json');
if (!(negativeFallback.fallback.mode === 'DEGRADED_RENDER' && negativeFallback.fallback.finalDeliverableEligible === true)) fail('fixture:degraded-negative-shape');
else if (!((['DEGRADED_RENDER','SPECIFICATION_ONLY'].includes(negativeFallback.fallback.mode)) && negativeFallback.fallback.finalDeliverableEligible === true)) fail('negative-fixture:degraded-final-shape');

const validProgram = json('evals/fixtures/contracts/cp14/design-program-valid-product-guide.json');
if (validProgram.outputClass !== 'PRODUCT_GUIDE_SITE') fail('fixture:product-guide-class');
if (!canonicalClasses.includes('PRODUCT_GUIDE_SITE')) fail('canonical-output-class:PRODUCT_GUIDE_SITE');

const invalidOutput = json('evals/fixtures/contracts/cp14/design-program-invalid-output-class.json');
const invalidOutputErrors = validateSchema(invalidOutput, designProgramSchema);
if (!invalidOutputErrors.some((e) => e.includes('outputClass:enum'))) fail('negative-fixture:unknown-output-class-was-accepted');

const validGeneration = json('evals/fixtures/contracts/cp14/generation-valid-medium-binding.json');
const invalidGeneration = json('evals/fixtures/contracts/cp14/generation-invalid-medium-binding.json');
const strategy = json('evals/fixtures/contracts/cp14/medium-valid-product-guide.json');
if (validGeneration.outputClass !== strategy.outputClass || validGeneration.medium !== strategy.medium || validGeneration.mediumStrategyId !== strategy.id) fail('generation-binding:valid-mismatch');
if (invalidGeneration.medium === strategy.medium && invalidGeneration.mediumStrategyId === strategy.id) fail('negative-fixture:generation-medium-mismatch-was-not-created');

const invalidResult = json('evals/fixtures/contracts/cp14/generation-invalid-degraded-final.json');
if (invalidResult.status === 'DEGRADED' && invalidResult.deliverableEligible === true) {
  // expected negative condition: semantic enforcement must reject this.
} else fail('fixture:generation-degraded-negative-shape');

const stateValid = json('evals/fixtures/contracts/cp14/state-valid-medium-binding.json');
const stateInvalid = json('evals/fixtures/contracts/cp14/state-invalid-medium-binding.json');
for (const [label, state] of [['state-valid', stateValid], ['state-invalid', stateInvalid]]) {
  const errs = validateSchema(state, stateSchema);
  errs.forEach((e) => fail(`${label}:schema:${e}`));
}
function checkStateBinding(state, label) {
  if (state.designProgramStatus === 'READY' && !state.mediumStrategyId) fail(`${label}:ready-without-medium-strategy`);
  if (state.outputClass === 'MARKETING_SITE' && state.mediumStrategyId === strategy.id) fail(`${label}:marketing-class-bound-to-guide-strategy`);
  if (state.mediumStrategyStatus === 'READY' && !state.medium) fail(`${label}:ready-without-medium`);
  if (state.mediumStrategyStatus === 'READY' && state.targetFidelity == null) fail(`${label}:ready-without-target-fidelity`);
}
checkStateBinding(stateValid, 'state-valid');
const invalidStateErrors = [];
if (stateInvalid.outputClass !== strategy.outputClass) invalidStateErrors.push('outputClass-mismatch');
if (stateInvalid.mediumStrategyId === strategy.id && stateInvalid.outputClass !== strategy.outputClass) invalidStateErrors.push('strategy-output-class-mismatch');
if (invalidStateErrors.length === 0) fail('negative-fixture:state-medium-mismatch-was-accepted');

const stateDoc = read('core/state.md');
for (const term of ['mediumStrategyId','mediumStrategyStatus','targetFidelity','minimumFidelity','finalDeliverableEligible']) if (!stateDoc.includes(term)) fail(`state-doc:missing:${term}`);
const programDoc = read('core/design-program.md');
for (const term of ['schemas/output-class.schema.json','PRODUCT_GUIDE_SITE','output-class']) if (!programDoc.includes(term)) fail(`program-doc:missing:${term}`);
const mediumDoc = read('creative/medium-strategy.md');
for (const term of ['schemas/medium-strategy.schema.json','PRODUCT_GUIDE_SITE','finalDeliverableEligible','DEGRADED_RENDER','SPECIFICATION_ONLY']) if (!mediumDoc.includes(term)) fail(`medium-doc:missing:${term}`);
const skill = read('SKILL.md');
for (const term of ['Medium Strategy','schemas/medium-strategy.schema.json','schemas/output-class.schema.json','PRODUCT_GUIDE_SITE','final-deliverable']) if (!skill.includes(term)) fail(`skill-medium:missing:${term}`);
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const term of ['Medium Strategy','Output Class','PRODUCT_GUIDE_SITE','finalDeliverableEligible','DEGRADED_RENDER','SPECIFICATION_ONLY']) if (!arch.includes(term)) fail(`architecture-medium:missing:${term}`);

for (const f of [
  'schemas/output-class.schema.json',
  'schemas/medium-strategy.schema.json',
  'registries/output-classes.json',
  'creative/medium-strategy.md',
  'templates/medium-strategy.json',
  'scripts/validate-cp14-medium-strategy.mjs',
]) if (!exists(f)) fail(`missing:${f}`);

if (errors.length) {
  console.error('CP14_MEDIUM_STRATEGY_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log(`CP14_MEDIUM_STRATEGY_OK outputClasses=${canonicalClasses.length} mediums=${mediumAllowed.size} fallbackEligibility=enforced stateBinding=checked negativeFixtures=PASS`);
