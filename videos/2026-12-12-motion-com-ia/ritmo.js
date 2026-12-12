// Vídeo roxo v3: um palco só, cada cena nasce da anterior (padrão medido no Jean Lino: Rotta, Wise, Pausa; e na Íon).
// - Conteúdo novo a cada 0,5–1,5 s; nada fica parado mais de ~0,5 s.
// - Elemento entra grande e torto com blur de movimento, assenta menor, depois encolhe/sobe para dar lugar ao próximo.
// - A peça de uma cena vira a peça da seguinte (palavra → pílula → card de código → balão → … → estrela → foto → card).
// - Virada de fundo escuro/claro por círculo do canto, onda subindo ou círculo saindo de um objeto. Sem corte seco.
// - Saídas: acelera borrando e voa, ou encolhe girando até sumir no centro. Nada some com fade mole.
// Versão final: narração do Kayke (narracao.wav, 30,24 s) + efeitos + trilha (sons.py). Cada cena começa logo antes da frase dela;
// cada palavra do título entra junto com a voz (tempos medidos em NARR). Conteúdo reduzido para a margem segura do Instagram.
// Contrato: window.VIDEO, window.SCENES, window.setTime(t). Render a 60 fps.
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

// ---------- narração: [palavra, início, fim, frase] (s, medido no narracao.wav) ----------
const NARR = [["Esse",0.18,0.352,1],["vídeo",0.352,0.57,1],["não",0.57,0.71,1],["foi",0.71,0.866,1],["editado,",0.866,1.35,1],["ele",1.49,1.719,2],["foi",1.719,1.948,2],["escrito.",1.948,2.59,2],["Eu",2.96,3.046,3],["só",3.046,3.181,3],["peço",3.181,3.341,3],["o",3.341,3.378,3],["que",3.378,3.452,3],["eu",3.452,3.513,3],["quero.",3.513,3.71,3],["Pega",4.38,4.592,4],["essa",4.592,4.716,4],["bolinha",4.716,5.034,4],["aqui,",5.034,5.37,4],["faz",5.76,5.934,5],["ela",5.934,6.073,5],["pular",6.073,6.333,5],["de",6.333,6.42,5],["letra",6.42,6.663,5],["em",6.663,6.75,5],["letra,",6.75,7.08,5],["Agora",7.59,7.841,6],["faz",7.841,7.975,6],["ela",7.975,8.093,6],["voar",8.093,8.359,6],["e",8.359,8.418,6],["virar",8.418,8.655,6],["avião,",8.655,9.01,6],["Cai",9.6,9.773,7],["como",9.773,9.931,7],["triângulo,",9.931,10.45,7],["vira",10.85,11.086,8],["três",11.086,11.413,8],["triângulos,",11.413,12.03,8],["e",12.56,12.628,9],["volta",12.628,12.819,9],["a",12.819,12.874,9],["ser",12.874,12.997,9],["bolinha",12.997,13.256,9],["de",13.256,13.324,9],["novo.",13.324,13.57,9],["Cor,",14.55,14.75,10],["texto",15.1,15.393,11],["e",15.393,15.452,11],["movimento.",15.452,15.95,11],["Cada",16.15,16.447,12],["detalhe",16.447,16.966,12],["do",16.966,17.089,12],["meu",17.089,17.361,12],["jeito.",17.361,17.93,12],["Primeiro",18.52,18.826,13],["eu",18.826,18.907,13],["aprovo",18.907,19.245,13],["as",19.245,19.326,13],["telas,",19.326,19.68,13],["depois",19.87,20.187,14],["ele",20.187,20.31,14],["anima",20.31,20.627,14],["quadro",20.627,20.927,14],["a",20.927,20.997,14],["quadro.",20.997,21.42,14],["Nada",21.87,22.152,15],["de",22.152,22.26,15],["arrastar",22.26,22.672,15],["keyframe.",22.672,23.3,15],["Em",23.73,23.816,16],["minutos,",23.816,24.28,16],["não",24.51,24.643,17],["em",24.643,24.709,17],["dias.",24.709,25.04,17],["Pra",25.38,25.498,18],["qualquer",25.498,25.777,18],["marca.",25.777,26.16,18],["Motion",26.63,26.974,19],["feito",26.974,27.186,19],["com",27.186,27.317,19],["IA.",27.317,27.71,19],["Quer",28.1,28.218,20],["aprender?",28.218,28.56,20],["Me",29.07,29.153,21],["segue",29.153,29.345,21],["que",29.345,29.414,21],["eu",29.414,29.483,21],["te",29.483,29.552,21],["ensino.",29.552,29.91,21]];
// corte do respiro depois de "bolinha de novo" (pedido do Kayke): a narração perde 0,75 s de silêncio a partir de 13,7 s
// (sons.py corta o mesmo trecho do narracao.wav); tudo o que vem depois anda 0,55 s para trás
const CORTE_EM = 13.7, CORTE = 0.75;               // sobram ~0,2 s entre "de novo" e "Cor": contínuo
NARR.forEach((w) => { if (w[1] > CORTE_EM) { w[1] -= CORTE; w[2] -= CORTE; } });
const FR = (k) => NARR.filter((w) => w[3] === k);                       // palavras da frase k
const VOZ = (k, j = 0) => FR(k)[j][1];                                  // início da palavra j da frase k
// ---------- cenas: [id, início]. Começa ~0,17 s antes da primeira palavra da frase. Nenhuma passa de 3 s ----------
const CL = 29.45;                                  // clique do Seguir: logo depois de ensino (29,16 s depois do corte), no silêncio
const FIM = CL + 0.62;                             // fecha logo depois de a mãozinha sair
const INI = [['s01', 0], ['s02', 1.36], ['s03', 2.79], ['s04', 4.21], ['s05', 5.59], ['s05b', 7.42], ['s06', 9.43], ['s06b', 10.68],
  ['s06c', 12.39], ['s07', 13.63], ['s08', 15.23], ['s09', 17.60], ['s10', 18.95], ['s11', 20.95], ['s12', 22.81], ['s13', 24.46],
  ['s14', 25.71], ['s15', 27.18], ['s16', 28.15]];
