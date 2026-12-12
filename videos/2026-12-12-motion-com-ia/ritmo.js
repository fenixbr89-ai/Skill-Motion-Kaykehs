// Vídeo roxo, acabamento no padrão do Jean Lino (medido quadro a quadro no Rotta). SEM música (decisão do Kayke).
// Movimento: ../../motion-kaykehs/scripts/jean.js (mola com overshoot, blur direcional proporcional à velocidade,
// entrada deslizando borrada e assentando nítida, saída acelerando e voando, linha se desenhando, cascata de 70 ms).
// Render a 60 fps. Contrato: window.VIDEO, window.SCENES, window.setTime(t).
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
const inOutSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
const lerp = (a, b, x) => a + (b - a) * x;
const q60 = (x) => Math.ceil(x * 60 - 1e-6) / 60;   // número só muda entre quadros de saída (render mistura subquadros até t)
const { mola, chega, vai, borra, desenha, respira, CASCATA, blurPorVelocidade } = JEAN;

// ---------- linha do tempo ----------
const T = 0.5;   // transição de fundo (troca de forma), meio segundo
// [cena, segundos na tela até a próxima começar]. Nenhuma acima de 3 s.
const ORDEM = [['c01', 1.4], ['c02', 1.9], ['c03', 2.4], ['cpedido', 1.8], ['cbolaA', 2.5], ['cbolaB', 2.5], ['c04', 1.9],
  ['c05', 1.9], ['c06', 1.9], ['c07', 1.9], ['c08', 1.9], ['c09', 1.9], ['c10', 1.9], ['c11', 1.9], ['c12a', 1.9], ['c12b', 2.5]];
const SECAO_DE = { cpedido: 'cloop', cbolaA: 'cloop', cbolaB: 'cloop', c12a: 'c12', c12b: 'c12' };
const TRANS = { c02: 'zoom', c03: 'varre', cloop: 'circulo', c04: 'encolhe', c05: 'circulo', c06: 'zoom', c07: 'encolhe',
  c08: 'zoom', c09: 'varre', c10: 'zoom', c11: 'circulo', c12: 'zoom' };

window.SCENES = [];
let acc = 0;
ORDEM.forEach(([id, d], i) => {
  const start = acc;
  acc += d;
  SCENES.push({ id, start, end: i === ORDEM.length - 1 ? acc : acc + T, slot: d, key: acc - 0.4 });
});
const S = Object.fromEntries(SCENES.map((s) => [s.id, s]));
S.cbolaA.key = S.cbolaA.start + 2.3;    // avião voando
S.cbolaB.key = S.cbolaB.start + 1.45;   // triângulo se dividindo
S.c12b.key = S.c12b.start + 1.2 + 0.03;   // quadro do clique: mãozinha no botão, Seguindo
window.VIDEO = { duration: acc, width: 540, height: 960 };

const SECOES = [];
SCENES.forEach((s) => {
  const id = SECAO_DE[s.id] || s.id;
  const ult = SECOES[SECOES.length - 1];
  if (ult && ult.id === id) { ult.end = s.end; ult.slot += s.slot; } else SECOES.push({ id, start: s.start, end: s.end, slot: s.slot });
});
const U = { bolaA: S.cpedido.slot, bolaB: S.cpedido.slot + S.cbolaA.slot, c12b: S.c12a.slot };
const CLIQUE = U.c12b + 1.2;            // clique do Seguir (tempo dentro do fechamento)
const SAI = 0.3;                         // a saída começa 0,3 s antes da próxima cena

// ---------- texto palavra por palavra: sobe um pouco, borrado pela velocidade, mola, assenta nítido ----------
document.querySelectorAll('[data-palavras]').forEach((el) => {
  const partes = [];
  el.childNodes.forEach((n) => {
    const cls = n.nodeType === 3 ? '' : n.className;
    n.textContent.split(/\s+/).filter(Boolean).forEach((w) => partes.push(`<span class="p ${cls}">${w}</span>`));
  });
  el.innerHTML = partes.join(' ');
});
function palavras(cena, lt, t0, passo = 0.08) {
  cena.querySelectorAll('.p').forEach((p, i) => chega(p, lt - (t0 + i * passo), { dy: 26, escala: 0.92, blurInicial: 7 }));
}
const $ = (s) => document.querySelector(s);
const cam = (el) => el.querySelector('.camera');
// movimento de "reenquadrar" (um elemento muda de lugar dentro da cena) com mola e blur pela velocidade
function move(el, d, de, para, extra = '') {
  const s = mola(d), s1 = mola(d - 1 / 60), v = s - s1;
  const y = lerp(de.y, para.y, s), sc = lerp(de.s, para.s, s);
  el.style.transform = `translateY(${y}px) scale(${sc})${extra}`;
  borra(el, 0, blurPorVelocidade(v * (para.y - de.y)));
}

