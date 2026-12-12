# Exemplos aprovados (memória)

Vídeos que o Kayke aprovou. Antes de um vídeo novo, ler este arquivo: ele guarda o ritmo de referência e o que já foi pedido ou rejeitado.

## Referência de estilo do Instagram: @eujeanlino (2026-12-11)

- Os vídeos ficam em `videos/referencias/jeanlino/`, com pranchas de quadros e um README dizendo qual usar para cada tema.
- 5 vídeos estudados: app de foco/sono, app de viagem com storyboard, app de mensagens/PIX, comercial narrado de perfume e rotina de dormir. As técnicas estão em `estilo-jeanlino.md`.
- O Kayke pediu: **todos os vídeos do Instagram dele neste estilo**, mais dinâmicos, mais rápidos e com acabamento melhor.
- O Kayke rejeitou: o aviso "o app não existe" em vídeo de app fictício (não usar mais).
- O Kayke rejeitou: simular o monitor filmado ("não é pra simular monitor"). O que se copia é a dinâmica.
- O Kayke rejeitou: o app inteiro em tela cheia com barra de status, abas e relógio ("tá parecendo que é um app dentro do meu celular"). Certo: uma peça da interface por vez (cartão, bolha, contador, chave), grande e centralizada num fundo vazio, com dados reais, e a câmera passando de uma peça para outra. Exemplo aprovado para comparar: videos/2026-12-11-agente-barbearia/.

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

## Barbearia com agente de IA (2026-12-11): rejeitado

`videos/2026-12-11-agente-barbearia/` e `pautas/2026-12-11-agente-barbearia.md`. O Kayke não gostou do vídeo nem do texto da narração. Motivos que ele marcou: escuro e sem graça, não parece o Jean, tema fraco, ritmo ruim. Para a próxima: tema mais forte, fundo claro e colorido, efeitos de impacto, e narração de comercial persuasivo (gancho + frases curtas vendendo), não a leitura das telas.

## Sobra+, comercial narrado (2026-12-11)

`videos/2026-12-11-app-gastos/` e `pautas/2026-12-11-app-gastos.md`. Fundo claro, azul do Kayke, logos reais dos apps (assets/logos), narração gravada por ele (voz feminina).
- **Aprovado e salvo como modelo:** a cena 12 (logo "sobra+" no azul com "o dinheiro que fica") → `assets/cena-logo.html`.
- **Rejeitado:** anéis/círculos girando em volta do logo. Tirados do vídeo e da skill.
- **Versão final aprovada (12/12/2026), salva como referência:** `videos/referencias/kayke/sobra-mais.mp4` (25,8 s, 1080x1920, sem as pausas de respiro, 8 efeitos sonoros). É a mesma que foi para o portfólio, na aba Aplicativos.


### Sobra+, segunda rodada (2026-12-11): o que o Kayke corrigiu
- Contador rolando rápido com blur virou "um quadrado desfocado, muito feio". O J.contador agora não borra e troca seco quando a coluna gira rápido demais.
- "Pra onde foi o dinheiro?" digitado palavra por palavra com fantasmas descendo: "muito feio, muito horrível". Agora a frase entra letra a letra com blur (J.letrasBlur) e um marca-texto azul claro passa embaixo de "o dinheiro?". Não usar J.fantasma em pergunta.
- Texto dentro de rosca/anel não pode encostar no anel: fica inteiro dentro do miolo branco, com folga.
- Gráfico tem que ser todo animado: título letra a letra, grade se desenhando, barras uma a uma com o valor contando em cima, e nada parado até o próximo acontecimento.
- Sem crédito "feito 100% com o Claude" no final.
- O vídeo não estava dinâmico: faltava a câmera indo pro lado / pra cima entre as cenas (ver "Câmera entre cenas" no estilo-jeanlino.md).
- Sons: usar os arquivos dele em assets/sons.

### Sobra+, terceira rodada (2026-12-11): reprovado de novo
- Tremida no fim da cena 1 ("já falei umas 500 vezes que não gosto desse efeito tremido"). Regra 1 do PROIBIDO em estilo-jeanlino.md.
- Notificações entrando uma por vez: "feio". Agora descem todas juntas como a central de notificações do iPhone.
- Cena 2 com letras voando e marca-texto: não gostou. Marca-texto proibido. Agora palavras saindo do blur no lugar.
- Delivery ficando vermelho "do nada": agora o vermelho sobe enchendo a barra.
- Dígitos do saldo sobrepostos ("R$ 634,36" fantasma): contador preso ao quadro.
- Pediu para reproduzir o jeito das referências: Jean, Spotify e o vídeo dele (meta-10mil).

### Sobra+, quarta rodada (2026-12-11): o que o Kayke pediu e foi feito
- Notificações: nem uma por vez, nem todas de uma vez. Cascata rápida, 70 ms entre cada uma, uma empurrando a outra (regra 5 do PROIBIDO).
- Frase e legenda saindo do desfoque no lugar. A legenda do fechamento ("Me siga", "Comente") era digitada e ficou feia; agora sai do desfoque (regra 4).
- Zero tremida e sem mola balançando (regras 1 e 8). Conferido quadro a quadro nos últimos 0,5 s da cena 1.
- Contador conferido a cada 0,1 s no vídeo renderizado: sem dígito fantasma.
- Passagens por troca de forma (regra 9): pílula "Dia 15" → ponto → frase; tela azul → disco → anel da rosca; card Delivery → barra; barra vermelha → card do limite → aviso → pílula "Sobrou"; ✓ → tela azul do logo.

