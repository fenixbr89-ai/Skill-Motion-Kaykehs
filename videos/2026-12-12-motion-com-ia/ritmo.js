// Vídeo roxo, acabamento no estilo do Jean. SEM música (decisão do Kayke): o ritmo vem das cenas curtas e do movimento.
// Grade interna de tempo: BAT = 0,625 s, CT = 0,3125 s. Trocas de cena e entradas caem nela, o que deixa o corte regular.
// Contrato: window.VIDEO, window.SCENES, window.setTime(t) (scripts/render.mjs e keyframes.mjs).
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const inOutSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
const lerp = (a, b, x) => a + (b - a) * x;
const q30 = (x) => Math.ceil(x * 30 - 1e-6) / 30;   // número só muda entre os subquadros do render (sem dígito fantasma)

function spring(t, z = 0.8, w = 9) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}
// mola com passada (~20%): passa do ponto e volta, igual ao pop do Jean
const pop = (t, z = 0.45, w = 15) => spring(t, z, w);

// ---------- grade musical ----------
const BAT = 0.625;            // passo da grade de tempo
const CT = BAT / 2;           // contratempo
const T = BAT;                // transição = 1 batida
// [cena, duração na tela em batidas]. Nenhuma cena passa de 3 s (4,5 batidas = 2,81 s).
const ORDEM = [['c01', 3], ['c02', 3], ['c03', 4], ['cpedido', 3], ['cbolaA', 4], ['cbolaB', 4], ['c04', 3], ['c05', 3],
  ['c06', 3], ['c07', 3], ['c08', 3], ['c09', 3], ['c10', 3], ['c11', 4], ['c12a', 3], ['c12b', 4.5]];
// cenas que dividem o mesmo cenário (troca de enquadramento + elemento novo, sem corte)
const SECAO_DE = { cpedido: 'cloop', cbolaA: 'cloop', cbolaB: 'cloop', c12a: 'c12', c12b: 'c12' };
// transição de entrada de cada cenário (sempre começa na batida e dura 1 batida)
const TRANS = { c02: 'zoom', c03: 'varre', cloop: 'circulo', c04: 'encolhe', c05: 'circulo', c06: 'zoom', c07: 'encolhe',
  c08: 'zoom', c09: 'varre', c10: 'zoom', c11: 'circulo', c12: 'zoom' };

window.SCENES = [];
let acc = 0;
ORDEM.forEach(([id, b], i) => {
  const start = acc, slot = b * BAT;
  acc += slot;
  const fim = i === ORDEM.length - 1 ? acc : acc + T;          // fica na tela até a próxima terminar de entrar
  SCENES.push({ id, start, end: fim, slot, key: acc - 0.05 });
});
const S = Object.fromEntries(SCENES.map((s) => [s.id, s]));
S.cbolaA.key = S.cbolaA.start + 1.7;     // avião voando
S.cbolaB.key = S.cbolaB.start + 1.45;    // triângulo se dividindo
S.c12b.key = S.c12b.end - 0.1;
window.VIDEO = { duration: acc, width: 540, height: 960 };

// cenários (seções do HTML): juntam as cenas que dividem o mesmo cenário
const SECOES = [];
SCENES.forEach((s) => {
  const id = SECAO_DE[s.id] || s.id;
  const ult = SECOES[SECOES.length - 1];
  if (ult && ult.id === id) ult.end = s.end;
  else SECOES.push({ id, start: s.start, end: s.end });
});
// tempos dentro do cenário
const U = {
  bolaA: S.cbolaA.start - S.cpedido.start, bolaB: S.cbolaB.start - S.cpedido.start,
  c12b: S.c12b.start - S.c12a.start,
};
const CLIQUE = U.c12b + 2 * BAT;          // clique do Seguir: 2 passos depois do card começar a entrar
window.MARCAS = { clique: S.c12a.start + CLIQUE };

