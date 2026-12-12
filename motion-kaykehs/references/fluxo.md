# Fluxo de trabalho

## 1. Briefing

Pergunte tudo que faltar **de uma vez** (múltipla escolha quando der):

- Cliente: nome, ramo, cidade, o que vende, oferta/preço, público.
- Marca: logo em alta resolução (PNG/SVG), cores, slogan. Sem logo? Sem logo nas cenas.
- Material real: fotos (só as que o cliente indicar), prints do app, endereço, contatos (nome + número).
- Formato: 9:16 (padrão), 16:9 ou 1:1; duração aproximada; se vai ter narração.
- Estilo: ofereça as opções do tipo (`tipos/`). Ex.: "Motion App 3D" (celular 3D, cards saindo da tela), "Premium local" (ícones 3D, cards de vidro), outro.
- Câmera: calma (padrão) ou **muito efeito de câmera** (`camera.md`).
- O que **não** está confirmado: liste e avise antes de usar.

## 2. Roteiro e narração

- Estrutura do tipo escolhido (problema → virada → solução → CTA, por exemplo).
- ~15–16 cenas para 30–45 s; misture cenas de produto, closes e telas só de tipografia.
- Texto da narração **corrido, sem números nem minutagem**. Em primeira pessoa quando o anúncio for de um profissional autônomo falando de si.

## 2b. Componentes do 21st.dev (sempre)

Sempre que for fazer motion, o Jarvis olha <https://21st.dev/community/components/s/motion>, copia código e prompt dos componentes de motion e manda pelo Kayke. Se ainda não chegou nada para o vídeo, pedir pelo Kayke antes das imagens. Adaptar para função de `t` e usar só os compatíveis: Scroll Morph Hero, Text Morph, Container Scroll Animation, Zoom Parallax, Word Rotate, Dual Wipe Reveal, Number Ticker, Morphing Cursor (só com a mãozinha oficial), Dynamic Island. **Proibidos: Typewriter e Text Highlight.** Detalhes em `componentes-21st.md`.

## 3. Keyframes (obrigatório antes do vídeo)

1. Montar o HTML com todas as cenas (`assets/base-cenas.html`).
2. `node scripts/keyframes.mjs video.html --out keyframes/` → uma imagem 1080×1920 por cena, no momento de maior "pose" de cada cena.
3. `python3 scripts/prancha.py keyframes/ prancha.jpg` → prancha numerada.
4. Mostrar as imagens e a prancha. **Esperar a aprovação.** Ajustar até aprovar.

## 4. Animação

Quando pedirem, descrever em uma linha por cena: o que entra, como a câmera anda, qual transição liga à próxima. Depois fazer o vídeo.

## 5. Render

- Motor HTML: `node scripts/render.mjs video.html --out video.mp4 --parts 2`.
- Conferir: `python3 scripts/checar_saltos.py video.mp4` (sem picos isolados = sem saltos; sem trechos zerados = sem congelado).
- Olhar os quadros logo antes e logo depois de cada transição.

## 6. Narração (quando mandarem o áudio)

1. `python3 scripts/detectar_pausas.py narracao.mp3 --cenas 15` → lista de frases (início/fim) e início sugerido de cada cena.
2. Mapear frases → cenas. Cada cena começa **0,05 s depois** que a última frase da cena anterior termina (a transição cai na pausa).
3. O final segura ~0,8 s depois da última fala.
4. Atualizar a tabela de tempos das cenas no HTML, renderizar de novo e juntar o áudio:

```bash
ffmpeg -i video.mp4 -i narracao.mp3 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
```

## 7. Ajustes depois de pronto

Mudou uma cena: mostrar a imagem nova, aprovar, renderizar **só aquele trecho** (`--start/--end`) e emendar com `concat -c copy`.

## 8. Entrega

`checklist.md`. Uma versão, sem marca d'água, mais a prancha para mostrar ao cliente.
