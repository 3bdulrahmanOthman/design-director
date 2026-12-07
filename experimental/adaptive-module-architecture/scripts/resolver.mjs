import fs from 'node:fs';
import path from 'node:path';
import { validateSchema } from '../../../scripts/validate-runtime-artifact.mjs';
import { DEFAULT_ROOT, FILES, json, schemaErrors, sources } from './source-audit.mjs';

const error = (code, detail = '') => { throw new Error(detail ? code + ':' + detail : code); };

function add(selected, modules, id, reason, depth = 0) {
  const m = modules.get(id); if (!m) error('UNKNOWN_EXPLICIT_MODULE', id);
  if (!selected.has(id)) selected.set(id, { module: m, dependencyDepth: depth, reasons: [] });
  const e = selected.get(id), key = [reason.source, reason.reference, reason.explanation].join('|');
  if (!e.reasons.some(x => [x.source, x.reference, x.explanation].join('|') === key)) e.reasons.push(reason);
}
function addRequired(selected, modules, maxDepth) {
  const visiting = new Set(), done = new Set();
  function walk(id, depth, parent) {
    if (depth > maxDepth) error('SELECTED_DEPENDENCY_DEPTH_EXCEEDED', parent + ':' + id);
    if (visiting.has(id)) error('MODULE_DEPENDENCY_CYCLE', [...visiting, id].join('->'));
    if (done.has(id)) return;
    const m = modules.get(id); if (!m) error('REQUIRED_MODULE_UNKNOWN', parent + ':' + id);
    visiting.add(id);
    for (const dep of m.requiresModules || []) { add(selected, modules, dep, { source: 'REQUIRED_DEPENDENCY', reference: id, explanation: 'Required by selected module ' + id + '.' }, depth + 1); walk(dep, depth + 1, id); }
    visiting.delete(id); done.add(id);
  }
  for (const id of [...selected.keys()]) walk(id, 0, id);
}