// ---------- texto palavra por palavra (sai de desfoque leve e rápido, com pop; destaque só pela cor) ----------
document.querySelectorAll('[data-palavras]').forEach((el) => {
  const partes = [];
  el.childNodes.forEach((n) => {
    const cls = n.nodeType === 3 ? '' : n.className;
    n.textContent.split(/\s+/).filter(Boolean).forEach((w) => partes.push(`<span class="p ${cls}">${w}</span>`));
  });
  el.innerHTML = partes.join(' ');
});
function palavras(cena, lt, t0, passo = BAT / 4) {      // uma palavra a cada semicolcheia
  cena.querySelectorAll('.p').forEach((p, i) => {
    const d = lt - (t0 + i * passo);
    const a = outExpo(prog(d, 0, 0.2));
    p.style.opacity = clamp(a * 1.4);
    p.style.filter = a < 0.98 ? `blur(${(1 - a) * 8}px)` : 'none';
    p.style.transform = `scale(${lerp(0.8, 1, pop(d))})`;            // no lugar, com mola
  });
}
// entrada com mola: sobe um pouco, passa do tamanho e volta
const entra = (el, s, dy = 30, sc = 0.7) => {
  el.style.opacity = clamp(s * 2.2);
  el.style.transform = `translateY(${(1 - s) * dy}px) scale(${lerp(sc, 1, s)})`;
  el.style.filter = s > 0 && s < 0.9 ? `blur(${(1 - s / 0.9) * 6}px)` : 'none';
};

