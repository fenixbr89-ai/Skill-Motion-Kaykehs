# Estilo @eujeanlino para a skill.kayke.hs: as técnicas de motion

Estilo **padrão de todos os vídeos do Instagram @kayke.hs** (pedido do Kayke em 2026-12-11). Vale em cima de `estilo.md` e `movimento.md` no que conflitar: ritmo mais rápido, transições curtas com motion blur, eco e texto digitado.

Fonte: 5 vídeos de referência do @eujeanlino, estudados em câmera lenta (10 quadros por segundo). Referência **só de técnica e ritmo**: nunca copiar layout, marca ou texto dele.

**Não simular monitor.** Os vídeos do Jean são gravados com o celular filmando a tela, mas o Kayke pediu para não reproduzir isso. O que se copia é a dinâmica: mais rápido, mais fluido, melhor acabamento.

## PROIBIDO (o Kayke já pediu muitas vezes; vale para todo vídeo, sem exceção)

1. **Nada de efeito tremido.** Nenhum shake, tremida, vibração ou chacoalhão em tela, número, card, pílula ou câmera, nem em momento de "impacto" ou alerta. Para dar peso use cor, brilho ou som, nunca tremer.
2. **Nada de marcador / marca-texto.** Nenhuma faixa colorida passando atrás ou embaixo de palavra, nenhum sublinhado que se desenha. Destaque de palavra é só a cor da marca no texto.
3. **Nada de palavra fantasma** (cópias apagadas da palavra descendo ou repetidas embaixo).
4. **Frase e legenda entram no lugar, saindo do desfoque.** Nunca digitada, nunca deslizando de lado, nunca com letra voando. Vale para frase de cena, legenda, "Me siga", "Comente" e a frase do logo. Proibido: frase digitada, letras voando, palavra deslizando, marca-texto ou sublinhado. Palavra em destaque é só a cor. Usar `J.palavrasBlur` (cada palavra parada no lugar, saindo do desfoque, no ritmo da fala) ou `J.textoBlur` (frase curta inteira), como nas referências do Kayke (`videos/referencias/kayke/meta-10mil.mp4`) e do Spotify (`videos/referencias/spotify-wrapped-2026-9x16.mp4`). `J.digita` e `J.letrasBlur` não se usam mais em texto de vídeo. **O desfoque é LEVE e RÁPIDO, igual ao do Gustavo (Beyond On-Chain):** cada palavra fica desfocada no máximo 0,1 s e já aparece limpa (`J.palavrasBlur(el, t, { ..., dur: 0.1, blur: 5 })`). Desfoque pesado e lento (palavra saindo de névoa) é feio.
5. **Lista de cards nunca entra uma por vez nem toda de uma vez: entra em cascata rápida, uma empurrando a outra.** As 5 descem juntas de cima pra baixo com uns 70 ms entre cada uma, como a central de notificações do iPhone quando você abre as notificações. Nenhuma fica parada esperando a outra terminar e nenhuma aparece do nada.
6. **Mudança de cor nunca é "do nada".** Barra que vira vermelha (ou qualquer cor de alerta) enche de baixo pra cima dentro da barra, com o brilho crescendo junto; só depois aparece a etiqueta.
7. **Contador sempre nítido.** Dígitos trocam seco, presos ao quadro de 30 fps (o render mistura 2 subquadros e número mudando entre eles sai sobreposto). Sem blur e sem rolagem pela metade (`J.contador` já faz isso).
8. **Sem mola que balança.** Nada de escala elástica que passa e volta (toggle, pílula, ✓, clique, barras): entrada lisa com outCubic. Mola balançando lê como tremida.
9. **Nada de corte seco entre cenas: uma cena vira a outra por troca de forma.** A peça principal de uma cena viaja, muda de tamanho, canto e cor e vira a peça da próxima (card → barra → card → aviso → pílula); o círculo azul cobre a tela e encolhe até virar o anel da rosca; o ✓ cresce e vira a tela azul do logo. Implementação pronta: `PONTES` / `pontes()` em `videos/2026-12-11-app-gastos/video.html`. Telas azuis (overlay) ficam FORA do mundo 3D, senão a cena inclinada atravessa o azul.
10. **Ritmo (igual às referências, não regra fixa de 2 s):** a duração das cenas varia como nos vídeos do Jean, do Gustaf e no meta-10mil: média perto de 2 s, algumas de 3 a 3,5 s, fechamento de 3 a 5 s. O que não pode é tela parada: sempre tem algo acontecendo (número contando, câmera se aproximando ou recuando, cascata, frase saindo do desfoque). Medido nas referências: no meio do vídeo a tela nunca fica parada mais que ~1 s; parada longa só no fechamento. Quando uma cena longa acaba a animação cedo, divide em duas batidas (ex.: rosca de perto e depois a câmera recua pras categorias; aviso e depois zoom na barra) ou cria uma cena nova com os mesmos dados (ex.: calendário do dia 15). Se a narração forçar cena longa e parada, pode mudar o roteiro e o Kayke regrava.
11. Antes de entregar, conferir quadro a quadro: sem tremida (últimos 0,5 s de cada cena), sem dígito fantasma (contador a cada 0,1 s no vídeo renderizado), sem marca-texto, sem letra voando, lista em cascata, cor de alerta subindo.
12. Sem anéis em volta do logo (nem círculo de transição nascendo em cima do logo), sem celular/monitor simulado, sem crédito "feito com o Claude" (ver abaixo).

