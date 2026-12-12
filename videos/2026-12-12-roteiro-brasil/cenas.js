// Vídeo 2 — "Roteiro de viagem pelo Brasil montado no Claude". Cenas:
//  s01 gancho  "Loucura no Claude."
//  s02 menu    "Para onde agora?" — menu limpo; a mãozinha clica em "Roteiro"
//  s03 cards   Lençóis Maranhenses, Jalapão, Chapada dos Veadeiros, Fernando de Noronha em cascata (70 ms);
//              linha pontilhada se desenha ligando os cards; câmera passa em 3D leve, sem tremor
//  s04 rota    rota completa + "Planeje sua próxima viagem."
//  s05 virada  "Isso tudo foi escrito, não editado."
//  s06 fecho   foto oficial + Kayke.hs, Seguir → Seguindo, "Comenta MOTION que eu te mando a skill no direct."
// Transições por troca de forma: palavra → círculo do fundo; linha "Roteiro" → card; card de Noronha → cortina → Dual Wipe Reveal
// para a cena 4; card de Noronha → tela teal → botão Seguir.
// Paleta: teal / verde-azulado (variáveis CSS em video.html; motor.js e motor.css ficam como no vídeo 1).
// Componentes do 21st.dev adaptados ao motor (fornecidos pelo Jarvis):
//  - Zoom Parallax (@shaban): na cena 3 cada card cresce a partir do centro da câmera com uma taxa pela profundidade
//    (o mais perto cresce mais e se afasta mais do centro; o mais longe, menos). Sem scroll: função de t, 60 fps.
//  - Dual Wipe Reveal (@soralabs, MIT): duas cortinas na tela cheia, scaleX 1 → 0 com origem à direita (revela da
//    esquerda para a direita), 0,5 s cada, cubic-bezier(0.65, 0, 0.35, 1); a de cima (cobertura) sai primeiro e a de
//    destaque 0,1 s depois. Aqui as cortinas nascem do card de Noronha (troca de forma), sem corte seco.
const { clamp, prog, lerp, inOut, outCubic, q60, lerpB, mk, vis, caixa } = M;
const { chega, vai, borra, respira, desenha } = JEAN;
const TELA_EL = document.getElementById('tela'), MUNDO = document.getElementById('mundo'), CAM = document.getElementById('cam');
M.palco(TELA_EL);

// ---------- narração futura (tempos estimados; trocar pelos reais com detectar_pausas.py) ----------
const N = M.narracao([
  'Olha essa loucura no Claude|1.',
  'Eu pedi um roteiro pelo Brasil e ele montou tudo:',
  'Lençóis, Jalapão, Chapada e Fernando de Noronha,',
  'um destino ligando no outro.',
  'Isso foi escrito, não editado.',
  'Comenta MOTION que eu te mando a skill no direct.',
]);
const ON = (f) => N.frase(f).map((p) => p.ini);
const S1 = 0, S2 = ON(1)[0] - 0.14, S3 = ON(2)[0] - 0.12, S4 = ON(3)[0] - 0.1, S5 = ON(4)[0] - 0.14, S6 = ON(5)[0] - 0.45;   // fecho começa um pouco antes: a pausa depois de "editado." não fica parada
const FIM = Math.max(S6 + 2.9, N.fim + 0.6);
const NOME_T = [N.em('lencois', S3), N.em('jalapao', S3), N.em('chapada', S3), N.em('noronha', S3)];   // nome falado de cada destino
const CLIQUE = N.em('brasil', S2) + 0.04;                 // a mão clica em "Roteiro"
const T_DOBRA = N.em('montou', S2);                       // o menu se recolhe e a linha "Roteiro" vira o primeiro card
const KEY = { s01: ON(0)[4] + 0.24, s02: CLIQUE + 0.26, s03: NOME_T[2] + 0.3, s04: ON(3)[4] + 0.32, s05: ON(4)[4] + 0.34, s06: FIM - 0.6 };
M.cenas([['s01', S1, S2], ['s02', S2, S3], ['s03', S3, S4], ['s04', S4, S5], ['s05', S5, S6], ['s06', S6, FIM]], KEY);
window.NARRACAO = N.palavras;

