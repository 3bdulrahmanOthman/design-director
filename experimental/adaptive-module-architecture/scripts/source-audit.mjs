#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSchema } from '../../../scripts/validate-runtime-artifact.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT = path.resolve(DIR, '../../..');
export const FILES = {
  index: '.github/proposals/adaptive-module-architecture/MODULE-INDEX.json',
  owners: '.github/proposals/adaptive-module-architecture/CONTRACT-OWNERSHIP.json',
  policy: 'experimental/adaptive-module-architecture/resolver-policy.json',
  inputSchema: 'experimental/adaptive-module-architecture/schemas/resolver-input.schema.json',
  planSchema: 'experimental/adaptive-module-architecture/schemas/load-plan.schema.json',
  operationSchema: 'schemas/operation-intent.schema.json',
  domainSchema: 'schemas/domain-selection.schema.json',
  operations: 'registries/operations.json', outputs: 'registries/output-classes.json',
  domains: 'registries/domains.json', domainRoutes: 'registries/domain-routing.json',
  capabilities: 'registries/capabilities.json'
};
const uniq = (a) => [...new Set(a)];
const error = (code, detail = '') => { throw new Error(detail ? code + ':' + detail : code); };

function absolute(root, rel) {
  if (typeof rel !== 'string' || !rel || path.isAbsolute(rel)) return null;
  const normalized = rel.replace(/\\/g, '/');
  if (normalized.split('/').includes('..') || /^[A-Za-z]:/.test(normalized)) return null;
  const base = path.resolve(root), target = path.resolve(base, normalized), back = path.relative(base, target);
  return back === '..' || back.startsWith('..' + path.sep) || path.isAbsolute(back) ? null : target;
}
function has(root, rel) { const p = absolute(root, rel); return !!p && fs.existsSync(p); }
export function json(root, rel) {
  const p = absolute(root, rel);
  if (!p) error('PATH_OUTSIDE_ROOT', rel);
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch (e) { error('JSON_READ_FAILED', rel + ':' + e.message); }
}
export function schemaErrors(root, value, rel) { return validateSchema(root, value, json(root, rel)); }
export function sources(root, overrides = {}) {
  const f = { ...FILES, ...overrides };
  return { f, index: json(root, f.index), owners: json(root, f.owners), policy: json(root, f.policy),
    operations: json(root, f.operations), outputs: json(root, f.outputs), domains: json(root, f.domains),
    domainRoutes: json(root, f.domainRoutes), capabilities: json(root, f.capabilities) };
}

