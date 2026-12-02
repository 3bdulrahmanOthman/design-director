#!/usr/bin/env node
// Model Handoff contract gate (PHASE-11, upgrade-foundation).
//
// Enforces schemas/model-handoff.schema.json plus the policy invariants a
// JSON schema alone cannot express:
//   1. fail-closed completeness — a READY handoff requires every state
//      section accounted for: PRESERVED sections have non-empty refs,
//      ABSENT_JUSTIFIED sections have a grounded justification and really
//      have no refs; if preservation cannot be established the disposition
//      must be BLOCKED (never a silently lossy "ready" checkpoint);
//   2. resume-from-checkpoint — the destination resumes from the checkpoint;
//      a record describing the transition as reconstructing the history from
//      memory/session is a silent workflow restart and is blocked;
//   3. escalation consumption — an ESCALATION_SWITCH handoff must reference
//      the open capability-requirement records; the handoff never re-declares
//      capability availability (no availability/userDecision fields) and
//      never names a provider or model (provider-leak);
//   4. separation — a model switch is not independent review (no
//      independence claim in the record), and the handoff acquires no
//      finish/quality/asset/render ownership.
// Fail-closed: any structural or policy failure exits 2.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const root = path.resolve(args[0] ?? '.');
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

// ---------- model-handoff policy (deterministic) ----------
const PLACEHOLDER_LEXICON = /\blorem\b|\bipsum\b|\bplaceholder\b|\bdummy\b|\btbd\b|\bxxx\b|coming soon|sample text|example text|to be decided/i;
// Provider/model vocabulary never belongs in the semantic record — the host
// owns model selection and names live in host catalogs (master contract §6).
const PROVIDER_LEXICON = /\bfigma\b|\bstitch\b|\bplaywright\b|\bsearxng\b|\bagent-browser\b|\bhost-browser\b|\bopenai\b|\banthropic\b|\bclaude\b|\bgpt-?\d*\b|\bgemini\b|\bmidjourney\b|\bdall-?e\b|\bstable diffusion\b|\bflux\b|\bsora\b|\bveo\b/i;
// A model switch is not independent review — the record never claims reviewer
// independence for the destination (PHASE-12 territory).
const INDEPENDENCE_LEXICON = /\bindependent(ly)? review\b|\bindependence\b|\bindependent (judge|lens|reviewer)/i;
// The destination resumes from the checkpoint; describing the transition as
// reconstructing the history from memory/session is a silent restart.
const isReconstructionClaim = (t) =>
  /\breconstruct/i.test(t) && /\bfrom\s+(memory|session|context|the\s+session|session\s+memory)\b/i.test(t)
  || /\breplay\w*\s+(the\s+)?(raw\s+)?(transcript|history|session)/i.test(t);

const hasEvidence = (x) => Array.isArray(x) && x.length > 0;
const present = (v) => v != null && (typeof v === 'string' ? v.length > 0 : Array.isArray(v) ? v.length > 0 : false);

// The canonical state sections (order-stable, versioned here).
const SECTIONS = ['current_phase', 'output_class', 'visual_world', 'identity_territory',
  'creative_search', 'selected_concept', 'asset_plan', 'north_star', 'qa_findings',
  'gate_state', 'evaluation', 'decisions', 'open_questions', 'recovery_escalation'];

const sectionRef = (r, section) => {
  const s = r.stateSnapshot ?? {};
  switch (section) {
    case 'current_phase': return s.currentPhase;
    case 'output_class': return s.outputClass;
    case 'visual_world': return s.visualWorldRef;
    case 'identity_territory': return s.identityTerritoryRefs;
    case 'creative_search': return s.creativeSearchRefs;
    case 'selected_concept': return s.selectedConceptRef;
    case 'asset_plan': return s.assetPlanRef;
    case 'north_star': return s.northStarRefs;
    case 'qa_findings': return s.qaFindingsRefs;
    case 'gate_state': return s.gateRefs;
    case 'evaluation': return s.evaluationRefs;
    case 'decisions': return s.decisionRefs;
    case 'open_questions': return s.openQuestionRefs;
    case 'recovery_escalation': return null; // declared via pendingNote + refs
    default: return null;
  }
};

