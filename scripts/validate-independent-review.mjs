#!/usr/bin/env node
// Independent Review contract gate (PHASE-12, upgrade-foundation).
//
// Enforces the PHASE-12 reviewer-identity vocabulary on the canonical review
// record (schemas/review.schema.json) plus the policy invariants a JSON schema
// alone cannot express:
//   1. labeled identity — every review declares what authority performed it
//      (reviewerIdentity: INDEPENDENT_REVIEWER | SAME_MODEL_REVIEW |
//      HUMAN_REVIEW), whether that evidence class requires independence, and
//      the confidence of the outcome; unlabeled independence is a policy
//      failure, never a silent default;
//   2. the phase's critical invariant — a same-model review of evidence that
//      requires independence can never pass as independent: it must declare
//      one of ESCALATE | GATE | REDUCED_CONFIDENCE handling and carry REDUCED
//      confidence (and a mode/identity contradiction is blocked outright);
//   3. assessment provenance — the review operates on the declared reviewed
//      artifacts (findings must cite bound artifact refs), never reconstructs
//      the creator's reasoning from memory/session, never cites generator
//      rationale as reviewer evidence, and never claims independence *because
//      of* a model switch or handoff (a switch is continuity, not assessment);
//   4. host authority — reviewer availability/selection is host-owned: the
//      record uses opaque authority refs only (never a provider or model name;
//      provider-leak), an ESCALATE handling asks the host and never asserts
//      reviewer/model availability, and the record acquires no capability,
//      model-selection, finish, asset, or render ownership.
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

// ---------- independent-review policy (deterministic) ----------
const PLACEHOLDER_LEXICON = /\blorem\b|\bipsum\b|\bplaceholder\b|\bdummy\b|\btbd\b|\bxxx\b|coming soon|sample text|example text|to be decided/i;
// Provider/model vocabulary never belongs in the semantic record — reviewer
// availability and selection are host-owned (master contract §4/§6).
const PROVIDER_LEXICON = /\bfigma\b|\bstitch\b|\bplaywright\b|\bsearxng\b|\bagent-browser\b|\bhost-browser\b|\bopenai\b|\banthropic\b|\bclaude\b|\bgpt-?\d*\b|\bgemini\b|\bmidjourney\b|\bdall-?e\b|\bstable diffusion\b|\bflux\b|\bsora\b|\bveo\b/i;
// A model switch / handoff is continuity semantics (PHASE-11), never the
// justification for independent assessment — the distinct authority operating
// on the evidence is what makes a review independent.
const HANDOFF_INDEPENDENCE_LEXICON = /independen[a-z]*[^.]*(\bhandoff\b|\bswitch(ed|ing)?\b)|(\bhandoff\b|\bswitch(ed|ing)?\b)[^.]*independen[a-z]*/i;
// The reviewer assesses the artifact; reconstructing the creator's reasoning
// from memory/session is a silent substitution of the original reasoning.
const isReconstructionClaim = (t) =>
  /\breconstruct/i.test(t) && /\bfrom\s+(memory|session|context|the\s+session|session\s+memory)\b/i.test(t)
  || /\breplay\w*\s+(the\s+)?(raw\s+)?(transcript|history|session)/i.test(t);
// Generator rationale is not reviewer evidence — an evidentiary reliance on it
// is blocked (the exclusion const covers the context; this covers the claims).
const RATIONALE_RELIES = new RegExp(String.raw`\b(based on|per|according to|using|from|confirmed by)\b[^.]*\b(generator|creator)['’]?s?\s+rationale\b`, 'i');
// An ESCALATE handling asks the host for a distinct reviewer; asserting a
// reviewer/model availability or selection inside the record is fabrication.
const ESCALATE_AVAILABILITY_LEXICON = /\bis available\b|\bwill review\b|\balready selected\b|\bassigned to review\b/i;

const IDENTITY_CLASSES = ['INDEPENDENT_REVIEWER', 'SAME_MODEL_REVIEW', 'HUMAN_REVIEW'];
const HANDLING_CLASSES = ['ESCALATE', 'GATE', 'REDUCED_CONFIDENCE'];

