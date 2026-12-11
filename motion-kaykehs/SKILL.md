---
name: motion-kaykehs
description: Cria vídeos motion (anúncios, criativos, reels, vinhetas, aulas) para qualquer tipo de negócio: app, empresa local, curso, loja, serviço, profissional, lançamento. Use sempre que pedirem um vídeo, criativo ou motion. Traz o estilo, o fluxo keyframes → aprovação → vídeo, um catálogo de efeitos de câmera e os scripts para renderizar HTML/CSS 3D quadro a quadro. Inclui a linguagem de movimento dos vídeos de referência do Gustaf e do Jean, os efeitos do 21st.dev, as regras de ritmo e as regras de ouro do Kayke.
---
# Motion Kayke.hs

Vídeos motion feitos **do zero** em HTML/CSS 3D, renderizados quadro a quadro, com cara de anúncio de marca grande, movimento fluido e ritmo rápido nos vídeos do Instagram (ritmo calmo só quando o cliente pedir).

**Prioridade:** o pedido da pessoa > o tipo de vídeo (`references/tipos/`) > o estilo padrão (`references/estilo.md`).

**Vídeos do Instagram @kayke.hs:** usar `references/estilo-jeanlino.md` (3 formatos, ritmo rápido, motion blur, fechamento Seguir → Seguindo + CTA com palavra-chave). Nesses vídeos ele vale em cima das regras 5, 6 e 10 e de `movimento.md`, no que conflitar. A linguagem de movimento completa está nas seções "Vocabulário de movimento", "Efeitos do Jean" e "Efeitos do 21st.dev" desta skill.

**Sempre** assistir antes ao vídeo de referência do formato escolhido em `videos/referencias/jeanlino/` (o README diz qual usar para cada tema).

## Regras que valem sempre

1. **Imagens antes do vídeo.** Primeiro as telas estáticas (keyframes) de cada cena e a prancha numerada. **Nunca renderizar antes da aprovação**, nem quando o estilo de um vídeo pronto mudar.
2. **Cores do cliente.** Usar as cores da marca de quem o vídeo é. Sem marca definida, perguntar ou propor uma paleta pelo ramo (`references/estilo.md`). Nunca uma paleta fixa da skill.
3. **Nada copiado.** Referências (vídeos, sites, prints) servem só para ritmo e estilo. Nunca usar marca, logo, layout ou texto de outra empresa. **Exceção:** `references/tipos/serie-marcas.md` (série de marca famosa, sempre "projeto não oficial").
4. **Nada inventado.** Só recursos, fotos e dados reais do cliente. O que não estiver confirmado, avisar.
5. **Sem tremer:** sem screen shake, sem palavras batendo na tela (slam), sem cortes de 1 s, sem cena parada.
6. **Fluidez:** easing suave em tudo, transições de 0,5–0,8 s sobrepostas, velocidade contínua na emenda.
7. **Texto limpo:** sem caixa, faixa ou marca-texto atrás das palavras, **a menos que peçam**. Destaque padrão = cor da marca ou peso da fonte.
8. **Câmera:** por padrão, calma e contínua até o fim da cena. **Efeitos de câmera fortes só quando pedirem** (`references/camera.md`).
9. **Fundo limpo:** sem linhas, padrões, rabiscos, raios ou anéis em volta de elementos. Só sombra suave.
10. **Áudio:** usar a narração quando mandarem, e sempre os efeitos sonoros do Kayke em `assets/sons/` (mixar com `scripts/sons.py`). Os sons são obrigatórios. Sem narração, a música é o metrônomo do vídeo.
11. **Uma versão, sem marca d'água**, sem assinatura do criador nas cenas.
12. **Formato padrão:** 1080×1920, 30 fps (amostrado a 60 fps e mesclado, para motion blur). Aula em tela cheia: 1920×1080.

## REGRAS DE OURO DO KAYKE — valem acima de tudo, inclusive acima dos vídeos de referência

Estas regras vieram dele, na sessão do vídeo do Sobra+. Quando um vídeo de referência faz diferente, segue a regra dele, não a do vídeo.

1. **Zero tremida em nenhum frame.** Nada de shake, nada de tremor de câmera, nenhum quadro tremido.
2. **Nada de marca-texto nem sublinhado.** Nem em frase, nem em legenda. Os vídeos de referência usam rabisco sublinhado (Gustaf sublinha "decisões", circula "ir além"; Cestou sublinha palavras-chave) — NÃO copie isso. Destaque só pela cor e pelo peso.
3. **Nada de frase digitada, nada de letra voando.** Os vídeos de referência digitam texto letra por letra (Rotta, uOS v1, Spotify Jam) — NÃO copie isso. Frase e legenda entram NO LUGAR, saindo do desfoque, palavra por palavra, no ritmo da narração. **O desfoque é LEVE e RÁPIDO, não pesado e lento.** Medido quadro a quadro no Beyond On-Chain do Gustavo (11/12/2026): cada palavra fica desfocada por no máximo ~0,1 segundo e já fica nítida. A palavra aparece limpa quase na hora. O erro que o Kayke rejeitou no Sobra+: desfoque pesado e lento, cada palavra ficando embaçada e esfumaçada por muito tempo, parecendo que o texto sai de uma névoa. Nunca deixar a palavra embaçada por muito tempo.
4. **Lista de cards nunca entra uma por vez nem toda de uma vez.** Entra em cascata rápida, uma empurrando a outra, ~70ms entre cada card, igual à central de notificações do iPhone.
5. **Contador sempre nítido.** Contador de saldo e de números nunca pode ter dígito fantasma ou borrado no meio da contagem. Pode contar de um valor até outro, mas cada dígito tem que estar nítido em todos os quadros.
6. **Vermelho de gasto que vaza nunca aparece do nada.** Ele sobe de baixo para cima enchendo a barra, e só depois aparece o percentual.
7. **Transições com troca de forma.** Uma forma vira a próxima (círculo cobre a tela e encolhe, pílula vira barra, cartão vira outro). Câmera passeando em 3D. Nada de corte seco.
8. **Ele nunca aparece no vídeo.** Só motion feito no Claude, sem ele na câmera.
9. **Nada de app fictício novo.** Os vídeos de app fictício foram cancelados. O formato que vale é comercial de marca/plataforma real ou demonstração de produto real, como os 7 de referência.

## Ritmo — nenhuma cena parada

- **O estilo do Jean troca de cena a cada ~2 segundos.** Nenhuma cena fica parada. Em 11 vídeos do Jean, os blocos duram ~1,5–2,5 s (a maioria), ~2–3,5 s (WePink, Cestou) e no máximo ~4 s por batida (Lumo, o mais lento).
- **Regra (corrigida pelo Kayke em 11/12/2026): NÃO é uma regra rígida de 2 segundos por cena.** O que vale é o vídeo ficar igual ao ritmo e à sensação dos vídeos de referência (Jean e Gustavo). A média é ~2 segundos por cena, mas tem cena de 3,5 segundos e o fechamento de 3 a 5 segundos. O problema não é a duração exata, é a cena parecer parada ou morta. Nenhuma cena pode ficar sem nada novo acontecendo na tela. Se a cena precisa durar mais, alguma coisa tem que estar se movendo nela o tempo todo (contador rolando, barra crescendo, linha se desenhando, câmera passeando).
- **Sem trecho morto:** quando a animação de uma cena termina (o contador chegou no valor, as notificações já entraram), a cena tem que trocar na hora. Não segurar a tela pronta esperando a narração.
- **Sem corte seco no vídeo inteiro é o padrão** (zero cortes secos em 8 dos 11 vídeos do Jean; só 3 cortes secos no total). A troca é sempre por blur + zoom, morph, wipe de cor ou deslize.
- **Exemplo do erro (Sobra+, medido quadro a quadro em 11/12/2026):** a abertura do saldo dura ~5 s e trava em R$ 212,37 por ~2 s com tudo já na tela; a meta "Viagem pro Nordeste" fica congelada em 51% por ~2 s antes de contar; o logo azul final fica 3 s parado. Essas três cenas foram o motivo da correção de ritmo.

