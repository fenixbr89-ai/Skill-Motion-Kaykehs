# Exemplos aprovados (memória)

Vídeos que o Kayke aprovou. Antes de um vídeo novo, ler este arquivo: ele guarda o ritmo de referência e o que já foi pedido ou rejeitado.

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

## Referência aprovada: Muse (comercial não oficial, 2026-12-07)

- **Vídeo de referência** (o Kayke mandou salvar como referência): `videos/referencias/muse-meta-9x16.mp4` (40,6 s, 1080×1920). Use como padrão de qualidade para reels de marca/produto com narração: motion em tela cheia, fundo claro com a cor da marca, personagem/mascote real do cliente, texto seguindo a narração (máx. 2 linhas), cenas encaixadas nas pausas da fala, música baixinha audível e poucos efeitos, CTA com cartão de perfil e "Seguir" → "Seguindo".
- Também está no portfólio (site `fenixbr89-ai/Kayke.hs`, aba Marcas Famosas, arquivo `marcas-meta-muse`).

- Pasta: `videos/2026-12-07-muse/`. Motion em tela cheia 9:16, fundo branco e azul (azul da logo oficial, #0151DE → #0079F3), personagem Jolly (vídeos e imagens que ele mandou).
- Arquivo final: `muse.mp4` (40,6 s, narração feminina calma que ele mandou: `assets/narracao.wav`). Os tempos das cenas estão em `B` e `PASSOS` no `video.html`, tirados das pausas da narração.
- Som: música **bem baixinha** de fundo (trilha ambiente feita do zero em `musica.py`, -12 dB com ducking leve, ~8 dB abaixo da narração; a -25 dB (~21 dB abaixo) ele disse que nem dava pra ouvir) e **9 efeitos** só nos momentos principais (`audio.py`). Os efeitos vêm da pasta de UI sounds do Drive que ele mandou (`assets/sfx/`). Nada de som no fade final.
- Primeiro roteiro pedia uma mesa de trabalho com monitor, teclado e pôsteres: ele **tirou**. O motion ocupa a tela inteira.
- Ele mandou a logo oficial (o "M" azul); usar sempre a logo real quando ele mandar, em vez de logo desenhada.
- **Ele pediu (vale para os próximos):**
  - Nada de selo "Claude Opus 5.5" (nem outro selo de modelo) no vídeo, mesmo que o roteiro peça.
  - **Texto na tela com no máximo 2 linhas.** Frase de 3 linhas foi refeita em 2; CTA longo virou duas frases que se trocam.
  - **Texto com continuidade:** as funções eram títulos soltos ("Lê seus e-mails", "Descobre os vídeos"); ele pediu que seguissem a narração: "Ele lê seus e-mails e resume tudo, / pesquisa referências pro seu próximo cliente / e descobre os vídeos que estão em alta. / Organiza sua agenda, lembra dos prazos / e até compra o que precisa."
  - **Sem cartão final** ("by @kayke.hs / COMERCIAL NÃO OFICIAL" e fade para o preto): ele mandou tirar. O vídeo termina no CTA, ~0,8 s depois da última fala.
  - CTA final dos reels dele: **"Quer aprender a fazer vídeos como esse? Me segue que eu vou te ensinar."** Sem "comenta QUERO".
  - Cartão de perfil do @kayke.hs no CTA: usar a foto dele (`videos/2026-12-07-muse/assets/kayke-avatar.jpg`), que ele mandou para isso.

## Muse · 10 automações (2026-12-08)

- Estrutura tirada de um reel que o Kayke mandou (lista "no automático" no topo com contador, um card por automação + personagem, CTA no fim). **Primeira versão copiou demais o visual do reel** (número em serifa itálica, texto fino, fundo pontilhado, faixa atrás de "ME SEGUE", cursor): reprovado. O Kayke pediu o visual do Muse como padrão fixo.
- Versão aprovada no estilo: `videos/2026-12-07-muse-automacoes/` com lista rolando (3 linhas visíveis), número no squircle azul, título centralizado, card branco (zoom 1.45 para o texto passar de 28 px em 1080), Jolly embaixo à direita, círculo escuro abrindo o CTA igual ao do Muse.

## Outras versões do mesmo vídeo (comparação sem skill)

- `videos/2026-12-05-mercado-pago-no-seco/`: feito sem skill, com os cartões e prints dele.
- `videos/2026-12-05-mercado-pago-do-zero/`: feito sem skill, só com a logo oficial e a narração. O resto foi desenhado em código.
