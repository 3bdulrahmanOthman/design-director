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


function validateRecord(r, ia) {
  const out = [];
  const roles = Array.isArray(r.roles) ? r.roles : [];
  const screens = Array.isArray(r.screens) ? r.screens : [];
  const journeys = Array.isArray(r.journeys) ? r.journeys : [];
  const dup = (xs) => xs.filter((x, i) => xs.indexOf(x) !== i);
  const jobs = roles.flatMap(x => (x.jobs ?? []).map(j => ({ ...j, roleId: x.id })));

  for (const d of new Set(dup(roles.map(x => x.id)))) out.push(`roles:duplicate-id:${d}`);
  for (const d of new Set(dup(jobs.map(x => x.id)))) out.push(`jobs:duplicate-id:${d}`);
  for (const d of new Set(dup(screens.map(x => x.id)))) out.push(`screens:duplicate-id:${d}`);
  for (const d of new Set(dup(screens.map(x => x.routeId).filter(Boolean)))) out.push(`screens:duplicate-route-id:${d}`);
  for (const d of new Set(dup(journeys.map(x => x.id)))) out.push(`journeys:duplicate-id:${d}`);
  const screenById = new Map(screens.map(s => [s.id, s]));
  const jobById = new Map(jobs.map(j => [j.id, j]));
  const journeyById = new Map(journeys.map(j => [j.id, j]));
  const roleIds = new Set(roles.map(x => x.id));

  // Screen Map structure.
  for (const s of screens) {
    if (s.parentScreenId !== undefined && !screenById.has(s.parentScreenId)) out.push(`screen:unknown-parent:${s.id}:${s.parentScreenId}`);
    for (const x of s.relatedScreenIds ?? []) if (!screenById.has(x)) out.push(`screen:unknown-related:${s.id}:${x}`);
    const seen = new Set([s.id]);
    let cur = s;
    while (cur.parentScreenId !== undefined && screenById.has(cur.parentScreenId)) {
      cur = screenById.get(cur.parentScreenId);
      if (seen.has(cur.id)) { out.push(`screen:parent-cycle:${s.id}`); break; }
      seen.add(cur.id);
    }
  }

  const usedScreens = new Set();
  const failureProneAny = [];
  for (const j of journeys) {
    if (!roleIds.has(j.roleId)) out.push(`journey:unknown-role:${j.id}:${j.roleId}`);
    const job = jobById.get(j.jobId);
    if (!job) out.push(`journey:unknown-job:${j.id}:${j.jobId}`);
    else if (job.roleId !== j.roleId) out.push(`journey:job-role-mismatch:${j.id}`);
    const stepIds = (j.steps ?? []).map(s => s.id);
    for (const d of new Set(dup(stepIds))) out.push(`journey:duplicate-step-id:${j.id}:${d}`);
    const steps = new Map((j.steps ?? []).map(s => [s.id, s]));
    for (const s of j.steps ?? []) {
      if (!screenById.has(s.screenId)) out.push(`step:unknown-screen:${j.id}.${s.id}:${s.screenId}`);
      else usedScreens.add(s.screenId);
      if (s.failureProne) failureProneAny.push(`${j.id}.${s.id}`);
    }
    if (!steps.has(j.entryStepId)) out.push(`journey:unresolved-entry:${j.id}:${j.entryStepId}`);
    const outgoing = new Map([...steps.keys()].map(k => [k, []]));
    for (const t of j.transitions ?? []) {
      if (!steps.has(t.from) || !steps.has(t.to)) { out.push(`journey:unresolved-endpoint:${j.id}:${t.from}->${t.to}`); continue; }
      outgoing.get(t.from).push(t);
    }
    for (const e of j.endings ?? []) if (!steps.has(e.stepId)) out.push(`journey:unresolved-ending:${j.id}:${e.stepId}`);
    const reach = new Set();
    if (steps.has(j.entryStepId)) {
      reach.add(j.entryStepId);
      const q = [j.entryStepId];
      while (q.length) for (const t of outgoing.get(q.shift()) ?? []) if (!reach.has(t.to)) { reach.add(t.to); q.push(t.to); }
    }
    const endingIds = new Set((j.endings ?? []).map(e => e.stepId));
    for (const s of j.steps ?? []) {
      if (!reach.has(s.id)) out.push(`journey:orphan-step:${j.id}.${s.id}`);
      if (!(outgoing.get(s.id) ?? []).length && !endingIds.has(s.id)) out.push(`journey:dead-end-step:${j.id}.${s.id}`);
      if (s.failureProne && !(outgoing.get(s.id) ?? []).some(t => t.kind === 'FAILURE')) out.push(`journey:failure-path-missing:${j.id}.${s.id}`);
    }
    const successReachable = (j.endings ?? []).some(e => e.outcome === 'SUCCESS' && reach.has(e.stepId));
    if (j.kind !== 'RECOVERY' && !successReachable) out.push(`journey:no-reachable-success:${j.id}`);
    if (j.kind === 'RECOVERY') {
      if (!j.recoversJourneyId) out.push(`journey:recovery-target-required:${j.id}`);
      else if (j.recoversJourneyId === j.id || !journeyById.has(j.recoversJourneyId)) out.push(`journey:recovery-target-unknown:${j.id}:${j.recoversJourneyId}`);
    } else if (j.recoversJourneyId !== undefined) out.push(`journey:recovers-on-non-recovery:${j.id}`);
  }

  // Traceability and coverage: job -> journey -> step -> screen.
  for (const x of roles) if (!(x.jobs ?? []).length) out.push(`trace:role-without-job:${x.id}`);
  for (const job of jobs) if (!journeys.some(j => j.jobId === job.id && j.kind === 'CRITICAL')) out.push(`trace:job-without-critical-journey:${job.id}`);
  for (const s of screens) if (!usedScreens.has(s.id)) out.push(`screen:orphan:${s.id}`);
  const criticalCovered = new Set();
  for (const j of journeys) if (j.kind === 'CRITICAL') for (const s of j.steps ?? []) criticalCovered.add(s.screenId);
  for (const s of screens) if (s.critical && !criticalCovered.has(s.id)) out.push(`coverage:critical-screen-uncovered:${s.id}`);

  // Activation must be backed by the declared model.
  const supported = { MULTI_SCREEN: screens.length >= 2, MULTIPLE_ROLES: roles.length >= 2, RECOVERY_CRITICAL: failureProneAny.length > 0 };
  for (const s of r.activation?.signals ?? []) if (!supported[s]) out.push(`activation:signal-unsupported:${s}`);
  if ((r.activation?.signals ?? []).includes('RECOVERY_CRITICAL') && !journeys.some(j => j.kind === 'RECOVERY')) out.push('coverage:recovery-journey-missing');

  // Optional link to an Information Architecture record: route ids and role visibility must agree.
  if (r.informationArchitectureRef) {
    if (!ia) out.push('ia:record-not-supplied');
    else {
      if (r.informationArchitectureRef.id !== ia.id) out.push(`ia:ref-mismatch:${r.informationArchitectureRef.id}`);
      const pages = new Map((ia.nodes ?? []).filter(n => n.kind === 'PAGE').map(n => [n.routeId, n]));
      const iaRoles = new Set((ia.roles ?? []).map(x => x.id));
      for (const s of screens) if (s.routeId !== undefined && !pages.has(s.routeId)) out.push(`ia:route-unknown:${s.id}:${s.routeId}`);
      const mapped = new Set(screens.map(s => s.routeId).filter(Boolean));
      for (const route of pages.keys()) if (!mapped.has(route)) out.push(`ia:page-without-screen:${route}`);
      for (const x of roles) if (iaRoles.size && !iaRoles.has(x.id)) out.push(`ia:role-unknown:${x.id}`);
      for (const j of journeys) for (const st of j.steps ?? []) {
        const sc = screenById.get(st.screenId);
        const node = sc?.routeId ? pages.get(sc.routeId) : undefined;
        if (node?.visibleTo && !node.visibleTo.includes(j.roleId)) out.push(`ia:screen-not-visible-to-role:${j.id}.${st.id}:${j.roleId}`);
      }
    }
  }
  return out;
}

