# Padrão de ritmo aprovado (Jean Lino + Íon Comunicação)

**Este é o padrão de todo vídeo novo do Kayke.** Ele aprovou o vídeo roxo "motion com IA" (12/12/2026) com "ficou muito bom" e, na versão final com narração, deu parabéns e mandou salvar o estilo como referência. Tudo o que fez esse vídeo funcionar está aqui. A versão final aprovada (narração da Manus, legenda entrando com a voz, receita medida e caminho da trilha) está em `references/exemplos.md`, seção "Versão final aprovada". Os dois arquivos juntos são o **estilo de referência**. Se o pedido do momento disser outra coisa, vale o pedido.

- **Modelo para copiar:** `videos/2026-12-12-motion-com-ia/`. A página é `video.html`, o motor `ritmo.js`, o som `sons.py`, as imagens de aprovação `keyframes/` e o vídeo `motion-com-ia.mp4`.
- **Peças prontas:** `scripts/jean.js` (`window.JEAN`).
- **Referências medidas quadro a quadro:**
  - `references/jean/`: Rotta, Wise e Pausa, quadros a 5 fps;
  - `references/ion/`: pranchas da Íon;
  - `references/efeitos-jean-codigo.js`: código original do Jarvis.

## 1. Números do ritmo (medidos no Jean e conferidos no roxo)

| Regra | Valor | No roxo aprovado |
| --- | --- | --- |
| Evento novo (algo entra, sai, troca ou conta) | a cada **0,7 a 1,5 s** | a cada ~0,5–1,2 s |
| Pausa máxima (quase nada mudando) | **0,7 s** | 0,32 s |
| Duração de cena | **nenhuma acima de 3 s**, a maioria 1,5–2,5 s | 1,3–2,5 s, total 28,4 s |
| Cascata (cards, telas, ícones, palavras) | **~70 ms** entre cada (`JEAN.CASCATA`) | 70 ms |
| Corte seco | **zero** | zero |
| Tremida, shake, slam | **zero** | zero |

Medidas do Jean:

| Vídeo | Duração | Maior pausa | Eventos |
| --- | --- | --- | --- |
| Rotta | 20,2 s | ~0,25 s | — |
| Wise | 27,6 s | 0,55 s | a cada 0,7–0,85 s |
| Pausa | 15 s | 0,7 s | — |

## 2. Palco único

- **Um palco só, sem seções.** O vídeo inteiro é um `#persp > #cam` (perspectiva 1400 px, `preserve-3d`) com todos os elementos dentro. Cada peça decide sozinha, em função de `t`, quando aparece, se move e sai. Não existe "trocar de cena": as cenas são só marcas de tempo em `window.SCENES`.
- **As cenas vêm de uma lista:** `ORDEM = [['s01', 1.5], ...]`. O início de cada cena é calculado somando as durações, e mudar uma duração empurra o resto sozinho. `sons.py` lê a mesma lista.
- **Imagens de aprovação no palco único:** para cada id de cena, um `<i id="s01" hidden>` vazio no `body`. O `keyframes.mjs` precisa do id e, quando ele está vazio, confere a área segura na página inteira.
- **Tudo é função de `t`** (mola em forma fechada, sem estado), para cada quadro ser renderizável sozinho.

## 3. Como um elemento vive (nunca entra e fica)

1. **Entra borrado, deslizando com motion blur:** `JEAN.chega(el, t - t0, {dx|dy, escala: 1.25–1.35, rot: -8…-10})`. Entra **grande e torto**, desacelera com **overshoot de mola** (~13%) e assenta nítido.
2. **Vive:** respiração contínua (`JEAN.respira`), balanço leve (`sin`), número contando, linha se desenhando. Nunca 100% parado.
3. **Encolhe e sobe para dar lugar ao próximo.** É o título indo para cima e diminuindo (escala 1,1 → 1, sobe ~34 px) quando o conteúdo chega. Os elementos se acumulam e se empurram.
4. **Sai de um jeito criativo** (ver a seção 5). Nada some com fade mole.

O blur é direcional e proporcional à velocidade: px por quadro × 0,55, máximo 18 (filtro SVG por elemento, `<svg><defs id="mb-defs">` na página). Para caixas que mudam de posição e tamanho, use `JEAN.blurCaixa(el, fn, t)`.

## 4. Um elemento vira a próxima cena (regra do Kayke: em ALGUMAS cenas)

- **A transformação fica muito boa, mas não em todas as cenas: só onde encaixar.** No roxo foram cadeias curtas:
  - palavra "editado." → pílula → card de código → balão do pedido;
  - bolinha → 3 bolinhas → 3 cards → 3 botões de controle;
  - painel → uma das telas → fita de quadros;
  - linha do tempo → barra de progresso → ponto → leque de ícones → estrela → foto → card do perfil.