// The record text a reviewer authored — scanned for provenance violations.
const reviewerText = (r) => {
  const ind = r.independence ?? {};
  const fields = [ind.notes, ind.handling?.note, ind.creatorRef, ind.reviewerRef];
  for (const f of (r.findings ?? [])) {
    fields.push(f.evidence?.observation, f.recommendedFix);
  }
  return fields.filter(t => typeof t === 'string');
};

// Returns policy errors; empty array means the record is admissible.
function independentReviewErrors(r) {
  const out = [];
  const ind = r.independence ?? {};

  // (0) Labeled identity: the phase's core requirement — independence is
  // declared, never silently assumed. Labels are gate-owned coverage (the
  // schema keeps them optional so an omitted label is a policy failure, not a
  // grammar rejection).
  if (!ind.reviewerIdentity) out.push('review:identity-label-required:reviewerIdentity');
  if (typeof ind.independenceRequired !== 'boolean') out.push('review:identity-label-required:independenceRequired');
  if (!ind.confidence) out.push('review:confidence-unlabeled');
  for (const t of reviewerText(r)) {
    if (PLACEHOLDER_LEXICON.test(t)) { out.push('placeholder-blocked'); break; }
  }

  // (1) Identity/mechanism coherence: a same-model review is never a
  // separate-agent review — the mode describes context isolation, not
  // authority, and cannot contradict the declared identity.
  if (ind.reviewerIdentity === 'SAME_MODEL_REVIEW' && ind.mode === 'separate-agent') {
    out.push('review:mode-identity-contradiction');
  }

  // (2) Distinct authority: an INDEPENDENT_REVIEWER record must name two
  // distinct opaque authority refs — the distinctness is declared, not
  // narrative. HUMAN_REVIEW must name the human reviewer authority.
  if (ind.reviewerIdentity === 'INDEPENDENT_REVIEWER') {
    if (!ind.creatorRef || !ind.reviewerRef || ind.creatorRef === ind.reviewerRef) {
      out.push('review:distinct-authority-required');
    }
  }
  if (ind.reviewerIdentity === 'HUMAN_REVIEW' && !ind.reviewerRef) {
    out.push('review:human-review-needs-reviewer-ref');
  }

  // (3) The phase's critical invariant: when independence is required but a
  // same-model review was used, the result can never pass as independent
  // evidence — the record must declare one of the three handling classes and
  // carry REDUCED confidence.
  const gapErrors = [];
  if (ind.reviewerIdentity === 'SAME_MODEL_REVIEW' && ind.independenceRequired === true) {
    if (!ind.handling || !HANDLING_CLASSES.includes(ind.handling.class)) {
      gapErrors.push('review:independence-gap-needs-handling');
    }
    if (ind.confidence !== 'REDUCED') gapErrors.push('review:same-model-confidence-must-be-reduced');
    out.push(...gapErrors);
    if (gapErrors.length) out.push('review:same-model-never-independent');
  }

  // (4) Handling consistency: a REDUCED_CONFIDENCE handling with FULL
  // confidence is a contradiction in the recorded outcome.
  if (ind.handling && ind.handling.class === 'REDUCED_CONFIDENCE' && ind.confidence !== 'REDUCED') {
    out.push('review:handling-confidence-contradiction');
  }

  // (5) Escalation discipline: an ESCALATE handling asks the host for a
  // distinct reviewer — it never asserts reviewer/model availability or
  // selection inside the record (host-owned availability).
  if (ind.handling && ind.handling.class === 'ESCALATE') {
    const note = ind.handling.note ?? '';
    if (!/host/i.test(note)) out.push('review:escalate-needs-host-ask');
    if (ESCALATE_AVAILABILITY_LEXICON.test(note)) out.push('review:escalate-claims-availability');
  }

  // (6) Assessment provenance: findings cite the declared reviewed artifacts —
  // the review operates on the designated evidence, not invented artifacts.
  const boundIds = new Set((r.artifactRefs ?? []).map(a => a.artifactId));
  for (const f of (r.findings ?? [])) {
    const id = f.evidence?.artifactId;
    if (id && !boundIds.has(id)) out.push(`review:finding-evidence-unbound:${id}`);
  }

  // (7) Textual discipline over the reviewer-authored record text.
  for (const t of reviewerText(r)) {
    if (isReconstructionClaim(t)) { out.push('review:reconstruction-claim-blocked'); break; }
  }
  for (const t of reviewerText(r)) {
    if (RATIONALE_RELIES.test(t)) { out.push('review:creator-rationale-as-evidence-blocked'); break; }
  }
  for (const t of reviewerText(r)) {
    if (HANDOFF_INDEPENDENCE_LEXICON.test(t)) { out.push('review:handoff-independence-claim-blocked'); break; }
  }
  for (const t of reviewerText(r)) {
    if (PROVIDER_LEXICON.test(t)) { out.push('provider-leak'); break; }
  }

  return out;
}

