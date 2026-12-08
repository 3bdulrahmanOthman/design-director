#!/usr/bin/env node
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveModulePlan, validateResolverSources } from '../scripts/resolve-modules.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const fixture = (name) => JSON.parse(fs.readFileSync(path.join(here, '../fixtures', name), 'utf8'));
const plan = (name) => resolveModulePlan(fixture(name), { root });
const ids = (value) => new Set(value.selectedModules.map((x) => x.moduleId));

test('canonical module, contract, domain and capability references reconcile', () => {
  const result = validateResolverSources({ root });
  assert.deepEqual(result.errors, []);
  assert.equal(result.moduleCount, 131);
  assert.equal(result.domainCount, 10);
  assert.equal(result.capabilityCount, 16);
});

test('NOVA selects the marketing workflow and only justified creative capabilities', () => {
  const result = plan('nova-input.json');
  const selected = ids(result);
  assert.equal(result.executionStatus, 'PLAN_ONLY_NOT_EXECUTED');
  assert.ok(selected.has('creative.visual-world'));
  assert.ok(selected.has('creative.creative-brief'));
  assert.ok(selected.has('creative.effects'));
  assert.ok(selected.has('creative.typography'));
  assert.ok(selected.has('capabilities.assets'));
  assert.ok(!selected.has('creative.data-visualization'));
  assert.ok(result.deferredProviders.some((x) => x.capabilityId === 'visual_workbench'));
});

test('functional dashboard loads product UI and data visualization without marketing direction', () => {
  const result = plan('dashboard-input.json');
  const selected = ids(result);
  assert.ok(selected.has('creative.interaction-contracts'));
  assert.ok(selected.has('creative.data-visualization'));
  assert.ok(selected.has('qa.ux-judge'));
  assert.ok(!selected.has('creative.creative-search'));
  assert.ok(!selected.has('creative.effects'));
  assert.ok(result.skippedModules.some((x) => x.reasonCode === 'OPTIONAL_CAPABILITY_NOT_ACTIVATED'));
});

test('trivial UI edit remains on the direct route and reuses loaded core modules', () => {
  const result = plan('trivial-edit-input.json');
  assert.deepEqual(result.selectedModules.map((x) => x.moduleId).sort(), [
    'core.operation-routing', 'core.task-classification', 'qa.browser-qa'
  ]);
  assert.equal(result.selectedModules.find((x) => x.moduleId === 'core.operation-routing').plannedDisposition, 'REUSE_ALREADY_LOADED');
  assert.equal(result.selectedModules.find((x) => x.moduleId === 'core.task-classification').plannedDisposition, 'REUSE_ALREADY_LOADED');
  assert.equal(result.selectedModules.find((x) => x.moduleId === 'qa.browser-qa').plannedDisposition, 'PLANNED_READ');
  assert.equal(result.executionStatus, 'PLAN_ONLY_NOT_EXECUTED');
});

test('every canonical operation step is selected or explicitly omitted', () => {
  const input = fixture('trivial-edit-input.json');
  const result = resolveModulePlan(input, { root });
  assert.deepEqual(result.skippedWorkflowSteps.map((x) => x.stepId).sort(), [
    'craft-floor', 'inspect-targeted-details'
  ]);
  input.omittedOperationSteps = input.omittedOperationSteps.filter((x) => x.id !== 'craft-floor');
  assert.throws(() => resolveModulePlan(input, { root }), /OPERATION_STEP_DECISION_MISSING/);
});

test('optional capabilities do not load unless activated with rationale', () => {
  const input = fixture('dashboard-input.json');
  const result = resolveModulePlan(input, { root });
  assert.ok(!ids(result).has('capabilities.assets'));
  assert.ok(result.skippedModules.some((x) =>
    x.moduleId === 'capabilities.assets' && x.reasonCode === 'OPTIONAL_CAPABILITY_NOT_ACTIVATED'
  ));
});

test('provider cards are deferred until exact broker provider and operation are supplied', () => {
  const input = fixture('dashboard-input.json');
  input.providerSelections = [{
    capabilityId: 'visual_workbench',
    providerId: 'stitch',
    operation: 'create-or-open-workspace',
    rationale: 'The broker selected Stitch for editable visual exploration.'
  }];
  const result = resolveModulePlan(input, { root });
  assert.equal(result.plannedProviderCards.length, 1);
  assert.equal(result.plannedProviderCards[0].path, 'providers/stitch.md');
  assert.ok(ids(result).has('ports.visual-workbench'));
  assert.equal(result.executionStatus, 'PLAN_ONLY_NOT_EXECUTED');
});

test('provider membership and exact operation are checked against canonical capability registry', () => {
  const input = fixture('dashboard-input.json');
  input.providerSelections = [{
    capabilityId: 'visual_workbench', providerId: 'playwright',
    operation: 'create-or-open-workspace', rationale: 'Intentional invalid provider test.'
  }];
  assert.throws(() => resolveModulePlan(input, { root }), /PROVIDER_NOT_REGISTERED_FOR_CAPABILITY/);
});

test('unknown module signals fail closed instead of loading arbitrary guidance', () => {
  const input = fixture('dashboard-input.json');
  input.moduleSignals = [{ id: 'unregistered-visual-magic', rationale: 'This signal is not in the resolver policy.' }];
  assert.throws(() => resolveModulePlan(input, { root }), /UNKNOWN_MODULE_SIGNAL/);
});

test('activation requirements add the required canonical operation step and its module bindings', () => {
  const result = plan('activation-requirement-input.json');
  const selected = ids(result);
  assert.ok(result.routing.workflowSteps.includes('execution'));
  assert.ok(selected.has('creative.medium-strategy'));
  assert.ok(selected.has('creative.cdir'));
  assert.ok(selected.has('creative.generation-brief'));
  assert.equal(result.executionStatus, 'PLAN_ONLY_NOT_EXECUTED');
});
