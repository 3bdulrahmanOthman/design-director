#!/usr/bin/env python3
"""Derive text-based usage and cost figures for one run.

Everything this prints is COMPUTED_FROM_TEXT: tokens are counted from the actual
input and output files with an open-source tokenizer (tiktoken), and cost is
tokens times a reference price recorded with its source and date. These are not
host billing telemetry, and the tokenizer is a proxy for the unknown model's own
tokenizer, so counts may differ from what the host billed.

Usage: measure_run.py --inputs F [F...] --output F --encoding o200k_base \
         --price-label L --input-per-mtok N --output-per-mtok N \
         --price-source URL --price-retrieved YYYY-MM-DD \
         [--started ISO --ended ISO --latency-scope TEXT]
"""
import argparse, hashlib, json, sys
from datetime import datetime
import importlib.metadata as md
import tiktoken

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

ap = argparse.ArgumentParser()
ap.add_argument('--inputs', nargs='+', required=True)
ap.add_argument('--output', required=True)
ap.add_argument('--encoding', default='o200k_base')
ap.add_argument('--price-label', required=True)
ap.add_argument('--input-per-mtok', type=float, required=True)
ap.add_argument('--output-per-mtok', type=float, required=True)
ap.add_argument('--price-source', required=True)
ap.add_argument('--price-retrieved', required=True)
ap.add_argument('--started')
ap.add_argument('--ended')
ap.add_argument('--latency-scope', default='')
a = ap.parse_args()

enc = tiktoken.get_encoding(a.encoding)
count = lambda p: len(enc.encode(open(p, encoding='utf-8').read()))
tin = sum(count(p) for p in a.inputs)
tout = count(a.output)
cost = round(tin / 1e6 * a.input_per_mtok + tout / 1e6 * a.output_per_mtok, 6)

if a.started and a.ended:
    s, e = datetime.fromisoformat(a.started), datetime.fromisoformat(a.ended)
    latency = {'status': 'OBSERVED', 'startedAt': a.started, 'endedAt': a.ended,
               'seconds': round((e - s).total_seconds(), 3), 'scope': a.latency_scope}
else:
    latency = {'status': 'NOT_AVAILABLE', 'startedAt': None, 'endedAt': None, 'seconds': None,
               'scope': a.latency_scope or 'no timestamps captured around the run'}

print(json.dumps({
    'hostReported': {'status': 'NOT_AVAILABLE',
                     'reason': 'The host does not expose token or billing usage for this run.'},
    'computed': {
        'status': 'COMPUTED_FROM_TEXT',
        'notBillingTelemetry': True,
        'tokenizer': {'name': 'tiktoken', 'version': md.version('tiktoken'), 'encoding': a.encoding},
        'inputTextSha256': [sha(p) for p in a.inputs],
        'outputTextSha256': sha(a.output),
        'inputTokens': tin,
        'outputTokens': tout,
        'cost': {'currency': 'USD', 'amount': cost,
                 'referencePrice': {'label': a.price_label, 'inputPerMTok': a.input_per_mtok,
                                    'outputPerMTok': a.output_per_mtok, 'source': a.price_source,
                                    'retrievedAt': a.price_retrieved,
                                    'applicability': 'REFERENCE_PRICE_MODEL_IDENTITY_UNKNOWN'}}},
    'latency': latency}, indent=2))