// ---------- montagem ----------
const CODIGO = [
  '<span style="color:#A68BFF">cena</span>(<span style="color:#7ee0b5">"abertura"</span>)',
  '  .titulo(<span style="color:#7ee0b5">"não foi editado"</span>)',
  '  .cor(<span style="color:#ffcf6e">"#7B5CFF"</span>)',
  '  .entrada(<span style="color:#7ee0b5">"desfoque"</span>, <span style="color:#ffcf6e">0.6</span>)',
  '  .camera(<span style="color:#7ee0b5">"calma"</span>)',
];
const c02l = document.getElementById('c02-linhas');
c02l.innerHTML = CODIGO.map((l) => `<div class="ln">${l}</div>`).join('');
const c02ln = [...c02l.querySelectorAll('.ln')];

const bolinha = criarBolinha(document.getElementById('cloop-palco'), { palavra: 'MOTION', fonte: 112, topo: 600, escala: 1.5, voo: 0.6 });

const CTRL = [['velocidade', .62], ['desfoque', .38], ['brilho', .8]];
document.getElementById('c05-painel').innerHTML = CTRL.map(([n], i) => `
  <div style="margin-bottom:${i < 2 ? 34 : 0}px"><div style="display:flex;justify-content:space-between;opacity:.9"><span>${n}</span><span class="c05v" style="font-variant-numeric:tabular-nums"></span></div>
  <div style="position:relative;margin-top:14px;height:10px;border-radius:6px;background:rgba(255,255,255,.22)">
    <div class="c05f" style="position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:#fff"></div>
    <div class="c05b" style="position:absolute;top:-9px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#fff;box-shadow:0 6px 14px rgba(0,0,0,.25)"></div></div></div>`).join('');

const GRADE = ['#0c0b12', '#f3f2ee', '#15131f', '#7B5CFF', '#f3f2ee', '#0c0b12'];
document.getElementById('c06-grade').innerHTML = GRADE.map((c, i) => {
  const x = (i % 3) * 136, y = Math.floor(i / 3) * 216;
  const esc = c !== '#f3f2ee';
  return `<div class="mini" style="position:absolute;left:${x}px;top:${y}px;width:120px;height:200px;border-radius:16px;background:${c};
    box-shadow:0 16px 30px rgba(20,10,60,.2);overflow:hidden">
    <div style="position:absolute;left:18px;right:18px;top:62px;height:10px;border-radius:5px;background:${esc ? 'rgba(255,255,255,.75)' : '#14121c'}"></div>
    <div style="position:absolute;left:30px;right:30px;top:80px;height:10px;border-radius:5px;background:${c === '#7B5CFF' ? '#fff' : '#7B5CFF'}"></div>
    <div style="position:absolute;left:38px;top:112px;width:44px;height:44px;border-radius:12px;background:${c === '#7B5CFF' ? 'rgba(255,255,255,.35)' : 'linear-gradient(150deg,#A68BFF,#7B5CFF)'}"></div></div>`;
}).join('');

const tira = document.getElementById('c07-tira');
tira.innerHTML = Array.from({ length: 12 }, (_, i) => `<div style="position:absolute;left:${i * 170}px;top:0;width:150px;height:230px;border-radius:18px;
  background:${i % 2 ? '#1b1828' : '#211d33'};border:1px solid rgba(255,255,255,.1);overflow:hidden">
  <div style="position:absolute;left:50%;top:${60 + (i % 4) * 14}px;width:56px;height:56px;margin-left:-28px;border-radius:16px;
    background:linear-gradient(150deg,#A68BFF,#7B5CFF);transform:rotate(${i * 12}deg) scale(${0.7 + (i % 3) * 0.15})"></div>
</div>`).join('');

