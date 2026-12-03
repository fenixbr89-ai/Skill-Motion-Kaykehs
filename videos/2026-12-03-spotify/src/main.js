// SOUND IS EVERYTHING — comercial fictício (projeto não oficial) para o Spotify.
// 16:9, 1920×1080 (viewport 960×540 × 2), 30 s. Tudo é função de t (contrato setTime da skill).
// Três "mundos" 3D ligados por transições de câmera:
//   A (0–8 s)   esfera → onda de choque → anéis (C1, C2)
//   B (8–18 s)  equalizador → círculo → túnel (C3, C4)
//   C (18–30 s) player em órbita → convergência → logo (C5, C6)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const W = 960, H = 540, DUR = 30;
const VERDE = 0x1ed760, VERDE_CSS = '#1ED760';
window.VIDEO = { duration: DUR, width: W, height: H };
window.SCENES = [
  { id: 'c01', nome: 'O nascimento do som', start: 0, end: 4, key: 2.9 },
  { id: 'c02', nome: 'A primeira batida', start: 4, end: 8, key: 6.2 },
  { id: 'c03', nome: 'Música em movimento', start: 8, end: 13, key: 10.6 },
  { id: 'c04', nome: 'Entre no seu universo', start: 13, end: 18, key: 15.6 },
  { id: 'c05', nome: 'A experiência Spotify', start: 18, end: 24, key: 21.0 },
  { id: 'c06', nome: 'Assinatura da marca', start: 24, end: 30, key: 28.5 },
];

// ---------- utilidades ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, v) => a + (b - a) * v;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const inOutSine = (v) => -(Math.cos(Math.PI * v) - 1) / 2;
const outExpo = (v) => (v >= 1 ? 1 : 1 - Math.pow(2, -10 * v));
const outCubic = (v) => 1 - Math.pow(1 - v, 3);
const inCubic = (v) => v * v * v;
const inQuad = (v) => v * v;
function spring(t, z = 0.8, w = 9) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// batida: pulso a cada 0,5 s (120 bpm) a partir de 4 s
const beat = (t, from = 4, per = 0.5) => (t < from ? 0 : Math.exp(-(((t - from) % per) / per) * 7));
// alturas das barras tiradas do código Spotify de referência (assets/ref-spotify-code.jpg)
const CODE = [18, 74, 96, 62, 40, 52, 84, 18, 74, 84, 40, 96, 74, 84, 96, 74, 62, 40, 84, 28, 18, 52, 18].map((v) => v / 96);

// ---------- renderer ----------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(window.devicePixelRatio || 2);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
composer.setPixelRatio(window.devicePixelRatio || 2);
composer.setSize(W, H);
const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.5, 0.5, 0.55);
composer.addPass(renderPass);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- ambiente de reflexo (estúdio escuro com softboxes branca e verdes) ----------
function makeEnv() {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x020302);
  const box = (w, h, color, intensity, pos, rot) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos); if (rot) m.rotation.set(...rot); s.add(m);
  };
  box(8, 3, 0xffffff, 3.2, [0, 6, 0], [Math.PI / 2, 0, 0]);
  box(1.2, 10, VERDE, 4, [-7, 0, -2], [0, Math.PI / 2, 0]);
  box(1.2, 10, VERDE, 3, [7, 0, 1], [0, -Math.PI / 2, 0]);
  box(6, 1.0, 0xffffff, 1.6, [0, 1, -8]);
  box(10, 0.6, VERDE, 1.4, [0, -2, 7], [0, Math.PI, 0]);
  const pm = new THREE.PMREMGenerator(renderer);
  return pm.fromScene(s, 0.03).texture;
}
const ENV = makeEnv();

// ---------- texturas geradas ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const glowTex = canvasTex(256, 256, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  r.addColorStop(0.6, 'rgba(255,255,255,0.12)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});
const dotTex = canvasTex(64, 64, (g, w) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});
function bgTex(inner, outer, cx = 0.5, cy = 0.5, rad = 0.75) {
  return canvasTex(512, 288, (g, w, h) => {
    const r = g.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, w * rad);
    r.addColorStop(0, inner); r.addColorStop(1, outer);
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
}
function vinylTex() {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = '#060606'; g.beginPath(); g.arc(256, 256, 256, 0, Math.PI * 2); g.fill();
    for (let r = 250; r > 96; r -= 3.2) {
      g.strokeStyle = `rgba(255,255,255,${0.035 + 0.03 * Math.sin(r * 0.7)})`; g.lineWidth = 1;
      g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.stroke();
    }
    // brilho em cunha (luz do estúdio)
    g.save(); g.globalCompositeOperation = 'lighter';
    const lg = g.createConicGradient(0.6, 256, 256);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.06, 'rgba(255,255,255,0.10)'); lg.addColorStop(0.12, 'rgba(255,255,255,0)');
    lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(0.56, 'rgba(255,255,255,0.10)'); lg.addColorStop(0.62, 'rgba(255,255,255,0)');
    g.fillStyle = lg; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill(); g.restore();
    g.fillStyle = VERDE_CSS; g.beginPath(); g.arc(256, 256, 92, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0b0b0b'; g.beginPath(); g.arc(256, 256, 9, 0, Math.PI * 2); g.fill();
  });
}
// capas abstratas: só verde, preto e branco
function coverTex(seed) {
  const R = mulberry32(seed);
  return canvasTex(384, 384, (g, w) => {
    const v = seed % 4;
    const bg = g.createLinearGradient(0, 0, w, w);
    if (v === 0) { bg.addColorStop(0, '#0a2914'); bg.addColorStop(1, '#1ED760'); }
    else if (v === 1) { bg.addColorStop(0, '#101010'); bg.addColorStop(1, '#22352a'); }
    else if (v === 2) { bg.addColorStop(0, '#1ED760'); bg.addColorStop(1, '#0d5c2b'); }
    else { bg.addColorStop(0, '#f2f2f2'); bg.addColorStop(1, '#a8f0c3'); }
    g.fillStyle = bg; g.fillRect(0, 0, w, w);
    g.globalCompositeOperation = 'source-over';
    const ink = v === 3 ? 'rgba(10,30,18,' : v === 2 ? 'rgba(0,0,0,' : 'rgba(30,215,96,';
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = ink + (0.25 + R() * 0.6) + ')'; g.lineWidth = 3 + R() * 10;
      g.beginPath();
      const y0 = R() * w, a = 20 + R() * 50, k = 0.01 + R() * 0.03, ph = R() * 6;
      for (let x = 0; x <= w; x += 6) g.lineTo(x, y0 + Math.sin(x * k + ph) * a);
      g.stroke();
    }
    g.fillStyle = ink + '0.9)'; g.beginPath(); g.arc(w * (0.2 + R() * 0.6), w * (0.2 + R() * 0.6), 20 + R() * 50, 0, Math.PI * 2); g.fill();
  });
}

