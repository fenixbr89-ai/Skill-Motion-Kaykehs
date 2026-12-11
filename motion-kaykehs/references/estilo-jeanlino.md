# Estilo @eujeanlino para a skill.kayke.hs: as técnicas de motion

Estilo **padrão de todos os vídeos do Instagram @kayke.hs** (pedido do Kayke em 2026-12-11). Vale em cima de `estilo.md` e `movimento.md` no que conflitar: ritmo mais rápido, transições curtas com motion blur, eco e texto digitado.

Fonte: 5 vídeos de referência do @eujeanlino, estudados em câmera lenta (10 quadros por segundo). Referência **só de técnica e ritmo**: nunca copiar layout, marca ou texto dele.

**Não simular monitor.** Os vídeos do Jean são gravados com o celular filmando a tela, mas o Kayke pediu para não reproduzir isso. O que se copia é a dinâmica: mais rápido, mais fluido, melhor acabamento.

Tempos medidos em quadros a 30 fps, prontos para o pipeline da skill (HTML como função de `t`, `scripts/render.mjs`).

## Princípio central: nada fica parado e nada corta seco

- Entra uma cena nova a cada 1,5 a 2,5 s, e mesmo dentro da cena sempre tem algo se mexendo: número contando, texto sendo digitado, card assentando.
- Não existe corte seco. Cada cena termina com o elemento saindo em alta velocidade, borrado, e a próxima começa com algo entrando borrado.
- Cada transição dura de 0,3 a 0,5 s (9 a 15 quadros). O elemento que entra já está nítido em cerca de 0,4 s.

## As 9 técnicas

### 1. Motion blur direcional em todo movimento
O que mais dá a sensação de velocidade. Listas e cards que sobem ficam borrados na vertical, como um "whip".
- Na página: blur proporcional à velocidade, `blur = |Δposição por quadro| * 0.4`, num SVG `feGaussianBlur stdDeviation="0 N"` (só no eixo do movimento), ou com um leve `scaleY(1.1-1.3)` enquanto se move.
- Exemplos: saída da lista em 0,3 s no vídeo do Rotta; card do Lago Moraine subindo de baixo.

### 2. Entrada com blur, depois foco
Todo elemento entra com `blur(20-30px)` e opacidade 0, e chega a `blur(0)` e opacidade 1 em 8 a 12 quadros, junto com um deslocamento de 80 a 200 px.
- Use a mola de `movimento.md` com ataque rápido, por exemplo `spring(t, 0.7, 16)`, com um overshoot de 2 a 4%.

### 3. Stagger (entrada em cascata)
Listas, barras de gráfico e ícones entram um depois do outro, com 2 a 3 quadros de diferença entre eles. Assim, 6 itens entram em cerca de 0,5 s.
- Exemplos: menu Textos/Planilhas/Notas/Rotta; barras do gráfico do sono.

### 4. Texto digitado com cursor
Cerca de 10 caracteres por segundo (1 letra a cada 3 quadros), com o cursor `|` piscando. A palavra-chave vem em segundo plano, menor e na cor da marca ("Para onde" e, embaixo, "agora?" em azul).
- Usado em todo título e em todo o fechamento: "Me siga", "Comente".

### 5. Elemento que continua de uma cena para a outra (match cut)
Em vez de trocar a tela inteira, um elemento da cena atual vira a próxima cena.
- Rotta: a lista inteira some com blur, só o item "Rotta" fica, desliza para o centro, o texto dele vira o título digitado "Para onde" e o ícone de pin desce para baixo.
- Busca: o campo "Lago Moraine" sobe e sai, e o card do resultado nasce de baixo. O botão "Rota" vira um ponto azul.

### 6. Contador subindo
Números sobem rápido, de 0 até o valor final em 0,5 a 0,7 s, com easing out: rápido no começo, devagar no fim. Junto com o número, um anel ou borda se preenche e o elemento cresce de 0.8 para 1.0.
- Exemplo: anel "Sono" de 16 a 67, depois "Foco" de 20 a 43.

### 7. Eco / ghosting
Quando um elemento desliza rápido, ficam de 3 a 5 cópias atrasadas dele, com opacidade caindo (0.5, 0.3, 0.15...). O mesmo vale para texto grande: uma cópia apagada da palavra repetida logo abaixo dela ("virgínia").
- Na página: desenhe o mesmo elemento em `t - 1/30`, `t - 2/30` e `t - 3/30`, com opacidade decrescente.