// Returns policy errors; empty array means the record is admissible.
function modelHandoffErrors(r) {
  const out = [];

  // (0) Record-level grounding.
  if (!hasEvidence(r.evidenceRefs)) out.push('evidence-required');
  for (const [field, text] of [
    ['reason', r.reason?.note], ['checkpoint', r.checkpoint?.note],
    ['pendingNote', r.stateSnapshot?.pendingNote],
    ['characteristics', r.requiredModelCharacteristics?.note],
    ['blockedReason', r.blockedReason]
  ]) {
    if (text != null && PLACEHOLDER_LEXICON.test(text)) out.push(`placeholder-blocked:${field}`);
  }

  // (1) Completeness coverage: every section declared exactly once. Coverage
  // is policy-owned (the schema minItems is deliberately below the section
  // count), and a missing declaration is part of the state errors that feed
  // the phase's critical invariant.
  const stateErrors = [];
  const seen = new Map();
  for (const c of (r.completeness ?? [])) {
    if (seen.has(c.section)) out.push(`completeness:duplicate-section:${c.section}`);
    else seen.set(c.section, c);
  }
  for (const s of SECTIONS) if (!seen.has(s)) {
    out.push(`completeness:section-missing:${s}`);
    stateErrors.push(`completeness:section-missing:${s}`);
  }

  // (2) Per-section consistency.
  for (const [section, c] of seen) {
    if (c.status === 'PRESERVED') {
      if (section === 'recovery_escalation') {
        if (!(r.stateSnapshot?.pendingNote && r.stateSnapshot.pendingNote.length >= 10)) {
          stateErrors.push(`handoff:preserved-section-empty:${section}`);
        }
      } else if (!present(sectionRef(r, section))) {
        stateErrors.push(`handoff:preserved-section-empty:${section}`);
      }
    } else {
      if (!(c.justification && c.justification.length >= 10)) {
        stateErrors.push(`handoff:absence-needs-justification:${section}`);
      }
      if (section !== 'recovery_escalation' && present(sectionRef(r, section))) {
        stateErrors.push(`handoff:completeness-contradiction:${section}`);
      }
    }
  }
  out.push(...stateErrors);

  // (3) The phase's critical invariant: a READY handoff requires complete
  // preserved state. If anything about the state sections is inconsistent
  // (missing declaration, empty preserved section, unjustified or
  // contradicted absence), the checkpoint cannot be consumed as READY — the
  // honest disposition is BLOCKED with a blockedReason.
  if (r.disposition === 'READY' && stateErrors.length) {
    out.push('handoff:ready-requires-preserved-state');
  }

  // (4) A BLOCKED disposition must say what could not be preserved.
  if (r.disposition === 'BLOCKED' && !(r.blockedReason && r.blockedReason.length >= 10)) {
    out.push('handoff:blocked-reason-required');
  }

  // (5) Resume discipline: from the checkpoint, never a reconstruction.
  for (const [field, text] of [['reason', r.reason?.note], ['checkpoint', r.checkpoint?.note],
    ['pendingNote', r.stateSnapshot?.pendingNote], ['characteristics', r.requiredModelCharacteristics?.note]]) {
    if (text != null && isReconstructionClaim(text)) { out.push('handoff:reconstruction-claim-blocked'); break; }
  }

  // (6) Escalation consumption: an escalation-driven switch references the
  // open capability-requirement records (the handoff consumes escalation,
  // never replaces or re-declares it).
  if (r.reason?.class === 'ESCALATION_SWITCH' && !hasEvidence(r.stateSnapshot?.pendingEscalationRefs)) {
    out.push('handoff:escalation-switch-needs-escalation-refs');
  }

  // (7) Provider neutrality: capability ids must exist in the semantic
  // registry; no provider/model vocabulary anywhere in the record.
  const capabilityItems = r.requiredModelCharacteristics?.capabilities ?? [];
  for (const item of capabilityItems) {
    if (!CAPABILITY_IDS.has(item.capability)) out.push(`handoff:capability:unknown-id:${item.capability}`);
  }
  const leakFields = [r.reason?.note, r.checkpoint?.note, r.stateSnapshot?.pendingNote,
    r.requiredModelCharacteristics?.note, r.blockedReason]
    .concat(capabilityItems.map(i => i.reason).filter(t => t != null))
    .filter(t => t != null);
  for (const t of leakFields) {
    if (PROVIDER_LEXICON.test(t)) { out.push('provider-leak'); break; }
  }

  // (8) Separation: no independence claim (a model switch is not independent
  // review) and no output-class drift.
  for (const t of leakFields) {
    if (INDEPENDENCE_LEXICON.test(t)) { out.push('handoff:independence-claim-blocked'); break; }
  }
  if (r.stateSnapshot?.outputClass && !OUTPUT_CLASS_IDS.has(r.stateSnapshot.outputClass)) {
    out.push(`output-class:unknown:${r.stateSnapshot.outputClass}`);
  }

  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/model-handoff.schema.json',
  'core/model-handoff.md',
  'evals/fixtures/model-handoff/valid.escalation-switch.json',
  'evals/fixtures/model-handoff/valid.context-limit.json',
  'evals/fixtures/model-handoff/valid.session-boundary.json',
  'evals/fixtures/model-handoff/valid.blocked-state-loss.json',
  'evals/fixtures/model-handoff/ready-incomplete-state.json',
  'evals/fixtures/model-handoff/unjustified-absence.json',
  'evals/fixtures/model-handoff/reconstruction-resume.json',
  'evals/fixtures/model-handoff/escalation-switch-no-refs.json',
  'evals/fixtures/model-handoff/provider-leak.json',
  'evals/fixtures/model-handoff/independence-claim.json',
  'evals/fixtures/model-handoff/blocked-without-reason.json',
  'evals/fixtures/model-handoff/completeness-contradiction.json',
  'evals/fixtures/model-handoff/missing-section.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/model-handoff.schema.json');
