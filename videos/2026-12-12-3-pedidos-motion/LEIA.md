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

- Narração ainda não gravada: o tempo de cada palavra é estimado (7 sílabas/s, `motor.js`). Quando o áudio chegar, trocar pelos tempos reais (`scripts/detectar_pausas.py`): cenas, palavras, cliques e sons se reposicionam sozinhos.
- Sons (kit `sons-jean`, WAV, no quadro do movimento): 7 no vídeo, máx. 2 por transição. Mixagem só no render.
- Render futuro (depois da aprovação): `node ../../motion-kaykehs/scripts/render.mjs video.html --out 3-pedidos-motion.mp4 --fps 60 --sub 4 --crf 18`.