- **Alternar** cenas com transformação e cenas com troca por saída criativa e virada de fundo. Se tudo se transforma, vira truque. Algo como 1 em cada 2 ou 3 viradas.
- **Como fazer:** a peça tem uma caixa `{x,y,w,h}` por fase. A função de caixa interpola com mola entre elas: `JEAN.lerpB(A, B, mola(t - t0))` + `JEAN.caixa(el, caixa)`. Cor, raio e conteúdo trocam no meio do caminho, com o conteúdo velho saindo e o novo entrando em cascata.

## 5. Saídas criativas (variar, nunca a mesma em seguida)

| Saída | Como | Peça |
| --- | --- | --- |
| Acelera borrando e voa para fora | cúbica, ~0,3–0,38 s, opacidade cai junto | `JEAN.vai(el, e, {dx|dy})` |
| Encolhe girando até sumir no centro | escala → 0, gira 240°, blur pela velocidade | `JEAN.giraSai(el, e, 0.35)` |
| Círculo de cor cobrindo a tela | a partir de um canto ou de um objeto, ~0,45 s | `JEAN.virada('canto'|'ponto', u, ox, oy)` no `clip-path` do fundo novo |
| Onda de cor subindo de baixo | borda inclinada, ~0,45 s | `JEAN.virada('onda', u)` |
| Sugado para o centro | vários elementos convergem e viram uma peça só | caixas + `lerpB` |
| Soprado para longe | cada um para um lado, em cascata | `JEAN.vai` com dx diferente |

**Virada de fundo:** alternar escuro, claro e a cor da marca para marcar as viradas do roteiro, com **uma cor de destaque só**. No roxo foram 12 viradas em 16 cenas. O fundo de cada tom tem um brilho radial que passeia devagar. Dois fundos (`#bg0` e `#bg1`): o novo entra por cima com `clip-path`.

## 6. Um objeto visual por ideia

Nunca só texto. Cada frase do roteiro tem um objeto: card de código, balão, bolinha, cards com ícone, controles deslizantes com número, telas com check, fita de quadros com contador, linha do tempo com keyframes, barra com %, leque de ícones de marca, estrela, foto e card do perfil. Se faltar imagem ou ícone 3D, **pedir ao Jarvis pelo Kayke**, nunca inventar substituto.

## 7. Movimento contínuo

- **Câmera passeando:** um drift global contínuo, mais um empurrão leve em cada cena: `0.035·sin(π·lt/dur)`.
  - `rotateX`: 2,4°;
  - `rotateY`: 3,4°;
  - `translate`: 10 / 6 px;
  - `scale`: 1 + 0,02.
- **Respiração:** `scale = JEAN.respira(t, fase)` em títulos e peças paradas.
- **Linha se desenhando:** `JEAN.desenha(path, p)` em rota, curva, trilho e gráfico. Depois, um ponto anda nela (`getPointAtLength`).
- **Contador contando:** `tabular-nums`, com o valor calculado em `JEAN.q60(t)`. Assim o número troca só entre quadros, nítido e sem dígito fantasma. Vale também para estados que trocam, como Seguir → Seguindo.

## 8. Texto

- **Palavra por palavra**, saindo de um desfoque leve e rápido. Chega grande e torta (escala 1,35, -8°, dy 90), em cascata de 60 ms, e assenta nítida.
- **Destaque só pela cor:** a palavra-chave na cor da marca (mais clara no fundo escuro). Sem caixa, marca-texto, sublinhado, texto digitado ou letra voando de longe.
- A linha fina de apoio tem 0,45 em do título (`.fino`).

## 9. Tela e acabamento

- **Tela cheia, fundo limpo.** Zero enfeite de editor: sem nome de arquivo, play, 00:00, onda de voz, etiquetas, moldura de monitor nem tela de computador. Nada de copiar a moldura 3D da Íon.
- **Conteúdo um pouco menor dentro do quadro, com margem segura para o Instagram.** Nada importante fora da área segura, para o Instagram não cortar texto, legenda nem elemento. A área segura em 1080×1920 é: topo 220, base 420, direita 120 e esquerda 60 px (no palco de 540×960, metade).
  - Como fazer: montar o conteúdo numa área de ~440 px de largura no palco de 540 (x 40–460) ou reduzir o `#cam` para `scale(0.9)`.
  - Conferir com o aviso do `keyframes.mjs`, que no palco único confere a página inteira. **Imagem que der aviso não vai para aprovação sem ajustar.**
  - O roxo aprovado ainda tinha textos encostando na direita e letras grandes passando da base. Os próximos ficam mais para dentro.
- **Full HD de verdade:** palco de 540×960 renderizado com `--scale 2` (1080×1920 nítido, texto e cartão sem pixel). Nunca ampliar imagem pequena.

## 10. Render e qualidade