// ---------- peças comuns ----------
function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(size, size, 1);
  return s;
}
function particles(n, seed, fn, color = 0x9dffc2, size = 0.06, opacity = 0.9) {
  const R = mulberry32(seed);
  const base = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) base[i] = R();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const mat = new THREE.PointsMaterial({ map: dotTex, color, size, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.userData.update = (t) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < n; i++) {
      const o = fn(base[i * 4], base[i * 4 + 1], base[i * 4 + 2], base[i * 4 + 3], t);
      p[i * 3] = o[0]; p[i * 3 + 1] = o[1]; p[i * 3 + 2] = o[2];
    }
    geo.attributes.position.needsUpdate = true;
  };
  return pts;
}
const matVerde = () => new THREE.MeshPhysicalMaterial({ color: VERDE, emissive: VERDE, emissiveIntensity: 0.1, metalness: 0.25, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 });
const matCromo = () => new THREE.MeshPhysicalMaterial({ color: 0xdfe7e2, metalness: 1, roughness: 0.07, envMapIntensity: 1.6 });
const matNeon = (i = 1.4) => new THREE.MeshBasicMaterial({ color: new THREE.Color(VERDE).multiplyScalar(i), toneMapped: false });
const matVidro = () => new THREE.MeshPhysicalMaterial({ color: 0xbff5d3, metalness: 0, roughness: 0.06, transmission: 1, thickness: 0.6, ior: 1.45, clearcoat: 1, envMapIntensity: 1.5, transparent: true });
function waveRing(R, amp, k, tube, seg = 400) {
  const pts = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const r = R + amp * Math.sin(k * a);
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, amp * 0.6 * Math.cos(k * a * 0.5)));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), seg, tube, 8, true);
}

