// Vídeo roxo v3: um palco só, cada cena nasce da anterior (padrão medido no Jean Lino: Rotta, Wise, Pausa; e na Íon).
// - Conteúdo novo a cada 0,5–1,5 s; nada fica parado mais de ~0,5 s.
// - Elemento entra grande e torto com blur de movimento, assenta menor, depois encolhe/sobe para dar lugar ao próximo.
// - A peça de uma cena vira a peça da seguinte (palavra → pílula → card de código → balão → … → estrela → foto → card).
// - Virada de fundo escuro/claro por círculo do canto, onda subindo ou círculo saindo de um objeto. Sem corte seco.
// - Saídas: acelera borrando e voa, ou encolhe girando até sumir no centro. Nada some com fade mole.
// SEM música. Contrato: window.VIDEO, window.SCENES, window.setTime(t). Render a 60 fps.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
const inOutSine = (x) => -(Math.cos(Math.PI * clamp(x)) - 1) / 2;
const lerp = (a, b, x) => a + (b - a) * x;
// número/estado discreto muda só entre quadros de saída. Medido no render.mjs (--fps 60 --sub 4): o quadro n mistura as amostras de (n-0,5)/60 a (n+0,25)/60, então o grupo é round(t*60).
const q60 = (x) => Math.floor(x * 60 + 0.5 + 1e-6) / 60;
const { mola, chega, vai, borra, desenha, respira, blurPorVelocidade } = JEAN;
const DT = 1 / 60;

// ---------- cenas: [id, segundos até a próxima]. Nenhuma passa de 3 s ----------
const ORDEM = [['s01', 1.5], ['s02', 1.7], ['s03', 1.8], ['s04', 1.5], ['s05', 2.5], ['s06', 2.5], ['s07', 1.7], ['s08', 1.7],
  ['s09', 1.7], ['s10', 1.7], ['s11', 1.5], ['s12', 1.5], ['s13', 1.6], ['s14', 1.9], ['s15', 1.3], ['s16', 2.3]];
const KEY = { s01: 0.95, s02: 1.15, s03: 1.15, s04: 0.95, s05: 2.2, s06: 1.4, s07: 1.15, s08: 1.15, s09: 1.2, s10: 0.95,
  s11: 0.62, s12: 1.05, s13: 1.05, s14: 1.15, s15: 1.0, s16: 1.33 };
const S = {}, D = {};
window.SCENES = [];
let acc = 0;
ORDEM.forEach(([id, d]) => { S[id] = acc; D[id] = d; SCENES.push({ id, start: acc, end: acc + d, key: acc + KEY[id] }); acc += d; });
window.VIDEO = { duration: acc, width: 540, height: 960 };
ORDEM.forEach(([id]) => { const i = document.createElement('i'); i.id = id; i.hidden = true; document.body.appendChild(i); });   // keyframes.mjs

