#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const ordered = (source, terms, label) => {
  let cursor = -1;
  for (const term of terms) {
    const next = source.toLowerCase().indexOf(term.toLowerCase(), cursor + 1);
    assert.notEqual(next, -1, label + ': missing ' + term);
    assert.ok(next > cursor, label + ': order ' + term);
    cursor = next;
  }
};

const lifecycle = read('core/lifecycle.md');
ordered(lifecycle, [
  'UNDERSTAND',
  'INFER OPERATION INTENT',
  'CLASSIFY TASK',
  'PREFLIGHT',
  'TRIVIAL → DIRECT EDIT',
  'NON-TRIVIAL → DESIGN PROGRAM',
  'VISUAL WORLD',
  'VISUAL SYNTHESIS',
  'DESIGN HYPOTHESIS',
  'CREATIVE BRIEF',
  'VISUAL CONCEPT(S)',
  'CREATIVE SEARCH + DIVERSITY',
  'MEDIUM STRATEGY',
  'CDIR',
  'DESIGN PACKAGE',
  'IMPLEMENTATION HANDOFF'
], 'canonical lifecycle');

for (const file of ['core/director.md', 'SKILL.md', 'README.md', 'DESIGN-DIRECTOR-ARCHITECTURE.md']) {
  const source = read(file);
  assert.match(source, /core\/lifecycle\.md/, file + ': must reference canonical lifecycle owner');
  assert.doesNotMatch(source, /Intent\s*→\s*resolve Operation Intent\s*→\s*classify[\s\S]{0,350}Creative Search[\s\S]{0,180}Medium Strategy[\s\S]{0,80}CDIR/, file + ': duplicate canonical sequence');
}
assert.match(read('core/director.md'), /Resolve Operation Intent/);
assert.match(read('core/director.md'), /preserve the direct-edit path for TRIVIAL tasks/);
assert.match(lifecycle, /TRIVIAL → DIRECT EDIT/);
assert.match(read('SKILL.md'), /Preflight must produce a compact state containing the canonical fields:/);
assert.match(read('SKILL.md'), /Progressive disclosure is mandatory/);
assert.match(read('DESIGN-DIRECTOR-ARCHITECTURE.md'), /TRIVIAL ------> DIRECT EDIT/);
assert.match(read('DESIGN-DIRECTOR-ARCHITECTURE.md'), /NON-TRIVIAL --> DESIGN PROGRAM/);
assert.match(read('DESIGN-DIRECTOR-ARCHITECTURE.md'), /single source of truth for the canonical creative sequence/);
assert.match(read('docs/CP0-DECISIONS.md'), /historical; superseded/);

console.log('ARCHITECTURE_SEQUENCE_OWNER_TESTS_OK');
