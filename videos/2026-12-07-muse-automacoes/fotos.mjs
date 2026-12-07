// Uso: node fotos.mjs <pasta> nome:tempo nome:tempo ...
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const [pasta, ...itens] = process.argv.slice(2);
mkdirSync(pasta, { recursive: true });
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
const erros = [];
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(pathToFileURL(path.join(AQUI, 'video.html')).href);
await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))); });
for (const it of itens) {
  const [nome, t] = it.split(':');
  await page.evaluate((tt) => new Promise((r) => { window.setTime(tt); requestAnimationFrame(() => requestAnimationFrame(r)); }), Number(t));
  await page.screenshot({ path: path.join(pasta, nome + '.png') });
}
if (erros.length) console.log('ERROS:', erros);
await b.close();