// ---------- construção ----------
const cam = document.getElementById('cam');
function mk(html, pai = cam) { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstElementChild; pai.appendChild(el); return el; }
const vis = (el, on) => { el.style.display = on ? '' : 'none'; return on; };
function caixa(el, b) { el.style.left = b.x + 'px'; el.style.top = b.y + 'px'; el.style.width = b.w + 'px'; el.style.height = b.h + 'px'; }
const lerpB = (a, b, s) => ({ x: lerp(a.x, b.x, s), y: lerp(a.y, b.y, s), w: lerp(a.w, b.w, s), h: lerp(a.h, b.h, s) });
const centro = (b) => [b.x + b.w / 2, b.y + b.h / 2];
const mix = (c1, c2, s) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(c1), B = h(c2); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(s)))).join(',')})`; };
// blur pela velocidade de uma caixa que se move (fn(t) devolve a caixa)
function blurCaixa(el, fn, t) {
  const a = fn(t), b = fn(t - DT), [ax, ay] = centro(a), [bx, by] = centro(b);
  borra(el, blurPorVelocidade(ax - bx) + Math.abs(a.w - b.w) * 0.3, blurPorVelocidade(ay - by) + Math.abs(a.h - b.h) * 0.3);
}
// saída girando até sumir no centro (Íon)
function giraSai(el, e, cx = 270, cy = 470, dur = 0.4) {
  if (e <= 0) return;
  const p = Math.pow(clamp(e / dur), 2), p1 = Math.pow(clamp((e - DT) / dur), 2);
  const r = el.getBoundingClientRect ? null : null;
  el.style.transform += ` scale(${1 - p}) rotate(${p * 240}deg)`;
  el.style.opacity = (el.style.opacity === '' ? 1 : +el.style.opacity) * (p > 0.85 ? 1 - prog(p, 0.85, 1) : 1);
  borra(el, (p - p1) * 160, (p - p1) * 160);
}

// títulos: entram palavra por palavra grandes e tortos com blur, assentam, sobem/encolhem quando o conteúdo chega, saem voando
const TIT = {
  s01: { top: 330, tam: 76, tom: 'e', l: [['esse vídeo', 'fino'], ['não foi'], ['editado.', 'chave']] },
  s02: { top: 170, tam: 62, tom: 'c', l: [['ele foi', 'fino'], ['escrito.', 'chave']] },
  s03: { top: 170, tam: 56, tom: 'e', l: [['eu só peço', 'fino'], ['o que eu ', '', 'quero.']] },
  s04: { top: 250, tam: 50, tom: 'e', l: [['tipo assim:']] },
  s07: { top: 190, tam: 58, tom: 'c', l: [['cor, texto e'], ['movimento.', 'chave']] },
  s08: { top: 190, tam: 58, tom: 'm', l: [['cada detalhe', 'fino'], ['do meu jeito.']] },
  s09: { top: 150, tam: 56, tom: 'c', l: [['primeiro eu', 'fino'], ['aprovo as telas.', 'chave']] },
  s10: { top: 180, tam: 54, tom: 'e', l: [['depois ele anima', 'fino'], ['quadro a quadro.', 'chave']] },
  s11: { top: 190, tam: 58, tom: 'c', l: [['nada de', 'fino'], ['arrastar'], ['keyframe.', 'chave']] },
  s12: { top: 220, tam: 62, tom: 'e', l: [['em ', '', 'minutos,'], ['não em dias.', 'fino']] },
  s13: { top: 190, tam: 60, tom: 'c', l: [['pra', 'fino'], ['', '', 'qualquer', ' marca.']] },
  s14: { top: 510, tam: 74, tom: 'm', l: [['motion feito'], ['com IA.']] },
  s15: { top: 250, tam: 54, tom: 'e', l: [['quer aprender?', 'fino'], ['me segue que eu'], ['te ensino.', 'chave']] },
};
const COR_TOM = { e: ['#fff', '#A68BFF'], c: ['#14121c', '#7B5CFF'], m: ['#fff', '#fff'] };
const palavrasHTML = (txt, cls) => txt.split(/\s+/).filter(Boolean).map((w) => `<span class="p ${cls}">${w}</span>`).join(' ');
const T = {};
Object.entries(TIT).forEach(([id, c]) => {
  const [cor, chave] = COR_TOM[c.tom];
  const linhas = c.l.map(([a, cls = '', b, d]) => {
    const fino = cls === 'fino', ch = cls === 'chave';
    let h = palavrasHTML(a, '');
    if (b) h += (h ? ' ' : '') + palavrasHTML(b, 'ch');
    if (d) h += ' ' + palavrasHTML(d, '');
    return `<div class="${fino ? 'fino' : ''}" style="${ch ? `color:${chave}` : ''}">${h}</div>`;
  }).join('');
  T[id] = mk(`<div class="tit" style="top:${c.top}px;font-size:${c.tam}px;color:${cor}">${linhas}</div>`);
  T[id].querySelectorAll('.ch').forEach((s) => (s.style.color = chave));
});
function titulo(id, t, o = {}) {
  const el = T[id], s0 = S[id], d = D[id], lt = t - s0;
  const fim = o.fim ?? d - 0.28;
  if (!vis(el, lt > (o.t0 ?? 0.08) - 0.02 && lt < fim + 0.45)) return;
  const sobe = o.sobe ?? 0.4;                                   // assenta grande e encolhe/sobe quando o conteúdo chega
  const m = mola(lt - sobe, 120, 15), m1 = mola(lt - sobe - DT, 120, 15);
  el.style.transform = `translateY(${lerp(o.dy0 ?? 34, 0, m)}px) scale(${lerp(o.e0 ?? 1.1, 1, m)})`;
  borra(el, 0, blurPorVelocidade((m - m1) * (o.dy0 ?? 34)));
  el.style.scale = respira(t, 1);
  el.querySelectorAll('.p').forEach((p, i) => {
    chega(p, lt - ((o.t0 ?? 0.08) + i * 0.06), { dy: 90, escala: 1.35, rot: -8, blurInicial: 8 });
    if (o.fim !== Infinity) vai(p, lt - fim - i * 0.025, { dy: -340 });
  });
}

// ---------- fundo: escuro / claro / roxo, virada por círculo do canto, onda subindo ou círculo saindo de um objeto ----------
const bg0 = document.getElementById('bg0'), bg1 = document.getElementById('bg1');
const BG = [
  ['s01', 'e'], ['s02', 'c', 'ponto', 270, 470], ['s03', 'e', 'canto', 540, 0], ['s07', 'c', 'onda'], ['s08', 'm', 'ponto', 270, 480],
  ['s09', 'c', 'canto', 0, 960], ['s10', 'e', 'onda'], ['s11', 'c', 'canto', 0, 0], ['s12', 'e', 'onda'], ['s13', 'c', 'ponto', 270, 520],
  ['s14', 'm', 'ponto', 270, 380], ['s15', 'e', 'canto', 540, 960],
];
function tomCSS(tom, t) {
  const x = 50 + 10 * Math.sin(t * 0.5), y = 42 + 7 * Math.cos(t * 0.41);
  if (tom === 'e') return `radial-gradient(62% 42% at ${x}% ${y}%, color-mix(in srgb,var(--marca) 34%,transparent), transparent 72%),var(--escuro)`;
  if (tom === 'c') return `radial-gradient(70% 48% at ${x}% ${y}%, #ffffff, transparent 72%),var(--claro)`;
  return `radial-gradient(${70 + 8 * Math.sin(t * 0.6)}% 50% at ${x}% ${y - 2}%, var(--marca2), transparent 75%),var(--marca)`;
}
const TROCA = 0.45;
function fundo(t) {
  let k = 0;
  BG.forEach((b, i) => { if (t >= S[b[0]]) k = i; });
  const [id, tom, tipo, ox, oy] = BG[k], u = (t - S[id]) / TROCA;
  if (k > 0 && u < 1) {
    bg0.style.background = tomCSS(BG[k - 1][1], t);
    bg1.style.display = '';
    bg1.style.background = tomCSS(tom, t);
    const e = inOutSine(u);
    if (tipo === 'onda') {                                     // onda de cor subindo de baixo para cima, borda inclinada
      const y = lerp(1060, -120, e);
      bg1.style.clipPath = `polygon(0 ${y + 70}px, 100% ${y - 70}px, 100% 100%, 0 100%)`;
    } else {
      const r = Math.hypot(Math.max(ox, 540 - ox), Math.max(oy, 960 - oy)) * e;
      bg1.style.clipPath = `circle(${r}px at ${ox}px ${oy}px)`;
    }
  } else {
    bg0.style.background = tomCSS(tom, t);
    bg1.style.display = 'none';
  }
}

// ---------- câmera: passeia em 3D o tempo todo + empurrão leve em cada cena ----------
function camera(t) {
  let bump = 0;
  ORDEM.forEach(([id, d]) => { const x = (t - S[id]) / d; if (x > 0 && x < 1) bump = Math.sin(Math.PI * x); });
  const sc = 1 + 0.02 * Math.sin(t * 0.37) + 0.035 * bump;
  cam.style.transform = `translate(${10 * Math.sin(t * 0.43)}px,${6 * Math.sin(t * 0.61)}px) rotateX(${2.4 * Math.sin(t * 0.7)}deg) rotateY(${3.4 * Math.sin(t * 0.5 + 1)}deg) scale(${sc})`;
}

