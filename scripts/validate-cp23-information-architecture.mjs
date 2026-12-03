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


function validateRecord(r) {
  const out = [];
  const nodes = Array.isArray(r.nodes) ? r.nodes : [];
  const roles = Array.isArray(r.roles) ? r.roles : [];
  const navs = Array.isArray(r.navigation) ? r.navigation : [];
  const links = Array.isArray(r.crossLinks) ? r.crossLinks : [];
  const dup = (xs) => xs.filter((x, i) => xs.indexOf(x) !== i);

  for (const d of new Set(dup(nodes.map(n => n.id)))) out.push(`nodes:duplicate-id:${d}`);
  for (const d of new Set(dup(roles.map(x => x.id)))) out.push(`roles:duplicate-id:${d}`);
  for (const d of new Set(dup(navs.map(x => x.id)))) out.push(`navigation:duplicate-id:${d}`);
  for (const d of new Set(dup(nodes.map(n => n.routeId).filter(Boolean)))) out.push(`nodes:duplicate-route-id:${d}`);
  const byId = new Map(nodes.map(n => [n.id, n]));
  const roleIds = new Set(roles.map(x => x.id));

  // Hierarchy: one root, known parents, no cycles, kind-consistent nesting.
  const rootKind = nodes.filter(n => n.kind === 'ROOT');
  if (rootKind.length !== 1) out.push(`hierarchy:exactly-one-root-required:${rootKind.length}`);
  if (!byId.has(r.rootNodeId) || byId.get(r.rootNodeId).kind !== 'ROOT') out.push('hierarchy:root-node-id-mismatch');
  const depth = new Map();
  for (const n of nodes) {
    if (n.kind === 'ROOT') { if (n.parentId !== null) out.push(`hierarchy:root-has-parent:${n.id}`); continue; }
    if (n.parentId === null || n.parentId === undefined) { out.push(`hierarchy:orphan-node:${n.id}`); continue; }
    const p = byId.get(n.parentId);
    if (!p) { out.push(`hierarchy:orphan-node:${n.id}`); continue; }
    if (p.kind === 'PAGE') out.push(`hierarchy:page-has-children:${p.id}`);
    if (n.kind === 'AREA' && p.kind !== 'ROOT') out.push(`hierarchy:area-not-under-root:${n.id}`);
    if (n.kind === 'SECTION' && !['AREA', 'SECTION'].includes(p.kind)) out.push(`hierarchy:section-parent-invalid:${n.id}`);
  }
  for (const n of nodes) {
    const seen = new Set([n.id]);
    let cur = n, d = 0, cyc = false, broken = false;
    while (cur.kind !== 'ROOT') {
      const p = byId.get(cur.parentId);
      if (!p) { broken = true; break; }
      if (seen.has(p.id)) { cyc = true; break; }
      seen.add(p.id); cur = p; d += 1;
    }
    if (cyc) out.push(`hierarchy:cycle:${n.id}`);
    else if (!broken) depth.set(n.id, d);
  }
  const sib = new Map();
  for (const n of nodes) {
    const k = `${n.parentId}::${String(n.label).trim().toLowerCase()}`;
    if (sib.has(k)) out.push(`nodes:duplicate-sibling-label:${n.id}`);
    sib.set(k, n.id);
  }
  for (const n of nodes) if (n.kind === 'PAGE' && !n.routeId) out.push(`node:route-required:${n.id}`);

  // Activation must be backed by the declared structure; an unwarranted record is not activated.
  const pages = nodes.filter(n => n.kind === 'PAGE').length;
  const sections = nodes.filter(n => n.kind === 'SECTION').length;
  const maxDepth = Math.max(0, ...depth.values());
  const supported = { MULTI_SCREEN: pages >= 2, MULTIPLE_ROLES: roles.length >= 2, DEEP_HIERARCHY: maxDepth >= 3, CONTENT_HEAVY: sections >= 2 };
  for (const s of r.activation?.signals ?? []) if (!supported[s]) out.push(`activation:signal-unsupported:${s}`);

  // Roles and audiences.
  const audience = (n) => (n.visibleTo ?? [...roleIds]);
  for (const n of nodes) for (const x of n.visibleTo ?? []) if (!roleIds.has(x)) out.push(`roles:unknown-role:${n.id}:${x}`);
  for (const n of nodes) {
    const p = byId.get(n.parentId);
    if (p && n.visibleTo && p.visibleTo) for (const x of n.visibleTo) if (!p.visibleTo.includes(x)) out.push(`roles:child-wider-than-parent:${n.id}:${x}`);
    if (p && !n.visibleTo && p.visibleTo) out.push(`roles:child-wider-than-parent:${n.id}:*`);
  }

  // Navigation models.
  for (const m of navs) {
    const scope = byId.get(m.scopeNodeId);
    if (!scope) { out.push(`nav:unknown-scope:${m.id}:${m.scopeNodeId}`); continue; }
    if (m.kind === 'GLOBAL' && scope.kind !== 'ROOT') out.push(`nav:global-scope-not-root:${m.id}`);
    if (m.kind === 'LOCAL' && scope.kind === 'ROOT') out.push(`nav:local-scope-is-root:${m.id}`);
    if ((m.kind === 'GLOBAL' || m.kind === 'LOCAL') && !m.activeLocation) out.push(`nav:active-location-required:${m.id}`);
    const seen = new Set();
    for (const it of m.items ?? []) {
      if (seen.has(it.nodeId)) out.push(`nav:duplicate-item:${m.id}:${it.nodeId}`);
      seen.add(it.nodeId);
      const n = byId.get(it.nodeId);
      if (!n) { out.push(`nav:unknown-node:${m.id}:${it.nodeId}`); continue; }
      if (m.kind === 'GLOBAL' && !(n.parentId === scope.id && ['AREA', 'PAGE'].includes(n.kind))) out.push(`nav:global-item-not-top-level:${m.id}:${n.id}`);
      if (m.kind === 'LOCAL' && n.parentId !== scope.id) out.push(`nav:local-item-outside-scope:${m.id}:${n.id}`);
      for (const x of it.visibleTo ?? []) {
        if (!roleIds.has(x)) out.push(`roles:unknown-role:${m.id}:${x}`);
        else if (!audience(n).includes(x)) out.push(`nav:item-visible-beyond-node:${m.id}:${n.id}:${x}`);
      }
    }
  }
  for (const l of links) {
    if (!byId.has(l.fromNodeId)) out.push(`crosslink:unknown-node:${l.fromNodeId}`);
    if (!byId.has(l.toNodeId)) out.push(`crosslink:unknown-node:${l.toNodeId}`);
  }

  // Reachability from the root, once per role (or once, when no roles are declared).
  const subjects = roles.length ? roles.map(x => x.id) : [null];
  const sees = (n, role) => role === null || audience(n).includes(role);
  const targets = nodes.filter(n => ['PAGE', 'AREA'].includes(n.kind));
  const reachByRole = new Map();
  for (const role of subjects) {
    const reach = new Set();
    if (byId.has(r.rootNodeId)) reach.add(r.rootNodeId);
    let changed = true;
    while (changed) {
      changed = false;
      const add = (id) => { const n = byId.get(id); if (n && !reach.has(id) && sees(n, role)) { reach.add(id); changed = true; } };
      for (const m of navs) {
        if (!reach.has(m.scopeNodeId)) continue;
        for (const it of m.items ?? []) if (!it.visibleTo || role === null || it.visibleTo.includes(role)) add(it.nodeId);
      }
      for (const l of links) if (reach.has(l.fromNodeId)) add(l.toNodeId);
    }
    reachByRole.set(role, reach);
  }
  for (const n of targets) {
    for (const role of subjects) {
      if (!sees(n, role)) continue;
      if (!reachByRole.get(role).has(n.id)) out.push(`nav:unreachable-destination:${n.id}:${role ?? 'all'}`);
    }
  }
  for (const role of subjects) if (role !== null && !targets.some(n => sees(n, role))) out.push(`roles:role-sees-nothing:${role}`);
  return out;
}