## Referências do próprio Kayke (estudar junto com as do Jean)

- `videos/referencias/kayke/meta-10mil.mp4` (21,8 s): uma forma vira a próxima (janela SKILL.md → quadrado azul → botão play → círculo → foto → o círculo abre e vira o perfil); câmera passeia pelo perfil em 3D com rastro; cards de mensagem aparecem um sobre o outro com "..." de digitando; o toggle liga com brilho azul atrás e vira barra de progresso da meta; frase digitada na 1ª linha e 2ª linha com palavras saindo do blur, palavra-chave em azul.
- `videos/referencias/kayke/sobra-mais.mp4` (25,8 s, Full HD, aprovado em 12/12/2026): comercial narrado de app fictício em fundo claro com o azul #2F7BFF. Saldo caindo até R$ 212,37 com a cascata de gastos (iFood, Uber, Pix, Spotify, Shopee); calendário de novembro com o dia 15 em vermelho; "Pra onde foi o dinheiro?" saindo do desfoque; logo sobra+ no azul; rosca enchendo e câmera recuando para as categorias; gráfico "Onde tá vazando" com as barras uma a uma; aviso antes do limite; meta "Viagem pro Nordeste" contando; logo "o dinheiro que fica"; fechamento Seguir→Seguindo. Zero tremida, zero corte seco, 8 efeitos sonoros. Use como modelo de ritmo e acabamento para vídeo de app.
- `videos/referencias/spotify-wrapped-2026-9x16.mp4` (24 s): formas morfando (onda de som → bolinha → logo → play), círculo cobrindo a tela e encolhendo em anel para revelar a próxima, títulos palavra a palavra saindo do blur com a palavra-chave na cor da marca, pilha de capas em 3D, grade de capas inclinada em 3D com a câmera recuando.

**Sem anéis ou círculos girando em volta do logo** (o Kayke não gosta, 2026-12-11), mesmo que o Jean use "anéis e órbita no logo". Cena de logo padrão: `assets/cena-logo.html`.

**Não mostrar "um celular".** Nada de barra de status, relógio do sistema, abas ou a tela inteira do app (o Kayke disse que fica "parecendo um app dentro do meu celular"). O Jean mostra uma peça da interface por vez, grande, no centro de um fundo vazio: o gráfico, a pílula, o cadeado, a bolha. "App em tela cheia" quer dizer a peça ocupando o quadro, não o celular inteiro. A interface continua real e densa nos dados de cada peça.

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
3. O card de perfil (foto do Kayke `assets/kayke-avatar.jpg`, nome "Kayke.hs" **sem @**, subtítulo e botão azul "Seguir") sobe de baixo com blur e spring (0,4 s).
4. O cursor entra, clica (o botão afunda para 0.92 e volta) e o botão vira "Seguindo".
5. Whip de saída, depois "Comente" é digitado, aparece a pílula azul "PALAVRA" com escala elástica e, embaixo, "que eu te mando no seu direct".

