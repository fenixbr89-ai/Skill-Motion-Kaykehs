# 3 pedidos que fazem o Claude entregar motion pronto (@kayke.hs)

Etapa: **só telas para aprovação do Jarvis. Nenhum MP4 renderizado.**
Skill seguida: `motion-kaykehs/` (SKILL.md + references/kayke.md). Motor comum: `../2026-12-12-motor-comum/`.

| Cena | Frase / acontecimento | Foto |
| --- | --- | --- |
| s01 gancho | "Seu motion sai torto por causa do pedido." | `telas/01_s01.png` |
| s02 pedido 1 | "Primeiro: descreve cena por cena." + cards de cena em cascata (70 ms) | `telas/02_s02.png` |
| s03 pedido 2 | "Segundo: pede a foto de cada cena antes do render." + grade; mãozinha aprova uma | `telas/03_s03.png` |
| s04 pedido 3 | "Terceiro: só renderiza depois que você aprovar." + barra de baixo pra cima, 100% só depois | `telas/04_s04.png` |
| s05 virada | "Não é o Claude. É o pedido." | `telas/05_s05.png` |
| s06 fecho | foto oficial + Kayke.hs, Seguir → Seguindo, "Comenta MOTION que eu te mando a skill no direct." | `telas/06_s06.png` |

Prancha: `prancha.jpg`. Tempos de cena, das palavras e lista de sons: `tempos-e-sons.json`.

- Sons (kit `sons-jean`, WAV, no quadro do movimento): 7 no vídeo, máx. 2 por transição. Mixados abaixo da narração (duck pela voz).

## Render final (12/12/2026)

- `3-pedidos-motion.mp4`: 1080x1920, 60 fps, H.264 CRF 18, 18,77 s, 4,9 MB. AAC 48 kHz estéreo: narração + 7 efeitos do kit, sem música.
- `capa-3-pedidos-motion.jpg`: 1080x1920, quadro do gancho (t = 1,92 s).
- Narração: `narracao_video1_3pedidos.wav` (18,16 s). Tempo de cada palavra tirado do áudio (`../2026-12-12-motor-comum/alinhar_narracao.py`, gera `narracao-tempos.js`); cenas, cliques e sons se reposicionaram por esses tempos.
- Refazer: `node ../../motion-kaykehs/scripts/render.mjs video.html --out sem-som.mp4 --fps 60 --sub 4 --crf 18 --parts 4`, depois `python3 ../2026-12-12-motor-comum/mixar.py sem-som.mp4 narracao_video1_3pedidos.wav tempos-e-sons.json 3-pedidos-motion.mp4`.