// ================= peças =================
// s01 → s02 → s03 → s04/s05: palavra "editado." → pílula → card de código → balão do pedido → balão da bolinha
const COD = mk(`<div class="ab" style="overflow:hidden;box-shadow:0 30px 60px rgba(30,15,90,.32)">
  <div class="mono" id="linhas" style="position:absolute;left:28px;top:34px;font-size:20px;line-height:1.8;color:#d9d6ea;white-space:pre"></div>
  <div id="b3t" style="position:absolute;left:24px;right:24px;top:20px;color:#fff;font:600 23px/1.3 Inter;letter-spacing:-.01em">Faz um vídeo motion roxo, de 30 segundos, pro meu perfil</div>
  <div id="b4t" style="position:absolute;left:22px;right:22px;top:18px;color:#fff;font:600 21px/1.32 Inter;letter-spacing:-.01em">Faz uma bolinha pulando de letra em letra, que voa e vira avião, cai como triângulo e volta a ser bolinha</div>
</div>`);
const CODIGO = [
  '<span style="color:#A68BFF">cena</span>(<span style="color:#7ee0b5">"abertura"</span>)',
  '  .titulo(<span style="color:#7ee0b5">"não foi editado"</span>)',
  '  .cor(<span style="color:#ffcf6e">"#7B5CFF"</span>)',
  '  .entrada(<span style="color:#7ee0b5">"desfoque"</span>, <span style="color:#ffcf6e">0.6</span>)',
  '  .camera(<span style="color:#7ee0b5">"calma"</span>)',
];
const linhasEl = COD.querySelector('#linhas');
linhasEl.innerHTML = CODIGO.map((l) => `<div class="ln" style="transform-origin:0 50%">${l}</div>`).join('');
const LN = [...linhasEl.children], B3T = COD.querySelector('#b3t'), B4T = COD.querySelector('#b4t');
const CARD = { x: 50, y: 340, w: 440, h: 290 }, B3 = { x: 140, y: 380, w: 360, h: 140 }, B4 = { x: 50, y: 330, w: 440, h: 124 }, B5 = { x: 50, y: 112, w: 440, h: 124 };
let ED = null;   // caixa da palavra "editado." (medida no primeiro quadro)
function codBox(t) {
  if (t < S.s02) { const m = mola(t - (S.s01 + 1.05), 200, 16); return lerpB({ x: ED.x + ED.w * 0.1, y: ED.y + ED.h * 0.1, w: ED.w * 0.8, h: ED.h * 0.8 }, ED, m); }
  if (t < S.s02 + 1.35) return lerpB(ED, CARD, mola(t - S.s02, 150, 15));
  if (t < S.s03 + 1.3) return lerpB(CARD, B3, mola(t - (S.s02 + 1.35), 150, 15));
  if (t < S.s04) return lerpB(B3, B4, mola(t - (S.s03 + 1.3), 150, 15));
  return lerpB(lerpB(B3, B4, mola(S.s04 - (S.s03 + 1.3), 150, 15)), B5, mola(t - S.s04, 140, 15));
}
function pecaCod(t) {
  if (!vis(COD, t >= S.s01 + 1.05 && t < S.s06 + 0.5)) return;
  COD.style.transform = ''; COD.style.opacity = 1;
  caixa(COD, codBox(t));
  blurCaixa(COD, codBox, t);
  let cor, raio = '26px';
  if (t < S.s02) { cor = '#7B5CFF'; raio = '34px'; COD.style.opacity = prog(t, S.s01 + 1.05, S.s01 + 1.15); }
  else if (t < S.s02 + 1.35) cor = mix('#7B5CFF', '#15131f', prog(t, S.s02, S.s02 + 0.3));
  else { cor = mix('#15131f', '#7B5CFF', prog(t, S.s02 + 1.35, S.s02 + 1.6)); raio = '26px 26px 8px 26px'; }
  COD.style.background = cor; COD.style.borderRadius = raio;
  // linhas de código: cascata da esquerda, saem voando para a esquerda
  vis(linhasEl, t > S.s02 && t < S.s02 + 1.7);
  LN.forEach((l, i) => { chega(l, t - (S.s02 + 0.3 + i * 0.07), { dx: -140, escala: 1, blurInicial: 6 }); vai(l, t - (S.s02 + 1.2 + i * 0.03), { dx: -260, dur: 0.3 }); });
  vis(B3T, t > S.s02 + 1.45 && t < S.s03 + 1.55);
  chega(B3T, t - (S.s02 + 1.5), { dy: 20, escala: 1, blurInicial: 8 });
  vai(B3T, t - (S.s03 + 1.3), { dy: -60, dur: 0.22 });
  vis(B4T, t > S.s03 + 1.45);
  chega(B4T, t - (S.s03 + 1.5), { dy: 20, escala: 1, blurInicial: 8 });
  if (t >= S.s05) COD.style.scale = respira(t, 2);
  vai(COD, t - S.s06, { dy: -420, dur: 0.38 });                              // s06: o pedido voa para fora
}

// s03: resposta da IA
const IA = mk(`<div class="ab vidro" style="left:40px;top:560px;width:330px;padding:18px 22px;border-radius:26px 26px 26px 8px;color:#fff;font:500 22px/1.35 Inter">
  <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;font-weight:700;font-size:18px;opacity:.85">
  <svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#A68BFF"/></svg>IA</div>
  Montando as cenas<span id="pts"><i>.</i><i>.</i><i>.</i></span></div>`);
function pecaIA(t) {
  if (!vis(IA, t > S.s03 + 0.45 && t < S.s03 + 1.8)) return;
  chega(IA, t - (S.s03 + 0.5), { dx: -340, escala: 1.25, rot: -8 });          // pop-elemento
  IA.querySelectorAll('#pts i').forEach((d, k) => (d.style.opacity = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 10 - k * 0.9))));
  vai(IA, t - (S.s03 + 1.3), { dx: -520 });
}

