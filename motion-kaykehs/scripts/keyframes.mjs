#!/usr/bin/env node
// Tira uma imagem estática (keyframe) por cena para aprovação, antes de renderizar o vídeo.
//
// Uso: node keyframes.mjs video.html --out keyframes/ [--at 0.7] [--scale 2] [--hash intensa]
//   --at: posição dentro de cada cena (0..1) onde a pose está completa (padrão 0.7)
//
// A página precisa de window.VIDEO, window.setTime(t) e window.SCENES = [{id, start, end}, ...].
// Uma cena pode ter "key": segundos exatos para o keyframe dela.
//
// Em vídeo vertical, avisa textos fora da área segura (1080x1920: topo 220, base 420, direita 120,
// esquerda 60 px). Em palco único (id da cena sem conteúdo) confere a página inteira. Elementos com data-fora-da-area e o conteúdo do celular 3D são ignorados.
import { createRequire } from 'node:module';
// require (e não import) para achar o playwright instalado globalmente ou no projeto
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const a = process.argv.slice(2);
const o = { at: 0.7, scale: 2 };
for (let i = 0; i < a.length; i++) {
  if (a[i].startsWith('--')) o[a[i].slice(2)] = a[++i];
  else o.html = a[i];
}
if (!o.html || !o.out) {
  console.error('uso: node keyframes.mjs video.html --out keyframes/ [--at 0.7]');
  process.exit(1);
}
mkdirSync(o.out, { recursive: true });

// textos visíveis da cena fora da área segura
function areaSegura(id) {
  const W = innerWidth, H = innerHeight;
  if (H <= W) return [];
  const k = W / 1080;
  const z = { topo: 220 * k, base: H - 420 * k, esq: 60 * k, dir: W - 120 * k };
  const out = [];
  // palco único (as cenas não têm seção própria, o id é um marcador vazio): confere a página inteira
  let cena = document.getElementById(id);
  if (!cena || cena.hidden || !cena.textContent.trim()) cena = document.body;
  const walker = document.createTreeWalker(cena, NodeFilter.SHOW_TEXT);
  const vistos = new Set();
  while (walker.nextNode()) {
    const n = walker.currentNode, el = n.parentElement;
    if (!n.textContent.trim() || vistos.has(el) || el.closest('[data-fora-da-area], .cel3d')) continue;
    vistos.add(el);
    let a = el, op = 1;
    while (a && a !== document.body) { op *= +getComputedStyle(a).opacity; a = a.parentElement; }
    if (op < 0.5 || el.closest('[hidden]') || getComputedStyle(el).display === 'none') continue;
    const rg = document.createRange(); rg.selectNodeContents(n);   // caixa do texto, não do bloco (bloco largo centralizado não conta)
    const r = rg.getBoundingClientRect();
    if (!r.width) continue;
    const lados = [];
    if (r.top < z.topo) lados.push('topo');
    if (r.bottom > z.base) lados.push('base');
    if (r.left < z.esq) lados.push('esquerda');
    if (r.right > z.dir) lados.push('direita');
    if (lados.length) out.push({ texto: n.textContent.trim().slice(0, 30), lado: lados.join('+') });
  }
  return out;
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: Number(o.scale), viewport: { width: 540, height: 960 } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('erro na página:', e.message));
await page.goto(pathToFileURL(resolve(o.html)).href + (o.hash ? `#${o.hash}` : ''), { waitUntil: 'load' });
await page.evaluate(() => document.fonts && document.fonts.ready);
const { v, scenes } = await page.evaluate(() => ({ v: window.VIDEO, scenes: window.SCENES || [] }));
if (!v || !scenes.length) throw new Error('a página precisa de window.VIDEO e window.SCENES');
await page.setViewportSize({ width: v.width, height: v.height });

for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const t = s.key ?? s.start + (s.end - s.start) * Number(o.at);
  await page.evaluate((tt) => { window.setTime(tt); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
  const f = join(o.out, `${String(i + 1).padStart(2, '0')}_${s.id}.png`);
  await page.screenshot({ path: f });
  console.log(`${f}  (t=${t.toFixed(2)}s)`);
  const fora = await page.evaluate(areaSegura, s.id);
  for (const x of fora) console.log(`  ⚠ fora da área segura: "${x.texto}" (${x.lado})`);
}
await browser.close();