// ---------- montagem ----------
const CODIGO = [
  '<span style="color:#A68BFF">cena</span>(<span style="color:#7ee0b5">"abertura"</span>)',
  '  .titulo(<span style="color:#7ee0b5">"não foi editado"</span>)',
  '  .cor(<span style="color:#ffcf6e">"#7B5CFF"</span>)',
  '  .entrada(<span style="color:#7ee0b5">"desfoque"</span>, <span style="color:#ffcf6e">0.6</span>)',
  '  .camera(<span style="color:#7ee0b5">"calma"</span>)',
];
const c02l = document.getElementById('c02-linhas');
c02l.innerHTML = CODIGO.map((l, i) => `<div class="ln" style="transform-origin:0 50%"><span style="color:#55506e;display:inline-block;width:30px">${i + 1}</span>${l}</div>`).join('');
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
  <div style="position:absolute;left:18px;bottom:16px;font:600 14px Inter;color:rgba(255,255,255,.45)">${String(400 + i * 4)}</div></div>`).join('');

document.getElementById('c08-linha').innerHTML = `
  <div style="font:700 16px Inter;color:#8a86a0;letter-spacing:.06em;margin-bottom:16px">LINHA DO TEMPO</div>
  ${[0, 1, 2].map((r) => `<div style="position:relative;height:36px;margin-bottom:8px;border-radius:10px;background:#f0eef6">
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

// ---------- camada de fundo densa (interface de verdade nas bordas, parallax próprio) ----------
const ROTULOS = {
  c01: ['▶ play', 'sem edição', 'render.mjs', '00:00'], c02: ['video.html', 'salvo', 'cena 01', 'linha 5'],
  c03: ['prompt', 'IA', 'enviado', '13 cenas'], cloop: ['bolinha.js', 'ciclo 6 s', 'loop', 'avião'],
  c04: ['#7B5CFF', 'Inter 800', 'mola', 'desfoque'], c05: ['ajuste', 'easing', 'mola 0.45', 'tempo'],
  c06: ['tela 01', 'aprovado', 'prancha', 'tela 06'], c07: ['30 fps', 'quadro 412', '1080×1920', 'render'],
  c08: ['código', 'tempo', 'sem keyframe', 'linha'], c09: ['mp4', 'CRF 18', '00:33', 'pronto'],
  c10: ['marca A', 'paleta', 'marca B', 'logo'], c11: ['motion', 'IA', 'marca', 'loop'], c12: ['perfil', 'seguir', 'motion com IA', 'novo post'],
};
function decoHTML(tom, rot, espelho) {
  const esc = tom !== 'claro';
  const card = esc ? 'background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14)' : 'background:#fff;box-shadow:0 14px 30px rgba(30,15,90,.12)';
  const txt = esc ? 'rgba(255,255,255,.72)' : '#6b6780';
  const barra = esc ? 'rgba(255,255,255,.22)' : '#e6e3ef';
  const chip = (l) => `<div style="display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:20px;${card};font:600 15px Inter;color:${txt};white-space:nowrap">
    <i style="width:8px;height:8px;border-radius:50%;background:${tom === 'marca' ? '#fff' : 'var(--marca)'}"></i>${l}</div>`;
  const janela = (l) => `<div style="width:150px;height:104px;border-radius:16px;${card};padding:12px 14px">
    <div style="display:flex;gap:5px;margin-bottom:12px"><i style="width:7px;height:7px;border-radius:50%;background:#ff6159"></i><i style="width:7px;height:7px;border-radius:50%;background:#ffbd2e"></i><i style="width:7px;height:7px;border-radius:50%;background:#28c941"></i>
    <span style="margin-left:6px;font:600 11px Inter;color:${txt};opacity:.8">${l}</span></div>
    <div style="height:7px;width:84%;border-radius:4px;background:${barra};margin-bottom:8px"></div>
    <div style="height:7px;width:58%;border-radius:4px;background:${tom === 'marca' ? 'rgba(255,255,255,.6)' : 'var(--marca)'};margin-bottom:8px"></div>
    <div style="height:7px;width:70%;border-radius:4px;background:${barra}"></div></div>`;
  const kf = () => `<div style="width:190px;height:34px;border-radius:10px;${card};position:relative">
    <div style="position:absolute;left:12px;right:12px;top:16px;height:2px;background:${barra}"></div>
    ${[0, 1, 2, 3].map((k) => `<i style="position:absolute;top:11px;left:${22 + k * 44}px;width:12px;height:12px;border-radius:2px;transform:rotate(45deg);background:${k === 2 ? (tom === 'marca' ? '#fff' : 'var(--marca)') : barra}"></i>`).join('')}</div>`;
  const slider = () => `<div style="width:170px;height:44px;border-radius:14px;${card};position:relative">
    <div style="position:absolute;left:16px;right:16px;top:20px;height:5px;border-radius:3px;background:${barra}"></div>
    <div class="dk-fill" style="position:absolute;left:16px;top:20px;height:5px;width:60px;border-radius:3px;background:${tom === 'marca' ? '#fff' : 'var(--marca)'}"></div></div>`;
  const onda = () => `<div style="width:176px;height:58px;border-radius:14px;${card};display:flex;align-items:center;gap:5px;padding:0 14px">
    ${Array.from({ length: 16 }, () => `<i class="dk-onda" style="flex:1;height:10px;border-radius:2px;background:${tom === 'marca' ? '#fff' : 'var(--marca2)'}"></i>`).join('')}</div>`;
  // [x, y, profundidade, item] em coordenadas da tela 540x960: faixas de cima e de baixo (fora do conteúdo) + bordas
  const itens = [
    [26, 34, 1, chip(rot[0])], [318, 58, 0.5, janela(rot[1])], [-48, 330, 0.5, kf()], [452, 450, 0.5, janela(rot[2])],
    [30, 742, 1, onda()], [300, 790, 0.5, slider()], [110, 868, 1, chip(rot[3])], [380, 880, 1, chip(rot[2])],
  ];
  return `<div class="grade-pts" style="background-image:radial-gradient(${esc ? 'rgba(255,255,255,.10)' : 'rgba(40,20,120,.09)'} 1.4px,transparent 1.6px)"></div>` +
    itens.map(([x, y, prof, h]) => `<div class="it" data-prof="${prof}" style="${espelho ? 'right' : 'left'}:${x}px;top:${y}px;
      ${prof < 1 ? 'filter:blur(1.6px);opacity:.55' : 'opacity:.92'}">${h}</div>`).join('');
}
SECOES.forEach((sec, i) => {
  const el = document.getElementById(sec.id);
  const f = el.querySelector('.fundo');
  const tom = ['escuro', 'claro', 'marca'].find((c) => f.classList.contains(c));
  const d = document.createElement('div');
  d.className = 'deco';
  d.setAttribute('data-fora-da-area', '');
  d.innerHTML = decoHTML(tom, ROTULOS[sec.id], i % 2 === 1);
  f.after(d);
  sec.tom = tom;
});
function decoVivo(el, t, w, i) {
  const d = el.querySelector('.deco');
  const dir = i % 2 ? 1 : -1;
  d.querySelector('.grade-pts').style.transform = `translate(${dir * lerp(-10, 10, w) * 0.4}px,${lerp(8, -8, w) * 0.4}px)`;
  d.querySelectorAll('.it').forEach((it, k) => {
    const p = Number(it.dataset.prof);
    it.style.transform = `translate(${dir * lerp(16, -16, w) * p}px,${lerp(10, -10, w) * p + Math.sin(t * 1.3 + k * 1.9) * 4}px)`;
  });
  // ondinha de áudio pulsando no passo da grade
  const fase = (t % BAT) / BAT, env = fase < 0.06 ? fase / 0.06 : Math.exp(-(fase - 0.06) * 3.2);
  d.querySelectorAll('.dk-onda').forEach((b, k) => {
    b.style.height = `${6 + 30 * (0.35 + 0.65 * env) * (0.55 + 0.45 * Math.sin(k * 1.7 + t * 2.1))}px`;
  });
  d.querySelectorAll('.dk-fill').forEach((b) => (b.style.width = `${60 + 50 * (0.5 + 0.5 * Math.sin(t * 1.1))}px`));
}
// fundo vivo: o brilho passeia devagar o tempo todo
function fundoVivo(el, tom, t, i) {
  const f = el.querySelector('.fundo');
  const x = 50 + 10 * Math.sin(t * 0.5 + i), y = 42 + 7 * Math.cos(t * 0.41 + i * 1.3);
  const x2 = 100 - x, y2 = 92 - y * 0.5;
  if (tom === 'escuro') f.style.background = `radial-gradient(62% 42% at ${x}% ${y}%, color-mix(in srgb,var(--marca) 34%,transparent), transparent 72%),
    radial-gradient(45% 30% at ${x2}% ${y2}%, color-mix(in srgb,var(--marca-esc) 26%,transparent), transparent 70%),var(--escuro)`;
  else if (tom === 'claro') f.style.background = `radial-gradient(70% 48% at ${x}% ${y}%, #ffffff, transparent 72%),
    radial-gradient(50% 32% at ${x2}% ${y2}%, color-mix(in srgb,var(--marca2) 16%,transparent), transparent 70%),var(--claro)`;
  else f.style.background = `radial-gradient(${70 + 8 * Math.sin(t * 0.6)}% 50% at ${x}% ${y - 2}%, var(--marca2), transparent 75%),
    radial-gradient(45% 32% at ${x2}% ${y2}%, var(--marca-esc), transparent 72%),var(--marca)`;
}

// ---------- cenas (lt = tempo dentro do cenário, dur = tempo total dele na tela) ----------
const $ = (s) => document.querySelector(s);
const cam = (el) => el.querySelector('.camera');
const RENDER = {
  c01(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 420 });
    palavras(el, lt, -5 * BAT / 4);                                 // o gancho inteiro já está nítido no primeiro quadro
    el.querySelectorAll('.desf').forEach((d, i) => (d.style.translate = `0 ${Math.sin(lt * 1.6 + i * 2) * 12}px`));
  },
  c02(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 500 });
    palavras(el, lt, CT);
    const s = pop(lt - BAT, 0.5, 13), cod = $('#c02-cod');
    cod.style.opacity = clamp(s * 2.2);
    cod.style.transform = `translateY(${(1 - s) * 90}px) scale(${lerp(0.85, 1, s)}) rotateX(${lerp(18, 6, clamp(s)) + Math.sin(lt * 1.4) * 1.5}deg) rotateY(${-4 + lt * 2}deg)`;
    c02ln.forEach((l, i) => {                                         // linhas em cascata saindo do desfoque (sem digitar)
      const d = lt - (BAT + CT + i * 0.07);
      const a = outExpo(prog(d, 0, 0.2));
      l.style.opacity = clamp(a * 1.4);
      l.style.filter = a < 0.98 ? `blur(${(1 - a) * 8}px)` : 'none';
      l.style.transform = `scale(${lerp(0.9, 1, pop(d))})`;
    });
  },
  c03(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 480 });
    palavras(el, lt, CT);
    entra($('#c03-input'), pop(lt - CT), 24, 0.85);
    entra($('#c03-eu'), pop(lt - BAT), 30, 0.6);                    // pop-elemento
    entra($('#c03-ia'), pop(lt - 2 * BAT), 30, 0.6);
    el.querySelectorAll('#c03-pts i').forEach((d, k) => (d.style.opacity = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin((lt / BAT) * Math.PI * 2 - k * 0.9))));
  },
  cloop(el, u, dur) {
    const c = cam(el);
    camera(c, 'calma', u / dur, { py: 560 });
    const z = spring(u - U.bolaB, 0.7, 7);                            // cena cbolaB: a câmera empurra para a bolinha
    c.style.transform += ` translateY(${-70 * z}px) scale(${1 + 0.14 * z})`;
    palavras(el, u, CT);
    entra($('#cloop-pedido'), pop(u - BAT), 30, 0.6);
    // cbolaA: o pedido sobe para o topo e a bolinha entra
    const r = pop(u - U.bolaA, 0.55, 12), sai = outExpo(prog(u, U.bolaB, U.bolaB + 0.35));
    const topo = $('#cloop-topo');
    topo.style.transform = `translateY(${lerp(230, 0, r) - 40 * sai}px) scale(${lerp(1.12, 1, r)})`;
    topo.style.opacity = 1 - sai;
    topo.style.filter = sai > 0.02 ? `blur(${sai * 8}px)` : 'none';
    const pa = pop(u - U.bolaA, 0.55, 12), palco = $('#cloop-palco');
    palco.style.opacity = clamp(pa * 2);
    palco.style.transform = `translateY(${(1 - pa) * 60}px) scale(${lerp(0.85, 1, pa)})`;
    bolinha.desenhar(Math.max(0, u - U.bolaA - 0.2));                // o pouso do triângulo cai na batida
    entra($('#cloop-chip'), pop(u - U.bolaB), 24, 0.6);              // elemento novo no meio
  },
  c04(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 480 });
    palavras(el, lt, CT);
    el.querySelectorAll('.c04t').forEach((t, i) => {                 // cascata de 70 ms, o primeiro na batida
      const s = pop(lt - BAT - i * 0.07);
      t.style.opacity = clamp(s * 2.2);
      t.style.transform = `translateY(${(1 - s) * 70 + Math.sin(lt * 1.6 + i) * 5}px) rotate(${(i - 1) * 6 * s}deg) scale(${lerp(0.5, 1, s)})`;
    });
    entra($('#c04-leg'), pop(lt - BAT - CT), 16, 0.9);
  },
  c05(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 480 });
    palavras(el, lt, CT);
    entra($('#c05-painel'), pop(lt - BAT, 0.5, 12), 50, 0.75);
    const fs = el.querySelectorAll('.c05f'), bs = el.querySelectorAll('.c05b'), vs = el.querySelectorAll('.c05v');
    const val = (t, i, v) => {
      const a = BAT + CT + i * BAT / 4;                                 // um controle por semicolcheia
      return lerp(0.15, v, inOut(prog(t, a, a + 0.4))) + 0.03 * Math.sin(t * 2.4 + i) * prog(t, a + 0.4, a + 0.9);   // continua mexendo
    };
    CTRL.forEach(([, v], i) => {
      const x = val(lt, i, v);
      fs[i].style.width = x * 100 + '%'; bs[i].style.left = x * 100 + '%';
      vs[i].textContent = Math.round(val(q30(lt), i, v) * 100);
    });
  },
  c06(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 520 });
    palavras(el, lt, CT);
    el.querySelectorAll('.mini').forEach((m, i) => entra(m, pop(lt - BAT - i * 0.07), 40, 0.6));
    const k = pop(lt - 2 * BAT - CT, 0.4, 14);                       // ding
    $('#c06-ok').style.opacity = clamp(k * 3);
    $('#c06-ok').style.transform = `scale(${k})`;
  },
  c07(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 500 });
    palavras(el, lt, CT);
    tira.style.transform = `translateX(${lerp(60, -760, prog(lt, 0, dur))}px)`;
    tira.style.opacity = clamp(pop(lt - BAT) * 2);
    entra($('#c07-cont'), pop(lt - BAT), 20, 0.8);
    $('#c07-n').textContent = Math.round(900 * outCubic(prog(q30(lt), BAT, dur - 0.2)));
  },
  c08(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 480 });
    palavras(el, lt, CT);
    const ln = $('#c08-linha');
    entra(ln, pop(lt - BAT, 0.5, 12), 50, 0.8);
    el.querySelectorAll('.kf').forEach((k, i) => (k.style.translate = `${Math.sin(lt * 2.2 + i * 0.8) * 6}px 0`));
    const sai = inOut(prog(lt, 2 * BAT + CT, 3 * BAT + CT));         // "nada de arrastar": a linha do tempo desfoca
    if (sai > 0) { ln.style.filter = `blur(${sai * 10}px)`; ln.style.opacity = 1 - sai * 0.85; }
  },
  c09(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 470 });
    palavras(el, lt, CT);
    entra($('#c09-card'), pop(lt - BAT), 40, 0.75);
    const p = inOut(prog(lt, BAT + CT, dur - 0.15));
    $('#c09-barra').style.width = p * 100 + '%';
    $('#c09-pct').textContent = Math.round(inOut(prog(q30(lt), BAT + CT, dur - 0.15)) * 100) + '%';
  },
  c10(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 500 });
    palavras(el, lt, CT);
    const a = pop(lt - BAT, 0.5, 11);
    el.querySelectorAll('.c10t').forEach((t, i) => {
      const k = i - 2;
      t.style.opacity = clamp(a * 3);
      t.style.transform = `translateX(${k * 104 * a}px) translateY(${Math.abs(k) * 26 * a + Math.sin(lt * 1.5 + i) * 5}px) rotate(${k * 9 * a}deg) translateZ(${(2 - Math.abs(k)) * 30}px) scale(${lerp(0.6, 1, a)})`;
      t.style.zIndex = 10 - Math.abs(k);
    });
  },
  c11(el, lt, dur) {
    camera(cam(el), 'calma', lt / dur, { py: 420 });
    palavras(el, lt, BAT);
    const s = pop(lt - CT, 0.4, 12);                                 // chime
    $('#c11-estrela').style.transform = `scale(${s * (1 + 0.06 * Math.sin(lt * 2.5))}) rotate(${lerp(-90, 0, s) + lt * 24}deg)`;
  },
  c12(el, u, dur) {
    camera(cam(el), 'calma', u / dur, { py: 420 });
    palavras(el, u, CT);
    // c12a: frase grande no meio; c12b: ela sobe e o card do perfil entra
    const r = pop(u - U.c12b, 0.55, 12);
    $('#c12-titulo').style.transform = `translateY(${lerp(150, 0, r)}px) scale(${lerp(1.14, 1, r)})`;
    entra($('#c12-perfil'), pop(u - U.c12b - CT), 40, 0.7);           // pop-pilula
    const bt = $('#c12-seguir');
    const aperta = u >= CLIQUE - 0.06 && u <= CLIQUE + 0.18 ? Math.sin(prog(u, CLIQUE - 0.06, CLIQUE + 0.18) * Math.PI) : 0;
    bt.style.transform = `scale(${1 - 0.1 * aperta})`;
    const mao = $('#c12-mao');
    const ida = outExpo(prog(u, CLIQUE - 0.55, CLIQUE - 0.2)), volta = inOut(prog(u, CLIQUE + 0.45, CLIQUE + 0.85));
    const ax = 392, ay = 561;                                          // ponta do dedo no centro do botão
    const x = lerp(lerp(520, ax, ida), 560, volta), y = lerp(lerp(860, ay, outCubic(ida)), 900, volta);
    mao.style.display = u > CLIQUE - 0.55 && volta < 1 ? '' : 'none';
    mao.style.opacity = clamp(ida * 3) * (1 - volta);
    mao.style.transform = `translate(${x - 30}px,${y - 4}px) scale(${1 - 0.1 * aperta})`;
    const seg = q30(u) >= CLIQUE;                                      // Seguir → Seguindo no quadro do clique
    bt.textContent = seg ? 'Seguindo' : 'Seguir';
    bt.style.background = seg ? 'rgba(255,255,255,.16)' : 'var(--marca)';
  },
};