// s04 → s05 → s06: bolinha cai, vira a bolinha do loop; letras MOTION entram grandes e tortas
const PALCO = mk(`<div class="ab" style="width:540px;height:960px;transform-origin:270px 600px"></div>`);
const bolinha = criarBolinha(PALCO, { palavra: 'MOTION', fonte: 112, topo: 600, escala: 1.5, voo: 0.6 });
const BSVG = PALCO.querySelector('svg'), LETRAS = [...PALCO.querySelectorAll('span')], BPATH = [...BSVG.querySelectorAll('path')];
const DOT = mk(`<div class="ab" style="width:48px;height:48px;border-radius:50%;background:#fff;box-shadow:0 10px 14px rgba(0,0,0,.35)"></div>`);
let XM = 0, BOLAS = null;
const TB = (t) => t - S.s05;                       // tempo da bolinha
const TM = S.s05 + 4.6;                            // as 3 bolinhas viram os 3 cards
function pecaBola(t) {
  if (vis(DOT, t > S.s04 + 0.3 && t < S.s05)) {
    const cair = mola(t - (S.s04 + 0.35), 160, 11);
    const ir = mola(t - (S.s04 + 1.05), 150, 15);
    const y0 = lerp(-60, 480, cair), x = lerp(270, XM, ir), y = lerp(y0, 591, ir);
    const yv = lerp(lerp(-60, 480, mola(t - DT - (S.s04 + 0.35), 160, 11)), 591, mola(t - DT - (S.s04 + 1.05), 150, 15));
    DOT.style.transform = `translate(${x - 24}px,${y - 24}px)`;
    borra(DOT, 0, blurPorVelocidade(y - yv));
  }
  if (!vis(PALCO, t > S.s04 + 0.95 && t < TM + 0.6)) return;
  const z = mola(t - S.s06, 110, 15);
  PALCO.style.transform = `scale(${1 + 0.15 * z})`;
  LETRAS.forEach((l, i) => {
    chega(l, t - (S.s04 + 1.0 + i * 0.06), { dy: 260, escala: 1.3, rot: -10 });
    vai(l, t - (TM - 0.1 + i * 0.03), { dy: 380 });
  });
  vis(BSVG, t >= S.s05 && t < TM);
  if (t >= S.s05) bolinha.desenhar(Math.min(TB(t), 4.6));
}
// centros das 3 bolinhas no instante da troca (coordenadas do palco já com o zoom da cena s06)
function medeBolas() {
  bolinha.desenhar(4.6);
  BOLAS = BPATH.slice(1, 4).map((p) => { const b = p.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2, b.width / 2]; });
  const z = 1 + 0.15 * mola(TM - S.s06, 110, 15);
  BOLAS = BOLAS.map(([x, y, r]) => [270 + (x - 270) * z, 600 + (y - 600) * z, r * z]);
}

// s07 → s08: 3 cards (cor, texto, movimento) → botões dos controles
const ICONES = [
  '<g class="gira"><circle cx="8" cy="9" r="4" fill="#fff"/><circle cx="16" cy="9" r="4" fill="#fff" opacity=".7"/><circle cx="12" cy="16" r="4" fill="#fff" opacity=".45"/></g>',
  '<text x="12" y="17.5" text-anchor="middle" font-family="Inter" font-weight="800" font-size="14" fill="#fff">Aa</text>',
  '<path class="curva" d="M3 20C10 20 9 4 21 4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle class="anda" r="2.2" fill="#fff"/>',
];
const TILES = ICONES.map((ic) => mk(`<div class="tile" style="left:0;top:0">
  <div class="cobre" style="position:absolute;inset:0;border-radius:inherit;background:#fff"></div>
  <svg viewBox="0 0 24 24">${ic}</svg></div>`));
const TBOX = [0, 1, 2].map((i) => ({ x: 62 + i * 146, y: 420, w: 124, h: 124 }));
const LBL = mk(`<div class="ab" style="left:62px;top:568px;width:416px;display:flex;justify-content:space-between;font:600 20px Inter;color:#6b6780;text-align:center">
  <span style="width:124px;display:inline-block">cor</span><span style="width:124px;display:inline-block">texto</span><span style="width:124px;display:inline-block">movimento</span></div>`);
const CURVA = TILES[2].querySelector('.curva'), ANDA = TILES[2].querySelector('.anda');
// s08: painel de controles
const CTRL = [['velocidade', 0.62], ['desfoque', 0.38], ['brilho', 0.8]];
const ROWY = [478, 558, 638], TX0 = 96, TW = 348;
const PAN = mk(`<div class="ab vidro" style="border-radius:26px;overflow:hidden">
  <div class="roxo" style="position:absolute;inset:0;background:#7B5CFF;opacity:0"></div>
  <div class="mini-in" style="position:absolute;inset:0;opacity:0">
    <div style="position:absolute;left:18px;right:18px;top:62px;height:10px;border-radius:5px;background:rgba(255,255,255,.75)"></div>
    <div style="position:absolute;left:30px;right:30px;top:80px;height:10px;border-radius:5px;background:#fff"></div>
    <div class="q" style="position:absolute;left:38px;top:112px;width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.35)"></div></div></div>`);
const PBOX = { x: 60, y: 386, w: 420, h: 300 };
const ROWS = CTRL.map(([n], i) => mk(`<div class="ab" style="left:${TX0}px;top:${ROWY[i] - 44}px;width:${TW}px;color:#fff;font:600 20px Inter">
  <div class="lbl" style="display:flex;justify-content:space-between;opacity:.92"><span>${n}</span><span class="val" style="font-variant-numeric:tabular-nums"></span></div>
  <div class="trilho" style="position:absolute;left:0;top:40px;height:10px;width:0;border-radius:6px;background:rgba(255,255,255,.25)"></div>
  <div class="cheio" style="position:absolute;left:0;top:40px;height:10px;width:0;border-radius:6px;background:#fff"></div></div>`));
