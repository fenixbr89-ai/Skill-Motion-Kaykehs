# Exemplos aprovados (memória)

Vídeos que o Kayke aprovou. Antes de um vídeo novo, ler este arquivo: ele guarda o ritmo de referência e o que já foi pedido ou rejeitado.

**Os vídeos da pasta `videos/` são o exemplo a seguir** (pedido do Kayke, 2026-12-10). Antes de montar um vídeo novo, abrir a `prancha.jpg` e o `video.html` do Mercado Pago (`videos/2026-12-04-mercado-pago/`) e copiar o jeito de fazer, não o conteúdo:

- objetos do mundo real são **imagens reais recortadas** (PNG com fundo transparente, ex.: `assets/maquininha.png`, `assets/cartao-inclinado.png`) com `drop-shadow` suave, nunca desenho em CSS;
- fundo limpo: cor da marca em degradê, branco ou escuro com brilho da marca;
- celular 3D com a interface do app em código, cards brancos flutuando à frente;
- poucos elementos por cena, título curto em cima, um assunto por vez.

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
12. Convite final em fundo azul: "Quer aprender a fazer motion igual esse no Claude? Me segue que eu te ensino"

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

## Regra pedida em 2026-12-10 (comparador de preços)

- **"Não quero que você faça desenhos, procure na internet imagens."** Na primeira versão do comparador de preços (`videos/2026-12-10-comparador-precos/`), o pacote de café, a mão, a prateleira e o mapa foram desenhados em CSS/SVG, e ele rejeitou. Daqui em diante: produto, mão, pessoa, lugar e mapa são **sempre imagens reais** (do cliente ou buscadas, com créditos). Em código, só a interface do app.
- **Mãos: nem foto real, nem desenho.** Na cena "escaneou, comparou" ele rejeitou a foto real de uma mão segurando o celular ("não quero imagem de mãos real"). Ficou aprovado para mostrar o gesto: o **celular 3D sozinho** (`assets/celular-3d.js`) com a câmera do app na tela, ao lado do produto real recortado, sobre a foto do ambiente desfocada.
- Depois ele também rejeitou o produto solto ao lado do celular e a foto de prateleira de fundo. Ficou: **fundo liso da marca** (verde), **celular centralizado**, e a imagem da câmera **ocupando a tela inteira do celular** (`object-fit: cover`, sem faixa sobrando).
- **Vídeo curto demais com 6 cenas.** Ele pediu mais cenas (~1 acontecimento a cada 2 s, como Mercado Pago, Spotify e Nubank) e o padrão do Muse: fundo claro com brilhos suaves, títulos no centro com no máximo 2 linhas, palavra por palavra, cards brancos, transições chicote / círculo / mergulho. Pode criar frases-ponte para ligar as cenas.
- **Rejeitou a cena de apresentação do app** (ícone + nome "baratô" + "aí eu criei um app"). Não fazer cena de logo do app fictício no meio.
- **Final: só texto, fundo preto, sem card de perfil e sem logo.** Ele pediu "Quer aprender a fazer Motion igual esse? / Me segue que eu te ensino" (duas frases que se substituem, no padrão Muse).
- **Efeitos sonoros do Muse: não gostou** neste vídeo. Trocados pelos sons da pasta "Ui sounds" do vídeo do Spotify (recortados de `videos/2026-12-03-spotify/audio/efeitos-v3.wav`): cliques curtos, pop, swoosh e pancada grave, baixos, cada um batendo no pico da animação (`audio.py` alinha pelo pico do som).
- **Primeira cena "pacote + etiquetas em volta": não gostou.** Nova abertura no jeito Spotify/Mercado Pago: linha azul abre, barras do código de barras sobem do centro para fora e se juntam virando o pacote ("pop"); no "3 preços diferentes" o pacote vira 3 iguais lado a lado, cada um com o card do preço embaixo; sai mergulhando para o celular.

## Outras versões do mesmo vídeo (comparação sem skill)

- `videos/2026-12-05-mercado-pago-no-seco/`: feito sem skill, com os cartões e prints dele.
- `videos/2026-12-05-mercado-pago-do-zero/`: feito sem skill, só com a logo oficial e a narração. O resto foi desenhado em código.

### Estilo Marcos Levi (para o PRÓXIMO vídeo, decidido em 2026-12-10)

O comparador de preços **não** usa esse estilo: o Kayke decidiu deixá-lo para o próximo vídeo, e o comparador voltou à versão de antes (commit a8df83d). Um exemplo pronto do estilo está no commit bfb3125 (`videos/2026-12-10-comparador-precos/video.html`). O Kayke quer **só o estilo** dos vídeos do Marcos Levi, não o cenário dele:

- **Nada de monitor nem tela de computador**, e **nada de app ocupando a tela inteira**. Duas tentativas foram canceladas: o app na tela inteira, e o app dentro de um monitor numa mesa. Os elementos ficam soltos sobre o fundo da marca (no comparador: fundo do Muse, quase branco com brilhos azuis).
- **Gancho direto:** o resultado aparece desde o primeiro frame.
- **Comparação em rounds com um vencedor claro** (ex.: ROUND 1 · PREÇO, ROUND 2 · COMPRA, ROUND 3 · DISTÂNCIA).
- **Números decisivos em texto grande** na tela (ex.: R$ 15,99 em verde, R$ 45,60).
- **Placar** fixo no topo durante os rounds. Ele ganha um ponto no momento em que o vencedor ganha, e some antes do CTA.
- **Virada no final** (no comparador: o mais barato "ainda é o mais perto"), depois o **CTA** só em texto.
- Continuam valendo: no máximo 2 linhas por título; cada palavra entra saindo do blur; cerca de 1 acontecimento a cada 2 s; cada cena começa 0,05 s depois do fim da frase; transições ligadas ou laterais; imagens reais; cores exatas.
- Som: os "Ui sounds" do Spotify, baixos, só nas ações principais (inclusive cada ponto no placar), mais a música de fundo baixinha que abaixa quando a voz fala.

### Comparador de preços: CANCELADO (2026-12-10)

O Kayke cancelou o comparador de preços (`videos/2026-12-10-comparador-precos/`); ele não será terminado nem renderizado. **Regra: não criar mais vídeos de apps fictícios.**