// ---------- frases ----------
const F1 = M.frase({ top: 372, tam: 86, cor: '#fff', acento: 'var(--marca2)', linhas: ['Loucura', 'no *Claude.*'], tempos: ON(0).slice(2), sai: S2 - 0.02 });
const F2 = M.frase({ top: 150, tam: 52, cor: 'var(--tinta)', acento: 'var(--marca)', linhas: ['Para onde agora?'], tempos: ON(1).slice(0, 3), sai: T_DOBRA + 0.1 });
const o4 = ON(3);
const F4 = M.frase({ top: 110, tam: 44, cor: 'var(--tinta)', acento: 'var(--marca)', linhas: ['Planeje sua', 'próxima *viagem.*'], tempos: [o4[0], o4[1], o4[2], o4[4]], sai: S5 + 0.02 });
const o5 = ON(4);
const F5 = M.frase({ top: 330, tam: 66, cor: '#fff', acento: 'var(--tinta-roxa)', linhas: ['Isso tudo foi', '*escrito,*', 'não editado.'], tempos: [o5[0], (o5[0] + o5[1]) / 2, o5[1], o5[2], o5[3], o5[4]], sai: S6 + 0.02 });
const F6 = M.frase({ top: 236, tam: 46, cor: '#fff', acento: 'var(--marca2)', linhas: ['Comenta *MOTION*', 'que eu te mando', 'a skill no direct.'], tempos: ON(5), sai: Infinity });

// ---------- menu "Para onde agora?" ----------
const ICON = {
  rota: '<path d="M6 18c0-4 4-4 6-6s6-2 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.1 4.2"/><circle cx="6" cy="18" r="2.6" fill="currentColor"/><circle cx="18" cy="6" r="2.6" fill="currentColor"/>',
  cama: '<path d="M3 18V7M3 13h18v5M21 18v-3a4 4 0 0 0-4-4h-6v2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="10.5" r="2" fill="currentColor"/>',
  aviao: '<path d="M3 13.5l7-1.5 4-7.5h2.2l-1.6 7 4.9-1 1.5-2.2h1.5l-1 4.2 1 4.2h-1.5l-1.5-2.2-4.9-1 1.6 7H14l-4-7.5-7-1.5z" fill="currentColor"/>',
  sol: '<circle cx="12" cy="12" r="4.2" fill="currentColor"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M12 2.6v2.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" transform="rotate(${a} 12 12)"/>`).join(''),
};
const OPC = [['Roteiro', 'rota'], ['Hospedagem', 'cama'], ['Passagens', 'aviao'], ['Passeios', 'sol']];
const MENU = { x: 45, y: 248, w: 420, h: 4 * 76 + 20 };
const LINHA = (i) => ({ x: MENU.x + 10, y: MENU.y + 10 + i * 76, w: MENU.w - 20, h: 72 });
const MENU_EL = mk(`<div class="card" style="left:${MENU.x}px;top:${MENU.y}px;width:${MENU.w}px;height:${MENU.h}px;border-radius:30px"></div>`);
const FORMA = mk(`<div class="ab"></div>`);                     // forma que viaja: linha "Roteiro" → card → tela teal → botão
const LINHAS = OPC.map(([txt, ic], i) => {
  const b = LINHA(i);
  return mk(`<div class="ab" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;z-index:2">
    <div class="ab centro ico" style="left:12px;top:13px;width:46px;height:46px;border-radius:15px;background:#e4f3f1;color:var(--marca)">
      <svg viewBox="0 0 24 24" width="25" height="25">${ICON[ic]}</svg></div>
    <div class="ab txt" style="left:74px;top:21px;font-weight:700;font-size:25px;letter-spacing:-.02em;color:var(--tinta)">${txt}</div></div>`);
});

