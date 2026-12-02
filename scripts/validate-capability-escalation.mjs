#!/usr/bin/env node
// Capability Escalation contract gate (PHASE-10, upgrade-foundation).
//
// Enforces schemas/capability-requirement.schema.json plus the policy
// invariants a JSON schema alone cannot express:
//   1. capability-first, provider-neutral — the required capability must be a
//      semantic id from the canonical capability registry; provider/model
//      names in the record are a leak and are blocked;
//   2. availability is evidence-bound — a concrete availability claim requires
//      HOST_CATALOG or PROVIDER_PROBE provenance with evidence; UNKNOWN pairs
//      only with UNKNOWN provenance (unknown is recorded as UNKNOWN, never
//      assumed) and forbids an asserted quality impact;
//   3. the phase's critical invariant — a REQUIRED capability that is not
//      available must escalate: the resolver asks the host catalog for real
//      availability/catalog data; silent degradation (no escalation, or an
//      asserted NONE impact, or a "quality-preserving fallback" that would
//      make REQUIRED meaningless) is blocked;
//   4. escalation discipline — OPTIONAL never escalates, ELIGIBLE requires
//      host-catalog evidence, and the user's switch/continue/fallback/pause/
//      stop control is recorded where an outcome must be chosen.
// Fail-closed: any structural or policy failure exits 2.
// `--resolve <record>` mode is the bounded escalation behavior itself: it
// stages an escalation request to the host for a REQUIRED unavailable
// capability (exit 3 when the host must be asked; it never fabricates a
// provider, model, quota, or credential state).
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const resolveIdx = args.indexOf('--resolve');
const resolveTarget = resolveIdx !== -1;
const positional = args.filter((a, i) => a !== '--resolve' && !(resolveIdx !== -1 && i === resolveIdx + 1));
const root = path.resolve(positional[0] ?? '.');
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

// ---------- capability-requirement policy (deterministic) ----------
// Availability states are the canonical provider-state vocabulary plus UNKNOWN
// (the coupling is asserted against schemas/provider-state.schema.json below).
const PROVIDER_STATES = ['AVAILABLE', 'READ_ONLY', 'UNAVAILABLE', 'MISCONFIGURED', 'AUTH_REQUIRED',
  'PERMISSION_REQUIRED', 'QUOTA_LIMITED', 'INSTALLABLE', 'STARTABLE', 'PAID_REQUIRED',
  'UNSUPPORTED', 'TEMPORARILY_FAILED'];
const PLACEHOLDER_LEXICON = /\blorem\b|\bipsum\b|\bplaceholder\b|\bdummy\b|\btbd\b|\bxxx\b|coming soon|sample text|example text|to be decided/i;
// Provider/model vocabulary never belongs in the semantic record — provider
// names live in host/provider catalogs (master contract §6).
const PROVIDER_LEXICON = /\bfigma\b|\bstitch\b|\bplaywright\b|\bsearxng\b|\bagent-browser\b|\bhost-browser\b|\bopenai\b|\banthropic\b|\bclaude\b|\bgpt-?\d*\b|\bgemini\b|\bmidjourney\b|\bdall-?e\b|\bstable diffusion\b|\bflux\b|\bsora\b|\bveo\b/i;

const hasEvidence = (x) => Array.isArray(x) && x.length > 0;

