// CDP playtest & screenshot capture for Tideglass: real Chrome renders, console error checks.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = 8137;
const debugPort = 9237;
const outDir = join(root, 'screenshots');
mkdirSync(outDir, { recursive: true });

const names = ['1-vista.jpg', '2-chart.jpg', '3-foot.jpg', '4-skiff.jpg'];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function waitForEndpoint(url, tries = 60) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return r.json();
    } catch {}
    await sleep(200);
  }
  throw new Error('CDP endpoint never appeared');
}

const server = spawn(process.execPath, ['serve.ts', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
server.stderr.on('data', (d) => process.stderr.write(d));
await sleep(600);

const chrome = spawn('/usr/bin/google-chrome', [
  '--headless=new',
  '--no-sandbox',
  '--disable-dev-shm-usage',
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  `--remote-debugging-port=${debugPort}`,
  '--window-size=1280,480',
  '--hide-scrollbars',
  'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
chrome.stderr.on('data', (d) => { if (String(d).includes('ERROR')) process.stderr.write(d); });

let ws;
try {
  const targets = await waitForEndpoint(`http://127.0.0.1:${debugPort}/json/list`);
  const page = targets.find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message));
      else res(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push('EXCEPTION: ' + JSON.stringify(msg.params.exceptionDetails.text ?? msg.params.exceptionDetails.exception?.description));
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      if (msg.params.args[0]?.value === 'OBJCHECK') console.log('OBJCHECK:', msg.params.args.slice(1).map(a=>a.value).join(' '));
      errors.push('CONSOLE: ' + msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(' ') + ' @ ' + (msg.params.stackTrace?.callFrames ?? []).slice(0, 10).map((f) => f.url.split('/').pop() + ':' + (f.lineNumber + 1) + ':' + f.columnNumber).join(' | '));
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      errors.push('LOG: ' + msg.params.entry.text);
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++seq;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 480, deviceScaleFactor: 1, mobile: false });

  const only = Number(process.env.SHOT_ONLY ?? 0);
  for (let i = 1; i <= Number(process.env.SHOTS ?? 4); i++) {
    if (only && i !== only) continue;
    const url = `http://127.0.0.1:${port}/?shot=${i}`;
    await send('Page.navigate', { url });
    let ready = false;
    for (let k = 0; k < 80; k++) {
      const r = await send('Runtime.evaluate', { expression: 'Boolean(window.__TIDEGLASS_READY__)', returnByValue: true });
      if (r.result.value === true) { ready = true; break; }
      await sleep(150);
    }
    if (!ready) throw new Error(`shot ${i}: game did not become ready`);
    await sleep(900);
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90, fromSurface: true });
    const file = join(outDir, names[i - 1]);
    writeFileSync(file, Buffer.from(shot.data, 'base64'));
    const bytes = statSync(file).size;
    console.log(`${names[i - 1]}: ${bytes} bytes (${(bytes / 1024).toFixed(1)} KiB)`);
  }
  console.log('Console errors:', errors.length ? errors.join('\n') : 'none');
  if (errors.length) process.exitCode = 1;
} finally {
  if (ws) ws.close();
  chrome.kill('SIGTERM');
  server.kill('SIGTERM');
}
