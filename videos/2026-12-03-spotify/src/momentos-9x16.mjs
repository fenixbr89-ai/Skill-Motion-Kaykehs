// Tira imagens de pré-visualização em momentos escolhidos (cena + momentos extras das cenas complexas).
// Uso: node src/momentos.mjs video.html pasta/ "01a_c01-inicio=0.8" "01b_c01-pulso=2.9" ...
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [html, out, ...lista] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 540, height: 960 } });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.error('erro na página:', e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.error('console:', m.text().slice(0, 300)); });
await page.goto(pathToFileURL(resolve(html)).href + '#9x16', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
for (const item of lista) {
  const [nome, t] = item.split('=');
  const t0 = Date.now();
  await page.evaluate((tt) => window.setTime(tt), Number(t));
  await page.locator('#palco').screenshot({ path: join(out, `${nome}.png`) });
  console.log(`${nome}.png  t=${t}s  (${Date.now() - t0} ms)`);
}
await browser.close();
