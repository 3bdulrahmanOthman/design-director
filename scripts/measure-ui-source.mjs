#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { TextDecoder } from 'node:util';

const EXTS = new Set(['.css','.scss','.sass','.less','.html','.htm','.tsx','.jsx','.ts','.js','.vue','.svelte','.astro','.mdx','.svg']);
const SKIP = new Set(['.git','node_modules','dist','build','.next','.turbo','coverage','vendor','.cache']);
const MAX_FILES = 5000;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 50 * 1024 * 1024;

function walk(dir, root, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a,b)=>a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (!SKIP.has(entry.name)) walk(path.join(dir,entry.name),root,out);
      continue;
    }
    if (!entry.isFile() || !EXTS.has(path.extname(entry.name).toLowerCase())) continue;
    const abs=path.join(dir,entry.name), rel=path.relative(root,abs).split(path.sep).join('/');
    const stat=fs.statSync(abs);
    if (stat.size > MAX_FILE_BYTES) throw new Error('source file exceeds '+MAX_FILE_BYTES+' bytes: '+rel);
    out.push({abs,rel});
    if(out.length>MAX_FILES) throw new Error('source scan exceeds '+MAX_FILES+' candidate files; narrow the target directory');
  }
}
function addMatches(line, file, lineNo, regex, bucket, transform=x=>x) {
  for (const match of line.matchAll(regex)) {
    const value=transform(match[1] ?? match[0]).trim();
    if(!value) continue;
    bucket.values.add(value);
    bucket.refs.add(file+':'+lineNo);
    bucket.occurrences++;
  }
}
function makeBucket(){return {values:new Set(),refs:new Set(),occurrences:0};}
const sha256=raw=>crypto.createHash('sha256').update(raw).digest('hex');