const cp9HandoffSchema = readJson('schemas/handoff-record.schema.json');
const recoverySchema = readJson('schemas/recovery-record.schema.json');
const capabilityRequirementSchema = readJson('schemas/capability-requirement.schema.json');
const capabilitiesRegistry = readJson('registries/capabilities.json');
const outputClasses = readJson('registries/output-classes.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
const broker = read('capabilities/broker.md');
const recovery = read('capabilities/recovery.md');
const stateDoc = read('core/state.md');
const contextPackets = read('core/context-packets.md');

// The semantic capability registry is the in-repo capability catalog; the host
// runtime remains the source of truth for actual model availability/selection.
const CAPABILITY_IDS = new Set(Object.keys(capabilitiesRegistry.capabilities ?? {}));
const OUTPUT_CLASS_IDS = new Set(Object.keys(outputClasses.classes ?? {}));

need(skill.includes('schemas/model-handoff.schema.json'), 'skill:schema-reference');
need(skill.includes('core/model-handoff.md'), 'skill:guidance-reference');
need(skill.toLowerCase().includes('model handoff'), 'skill:routing-term');
need(skill.toLowerCase().includes('resume from the checkpoint'), 'skill:resume-term');
need(skill.toLowerCase().includes('independent review'), 'skill:independence-separation');
need(arch.includes('## 8.5 Model handoff'), 'architecture:handoff-section');
need(arch.includes('schemas/model-handoff.schema.json'), 'architecture:schema-reference');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['model-handoff']), 'isolation-manifest:model-handoff-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');
need(read('scripts/validate-schemas.mjs').includes("'schemas/model-handoff.schema.json'"), 'presence-list:model-handoff');

