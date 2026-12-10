# Técnica: HTML/CSS 3D quadro a quadro

A página não "toca" sozinha. Para cada quadro, o script chama `setTime(t)` e tira um screenshot no Chrome headless. Assim todo render é idêntico e qualquer quadro pode ser gerado sozinho.

## Contrato da página

```js
window.VIDEO = { duration: 38.5, width: 540, height: 960 }; // viewport; saída = 2× (1080×1920)
window.SCENES = [ { id: 'c01', start: 0, end: 2.8 }, ... ];  // usado por keyframes.mjs (opcional: key)
window.setTime = function (t) { /* mostra as cenas visíveis em t e aplica todos os estilos */ };
```

Para 16:9: `{ width: 960, height: 540 }` → 1920×1080.

Regras:

1. Tudo que aparece é **função de `t`**. Nada de `Date.now()`, `requestAnimationFrame`, timers, `transition`/`@keyframes` do CSS ou `Math.random()` sem semente.
2. Aleatório (prédios do mapa, partículas): gerador com semente, ex. `mulberry32(42)`.
3. Fontes e imagens locais (pasta `assets/` do projeto), carregadas antes do 1º quadro (`document.fonts.ready`).
4. Todas as cenas construídas uma vez no DOM; `setTime` liga/desliga (`display`) e posiciona.
5. IDs de SVG únicos por cena (`c03-rota`, `c07-grad`...).
6. Animar `transform`, `opacity`, `filter`, `clip-path`; evitar `left/top/width/height` em movimento.

## Estrutura de cena

```
#palco (540×960, overflow hidden)
 └ .cena#c03
    ├ .fundo          ← tela inteira, FORA do conteúdo reduzido
    └ .safe           ← scale(0.74), origem 50% 41.7% (área segura) + perspective 1500px
       └ .camera      ← efeitos de câmera (assets/camera.js), preserve-3d
          └ elementos (celular, cards, textos)
```

- **Zoom em torno de um ponto:** `translate(px,py) scale(s) translate(-px,-py)` **com `transform-origin: 0 0`**; com a origem no centro, use `dx = px - largura/2`, `dy = py - altura/2` no lugar de px/py (`camera.js` já faz isso). Errar a origem faz tudo escorregar na diagonal. Nunca mudar `transform-origin` no meio (gera salto).
- 3D: `transform-style: preserve-3d` do `.safe` até o elemento.
- Desfoque de profundidade em camada separada, não no elemento que também gira.

## Render

```bash
node scripts/keyframes.mjs video.html --out keyframes/      # imagens para aprovação + aviso de área segura
python3 scripts/prancha.py keyframes/ prancha.jpg
node scripts/render.mjs video.html --out video.mp4 --parts 2  # 60 → 30 fps com motion blur, 2 Chromes
node scripts/render.mjs video.html --out trecho.mp4 --start 12 --end 16.5   # só um trecho
python3 scripts/checar_saltos.py video.mp4
```

Saída: H.264, crf 18, yuv420p, faststart. ~2 min para 12 s em 2 partes; ~10–12 min para 45 s.

Emendar trechos re-renderizados:

```bash
printf "file 'a.mp4'\nfile 'b.mp4'\nfile 'c.mp4'\n" > lista.txt
ffmpeg -f concat -safe 0 -i lista.txt -c copy final.mp4
```

## Variações em lote (mesmo vídeo, textos diferentes)

Para o mesmo modelo em várias versões (cidades, produtos, preços), deixar os textos e cores num objeto no topo da página e ler da URL:

```js
const P = Object.assign({ cidade: 'Campinas', preco: '49,90', cor: '#2F6BFF' },
  JSON.parse(decodeURIComponent(location.hash.slice(1) || '{}')));
document.documentElement.style.setProperty('--marca', P.cor);
```

```bash
for c in Campinas Santos Sorocaba; do
  cp video.html "v-$c.html"   # ou um servidor local com #{"cidade":"..."} na URL
done
```

O caminho mais simples é gerar um HTML por versão (substituindo os valores) e renderizar cada um.

## Legendas (só quando pedirem)

- Texto com tempos: `[{ "texto": "eu crio", "ini": 0.12, "fim": 0.48 }, ...]` (da transcrição da narração ou digitado pela pessoa).
- Blocos de **até 2 linhas**, centralizados em x=540, linhas equilibradas; um bloco por frase (quebra em `.` `?` `:`; frase longa vira mais de um bloco). Palavra-chave só muda de **cor** (azul da marca); sem caixa atrás.
- Posição: parte de baixo da área segura (acima dos 420 px da base). O conteúdo da cena some antes da faixa da legenda (máscara), para a legenda nunca ficar em cima de elementos.
- Tudo calculado em `setTime(t)` como o resto.

### Entrada padrão (estilo Muse): o bloco inteiro entra de uma vez, em cascata

Não revelar palavra por palavra no tempo da fala. Quando o bloco começa (início da primeira palavra), **todas as palavras entram numa cascata rápida da esquerda para a direita**: cada uma começa 0,07 s depois da anterior, vai de transparente e desfocada (9 px) até nítida em ~0,24 s, sem subir nem mexer de lugar. O bloco inteiro fica legível em menos de 1 s.

```js
// bl.a = início do bloco; bl.ws = palavras do bloco (na ordem)
bl.ws.forEach((w, i) => {
  const x = t - (bl.a + i * 0.07);
  const po = easeOut(x / 0.14), pb = easeOut(x / 0.24);
  w.el.style.opacity = x < 0 ? 0 : po;
  w.el.style.filter = pb < 1 ? `blur(${9 * (1 - pb)}px)` : 'none';
});
```

Saída: nos últimos 0,3 s do bloco ele desliza para a esquerda (~700 px) com desfoque **horizontal** (filtro SVG `feGaussianBlur stdDeviation="12 0"`) e some, enquanto o próximo bloco entra com a mesma cascata.

## Bugs conhecidos

| Sintoma | Causa | Solução |
| --- | --- | --- |
| Texto branco dentro do app em cena escura | herdou a cor da cena | definir `color` na tela do app |
| Gradiente/rota sumindo em outra cena | ID de SVG repetido | prefixar IDs por cena |
| Salto no meio de um zoom | troca de `transform-origin` | translate/scale/translate |
| Tudo escorregando na diagonal durante o zoom | translate/scale/translate com a origem no centro | origem `0 0`, ou ponto relativo ao centro |
| Retângulo aparecendo na transição | fundo dentro do `.safe` | fundo fora do conteúdo reduzido |
| Card cortado pelo celular | mesmo plano Z | translateZ ~110 px extra no card |
| Contorno da rota aparece antes de desenhar | só o traço de cima tem dash | aplicar `strokeDasharray`/`offset` nos dois traços |
| Chicote lateral entre duas cenas claras parece corte | só a cena nova se move | a cena que sai se move junto, mesma curva |
| Primeiro quadro da transição pula | estado de saída ≠ estado de entrada | `checar_saltos.py` e igualar os dois lados |
| Cena congelada | `setTime` não atualiza algo, ou a cena acabou antes do fim | conferir com `checar_saltos.py` |