## Tipografia e cor
- Sans geométrica bold (Plus Jakarta Sans ou Poppins); títulos com 64 a 96 px de altura em 1080 de largura, de 2 a 6 palavras.
- Fundo claro (branco ou lilás muito claro, `#EEEDF5`) ou escuro (`#0E0E10` com vinheta). Cor da marca só nos destaques.
- Cards com sombra suave e grande (`0 20px 60px rgba(0,0,0,.12)`) e cantos de 24 a 32 px.

## Câmera entre cenas (pedido do Kayke: "a próxima cena é só a câmera indo pro lado")

Nada de cena sumindo e outra aparecendo no mesmo lugar. Cada cena mora numa casa de um mundo grande (casas de 620 x 1040) e no corte a câmera dá um chicote de 0,5 s (inOutQuint) até a casa seguinte, alternando lado e cima, com rastro na direção do movimento e um leve recuo (escala 0,94) no meio. As duas cenas aparecem durante o chicote. Atrás de uma tela cheia (círculo azul) a câmera pula sem ser vista e assenta com um zoom de 1,12 para 1. Implementação pronta: `cam()` e `cena()` em `videos/2026-12-11-app-gastos/video.html`.

## Som (sincroniza o motion)
- Música eletrônica ou pop de 125 a 130 BPM. Cada transição cai na batida: a 128 BPM, uma batida dura 14 quadros.
- Whoosh em cada whip, clique em cada toque ou botão, "tick" curto no contador e na digitação.
- Usar SEMPRE os sons do Kayke em `assets/sons/` (48 arquivos da pasta dele no Drive; não ficam no GitHub por causa da licença Epidemic Sound: baixar com `python3 scripts/baixar_sons.py`). Linha da lista: `segundo | pedaço do nome | volume | duração | adianto`. Exemplo pronto: `videos/2026-12-11-app-gastos/sons.txt`. Boas escolhas: "Menu UI, Notification 01" (notificação), "UI, Swipe 02" (chicote de câmera, adianto 0.15), "Access Denied 02" (impacto ruim), "UI Confirm Tone, Bright 02" (logo), "Neutral, Dry, Bright" (chave/toggle), "Happy Twinkle, Short" (meta batida), "Select, Notification 21" (clique no Seguir), "SFX- Ui01..10" (toques curtos).
- `scripts/sons.py lista.txt sons.wav --duracao N` também tem sons sintetizados (whoosh, notificacao, pop, sucesso, encaixe, clique, tick) só para quando faltar arquivo. O Kayke prefere poucos: cerca de 8 a 12, só nos momentos principais. Mixar por baixo da narração a 0,35.
- Narração (só no Formato 2): uma frase por cena, voz de IA (TTS do Gemini).

## Regras do Kayke que continuam valendo
- Ninguém aparece no vídeo, exceto a foto do Kayke no card do fechamento (pedido dele em 2026-12-11); formato 9:16. Sem crédito "feito com o Claude" na tela (o Kayke tirou em 2026-12-11).
- A palavra-chave muda conforme o tema.
- Aviso de releitura independente quando for marca real. App fictício **não** leva aviso de que o app não existe (pedido do Kayke em 2026-12-11).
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

Conferir antes de entregar: gancho nos 3 primeiros segundos, número grande na tela, câmera indo pro lado / pra cima entre as cenas, "Seguir" virando "Seguindo", CTA com a palavra-chave, e ninguém aparecendo.

Público: homens de 18 a 34 anos, no Brasil, que querem aprender motion com o Claude ou contratar motion para a empresa.

## Catálogo completo de efeitos (copiados quadro a quadro)

Biblioteca: `assets/efeitos-jean.js` (objeto `J`). Demo com tudo funcionando: `assets/demo-jean.html` (render em `videos/2026-12-11-efeitos-jean/`). Cada efeito abaixo foi medido nos vídeos de referência a 4 a 10 quadros por segundo e recriado lado a lado com o original.

**Padrão de uso:** `J.aplica(el, J.entra(t, {t0}))`. Os efeitos devolvem um estado (`x, y, s, rx, ry, rz, o, blur, bx, by, br`) e `J.aplica` escreve no elemento. `J.comRastro(fn, t)` acrescenta o blur direcional pela velocidade. `J.cenas([...])` monta o `setTime`.

