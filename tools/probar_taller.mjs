// Prueba el laboratorio de caída de IAModa en Chrome headless (CDP, sin dependencias).
// Uso: node --experimental-websocket tools/probar_taller.mjs [index.html] [--solo-medir]
// Comprueba: arranca el motor, 0 errores JS, la física distingue tejidos (lana vs seda),
// que tirar de la tela engancha la malla, y que soltarla la libera. Sale con 1 si falla.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const CHROME = process.env.CHROME_BIN || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const args = process.argv.slice(2);
const soloMedir = args.includes('--solo-medir');
const file = args.find((a) => !a.startsWith('--')) || 'index.html';
if (!existsSync(file)) { console.error('No existe', file); process.exit(2); }
const url = 'file:///' + resolve(file).replace(/\\/g, '/').replace(/^\//, '');

const port = 9500 + Math.floor(Math.random() * 200);
const chrome = spawn(CHROME, [
  '--headless=new', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
  '--no-sandbox', '--disable-dev-shm-usage',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=/tmp/cdp-taller-${port}`,
  'about:blank'
], { stdio: ['ignore', 'ignore', 'pipe'] });

let wsUrl = null;
chrome.stderr.on('data', (b) => { const m = String(b).match(/DevTools listening on (ws:\/\/\S+)/); if (m) wsUrl = m[1]; });
for (let i = 0; i < 100 && !wsUrl; i++) await sleep(100);
if (!wsUrl) { console.error('Chrome no arrancó'); chrome.kill(); process.exit(2); }

const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const esperas = new Map();
const sucesos = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && esperas.has(msg.id)) { const { res, rej } = esperas.get(msg.id); esperas.delete(msg.id); msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result); }
  else if (msg.method) sucesos.push(msg);
};
function enviar(method, params = {}, sessionId) {
  const mid = ++id; const payload = { id: mid, method, params };
  if (sessionId) payload.sessionId = sessionId;
  return new Promise((res, rej) => { esperas.set(mid, { res, rej }); ws.send(JSON.stringify(payload)); });
}
async function evaluar(sessionId, expression) {
  const r = await enviar('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
  if (r.exceptionDetails) throw new Error('JS: ' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
  return r.result.value;
}

const { targetId } = await enviar('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await enviar('Target.attachToTarget', { targetId, flatten: true });
await enviar('Page.enable', {}, sessionId);
await enviar('Runtime.enable', {}, sessionId);
await enviar('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false }, sessionId);
await enviar('Page.addScriptToEvaluateOnNewDocument', {
  source: "window.__errs=[];window.addEventListener('error',function(e){window.__errs.push(String(e.message||e.error));});window.addEventListener('unhandledrejection',function(e){window.__errs.push('rej:'+String(e.reason));});"
}, sessionId);
const antes = sucesos.length;
await enviar('Page.navigate', { url }, sessionId);
for (let i = 0; i < 120; i++) {
  if (sucesos.slice(antes).some((s) => s.method === 'Page.loadEventFired')) break;
  await sleep(100);
}

// espera a que exista el gancho y el motor esté listo (o con motivo de fallback)
let estado = null;
for (let i = 0; i < 100; i++) {
  estado = await evaluar(sessionId, "(() => { const t = window.__taller; return t ? { listo: !!(t.listo && t.listo()), motivo: t.motivo || null, gancho: true } : null; })()");
  if (estado && (estado.listo || estado.motivo)) break;
  await sleep(200);
}
console.log('motor:', JSON.stringify(estado));
if (!estado || !estado.gancho || estado.motivo) {
  console.error('FALLO: el laboratorio 3D no arrancó');
  ws.close(); chrome.kill(); process.exit(1);
}

const datos = await evaluar(sessionId, `(() => {
  const t = window.__taller;
  t.pausar();
  const salida = {};
  for (const tej of ['lana', 'seda', 'lino', 'denim', 'lana']) {
    t.tejido(tej);
    const d = t.reposar(700);
    salida[tej + (salida[tej] ? '2' : '')] = { vueloSim: +d.vueloSim.toFixed(2), pliegues: d.pliegues, tejido: d.tejido, cintura: d.cintura, largo: d.largo, vuelo: d.vuelo };
  }
  const p = t.params();
  const patron = {
    bajo: document.getElementById('dBajo').textContent,
    vueloReal: document.getElementById('dVueloReal').textContent,
    pliegues: document.getElementById('dPliegues').textContent,
    masa: document.getElementById('dMasa').textContent,
    pie: document.getElementById('patronPie').textContent
  };
  return { salida, patron, params: p, errs: window.__errs || [] };
})()`);
console.log('caída:', JSON.stringify(datos.salida));
console.log('patrón:', JSON.stringify(datos.patron));
console.log('errores JS:', JSON.stringify(datos.errs));

const tiron = await evaluar(sessionId, `(() => {
  const t = window.__taller, c = document.getElementById('lienzo');
  const p = t.puntoTela();
  const ev = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 7, bubbles: true, pointerType: 'mouse', button: 0 }));
  ev('pointerdown', p.x, p.y);
  const en = t.enTiron();
  ev('pointermove', p.x + 36, p.y + 24);
  t.reposar(40);
  ev('pointerup', p.x + 36, p.y + 24);
  return { agarrado: en, trasSoltar: t.enTiron(), punto: p };
})()`);
console.log('tirón:', JSON.stringify(tiron));

// controles de la página: mover un slider a vuelo 0 (patrón recto) y recolgar
const vari = await evaluar(sessionId, `(() => {
  const t = window.__taller;
  const rv = document.getElementById('rVuelo'), rc = document.getElementById('rCintura');
  rv.value = '0';
  rv.dispatchEvent(new Event('input', { bubbles: true }));
  rv.dispatchEvent(new Event('change', { bubbles: true }));
  t.pausar(); t.tejido('lino'); const v0 = t.reposar(500);
  const pie0 = document.getElementById('patronPie').textContent;
  const vb0 = document.getElementById('svgPatron').getAttribute('viewBox');
  rc.value = '104';
  rc.dispatchEvent(new Event('input', { bubbles: true }));
  rc.dispatchEvent(new Event('change', { bubbles: true }));
  t.tejido('lana'); const v1 = t.reposar(500);
  return { v0: { vueloSim: v0.vueloSim, pliegues: v0.pliegues }, pie0, vb0, v1: { vueloSim: v1.vueloSim, cintura: v1.cintura }, bajoTxt: document.getElementById('dBajo').textContent };
})()`);
console.log('controles:', JSON.stringify(vari));

ws.close(); chrome.kill();
if (soloMedir) process.exit(0);

const fallos = [];
const L = datos.salida.lana, S = datos.salida.seda;
if (datos.errs.length) fallos.push('errores JS en consola: ' + datos.errs.join(' | '));
if (!(L && S)) fallos.push('faltan medidas de lana o seda');
else {
  if (!(S.pliegues >= L.pliegues + 4)) fallos.push(`seda no pliega más que lana (${S.pliegues} vs ${L.pliegues})`);
  const dif = Math.abs(L.vueloSim - S.vueloSim);
  const rel = dif / Math.max(1, Math.abs(L.vueloSim));
  if (!(rel >= 0.15)) fallos.push(`el vuelo de lana y seda no difiere (${L.vueloSim} vs ${S.vueloSim})`);
  if (!(L.vueloSim > 0 && S.vueloSim > 0)) fallos.push('algún vuelo simulado sale ≤ 0');
}
if (!(tiron.agarrado >= 0 && tiron.trasSoltar === -1)) fallos.push('tirar de la tela no engancha/libera (agarrado=' + tiron.agarrado + ', trasSoltar=' + tiron.trasSoltar + ')');
if (!/cm/.test(datos.patron.bajo) || datos.patron.bajo === '—') fallos.push('el patrón no muestra el bajo');
if (!vari || !vari.pie0.includes('vuelo 0 cm') || !/^0 0 [\d.]+ [\d.]+$/.test(vari.vb0 || '')) fallos.push('el patrón no cambia con el slider de vuelo');
if (!vari || !(vari.v1 && vari.v1.cintura === 104 && vari.v1.vueloSim > 0)) fallos.push('recolgar con cintura 104 no da una tela válida');
if (fallos.length) { console.error('FALLO:\n - ' + fallos.join('\n - ')); process.exit(1); }
console.log('TODO OK');
process.exit(0);
