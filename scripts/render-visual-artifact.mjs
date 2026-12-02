#!/usr/bin/env node
// Render a visual artifact (SVG/HTML) to a raster PNG using a local Chromium
// browser. This is a rendering helper, NOT a security boundary for hostile files.
//
// Usage: node scripts/render-visual-artifact.mjs INPUT.(svg|html) OUT.png [--width W] [--height H] [--no-attest]
// Requires Node.js 22+ for the built-in fetch and WebSocket used by the CDP capture path.
// Capture uses Page.captureScreenshot over CDP because Chromium's --screenshot
// mode itself evaluates injected page script, which is disabled here.
// HTML is rejected unless DESIGN_DIRECTOR_ALLOW_HTML=1. Script execution is
// disabled through Chromium's --blink-settings=scriptEnabled=false Blink setting,
// and network name resolution is denied on a best-effort basis. Neither measure
// is an OS-level sandbox; do not render hostile input on a privileged account.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MAX_DIMENSION = 4096;
const MAX_PIXELS = 8_388_608;

const BROWSERS = [
  { family: 'edge', env: 'EDGE_PATH', commands: ['msedge.exe','msedge','microsoft-edge','microsoft-edge-stable'], candidates: ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe','C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe','/usr/bin/microsoft-edge','/usr/bin/microsoft-edge-stable','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'] },
  { family: 'chrome', env: 'CHROME_PATH', commands: ['chrome.exe','google-chrome','google-chrome-stable','chrome'], candidates: ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe','C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe','/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'] },
  { family: 'chromium', env: 'CHROMIUM_PATH', commands: ['chromium.exe','chromium','chromium-browser'], candidates: ['/usr/bin/chromium','/usr/bin/chromium-browser','/snap/bin/chromium','/Applications/Chromium.app/Contents/MacOS/Chromium'] }
];
function executableOnPath(command) {
  const lookup = process.platform === 'win32' ? 'where.exe' : 'which';
  const result = spawnSync(lookup, [command], { encoding: 'utf8', timeout: 5000, windowsHide: true });
  if (result.status !== 0) return null;
  return (result.stdout ?? '').split(/\r?\n/).map(v => v.trim()).find(Boolean) ?? null;
}
function browserVersion(executable) {
  const result = spawnSync(executable, ['--version'], { encoding: 'utf8', timeout: 10000, windowsHide: true });
  if (result.error || result.status !== 0) return null;
  return `${result.stdout ?? ''} ${result.stderr ?? ''}`.match(/\b(\d+\.\d+\.\d+\.\d+)\b/)?.[1] ?? null;
}
export function findBrowser({ family, requiredVersion } = {}) {
  // An explicitly configured browser (EDGE_PATH / CHROME_PATH / CHROMIUM_PATH) wins over
  // auto-discovered families; discovery order is otherwise unchanged.
  const ordered = [...BROWSERS].sort((a, b) => Number(Boolean(process.env[b.env])) - Number(Boolean(process.env[a.env])));
  for (const browser of (family ? ordered.filter(b => b.family === family) : ordered)) {
    const candidates = [process.env[browser.env], ...browser.candidates, ...browser.commands.map(executableOnPath)].filter(Boolean);
    for (const executable of [...new Set(candidates)]) {
      if (executable.includes(path.sep) && !fs.existsSync(executable)) continue;
      const version = browserVersion(executable);
      if (!version || (requiredVersion && version !== requiredVersion)) continue;
      return { executable, family: browser.family, renderer: `${browser.family}-headless`, version };
    }
  }
  return null;
}
export function findEdge() { return findBrowser()?.executable ?? null; }
export function edgeVersion() { return findBrowser()?.version ?? null; }

export function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

const RENDER_TIMEOUT_MS = 30000;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

// Minimal DevTools-protocol client. Chromium's --screenshot mode captures by
// evaluating injected page JavaScript, which is unavailable once scripts are
// disabled; Page.captureScreenshot over CDP does not depend on page script.
function createCdpClient(socket) {
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    let message;
    try { message = JSON.parse(event.data); } catch { return; }
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(`${message.error.message ?? 'protocol error'} (${message.error.code ?? 'unknown'})`));
    else resolve(message.result);
  });
  socket.addEventListener('close', () => {
    for (const { reject } of pending.values()) reject(new Error('DevTools connection closed'));
    pending.clear();
  });
  return {
    send(method, params = {}) {
      const id = ++nextId;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params }));
      });
    }
  };
}

async function stopBrowser(child) {
  if (!child || !child.pid || child.exitCode !== null || child.signalCode !== null) return;
  try { child.kill(); } catch { return; }
  await new Promise(resolve => {
    const timer = setTimeout(resolve, 5000);
    child.once('exit', () => { clearTimeout(timer); resolve(); });
  });
}