const val = (t, i, v) => { const a = S.s08 + 0.35 + i * 0.1; return lerp(0, v, inOut(prog(t, a, a + 0.45))) + 0.03 * Math.sin(t * 2.4 + i) * prog(t, a + 0.45, a + 0.9); };
function tileBox(t, i) {
  const [bx, by, br] = BOLAS[i];
  const bola = { x: bx - br, y: by - br, w: 2 * br, h: 2 * br };
  if (t < S.s07 + 1.35) return lerpB(bola, TBOX[i], mola(t - TM - i * 0.05, 150, 13));
  const kx = TX0 + val(t, i, CTRL[i][1]) * TW;
  const knob = { x: kx - 14, y: ROWY[i] - 9, w: 28, h: 28 };
  return lerpB(TBOX[i], knob, mola(t - (S.s07 + 1.35 + i * 0.04), 150, 15));
}
function pecaTiles(t) {
  TILES.forEach((el, i) => {
    if (!vis(el, t >= TM && t < S.s08 + 1.8)) return;
    el.style.transform = ''; el.style.opacity = 1;
    caixa(el, tileBox(t, i));
    blurCaixa(el, (tt) => tileBox(tt, i), t);
    const b = tileBox(t, i);
    const virando = t < S.s07 + 1.35;
    el.style.borderRadius = virando ? `${lerp(b.w / 2, 32, prog(b.w, 40, 124))}px` : `${lerp(32, 14, prog(t, S.s07 + 1.35, S.s07 + 1.55))}px`;
    el.querySelector('.cobre').style.opacity = virando ? 1 - prog(t, TM + 0.05, TM + 0.35) : prog(t, S.s07 + 1.35, S.s07 + 1.5);
    const ic = el.querySelector('svg');
    ic.style.opacity = virando ? prog(t, S.s07 + 0.05 + i * 0.07, S.s07 + 0.2 + i * 0.07) : 1 - prog(t, S.s07 + 1.35, S.s07 + 1.45);
    ic.style.transform = `scale(${lerp(0.5, 1, mola(t - (S.s07 + 0.05 + i * 0.07)))})`;
    if (virando) el.style.translate = `0 ${Math.sin(t * 1.6 + i) * 5}px`; else el.style.translate = '';
    giraSai(el, t - (S.s08 + 1.32 + i * 0.03), 270, 536, 0.35);               // os botões giram até sumir no painel
  });
  TILES[0].querySelector('.gira').setAttribute('transform', `rotate(${t * 90} 12 12)`);
  desenha(CURVA, outCubic(prog(t, S.s07 + 0.3, S.s07 + 0.8)));
  const L = CURVA.getTotalLength(), f = (Math.sin((t - S.s07) * 3) + 1) / 2, pt = CURVA.getPointAtLength(L * f);
  ANDA.setAttribute('cx', pt.x); ANDA.setAttribute('cy', pt.y); ANDA.style.opacity = prog(t, S.s07 + 0.8, S.s07 + 0.9);
  if (vis(LBL, t > S.s07 + 0.3 && t < S.s07 + 1.8)) {
    chega(LBL, t - (S.s07 + 0.4), { dy: 60, escala: 1.2, rot: -5 });
    vai(LBL, t - (S.s07 + 1.32), { dy: 300 });
  }
}
// painel (s08) → tela roxa da grade (s09)
const MBOX = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 74 + (i % 3) * 136, y: 300 + Math.floor(i / 3) * 216, w: 120, h: 200 }));
const STRIP = (i, t) => ({ x: 30 + i * 140 + passo(t), y: 380, w: 120, h: 200 });
const passo = (t) => { const l = Math.max(0, t - S.s10); return -(380 * l + 170 * l * l); };
function panBox(t) {
  if (t < S.s08 + 1.35) return lerpB({ x: 150, y: 436, w: 240, h: 200 }, PBOX, mola(t - S.s08, 150, 13));
  if (t < S.s09 + 1.35) return lerpB(PBOX, MBOX[3], mola(t - (S.s08 + 1.35), 150, 15));
  return lerpB(MBOX[3], STRIP(3, t), mola(t - (S.s09 + 1.35 + 3 * 0.03), 150, 15));
}
function pecaPainel(t) {
  if (vis(PAN, t >= S.s08 && t < S.s10 + 1.7)) {
    PAN.style.transform = ''; PAN.style.opacity = clamp((t - S.s08) / 0.12);
    caixa(PAN, panBox(t));
    blurCaixa(PAN, panBox, t);
    if (t < S.s08 + 0.4) PAN.style.transform = `rotate(${lerp(-6, 0, mola(t - S.s08, 150, 13))}deg)`;
    PAN.style.borderRadius = t < S.s08 + 1.35 ? '26px' : `${lerp(26, 16, prog(t, S.s08 + 1.35, S.s08 + 1.6))}px`;
    PAN.querySelector('.roxo').style.opacity = prog(t, S.s08 + 1.35, S.s08 + 1.6);
    PAN.querySelector('.mini-in').style.opacity = prog(t, S.s09 + 0.05, S.s09 + 0.25);
    if (t >= S.s10) stripVivo(PAN, 3, t);
  }
  ROWS.forEach((r, i) => {
    if (!vis(r, t > S.s08 + 0.1 && t < S.s08 + 1.75)) return;
    chega(r.querySelector('.lbl'), t - (S.s08 + 0.15 + i * 0.07), { dy: 30, escala: 1.15, rot: -4 });
    r.querySelector('.trilho').style.width = TW * outCubic(prog(t, S.s08 + 0.12 + i * 0.05, S.s08 + 0.42 + i * 0.05)) + 'px';
    r.querySelector('.cheio').style.width = TW * val(t, i, CTRL[i][1]) + 'px';
    r.querySelector('.val').textContent = Math.round(val(q60(t), i, CTRL[i][1]) * 100);
    r.style.transform = ''; r.style.opacity = 1;
    vai(r, t - (S.s08 + 1.3 + i * 0.03), { dy: -120, dur: 0.3 });
  });
}
// s09: telas (5 entram em cascata ao redor da roxa) → s10: viram uma fita que corre
const GRADE = ['#0c0b12', '#f3f2ee', '#15131f', null, '#f3f2ee', '#0c0b12'];
const miniHTML = (c) => { const esc = c !== '#f3f2ee'; return `<div class="ab" style="border-radius:16px;background:${c};box-shadow:0 16px 30px rgba(20,10,60,.22);overflow:hidden">
  <div style="position:absolute;left:18px;right:18px;top:62px;height:10px;border-radius:5px;background:${esc ? 'rgba(255,255,255,.75)' : '#14121c'}"></div>
  <div style="position:absolute;left:30px;right:30px;top:80px;height:10px;border-radius:5px;background:#7B5CFF"></div>
  <div class="q" style="position:absolute;left:38px;top:112px;width:44px;height:44px;border-radius:12px;background:linear-gradient(150deg,#A68BFF,#7B5CFF)"></div></div>`; };
