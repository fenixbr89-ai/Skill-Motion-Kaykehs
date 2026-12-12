// Motor comum dos dois vídeos do perfil @kayke.hs de 12/12/2026:
//   videos/2026-12-12-3-pedidos-motion/   e   videos/2026-12-12-roteiro-brasil/
// Segue a skill motion-kaykehs (references/kayke.md): 1080x1920 a 60 fps, zero tremor, texto entra no lugar
// palavra por palavra saindo de um desfoque leve, destaque só por cor, cascata de 70 ms, transição por troca de forma,
// mãozinha oficial (assets/cursor-mao.png), foto oficial (assets/kayke-foto.jpg), sons do kit sons-jean (WAV, no quadro).
// Depende de ../../motion-kaykehs/scripts/jean.js (JEAN.chega, JEAN.vai, JEAN.borra, JEAN.mola, JEAN.desenha).
// Tudo é função de t: o mesmo t gera sempre o mesmo quadro (contrato de render.mjs / keyframes.mjs).
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, x) => a + (b - a) * x;
  const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const outCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const inCubic = (x) => Math.pow(clamp(x), 3);
  const inOutSine = (x) => -(Math.cos(Math.PI * clamp(x)) - 1) / 2;
  // estado discreto (Seguir → Seguindo) troca só na fronteira de quadro do render a 60 fps (kayke.md)
  const q60 = (x) => Math.floor(x * 60 + 0.5 + 1e-6) / 60;
  const DT = 1 / 60;
  const lerpB = (a, b, s) => ({ x: lerp(a.x, b.x, s), y: lerp(a.y, b.y, s), w: lerp(a.w, b.w, s), h: lerp(a.h, b.h, s) });
  const centro = (b) => [b.x + b.w / 2, b.y + b.h / 2];
  const RAIZ = '../../motion-kaykehs/';

  // ---------------- narração futura ----------------
  // Sem áudio, cada palavra ganha um tempo estimado pelo número de sílabas
  // (RITMO sílabas/s) e pausas na pontuação. Quando o áudio chegar, trocar por scripts/detectar_pausas.py:
  // as cenas e as palavras se reposicionam sozinhas, porque tudo no vídeo é derivado destes tempos.
  const RITMO = 7.0;
  const PAUSA = { ',': 0.12, ':': 0.14, '.': 0.22, '?': 0.22, '!': 0.22 };
  const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\|\d+/, '').replace(/[^a-z0-9]/g, '');
  function silabas(w) {
    const m = w.match(/\|(\d+)/);
    if (m) return +m[1];
    const g = norm(w).match(/[aeiouy]+/g);
    return Math.max(1, g ? g.length : 1);
  }
  // frases: [texto, ...]; a primeira começa em t0 e cada uma começa logo depois da anterior (respiro entre frases)
  function narracao(frases, t0 = 0.2, respiro = 0.08) {
    const P = [];
    let t = t0;
    frases.forEach((txt, fi) => {
      txt.split(/\s+/).filter(Boolean).forEach((w) => {
        const d = silabas(w) / RITMO;
        P.push({ w: w.replace(/\|\d+/, ''), n: norm(w), ini: t, fim: t + d, frase: fi });
        t += d + (PAUSA[w.slice(-1)] || 0.02);
      });
      t += respiro;
    });
    // narração gravada: tempos reais de cada palavra (alinhar_narracao.py → narracao-tempos.js) no lugar da estimativa
    const R = window.NARRACAO_REAL;
    if (R) {
      if (R.length !== P.length || R.some((r, i) => norm(r.w) !== P[i].n)) throw new Error('narracao-tempos.js não bate com o roteiro');
      P.forEach((p, i) => { p.ini = R[i].ini; p.fim = R[i].fim; });
      t = R[R.length - 1].fim;
    }
    const N = { palavras: P, fim: t };
    // onset da palavra n (normalizada) a partir do tempo 'depois' (ou da frase f)
    N.em = (w, depois = -1) => { const x = P.find((p) => p.n === norm(w) && p.ini > depois); if (!x) throw new Error('palavra fora da narração: ' + w); return x.ini; };
    N.fimDe = (w, depois = -1) => { const x = P.find((p) => p.n === norm(w) && p.ini > depois); return x.fim; };
    N.frase = (f) => P.filter((p) => p.frase === f);
    return N;
  }

  // ---------------- construção ----------------
  let PAI = null;
  function mk(html, pai = PAI) { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstElementChild; pai.appendChild(el); return el; }
  const vis = (el, on) => { el.style.display = on ? '' : 'none'; return on; };
  function caixa(el, b) { el.style.left = b.x + 'px'; el.style.top = b.y + 'px'; el.style.width = b.w + 'px'; el.style.height = b.h + 'px'; }

  // ---------------- cenas (contrato keyframes.mjs / render.mjs) ----------------
  function cenas(lista, key) {
    window.SCENES = lista.map(([id, start, end]) => ({ id, start, end, key: key[id] }));
    window.VIDEO = { duration: lista[lista.length - 1][2], width: 540, height: 960, fps: 60 };
    lista.forEach(([id]) => { const i = document.createElement('i'); i.id = id; i.hidden = true; document.body.appendChild(i); });
  }

  // ---------------- frases: entram no lugar, palavra por palavra, saindo de um desfoque leve ----------------
  // linhas: ['Seu motion', 'sai torto por', 'causa do *pedido.*']  (*palavra* = destaque só por cor)
  // tempos: um tempo por palavra da tela (onset da palavra falada correspondente)
  function frase(o) {
    const el = mk(`<div class="tit" style="top:${o.top}px;font-size:${o.tam}px;color:${o.cor};${o.peso ? 'font-weight:' + o.peso : ''}"></div>`, o.pai || PAI);
    const ps = [];
    o.linhas.forEach((l) => {
      const ln = document.createElement('div');
      l.split(/\s+/).filter(Boolean).forEach((w, i) => {
        const ac = /^\*.*\*$/.test(w);
        const s = document.createElement('span');
        s.className = 'p';
        s.textContent = ac ? w.slice(1, -1) : w;
        if (ac) s.style.color = o.acento;
        if (i) ln.appendChild(document.createTextNode(' '));
        ln.appendChild(s);
        ps.push(s);
      });
      el.appendChild(ln);
    });
    if (o.tempos.length !== ps.length) throw new Error(`frase com ${ps.length} palavras e ${o.tempos.length} tempos: ${o.linhas.join(' / ')}`);
    return { el, ps, tempos: o.tempos, sai: o.sai };
  }
  function mostraFrase(F, t) {
    const t0 = F.tempos[0];
    if (!vis(F.el, t > t0 - 0.02 && t < F.sai + 0.32)) return;
    F.ps.forEach((p, i) => {
      const d = t - F.tempos[i];
      if (d <= 0) { p.style.opacity = 0; p.style.filter = 'none'; return; }
      const a = outCubic(d / 0.24);
      p.style.opacity = clamp(d / 0.16);
      const b = (1 - a) * 7;                                        // desfoque leve 7 px → 0 em ~0,24 s
      p.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : 'none';
      p.style.transform = `scale(${lerp(1.06, 1, a)})`;            // no lugar: sem deslocamento, sem letra voando
    });
    const e = clamp((t - F.sai) / 0.3);                             // saída no lugar: desfoca e some
    F.el.style.opacity = 1 - inOut(e);
    F.el.style.filter = e > 0 ? `blur(${(e * 9).toFixed(2)}px)` : 'none';
    F.el.style.transform = `scale(${(1 - 0.05 * e) * (1 + Math.sin(t * 1.6) * 0.004)})`;
  }

  // ---------------- fundo: escuro / claro / roxo, troca por círculo saindo de um ponto ----------------
  function tomCSS(tom, t) {
    const x = 50 + 8 * Math.sin(t * 0.5), y = 42 + 6 * Math.cos(t * 0.41);     // brilho que passeia devagar (sem tremor)
    if (tom === 'e') return `radial-gradient(64% 42% at ${x}% ${y}%, color-mix(in srgb,var(--marca) 32%,transparent), transparent 72%),var(--escuro)`;
    if (tom === 'c') return `radial-gradient(70% 48% at ${x}% ${y}%, #ffffff, transparent 72%),var(--claro)`;
    return `radial-gradient(70% 50% at ${x}% ${y - 2}%, var(--marca2), transparent 75%),var(--marca)`;
  }
  // lista: [{t, tom, ox, oy, dur}] (a primeira é o fundo inicial)
  function fundo(lista, t) {
    const bg0 = document.getElementById('bg0'), bg1 = document.getElementById('bg1');
    let k = 0;
    lista.forEach((b, i) => { if (t >= b.t) k = i; });
    const b = lista[k], u = (t - b.t) / (b.dur || 0.5);
    if (k > 0 && u < 1) {
      bg0.style.background = tomCSS(lista[k - 1].tom, t);
      bg1.style.display = '';
      bg1.style.background = tomCSS(b.tom, t);
      const r = Math.hypot(Math.max(b.ox, 540 - b.ox), Math.max(b.oy, 960 - b.oy)) * inOutSine(u);
      bg1.style.clipPath = `circle(${r.toFixed(1)}px at ${b.ox}px ${b.oy}px)`;
    } else {
      bg0.style.background = tomCSS(b.tom, t);
      bg1.style.display = 'none';
    }
  }

  // ---------------- curva suave por chaves (velocidade contínua na emenda: sem parar entre cenas) ----------------
  // chaves: [[t, v], ...] → Hermite cúbica com tangentes pelos vizinhos; zero nas pontas
  function curva(chaves) {
    const n = chaves.length;
    const m = chaves.map((c, i) => (i === 0 || i === n - 1 ? 0 : (chaves[i + 1][1] - chaves[i - 1][1]) / (chaves[i + 1][0] - chaves[i - 1][0])));
    return (t) => {
      if (t <= chaves[0][0]) return chaves[0][1];
      if (t >= chaves[n - 1][0]) return chaves[n - 1][1];
      let i = 0;
      while (t > chaves[i + 1][0]) i++;
      const [t0, v0] = chaves[i], [t1, v1] = chaves[i + 1], h = t1 - t0, s = (t - t0) / h;
      const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
      return h00 * v0 + h10 * h * m[i] + h01 * v1 + h11 * h * m[i + 1];
    };
  }

  // ---------------- blur de uma caixa que se move (pela velocidade) ----------------
  function blurCaixa(el, fn, t, max = 14) {
    const a = fn(t), b = fn(t - DT), [ax, ay] = centro(a), [bx, by] = centro(b);
    JEAN.borra(el, Math.min(max, JEAN.blurPorVelocidade(ax - bx) + Math.abs(a.w - b.w) * 0.12), Math.min(max, JEAN.blurPorVelocidade(ay - by) + Math.abs(a.h - b.h) * 0.12));
  }

  // ---------------- mãozinha oficial ----------------
  // assets/cursor-mao.png: 248x270, ponta do dedo em (96, 6). Largura na tela: 66 px → ponta em (25.5, 1.6).
  const MW = 66, PX = 96 * MW / 248, PY = 6 * MW / 248;
  function mao() {
    return mk(`<div class="ab mao" style="width:${MW}px;z-index:50;transform-origin:${PX}px ${PY}px"><img src="${RAIZ}assets/cursor-mao.png" alt="" style="display:block;width:${MW}px;filter:drop-shadow(0 6px 9px rgba(0,0,0,.35))"></div>`);
  }
  // o: { de:[x,y], para:[x,y], ini, clique, sai, vai:[x,y] }  a mão só aparece para clicar
  function poeMao(el, t, o) {
    const fimSai = o.sai + 0.34;
    if (!vis(el, t > o.ini && t < fimSai)) return;
    const pos = (tt) => {
      if (tt < o.sai) { const p = inOut(prog(tt, o.ini, o.clique - 0.1)); return [lerp(o.de[0], o.para[0], p), lerp(o.de[1], o.para[1], p)]; }
      const p = inCubic(prog(tt, o.sai, fimSai)); return [lerp(o.para[0], o.vai[0], p), lerp(o.para[1], o.vai[1], p)];
    };
    const [x, y] = pos(t), [x1, y1] = pos(t - DT);
    const aperta = Math.sin(Math.PI * prog(t, o.clique - 0.07, o.clique + 0.11));   // aperta e solta, sem tremer
    el.style.left = (x - PX) + 'px';
    el.style.top = (y - PY) + 'px';
    el.style.transform = `scale(${1 - 0.1 * aperta})`;
    el.style.opacity = Math.min(prog(t, o.ini, o.ini + 0.12), 1 - prog(t, fimSai - 0.14, fimSai));
    JEAN.borra(el, JEAN.blurPorVelocidade(x - x1), JEAN.blurPorVelocidade(y - y1));
    return aperta;
  }

  // ---------------- forma que viaja pelo vídeo (morph) ----------------
  // chaves: [{t, b:{x,y,w,h} ou função(t), r, cor, op}] ; entre chaves: inOut. Um só elemento muda de forma de cena em cena.
  function forma(el, chaves, t) {
    let i = 0;
    while (i < chaves.length - 1 && t >= chaves[i + 1].t) i++;
    const A = chaves[i], B = chaves[Math.min(i + 1, chaves.length - 1)];
    const s = A === B ? 0 : inOut(prog(t, A.t, B.t));
    const caixaEm = (tt) => {
      let j = 0;
      while (j < chaves.length - 1 && tt >= chaves[j + 1].t) j++;
      const a = chaves[j], c = chaves[Math.min(j + 1, chaves.length - 1)];
      const ss = a === c ? 0 : inOut(prog(tt, a.t, c.t));
      const ba = typeof a.b === 'function' ? a.b(tt) : a.b, bc = typeof c.b === 'function' ? c.b(tt) : c.b;
      return lerpB(ba, bc, ss);
    };
    const op = lerp(A.op ?? 1, B.op ?? 1, s);
    if (!vis(el, op > 0.001)) return;
    caixa(el, caixaEm(t));
    el.style.borderRadius = lerp(A.r, B.r, s) + 'px';
    el.style.background = s < 1 && A.cor !== B.cor ? `color-mix(in srgb, ${B.cor} ${(s * 100).toFixed(1)}%, ${A.cor})` : B.cor;
    el.style.opacity = op;
    blurCaixa(el, caixaEm, t);
  }

  // ---------------- fechamento: foto oficial + Kayke.hs + Seguir → Seguindo ----------------
  // A forma roxa (tela cheia da virada) encolhe e vira o botão Seguir; o card monta em volta em cascata de 70 ms.
  const CARD = { x: 40, y: 470, w: 420, h: 112 };
  const BOT = { x: CARD.x + CARD.w - 18 - 132, y: CARD.y + (CARD.h - 50) / 2, w: 132, h: 50 };
  function fechamento() {
    const card = mk(`<div class="ab" style="left:${CARD.x}px;top:${CARD.y}px;width:${CARD.w}px;height:${CARD.h}px;border-radius:30px;
      background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);box-shadow:0 30px 60px rgba(10,5,40,.45)"></div>`);
    // foto oficial (assets/kayke-foto.jpg, 828x1104), enquadrada no rosto (centro do rosto em ~49%, 35% da imagem)
    const foto = mk(`<div class="ab" style="left:${CARD.x + 16}px;top:${CARD.y + 16}px;width:80px;height:80px;border-radius:24px;
      background:url(${RAIZ}assets/kayke-foto.jpg) 50% 30% / 190% auto no-repeat #7d7d80;box-shadow:0 10px 22px rgba(0,0,0,.4)"></div>`);
    const nome = mk(`<div class="ab" style="left:${CARD.x + 112}px;top:${CARD.y + 38}px;font-weight:800;font-size:30px;letter-spacing:-.02em;color:#fff;line-height:1">Kayke.hs</div>`);
    const txt = mk(`<div class="ab centro" style="left:${BOT.x}px;top:${BOT.y}px;width:${BOT.w}px;height:${BOT.h}px;
      font-weight:700;font-size:19px;color:#fff;z-index:3;font-variant-numeric:tabular-nums">Seguir</div>`);
    return { card, foto, nome, txt };
  }
  // t0: início da cena; clique: quadro do clique da mão
  function mostraFechamento(F, t, t0, clique) {
    const on = t > t0;
    [F.card, F.foto, F.nome, F.txt].forEach((e) => vis(e, on));
    if (!on) return;
    const d = t - t0 - 0.32;                                         // card monta quando a forma já virou botão
    JEAN.chega(F.card, d, { dy: 120, escala: 0.94 });
    JEAN.chega(F.foto, d - 0.07, { dx: -90, escala: 0.8 });
    JEAN.chega(F.nome, d - 0.14, { dx: -70, escala: 0.96, blurInicial: 7 });
    F.txt.style.opacity = clamp((t - t0 - 0.42) / 0.16);
    const seg = q60(t) >= clique;
    F.txt.textContent = seg ? 'Seguindo' : 'Seguir';
    const ap = Math.sin(Math.PI * prog(t, clique - 0.07, clique + 0.11));
    F.txt.style.transform = `scaleY(${1 - 0.1 * ap}) scaleX(${1 - 0.04 * ap})`;   // botão achata ~10% no clique
    const r = Math.sin(t * 1.6) * 0.004;
    [F.card, F.foto, F.nome].forEach((e) => (e.style.scale = 1 + r));
    return seg;
  }
  // cor do botão: roxo → cinza escuro no quadro do clique (q60), sem transição mole
  const corBotao = (t, clique) => (q60(t) >= clique ? 'rgba(255,255,255,.16)' : null);

  // ---------------- sons (kit sons-jean, WAV, no quadro do movimento; máx. 2 por transição) ----------------
  // Só a lista de entradas: a mixagem acontece no render, depois da aprovação das telas.
  const SONS = [];
  function som(t, arquivo, db, motivo) { SONS.push({ quadro60: Math.round(t * 60), t: +(Math.round(t * 60) / 60).toFixed(4), arquivo: 'motion-kaykehs/sons-jean/' + arquivo, db, motivo }); }

  window.M = {
    clamp, prog, lerp, inOut, outCubic, inCubic, inOutSine, q60, DT, lerpB, centro, RAIZ,
    narracao, mk, vis, caixa, cenas, frase, mostraFrase, fundo, tomCSS, curva, blurCaixa,
    mao, poeMao, forma, CARD, BOT, fechamento, mostraFechamento, corBotao, SONS, som,
    palco(el) { PAI = el; },
  };
  window.SONS = SONS;
})();