## Fluxo (detalhe em `references/fluxo.md`)

1. **Briefing:** cliente, ramo, oferta, público, logo, cores, fotos reais, contatos, duração. Perguntar o que faltar de uma vez só.
2. **Tipo e estilo:** escolher o arquivo em `references/tipos/` e oferecer os estilos como múltipla escolha. Perguntar se querem câmera calma (padrão) ou **muitos efeitos de câmera**.
3. **Roteiro + narração:** texto corrido, sem números nem minutagem.
4. **Keyframes:** `scripts/keyframes.mjs` + `scripts/prancha.py` → mostrar e esperar aprovação.
5. **Descrição da animação** de cada cena, quando pedirem.
6. **Render:** `scripts/render.mjs`, depois conferir com `scripts/checar_saltos.py`.
7. **Áudio:** com a narração, `scripts/detectar_pausas.py` → cada cena começa logo depois da frase anterior.
8. **Entrega:** `references/checklist.md`.

## Qual tipo de vídeo

| Pedido | Ler |
| --- | --- |
| App, plataforma, sistema, delivery, mobilidade | `references/tipos/app-3d.md` |
| Empresa local: assistência técnica, loja, oficina, clínica, restaurante, serviço | `references/tipos/negocio-local.md` |
| Aula, curso, explicação, tutorial, infoproduto | `references/tipos/curso.md` |
| Série marcas / vídeo diário de marca famosa | `references/tipos/serie-marcas.md` |
| Qualquer outro negócio | `references/tipos/qualquer-negocio.md` |

## Referências

- `references/estilo.md`: visual, cores, tipografia, área segura, o que não fazer.
- `references/estilo-jeanlino.md`: estilo dos vídeos do Instagram @kayke.hs: as 9 técnicas de motion com tempos em quadros, o fechamento, os 3 formatos e a ordem de entrega.
- `references/movimento.md`: curvas, molas, texto, transições conectadas e clássicas.
- `references/camera.md`: catálogo de efeitos de câmera (modo calmo e modo "muito efeito").
- `references/fluxo.md`: briefing, aprovação, narração e áudio, ajustes.
- `references/tecnica.md`: como montar a página, render, variações em lote, legendas, bugs conhecidos.
- `references/checklist.md`: conferência antes de entregar.
- `references/exemplos.md`: **memória** dos vídeos aprovados (Mercado Pago e a referência de ritmo do Spotify Wrapped) e do que o Kayke já pediu ou rejeitou. Ler antes de começar um vídeo novo.

## Vocabulário de movimento — os 7 vídeos de referência

Todos foram assistidos quadro a quadro. Nenhum deles tem corte seco. Nenhum tem tremida.

| # | Vídeo | Criador | Duração | Formato |
|---|---|---|---|---|
| 1 | Beyond On-Chain (cripto) | @gustaf.design | 33s | Motion 3D contínuo, sem tela de app, fundo verde-escuro |
| 2 | uOS v1 (gestão hoteleira) | @gustaf.design | 32s | UI animada 2D, mundos claro/laranja/escuro |
| 3 | uOS v2 (gestão hoteleira) | @gustaf.design | 29s | Motion 2D/3D, uma timeline fluida, sem nenhum corte detectado |
| 4 | Work On It (plataforma de serviços) | @gustaf.design | 35s | UI animada 2D, ato branco → ato preto → fechamento branco |
| 5 | Cestou (comparador de mercado) | @eujeanlino | 43s | Câmera parada filmando monitor, app dentro do monitor |
| 6 | Rotta (app de viagem) | @eujeanlino | 20s | Câmera parada filmando monitor, app dentro do monitor, só música |
| 7 | Spotify Jam (recurso do Spotify) | @eujeanlino | 26s | Câmera parada filmando mesa, tela animada dentro do monitor |

Links: https://www.instagram.com/reel/DfAgOlpqTBG/ · https://www.instagram.com/reel/DfXDfEnqI1j/ · https://www.instagram.com/reel/De7T4QCKwv5/ · https://www.instagram.com/reel/DeejGxrqQFa/ · https://www.instagram.com/reel/DgsUbPnyjxH/ · https://www.instagram.com/reel/Dgp2IDcS7Gn/ · https://www.instagram.com/reel/Df8G1ueSyEQ/

### O DNA comum dos 7 vídeos

- **Zero corte seco.** Em nenhum dos 7 há corte seco. Toda troca de cena é blur + zoom, morph, wipe de cor, deslize ou troca de paleta. Transições duram ~0,5s (a mais longa, 1,5s, é o morph do logo no Beyond On-Chain).
- **Tudo respira.** Entre as ideias há respiros de ~0,5s: quadro quase vazio, só o fundo, ou um hold curto. O vídeo nunca emenda duas cenas densas sem respirar.
- **Uma cor de destaque por vídeo, o resto é base.** Branco/cinza claro + preto/escuro + UMA cor (laranja no uOS e no Work On It, verde no Beyond On-Chain e no Spotify Jam, azul no Cestou e no Rotta).
- **Interface com dados realistas.** Nada de tela vazia ou texto genérico. Saldo com centavos (R$ 284.320, $15.000,00), nomes de pessoas (Alex Morgan 4.9, 128 avaliações, Pintor, 2.5 km), chats, preços (R$ 140,67, R$ 720 mil), datas, configurações. Dado real passa credibilidade; tela vazia passa conceito.
- **Texto na tela diz a mesma coisa que a narração fala naquele segundo.** O texto é a legenda visual da narração, não um texto independente.
- **O cursor só aparece para clicar.** Ele nunca passeia sem motivo. Ele surge já sobre o botão, clica, e o clique dispara a próxima cena (o botão muda de estado: Seguir → Seguindo; o card vira; a tela troca).
- **Câmera real 100% estática; câmera virtual sempre em movimento suave.** Nos vídeos do Jean a câmera real não se move em nenhum momento (plano fixo do monitor/mesa). Nos do Gustaf não há câmera real: é câmera virtual com zoom, pan e dolly suaves, ease-in-out, sem tremida.
- **Estrutura:** gancho rápido (0–3s) → demonstração respirando → fechamento lento com logo + site + CTA. O plano final segura 3–5s parado para fixar marca e endereço.
- **Duração:** 20 a 43s. Alvo: 25 a 35s. Nunca passar de 45s.
- **Som:** narração profissional em pt-BR na maioria (6 de 7). Ou só música, sem narração (modelo Rotta: a música é o metrônomo, um destino novo a cada ~1,5s).

### Mecanismos — usar estes, com exemplos reais

**Entrada de texto (seguir a regra de ouro nº 3: do desfoque, palavra por palavra, no lugar)**
- Palavra por palavra saindo do desfoque. Cada palavra nasce desfocada e foca no lugar, no ritmo da narração. A palavra-chave fica na cor de destaque, em bold; o resto, branco ou preto. Exemplos: Beyond On-Chain ("o mercado não para", "decisões"), Cestou (todo o texto), Spotify Jam CTA.
- Palavra por palavra no lugar, sem deslizar. Cada palavra surge com fade/desfoque-para-nítido, parada no lugar. Exemplo: Spotify Jam, CTA final.
- **NUNCA:** texto digitado letra por letra (Rotta, uOS v1 e Spotify Jam digitam — o Kayke odeia, não copie), letra voando, texto deslizando de lado para entrar.

**Contadores e números**
- Contador rolando, dígitos sempre nítidos. O número conta de um valor até outro em ~0,5–1s (ex: R$ 228.235 → R$ 284.320 no uOS v1; nota 2.4 → 4.9 e avaliações 103 → 128 juntas no Work On It; +6% → +21% → +25% no Beyond On-Chain). Regra do Kayke: nenhum dígito pode ficar borrado ou fantasma no meio da contagem.
- Barra que "acende". A barra já nasce no tamanho final e só o brilho aumenta até o máximo (Beyond On-Chain, barra de Ago).
- Barra crescendo. Preenchimento cresce da esquerda para a direita (scaleX), junto com o número (uOS v1, barra de orçamento até 75%; Cestou, slider R$ 31 → R$ 36 com a bolinha deslizando).
- Vermelho que vaza: sobe de baixo para cima enchendo a barra; só depois aparece o percentual (regra do Sobra+).

