/* efeitos-jean.js: biblioteca dos efeitos do estilo @eujeanlino (ver references/estilo-jeanlino.md).
 *
 * Tudo é função de t (segundos), como pede scripts/render.mjs. Nada de timers, CSS transition ou random sem semente.
 * Padrão de uso:
 *   const st = J.entra(t, { t0: 1.2 });   // calcula um ESTADO {x,y,s,o,blur,bx,by,rx,ry,rz}
 *   J.aplica(el, st);                      // escreve transform/opacity/filter no elemento
 * Os efeitos que mexem em vários elementos (lista, contador, fechamento...) recebem os elementos e já aplicam.
 * Medidas pensadas para o viewport 540x960 (render a 2x = 1080x1920).
 */
(function () {
  const J = {};

  // ---------- matemática ----------
  J.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  J.lerp = (a, b, p) => a + (b - a) * p;
  J.prog = (t, a, b) => J.clamp((t - a) / (b - a));
  J.ease = {
    lin: (p) => p,
    outCubic: (p) => 1 - Math.pow(1 - p, 3),
    outQuart: (p) => 1 - Math.pow(1 - p, 4),
    outExpo: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
    inCubic: (p) => p * p * p,
    inQuart: (p) => p * p * p * p,
    inOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    inOutSine: (p) => -(Math.cos(Math.PI * p) - 1) / 2,
    inOutQuint: (p) => (p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2),
    outBack: (p, k = 1.7) => 1 + (k + 1) * Math.pow(p - 1, 3) + k * Math.pow(p - 1, 2),
  };
  // mola em forma fechada (0 -> 1). z = amortecimento, w = frequência (rad/s). z 0.65-0.8 = um assentamento leve.
  J.mola = (t, z = 0.72, w = 17) => {
    if (t <= 0) return 0;
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
  };
  // gerador com semente (partículas, pixels)
  J.semente = (a) => () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };

  // ---------- estado -> elemento ----------
  // estado: x,y,z (px), s (escala), sx, sy, rx,ry,rz (graus), o (opacidade), blur (px, igual nos 2 eixos),
  //         bx, by (blur direcional, px), br (brilho, 1 = normal)
  const BASE = { x: 0, y: 0, z: 0, s: 1, sx: 1, sy: 1, rx: 0, ry: 0, rz: 0, o: 1, blur: 0, bx: 0, by: 0, br: 1 };
  J.estado = (o = {}) => Object.assign({}, BASE, o);
  J.soma = (a, b) => ({ // compõe dois estados (b em cima de a)
    x: a.x + b.x, y: a.y + b.y, z: a.z + b.z, s: a.s * b.s, sx: a.sx * b.sx, sy: a.sy * b.sy,
    rx: a.rx + b.rx, ry: a.ry + b.ry, rz: a.rz + b.rz, o: a.o * b.o, blur: a.blur + b.blur,
    bx: a.bx + b.bx, by: a.by + b.by, br: a.br * b.br,
  });

  let svgDefs = null, nFiltro = 0;
  function defs() {
    if (svgDefs) return svgDefs;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', 0); svg.setAttribute('height', 0);
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svgDefs = document.createElementNS(svg.namespaceURI, 'defs');
    svg.appendChild(svgDefs); document.body.appendChild(svg);
    return svgDefs;
  }
  // blur direcional: um filtro SVG por elemento (feGaussianBlur com desvio x,y diferentes)
  function filtroDir(el) {
    if (el._fDir) return el._fDir;
    const id = 'jdir' + nFiltro++;
    const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    f.setAttribute('id', id); f.setAttribute('x', '-50%'); f.setAttribute('y', '-50%');
    f.setAttribute('width', '200%'); f.setAttribute('height', '200%');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    const g = document.createElementNS(f.namespaceURI, 'feGaussianBlur');
    f.appendChild(g); defs().appendChild(f);
    el._fDir = { id, g };
    return el._fDir;
  }
  J.aplica = (el, e) => {
    if (!el) return;
    e = Object.assign({}, BASE, e);
    // rotação 3D só quando existe: elemento com rotateX/Y (mesmo 0) sob perspective é rasterizado pelo Chrome
    // em baixa resolução e esticado -> texto e bordas pixelados no vídeo
    const r3 = e.rx || e.ry ? `rotateX(${e.rx}deg) rotateY(${e.ry}deg) ` : '';
    el.style.transform =
      `translate3d(${e.x}px,${e.y}px,${e.z}px) ${r3}rotateZ(${e.rz}deg) ` +
      `scale(${e.s * e.sx},${e.s * e.sy})`;
    el.style.opacity = J.clamp(e.o);
    el.style.visibility = e.o <= 0.003 ? 'hidden' : 'visible';
    const f = [];
    if (e.bx > 0.3 || e.by > 0.3) {
      const d = filtroDir(el);
      d.g.setAttribute('stdDeviation', `${(e.bx / 2).toFixed(2)} ${(e.by / 2).toFixed(2)}`);
      f.push(`url(#${d.id})`);
    }
    if (e.blur > 0.2) f.push(`blur(${e.blur.toFixed(2)}px)`);
    if (e.br !== 1) f.push(`brightness(${e.br})`);
    el.style.filter = f.length ? f.join(' ') : 'none';
  };

  // velocidade de uma função de estado (px por segundo) -> blur direcional automático
  // fator 0.012: a 1500 px/s dá ~18 px de rastro, como nos vídeos de referência
  J.comRastro = (fn, t, k = 0.012, max = 40) => {
    const a = fn(t), b = fn(t - 1 / 60);
    const vx = (a.x - b.x) * 60, vy = (a.y - b.y) * 60;
    a.bx = (a.bx || 0) + Math.min(max, Math.abs(vx) * k);
    a.by = (a.by || 0) + Math.min(max, Math.abs(vy) * k);
    // zoom rápido também borra (vale para "whip zoom" de câmera)
    const vs = Math.abs(a.s - b.s) * 60;
    a.blur = (a.blur || 0) + Math.min(max, vs * 9 * k * 60);
    return a;
  };

  // ---------- 1. entrada com blur e mola (todo elemento entra assim) ----------
  // de: estado inicial relativo (ex.: {y:160} = vem de 160 px abaixo). blur inicial 24 px.
  J.entra = (t, { t0 = 0, de = { y: 140 }, blur = 22, z = 0.72, w = 17, fade = 0.18 } = {}) => {
    const dt = t - t0;
    if (dt <= 0) return J.estado({ o: 0 });
    const p = J.mola(dt, z, w);           // posição: mola (pode passar um pouco)
    const q = J.ease.outCubic(J.clamp(dt / 0.42)); // foco e opacidade: sem passar do ponto
    const ini = J.estado(de);
    return J.estado({
      x: J.lerp(ini.x, 0, p), y: J.lerp(ini.y, 0, p), z: J.lerp(ini.z, 0, p),
      s: J.lerp(ini.s, 1, p), rx: J.lerp(ini.rx, 0, p), ry: J.lerp(ini.ry, 0, p), rz: J.lerp(ini.rz, 0, p),
      o: J.clamp(dt / fade), blur: blur * (1 - q),
    });
  };
  // ---------- 2. saída whip (rápida, acelera, rastro na direção) ----------
  J.sai = (t, { t0 = 0, dur = 0.28, para = { y: -260 }, blur = 10 } = {}) => {
    const p = J.ease.inCubic(J.prog(t, t0, t0 + dur));
    const f = J.estado(para);
    return J.estado({
      x: f.x * p, y: f.y * p, z: f.z * p, s: J.lerp(1, f.s, p), rx: f.rx * p, ry: f.ry * p, rz: f.rz * p,
      o: 1 - J.ease.inQuart(p), blur: blur * p,
    });
  };
  // entra + sai num só estado, com rastro automático pela velocidade
  J.vida = (t, ent, sai) => J.comRastro((tt) => {
    const a = J.entra(tt, ent);
    return sai && tt > sai.t0 ? J.soma(a, J.sai(tt, sai)) : a;
  }, t);

  // ---------- 3. cascata ----------
  J.cascata = (els, t, t0, passo, fn) => els.forEach((el, i) => J.aplica(el, fn(t, t0 + i * passo, i)));

  // ---------- 4. eco / ghosting (cópias atrasadas com opacidade caindo) ----------
  // cria n clones atrás do elemento; depois J.eco(obj, t, fnEstado, {passo, opac})
  J.criaEco = (el, n = 4) => {
    const clones = [];
    for (let i = 0; i < n; i++) {
      const c = el.cloneNode(true);
      c.removeAttribute('id'); c.classList.add('j-eco');
      c.style.pointerEvents = 'none';
      el.parentNode.insertBefore(c, el);
      clones.push(c);
    }
    return { el, clones };
  };
  J.eco = (obj, t, fn, { passo = 0.045, opac = [0.45, 0.28, 0.16, 0.08], liga = 1 } = {}) => {
    J.aplica(obj.el, fn(t));
    obj.clones.forEach((c, i) => {
      const e = fn(t - (i + 1) * passo);
      e.o *= (opac[i] ?? 0.05) * liga;
      J.aplica(c, e);
    });
  };

  // ---------- 5. texto digitado com cursor ----------
  // partes: string ou [{t:'Para ', c:''}, {t:'onde', c:'chave'}]. cps = letras por segundo.
  J.digita = (el, partes, t, { t0 = 0, cps = 11, cursor = true, apaga = null, corCursor = null } = {}) => {
    if (typeof partes === 'string') partes = [{ t: partes }];
    const total = partes.reduce((n, p) => n + [...p.t].length, 0);
    let n = Math.floor(J.clamp((t - t0) * cps, 0, total));
    if (apaga != null && t > apaga) n = Math.max(0, total - Math.floor((t - apaga) * cps * 1.6));
    let html = '', resto = n;
    for (const p of partes) {
      const letras = [...p.t], k = Math.min(resto, letras.length);
      if (k > 0) html += `<span class="${p.c || ''}">${letras.slice(0, k).join('')}</span>`;
      resto -= k;
    }
    const digitando = t >= t0 && n < total;
    const piscaOn = digitando || Math.floor((t - t0) * 2.2) % 2 === 0;
    if (cursor && t >= t0 - 0.25 && piscaOn)
      html += `<span class="j-cursor" style="${corCursor ? 'background:' + corCursor : ''}"></span>`;
    if (el._html !== html) { el.innerHTML = html; el._html = html; }
    return n / total;
  };

  // ---------- 6. letras entrando com blur, uma a uma (ex.: logo "wepink") ----------
  J.preparaLetras = (el) => {
    if (el._letras) return el._letras;
    const txt = el.textContent; el.textContent = '';
    el._letras = [...txt].map((ch) => {
      const s = document.createElement('span');
      s.textContent = ch; s.style.display = 'inline-block'; s.style.whiteSpace = 'pre';
      el.appendChild(s); return s;
    });
    return el._letras;
  };
  J.letrasBlur = (el, t, { t0 = 0, passo = 0.045, de = { x: 26, s: 1.25 }, blur = 14 } = {}) => {
    J.preparaLetras(el).forEach((s, i) =>
      J.aplica(s, J.entra(t, { t0: t0 + i * passo, de, blur, z: 0.85, w: 22, fade: 0.12 })));
  };

  // ---------- 6b. palavras surgindo do blur, no lugar (jeito das referências do Kayke e do Spotify) ----------
  // cada palavra aparece parada no lugar, saindo do desfoque, uma depois da outra, sem pular nem crescer.
  // Proibido: marca-texto, fantasma descendo, digitação letra a letra, letras voando com escala.
  J.preparaPalavras = (el) => {
    if (el._palavras) return el._palavras;
    const txt = el.textContent.trim(); el.textContent = '';
    el._palavras = txt.split(/\s+/).map((w, i) => {
      if (i) el.appendChild(document.createTextNode(' '));
      const s = document.createElement('span'); s.textContent = w; s.style.display = 'inline-block';
      el.appendChild(s); return s;
    });
    return el._palavras;
  };
  J.textoBlur = (el, txt, t, { t0 = 0, dur = 0.45, blur = 14 } = {}) => {
    if (el._txt !== txt) { el.textContent = txt; el._txt = txt; }
    const p = J.ease.outCubic(J.prog(t, t0, t0 + dur));
    el.style.opacity = p; el.style.filter = p < 1 ? `blur(${(blur * (1 - p)).toFixed(2)}px)` : 'none';
  };
  J.palavrasBlur = (el, t, { t0 = 0, passo = 0.13, dur = 0.42, blur = 14, y = 0 } = {}) => {
    J.preparaPalavras(el).forEach((s, i) => {
      const p = J.ease.outCubic(J.prog(t, t0 + i * passo, t0 + i * passo + dur));
      J.aplica(s, J.estado({ o: p, blur: blur * (1 - p), y: y * (1 - p) }));
    });
  };

  // ---------- 7. palavras se espalhando (saída "explode" em 3D, com blur) ----------
  // alvos: [{x,y,z,rz}] por palavra
  J.espalha = (els, t, { t0 = 0, dur = 0.55, alvos = [] } = {}) => {
    els.forEach((el, i) => J.aplica(el, J.comRastro((tt) => {
      const p = J.ease.inOutCubic(J.prog(tt, t0, t0 + dur));
      const a = Object.assign({ x: 0, y: 0, z: 0, rz: 0 }, alvos[i]);
      return J.estado({ x: a.x * p, y: a.y * p, z: a.z * p, rz: a.rz * p, o: 1 - J.ease.inQuart(J.prog(tt, t0 + dur * 0.6, t0 + dur * 1.2)) });
    }, t, 0.01)));
  };

  // ---------- 8. palavra fantasma (cópia apagada repetida abaixo / letra gigante ao fundo) ----------
  // use J.criaEco + J.eco com fn que desloca em y. Atalho estático:
  J.fantasma = (clones, t, { t0 = 0, dy = 52, opac = [0.18, 0.08] } = {}) => {
    clones.forEach((c, i) => {
      const e = J.entra(t, { t0: t0 + 0.08 * (i + 1), de: { y: -dy * (i + 1) * 0.6 }, blur: 16 });
      e.y += dy * (i + 1); e.o *= opac[i] ?? 0.05;
      J.aplica(c, e);
    });
  };

  // ---------- 9. contador com dígitos rolando (odômetro) ----------
  // el recebe colunas de dígitos. fmt: {casas, prefixo, sufixo, milhar:'.', decimal:','}
  // fixo: true -> dígito da frente que zera fica invisível mas guarda o lugar (o número nunca pula nem recentraliza)
  J.criaContador = (el, { digitos = 2, casas = 0, prefixo = '', sufixo = '', milhar = '.', decimal = ',', fixo = false } = {}) => {
    el.innerHTML = ''; el.classList.add('j-contador');
    const add = (html, cls) => { const s = document.createElement('span'); s.className = cls; s.innerHTML = html; el.appendChild(s); return s; };
    if (prefixo) add(prefixo, 'j-fixo');
    const cols = [];
    const total = digitos + casas;
    for (let i = 0; i < total; i++) {
      const pos = total - 1 - i - casas; // potência de 10
      if (i > 0 && i === digitos) add(decimal, 'j-fixo');
      else if (i > 0 && i < digitos && (digitos - i) % 3 === 0 && milhar) add(milhar, 'j-fixo');
      const col = add('', 'j-col');
      const fita = document.createElement('span'); fita.className = 'j-fita';
      fita.innerHTML = '01234567890'.split('').map((d) => `<span>${d}</span>`).join('');
      col.appendChild(fita);
      cols.push({ col, fita, pos });
    }
    if (sufixo) add(sufixo, 'j-fixo');
    el._cont = { cols, digitos, fixo };
    return el;
  };
  J.contador = (el, t, { t0 = 0, dur = 0.6, de = 0, ate = 100, ease = J.ease.outCubic, rolar = true } = {}) => {
    const c = el._cont;
    // valor preso ao quadro de 30 fps: o render mistura 2 subquadros (motion blur) e, se o número mudasse
    // entre eles, os dígitos saíam sobrepostos (o Kayke reprovou: "R$ 634,36" com dígitos fantasmas)
    // o tmix do render junta os subquadros 2n-1 e 2n (60 fps) no quadro n: arredondar PRA CIMA põe os dois no mesmo valor
    // J.prende (opcional): o vídeo informa o tempo do quadro quando o relógio dele é deformado (ex.: respiros
    // cortados no Sobra+); sem isso os 2 subquadros caíam em valores diferentes e o número saía com fantasma
    t = J.prende ? J.prende(t) : Math.ceil(t * 30 - 1e-6) / 30;
    const v = (tt) => J.lerp(de, ate, ease(J.prog(tt, t0, t0 + dur)));
    const val = v(t), vel = Math.abs(val - v(t - 1 / 60)) * 60;
    const menor = Math.pow(10, c.cols[c.cols.length - 1].pos); // 1, 0.1, 0.01...
    c.cols.forEach(({ col, fita, pos }, i) => {
      const p = Math.pow(10, pos);
      // odômetro: a última coluna rola contínua; as outras só giram quando a de baixo passa do 9
      // contas em unidades inteiras da menor casa (centavos etc.): evita 1085,00 virar 1.085,10 por arredondamento
      const u = Math.round((val / menor) * 1e6) / 1e6, pu = Math.round(p / menor);
      // coluna rápida demais (mais de 9 dígitos por segundo) não rola: troca seco, nítido.
      // Kayke reprovou o rolar rápido com blur ("um quadrado desfocado, muito feio").
      const rola = false && rolar && vel / p < 9; // dígito sempre nítido: troca seco, nunca meio rolado
      let d;
      if (i === c.cols.length - 1) d = rola ? u % 10 : Math.floor(u) % 10;
      else {
        d = Math.floor(u / pu) % 10;
        const resto = u % pu, falta = pu - 1; // ex.: p=10 -> roda quando unidades > 9
        if (rola) d += J.clamp(resto - falta);
      }
      const vazio = pos >= 1 && val < p && i < c.digitos - 1; // sem zeros à esquerda
      if (c.fixo) col.style.visibility = vazio ? 'hidden' : ''; else col.style.display = vazio ? 'none' : '';
      fita.style.transform = `translateY(${-(d / 11) * 100}%)`;
      fita.style.filter = 'none'; // sem blur nos dígitos
    });
    // separador de milhar antes do primeiro dígito visível some junto (evita "R$ .212,37")
    let viuCol = false, viuVisivel = false;
    for (const ch of el.children) {
      if (ch.classList.contains('j-col')) { viuCol = true; if (ch.style.display !== 'none' && ch.style.visibility !== 'hidden') viuVisivel = true; }
      else if (viuCol) { if (c.fixo) ch.style.visibility = viuVisivel ? '' : 'hidden'; else ch.style.display = viuVisivel ? '' : 'none'; }
    }
    return val;
  };

  // ---------- 10. anel / pílula com contorno que se desenha (SVG com pathLength=1) ----------
  J.traco = (path, p) => {
    path.setAttribute('pathLength', 1);
    path.style.strokeDasharray = '1 1';
    path.style.strokeDashoffset = String(1 - J.clamp(p));
  };

  // ---------- 11. nascer de um ponto de luz ----------
  // luz: elemento circular branco com glow; el: o que nasce. Retorna o estado de el.
  J.nasceLuz = (luz, el, t, { t0 = 0 } = {}) => {
    const p = J.prog(t, t0, t0 + 0.22);
    const s = J.lerp(0.2, 2.4, J.ease.outCubic(p));
    J.aplica(luz, J.estado({ s, o: p < 1 ? Math.sin(p * Math.PI) * 1.2 : 0, blur: 2 + 8 * p }));
    const e = J.entra(t, { t0: t0 + 0.08, de: { s: 0.4 }, blur: 18, z: 0.62, w: 20 });
    e.br = 1 + 1.6 * (1 - J.ease.outCubic(J.prog(t, t0 + 0.08, t0 + 0.5)));
    J.aplica(el, e);
  };

  // ---------- 12. morph de forma (um retângulo vira outro: barra -> pílula, ícone -> busca, bolha -> tela) ----------
  // de/para: {x,y,w,h,r,cor}. x,y = centro. Escreve left/top/width/height direto (é o próprio objeto mudando).
  J.morfo = (el, t, { t0 = 0, dur = 0.45, de, para, ease = J.ease.inOutCubic, mola = false } = {}) => {
    const p = mola ? J.mola(t - t0, 0.75, 15) : ease(J.prog(t, t0, t0 + dur));
    const L = (k) => J.lerp(de[k], para[k], p);
    const w = L('w'), h = L('h');
    el.style.left = L('x') - w / 2 + 'px'; el.style.top = L('y') - h / 2 + 'px';
    el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.borderRadius = L('r') + 'px';
    if (de.cor && para.cor) el.style.background = J.misturaCor(de.cor, para.cor, J.clamp(p));
    return p;
  };
  J.misturaCor = (a, b, p) => `color-mix(in srgb, ${b} ${(p * 100).toFixed(1)}%, ${a})`;

  // ---------- 13. linha que se desenha + ponto na ponta ----------
  J.linha = (path, t, { t0 = 0, dur = 0.6, ponto = null, ease = J.ease.inOutCubic } = {}) => {
    const p = ease(J.prog(t, t0, t0 + dur));
    J.traco(path, p);
    if (ponto) {
      const L = path.getTotalLength(), pt = path.getPointAtLength(L * p);
      ponto.setAttribute('cx', pt.x); ponto.setAttribute('cy', pt.y);
      ponto.style.opacity = p > 0 && p < 1 ? 1 : 0;
    }
    return p;
  };

  // ---------- 14. câmera por keyframes (whip zoom, pull back, tilt 3D) ----------
  // keys: [{t, x,y,s,rx,ry,rz, e:'inOutCubic'}]. Rastro automático: zoom/pan rápidos borram.
  J.trilha = (keys, t) => {
    if (t <= keys[0].t) return J.estado(keys[0]);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b.t) {
        const p = (J.ease[b.e || 'inOutCubic'])(J.prog(t, a.t, b.t));
        const o = {};
        for (const k of ['x', 'y', 'z', 's', 'rx', 'ry', 'rz', 'o']) o[k] = J.lerp(a[k] ?? BASE[k], b[k] ?? BASE[k], p);
        return J.estado(o);
      }
    }
    return J.estado(keys[keys.length - 1]);
  };
  J.camera = (el, keys, t, k = 0.008) => J.aplica(el, J.comRastro((tt) => J.trilha(keys, tt), t, k));

  // ---------- 15. lista olho de peixe (centro nítido e maior, bordas pequenas e borradas) ----------
  // itens: elementos empilhados; rolagem(t) -> deslocamento em px. alturaItem, centroY.
  J.olhoDePeixe = (itens, t, { rolagem, alturaItem = 66, centroY = 480, raio = 260, foco = null, focoP = 0 } = {}) => {
    const off = rolagem(t), vel = Math.abs(off - rolagem(t - 1 / 60)) * 60;
    itens.forEach((el, i) => {
      const y = i * alturaItem - off;
      const d = J.clamp(Math.abs(y + 0 - (centroY - 0)) / raio, 0, 1.4);
      const k = 1 - d * d;
      let o = J.clamp(0.25 + 0.75 * k), blur = 7 * d * d, s = J.lerp(0.78, 1.08, J.clamp(k));
      if (foco != null && i !== foco) { o *= 1 - focoP; blur += 10 * focoP; }
      J.aplica(el, J.estado({ y: y - centroY + 0, s, o, blur, by: Math.min(30, vel * 0.02) }));
    });
  };

  // ---------- 16. wipes ----------
  J.wipeCirculo = (el, t, { t0 = 0, dur = 0.3, cx = '50%', cy = '50%', ease = J.ease.inCubic } = {}) => {
    const p = ease(J.prog(t, t0, t0 + dur));
    el.style.clipPath = `circle(${(p * 120).toFixed(2)}% at ${cx} ${cy})`;
    el.style.visibility = p > 0 ? 'visible' : 'hidden';
    return p;
  };
  // forma de seta/triângulo subindo de baixo e tomando a tela (o "verde" do vídeo de mensagens)
  J.wipeSeta = (el, t, { t0 = 0, dur = 0.4 } = {}) => {
    const p = J.ease.inCubic(J.prog(t, t0, t0 + dur));
    const ponta = J.lerp(105, -60, p), base = J.lerp(110, 40, p), larg = J.lerp(4, 140, p);
    el.style.clipPath = `polygon(${50 - larg}% 130%, ${50 - larg}% ${base}%, 50% ${ponta}%, ${50 + larg}% ${base}%, ${50 + larg}% 130%)`;
    el.style.visibility = p > 0 ? 'visible' : 'hidden';
    return p;
  };
  // faixas horizontais subindo em cascata (entrada de bloco de cor)
  J.wipeFaixas = (faixas, t, { t0 = 0, passo = 0.045, dur = 0.3 } = {}) => {
    faixas.forEach((f, i) => {
      const p = J.ease.outCubic(J.prog(t, t0 + (faixas.length - 1 - i) * passo, t0 + (faixas.length - 1 - i) * passo + dur));
      f.style.transform = `scaleY(${p})`; f.style.opacity = J.clamp(p * 1.5);
    });
  };
  // barra que atravessa (faixa com rastro forte, vira o próximo elemento)
  J.flash = (el, t, { t0 = 0, dur = 0.12, max = 1 } = {}) => {
    const p = J.prog(t, t0, t0 + dur);
    el.style.opacity = p > 0 && p < 1 ? Math.sin(p * Math.PI) * max : 0;
  };

  // ---------- 17. explosão de pixels (quadradinhos coloridos, glitch) ----------
  J.pixels = (canvas, t, { t0 = 0, dur = 0.35, n = 260, cores = ['#ff4d6d', '#ffffff', '#4dd6ff', '#7dffb0'], semente = 7, tam = [2, 6] } = {}) => {
    const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const p = J.prog(t, t0, t0 + dur);
    if (p <= 0 || p >= 1) return;
    const r = J.semente(semente);
    for (let i = 0; i < n; i++) {
      const ang = r() * Math.PI * 2, dist = (0.08 + r() * 0.9) * Math.max(W, H) * 0.55;
      const vida = 0.25 + r() * 0.75;
      const q = J.clamp(p / vida);
      const x = W / 2 + Math.cos(ang) * dist * J.ease.outCubic(q), y = H / 2 + Math.sin(ang) * dist * J.ease.outCubic(q);
      const s = (tam[0] + r() * (tam[1] - tam[0])) * (W / 540);
      ctx.globalAlpha = (1 - q) * (r() > 0.15 ? 0.9 : 0.4);
      ctx.fillStyle = cores[Math.floor(r() * cores.length)];
      ctx.fillRect(Math.round(x), Math.round(y), s, s);
    }
    ctx.globalAlpha = 1;
  };

  // ---------- 18. brilho pulsante (halo radial atrás do ícone) ----------
  J.pulso = (halo, t, { t0 = 0, periodo = 0.9, min = 0.85, max = 1.15 } = {}) => {
    const dt = t - t0;
    if (dt < 0) { halo.style.opacity = 0; return; }
    const ent = J.ease.outCubic(J.clamp(dt / 0.25));
    const ph = (Math.sin((dt / periodo) * Math.PI * 2) + 1) / 2;
    halo.style.opacity = ent * J.lerp(0.65, 1, ph);
    halo.style.transform = `scale(${J.lerp(min, max, ph) * J.lerp(0.4, 1, ent)})`;
  };
  // anel que pinga (expande e some) em volta de um ícone
  J.ping = (anel, t, { t0 = 0, periodo = 0.9, escala = 1.9 } = {}) => {
    const dt = t - t0;
    if (dt < 0) { anel.style.opacity = 0; return; }
    const p = (dt % periodo) / periodo;
    anel.style.transform = `scale(${J.lerp(1, escala, J.ease.outCubic(p))})`;
    anel.style.opacity = (1 - p) * 0.8;
  };

  // ---------- 19. botão de vidro com luz passando por dentro ----------
  J.luzVidro = (luz, t, { periodo = 1.4, larg = 260 } = {}) => {
    const p = (t % periodo) / periodo;
    luz.style.transform = `translateX(${J.lerp(-larg, larg, J.ease.inOutSine(p))}px)`;
  };

  // ---------- 20. cursor + clique ----------
  // keys [{t,x,y}], cliques [t...]. Retorna quanto o botão afunda (0..1) para usar em J.clique.
  // el: use sempre <div class="j-mao"></div> (a mãozinha do Kayke, assets/cursor-mao.png); x,y = ponta do dedo.
  J.cursor = (el, t, keys, cliques = []) => {
    const e = J.trilha(keys.map((k) => Object.assign({ e: 'inOutCubic' }, k)), t);
    let afunda = 0;
    for (const c of cliques) { const d = t - c; if (d > -0.06 && d < 0.18) afunda = Math.max(afunda, Math.sin(J.clamp((d + 0.06) / 0.24) * Math.PI)); }
    e.s = 1 - 0.18 * afunda;
    J.aplica(el, e);
    return afunda;
  };
  J.clique = (btn, t, tc, extra = {}) => {
    const d = t - tc;
    let s = 1;
    if (d > -0.05 && d < 0) s = 1 - 0.08 * J.prog(d, -0.05, 0);
    else if (d >= 0) s = 1 - 0.08 * (1 - J.ease.outCubic(J.prog(d, 0, 0.25))); // volta lisa, sem balançar
    J.aplica(btn, J.soma(J.estado({ s }), J.estado(extra)));
    return d >= 0;
  };

  // ---------- 21. dissolver com distorção (papel rasgando / líquido) ----------
  // filtro SVG turbulence + displacement; a escala sobe e o elemento some
  let nDis = 0;
  J.criaDissolver = (el, { freq = 0.035, semente = 3 } = {}) => {
    const id = 'jdis' + nDis++;
    const ns = 'http://www.w3.org/2000/svg';
    const f = document.createElementNS(ns, 'filter');
    f.setAttribute('id', id); f.setAttribute('x', '-30%'); f.setAttribute('y', '-30%'); f.setAttribute('width', '160%'); f.setAttribute('height', '160%');
    f.innerHTML = `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${semente}" result="n"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/>`;
    defs().appendChild(f);
    el._dis = { id, map: f.querySelector('feDisplacementMap') };
  };
  J.dissolver = (el, t, { t0 = 0, dur = 0.45, max = 90 } = {}) => {
    const p = J.ease.inCubic(J.prog(t, t0, t0 + dur));
    el._dis.map.setAttribute('scale', (p * max).toFixed(1));
    el.style.filter = p > 0 ? `url(#${el._dis.id}) blur(${(p * 6).toFixed(1)}px)` : 'none';
    el.style.opacity = 1 - J.ease.inQuart(p);
  };

  // ---------- 22. barras de gráfico (cascata com mola, destaque com glow) ----------
  J.barras = (barras, t, { t0 = 0, passo = 0.035, alturas, base = 0 } = {}) => {
    barras.forEach((b, i) => {
      const p = J.mola(t - t0 - i * passo, 0.7, 16);
      b.style.height = Math.max(0, alturas[i] * p) + 'px';
      b.style.opacity = J.clamp((t - t0 - i * passo) / 0.1);
    });
  };

  // ---------- 23. raios (sunburst) atrás de uma palavra ----------
  J.raios = (el, t, { t0 = 0, dur = 0.5, giro = 8 } = {}) => {
    const p = J.prog(t, t0, t0 + dur);
    el.style.opacity = p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
    el.style.transform = `rotate(${(t - t0) * giro}deg) scale(${J.lerp(0.8, 1.3, p)})`;
  };

  // ---------- 24. guias de design (linhas, caixa com alças e medida, estilo Figma) ----------
  // guia: {linhas:[el...], caixa:el, medida:el}. Linhas atravessam a tela, depois a caixa abre na palavra.
  J.guias = (g, t, { t0 = 0, ate = 99 } = {}) => {
    g.linhas.forEach((l, i) => {
      const p = J.ease.outExpo(J.prog(t, t0 + i * 0.05, t0 + i * 0.05 + 0.4));
      const v = l.dataset.eixo === 'v';
      l.style.transform = v ? `scaleY(${p})` : `scaleX(${p})`;
      l.style.opacity = t > ate ? 1 - J.prog(t, ate, ate + 0.15) : 0.9;
    });
    const pc = J.ease.outCubic(J.prog(t, t0 + 0.35, t0 + 0.6));
    g.caixa.style.opacity = t > ate ? 0 : pc;
    g.caixa.style.transform = `scale(${J.lerp(1.08, 1, pc)})`;
    if (g.medida) g.medida.style.opacity = t > ate ? 0 : J.prog(t, t0 + 0.2, t0 + 0.35);
  };

  // ---------- 25. seletor com pílula deslizando (esticando no meio do caminho) ----------
  // posicoes: [{x,w}] em px; trocas: [{t, i}]
  J.seletor = (pilula, t, posicoes, trocas, { dur = 0.32 } = {}) => {
    let ant = posicoes[trocas[0].i], atual = ant, p = 1;
    for (let k = 1; k < trocas.length; k++) {
      if (t >= trocas[k].t) { ant = posicoes[trocas[k - 1].i]; atual = posicoes[trocas[k].i]; p = J.prog(t, trocas[k].t, trocas[k].t + dur); }
    }
    const e = J.ease.inOutCubic(p);
    const x = J.lerp(ant.x, atual.x, e), w = J.lerp(ant.w, atual.w, e) + Math.sin(p * Math.PI) * Math.abs(atual.x - ant.x) * 0.35;
    pilula.style.left = x - w / 2 + 'px'; pilula.style.width = w + 'px';
    pilula.style.filter = p > 0 && p < 1 ? `url(#${filtroDir(pilula).id})` : 'none';
    filtroDir(pilula).g.setAttribute('stdDeviation', `${(Math.sin(p * Math.PI) * 4).toFixed(2)} 0`);
  };

  // ---------- 26. órbita com profundidade de campo (flores/ícones em volta do logo) ----------
  // itens: [{el, ang, raio, vel, z}] -> o que está "na frente" fica nítido, o de trás borra
  J.orbita = (itens, t, { cx = 0, cy = 0, inclina = 0.35 } = {}) => {
    itens.forEach((it) => {
      const a = it.ang + t * (it.vel ?? 0.4);
      const x = cx + Math.cos(a) * it.raio, prof = Math.sin(a);
      const y = cy + prof * it.raio * inclina + (it.dy || 0);
      const foco = Math.abs(prof - (it.foco ?? 0.6));
      J.aplica(it.el, J.estado({ x, y, s: J.lerp(0.8, 1.15, (prof + 1) / 2), blur: foco * 7, o: J.lerp(0.75, 1, (prof + 1) / 2) }));
      it.el.style.zIndex = prof > 0 ? 3 : 1;
    });
  };

  // ---------- 27. spray de partículas (borrifada) ----------
  J.spray = (canvas, t, { t0 = 0, dur = 0.9, n = 220, cor = '255,105,180', semente = 11, ox = 0.7, oy = 0.35, ang = -2.6, abre = 0.6 } = {}) => {
    const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const dt = t - t0;
    if (dt <= 0) return;
    const r = J.semente(semente);
    for (let i = 0; i < n; i++) {
      const nasce = r() * dur * 0.5, vida = 0.5 + r() * 0.8, a = ang + (r() - 0.5) * abre, v = (0.25 + r() * 0.6) * W;
      const q = (dt - nasce) / vida;
      if (q <= 0 || q >= 1) { r(); continue; }
      const d = v * J.ease.outCubic(q);
      const x = ox * W + Math.cos(a) * d, y = oy * H + Math.sin(a) * d - q * q * 20;
      const raio = (1.5 + r() * 9) * (W / 540) * (0.5 + q);
      const g = ctx.createRadialGradient(x, y, 0, x, y, raio);
      g.addColorStop(0, `rgba(${cor},${0.35 * (1 - q)})`); g.addColorStop(1, `rgba(${cor},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, raio, 0, Math.PI * 2); ctx.fill();
    }
  };

  // ---------- 28. borda RGB (aberração cromática) que gira ----------
  J.bordaRGB = (el, t, { forca = 3 } = {}) => {
    const a = t * 5;
    const dx = Math.cos(a) * forca, dy = Math.sin(a) * forca;
    el.style.boxShadow = `${dx}px ${dy}px 0 rgba(255,60,120,.85), ${-dx}px ${-dy}px 0 rgba(60,220,255,.85), 0 10px 30px rgba(0,0,0,.6)`;
  };

  // ---------- 29. pontinhos "digitando..." ----------
  J.digitando = (pontos, t, { periodo = 0.6 } = {}) => {
    pontos.forEach((p, i) => {
      const f = ((t / periodo) - i * 0.18) % 1;
      const s = Math.sin(J.clamp(f) * Math.PI);
      p.style.transform = `translateY(${-4 * s}px)`; p.style.opacity = 0.45 + 0.55 * s;
    });
  };

  // ---------- 30. check que pula (círculo com escala elástica + traço do ✓) ----------
  J.check = (circulo, traco, t, { t0 = 0 } = {}) => {
    const s = J.mola(t - t0, 0.5, 18);
    J.aplica(circulo, J.estado({ s: Math.max(0, s), o: J.clamp((t - t0) / 0.08) }));
    J.traco(traco, J.ease.outCubic(J.prog(t, t0 + 0.12, t0 + 0.4)));
  };

  // ---------- 31. fechamento padrão: "Me siga" + Seguir -> Seguindo, depois "Comente PALAVRA" ----------
  // Monta o HTML dentro de 'raiz' e devolve um objeto para J.fechamento(obj, t, t0).
  // dados: {handle, sub, palavra, cor, corTexto, corSobre (texto em cima da cor), avatar (url ou ''), direct, escuro:true}
  J.criaFechamento = (raiz, d) => {
    // padrão do Kayke: nome "Kayke.hs" sem @ e a foto dele (assets/kayke-avatar.jpg). Chamar depois de J.css.
    d = Object.assign({ handle: 'Kayke.hs', avatar: (J._raizAssets || '.') + '/kayke-avatar.jpg' }, d);
    d.handle = String(d.handle).replace(/^@/, '');
    const cor = d.cor || '#1f7bff', ct = d.corTexto || '#111', sobre = d.corSobre || '#ffffff';
    if (d.escuro) raiz.classList.add('j-fech-escuro');
    raiz.classList.add('j-fech');
    raiz.innerHTML = `
      <div class="j-f-titulo" style="color:${cor}">Me siga</div>
      <div class="j-f-card"><div class="j-f-av" style="${d.avatar ? `background-image:url(${d.avatar})` : ''}"></div>
        <div class="j-f-nomes"><b>${d.handle}</b><small>${d.sub || ''}</small></div>
        <div class="j-f-btn" style="background:${cor};color:${sobre}"><span class="j-f-seguir">Seguir</span><span class="j-f-seguindo">Seguindo</span></div></div>
      <div class="j-f-titulo2" style="color:${cor}"></div>
      <div class="j-f-pilula" style="background:${cor};color:${sobre}"><span>${d.palavra}</span></div>
      <div class="j-f-direct">${d.direct || 'que eu te mando no seu direct'}</div>
      <div class="j-f-cursor j-mao"></div>`;
    const q = (s) => raiz.querySelector(s);
    return { raiz, cor, ct, sobre, d, t1: q('.j-f-titulo'), card: q('.j-f-card'), btn: q('.j-f-btn'), seguir: q('.j-f-seguir'),
      seguindo: q('.j-f-seguindo'), t2: q('.j-f-titulo2'), pil: q('.j-f-pilula'), dir: q('.j-f-direct'), cur: q('.j-f-cursor') };
  };
  // duração total ~5,2 s a partir de t0
  // o (opcional): tempos de cada parte, para encaixar numa fala gravada. Padrão = fechamento original.
  J.fechamento = (f, t, t0, o = {}) => {
    const r = t - t0;
    const { card = 0.45, curIn = 0.9, clique = 1.55, comente = 2.85, pilula = 0.6, direct = 1.15 } = o;
    // parte 1: Me siga
    const sai1 = o.sai1 ?? 2.55;
    const st1 = (tt) => (tt - t0 > sai1 ? J.sai(tt, { t0: t0 + sai1, dur: 0.25, para: { y: -40 }, blur: 18 }) : J.estado());
    // legenda sai do desfoque no lugar: nunca digitada, nunca deslizando (regra do Kayke)
    J.palavrasBlur(f.t1, t, { t0: t0 + 0.05, passo: 0.16 });
    const pTit = J.prog(t, t0 + 0.6, t0 + 0.9);
    f.t1.style.color = J.misturaCor(f.cor, f.ct, pTit); // título fica escuro quando o card chega
    J.aplica(f.t1, J.comRastro(st1, t));
    J.aplica(f.card, J.comRastro((tt) => J.soma(J.entra(tt, { t0: t0 + card, de: { y: 120 }, blur: 20 }), st1(tt)), t));
    const tc = t0 + clique, sol = Math.min(0.65, sai1 - clique - 0.25);
    J.cursor(f.cur, t, [{ t: t0 + curIn, x: 140, y: 180, o: 0 }, { t: t0 + curIn + 0.1, x: 120, y: 150, o: 1 }, { t: tc, x: 0, y: 0, o: 1 },
      { t: tc + sol, x: 30, y: 60, o: 1 }, { t: tc + sol + 0.25, x: 60, y: 120, o: 0 }], [tc]);
    const foi = J.clique(f.btn, t, tc);
    const pb = J.ease.outCubic(J.prog(t, tc, tc + 0.18));
    f.btn.style.background = J.misturaCor(f.cor, 'rgba(0,0,0,0)', pb);
    f.btn.style.color = J.misturaCor(f.sobre, f.ct, pb);
    f.seguir.style.opacity = 1 - pb; f.seguindo.style.opacity = pb;
    // parte 2: Comente PALAVRA
    const t2 = t0 + comente;
    J.textoBlur(f.t2, 'Comente', t, { t0: t2 });
    f.t2.style.color = J.misturaCor(f.cor, f.ct, J.prog(t, t2 + 0.75, t2 + 1.0));
    f.t2.style.visibility = t >= t2 - 0.2 ? 'visible' : 'hidden';
    // ponto azul que vira a pílula
    const pp = J.ease.outCubic(J.prog(t, t2 + pilula, t2 + pilula + 0.35)); // sem mola: nada balança
    const w = J.lerp(14, 150, J.clamp(pp)), h = J.lerp(14, 40, J.clamp(pp));
    f.pil.style.width = w + 'px'; f.pil.style.height = h + 'px';
    f.pil.style.opacity = t > t2 + pilula - 0.05 ? 1 : 0;
    f.pil.firstChild.style.opacity = J.prog(t, t2 + pilula + 0.35, t2 + pilula + 0.5);
    J.textoBlur(f.dir, f.d.direct || 'que eu te mando no seu direct', t, { t0: t2 + direct, blur: 10 });
    return foi;
  };

  // ---------- 32. cenas ----------
  // J.cenas([{id, ini, fim, fn(t local, t global)}]) -> setTime
  J.cenas = (lista) => (t) => {
    for (const c of lista) {
      const el = document.getElementById(c.id);
      const on = t >= c.ini && t < c.fim;
      el.style.display = on ? 'block' : 'none';
      if (on && c.fn) c.fn(t - c.ini, t);
    }
  };

  // CSS base dos componentes (fonte: assets/fontes)
  J.css = (raizFontes = 'fontes') => {
    const raizAssets = raizFontes.replace(/\/?fontes\/?$/, '') || '.';
    J._raizAssets = raizAssets;
    const s = document.createElement('style');
    s.textContent = `
      @font-face{font-family:Poppins;font-weight:400;src:url(${raizFontes}/poppins-latin-400-normal.woff2)}
      @font-face{font-family:Poppins;font-weight:500;src:url(${raizFontes}/poppins-latin-500-normal.woff2)}
      @font-face{font-family:Poppins;font-weight:600;src:url(${raizFontes}/poppins-latin-600-normal.woff2)}
      @font-face{font-family:Poppins;font-weight:700;src:url(${raizFontes}/poppins-latin-700-normal.woff2)}
      @font-face{font-family:Poppins;font-weight:800;src:url(${raizFontes}/poppins-latin-800-normal.woff2)}
      @font-face{font-family:Playfair;font-style:italic;font-weight:500;src:url(${raizFontes}/playfair-display-latin-500-italic.woff2)}
      .j-cursor{display:inline-block;width:.07em;height:.95em;margin-left:.04em;vertical-align:-.1em;background:currentColor}
      .j-contador{display:inline-flex;align-items:baseline;font-variant-numeric:tabular-nums}
      .j-col{display:inline-block;height:1.15em;overflow:hidden;line-height:1.15em;vertical-align:bottom}
      .j-fita{display:flex;flex-direction:column}
      .j-fita span{height:1.15em;line-height:1.15em;text-align:center}
      .j-fech{position:absolute;inset:0;font-family:Poppins,sans-serif}
      .j-fech .j-f-titulo,.j-fech .j-f-titulo2{position:absolute;left:0;right:0;top:372px;text-align:center;font-weight:600;font-size:46px;letter-spacing:-.02em}
      .j-fech .j-f-card{position:absolute;left:50%;top:452px;width:400px;margin-left:-200px;height:76px;border-radius:20px;background:#fff;
        box-shadow:0 14px 40px rgba(0,0,0,.10);display:flex;align-items:center;gap:14px;padding:0 16px}
      .j-fech .j-f-av{width:46px;height:46px;border-radius:50%;background:#222 center/cover}
      .j-fech .j-f-nomes{flex:1;display:flex;flex-direction:column;line-height:1.15}
      .j-fech .j-f-nomes b{font-weight:600;font-size:19px;color:#111}.j-fech .j-f-nomes small{font-size:13px;color:#888}
      .j-fech .j-f-btn{position:relative;width:104px;height:38px;border-radius:19px;color:#fff;font-weight:600;font-size:16px}
      .j-fech .j-f-btn span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
      .j-fech .j-f-pilula{position:absolute;left:50%;top:452px;transform:translate(-50%,-50%);border-radius:24px;color:#fff;
        display:flex;align-items:center;justify-content:center;font-weight:700;font-size:21px;letter-spacing:.02em;overflow:hidden;white-space:nowrap}
      .j-fech .j-f-direct{position:absolute;left:0;right:0;top:488px;text-align:center;font-size:16px;color:#666}
      .j-fech-escuro .j-f-card{background:#16191f;box-shadow:0 14px 40px rgba(0,0,0,.5)}
      .j-fech-escuro .j-f-nomes b{color:#f2f4f7}.j-fech-escuro .j-f-direct{color:#8a93a0}
      .j-fech .j-f-cursor{position:absolute;left:402px;top:496px}
      /* cursor padrão do Kayke: a mãozinha (assets/cursor-mao.png, 385x422, ponta do dedo em 38,4% x 2%) */
      .j-mao{width:34px;height:37px;background:url(${raizAssets}/cursor-mao.png) center/contain no-repeat;
        transform-origin:38.4% 2%;filter:drop-shadow(0 3px 6px rgba(0,0,0,.28))}
    `;
    document.head.appendChild(s);
  };

  window.J = J;
})();
