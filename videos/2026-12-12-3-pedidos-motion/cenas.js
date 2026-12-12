// Vídeo 1 — "3 pedidos que fazem o Claude entregar motion pronto". Cenas:
//  s01 gancho   "Seu motion sai torto por causa do pedido."
//  s02 pedido 1 "Primeiro: descreve cena por cena."            → cards de cena em cascata (70 ms, um empurrando o outro)
//  s03 pedido 2 "Segundo: pede a foto de cada cena antes do render." → os cards viram a grade de telas; a mãozinha aprova uma
//  s04 pedido 3 "Terceiro: só renderiza depois que você aprovar."   → a tela aprovada vira a barra; enche de baixo pra cima; 100% só depois
//  s05 virada   "Não é o Claude. É o pedido."                  → o preenchimento roxo da barra toma a tela
//  s06 fecho    foto oficial + Kayke.hs, Seguir → Seguindo, "Comenta MOTION que eu te mando a skill no direct."
// Transições: sempre troca de forma (palavra → círculo de fundo, lista → grade, tela → barra, barra → tela cheia, tela → botão).
const { clamp, prog, lerp, inOut, outCubic, inCubic, q60, lerpB, mk, vis, caixa } = M;
const { chega, vai, borra, respira } = JEAN;
M.palco(document.getElementById('cam'));

// ---------- narração futura (tempos estimados; trocar pelos reais com detectar_pausas.py) ----------
const N = M.narracao([
  'Seu motion sai torto por causa do pedido.',
  'Primeiro: descreve cena por cena.',
  'Segundo: pede a foto de cada cena antes do render.',
  'Terceiro: só renderiza depois que você aprovar.',
  'Não é o Claude|1. É o pedido.',
  'Comenta MOTION que eu te mando a skill no direct.',
]);
const ON = (f) => N.frase(f).map((p) => p.ini);
const S1 = 0, S2 = ON(1)[0] - 0.14, S3 = ON(2)[0] - 0.14, S4 = ON(3)[0] - 0.14, S5 = ON(4)[0] - 0.14, S6 = ON(5)[0] - 0.34;
const FIM = Math.max(S6 + 2.9, N.fim + 0.6);
// key = instante da foto de aprovação de cada cena (pose completa)
const KEY = { s01: ON(0)[7] + 0.4, s02: S3 - 0.3, s03: N.em('render', S3) + 0.32, s04: S5 - 0.22, s05: ON(4)[6] + 0.32, s06: FIM - 0.6 };
M.cenas([['s01', S1, S2], ['s02', S2, S3], ['s03', S3, S4], ['s04', S4, S5], ['s05', S5, S6], ['s06', S6, FIM]], KEY);
window.NARRACAO = N.palavras;

// ---------- frases (palavra entra quando é falada) ----------
const F1 = M.frase({ top: 318, tam: 70, cor: '#fff', acento: 'var(--marca2)', linhas: ['Seu motion', 'sai torto por', 'causa do *pedido.*'], tempos: ON(0), sai: S2 - 0.02 });
const F2 = M.frase({ top: 122, tam: 46, cor: 'var(--tinta)', acento: 'var(--marca)', linhas: ['*Primeiro:* descreve', 'cena por cena.'], tempos: ON(1), sai: S3 + 0.02 });
const F3 = M.frase({ top: 104, tam: 40, cor: 'var(--tinta)', acento: 'var(--marca)', linhas: ['*Segundo:* pede a foto', 'de cada cena', 'antes do render.'], tempos: ON(2), sai: S4 + 0.02 });
const F4 = M.frase({ top: 108, tam: 42, cor: '#fff', acento: 'var(--marca2)', linhas: ['*Terceiro:* só renderiza', 'depois que você', 'aprovar.'], tempos: ON(3), sai: S5 + 0.02 });
const F5 = M.frase({ top: 380, tam: 62, cor: '#fff', acento: 'var(--tinta-roxa)', linhas: ['Não é o Claude.', 'É o *pedido.*'], tempos: ON(4), sai: S6 + 0.02 });
const F6 = M.frase({ top: 236, tam: 46, cor: '#fff', acento: 'var(--marca2)', linhas: ['Comenta *MOTION*', 'que eu te mando', 'a skill no direct.'], tempos: ON(5), sai: Infinity });