// Returns policy errors; empty array means the record is admissible.
function capabilityRequirementErrors(r) {
  const out = [];

  // (0) Record-level grounding.
  if (!hasEvidence(r.evidenceRefs)) out.push('evidence-required');
  for (const [field, text] of [['reason', r.reason], ['availabilityProvenance', r.availabilityProvenance?.note], ['qualityImpact', r.qualityImpact?.note]]) {
    if (text != null && PLACEHOLDER_LEXICON.test(text)) out.push(`placeholder-blocked:${field}`);
  }

  // (1) Capability-first, provider-neutral: the capability must exist in the
  // canonical semantic registry; no provider/model vocabulary in the record.
  if (!CAPABILITY_IDS.has(r.capability)) out.push(`capability:unknown-id:${r.capability}`);
  const leakFields = [r.reason, r.outputDependency?.note, r.availabilityProvenance?.note,
    r.qualityImpact?.note, r.escalation?.note, r.escalation?.hostCatalog?.note]
    .filter(t => t != null);
  for (const t of leakFields) {
    if (PROVIDER_LEXICON.test(t)) { out.push('provider-leak'); break; }
  }

  // (2) Dependency must name an output class or a phase step.
  if (!(r.outputDependency?.outputClass || r.outputDependency?.phaseStep)) out.push('dependency:required');

  // (3) Availability is evidence-bound.
  const avail = r.currentAvailability;
  const source = r.availabilityProvenance?.source;
  if (avail === 'UNKNOWN') {
    if (source !== 'UNKNOWN') out.push('availability:unknown-needs-unknown-source');
  } else {
    if (source === 'UNKNOWN') out.push('availability:concrete-needs-evidence-source');
    if (!hasEvidence(r.availabilityProvenance?.evidenceRefs)) out.push('availability:unproven-available-blocked');
  }
  // Unknown availability never asserts a quality impact (unknown is a valid state).
  if (avail === 'UNKNOWN' && r.importance !== 'OPTIONAL' && r.qualityImpact?.level !== 'UNKNOWN') {
    out.push('quality-impact:unknown-availability-blocked');
  }

  // (4) The phase's critical invariant: a REQUIRED capability that is not
  // available must escalate — the resolver asks the host catalog for real
  // availability/catalog data. Silent degradation is blocked in all three
  // shapes: no escalation path, an asserted no-impact, or a claimed
  // quality-preserving fallback (which would make REQUIRED meaningless).
  const unavailable = avail !== 'AVAILABLE' && avail !== 'UNKNOWN';
  if (r.importance === 'REQUIRED' && unavailable) {
    if (r.escalation?.eligibility !== 'ELIGIBLE') {
      out.push('escalation:required-unavailable-must-escalate');
    }
    if (r.qualityImpact?.level !== 'MATERIAL' && r.qualityImpact?.level !== 'BLOCKING') {
      out.push('quality-impact:required-unavailable-must-be-material-or-blocking');
    }
    if (r.fallbackClass === 'PRESERVES_QUALITY_CLASS') {
      out.push('required:fallback-class-contradiction');
    }
  }
  // A non-REQUIRED capability that is unavailable never claims zero impact silently.
  if (r.importance !== 'OPTIONAL' && unavailable && r.qualityImpact?.level === 'NONE') {
    out.push('quality-impact:none-blocked');
  }

  // (5) Escalation discipline: OPTIONAL never escalates (minimum sufficient
  // work); ELIGIBLE stages an ask to the host (the host's answer re-enters as
  // hostCatalog evidence — never a fabricated answer), and host-catalog
  // evidence is only meaningful on an ELIGIBLE escalation.
  if (r.importance === 'OPTIONAL' && r.escalation?.eligibility !== 'NOT_REQUIRED') {
    out.push('escalation:optional-must-not-escalate');
  }
  if (r.escalation?.hostCatalog && r.escalation?.eligibility !== 'ELIGIBLE') {
    out.push('escalation:host-catalog-needs-eligible');
  }

  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/capability-requirement.schema.json',
  'core/capability-escalation.md',
  'evals/fixtures/capability-escalation/valid.required-escalated.json',
  'evals/fixtures/capability-escalation/valid.required-escalation-pending.json',
  'evals/fixtures/capability-escalation/valid.optional-unbacked.json',
  'evals/fixtures/capability-escalation/valid.required-unknown.json',
  'evals/fixtures/capability-escalation/required-unavailable-no-escalation.json',
  'evals/fixtures/capability-escalation/fabricated-availability.json',
  'evals/fixtures/capability-escalation/optional-escalation.json',
  'evals/fixtures/capability-escalation/preserving-fallback-required.json',
  'evals/fixtures/capability-escalation/unknown-asserted-impact.json',
  'evals/fixtures/capability-escalation/provider-leak.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/capability-requirement.schema.json');