export function validateResolverSources({ root = DEFAULT_ROOT, paths = {} } = {}) {
  root = path.resolve(root);
  const s = sources(root, paths), errors = [], modules = new Map();
  const contracts = new Set((s.owners.contracts || []).map(x => x.id));
  const actors = new Set((s.owners.actorCatalog || []).map(x => x.id));
  for (const m of s.index.modules || []) {
    if (!m.id || modules.has(m.id)) errors.push('MODULE_ID_DUPLICATE_OR_EMPTY:' + (m.id || ''));
    if (!s.policy.allowedModuleKinds.includes(m.kind)) errors.push('MODULE_KIND_UNKNOWN:' + m.id);
    if (!has(root, m.path)) errors.push('MODULE_PATH_MISSING:' + m.id + ':' + m.path);
    modules.set(m.id, m);
    for (const id of [...(m.contractRefs || []), ...(m.producesContracts || []), ...(m.consumesContracts || [])]) if (!contracts.has(id)) errors.push('MODULE_CONTRACT_UNKNOWN:' + m.id + ':' + id);
  }
  for (const c of s.owners.contracts || []) {
    for (const actor of [...(c.producers || []), ...(c.consumers || [])]) if (!modules.has(actor) && !actors.has(actor)) errors.push('CONTRACT_ACTOR_UNKNOWN:' + c.id + ':' + actor);
    for (const owner of c.authority || []) if (owner.path && !has(root, owner.path)) errors.push('OWNER_PATH_MISSING:' + c.id + ':' + owner.path);
    for (const v of c.validators || []) if (!has(root, v)) errors.push('VALIDATOR_PATH_MISSING:' + c.id + ':' + v);
  }
  const colors = new Map(), stack = [];
  function visit(id, depth = 0) {
    const m = modules.get(id); if (!m) return;
    if (depth > s.policy.maxDependencyDepth) errors.push('DEPENDENCY_DEPTH_EXCEEDED:' + id);
    if (colors.get(id) === 1) { errors.push('MODULE_DEPENDENCY_CYCLE:' + [...stack, id].join('->')); return; }
    if (colors.get(id) === 2) return;
    colors.set(id, 1); stack.push(id);
    for (const dep of m.requiresModules || []) { if (!modules.has(dep)) errors.push('REQUIRED_MODULE_UNKNOWN:' + id + ':' + dep); else visit(dep, depth + 1); }
    for (const dep of m.conditionalModules || []) if (!modules.has(dep)) errors.push('CONDITIONAL_MODULE_UNKNOWN:' + id + ':' + dep);
    stack.pop(); colors.set(id, 2);
  }
  for (const id of modules.keys()) visit(id);
  if (s.index.domainPolicy.maxActiveDomains !== s.domainRoutes.maxActiveDomains) errors.push('DOMAIN_MAXIMUM_DRIFT');
  const domainIds = new Set(s.domains.domains.map(x => x.id));
  for (const [id, pack] of Object.entries(s.index.domainPolicy.domains || {})) {
    if (!domainIds.has(id)) errors.push('DOMAIN_PACK_UNKNOWN:' + id);
    for (const mid of [...(pack.compose || []), ...(pack.conditional || [])]) if (!modules.has(mid)) errors.push('DOMAIN_MODULE_UNKNOWN:' + id + ':' + mid);
  }
  const caps = s.capabilities.capabilities, capIds = new Set(Object.keys(caps));
  const bindings = new Map((s.index.capabilityBindings || []).map(x => [x.capabilityId, x]));
  for (const b of s.index.capabilityBindings || []) {
    const cap = caps[b.capabilityId];
    if (!cap) errors.push('CAPABILITY_BINDING_UNKNOWN:' + b.capabilityId);
    else if (JSON.stringify(uniq(cap.providers || []).sort()) !== JSON.stringify(uniq(b.providerIds || []).sort())) errors.push('CAPABILITY_PROVIDER_DRIFT:' + b.capabilityId);
    for (const id of b.guidanceModuleIds || []) if (!modules.has(id)) errors.push('CAPABILITY_MODULE_UNKNOWN:' + b.capabilityId + ':' + id);
  }
  for (const id of capIds) if (!bindings.has(id)) errors.push('CAPABILITY_BINDING_MISSING:' + id);
  const cards = new Map((s.index.providerCards || []).map(x => [x.providerId, x]));
  for (const [capId, cap] of Object.entries(caps)) for (const providerId of cap.providers || []) {
    const card = cards.get(providerId);
    if (!card) errors.push('PROVIDER_CARD_UNINDEXED:' + capId + ':' + providerId);
    else if (!has(root, card.path)) errors.push('PROVIDER_CARD_MISSING:' + providerId);
  }
  const canonical = new Set(Object.values(s.operations.operations).flatMap(x => x.activate || []));
  for (const [step, ids] of Object.entries(s.policy.stepBindings || {})) for (const id of ids) if (!modules.has(id)) errors.push('STEP_MODULE_UNKNOWN:' + step + ':' + id);
  for (const [op, def] of Object.entries(s.operations.operations)) for (const step of def.activate || []) if (!Object.hasOwn(s.policy.stepBindings, step)) errors.push('OPERATION_STEP_UNBOUND:' + op + ':' + step);
  for (const [step, reqs] of Object.entries(s.policy.stepActivationRequirements || {})) {
    if (!Object.hasOwn(s.policy.stepBindings, step) && !s.policy.allowedExtraSteps.includes(step)) errors.push('STEP_ACTIVATION_UNKNOWN:' + step);
    for (const req of reqs) if (!canonical.has(req)) errors.push('STEP_ACTIVATION_TARGET_UNKNOWN:' + step + ':' + req);
  }
  for (const [signal, binding] of Object.entries(s.policy.signalBindings || {})) for (const id of binding.moduleIds || []) if (!modules.has(id)) errors.push('SIGNAL_MODULE_UNKNOWN:' + signal + ':' + id);
  for (const ids of Object.values(s.policy.qaLensModules || {})) for (const id of ids) if (!modules.has(id)) errors.push('QA_MODULE_UNKNOWN:' + id);
  for (const list of Object.values(s.index.resources || {})) for (const item of list || []) if (!has(root, item.path)) errors.push('RESOURCE_MISSING:' + item.path);
  for (const p of Object.values(s.f)) if (!has(root, p)) errors.push('SOURCE_MISSING:' + p);
  const counts = { modules: modules.size, operations: Object.keys(s.operations.operations).length, operationSteps: canonical.size,
    domains: Object.keys(s.index.domainPolicy.domains || {}).length, capabilities: (s.index.capabilityBindings || []).length, providers: cards.size };
  return { errors, ...counts, moduleCount: counts.modules, operationCount: counts.operations, operationStepCount: counts.operationSteps,
    domainCount: counts.domains, capabilityCount: counts.capabilities, providerCount: counts.providers, counts };
}