**Linhas e traços que se desenham (trim paths)**
- Linha tracejada se desenhando. Nasce de um ponto e caminha até o outro, ligando nós, cartões ou destinos. Exemplos: arcos entre os nós X/✓ (Beyond On-Chain), linha tracejada ligando os 4 destinos no mapa (Rotta), arco tracejado do diagrama final (Beyond On-Chain).
- Arco/círculo se desenhando ao redor de um elemento. Exemplos: arco ao redor do logo "cestou" (Cestou), anel de progresso ao redor do botão que vira check (uOS v2), arco laranja ao redor do texto "acompanhe" (Work On It).
- Linha de gráfico se desenhando. Sparkline branca se desenha da esquerda para a direita enquanto o contador sobe (uOS v1, card Receita).
- **NÃO usar:** rabisco sublinhado feito à mão (o Kayke odeia marca-texto/sublinhado). O traço que se desenha pode existir como linha de conexão, arco ou sublinhado de elemento de interface — nunca como marca-texto em frase.

**Pílulas, cartões e listas**
- Pílula que nasce como ponto e expande. Nasce como um círculo pequeno e cresce horizontalmente, revelando o texto por máscara. Exemplos: pílula "◆ Rotas" em cada cartão do Rotta; círculo que vira pílula "MOTION" no Cestou; pílula verde que acende no Spotify Jam.
- Pílula que vira barra. A pílula se estica horizontalmente até virar uma barra larga (Cestou, "Uma" → barra azul).
- Pílula toggle com botão deslizante. O círculo desliza dentro da pílula com easing de mola (vai rápido e dá um pequeno overshoot) e o texto troca de lado; no clique, o botão achata ~10% (squash). Exemplos: toggle "para decidir → melhor" (uOS v1, com a mão clicando); toggle da marca Work On It.
- Cartão que entra com slide + blur + settle. Desliza borrado, desacelera (ease-out) e para no centro com leve ajuste de escala. Exemplo: os 4 cartões de destino do Rotta.
- Cartão que "vira" e mostra o outro lado. Mesmo retângulo, mesmo gradiente, conteúdo trocado por virada com desfoque; o clique da mão é o gatilho (uOS v1, Receita → Orçamento).
- Cartão 3D que voa. Entra com rotação em Y (rotateY de ~60° até 0°), vindo da direita, enquanto o anterior sai em desfoque (uOS v2, cartão laranja "35%").
- Lista em cascata rápida (~70ms). Cards entram um empurrando o outro, ~70ms entre cada, igual à central de notificações do iPhone (regra do Sobra+). Nos vídeos de referência as pílulas entram em cascata mais lenta (~0,5s entre elas, uOS v2) — seguir o ritmo do Kayke: cascata rápida, ~70ms. Nunca uma por vez com pausa longa, nunca todas de uma vez.
- Lista que vira grade. As linhas se reorganizam e viram cards em grade 2×2, com checks estourando e barras crescendo (uOS v1).
- Montagem por camadas. A tela do app se monta de cima para baixo (título → busca → banner → promoções → nav bar), cada camada em fade + leve subida (Cestou, home do app).

**Morphs (um elemento vira o outro)**
- Ícone que vira outro ícone. No mesmo lugar, o anterior encolhe e o próximo cresce, com flash de brilho. Exemplos: engrenagem+pessoa → relógio → check dentro do botão (uOS v2); "i" de informação que se enrola e vira rabisco de "ruído" (Beyond On-Chain); círculo "B" que gira e vira ícone de grupo (Beyond On-Chain).
- Botão que muda de estado. "Seguir" → spinner → "Seguindo" (Spotify Jam, Rotta, Cestou). O clique é o gatilho; a mudança é instantânea ou com morph borrado de ~0,5s.
- "+" que vira check + confete. Clique no "+" → círculo verde com check + jato radial de confetes + "Música adicionada" (Spotify Jam).
- Cartão que vira chip orbital. A pílula encolhe, o texto some em fade e só o ícone voa em arco até a posição orbital (uOS v2).
- Card de categoria que vira chip laranja. Fundo branco vira laranja, ícone preto vira branco, posição grade vira círculo (Work On It).
- Pin que vira logo. O pin cai de cima, pousa grande, encolhe e desliza para a esquerda enquanto o nome surge ao lado (Rotta).
- Cor que explode e inunda a tela. O verde do botão se expande radialmente do centro para as bordas, com anéis em forma de pílula, e depois colapsa de volta num ponto luminoso (Spotify Jam, "Iniciar uma Jam" → "Iniciando...").
- Troca de paleta como virada de seção. O fundo faz crossfade de verde para vermelho-vinho para apresentar o nível VIP, e volta ao verde no fechamento (Beyond On-Chain). A cor marca a seção, sem corte.

**Órbitas, anéis e profundidade**
- Órbita 3D com profundidade de campo. Objetos orbitam o centro passando na frente e atrás; o que está perto fica grande e desfocado, o longe fica pequeno e nítido. Exemplos: moedas orbitando o logo (Beyond On-Chain), esferas com X orbitando o texto (Work On It), chips de categoria orbitando (Work On It), selos de verificado orbitando (Work On It), esferas com seta orbitando o ícone do hotel (uOS v1).
- Anéis sonar. Anéis concêntricos expandem e somem ao redor do elemento central (Beyond On-Chain, logo; uOS v1/v2, círculos concêntricos).
- Anéis de progresso. Bolinhas que acendem em sequência sobre uma linha fina (uOS v2, 4 dots cinza → laranja).
- Efeito fantasma (echo). Todo elemento que desliza deixa uma cópia translúcida deslocada de si mesmo, como rastro. É o efeito que dá velocidade e fluidez ao Spotify Jam (listas rolando, troca de texto da pílula, entrada do logo).
- Profundidade de campo. Elementos do primeiro plano desfocados, como lente de câmera real. Exemplos: frutas gigantes borradas em primeiro plano (Cestou); moedas próximas enormes e desfocadas (Beyond On-Chain); itens das pontas da lista desfocados, só o meio nítido (Rotta, seletor de roda); cards fora de foco nas bordas durante o tour (uOS v1).

**Zoom e escala**
- Zoom-out de abertura. A câmera começa "dentro" do elemento (pílula gigante e borrada) e afasta até enquadrar tudo (uOS v1, abertura; Beyond On-Chain, abertura no gráfico).
- Push-in / dolly simulado por escala. O elemento escala de ~70% para 100% (mergulho) e volta (recuo). Exemplos: cartão "Mais controle" (uOS v2), painel do módulo Hospedagem (uOS v2), zoom agressivo na peça de quebra-cabeça (uOS v1).
- Zoom-out para o mapa. Os 4 cartões encolhem e voam ao mesmo tempo do centro para suas posições no mapa (Rotta).
- Escala com overshoot. O elemento cresce um pouco além do tamanho final e volta (ícone "$" no uOS v1; ícones com pop no Work On It).

### Transições — catálogo (nunca corte seco)