const MINIS = GRADE.map((c) => (c ? mk(miniHTML(c)) : null));
const EXTRA = [0, 1, 2, 3, 4, 5].map((k) => mk(miniHTML(k % 2 ? '#1b1828' : '#211d33')));
EXTRA.forEach((e, k) => (e.querySelector('.q').style.transform = `rotate(${(k + 6) * 15}deg) scale(${0.7 + (k % 3) * 0.15})`));
const CHECK = mk(`<div class="ab" style="width:84px;height:84px;border-radius:50%;background:#7B5CFF;display:flex;align-items:center;justify-content:center;box-shadow:0 18px 36px rgba(80,40,220,.4)">
  <svg width="44" height="44" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`);
const ONDA = mk(`<div class="ab" style="width:84px;height:84px;border-radius:50%;border:3px solid #7B5CFF"></div>`);
function miniBox(i, t) {
  if (t < S.s09 + 1.35) return MBOX[i];
  return lerpB(MBOX[i], STRIP(i, t), mola(t - (S.s09 + 1.35 + i * 0.03), 150, 15));
}
function stripVivo(el, i, t) {                     // fita correndo: blur horizontal pela velocidade
  const v = passo(t) - passo(t - DT);
  borra(el, blurPorVelocidade(v), 0);
  const q = el.querySelector('.q'); if (q) q.style.rotate = `${(t - S.s10) * 120 + i * 15}deg`;
}
function pecaTelas(t) {
  MINIS.forEach((m, i) => {
    if (!m) return;
    if (!vis(m, t > S.s09 && t < S.s10 + 1.7)) return;
    m.style.transform = ''; m.style.opacity = 1;
    caixa(m, miniBox(i, t));
    const ordem = [0, 1, 2, 4, 5].indexOf(i);
    chega(m, t - (S.s09 + 0.1 + ordem * 0.07), { dy: 300, escala: 1.25, rot: (i % 3 - 1) * 9 });
    if (t >= S.s09 + 1.35 && t < S.s10) blurCaixa(m, (tt) => miniBox(i, tt), t);
    if (t >= S.s10) stripVivo(m, i, t);
    vai(m, t - (S.s10 + 1.25 + i * 0.02), { dx: -700, dur: 0.32 });
  });
  vai(PAN, t - (S.s10 + 1.25 + 3 * 0.02), { dx: -700, dur: 0.32 });
  EXTRA.forEach((e, k) => {
    if (!vis(e, t > S.s10 - 0.05 && t < S.s10 + 1.7)) return;
    e.style.transform = ''; e.style.opacity = 1;
    caixa(e, STRIP(6 + k, t));
    stripVivo(e, 6 + k, t);
    vai(e, t - (S.s10 + 1.25 + (6 + k) * 0.02), { dx: -700, dur: 0.32 });
  });
  if (vis(CHECK, t > S.s09 + 0.85 && t < S.s09 + 1.8)) {
    caixa(CHECK, { x: 404, y: 650, w: 84, h: 84 });
    chega(CHECK, t - (S.s09 + 0.9), { escala: 0, rot: -140, rigidez: 220, amortecimento: 13 });   // ding
    giraSai(CHECK, t - (S.s09 + 1.3), 446, 692, 0.35);
  }
  if (vis(ONDA, t > S.s09 + 0.9 && t < S.s09 + 1.45)) {
    caixa(ONDA, { x: 404, y: 650, w: 84, h: 84 });
    const p = prog(t, S.s09 + 0.95, S.s09 + 1.45);
    ONDA.style.transform = `scale(${1 + 1.3 * outCubic(p)})`; ONDA.style.opacity = 0.7 * (1 - p);
  }
}
// contador de quadros (s10)
const CONT = mk(`<div class="ab" style="left:0;top:620px;width:540px;text-align:center;color:#fff;font:800 64px Inter;letter-spacing:-.03em;font-variant-numeric:tabular-nums">
  <span id="cn">0</span><span style="opacity:.45;font-weight:600;font-size:40px"> / 900</span>
  <div style="font:600 18px Inter;opacity:.55;letter-spacing:.08em;margin-top:2px">QUADROS</div></div>`);
