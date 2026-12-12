// Movimento no padrão do Jean Lino, para vídeos HTML renderizados quadro a quadro (render.mjs, 60 fps).
// Base: references/efeitos-jean-codigo.js (Jarvis, medido quadro a quadro no Rotta/Wise/Pausa).
// O que este arquivo acrescenta: blur DIRECIONAL de verdade (filtro SVG com desvio só no eixo do movimento),
// velocidade calculada pela derivada da própria curva (o blur some sozinho quando o elemento assenta)
// e entrada/saída prontas para aplicar num elemento.
//
//   <svg width="0" height="0" style="position:absolute"><defs id="mb-defs"></defs></svg>   (uma vez na página)
//   <script src=".../scripts/jean.js"></script>
//
//   JEAN.chega(el, d, { dx: 0, dy: 260 })      d = segundos desde o início da entrada (antes de 0: invisível)
//   JEAN.vai(el, e, { dx: 0, dy: -420 })       e = segundos desde o início da saída (antes de 0: não faz nada)
//   JEAN.desenha(pathEl, p)                    linha se desenhando, p de 0 a 1 (já com easing)
//   JEAN.respira(t, fase)                      escala ±0,6%
//
// Tudo é função do tempo: o mesmo t sempre gera o mesmo quadro.
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, x) => a + (b - a) * x;
  const FPS = 60;

  // 1) mola com overshoot (rigidez 170, amortecimento 14 → passa ~13% do ponto e volta)
  function mola(t, rigidez = 170, amortecimento = 14) {
    if (t <= 0) return 0;
    const w = Math.sqrt(rigidez), z = amortecimento / (2 * w), wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
  }

  // 2) blur proporcional à velocidade (px por quadro de 60 fps × 0,55), no eixo do movimento
  const blurPorVelocidade = (pxPorQuadro, max = 18) => Math.min(max, Math.abs(pxPorQuadro) * 0.55);
  const defs = () => document.getElementById('mb-defs');
  let n = 0;
  function borra(el, bx, by, extra = '') {
    if (bx < 0.25 && by < 0.25) { el.style.filter = extra || 'none'; return; }
    if (!el._mb) {
      const NS = 'http://www.w3.org/2000/svg';
      const f = document.createElementNS(NS, 'filter');
      f.id = 'mb' + n++;
      ['x', 'y'].forEach((k) => f.setAttribute(k, '-60%'));
      ['width', 'height'].forEach((k) => f.setAttribute(k, '220%'));
      const g = document.createElementNS(NS, 'feGaussianBlur');
      f.appendChild(g);
      defs().appendChild(f);
      el._mb = { id: f.id, g };
    }
    el._mb.g.setAttribute('stdDeviation', `${bx.toFixed(2)} ${by.toFixed(2)}`);
    el.style.filter = `url(#${el._mb.id})${extra ? ' ' + extra : ''}`;
  }

  // 3) entrada: desliza de (dx, dy) até o lugar, borrado pela velocidade, overshoot de mola, assenta nítido (~0,45 s)
  //    o: { dx, dy, escala (tamanho no início), rot (graus no início), rigidez, amortecimento, depois (transform extra) }
  function chega(el, d, o = {}) {
    const dx = o.dx || 0, dy = o.dy || 0, e0 = o.escala ?? 0.9, r0 = o.rot || 0;
    const k = o.rigidez || 170, a = o.amortecimento || 14;
    if (d <= 0) { el.style.opacity = 0; el.style.filter = 'none'; return 0; }
    const s = mola(d, k, a), s1 = mola(d - 1 / FPS, k, a);
    const v = s - s1;                                             // progresso por quadro
    el.style.opacity = clamp(d / 0.45 * 2.2);                     // opacidade cheia em ~0,2 s
    el.style.transform = `translate(${(1 - s) * dx}px,${(1 - s) * dy}px) rotate(${(1 - s) * r0}deg) scale(${lerp(e0, 1, s)})${o.depois ? ' ' + o.depois : ''}`;
    // blur: velocidade no eixo + um pouco de desfoque inicial que some em ~0,3 s (o "borrado" de quem chega rápido)
    const ini = (1 - Math.min(1, d / 0.45 * 1.6)) * (o.blurInicial ?? 6);
    borra(el, blurPorVelocidade(v * dx) + ini * 0.5, blurPorVelocidade(v * dy) + ini * 0.5, o.filtroExtra);
    return s;
  }

  // 4) saída: acelera borrando e voa para fora (~0,35 s). Soma ao transform que já está no elemento.
  function vai(el, e, o = {}) {
    if (e <= 0) return false;
    const D = o.dur || 0.35, t = clamp(e / D), dx = o.dx || 0, dy = o.dy || 0;
    const p = t * t * t, p1 = Math.pow(clamp((e - 1 / FPS) / D), 3), v = p - p1;
    el.style.transform = `${el.style.transform === 'none' ? '' : el.style.transform} translate(${p * dx}px,${p * dy}px) scale(${lerp(1, o.escala ?? 0.96, p)})`;
    el.style.opacity = (el.style.opacity === '' ? 1 : Number(el.style.opacity)) * (1 - t * t);
    borra(el, blurPorVelocidade(v * dx) + t * 2, blurPorVelocidade(v * dy) + t * 2, o.filtroExtra);
    return true;
  }

  // 5) linha se desenhando (rota, curva, gráfico): p de 0 a 1
  function desenha(path, p) {
    if (!path._len) path._len = path.getTotalLength();
    path.style.strokeDasharray = path._len;
    path.style.strokeDashoffset = path._len * (1 - clamp(p));
  }
  const outCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

  // 6) respiração contínua (nada fica parado)
  const respira = (t, fase = 0) => 1 + Math.sin(t * 1.6 + fase) * 0.006;

  // 7) peças do palco único (vídeo roxo aprovado em 12/12/2026)
  // caixa {x,y,w,h} em px do palco; lerpB interpola duas caixas (morph de um elemento no próximo)
  const lerpB = (a, b, s) => ({ x: lerp(a.x, b.x, s), y: lerp(a.y, b.y, s), w: lerp(a.w, b.w, s), h: lerp(a.h, b.h, s) });
  function caixa(el, b) { el.style.left = b.x + 'px'; el.style.top = b.y + 'px'; el.style.width = b.w + 'px'; el.style.height = b.h + 'px'; }
  // blur pela velocidade de uma caixa que muda com o tempo: fn(t) devolve a caixa
  function blurCaixa(el, fn, t) {
    const a = fn(t), b = fn(t - 1 / FPS);
    const dx = a.x + a.w / 2 - (b.x + b.w / 2), dy = a.y + a.h / 2 - (b.y + b.h / 2);
    borra(el, blurPorVelocidade(dx) + Math.abs(a.w - b.w) * 0.3, blurPorVelocidade(dy) + Math.abs(a.h - b.h) * 0.3);
  }
  // saída criativa: encolhe girando até sumir (soma ao transform que já está no elemento). e = tempo desde o início da saída
  function giraSai(el, e, dur = 0.4) {
    if (e <= 0) return false;
    const p = Math.pow(clamp(e / dur), 2), p1 = Math.pow(clamp((e - 1 / FPS) / dur), 2);
    el.style.transform = `${el.style.transform === 'none' ? '' : el.style.transform} scale(${1 - p}) rotate(${p * 240}deg)`;
    if (p > 0.85) el.style.opacity = (el.style.opacity === '' ? 1 : +el.style.opacity) * (1 - (p - 0.85) / 0.15);
    borra(el, (p - p1) * 160, (p - p1) * 160);
    return true;
  }
  // virada de fundo (sem corte seco): devolve o clip-path da cor nova. u de 0 a 1 (~0,45 s)
  //   'canto' / 'ponto': círculo crescendo a partir de (ox, oy) até cobrir a tela; 'onda': onda inclinada subindo de baixo
  function virada(tipo, u, ox = 0, oy = 0, W = 540, H = 960) {
    const e = -(Math.cos(Math.PI * clamp(u)) - 1) / 2;
    if (tipo === 'onda') { const y = lerp(H + 100, -120, e); return `polygon(0 ${y + 70}px, 100% ${y - 70}px, 100% 100%, 0 100%)`; }
    return `circle(${Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) * e}px at ${ox}px ${oy}px)`;
  }
  // número ou estado que troca (contador, Seguir → Seguindo): alinhado aos quadros de saída do render.mjs
  // (--fps 60 --sub 4: o quadro n mistura as amostras de (n-0,5)/60 a (n+0,25)/60). Sem dígito fantasma.
  const q60 = (x) => Math.floor(x * 60 + 0.5 + 1e-6) / 60;

  window.JEAN = { mola, blurPorVelocidade, borra, chega, vai, desenha, outCubic, respira, CASCATA: 0.07,
    lerpB, caixa, blurCaixa, giraSai, virada, q60 };
})();