export function resolveModulePlan(input, { root = DEFAULT_ROOT, paths = {} } = {}) {
  root = path.resolve(root); const s = sources(root, paths), p = s.policy, ops = s.operations.operations;
  const inputErrors = schemaErrors(root, input, paths.inputSchema || FILES.inputSchema);
  if (inputErrors.length) error('INPUT_SCHEMA', inputErrors.join('\n'));
  const opErrors = schemaErrors(root, input.operationIntent, paths.operationSchema || FILES.operationSchema);
  if (opErrors.length) error('OPERATION_INTENT_SCHEMA', opErrors.join('\n'));
  if (input.domainSelection.activeDomains.length > s.domainRoutes.maxActiveDomains) error('ACTIVE_DOMAIN_LIMIT_EXCEEDED');
  const domainErrors = schemaErrors(root, input.domainSelection, paths.domainSchema || FILES.domainSchema);
  if (domainErrors.length) error('DOMAIN_SELECTION_SCHEMA', domainErrors.join('\n'));
  const operation = input.operationIntent.operation, definition = ops[operation];
  const output = s.outputs.classes[input.outputClass], route = s.domainRoutes.outputClassRoutes[input.outputClass];
  if (!definition) error('OPERATION_UNKNOWN', operation);
  if (!output) error('OUTPUT_CLASS_UNKNOWN', input.outputClass);
  if (!route) error('OUTPUT_DOMAIN_ROUTE_MISSING', input.outputClass);
  if (input.operationIntent.status !== 'RESOLVED') error('OPERATION_INTENT_NOT_RESOLVED');
  if (input.domainSelection.status !== 'READY') error('DOMAIN_SELECTION_NOT_READY', input.domainSelection.status);
  if (input.domainSelection.outputClass !== input.outputClass) error('DOMAIN_SELECTION_OUTPUT_CLASS_MISMATCH');
  const active = input.domainSelection.activeDomains, max = s.domainRoutes.maxActiveDomains;
  if (input.domainSelection.maxActiveDomains !== max || active.length > max) error('ACTIVE_DOMAIN_LIMIT_EXCEEDED');
  const domainIds = new Set(s.domains.domains.map(x => x.id));
  for (const id of route.requiredDomains || []) if (!active.includes(id)) error('OUTPUT_CLASS_DOMAIN_MISSING', id);
  for (const id of active) {
    if (!domainIds.has(id)) error('UNKNOWN_ACTIVE_DOMAIN', id);
    if (!input.domainSelection.activationEvidence.some(x => x.domainId === id)) error('DOMAIN_EVIDENCE_MISSING', id);
  }
  for (const signal of input.domainSelection.taskSignals) if (!Object.hasOwn(s.domainRoutes.activationSignals, signal)) error('UNKNOWN_DOMAIN_TASK_SIGNAL', signal);
  for (const e of input.domainSelection.activationEvidence) if (e.reasonCodes.includes('TASK_SIGNAL') && !input.domainSelection.taskSignals.some(signal => (s.domainRoutes.activationSignals[signal]?.domains || []).includes(e.domainId))) error('INVALID_TASK_SIGNAL_DOMAIN_EVIDENCE', e.domainId);
  const unknowns = new Set(input.materialUnknowns.map(x => x.id)), selectedSteps = new Set(), omitted = new Map(), requiredStepModules = [];
  if (input.taskClass === 'TRIVIAL') for (const st of input.workflowSteps) if (!p.trivialAllowedSteps.includes(st.id)) error('TRIVIAL_ROUTE_ESCALATION_REQUIRES_RECLASSIFICATION', st.id);
  if (input.taskClass === 'SIMPLE') for (const st of input.workflowSteps) if (p.simpleForbiddenSteps.includes(st.id)) error('SIMPLE_ROUTE_ESCALATION', st.id);
  for (const st of input.workflowSteps) {
    if (!Object.hasOwn(p.stepBindings, st.id) && !p.allowedExtraSteps.includes(st.id)) error('WORKFLOW_STEP_UNKNOWN', st.id);
    for (const ref of st.materialUnknownRefs) if (!unknowns.has(ref)) error('MATERIAL_UNKNOWN_REF_UNKNOWN', st.id + ':' + ref);
    const req = p.stepActivationRequirements?.[st.id] || [];
    if (req.length && !req.some(x => definition.activate.includes(x))) error('STEP_NOT_ALLOWED_FOR_OPERATION', st.id + ':' + operation);
    if (!req.length && !definition.activate.includes(st.id) && !p.allowedExtraSteps.includes(st.id)) error('STEP_NOT_ALLOWED_FOR_OPERATION', st.id + ':' + operation);
    if (p.stepsRequiringMaterialUnknowns.includes(st.id) && st.basis === 'MATERIAL_UNKNOWN' && !st.materialUnknownRefs.length) error('MATERIAL_UNKNOWN_REFERENCE_REQUIRED', st.id);
    if (p.stepsRequiringHigherTaskClass.includes(st.id) && !['COMPLEX', 'EXPLORATORY'].includes(input.taskClass)) error('TASK_CLASS_ESCALATION_REQUIRED', st.id);
    selectedSteps.add(st.id);
    for (const id of req) if (definition.activate.includes(id)) {
      selectedSteps.add(id);
      for (const moduleId of p.stepBindings[id] || []) requiredStepModules.push({ moduleId, fromStep: st.id, canonicalStep: id });
    }
  }
  for (const item of input.omittedOperationSteps) {
    if (!definition.activate.includes(item.id)) error('OMITTED_STEP_NOT_IN_OPERATION', item.id);
    if (selectedSteps.has(item.id) || omitted.has(item.id)) error('OPERATION_STEP_BOTH_SELECTED_AND_OMITTED', item.id);
    omitted.set(item.id, item);
  }
  for (const step of definition.activate) if (!selectedSteps.has(step) && !omitted.has(step)) error('OPERATION_STEP_DECISION_MISSING', step);
  const mods = new Map(s.index.modules.map(x => [x.id, x])), selected = new Map(), skipped = new Map(), deferred = [], providerPlans = [];
  const why = (source, reference, explanation) => ({ source, reference, explanation });
  for (const item of omitted.values()) for (const id of p.stepBindings[item.id] || []) { const m = mods.get(id); if (m && !skipped.has(id)) skipped.set(id, { moduleId: id, path: m.path, reasonCode: 'OPERATION_STEP_OMITTED_' + item.reasonCode, detail: item.rationale }); }
  for (const st of input.workflowSteps) for (const id of p.stepBindings[st.id] || []) add(selected, mods, id, why('WORKFLOW_STEP', st.id, st.rationale));
  for (const item of requiredStepModules) add(selected, mods, item.moduleId, why('OPERATION_STEP_REQUIREMENT', item.canonicalStep, 'Canonical operation step is required by workflow step ' + item.fromStep + '.'));
  for (const item of input.explicitModules) add(selected, mods, item.id, why('EXPLICIT_MODULE_REQUEST', item.id, item.rationale));
  if (selectedSteps.has(p.domainComposition.activateWhenStep)) for (const id of active) {
    const pack = s.index.domainPolicy.domains[id];
    for (const mid of pack.compose || []) { const m = mods.get(mid); if (p.domainComposition.includeKinds.includes(m.kind)) add(selected, mods, mid, why('DOMAIN_COMPOSITION', id, 'Selected domain contributes guidance to active creative direction.')); else skipped.set(mid, { moduleId: mid, path: m.path, reasonCode: 'DOMAIN_PHASE_DEFERRED', detail: 'Domain member is not active in this phase.' }); }
    for (const mid of pack.conditional || []) { const m = mods.get(mid); if (!selected.has(mid)) skipped.set(mid, { moduleId: mid, path: m.path, reasonCode: 'DOMAIN_CONDITIONAL_NOT_TRIGGERED', detail: 'Conditional domain member requires its own trigger.' }); }
  }
  for (const signal of input.moduleSignals) { const b = p.signalBindings[signal.id]; if (!b) error('UNKNOWN_MODULE_SIGNAL', signal.id); if (!b.requiresAnyStep.some(x => selectedSteps.has(x))) error('MODULE_SIGNAL_PHASE_MISMATCH', signal.id); for (const id of b.moduleIds) add(selected, mods, id, why('MODULE_SIGNAL', signal.id, signal.rationale)); }
  for (const lens of output.requiredJudgeLenses || []) if (selectedSteps.has('qa') || selectedSteps.has('design-ux-production-review')) for (const id of p.qaLensModules[lens] || []) add(selected, mods, id, why('OUTPUT_CLASS_QA_LENS', input.outputClass + ':' + lens, 'Output class requires ' + lens + ' review.'));
  const caps = s.capabilities.capabilities, bindings = new Map(s.index.capabilityBindings.map(x => [x.capabilityId, x])), activated = new Map(input.activatedOptionalCapabilities.map(x => [x.id, x]));
  for (const id of input.requiredCapabilities) if (!caps[id] || !bindings.has(id)) error('REQUIRED_CAPABILITY_UNKNOWN', id);
  for (const id of input.optionalCapabilities) if (!caps[id] || !bindings.has(id)) error('OPTIONAL_CAPABILITY_UNKNOWN', id);
  for (const id of activated.keys()) if (!input.optionalCapabilities.includes(id)) error('OPTIONAL_CAPABILITY_NOT_DECLARED', id);
  for (const id of [...input.requiredCapabilities, ...activated.keys()]) {
    const binding = bindings.get(id), cap = caps[id], rationale = input.requiredCapabilities.includes(id) ? 'Required by upstream Design Program or Preflight.' : activated.get(id).rationale;
    for (const mid of binding.guidanceModuleIds) { const m = mods.get(mid); if (m.kind === 'PORT' && !input.providerSelections.some(x => x.capabilityId === id)) continue; add(selected, mods, mid, why('CAPABILITY_SELECTED', id, rationale)); }
    if (!(cap.providers || []).length) deferred.push({ capabilityId: id, reasonCode: 'NO_ENABLED_PROVIDER', detail: 'Capability has no enabled provider; retain specification-only/degraded behavior.' });
    else if (!input.providerSelections.some(x => x.capabilityId === id)) deferred.push({ capabilityId: id, reasonCode: 'EXACT_PROVIDER_NOT_SELECTED', detail: 'Provider card waits for exact broker provider and operation.' });
  }
  for (const id of input.optionalCapabilities) if (!activated.has(id)) for (const mid of bindings.get(id).guidanceModuleIds) { const m = mods.get(mid); if (!selected.has(mid)) skipped.set(mid, { moduleId: mid, path: m.path, reasonCode: 'OPTIONAL_CAPABILITY_NOT_ACTIVATED', detail: 'Optional capability ' + id + ' was not activated.' }); }
  const cards = new Map(s.index.providerCards.map(x => [x.providerId, x])), seenProviders = new Set();
  for (const selection of input.providerSelections) {
    if (seenProviders.has(selection.providerId)) error('DUPLICATE_PROVIDER_SELECTION', selection.providerId); seenProviders.add(selection.providerId);
    if (!input.requiredCapabilities.includes(selection.capabilityId) && !activated.has(selection.capabilityId)) error('PROVIDER_FOR_UNSELECTED_CAPABILITY', selection.capabilityId);
    const cap = caps[selection.capabilityId]; if (!cap.providers.includes(selection.providerId)) error('PROVIDER_NOT_REGISTERED_FOR_CAPABILITY', selection.capabilityId + ':' + selection.providerId);
    if (!cap.requiredOperations.includes(selection.operation)) error('PROVIDER_OPERATION_NOT_ALLOWED', selection.capabilityId + ':' + selection.operation);
    const card = cards.get(selection.providerId); if (!card) error('PROVIDER_CARD_NOT_INDEXED', selection.providerId);
    for (const mid of bindings.get(selection.capabilityId).guidanceModuleIds) if (mods.get(mid).kind === 'PORT') add(selected, mods, mid, why('EXACT_PROVIDER_OPERATION', selection.capabilityId + ':' + selection.operation, 'Port follows broker selection of ' + selection.providerId + '.'));
    providerPlans.push({ capabilityId: selection.capabilityId, providerId: selection.providerId, operation: selection.operation, path: card.path, plannedDisposition: input.alreadyLoadedProviderIds.includes(selection.providerId) ? 'REUSE_ALREADY_LOADED' : 'PLANNED_READ', rationale: selection.rationale });
  }
  addRequired(selected, mods, p.maxDependencyDepth);
  for (const [id, entry] of selected) for (const dep of entry.module.conditionalModules || []) if (!selected.has(dep) && !skipped.has(dep)) { const m = mods.get(dep); skipped.set(dep, { moduleId: dep, path: m.path, reasonCode: 'CONDITIONAL_DEPENDENCY_NOT_TRIGGERED', detail: 'Conditional dependency of ' + id + ' requires its own trigger.' }); }
  for (const id of input.alreadyLoadedModuleIds) { if (!mods.has(id)) error('ALREADY_LOADED_MODULE_UNKNOWN', id); if (!selected.has(id)) { const m = mods.get(id); skipped.set(id, { moduleId: id, path: m.path, reasonCode: 'ALREADY_LOADED_NOT_NEEDED', detail: 'Already in context but not needed for this plan.' }); } }
  for (const id of selected.keys()) skipped.delete(id);
  const selectedModules = [...selected.entries()].map(([moduleId, e]) => ({ moduleId, path: e.module.path, kind: e.module.kind, plannedDisposition: input.alreadyLoadedModuleIds.includes(moduleId) ? 'REUSE_ALREADY_LOADED' : 'PLANNED_READ', dependencyDepth: e.dependencyDepth, reasons: e.reasons }));
  const plan = { schemaVersion: 1, planId: 'LOAD-PLAN-' + input.requestId.replace(/[^A-Za-z0-9-]/g, '-'), status: 'RESOLVED', executionStatus: 'PLAN_ONLY_NOT_EXECUTED', source: { moduleIndex: FILES.index, resolverPolicy: FILES.policy, sourceStatus: 'EXPERIMENTAL_PROPOSAL' }, routing: { operationIntentId: input.operationIntent.id, operation, taskClass: input.taskClass, outputClass: input.outputClass, activeDomains: active, selectedCapabilities: [...input.requiredCapabilities, ...activated.keys()], workflowSteps: [...selectedSteps] }, selectedModules, skippedWorkflowSteps: input.omittedOperationSteps.map(x => ({ stepId: x.id, reasonCode: x.reasonCode, explanation: x.rationale, evidenceRefs: x.evidenceRefs })), skippedModules: [...skipped.values()], plannedProviderCards: providerPlans, deferredProviders: deferred, warnings: [], summary: { selectedModuleCount: selectedModules.length, plannedReadCount: selectedModules.filter(x => x.plannedDisposition === 'PLANNED_READ').length, reusedCount: selectedModules.filter(x => x.plannedDisposition === 'REUSE_ALREADY_LOADED').length, skippedCount: skipped.size, plannedProviderCardCount: providerPlans.length, deferredProviderCount: deferred.length, skippedWorkflowStepCount: input.omittedOperationSteps.length } };
  const planErrors = schemaErrors(root, plan, paths.planSchema || FILES.planSchema); if (planErrors.length) error('PLAN_SCHEMA', planErrors.join('\n'));
  return plan;
}
