# Componentes de motion do 21st.dev (regra permanente do fluxo)

**Regra do Kayke (12/12/2026):** sempre que for fazer motion, o **Jarvis** olha o 21st.dev em <https://21st.dev/community/components/s/motion>. Ele copia o código e o prompt dos componentes de motion de lá e manda pelo Kayke para o Claude colocar no vídeo, para ficar mais dinâmico.

## Como entra no fluxo

1. **Antes das imagens de aprovação:** se o Jarvis ainda não mandou nada para o vídeo, pedir pelo Kayke os componentes do 21st.dev que encaixam no roteiro. O Claude não busca nem baixa por conta própria: o material vem do Jarvis, como o resto.
2. Salvar o código e o prompt recebidos em `videos/<pasta-do-video>/21st/<nome-do-componente>.*`. Se o componente for reaproveitável, salvar também em `references/21st/` (código original intacto, com a data).
3. **Adaptar, não colar:** os componentes do 21st.dev são React, Framer Motion ou CSS que rodam no tempo real, no scroll ou no hover. No vídeo tudo vira função de `t` dentro de `window.setTime(t)`, para cada quadro ser renderizável sozinho:
   - `useScroll` / `scrollYProgress` → `p = prog(t, t0, t1)`;
   - `animate` / `transition` / `spring` → `JEAN.mola`, `JEAN.chega`, `JEAN.vai`;
   - `hover` / `onClick` → o clique da mãozinha oficial (`assets/cursor-mao.png`) no quadro certo;
   - `setInterval` / `useEffect` → função do tempo (nada de relógio).
4. Manter as regras do padrão (`references/ritmo-jean.md`):
   - cores do vídeo, não as do componente;
   - blur de movimento e mola do `jean.js`;
   - área segura do Instagram;
   - zero enfeite de editor.
5. Mostrar nas imagens de aprovação em qual cena entrou cada componente.

## Compatíveis (já verificados pelo Jarvis/Kayke)

| Componente | Onde usar no vídeo | Como adaptar |
| --- | --- | --- |
| **Scroll Morph Hero** | abertura ou virada: uma forma ou título se transforma no próximo | progresso do scroll = tempo; combina com a regra "um elemento vira a próxima cena" (só em algumas cenas) |
| **Text Morph** | uma palavra se transformando em outra no lugar | morph com desfoque leve e rápido, nunca letra por letra digitada |
| **Container Scroll Animation** | card ou tela inclinada em 3D que se endireita e cresce | rotateX/scale pelo tempo, dentro do `#cam`; **nunca como tela de computador ou monitor** |
| **Zoom Parallax** | várias imagens em camadas com zoom em profundidades diferentes | escala por camada em função de `t`, câmera passeando |
| **Word Rotate** | troca da palavra-chave (ex.: "pra qualquer ___") | troca com desfoque e deslize, destaque só pela cor |
| **Dual Wipe Reveal** | virada de fundo ou revelação da próxima cena | duas faixas de cor abrindo; entra junto com `JEAN.virada` como mais uma saída criativa |
| **Number Ticker** | contador (preço, %, quadros, seguidores) | valor em `JEAN.q60(t)`, `tabular-nums`, sem dígito fantasma |
| **Morphing Cursor** | cursor que muda de forma ao passar sobre o botão | **só com a mãozinha oficial** (`assets/cursor-mao.png`): o morph é no halo ou no botão em volta dela, nunca um cursor desenhado em código nem uma seta |
| **Dynamic Island** | pílula que cresce e vira card (notificação, CTA, Seguir) | caixa com `JEAN.lerpB` + mola; o card do perfil do fechamento já é desse tipo |

## Proibidos (o Kayke odeia)

- **Typewriter:** frase digitada letra por letra. O texto entra **palavra por palavra saindo de um desfoque leve**.
- **Text Highlight:** marca-texto ou faixa atrás da palavra. O destaque é **só pela cor**.

O mesmo vale para qualquer outro componente que digite texto, sublinhe, ponha caixa atrás da palavra, trema ou mostre moldura de editor ou de computador. Se o Jarvis mandar algo assim, avisar o Kayke e não usar.
