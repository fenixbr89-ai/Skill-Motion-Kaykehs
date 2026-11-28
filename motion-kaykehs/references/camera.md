# Câmera

Dois modos. Pergunte no briefing qual a pessoa quer.

- **Calma (padrão):** zoom contínuo leve (1 → 1,09) e leve inclinação, até o fim da cena. Nunca parada. Sem subir.
- **Muito efeito de câmera (só quando pedirem):** cada cena com um movimento de câmera marcado, variando de cena para cena, e transições feitas pela própria câmera.

Implementação pronta em `assets/camera.js`:

```js
// x = progresso da cena (0..1); a curva já vem aplicada dentro de cada efeito
camera(el.querySelector('.camera'), 'orbita', lt / dur, { forca: 1 });
// combinar efeitos (as transformações se somam na ordem):
camera(cam, ['aproximar', 'rolar'], lt / dur);
```

**Centro do zoom (`px`, `py`) no assunto da cena** (o título ou o produto). Se o centro ficar abaixo do texto, o texto sobe durante o zoom.

A perspectiva fica no `.safe` (pai da `.camera`), então efeitos 3D (órbita, grua, dolly) funcionam com o celular e os cards em 3D real.

## Catálogo

| Efeito | Nome em `camera.js` | O que faz | Bom para |
| --- | --- | --- | --- |
| Calma | `calma` | zoom 1 → 1,09, inclina 1,2° | padrão de toda cena |
| Aproximar (push-in) | `aproximar` | zoom 1 → 1,35, ease-in-out | revelar detalhe, tensão |
| Afastar (pull-out) | `afastar` | zoom 1,4 → 1 | revelar o todo, abertura de cena |
| Órbita | `orbita` | gira em volta do objeto (rotateY -22° → 22°) | celular, produto, logo 3D |
| Grua | `grua` | desce do alto olhando para baixo até o centro (rotateX 28° → 0) | entrada de cena, produto na mesa |
| Inclinar (tilt) | `inclinar` | olha de baixo para cima (rotateX -16° → 6°) | grandeza, prédio, produto alto |
| Pan lateral | `pan` | desliza de um lado ao outro (±60 px) com leve rotateY | lista lado a lado, carrossel |
| Rolar (dutch) | `rolar` | gira no eixo da tela -7° → 0 | dar energia sem tremer |
| Espiral | `espiral` | aproxima girando (zoom 1 → 1,3, rotateZ -10° → 0) | abertura, virada da história |
| Dolly zoom (vertigo) | `vertigo` | perspectiva fecha enquanto o zoom compensa; o fundo "estica" | momento de impacto, problema |
| Mergulho | `mergulho` | vai até um ponto e atravessa (zoom 1 → 6, easeIn) | transição para o close seguinte |
| Seguir | `seguir` | acompanha um ponto que se move (`opts.alvo = {x, y}` a cada quadro) | carrinho na rota, cursor, pedido |
| Chicote | `chicote` | desliza rápido para o lado com desfoque na direção | transição clássica |
| Foco (rack focus) | `foco(camadas, x)` | passa o foco de uma camada para outra (blur 0 ↔ 8 px) | card na frente → celular atrás |
| Paralaxe | `paralaxe(camadas, x)` | camadas andam em velocidades diferentes pela profundidade | ícones desfocados nos cantos, fundo |

## Regras do modo intenso

- **Um efeito principal por cena**, no máximo dois combinados (ex.: `aproximar` + `rolar`). Não repetir o mesmo efeito em cenas seguidas.
- Movimento sempre com ease-in-out; a velocidade no fim da cena continua na transição (`mergulho` e `chicote` emendam com a próxima).
- **Nada de a tela inteira subir** (cena deslizando para cima, chicote vertical).
- **Continua proibido tremer:** nada de câmera na mão, shake ou impacto. Intenso = amplo e fluido, não nervoso.
- Texto continua legível: durante a leitura, o efeito fica mais lento ou o texto acompanha a câmera.
- Sugestão de sequência para 15 cenas: afastar → órbita → mergulho → foco → pan → grua → espiral → seguir → aproximar+rolar → vertigo → órbita → inclinar → paralaxe → afastar → calma (CTA).

## Força

Todos os efeitos aceitam `{ forca }` (padrão 1). 0,5 = metade da amplitude, 1,5 = mais dramático. No modo calmo use `calma`; para um meio-termo use os efeitos com `forca: 0.4`.
