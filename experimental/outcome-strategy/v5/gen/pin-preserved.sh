#!/bin/sh
# Pins the v1-v4 files (everything outside v5/, validate.mjs and README.md) by sha256 of the committed content.
# Run only when the preserved set is intentionally extended; validate-v5.mjs fails on any change.
cd "$(dirname "$0")/../.." || exit 1
git ls-files -- . ':!v5' ':!validate.mjs' ':!README.md' | sort | while read -r f; do printf '%s  %s\n' "$(sha256sum "$f" | cut -d' ' -f1)" "$f"; done > v5/PRESERVED-HASHES.txt
wc -l v5/PRESERVED-HASHES.txt
