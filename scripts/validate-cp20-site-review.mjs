#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(process.argv[2] ?? '.');
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const exists = (f) => fs.existsSync(path.join(root, f));
const unique = (xs) => new Set(xs).size === xs.length;
const sha256File = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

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
  if (typeof value === 'number') {
    if (rule.minimum != null && value < rule.minimum) out.push(`${at}:minimum`);
    if (rule.maximum != null && value > rule.maximum) out.push(`${at}:maximum`);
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
  for (const child of rule.allOf ?? []) out.push(...validateSchema(value, child, at));
  if (rule.if) {
    const condition = validateSchema(value, rule.if, at);
    if (!condition.length && rule.then) out.push(...validateSchema(value, rule.then, at));
    if (condition.length && rule.else) out.push(...validateSchema(value, rule.else, at));
  }
  return out;
}

function validateRecord(r) {
  const out = [];
  const pages = Array.isArray(r.pages) ? r.pages : [];
  const viewports = Array.isArray(r.viewports) ? r.viewports : [];
  const observations = Array.isArray(r.observations) ? r.observations : [];
  const journeys = Array.isArray(r.journeys) ? r.journeys : [];
  const findings = Array.isArray(r.findings) ? r.findings : [];
  const pageIds = new Set(pages.map(x => x.id));
  const viewportIds = new Set(viewports.map(x => x.id));
  const evidence = new Set(r.evidenceRefs ?? []);
  const pairs = new Set();
  const obsIds = new Set();

  if (!unique(pages.map(x => x.id))) out.push('pages:duplicate-id');
  if (!unique(viewports.map(x => x.id))) out.push('viewports:duplicate-id');
  if (!unique(observations.map(x => x.id))) out.push('observations:duplicate-id');

  for (const p of pages) {
    for (const v of p.requiredViewportIds ?? []) {
      if (!viewportIds.has(v)) out.push(`page:unknown-required-viewport:${p.id}:${v}`);
    }
  }
  for (const o of observations) {
    if (!pageIds.has(o.pageId)) out.push(`observation:unknown-page:${o.id}`);
    if (!viewportIds.has(o.viewportId)) out.push(`observation:unknown-viewport:${o.id}`);
    const pair = `${o.pageId}::${o.viewportId}`;
    if (pairs.has(pair)) out.push(`observation:duplicate-page-viewport:${pair}`);
    pairs.add(pair);
    if (o.status === 'OBSERVED') {
      if (!Array.isArray(o.evidenceRefs) || o.evidenceRefs.length === 0) out.push(`observation:evidence-required:${o.id}`);
      for (const ref of o.evidenceRefs ?? []) if (!evidence.has(ref)) out.push(`observation:unregistered-evidence:${o.id}:${ref}`);
    }
    if (r.inspectionMode === 'LIVE_BROWSER' && o.status === 'OBSERVED') {
      if (!/^[a-f0-9]{64}$/.test(o.screenshotSha256 ?? '')) out.push(`live:screenshot-digest-required:${o.id}`);
      if (typeof o.inspectionSessionRef !== 'string' || !o.inspectionSessionRef.trim()) out.push(`live:inspection-session-required:${o.id}`);
    }
  }

  for (const p of pages) for (const v of p.requiredViewportIds ?? []) {
    if (!pairs.has(`${p.id}::${v}`)) out.push(`coverage:missing-page-viewport:${p.id}:${v}`);
  }

  if ((r.scope ?? []).includes('RESPONSIVE')) {
    const mobile = viewports.filter(v => v.class === 'MOBILE');
    const desktop = viewports.filter(v => v.class === 'DESKTOP');
    if (!mobile.length || !desktop.length) out.push('responsive:mobile-and-desktop-required');
    for (const p of pages) {
      for (const v of [...mobile, ...desktop]) {
        if (!pairs.has(`${p.id}::${v.id}`)) out.push(`responsive:missing-observation:${p.id}:${v.id}`);
      }
    }
  }

  for (const j of journeys) for (const step of j.steps ?? []) {
    if (step.status === 'OBSERVED_SUCCESS' || step.status === 'OBSERVED_FAILURE') {
      if (r.inspectionMode !== 'LIVE_BROWSER') out.push(`journey:non-live-mode-claim:${j.id}:${step.id}`);
      if (!Array.isArray(step.evidenceRefs) || !step.evidenceRefs.length) out.push(`journey:evidence-required:${j.id}:${step.id}`);
      for (const ref of step.evidenceRefs ?? []) if (!evidence.has(ref)) out.push(`journey:unregistered-evidence:${j.id}:${step.id}:${ref}`);
    }
  }

  for (const f of findings) {
    if (!pageIds.has(f.pageId)) out.push(`finding:unknown-page:${f.id}`);
    if (!Array.isArray(f.evidenceRefs) || !f.evidenceRefs.length) out.push(`finding:evidence-required:${f.id}`);
    for (const ref of f.evidenceRefs ?? []) if (!evidence.has(ref)) out.push(`finding:unregistered-evidence:${f.id}:${ref}`);
    if (f.viewportId && !viewportIds.has(f.viewportId)) out.push(`finding:unknown-viewport:${f.id}`);
    if (f.journeyId && !journeys.some(j => j.id === f.journeyId)) out.push(`finding:unknown-journey:${f.id}`);
  }

  const missing = pages.some(p => (p.requiredViewportIds ?? []).some(v => !pairs.has(`${p.id}::${v}`)));
  const unobserved = observations.some(o => o.status !== 'OBSERVED');
  const critical = findings.some(f => f.severity === 'CRITICAL');
  const material = findings.some(f => ['MAJOR', 'MINOR'].includes(f.severity));
  const journeyBlocked = journeys.some(j => j.steps.some(s => ['BLOCKED', 'NOT_TESTED'].includes(s.status)));
  const journeyFailed = journeys.some(j => j.steps.some(s => s.status === 'OBSERVED_FAILURE'));
  const expected = critical ? 'BLOCKED' : (missing || unobserved || journeyBlocked ? 'PARTIAL' : (material || journeyFailed ? 'REFINE' : 'PASS'));
  if (r.disposition !== expected) out.push(`disposition:mismatch:expected:${expected}:actual:${r.disposition}`);
  if (r.disposition === 'PASS' && (r.limitations ?? []).length) out.push('pass:limitations-must-be-resolved-or-disposition-lowered');
  return out;
}