const ORDEM = INI.map(([id, a], i) => [id, +((i + 1 < INI.length ? INI[i + 1][1] : FIM) - a).toFixed(3)]);
// frases da narração em cada cena (títulos e comandos da bolinha)
const FRASES = { s01: [1], s02: [2], s03: [3], s04: [4], s05: [5], s05b: [6], s06: [7], s06b: [8], s06c: [9], s07: [10, 11], s08: [12],
  s09: [13], s10: [14], s11: [15], s12: [16, 17], s13: [18], s14: [19], s15: [20, 21] };
const KEY = { s01: 1.15, s02: 1.25, s03: 1.2, s04: 1.15, s05: 1.45, s05b: 1.4, s06: 0.85, s06b: 1.3, s06c: 1.5, s07: 1.4, s08: 1.9,
  s09: 1.1, s10: 1.4, s11: 0.7, s12: 1.25, s13: 0.95, s14: 1.1, s15: 0.8, s16: 1.45 };
// durações da versão aprovada sem voz: os tempos internos de cada cena escalam com a duração nova
const D0 = { s01: 1.5, s02: 1.7, s03: 1.8, s04: 1.5, s05: 2.5, s06: 2.5, s07: 1.7, s08: 1.7, s09: 1.7, s10: 1.7, s11: 1.5, s12: 1.5,
  s13: 1.6, s14: 1.9, s15: 1.3, s16: 2.3 };
const S = {}, D = {};
window.SCENES = [];
let acc = 0;
ORDEM.forEach(([id, d]) => { S[id] = acc; D[id] = d; SCENES.push({ id, start: acc, end: acc + d, key: acc + KEY[id] }); acc += d; });
const at = (id, x) => S[id] + x * D[id] / D0[id];                    // tempo x da versão aprovada, escalado para a cena nova
const PILL = 1.12;                                 // "editado." vira a pílula quando a voz termina a palavra
window.VIDEO = { duration: FIM, width: 540, height: 960 };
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
  s07: { top: 190, tam: 58, tom: 'c', l: [['cor, texto e'], ['movimento.', 'chave']] },
  s08: { top: 190, tam: 58, tom: 'm', l: [['cada detalhe', 'fino'], ['do meu jeito.']] },
  s09: { top: 150, tam: 56, tom: 'c', l: [['primeiro eu', 'fino'], ['aprovo as telas.', 'chave']] },
  s10: { top: 180, tam: 54, tom: 'e', l: [['depois ele anima', 'fino'], ['quadro a quadro.', 'chave']] },
  s11: { top: 190, tam: 58, tom: 'c', l: [['nada de', 'fino'], ['arrastar'], ['keyframe.', 'chave']] },
  s12: { top: 220, tam: 62, tom: 'e', l: [['em ', '', 'minutos,'], ['não em dias.', 'fino']] },
  s13: { top: 190, tam: 60, tom: 'c', l: [['pra', 'fino'], ['', '', 'qualquer', ' marca.']] },
  s14: { top: 510, tam: 74, tom: 'm', l: [['motion feito'], ['com IA.']] },
  s15: { top: 250, tam: 54, tom: 'e', l: [['quer aprender?'], ['me segue que eu'], ['te ensino.', 'chave']] },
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
  const ps = [...el.querySelectorAll('.p')];
  const voz = FRASES[id].flatMap((k) => FR(k)).map((w) => w[1] - s0 - 0.07);   // palavra entra junto com a voz
  const fim = o.fim ?? d - 0.28;
  if (!vis(el, lt > voz[0] - 0.02 && lt < fim + 0.45)) return;
  const sobe = o.sobe ?? voz[voz.length - 1] + 0.12;           // assenta grande e encolhe/sobe quando a frase termina
  const m = mola(lt - sobe, 120, 15), m1 = mola(lt - sobe - DT, 120, 15);
  el.style.transform = `translateY(${lerp(o.dy0 ?? 34, 0, m)}px) scale(${lerp(o.e0 ?? 1.1, 1, m)})`;
  borra(el, 0, blurPorVelocidade((m - m1) * (o.dy0 ?? 34)));
  el.style.scale = respira(t, 1);
  ps.forEach((p, i) => {
    chega(p, lt - voz[Math.min(i, voz.length - 1)], { dy: 90, escala: 1.35, rot: -8, blurInicial: 8 });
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
      const [qx, qy] = tipo === 'ponto' ? tela(ox, oy) : [ox, oy];   // círculo que sai de um objeto: posição na tela
      const r = Math.hypot(Math.max(qx, 540 - qx), Math.max(qy, 960 - qy)) * e;
      bg1.style.clipPath = `circle(${r}px at ${qx}px ${qy}px)`;
    }
  } else {
    bg0.style.background = tomCSS(tom, t);
    bg1.style.display = 'none';
  }
}