### Entradas, saídas e ritmo
| # | Efeito | Onde aparece (vídeo, tempo) | Função |
|---|---|---|---|
| 1 | Entrada com blur e mola (todo elemento) | todos | `J.entra` |
| 2 | Saída whip: acelera, rastro na direção, some | lista do app de viagem 12,9 s; "Me siga" saindo | `J.sai`, `J.vida` |
| 3 | Blur direcional automático pela velocidade | listas, cards, câmera | `J.comRastro` |
| 4 | Cascata (stagger) | menu do app de viagem, barras, comentários | `J.cascata`, `J.barras` |
| 5 | Eco / ghosting (cópias atrasadas) | "9h 15m" no whip 1,2 s; pílula "Sono" deslizando 3,3 s | `J.criaEco` + `J.eco` |
| 6 | Câmera por keyframes (whip zoom, segue a linha, recuo rápido) | gráfico 3D 1,0 s; mapa 5 a 10 s; recuo da pontuação 4,1 s | `J.trilha`, `J.camera` |

### Texto
| # | Efeito | Onde | Função |
|---|---|---|---|
| 7 | Digitação com cursor; a palavra-chave em outra cor; o título escurece quando assenta | "Para onde agora?", "Me siga", "Comente" | `J.digita` |
| 8 | Letras entrando uma a uma com blur, vindo da direita | logo "wepink" (comercial 3,0 s), "Marcante.", "inesquecível." | `J.letrasBlur` |
| 9 | Palavras se espalhando em 3D (saída) | "Hora de ir dormir" (rotina de dormir 2,0 s) | `J.espalha` |
| 10 | Palavra fantasma repetida abaixo / letra gigante ao fundo | "virgínia" (comercial 4,2 s), "JÁ" atrás de "já tá a caminho" | `J.fantasma`, demo G7 |
| 11 | Guias de design (linhas tipo Figma, caixa com alças, "150px") | "é autoestima" (comercial 31,8 s) | `J.guias` |
| 12 | Raios (sunburst) piscando atrás da palavra | "é presença" (comercial 32,3 s) | `J.raios` |

### Números e dados
| # | Efeito | Onde | Função |
|---|---|---|---|
| 13 | Contador odômetro (dígitos rolando com blur) | anel 16 -> 67; Pontuação 44 -> 47; R$ 882 -> 884; 1 USD = 5,92 -> 6,09 | `J.criaContador` + `J.contador` |
| 14 | Pílula com anel que se desenha, com glow | "67 Sono", "43 Foco", "33 Descanso" | `J.traco` |
| 15 | Gráfico de barras em plano 3D que achata com whip; barra em destaque ciano com glow; ponta laranja acima da média tracejada | app de foco 0 a 2 s | `J.barras` + câmera (demo cena A) |
| 16 | Linha de gráfico se desenhando / trocando de cor | mensagens, 9,0 s | `J.linha` |
| 17 | Chave (bracket) ligando 3 itens a um total | Pontuação 4,3 s | `J.linha` |

### Transformações (um elemento vira outro)
| # | Efeito | Onde | Função |
|---|---|---|---|
| 18 | Morph de forma: barra -> cápsula de luz -> pílula; ícone -> barra de busca; "digitando..." -> bolha -> tela inteira; botão -> ponto | app de foco 2,0 s; app de viagem 12,9 s; mensagens 16,8 s | `J.morfo` |
| 19 | Elemento que continua de uma cena para a outra (lista some, só "Rotta" fica e vira o título) | app de viagem 1,0 s | `J.olhoDePeixe({foco})` + `J.digita` |
| 20 | Nascer de um ponto de luz (flash, brilho alto, assenta) | pílulas Foco/Descanso 3,2 s | `J.nasceLuz` |
| 21 | Cápsula de luz que estica e vira botão de vidro | "▶ Iniciar" 8,2 s | `J.morfo` + `J.luzVidro` |
| 22 | Dissolver com distorção (papel/líquido) e virar pílula | fotos -> "Pronto ✓" (mensagens 3,2 s) | `J.criaDissolver` + `J.dissolver` |
| 23 | Ponto que dispara uma linha curva e a câmera segue até o próximo card | app de viagem 5 a 9 s | `J.linha` + `J.camera` |
| 24 | Pino que cai do alto, os cards voam para fora e o pino encolhe virando o logo | app de viagem 10,1 a 11,5 s | demo cena D |