document.getElementById('c08-linha').innerHTML = `
  ${[0, 1, 2].map((r) => `<div style="position:relative;height:36px;margin-bottom:10px;border-radius:10px;background:#f0eef6">
    <svg class="kf-linha" width="100%" height="36" style="position:absolute;left:0;top:0;overflow:visible"><path d="M${49 + r * 22} 18 H${349 + r * 22}" stroke="${r === 1 ? 'var(--marca)' : '#b9b3d1'}" stroke-width="3" stroke-linecap="round" fill="none"/></svg>
    ${[0, 1, 2, 3].map((k) => `<div class="kf" style="position:absolute;top:9px;left:${40 + k * 100 + r * 22}px;width:18px;height:18px;background:${r === 1 && k === 2 ? 'var(--marca)' : '#c9c4dc'};transform:rotate(45deg);border-radius:3px"></div>`).join('')}</div>`).join('')}`;

const CORES = [['#E53935', '#FF7A6E', '#A61F1A'], ['#1E88E5', '#64B5F6', '#0D4E91'], ['#7B5CFF', '#A68BFF', '#4B2FD6'], ['#2EAD5B', '#6FDB95', '#1B7038'], ['#E8A317', '#FFD36B', '#A66F00']];
const GLIFOS = [
  '<path d="M4 10h16l-2 9H6z M8 10V7a4 4 0 018 0v3" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z" fill="#fff"/>',
  '<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#fff"/>',
  '<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z" fill="#fff"/>',
  '<path d="M7 3h10v5a5 5 0 01-10 0zM12 13v4M8 21h8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
];
document.getElementById('c10-leque').innerHTML = CORES.map((c, i) => `<div class="tile c10t" style="left:210px;top:110px;width:130px;height:130px;
  background:linear-gradient(150deg,${c[1]},${c[0]} 55%,${c[2]});box-shadow:inset 0 3px 2px rgba(255,255,255,.45),inset 0 -8px 16px rgba(0,0,0,.22),0 26px 44px ${c[2]}66">
  <svg viewBox="0 0 24 24">${GLIFOS[i]}</svg></div>`).join('');

const c04curva = document.querySelectorAll('.c04t')[2].querySelector('path');

// ---------- fundo vivo (limpo: só o brilho passeando devagar) ----------
function fundoVivo(el, tom, t, i) {
  const f = el.querySelector('.fundo');
  const x = 50 + 10 * Math.sin(t * 0.5 + i), y = 42 + 7 * Math.cos(t * 0.41 + i * 1.3);
  if (tom === 'escuro') f.style.background = `radial-gradient(62% 42% at ${x}% ${y}%, color-mix(in srgb,var(--marca) 34%,transparent), transparent 72%),var(--escuro)`;
  else if (tom === 'claro') f.style.background = `radial-gradient(70% 48% at ${x}% ${y}%, #ffffff, transparent 72%),var(--claro)`;
  else f.style.background = `radial-gradient(${70 + 8 * Math.sin(t * 0.6)}% 50% at ${x}% ${y - 2}%, var(--marca2), transparent 75%),var(--marca)`;
}
SECOES.forEach((s) => {
  const f = document.getElementById(s.id).querySelector('.fundo');
  s.tom = ['escuro', 'claro', 'marca'].find((c) => f.classList.contains(c));
});

