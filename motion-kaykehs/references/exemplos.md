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

## Driver Shopping: aluguel de moto (em andamento)

- Pasta: `videos/2026-12-08-driver-shopping-moto/`. Cliente: Driver Shopping (preto + amarelo `#FFCB05`, logo DS).
- Referências: os 2 vídeos da Driver Shopping que o Kayke mandou (estilo) **e** as referências da skill (ritmo do Spotify Wrapped, produto real grande como no Mercado Pago).

**O que ele pediu (vale para os próximos):**

- **Sempre usar as referências da skill junto com as que ele mandar.** Assistir aos vídeos de verdade, não só ler a memória.
- **Fotos do produto: puxar da internet** (site oficial do fabricante) sem esperar ele mandar. Nunca desenhar o produto em código no lugar da foto. Se a rede bloquear, liberar o site no ambiente em vez de improvisar.
- Fotos da moto: site oficial da Shineray (`shineray.com.br/produto/jef-150/`), recorte da JEF 150 vermelha e closes da galeria.
- Rodada 2: foto da moto **só numa cena (4) e pequena**. Resto em ícones 3D. "A moto é sua" = mão aberta recebendo a chave (ícone, estilo do "Grana sem burocracia" da logo).
- Cor do produto: pode ajustar a foto para combinar com a marca (moto vermelha virou amarela).
- Contato da Driver Shopping: **62 99878-7596** (está no fim dos vídeos de referência dele; sem @). CTA no formato da referência: logo, "me chama no WhatsApp e ...", pílula com telefone.
- Valores do aluguel: **por dia**.
- **Nada torto:** sem câmera girando (o modo `calma` do camera.js inclina 1,2°), sem cards/ícones em rotateY/rotateX/rotate, nem na entrada. Câmera = só zoom leve, tudo reto.
- Cena 1: foto da moto de lado **dentro** do quadrado amarelo do ícone. A mão da cena 9 é a arte 3D que o Kayke mandou (`assets/maos-chave.png`, separada em `mao-entrega` e `mao-recebe`, que entram de lados opostos) **dentro de um quadrado preto arredondado**, como o ícone da moto na cena 1. Ele prefere elementos 3D dentro de quadrados.
- Driver Shopping (cont.): roteiro deve ser UMA frase corrida que atravessa as cenas (cada linha continua a anterior: "já pensou… / sem precisar… / pois aqui… / uma… / e o melhor… / e depois disso… / até… / e no final… / então…"), nunca frases soltas nem cópia literal do áudio do cliente.
- Assets 3D gerados pelo Kayke a partir de prompts com código (L01, B01–B11, A01–A07): recortar fundo branco (flood fill pelas bordas, `.copy()` após fromarray; limiar mais alto para objetos brancos como nuvem/calendário), usar como herói da cena e versões desfocadas (blur 6px) como decoração nas bordas, longe do texto.