// =====================================================================
// MUNDO A — C1 nascimento do som, C2 primeira batida
// =====================================================================
const A = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(42, W / H, 0.05, 400) };
A.scene.environment = ENV;
A.scene.background = bgTex('#03100a', '#000000', 0.5, 0.5, 0.7);
A.scene.fog = new THREE.FogExp2(0x000000, 0.018);
{
  const s = A.scene;
  s.add(new THREE.AmbientLight(0xffffff, 0.15));
  const key = new THREE.PointLight(VERDE, 30, 30); key.position.set(0, 0, 0); s.add(key); A.key = key;
  const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(-3, 4, 2); s.add(rim);
  // esfera: casca de vidro + núcleo luminoso
  A.sphere = new THREE.Group(); s.add(A.sphere);
  A.shell = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshPhysicalMaterial({ color: 0x8dffb6, emissive: VERDE, emissiveIntensity: 0.06, metalness: 0, roughness: 0.04, transmission: 0.9, thickness: 1.2, ior: 1.5, clearcoat: 1, envMapIntensity: 2.2, iridescence: 0.25 }));
  A.core = new THREE.Mesh(new THREE.SphereGeometry(0.45, 64, 48), matNeon(1.0));
  A.sphere.add(A.core, A.shell);
  A.halo = glow(VERDE, 6, 0.3); s.add(A.halo);
  // ondas ao redor da esfera
  A.ripples = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.007, 12, 200), matNeon(1.3)); m.material = m.material.clone(); m.material.transparent = true; s.add(m); return m; });
  // onda de choque da explosão
  A.shock = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 16, 256), matNeon(2.2)); A.shock.material.transparent = true; s.add(A.shock);
  A.shockGlow = glow(VERDE, 1, 0); s.add(A.shockGlow);
  // anéis 3D da C2, ao longo de -z
  A.rings = [];
  const R = mulberry32(7);
  for (let i = 0; i < 11; i++) {
    const big = i === 10;
    const rad = big ? 5.2 : 2.8 + R() * 2.2;
    const tipo = big ? 'neon' : ['verde', 'vidro', 'neon', 'cromo'][i % 4];
    const tube = big ? 0.22 : tipo === 'neon' ? 0.05 : 0.16 + R() * 0.1;
    const geo = new THREE.TorusGeometry(rad, tube, 24, 220);
    const mat = tipo === 'verde' ? matVerde() : tipo === 'vidro' ? matVidro() : tipo === 'cromo' ? matCromo() : matNeon(big ? 1.8 : 1.4);
    const m = new THREE.Mesh(geo, mat);
    m.position.set((R() - 0.5) * (big ? 0 : 2.2), (R() - 0.5) * (big ? 0 : 1.4), big ? -55 : -5 - i * 4.8);
    m.userData = { tilt: (R() - 0.5) * 0.5, spin: (R() - 0.5) * 0.8, ph: R() * 6, start: 4.1 + i * 0.12 };
    s.add(m); A.rings.push(m);
  }
  // partículas que atravessam a composição
  A.parts = particles(900, 11, (a, b, c, d, t) => {
    const ang = a * Math.PI * 2, r = 0.8 + b * 7;
    return [Math.cos(ang) * r, Math.sin(ang) * r * 0.8, -60 + ((c * 70 + t * (0.6 + d * 1.4)) % 70)];
  }, 0xaaffcc, 0.05, 0.85);
  s.add(A.parts);
  A.dust = particles(260, 12, (a, b, c, d, t) => [(a - 0.5) * 7, (b - 0.5) * 4, (c - 0.5) * 5 + Math.sin(t * 0.4 + d * 6) * 0.2], 0x7dffad, 0.02, 0.6);
  s.add(A.dust);
}
// posição da câmera: integra a velocidade (mais lenta na C1, acelera na C2) → velocidade contínua
function camZA(t) {
  // C1: v = 0,5 → 1,5 ; C2: v = 1,5 + 2,5·u²
  const t1 = Math.min(t, 4);
  let z = 9 - (0.5 * t1 + 0.125 * t1 * t1);
  if (t > 4) { const u = t - 4; z -= 1.5 * u + (2.5 * u * u * u) / 3; }
  return z;
}
function updateA(t) {
  const c = A.cam;
  const z = camZA(t);
  const roll = lerp(-0.07, 0, inOutSine(prog(t, 0, 4))) + (t > 4 ? Math.sin((t - 4) * 0.9) * 0.05 : 0);
  const x = t < 4 ? Math.sin(t * 0.6) * 0.25 : Math.sin(t * 0.9) * 0.4 * (1 - prog(t, 7, 8));
  const y = t < 4 ? 0.12 : Math.cos(t * 0.7) * 0.3 * (1 - prog(t, 7, 8));
  c.position.set(x, y, z);
  c.up.set(Math.sin(roll), Math.cos(roll), 0);
  c.lookAt(x * 0.3, y * 0.3, z - 10);
  c.fov = lerp(42, 54, inQuad(prog(t, 6, 8))); // abre a lente na aceleração
  c.updateProjectionMatrix();

  // esfera: nasce pequena, respira, comprime e explode em 3,55 s
  const grow = outCubic(prog(t, 0, 2.6));
  const breath = 1 + 0.07 * Math.sin(t * Math.PI * 2 * 0.9) * (t < 3.3 ? 1 : 0);
  const squeeze = 1 - 0.22 * inOut(prog(t, 3.15, 3.55));
  const boom = t >= 3.55;
  const sc = lerp(0.18, 1, grow) * breath * squeeze;
  A.sphere.visible = !boom;
  A.sphere.scale.setScalar(sc);
  A.sphere.rotation.set(t * 0.2, t * 0.35, 0);
  A.core.material.color.set(VERDE).multiplyScalar(lerp(0.35, 1.25, prog(t, 0, 3.5)) * (1 + 0.25 * Math.sin(t * Math.PI * 2 * 0.9)));
  A.key.intensity = boom ? 20 * (1 - prog(t, 3.55, 4.3)) : lerp(3, 20, prog(t, 0, 3.4));
  A.halo.visible = t < 4.3;
  A.halo.scale.setScalar(lerp(1.5, 5.5, grow) * (boom ? 1 + 1.5 * outCubic(prog(t, 3.55, 4.2)) : 1));
  A.halo.material.opacity = boom ? 0.4 * (1 - prog(t, 3.55, 3.9)) : lerp(0.12, 0.38, prog(t, 0, 3.4));
  A.ripples.forEach((r, i) => {
    const per = 1.1, ph = ((t - 0.6 - i * per * 0.25) % per + per) % per / per;
    const on = t > 0.6 && t < 3.55;
    r.visible = on;
    r.scale.setScalar(sc * (1.05 + ph * 1.6));
    r.material.opacity = on ? (1 - ph) * 0.45 * grow : 0;
    r.rotation.set(0.25 * Math.sin(i), 0.3 * Math.cos(i * 2), 0);
  });
  // onda de choque
  const sp = prog(t, 3.55, 4.6);
  A.shock.visible = t > 3.55 && t < 4.6;
  A.shock.scale.setScalar(0.8 + 6 * outCubic(sp));
  A.shock.material.opacity = 1 - sp;
  A.shockGlow.scale.setScalar(2 + 9 * outCubic(sp));
  A.shockGlow.material.opacity = 0.35 * (1 - sp);

  // anéis: aparecem a partir da batida, pulsam no ritmo, giram
  const b = beat(t);
  A.rings.forEach((m, i) => {
    const d = m.userData;
    const e = spring(t - d.start, 0.78, 8);
    m.visible = t > d.start;
    m.scale.setScalar(Math.max(0.001, e) * (1 + 0.07 * b * (i % 2 ? 1 : 0.6)));
    m.rotation.set(d.tilt + Math.sin(t * 0.5 + d.ph) * 0.12, d.tilt * 0.6 + Math.cos(t * 0.4 + d.ph) * 0.12, t * d.spin);
  });
  A.parts.visible = t > 3.6;
  A.parts.material.opacity = 0.85 * prog(t, 3.6, 4.4);
  A.parts.userData.update(t);
  A.dust.userData.update(t);
  A.dust.material.opacity = 0.6 * (1 - prog(t, 3.5, 4.5));
  bloom.strength = lerp(0.55, 0.85, prog(t, 2.5, 3.6)) - (t > 4.5 ? 0.25 : 0);
  bloom.threshold = 0.5;
  renderPass.scene = A.scene; renderPass.camera = c;
}

