#!/usr/bin/env node
// Renderiza uma página HTML com window.setTime(t) quadro a quadro.
// Amostra a 60 fps e mescla 2 quadros -> 30 fps (motion blur real).
//
// Uso:
//   node render.mjs video.html --out video.mp4 [--parts 2] [--start 0] [--end 12]
//                              [--fps 30] [--sub 2] [--scale 2] [--quality 92] [--crf 18] [--hash intensa]
//   --bitrate 15M: partes sem perda e uma codificação final em 2 passadas a 15 Mbps (Instagram:
//                  com 1-2 Mbps o texto e os cartões ficam pixelados depois que o Instagram recomprime)
//   --hash: texto passado depois de # na URL (ex.: modo de câmera do base-cenas.html)
//
// A página precisa definir:
//   window.VIDEO = { duration, width, height }   (width/height = viewport, ex. 540x960)
//   window.setTime = (t) => { ... }              (tudo visível é função de t)
import { createRequire } from 'node:module';
// require (e não import) para achar o playwright instalado globalmente ou no projeto
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function args() {
  const a = process.argv.slice(2);
  // png: 1 = quadro capturado sem perda (letra e borda nítidas); 0 = jpeg (mais rápido, borra o texto)
  const o = { parts: 1, fps: 30, sub: 2, scale: 2, quality: 92, crf: 12, png: 1, bitrate: '15M' };
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith('--')) o[a[i].slice(2)] = a[++i];
    else o.html = a[i];
  }
  if (!o.html || !o.out) {
    console.error('uso: node render.mjs video.html --out video.mp4 [--parts 2] [--start s] [--end s]');
    process.exit(1);
  }
  for (const k of ['parts', 'fps', 'sub', 'scale', 'quality', 'crf', 'png']) o[k] = Number(o[k]);
  if (o.bitrate === '0') o.bitrate = ''; // --bitrate 0: modo antigo (crf direto em cada parte)
  return o;
}

function run(cmd, argv, { stdin } = {}) {
  const p = spawn(cmd, argv, { stdio: [stdin ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => (err += d));
  const done = new Promise((ok, fail) =>
    p.on('close', (c) => (c === 0 ? ok() : fail(new Error(`${cmd} saiu com ${c}\n${err.slice(-2000)}`)))),
  );
  return { p, done };
}

async function openPage(browser, url, scale) {
  const ctx = await browser.newContext({ deviceScaleFactor: scale, viewport: { width: 540, height: 960 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.error('erro na página:', e.message));
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  const { v, ok } = await page.evaluate(() => ({ v: window.VIDEO, ok: typeof window.setTime === 'function' }));
  if (!v || !ok) throw new Error('a página precisa de window.VIDEO e window.setTime(t)');
  await page.setViewportSize({ width: v.width, height: v.height });
  return { page, v };
}

async function renderPart(browser, url, o, t0, t1, outFile, label) {
  const { page } = await openPage(browser, url, o.scale);
  const rate = o.fps * o.sub; // ex. 60
  const n = Math.round((t1 - t0) * rate);
  const vf = o.sub > 1 ? `tmix=frames=${o.sub}:weights='${Array(o.sub).fill(1).join(' ')}',fps=${o.fps}` : `fps=${o.fps}`;
  const ff = run(
    'ffmpeg',
    ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(rate), '-c:v', o.png ? 'png' : 'mjpeg', '-i', '-',
     '-vf', `${vf},format=yuv420p`, ...(o.bitrate ? ['-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0'] // sem perda; comprime uma vez só no fim
       : ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', String(o.crf), '-profile:v', 'high', '-x264-params', 'aq-mode=3']),
     '-movflags', '+faststart', outFile],
    { stdin: true },
  );
  const started = Date.now();
  for (let i = 0; i < n; i++) {
    const t = t0 + i / rate;
    // espera 2 quadros de pintura: sem isso o Chrome às vezes grava cenas 3D pintadas pela metade
    await page.evaluate((tt) => { window.setTime(tt); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
    const buf = o.png ? await page.screenshot({ type: 'png' }) : await page.screenshot({ type: 'jpeg', quality: o.quality });
    if (!ff.p.stdin.write(buf)) await new Promise((r) => ff.p.stdin.once('drain', r));
    if (i % (rate * 2) === 0) {
      const pct = ((i / n) * 100).toFixed(0);
      const s = ((Date.now() - started) / 1000).toFixed(0);
      process.stderr.write(`[${label}] ${pct}%  t=${t.toFixed(2)}s  (${s}s)\n`);
    }
  }
  ff.p.stdin.end();
  await ff.done;
  await page.context().close();
}

const o = args();
const url = pathToFileURL(resolve(o.html)).href + (o.hash ? `#${o.hash}` : '');
const browser = await chromium.launch();
const { page, v } = await openPage(browser, url, 1);
await page.context().close();
const start = o.start !== undefined ? Number(o.start) : 0;
const end = o.end !== undefined ? Number(o.end) : v.duration;

// divide em partes com número inteiro de quadros de saída
const totalOut = Math.round((end - start) * o.fps);
const per = Math.ceil(totalOut / o.parts);
const tmp = mkdtempSync(join(tmpdir(), 'render-'));
const jobs = [];
const files = [];
for (let k = 0; k < o.parts; k++) {
  const a = k * per, b = Math.min(totalOut, (k + 1) * per);
  if (a >= b) break;
  const f = join(tmp, `parte${k}.mp4`);
  files.push(f);
  jobs.push(renderPart(browser, url, o, start + a / o.fps, start + b / o.fps, f, `parte ${k + 1}`));
}
await Promise.all(jobs);
await browser.close();

const list = join(tmp, 'lista.txt');
writeFileSync(list, files.map((f) => `file '${f}'`).join('\n'));
if (!o.bitrate) {
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy',
    '-movflags', '+faststart', o.out]).done;
} else {
  // 2 passadas com bitrate alto: o x264 gasta os bits mesmo nas telas lisas (sem pixel no texto)
  const max = String(parseFloat(o.bitrate) * 1.33) + 'M', buf = String(parseFloat(o.bitrate) * 2) + 'M';
  const enc = ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-b:v', String(o.bitrate), '-maxrate', max, '-bufsize', buf, '-x264-params', 'aq-mode=3'];
  const inp = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list];
  const log = join(tmp, 'x264');
  await run('ffmpeg', [...inp, ...enc, '-pass', '1', '-passlogfile', log, '-an', '-f', 'mp4', '/dev/null']).done;
  await run('ffmpeg', [...inp, ...enc, '-pass', '2', '-passlogfile', log, '-movflags', '+faststart', o.out]).done;
}
rmSync(tmp, { recursive: true, force: true });
console.log(`pronto: ${o.out}  (${(end - start).toFixed(2)}s, ${v.width * o.scale}x${v.height * o.scale}, ${o.fps} fps)`);
