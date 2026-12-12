# Roteiro de viagem pelo Brasil montado no Claude (@kayke.hs)

Etapa: **só telas para aprovação do Jarvis. Nenhum MP4 renderizado.**
Skill seguida: `motion-kaykehs/` (SKILL.md + references/kayke.md). Motor comum: `../2026-12-12-motor-comum/`.

| Cena | Frase / acontecimento | Foto |
| --- | --- | --- |
| s01 gancho | "Loucura no Claude." | `telas/01_s01.png` |
| s02 menu | "Para onde agora?" + menu limpo; mãozinha clica em "Roteiro" | `telas/02_s02.png` |
| s03 cards | Lençóis Maranhenses, Jalapão, Chapada dos Veadeiros, Fernando de Noronha em cascata (70 ms); linha pontilhada se desenha; câmera 3D leve | `telas/03_s03.png` |
| s04 rota | rota completa + "Planeje sua próxima viagem." | `telas/04_s04.png` |
| s05 virada | "Isso tudo foi escrito, não editado." | `telas/05_s05.png` |
| s06 fecho | foto oficial + Kayke.hs, Seguir → Seguindo, "Comenta MOTION que eu te mando a skill no direct." | `telas/06_s06.png` |

Prancha: `prancha.jpg`. Tempos de cena, das palavras e lista de sons: `tempos-e-sons.json`.

- Cards ilustrados em código (SVG). Nenhuma foto de lugar real.
- Narração ainda não gravada: tempos estimados (7 sílabas/s, `motor.js`); trocar pelos reais quando o áudio chegar.
- Sons (kit `sons-jean`, WAV, no quadro do movimento): 5 no vídeo, máx. 2 por transição. Mixagem só no render.
- Render futuro (depois da aprovação): `node ../../motion-kaykehs/scripts/render.mjs video.html --out roteiro-brasil.mp4 --fps 60 --sub 4 --crf 18`.