// =====================================================================
// MUNDO B — C3 equalizador com parallax, C4 túnel
// =====================================================================
const B = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(40, W / H, 0.05, 400) };
B.scene.environment = ENV;
B.scene.background = bgTex('#05140b', '#000000', 0.5, 0.75, 0.8);
B.scene.fog = new THREE.FogExp2(0x010302, 0.022);
{
  const s = B.scene;
  s.add(new THREE.AmbientLight(0xffffff, 0.2));
  const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(4, 8, 6); s.add(d);
  B.gl1 = new THREE.PointLight(VERDE, 22, 30); B.gl1.position.set(-4, 3, 3); s.add(B.gl1);
  B.gl2 = new THREE.PointLight(VERDE, 22, 30); B.gl2.position.set(5, 3, -3); s.add(B.gl2);
  // chão escuro brilhante (reflexo falso: cópia espelhada embaixo + chão semitransparente)
  B.floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x020403, metalness: 0.5, roughness: 0.3, transparent: true, opacity: 0.86, envMapIntensity: 0.6 }));
  B.floor.rotation.x = -Math.PI / 2; s.add(B.floor);
  B.floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshBasicMaterial({ map: glowTex, color: VERDE, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false }));
  B.floorGlow.rotation.x = -Math.PI / 2; B.floorGlow.position.y = 0.01; s.add(B.floorGlow);
  B.mirror = new THREE.Group(); B.mirror.scale.y = -1; s.add(B.mirror);
  B.world = new THREE.Group(); s.add(B.world);

  const unit = new RoundedBoxGeometry(0.5, 1, 0.5, 4, 0.1); unit.translate(0, 0.5, 0);
  B.bars = [];
  const addBar = (x, z, hmax, mat, row, i) => {
    const m = new THREE.Mesh(unit, mat); m.position.set(x, 0, z);
    const r = new THREE.Mesh(unit, mat); r.position.copy(m.position);
    B.world.add(m); B.mirror.add(r);
    B.bars.push({ m, r, hmax, row, i, x, z });
  };
  const gm = matVerde(), cm = matCromo(), dm = new THREE.MeshPhysicalMaterial({ color: 0x0f3a20, emissive: VERDE, emissiveIntensity: 0.04, metalness: 0.6, roughness: 0.25, clearcoat: 1 });
  CODE.forEach((h, i) => addBar((i - 11) * 0.85, 0, 0.6 + h * 4.4, i % 3 === 1 ? cm : gm, 'main', i));
  for (let i = 0; i < 16; i++) addBar(-12 + i * 1.6 + 0.4, 4.2, 0.5 + CODE[(i * 5) % 23] * 1.6, cm, 'front', i);
  for (let i = 0; i < 34; i++) addBar(-16 + i * 1.0, -6, 1.5 + CODE[(i * 7) % 23] * 6, dm, 'back', i);
  for (let i = 0; i < 30; i++) addBar(-18 + i * 1.3, -12, 2 + CODE[(i * 3) % 23] * 8, dm, 'back2', i);

  // objetos geométricos flutuando entre as barras
  const R = mulberry32(21);
  const geos = [new THREE.OctahedronGeometry(0.42), new THREE.IcosahedronGeometry(0.38, 0), new THREE.TorusGeometry(0.34, 0.12, 20, 60), new THREE.DodecahedronGeometry(0.36)];
  B.shapes = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(geos[i % 4], i % 2 ? matCromo() : matVerde());
    const z = [2.2, -3, 1, -8][i % 4];
    m.userData = { x: -11 + i * 1.5 + R(), y: 1.6 + R() * 3.6, z, sp: 0.3 + R() * 1.2, ph: R() * 6, s: 0.7 + R() * 0.6 };
    B.world.add(m); B.shapes.push(m);
  }
  B.parts = particles(700, 31, (a, b, c, dd, t) => [-20 + a * 40, ((b * 9 + t * (0.2 + dd * 0.5)) % 9), -14 + c * 20], 0xb6ffd0, 0.045, 0.8);
  s.add(B.parts);

  // túnel (C4) a partir do círculo formado pelas barras, centro (0, 4.5), ao longo de -z
  B.tunnel = new THREE.Group(); B.tunnel.position.set(0, 4.5, 0); s.add(B.tunnel);
  B.trings = [];
  const RT = mulberry32(44);
  for (let i = 0; i < 24; i++) {
    const z = -5 - i * 4.2;
    const tipo = i % 4;
    let m;
    if (tipo === 0) m = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.035, 12, 240), matNeon(1.6));
    else if (tipo === 1) m = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.16, 20, 240), matCromo());
    else if (tipo === 2) m = new THREE.Mesh(waveRing(3.7, 0.22, 12 + (i % 3) * 4, 0.025), matNeon(1.3));
    else {
      // anel de barras radiais (equalizador circular)
      m = new THREE.Group();
      const n = 40;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const bar = new THREE.Mesh(unit, k % 2 ? gm : cm);
        bar.position.set(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0);
        bar.rotation.z = a - Math.PI / 2;
        bar.scale.set(0.5, 0.5 + CODE[k % 23] * 1.2, 0.5);
        bar.userData.h = 0.5 + CODE[k % 23] * 1.2;
        m.add(bar);
      }
    }
    m.position.z = z;
    m.userData = { z, spin: (RT() - 0.5) * 1.4, tipo };
    B.tunnel.add(m); B.trings.push(m);
  }
  // objeto central: disco musical
  B.disc = new THREE.Group(); B.disc.position.set(0, 0, -104); B.tunnel.add(B.disc);
  const discMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 128), [new THREE.MeshPhysicalMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.2 }), new THREE.MeshPhysicalMaterial({ map: vinylTex(), roughness: 0.25, clearcoat: 1, metalness: 0.2 }), new THREE.MeshPhysicalMaterial({ color: 0x050505 })]);
  discMesh.rotation.x = Math.PI / 2; B.disc.add(discMesh);
  B.discGlow = glow(VERDE, 14, 0.5); B.discGlow.position.z = -0.5; B.disc.add(B.discGlow);
  B.tparts = particles(1200, 51, (a, b, c, dd, t) => {
    const ang = a * Math.PI * 2 + t * 0.3 * (dd - 0.5), r = 0.6 + b * 2.9;
    return [Math.cos(ang) * r, Math.sin(ang) * r, -108 + ((c * 112 + t * 3) % 112)];
  }, 0xc8ffdc, 0.05, 0.9);
  B.tunnel.add(B.tparts);
}
function updateB(t) {
  const c = B.cam;
  const morph = inOut(prog(t, 11.9, 13.0)); // barras → círculo
  // câmera C3: entra avançando (continua o movimento do mundo A) e faz travelling lateral
  const lat = inOutSine(prog(t, 8, 12.6));
  const enter = outExpo(prog(t, 8, 9.4));
  const p3 = new THREE.Vector3(lerp(-10.5, 4.5, lat), lerp(3.4, 2.3, enter), lerp(19, 9.5, enter));
  const l3 = new THREE.Vector3(p3.x + 2.6, 2.6, 0);
  // câmera C4: alinhada ao centro do círculo e acelerando túnel adentro, girando no eixo (roll)
  const u = prog(t, 13, 18);
  const dist = 112 * (0.22 * u + 0.78 * u * u * u);
  const p4 = new THREE.Vector3(Math.sin(u * 3) * 0.25 * u, 4.5 + Math.cos(u * 2.4) * 0.2 * u, 10.5 - dist);
  const l4 = new THREE.Vector3(0, 4.5, p4.z - 12);
  const pos = t < 13 ? p3.clone().lerp(new THREE.Vector3(0, 4.5, 10.5), morph) : p4;
  const look = t < 13 ? l3.clone().lerp(new THREE.Vector3(0, 4.5, -2), morph) : l4;
  const roll = t < 13 ? lerp(0.04, 0, morph) : -1.2 * inQuad(u) * u;
  c.position.copy(pos);
  c.up.set(Math.sin(roll), Math.cos(roll), 0);
  c.lookAt(look);
  c.fov = t < 13 ? lerp(40, 46, morph) : lerp(46, 64, inCubic(u));
  c.updateProjectionMatrix();

  // barras: sobem do chão em sequência e dançam no ritmo
  const b = beat(t);
  for (const bar of B.bars) {
    const delay = 8.05 + (bar.x + 18) * 0.035 + (bar.row === 'main' ? 0 : 0.15);
    const up = spring(t - delay, 0.8, 7);
    const dance = 0.72 + 0.18 * Math.sin(t * 5.2 + bar.i * 1.7) + 0.12 * Math.sin(t * 8.1 + bar.i * 0.9) + 0.14 * b;
    let h = Math.max(0.01, bar.hmax * up * dance);
    if (bar.row === 'main') {
      // morph: cada barra vai para a posição radial no círculo
      const a = Math.PI / 2 - (bar.i / CODE.length) * Math.PI * 2;
      const tx = Math.cos(a) * 2.7, ty = 4.5 + Math.sin(a) * 2.7;
      const mm = clamp(morph * 1.15 - bar.i * 0.006);
      bar.m.position.set(lerp(bar.x, tx, mm), lerp(0, ty, mm), lerp(bar.z, 0, mm));
      bar.m.rotation.set(0, 0, lerp(0, a - Math.PI / 2, mm));
      h = lerp(h, (0.45 + CODE[bar.i] * 1.4) * (0.85 + 0.25 * b), mm);
      bar.r.visible = mm < 0.02;
    } else {
      h *= 1 - morph;
    }
    bar.m.scale.set(1, h, 1); bar.r.scale.set(1, h, 1);
    bar.m.visible = h > 0.012;
  }
  B.mirror.visible = morph < 0.5;
  B.floor.material.opacity = 0.86 * (1 - morph);
  B.floor.visible = morph < 0.99;
  B.floorGlow.material.opacity = 0.08 * (1 - morph);
  for (const m of B.shapes) {
    const d = m.userData;
    const app = spring(t - 8.6 - (d.x + 11) * 0.04, 0.8, 7);
    m.position.set(d.x + morph * (d.x > 0 ? 6 : -6), d.y + Math.sin(t * d.sp + d.ph) * 0.25, d.z);
    m.rotation.set(t * d.sp, t * d.sp * 0.7, 0);
    m.scale.setScalar(Math.max(0.001, app * d.s * (1 - morph)));
  }
  B.parts.userData.update(t);
  B.parts.material.opacity = 0.8 * (1 - morph);
  // túnel
  B.tunnel.visible = morph > 0.05 || t >= 13;
  const tIn = prog(t, 12.4, 13.4);
  const open = inCubic(prog(t, 17.25, 18));
  B.trings.forEach((m, i) => {
    const d = m.userData;
    const show = spring(t - 12.6 - i * 0.05, 0.85, 6) * tIn;
    const s = Math.max(0.001, show) * (1 + 0.05 * b) * (1 + open * 5);
    m.scale.setScalar(s);
    m.rotation.z = t * d.spin;
    if (d.tipo === 3) m.children.forEach((bar, k) => { bar.scale.y = bar.userData.h * (0.7 + 0.3 * Math.sin(t * 6 + k) + 0.25 * b); });
  });
  B.disc.rotation.z = t * 0.6;
  B.disc.rotation.x = 0.0;
  B.discGlow.scale.setScalar(14 + 40 * open);
  B.discGlow.material.opacity = 0.45 + 0.55 * open;
  B.tparts.userData.update(t);
  B.tparts.material.opacity = 0.9 * tIn;
  B.gl1.intensity = 22 * (1 - morph); B.gl2.intensity = 22 * (1 - morph);
  bloom.strength = t < 13 ? 0.5 : lerp(0.6, 1.1, inQuad(u));
  bloom.threshold = 0.5;
  renderPass.scene = B.scene; renderPass.camera = c;
}