| Tipo | Como é | Quando usar | Exemplo real |
|---|---|---|---|
| Blur + zoom-in (push-in) | Tudo desfoca e a câmera empurra para dentro do elemento central | Troca de ideia dentro da mesma cena | Beyond On-Chain (todas as trocas); uOS v1 (hotel → logo) |
| Blur + zoom-out (pull-back) | Tudo desfoca e a câmera afasta, o próximo entra focando | Abertura e saída de cena | uOS v1 (abertura na pílula); uOS v2 (logo → pílulas) |
| Fade para o fundo vazio | A cena some e fica só o gradiente/fundo por ~0,5s, depois entra a próxima | Respiro antes de uma virada | Beyond On-Chain (4 respiros vazios); Cestou (cards vazios entre cenas) |
| Wipe de cor | Uma faixa ou um círculo de cor cobre a tela e revela a próxima cena | Virada de ato ou de seção | Cestou (faixa azul sobe; disco azul expande do centro); uOS v2 (wipe de gradiente laranja) |
| Wipe por formas | Peças/objetos deslizam e cobrem a tela | Troca de bloco | uOS v1 (peças de quebra-cabeça deslizam de cima e de baixo) |
| Slide com blur | O elemento sai deslizando borrado e o próximo entra deslizando borrado | Troca de cartão/item em sequência | Rotta (cartão sai para cima/esquerda, próximo entra da direita); Cestou (barra desliza da esquerda) |
| Morph | Um elemento se transforma no outro no mesmo lugar | Troca de ícone, de botão, de forma | uOS v2 (engrenagem → relógio → check); Cestou (pílula → barra; círculo → pílula MOTION) |
| Troca de paleta | O fundo faz crossfade de uma cor para outra | Virada de seção (ex: conteúdo → oferta VIP) | Beyond On-Chain (verde → vinho → verde) |
| Pan com motion blur | A câmera atravessa uma linha do tempo horizontal, com o foco andando junto | Sequência de etapas | uOS v2 (linha do tempo ORDEM → CONTROLE → DECISÃO) |
| Rotação 3D da "folha" | A tela inteira gira no eixo vertical como página virando | Virada de bloco | Work On It (lista de perfis vira como folha) |
| Fade para branco | A tela clareia até ficar branca e a próxima cena entra | Troca de mundo (escuro → claro) | uOS v1 (toggle → peça gigante) |

Regra: nenhuma transição dura mais de ~1,5s; a maioria, ~0,5s. Não há fade para preto em nenhum dos 7 vídeos. O "corte" é sempre disfarçado por blur + movimento.

### Câmera

**Câmera real (vídeos do Jean)**
- 100% estática o vídeo inteiro. Sem pan, tilt, zoom ou tremida. Plano fixo de um monitor físico filmado de frente, levemente em ângulo, com webcam em cima e mesa embaixo (Rotta, Cestou). Ou plano fixo de mesa: monitor no centro, teclado embaixo, objetos parados (Spotify Jam).
- Dentro do monitor, o conteúdo é um card de app centralizado (fundo claro, cantos arredondados) sobre o papel de parede do sistema; barra de menu e Dock ficam visíveis o vídeo inteiro. O card nunca muda de lugar, tamanho ou ângulo. Todo o movimento acontece DENTRO do card.
- O monitor em si não se move, não gira e não dá zoom: é uma moldura fixa e tudo acontece dentro dele.

**Câmera virtual (vídeos do Gustaf — não há câmera real)**
- Zoom-out lento e contínuo sobre o elemento central; push-in lento sobre logo e cartões; pan horizontal com motion blur (linha do tempo); tour diagonal pela grade de cards com depth of field (o card em foco nítido, os outros desfocados nas bordas — uOS v1, o movimento de câmera mais longo, ~3,5s); dolly simulado por escala (mergulho e recuo no painel); pan + tilt 3D sobre a grade de benefícios, como sobrevoar uma mesa (Beyond On-Chain).
- **Nunca há:** pan lateral rápido, tilt brusco, shake, tremida, zoom brusco. Tudo é suave, ease-in-out, sem tremida em nenhum quadro.
- **Respiração:** mesmo com a câmera "parada", os elementos flutuam com micro-movimento (respiração de ± poucos pixels, leve escala). Nada fica 100% imóvel.

### Cursor — regras

- O cursor só aparece para clicar num botão, e o clique dispara a próxima cena. Ele nunca passeia sem motivo, nunca anda pela tela à toa.
- Tipos usados nos 7 vídeos:
  - Mãozinha branca de desenho animado (indicador apontando para cima): clica no toggle (uOS v1), no cartão de categoria (Work On It), no botão "Conferir mercados" e no "Seguir" (Cestou).
  - Seta branca clássica de mouse: aparece já parada sobre o alvo, só no instante do clique (Spotify Jam, "Iniciar uma Jam" e "+"; Rotta, "Seguir").
  - Ponto azul: pisca/aparece perto do texto que está entrando, como um "olho" que aponta para onde olhar (Cestou). Não se move continuamente.
  - Triângulo/marcador: desce junto com cada nova pílula, como playhead/guia de leitura (uOS v2). Não é cursor, é guia.
- Velocidade: a mão entra rápido (~0,3s), fica parada no instante do clique (~0,2s de "pressão", com squash de ~10% no botão), e sai. Não há arrastar (drag) em nenhum vídeo.
- Quando NÃO há cursor: Beyond On-Chain não tem cursor em nenhum quadro (tudo é motion gráfico 3D). No Rotta, o cursor aparece só uma vez no vídeo inteiro (16,1–16,8s, clique em "Seguir"); o resto é demonstração automatizada, como se o app agisse sozinho.
- Regra de ouro do cursor: o cursor nunca passeia sem motivo. Ele só aparece para (a) apontar o texto novo ou (b) clicar num botão que dispara a próxima cena. O clique é sempre o gatilho da transição seguinte.

### Texto na tela

- Entrada (regra de ouro nº 3): sempre do desfoque para o nítido, palavra por palavra, no lugar, no ritmo da narração. Nunca digitado letra por letra, nunca com letra voando, nunca deslizando de lado.
- Exceções que existem nos vídeos de referência e PODEM ser usadas: pílula que nasce como ponto e expande revelando o texto por máscara (Rotta, "◆ Rotas"); texto que segue um arco circular (Beyond On-Chain, "Informação sem contexto"); rolagem vertical de palavras como letreiro (Cestou, "Simples / Rápido / Inteligente!").
- Tipografia: sem serifa, geométrica arredondada (estilo Poppins/Montserrat/SF Pro). Títulos em bold; mistura de peso leve + negrito na mesma frase, com a palavra-chave sempre em negrito e na cor de destaque (uOS v1: "cada **decisão**", "faz **diferença**"; Work On It: "o **talento** existe"). No uOS v2, tudo é itálico/oblíquo. Textos de impacto centralizados, grandes (ocupam 60–70% da largura). Textos de UI alinhados à esquerda dentro dos componentes.
- Hierarquia de cor do texto: cor de destaque = palavra-chave / marca / preço; branco = texto sobre fundo escuro ou colorido; cinza = texto de apoio; preto = texto sobre fundo claro.
- Quantidade: uma frase por vez, no máximo 2 linhas. Nunca um parágrafo inteiro na tela. Textos de apoio são pequenos, cinza, alinhados à esquerda ou centralizados.
- Posição: textos de gancho centralizados no meio da tela; nunca há texto na parte inferior (área do botão do Instagram fica livre).
- Sublinhado: NÃO USAR (regra de ouro nº 2). Os vídeos de referência sublinham palavras-chave com rabisco — não copie.

### Cor

- Uma paleta por vídeo, consistente do início ao fim. Só 3 cores contam: base clara, base escura e UMA cor de destaque (com a sombra dela). Nada de azul, verde e roxo no mesmo vídeo.
- Paletas medidas nos 7 vídeos (usar como referência, não copiar cegamente):
  - Beyond On-Chain: fundo gradiente #151515 → #173128 → #17583D; verde neon #15FFAB / #2DE8A0; VIP vinho #400A13, vermelho #C4001B.
  - uOS v1: branco #F2F2F2; gradiente laranja #F07A2E → vermelho #B72F15; escuro #2A1A0C; amarelo do rabisco #F5B942.
  - uOS v2: claro #F2F2F2; escuro #090909; laranja #F38337; gradiente #F18229 → #E26924 → #B62E16; dourado #F7C870.
  - Work On It: claro #F5F5F5; escuro #090909; laranja salmão #EE7850–#F18459; verde só no selo verificado #1FAF7C; pêssego do card selecionado #FDE8E0.
  - Cestou: azul royal #1B3FD6–#2246E8; rosa-lilás #F3E7F3; branco; cinza #8A8A9A; acentos pequenos (vermelho #E8392F, verde #3CB371, amarelo #F2C230, laranja #F58220) só nas tags e nos produtos 3D.
  - Rotta: branco/lavanda #F5F3FA; azul vivo #2F7CF6; pin rosa/vermelho em gradiente #FF4D6D → #FF7A59; fotos saturadas como único elemento colorido forte.
  - Spotify Jam: verde Spotify #1ED760 / #1DB954; fundo preto #0A0A0A–#121212; verde-escuro das linhas #1E3A24; branco; capas coloridas como acentos pequenos.