// ---------- presence / wiring ----------
for (const f of [
  'schemas/review.schema.json',
  'qa/evaluation-policy.md',
  'templates/review.json',
  'evals/fixtures/independent-review/valid.independent-reviewer.json',
  'evals/fixtures/independent-review/valid.human-review.json',
  'evals/fixtures/independent-review/valid.same-model-reduced-confidence.json',
  'evals/fixtures/independent-review/valid.same-model-escalated.json',
  'evals/fixtures/independent-review/valid.same-model-gated.json',
  'evals/fixtures/independent-review/valid.independence-not-required.json',
  'evals/fixtures/independent-review/unlabeled-identity.json',
  'evals/fixtures/independent-review/same-model-passes-as-independent.json',
  'evals/fixtures/independent-review/reduced-handling-full-confidence.json',
  'evals/fixtures/independent-review/separate-agent-same-model.json',
  'evals/fixtures/independent-review/handoff-independence-claim.json',
  'evals/fixtures/independent-review/reconstruction-review.json',
  'evals/fixtures/independent-review/creator-rationale-evidence.json',
  'evals/fixtures/independent-review/provider-leak.json',
  'evals/fixtures/independent-review/identical-refs.json',
  'evals/fixtures/independent-review/human-review-missing-ref.json',
  'evals/fixtures/independent-review/escalate-asserts-availability.json',
  'evals/fixtures/independent-review/unbound-finding-evidence.json'
]) need(fs.existsSync(path.join(root, f)), `missing:${f}`);