### Sobra+, quinta rodada (2026-12-11): ritmo
- Regra do Kayke: nenhuma cena passa de 2 s sem algo novo; quando a animação da cena termina, troca na hora.
- Saldo conta de R$ 3.185,73 até quase a passagem (não trava em R$ 212,37); a meta voa logo depois de aparecer (não fica 2 s em 51%) e ganha "Faltam R$ 1.160,00"; o logo troca assim que a frase termina.
- Círculo do fechamento nascendo no centro, em cima do logo, parecia anel: agora sobe de baixo.

### Sobra+, sexta rodada (2026-12-11): ritmo de verdade
- O Kayke corrigiu a direção: não é 2 s fixo por cena, é o ritmo das referências (varia, média ~2 s, fechamento 3 a 5 s). O problema eram cenas longas paradas (saldo 5 s, rosca 4 s, meta 4 s).
- Mantida a narração gravada (ela não forçava as paradas). 16 cenas: saldo cai em 2 s com a cascata; calendário de novembro com os dias passando e o 15 vermelho ("e ainda faltam 15 dias"); rosca de perto enchendo em 2 s e depois a câmera recua pras categorias; aviso de 80% e zoom na barra que para antes do limite ("R$ 50,00 antes do limite"); pílula "Sobrou" contando até R$ 320,00; meta conta 51% → 61% sem parar.
- Conferido com medida de movimento quadro a quadro (tela parada no meio do vídeo: no máximo ~1 s, fora contadores em andamento).

### Sobra+, sétima rodada (2026-12-11): entrada de "Pra onde foi o dinheiro?"
- Ponto solto no meio da tela entre o calendário e a frase (o 15 encolhendo): tirado; o calendário sai limpo e a frase entra limpa.
- Desfoque das palavras era pesado e lento (névoa): agora leve e rápido como no Gustavo, 0,1 s por palavra, 5 px.
- A frase fica legível ~1,5 s antes de cobrir; o círculo azul sobe de baixo (nascendo no centro virava um ponto em cima da frase). Feito com um div redondo: clip-path com centro fora da tela apagava o fundo no Chrome.

### Sobra+, oitava rodada (2026-12-11): marca nova e fala do fechamento
- Marca nova em preto e branco (`assets/marca-sobra/`: símbolo S+ e nome, recortados e vetorizados). Cena do logo agora é fundo preto com a marca branca; o preto vira o azul da rosca enquanto encolhe.
- Fala gravada do fechamento ("Me segue e comenta MOTION, se quer aprender a fazer motion igual a esse"): `J.fechamento` ganhou tempos opcionais pra encaixar na fala (Me siga, clique, Comente, pílula e linha de baixo caem nas palavras).
- Miolo da rosca: abria de um ponto (pontinho no meio); agora some por transparência.

### Sobra+, nona rodada (2026-12-11): volta da logo antiga + primeira cena + qualidade
- Kayke não quis a marca preta e branca no vídeo: voltou a logo antiga de fundo azul (a marca nova fica só em `assets/marca-sobra`). A fala feminina do fechamento saiu: só vale a voz da narração do Kayke.
- Saldo pulava ao passar de R$ 1.000: `J.criaContador(..., { fixo: true })` guarda o lugar do dígito que zera (nada pula nem recentraliza).
- Primeira cena: corta em 1,85 s (assim que o saldo chega em R$ 212,37) com a câmera chegando no saldo; nada de número contando sozinho.
- Círculos de passagem com contorno claro na borda: o render mistura 2 subquadros e o raio mudava entre eles. Tempo do círculo preso ao quadro de 30 fps (`q30`), igual ao contador.

### Sobra+, décima rodada (2026-12-11): "a qualidade tá ruim"
- render.mjs agora captura cada quadro em PNG (antes JPEG 92, que borrava letra e borda) e codifica com CRF 12, preset slow, tune animation: vídeo saiu de ~1 Mbps para ~2 Mbps (picos de 4,5), menos faixas no degradê do fundo e texto mais nítido depois da compressão do Instagram. Para voltar ao modo rápido: `--png 0 --crf 18`.
- Saldo: o "R$" desliza até encostar no número quando o milhar some (os dígitos não saem do lugar); antes ficava um buraco entre "R$" e o valor.

### Sobra+, décima primeira rodada (2026-12-11): "tá sem efeito sonoro"
- Os sons estavam no vídeo, mas inaudíveis: mixados a 35% e igualados pelo pico (som com clique no começo ficava mudo). `sons.py` agora iguala cada som pelo volume que se ouve (trecho de 50 ms mais forte) e usa ganho fixo com limitador suave; mix com os sons a 100%, logo abaixo da narração.
- Som em cada acontecimento da tela (30 sons): cascata, trocas de cena, dias do calendário, dia 15, logo, rosca, fichas caindo, barra vermelha, +38%, seletor, chave, aviso, zoom, sobrou, ✓, Seguir, pílula MOTION.

### Sobra+, décima segunda rodada (2026-12-11): efeitos sonoros pedidos um a um
- O Kayke listou 10 momentos com o som de cada um (whoosh descendente + batida no saldo, pop por cartão, swoosh na frase, whoosh grave + ding no logo, swell na rosca, alerta no vermelho, ding no aviso, moeda + chime na meta, clique + pop no Seguir, pop no CTA). Feitos só com `assets/sons/` (os sites do catálogo estão bloqueados neste ambiente); `sons.py` ganhou a coluna `tom` (semitons) para deixar o whoosh grave e esticar o swell até a rosca fechar.
- Cada som no quadro em que o movimento começa, conferido tirando o quadro do vídeo no segundo exato de cada som.
