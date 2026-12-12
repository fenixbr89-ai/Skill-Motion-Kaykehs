#!/usr/bin/env node
// Capa 1080x1920 a partir do quadro do gancho (foto aprovada da cena 1, frase inteira assentada).
// Uso: node capa.mjs video.html saida.jpg [cena=s01]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs';
const [html, out, cena = 's01'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 })).newPage();
await p.goto(pathToFileURL(resolve(html)).href); await p.evaluate(() => document.fonts.ready);
const t = await p.evaluate((id) => { const s = SCENES.find((x) => x.id === id); setTime(s.key); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(s.key)))); }, cena);
writeFileSync(out, await p.screenshot({ type: 'jpeg', quality: 95 }));
console.log(`${out}  (t=${t.toFixed(2)}s)`); await b.close();