export function validateViewport(width, height) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height)
    || width < 1 || height < 1
    || width > MAX_DIMENSION || height > MAX_DIMENSION
    || width * height > MAX_PIXELS) {
    throw { code: 'RENDER_BLOCKED', message: `viewport must be positive integers <= ${MAX_DIMENSION} per side and <= ${MAX_PIXELS} total pixels` };
  }
}

// Deterministic best-effort local render. Keep Chromium's sandbox enabled.
// Only the selected input file is passed to the browser; no user-data profile
// is reused. Do not render files from untrusted sources on a privileged account.
export async function renderWithBrowser(inputPath, outputPath, { width = 1280, height = 860, attest = true, requiredRenderer, requiredVersion } = {}) {
  validateViewport(width, height);
  if (!fs.existsSync(inputPath)) throw { code: 'RENDER_BLOCKED', message: 'input file does not exist' };

  const input = path.resolve(inputPath);
  const output = path.resolve(outputPath);
  const extension = path.extname(input).toLowerCase();
  if (!['.svg', '.html', '.htm'].includes(extension)) {
    throw { code: 'RENDER_BLOCKED', message: 'only SVG and HTML inputs are supported' };
  }
  if (['.html', '.htm'].includes(extension) && process.env.DESIGN_DIRECTOR_ALLOW_HTML !== '1') {
    throw { code: 'RENDER_BLOCKED', message: 'HTML rendering is disabled by default; set DESIGN_DIRECTOR_ALLOW_HTML=1 only for trusted input' };
  }
  if (input === output) throw { code: 'RENDER_BLOCKED', message: 'input and output paths must differ' };

  const family = requiredRenderer?.replace(/-headless$/, '');
  const browser = findBrowser({ family, requiredVersion });
  if (!browser || (requiredRenderer && browser.renderer !== requiredRenderer)) throw { code: 'RENDER_BLOCKED', message: `required browser unavailable: ${requiredRenderer ?? 'supported browser'}${requiredVersion ? ` ${requiredVersion}` : ''}` };

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'design-director-render-'));
  // The temporary file lives beside the destination so the verified PNG bytes
  // can be atomically renamed over it; a stale pre-existing output is never
  // accepted as this render's result.
  const temporary = `${output}.tmp-${process.pid}.png`;
  let child = null;
  let socket = null;
  let processOutput = '';
  const captureOutput = (stream, label) => {
    stream?.on('data', chunk => {
      // Keep diagnostics bounded: browser stderr can be noisy on CI runners.
      processOutput = (processOutput + `[${label}] ${chunk.toString('utf8')}`).slice(-3000);
    });
  };
  const fail = detail => {
    const exit = child?.exitCode ?? 'unknown';
    const signal = child?.signalCode ? `, signal ${child.signalCode}` : '';
    const browserInfo = `${browser.family} ${browser.version} at ${browser.executable}`;
    const output = processOutput.trim() ? `; browser output: ${processOutput.trim().slice(-2500)}` : '';
    return {
      code: 'RENDER_BLOCKED',
      message: `browser render failed (${browserInfo}; exit ${exit}${signal})${detail ? `: ${String(detail).trim().slice(0, 500)}` : ''}${output}`
    };
  };
  try {
    const targetUrl = pathToFileURL(input).href;
    const flags = [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--disable-background-networking', '--disable-component-update',
      '--disable-extensions', '--disable-sync',
      '--host-resolver-rules=MAP * ~NOTFOUND',
      `--user-data-dir=${profile}`,
      '--remote-debugging-port=0',
      `--window-size=${width},${height}`,
      'about:blank'
    ];
    child = spawn(browser.executable, flags, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    captureOutput(child.stdout, 'stdout');
    captureOutput(child.stderr, 'stderr');
    let spawnError = null;
    child.once('error', error => { spawnError = error; });

    const deadline = Date.now() + RENDER_TIMEOUT_MS;
    const portFile = path.join(profile, 'DevToolsActivePort');
    let port = null;
    while (Date.now() < deadline) {
      if (spawnError) break;
      try {
        if (fs.existsSync(portFile)) {
          const first = fs.readFileSync(portFile, 'utf8').split(/\r?\n/, 1)[0];
          if (first) { port = Number(first); break; }
        }
      } catch {}
      if (child.exitCode !== null || child.signalCode !== null) break;
      await delay(50);
    }
    if (!port) {
      const detail = spawnError
        ? `spawn error: ${spawnError.message}`
        : child.exitCode !== null
          ? 'browser exited before creating DevToolsActivePort'
          : child.signalCode !== null
            ? `browser exited with signal ${child.signalCode} before creating DevToolsActivePort`
            : `DevToolsActivePort was not created within ${RENDER_TIMEOUT_MS}ms`;
      throw fail(detail);
    }

    if (typeof fetch === 'undefined' || typeof WebSocket === 'undefined') throw fail('this Node.js runtime lacks built-in fetch/WebSocket; Node.js 22 or newer is required');
    const sameTargetUrl = value => typeof value === 'string'
      && (value === targetUrl || (process.platform === 'win32' && value.toLowerCase() === targetUrl.toLowerCase()));
    let target = null;
    while (Date.now() < deadline) {
      try {
        const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        target = targets.find(entry => entry.type === 'page' && entry.url === 'about:blank') ?? null;
      } catch {}
      if (target) break;
      if (child.exitCode !== null || child.signalCode !== null) break;
      await delay(50);
    }
    if (!target) throw fail('page target unavailable');
    if (!target.webSocketDebuggerUrl) throw fail('page target has no DevTools endpoint');

    socket = new WebSocket(target.webSocketDebuggerUrl);
    socket.addEventListener('error', () => {});
    try {
      await new Promise((resolve, reject) => {
        socket.addEventListener('open', resolve, { once: true });
        socket.addEventListener('error', () => reject(new Error('DevTools connection failed')), { once: true });
      });
    } catch (error) {
      throw fail(error.message);
    }

    const cdp = createCdpClient(socket);
    const remaining = () => Math.max(1, deadline - Date.now());
    let screenshot;
    try {
      await cdp.send('Page.enable');
      await cdp.send('Emulation.setScriptExecutionDisabled', { value: true });
      await cdp.send('Page.navigate', { url: targetUrl });
      await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
      let ready = false;
      while (Date.now() < deadline) {
        try {
          const state = await cdp.send('Runtime.evaluate', { expression: '({ readyState: document.readyState, href: document.location.href })', returnByValue: true });
          const value = state.result?.value;
          if (value?.readyState === 'complete' && sameTargetUrl(value.href)) { ready = true; break; }
        } catch {}
        await delay(50);
      }
      if (!ready) throw new Error('page load timed out');
      await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      let shotTimer;
      try {
        screenshot = await Promise.race([
          cdp.send('Page.captureScreenshot', { format: 'png' }),
          new Promise((_, reject) => { shotTimer = setTimeout(() => reject(new Error('screenshot timed out')), remaining()); })
        ]);
      } finally { clearTimeout(shotTimer); }
    } catch (error) {
      if (error?.code === 'RENDER_BLOCKED') throw error;
      throw fail(error.message);
    }

    if (!screenshot.data) throw fail('screenshot returned no data');
    const buffer = Buffer.from(screenshot.data, 'base64');
    if (!(buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47)) {
      throw { code: 'RENDER_BLOCKED', message: 'output is not a PNG' };
    }
    fs.writeFileSync(temporary, buffer);
    fs.renameSync(temporary, output);
    const attestationPath = `${output}.attestation.json`;
    const relative = file => path.relative(path.dirname(attestationPath), file).split(path.sep).join('/');
    const attestation = {
      schemaVersion: 1, sourceArtifactId: path.basename(input),
      sourcePath: relative(input), sourceSha256: sha256File(input),
      renderedPath: relative(output), renderedSha256: sha256File(output),
      renderer: browser.renderer, rendererVersion: browser.version,
      rendererPlatform: process.platform, rendererArchitecture: process.arch,
      viewport: { width, height },
      renderCommand: `${browser.renderer} --headless=new --disable-gpu --blink-settings=scriptEnabled=false --host-resolver-rules=MAP * ~NOTFOUND --window-size=${width},${height} <file-url> (capture: CDP Page.captureScreenshot)`,
      renderedAt: new Date().toISOString()
    };
    if (attest) {
      fs.writeFileSync(attestationPath, `${JSON.stringify(attestation, null, 2)}\n`, 'utf8');
    }
    return attestation;
  } finally {
    try { socket?.close(); } catch {}
    await stopBrowser(child);
    try { fs.rmSync(temporary, { force: true }); } catch {}
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
  }
}

export async function renderWithEdge(inputPath, outputPath, options = {}) { return renderWithBrowser(inputPath, outputPath, options); }

function usage() {
  console.error('Usage: node scripts/render-visual-artifact.mjs INPUT.(svg|html) OUT.png [--width W] [--height H] [--no-attest]');
}

const invokedDirectly = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (invokedDirectly) {
  const args = process.argv.slice(2);
  const argValue = (flag) => { const index = args.indexOf(flag); return index >= 0 ? args[index + 1] : null; };
  const input = args[0];
  const output = args[1];
  if (!input || !output || !/\.(svg|html?)$/i.test(input) || !/\.png$/i.test(output)) {
    usage();
    process.exit(2);
  }
  const width = Number(argValue('--width') ?? '1280');
  const height = Number(argValue('--height') ?? '860');
  const attest = !args.includes('--no-attest');
  renderWithBrowser(path.resolve(input), path.resolve(output), { width, height, attest })
    .then(result => console.log(JSON.stringify(result, null, 2)))
    .catch(error => {
      console.error(error.code || 'RENDER_BLOCKED');
      console.error(error.message || 'render failed');
      process.exit(2);
    });
}
