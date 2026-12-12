# Material e regras do Kayke

Ler antes de qualquer vídeo. O que está aqui vale por cima de `estilo.md` e `movimento.md` quando os dois discordarem (só o pedido do momento vem antes).

## Material dele na skill

| O que | Onde fica | Quando usar |
| --- | --- | --- |
| **Foto do Kayke** | `assets/kayke-foto.jpg` (original) | Só em vídeo do **próprio perfil** dele (@kayke.hs). **Nunca** em vídeo de cliente nem na série marcas. |
| **Avatar do Kayke** | `assets/kayke-avatar.jpg` (recorte redondo) | Card do fechamento / avatar do perfil nos vídeos dele. |
| **Cursor (oficial, para sempre)** | `assets/cursor-mao.png` (mãozinha branca de contorno preto, fundo transparente, 248x270, ponta do dedo em x 96, y 6) | Sempre que a cena tiver clique, em **todos** os vídeos. Usar esse PNG, nunca cursor desenhado em código, seta do sistema nem bolinha. Só aparece para clicar; o clique dispara a próxima cena (botão achata ~10%, sem tremer). Em vídeo de cliente, só se pedirem. |
| **Efeitos sonoros do Kayke** | `assets/sons/` (Epidemic Sound) | Usar primeiro. **Não vão para o GitHub** (licença): `assets/sons/lista.json` guarda os ids e `python3 scripts/baixar_sons.py` baixa de novo. |
| **Kit de sons do Jean** | `sons-jean/` (17 sons originais, WAV + MP3) | Complemento de `assets/sons/`. Tabela e regras no `SKILL.md`, seção "Kit `sons-jean/`". |
| **Movimento do Jean** | `scripts/jean.js` (biblioteca) + `references/efeitos-jean-codigo.js` (código original do Jarvis) + `references/jean/rotta-prancha-*.jpg` (quadros medidos no Rotta) | Em todo vídeo: `JEAN.chega` (entra deslizando borrado, mola com overshoot, assenta nítido), `JEAN.vai` (acelera borrando e voa para fora), `JEAN.desenha` (linha se desenhando), `JEAN.CASCATA` (70 ms), `JEAN.respira`. Blur direcional proporcional à velocidade (filtro SVG; precisa de `<defs id="mb-defs">` na página). |
| **Bolinha em loop** | `videos/2026-12-12-motion-com-ia/bolinha.js` | Bolinha que pula de letra em letra, voa e vira avião, cai e vira triângulo, se divide em 3, vira 3 bolinhas e volta a ser uma. Ciclo de 6 s com emenda perfeita. `criarBolinha(palco, { palavra, fonte, topo, escala, voo, cor, destaque })` e `desenhar(t)`. |

**Componentes do 21st.dev (regra permanente):** sempre que for fazer motion, o Jarvis copia código e prompt de componentes de motion do 21st.dev e manda para o Claude colocar no vídeo. Compatíveis: Scroll Morph Hero, Text Morph, Container Scroll Animation, Zoom Parallax, Word Rotate, Dual Wipe Reveal, Number Ticker, Morphing Cursor, Dynamic Island. **Typewriter e Text Highlight continuam proibidos** (ele odeia frase digitada e marca-texto). Ver `references/componentes-21st.md`.

Material novo (imagem, foto, referência, ícone 3D, código) vem do Jarvis pelo Kayke. Se faltar algo num vídeo, **pedir pelo Kayke** em vez de inventar substituto.

Se o arquivo não estiver neste ambiente: para os sons, rodar `scripts/baixar_sons.py`; para o resto, pedir ao Kayke em vez de inventar um substituto (não desenhar uma foto, um cursor ou um som "parecido").

## Regras de movimento (obrigatórias)

**Padrão aprovado (12/12/2026): `references/ritmo-jean.md` + versão final do vídeo roxo em `references/exemplos.md`** (estilo de referência). O vídeo roxo "motion com IA" ficou "muito bom"; todo vídeo novo nasce nesse nível.

- **Palco único**, evento novo a cada **0,7 a 1,5 s**, pausa máxima de **0,7 s**, nenhuma cena acima de **3 s**.
- **Um elemento da cena anterior se transforma na próxima cena, mas não em todas: em algumas cenas, onde encaixar** (regra do Kayke). Nas outras, saída criativa + virada de fundo.
- **Elemento nunca entra e fica:** entra borrado deslizando, assenta com overshoot de mola, encolhe e sobe para dar lugar ao próximo.
- **Saídas criativas variadas:** encolher girando até o centro, círculo de cor cobrindo a tela, onda de cor subindo, voar acelerando borrado. Nada some com fade mole.
- **Qualidade:** Full HD de verdade (palco 540×960 com `--scale 2`), bitrate alto de 10 a 20 Mbps (`--mbps 14`) ou CRF 18 a 20, texto e cartão nítidos sem pixel.
- **Margem segura do Instagram:** conteúdo um pouco menor dentro do quadro, para o Instagram não cortar texto, legenda nem elemento. Nenhum aviso do `keyframes.mjs` nas imagens de aprovação.