const capabilitySchema = readJson('schemas/capability.schema.json');
const providerStateSchema = readJson('schemas/provider-state.schema.json');
const capabilitiesRegistry = readJson('registries/capabilities.json');
const outputClasses = readJson('registries/output-classes.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
const broker = read('capabilities/broker.md');
const recovery = read('capabilities/recovery.md');

// The semantic capability registry is the in-repo capability catalog; the host
// runtime remains the source of truth for actual availability.
const CAPABILITY_IDS = new Set(Object.keys(capabilitiesRegistry.capabilities ?? {}));
const OUTPUT_CLASS_IDS = new Set(Object.keys(outputClasses.classes ?? {}));

need(skill.includes('schemas/capability-requirement.schema.json'), 'skill:schema-reference');
need(skill.includes('core/capability-escalation.md'), 'skill:guidance-reference');
for (const term of ['REQUIRED', 'PREFERRED', 'OPTIONAL']) need(skill.includes(term), `skill:routing-term:${term}`);
need(arch.includes('## 8.4 Capability escalation'), 'architecture:escalation-section');
need(arch.includes('schemas/capability-requirement.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['capability-escalation']), 'isolation-manifest:capability-escalation-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');
need(read('scripts/validate-schemas.mjs').includes("'schemas/capability-requirement.schema.json'"), 'presence-list:capability-requirement');

// ---------- reconciliation / separation asserts ----------
// The CP2 capability schema keeps owning capability-family shape (providers,
// operations, fallback, recovery, degradation, provider selection); the
// requirement record adds the escalation semantics, it does not fork them.
for (const k of ['requiredOperations', 'fallback', 'recovery', 'degradation', 'providerSelection']) {
  need(capabilitySchema.required?.includes(k) || capabilitySchema.properties?.[k] !== undefined, `capability-schema:must-retain:${k}`);
}
// The 16-capability registry — including the intentional unbacked status of
// procedural/vector/motion/3D generation — stays canonical and untouched.
for (const id of ['research', 'browser_recon', 'asset_research', 'asset_generation', 'typography_research',
  'motion_research', 'design_system', 'visual_qa', 'ux_qa', 'visual_workbench', 'visual_artifact_generation',
  'visual_inspection', 'procedural_visual_generation', 'vector_artifact_generation',
  'motion_artifact_generation', '3d_artifact_generation']) {
  need(CAPABILITY_IDS.has(id), `registry:must-retain:${id}`);
  if (['procedural_visual_generation', 'vector_artifact_generation', 'motion_artifact_generation', '3d_artifact_generation'].includes(id)) {
    need((capabilitiesRegistry.capabilities[id].providers ?? []).length === 0, `registry:unbacked-must-stay-unbacked:${id}`);
  }
}
// Availability vocabulary is borrowed from the provider-state contract, not forked.
for (const s of PROVIDER_STATES) {
  need(providerStateSchema.properties?.state?.enum?.includes(s), `provider-state:must-retain:${s}`);
}
// Escalation routes through the broker and the canonical recovery ladder —
// it must not replace them.
need(broker.includes('Never pick a provider because it is configured'), 'broker:must-retain:selection-rule');
need(broker.includes('Human action'), 'broker:must-retain:human-action');
need(recovery.includes('TASK-APPROVED DEGRADATION'), 'recovery:must-retain:degradation');
need(recovery.includes('STOP WITH RESUME POINT'), 'recovery:must-retain:stop-with-resume-point');
// Model-handoff territory (PHASE-11) must not be pre-owned: no model selection
// or handoff-record fields in the requirement record.
for (const k of ['modelId', 'providerId', 'handoffRecord', 'resumePoint']) {
  need(!(k in (schema.properties ?? {})), `capability-requirement:must-not-own-model-handoff-field:${k}`);
}
// No score worship (master contract §8).
for (const k of ['score', 'overallScore', 'rating', 'numericScore', 'confidenceScore']) {
  need(!(k in (schema.properties ?? {})), `capability-requirement:must-not-own-score-field:${k}`);
}

// ---------- guidance content ----------
const guidance = read('core/capability-escalation.md');
for (const term of [
  'schemas/capability-requirement.schema.json', 'scripts/validate-capability-escalation.mjs',
  'REQUIRED', 'PREFERRED', 'OPTIONAL', 'UNKNOWN', 'HOST_CATALOG', 'PROVIDER_PROBE',
  'ELIGIBLE', 'NOT_ELIGIBLE', 'NOT_REQUIRED', 'SWITCH', 'CONTINUE', 'FALLBACK', 'PAUSE', 'STOP',
  'host catalog', 'PRESERVES_QUALITY_CLASS', 'DEGRADED_WITH_DECLARED_LOSS', 'NO_FALLBACK',
  'registries/capabilities.json', 'capabilities/broker.md', 'capabilities/recovery.md',
  'single-model', 'does not replace or overwrite', 'No implementation leakage'
]) need(guidance.includes(term), `guidance:${term}`);
need(/fail closed/i.test(guidance), 'guidance:fail-closed');
need(/never fabricat/i.test(guidance), 'guidance:no-fabrication');
need(/no score/i.test(guidance), 'guidance:no-score');
need(!PROVIDER_LEXICON.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positives pass; negatives blocked for the RIGHT reason ----------
const fixtures = Object.fromEntries([
  ['validRequiredEscalated', 'evals/fixtures/capability-escalation/valid.required-escalated.json'],
  ['validRequiredEscalationPending', 'evals/fixtures/capability-escalation/valid.required-escalation-pending.json'],
  ['validOptionalUnbacked', 'evals/fixtures/capability-escalation/valid.optional-unbacked.json'],
  ['validRequiredUnknown', 'evals/fixtures/capability-escalation/valid.required-unknown.json'],
  ['requiredUnavailableNoEscalation', 'evals/fixtures/capability-escalation/required-unavailable-no-escalation.json'],
  ['fabricatedAvailability', 'evals/fixtures/capability-escalation/fabricated-availability.json'],
  ['optionalEscalation', 'evals/fixtures/capability-escalation/optional-escalation.json'],
  ['preservingFallbackRequired', 'evals/fixtures/capability-escalation/preserving-fallback-required.json'],
  ['unknownAssertedImpact', 'evals/fixtures/capability-escalation/unknown-asserted-impact.json'],
  ['providerLeak', 'evals/fixtures/capability-escalation/provider-leak.json']
].map(([k, f]) => [k, readJson(f)]));

const positiveControls = [fixtures.validRequiredEscalated, fixtures.validRequiredEscalationPending, fixtures.validOptionalUnbacked, fixtures.validRequiredUnknown];
for (const [i, r] of positiveControls.entries()) {
  for (const e of validateSchema(r, schema)) errors.push(`positive[${i}]:schema:${e}`);
  for (const e of capabilityRequirementErrors(r)) errors.push(`positive[${i}]:policy:${e}`);
  // Output-class grounding: a declared outputClass must exist in the registry.
  const oc = r.outputDependency?.outputClass;
  if (oc && !OUTPUT_CLASS_IDS.has(oc)) errors.push(`positive[${i}]:output-class:${oc}`);
}

// All negatives must be structurally schema-valid — every rejection below
// must come from the policy invariants, not from missing fields (no tautology).
const negatives = [
  ['required-unavailable-no-escalation', fixtures.requiredUnavailableNoEscalation,
    ['escalation:required-unavailable-must-escalate'],
    ['quality-impact:required-unavailable', 'required:fallback-class-contradiction', 'availability:unproven-available-blocked', 'capability:unknown-id', 'provider-leak', 'evidence-required', 'dependency:required']],
  ['fabricated-availability', fixtures.fabricatedAvailability,
    ['availability:unproven-available-blocked'],
    ['escalation:required-unavailable-must-escalate', 'availability:concrete-needs-evidence-source', 'quality-impact:none-blocked', 'evidence-required']],
  ['optional-escalation', fixtures.optionalEscalation,
    ['escalation:optional-must-not-escalate'],
    ['escalation:host-catalog-needs-eligible', 'escalation:required-unavailable-must-escalate', 'quality-impact:none-blocked', 'evidence-required']],
  ['preserving-fallback-required', fixtures.preservingFallbackRequired,
    ['required:fallback-class-contradiction'],
    ['escalation:required-unavailable-must-escalate', 'quality-impact:required-unavailable', 'availability:unproven-available-blocked', 'evidence-required']],
  ['unknown-asserted-impact', fixtures.unknownAssertedImpact,
    ['quality-impact:unknown-availability-blocked'],
    ['escalation:required-unavailable-must-escalate', 'availability:concrete-needs-evidence-source', 'availability:unproven-available-blocked', 'escalation:optional-must-not-escalate', 'evidence-required']],
  ['provider-leak', fixtures.providerLeak,
    ['provider-leak'],
    ['escalation:required-unavailable-must-escalate', 'quality-impact:none-blocked', 'availability:unproven-available-blocked', 'escalation:optional-must-not-escalate', 'capability:unknown-id', 'evidence-required']]
];
for (const [name, r, expected, forbidden] of negatives) {
  for (const e of validateSchema(r, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
  const policy = capabilityRequirementErrors(r);
  for (const frag of expected) {
    need(policy.some(e => e.startsWith(frag)), `negative-not-blocked:${name}:expected:${frag}:got:${JSON.stringify(policy)}`);
  }
  for (const frag of forbidden) {
    need(!policy.some(e => e.startsWith(frag)), `negative-misfire:${name}:forbidden:${frag}:got:${JSON.stringify(policy)}`);
  }
}

// Detector separation: the same checks that block each negative pass the
// positive records (the contract is the policy, not the grammar).
need(positiveControls.every(r => capabilityRequirementErrors(r).length === 0), 'detector:positive-control-failed');

if (errors.length) {
  console.error('CAPABILITY_ESCALATION_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}

// ---------- --resolve mode: the bounded escalation behavior itself ----------
// Asks the HOST for real availability/catalog data when a REQUIRED capability
// is unavailable. It never fabricates a better model, provider, tool, quota,
// or credential state: without host-catalog evidence the only outcome is an
// escalation request to the host (exit 3), with user control recorded.
if (resolveTarget) {
  const file = args[resolveIdx + 1];
  if (!file) { console.error('RESOLVE_MODE_REQUIRES_A_RECORD'); process.exit(2); }
  const r = readJson(file);
  const structural = [...validateSchema(r, schema), ...capabilityRequirementErrors(r)];
  if (structural.length) {
    console.error('CAPABILITY_ESCALATION_CONTRACT_FAIL');
    for (const e of structural) console.error(e);
    process.exit(2);
  }
  const unavailable = r.currentAvailability !== 'AVAILABLE' && r.currentAvailability !== 'UNKNOWN';
  if (r.importance === 'REQUIRED' && unavailable) {
    if (hasEvidence(r.escalation?.hostCatalog?.evidenceRefs)) {
      console.log(`ESCALATION_REQUEST_STAGED capability=${r.capability} state=${r.currentAvailability} userDecision=${r.escalation.userDecision ?? 'UNSET'} statePreservation=durable-state-bound resume=before-next-step`);
      process.exit(0);
    }
    console.log(`ESCALATION_REQUEST_REQUIRED capability=${r.capability} state=${r.currentAvailability} ask=host-catalog provide=provider-state+availability-evidence forbid=fabricated-model-provider-quota-credential`);
    process.exit(3);
  }
  console.log(`NO_ESCALATION_REQUIRED capability=${r.capability} importance=${r.importance} state=${r.currentAvailability}`);
  process.exit(0);
}

console.log('CAPABILITY_ESCALATION_CONTRACT_OK records=10 negatives=6 failClosed=true importance=3 provenance=3 escalation=BOUND');
