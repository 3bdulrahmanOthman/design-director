#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const exists = (f) => fs.existsSync(path.join(root, f));

function validateSchema(value, rule, at = '$') {
  const out = [];
  const types = Array.isArray(rule.type) ? rule.type : rule.type ? [rule.type] : [];
  const matches = (type) => ({
    object: value !== null && typeof value === 'object' && !Array.isArray(value),
    array: Array.isArray(value), string: typeof value === 'string',
    integer: Number.isInteger(value), number: typeof value === 'number' && Number.isFinite(value),
    boolean: typeof value === 'boolean', null: value === null
  }[type] ?? true);
  if (types.length && !types.some(matches)) return [`${at}:type`];
  if (rule.const !== undefined && JSON.stringify(value) !== JSON.stringify(rule.const)) out.push(`${at}:const`);
  if (rule.enum && !rule.enum.some(x => JSON.stringify(x) === JSON.stringify(value))) out.push(`${at}:enum`);
  if (typeof value === 'string') {
    if (rule.minLength != null && value.length < rule.minLength) out.push(`${at}:minLength`);
    if (rule.pattern && !(new RegExp(rule.pattern).test(value))) out.push(`${at}:pattern`);
  }
  if (Array.isArray(value)) {
    if (rule.minItems != null && value.length < rule.minItems) out.push(`${at}:minItems`);
    if (rule.uniqueItems && new Set(value.map(x => JSON.stringify(x))).size !== value.length) out.push(`${at}:uniqueItems`);
    if (rule.items) value.forEach((x, i) => out.push(...validateSchema(x, rule.items, `${at}[${i}]`)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of rule.required ?? []) if (!(key in value)) out.push(`${at}:missing:${key}`);
    if (rule.additionalProperties === false) for (const key of Object.keys(value)) if (!(key in (rule.properties ?? {}))) out.push(`${at}:unknown:${key}`);
    for (const [key, child] of Object.entries(rule.properties ?? {})) if (key in value) out.push(...validateSchema(value[key], child, `${at}.${key}`));
  }
  return out;
}


function supportedSignals(r) {
  const entities = Array.isArray(r.entities) ? r.entities : [];
  const rels = Array.isArray(r.relationships) ? r.relationships : [];
  return {
    MULTIPLE_ENTITIES: entities.length >= 2,
    ENTITY_RELATIONSHIPS: rels.length >= 1,
    LIFECYCLE: entities.some(e => e.lifecycle),
    LOCALIZATION: entities.some(e => (e.attributes ?? []).some(a => a.localized))
  };
}

function validateRecord(r, journeyMap) {
  const out = [];
  const entities = Array.isArray(r.entities) ? r.entities : [];
  const rels = Array.isArray(r.relationships) ? r.relationships : [];
  const views = Array.isArray(r.views) ? r.views : [];
  const refs = Array.isArray(r.references) ? r.references : [];
  const dup = (xs) => xs.filter((x, i) => xs.indexOf(x) !== i);
  for (const d of new Set(dup(entities.map(e => e.id)))) out.push(`entities:duplicate-id:${d}`);
  for (const d of new Set(dup(rels.map(x => x.id)))) out.push(`relationships:duplicate-id:${d}`);
  for (const d of new Set(dup(views.map(x => x.id)))) out.push(`views:duplicate-id:${d}`);
  const entityById = new Map(entities.map(e => [e.id, e]));
  const relById = new Map(rels.map(x => [x.id, x]));
  const viewById = new Map(views.map(v => [v.id, v]));

  for (const e of entities) {
    for (const d of new Set(dup((e.attributes ?? []).map(a => a.id)))) out.push(`attributes:duplicate-id:${e.id}.${d}`);
    const attrs = new Map((e.attributes ?? []).map(a => [a.id, a]));
    const id = attrs.get(e.identityAttributeId);
    if (!id) out.push(`entity:identity-attribute-unknown:${e.id}`);
    else if (!id.required) out.push(`entity:identity-attribute-not-required:${e.id}`);
    if (!(e.attributes ?? []).some(a => a.required)) out.push(`entity:no-required-attribute:${e.id}`);
    for (const a of e.attributes ?? []) {
      if (a.type === 'ENUM' && !(a.values ?? []).length) out.push(`attribute:enum-values-required:${e.id}.${a.id}`);
      if (a.type !== 'ENUM' && a.values !== undefined) out.push(`attribute:values-on-non-enum:${e.id}.${a.id}`);
      if (a.type === 'REFERENCE') {
        const rel = relById.get(a.relationshipId);
        if (!rel || rel.fromEntityId !== e.id) out.push(`attribute:bad-reference:${e.id}.${a.id}`);
      } else if (a.relationshipId !== undefined) out.push(`attribute:relationship-on-non-reference:${e.id}.${a.id}`);
    }
    if (e.lifecycle && !e.lifecycle.states.includes(e.lifecycle.initial)) out.push(`lifecycle:initial-unknown:${e.id}`);
  }
  for (const x of rels) {
    if (!entityById.has(x.fromEntityId)) out.push(`relationship:unknown-entity:${x.id}:${x.fromEntityId}`);
    if (!entityById.has(x.toEntityId)) out.push(`relationship:unknown-entity:${x.id}:${x.toEntityId}`);
  }
  for (const v of views) {
    if (!entityById.has(v.entityId)) { out.push(`view:unknown-entity:${v.id}:${v.entityId}`); continue; }
    if (v.kind === 'COLLECTION') {
      const d = viewById.get(v.detailViewId);
      if (v.detailViewId === undefined) out.push(`view:detail-required:${v.id}`);
      else if (!d) out.push(`view:detail-unknown:${v.id}:${v.detailViewId}`);
      else if (d.kind !== 'DETAIL' || d.entityId !== v.entityId) out.push(`view:detail-entity-mismatch:${v.id}`);
      if (v.hierarchyRelationshipId !== undefined) {
        const rel = relById.get(v.hierarchyRelationshipId);
        if (!rel || rel.fromEntityId !== v.entityId || rel.toEntityId !== v.entityId) out.push(`view:hierarchy-not-self-relationship:${v.id}`);
      }
    } else if (v.detailViewId !== undefined || v.hierarchyRelationshipId !== undefined) out.push(`view:collection-field-on-detail:${v.id}`);
  }

  // References from screens, journeys, and patterns.
  const targets = journeyMap ? { SCREEN: new Set((journeyMap.screens ?? []).map(s => s.id)), JOURNEY: new Set((journeyMap.journeys ?? []).map(j => j.id)) } : undefined;
  const referenced = new Set();
  for (const ref of refs) {
    for (const id of ref.entityIds ?? []) { if (!entityById.has(id)) out.push(`ref:unknown-entity:${ref.refId}:${id}`); else referenced.add(id); }
    if (targets && targets[ref.kind] && !targets[ref.kind].has(ref.refId)) out.push(`ref:unknown-target:${ref.kind}:${ref.refId}`);
  }

  // Orphans: with several entities, each one must relate to another, be viewed, or be referenced.
  if (entities.length >= 2) {
    const linked = new Set([...rels.flatMap(x => [x.fromEntityId, x.toEntityId]), ...views.map(v => v.entityId), ...referenced]);
    for (const e of entities) if (!linked.has(e.id)) out.push(`entity:orphan:${e.id}`);
  }

  // Activation and applicability: optional parts appear only when the record's own signals call for them.
  const sup = supportedSignals(r);
  const signals = r.activation?.signals ?? [];
  for (const s of signals) if (!sup[s]) out.push(`activation:signal-unsupported:${s}`);
  if (entities.some(e => e.lifecycle) && !signals.includes('LIFECYCLE')) out.push('applicability:lifecycle-signal-missing');
  if (entities.some(e => (e.attributes ?? []).some(a => a.localized)) && !signals.includes('LOCALIZATION')) out.push('applicability:localization-signal-missing');
  return out;
}

const required = [
  'creative/experience-architecture.md',
  'schemas/content-entity-model.schema.json',
  'templates/content-entity-model.json',
  'scripts/validate-cp25-content-entity-model.mjs',
  'evals/checkpoints/CP25.md',
  'evals/checkpoints/CP25/SPEC.md',
  'evals/checkpoints/CP25/EVAL.md',
  'evals/checkpoints/CP25/RESULT.md',
  'evals/checkpoints/CP25/DECISIONS.md',
  'evals/fixtures/content-entity-model/README.md',
  'evals/fixtures/content-entity-model/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const schema = json('schemas/content-entity-model.schema.json');
const template = json('templates/content-entity-model.json');
if (schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') fail('schema:draft-2020-12-required');
for (const e of validateSchema(template, schema)) fail(`template:schema:${e}`);
for (const k of schema.required ?? []) if (!(k in template)) fail(`template:missing:${k}`);
for (const e of validateRecord(template, undefined)) fail(`template:${e}`);

// The model is semantic. It never carries database, CMS, or visual-presentation vocabulary.
const forbidden = new Set(['table', 'column', 'primaryKey', 'foreignKey', 'index', 'sqlType', 'collectionName', 'cmsModel', 'cmsField', 'migration', 'color', 'typography', 'layout']);
const walk = (node, at) => {
  if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) {
    if (forbidden.has(k)) fail(`separation:implementation-or-visual-field:${at}.${k}`);
    if (k === 'properties' && v && typeof v === 'object') for (const p of Object.keys(v)) if (forbidden.has(p)) fail(`separation:implementation-or-visual-field:${at}.${p}`);
    walk(v, `${at}.${k}`);
  }
};
walk(schema, '$');

const fixtureRoot = 'evals/fixtures/content-entity-model';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
const omitted = dirFiles('omitted');
for (const f of ['content-heavy-site.json', 'product-catalog.json']) if (!valid.includes(f)) fail(`fixtures:missing-valid:${f}`);
if (!omitted.includes('simple-product.json')) fail('fixtures:missing-omitted:simple-product.json');
for (const f of valid) {
  const b = json(`${fixtureRoot}/valid/${f}`);
  for (const e of validateSchema(b.record, schema)) fail(`valid:${f}:schema:${e}`);
  for (const e of validateRecord(b.record, b.journeyMap)) fail(`valid:${f}:${e}`);
}
// Omitted fixtures: a candidate whose declared structure supports no signal, so activation is intentionally not applied.
for (const f of omitted) {
  const b = json(`${fixtureRoot}/omitted/${f}`);
  if (b.activation !== 'OMITTED' || typeof b.reason !== 'string' || b.reason.length < 10) fail(`omitted:${f}:marker`);
  const active = Object.entries(supportedSignals(b.candidate)).filter(([, v]) => v).map(([k]) => k);
  if (active.length) fail(`omitted:${f}:activation-warranted:${active.join(',')}`);
  if ('activation' in b.candidate) fail(`omitted:${f}:candidate-claims-activation`);
}
for (const f of invalid) {
  const expected = expectations.invalid?.[f];
  if (!expected) { fail(`invalid:${f}:no-expectation`); continue; }
  const b = json(`${fixtureRoot}/invalid/${f}`);
  const found = [...validateSchema(b.record, schema).map(e => `schema${e.replace(/^\$/, '')}`), ...validateRecord(b.record, b.journeyMap)];
  if (!found.some(c => c.startsWith(expected))) fail(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
  if (found.length === 0) fail(`invalid:${f}:not-rejected`);
}
for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) fail(`expectations:missing-fixture:${f}`);
const declared = Object.values(expectations.invalid ?? {});
for (const c of ['entities:duplicate-id', 'relationship:unknown-entity', 'entity:orphan', 'entity:no-required-attribute', 'entity:identity-attribute-unknown', 'entity:identity-attribute-not-required', 'attribute:enum-values-required', 'attribute:bad-reference', 'attributes:duplicate-id', 'lifecycle:initial-unknown', 'applicability:lifecycle-signal-missing', 'applicability:localization-signal-missing', 'view:detail-required', 'view:detail-entity-mismatch', 'view:hierarchy-not-self-relationship', 'views:duplicate-id', 'ref:unknown-entity', 'ref:unknown-target', 'activation:signal-unsupported']) {
  if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);
}
for (const c of ['schema.activation.signals:minItems', 'schema.entities[0].attributes[0]:unknown:foreignKey']) if (!declared.includes(c)) fail(`expectations:uncovered-schema-rule:${c}`);

const guidance = read('creative/experience-architecture.md');
for (const phrase of ['schemas/content-entity-model.schema.json', 'validate-cp25-content-entity-model.mjs', 'CMS']) if (!guidance.includes(phrase)) fail(`guidance:missing:${phrase}`);
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['Content and Entity Model', 'CP25', 'schemas/content-entity-model.schema.json']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const ux = read('qa/ux-judge.md');
if (!ux.includes('schemas/content-entity-model.schema.json')) fail('ux-judge:not-wired');
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP25' && /Content/.test(x.name))) fail('checkpoint-map:CP25-missing');
const fixtureManifest = json('evals/fixtures/manifest.json');
if (!fixtureManifest.classes?.['content-entity-model']) fail('isolation-manifest:content-entity-model-class');

finish();
function finish() {
  if (errors.length) {
    console.error('CP25_CONTENT_ENTITY_MODEL_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP25_CONTENT_ENTITY_MODEL_VALIDATION=PASS');
  console.log(`Content and entity model schema/template, relationship, attribute, view, reference, activation, and separation rules, fixtures (valid=${valid.length} invalid=${invalid.length} omitted=${omitted.length}), and CP25 wiring verified.`);
}
