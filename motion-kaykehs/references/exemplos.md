# Exemplos aprovados (memória)

Vídeos que o Kayke aprovou (Mercado Pago, Meta 10 mil). Antes de um vídeo novo, ler este arquivo: ele guarda o ritmo de referência e o que já foi pedido ou rejeitado.

## Pedidos fixos do Kayke (valem para todo vídeo)

- **Narração sempre termina com chamada para seguir** (ex.: "então já me segue aí pra eu liberar a skill"). Ele reclamou quando o vídeo "Meta 10 mil" terminou sem pedir para seguir (08/12/2026).
- **Vídeo no estilo de referência de Reels = dinâmico:** efeitos sonoros nos momentos principais e efeitos de câmera (zoom, chicote, desfoque de movimento) desde a primeira versão. A câmera só calma deixou o "Meta 10 mil" parado demais para ele.
- **Imagens de cada cena antes de construir o vídeo.** Primeiro montar as telas estáticas de todas as cenas, enviar as imagens (uma por cena + prancha) e esperar ele aprovar. Só depois animar e renderizar. Vale mesmo quando ele manda um vídeo de referência e pede "um desse" (pedido de 08/12/2026).

## Referência de ritmo: Spotify Wrapped

- Arquivo: `videos/referencias/spotify-wrapped-2026-9x16.mp4` (24,4 s, 1080×1920).
- Uso: **só ritmo e fluxo**, nunca layout, cores ou textos. São uns 12 acontecimentos em 24 s, um a cada ~2 s, sem tempo morto.
- O Kayke corrigiu duas vezes: "não é pra fazer do mesmo jeito, é só uma referência".

## Mercado Pago (série marcas, projeto não oficial)

- Pasta: `videos/2026-12-04-mercado-pago/`. Arquivo final: `mercado-pago.mp4` (30,4 s, narração feminina v4 e 8 efeitos discretos).
- Página: `video.html`. O tempo do vídeo segue a narração pela tabela `MAPA`, que liga o tempo do vídeo ao tempo interno das cenas.

**Sequência (uma cena por frase da narração):**

1. Logo: o oval surge no centro, vai para a esquerda, o nome "mercado pago" abre ao lado e uma bola azul cobre a tela.
2. "Sua conta rende 105% do CDI": um celular 3D sobe, com o card do saldo e o chip "105% do CDI" saltando da tela.
3. "Cartão sem anuidade": a tela rola, o banner salta e a câmera mergulha.
4. "É só tirar do bolso": o cartão gira (ele **gostou** desta cena).
5. "Aproximar e pronto, aprovado!": a maquininha real (`assets/maquininha.png`) fica azul com "Aprovado" no momento em que a voz fala.
6. "Tudo num app só": leque de 3 celulares (substituiu uma parede de telas, que ele não gostou).
7. "Um toque e você está no Pix": toque na Área Pix.
8. "Pix na hora, a qualquer hora": "Pix enviado".
9. "Empréstimos de até 35 mil reais": contagem até 35.000.
10. "Seu dinheiro, na palma da mão": composição cartão + app (ele **gostou**).
11. "Seu dinheiro, do seu jeito": só o oval, menor. Logo e frase se fundem numa bolinha azul que vira a tela final.
12. Convite final em fundo azul: "Quer aprender a fazer motion igual esse no Claude? Me segue que eu vou te ensinar."

**O que ele pediu (vale para os próximos):**

- Cores da marca **exatas**: Mercado Pago é azul, branco e preto, **sem amarelo**. Telas do app com cabeçalho amarelo foram redesenhadas em azul.
- Celular **inteiro** em 3D, nunca print cortado. Cantos do celular bem acabados.
- Nome na conta: "Kayke". Usar os valores reais dos prints (R$ 200,50, 105% do CDI, R$ 1.000 de limite, R$ 35.000).
- Rico e denso: ~1 acontecimento a cada 2 s.
- Antes do convite final, uma cena de marca ("Seu dinheiro, do seu jeito").
- **Efeitos sonoros: poucos.** Ele reclamou de 15. Ficaram 8, só nos momentos principais. Nada de som quando a logo some no final.
- Narração: mandar o texto **só com as frases que aparecem na tela**. Ele grava e manda o áudio. Depois as cenas são encaixadas no tempo de cada frase.
- **Não mudar nada sem ele pedir.** Quando ele só mandar um texto ou arquivo, perguntar o que fazer.

