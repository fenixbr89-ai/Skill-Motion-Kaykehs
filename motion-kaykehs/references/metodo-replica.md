# Método de réplica: recriar o movimento de uma referência

Ler quando houver uma **referência de movimento** (vídeo, gif, site, Lottie) e o pedido for refazer aquele movimento, ritmo ou efeito. Vem do guia "Motion com IA: ferramentas, skills e método" (Yuri Criador / Total Motion, 28/11/2026), adaptado às regras desta skill.

```
ASSISTIR → MEDIR → RECRIAR → COMPARAR → REFINAR
Watch (+ Gemini) → quadros locais → fichas → código → Chromium → comparação → FFmpeg → acervo
```

## Quem manda

- **O pedido da pessoa** vem primeiro, como em toda a skill.
- **Com referência, o movimento dela é a autoridade** para tempo, curva, pausas e ordem. Em criação livre (ideia ou storyboard sem referência), a base é o repertório aprovado em `exemplos.md`.
- **As regras de visual da skill continuam valendo:** cores, conteúdo e marca são do cliente (regras 2, 3 e 4). Se a referência tiver algo das regras 5 a 9 (tela tremendo, slam, corte de 1 s, fundo com linhas), avisar e perguntar: réplica fiel ou versão no estilo da casa. Não decidir sozinho.
- **Nunca recortar a referência:** nada de usar quadros, texturas ou elementos dela no vídeo. Recriar = entender e programar. Assets separados que a pessoa mandar podem ser usados. O áudio original só entra com autorização de quem mandou.

## 1. Pedido e acervo

Confirmar textos, logo, áudio, proporção e entrega. Ler `exemplos.md` (o acervo: o que já foi aprovado ou rejeitado) e ver se algum efeito já está catalogado antes de reconstruir do zero.

## 2. Ler a peça inteira

- **Visão geral:** skill `watch` com o vídeo local ou o link (`--question` com o que se quer saber). Com chave do Gemini (`GEMINI_API_KEY`), o Gemini assiste ao vídeo inteiro e mapeia cenas, intenções, textos e movimentos. Sem chave, a Watch extrai os quadros principais e a transcrição, e eu os leio.
- **O Gemini lê o vídeo por amostragem** e perde ações rápidas. Duração de bounce, clique, glitch e letras rápidas **só se medem nos quadros locais**, na cadência original: `frames.ts --fps <fps do vídeo>` (reanimate) ou FFmpeg + Python/OpenCV.
- Se o mesmo arquivo já foi estudado, reaproveitar o estudo salvo em `.reanimate/<nome>/`.
- Referência na internet: `scripts/baixar_referencia.sh`. Um `.mp4` que já veio na conversa não precisa disso.

## 3. Dividir em blocos de conferência

| Duração do vídeo | Tamanho do bloco |
| --- | --- |
| até 15 s | blocos de até 5 s |
| mais de 15 s | blocos de até 10 s |

A sobra vira um bloco menor. Validar cada bloco antes de passar ao próximo; a montagem final também passa por revisão.

## 4. Ficha de cada movimento

Uma linha por elemento e por propriedade, no `spec.md` da reanimate (`.reanimate/<nome>/spec.md`):

- **Sempre:** início, duração, trajetória, posição, escala, giro, opacidade, blur, curva (easing) e saída.
- **Física:** bounce, pêndulo, deformação (squash/stretch) e amortecimento. Anotar o overshoot em % e o tempo até assentar (`easing.ts` mede).
- **Texto:** se anima por letra, palavra ou linha; atraso entre as peças; tempo de leitura.
- **Mouse:** medir pela ponta do cursor; o arco do caminho, a pausa antes do clique e a resposta do botão (quantos quadros depois).

Ficha com "?" = os quadros ainda não foram lidos até o fim.

## 5. Reconstruir em camadas independentes

Cada peça tem controle próprio: texto editável, cursor em SVG, botão, cápsula, cards, logo. Construir em HTML/CSS/JS (`assets/base-cenas.html`, `camera.js`, `celular-3d.js`), usando as curvas medidas. O runtime da `motionmaxxing` e as tabelas de `.claude/skills/motionmaxxing/references/motion.md` ajudam quando o movimento for de texto, cursor ou clique.