function pecaCont(t) {
  if (!vis(CONT, t > S.s10 + 0.2 && t < S.s10 + 1.8)) return;
  chega(CONT, t - (S.s10 + 0.25), { dy: 140, escala: 1.35, rot: -6 });
  CONT.querySelector('#cn').textContent = Math.round(900 * outCubic(prog(q60(t), S.s10 + 0.25, S.s10 + 1.4)));
  giraSai(CONT, t - (S.s10 + 1.3), 270, 680, 0.35);
}
// s11: linha do tempo se desenha, keyframes chegam e são soprados para longe → a linha vira a barra de progresso (s12)
const TRILHO = mk(`<svg class="ab" width="540" height="960" style="overflow:visible"><path d="M70 520 H470" stroke="#bdb6d6" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`);
const DIAM = [0, 1, 2, 3].map((k) => mk(`<div class="ab" style="width:24px;height:24px;border-radius:4px;background:${k === 2 ? '#7B5CFF' : '#c9c4dc'};box-shadow:0 6px 12px rgba(40,20,120,.2)"></div>`));
const BAR = mk(`<div class="ab" style="overflow:hidden"><div class="fill" style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:inherit;background:linear-gradient(90deg,#7B5CFF,#A68BFF)"></div></div>`);
const PCT = mk(`<div class="ab" style="left:0;top:410px;width:540px;text-align:center;color:#fff;font:800 72px Inter;letter-spacing:-.03em;font-variant-numeric:tabular-nums">0%</div>`);
const BLINHA = { x: 70, y: 518.5, w: 400, h: 3 }, BBARRA = { x: 70, y: 511, w: 400, h: 18 }, BPONTO = { x: 260, y: 510, w: 20, h: 20 };
function barBox(t) {
  if (t < S.s12 + 1.15) return lerpB(BLINHA, BBARRA, mola(t - (S.s11 + 1.15), 150, 15));
  return lerpB(BBARRA, BPONTO, mola(t - (S.s12 + 1.15), 150, 15));
}
const fillP = (t) => inOut(prog(t, S.s12 + 0.15, S.s12 + 0.95));
function pecaTempo(t) {
  if (vis(TRILHO, t > S.s11 - 0.05 && t < S.s11 + 1.2)) desenha(TRILHO.querySelector('path'), outCubic(prog(t, S.s11, S.s11 + 0.35)));
  DIAM.forEach((d, k) => {
    if (!vis(d, t > S.s11 + 0.05 && t < S.s11 + 1.5)) return;
    d.style.left = 120 + k * 100 - 12 + 'px'; d.style.top = 520 - 12 + 'px';
    chega(d, t - (S.s11 + 0.1 + k * 0.07), { dx: 380, escala: 1.4, rot: 160, depois: 'rotate(45deg)' });
    vai(d, t - (S.s11 + 0.78 + k * 0.06), { dx: (k - 1.5) * 120, dy: -560, dur: 0.38 });      // "nada de arrastar": soprados para longe
  });
  if (vis(BAR, t >= S.s11 + 1.15 && t < S.s13 + 0.05)) {
    BAR.style.transform = ''; BAR.style.opacity = 1;
    caixa(BAR, barBox(t)); blurCaixa(BAR, barBox, t);
    BAR.style.borderRadius = '10px';
    BAR.style.background = t < S.s12 ? '#bdb6d6' : mix('#bdb6d6', '#2a2640', prog(t, S.s12, S.s12 + 0.3));
    const f = BAR.querySelector('.fill');
    f.style.width = (t < S.s12 + 1.15 ? fillP(t) * 100 : 100) + '%';
    f.style.boxShadow = `0 0 ${24 * Math.sin(Math.PI * prog(t, S.s12 + 0.95, S.s12 + 1.25))}px rgba(166,139,255,.9)`;
  }
  if (vis(PCT, t > S.s12 + 0.05 && t < S.s12 + 1.6)) {
    chega(PCT, t - (S.s12 + 0.1), { dy: 120, escala: 1.4, rot: -6 });
    PCT.textContent = Math.round(fillP(q60(t)) * 100) + '%';
    giraSai(PCT, t - (S.s12 + 1.15), 270, 450, 0.35);
  }
}
// s13: o ponto explode no leque de marcas → s14: o leque é sugado e vira a estrela
const CORES = [['#E53935', '#FF7A6E', '#A61F1A'], ['#1E88E5', '#64B5F6', '#0D4E91'], ['#7B5CFF', '#A68BFF', '#4B2FD6'], ['#2EAD5B', '#6FDB95', '#1B7038'], ['#E8A317', '#FFD36B', '#A66F00']];
const GLIFOS = [
  '<path d="M4 10h16l-2 9H6z M8 10V7a4 4 0 018 0v3" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z" fill="#fff"/>',
  '<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#fff"/>',
  '<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z" fill="#fff"/>',
  '<path d="M7 3h10v5a5 5 0 01-10 0zM12 13v4M8 21h8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
];
const FAN = CORES.map((c, i) => mk(`<div class="tile" style="left:0;top:0;width:130px;height:130px;background:linear-gradient(150deg,${c[1]},${c[0]} 55%,${c[2]});
  box-shadow:inset 0 3px 2px rgba(255,255,255,.45),inset 0 -8px 16px rgba(0,0,0,.22),0 26px 44px ${c[2]}66"><svg viewBox="0 0 24 24">${GLIFOS[i]}</svg></div>`));
const ORDEM_FAN = [2, 1, 3, 0, 4];
function fanPose(i, t) {
  const k = i - 2, a = mola(t - (S.s13 + ORDEM_FAN.indexOf(i) * 0.05), 150, 12);
  const sug = inOut(prog(t, S.s13 + 1.25 + ORDEM_FAN.indexOf(i) * 0.03, S.s13 + 1.6));
  const cx = lerp(lerp(270, 270 + k * 104, a), 270, sug), cy = lerp(lerp(520, 520 + Math.abs(k) * 26, a), 400, sug);
  return { cx, cy, s: lerp(lerp(0.12, 1, a), 0.15, sug), r: lerp(k * 9 * a, 360, sug) };
}
function pecaFan(t) {
  FAN.forEach((el, i) => {
    if (!vis(el, t > S.s13 - 0.02 && t < S.s13 + 1.62)) return;
    const p = fanPose(i, t), p1 = fanPose(i, t - DT);
    el.style.left = p.cx - 65 + 'px'; el.style.top = p.cy - 65 + 'px';
    el.style.transform = `rotate(${p.r}deg) scale(${p.s}) translateY(${Math.sin(t * 1.5 + i) * 5}px)`;
    el.style.zIndex = 10 - Math.abs(i - 2);
    borra(el, blurPorVelocidade(p.cx - p1.cx), blurPorVelocidade(p.cy - p1.cy));
  });
}
const STAR = mk(`<div class="ab" style="width:120px;height:120px"><div class="glow" style="position:absolute;inset:-60px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.55),transparent 65%)"></div>
  <svg width="120" height="120" viewBox="0 0 24 24" style="position:relative"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#fff"/></svg></div>`);