- **Zero efeito tremido.** Nenhum quadro com shake, vibração, slam ou impacto.
- **Nada de marca-texto nem sublinhado.** Destaque só pela cor.
- **Nada de frase digitada nem letra voando.** O texto entra **no lugar**, palavra por palavra, saindo de um desfoque leve e rápido. Sem letra vindo de longe.
- **Entrada do Jean (medida quadro a quadro):** o elemento entra **deslizando e borrado** (motion blur), desacelera com **overshoot de mola** e assenta nítido. Na saída é o contrário: acelera borrando e voa para fora. Nada aparecendo parado no lugar nem deslize limpo sem blur.
- **Linha que se desenha sozinha** quando houver caminho, curva ou gráfico.
- **Zero enfeite:** nada de decoração de editor em volta (nome de arquivo, play, 00:00, onda de voz, etiquetas tipo prompt, loop, cena, render, fps). Nada de tela de computador nem monitor (o Kayke não tem computador). Fundo limpo, só o conteúdo no centro, tela cheia.
- **Nada parado:** cena curta, nenhuma acima de 3 s (a maioria entre 1,5 e 2,5 s). Dentro da cena, movimento contínuo (respiração em escala, parallax, câmera 3D, número contando) e no máximo meio segundo quase parado antes da próxima entrada.
- **Lista de cards:** entra em **cascata rápida**, uma empurrando a outra, **~70 ms** entre cada.
- **Contador sempre nítido:** sem dígito fantasma, sem desfoque nem mistura de quadros nos números (números com `tabular-nums`; se o motion blur borrar o número, desligar o blur só nele).
- **Transições com troca de forma:** uma forma vira a próxima, com a câmera passeando em 3D. **Nada de corte seco.**
- **Ritmo:** a sensação dos vídeos de referência do Jean (Rotta, Wise, Pausa em `references/jean/`) e da Íon (`references/ion/`): cena curta, uma empurrando a outra.
- **Exportação:** **60 fps**, 1080x1920 (os vídeos do Jean são 60 fps; a 30 fica picotado). Bitrate alto, 10–20 Mbps (`render.mjs --fps 60 --sub 4 --mbps 14`, dá ~11 Mbps) ou CRF 18–20. A CRF 18 o roxo saiu com só 2,6 Mbps (fundo liso), por isso o padrão agora é `--mbps`.
- **Número e estado que trocam (contador, Seguir → Seguindo):** com `render.mjs --fps 60 --sub 4`, o quadro n mistura as amostras de (n−0,5)/60 a (n+0,25)/60. Para não ter dígito ou texto fantasma, a troca usa `q60 = x => Math.floor(x*60 + 0.5 + 1e-6)/60` (medido em 12/12/2026; `Math.ceil` deixava fantasma no quadro do clique).

## Som

- **Estrutura padrão (Kayke, 12/12/2026):** **narração humana da Manus** + **efeitos sonoros nos momentos-chave, no mesmo quadro do movimento** + **trilha de fundo sumindo antes do CTA** (o pop da pílula e o clique do Seguir entram no silêncio).
- O vídeo roxo do perfil (12/12/2026) foi exceção: sem música e sem narração, só efeitos, por decisão dele naquele vídeo.
- Usar primeiro os sons dele (`assets/sons/`); depois o kit `sons-jean/`. Se nenhum servir bem e limpo, o vídeo fica sem efeito. Não gerar nem baixar som de outro lugar por conta própria.
- O som cai **no mesmo quadro** do movimento que ele marca.
- **No máximo 2 por transição**, e poucos no vídeo inteiro (no Mercado Pago ele reclamou de 15; ficaram 8).
- Nada de som quando a logo some no final.

## Como ele trabalha

- **Antes de renderizar qualquer vídeo:** mandar uma imagem por cena, na ordem, para aprovação. Só renderizar o MP4 depois que ele aprovar as imagens. Vale para todos os vídeos.
- **Não fazer nada que ele não pediu.** "Faz as telas" = só imagens, não montar o vídeo. Só renderizar o vídeo quando ele pedir o vídeo.
- Quando ele só mandar um texto ou arquivo, perguntar o que fazer.
- A narração ele grava depois: entregar o roteiro com **uma frase por tela**, só com o que aparece na tela.
- Cores: a do cliente. Para o perfil dele, o **roxo** do vídeo "motion com IA" foi aprovado (ele gostou), mesmo tendo rejeitado roxo antes em outro contexto; perguntar antes de usar roxo em outro vídeo.

## Referências que ainda não estão no repositório

- Vídeo de referência do **Gustaf** (ritmo). Quando ele mandar, salvar em `videos/referencias/`. Os do Jean (Rotta, Wise, Pausa) estão medidos em `references/jean/` e as pranchas da Íon em `references/ion/`.
- Em 12/12/2026 entraram `assets/kayke-foto.jpg` (foto original que ele mandou) e `assets/kayke-avatar.jpg` (recorte quadrado do rosto, para usar redondo). Também em 12/12/2026 entrou `assets/cursor-mao.png` (a mãozinha oficial). Os 304 ícones de `assets/icones-kayke/` vieram do branch `claude/affectionate-brahmagupta-wkda1n` (mesmos arquivos). Ainda faltam `assets/sons/lista.json` e `scripts/baixar_sons.py`. Os caminhos acima são onde eles ficam; quando o Kayke mandar, salvar exatamente ali.
