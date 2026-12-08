#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../../..');
const suites=[
 ['context-tools','context-tools.test.mjs'],
 ['compilers','compilers.test.mjs'],
 ['resolver-and-source-audit','resolver.test.mjs']
];
for(const [name,file] of suites){
 const result=spawnSync(process.execPath,['--test',path.join(here,file)],{cwd:root,encoding:'utf8'});
 if(result.stdout)process.stdout.write(result.stdout);
 if(result.stderr)process.stderr.write(result.stderr);
 if(result.status!==0){
  process.stderr.write('FAIL AM-04 suite: '+name+'\n');
  process.exit(result.status||1);
 }
 process.stdout.write('PASS AM-04 suite: '+name+'\n');
}