// ---------- miniaturas das telas (cada card é uma "foto de cena", desenhada em código) ----------
const MINI = [
  `<div class="ab" style="inset:0;width:100%;height:100%;background:#0c0b12">
     <i class="ab" style="left:18%;top:36%;width:64%;height:7%;border-radius:9px;background:#fff"></i>
     <i class="ab" style="left:24%;top:47%;width:52%;height:7%;border-radius:9px;background:#fff"></i>
     <i class="ab" style="left:30%;top:58%;width:40%;height:7%;border-radius:9px;background:var(--marca2)"></i></div>`,
  `<div class="ab" style="inset:0;width:100%;height:100%;background:var(--claro)">
     ${[22, 42, 62].map((y) => `<i class="ab" style="left:14%;top:${y}%;width:72%;height:15%;border-radius:12%/30%;background:#fff;box-shadow:0 4px 10px rgba(20,12,60,.12)"><b class="ab" style="left:9%;top:22%;width:20%;height:56%;border-radius:22%;background:var(--marca)"></b></i>`).join('')}</div>`,
  `<div class="ab" style="inset:0;width:100%;height:100%;background:var(--claro)">
     ${[[16, 26], [52, 26], [16, 54], [52, 54]].map(([x, y], k) => `<i class="ab" style="left:${x}%;top:${y}%;width:32%;height:24%;border-radius:14%;background:${k === 1 ? 'var(--marca)' : '#24212e'}"></i>`).join('')}</div>`,
  `<div class="ab" style="inset:0;width:100%;height:100%;background:#0c0b12">
     <i class="ab" style="left:40%;top:20%;width:20%;height:60%;border-radius:40px;background:rgba(255,255,255,.12)"></i>
     <i class="ab" style="left:42%;top:40%;width:16%;height:38%;border-radius:40px;background:var(--marca)"></i></div>`,
  `<div class="ab" style="inset:0;width:100%;height:100%;background:var(--marca)">
     <i class="ab" style="left:16%;top:40%;width:68%;height:7%;border-radius:9px;background:#fff"></i>
     <i class="ab" style="left:28%;top:51%;width:44%;height:7%;border-radius:9px;background:var(--tinta-roxa)"></i></div>`,
  `<div class="ab" style="inset:0;width:100%;height:100%;background:#0c0b12">
     <i class="ab" style="left:12%;top:46%;width:76%;height:16%;border-radius:12px;background:rgba(255,255,255,.12)"></i>
     <i class="ab" style="left:17%;top:49%;width:16%;height:10%;border-radius:30%;background:#8a8796"></i>
     <i class="ab" style="left:58%;top:50%;width:25%;height:8%;border-radius:20px;background:var(--marca)"></i></div>`,
];
const DESC = [['Cena 1', 'Frase grande no escuro'], ['Cena 2', 'Cards entram em cascata'], ['Cena 3', 'Clique aprova a tela'], ['Cena 4', 'Barra enche até 100%']];

const LISTA = (i) => ({ x: 45, y: 268 + i * 98, w: 420, h: 86 });
const GRADE = (k) => ({ x: 58 + (k % 3) * 136, y: 282 + Math.floor(k / 3) * 204, w: 122, h: 190 });
const TRILHO = { x: 210, y: 290, w: 90, h: 340 };
const MINI_L = { x: 10, y: 10, w: 66, h: 66 };

const CARDS = [0, 1, 2, 3, 4, 5].map((k) => {
  const c = mk(`<div class="card" style="border-radius:22px"></div>`);
  const m = mk(`<div class="ab" style="overflow:hidden">${MINI[k]}</div>`, c);
  const tx = k < 4 ? mk(`<div class="ab" style="left:94px;top:19px;white-space:nowrap">
      <div style="font-weight:800;font-size:21px;color:var(--tinta);letter-spacing:-.02em">${DESC[k][0]}</div>
      <div style="font-weight:500;font-size:16px;color:#6d6a78;margin-top:3px;letter-spacing:-.01em">${DESC[k][1]}</div></div>`, c) : null;
  return { c, m, tx };
});
const APR = 1;                                   // a tela que a mãozinha aprova
const SELO = mk(`<div class="ab centro" style="width:44px;height:44px;border-radius:50%;background:var(--marca);
  box-shadow:0 8px 18px rgba(60,30,180,.35);z-index:5"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`);
const PCT = mk(`<div class="ab" style="left:30px;width:450px;top:648px;text-align:center;font-weight:800;font-size:56px;letter-spacing:-.03em;color:#fff;font-variant-numeric:tabular-nums">100%</div>`);
const FORMA = mk(`<div class="ab" style="z-index:1"></div>`);
const FECHO = M.fechamento();
const MAO = M.mao();