**Ferramentas pesadas só sob demanda**, quando houver uma necessidade concreta que HTML/CSS/JS não resolve: Reanimate em Haskell (gráficos e curvas matemáticas em SVG), LaTeX (fórmulas), POV-Ray ou Blender (geometria 3D de verdade). O elemento gerado volta para a composição como arquivo e é testado em sincronia com a cena: `NECESSIDADE → ELEMENTO VETORIAL/3D → COMPOSIÇÃO → TESTE SINCRONIZADO`.

## 6. Primeiro os movimentos difíceis

Antes de montar o filme, renderizar testes curtos (`render.mjs` em um trecho) de texto, cursor, câmera e transformação. Conferir **separadamente** bounce de escala, giro, pêndulo e elasticidade: um não substitui o outro.

## 7. Saída de uma cena = entrada da próxima

Revisar as duas cenas como um único percurso: direção, zoom, blur, fade, luz e ritmo. Sem pausa involuntária e sem corte seco que a referência não tenha. Na criação livre, manter a continuidade com pequenos movimentos (regra 6 da skill); na réplica, respeitar as pausas e curvas reais da referência.

## 8. Validar o bloco, depois o filme inteiro

- Comparar em três níveis: movimento isolado, cena e vídeo completo.
- **Lado a lado em velocidade normal e a 0,25×**, com os quadros sincronizados: `compare.ts` + `sheet.ts compare` da reanimate e um vídeo lado a lado com o FFmpeg (`hstack`, e `setpts=4*PTS` para 0,25×).
- Prioridade: efeitos de texto, câmera e mouse. Conferir também brilho, transformação, legibilidade, bordas e tremores.
- **Meta de 100% de fidelidade; aprovação mínima entre 90 e 95%**, avaliando trecho por trecho e dando mais peso aos pontos críticos. A nota é um critério de revisão, não uma promessa: **só dar nota com método e evidência** (números do `compare.ts` e `easing.ts`, pranchas). Toda diferença importante é nomeada, com o trecho e o número.

## 9. Finalizar e arquivar

- Unir os blocos, manter o áudio autorizado contínuo e exportar em Full HD: 1080×1920 vertical ou 1920×1080 horizontal (regra 11).
- Conferir FPS, duração e áudio com `ffprobe`.
- **Arquivar o aprendizado** quando a pessoa aprovar: projeto, códigos, parâmetros medidos e o efeito novo em `exemplos.md`. **Só catalogar efeitos novos**; se já existe, atualizar a entrada em vez de duplicar.

"Aprender", aqui, é essa biblioteca de arquivos, regras e códigos consultáveis, não um retreinamento da IA. Instalar as ferramentas não garante fidelidade: o resultado vem da medição, da iteração e da revisão humana.

## Ferramentas do método e onde estão

| Etapa | Ferramenta | Situação neste repositório |
| --- | --- | --- |
| Ler o vídeo | skill `watch` (+ Gemini com chave) | instalada em `.claude/skills/watch/` |
| Baixar referência | yt-dlp (`scripts/baixar_referencia.sh`) | script pronto; `pip install yt-dlp` |
| Transcrever fala | Whisper (`scripts/transcrever.py`) | script pronto; `pip install openai-whisper` |
| Quadros e medição | FFmpeg/ffprobe, Python + OpenCV, NumPy, Pillow, SciPy | `pip install -r requirements.txt` na raiz |
| Medir, recriar e comparar | skill `reanimate` (Bun + Playwright + FFmpeg) | instalada em `.claude/skills/reanimate/` |
| Curvas, texto, cursor, revisão | skill `motionmaxxing` (runtime GSAP, `look.py`) | instalada, só sob demanda |
| Render | `scripts/render.mjs` (Chromium quadro a quadro) | já é o padrão desta skill |
| Compositor alternativo | Remotion (React) ou HyperFrames (`npx hyperframes`) | só se pedirem; não são o padrão |
| Elementos especiais | Reanimate Haskell, LaTeX, POV-Ray, Blender | não instalados; só com necessidade concreta |
