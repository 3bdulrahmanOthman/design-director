#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
if (!skill.startsWith('---\n')) fail('FRONTMATTER_MISSING');
const end = skill.indexOf('\n---\n', 4);
if (end < 0) fail('FRONTMATTER_UNCLOSED');
const frontmatter = skill.slice(4, end);
for (const required of ['name:', 'description:', 'license:', 'compatibility:', 'metadata:']) {
  if (!new RegExp('^' + required, 'm').test(frontmatter)) fail('FRONTMATTER_MISSING:' + required);
}
for (const forbidden of ['version:', 'triggers:', 'runtime:', 'context_policy:', 'human_gates:']) {
  if (new RegExp('^' + forbidden, 'm').test(frontmatter)) fail('NONSTANDARD_FRONTMATTER:' + forbidden);
}
const name = (frontmatter.match(/^name:\s*(.+)$/m) || [])[1];
if (name !== 'design-director') fail('NAME_MISMATCH');
const packageVersion = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const metadataBlock = (skill.match(/metadata:\n([\s\S]*?)(?:\n---|\n#)/) || [])[1] || '';
const metadataVersion = (metadataBlock.match(/version:\s*\"([^\"]+)\"/) || [])[1];
if (metadataVersion && metadataVersion !== packageVersion) fail('VERSION_MISMATCH:' + metadataVersion + ':' + packageVersion);

const body = skill.slice(end + 5);
const bodyLines = body.split(/\r?\n/).length;
if (bodyLines < 150 || bodyLines > 200) fail('SKILL_BODY_OUTSIDE_AM03_TARGET:' + bodyLines);
if (/^##\s+\d+\.\s+Progressive disclosure map/im.test(body)) fail('LEGACY_DISCLOSURE_CATALOG_REMAINS');
if (!/core\/lifecycle\.md/.test(body)) fail('CANONICAL_LIFECYCLE_REFERENCE_MISSING');
if (!/sole canonical owner of workflow order and branch conditions/.test(body)) fail('LIFECYCLE_AUTHORITY_NOT_EXPLICIT');
if (!/Progressive disclosure is mandatory/.test(body)) fail('PROGRESSIVE_DISCLOSURE_POLICY_MISSING');
if (!/conditionalModules/.test(body) || !/A Markdown link is a reference, never a load trigger/.test(body)) fail('CONDITIONAL_LOADING_RULE_MISSING');
if (!/discovered, planned, read, executed, output returned, reused/.test(body)) fail('LOAD_STATE_SEPARATION_MISSING');
if (!/PLAN_ONLY_NOT_EXECUTED/.test(body) && !/not installed-host runtime wiring/.test(body)) fail('EXPERIMENTAL_RUNTIME_BOUNDARY_MISSING');

const moduleIndexPath = '.github/proposals/adaptive-module-architecture/MODULE-INDEX.json';
if (!fs.existsSync(path.join(root, moduleIndexPath))) fail('MODULE_INDEX_MISSING');
const index = JSON.parse(fs.readFileSync(path.join(root, moduleIndexPath), 'utf8'));
if (!Array.isArray(index.modules) || index.modules.length === 0) fail('MODULE_INDEX_EMPTY');
const moduleIds = new Set();
const modulePaths = new Set();
for (const module of index.modules) {
  if (!module.id || moduleIds.has(module.id)) fail('MODULE_ID_DUPLICATE_OR_EMPTY:' + (module.id || ''));
  moduleIds.add(module.id);
  if (!module.path || modulePaths.has(module.path)) fail('MODULE_PATH_DUPLICATE_OR_EMPTY:' + (module.path || ''));
  modulePaths.add(module.path);
  if (!module.loadPolicy || !module.activationTrigger) fail('MODULE_TRIGGER_OR_POLICY_MISSING:' + module.id);
  if (!fs.existsSync(path.join(root, module.path))) fail('MODULE_PATH_MISSING:' + module.id + ':' + module.path);
  for (const dependency of [...(module.requiresModules || []), ...(module.conditionalModules || [])]) {
    if (!(index.modules || []).some((candidate) => candidate.id === dependency)) fail('MODULE_DEPENDENCY_UNKNOWN:' + module.id + ':' + dependency);
  }
}

const referencedModuleIds = [...new Set([...body.matchAll(/\b(?:core|capabilities|research|creative|qa|policies)\.[a-z0-9-]+\b/g)].map((match) => match[0]))];
const moduleById = new Map(index.modules.map((module) => [module.id,module]));
for (const id of referencedModuleIds) {
  const module = moduleById.get(id);
  if (!module) fail('ENTRY_MODULE_ID_UNKNOWN:' + id);
  if (!module.activationTrigger || !body.includes(module.activationTrigger)) fail('ENTRY_MODULE_TRIGGER_MISSING:' + id + ':' + module.activationTrigger);
}
const moduleLookup = new Set(index.modules.map((module) => module.path.replaceAll('\\', '/')));
const guidanceRoots = ['core', 'capabilities', 'policies', 'research', 'creative', 'qa', 'handoff', 'ports', 'adapters'];
for (const directory of guidanceRoots) {
  const absolute = path.join(root, directory);
  if (!fs.existsSync(absolute)) continue;
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md') || entry.name.toLowerCase() === 'readme.md') continue;
    const relative = directory + '/' + entry.name;
    if (!moduleLookup.has(relative)) fail('GUIDANCE_NOT_INDEXED:' + relative);
  }
}
for (const id of ['core.lifecycle', 'core.operation-routing', 'core.task-classification', 'core.preflight', 'core.domain-routing', 'core.design-program', 'core.context-packets', 'core.state', 'capabilities.broker', 'capabilities.recovery']) {
  if (!moduleIds.has(id)) fail('CORE_ROUTE_MODULE_MISSING:' + id);
}
if (!fs.existsSync(path.join(root, 'core/lifecycle.md'))) fail('LIFECYCLE_OWNER_MISSING');
const lifecycle = fs.readFileSync(path.join(root, 'core/lifecycle.md'), 'utf8');
if (!/TRIVIAL → DIRECT EDIT/.test(lifecycle) || !/NON-TRIVIAL → DESIGN PROGRAM/.test(lifecycle)) fail('LIFECYCLE_BRANCHES_MISSING');

console.log('SKILL_OK bodyLines=' + bodyLines + ' modules=' + moduleIds.size + ' indexedGuidance=' + moduleLookup.size);
function fail(code) {
  console.error(code);
  process.exit(2);
}