**Bugs encontrados (checar sempre):**

- **Quadro preto entre cenas:** acontecia quando uma cena saía por opacidade e a próxima entrava por opacidade, deixando o fundo preto do `body` aparecer. Correção: a cena nova entra **por cima** da anterior, que fica visível até o fim da entrada. Conferir o brilho por quadro (YAVG do ffmpeg) depois do render.
- Linha clara em só um lado da imagem do cartão: tirar a coluna e usar um contorno igual em volta.
- Brilho do cartão aparecendo de repente na troca de cena: deixar o brilho fora do cartão na cena seguinte.
- Tela parada enquanto a voz fala: manter um movimento leve de câmera no tempo real.

## Meta 10 mil (reels pessoal do Kayke, aprovado em 08/12/2026)

- Pasta: `videos/2026-12-08-meta-10mil/`. Arquivo final: `meta-10mil.mp4` (21,8 s, 9:16, narração `narracao-v2.wav` + efeitos sonoros).
- Página: `video.html`. Áudio: `mixar.py` (narração + efeitos, cada um com segundo, volume e duração). Os efeitos são da pasta de SFX que ele mandou no Drive (Epidemic Sound); ficam em `sfx/`, fora do git.
- Origem: um vídeo de referência de outro criador ("meta de seguidores"). Ele pediu "um desse em 9:16" e depois pediu para mudar o que estava igual demais (a pasta do início virou uma janela de editor).

**Sequência (uma cena por frase da narração):**

1. "Depois de criar uma skill que faz vídeos em motion": só a barra da janela "SKILL.md" aparece (como notificação do iPhone), depois **abre para baixo** e o texto é digitado; selo "✓ skill criada". Ele pediu esse jeito de abrir.
2. A janela vira um círculo azul que passa por telas genéricas (play, "14 mil views", cards) e termina na foto dele. **Sem posts de marca** (ele tirou o Nubank do círculo).
3. "milhares de pessoas vie—": o círculo abre o perfil real dele (foto, 7 posts, 366 seguidores, 50 seguindo, bio) e a câmera chega perto dos seguidores, que sobem até 9.999 em azul.
4. "ééé… não tanto assim" / "um pouco menos" / "tá, vai": o número cai em etapas (3.000 → 912 → 366). A câmera dá um tranco e **entorta de leve só nas quedas**: ele **gostou** desse efeito.
5. "Algumas pessoas vieram pedir a skill": o perfil vira card desfocado em fundo claro e chegam DMs pedindo a skill. O painel **centralizado** o tempo todo.
6. "E eu decidi": o painel encolhe e vira um botão de ligar (morph).
7. "se a gente bater a meta de dez mil seguidores": o botão vira barra, "meta" vai de 366 a 10.000 com brilho e se desfaz em partículas.
8. "eu vou liberar a minha skill pra vocês" + "então já me segue aí…": "eu vou liberar" digitado, "a minha skill pra vocês", botão Seguir → **Seguindo ✓** (367 / 10.000). O vídeo **termina aí**, sem cena de assinatura.

**O que ele pediu ou rejeitou (vale para os próximos):**

- **Nada torto.** Câmera reta em todas as cenas (ele rejeitou entrada girando e perfil inclinado). Inclinação só como efeito rápido em um momento de impacto.
- Elemento que sai do centro sem motivo = erro. Conferir o centro da câmera depois de um zoom (bug: o ponto de foco e o ponto na tela ficavam diferentes quando o zoom zerava, empurrando a cena para o lado).
- Câmera dinâmica (zoom forte, tranco nas quedas, soco de zoom no 10.000 e no Seguir, desfoque de movimento) + efeitos sonoros: ele achou a versão só calma "pouco dinâmica".
- Narração com chamada para seguir no final.
- Final sem foto e nome dele: termina no CTA.
- O texto da narração ele grava (ou gera) e manda em WAV; os tempos das cenas saem das pausas do áudio.

## Outras versões do mesmo vídeo (comparação sem skill)

- `videos/2026-12-05-mercado-pago-no-seco/`: feito sem skill, com os cartões e prints dele.
- `videos/2026-12-05-mercado-pago-do-zero/`: feito sem skill, só com a logo oficial e a narração. O resto foi desenhado em código.