const required = [
  'creative/experience-architecture.md',
  'schemas/journey-screen-map.schema.json',
  'templates/journey-screen-map.json',
  'scripts/validate-cp24-journey-screen-map.mjs',
  'evals/checkpoints/CP24.md',
  'evals/checkpoints/CP24/SPEC.md',
  'evals/checkpoints/CP24/EVAL.md',
  'evals/checkpoints/CP24/RESULT.md',
  'evals/checkpoints/CP24/DECISIONS.md',
  'evals/fixtures/journey-screen-map/README.md',
  'evals/fixtures/journey-screen-map/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const schema = json('schemas/journey-screen-map.schema.json');
const template = json('templates/journey-screen-map.json');
if (schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') fail('schema:draft-2020-12-required');
for (const e of validateSchema(template, schema)) fail(`template:schema:${e}`);
for (const k of schema.required ?? []) if (!(k in template)) fail(`template:missing:${k}`);
for (const e of validateRecord(template, undefined)) fail(`template:${e}`);

// Authored intent only: no observed findings, scores, or severity.
for (const k of ['findings', 'observations', 'score', 'severity']) if (k in (schema.properties ?? {})) fail(`separation:observed-field-in-journey-map:${k}`);

const fixtureRoot = 'evals/fixtures/journey-screen-map';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
for (const f of ['multi-screen-dashboard.json', 'role-based-workflow.json']) if (!valid.includes(f)) fail(`fixtures:missing-valid:${f}`);
for (const f of valid) {
  const b = json(`${fixtureRoot}/valid/${f}`);
  for (const e of validateSchema(b.record, schema)) fail(`valid:${f}:schema:${e}`);
  for (const e of validateRecord(b.record, b.architecture)) fail(`valid:${f}:${e}`);
}
for (const f of invalid) {
  const expected = expectations.invalid?.[f];
  if (!expected) { fail(`invalid:${f}:no-expectation`); continue; }
  const b = json(`${fixtureRoot}/invalid/${f}`);
  const found = [...validateSchema(b.record, schema).map(e => `schema${e.replace(/^\$/, '')}`), ...validateRecord(b.record, b.architecture)];
  if (!found.some(c => c.startsWith(expected))) fail(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
  if (found.length === 0) fail(`invalid:${f}:not-rejected`);
}
for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) fail(`expectations:missing-fixture:${f}`);
const declared = Object.values(expectations.invalid ?? {});
for (const c of ['journey:unresolved-endpoint', 'journey:orphan-step', 'journey:dead-end-step', 'journey:failure-path-missing', 'journey:no-reachable-success', 'journey:job-role-mismatch', 'journey:recovery-target-unknown', 'step:unknown-screen', 'screen:orphan', 'screen:parent-cycle', 'trace:job-without-critical-journey', 'coverage:critical-screen-uncovered', 'coverage:recovery-journey-missing', 'activation:signal-unsupported', 'ia:route-unknown', 'ia:page-without-screen', 'ia:screen-not-visible-to-role', 'journeys:duplicate-id', 'screens:duplicate-id']) {
  if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);
}
if (!declared.includes('schema.activation.signals:minItems')) fail('expectations:uncovered-schema-rule:activation-signals');

const guidance = read('creative/experience-architecture.md');
for (const phrase of ['schemas/journey-screen-map.schema.json', 'validate-cp24-journey-screen-map.mjs', 'Site Review']) if (!guidance.includes(phrase)) fail(`guidance:missing:${phrase}`);
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['Journeys', 'CP24', 'schemas/journey-screen-map.schema.json']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const ux = read('qa/ux-judge.md');
if (!ux.includes('schemas/journey-screen-map.schema.json')) fail('ux-judge:not-wired');
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP24' && /Journey/.test(x.name))) fail('checkpoint-map:CP24-missing');
const fixtureManifest = json('evals/fixtures/manifest.json');
if (!fixtureManifest.classes?.['journey-screen-map']) fail('isolation-manifest:journey-screen-map-class');

finish();
function finish() {
  if (errors.length) {
    console.error('CP24_JOURNEY_SCREEN_MAP_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP24_JOURNEY_SCREEN_MAP_VALIDATION=PASS');
  console.log(`Journey and Screen Map schema/template, traceability, reachability, recovery coverage, activation, IA link rules, fixtures (valid=${valid.length} invalid=${invalid.length}), and CP24 wiring verified.`);
}
