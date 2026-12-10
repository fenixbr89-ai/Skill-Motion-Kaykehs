// Grava a página quadro a quadro com o Chromium e monta o vídeo com o ffmpeg.
// Uso:
//   node gravar.mjs fotos <pasta> t1 t2 ...        -> PNGs em tempos específicos
//   node gravar.mjs video <saida.mp4> [processos]  -> vídeo 1080x1920, 30 fps
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');  // playwright instalado globalmente
const PAGINA = pathToFileURL(path.join(AQUI, 'video.html')).href;
const FPS = 30;

async function abrir(browser) {
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await page.goto(PAGINA);
  await page.evaluate(async () => {
    await document.fonts.ready;
    if (window.pronto) await window.pronto;
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
  });
  return page;
}

async function em(page, t) {
  await page.evaluate(async (tt) => { await window.setTime(tt); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
}

async function fotos(pasta, tempos) {
  mkdirSync(pasta, { recursive: true });
  const browser = await chromium.launch();
  const page = await abrir(browser);
  for (const t of tempos) {
    await em(page, Number(t));
    await page.screenshot({ path: path.join(pasta, `t-${Number(t).toFixed(2)}.png`) });
  }
  await browser.close();
}

async function trecho(browser, q0, q1, saida) {
  const page = await abrir(browser);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let q = q0; q < q1; q++) {
    await em(page, q / FPS);
    const img = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await page.close();
}

async function video(saida, n = 4) {
  const browser = await chromium.launch();
  const page = await abrir(browser);
  const dur = await page.evaluate(() => window.VIDEO.duration);
  await page.close();
  const total = Math.round(dur * FPS), tam = Math.ceil(total / n);
  const tmp = path.join(AQUI, '.partes'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
  const partes = [];
  await Promise.all(Array.from({ length: n }, (_, i) => {
    const arq = path.join(tmp, `p${i}.mp4`); partes.push(arq);
    return trecho(browser, i * tam, Math.min(total, (i + 1) * tam), arq);
  }));
  await browser.close();
  const lista = path.join(tmp, 'lista.txt');
  writeFileSync(lista, partes.map((p) => `file '${p}'`).join('\n'));
  await new Promise((r) => spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', saida], { stdio: 'inherit' }).on('close', r));
  rmSync(tmp, { recursive: true, force: true });
  console.log(`pronto: ${saida} (${total} quadros, ${dur}s)`);
}

const [modo, alvo, ...resto] = process.argv.slice(2);
if (modo === 'fotos') await fotos(alvo, resto);
else if (modo === 'video') await video(alvo, Number(resto[0] || 4));
else console.log('uso: node gravar.mjs fotos <pasta> t...  |  node gravar.mjs video <saida.mp4> [processos]');
