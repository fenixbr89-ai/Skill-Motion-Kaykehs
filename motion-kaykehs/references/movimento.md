# Movimento

> **Nos vídeos do Kayke, vale `references/ritmo-jean.md`** (palco único, evento a cada 0,7–1,5 s, nada parado, cenas ≤ 3 s, entrada borrada com mola, saídas criativas). O "ritmo calmo" abaixo é só para cliente que pedir vídeo calmo.

## Princípios

- **Fluidez acima de tudo.** Curvas de easing suaves e contínuas, sem aceleração ou freada brusca.
- **Ritmo calmo.** Cenas de ~2 a 3,5 s, ou a duração da frase da narração. Animações internas desaceleradas (tempo local ÷ 1,3).
- **Nunca parado.** A câmera anda até o fim da cena e durante a transição (ver `camera.md`).
- **Título assentado fica quieto em relação à câmera.** Quem se move é a câmera, o fundo ou o próximo elemento.
- **Chegar devagar, sair limpo.** A chegada tem cauda longa; a saída é um movimento só, 40–50% mais curto, sem deslizar–parar–sair.

## Curvas

| Uso | Curva |
| --- | --- |
| Câmera, cor invadindo, elemento atravessando a tela | ease-in-out suave: `cubic-bezier(0.65, 0, 0.35, 1)`, easeInOutSine/Cubic |
| Chegada de elemento | cauda longa: easeOutExpo, `cubic-bezier(0.16, 1, 0.3, 1)` |
| Saída / zoom atravessando | acelera: easeInCubic (e a cena seguinte entra com easeOutCubic, espelhada) |
| Rotação contínua, barra de progresso | linear (só aqui) |

Nunca linear em movimento de câmera ou de elemento.

## Molas

- Amortecimento **0,75–0,9**: um assentamento leve, sem quique repetido. (0,4–0,6 já fica "brincalhão"; abaixo de 0,3 é desenho animado.)
- Posição e tamanho podem ter um leve overshoot; opacidade e cor nunca.
- Mola em forma fechada, função de `t`, para cada quadro ser renderizável sozinho:

```js
// mola amortecida: 0 → 1. z = amortecimento (0.8), w = frequência (rad/s)
function spring(t, z = 0.8, w = 9) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}
```

## Texto

- **Padrão:** palavra por palavra, opacidade 0 → 1 + desfoque 9 px → 0 + subida 26 px, intervalo 0,055 s.
- Variar a entrada dentro do mesmo vídeo:
  - palavra por palavra só com desfoque 6 px → 0, sem subida;
  - palavra por palavra do cinza claro para a cor do texto;
  - linha inteira desfocando para nítida (8 px → 0 em 0,13–0,2 s);
  - letra por letra para um nome (0,1 s entre letras);
  - uma palavra trocando como caça-níquel (~0,1 s por troca).
- **Marca-texto** (faixa varrendo por baixo da palavra): **só se pedirem**.
- Tempo de leitura: ~0,5 s + 0,3 s por palavra; a última frase do vídeo pelo menos 2 s.

## Micro-animações que funcionam

Celular subindo com mola (translateY 620 → 0 com leve giro) e girando devagar (~3°/s); cards saltando em sequência e depois balançando ±5 px; notificações descendo e empilhando; contadores (preço, bateria 0 → 100%); rota se desenhando (stroke-dashoffset) e carrinho andando nela (getPointAtLength); digitação; sugestões em cascata; radar pulsando; barra de progresso; rodinha de horário girando; cartões caindo em leque; medidor com ponteiro indo ao vermelho; ícones virando X; carrossel 3D; chat "digitando...".

Rotas e trajetórias sempre em **curvas Bézier**, nunca retas com quinas.

Sequência: palavras 55–120 ms, itens de lista 40–80 ms. A próxima peça começa quando a anterior está 30–50% concluída. Tudo ao mesmo tempo fica barato; tudo em fila fica robótico.

## Transições

Misture as duas famílias: **metade conectadas**, metade clássicas. Use 3 a 5 tipos por vídeo, cada uma motivada por algo na tela.

### Conectadas (0,55–0,7 s)

| Transição | Como fazer |
| --- | --- |
| Elemento vira o fundo | bolinha, ícone ou pill cresce além da tela (`clip-path: circle()` ou scale) e sua cor vira o fundo da próxima cena; o resto desfoca ~15 px e some em 0,3 s |
| Tarja vira o fundo | faixa cresce (`clip-path: inset()`) até ocupar a tela |
| Câmera mergulha | a câmera vai até um componente e ele vira o close seguinte (`camera.md`: mergulho) |
| Mesmo objeto, tela troca | celular na mesma pose, câmera contínua; só o conteúdo da tela muda |
| Logo voa para o canto | logo sai do centro e pousa no canto da cena seguinte enquanto ela abre em círculo (só se o cliente tiver logo) |
| Carregar adiante | o resultado encolhe 1 → 0,6 com desfoque de 6 px no meio e pousa dentro da próxima cena |
| Morph | um contêiner se alarga e vira o próximo (ícone → caixa) com desfoque horizontal 12 → 0 |
| Cor invade | o objeto principal fica e o fundo muda de cor em ~0,4 s, ease-in-out |

### Clássicas (0,3–0,5 s)

Chicote **lateral** (a cena que sai e a que entra se movem juntas, com desfoque na direção do movimento), zoom atravessando, giro, flash suave, troca com desfoque no mesmo palco.

**Não usar:** a cena inteira subindo/deslizando para cima (chicote vertical).

### Regras de emenda

- A cena seguinte já começa a entrar enquanto a anterior sai: **sem pausa entre elas**.
- **Velocidade contínua:** o movimento que termina uma cena continua na mesma direção e velocidade no início da próxima.
- Corte no quadro mais rápido do movimento, com direção e velocidade iguais dos dois lados.
- Nunca crossfade simples entre dois "mundos".

## Motion blur

- Padrão: **60 fps de saída**, amostrado a 240 e mesclado de 4 em 4 (`render.mjs --fps 60 --sub 4`). Mais o blur direcional por elemento do `scripts/jean.js`.
- Desfoque extra em movimento rápido: 6–12 px em elementos do tamanho de texto, 15–20 px na tela inteira, só na direção do movimento.

## Quando pedirem

| Pedido | Mudar |
| --- | --- |
| "tá rápido" | desacelerar zooms e deslocamentos para 0,7× da velocidade, só isso |
| "tá travando / com tranco" | conferir easing linear, emenda com velocidade diferente, quadro congelado (`checar_saltos.py`) |
| "parece slide" | entrar na próxima cena por um objeto da tela; cortar um movimento no meio |
| "o texto fica se mexendo" | assentar o texto e deixar a câmera/fundo se mover |
| "quero mais efeito de câmera" | modo intenso de `camera.md` |
| "quero marca-texto / caixa no texto" | liberar o marca-texto na palavra-chave |