// ---------- margem segura do Instagram ----------
// Conteúdo um pouco menor dentro do quadro: palco reduzido para K e subido DY. Em 1080x1920, a área segura é topo 220, base 420,
// direita 120, esquerda 60 px; no palco isso dá x 0–514 e y 71–815 (o fundo continua em tela cheia).
const K = 0.86, DY = -18;
const tela = (x, y) => [270 + (x - 270) * K, 480 + (y - 480) * K + DY];
// ---------- câmera: passeia em 3D o tempo todo + empurrão leve em cada cena ----------
function camera(t) {
  let bump = 0;
  ORDEM.forEach(([id, d]) => { const x = (t - S[id]) / d; if (x > 0 && x < 1) bump = Math.sin(Math.PI * x); });
  const sc = 1 + 0.02 * Math.sin(t * 0.37) + 0.035 * bump;
  cam.style.transform = `translate(0,${DY}px) scale(${K}) translate(${10 * Math.sin(t * 0.43)}px,${6 * Math.sin(t * 0.61)}px) rotateX(${2.4 * Math.sin(t * 0.7)}deg) rotateY(${3.4 * Math.sin(t * 0.5 + 1)}deg) scale(${sc})`;
}

// ================= peças =================
// s01 → s02 → s03 → s04/s05: palavra "editado." → pílula → card de código → balão do pedido → balão da bolinha
const COD = mk(`<div class="ab" style="overflow:hidden;box-shadow:0 30px 60px rgba(30,15,90,.32)">
  <div class="mono" id="linhas" style="position:absolute;left:28px;top:34px;font-size:20px;line-height:1.8;color:#d9d6ea;white-space:pre"></div>
  <div id="b3t" style="position:absolute;left:24px;right:24px;top:20px;color:#fff;font:600 23px/1.3 Inter;letter-spacing:-.01em">Faz um vídeo motion roxo, de 30 segundos, pro meu perfil</div>
  <div id="cmds"></div>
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
const LN = [...linhasEl.children], B3T = COD.querySelector('#b3t');
// comandos da bolinha (frases 4 a 9 da narração): cada um entra palavra por palavra com a voz e sai subindo quando vem o próximo
const CMD = [4, 5, 6, 7, 8, 9].map((k) => {
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;left:24px;right:24px;top:20px;color:#fff;font:700 25px/1.28 Inter;letter-spacing:-.015em';
  const txt = FR(k).map((w) => w[0]).join(' ');
  el.innerHTML = palavrasHTML(txt.charAt(0).toUpperCase() + txt.slice(1), '');
  COD.querySelector('#cmds').appendChild(el);
  return { el, k, ps: [...el.querySelectorAll('.p')] };
});
const SAI_BALAO = 13.58;                            // depois de "de novo": o balão voa para cima
const CARD = { x: 50, y: 340, w: 440, h: 290 }, B3 = { x: 140, y: 380, w: 360, h: 140 }, B5 = { x: 50, y: 118, w: 440, h: 106 };
let ED = null;   // caixa da palavra "editado." (medida no primeiro quadro)
function codBox(t) {
  if (t < S.s02) { const m = mola(t - (PILL), 200, 16); return lerpB({ x: ED.x + ED.w * 0.1, y: ED.y + ED.h * 0.1, w: ED.w * 0.8, h: ED.h * 0.8 }, ED, m); }
  if (t < at('s02', 1.35)) return lerpB(ED, CARD, mola(t - S.s02, 150, 15));
  if (t < at('s03', 1.3)) return lerpB(CARD, B3, mola(t - (at('s02', 1.35)), 150, 15));
  return lerpB(B3, B5, mola(t - S.s04, 140, 15));
}
function pecaCod(t) {
  if (!vis(COD, t >= PILL && t < SAI_BALAO + 0.45)) return;
  COD.style.transform = ''; COD.style.opacity = 1;
  caixa(COD, codBox(t));
  blurCaixa(COD, codBox, t);
  let cor, raio = '26px';
  if (t < S.s02) { cor = '#7B5CFF'; raio = '34px'; COD.style.opacity = prog(t, PILL, (PILL + 0.1)); }
  else if (t < at('s02', 1.35)) cor = mix('#7B5CFF', '#15131f', prog(t, S.s02, at('s02', 0.3)));
  else { cor = mix('#15131f', '#7B5CFF', prog(t, at('s02', 1.35), at('s02', 1.6))); raio = '26px 26px 8px 26px'; }
  COD.style.background = cor; COD.style.borderRadius = raio;
  // linhas de código: cascata da esquerda, saem voando para a esquerda
  vis(linhasEl, t > S.s02 && t < at('s02', 1.7));
  LN.forEach((l, i) => { chega(l, t - (at('s02', 0.3) + i * 0.07), { dx: -140, escala: 1, blurInicial: 6 }); vai(l, t - (at('s02', 1.2) + i * 0.03), { dx: -260, dur: 0.3 }); });
  vis(B3T, t > at('s02', 1.45) && t < at('s03', 1.55));
  chega(B3T, t - (at('s02', 1.5)), { dy: 20, escala: 1, blurInicial: 8 });
  vai(B3T, t - (at('s03', 1.3)), { dy: -60, dur: 0.22 });
  CMD.forEach((c, j) => {
    const a = FR(c.k)[0][1], prox = j + 1 < CMD.length ? FR(CMD[j + 1].k)[0][1] : SAI_BALAO + 1;
    if (!vis(c.el, t > a - 0.12 && t < prox + 0.25)) return;
    c.ps.forEach((p, i) => { chega(p, t - (FR(c.k)[i][1] - 0.06), { dy: 22, escala: 1.15, rot: -4, blurInicial: 8 }); vai(p, t - (prox - 0.12 + i * 0.015), { dy: -60, dur: 0.22 }); });
  });
  if (t >= S.s05) COD.style.scale = respira(t, 2);
  vai(COD, t - SAI_BALAO, { dy: -420, dur: 0.38 });
}

// s03: resposta da IA
const IA = mk(`<div class="ab vidro" style="left:40px;top:560px;width:330px;padding:18px 22px;border-radius:26px 26px 26px 8px;color:#fff;font:500 22px/1.35 Inter">
  <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;font-weight:700;font-size:18px;opacity:.85">
  <svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#A68BFF"/></svg>IA</div>
  Montando as cenas<span id="pts"><i>.</i><i>.</i><i>.</i></span></div>`);
function pecaIA(t) {
  if (!vis(IA, t > at('s03', 0.45) && t < at('s03', 1.8))) return;
  chega(IA, t - (at('s03', 0.5)), { dx: -340, escala: 1.25, rot: -8 });          // pop-elemento
  IA.querySelectorAll('#pts i').forEach((d, k) => (d.style.opacity = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 10 - k * 0.9))));
  vai(IA, t - (at('s03', 1.3)), { dx: -520 });
}

// s04 → s06c: a bolinha cai ("pega essa bolinha"), pula ("pular de letra em letra"), voa e vira avião, cai como triângulo,
// vira três triângulos e volta a ser bolinha, cada passo na palavra da narração
const PALCO = mk(`<div class="ab" style="width:540px;height:960px;transform-origin:270px 600px"></div>`);
const FONTE = 96, TOPO = 600;
const bolinha = criarBolinha(PALCO, { palavra: 'MOTION', fonte: FONTE, topo: TOPO, escala: 1.5, voo: 0.6 });
const BSVG = PALCO.querySelector('svg'), LETRAS = [...PALCO.querySelectorAll('span')], BPATH = [...BSVG.querySelectorAll('path')];
const DOT = mk(`<div class="ab" style="width:48px;height:48px;border-radius:50%;background:#fff;box-shadow:0 10px 14px rgba(0,0,0,.35)"></div>`);
const YR = TOPO + 0.137 * FONTE - 24;              // bolinha parada em cima do M
let XM = 0;
// [tempo do vídeo, tempo do loop]: pular 6,07 · voar 8,09 · cai 9,60 · vira 10,85 · volta 12,63 · bolinha 13,00
const ANC = [[6.07, 0.15], [7.80, 1.80], [9.55, 2.95], [10.15, 3.55], [10.85, 3.75], [11.55, 4.25], [12.50, 4.27], [12.90, 4.62],
  [13.0, 4.70], [13.50, 5.72], [13.62, 6.0]];   // volta mais rápida (sem respiro no fim)
const TB = (() => {                                // interpolação monótona (Fritsch–Carlson): sem tranco nas âncoras
  const n = ANC.length, x = ANC.map((a) => a[0]), y = ANC.map((a) => a[1]);
  const dk = x.slice(0, -1).map((_, i) => (y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  const m = y.map((_, i) => (i === 0 ? dk[0] : i === n - 1 ? dk[n - 2] : dk[i - 1] * dk[i] <= 0 ? 0 : (dk[i - 1] + dk[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    const a = m[i] / dk[i], b = m[i + 1] / dk[i];
    const h = a * a + b * b; if (h > 9) { const r = 3 / Math.sqrt(h); m[i] = r * a * dk[i]; m[i + 1] = r * b * dk[i]; }
  }
  return (t) => {
    if (t <= x[0]) return y[0];
    if (t >= x[n - 1]) return 6.0;
    let i = 0; while (t > x[i + 1]) i++;
    const hh = x[i + 1] - x[i], s = (t - x[i]) / hh, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * hh * m[i] + (-2 * s3 + 3 * s2) * y[i + 1] + (s3 - s2) * hh * m[i + 1];
  };
})();
const T_SVG = 6.0;                                 // a bolinha do loop assume o lugar do ponto (já parado no M)
const TL = [VOZ(10, 0) - 0.06, VOZ(11, 0) - 0.06, VOZ(11, 2) - 0.06];   // "cor", "texto", "movimento": cada card sai da bolinha
const TM = TL[0];
const zoom = (t) => 1 + 0.15 * mola(t - S.s06, 110, 15);
function pecaBola(t) {
  if (vis(DOT, t > VOZ(4, 2) - 0.15 && t < T_SVG)) {           // cai na palavra "bolinha"
    const c0 = VOZ(4, 2) - 0.12, i0 = 5.62;
    const yAt = (tt) => lerp(lerp(-60, 470, mola(tt - c0, 160, 11)), YR, mola(tt - i0, 220, 18));
    const x = lerp(270, XM, mola(t - i0, 220, 18)), y = yAt(t);
    DOT.style.transform = `translate(${x - 24}px,${y - 24}px)`;
    borra(DOT, 0, blurPorVelocidade(y - yAt(t - DT)));
  }
  if (!vis(PALCO, t > 5.5 && t < TL[0] + 0.6)) return;
  PALCO.style.transform = `scale(${zoom(t)})`;
  LETRAS.forEach((l, i) => {
    chega(l, t - (5.55 + i * 0.06), { dy: 260, escala: 1.3, rot: -10 });      // "faz ela..."
    vai(l, t - (TL[0] - 0.1 + i * 0.03), { dy: 380 });
  });
  vis(BSVG, t >= T_SVG && t < TL[2] + 0.02);
  if (t >= T_SVG) {
    bolinha.desenhar(TB(t) % 6);
    // cada card que sai deixa a bolinha menor; o último leva a bolinha inteira
    const saiu = TL.filter((a) => t >= a).length;
    BSVG.style.transformOrigin = `${XM}px ${YR}px`;
    BSVG.style.transform = saiu ? `scale(${lerp(1, 0.55, saiu / 3)})` : '';
  }
}
// bolinha parada no M, já com o zoom da cena s06 (de onde saem os 3 cards)
function medeBola(t) {
  const z = zoom(t);
  return [270 + (XM - 270) * z, 600 + (YR - 600) * z, 24 * z];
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
const val = (t, i, v) => { const a = at('s08', 0.35) + i * 0.1; return lerp(0, v, inOut(prog(t, a, a + 0.45))) + 0.03 * Math.sin(t * 2.4 + i) * prog(t, a + 0.45, a + 0.9); };
function tileBox(t, i) {
  const [bx, by, br] = medeBola(TL[i]);
  const bola = { x: bx - br, y: by - br, w: 2 * br, h: 2 * br };
  if (t < S.s08 - 0.05) return lerpB(bola, TBOX[i], mola(t - TL[i], 150, 13));
  const kx = TX0 + val(t, i, CTRL[i][1]) * TW;
  const knob = { x: kx - 14, y: ROWY[i] - 9, w: 28, h: 28 };
  return lerpB(TBOX[i], knob, mola(t - (S.s08 - 0.05 + i * 0.04), 150, 15));
}
function pecaTiles(t) {
  TILES.forEach((el, i) => {
    if (!vis(el, t >= TL[i] && t < at('s08', 1.8))) return;
    el.style.transform = ''; el.style.opacity = 1;
    caixa(el, tileBox(t, i));
    blurCaixa(el, (tt) => tileBox(tt, i), t);
    const b = tileBox(t, i);
    const virando = t < S.s08 - 0.05;
    el.style.borderRadius = virando ? `${lerp(b.w / 2, 32, prog(b.w, 40, 124))}px` : `${lerp(32, 14, prog(t, S.s08 - 0.05, S.s08 + 0.15))}px`;
    el.querySelector('.cobre').style.opacity = virando ? 1 - prog(t, TL[i] + 0.05, TL[i] + 0.35) : prog(t, S.s08 - 0.05, S.s08 + 0.1);
    const ic = el.querySelector('svg');
    ic.style.opacity = virando ? prog(t, TL[i] + 0.1, TL[i] + 0.25) : 1 - prog(t, S.s08 - 0.05, S.s08 + 0.05);
    ic.style.transform = `scale(${lerp(0.5, 1, mola(t - (TL[i] + 0.1)))})`;
    if (virando) el.style.translate = `0 ${Math.sin(t * 1.6 + i) * 5}px`; else el.style.translate = '';
    giraSai(el, t - (at('s08', 1.32) + i * 0.03), 270, 536, 0.35);               // os botões giram até sumir no painel
  });
  TILES[0].querySelector('.gira').setAttribute('transform', `rotate(${t * 90} 12 12)`);
  desenha(CURVA, outCubic(prog(t, TL[2] + 0.2, TL[2] + 0.6)));
  const L = CURVA.getTotalLength(), f = (Math.sin((t - S.s07) * 3) + 1) / 2, pt = CURVA.getPointAtLength(L * f);
  ANDA.setAttribute('cx', pt.x); ANDA.setAttribute('cy', pt.y); ANDA.style.opacity = prog(t, TL[2] + 0.6, TL[2] + 0.7);
  if (vis(LBL, t > TL[0] && t < S.s08 + 0.3)) {                 // cada rótulo entra com a palavra dele
    LBL.style.transform = ''; LBL.style.opacity = 1;
    [...LBL.children].forEach((sp, i) => chega(sp, t - (TL[i] + 0.12), { dy: 50, escala: 1.2, rot: -5 }));
    vai(LBL, t - (S.s08 - 0.05), { dy: 300 });
  }
}
// painel (s08) → tela roxa da grade (s09)
const MBOX = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 74 + (i % 3) * 136, y: 300 + Math.floor(i / 3) * 216, w: 120, h: 200 }));
const STRIP = (i, t) => ({ x: 30 + i * 140 + passo(t), y: 380, w: 120, h: 200 });
const passo = (t) => { const l = Math.max(0, t - S.s10); return -(380 * l + 170 * l * l); };
function panBox(t) {
  if (t < at('s08', 1.35)) return lerpB({ x: 150, y: 436, w: 240, h: 200 }, PBOX, mola(t - S.s08, 150, 13));
  if (t < at('s09', 1.35)) return lerpB(PBOX, MBOX[3], mola(t - (at('s08', 1.35)), 150, 15));
  return lerpB(MBOX[3], STRIP(3, t), mola(t - (at('s09', 1.35) + 3 * 0.03), 150, 15));
}
function pecaPainel(t) {
  if (vis(PAN, t >= S.s08 && t < at('s10', 1.7))) {
    PAN.style.transform = ''; PAN.style.opacity = clamp((t - S.s08) / 0.12);
    caixa(PAN, panBox(t));
    blurCaixa(PAN, panBox, t);
    if (t < at('s08', 0.4)) PAN.style.transform = `rotate(${lerp(-6, 0, mola(t - S.s08, 150, 13))}deg)`;
    PAN.style.borderRadius = t < at('s08', 1.35) ? '26px' : `${lerp(26, 16, prog(t, at('s08', 1.35), at('s08', 1.6)))}px`;
    PAN.querySelector('.roxo').style.opacity = prog(t, at('s08', 1.35), at('s08', 1.6));
    PAN.querySelector('.mini-in').style.opacity = prog(t, at('s09', 0.05), at('s09', 0.25));
    if (t >= S.s10) stripVivo(PAN, 3, t);
  }
  ROWS.forEach((r, i) => {
    if (!vis(r, t > at('s08', 0.1) && t < at('s08', 1.75))) return;
    chega(r.querySelector('.lbl'), t - (at('s08', 0.15) + i * 0.07), { dy: 30, escala: 1.15, rot: -4 });
    r.querySelector('.trilho').style.width = TW * outCubic(prog(t, at('s08', 0.12) + i * 0.05, at('s08', 0.42) + i * 0.05)) + 'px';
    r.querySelector('.cheio').style.width = TW * val(t, i, CTRL[i][1]) + 'px';
    r.querySelector('.val').textContent = Math.round(val(q60(t), i, CTRL[i][1]) * 100);
    r.style.transform = ''; r.style.opacity = 1;
    vai(r, t - (at('s08', 1.3) + i * 0.03), { dy: -120, dur: 0.3 });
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
  if (t < at('s09', 1.35)) return MBOX[i];
  return lerpB(MBOX[i], STRIP(i, t), mola(t - (at('s09', 1.35) + i * 0.03), 150, 15));
}
// 1 dentro da margem segura (x -9…514 no palco); vai a 0 nos últimos 40 px antes da borda dela
const borda = (x, w) => clamp((x + 9) / 40) * clamp((514 - x - w) / 40);
function stripVivo(el, i, t) {                     // fita correndo: blur horizontal pela velocidade
  const x = parseFloat(el.style.left), w = parseFloat(el.style.width);
  el.style.opacity = +(el.style.opacity || 1) * borda(x, w);   // some antes de sair da margem
  const v = passo(t) - passo(t - DT);
  borra(el, blurPorVelocidade(v), 0);
  const q = el.querySelector('.q'); if (q) q.style.rotate = `${(t - S.s10) * 120 + i * 15}deg`;
}
function pecaTelas(t) {
  MINIS.forEach((m, i) => {
    if (!m) return;
    if (!vis(m, t > S.s09 && t < at('s10', 1.7))) return;
    m.style.transform = ''; m.style.opacity = 1;
    caixa(m, miniBox(i, t));
    const ordem = [0, 1, 2, 4, 5].indexOf(i);
    chega(m, t - (at('s09', 0.1) + ordem * 0.07), { dy: 300, escala: 1.25, rot: (i % 3 - 1) * 9 });
    if (t >= at('s09', 1.35) && t < S.s10) blurCaixa(m, (tt) => miniBox(i, tt), t);
    if (t >= at('s09', 1.35) && t < S.s10) { const b = miniBox(i, t); m.style.opacity = +(m.style.opacity || 1) * borda(b.x, b.w); }
    if (t >= S.s10) stripVivo(m, i, t);
    vai(m, t - (at('s10', 1.25) + i * 0.02), { dx: -700, dur: 0.32 });
  });
  vai(PAN, t - (at('s10', 1.25) + 3 * 0.02), { dx: -700, dur: 0.32 });
  EXTRA.forEach((e, k) => {
    if (!vis(e, t > S.s10 - 0.05 && t < at('s10', 1.7))) return;
    e.style.transform = ''; e.style.opacity = 1;
    caixa(e, STRIP(6 + k, t));
    stripVivo(e, 6 + k, t);
    vai(e, t - (at('s10', 1.25) + (6 + k) * 0.02), { dx: -700, dur: 0.32 });
  });
  const TCK = VOZ(13, 2) - 0.05;                    // palavra aprovo
  if (vis(CHECK, t > TCK - 0.05 && t < S.s10 + 0.1)) {
    caixa(CHECK, { x: 404, y: 650, w: 84, h: 84 });
    chega(CHECK, t - TCK, { escala: 0, rot: -140, rigidez: 220, amortecimento: 13 });   // ding
    giraSai(CHECK, t - (S.s10 - 0.3), 446, 692, 0.3);
  }
  if (vis(ONDA, t > TCK && t < TCK + 0.55)) {
    caixa(ONDA, { x: 404, y: 650, w: 84, h: 84 });
    const p = prog(t, TCK + 0.05, TCK + 0.55);
    ONDA.style.transform = `scale(${1 + 1.3 * outCubic(p)})`; ONDA.style.opacity = 0.7 * (1 - p);
  }
}
// contador de quadros (s10)
const CONT = mk(`<div class="ab" style="left:0;top:620px;width:540px;text-align:center;color:#fff;font:800 64px Inter;letter-spacing:-.03em;font-variant-numeric:tabular-nums">
  <span id="cn">0</span><span style="opacity:.45;font-weight:600;font-size:40px"> / 900</span>
  <div style="font:600 18px Inter;opacity:.55;letter-spacing:.08em;margin-top:2px">QUADROS</div></div>`);
function pecaCont(t) {
  if (!vis(CONT, t > at('s10', 0.2) && t < at('s10', 1.8))) return;
  chega(CONT, t - (at('s10', 0.25)), { dy: 140, escala: 1.35, rot: -6 });
  CONT.querySelector('#cn').textContent = Math.round(900 * outCubic(prog(q60(t), at('s10', 0.25), at('s10', 1.4))));
  giraSai(CONT, t - (at('s10', 1.3)), 270, 680, 0.35);
}
// s11: linha do tempo se desenha, keyframes chegam e são soprados para longe → a linha vira a barra de progresso (s12)
const TRILHO = mk(`<svg class="ab" width="540" height="960" style="overflow:visible"><path d="M70 520 H470" stroke="#bdb6d6" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`);
const DIAM = [0, 1, 2, 3].map((k) => mk(`<div class="ab" style="width:24px;height:24px;border-radius:4px;background:${k === 2 ? '#7B5CFF' : '#c9c4dc'};box-shadow:0 6px 12px rgba(40,20,120,.2)"></div>`));
const BAR = mk(`<div class="ab" style="overflow:hidden"><div class="fill" style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:inherit;background:linear-gradient(90deg,#7B5CFF,#A68BFF)"></div></div>`);
const PCT = mk(`<div class="ab" style="left:0;top:410px;width:540px;text-align:center;color:#fff;font:800 72px Inter;letter-spacing:-.03em;font-variant-numeric:tabular-nums">0%</div>`);
const BLINHA = { x: 70, y: 518.5, w: 400, h: 3 }, BBARRA = { x: 70, y: 511, w: 400, h: 18 }, BPONTO = { x: 260, y: 510, w: 20, h: 20 };
function barBox(t) {
  if (t < at('s12', 1.15)) return lerpB(BLINHA, BBARRA, mola(t - (at('s11', 1.15)), 150, 15));
  return lerpB(BBARRA, BPONTO, mola(t - (at('s12', 1.15)), 150, 15));
}
const fillP = (t) => inOut(prog(t, at('s12', 0.15), at('s12', 0.95)));
function pecaTempo(t) {
  if (vis(TRILHO, t > S.s11 - 0.05 && t < at('s11', 1.2))) desenha(TRILHO.querySelector('path'), outCubic(prog(t, S.s11, at('s11', 0.35))));
  DIAM.forEach((d, k) => {
    if (!vis(d, t > at('s11', 0.05) && t < at('s11', 1.5))) return;
    d.style.left = 120 + k * 100 - 12 + 'px'; d.style.top = 520 - 12 + 'px';
    chega(d, t - (S.s11 + 0.04 + k * 0.07), { dx: 380, escala: 1.4, rot: 160, depois: 'rotate(45deg)' });
    vai(d, t - (VOZ(15, 2) - 0.02 + k * 0.06), { dx: (k - 1.5) * 120, dy: -560, dur: 0.38 });      // "nada de arrastar": soprados para longe
  });
  if (vis(BAR, t >= at('s11', 1.15) && t < at('s13', 0.05))) {
    BAR.style.transform = ''; BAR.style.opacity = 1;
    caixa(BAR, barBox(t)); blurCaixa(BAR, barBox, t);
    BAR.style.borderRadius = '10px';
    BAR.style.background = t < S.s12 ? '#bdb6d6' : mix('#bdb6d6', '#2a2640', prog(t, S.s12, at('s12', 0.3)));
    const f = BAR.querySelector('.fill');
    f.style.width = (t < at('s12', 1.15) ? fillP(t) * 100 : 100) + '%';
    f.style.boxShadow = `0 0 ${24 * Math.sin(Math.PI * prog(t, at('s12', 0.95), at('s12', 1.25)))}px rgba(166,139,255,.9)`;
  }
  if (vis(PCT, t > at('s12', 0.05) && t < at('s12', 1.6))) {
    chega(PCT, t - (at('s12', 0.1)), { dy: 120, escala: 1.4, rot: -6 });
    PCT.textContent = Math.round(fillP(q60(t)) * 100) + '%';
    giraSai(PCT, t - (at('s12', 1.15)), 270, 450, 0.35);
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
  const sug = inOut(prog(t, at('s13', 1.25) + ORDEM_FAN.indexOf(i) * 0.03, at('s13', 1.6)));
  const cx = lerp(lerp(270, 270 + k * 80, a), 270, sug), cy = lerp(lerp(520, 520 + Math.abs(k) * 22, a), 400, sug);
  return { cx, cy, s: lerp(lerp(0.12, 0.8, a), 0.15, sug), r: lerp(k * 7 * a, 360, sug) };
}
function pecaFan(t) {
  FAN.forEach((el, i) => {
    if (!vis(el, t > S.s13 - 0.02 && t < at('s13', 1.62))) return;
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
  const ida = inOut(prog(t, at('s14', 1.5), at('s14', 1.85)));
  return { cx: 270, cy: lerp(380, 560, ida), s: lerp(1, 0.8, ida) };
}
function pecaEstrela(t) {
  if (!vis(STAR, t > S.s14 - 0.05 && t < at('s14', 1.95))) return;
  const p = starPose(t), p1 = starPose(t - DT);
  STAR.style.left = p.cx - 60 + 'px'; STAR.style.top = p.cy - 60 + 'px';
  chega(STAR, t - S.s14, { escala: 0, rot: -200, rigidez: 200, amortecimento: 12, depois: `rotate(${(t - S.s14) * 40}deg) scale(${p.s})` });   // chime
  STAR.querySelector('.glow').style.opacity = 0.5 + 0.5 * Math.sin(t * 5);
  borra(STAR, 0, blurPorVelocidade(p.cy - p1.cy));
  STAR.style.opacity = +STAR.style.opacity * (1 - prog(t, at('s14', 1.75), at('s14', 1.9)));
}
// s15 → s16: a estrela vira a foto, a foto vira o card do perfil (a pílula cresce a partir dela)
const FCENTRO = { x: 222, y: 512, w: 96, h: 96 }, FAVATAR = { x: 82, y: 522, w: 76, h: 76 };
const CARDP = mk(`<div class="ab vidro" style="overflow:hidden"></div>`);
const NOME = mk(`<div class="ab" style="left:176px;top:534px;color:#fff"><div style="font:800 27px Inter;letter-spacing:-.02em">Kayke.hs</div><div style="font:500 17px Inter;opacity:.6">motion com IA</div></div>`);
const BTN = mk(`<div class="ab" style="left:326px;top:534px;width:132px;height:52px;line-height:52px;text-align:center;border-radius:16px;background:var(--marca);color:#fff;font:800 20px Inter">Seguir</div>`);
const MAO_W = 46, MAO_PX = MAO_W * 95.5 / 248, MAO_PY = MAO_W * 6 / 248;   // cursor menor (pedido do Kayke); ponta do dedo
const MAO = mk(`<div class="ab" style="width:${MAO_W}px;transform-origin:${MAO_PX}px ${MAO_PY}px"><img src="../../motion-kaykehs/assets/cursor-mao.png" alt="" style="display:block;width:${MAO_W}px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.4))"></div>`);
const fotoBox = (t) => (t < at('s16', 0.1) ? FCENTRO : lerpB(FCENTRO, FAVATAR, mola(t - (at('s16', 0.1)), 150, 15)));
const cardBox = (t) => lerpB(FAVATAR, { x: 60, y: 500, w: 420, h: 120 }, mola(t - (at('s16', 0.2)), 140, 14));
function pecaFim(t) {
  if (vis(FOTO, t > at('s14', 1.72))) {
    FOTO.style.transform = ''; FOTO.style.opacity = prog(t, at('s14', 1.72), at('s14', 1.86));
    caixa(FOTO, fotoBox(t)); blurCaixa(FOTO, fotoBox, t);
    if (t < S.s16) FOTO.style.translate = `0 ${Math.sin(t * 3) * 5}px`; else FOTO.style.translate = '';
    FOTO.style.zIndex = 5;
  }
  if (vis(CARDP, t > at('s16', 0.18))) {
    caixa(CARDP, cardBox(t)); CARDP.style.borderRadius = `${lerp(38, 26, prog(t, at('s16', 0.2), at('s16', 0.5)))}px`;
    blurCaixa(CARDP, cardBox, t);
  }
  if (vis(NOME, t > at('s16', 0.3))) chega(NOME, t - (at('s16', 0.35)), { dx: -60, escala: 1.15, rot: -4 });
  if (vis(BTN, t > at('s16', 0.45))) {
    const aperta = t >= CL - 0.05 && t <= CL + 0.15 ? Math.sin(prog(t, CL - 0.05, CL + 0.15) * Math.PI) : 0;
    chega(BTN, t - (at('s16', 0.5)), { escala: 0, rot: -12, rigidez: 220, amortecimento: 14, depois: `scale(${1 - 0.1 * aperta})` });   // pop-pilula
    const seg = q60(t) >= CL;                                                    // Seguir → Seguindo no quadro do clique
    BTN.textContent = seg ? 'Seguindo' : 'Seguir';
    BTN.style.background = seg ? 'rgba(255,255,255,.16)' : 'var(--marca)';
    if (vis(MAO, t > CL - 0.5 && t < CL + 0.7)) {
      MAO.style.left = 392 - MAO_PX + 'px'; MAO.style.top = 561 - MAO_PY + 'px';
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
    XM = LETRAS[0].offsetLeft + LETRAS[0].parentElement.offsetLeft + LETRAS[0].offsetWidth / 2;
  }
  fundo(t);
  camera(t);
  titulo('s01', t, { sobe: 99, fim: PILL });
  T.s01.querySelectorAll('.p').forEach((p, i, a) => { if (i === a.length - 1 && t > PILL) { p.style.opacity = 1 - prog(t, PILL, (PILL + 0.1)); } });
  titulo('s02', t, { sobe: 0.3 });
  titulo('s03', t, { sobe: 0.5 });
  titulo('s07', t); titulo('s08', t); titulo('s09', t, { sobe: 0.15 }); titulo('s10', t, { sobe: 0.25 });
  titulo('s11', t, { sobe: 99 }); titulo('s12', t, { sobe: 0.15 }); titulo('s13', t);
  titulo('s14', t, { sobe: 99, fim: 1.5 * D.s14 / D0.s14 });
  // fechamento: entra em s15 e sobe em s16 para abrir espaço ao card (fica até o fim); cada palavra com a voz
  const T15 = T.s15, v15 = [20, 21].flatMap((k) => FR(k)).map((w) => w[1] - 0.07);
  if (vis(T15, t > v15[0] - 0.02)) {
    const m = mola(t - S.s16, 140, 15), m1 = mola(t - DT - S.s16, 140, 15);
    T15.style.transform = `translateY(${-90 * m}px) scale(${lerp(1, 0.92, m)})`;
    borra(T15, 0, blurPorVelocidade((m - m1) * 90));
    T15.style.scale = respira(t, 1);
    T15.querySelectorAll('.p').forEach((p, i) => chega(p, t - v15[i], { dy: 90, escala: 1.35, rot: -8, blurInicial: 8 }));
  }
  pecaCod(t); pecaIA(t); pecaBola(t); pecaTiles(t); pecaPainel(t); pecaTelas(t); pecaCont(t); pecaTempo(t); pecaFan(t); pecaEstrela(t); pecaFim(t);
};
window.setTime(0);
