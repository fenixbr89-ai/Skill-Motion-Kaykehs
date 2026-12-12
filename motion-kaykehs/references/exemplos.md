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

## Outras versões do mesmo vídeo (comparação sem skill)

- `videos/2026-12-05-mercado-pago-no-seco/`: feito sem skill, com os cartões e prints dele.
- `videos/2026-12-05-mercado-pago-do-zero/`: feito sem skill, só com a logo oficial e a narração. O resto foi desenhado em código.

## Motion com IA (vídeo roxo do perfil, aprovado em 12/12/2026: "ficou muito bom")

- Pasta: `videos/2026-12-12-motion-com-ia/`. Final: `motion-com-ia.mp4` (28,4 s, 1080×1920, 60 fps, sem música e sem narração, 11 efeitos). **É o modelo do padrão `references/ritmo-jean.md`.**
- Palco único (`video.html` + `ritmo.js`), 16 cenas de 1,3 a 2,5 s, maior pausa 0,32 s, zero corte seco.
- Cadeias de transformação: "editado." → pílula → card de código → balão; bolinha → 3 cards → botões; painel → tela → fita; linha do tempo → barra → ponto → leque → estrela → foto → card do perfil. Viradas de fundo escuro/claro/roxo por círculo do canto, círculo de um objeto e onda.
- Fechamento: foto do Kayke ao lado de "Kayke.hs" (sem @), "quer aprender? me segue que eu te ensino.", mãozinha oficial clicando Seguir → Seguindo.
- O caminho até aqui: v1/v2 foram rejeitadas por estarem paradas e com enfeite de editor (nome de arquivo, play, onda de voz, tela de computador). Duas trilhas foram descartadas. Depois das referências do Jean (Rotta, Wise, Pausa) e da Íon, a v3 em palco único foi aprovada nas imagens e no vídeo.
- Problemas que apareceram: dígito/texto fantasma no quadro do clique (corrigido com `JEAN.q60`); bitrate baixo a CRF 18 (agora `--mbps 14`); textos encostando na margem direita e letras grandes passando da base (os próximos ficam mais para dentro).

### Versão final aprovada (12/12/2026): **modelo de referência para os próximos vídeos do Kayke**

O Kayke aprovou a versão final, deu parabéns e disse que gostou de tudo: da forma como foi escrito e do jeito que as legendas entraram. Ele mandou salvar esse estilo como referência. Vale junto com `references/ritmo-jean.md`.

- **Arquivos:** `videos/2026-12-12-motion-com-ia/`, com `motion-com-ia.mp4` (final), `video.html` + `ritmo.js` (palco único), `sons.py` (mixagem), `narracao.wav` (voz) e `keyframes/` (19 cenas).
- **Narração:** Manus, voz `pt-br-storyteller-6`, rápida e energética, frases ligadas. Ela narra o que acontece na tela, e o vídeo é sincronizado cena a cena com ela.
- **Legenda com a voz** (o que ele elogiou):
  - cada palavra do título entra **junto com a voz**, 0,07 s antes, saindo de um desfoque leve e rápido;
  - cada cena começa ~0,17 s antes da primeira palavra da frase dela;
  - nas frases de comando ("pega essa bolinha aqui", "faz ela pular de letra em letra"...), as palavras entram dentro do balão do pedido, e a bolinha faz cada ação na palavra dita (mapa de tempo com âncoras nas palavras);
  - os cards "cor", "texto" e "movimento" saem da bolinha cada um na sua palavra, e o check aparece na palavra "aprovo".
- **Respiro cortado:** o Kayke pediu para cortar o silêncio depois de "e volta a ser bolinha de novo". Saíram 0,75 s do áudio e "Cor" entra emendado. Regra: respiro longo entre frases da narração se corta, para o vídeo ficar contínuo.
- **Ajustes finais que ele pediu:**
  - mãozinha menor: 46 px no palco de 540, antes eram 70;
  - "Seguir" e "Seguindo" centralizados no botão (bug do atalho `font:` em `tecnica.md`).

**Receita da versão final (medida no arquivo com `checar_ritmo.py` e `checar_saltos.py`):**

| Item | Valor |
| --- | --- |
| Formato | 1080×1920 Full HD de verdade, 60 fps (`render.mjs --fps 60 --sub 4 --mbps 14`), 14,0 Mbps |
| Duração | 30,07 s, 19 cenas, todas ≤ 3 s; a mais longa tem 2,37 s ("cada detalhe do meu jeito") e a mais curta 0,97 s |
| Maior trecho quase parado | 0,47 s, nos três triângulos (limite 0,7 s) |
| Corte seco, salto, quadro congelado | nenhum |
| Margem segura do Instagram | conteúdo menor dentro do quadro: palco em `scale(0.86)` e 18 px para cima, fundo em tela cheia. Varredura a cada 0,05 s: nada parado fora da área segura (topo 220, base 420, direita 120, esquerda 60 px em 1080×1920) |
| Efeitos | 10, no quadro do movimento, no máximo 2 por transição, todos abaixo da narração menos o impacto da estrela. Lista com os tempos no `sons.py` |
| Trilha | dark trap grave, ~94 BPM, 16 dB abaixo da voz. A batida entra numa virada do vídeo ("pega essa bolinha") e a trilha cai forte com fade-out curto (0,25 s) antes do CTA, deixando o clique no silêncio |
| Fechamento | foto oficial do Kayke ao lado de "Kayke.hs" sem @, mãozinha oficial (`assets/cursor-mao.png`) clicando em Seguir, que vira Seguindo no quadro do clique, com o som do clique |

**Caminho da trilha (para não repetir a busca):**

- **Epidemic Sound**, na conta gratuita: não libera download sem começar o teste de 30 dias.
- **Uppbeat**, "Alone" do Ill Kitchen: premium.
- **Final:** Pixabay, "Crying for you", do TremoxBeatz. 94 BPM, lá bemol menor, dark trap, 3min48. Licença gratuita, sem crédito obrigatório na legenda. O trecho usado começa em 16,22 s da faixa.
- **Arquivo de música licenciado não vai para o GitHub.** A trilha está no `.gitignore` (`videos/2026-12-12-motion-com-ia/trilha.mp3`). Se faltar, pedir ao Jarvis pelo Kayke.