// ---------- cenas (lt = tempo dentro do cenário) ----------
const RENDER = {
  c01(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 420 });
    palavras(el, lt, -0.16);
  },
  c02(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 500 });
    palavras(el, lt, 0.08);
    chega($('#c02-cod'), lt - 0.3, { dy: 320, escala: 0.88, depois: `rotateX(${6 + Math.sin(lt * 1.4) * 1.5}deg) rotateY(${-4 + lt * 2}deg)` });
    c02ln.forEach((l, i) => chega(l, lt - (0.5 + i * CASCATA), { dx: -90, escala: 1, blurInicial: 5 }));   // linhas em cascata (sem digitar)
  },
  c03(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 480 });
    palavras(el, lt, 0.08);
    chega($('#c03-input'), lt - 0.3, { dy: 220, escala: 0.9 });
    chega($('#c03-eu'), lt - 0.6, { dx: 340, escala: 0.8, rot: 6 });         // pop-elemento
    chega($('#c03-ia'), lt - 1.1, { dx: -340, escala: 0.8, rot: -6 });
    el.querySelectorAll('#c03-pts i').forEach((d, k) => (d.style.opacity = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(lt * 9 - k * 0.9))));
  },
  cloop(el, u, dur) {
    const c = cam(el);
    camera(c, 'calma', u / dur, { py: 560 });
    const z = mola(u - U.bolaB, 60, 12);                                       // cbolaB: câmera empurra para a bolinha
    c.style.transform += ` translateY(${-70 * z}px) scale(${1 + 0.14 * z})`;
    palavras(el, u, 0.08);
    chega($('#cloop-pedido'), u - 0.3, { dy: 320, escala: 0.85 });
    const topo = $('#cloop-topo');                                             // cbolaA: o pedido sobe para o topo
    move(topo, u - U.bolaA, { y: 230, s: 1.12 }, { y: 0, s: 1 });
    topo.style.opacity = 1;
    vai(topo, u - U.bolaB, { dy: -420 });                                      // cbolaB: o pedido voa para fora
    chega($('#cloop-palco'), u - U.bolaA, { dy: 340, escala: 0.85 });
    bolinha.desenhar(Math.max(0, u - U.bolaA - 0.15));
  },
  c04(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 480 });
    palavras(el, lt, 0.08);
    el.querySelectorAll('.c04t').forEach((t, i) => {                          // cascata: um empurrando o outro
      chega(t, lt - 0.3 - i * CASCATA, { dx: 460, escala: 0.7, rot: 14, depois: `translateY(${Math.sin(lt * 1.6 + i) * 5}px) rotate(${(i - 1) * 6}deg)` });
    });
    desenha(c04curva, outCubic(prog(lt, 0.55, 1.0)));                          // a curva do movimento se desenha
    chega($('#c04-leg'), lt - 0.65, { dy: 60, escala: 0.95 });
  },
  c05(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 480 });
    palavras(el, lt, 0.08);
    chega($('#c05-painel'), lt - 0.3, { dy: 320, escala: 0.85 });
    const fs = el.querySelectorAll('.c05f'), bs = el.querySelectorAll('.c05b'), vs = el.querySelectorAll('.c05v');
    const val = (t, i, v) => {
      const a = 0.5 + i * 0.12;
      return lerp(0.15, v, inOut(prog(t, a, a + 0.45))) + 0.03 * Math.sin(t * 2.4 + i) * prog(t, a + 0.45, a + 0.9);
    };
    CTRL.forEach(([, v], i) => {
      const x = val(lt, i, v);
      fs[i].style.width = x * 100 + '%'; bs[i].style.left = x * 100 + '%';
      vs[i].textContent = Math.round(val(q60(lt), i, v) * 100);
    });
  },
  c06(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 520 });
    palavras(el, lt, 0.08);
    el.querySelectorAll('.mini').forEach((m, i) => chega(m, lt - 0.3 - i * CASCATA, { dy: 300, escala: 0.8, rot: (i % 3 - 1) * 8 }));
    chega($('#c06-ok'), lt - 1.0, { escala: 0, rot: -120, rigidez: 220, amortecimento: 13 });   // ding
  },
  c07(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 500 });
    palavras(el, lt, 0.08);
    const x = (t) => -360 * t + 760 * Math.exp(-t * 5);                       // chega rápido da direita e segue andando
    const v = (x(lt) - x(lt - 1 / 60));
    tira.style.transform = `translateX(${x(lt)}px)`;
    tira.style.opacity = clamp(lt / 0.2);
    borra(tira, blurPorVelocidade(v), 0);
    chega($('#c07-cont'), lt - 0.35, { dy: 140, escala: 0.85 });
    $('#c07-n').textContent = Math.round(900 * outCubic(prog(q60(lt), 0.35, dur - 0.2)));
  },
  c08(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 480 });
    palavras(el, lt, 0.08);
    chega($('#c08-linha'), lt - 0.3, { dy: 320, escala: 0.85 });
    el.querySelectorAll('.kf-linha path').forEach((p, i) => desenha(p, outCubic(prog(lt, 0.55 + i * CASCATA, 1.0 + i * CASCATA))));
    el.querySelectorAll('.kf').forEach((k, i) => (k.style.translate = `${Math.sin(lt * 2.2 + i * 0.8) * 5}px 0`));
  },
  c09(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 470 });
    palavras(el, lt, 0.08);
    chega($('#c09-card'), lt - 0.3, { dy: 300, escala: 0.85 });
    const p = (t) => inOut(prog(t, 0.45, 1.45));
    $('#c09-barra').style.width = p(lt) * 100 + '%';
    $('#c09-pct').textContent = Math.round(p(q60(lt)) * 100) + '%';
  },
  c10(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 500 });
    palavras(el, lt, 0.08);
    const ordem = [2, 1, 3, 0, 4];                                             // do meio para fora, em cascata
    el.querySelectorAll('.c10t').forEach((t, i) => {
      const k = i - 2, d = lt - 0.3 - ordem.indexOf(i) * CASCATA;
      const a = mola(d - 0.1);
      chega(t, d, { dy: 420, escala: 0.6, depois: `translateX(${k * 104 * a}px) translateY(${Math.abs(k) * 26 * a + Math.sin(lt * 1.5 + i) * 5}px) rotate(${k * 9 * a}deg)` });
      t.style.zIndex = 10 - Math.abs(k);
    });
  },
  c11(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 420 });
    palavras(el, lt, 0.45);
    chega($('#c11-estrela'), lt - 0.3, { escala: 0, rot: -150, rigidez: 200, amortecimento: 12, depois: `rotate(${lt * 30}deg)` });   // chime
  },
  c12(el, u, dur) {
    camera(cam(el), 'calma', u / dur, { py: 420 });
    palavras(el, u, 0.08);
    move($('#c12-titulo'), u - U.c12b, { y: 150, s: 1.14 }, { y: 0, s: 1 });  // a frase sobe e abre espaço para o card
    chega($('#c12-perfil'), u - U.c12b - 0.3, { dy: 320, escala: 0.85 });     // pop-pilula
    const bt = $('#c12-seguir');
    const aperta = u >= CLIQUE - 0.05 && u <= CLIQUE + 0.15 ? Math.sin(prog(u, CLIQUE - 0.05, CLIQUE + 0.15) * Math.PI) : 0;
    bt.style.transform = `scale(${1 - 0.1 * aperta})`;
    // mãozinha oficial: chega deslizando borrada, assenta na ponta do botão, clica e voa para fora
    const mao = $('#c12-mao');
    mao.style.left = 392 - 27 + 'px'; mao.style.top = 561 - 2 + 'px';
    mao.style.display = u > CLIQUE - 0.5 && u < CLIQUE + 0.75 ? '' : 'none';
    chega(mao, u - (CLIQUE - 0.45), { dx: 170, dy: 340, escala: 1.1, depois: `scale(${1 - 0.1 * aperta})` });
    vai(mao, u - (CLIQUE + 0.3), { dx: 200, dy: 380 });
    const seg = q60(u) >= CLIQUE;                                               // Seguir → Seguindo no quadro do clique
    bt.textContent = seg ? 'Seguindo' : 'Seguir';
    bt.style.background = seg ? 'rgba(255,255,255,.16)' : 'var(--marca)';
  },
};
// o que sai de cada cena: acelera borrando e voa para fora (em cascata de 40 ms)
const SAIDAS = {
  c01: [['.titulo', 0, -380]], c02: [['.titulo', 0, -380], ['#c02-cod', 0, 520]],
  c03: [['.titulo', 0, -380], ['#c03-eu', 480, 0], ['#c03-ia', -480, 0], ['#c03-input', 0, 400]],
  cloop: [['#cloop-palco', 0, 520]], c04: [['.titulo', 0, -380], ['.c04t', -620, 0], ['#c04-leg', -620, 0]],
  c05: [['.titulo', 0, -380], ['#c05-painel', 0, 520]], c06: [['.titulo', 0, -380], ['.mini', 0, 560], ['#c06-ok', 0, 560]],
  c07: [['.titulo', 0, -380], ['#c07-cont', 0, 420]], c08: [['.titulo', 0, -380], ['#c08-linha', 0, 520]],
  c09: [['.titulo', 0, -380], ['#c09-card', 0, 520]], c10: [['.titulo', 0, -380], ['.c10t', 0, 620]],
  c11: [['#c11-estrela', 0, -520], ['.titulo', 0, -420]],
};
function saidas(el, id, lt, slot) {
  const lista = SAIDAS[id];
  if (!lista) return;
  let k = 0;
  lista.forEach(([sel, dx, dy]) => el.querySelectorAll(sel).forEach((e) => vai(e, lt - (slot - SAI) - 0.04 * k++, { dx, dy })));
}