```bash
node scripts/keyframes.mjs video.html --out keyframes/ && python3 scripts/prancha.py keyframes prancha.jpg   # aprovação antes
node scripts/render.mjs video.html --out video-sem-som.mp4 --fps 60 --sub 4 --parts 4 --mbps 14            # depois de aprovado
python3 sons.py                                                                                              # mistura o som
python3 scripts/checar_ritmo.py motion.mp4 --html video.html && python3 scripts/checar_saltos.py motion.mp4  # confere
```

- **60 fps**, 1080×1920, H.264, yuv420p, faststart.
- **Bitrate alto: 10 a 20 Mbps, ou CRF 18 a 20.** Fundo liso a CRF 18 sai com só ~2,6 Mbps (foi o caso do roxo). Use **`--mbps 14`**, que dá ~11 Mbps em conteúdo real, para o Instagram recomprimir sem pixel.
- `--sub 4`: 4 amostras por quadro, mescladas, dão o motion blur geral. Por cima entra o blur direcional por elemento.
- Um render de 28 s leva ~6 min em 4 partes.

## 11. Som

- **Estrutura padrão:**
  - **narração humana da Manus**;
  - **efeitos sonoros nos momentos-chave, no mesmo quadro do movimento**;
  - **trilha de fundo que some antes do CTA**, para o clique do Seguir e o pop da pílula entrarem no silêncio.
- **Exceção:** o vídeo roxo do perfil saiu sem música e sem narração, por decisão do Kayke naquele vídeo.
- **Efeitos:** primeiro `assets/sons/` (do Kayke), depois `sons-jean/` (WAV). **No máximo 2 por transição**, e poucos no vídeo todo (o roxo teve 11 em 28 s).
  - pop no elemento e na pílula;
  - pops em cascata nos cards (pitch subindo);
  - whoosh só nas transições grandes e no círculo;
  - ding no check;
  - chime no logo;
  - clique no Seguir, com a mãozinha oficial (`assets/cursor-mao.png`) virando Seguindo no quadro do clique.
- **Tempos em segundos dentro da cena:** `sons.py` lê a `ORDEM` do `ritmo.js`, então mudar uma duração não desalinha o som.
- **Narração:** com o áudio da Manus, `scripts/detectar_pausas.py` dá o início de cada frase. Cada cena começa logo depois da frase anterior, e a duração de cada cena na `ORDEM` vem da frase. Mesmo assim, nenhuma cena acima de 3 s: frase longa vira 2 cenas.
- **Trilha:** mixada com fade-out terminando ~1,5–2 s antes do CTA. Volume abaixo da narração.
- **Palavra junto com a voz (feito no roxo final, 12/12/2026):**
  1. `detectar_pausas.py narracao.wav --min 0.12 --adaptativo` dá o início e o fim de cada trecho de fala (preciso).
  2. Uma transcrição palavra por palavra dá a ordem e a posição relativa das palavras (no roxo: Gemini, com o roteiro exato no prompt; o modelo local não baixa neste ambiente).
  3. As palavras de cada frase são reescaladas para caber no trecho medido por energia. O resultado vai para o `ritmo.js` como `NARR = [[palavra, início, fim, frase], ...]`.
  4. Cada título entra palavra por palavra 0,07 s antes da voz. Cada cena começa ~0,17 s antes da primeira palavra da frase dela, e frase longa vira 2 ou 3 cenas.
  5. Animação contínua que precisa seguir a fala (a bolinha) recebe um mapa de tempo: âncoras [tempo do vídeo, tempo da animação] nas palavras-chave, com interpolação monótona (sem tranco).
  6. Os tempos internos que não estão presos a palavras escalam com a duração nova da cena (`at(id, x)`).
- **Trilha:** começa num trecho em que a entrada da batida cai numa virada do vídeo (no roxo, em "pega essa bolinha"), 16 dB abaixo da narração. Cai com fade de 0,25 s logo antes do CTA. Trilha do Pixabay não vai para o GitHub (licença).

## 12. Ordem de trabalho

1. Roteiro: uma frase por tela.
1b. Pedir pelo Kayke os componentes do 21st.dev que o Jarvis separou (`references/componentes-21st.md`) e decidir em que cena entra cada um.
2. Escolher o objeto de cada frase (seção 6).
3. Decidir onde entra a transformação (seção 4) e onde entra a virada de fundo (seção 5).
4. Montar a `ORDEM` e o motor no palco único.
5. Gerar as imagens: **uma imagem por cena, na ordem**, sem aviso de área segura. Mandar e **esperar a aprovação**.
6. Render a 60 fps com `--mbps 14`, depois `sons.py`.
7. Conferir com `checar_ritmo.py`:
   - pausa ≤ 0,7 s;
   - sem corte seco;
   - cenas ≤ 3 s;
   - som no quadro do movimento;
   - quadro do clique: o anterior mostra Seguir e o do clique mostra Seguindo, sem mistura.
8. Entregar com a duração total e a duração de cada cena.
