#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_ROOT, json, validateResolverSources } from './source-audit.mjs';
import { resolveModulePlan } from './resolver.mjs';
export { validateResolverSources } from './source-audit.mjs';
export { resolveModulePlan } from './resolver.mjs';

function parseArgs(argv) {
  const o = { root: DEFAULT_ROOT, input: null, out: null, audit: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--root') o.root = path.resolve(argv[++i]);
    else if (a === '--input') o.input = argv[++i];
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--audit') o.audit = true;
    else if (a === '--help' || a === '-h') o.help = true;
    else throw new Error('UNKNOWN_ARGUMENT:' + a);
  }
  return o;
}
function usage() {
  console.log('node experimental/adaptive-module-architecture/scripts/resolve-modules.mjs --audit [--root REPO_ROOT]');
  console.log('node experimental/adaptive-module-architecture/scripts/resolve-modules.mjs --input INPUT.json [--out PLAN.json] [--root REPO_ROOT]');
  console.log('Plan only: does not read Markdown bodies into host context or invoke providers.');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  try {
    const o = parseArgs(process.argv.slice(2));
    if (o.help) { usage(); process.exit(0); }
    if (o.audit) {
      const a = validateResolverSources({ root: o.root });
      if (a.errors.length) throw new Error(a.errors.join('\n'));
      console.log('MODULE_RESOLVER_SOURCES_OK modules=' + a.moduleCount + ' operations=' + a.operationCount + ' operationSteps=' + a.operationStepCount + ' domains=' + a.domainCount + ' capabilities=' + a.capabilityCount + ' providers=' + a.providerCount);
      process.exit(0);
    }
    if (!o.input) { usage(); process.exit(2); }
    const plan = resolveModulePlan(json(o.root, o.input), { root: o.root });
    const output = JSON.stringify(plan, null, 2) + '\n';
    if (o.out) {
      const file = path.resolve(o.root, o.out), rel = path.relative(o.root, file);
      if (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel)) throw new Error('OUTPUT_PATH_OUTSIDE_ROOT');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, output);
    }
    process.stdout.write(output);
  } catch (e) {
    console.error('MODULE_RESOLUTION_BLOCKED');
    console.error(e.message);
    process.exit(2);
  }
}