// ---------- tempos dos acontecimentos ----------
const T_CARDS = N.em('descreve', S2);                 // cards em cascata na palavra "descreve"
const T_GRADE = S3;                                   // lista → grade
const CLIQUE = N.em('do', S3) + 0.02;                 // mão aprova em "(antes) do render"
const T_BARRA = S4;                                   // tela aprovada → trilho
const ENCHE0 = N.em('renderiza', S4) + 0.05, ENCHE1 = N.fimDe('aprovar', S4) - 0.08;      // enche ao longo da frase e chega a 100% no fim de "aprovar"
const T_PCT = ENCHE1 + 0.08;                          // percentual só depois de cheia
const CL_SEG = S6 + 0.98;                             // clique no Seguir
const ROXO = 'radial-gradient(80% 60% at 50% 36%, var(--marca2), transparent 78%), var(--marca)';
const PREENCHE0 = { x: 215, y: 545, w: 80, h: 80 }, PREENCHE1 = { x: 215, y: 295, w: 80, h: 330 }, TELA = { x: -20, y: -20, w: 580, h: 1000 };
const CH_FORMA = [
  { t: 0, b: PREENCHE0, r: 40, cor: ROXO, op: 0 }, { t: ENCHE0 - 0.1, b: PREENCHE0, r: 40, cor: ROXO, op: 0 },
  { t: ENCHE0, b: PREENCHE0, r: 40, cor: ROXO, op: 1 }, { t: ENCHE1, b: PREENCHE1, r: 40, cor: ROXO },
  { t: S5, b: PREENCHE1, r: 40, cor: ROXO }, { t: S5 + 0.52, b: TELA, r: 0, cor: ROXO },
  { t: S6, b: TELA, r: 0, cor: ROXO }, { t: S6 + 0.5, b: M.BOT, r: 25, cor: ROXO },
];

// ---------- sons (kit sons-jean; no quadro do movimento; 7 no vídeo inteiro, máx. 2 por transição) ----------
M.som(S2, 'whoosh-circulo.wav', -12, 'palavra "pedido." vira o círculo do fundo claro');
M.som(T_CARDS, 'pop-cascata-1.wav', -16, 'primeiro card de cena entra (cascata)');
M.som(CLIQUE, 'clique-maozinha.wav', -16, 'mãozinha clica na tela');
M.som(CLIQUE, 'ding-check.wav', -12, 'selo de aprovada');
M.som(T_PCT, 'pop-elemento.wav', -14, '100% aparece depois da barra cheia');
M.som(S5, 'whoosh-transicao.wav', -14, 'preenchimento roxo toma a tela (virada)');
M.som(CL_SEG, 'clique-seguir.wav', -8, 'Seguir vira Seguindo');

