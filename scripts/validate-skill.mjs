#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] ?? '.');
const s = fs.readFileSync(path.join(root,'SKILL.md'),'utf8');
if (!s.startsWith('---\n')) fail('FRONTMATTER_MISSING');
const end = s.indexOf('\n---\n',4);
if (end < 0) fail('FRONTMATTER_UNCLOSED');
const fm = s.slice(4,end);
for (const required of ['name:','description:','license:','compatibility:','metadata:']) if (!new RegExp(`^${required}`,'m').test(fm)) fail(`FRONTMATTER_MISSING:${required}`);
for (const bad of ['version:','triggers:','runtime:','context_policy:','human_gates:']) if (new RegExp(`^${bad}`,'m').test(fm)) fail(`NONSTANDARD_FRONTMATTER:${bad}`);
const name = (fm.match(/^name:\s*(.+)$/m)||[])[1];
if (name !== 'design-director') fail('NAME_MISMATCH');
const packageVersion = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version;
const metadataBlock = (s.match(/metadata:\n([\s\S]*?)(?:\n---|\n#)/)||[])[1] || '';
const metadataVersion = (metadataBlock.match(/version:\s*\"([^\"]+)\"/)||[])[1];
if (metadataVersion && metadataVersion !== packageVersion) fail(`VERSION_MISMATCH:${metadataVersion}:${packageVersion}`);
const disclosureMatch = s.match(/## \d+\. Progressive disclosure map[\s\S]*?```text\n([\s\S]*?)```/);
if (disclosureMatch) {
  const refs = disclosureMatch[1].split(/\r?\n/).map(x=>x.trim()).filter(x=>x && x.endsWith('.md'));
  const seen = new Set();
  for (const ref of refs) {
    if (seen.has(ref)) fail(`DUPLICATE_DISCLOSURE_REF:${ref}`);
    seen.add(ref);
    if (ref.includes('<') || ref.includes('>')) continue;
    if (!fs.existsSync(path.join(root, ref))) fail(`DISCLOSURE_TARGET_MISSING:${ref}`);
  }
  const requiredPortFiles = fs.readdirSync(path.join(root, 'ports'), { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
    .map(entry => `ports/${entry.name}`);
  for (const port of requiredPortFiles) {
    if (!seen.has(port)) fail(`DISCLOSURE_PORT_MISSING:${port}`);
  }
}
const bodyLines = s.slice(end+5).split(/\r?\n/).length;
if (bodyLines > 480) fail(`SKILL_TOO_LONG:${bodyLines}`);
console.log(`SKILL_OK lines=${bodyLines}`);
function fail(c){ console.error(c); process.exit(2); }