// ---------- cards de destino (ilustrados em código: nenhuma foto de lugar real) ----------
const ILU = {
  lencois: `<defs><linearGradient id="l-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd6f6"/><stop offset="1" stop-color="#e8f7ff"/></linearGradient>
      <linearGradient id="l-lag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fe0ea"/><stop offset="1" stop-color="#1fa7c4"/></linearGradient></defs>
    <rect width="190" height="168" fill="url(#l-ceu)"/>
    <path d="M0 78 C30 58 58 70 84 76 C112 82 140 58 190 66 V168 H0Z" fill="#efe6d4"/>
    <path d="M0 96 C40 80 70 92 100 98 C130 104 160 84 190 90 V168 H0Z" fill="#fbf6ec"/>
    <ellipse cx="58" cy="112" rx="34" ry="8" fill="url(#l-lag)"/><ellipse cx="140" cy="104" rx="26" ry="6" fill="url(#l-lag)"/>
    <path d="M0 128 C50 114 90 130 130 132 C160 134 176 124 190 122 V168 H0Z" fill="#f3e9d6"/>
    <ellipse cx="104" cy="146" rx="44" ry="9" fill="url(#l-lag)"/>`,
  jalapao: `<defs><linearGradient id="j-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf94"/><stop offset="1" stop-color="#fff0da"/></linearGradient></defs>
    <rect width="190" height="168" fill="url(#j-ceu)"/><circle cx="146" cy="42" r="17" fill="#ffad42"/>
    <path d="M10 92 L30 64 H96 L112 92Z" fill="#c4643a"/><path d="M30 64 H96 L100 70 H27Z" fill="#d97a48"/>
    <path d="M0 104 C40 84 82 92 120 104 C150 112 172 98 190 94 V168 H0Z" fill="#f2a23e"/>
    <path d="M0 132 C36 118 76 120 110 130 C140 140 166 126 190 122 V168 H0Z" fill="#e5862b"/>
    <path d="M150 124 v-22 M150 104 c-8 -4 -12 0 -14 2 M150 104 c8 -4 12 0 14 2 M150 104 c-5 -7 -10 -6 -12 -5 M150 104 c5 -7 10 -6 12 -5" stroke="#5c7a2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  chapada: `<defs><linearGradient id="c-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6e4ff"/><stop offset="1" stop-color="#eef9ff"/></linearGradient>
      <linearGradient id="c-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cdeef7"/></linearGradient></defs>
    <rect width="190" height="168" fill="url(#c-ceu)"/>
    <path d="M0 40 H70 L78 168 H0Z" fill="#3c8a58"/><path d="M118 34 H190 V168 H110Z" fill="#2f744a"/>
    <path d="M0 40 H70 L71 50 H0Z" fill="#57a86f"/><path d="M118 34 H190 V44 H117Z" fill="#4b9963"/>
    <rect x="80" y="46" width="34" height="96" fill="url(#c-agua)"/>
    <ellipse cx="96" cy="146" rx="52" ry="12" fill="#3aaecb"/><ellipse cx="96" cy="143" rx="30" ry="5" fill="#bfeaf3"/>
    <path d="M0 158 C40 148 70 160 100 160 C130 160 160 150 190 152 V168 H0Z" fill="#4f9a3e"/>`,
  noronha: `<defs><linearGradient id="n-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb489"/><stop offset="1" stop-color="#ffe6c9"/></linearGradient>
      <linearGradient id="n-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c8cc2"/><stop offset="1" stop-color="#5cc8e8"/></linearGradient></defs>
    <rect width="190" height="168" fill="url(#n-ceu)"/><circle cx="46" cy="58" r="15" fill="#fff3d6"/>
    <rect y="96" width="190" height="72" fill="url(#n-mar)"/>
    <path d="M88 98 C92 60 104 44 114 44 C124 44 128 70 130 98Z" fill="#2f6b4a"/>
    <path d="M128 98 C132 70 142 56 150 56 C158 56 162 76 164 98Z" fill="#285c40"/>
    <path d="M86 98 H166" stroke="#bfe9f6" stroke-width="2"/>
    <path d="M0 138 C40 128 70 134 100 140 C130 146 160 140 190 136 V168 H0Z" fill="#f4ddb0"/>`,
};
const DEST = [['lencois', 'Lençóis Maranhenses'], ['jalapao', 'Jalapão'], ['chapada', 'Chapada dos Veadeiros'], ['noronha', 'Fernando de Noronha']];
const POS = [{ x: 40, y: 80 }, { x: 290, y: 300 }, { x: 40, y: 520 }, { x: 290, y: 740 }];
const CW = 190, CH = 236;
// rota pontilhada (Bézier, nunca reta com quina): sai da lateral de um card e chega no topo do próximo.
// Um caminho só e contínuo (os trechos retos ficam escondidos atrás dos cards), para o ponto que percorre a rota nunca saltar.
const ROTA_D = 'M230 198 C330 198 385 220 385 300 L290 418 C190 418 135 440 135 520 L230 638 C330 638 385 660 385 740';
const ROTA = mk(`<svg class="ab" width="540" height="900" viewBox="0 0 540 900" style="overflow:visible">
  <defs><mask id="r-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="540" height="900"><path id="r-mpath" d="${ROTA_D}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/></mask></defs>
  <path id="r-vis" d="${ROTA_D}" fill="none" stroke="var(--marca)" stroke-width="6" stroke-linecap="round" stroke-dasharray="0.1 14" mask="url(#r-mask)"/>
  <path id="r-base" d="${ROTA_D}" fill="none" stroke="none"/></svg>`, MUNDO);
const MASCARA = ROTA.querySelector('#r-mpath'), BASE = ROTA.querySelector('#r-base'), VISIVEL = ROTA.querySelector('#r-vis');
// rota presa aos cards: refeita a cada quadro a partir das caixas atuais (o Zoom Parallax move e escala cada card)
function rotaD(B) {
  const f = (v) => v.toFixed(2);
  const dir = (b) => [b.cx + b.w / 2, b.cy], esq = (b) => [b.cx - b.w / 2, b.cy], topo = (b) => [b.cx, b.cy - b.h / 2];
  const [a1, b2, a2, b3, a3, b4] = [dir(B[0]), topo(B[1]), esq(B[1]), topo(B[2]), dir(B[2]), topo(B[3])];
  return `M${f(a1[0])} ${f(a1[1])} C${f(a1[0] + 100)} ${f(a1[1])} ${f(b2[0])} ${f(b2[1] - 80)} ${f(b2[0])} ${f(b2[1])} L${f(a2[0])} ${f(a2[1])} ` +
    `C${f(a2[0] - 100)} ${f(a2[1])} ${f(b3[0])} ${f(b3[1] - 80)} ${f(b3[0])} ${f(b3[1])} L${f(a3[0])} ${f(a3[1])} ` +
    `C${f(a3[0] + 100)} ${f(a3[1])} ${f(b4[0])} ${f(b4[1] - 80)} ${f(b4[0])} ${f(b4[1])}`;
}
// ponto que percorre a rota: por baixo dos cards (some atrás de um e reaparece no próximo)
const PONTO = mk(`<div class="ab" style="width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:var(--marca);border:4px solid #fff;box-shadow:0 6px 14px rgba(6,80,80,.35)"></div>`, MUNDO);
const CARDS = DEST.map(([k, nome], i) => {
  const c = mk(`<div class="card" style="left:${POS[i].x}px;top:${POS[i].y}px;width:${CW}px;height:${CH}px;border-radius:24px">
    <svg class="ab" width="190" height="168" viewBox="0 0 190 168" style="border-radius:24px 24px 0 0">${ILU[k]}</svg>
    <div class="nome">${nome}</div></div>`, MUNDO);
  const g = mk(`<div class="ab" style="left:${POS[i].x}px;top:${POS[i].y}px;width:${CW}px;height:${CH}px;visibility:hidden"></div>`, MUNDO);   // fantasma: caixa projetada do card na tela
  return { c, g, nome: c.querySelector('.nome') };
});
const caixaTela = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };

// ---------- câmera: passagem 3D leve, contínua (curva com velocidade contínua; sem ruído, sem tremor) ----------
const K = (pares) => M.curva(pares);
const t0c = S3 - 0.3;
// A cortina do Dual Wipe cobre a tela inteira em [S4 - 0,05; S4]: a troca da cena 3 para a cena 4 acontece em TROCA,
// escondida pela cortina (nenhum quadro mostra a troca).
const TROCA = S4 - 0.03;
const CAM3 = {
  py: K([[t0c, 300], [NOME_T[1], 430], [NOME_T[2], 640], [NOME_T[3], 700], [TROCA, 730]]),
  s: K([[t0c, 0.9], [NOME_T[1], 0.88], [NOME_T[2], 0.86], [NOME_T[3], 0.85], [TROCA, 0.85]]),
  sy: K([[t0c, 470], [NOME_T[3], 462], [TROCA, 462]]),
  rx: K([[t0c, 20], [NOME_T[1], 17], [NOME_T[2], 15], [NOME_T[3], 13], [TROCA, 12]]),
  ry: K([[t0c, -12], [NOME_T[1], -4], [NOME_T[2], 6], [NOME_T[3], 10], [TROCA, 11]]),
};
const CAM4 = {
  py: K([[TROCA, 528], [S5 + 0.6, 528]]),
  s: K([[TROCA, 0.6], [S5 + 0.6, 0.585]]),
  sy: K([[TROCA, 480], [S5 + 0.6, 480]]),
  rx: K([[TROCA, 10], [S5 + 0.6, 8]]),
  ry: K([[TROCA, 4], [S5 + 0.6, -2]]),
};
const camAt = (t) => (t < TROCA ? CAM3 : CAM4);
function camera(t) {
  const CAMERA = camAt(t);
  const s = CAMERA.s(t), py = CAMERA.py(t), sy = CAMERA.sy(t);
  MUNDO.style.transform = `translate(${(255 - 265 * s).toFixed(2)}px,${(sy - py * s).toFixed(2)}px) scale(${s.toFixed(4)})`;
  CAM.style.transform = `rotateX(${CAMERA.rx(t).toFixed(3)}deg) rotateY(${CAMERA.ry(t).toFixed(3)}deg)`;
}

// ---------- forma que viaja ----------
const TEAL = 'radial-gradient(80% 60% at 50% 36%, #17b0a8, transparent 78%), var(--marca)';   // fundo da virada (texto branco legível)
const TELA = { x: -20, y: -20, w: 580, h: 1000 };
const L0 = LINHA(0), L0p = { x: L0.x + 40, y: L0.y + 10, w: L0.w - 80, h: L0.h - 20 };
const C1 = () => caixaTela(CARDS[0].g), C4 = () => caixaTela(CARDS[3].g);
const CH_FORMA = [
  { t: 0, b: L0p, r: 18, cor: 'var(--marca)', op: 0 }, { t: CLIQUE, b: L0p, r: 18, cor: 'var(--marca)', op: 0 },
  { t: CLIQUE + 0.2, b: L0, r: 20, cor: 'var(--marca)', op: 1 }, { t: T_DOBRA + 0.12, b: L0, r: 20, cor: 'var(--marca)', op: 1 },
  { t: S3 + 0.22, b: C1, r: 24, cor: 'var(--marca)', op: 1 }, { t: S3 + 0.42, b: C1, r: 24, cor: '#ffffff', op: 0 },
  { t: S5, b: C4, r: 24, cor: TEAL, op: 0 }, { t: S5 + 0.55, b: TELA, r: 0, cor: TEAL, op: 1 },
  { t: S6, b: TELA, r: 0, cor: TEAL }, { t: S6 + 0.5, b: M.BOT, r: 25, cor: TEAL },
];
const FECHO = M.fechamento();
const CL_SEG = S6 + 0.98;
const MAO = M.mao();
const T_CARD = (i) => S3 + 0.06 + i * 0.07;                 // cascata de 70 ms

// ---------- Zoom Parallax (adaptado de @shaban/zoom-parallax) ----------
// No componente original, cada imagem fica numa camada de tela cheia que escala a partir do centro da tela com uma
// taxa diferente (as de perto crescem mais rápido). Aqui: o centro é o ponto que a câmera olha (265, py), e cada card
// tem uma profundidade. Escala = 1 + (taxa − 1) · z(t); a posição se afasta do centro na mesma proporção, então o
// card de perto cresce e abre mais que o de longe. z(t) é contínua e suave, sem ruído (zero tremor).
const PROF = [0.3, 0.65, 1.0, 0.5];                          // 1 = mais perto (cresce mais), 0 = mais longe
const TAXA = PROF.map((p) => 1 + 0.36 * p);                  // escala final de cada card no fim da cena 3
const z3 = (t) => M.inOutSine(prog(t, S3, TROCA + 0.45));    // ainda em movimento quando a cortina cobre
const z4 = (t) => 0.18 * M.inOutSine(prog(t, TROCA, S5 + 0.6));   // cena 4: o mesmo zoom em profundidade, bem mais leve
function parallax(i, t) {
  const z = t < TROCA ? z3(t) : z4(t), f = 1 + (TAXA[i] - 1) * z;
  const zx = 265, zy = camAt(t).py(t);                       // centro do zoom em coordenadas do mundo
  const cx = POS[i].x + CW / 2, cy = POS[i].y + CH / 2;
  const nx = zx + f * (cx - zx), ny = zy + f * (cy - zy);
  return { f, dx: nx - cx, dy: ny - cy, cx: nx, cy: ny, w: CW * f, h: CH * f, z };
}

// ---------- Dual Wipe Reveal (adaptado de @soralabs/dual-wipe-reveal, MIT) ----------
function cubicBezier(x1, y1, x2, y2) {                       // mesma curva do componente: [0.65, 0, 0.35, 1]
  const B = (u, a, b) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, u = x;
    for (let k = 0; k < 40; k++) { if (B(u, x1, x2) < x) lo = u; else hi = u; u = (lo + hi) / 2; } return B(u, y1, y2); };
}
const EASE_POWER3_IN_OUT = cubicBezier(0.65, 0, 0.35, 1);
const WIPE = { delay: S4, duration: 0.5, stagger: 0.1 };     // padrões do componente: 0,5 s por cortina, 0,1 s de intervalo
const CORT_IN = S4 - 0.45, CORT_CHEIA = S4 - 0.05;           // a cortina de cobertura nasce do card de Noronha e cobre a tela
const DESTAQUE = mk(`<div class="ab" style="z-index:4;background:var(--marca2);transform-origin:100% 50%"></div>`);   // camada 1 (destaque)
const CORTINA = mk(`<div class="ab" style="z-index:4;transform-origin:100% 50%"></div>`);                             // camada 2 (cobertura, por cima)
const CH_CORT = [
  { t: 0, b: C4, r: 24, cor: 'var(--cortina)', op: 0 }, { t: CORT_IN, b: C4, r: 24, cor: 'var(--cortina)', op: 0 },
  { t: CORT_CHEIA, b: TELA, r: 0, cor: 'var(--cortina)', op: 1 },
];
// cortina encolhendo em scaleX com origem à direita; blur só no eixo x, pela velocidade da borda
function varre(el, t, ini) {
  const e = EASE_POWER3_IN_OUT(prog(t, ini, ini + WIPE.duration)), e1 = EASE_POWER3_IN_OUT(prog(t - M.DT, ini, ini + WIPE.duration));
  el.style.transform = `scaleX(${(1 - e).toFixed(5)})`;
  borra(el, JEAN.blurPorVelocidade((e - e1) * TELA.w), 0);
  return e;
}

// ---------- sons (kit sons-jean; 6 no vídeo, máx. 2 por transição) ----------
M.som(S2, 'whoosh-circulo.wav', -12, '"Claude." vira o círculo do fundo claro');
M.som(CLIQUE, 'clique-maozinha.wav', -16, 'mãozinha clica em Roteiro');
M.som(T_CARD(0), 'pop-cascata-1.wav', -16, 'primeiro card de destino entra (cascata)');
M.som(WIPE.delay, 'whoosh-transicao.wav', -14, 'Dual Wipe: a cortina varre da esquerda para a direita (whoosh com pan esq→dir)');
M.som(S5, 'whoosh-circulo.wav', -12, 'card de Noronha vira a tela teal (virada)');
M.som(CL_SEG, 'clique-seguir.wav', -8, 'Seguir vira Seguindo');

// abertura: enquanto a voz diz "Olha essa" (antes de "Loucura" entrar), um brilho teal cresce e se desfaz atrás do gancho.
// Some antes das palavras assentarem: o quadro do gancho fica igual à tela aprovada (e à capa).
const BRILHO = document.createElement('div');
BRILHO.className = 'fundo';
BRILHO.style.background = 'radial-gradient(42% 26% at 50% 44%, color-mix(in srgb, var(--marca2) 38%, transparent), transparent 72%)';
document.body.insertBefore(BRILHO, document.getElementById('persp'));
const BRILHO_FIM = ON(0)[2] + 0.35;
let ORIGEM = null;
const origem = () => ORIGEM || (ORIGEM = (() => { const r = F1.ps[F1.ps.length - 1].getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })());
const empurra = (x) => (x <= 0 ? 0 : (x / 0.09) * Math.exp(1 - x / 0.09));

window.setTime = function (t) {
  const o = origem();
  M.fundo([{ t: 0, tom: 'e' }, { t: S2, tom: 'c', ox: o.x, oy: o.y, dur: 0.5 }, { t: S5 + 0.56, tom: 'e', ox: 255, oy: 480, dur: 0.01 }], t);
  if (vis(BRILHO, t < BRILHO_FIM)) {
    const u = prog(t, 0, BRILHO_FIM);
    BRILHO.style.opacity = Math.sin(Math.PI * u).toFixed(4);
    BRILHO.style.transform = `scale(${lerp(0.55, 1.2, M.outCubic(u)).toFixed(4)})`;
  }
  [F1, F2, F4, F5, F6].forEach((F) => M.mostraFrase(F, t));

  // menu: card e linhas em cascata de 70 ms; clique em Roteiro; recolhe
  const tMenu = ON(1)[0] + 0.06;
  if (vis(MENU_EL, t > tMenu && t < T_DOBRA + 0.5)) {
    chega(MENU_EL, t - tMenu, { dy: 160, escala: 0.94 });
    vai(MENU_EL, t - (T_DOBRA + 0.12), { dy: 60, escala: 0.9, dur: 0.32 });
    MENU_EL.style.scale = respira(t);
  }
  LINHAS.forEach((L, i) => {
    const tin = tMenu + 0.07 * (i + 1), tsai = i === 0 ? T_DOBRA + 0.12 : T_DOBRA + 0.04 * (i - 1);
    if (!vis(L, t > tin && t < tsai + 0.4)) return;
    chega(L, t - tin, { dy: 120, escala: 0.94 });
    if (i === 0) {                                                       // Roteiro: destaque só por cor (fica teal no clique)
      const a = q60(t) >= CLIQUE ? outCubic((t - CLIQUE) / 0.18) : 0;
      L.querySelector('.txt').style.color = a ? `color-mix(in srgb, #ffffff ${(a * 100).toFixed(1)}%, var(--tinta))` : 'var(--tinta)';
      L.querySelector('.ico').style.background = a ? `color-mix(in srgb, rgba(255,255,255,.2) ${(a * 100).toFixed(1)}%, #e4f3f1)` : '#e4f3f1';
      L.querySelector('.ico').style.color = a ? `color-mix(in srgb, #ffffff ${(a * 100).toFixed(1)}%, var(--marca))` : 'var(--marca)';
      const e = clamp((t - (T_DOBRA + 0.12)) / 0.22);                    // o texto some quando a linha vira card
      L.style.opacity = +L.style.opacity * (1 - e);
      L.style.filter = e > 0 ? `blur(${(e * 8).toFixed(2)}px)` : L.style.filter;
    } else vai(L, t - tsai, { dx: 0, dy: 220, dur: 0.32 });
  });

  // mundo: cards, rota, câmera
  const noMundo = t > T_DOBRA && t < S6 + 0.1;
  vis(MUNDO, noMundo);
  if (noMundo) {
    camera(t);
    const e = clamp((t - S5) / 0.42);                                    // saída na virada: desfoca e some atrás da forma teal
    MUNDO.style.opacity = 1 - inOut(e);
    MUNDO.style.filter = e > 0 ? `blur(${(e * 10).toFixed(2)}px)` : 'none';
    CARDS.forEach((C, i) => {
      const d = t - T_CARD(i);
      let push = 0;
      for (let j = i + 1; j < 4; j++) push -= 8 * empurra(t - T_CARD(j) - 0.1);   // o próximo empurra o anterior
      const P = parallax(i, t), zoom = `translate(${P.dx.toFixed(2)}px,${P.dy.toFixed(2)}px) scale(${P.f.toFixed(4)})`;
      chega(C.c, d, i === 0 ? { dy: 26, escala: 0.97, blurInicial: 2, depois: `translateY(${push.toFixed(2)}px) ${zoom}` }
        : { dy: 190, escala: 0.9, depois: `translateY(${push.toFixed(2)}px) ${zoom}` });
      C.g.style.transform = zoom;                                       // fantasma acompanha (forma e cortina saem do card certo)
      C.c.style.zIndex = 1 + Math.round(PROF[i] * 10);                  // o mais perto fica por cima
      const sz = PROF[i] * P.z;                                         // sombra cresce com a proximidade
      C.c.style.boxShadow = `0 ${(18 + 22 * sz).toFixed(1)}px ${(40 + 34 * sz).toFixed(1)}px rgba(6,40,44,${(0.16 + 0.08 * sz).toFixed(3)}),0 2px 6px rgba(6,40,44,.06)`;
      const a = outCubic((t - NOME_T[i]) / 0.18);                       // nome fica teal quando é falado (destaque só por cor)
      C.nome.style.color = a > 0 ? `color-mix(in srgb, var(--marca) ${(a * 100).toFixed(1)}%, var(--tinta))` : 'var(--tinta)';
      C.c.style.scale = respira(t, i);
    });
    // rota presa aos cards (refeita a cada quadro) e se desenhando: um trecho por destino falado
    const D = rotaD([0, 1, 2, 3].map((i) => parallax(i, t)));
    [MASCARA, VISIVEL, BASE].forEach((el) => { el.setAttribute('d', D); el._len = null; });
    let p = 0;
    for (let k = 0; k < 3; k++) p += inOut(prog(t, NOME_T[k] + 0.1, NOME_T[k + 1] + 0.05));
    desenha(MASCARA, p / 3);
    // "um destino ligando no outro": um ponto percorre a rota inteira
    if (vis(PONTO, t > S4 + 0.05 && t < S5 + 0.5)) {
      const q = inOut(prog(t, S4 + 0.05, S5 - 0.05)), pt = BASE.getPointAtLength(BASE.getTotalLength() * q);
      PONTO.style.left = pt.x + 'px'; PONTO.style.top = pt.y + 'px';
      PONTO.style.opacity = clamp((t - S4 - 0.05) / 0.12);
    }
  }

  M.forma(FORMA, CH_FORMA, t);
  // Dual Wipe Reveal na entrada da cena 4: cobertura nasce do card de Noronha, cobre a tela, e as duas cortinas varrem
  if (t < WIPE.delay) { M.forma(CORTINA, CH_CORT, t); CORTINA.style.transform = 'none'; }
  else if (vis(CORTINA, t < WIPE.delay + WIPE.duration)) { caixa(CORTINA, TELA); CORTINA.style.borderRadius = '0px'; CORTINA.style.opacity = 1; CORTINA.style.background = 'var(--cortina)'; varre(CORTINA, t, WIPE.delay); }
  if (vis(DESTAQUE, t >= CORT_CHEIA && t < WIPE.delay + WIPE.stagger + WIPE.duration)) { caixa(DESTAQUE, TELA); varre(DESTAQUE, t, WIPE.delay + WIPE.stagger); }
  if (M.corBotao(t, CL_SEG)) FORMA.style.background = M.corBotao(t, CL_SEG);
  M.mostraFechamento(FECHO, t, S6, CL_SEG);

  const l0 = M.centro(LINHA(0));
  if (t < S4) M.poeMao(MAO, t, { de: [470, 900], para: [l0[0] + 70, l0[1] + 6], ini: CLIQUE - 0.6, clique: CLIQUE, sai: CLIQUE + 0.45, vai: [520, 990] });
  else M.poeMao(MAO, t, { de: [480, 900], para: [M.BOT.x + 74, M.BOT.y + 30], ini: CL_SEG - 0.6, clique: CL_SEG, sai: CL_SEG + 0.3, vai: [530, 1000] });
};