### Listas, UI e interação
| # | Efeito | Onde | Função |
|---|---|---|---|
| 25 | Lista olho de peixe (centro nítido, bordas pequenas e borradas) | menu inicial do app de viagem | `J.olhoDePeixe` |
| 26 | Cursor + clique (afunda e volta com mola) | Seguir, "+R$", "finalizar kit" | `J.cursor`, `J.clique` |
| 27 | Preenchimento verde que nasce no ponto do clique | transferência (mensagens 0,5 s) | `J.morfo` (demo G1) |
| 28 | Pontinhos "digitando..." | mensagens 16,5 s | `J.digitando` |
| 29 | Seletor com pílula deslizando e esticando | Obsessed/Ruby/Vanilla; "do banho / à última borrifada" | `J.seletor` |
| 30 | Toggle que liga com mola e muda de cor | alarme 06:30 | demo G12 |
| 31 | Card 3D inclinado entrando girando | "Regras / Expediente" (app de foco 7,3 s) | `J.entra({de:{rx,ry,rz}})` |
| 32 | Comentários em cascata, entrando pelos lados | "que cheiro é esse??" (comercial 1,5 s) | `J.entra` + `J.comRastro` |

### Wipes, luz e partículas
| # | Efeito | Onde | Função |
|---|---|---|---|
| 33 | Círculo da cor da marca cobrindo a tela | "conheça a" -> rosa (comercial 3,7 s) | `J.wipeCirculo` |
| 34 | Seta/triângulo subindo e tomando a tela | verde "Bora!!" (mensagens 6,3 s) | `J.wipeSeta` |
| 35 | Faixas horizontais subindo em cascata | "pronto!" -> "já tá a caminho" (comercial 20,0 s) | `J.wipeFaixas` |
| 36 | Faixa com rastro forte atravessando e virando a bolha | "Vamos sair pra jantar?" | demo G4 |
| 37 | Explosão de pixels (glitch) | play -> cadeado (app de foco 6,2 s) | `J.pixels` |
| 38 | Halo pulsante / anel que pinga | cadeado vermelho; ícone com anel verde | `J.pulso`, `J.ping` |
| 39 | Borda RGB (aberração cromática) + gota de luz caindo | ícone play (app de foco 5,3 s) | `J.bordaRGB` |
| 40 | Spray de partículas (borrifada) | "à última borrifada" (comercial 33,7 s) | `J.spray` |
| 41 | Anéis se desenhando em volta do logo + órbita com profundidade de campo | logo final (comercial 35,0 s) | `J.traco` + `J.orbita` |
| 42 | Check que pula (círculo elástico + traço) | "pronto! pedido confirmado", "Bora!!" | `J.check` |
| 43 | Flash branco entre blocos | trocas de bloco | `J.flash` |

### Fechamento
| # | Efeito | Função |
|---|---|---|
| 44 | "Me siga" digitado em azul que escurece; card sobe; cursor clica; Seguir -> Seguindo; saída com blur; "Comente" digitado; o ponto azul vira a pílula PALAVRA; "que eu te mando no seu direct" | `J.criaFechamento` + `J.fechamento` (5,2 s) |

## Tempos medidos (para copiar o ritmo)
- **App de foco (15 s):** um acontecimento a cada 0,5 a 1 s. 0-1 gráfico 3D; 1,0-1,4 whip para 2D; 2,0 barra vira pílula; 2,2-2,9 contador; 3,0 desliza com eco; 3,2/3,45 nascem as outras pílulas; 4,1 recuo + pontuação; 5,2 play; 6,1 pixels; 6,4 cadeado fecha + halo; 7,2 card 3D; 8,2 Iniciar; 9,0 pausa; 10,2 crédito; 11 fechamento.
- **App de viagem (21 s):** 0-0,9 lista entra; 1,0 foco no item; 1,4-2,4 título digitado; 2,6 sai; 2,9 busca; 3,9 card; 5,0-9,0 linha + câmera por 4 destinos; 9,5 recuo; 10,1 pino; 11,4 logo; 12,0 slogan; 13,0 a lista volta (loop); 14,2 fechamento.
- **Comercial narrado (38 s):** cada frase da narração = uma cena de 1,5 a 3 s; o efeito principal da cena cai na palavra forte da frase.