// ponto de onde nasce o círculo claro: a palavra "pedido."
let ORIGEM = null;
function origem() {
  if (ORIGEM) return ORIGEM;
  const r = F1.ps[F1.ps.length - 1].getBoundingClientRect();
  ORIGEM = { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  return ORIGEM;
}

// empurrão: quando o card seguinte chega, o anterior é empurrado de leve para cima (sem oscilar)
const empurra = (x) => (x <= 0 ? 0 : (x / 0.09) * Math.exp(1 - x / 0.09));

window.setTime = function (t) {
  const o = origem();
  const gc = M.centro(GRADE(APR));
  M.fundo([{ t: 0, tom: 'e' }, { t: S2, tom: 'c', ox: o.x, oy: o.y, dur: 0.5 }, { t: S4, tom: 'e', ox: gc[0], oy: gc[1], dur: 0.5 }], t);
  document.getElementById('cam').style.transform =
    `translate(${(2.2 * Math.sin(t * 0.5)).toFixed(2)}px,${(3 * Math.sin(t * 0.37)).toFixed(2)}px) scale(${(1 + 0.006 * Math.sin(t * 0.45)).toFixed(4)})`;

  [F1, F2, F3, F4, F5, F6].forEach((F) => M.mostraFrase(F, t));

  // cards de cena → grade de telas → (a aprovada) trilho da barra
  CARDS.forEach((C, k) => {
    const lista = k < 4;
    const tIn = lista ? T_CARDS + k * 0.07 : T_GRADE + 0.24 + (k - 4) * 0.07;
    const sai = k === APR ? Infinity : T_BARRA + 0.03 * k;
    if (!vis(C.c, t > tIn && t < (k === APR ? S5 + 0.6 : sai + 0.4))) return;
    const g = lista ? inOut(prog(t, T_GRADE + k * 0.045, T_GRADE + k * 0.045 + 0.5)) : 1;
    const tr = k === APR ? inOut(prog(t, T_BARRA, T_BARRA + 0.55)) : 0;
    let b = lista ? lerpB(LISTA(k), GRADE(k), g) : GRADE(k);
    if (tr > 0) b = lerpB(GRADE(k), TRILHO, tr);
    if (lista && g === 0) {                                           // na lista: empurrão dos próximos cards
      let dy = 0;
      for (let j = k + 1; j < 4; j++) dy -= 7 * empurra(t - (T_CARDS + j * 0.07 + 0.1));
      b = { ...b, y: b.y + dy };
    }
    caixa(C.c, b);
    chega(C.c, t - tIn, { dy: 160, escala: 0.92 });
    if (g > 0 && g < 1) M.blurCaixa(C.c, (tt) => lerpB(LISTA(k), GRADE(k), inOut(prog(tt, T_GRADE + k * 0.045, T_GRADE + k * 0.045 + 0.5))), t);
    if (tr > 0 && tr < 1) M.blurCaixa(C.c, (tt) => lerpB(GRADE(k), TRILHO, inOut(prog(tt, T_BARRA, T_BARRA + 0.55))), t);
    caixa(C.m, lerpB(MINI_L, { x: 0, y: 0, w: b.w, h: b.h }, g));
    C.m.style.borderRadius = lerp(14, 20, g) + 'px';
    C.m.style.opacity = 1 - tr * 1.6;
    if (C.tx) C.tx.style.opacity = 1 - clamp(g / 0.35);
    C.c.style.borderRadius = lerp(22, 20, g) + (45 - 20) * tr + 'px';
    C.c.style.background = tr > 0 ? `color-mix(in srgb, #ffffff ${(100 - 92 * tr).toFixed(1)}%, transparent)` : '#fff';
    // aprovação: anel roxo na tela escolhida, as outras perdem cor
    const ap = q60(t) >= CLIQUE ? outCubic((t - CLIQUE) / 0.16) : 0;
    if (k === APR) C.c.style.boxShadow = `0 0 0 ${(4 * ap * (1 - tr)).toFixed(2)}px var(--marca),0 18px 40px rgba(20,12,60,${(0.16 * (1 - tr)).toFixed(3)})` + (tr > 0 ? `,inset 0 0 0 1px rgba(255,255,255,${(0.16 * tr).toFixed(3)})` : '');
    else { C.c.style.boxShadow = ''; C.m.style.filter = ap ? `saturate(${1 - 0.8 * ap}) brightness(${1 + 0.08 * ap})` : 'none'; C.c.style.opacity = (+C.c.style.opacity || 1) * (1 - 0.45 * ap); }
    if (k !== APR) vai(C.c, t - sai, { dy: 300, dur: 0.34 });
    if (k === APR && t > S5) { const e = clamp((t - S5) / 0.3); C.c.style.opacity = 1 - e; }
    C.c.style.scale = respira(t, k);
  });

  // selo de aprovada
  if (vis(SELO, t > CLIQUE && t < T_BARRA + 0.4)) {
    const g = GRADE(APR);
    SELO.style.left = g.x + g.w - 30 + 'px';
    SELO.style.top = g.y - 14 + 'px';
    chega(SELO, t - CLIQUE, { dy: 40, escala: 0.4 });
    vai(SELO, t - T_BARRA, { dy: -160, dur: 0.3 });
  }

  // preenchimento / virada / botão: uma forma só
  M.forma(FORMA, CH_FORMA, t);
  if (M.corBotao(t, CL_SEG)) FORMA.style.background = M.corBotao(t, CL_SEG);

  // 100% só depois da barra cheia (entra no lugar, saindo do desfoque; número sem blur depois de assentar)
  if (vis(PCT, t > T_PCT && t < S5 + 0.3)) {
    const d = t - T_PCT, a = outCubic(d / 0.24), e = clamp((t - S5) / 0.25);
    PCT.style.opacity = clamp(d / 0.16) * (1 - e);
    PCT.style.filter = (1 - a) * 7 + e * 8 > 0.05 ? `blur(${((1 - a) * 7 + e * 8).toFixed(2)}px)` : 'none';
    PCT.style.transform = `scale(${lerp(1.06, 1, a)})`;
  }

  M.mostraFechamento(FECHO, t, S6, CL_SEG);

  // mãozinha: aparece só para clicar
  const g1 = M.centro(GRADE(APR));
  if (t < S4) M.poeMao(MAO, t, { de: [470, 900], para: [g1[0] + 6, g1[1] + 20], ini: CLIQUE - 0.6, clique: CLIQUE, sai: CLIQUE + 0.5, vai: [520, 990] });
  else M.poeMao(MAO, t, { de: [480, 900], para: [M.BOT.x + 74, M.BOT.y + 30], ini: CL_SEG - 0.6, clique: CL_SEG, sai: CL_SEG + 0.3, vai: [530, 1000] });
};