const required = [
  'creative/experience-architecture.md',
  'schemas/information-architecture.schema.json',
  'templates/information-architecture.json',
  'scripts/validate-cp23-information-architecture.mjs',
  'evals/checkpoints/CP23.md',
  'evals/checkpoints/CP23/SPEC.md',
  'evals/checkpoints/CP23/EVAL.md',
  'evals/checkpoints/CP23/RESULT.md',
  'evals/checkpoints/CP23/DECISIONS.md',
  'evals/fixtures/information-architecture/README.md',
  'evals/fixtures/information-architecture/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const schema = json('schemas/information-architecture.schema.json');
const template = json('templates/information-architecture.json');
if (schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') fail('schema:draft-2020-12-required');
for (const e of validateSchema(template, schema)) fail(`template:schema:${e}`);
for (const k of schema.required ?? []) if (!(k in template)) fail(`template:missing:${k}`);
for (const e of validateRecord(template)) fail(`template:${e}`);

// The record is authored pre-design structure. It carries no observed findings or scores.
for (const k of ['findings', 'observations', 'score', 'severity']) if (k in (schema.properties ?? {})) fail(`separation:observed-field-in-architecture:${k}`);

const fixtureRoot = 'evals/fixtures/information-architecture';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
for (const f of ['simple-site.json', 'dashboard.json', 'role-dependent-navigation.json']) if (!valid.includes(f)) fail(`fixtures:missing-valid:${f}`);
for (const f of valid) {
  const rec = json(`${fixtureRoot}/valid/${f}`);
  for (const e of validateSchema(rec, schema)) fail(`valid:${f}:schema:${e}`);
  for (const e of validateRecord(rec)) fail(`valid:${f}:${e}`);
}
for (const f of invalid) {
  const expected = expectations.invalid?.[f];
  if (!expected) { fail(`invalid:${f}:no-expectation`); continue; }
  const rec = json(`${fixtureRoot}/invalid/${f}`);
  const found = [...validateSchema(rec, schema).map(e => `schema${e.replace(/^\$/, '')}`), ...validateRecord(rec)];
  if (!found.some(c => c.startsWith(expected))) fail(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
  if (found.length === 0) fail(`invalid:${f}:not-rejected`);
}
for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) fail(`expectations:missing-fixture:${f}`);
const declared = Object.values(expectations.invalid ?? {});
for (const c of ['nodes:duplicate-id', 'hierarchy:orphan-node', 'hierarchy:cycle', 'hierarchy:exactly-one-root-required', 'hierarchy:page-has-children', 'nav:unreachable-destination', 'nav:unknown-node', 'nav:global-item-not-top-level', 'nav:local-item-outside-scope', 'nav:item-visible-beyond-node', 'nav:active-location-required', 'roles:unknown-role', 'roles:child-wider-than-parent', 'roles:role-sees-nothing', 'nodes:duplicate-route-id', 'nodes:duplicate-sibling-label', 'node:route-required', 'activation:signal-unsupported', 'crosslink:unknown-node']) {
  if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);
}
for (const c of ['schema.activation.signals:minItems', 'schema.nodes[1].id:pattern']) if (!declared.includes(c)) fail(`expectations:uncovered-schema-rule:${c}`);

const guidance = read('creative/experience-architecture.md');
for (const phrase of ['schemas/information-architecture.schema.json', 'validate-cp23-information-architecture.mjs', 'Site Review', 'optional']) if (!guidance.includes(phrase)) fail(`guidance:missing:${phrase}`);
const skill = read('SKILL.md');
if (!skill.includes('creative/experience-architecture.md')) fail('skill:not-wired:creative/experience-architecture.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['Information Architecture', 'CP23', 'schemas/information-architecture.schema.json']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const ux = read('qa/ux-judge.md');
if (!ux.includes('schemas/information-architecture.schema.json')) fail('ux-judge:not-wired');
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP23' && /Information Architecture/.test(x.name))) fail('checkpoint-map:CP23-missing');
const fixtureManifest = json('evals/fixtures/manifest.json');
if (!fixtureManifest.classes?.['information-architecture']) fail('isolation-manifest:information-architecture-class');

finish();
function finish() {
  if (errors.length) {
    console.error('CP23_INFORMATION_ARCHITECTURE_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP23_INFORMATION_ARCHITECTURE_VALIDATION=PASS');
  console.log(`Information architecture schema/template, hierarchy, navigation, role, reachability and activation rules, fixtures (valid=${valid.length} invalid=${invalid.length}), and CP23 wiring verified.`);
}
