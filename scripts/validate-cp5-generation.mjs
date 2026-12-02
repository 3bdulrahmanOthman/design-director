#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const errors = [];
const need = (ok, msg) => { if (!ok) errors.push(msg); };

const requiredFiles = [
  'capabilities/generation-contract.md',
  'capabilities/visual-artifact-generation.md',
  'creative/generation-brief.md',
  'creative/visual-generation.md',
  'schemas/generation-request.schema.json',
  'schemas/generation-result.schema.json',
  'templates/generation-request.json',
  'templates/generation-result.json',
  'registries/generation-provider-ops.json',
  'evals/fixtures/generation/cp5/generation-executable.json',
  'evals/fixtures/generation/cp5/no-provider.json',
  'evals/fixtures/generation/cp5/lineage.json',
  'evals/fixtures/generation/cp5/completion-gate.json',
  'evals/fixtures/generation/cp5/route-fit.json',
  'evals/checkpoints/CP5.md',
  'evals/checkpoints/CP5/SPEC.md',
  'evals/checkpoints/CP5/EVAL.md',
  'evals/checkpoints/CP5/RESULT.md',
  'evals/checkpoints/CP5/DECISIONS.md'
];
for (const f of requiredFiles) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

function validate(value, schema, at = '$') {
  const out = [];
  const types = schema.type == null ? [] : (Array.isArray(schema.type) ? schema.type : [schema.type]);
  const isType = (t) => ({
    object: value !== null && typeof value === 'object' && !Array.isArray(value),
    array: Array.isArray(value), string: typeof value === 'string',
    number: typeof value === 'number' && Number.isFinite(value),
    integer: Number.isInteger(value), boolean: typeof value === 'boolean', null: value === null
  }[t] ?? true);
  if (types.length && !types.some(isType)) out.push(`${at}:type`);
  if (schema.const !== undefined && value !== schema.const) out.push(`${at}:const`);
  if (schema.enum && !schema.enum.includes(value)) out.push(`${at}:enum`);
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
    if (schema.items) value.forEach((v, i) => out.push(...validate(v, schema.items, `${at}[${i}]`)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of schema.required ?? []) if (!(key in value)) out.push(`${at}:missing:${key}`);
    const props = schema.properties ?? {};
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) if (!(key in props)) out.push(`${at}:unknown:${key}`);
    }
    for (const [key, sub] of Object.entries(props)) if (key in value) out.push(...validate(value[key], sub, `${at}.${key}`));
  }
  return out;
}

for (const [sf, tf] of [
  ['schemas/generation-request.schema.json', 'templates/generation-request.json'],
  ['schemas/generation-result.schema.json', 'templates/generation-result.json']
]) {
  try {
    const schema = json(sf);
    const sample = json(tf);
    for (const e of validate(sample, schema)) errors.push(`${tf}:${e}`);
  } catch (e) {
    errors.push(`${sf}/${tf}:json:${e.message}`);
  }
}

const registry = json('registries/generation-provider-ops.json');
need(registry.schemaVersion === 1, 'provider-ops:schemaVersion');
need(registry.providers && typeof registry.providers === 'object', 'provider-ops:providers');

const caps = json('registries/capabilities.json').capabilities;
const gen = caps.visual_artifact_generation;
need(Boolean(gen), 'capability:visual_artifact_generation');
need(Array.isArray(gen.providers), 'capability:providers-array');
need(gen.fallback.length === 0, 'capability:fallback-must-be-empty');
need(gen.requiredOperations.includes('generate-artifact'), 'capability:missing-generate-artifact');
need(gen.requiredOperations.includes('retrieve-artifact'), 'capability:missing-retrieve-artifact');
need(!gen.providers.includes('rendered-prototype'), 'capability:rendered-prototype-not-primary');

for (const op of gen.requiredOperations) {
  const matches = gen.providers.filter((provider) => registry.providers[provider]);
  need(matches.some((provider) => registry.providers[provider].operations.includes(op) && !registry.providers[provider].degradedOnly), `operation-uncovered:${op}`);
}

for (const provider of gen.providers) need(Boolean(registry.providers[provider]), `provider-matrix-missing:${provider}`);
for (const [provider, spec] of Object.entries(registry.providers)) {
  need(Array.isArray(spec.operations) && spec.operations.length > 0, `provider-ops:${provider}:operations`);
  need(Array.isArray(spec.artifactClasses) && spec.artifactClasses.length > 0, `provider-ops:${provider}:artifactClasses`);
  need(typeof spec.editable === 'boolean', `provider-ops:${provider}:editable`);
  need(typeof spec.interactive === 'boolean', `provider-ops:${provider}:interactive`);
  if (spec.degradedOnly) need(provider === 'rendered-prototype', `provider-ops:${provider}:unexpected-degraded-provider`);
}

const contract = read('capabilities/generation-contract.md').toLowerCase();
for (const term of [
  'generation request', 'not a prompt', 'exact operation', 'artifact evidence',
  'no-provider path', 'variants and edits', 'provider independence', 'completion'
]) need(contract.includes(term), `generation-contract:${term}`);

const brief = read('creative/generation-brief.md').toLowerCase();
for (const term of ['provider-neutral', 'transient', 'cdir', 'acceptance criteria', 'does not contain']) need(brief.includes(term), `generation-brief:${term}`);

const generationDoc = read('creative/visual-generation.md').toLowerCase();
for (const term of ['not prompt-first','artifact evidence rule','no-provider rule','rendered-prototype rule','variants / edits']) need(generationDoc.includes(term.toLowerCase()), `visual-generation:${term}`);