// ---------- reconciliation / separation asserts ----------
// Distinct from the CP9 design→implementation handoff: that contract keeps its
// downstream-implementation boundary, and neither record owns the other's fields.
need(cp9HandoffSchema.properties?.implementationBoundary?.const === 'DOWNSTREAM_IMPLEMENTATION', 'cp9-handoff:must-retain:implementation-boundary');
need((cp9HandoffSchema.required ?? []).includes('implementationBoundary'), 'cp9-handoff:must-retain:required-boundary');
for (const k of ['checkpoint', 'resumePoint', 'requiredModelCharacteristics']) {
  need(!(k in (cp9HandoffSchema.properties ?? {})), `cp9-handoff:must-not-own-model-handoff-field:${k}`);
}
for (const k of ['implementationBoundary', 'sourceDesignRef', 'acceptanceCriteria', 'doNotRedesign']) {
  need(!(k in (schema.properties ?? {})), `model-handoff:must-not-own-cp9-field:${k}`);
}
// Reuse, not duplicate, the resume-point infra.
for (const k of ['statePreservation']) {
  need((recoverySchema.required ?? []).includes(k), `recovery-record:must-retain:${k}`);
}
need(recoverySchema.properties?.statePreservation?.required?.includes('checkpointId'), 'recovery-record:must-retain:checkpointId');
need(recoverySchema.properties?.statePreservation?.required?.includes('resumePoint'), 'recovery-record:must-retain:resumePoint');
need(stateDoc.includes('resumePoint'), 'core-state:must-retain:resumePoint');
need(contextPackets.includes('HANDOFF'), 'context-packets:must-retain:HANDOFF-type');
// The handoff consumes capability escalation; it never re-declares capability
// availability and never selects a model (host-owned, PHASE-10 boundary held
// in both directions).
for (const k of ['currentAvailability', 'availabilityProvenance', 'userDecision', 'fallbackClass', 'qualityImpact']) {
  need(!(k in (schema.properties ?? {})), `model-handoff:must-not-own-capability-escalation-field:${k}`);
}
for (const k of ['modelId', 'providerId', 'handoffRecord', 'resumePoint']) {
  need(!(k in (capabilityRequirementSchema.properties ?? {})), `capability-requirement:must-not-own-model-handoff-field:${k}`);
}
// No score worship (master contract §8); no finish/quality/asset/render
// ownership (earlier-phase territory); no independence ownership (PHASE-12).
for (const k of ['score', 'overallScore', 'rating', 'numericScore', 'confidenceScore']) {
  need(!(k in (schema.properties ?? {})), `model-handoff:must-not-own-score-field:${k}`);
}
for (const k of ['finishDisposition', 'craftDisposition', 'renderAttestation', 'bolderClassification', 'wholePageDisposition', 'assetLifecycle']) {
  need(!(k in (schema.properties ?? {})), `model-handoff:must-not-own-earlier-phase-field:${k}`);
}
for (const k of ['independentReview', 'independence', 'judgeLenses']) {
  need(!(k in (schema.properties ?? {})), `model-handoff:must-not-own-independence-field:${k}`);
}
// Escalation routes through the broker and the canonical recovery ladder —
// the handoff bridges models, it does not replace that machinery.
need(broker.includes('Never pick a provider because it is configured'), 'broker:must-retain:selection-rule');
need(recovery.includes('TASK-APPROVED DEGRADATION'), 'recovery:must-retain:degradation');
need(recovery.includes('STOP WITH RESUME POINT'), 'recovery:must-retain:stop-with-resume-point');

