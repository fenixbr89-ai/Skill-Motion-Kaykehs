// Efeitos estilo Jean Lino, medidos quadro a quadro nos vídeos dele (Rotta/Wise/Pausa).
// Jarvis para o Claude: usar junto com a direção. 60 fps.

// 1) Mola com overshoot: elemento passa do ponto e volta, igual ao pop do Jean.
//    t de 0 a 1. Retorna progresso com overshoot (pode passar de 1 no meio).
function mola(t, rigidez = 170, amortecimento = 14) {
  const w = Math.sqrt(rigidez);
  const z = amortecimento / (2 * w);
  const wd = w * Math.sqrt(1 - z * z);
  const seg = t; // segundos desde o início
  return 1 - Math.exp(-z * w * seg) * (Math.cos(wd * seg) + (z * w / wd) * Math.sin(wd * seg));
}
// Uso: escala = 0.8 + 0.2 * mola(tempoNaCena)  -> entra menor, passa de 1, assenta em 1.

// 2) Motion blur de movimento: o blur é proporcional à velocidade.
//    Na entrada/saída rápida o elemento borra; ao assentar, fica nítido.
function blurPorVelocidade(velocidadePxPorFrame, maxBlur = 18) {
  return Math.min(maxBlur, Math.abs(velocidadePxPorFrame) * 0.55);
}
// Uso: ctx.filter = `blur(${blurPorVelocidade(v)}px)` ou filter CSS equivalente,
// sempre na direção do movimento quando possível (blur direcional > blur redondo).

// 3) Entrada padrão do Jean: desliza + borra + overshoot, ~0,45s.
//    Saída: acelera borrando e voa para fora, ~0,35s.
function entradaJean(t) {           // t: 0..1 dentro da entrada
  const p = mola(t * 0.9);
  return { progresso: p, blur: (1 - Math.min(1, t * 1.6)) * 14, opacidade: Math.min(1, t * 2.2) };
}
function saidaJean(t) {             // t: 0..1 dentro da saída
  const p = t * t * t;              // acelera
  return { progresso: p, blur: t * 16, opacidade: 1 - t * t };
}

// 4) Cascata: cards entram um empurrando o outro, ~70 ms entre cada um.
const CASCATA_MS = 70;

// 5) Linha se desenhando (rota/gráfico): stroke-dashoffset de total até 0,
//    com easing suave, acompanhando a entrada do card.
function desenharLinha(t) { return 1 - Math.pow(1 - t, 3); } // easeOutCubic

// 6) Respiração contínua: nada fica parado. Escala oscila ±0,6% devagar,
//    deriva de parallax ±6 px, câmera com push-in lento.
function respiracao(tempoSeg, fase = 0) {
  return 1 + Math.sin(tempoSeg * 1.6 + fase) * 0.006;
}