// =====================================================================
// MUNDO C — C5 player em órbita, C6 assinatura
// =====================================================================
const C = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(36, W / H, 0.05, 300) };
C.scene.environment = ENV;
C.bgPlayer = bgTex('#0c3019', '#010302', 0.5, 0.48, 0.62);
C.bgLogo = bgTex('#06180d', '#000000', 0.5, 0.4, 0.55);
C.scene.background = C.bgPlayer;
C.scene.fog = new THREE.FogExp2(0x010302, 0.035);
let playerUI = null, iconTex = null;
function buildIconTex() {
  const img = document.getElementById('icone');
  iconTex = new THREE.Texture(img); iconTex.colorSpace = THREE.SRGBColorSpace; iconTex.anisotropy = 8; iconTex.needsUpdate = true;
  return iconTex;
}
function playerTex() {
  // interface conceitual do player (não é a tela real do app)
  const cov = coverTex(8).image;
  return canvasTex(720, 960, (g, w, h) => {
    const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); };
    g.drawImage(document.getElementById('icone'), 56, 48, 40, 40);
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.font = '700 24px Figtree'; g.fillText('Tocando agora', 110, 77);
    const cs = 540, cx = (w - cs) / 2, cy0 = 116;
    g.save(); rr(cx, cy0, cs, cs, 24); g.clip(); g.drawImage(cov, cx, cy0, cs, cs); g.restore();
    g.fillStyle = '#ffffff'; g.font = '800 42px Figtree'; g.fillText('Sound Is Everything', cx, cy0 + cs + 62);
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = '500 27px Figtree'; g.fillText('Sua trilha do dia', cx, cy0 + cs + 100);
    const py = cy0 + cs + 132;
    g.fillStyle = 'rgba(255,255,255,0.22)'; rr(cx, py, cs, 7, 4); g.fill();
    g.fillStyle = VERDE_CSS; rr(cx, py, cs * 0.42, 7, 4); g.fill();
    g.beginPath(); g.arc(cx + cs * 0.42, py + 3.5, 11, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    // controles
    const cy = py + 70;
    g.fillStyle = VERDE_CSS; g.beginPath(); g.arc(w / 2, cy, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.moveTo(w / 2 - 11, cy - 18); g.lineTo(w / 2 + 19, cy); g.lineTo(w / 2 - 11, cy + 18); g.closePath(); g.fill();
    g.fillStyle = '#fff';
    const tri = (x, dir) => { g.beginPath(); g.moveTo(x, cy - 14); g.lineTo(x + dir * 20, cy); g.lineTo(x, cy + 14); g.closePath(); g.fill(); g.fillRect(x + dir * 20 - (dir > 0 ? 0 : 4), cy - 14, 4, 28); };
    tri(w / 2 + 100, 1); tri(w / 2 - 100, -1);
  });
}
{
  const s = C.scene;
  s.add(new THREE.AmbientLight(0xffffff, 0.25));
  const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(3, 6, 5); s.add(d);
  C.pl = new THREE.PointLight(VERDE, 14, 20); C.pl.position.set(0, 0, 2); s.add(C.pl);
  // luzes volumétricas verdes (cones aditivos)
  const coneMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { col: { value: new THREE.Color(VERDE) }, op: { value: 0.3 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; uniform float op; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(abs(dot(vN,vV)),2.5); float a=pow(vUv.y,1.6)*f*op; gl_FragColor=vec4(col*a,a); }',
  });
  C.cones = [];
  [[-4.5, 0.35], [0, 0], [4.5, -0.35], [-9, 0.5], [9, -0.5]].forEach(([x, rz], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 3.2, 16, 48, 1, true), coneMat.clone());
    m.position.set(x, 6, -7 - (i > 2 ? 4 : 0)); m.rotation.z = rz; m.userData.ph = i;
    s.add(m); C.cones.push(m);
  });
  // chão
  C.floor = new THREE.Mesh(new THREE.CircleGeometry(30, 96), new THREE.MeshStandardMaterial({ color: 0x000000, metalness: 0.5, roughness: 0.4, envMapIntensity: 0.08 }));
  C.floor.rotation.x = -Math.PI / 2; C.floor.position.y = -2.4; s.add(C.floor);
  C.floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: glowTex, color: VERDE, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  C.floorGlow.rotation.x = -Math.PI / 2; C.floorGlow.position.y = -2.38; s.add(C.floorGlow);
  // player de vidro
  C.player = new THREE.Group(); s.add(C.player);
  C.slab = new THREE.Mesh(new RoundedBoxGeometry(3.0, 4.0, 0.16, 6, 0.22), new THREE.MeshPhysicalMaterial({ color: 0x9fd9b4, metalness: 0.1, roughness: 0.12, transmission: 0.92, thickness: 0.5, ior: 1.45, clearcoat: 1, envMapIntensity: 1.8, transparent: true }));
  C.player.add(C.slab);
  C.uiPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.6), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }));
  C.uiPlane.position.z = 0.1; C.player.add(C.uiPlane);
  C.uiBack = new THREE.Mesh(new RoundedBoxGeometry(2.86, 3.86, 0.02, 4, 0.18), new THREE.MeshBasicMaterial({ color: 0x07140c, transparent: true, opacity: 0.55 }));
  C.uiBack.position.z = 0.07; C.player.add(C.uiBack);
  C.edge = new THREE.Mesh(new THREE.TorusGeometry(1, 0.01, 6, 4), matNeon(1)); // reservado
  C.energy = glow(VERDE, 0.1, 0); s.add(C.energy);
  // órbita: discos, capas, ondas e peças cromadas
  C.orb = [];
  const vt = vinylTex();
  const vinyl = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.05, 96), [new THREE.MeshPhysicalMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.2 }), new THREE.MeshPhysicalMaterial({ map: vt, roughness: 0.25, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ map: vt, roughness: 0.25, clearcoat: 1 })]); m.rotation.x = Math.PI / 2; g.add(m); return g; };
  const cover = (seed) => new THREE.Mesh(new RoundedBoxGeometry(1.05, 1.05, 0.05, 4, 0.08), [0, 1, 2, 3].map(() => new THREE.MeshPhysicalMaterial({ color: 0x0b0b0b, roughness: 0.3 })).concat([new THREE.MeshPhysicalMaterial({ map: coverTex(seed), roughness: 0.3, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ color: 0x0b0b0b })]));
  const defs = [
    ['vinyl', 3.4, 0.25, 0.55, 0.9, 1.0], ['cover', 3.9, -0.3, 0.42, 1.1, 1, 1], ['vinyl', 4.4, 0.4, 0.35, 2.3, 0.8],
    ['cover', 3.6, 0.15, 0.5, 3.3, 0.9, 2], ['shape', 2.9, -0.2, 0.7, 4.2, 0.5], ['cover', 4.6, -0.12, 0.3, 5.1, 1.1, 3],
    ['vinyl', 3.1, -0.45, 0.62, 5.8, 0.7], ['shape', 4.1, 0.55, 0.45, 0.6, 0.45], ['cover', 3.2, 0.5, 0.58, 2.8, 0.8, 4],
  ];
  const sgeo = [new THREE.OctahedronGeometry(0.4), new THREE.IcosahedronGeometry(0.36)];
  defs.forEach(([tipo, r, tilt, sp, ph, sc, seed], i) => {
    const m = tipo === 'vinyl' ? vinyl() : tipo === 'cover' ? cover(seed) : new THREE.Mesh(sgeo[i % 2], i % 2 ? matCromo() : matVerde());
    m.userData = { tipo, r, tilt, sp, ph, sc, start: 18.7 + i * 0.09 };
    s.add(m); C.orb.push(m);
  });
  C.waves = [waveRing(3.3, 0.08, 18, 0.01), waveRing(3.8, 0.1, 10, 0.012)].map((g, i) => { const m = new THREE.Mesh(g, matNeon(1.2)); m.material.transparent = true; m.userData.i = i; s.add(m); return m; });
  C.parts = particles(600, 71, (a, b, c, d, t) => [(a - 0.5) * 24, -2.8 + ((b * 10 + t * (0.15 + d * 0.3)) % 10), (c - 0.5) * 20 - 3], 0xb6ffd0, 0.045, 0.7);
  s.add(C.parts);
  // C6: explosão, logo
  C.shock = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 16, 256), matNeon(3)); C.shock.material.transparent = true; s.add(C.shock);
  C.burst = particles(900, 81, (a, b, c, d, t) => {
    const age = Math.max(0, t - 24.35), th = a * Math.PI * 2, ph = Math.acos(2 * b - 1), sp = 2 + c * 9;
    const r = sp * (1 - Math.exp(-age * 1.6)) / 1.6;
    return [Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r * 0.7 + 0.4, Math.sin(ph) * Math.sin(th) * r];
  }, 0xd8ffe6, 0.06, 1);
  s.add(C.burst);
  C.logo = new THREE.Group(); C.logo.position.set(0, 0.62, 0); s.add(C.logo);
  C.logoBody = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.16, 160), new THREE.MeshPhysicalMaterial({ color: VERDE, metalness: 0.55, roughness: 0.2, clearcoat: 1, emissive: VERDE, emissiveIntensity: 0.08 }));
  C.logoBody.rotation.x = Math.PI / 2; C.logo.add(C.logoBody);
  C.logoFace = new THREE.Mesh(new THREE.CircleGeometry(1.0, 160), new THREE.MeshPhysicalMaterial({ transparent: true, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xffffff, emissiveIntensity: 0.05 }));
  C.logoFace.position.z = 0.081; C.logo.add(C.logoFace);
  C.logoGlow = glow(VERDE, 6, 0.3); C.logoGlow.position.z = -0.6; C.logo.add(C.logoGlow);
}
function updateC(t) {
  if (!playerUI) {
    playerUI = playerTex(); C.uiPlane.material.map = playerUI; C.uiPlane.material.needsUpdate = true;
    const it = buildIconTex();
    C.logoFace.material.map = it; C.logoFace.material.emissiveMap = it; C.logoFace.material.needsUpdate = true;
  }
  const c = C.cam;
  const isLogo = t >= 24.35;
  const conv = inCubic(prog(t, 23.2, 24.35)); // tudo atraído para o centro
  if (!isLogo) {
    // órbita de ~180° em volta do player
    const th = lerp(-Math.PI / 2, Math.PI / 2, inOutSine(prog(t, 18, 24.35)));
    const rad = lerp(8.8, 7.5, prog(t, 18, 23)) - 2.0 * conv;
    c.position.set(Math.sin(th) * rad, 0.9 + Math.sin(th * 2) * 0.3, Math.cos(th) * rad);
    c.up.set(0, 1, 0);
    c.lookAt(0, 0.05, 0);
    c.fov = 36; c.updateProjectionMatrix();
    C.scene.background = C.bgPlayer;
    // player entra com impacto (mola, sem tremer) e acompanha parte da órbita
    const e = spring(t - 18.15, 0.78, 7.5);
    const ps = Math.max(0.001, lerp(0.5, 0.95, e) * (1 - conv * 0.96));
    C.player.visible = true;
    C.player.scale.setScalar(ps);
    C.player.position.set(0, lerp(-0.6, 0, e) + Math.sin(t * 1.3) * 0.05, lerp(-5, 0, e));
    C.player.rotation.set(lerp(0.5, 0, e) + Math.sin(t * 0.9) * 0.03, th * 0.55 + lerp(-0.9, 0, e), lerp(-0.25, 0, e) + conv * 3);
    const b = beat(t);
    C.orb.forEach((m) => {
      const d = m.userData;
      const app = spring(t - d.start, 0.82, 7);
      const a = d.ph + (t - 18) * d.sp + conv * conv * 9;
      const r = d.r * (1 - conv) * lerp(1.6, 1, app);
      const p = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      p.applyAxisAngle(new THREE.Vector3(1, 0, 0), d.tilt);
      p.y += Math.sin(t * 0.8 + d.ph) * 0.15;
      m.position.copy(p);
      m.visible = t > d.start;
      m.scale.setScalar(Math.max(0.001, app * d.sc * (1 - conv * 0.85) * (1 + 0.05 * b)));
      if (d.tipo === 'vinyl') { m.rotation.set(0.3 + d.tilt, a * 0.5, 0); m.children[0].rotation.y = t * 2.5; }
      else if (d.tipo === 'cover') m.rotation.set(Math.sin(t * 0.7 + d.ph) * 0.3, -a + Math.PI / 2, Math.sin(t * 0.5 + d.ph) * 0.15);
      else m.rotation.set(t * 1.2, t * 0.8, 0);
    });
    C.waves.forEach((m) => {
      const i = m.userData.i;
      const app = outCubic(prog(t, 19.0 + i * 0.3, 20.2 + i * 0.3));
      m.visible = app > 0;
      m.scale.setScalar(Math.max(0.001, app * (1 + 0.06 * b) * (1 - conv)));
      m.rotation.set(Math.PI / 2 + (i ? 0.35 : -0.25), 0, t * (i ? -0.5 : 0.7));
      m.material.opacity = 0.7;
    });
    C.energy.visible = conv > 0;
    C.energy.scale.setScalar(0.5 + 7 * conv);
    C.energy.material.opacity = conv;
    C.pl.intensity = 14 + 160 * conv;
    C.logo.visible = false; C.shock.visible = false; C.burst.visible = false;
    C.cones.forEach((m) => { m.visible = true; m.material.uniforms.op.value = 0.2 + 0.06 * Math.sin(t * 1.5 + m.userData.ph); });
    C.floor.visible = true; C.floorGlow.material.opacity = 0.18;
    C.parts.visible = true;
    bloom.strength = 0.5 + conv * 1.0; bloom.threshold = 0.55;
  } else {
    // C6: explosão de luz, a luz baixa e revela o símbolo; câmera se afasta (pull-out)
    const u = prog(t, 24.35, 30);
    const z = lerp(4.2, 8.6, inOutSine(u));
    c.position.set(Math.sin(u * 2) * 0.25, 0.35, z);
    c.up.set(0, 1, 0);
    c.lookAt(0, -0.12, 0);
    c.fov = 36; c.updateProjectionMatrix();
    C.scene.background = C.bgLogo;
    C.player.visible = false; C.orb.forEach((m) => (m.visible = false)); C.waves.forEach((m) => (m.visible = false));
    const sp = prog(t, 24.35, 25.5);
    C.shock.visible = sp < 1;
    C.shock.scale.setScalar(0.5 + 14 * outCubic(sp));
    C.shock.rotation.set(0.15, 0, 0);
    C.shock.material.opacity = 1 - sp;
    C.burst.visible = t < 27;
    C.burst.userData.update(t);
    C.burst.material.opacity = 1 - prog(t, 24.6, 27);
    C.energy.visible = true;
    C.energy.scale.setScalar(8 * (1 - outCubic(prog(t, 24.35, 25.6))) + 0.1);
    C.energy.material.opacity = 1 - prog(t, 24.35, 25.6);
    const e = spring(t - 24.55, 0.82, 6);
    C.logo.visible = true;
    C.logo.scale.setScalar(Math.max(0.001, lerp(0.7, 1, e)));
    C.logo.rotation.set(Math.sin(t * 0.6) * 0.06, lerp(-0.5, 0, e) + Math.sin(t * 0.5) * 0.12, 0);
    const lum = 1 - prog(t, 24.6, 26.2);
    C.logoFace.material.emissiveIntensity = 0.05 + 1.2 * lum;
    C.logoBody.material.emissiveIntensity = 0.08 + 1.0 * lum;
    C.logoGlow.material.opacity = 0.28 + 0.5 * lum + 0.04 * Math.sin(t * 2);
    C.pl.intensity = 10 + 120 * lum; C.pl.position.set(0, 0.4, 3);
    C.cones.forEach((m) => { m.visible = true; m.material.uniforms.op.value = 0.12 * prog(t, 25, 27); });
    C.floor.visible = true; C.floorGlow.material.opacity = 0.12;
    C.parts.visible = true;
    bloom.strength = 0.45 + 1.2 * lum; bloom.threshold = 0.55;
  }
  C.parts.userData.update(t);
  renderPass.scene = C.scene; renderPass.camera = c;
}