const required = [
  'research/reference-intake.md',
  'research/site-review.md',
  'schemas/site-review.schema.json',
  'templates/site-review.json',
  'scripts/validate-cp20-site-review.mjs',
  'evals/checkpoints/CP20.md',
  'evals/checkpoints/CP20/SPEC.md',
  'evals/checkpoints/CP20/EVAL.md',
  'evals/checkpoints/CP20/RESULT.md',
  'evals/checkpoints/CP20/DECISIONS.md',
  'evals/fixtures/site-review/site/index.html',
  'evals/fixtures/site-review/site/details.html',
  'evals/fixtures/site-review/records/live-review.json',
  'evals/fixtures/site-review/records/screenshots-review.json',
  'evals/fixtures/site-review/records/static-source-review.json',
  'evals/fixtures/site-review/live/desktop.png',
  'evals/fixtures/site-review/live/mobile.png',
  'evals/fixtures/site-review/live/journey-desktop.png'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);

const schema = json('schemas/site-review.schema.json');
const template = json('templates/site-review.json');
if (schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') fail('schema:draft-2020-12-required');
for (const e of validateSchema(template, schema)) fail(`template:schema:${e}`);
for (const k of schema.required ?? []) if (!(k in template)) fail(`template:missing:${k}`);
for (const [name, rec] of [['template', template]]) {
  if (rec.schemaVersion !== 1) fail(`${name}:schema-version`);
  for (const key of ['id','designProgramId','target']) if (typeof rec[key] !== 'string' || !rec[key].trim()) fail(`${name}:invalid:${key}`);
}
for (const e of validateRecord(template)) fail(`template:${e}`);

// Explicit adversarial checks for the invariants that must never regress.
const clone = (v) => JSON.parse(JSON.stringify(v));
const missingMobile = clone(template);
missingMobile.observations = missingMobile.observations.filter(o => o.viewportId !== 'mobile');
missingMobile.disposition = 'PARTIAL';
if (!validateRecord(missingMobile).some(e => e.includes('responsive:missing-observation'))) fail('negative:missing-mobile-not-blocked');
const noSession = clone(template);
delete noSession.observations[0].inspectionSessionRef;
if (!validateRecord(noSession).includes('live:inspection-session-required:obs-home-desktop')) fail('negative:live-without-session-not-blocked');
const noDigest = clone(template);
delete noDigest.observations[0].screenshotSha256;
if (!validateRecord(noDigest).includes('live:screenshot-digest-required:obs-home-desktop')) fail('negative:live-without-digest-not-blocked');
const screenshotClaimsInteraction = clone(template);
screenshotClaimsInteraction.inspectionMode = 'PROVIDED_SCREENSHOTS';
screenshotClaimsInteraction.journeys[0].steps[0].status = 'OBSERVED_SUCCESS';
screenshotClaimsInteraction.journeys[0].steps[0].evidenceRefs = ['screenshot-home-desktop'];
if (!validateRecord(screenshotClaimsInteraction).some(e => e.includes('journey:non-live-mode-claim'))) fail('negative:screenshot-mode-live-journey-not-blocked');
const criticalPass = clone(template);
criticalPass.findings = [{id:'critical-1',severity:'CRITICAL',category:'INTERACTION',pageId:'home',summary:'Core action is unavailable.',impact:'The primary user journey cannot complete.',recommendation:'Restore the primary action and retest.',evidenceRefs:['screenshot-home-desktop']}];
criticalPass.disposition = 'PASS';
if (!validateRecord(criticalPass).includes('disposition:mismatch:expected:BLOCKED:actual:PASS')) fail('negative:critical-pass-not-blocked');

// Executed evidence records: live local fixture, screenshot-only, and static-source.
// These are deterministic checks over committed evidence: files must exist inside the
// fixture root and every screenshot digest must match the actual PNG bytes.
const fixtureRoot = path.join(root, 'evals', 'fixtures', 'site-review');
const recordsDir = path.join(fixtureRoot, 'records');
if (!fs.existsSync(recordsDir)) fail('records:missing-directory');
else {
  for (const file of fs.readdirSync(recordsDir).filter((f) => f.endsWith('.json')).sort()) {
    const label = `record:${file}`;
    let record;
    try { record = JSON.parse(fs.readFileSync(path.join(recordsDir, file), 'utf8')); }
    catch { fail(`${label}:unreadable`); continue; }
    for (const e of validateSchema(record, schema)) fail(`${label}:schema:${e}`);
    for (const e of validateRecord(record)) fail(`${label}:${e}`);
    const refs = new Set(record.evidenceRefs ?? []);
    for (const o of record.observations ?? []) for (const ref of o.evidenceRefs ?? []) refs.add(ref);
    for (const j of record.journeys ?? []) for (const step of j.steps ?? []) for (const ref of step.evidenceRefs ?? []) refs.add(ref);
    for (const finding of record.findings ?? []) for (const ref of finding.evidenceRefs ?? []) refs.add(ref);
    for (const ref of refs) {
      const abs = path.resolve(fixtureRoot, ref);
      if (!abs.startsWith(fixtureRoot + path.sep)) fail(`${label}:evidence-escape:${ref}`);
      else if (!fs.existsSync(abs)) fail(`${label}:missing-evidence:${ref}`);
    }
    for (const o of record.observations ?? []) {
      if (!o.screenshotSha256) continue;
      const ref = (o.evidenceRefs ?? []).find((candidate) => /\.png$/i.test(candidate));
      if (!ref) { fail(`${label}:digest-without-png:${o.id}`); continue; }
      const abs = path.resolve(fixtureRoot, ref);
      if (fs.existsSync(abs) && sha256File(abs) !== o.screenshotSha256) fail(`${label}:screenshot-hash:${o.id}`);
    }
  }
}

const router = read('research/router.md');
const intake = read('research/reference-intake.md');
for (const phrase of ['user/project references first','idea or brief only','asks for research','original direction']) if (!intake.toLowerCase().includes(phrase)) fail(`reference-intake:missing:${phrase}`);
if (!router.includes('research/reference-intake.md')) fail('router:not-wired-to-reference-intake');
const skill = read('SKILL.md');
for (const phrase of ['research/site-review.md','schemas/site-review.schema.json','CP20']) if (!skill.includes(phrase)) fail(`skill:not-wired:${phrase}`);
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['Site Review','CP20','browser_recon']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP20' && /Site Review/.test(x.name))) fail('checkpoint-map:CP20-missing');

if (errors.length) {
  console.error('CP20_SITE_REVIEW_VALIDATION=FAIL');
  for (const e of errors) console.error(`- ${e}`);
  process.exit(2);
}
console.log('CP20_SITE_REVIEW_VALIDATION=PASS');
console.log('Reference intake precedence, site review schema/template, page-viewport coverage, evidence boundaries, journey claims, disposition, and CP20 wiring verified.');
