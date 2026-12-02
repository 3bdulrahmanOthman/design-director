#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findBrowser, renderWithBrowser, sha256File, validateViewport } from '../scripts/render-visual-artifact.mjs';

validateViewport(1280, 860);
validateViewport(4096, 2048);

for (const [width, height] of [
  [0, 100], [100, 0], [-1, 100], [100, -1],
  [1.5, 100], [100, 1.5], [NaN, 100], [Infinity, 100],
  [4097, 1], [1, 4097], [4096, 4096]
]) {
  assert.throws(
    () => validateViewport(width, height),
    error => error?.code === 'RENDER_BLOCKED',
    `expected viewport rejection for ${width}x${height}`
  );
}

assert.equal(findBrowser({ family: 'not-a-browser' }), null);
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-render-security-'));
let scriptCheck = 'script-execution=not-run-no-browser';
try {
  const html = path.join(temp, 'input.html');
  fs.writeFileSync(html, '<!doctype html><title>test</title>');
  await assert.rejects(() => renderWithBrowser(html, path.join(temp, 'out.png')), error => /HTML rendering is disabled/.test(error.message));

  // A real SVG input reaches the input===output check (the HTML opt-in gate does not apply).
  const same = path.join(temp, 'same.svg');
  fs.writeFileSync(same, '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#ff0000"/></svg>');
  await assert.rejects(
    () => renderWithBrowser(same, same),
    error => error?.code === 'RENDER_BLOCKED' && /input and output paths must differ/.test(error.message),
    'expected the input/output path-collision rejection for an SVG input'
  );

  if (findBrowser()) {
    const svg = script => '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">'
      + '<rect id="r" x="0" y="0" width="64" height="64" fill="#ff0000"/>'
      + `${script}</svg>`;
    const scripted = path.join(temp, 'scripted.svg');
    const inert = path.join(temp, 'inert.svg');
    const scriptedOutput = path.join(temp, 'scripted.png');
    const inertOutput = path.join(temp, 'inert.png');
    fs.writeFileSync(scripted, svg('<script>document.getElementById("r").setAttribute("fill", "#0000ff")</script>'));
    fs.writeFileSync(inert, svg('<script>/* noop */</script>'));

    await renderWithBrowser(scripted, scriptedOutput, { width: 64, height: 64, attest: false });
    await renderWithBrowser(inert, inertOutput, { width: 64, height: 64, attest: false });

    assert.equal(
      sha256File(scriptedOutput),
      sha256File(inertOutput),
      'scripted SVG must render identically to the inert SVG: inline script must not execute'
    );
    scriptCheck = 'script-execution=disabled-verified-by-identical-render-hash';
  } else {
    console.log('SKIP: no supported Chromium-family browser found; script-execution A/B render check not run');
  }
} finally { fs.rmSync(temp, { recursive: true, force: true }); }

// Regression: an explicitly configured browser path must win over auto-discovered families
// (CI preinstalls Edge, but the workflow pins and exports its own Chrome via CHROME_PATH).
if (process.platform !== 'win32') {
  const fakeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-fake-browser-'));
  const fake = path.join(fakeDir, 'fake-chrome');
  fs.writeFileSync(fake, '#!/bin/sh\necho "Fake Chrome 9.8.7.6"\n', { mode: 0o755 });
  // A discoverable Edge on PATH must not shadow the explicitly configured Chrome.
  fs.writeFileSync(path.join(fakeDir, 'microsoft-edge'), '#!/bin/sh\necho "Fake Edge 1.2.3.4"\n', { mode: 0o755 });
  const previous = process.env.CHROME_PATH;
  const previousPath = process.env.PATH;
  process.env.CHROME_PATH = fake;
  process.env.PATH = `${fakeDir}${path.delimiter}${previousPath}`;
  try {
    const found = findBrowser();
    assert.equal(found?.executable, fake, 'explicit CHROME_PATH must be preferred over discovered browsers');
    assert.equal(found?.family, 'chrome');
  } finally {
    if (previous === undefined) delete process.env.CHROME_PATH; else process.env.CHROME_PATH = previous;
    process.env.PATH = previousPath;
    fs.rmSync(fakeDir, { recursive: true, force: true });
  }
}

console.log(`RENDERER_SECURITY_TESTS_OK viewport=valid-and-invalid-cases html=opt-in path-collision=svg ${scriptCheck}`);