// ---------- transições de fundo (meio segundo, sem corte seco) ----------
const camada = document.getElementById('trans');
function limpa(el) { el.style.clipPath = 'none'; el.style.opacity = 1; el.style.transform = 'none'; el.style.filter = 'none'; }
function entrada(el, id, lt) {
  const tipo = TRANS[id];
  if (!tipo || lt >= T) return;
  const u = prog(lt, 0, T), e = inOutSine(u);
  if (tipo === 'circulo') {
    el.style.clipPath = `circle(${lerp(0, 76, e)}% at 50% 52%)`;
  } else if (tipo === 'zoom') {
    const k = outCubic(u);
    el.style.opacity = inOutSine(clamp(u * 3.2));
    el.style.transform = `scale(${lerp(1.12, 1, k)})`;
    el.style.filter = k < 0.98 ? `blur(${(1 - k) * 12}px)` : 'none';
  } else if (tipo === 'varre') {
    const a = inOutSine(prog(u, 0, 0.55)), b = inOutSine(prog(u, 0.45, 1));
    camada.style.display = 'block';
    camada.style.background = 'linear-gradient(90deg,var(--marca-esc),var(--marca) 60%,var(--marca2))';
    camada.style.clipPath = `inset(0 ${lerp(100, 0, a)}% 0 ${lerp(0, 100, b)}%)`;
    el.style.clipPath = `inset(0 ${lerp(100, 0, b)}% 0 0)`;
  } else if (tipo === 'encolhe') {
    const a = inOutSine(prog(u, 0, 0.55)), b = inOutSine(prog(u, 0.55, 1));
    camada.style.display = 'block';
    camada.style.background = 'radial-gradient(circle at 50% 50%,var(--marca2),var(--marca) 60%)';
    const r = u < 0.55 ? lerp(0, 76, a) : lerp(76, 0, b);
    camada.style.clipPath = `circle(${r}% at 50% 52%)`;
    camada.style.opacity = u < 0.55 ? 1 : 1 - prog(u, 0.8, 1);
    el.style.opacity = u < 0.55 ? 0 : 1;
  }
}
function saida(el, ltProx) {
  if (ltProx < 0 || ltProx >= T) return;
  const k = inOut(prog(ltProx, 0, T));
  el.style.transform = `scale(${1 + 0.18 * k})`;
  el.style.filter = `blur(${k * 10}px)`;
}
// câmera passeando em 3D: push-in (calma) + deslocamento lateral + giro leve
function passeio(el, i, x) {
  const c = cam(el), sgn = i % 2 ? 1 : -1, w = inOutSine(x);
  c.style.transform += ` translateX(${sgn * lerp(-12, 12, w)}px) rotateY(${sgn * lerp(-4, 4, w)}deg) rotateX(${lerp(3, -2, w)}deg)`;
}
// respiração contínua (±0,6%) e deriva de parallax (±6 px)
function vivos(el, t) {
  el.querySelectorAll('.vivo, [data-vivo]').forEach((v, k) => {
    v.style.scale = `${respira(t, k * 1.3)}`;
    v.style.translate = `0 ${6 * Math.sin(t * 0.8 + k * 1.7)}px`;
  });
}

window.setTime = function (t) {
  camada.style.display = 'none'; camada.style.opacity = 1;
  SECOES.forEach((s, i) => {
    const el = document.getElementById(s.id);
    const vis = t >= s.start && (t < s.end || (i === SECOES.length - 1 && t <= s.end));
    el.style.display = vis ? 'block' : 'none';
    el.style.zIndex = i + 1;
    if (!vis) return;
    const lt = t - s.start, dur = s.end - s.start;
    limpa(el);
    fundoVivo(el, s.tom, t, i);
    RENDER[s.id](el, lt, dur);
    if (i < SECOES.length - 1) saidas(el, s.id, lt, s.slot);
    passeio(el, i, lt / dur);
    vivos(el, t);
    entrada(el, s.id, lt);
    const prox = SECOES[i + 1];
    if (prox && TRANS[prox.id] === 'zoom') saida(el, t - prox.start);
  });
};
window.setTime(0);
