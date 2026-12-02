#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ordered=(source,terms,label)=>{let cursor=-1;for(const term of terms){const next=source.toLowerCase().indexOf(term.toLowerCase(),cursor+1);assert.notEqual(next,-1, label+': missing '+term);assert.ok(next>cursor,label+': order '+term);cursor=next;}};
const seq=['Operation Intent','Visual World','Visual Synthesis','Design Hypothesis','Creative Brief','concept','Creative Search','Medium Strategy','CDIR'];
for(const file of ['core/director.md','SKILL.md','README.md','DESIGN-DIRECTOR-ARCHITECTURE.md'])ordered(read(file),seq,file);
ordered(read('core/lifecycle.md'),['VISUAL WORLD','VISUAL SYNTHESIS','DESIGN HYPOTHESIS','CREATIVE BRIEF','VISUAL CONCEPT(S)','CREATIVE SEARCH + DIVERSITY','MEDIUM STRATEGY','CDIR'],'lifecycle');
assert.match(read('core/director.md'),/Resolve Operation Intent/);
assert.match(read('core/director.md'),/TRIVIAL tasks use the direct-edit path/);
assert.match(read('core/lifecycle.md'),/TRIVIAL → DIRECT EDIT/);
assert.match(read('SKILL.md'),/core\/operation-routing\.md/);
assert.match(read('DESIGN-DIRECTOR-ARCHITECTURE.md'),/TRIVIAL ------> DIRECT EDIT/);
assert.match(read('DESIGN-DIRECTOR-ARCHITECTURE.md'),/NON-TRIVIAL --> DESIGN PROGRAM/);
assert.match(read('docs/CP0-DECISIONS.md'),/historical; superseded/);
console.log('ARCHITECTURE_SEQUENCE_TESTS_OK');
