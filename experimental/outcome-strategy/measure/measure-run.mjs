#!/usr/bin/env node
// Small, dependency-free usage measurement for one run record.
//
//   node measure/measure-run.mjs --record results/runs/OS2-01/baseline.json \
//     --inputs a.md b.json --output raw.txt \
//     --price-label "<label>" --input-per-mtok 3 --output-per-mtok 15 \
//     --price-source https://... --price-retrieved 2026-12-04 \
//     --started 2026-12-04T12:00:00+02:00 --ended 2026-12-04T12:03:10+02:00 \
//     --latency-scope "wall clock around the delegated session, including queueing and tool time"
//
// Token counts are an APPROXIMATION: ceil(characters / 4) over the text. The real
// model's tokenizer is unknown, so this is a stated rule of thumb, not a tokenizer and
// not host billing. Cost is that approximation times a reference price. Both are
// labelled COMPUTED_FROM_TEXT. Host-reported usage stays NOT_AVAILABLE.
import fs from 'node:fs';
import crypto from 'node:crypto';

const args = process.argv.slice(2);
const get = (name, many = false) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return many ? [] : undefined;
  if (!many) return args[i + 1];
  const out = [];
  for (let j = i + 1; j < args.length && !args[j].startsWith('--'); j += 1) out.push(args[j]);
  return out;
};
const need = (name, v) => {
  if (v === undefined || (Array.isArray(v) && v.length === 0)) {
    console.error(`missing --${name}`);
    process.exit(2);
  }
  return v;
};

const record = need('record', get('record'));
const inputs = need('inputs', get('inputs', true));
const output = need('output', get('output'));
const price = {
  label: need('price-label', get('price-label')),
  inputPerMTok: Number(need('input-per-mtok', get('input-per-mtok'))),
  outputPerMTok: Number(need('output-per-mtok', get('output-per-mtok'))),
  source: need('price-source', get('price-source')),
  retrievedAt: need('price-retrieved', get('price-retrieved')),
  applicability: 'REFERENCE_PRICE_MODEL_IDENTITY_UNKNOWN'
};
if (!Number.isFinite(price.inputPerMTok) || !Number.isFinite(price.outputPerMTok)) {
  console.error('prices must be numbers');
  process.exit(2);
}

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const approxTokens = (p) => Math.ceil([...fs.readFileSync(p, 'utf8')].length / 4);

const inputTokens = inputs.reduce((a, p) => a + approxTokens(p), 0);
const outputTokens = approxTokens(output);
const amount = Math.round((inputTokens / 1e6 * price.inputPerMTok + outputTokens / 1e6 * price.outputPerMTok) * 1e6) / 1e6;

const started = get('started');
const ended = get('ended');
const scope = get('latency-scope') ?? '';
let latency;
if (started && ended && Number.isFinite(Date.parse(started)) && Number.isFinite(Date.parse(ended))) {
  latency = {
    status: 'OBSERVED',
    startedAt: started,
    endedAt: ended,
    seconds: (Date.parse(ended) - Date.parse(started)) / 1000,
    scope: scope || 'wall clock between the two timestamps'
  };
} else {
  latency = { status: 'NOT_AVAILABLE', startedAt: null, endedAt: null, seconds: null, scope: scope || 'no timestamps captured around the run' };
}

const measurement = {
  hostReported: { status: 'NOT_AVAILABLE', reason: 'The host does not expose token or billing usage for this run.' },
  computed: {
    status: 'COMPUTED_FROM_TEXT',
    notBillingTelemetry: true,
    counting: {
      method: 'chars-div-4',
      version: '1',
      approximate: true,
      description: 'ceil(Unicode characters / 4) over the text. A rule of thumb, not the model tokenizer; counts can differ from host billing.'
    },
    inputTextSha256: inputs.map(sha),
    outputTextSha256: sha(output),
    inputTokens,
    outputTokens,
    cost: { currency: 'USD', amount, referencePrice: price }
  },
  latency
};

const doc = JSON.parse(fs.readFileSync(record, 'utf8'));
if (!doc.execution) {
  console.error('record has no execution block; refusing to attach a measurement to a non-run');
  process.exit(2);
}
doc.execution.measurement = measurement;
fs.writeFileSync(record, `${JSON.stringify(doc, null, 2)}\n`);
console.log(JSON.stringify({ record, inputTokens, outputTokens, costUsd: amount, latency: latency.status }));