const FOTO = mk(`<img class="ab" src="../../motion-kaykehs/assets/kayke-avatar.jpg" alt="" style="border-radius:50%;object-fit:cover;box-shadow:0 10px 22px rgba(0,0,0,.4)">`);
function starPose(t) {
  const ida = inOut(prog(t, S.s14 + 1.5, S.s14 + 1.85));
  return { cx: 270, cy: lerp(380, 560, ida), s: lerp(1, 0.8, ida) };
}
function pecaEstrela(t) {
  if (!vis(STAR, t > S.s14 - 0.05 && t < S.s14 + 1.95)) return;
  const p = starPose(t), p1 = starPose(t - DT);
  STAR.style.left = p.cx - 60 + 'px'; STAR.style.top = p.cy - 60 + 'px';
  chega(STAR, t - S.s14, { escala: 0, rot: -200, rigidez: 200, amortecimento: 12, depois: `rotate(${(t - S.s14) * 40}deg) scale(${p.s})` });   // chime
  STAR.querySelector('.glow').style.opacity = 0.5 + 0.5 * Math.sin(t * 5);
  borra(STAR, 0, blurPorVelocidade(p.cy - p1.cy));
  STAR.style.opacity = +STAR.style.opacity * (1 - prog(t, S.s14 + 1.75, S.s14 + 1.9));
}
// s15 → s16: a estrela vira a foto, a foto vira o card do perfil (a pílula cresce a partir dela)
const FCENTRO = { x: 222, y: 512, w: 96, h: 96 }, FAVATAR = { x: 82, y: 522, w: 76, h: 76 };
const CARDP = mk(`<div class="ab vidro" style="overflow:hidden"></div>`);
const NOME = mk(`<div class="ab" style="left:176px;top:534px;color:#fff"><div style="font:800 27px Inter;letter-spacing:-.02em">Kayke.hs</div><div style="font:500 17px Inter;opacity:.6">motion com IA</div></div>`);
const BTN = mk(`<div class="ab" style="left:326px;top:534px;width:132px;height:52px;line-height:52px;text-align:center;border-radius:16px;background:var(--marca);color:#fff;font:800 20px Inter">Seguir</div>`);
const MAO = mk(`<div class="ab" style="width:70px;transform-origin:27px 2px"><img src="../../motion-kaykehs/assets/cursor-mao.png" alt="" style="display:block;width:70px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.4))"></div>`);
const CL = S.s16 + 1.3;                            // clique do Seguir
const fotoBox = (t) => (t < S.s16 + 0.1 ? FCENTRO : lerpB(FCENTRO, FAVATAR, mola(t - (S.s16 + 0.1), 150, 15)));
const cardBox = (t) => lerpB(FAVATAR, { x: 60, y: 500, w: 420, h: 120 }, mola(t - (S.s16 + 0.2), 140, 14));
function pecaFim(t) {
  if (vis(FOTO, t > S.s14 + 1.72)) {
    FOTO.style.transform = ''; FOTO.style.opacity = prog(t, S.s14 + 1.72, S.s14 + 1.86);
    caixa(FOTO, fotoBox(t)); blurCaixa(FOTO, fotoBox, t);
    if (t < S.s16) FOTO.style.translate = `0 ${Math.sin(t * 3) * 5}px`; else FOTO.style.translate = '';
    FOTO.style.zIndex = 5;
  }
  if (vis(CARDP, t > S.s16 + 0.18)) {
    caixa(CARDP, cardBox(t)); CARDP.style.borderRadius = `${lerp(38, 26, prog(t, S.s16 + 0.2, S.s16 + 0.5))}px`;
    blurCaixa(CARDP, cardBox, t);
  }
  if (vis(NOME, t > S.s16 + 0.3)) chega(NOME, t - (S.s16 + 0.35), { dx: -60, escala: 1.15, rot: -4 });
  if (vis(BTN, t > S.s16 + 0.45)) {
    const aperta = t >= CL - 0.05 && t <= CL + 0.15 ? Math.sin(prog(t, CL - 0.05, CL + 0.15) * Math.PI) : 0;
    chega(BTN, t - (S.s16 + 0.5), { escala: 0, rot: -12, rigidez: 220, amortecimento: 14, depois: `scale(${1 - 0.1 * aperta})` });   // pop-pilula
    const seg = q60(t) >= CL;                                                    // Seguir → Seguindo no quadro do clique
    BTN.textContent = seg ? 'Seguindo' : 'Seguir';
    BTN.style.background = seg ? 'rgba(255,255,255,.16)' : 'var(--marca)';
    if (vis(MAO, t > CL - 0.5 && t < CL + 0.7)) {
      MAO.style.left = 392 - 27 + 'px'; MAO.style.top = 561 - 2 + 'px';
      chega(MAO, t - (CL - 0.45), { dx: 170, dy: 340, escala: 1.1, depois: `scale(${1 - 0.1 * aperta})` });
      vai(MAO, t - (CL + 0.3), { dx: 220, dy: 400 });
    }
  } else vis(MAO, false);
}

// ---------- quadro ----------
window.setTime = function (t) {
  if (!ED) {
    cam.style.transform = 'none';
    T.s01.style.transform = 'none'; T.s01.style.display = '';
    const w = [...T.s01.querySelectorAll('.p')].pop(), r = w.getBoundingClientRect();
    ED = { x: r.left - 14, y: r.top - 6, w: r.width + 28, h: r.height + 12 };
    medeBolas();
    XM = LETRAS[0].offsetLeft + LETRAS[0].parentElement.offsetLeft + LETRAS[0].offsetWidth / 2;
  }
  fundo(t);
  camera(t);
  titulo('s01', t, { t0: -0.2, sobe: 99, fim: 1.05 });
  T.s01.querySelectorAll('.p').forEach((p, i, a) => { if (i === a.length - 1 && t > S.s01 + 1.05) { p.style.opacity = 1 - prog(t, S.s01 + 1.05, S.s01 + 1.15); } });
  titulo('s02', t, { sobe: 0.3 });
  titulo('s03', t, { sobe: 0.5 });
  titulo('s04', t, { sobe: 99, fim: 0.95 });
  titulo('s07', t); titulo('s08', t); titulo('s09', t, { sobe: 0.15 }); titulo('s10', t, { sobe: 0.25 });
  titulo('s11', t, { sobe: 99 }); titulo('s12', t, { sobe: 0.15 }); titulo('s13', t);
  titulo('s14', t, { t0: 0.25, sobe: 99, fim: 1.5 });
  // fechamento: entra em s15 e sobe em s16 para abrir espaço ao card (fica até o fim)
  const T15 = T.s15, lt15 = t - S.s15;
  if (vis(T15, lt15 > 0.05)) {
    const m = mola(t - S.s16, 140, 15), m1 = mola(t - DT - S.s16, 140, 15);
    T15.style.transform = `translateY(${-90 * m}px) scale(${lerp(1, 0.92, m)})`;
    borra(T15, 0, blurPorVelocidade((m - m1) * 90));
    T15.style.scale = respira(t, 1);
    T15.querySelectorAll('.p').forEach((p, i) => chega(p, lt15 - (0.1 + i * 0.06), { dy: 90, escala: 1.35, rot: -8, blurInicial: 8 }));
  }
  pecaCod(t); pecaIA(t); pecaBola(t); pecaTiles(t); pecaPainel(t); pecaTelas(t); pecaCont(t); pecaTempo(t); pecaFan(t); pecaEstrela(t); pecaFim(t);
};
window.setTime(0);