// ---------- guidance content ----------
const guidance = read('core/model-handoff.md');
for (const term of [
  'schemas/model-handoff.schema.json', 'scripts/validate-model-handoff.mjs',
  'READY', 'BLOCKED', 'blockedReason', 'PRESERVED', 'ABSENT_JUSTIFIED',
  'ESCALATION_SWITCH', 'checkpoint', 'resumePoint', 'completeness',
  'core/state.md', 'core/context-packets.md', 'HANDOFF',
  'schemas/recovery-record.schema.json', 'schemas/capability-requirement.schema.json',
  'core/capability-escalation.md', 'schemas/handoff-record.schema.json',
  'registries/capabilities.json', 'reconstructs the history from memory',
  'not independent review', 'capabilities/broker.md', 'capabilities/recovery.md',
  'never fabricates', 'never names a model or provider'
]) need(guidance.includes(term), `guidance:${term}`);
need(/fail closed/i.test(guidance), 'guidance:fail-closed');
need(/No score/i.test(guidance), 'guidance:no-score');
need(/SWITCH/i.test(guidance), 'guidance:user-control');
need(!PROVIDER_LEXICON.test(guidance), 'guidance:provider-leak');

// ---------- fixtures: positives pass; negatives blocked for the RIGHT reason ----------
const fixtures = Object.fromEntries([
  ['validEscalationSwitch', 'evals/fixtures/model-handoff/valid.escalation-switch.json'],
  ['validContextLimit', 'evals/fixtures/model-handoff/valid.context-limit.json'],
  ['validSessionBoundary', 'evals/fixtures/model-handoff/valid.session-boundary.json'],
  ['validBlockedStateLoss', 'evals/fixtures/model-handoff/valid.blocked-state-loss.json'],
  ['readyIncompleteState', 'evals/fixtures/model-handoff/ready-incomplete-state.json'],
  ['unjustifiedAbsence', 'evals/fixtures/model-handoff/unjustified-absence.json'],
  ['reconstructionResume', 'evals/fixtures/model-handoff/reconstruction-resume.json'],
  ['escalationSwitchNoRefs', 'evals/fixtures/model-handoff/escalation-switch-no-refs.json'],
  ['providerLeak', 'evals/fixtures/model-handoff/provider-leak.json'],
  ['independenceClaim', 'evals/fixtures/model-handoff/independence-claim.json'],
  ['blockedWithoutReason', 'evals/fixtures/model-handoff/blocked-without-reason.json'],
  ['completenessContradiction', 'evals/fixtures/model-handoff/completeness-contradiction.json'],
  ['missingSection', 'evals/fixtures/model-handoff/missing-section.json']
].map(([k, f]) => [k, readJson(f)]));

const positiveControls = [fixtures.validEscalationSwitch, fixtures.validContextLimit, fixtures.validSessionBoundary, fixtures.validBlockedStateLoss];
for (const [i, r] of positiveControls.entries()) {
  for (const e of validateSchema(r, schema)) errors.push(`positive[${i}]:schema:${e}`);
  for (const e of modelHandoffErrors(r)) errors.push(`positive[${i}]:policy:${e}`);
}

