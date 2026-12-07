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
- **Primeiro as imagens, sempre** (pedido de 06/12, no vídeo do Nubank): criar e mostrar as imagens de cada cena antes de animar ou renderizar o vídeo. Só seguir para o vídeo depois que ele aprovar.
- **Não mudar nada sem ele pedir.** Quando ele só mandar um texto ou arquivo, perguntar o que fazer.

**Bugs encontrados (checar sempre):**

- **Quadro preto entre cenas:** acontecia quando uma cena saía por opacidade e a próxima entrava por opacidade, deixando o fundo preto do `body` aparecer. Correção: a cena nova entra **por cima** da anterior, que fica visível até o fim da entrada. Conferir o brilho por quadro (YAVG do ffmpeg) depois do render.
- Linha clara em só um lado da imagem do cartão: tirar a coluna e usar um contorno igual em volta.
- Brilho do cartão aparecendo de repente na troca de cena: deixar o brilho fora do cartão na cena seguinte.
- Tela parada enquanto a voz fala: manter um movimento leve de câmera no tempo real.

## Outras versões do mesmo vídeo (comparação sem skill)

- `videos/2026-12-05-mercado-pago-no-seco/`: feito sem skill, com os cartões e prints dele.
- `videos/2026-12-05-mercado-pago-do-zero/`: feito sem skill, só com a logo oficial e a narração. O resto foi desenhado em código.

## Nubank (série marcas, projeto não oficial, 06/12)

- Pasta: `videos/2026-12-06-nubank/`. Arquivo final: `nubank.mp4` (15,4 s, sem narração, câmera com muitos efeitos). A primeira versão tinha 21,5 s e ele achou **devagar demais**, então o vídeo todo foi acelerado 1,4× (`RITMO` no `video.html`). Para ele, ~1,7–2 s por cena.
- Logo oficial (`nu-roxo.svg` e `nu-branco.svg`). O app e os 4 cartões foram redesenhados em código a partir dos prints dele, com o nome "Kayke" e os valores do print (R$ 1.356,98, fatura R$ 1.876,72, R$ 8.000).
- Cenas finais: logo branco no roxo, **reto** (só zoom) → celular com a tela inicial e os cards saltando (órbita) → roxinho girando, "Cartão sem anuidade" (grua) → "Pegar emprestado" com o ícone de mão e moeda desenhado em código e o selo R$ 8.000 crescendo (inclinar + mergulho) → "Pix na hora, a qualquer hora" em tipografia, com o Pix roxo em 3D (afastar) → chicote para o leque dos 4 cartões (pan) → logo roxo reto no branco, com a câmera entrando no "n" → convite no roxo.
- **Ele rejeitou:** logo torto (girar ou inclinar a logo da marca) e o cartão que "do nada" virava a logo 3D. Logo sempre reto; uma cena só vira a outra quando faz sentido.
- Ícones: ele não gostou dos prompts de 3D para o Flow e preferiu o ícone **desenhado em código**.
- **Ele rejeitou** as cenas parecidas com o Mercado Pago (maquininha com "Aprovado" e celular com "Pix enviado"). **Não repetir cenas de um vídeo de marca no outro.**
- Pediu o Pix **na cor da marca** (roxo, não o verde do Pix) e **letras retas**: os títulos ficam fora da câmera, sem girar com ela.
- **Segunda rodada de correções (07/12):** ele reclamou de "coisas não centralizadas", "fluxo não suave", "transição não suave", "bugs" e "início demorando". O que foi feito:
  - **Centralizar na tela (x = 540 em 1080)**, não no centro da área segura (era 510 e ficava visivelmente torto).
  - **Acelerar cortando o tempo parado**, nunca as transições. Multiplicar o tempo todo (1,4×) deixou as transições com ~0,4 s e ficou brusco. As transições ficam em 0,7 s, e as cenas em ~2 s.
  - Início: o logo fica ~0,4 s e já começa a transição.
  - Bugs que apareceram: o texto do selo ficou duplicado porque ele cresceu com escala diferente em X e Y (usar só escala uniforme); a fresta de 1 px na emenda do chicote (sobrepor a cena nova uns 3 px); faixas no chicote entre fundos diferentes (as duas cenas com o mesmo fundo, e o desfoque só no conteúdo, nunca na cena inteira); e o mergulho rápido em texto ou numa forma fina da logo, que vira um borrão.
  - Revisar o vídeo pronto **quadro a quadro** (`select=not(mod(n\,3))` + `tile`), não só nos keyframes.
- Cena dos cartões: ele não gostou dos cartões caindo nem das ideias para gerar vídeo no Flow ("só queria um vídeo bom"). A versão final é o **leque abrindo como um baralho**: os 4 cartões chegam empilhados e abrem a partir de um pivô abaixo da base, com o roxinho na frente, à direita, e o "nu" de cada cartão aparecendo. Quando ele não souber o que quer, **propor uma solução e fazer** em vez de pedir material.

### Nubank narrado (versão final)
- Narração dele (voz feminina, 15,6 s) com o vídeo sincronizado fala a fala (`INI` calculado pelos tempos de cada frase).
- Efeitos da pasta "Ui sounds" do Drive dele. 9 sons foi DEMAIS e em lugar errado (rejeitado). Só 3 ficou pouco demais. Os 6 com sons de "game" (open, pop, twinkle) ele NÃO gostou. Usar os mesmos sons do Mercado Pago aprovado (glassy no logo, swipe, select no toque, confirm-bright, msg-soft), 5 no total, com loudnorm -14. Mandar também uma versão só com a voz.
- Texto na tela NUNCA termina com vírgula (mesmo que a narração tenha a vírgula). Tirar a pontuação do fim das linhas. Script: `videos/2026-12-06-nubank/audio.py`.
- **Qualidade:** ele reclamou de vídeo ruim no celular. Causas: (1) elemento pequeno ampliado com scale >1 (botão 170px × 1,45) fica borrado; fazer no tamanho final e escalar no máximo até 1; (2) elemento chapado dentro de câmera 3D (rotateX/Y com perspective) fica com borda serrilhada no Chromium; para cena chapada usar câmera 2D (`calma`, `aproximar`). Render final: `--scale 3 --crf 10`, depois reduzir para 1080×1920 com lanczos, `-crf 14 -preset slow -tune animation`.
