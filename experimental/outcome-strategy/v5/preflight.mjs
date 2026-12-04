#!/usr/bin/env node
// Pre-session gate for a runner. Exit 0 only when every check passes. --reports is mandatory and must be an existing directory that holds no files. Prints one JSON line. Static only: never starts a session.
//   node experimental/outcome-strategy/v5/preflight.mjs --plan <file> --plan-path <repo-relative path of the plan> --commit <40-hex> --repo <dir> --input <file> --reports <dir>
import { preflight } from './lib/preflight.mjs';
const a = process.argv.slice(2);
const get = (k) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : undefined; };
const r = preflight({ planPath: get('plan'), planRelPath: get('plan-path'), commit: get('commit'), repoDir: get('repo'), inputPath: get('input'), reportsDir: get('reports') });
console.log(JSON.stringify(r));
process.exit(r.ok ? 0 : 1);
