// Bolinha em loop: pula de letra em letra, voa e vira avião, cai e vira triângulo,
// o triângulo se desfaz em 3 triângulos, eles viram 3 bolinhas que voltam e se juntam
// na primeira letra. Ciclo de 6 s: o quadro em t = 6 é igual ao de t = 0 (loop perfeito).
//
//   const b = criarBolinha(palco, { palavra: 'MOTION', fonte: 104 });
//   b.desenhar(t);   // t em segundos, qualquer valor (é feito o módulo do ciclo)
//
// Tudo é função de t (renderizável quadro a quadro, sem animação CSS).
(function () {
  const CICLO = 6.0;
  const N = 72;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, x) => a + (b - a) * x;
  const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const inOutSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
  const outBack = (x) => { const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  // ---------- formas (N pontos, começando no topo, sentido horário) ----------
  function poligono(vs) {
    const seg = vs.map((v, i) => { const w = vs[(i + 1) % vs.length]; return { a: v, b: w, l: Math.hypot(w[0] - v[0], w[1] - v[1]) }; });
    const total = seg.reduce((s, x) => s + x.l, 0);
    const pts = [];
    let k = 0, acc = 0;
    for (let i = 0; i < N; i++) {
      const d = (i / N) * total;
      while (acc + seg[k].l < d) { acc += seg[k].l; k++; }
      const u = (d - acc) / seg[k].l;
      pts.push([lerp(seg[k].a[0], seg[k].b[0], u), lerp(seg[k].a[1], seg[k].b[1], u)]);
    }
    return pts;
  }
  const circulo = (r) => Array.from({ length: N }, (_, i) => {
    const a = -Math.PI / 2 + (i / N) * Math.PI * 2;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  // avião de papel apontando para a direita (a rotação vem da direção do voo)
  const AVIAO = poligono([[-30, -22], [40, 0], [-30, 22], [-12, 0]]);
  const DOBRA = poligono([[-12, 0], [40, 0], [-24, 12]]);           // dobra do avião (mais escura)
  const TRI = poligono([[0, -30], [26, 15], [-26, 15]]);          // centroide em (0,0), base em y = +15
  const TRI_P = poligono([[0, -15], [13, 7.5], [-13, 7.5]]);       // metade do tamanho
  const mistura = (A, B, m) => A.map((p, i) => [lerp(p[0], B[i][0], m), lerp(p[1], B[i][1], m)]);
  let ESC = 1;
  function caminho(pts, x, y, rot = 0, sx = 1, sy = 1) {
    sx *= ESC; sy *= ESC;
    const c = Math.cos(rot), s = Math.sin(rot);
    return 'M' + pts.map(([px, py]) => {
      const rx = px * c - py * s, ry = px * s + py * c;
      return `${(x + rx * sx).toFixed(2)},${(y + ry * sy).toFixed(2)}`;
    }).join('L') + 'Z';
  }
  const bezier = (p0, p1, p2, p3, u) => {
    const v = 1 - u;
    return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
      v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
  };
  const cor = (a, b, m) => {
    const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const A = h(a), B = h(b);
    return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], m))).join(',')})`;
  };
  // amassar ao tocar a superfície: curva suave de ida e volta (sem tremer)
  const amassa = (t, t0, d = 0.16) => (t >= t0 && t <= t0 + d ? Math.sin(Math.PI * (t - t0) / d) : 0);

  window.criarBolinha = function (palco, o = {}) {
    const palavra = o.palavra || 'MOTION';
    const F = o.fonte || 104;
    const corBola = o.cor || '#ffffff';
    const corDestaque = o.destaque || '#A68BFF';
    const corLetra = o.corLetra || '#ffffff';
    const topo = o.topo ?? 300;                                   // topo da linha das letras
    const S = o.escala || 1;                                       // tamanho da bolinha e das formas
    const V = S * (o.voo || 1);                                    // altura do voo do avião

    const linha = document.createElement('div');
    linha.style.cssText = `position:absolute;left:0;right:0;top:${topo}px;display:flex;justify-content:center;gap:4px;
      font:800 ${F}px/1 "Inter Display",Inter,sans-serif;letter-spacing:-.02em;color:${corLetra}`;
    linha.innerHTML = [...palavra].map((l) => `<span style="display:inline-block">${l}</span>`).join('');
    palco.appendChild(linha);
    const letras = [...linha.children];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '540'); svg.setAttribute('height', '960');
    svg.style.cssText = 'position:absolute;left:0;top:0;overflow:visible';
    svg.innerHTML = '<path/><path/><path/><path/><path/>';
    palco.appendChild(svg);
    const P = [...svg.querySelectorAll('path')];
    P.forEach((p) => p.setAttribute('filter', ''));
    const sombra = 'drop-shadow(0 10px 14px rgba(0,0,0,.35))';
    svg.style.filter = sombra;

    // tempos do ciclo
    const SALTO = 0.33, AR = 0.27, H0 = 0.15;                      // 5 saltos: M→O→T→I→O→N
    const VOO = [1.80, 2.95], QUEDA = [2.95, 3.55], DIV = [3.75, 4.25], ARREDONDA = [4.25, 4.6];
    const VOLTA = (k) => 4.7 + k * 0.18, VOLTA_D = 0.42;
    const R = 16 * S, RP = 11 * S;

    function desenhar(tAbs) {
      ESC = S;
      const t = ((tAbs % CICLO) + CICLO) % CICLO;
      // medidas das letras (offsets não sofrem as transformações da câmera)
      const L = letras.map((s) => ({ x: s.offsetLeft + s.offsetWidth / 2, w: s.offsetWidth }));
      const Y = topo + 0.137 * F;                                  // altura do topo das maiúsculas
      const xm = L[0].x, cx = (L[2].x + L[3].x) / 2;
      const n = letras.length;

      // afundar das letras quando algo pousa
      const pousos = [];
      for (let i = 0; i < n - 1; i++) pousos.push([H0 + i * SALTO + AR, i + 1]);
      pousos.push([QUEDA[1], 2], [QUEDA[1], 3]);
      for (let k = 0; k < 3; k++) pousos.push([VOLTA(k) + VOLTA_D, 0]);
      const dip = letras.map(() => 0);
      pousos.forEach(([tp, i]) => { dip[i] = Math.max(dip[i], amassa(t, tp, 0.3)); });
      letras.forEach((s, i) => {
        s.style.transform = `translateY(${dip[i] * 8}px)`;
        s.style.color = cor(corLetra, corDestaque, dip[i]);
      });

      const vis = [false, false, false, false, false];
      const set = (i, d, fill) => { vis[i] = true; P[i].setAttribute('d', d); P[i].setAttribute('fill', fill); };

      if (t < VOO[0]) {
        // pulos de letra em letra
        let x = xm, y = Y - R, sq = 0;
        for (let i = 0; i < n - 1; i++) {
          const s0 = H0 + i * SALTO;
          if (t >= s0 && t < s0 + AR) {
            const u = (t - s0) / AR;
            x = lerp(L[i].x, L[i + 1].x, u);
            y = Y - R - 78 * S * 4 * u * (1 - u);
          } else if (t >= s0 + AR) { x = L[i + 1].x; y = Y - R; }
          sq = Math.max(sq, amassa(t, s0 + AR, SALTO - AR + 0.04));
        }
                const sy = 1 - 0.2 * sq, sx = 1 + 0.16 * sq;
        set(0, caminho(circulo(16), x, y + R * (1 - sy), 0, sx, sy), corBola);
      } else if (t < QUEDA[0]) {
        // decola e vira avião
        const u = inOutSine(prog(t, VOO[0], VOO[1]));
        const xn = L[n - 1].x;
        const p0 = [xn, Y - R], p1 = [xn + 90 * S, Y - 300 * V], p2 = [xm - 60 * S, Y - 380 * V], p3 = [cx, Y - 250 * V];
        const [x, y] = bezier(p0, p1, p2, p3, u);
        const [x2, y2] = bezier(p0, p1, p2, p3, Math.min(1, u + 0.01));
        const ang = Math.atan2(y2 - y, x2 - x);
        const m = inOut(prog(t, VOO[0], VOO[0] + 0.4));
        set(0, caminho(mistura(circulo(16), AVIAO, m), x, y, ang * m), corBola);
        if (m > 0.6) set(4, caminho(DOBRA, x, y, ang * m), `rgba(166,139,255,${(m - 0.6) / 0.4 * 0.8})`);
      } else if (t < DIV[0]) {
        // cai, vira triângulo e pousa sobre as letras
        const u = prog(t, QUEDA[0], QUEDA[1]);
        const e = u * u;
        const p0 = [cx, Y - 250 * V], p1 = [cx + 120 * S, Y - 240 * V], p2 = [cx + 40 * S, Y - 60 * V], p3 = [cx, Y - 15 * S];
        const [x, y] = bezier(p0, p1, p2, p3, e);
        const [x2, y2] = bezier(p0, p1, p2, p3, Math.min(1, e + 0.01));
        let ang = Math.atan2(y2 - y, x2 - x);
        const m = inOut(prog(t, QUEDA[0] + 0.25, QUEDA[1]));
        const sq = amassa(t, QUEDA[1], 0.18);
        const sy = 1 - 0.16 * sq, sx = 1 + 0.12 * sq;
        set(0, caminho(mistura(AVIAO, TRI, m), x, y + 15 * S * (1 - sy), ang * (1 - m), sx, sy),
          cor(corBola, corDestaque, m));
        if (m < 0.4) set(4, caminho(mistura(DOBRA, poligono([[0, 0], [1, 0], [0, 1]]), 0), x, y, ang * (1 - m), sx, sy), `rgba(166,139,255,${(0.4 - m) / 0.4 * 0.8})`);
      } else if (t < VOLTA(0)) {
        // o triângulo se desfaz em 3 e cada um vira bolinha
        const u = inOut(prog(t, DIV[0], DIV[1]));
        const m = inOut(prog(t, ARREDONDA[0], ARREDONDA[1]));
        const orig = [[-13 * S, 7.5 * S], [0, -15 * S], [13 * S, 7.5 * S]];
        const alvo = [cx - 110 * S, cx, cx + 110 * S];
        for (let k = 0; k < 3; k++) {
          const x = lerp(cx + orig[k][0], alvo[k], u);
          const yTri = lerp(Y - 15 * S + orig[k][1], Y - 7.5 * S, u) - (k === 1 ? 0 : 60 * S * 4 * u * (1 - u));
          const y = lerp(yTri, Y - RP, m);
          const sq = amassa(t, DIV[1], 0.16);
          const sy = 1 - 0.18 * sq;
          set(k + 1, caminho(mistura(TRI_P, circulo(11), m), x, y + 8 * S * (1 - sy), 0, 1 + 0.14 * sq, sy),
            cor(corDestaque, corBola, m));
        }
      } else {
        // as 3 bolinhas voltam pulando para a primeira letra e se juntam numa só
        const alvo = [cx - 110 * S, cx, cx + 110 * S];
        let chegaram = 0, sq = 0;
        for (let k = 0; k < 3; k++) {
          const s0 = VOLTA(k), u = prog(t, s0, s0 + VOLTA_D);
          if (u >= 1) { chegaram++; sq = Math.max(sq, amassa(t, s0 + VOLTA_D, 0.16)); continue; }
          const x = lerp(alvo[k], xm, u);
          const y = lerp(Y - RP, Y - RP, u) - (130 + k * 25) * S * 4 * u * (1 - u);
          set(k + 1, caminho(circulo(11), x, y), corBola);
        }
        if (chegaram) {
          const rs = [0, 12.5 * S, 14.5 * S, R];
          const k = chegaram - 1, tk = VOLTA(k) + VOLTA_D;
          const g = clamp(outBack(prog(t, tk, tk + 0.22)));
          const r = lerp(k === 0 ? RP : rs[k], rs[chegaram], g);
          const sy = 1 - 0.2 * sq, sx = 1 + 0.16 * sq;
          set(0, caminho(circulo(r / S), xm, Y - r + r * (1 - sy), 0, sx, sy), corBola);
        }
      }
      P.forEach((p, i) => (p.style.display = vis[i] ? '' : 'none'));
    }
    return { desenhar, CICLO };
  };
})();