export function collectUiSourceMetrics(sourceRoot, options = {}) {
  const root=path.resolve(sourceRoot);
  if(!fs.existsSync(root)||!fs.statSync(root).isDirectory()) throw new Error('source root must be an existing directory');
  const candidates=[];walk(root,root,candidates);
  const files=[],excludedBinary=[],fileHashes=new Map();let totalBytes=0;
  const decoder=new TextDecoder('utf-8',{fatal:true});
  for(const candidate of candidates){
    const raw=fs.readFileSync(candidate.abs);
    if(raw.includes(0)){excludedBinary.push(candidate);continue;}
    let content;
    try{content=decoder.decode(raw);}catch{excludedBinary.push(candidate);continue;}
    totalBytes+=raw.length;
    if(totalBytes>MAX_TOTAL_BYTES) throw new Error('source scan exceeds '+MAX_TOTAL_BYTES+' total bytes; narrow the target directory');
    files.push({...candidate,raw,content,sha256:sha256(raw)});
    fileHashes.set(candidate.rel,sha256(raw));
  }
  if(!files.length) throw new Error('no supported UTF-8 UI source files found in '+root);
  const buckets={
    colors:makeBucket(),fontSizes:makeBucket(),radii:makeBucket(),shadows:makeBucket(),
    arbitrary:makeBucket(),important:makeBucket(),inlineStyles:makeBucket(),fontFamilies:makeBucket()
  };
  const digest=crypto.createHash('sha256');
  for(const file of files){
    digest.update(file.rel);digest.update('\0');digest.update(file.raw);digest.update('\0');
    const lines=file.content.split(/\r?\n/);
    lines.forEach((line,index)=>{
      const n=index+1;
      addMatches(line,file.rel,n,/#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g,buckets.colors,x=>x.toLowerCase());
      addMatches(line,file.rel,n,/font-size\s*:\s*([^;}\n]+)/gi,buckets.fontSizes);
      addMatches(line,file.rel,n,/\btext-(?:xs|sm|base|lg|[2-9]?xl|\[[^\]]+\])/g,buckets.fontSizes);
      addMatches(line,file.rel,n,/border-radius\s*:\s*([^;}\n]+)/gi,buckets.radii);
      addMatches(line,file.rel,n,/\brounded(?:-[a-z0-9]+)?\b/g,buckets.radii);
      addMatches(line,file.rel,n,/box-shadow\s*:\s*([^;}\n]+)/gi,buckets.shadows);
      addMatches(line,file.rel,n,/(?<!box-)\bshadow(?:-[a-z0-9]+)?\b/g,buckets.shadows);
      addMatches(line,file.rel,n,/\b[\w-]+-\[[^\]]+\]/g,buckets.arbitrary);
      addMatches(line,file.rel,n,/!important\b/gi,buckets.important);
      addMatches(line,file.rel,n,/\bstyle\s*=\s*(?:\{\{|["'])/g,buckets.inlineStyles);
      addMatches(line,file.rel,n,/font-family\s*:\s*([^;}\n]+)/gi,buckets.fontFamilies);
    });
  }
  const evidenceRef=file=>`source-audit:${file}#sha256=${fileHashes.get(file)}`;
  const scanRefs=files.slice(0,50).map(x=>evidenceRef(x.rel));
  const refs=b=>[...new Set([...b.refs].map(x=>x.replace(/:\d+$/,'')))].slice(0,50).map(evidenceRef);
  const metric=(id,category,label,value,unit,b)=>({id,category,label,status:'OBSERVED',value,unit,evidenceRefs:refs(b).length?refs(b):scanRefs});
  const relative=path.relative(process.cwd(),root).split(path.sep).join('/')||'.';
  const record = {
    schemaVersion:1,id:'ui-source-metrics-'+Date.now(),
    subject:{artifactType:'ui-source-tree',artifactRef:relative,artifactSha256:digest.digest('hex')},
    scope:'SOURCE',
    measurementMethod:{tool:'design-director-source-metrics',version:'1.1.0',procedure:'Deterministic static scan of supported UTF-8 UI source files; binary/NUL-containing and invalid UTF-8 candidates are excluded before file counts, byte counts, evidence references, and the aggregate digest are computed.',environment:'Node.js '+process.version+'; local filesystem source scan'},
    measuredAt:new Date().toISOString(),
    measurements:[
      metric('source-files-scanned','OTHER','Supported UTF-8 UI source files included in scan and digest',files.length,'files',{refs:new Set(files.slice(0,50).map(x=>x.rel+':1'))}),
      metric('source-bytes-scanned','OTHER','Source bytes included in the artifact digest',totalBytes,'bytes',{refs:new Set(files.slice(0,50).map(x=>x.rel+':1'))}),
      metric('distinct-colors','COLOR','Distinct literal hexadecimal colors',buckets.colors.values.size,'distinct values',buckets.colors),
      metric('distinct-font-sizes','TYPOGRAPHY','Distinct CSS font sizes and recognized text-size utilities',buckets.fontSizes.values.size,'distinct values',buckets.fontSizes),
      metric('distinct-radii','SHAPE','Distinct CSS radius values and rounded utilities',buckets.radii.values.size,'distinct values',buckets.radii),
      metric('distinct-shadows','SHADOW','Distinct CSS shadow values and shadow utilities',buckets.shadows.values.size,'distinct values',buckets.shadows),
      metric('arbitrary-utilities','SPACING','Arbitrary utility values',buckets.arbitrary.occurrences,'occurrences',buckets.arbitrary),
      metric('important-declarations','OTHER','!important declarations',buckets.important.occurrences,'occurrences',buckets.important),
      metric('inline-style-attributes','OTHER','Inline style attributes',buckets.inlineStyles.occurrences,'occurrences',buckets.inlineStyles),
      metric('font-family-declarations','TYPOGRAPHY','Distinct font-family declarations',buckets.fontFamilies.values.size,'distinct declarations',buckets.fontFamilies)
    ],
    limitations:[
      'Static source metrics do not measure computed styles, rendered contrast, responsive behavior, interaction correctness, or perceived quality.',
      'Utility-class recognition is intentionally conservative; framework-specific syntax outside the recognized patterns may be missed.',
      excludedBinary.length+' candidate file(s) containing NUL bytes or invalid UTF-8 were excluded before file/byte counts and the aggregate digest; they are not represented as scanned source.',
      'The aggregate source digest identifies the ordered relative paths and raw bytes of included files; it is not a signed provenance attestation.'
    ],
    notes:'Raw source observations only. Interpret against the product, design direction, output class, and rendered evidence; no thresholds or aggregate score are applied.'
  };
  if(options.includeSourceIndex) Object.defineProperty(record,'includedSourceHashes',{value:fileHashes,enumerable:false});
  return record;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [sourceRoot,outputFile]=process.argv.slice(2);
  if(!sourceRoot){console.error('Usage: node scripts/measure-ui-source.mjs SOURCE_ROOT [OUTPUT.json]');process.exit(2);}
  try{
    const record=collectUiSourceMetrics(sourceRoot),json=JSON.stringify(record,null,2)+'\n';
    if(outputFile)fs.writeFileSync(path.resolve(outputFile),json,'utf8');else process.stdout.write(json);
  }catch(error){console.error('UI_SOURCE_METRICS_BLOCKED: '+error.message);process.exit(2);}
}