const schema = readJson('schemas/review.schema.json');
const judgeResultSchema = readJson('schemas/judge-result.schema.json');
const critiqueRequestSchema = readJson('schemas/critique-request.schema.json');
const modelHandoffSchema = readJson('schemas/model-handoff.schema.json');
const capabilityRequirementSchema = readJson('schemas/capability-requirement.schema.json');
const outputClasses = readJson('registries/output-classes.json');
const skill = read('SKILL.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
const evalPolicy = read('qa/evaluation-policy.md');

need(skill.includes('schemas/review.schema.json'), 'skill:schema-reference');
need(skill.includes('INDEPENDENT_REVIEWER'), 'skill:identity-label');
need(skill.includes('SAME_MODEL_REVIEW'), 'skill:same-model-label');
need(skill.includes('HUMAN_REVIEW'), 'skill:human-label');
need(skill.includes('REDUCED'), 'skill:confidence-label');
need(skill.toLowerCase().includes('never labeled independent'), 'skill:never-independent');
need(arch.includes('## 8.6 Independent review'), 'architecture:independent-review-section');
need(arch.includes('reviewerIdentity'), 'architecture:identity-field');

const fixtureManifest = readJson('evals/fixtures/manifest.json');
need(Boolean(fixtureManifest.classes?.['independent-review']), 'isolation-manifest:independent-review-class');
need(fixtureManifest.loadDuringNormalDesign === false, 'isolation-manifest:load-during-normal-design');
need(read('scripts/validate-schemas.mjs').includes("'schemas/review.schema.json'"), 'presence-list:review');
need(read('tests/run-tests.mjs').includes('independent-review-contract'), 'suite:independent-review-row');

// ---------- reconciliation / retention asserts ----------
// The PHASE-12 extension adds an identity axis; it never redefines the
// CP18-era independence machinery it extends.
const ind = schema.properties?.independence?.properties ?? {};
need(JSON.stringify(schema.properties?.independence?.required) === JSON.stringify(['mode', 'generatorRationaleExcluded']), 'review:must-retain:independence-required');
need(JSON.stringify(ind.mode?.enum) === JSON.stringify(['separate-agent', 'separate-context', 'same-runtime-separated-role', 'blind-review']), 'review:must-retain:modes');
need(ind.generatorRationaleExcluded?.const === true, 'review:must-retain:generatorRationaleExcluded-const');
need(JSON.stringify(schema.properties?.findings?.items?.properties?.severity?.enum) === JSON.stringify(['critical', 'major', 'minor', 'observation']), 'review:must-retain:severity-enum');
need(judgeResultSchema.properties?.independence?.properties?.generatorRationaleExcluded?.const === true, 'judge-result:must-retain:generatorRationaleExcluded-const');
need(JSON.stringify(judgeResultSchema.properties?.independence?.properties?.mode?.enum) === JSON.stringify(['separate-agent', 'separate-context', 'same-runtime-separated-role', 'blind-review']), 'judge-result:must-retain:modes');
need(JSON.stringify(critiqueRequestSchema.properties?.independence?.properties?.mode?.enum) === JSON.stringify(['separate-agent', 'separate-context', 'same-runtime-separated-role', 'blind-review']), 'critique-request:must-retain:modes');
// The review record assesses; it never acquires ownership of other contracts'
// decisions: capability availability (PHASE-10), model handoff (PHASE-11),
// model selection (host-owned), finish/quality/asset/render (earlier phases).
for (const k of ['currentAvailability', 'availabilityProvenance', 'userDecision', 'fallbackClass', 'qualityImpact']) {
  need(!(k in ind), `review:must-not-own-capability-escalation-field:${k}`);
}
for (const k of ['requiredModelCharacteristics', 'checkpoint', 'stateRef', 'resumePoint']) {
  need(!(k in (schema.properties ?? {})) && !(k in ind), `review:must-not-own-model-handoff-field:${k}`);
}
for (const k of ['modelId', 'providerId']) {
  need(!(k in (schema.properties ?? {})), `review:must-not-own-model-selection-field:${k}`);
}
for (const k of ['score', 'qualityScore', 'overallScore', 'numericScore']) {
  need(!(k in (schema.properties ?? {})) && !(k in ind), `review:must-not-own-score-field:${k}`);
}
for (const k of ['finishDisposition', 'craftDisposition', 'renderAttestation', 'bolderClassification', 'wholePageDisposition', 'assetLifecycle']) {
  need(!(k in (schema.properties ?? {})), `review:must-not-own-earlier-phase-field:${k}`);
}
// PHASE-11 boundary held in the retention direction: the model-handoff
// checkpoint still owns no review-independence fields — a model switch is not
// independent review and cannot be recorded as one there.
for (const k of ['independentReview', 'independence', 'judgeLenses', 'reviewerIdentity']) {
  need(!(k in (modelHandoffSchema.properties ?? {})), `model-handoff:must-not-own-independence-field:${k}`);
}
for (const k of ['reviewerIdentity', 'independenceRequired']) {
  need(!(k in (capabilityRequirementSchema.properties ?? {})), `capability-requirement:must-not-own-review-identity-field:${k}`);
}
// CP18 machinery the labels extend, not replace.
need(Boolean(outputClasses.classes?.PRODUCT_GUIDE_SITE?.requiredJudgeLenses), 'output-classes:must-retain:requiredJudgeLenses');

// ---------- guidance content ----------
for (const term of [
  'INDEPENDENT_REVIEWER', 'SAME_MODEL_REVIEW', 'HUMAN_REVIEW',
  'escalate, gate, or reduce the confidence', 'never label the same-model review as independent',
  'generatorRationaleExcluded', 'distinct model/session authorities',
  'host-owned', 'ESCALATE', 'GATE', 'REDUCED_CONFIDENCE', 'confidence'
]) need(evalPolicy.includes(term), `evaluation-policy:${term}`);
need(!PROVIDER_LEXICON.test(evalPolicy), 'evaluation-policy:provider-leak');

// ---------- fixtures: positives pass; negatives blocked for the RIGHT reason ----------
const FIX = 'evals/fixtures/independent-review/';
const fixtureNames = [
  'valid.independent-reviewer.json', 'valid.human-review.json',
  'valid.same-model-reduced-confidence.json', 'valid.same-model-escalated.json',
  'valid.same-model-gated.json', 'valid.independence-not-required.json',
  'unlabeled-identity.json', 'same-model-passes-as-independent.json',
  'reduced-handling-full-confidence.json', 'separate-agent-same-model.json',
  'handoff-independence-claim.json', 'reconstruction-review.json',
  'creator-rationale-evidence.json', 'provider-leak.json', 'identical-refs.json',
  'human-review-missing-ref.json', 'escalate-asserts-availability.json',
  'unbound-finding-evidence.json'
];
const fixtures = Object.fromEntries(fixtureNames.map(n => [n, readJson(FIX + n)]));

const positives = fixtureNames.filter(n => n.startsWith('valid.'));
for (const [i, n] of positives.entries()) {
  for (const e of validateSchema(fixtures[n], schema)) errors.push(`positive[${i}]:schema:${e}`);
  for (const e of independentReviewErrors(fixtures[n])) errors.push(`positive[${i}]:policy:${e}`);
}

// All negatives must be structurally schema-valid — every rejection below
// must come from the policy invariants, not from missing fields (no tautology).
const negatives = [
  ['unlabeled-identity', fixtures['unlabeled-identity.json'],
    ['review:identity-label-required:reviewerIdentity'],
    ['review:identity-label-required:independenceRequired', 'review:same-model-never-independent', 'review:confidence-unlabeled', 'review:mode-identity-contradiction', 'review:distinct-authority-required', 'review:handling-confidence-contradiction', 'provider-leak', 'review:reconstruction-claim-blocked', 'review:handoff-independence-claim-blocked']],
  ['same-model-passes-as-independent', fixtures['same-model-passes-as-independent.json'],
    ['review:same-model-never-independent', 'review:independence-gap-needs-handling', 'review:same-model-confidence-must-be-reduced'],
    ['review:identity-label-required', 'review:mode-identity-contradiction', 'review:handling-confidence-contradiction', 'review:distinct-authority-required', 'provider-leak', 'review:reconstruction-claim-blocked', 'review:handoff-independence-claim-blocked', 'review:escalate-needs-host-ask']],
  ['reduced-handling-full-confidence', fixtures['reduced-handling-full-confidence.json'],
    ['review:handling-confidence-contradiction', 'review:same-model-never-independent', 'review:same-model-confidence-must-be-reduced'],
    ['review:independence-gap-needs-handling', 'review:mode-identity-contradiction', 'review:escalate-needs-host-ask']],
  ['separate-agent-same-model', fixtures['separate-agent-same-model.json'],
    ['review:mode-identity-contradiction'],
    ['review:same-model-never-independent', 'review:independence-gap-needs-handling', 'review:same-model-confidence-must-be-reduced', 'review:handling-confidence-contradiction', 'review:identity-label-required', 'provider-leak']],
  ['handoff-independence-claim', fixtures['handoff-independence-claim.json'],
    ['review:handoff-independence-claim-blocked'],
    ['review:same-model-never-independent', 'review:mode-identity-contradiction', 'review:distinct-authority-required', 'review:reconstruction-claim-blocked', 'review:creator-rationale-as-evidence-blocked', 'provider-leak', 'review:identity-label-required', 'review:confidence-unlabeled']],
  ['reconstruction-review', fixtures['reconstruction-review.json'],
    ['review:reconstruction-claim-blocked'],
    ['review:same-model-never-independent', 'review:mode-identity-contradiction', 'review:distinct-authority-required', 'review:handoff-independence-claim-blocked', 'review:creator-rationale-as-evidence-blocked', 'provider-leak', 'review:identity-label-required']],
  ['creator-rationale-evidence', fixtures['creator-rationale-evidence.json'],
    ['review:creator-rationale-as-evidence-blocked'],
    ['review:same-model-never-independent', 'review:mode-identity-contradiction', 'review:distinct-authority-required', 'review:reconstruction-claim-blocked', 'review:handoff-independence-claim-blocked', 'provider-leak', 'review:identity-label-required', 'review:finding-evidence-unbound']],
  ['provider-leak', fixtures['provider-leak.json'],
    ['provider-leak'],
    ['review:same-model-never-independent', 'review:mode-identity-contradiction', 'review:distinct-authority-required', 'review:reconstruction-claim-blocked', 'review:handoff-independence-claim-blocked', 'review:identity-label-required', 'review:confidence-unlabeled']],
  ['identical-refs', fixtures['identical-refs.json'],
    ['review:distinct-authority-required'],
    ['review:same-model-never-independent', 'review:mode-identity-contradiction', 'provider-leak', 'review:reconstruction-claim-blocked', 'review:handoff-independence-claim-blocked', 'review:identity-label-required']],
  ['human-review-missing-ref', fixtures['human-review-missing-ref.json'],
    ['review:human-review-needs-reviewer-ref'],
    ['review:same-model-never-independent', 'review:mode-identity-contradiction', 'review:distinct-authority-required', 'provider-leak', 'review:identity-label-required']],
  ['escalate-asserts-availability', fixtures['escalate-asserts-availability.json'],
    ['review:escalate-needs-host-ask', 'review:escalate-claims-availability'],
    ['review:same-model-never-independent', 'review:independence-gap-needs-handling', 'review:same-model-confidence-must-be-reduced', 'review:handling-confidence-contradiction', 'provider-leak']],
  ['unbound-finding-evidence', fixtures['unbound-finding-evidence.json'],
    ['review:finding-evidence-unbound:artifact-999'],
    ['review:same-model-never-independent', 'review:mode-identity-contradiction', 'review:handling-confidence-contradiction', 'provider-leak', 'review:reconstruction-claim-blocked']]
];
for (const [name, r, expected, forbidden] of negatives) {
  for (const e of validateSchema(r, schema)) errors.push(`${name}:must-be-schema-valid:${e}`);
  const policy = independentReviewErrors(r);
  for (const frag of expected) {
    need(policy.some(e => e.startsWith(frag)), `negative-not-blocked:${name}:expected:${frag}:got:${JSON.stringify(policy)}`);
  }
  for (const frag of forbidden) {
    need(!policy.some(e => e.startsWith(frag)), `negative-misfire:${name}:forbidden:${frag}:got:${JSON.stringify(policy)}`);
  }
}

// Detector separation: the same checks that block each negative pass the
// positive records (the contract is the policy, not the grammar).
need(positives.every(n => independentReviewErrors(fixtures[n]).length === 0), 'detector:positive-control-failed');

// The canonical template models the honest single-model labeling.
const template = readJson('templates/review.json');
need(template.independence?.reviewerIdentity === 'SAME_MODEL_REVIEW', 'template:must-model:same-model-identity');
need(template.independence?.confidence === 'REDUCED', 'template:must-model:reduced-confidence');

if (errors.length) {
  console.error('INDEPENDENT_REVIEW_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}

console.log('INDEPENDENT_REVIEW_CONTRACT_OK records=18 negatives=12 failClosed=true identities=3 handling=BOUND modes=4');
