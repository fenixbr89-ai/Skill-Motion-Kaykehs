// Efeitos de câmera para vídeos em HTML/CSS 3D renderizados quadro a quadro.
// Tudo é função do progresso x (0..1) da cena: o mesmo x sempre gera o mesmo quadro.
//
//   camera(camEl, 'orbita', x, { forca: 1, px: 270, py: 480 })
//   camera(camEl, ['aproximar', 'rolar'], x)
//   foco([frente, fundo], x)        paralaxe([{el, prof: 0.2}, {el, prof: 1}], x)
//
// camEl = elemento .camera; a perspectiva fica no pai dele (.safe) para os efeitos 3D.
// px/py = ponto em volta do qual o zoom acontece (coordenadas do palco 540x960).
(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, v) => a + (b - a) * v;
  const inOut = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
  const inOutSine = (v) => -(Math.cos(Math.PI * v) - 1) / 2;
  const inCubic = (v) => v * v * v;
  // zoom em volta do ponto (px, py). O elemento usa transform-origin no centro (cx, cy),
  // então o deslocamento é relativo ao centro; sem isso, tudo escorrega na diagonal.
  const zoomEm = (o, px, py, s) => {
    const dx = px - o.cx, dy = py - o.cy;
    return `translate(${dx}px,${dy}px) scale(${s}) translate(${-dx}px,${-dy}px)`;
  };

  // cada efeito devolve { t: transform, p?: perspectiva do pai, f?: filtro }
  const EFEITOS = {
    calma: (x, k, o) => ({ t: `${zoomEm(o, o.px, o.py, 1 + 0.09 * k * x)} rotate(${1.2 * k * x}deg)` }),
    aproximar: (x, k, o) => ({ t: zoomEm(o, o.px, o.py, 1 + 0.35 * k * inOut(x)) }),
    afastar: (x, k, o) => ({ t: zoomEm(o, o.px, o.py, 1 + 0.4 * k * (1 - inOut(x))) }),
    orbita: (x, k) => ({ t: `rotateY(${lerp(-22, 22, inOutSine(x)) * k}deg) rotateX(${4 * k}deg)` }),
    grua: (x, k) => {
      const e = inOut(x);
      return { t: `translateY(${(1 - e) * -120 * k}px) rotateX(${(1 - e) * 28 * k}deg)` };
    },
    inclinar: (x, k) => ({ t: `rotateX(${lerp(-16, 6, inOut(x)) * k}deg) translateY(${lerp(40, 0, inOut(x)) * k}px)` }),
    pan: (x, k) => {
      const e = inOutSine(x);
      return { t: `translateX(${lerp(60, -60, e) * k}px) rotateY(${lerp(-6, 6, e) * k}deg)` };
    },
    rolar: (x, k) => ({ t: `rotate(${lerp(-7, 0, inOut(x)) * k}deg)` }),
    espiral: (x, k, o) => {
      const e = inOut(x);
      return { t: `${zoomEm(o, o.px, o.py, 1 + 0.3 * k * e)} rotate(${lerp(-10, 0, e) * k}deg)` };
    },
    vertigo: (x, k, o) => {
      // perspectiva fecha (1500 → 600) enquanto o zoom compensa: o objeto fica do mesmo tamanho e o fundo estica
      const e = inOut(x);
      const p = lerp(1500, lerp(1500, 600, k), e);
      return { t: `${zoomEm(o, o.px, o.py, lerp(1, 0.86, e * k))}`, p };
    },
    mergulho: (x, k, o) => {
      const e = inCubic(clamp(x));
      const alvo = o.alvo || { x: o.px, y: o.py };
      return { t: zoomEm(o, alvo.x, alvo.y, 1 + 5 * k * e), f: e > 0.05 ? `blur(${Math.sin(e * Math.PI / 2) * 4 * k}px)` : '' };
    },
    seguir: (x, k, o) => {
      const alvo = o.alvo || { x: o.px, y: o.py };
      const s = 1 + 0.25 * k;
      return { t: `translate(${(o.px - alvo.x) * s}px,${(o.py - alvo.y) * s}px) ${zoomEm(o, alvo.x, alvo.y, s)}` };
    },
    chicote: (x, k) => {
      const e = inOut(x);
      return { t: `translateX(${-e * 540 * k}px)`, f: e > 0 && e < 1 ? `blur(${Math.sin(e * Math.PI) * 10 * k}px)` : '' };
    },
  };

  window.camera = function (el, nomes, x, opts = {}) {
    const o = { forca: 1, px: 270, py: 480, ...opts };
    el.style.transformOrigin = '50% 50%';
    o.cx = el.offsetWidth / 2;
    o.cy = el.offsetHeight / 2;
    const lista = Array.isArray(nomes) ? nomes : [nomes];
    const ts = [], fs = [];
    let p = null;
    for (const n of lista) {
      const ef = EFEITOS[n];
      if (!ef) throw new Error(`efeito de câmera desconhecido: ${n}`);
      const r = ef(clamp(x), o.forca, o);
      ts.push(r.t);
      if (r.f) fs.push(r.f);
      if (r.p) p = r.p;
    }
    el.style.transform = ts.join(' ');
    el.style.filter = fs.join(' ');
    if (el.parentElement) el.parentElement.style.perspective = `${p || 1500}px`;
  };

  // rack focus: o foco passa da primeira camada para a segunda
  window.foco = function ([a, b], x, max = 8) {
    const e = inOut(clamp(x));
    a.style.filter = `blur(${e * max}px)`;
    b.style.filter = `blur(${(1 - e) * max}px)`;
  };

  // paralaxe: prof 0 = longe (quase parado), 1 = perto (anda mais)
  window.paralaxe = function (camadas, x, dist = 80) {
    const e = inOutSine(clamp(x));
    for (const { el, prof } of camadas) el.style.transform = `translate3d(${lerp(dist, -dist, e) * prof}px,0,0)`;
  };

  window.CAMERA_EFEITOS = Object.keys(EFEITOS);
})();