- Fundo: nunca branco puro nem preto puro. Branco é #F2F2F2–#F5F5F5, preto é #090909–#0A0A0A. Pode ter textura sutil (grade fina, pontinhos halftone).
- Cores chapadas, sem gradiente no conteúdo do app (Cestou). Gradiente só no fundo ou em botões/cards de destaque.

### Som

- Narração profissional em pt-BR na maioria dos vídeos (6 de 7), calma e publicitária, do início ao fim, sem pressa. Cada frase corresponde a uma cena; o texto na tela diz a mesma coisa que a narração fala naquele segundo.
- Ou só música, sem narração (modelo Rotta): música eletrônica animada e contínua; a música é o metrônomo — um destino novo a cada ~1,5s, transições caindo no pulso. Nenhuma cena fica parada por mais de ~1s até o CTA final.
- Não foi possível confirmar trilha de fundo sob a narração nos vídeos analisados — não afirmar que há ou não há música de fundo. Se o vídeo tiver narração, a narração é o elemento sonoro dominante.
- Os efeitos sonoros do Kayke em `assets/sons/` são obrigatórios (regra 10). Não inventar SFX fora dessa pasta sem pedir.

### Ritmo e estrutura

- Duração total: 20–43s. Alvo 25–35s. Média de ~2–2,6s por cena.
- Atos (modelo Gustaf): gancho rápido (0–7s, uma ideia por segundo) → demonstração respirando (cenas de 1,5–3,5s, a mais longa é o tour de módulos, ~3,5s) → fechamento acelerado (6 cenas curtas de 1–2s) → plano final parado com logo + site (3–5s).
- Atos (modelo Jean/Cestou): gancho em pergunta (0–3s) → apresentação do app (3–11s) → jornada de uso em verbos (listar, organizar, escanear, atualizar, descobrir — 11–28s) → "tudo no celular" (28–30s) → 3 adjetivos em rolagem (30–32s) → marca + site (32–36s) → crédito "feito com o Claude" (36–39s) → CTA duplo: seguir + comentar palavra-chave (39–43s).
- Onde acelera: abertura, sequência de prova (4 destinos, 4 benefícios, 3 micro-ações em sequência) e fechamento.
- Onde segura: demonstração dos cards, tour de módulos, holds de leitura no preço, no site e no CTA final. Os holds sempre caem nos momentos de leitura.
- Regra de sincronia: cada cena começa junto com a frase correspondente da narração e termina antes da próxima frase. O texto na tela nunca fica na tela depois que a narração já passou para a próxima ideia.

### Modelo passo a passo para construir um vídeo novo neste estilo