// All negatives must be structurally schema-valid — every rejection below
// must come from the policy invariants, not from missing fields (no tautology).
const negatives = [
  ['ready-incomplete-state', fixtures.readyIncompleteState,
    ['handoff:ready-requires-preserved-state', 'handoff:preserved-section-empty:gate_state'],
    ['handoff:absence-needs-justification', 'handoff:completeness-contradiction', 'handoff:reconstruction-claim-blocked', 'handoff:escalation-switch-needs-escalation-refs', 'handoff:independence-claim-blocked', 'provider-leak', 'evidence-required', 'handoff:blocked-reason-required']],
  ['unjustified-absence', fixtures.unjustifiedAbsence,
    ['handoff:ready-requires-preserved-state', 'handoff:absence-needs-justification:asset_plan'],
    ['handoff:preserved-section-empty', 'handoff:completeness-contradiction', 'handoff:reconstruction-claim-blocked', 'handoff:independence-claim-blocked', 'provider-leak', 'evidence-required', 'handoff:blocked-reason-required']],
  ['reconstruction-resume', fixtures.reconstructionResume,
    ['handoff:reconstruction-claim-blocked'],
    ['handoff:ready-requires-preserved-state', 'handoff:preserved-section-empty', 'handoff:absence-needs-justification', 'handoff:escalation-switch-needs-escalation-refs', 'handoff:independence-claim-blocked', 'provider-leak', 'evidence-required', 'handoff:blocked-reason-required']],
  ['escalation-switch-no-refs', fixtures.escalationSwitchNoRefs,
    ['handoff:escalation-switch-needs-escalation-refs'],
    ['handoff:ready-requires-preserved-state', 'handoff:preserved-section-empty', 'handoff:reconstruction-claim-blocked', 'handoff:independence-claim-blocked', 'provider-leak', 'evidence-required', 'handoff:blocked-reason-required']],
  ['provider-leak', fixtures.providerLeak,
    ['provider-leak'],
    ['handoff:ready-requires-preserved-state', 'handoff:preserved-section-empty', 'handoff:reconstruction-claim-blocked', 'handoff:escalation-switch-needs-escalation-refs', 'handoff:independence-claim-blocked', 'handoff:capability:unknown-id', 'evidence-required', 'handoff:blocked-reason-required']],
  ['independence-claim', fixtures.independenceClaim,
    ['handoff:independence-claim-blocked'],
    ['handoff:ready-requires-preserved-state', 'handoff:preserved-section-empty', 'handoff:reconstruction-claim-blocked', 'handoff:escalation-switch-needs-escalation-refs', 'provider-leak', 'evidence-required', 'handoff:blocked-reason-required']],
  ['blocked-without-reason', fixtures.blockedWithoutReason,
    ['handoff:blocked-reason-required'],
    ['handoff:ready-requires-preserved-state', 'handoff:preserved-section-empty', 'handoff:absence-needs-justification', 'handoff:completeness-contradiction', 'handoff:reconstruction-claim-blocked', 'handoff:escalation-switch-needs-escalation-refs', 'handoff:independence-claim-blocked', 'provider-leak', 'evidence-required']],
  ['completeness-contradiction', fixtures.completenessContradiction,
    ['handoff:ready-requires-preserved-state', 'handoff:completeness-contradiction:asset_plan'],
    ['handoff:preserved-section-empty', 'handoff:absence-needs-justification', 'handoff:reconstruction-claim-blocked', 'handoff:escalation-switch-needs-escalation-refs', 'handoff:independence-claim-blocked', 'provider-leak', 'evidence-required', 'handoff:blocked-reason-required']],
  ['missing-section', fixtures.missingSection,
    ['handoff:ready-requires-preserved-state', 'completeness:section-missing:open_questions'],
    ['handoff:preserved-section-empty', 'handoff:absence-needs-justification', 'handoff:completeness-contradiction', 'handoff:reconstruction-claim-blocked', 'handoff:escalation-switch-needs-escalation-refs', 'handoff:independence-claim-blocked', 'provider-leak', 'evidence-required', 'handoff:blocked-reason-required']]
];
for (const [name, r, expected, forbidden] of negatives) {
  for (const e of validateSchema(r, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
  const policy = modelHandoffErrors(r);
  for (const frag of expected) {
    need(policy.some(e => e.startsWith(frag)), `negative-not-blocked:${name}:expected:${frag}:got:${JSON.stringify(policy)}`);
  }
  for (const frag of forbidden) {
    need(!policy.some(e => e.startsWith(frag)), `negative-misfire:${name}:forbidden:${frag}:got:${JSON.stringify(policy)}`);
  }
}

// Detector separation: the same checks that block each negative pass the
// positive records (the contract is the policy, not the grammar).
need(positiveControls.every(r => modelHandoffErrors(r).length === 0), 'detector:positive-control-failed');

if (errors.length) {
  console.error('MODEL_HANDOFF_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}

console.log('MODEL_HANDOFF_CONTRACT_OK records=13 negatives=9 failClosed=true sections=14 resume=CHECKPOINT_BOUND');
