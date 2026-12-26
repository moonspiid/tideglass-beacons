// Real-input CDP playtest: movement, skiff boarding, beacon lighting, chart toggle.
import { spawn } from 'node:child_process';
const port = 8161;
const debugPort = 9261;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const root = new URL('..', import.meta.url).pathname;

const server = spawn(process.execPath, ['serve.ts', String(port)], { cwd: root, stdio: 'ignore' });
const chrome = spawn('/usr/bin/google-chrome', [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  `--remote-debugging-port=${debugPort}`, '--window-size=1280,480', 'about:blank',
], { stdio: 'ignore' });

let ws;
try {
  await sleep(700);
  let targets;
  for (let i = 0; i < 60; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json(); break; } catch { await sleep(200); }
  }
  ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++seq; pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evalJs = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
  const key = async (type, code, keyVal) => send('Input.dispatchKeyEvent', { type, code, key: keyVal, text: type === 'keyDown' ? keyVal : undefined, windowsVirtualKeyCode: code.charCodeAt(3), nativeVirtualKeyCode: code.charCodeAt(3) });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 480, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
  for (let i = 0; i < 80; i++) {
    if (await evalJs('Boolean(window.__TIDEGLASS_READY__)')) break;
    await sleep(150);
  }
  const start = await evalJs('({x: window.__TIDEGLASS_PLAYER__.x, z: window.__TIDEGLASS_PLAYER__.z, lit: Object.values(window.__TIDEGLASS_STATE__.lit).filter(Boolean).length})');

  await evalJs('window.__KCOUNT__=0; window.addEventListener("keydown",()=>window.__KCOUNT__++);');
  await key('keyDown', 'KeyW', 'w');
  await sleep(2500);
  await key('keyUp', 'KeyW', 'w');
  const moved = await evalJs('({x: window.__TIDEGLASS_PLAYER__.x, z: window.__TIDEGLASS_PLAYER__.z, speed: window.__TIDEGLASS_PLAYER__.speed, focus: document.hasFocus()})');
  console.log('start', start, 'moved', moved, 'kcount', await evalJs('window.__KCOUNT__'));
  if (Math.hypot(moved.x - start.x, moved.z - start.z) < 0.15) throw new Error('WASD movement did not move the player');

  await key('keyDown', 'KeyV', 'v'); await key('keyUp', 'KeyV', 'v');
  await sleep(150);
  const mounted = await evalJs('window.__TIDEGLASS_PLAYER__.mounted');
  if (!mounted) throw new Error('V did not board the skiff');
  await key('keyDown', 'KeyV', 'v'); await key('keyUp', 'KeyV', 'v');
  await sleep(150);
  if (await evalJs('window.__TIDEGLASS_PLAYER__.mounted')) throw new Error('V did not disembark');

  await evalJs('window.__TIDEGLASS_PLAYER__.x = 38; window.__TIDEGLASS_PLAYER__.z = -22;');
  await key('keyDown', 'KeyE', 'e'); await key('keyUp', 'KeyE', 'e');
  await sleep(200);
  const lit = await evalJs('Object.values(window.__TIDEGLASS_STATE__.lit).filter(Boolean).length');
  if (lit !== 1) throw new Error('E did not light the Harbor Lighthouse');

  await key('keyDown', 'KeyM', 'm'); await key('keyUp', 'KeyM', 'm');
  await sleep(150);
  const mapOpen = await evalJs('!document.getElementById("map-overlay").classList.contains("hidden")');
  if (!mapOpen) throw new Error('M did not open the chart');

  await key('keyDown', 'KeyT', 't'); await key('keyUp', 'KeyT', 't');
  await sleep(1400);
  const sky = await evalJs('document.getElementById("mode").textContent');
  if (!sky.includes('DAWN')) throw new Error('T did not cycle time of day: ' + sky + ' errors=' + errors.join(' | '));

  console.log(`PASS: movement ${Math.hypot(moved.x - start.x, moved.z - start.z).toFixed(1)}u, skiff toggle, beacon lit ${lit}/5, chart open, sky cycle, console errors ${errors.length}`);
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
} finally {
  if (ws) ws.close();
  chrome.kill('SIGTERM');
  server.kill('SIGTERM');
}