1. **Defina o produto e a única ideia do vídeo.** Um produto, uma cor de destaque, uma ideia. Se o vídeo precisa mostrar várias funções, escolha as 3–5 que cabem em 30s e descarte o resto. Vídeo de ensino com muitas funções vira tutorial — e tutorial não parece comercial.
2. **Escreva a narração primeiro, em pt-BR, com frases curtas.** Cada frase vira uma cena. A frase falada é maior que o texto escrito: a tela mostra só o resumo da frase (ex: narração "Entre milhares de tokens, narrativas e carteiras" → tela mostra só o card da carteira).
3. **Monte a paleta.** Base clara (#F2F2F2–#F5F5F5) + base escura (#090909) + UMA cor de destaque (a cor da marca). Se o vídeo tiver uma seção de oferta/VIP, reserve uma segunda cor só para ela (como o vinho do Beyond Apex) e volte à cor principal no fechamento.
4. **Desenhe a interface com dados realistas.** Nomes, saldos com centavos, avaliações, preços, horários, notificações, configurações. Preencha tudo; tela vazia é o erro nº 1. Use os dados reais do produto quando existirem; quando não existirem, crie dados plausíveis e consistentes (mesmo nome, mesmo valor do início ao fim do vídeo).
5. **Decida o enquadramento.** Dois modelos, não misture no mesmo vídeo:
   - **Modelo Jean (monitor/mesa):** câmera real estática filmando um monitor físico ou uma mesa; o app é um card vertical centralizado dentro do monitor; barra de menu e Dock visíveis; todo o movimento acontece dentro do card.
   - **Modelo Gustaf (motion gráfico):** sem câmera real, sem tela de dispositivo; câmera virtual suave (zoom, pan, dolly) sobre fundo em gradiente com grade ou textura sutil; elementos 3D e UI flutuando com profundidade de campo.
6. **Marque as transições no roteiro.** Cada troca de cena usa um item do catálogo de transições (blur + zoom é o padrão). Nenhuma troca pode ser corte seco. Reserve um respiro de ~0,5s (quadro quase vazio) antes de cada virada.
7. **Programe os mecanismos.** Para cada cena, escolha 1–2 mecanismos do vocabulário (contador, barra crescendo, linha se desenhando, pílula que expande, morph, órbita, toggle com clique). Um mecanismo por cena é suficiente; dois já é denso.
8. **Programe o cursor.** Ele só aparece para clicar num botão que dispara a próxima cena. Surge já sobre o alvo, clica (botão achata ~10%, muda de estado), some. No máximo 2–3 aparições por vídeo.
9. **Programe o texto.** Palavra por palavra, do desfoque, no ritmo da narração; palavra-chave na cor de destaque, em bold. Uma frase por vez, no máximo 2 linhas. Nada de frase digitada, nada de sublinhado, nada de letra voando.
10. **Feche devagar.** Últimos 3–5s: logo da marca + site/endereço parados, com leve pulso de brilho. Depois, CTA (seguir e, só se o Kayke pedir para aquele vídeo, comentar palavra-chave). Fade de saída suave. Nunca termine no meio de uma animação.

## Efeitos do Jean — lista completa (11 vídeos analisados)

Fonte: análise quadro a quadro e de áudio dos 11 vídeos do @eujeanlino (Pausa, Rotta 10/12, Wise, WePink, rotina de dormir, Cestou, Rotta 07/12, NAMI, Claude Opus edit, Lumo, Spotify Jam).

### Efeitos sonoros
- **3 bases sonoras:** música eletrônica/dance contínua sem narração (6 vídeos: Pausa, Rotta 10/12, Wise, Rotta 07/12, NAMI, rotina de dormir); música sob narração feminina (2: WePink, Cestou); só narração sem trilha (3: Claude Opus edit e Spotify Jam com voz feminina, Lumo com voz masculina grave). Narração feminina em 4, masculina em 1, sem narração em 6.
- **Achado principal: nenhum efeito sonoro discreto (whoosh, pop, clique, ding) foi confirmado com certeza em nenhum dos 11 vídeos.** Os prováveis estão marcados como PROVÁVEL (pico de energia coincidindo com o evento visual): pop no Seguir→Seguindo, pop na pílula MOTION, whoosh em transições, ding no check, tick de slider. Não afirmar que existem.
- **O "efeito sonoro" do Jean é a música sumindo antes do CTA** (5 vídeos) e o fade-out. A música some, o CTA entra no silêncio.
- Usar sempre os sons do Kayke em `assets/sons/` (regra 10). Não inventar SFX fora dessa pasta.

### Efeitos de cena
- Digitação letra por letra (8 vídeos) — **NÃO copiar** (regra de ouro nº 3). Usar palavra por palavra do desfoque no lugar.
- Texto palavra por palavra no lugar (3 vídeos).
- Texto em arco/anel ao redor da cabeça (Claude Opus edit).
- Números contando (Pausa, Cestou, Wise).
- Linhas se desenhando (6 vídeos).
- Cartões em cascata com slide + blur + overshoot (8 vídeos).
- Morph de forma (6 vídeos).
- Circle wipe / expansão radial (4 vídeos).
- Pin caindo (2 Rottas).
- Rastro fantasma / echo (5 vídeos, assinatura do Spotify Jam).
- Check com pop + halo / confete (5 vídeos).
- Cursor só para clicar, já parado sobre o alvo (6 vídeos).
- CTA final "Me siga + Seguir→Seguindo + Comente MOTION" (8 vídeos; Spotify Jam usa "EU QUERO"; NAMI termina na reserva; Claude Opus edit no PiP + "fala").

### Transições
- Fade (8 vídeos), slide com blur + overshoot (9), zoom (5), morph (6), wipe de cor (4), circle wipe / expansão radial (4), draw-on (6), digitação como transição (8) — **não copiar a digitação**, chicote / whip (Rotta 10/12), rolagem do próprio site/app (3), colapso por escala e fly-off com giro (Spotify Jam).
- **Corte seco: só 3 no total em 11 vídeos** (Wise ~7,87s; Rotta 07/12 entre os CTAs; Claude Opus edit dentro do preview).

### Cortes e ritmo
- Zero cortes secos em 8 dos 11 vídeos; câmera real 100% estática em todos os filmados.
- Blocos de ~1,5–2,5 s (6 vídeos), ~2–3,5 s (WePink, Cestou), ~4 s por batida (Lumo, o mais lento).
- Estrutura: gancho rápido → meio acelerado → respiro/hold → CTA final lento em 2–3 cartões.

## Efeitos de motion do 21st.dev

Fonte: https://21st.dev/community/components/s/motion (53+ componentes). Páginas por tema: Morphing (49+), Scroll Animation (205+), Text (663+), Cursor (152+). Cada página de componente tem um botão "Copy prompt" que copia o prompt completo para colar no Claude Code. Conta gratuita: 2 prompts/dia. Para usar um efeito, o Claude abre a página do componente e clica em "Copy prompt", ou usa este modelo: "Recrie o componente '[nome exato]' do 21st.dev ([link]): [descrição oficial]. Use React + Tailwind + [framer-motion ou motion]."

### Efeitos principais (descrição oficial do site)
- **Scroll Morph Hero** — morphing guiado por scroll: um título gigante em tela cheia vira um card compacto. Perfeito para transição de cena. Dep: framer-motion. https://21st.dev/@prashantsom75/components/scroll-morph-hero
- **Text Morph** — gira uma lista de palavras com transição de blur e fade por caractere. Compatível com a regra do Kayke (palavra por palavra saindo do desfoque). Dep: motion. https://21st.dev/@amanshakya307/components/text-morph
- **Container Scroll Animation** — o container gira em 3D conforme o scroll, ótimo para revelar um dashboard. Dep: framer-motion. https://21st.dev/@manuarora700/components/container-scroll-animation
- **Zoom Parallax** — imagens com zoom em velocidades diferentes, efeito cinematográfico. Dep: framer-motion. https://21st.dev/@shaban/components/zoom-parallax
- **Word Rotate** — rotação vertical de palavras. Dep: framer-motion. https://21st.dev/@dillionverma/components/word-rotate
- **Dual Wipe Reveal** — duas cortinas coloridas revelam o título. Dep: motion. https://21st.dev/@soralabs/components/dual-wipe-reveal
- **Number Ticker** — anima números contando para cima ou para baixo até o valor alvo (KPIs de dashboard). Dep: framer-motion. https://21st.dev/@dillionverma/components/number-ticker
- **Morphing Cursor** — cursor que segue o mouse, se transforma, inverte a cor e tem efeito magnético. https://21st.dev/@jatin-yadav05/components/morphing-cursor
- **Dynamic Island** — pílula estilo Dynamic Island que muda de forma e estado. Ideal para notificações e estados do app que se transformam. Dep: framer-motion. https://21st.dev/@cult-ui/components/dynamic-island

### Mais efeitos úteis (nomes confirmados nas páginas de categoria)
- **Transição/morph:** Morphing Dialog, Morphing Popover, Morphing nav, Morphing Search, Morphing Input, Morphing Card Stack, SDF Blob Transition, Path morphing, Gooey Text Morphing, Liquid Text, Transition Panel, Mask Reveal, Pixelated Image Reveal, Before After Slider.
- **Entrada/saída:** Animate Presence modes, Fade Down, Blur Out Up, Words Stagger, Split Text, Animated List, Stagger Reveal Grid, Scroll Reveal, Text Reveal (Mask), Blur Reveal, Scroll trigger animations.
- **Texto animado:** Text Scramble, Scroll Velocity Text, Text Rotate, Word Reveal, Shutter Text, Squash Text, Apple Hello Effect, Text Scanner Animation, Depth Parallax Words, Marquee Effect, Text Along Path.
- **Câmera/scroll:** Hero Parallax, Parallax Scrolling, Parallax Grid Scroll, Zoom Through, Scroll Image Tunnel, Tracing Beam, Scroll Progress, Reading progress, Loading progress bar, Curtain Split Hero.
- **Cursor/interação:** Smooth Cursor, Fluid Magnetic Cursor, Magnetic Button, Animated Beam (liga elementos com feixe animado, ótimo para mostrar fluxo em dashboard), Line graph, Gauge, Bar chart, Animated Tabs, Sliding tabs, Drag: Lock direction.

### Compatibilidade com as Regras de Ouro do Kayke
- **NÃO usar:** Typewriter (frase digitada, proibido) e Text Highlight (marca-texto, proibido).
- **Usar com a regra dele:** qualquer efeito de texto tem que entrar no lugar, saindo do desfoque, palavra por palavra, sem letra voando e sem digitação.

## Material — regra do Kayke

- **Se o Claude precisar de algum material (imagem, ícone, fonte, logo, clipe, foto de produto, captura de tela): primeiro ele busca na internet.**
- **Se não achar na internet: ele PERGUNTA ao Kayke.** O Kayke faz e manda o material para ele. O Claude nunca inventa material falso, nunca usa placeholder em silêncio, nunca troca o material real por um genérico sem avisar.
- **Nunca usar imagem de banco genérico no lugar do produto real.** Se o produto é um app, a interface tem que ser a do produto (ou uma recriação fiel dela), não um template genérico.
- **Fontes:** sem serifa, geométrica arredondada (estilo Poppins/Montserrat/SF Pro). Se a marca tiver fonte própria, use a da marca.
- **Ícones:** linha fina, na cor de destaque ou branco, dentro de círculo ou quadrado arredondado. Nunca misturar estilos de ícone no mesmo vídeo (não misturar linha fina com preenchido, nem cartoon com realista).
- **Ícones prontos do Kayke:** existe uma pasta com 304 ícones completos no traço dele (PNG 1024x1024; linha fina azul #2F7BFF, dentro de quadrado arredondado branco com sombra suave, fundo cinza claro #F2F2F2), cobrindo todos os tipos de vídeo que ele faz, organizada por categoria e salva dentro da skill no GitHub (assets/icones-kayke/<categoria>/<nome>.png). Categorias: beleza 25, casa 10, casamento 8, comida 31, compras 5, educacao 30, esporte 25, festa 12, financas 31, geral 5, igreja 5, musica 5, negocios 18, pets 15, saude 29, tecnologia 20, viagem 30. Exemplos: financas (carteira, grafico-subindo, cartao-credito, moeda, pix, cofrinho), comida (hamburguer, pizza, cafe, sacola-delivery, moto-entrega, carrinho-mercado), viagem (pin-mapa, aviao, mala, hotel, carro), musica (nota-musical, fone-ouvido, play, microfone, claquete), negocios (calendario, sino-notificacao, check, relogio-alarme, chat, engrenagem, maleta, alvo), compras (sacola-compras, loja, etiqueta-preco, presente, caixa-pacote), saude (coracao-saude, halter, remedio, bicicleta), educacao (livro, capelo-formatura, caneta, pincel, camera-video), tecnologia (celular, laptop, monitor, wifi, cadeado), geral (estrela, trofeu, foguete, lampada, globo). Usar estes ícones. Pedir ao Kayke quando precisar de um ícone novo, não inventar ícone.

**Catálogo de efeitos sonoros:** 300 efeitos sonoros catalogados (`efeitos-sonoros-300.md`), cada um com nome, o que é, quando usar no vídeo e fonte/biblioteca (Freesound, Pixabay, Zapsplat, Epidemic Sound, Artlist). O catálogo só indica onde encontrar cada som; nenhum áudio restrito foi baixado nem redistribuído. Não existe som oficial do Pix para baixar; usa-se ding genérico de pagamento aprovado.

**Catálogo de câmera e transições:** 131 efeitos catalogados (`camera-transicoes-completo.md`): 90 transições em 11 famílias + 41 efeitos de câmera em 5 grupos, cada um com nome, o que faz, quando usar e exemplo. Inclui guia rápido de escolha por situação.

## Assets e scripts

- `assets/base-cenas.html`: esqueleto de vídeo (4 cenas, 12 s) com área segura, mola, texto palavra por palavra e 3 transições. Troque `MODO_CAMERA` para `'intensa'` para ver os efeitos de câmera. Copie e adapte.
- `assets/efeitos-jean.js`: os 44 efeitos do estilo @eujeanlino (entrada com blur e mola, whip, eco, digitação, odômetro, morph, olho de peixe, wipes, pixels, guias de design, fechamento Seguir -> Seguindo...). Catálogo em `references/estilo-jeanlino.md`. **A digitação está no catálogo mas NÃO deve ser usada** (regra de ouro nº 3).
- `assets/kayke-avatar.jpg` (recorte redondo) e `assets/kayke-foto.jpg` (original): a foto do Kayke. **Sempre** no card do fechamento (já é o padrão de `J.criaFechamento`). O nome no card é **Kayke.hs, sem @**.
- `assets/logos/`: logos **reais** de apps e lojas (iFood, Uber, Spotify, Shopee, Pix), em símbolo e em ícone de app (`app-<marca>.svg`). Quando um vídeo mostrar um app ou loja de verdade, usar sempre o logo real, nunca uma letra num quadrado. Para outra marca, buscar no Simple Icons (o README da pasta explica).
- `assets/cena-logo.html` (prévia: `assets/cena-logo.png`): **cena de logo aprovada pelo Kayke** (cena 12 do Sobra+). A cor da marca cobre a tela num círculo do centro, o logo nasce de um brilho, sobe e a frase entra saindo do desfoque, palavra por palavra. Usar como padrão para a cena da marca. **Sem anéis ou círculos em volta do logo.**
- `assets/cursor-mao.png`: o cursor de mãozinha do Kayke (fundo transparente). **Sempre** que um vídeo tiver cursor ou clique, usar essa mão (`<div class="j-mao">` depois de `J.css`), nunca uma bolinha ou a seta do sistema.
- `assets/sons/`: os efeitos sonoros do Kayke (pasta dele no Drive). **Sempre** usar estes sons. Os arquivos não vão para o GitHub (licença Epidemic Sound); `lista.json` guarda os ids e `python3 scripts/baixar_sons.py` baixa de novo. Mixar com `scripts/sons.py` (linha `segundo | nome | volume | duração | adianto`).
- `assets/demo-jean.html`: todos esses efeitos funcionando, recriados das referências. Copie as cenas e adapte.
- `assets/fontes/`: Poppins e Playfair Display itálico (fontes do estilo, licença OFL).
- `assets/camera.js`: os efeitos de câmera prontos (`camera(el, 'orbita', x)`).
- `assets/celular-3d.js`: celular 3D realista (`criarCelular(pai).pose({...})`).
- `scripts/render.mjs`: renderiza o HTML quadro a quadro (60 → 30 fps com motion blur), em partes paralelas.
- `scripts/keyframes.mjs`: uma imagem por cena para aprovação, com aviso de texto fora da área segura.
- `scripts/prancha.py`: prancha numerada.
- `scripts/detectar_pausas.py`: pausas da narração → início de cada cena.
- `scripts/checar_saltos.py`: saltos e trechos congelados.

## O que NÃO fazer

- **Não deixar a interface vazia ou genérica.** O erro mais visível dos vídeos antigos do Kayke: saldo, cartão e botão soltos, sem dados, sem contexto. A interface tem que parecer um produto de verdade, cheio de dados.
- **Não narrar tudo explicando.** Os vídeos antigos dele têm narração em 9 de 11, explicando cada passo — isso faz parecer tutorial, não comercial. Comercial mostra, não explica. Se a cena já mostra, a narração não precisa repetir.
- **Não colocar várias funções num vídeo só.** Os vídeos de ensino dele (Muse, passo a passo, Higgsfield) misturam 5+ funções e telas num vídeo só e ficam densos. Um vídeo, um produto, uma ideia.
- **Não fazer vídeo longo.** Os explicadores dele têm 40–60s. O alvo é 25–35s.
- **Não usar tela de computador como moldura quando o formato for motion gráfico.** (Exceção: o modelo Jean é justamente a gravação do monitor — mas aí é o formato inteiro do vídeo, não uma moldura jogada por cima de uma animação pronta.)
- **Não repetir o CTA igual em todo vídeo.** Variar o texto de seguir.
- **Não usar palavra-chave de comentário em vídeo novo, salvo se o Kayke pedir para aquele vídeo específico.** Os vídeos de referência usam "Comente MOTION" / "EU QUERO", mas a regra atual dele é não usar palavra-chave em posts novos.
- **Não afirmar ganho de seguidores que ele não teve.** Não inventar resultado, número de seguidores ou prova social falsa.
- **Não tratar marca famosa de trabalho-conceito como cliente pago.** iFood, Spotify, Nubank, Mercado Pago e Meta no portfólio dele são trabalhos-conceito, não clientes.
- **Não deixar cena parada.** Nenhuma cena pode ficar sem nada novo acontecendo na tela. Não é uma regra rígida de 2 segundos por cena; o que vale é o ritmo e a sensação dos vídeos de referência (ver "Ritmo").
- **Não copiar a digitação nem o sublinhado dos vídeos de referência.** São os dois mecanismos que o Kayke mais odeia, mesmo aparecendo em 8 vídeos do Jean.

## Fichas rápidas por vídeo (para consultar na hora de construir)

- **Beyond On-Chain (33s):** motion 3D, fundo verde-escuro em gradiente + grade; zero cortes; texto palavra por palavra do desfoque; contador rolando; barra que acende; órbita 3D com profundidade de campo; anéis sonar; leque radial giratório (4 pills ao redor do hub); troca de paleta verde → vinho para o VIP; sem cursor; sem tela de dispositivo.
- **uOS v1 (32s):** UI 2D, mundos claro → laranja → escuro → laranja → claro; transição assinatura zoom + blur; texto digitado (NÃO copiar — o Kayke odeia); mãozinha de luva clicando em toggles; contador + sparkline; barras crescendo; tour diagonal na grade 2×2 com depth of field; peças de quebra-cabeça; gradiente laranja #F07A2E → #B72F15.
- **uOS v2 (29s):** uma timeline fluida, zero cortes detectados; texto palavra por palavra com blur; pílulas que viram órbita; cartão "35%" com rotateY; pan na linha do tempo com foco móvel; cartão de orçamento com linhas subindo; wipe de cor laranja; "tudo isso" rotacionado com elipse desenhada; dolly no painel; botão com anel + morph de ícone; URL digitada (NÃO copiar a digitação).
- **Work On It (35s):** branco → preto → branco; textura de pontinhos; uma frase por vez, uma palavra em laranja bold; rabisco laranja (NÃO copiar o sublinhado); toggle da marca; laptop com site rolando + zoom; mão clicando na grade; perfis digitando (NÃO copiar a digitação); lista que vira como folha em 3D; órbita de chips; contador de nota 2.4 → 4.9; carrossel de fotos; end card "More jobs. Less hassle."
- **Cestou (43s):** câmera parada no monitor; card rosa-lilás fixo; texto NUNCA digitado — sempre do blur, palavra por palavra, no ritmo da narração; azul royal; wipes de cor e de círculo; pílula que vira barra; slider que faz o número contar; ponto azul apontando o texto; mão clicando nos botões; arco de produtos 3D; ticker de palavras; narração e texto sempre sincronizados.
- **Rotta (20s):** câmera parada no monitor; take único, zero cortes; texto digitado em azul (NÃO copiar a digitação — usar do desfoque, palavra por palavra); cartões com slide + blur + settle; pílula "Rotas" que nasce como ponto e expande; linha tracejada se desenhando; zoom-out para o mapa; pin que cai e vira logo; cursor só uma vez, no clique em "Seguir"; só música, sem narração.
- **Spotify Jam (26s):** câmera parada na mesa; efeito fantasma/echo em tudo que desliza; zero cortes; pílula que muda de texto por morph e explode em verde radial; cursor só nos 2 cliques; digitação ampliada com cursor (NÃO copiar — usar do desfoque); CTA palavra por palavra no lugar; check + confete no clique do "+"; final em 3 cartões lentos (pergunta → comente → siga).

## Como fizemos o vídeo do Sobra+ (11/12/2026) — o processo completo

O vídeo do app de controle de gastos "Sobra+" (31s, 1080×1920, narração gravada pelo Kayke) foi o primeiro vídeo feito com esta skill juntada. Tudo que aprendemos fazendo ele está aqui, para o próximo vídeo não repetir os mesmos erros.

**O vídeo:** app fictício de controle de gastos. Saldo cai de R$ 3.185,73 para R$ 212,37 com chuva de notificações de gastos (iFood R$ 47,90, Uber R$ 23,40, Pix Rafael Souza R$ 150,00, Spotify R$ 21,90, Shopee R$ 89,99); frase "Pra onde foi o dinheiro?"; logo Sobra+; rosca de gastos totalizando R$ 1.367,30; gráfico destacando Delivery em vermelho (+38%); slider de limite; aviso de 80% do limite; meta "Viagem pro Nordeste"; fechamento "Sobra mais. O dinheiro que fica." Paleta: fundo cinza claro, cartões brancos, azul #2F7BFF, vermelho só no gasto que vaza. **O Sobra+ é totalmente fictício** — não tem marca real, então a cor é uma escolha criativa, não uma cor de marca para preservar.

### O que deu errado e como corrigimos (na ordem)

1. **O app serviu um vídeo velho em cache.** O primeiro download depois do render novo veio com o arquivo antigo (mesmo md5, 32,3s), porque o app entregou uma cópia em cache. O render novo existia (31,0s, md5 diferente, já no GitHub), mas o visualizador da sessão mostrava o antigo. **Solução:** pedir ao Claude para criar uma cópia com outro nome (ex: `sobra-mais-31s.mp4`) e baixar a cópia. Sempre conferir duração e md5 do arquivo baixado antes de analisar.

2. **O ritmo não foi corrigido no primeiro render.** O Claude disse que tinha aplicado a correção de ritmo, mas o vídeo continuou com as mesmas cenas longas (saldo 5s, rosca 4s, meta 4s). **Lição:** conferir quadro a quadro o arquivo baixado, não acreditar só no que o Claude diz que fez. Medir a duração de cada cena.

3. **A regra rígida de 2 segundos estava errada.** A primeira direção mandava "nenhuma cena passa de 2 segundos". O Kayke corrigiu: não precisa ser 2 em 2 segundos; o que importa é ficar igual aos vídeos de referência no ritmo e na sensação. **Regra atual:** não é rígida; a média é ~2s por cena, mas tem cena de 3,5s e fechamento de 3 a 5s. O problema é a cena parecer parada, não a duração exata.

4. **O roteiro pode mudar.** O Kayke disse que pode mudar o roteiro também, porque ele grava outra narração se precisar. O roteiro e a narração não estão travados. Se o roteiro atual força cenas longas e paradas, reestruturar o roteiro e ele grava outra narração.

5. **A entrada da frase estava feia (desfoque pesado e lento).** A frase "Pra onde foi o dinheiro?" entrava palavra por palavra com desfoque pesado e lento, cada palavra ficando embaçada e esfumaçada por muito tempo. O Kayke disse que não entra assim nos vídeos do Gustavo e do Jean. Medido quadro a quadro no Beyond On-Chain do Gustavo: o desfoque lá é LEVE e some RÁPIDO, cada palavra fica desfocada por ~0,1 segundo e já fica nítida. **Regra atual:** desfoque leve e rápido, palavra nítida quase na hora. Nunca desfoque pesado e lento.

6. **Um ponto estranho aparecia antes da frase.** Antes da frase entrar, surgia um pontinho no meio da tela (o quadrado vermelho do dia 15 do calendário encolhendo na transição). Parecia um defeito. **Regra:** nenhuma transição pode deixar elemento solto no meio da tela. A cena anterior sai limpa e a próxima entra limpa, sem artefato entre elas.

7. **A frase ficava legível por pouco tempo.** A frase mal aparecia por inteiro e o círculo azul já cobria ela (só ~0,5s legível). **Regra:** a frase entra palavra por palavra, fica legível por um tempo confortável para ler, e só depois vem a transição.

8. **A primeira cena ainda estava estática e o número pulava.** Depois que as notificações aparecem, ficava só o número contando, sem mais nada acontecendo. E aos 1,4s, quando o saldo passa de R$ 1.000, o número dá um pulo e se reposiciona (muda de lugar porque perde um dígito). **Regras:** o número do contador nunca pode pular nem reposicionar no meio da contagem — manter fixo no mesmo lugar do início ao fim (usar largura fixa ou alinhamento que não desloque). E a cena não pode ficar parada só com o número contando: tem que ter sempre algo acontecendo na tela, ou cortar mais cedo para a próxima cena. Sem tempo morto.

9. **A logo nova foi rejeitada.** O Kayke mandou uma logo nova preta e branca do Sobra+ (símbolo S+ e nome "sobra+") e o Claude colocou no vídeo com fundo preto. O Kayke não quis e pediu para voltar ao vídeo de antes da logo (a versão com a logo antiga de fundo azul). **Lição:** quando o Kayke mandar uma logo nova, não trocar a logo do vídeo sem confirmar que ele quer aquela logo naquele vídeo. A versão anterior fica salva e dá para voltar copiando o arquivo anterior por cima.

10. **Defeitos de qualidade listados pelo próprio Claude no vídeo final:** a voz do fechamento estava feminina (áudio diferente) enquanto o resto da narração é a voz do Kayke; a tela do final ficava parada 2,4s com o "Comente MOTION" enquanto a voz terminava; quando o círculo preto sobe e cobre a meta, a borda tinha um contorno cinza claro. **Regras:** a voz do fechamento tem que ser a mesma voz da narração do resto do vídeo; a tela final não pode ficar parada enquanto a voz termina; círculo de transição não pode ter contorno ou borda visível.

### Regras finais do Sobra+ (valem para os próximos vídeos)

- **Roteiro e narração não estão travados.** Pode mudar o roteiro; o Kayke grava outra narração se precisar.
- **O app é fictício.** A cor é uma escolha criativa, não uma cor de marca para preservar. Pode mudar a cor se ele quiser.
- **Desfoque de entrada de texto: leve e rápido.** Cada palavra nítida em ~0,1s, igual ao Beyond On-Chain do Gustavo.
- **Contador sem pulo.** O número nunca reposiciona no meio da contagem.
- **Sem artefato de transição.** Nenhum ponto, forma ou elemento solto entre as cenas.
- **Frase com tempo de leitura.** Depois de entrar, a frase fica legível por um tempo confortável antes da transição.
- **Voz única.** A narração do vídeo inteiro é a mesma voz.
- **Conferir o arquivo baixado (duração e md5) antes de analisar.** O app pode servir cópia em cache.
- **Conferir quadro a quadro o que o Claude diz que fez.** Não acreditar só no relato dele.

---

*Skill juntada em 11/12/2026: a skill original do Kayke (motion-kaykehs, repositório fenixbr89-ai/Skill-Motion-Kaykehs) + a análise quadro a quadro dos 7 Reels de referência + a lista de efeitos do Jean (11 vídeos) + os efeitos do 21st.dev + o processo completo do vídeo do Sobra+ (todas as correções e regras aprendidas) + catálogo de 300 efeitos sonoros + catálogo de 131 efeitos de câmera e transições + 304 ícones completos no traço dele. Se algum efeito desta skill conflitar com uma regra nova dele, vale a regra nova dele.*