// ---------- transições (começam na batida, duram 1 batida, sem corte seco) ----------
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
// câmera passeando em 3D o tempo todo: push-in (calma) + deslocamento lateral + giro leve
function passeio(el, i, x) {
  const c = cam(el), sgn = i % 2 ? 1 : -1, w = inOutSine(x);
  c.style.transform += ` translateX(${sgn * lerp(-12, 12, w)}px) rotateY(${sgn * lerp(-4, 4, w)}deg) rotateX(${lerp(3, -2, w)}deg)`;
}
// respiração dos elementos principais (escala e flutuação contínuas, no tempo do compasso)
function respira(el, t) {
  el.querySelectorAll('.vivo, [data-vivo]').forEach((v, k) => {
    v.style.scale = `${1 + 0.012 * Math.sin((t / (4 * BAT)) * Math.PI * 2 + k * 1.3)}`;
    v.style.translate = `0 ${3.5 * Math.sin((t / (8 * BAT)) * Math.PI * 2 + k * 1.7)}px`;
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
    decoVivo(el, t, lt / dur, i);
    RENDER[s.id](el, lt, dur);
    passeio(el, i, lt / dur);
    respira(el, t);
    entrada(el, s.id, lt);
    const prox = SECOES[i + 1];
    if (prox && TRANS[prox.id] === 'zoom') saida(el, t - prox.start);
  });
};
window.setTime(0);
