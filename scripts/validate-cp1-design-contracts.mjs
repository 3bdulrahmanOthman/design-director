#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const errors = [];
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
function validate(value, schema, at='$') {
  const out=[];
  const types=Array.isArray(schema.type)?schema.type:(schema.type?[schema.type]:[]);
  const ok=(t)=>({object:value!==null&&typeof value==='object'&&!Array.isArray(value),array:Array.isArray(value),string:typeof value==='string',number:typeof value==='number'&&Number.isFinite(value),integer:Number.isInteger(value),boolean:typeof value==='boolean',null:value===null}[t]??true);
  if(types.length&&!types.some(ok)) return [`${at}:type`];
  if(schema.const!==undefined&&JSON.stringify(value)!==JSON.stringify(schema.const)) out.push(`${at}:const`);
  if(schema.enum&&!schema.enum.some(x=>JSON.stringify(x)===JSON.stringify(value))) out.push(`${at}:enum`);
  if(typeof value==='string'){if(schema.minLength!=null&&value.length<schema.minLength)out.push(`${at}:minLength`);}
  if(Array.isArray(value)){if(schema.minItems!=null&&value.length<schema.minItems)out.push(`${at}:minItems`);if(schema.items)value.forEach((v,i)=>out.push(...validate(v,schema.items,`${at}[${i}]`)));}
  if(value!==null&&typeof value==='object'&&!Array.isArray(value)){for(const k of(schema.required??[]))if(!(k in value))out.push(`${at}:missing:${k}`);if(schema.additionalProperties===false){for(const k of Object.keys(value))if(!schema.properties?.[k])out.push(`${at}:unknown:${k}`);}for(const [k,sub] of Object.entries(schema.properties??{}))if(k in value)out.push(...validate(value[k],sub,`${at}.${k}`));}
  return out;
}
for(const [file,template] of [['schemas/design-program.schema.json','templates/design-program.json'],['schemas/cdir.schema.json','templates/cdir.json']]){const schema=read(file);const sample=read(template);for(const e of validate(sample,schema))errors.push(`${file}:${e}`);}
const dp=fs.readFileSync(path.join(root,'core/design-program.md'),'utf8');
for(const key of ['schemaVersion','id','task','outputClass','product','audience','primaryJob','surface','platform','constraints','knowns','unknowns','successCriteria','requiredCapabilities','optionalCapabilities','qualityTarget'])if(!dp.includes(key))errors.push(`design-program:missing:${key}`);
const cdir=fs.readFileSync(path.join(root,'creative/cdir.md'),'utf8');
for(const key of ['schemaVersion','id','designProgramId','outputClass','mediumStrategyId','visualThesis','composition','hierarchy','elements','visualGrammar','assets','interaction','motion','spatial','responsive','accessibility','performance','references','constraints','fallback'])if(!cdir.includes(key))errors.push(`cdir:missing:${key}`);
const state=read('schemas/design-state.schema.json');
for(const key of ['designProgramId','designProgramStatus','outputClass','cdirId','cdirStatus','creativeBranches','artifactRefs'])if(!state.properties[key])errors.push(`state-v2-property-missing:${key}`);
if(errors.length){console.error('CP1_DESIGN_CONTRACT_FAIL');for(const e of errors)console.error(e);process.exit(2);}
console.log('CP1_DESIGN_CONTRACT_OK design-program=cdir');