const capabilityDoc = read('capabilities/visual-artifact-generation.md');
for (const term of ['Image generation is optional','generate-artifact','retrieve-artifact','artifact evidence','rendered-prototype','provider'] ) need(capabilityDoc.toLowerCase().includes(term.toLowerCase()), `capability-doc:${term}`);

const providers = [
  ['providers/stitch.md', ['Generation evidence contract','Generation Request']],
  ['providers/figma.md', ['Generation evidence contract','Generation Request']],
  ['providers/approved-image-generator.md', ['Generation evidence contract','Generation Request']],
  ['providers/rendered-prototype.md', ['Generation boundary','degraded render']]
];
for (const [f, terms] of providers) {
  const t = read(f).toLowerCase();
  for (const term of terms) need(t.includes(term.toLowerCase()), `provider-doc:${f}:${term}`);
}

const state = json('schemas/design-state.schema.json');
for (const key of ['generationRequestId','generationStatus','generationResultIds','generationProvider','generationArtifactIds','generationLimitations']) need(Boolean(state.properties?.[key]), `state:${key}`);
const stateDoc = read('core/state.md');
for (const key of ['generationRequestId','generationStatus','generationResultIds','generationProvider','generationArtifactIds','generationLimitations']) need(stateDoc.includes(key), `state-doc:${key}`);

const skill = read('SKILL.md');
for (const text of ['Generation Request','schemas/generation-request.schema.json','schemas/generation-result.schema.json','capabilities/generation-contract.md']) need(skill.includes(text), `skill:${text}`);

const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const text of ['Generation Request','schemas/generation-request.schema.json','schemas/generation-result.schema.json','registries/generation-provider-ops.json','capabilities/generation-contract.md']) need(arch.includes(text), `architecture:${text}`);
need(!/→ GENERATE \/ EDIT\n/.test(arch) || arch.includes('Generation Brief'), 'architecture:stale-generation-flow');

// Canonical creative and generation briefs must never become implementation-specific provider prompts.
for (const f of ['creative/synthesis.md','creative/creative-brief.md','creative/visual-concepts.md','creative/art-direction.md','creative/generation-brief.md']) {
  const t = read(f).toLowerCase();
  for (const re of [/write a react component/, /apply tailwind/, /use figma api/, /use stitch prompt/]) need(!re.test(t), `provider-leak:${f}:${re}`);
}

const completionGate = json('evals/fixtures/generation/cp5/completion-gate.json');
function completionEvidenceValid(result){
  return result?.status==='OBSERVED' && result?.observed===true && result?.artifact?.present===true && Boolean(result?.artifact?.artifactId) && Boolean(result?.artifact?.locator);
}
need(completionEvidenceValid(completionGate.invalidResult)===completionGate.expected.accepted, 'fixture:completion-gate');
const routeFit = json('evals/fixtures/generation/cp5/route-fit.json');
const opRegistry = json('registries/generation-provider-ops.json').providers;
const providerForClass = (artifactClass) => Object.entries(opRegistry).filter(([name,spec]) => !spec.degradedOnly && spec.artifactClasses.includes(artifactClass) && spec.operations.includes('generate-artifact') && spec.operations.includes('retrieve-artifact')).map(([name])=>name);
const marketingProviders=providerForClass('MARKETING_SITE');
const posterProviders=providerForClass('POSTER');
const threeDProviders=providerForClass('3D_EXPERIENCE');
need(marketingProviders.includes('stitch')||marketingProviders.includes('figma'),'route-fit:marketing-site');
need(posterProviders.includes('approved-image-generator'),'route-fit:poster');
need(threeDProviders.length===0,'route-fit:3d-no-provider');

const noProvider = json('evals/fixtures/generation/cp5/no-provider.json');
need(noProvider.expected.status === 'DEGRADED', 'fixture:no-provider-status');
need(noProvider.expected.artifactPresent === false, 'fixture:no-provider-artifact');
need(noProvider.expected.provider === null, 'fixture:no-provider-provider');
const executable = json('evals/fixtures/generation/cp5/generation-executable.json');
need(executable.expected.completionRequiresArtifact === true, 'fixture:completion-artifact');
need(executable.expected.promptIsNotCanonical === true, 'fixture:prompt-not-canonical');
const lineage = json('evals/fixtures/generation/cp5/lineage.json');
need(lineage.expected.overwriteSelectedAllowed === false, 'fixture:lineage-overwrite');
need(lineage.expected.variantRelation === 'variant' && lineage.expected.editRelation === 'edit', 'fixture:lineage-relations');

for (const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) {
  const t = read(`evals/checkpoints/CP5/${f}`);
  need(/^# CP5 — Generation/m.test(t), `checkpoint:${f}:title`);
  need(/Status: PASS \(contract-level\)/.test(t), `checkpoint:${f}:status`);
}
const summary = read('evals/checkpoints/CP5.md');
need(/^# CP5 — Generation/m.test(summary), 'checkpoint-summary:title');
need(/Status: PASS \(contract-level\)/.test(summary), 'checkpoint-summary:status');

const cpMap = json('evals/checkpoints/canonical-map.json');
const cp5 = cpMap.checkpoints.find((c) => c.id === 'CP5');
need(cp5?.name === 'Generation', 'checkpoint-map:name');
need(cp5?.purpose?.includes('provider-neutral Generation Request'), 'checkpoint-map:purpose');

if (errors.length) {
  console.error('CP5_GENERATION_FAIL');
  errors.forEach((e) => console.error(e));
  process.exit(2);
}
console.log('CP5_GENERATION_OK');