### 8. Câmera 3D e zoom whip no dado
O gráfico aparece em perspectiva (`rotateX 25-35°`) e as barras sobem em stagger. Depois a "câmera" dá um zoom rápido com blur até a barra que importa, que acende em ciano com glow e fica com a ponta laranja. Uma linha tracejada marca a média.
- Na página: `perspective: 1200px` no container; anime `scale` de 1 para 2,5 e `translate` em cerca de 10 quadros, com blur durante o movimento.

### 9. Wipes e flashes de cor
- Círculo da cor da marca que nasce no centro e cobre a tela em cerca de 6 quadros (Wepink).
- Flash branco de 2 a 3 quadros entre blocos de cenas.
- Check de confirmação: a tela inteira fica verde e o ✓ aparece com escala elástica.

## Fechamento (os últimos 5 a 6 s)
1. A tela anterior sai com whip vertical e blur (0,3 s). A tela fica limpa.
2. "Me siga" é digitado (cerca de 0,5 s).
3. O card de perfil (foto, @kayke.hs, subtítulo e botão azul "Seguir") sobe de baixo com blur e spring (0,4 s).
4. O cursor entra, clica (o botão afunda para 0.92 e volta) e o botão vira "Seguindo".
5. Whip de saída, depois "Comente" é digitado, aparece a pílula azul "PALAVRA" com escala elástica e, embaixo, "que eu te mando no seu direct".

## Tipografia e cor
- Sans geométrica bold (Plus Jakarta Sans ou Poppins); títulos com 64 a 96 px de altura em 1080 de largura, de 2 a 6 palavras.
- Fundo claro (branco ou lilás muito claro, `#EEEDF5`) ou escuro (`#0E0E10` com vinheta). Cor da marca só nos destaques.
- Cards com sombra suave e grande (`0 20px 60px rgba(0,0,0,.12)`) e cantos de 24 a 32 px.

## Som (sincroniza o motion)
- Música eletrônica ou pop de 125 a 130 BPM. Cada transição cai na batida: a 128 BPM, uma batida dura 14 quadros.
- Whoosh em cada whip, clique em cada toque ou botão, "tick" curto no contador e na digitação.
- Narração (só no Formato 2): uma frase por cena, voz de IA (TTS do Gemini).

## Regras do Kayke que continuam valendo
- Ninguém aparece; formato 9:16; crédito "feito com o Claude" na tela.
- A palavra-chave muda conforme o tema.
- Aviso de releitura independente quando for marca real; "o app não existe, mas o vídeo sim" quando for app fictício.
- Não inventar resultados.
- O Formato 3 leva "EDITOR HÁ MAIS DE 15 ANOS - @KAYKE.HS" e "Claude Opus 5.5" no topo, com o esboço à esquerda e o vídeo final à direita.

## Os 3 formatos (escolher conforme o tema)

| Formato | Duração | Áudio | Estrutura |
|---|---|---|---|
| 1. Demo de app em tela cheia | 14 a 27 s | Só música, sem narração | Resultado na tela nos 2 primeiros segundos (gráfico, placar, saldo), depois o app funcionando clique por clique, com números reais. CTA fixo embaixo o vídeo inteiro. |
| 2. Comercial narrado | 38 a 50 s | Narração de IA, uma frase por cena | Dor do cliente, depois o produto resolvendo passo a passo, o benefício e "esse vídeo foi feito com o Claude". A narração fala o CTA. |
| 3. Tutorial com storyboard | 20 a 38 s | Música | Tela dividida: à esquerda o rascunho "Storyboard" com as cenas numeradas e o tempo de cada uma; à direita o vídeo final. No topo, "EDITOR HÁ MAIS DE 15 ANOS - @KAYKE.HS" e "Claude Opus 5.5". |

## Ordem de entrega de cada vídeo
1. Roteiro cena por cena: tempo, texto na tela e narração.
2. Legenda: sem travessão, sem o emoji de rosto corado, uma linha em branco entre os blocos, hashtags no final, convite para seguir diferente a cada vídeo e nenhum ganho de seguidores inventado.
3. O vídeo, em 9:16.

Conferir antes de entregar: gancho nos 3 primeiros segundos, número grande na tela, crédito "feito com o Claude", "Seguir" virando "Seguindo", CTA com a palavra-chave, e ninguém aparecendo.

Público: homens de 18 a 34 anos, no Brasil, que querem aprender motion com o Claude ou contratar motion para a empresa.
