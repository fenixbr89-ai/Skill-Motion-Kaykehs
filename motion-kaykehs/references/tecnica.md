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
- **Nunca mais de 2 linhas de legenda na tela** (regra do Kayke). Frase longa vira blocos seguidos de até 2 linhas; com 2 linhas, quebrar onde elas ficam mais parecidas e sem separar um destaque ("passo a passo").
- **Estilo padrão = legenda do Muse** (o Kayke pediu "igual o vídeo do Muse"):
  - Fonte e tamanho: Inter Display Bold (OFL), ~60 px a 1080 de largura, entrelinha ~1,07 e espaçamento -0,02em. Todas as linhas com o mesmo tamanho e peso.
  - Cores: texto #0D101F e palavras de destaque só na cor da marca. **Sem oval, rabisco ou caixa.**
  - **Tempo:** o bloco inteiro aparece em cascata assim que a frase começa a ser falada, **1 palavra a cada ~0,07 s**. As palavras **não esperam ser faladas**: no Muse, "Agora o Muse, o novo agente de IA da Meta, faz por você!" aparece inteira em ~0,9 s, enquanto a voz leva 4 s.
  - **Cada palavra:** surge no lugar já definido (o bloco é diagramado antes), saindo de um desfoque forte (~8 px a 540 de largura) e subindo ~4 px.
    - Fica **escura logo de cara**, com a opacidade cheia em ~0,12 s, e nítida em ~0,2 s (curva que desacelera).
    - Assim a palavra já revelada fica preta e firme, e só a da frente está desfocada.
  - **Não usar:** tom cinza que escurece aos poucos (o Kayke achou estranho), palavras esperando a fala (lento demais) ou passo de 0,025 s com entrada longa (tudo embolado).
  - Para conferir: pôr o trecho do Muse e o nosso empilhados (`ffmpeg vstack`), começando no mesmo instante, e comparar quadro a quadro.
  - Saída: o bloco inteiro desliza para a esquerda acelerando, com borrão de movimento só na horizontal (`feGaussianBlur stdDeviation="x 0"`), em ~0,3 s. O bloco seguinte entra logo depois.
  - Implementação de referência: `montarLegendas()` em `videos/2026-12-08-motion-no-claude-igual/video.html`.
- Posição: parte de baixo da área segura (acima dos 420 px da base).
- Tudo calculado em `setTime(t)` como o resto.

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