// =====================================================================
// TEXTO (HTML por cima do 3D) e flashes de transição
// =====================================================================
const $ = (id) => document.getElementById(id);
function splitWords(el) {
  const out = [];
  el.querySelectorAll('[data-w]').forEach((s) => out.push(s));
  return out;
}
const TXT = [
  { el: $('t1'), a: 1.0, b: 3.45, modo: 'sobe' },
  { el: $('t2'), a: 4.55, b: 7.45, modo: 'linha' },
  { el: $('t3'), a: 9.0, b: 11.85, modo: 'cinza' },
  { el: $('t4'), a: 13.6, b: 17.15, modo: 'espaco' },
  { el: $('t5'), a: 19.3, b: 23.1, modo: 'sobe' },
  { el: $("t6"), a: 26.0, b: 99, modo: 'letra' },
  { el: $("t7"), a: 27.1, b: 99, modo: 'linha' },
];
TXT.forEach((x) => (x.words = splitWords(x.el)));
function updateText(t) {
  for (const x of TXT) {
    const on = t > x.a - 0.01 && t < x.b + 0.5;
    x.el.style.display = on ? 'block' : 'none';
    if (!on) continue;
    const out = prog(t, x.b, x.b + 0.42);
    x.el.style.opacity = 1 - out;
    x.el.style.filter = out > 0 ? `blur(${out * 10}px)` : 'none';
    x.el.style.transform = `translate(-50%,-50%) scale(${1 + out * 0.06})`;
    const step = x.modo === 'letra' ? 0.045 : 0.09;
    x.words.forEach((w, i) => {
      const p = outExpo(prog(t, x.a + i * step, x.a + i * step + 0.7));
      if (x.modo === 'sobe') { w.style.opacity = p; w.style.filter = `blur(${(1 - p) * 9}px)`; w.style.transform = `translateY(${(1 - p) * 26}px)`; }
      else if (x.modo === 'cinza') { w.style.opacity = Math.min(1, p * 2); w.style.filter = `blur(${(1 - p) * 6}px)`; w.style.color = p < 0.999 ? `rgba(255,255,255,${0.35 + 0.65 * p})` : ''; }
      else if (x.modo === 'letra') { w.style.opacity = p; w.style.filter = `blur(${(1 - p) * 8}px)`; w.style.transform = `translateY(${(1 - p) * 14}px)`; }
      else { w.style.opacity = p; w.style.filter = `blur(${(1 - p) * 8}px)`; }
    });
    if (x.modo === 'linha') {
      const p = outExpo(prog(t, x.a, x.a + 0.9));
      x.el.style.transform = `translate(-50%,-50%) scale(${lerp(1.08, 1, p) + out * 0.06})`;
    }
    if (x.modo === 'espaco') {
      const p = outExpo(prog(t, x.a, x.a + 1.4));
      x.el.style.letterSpacing = `${lerp(0.25, -0.03, p)}em`;
    }
  }
}
// flash: sobe rápido antes do corte e desce depois
function flashAt(t, at, pre, post, peak = 1) {
  if (t < at - pre || t > at + post) return 0;
  return t <= at ? peak * inQuad(prog(t, at - pre, at)) : peak * (1 - outCubic(prog(t, at, at + post)));
}
function updateFlash(t) {
  const f = Math.max(flashAt(t, 3.6, 0.06, 0.35, 0.45), flashAt(t, 8.0, 0.22, 0.55, 1), flashAt(t, 18.0, 0.35, 0.6, 1), flashAt(t, 24.35, 0.25, 1.1, 1));
  $('flash').style.opacity = f;
}

// =====================================================================
window.setTime = function (t) {
  t = clamp(t, 0, DUR - 1e-4);
  if (t < 8) updateA(t);
  else if (t < 18) updateB(t);
  else updateC(t);
  composer.render();
  updateText(t);
  updateFlash(t);
};
window.READY = true;
