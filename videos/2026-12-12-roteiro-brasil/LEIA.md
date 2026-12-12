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
- Paleta: teal / verde-azulado (decisão do Jarvis, 12/12/2026), só neste vídeo, por variáveis CSS em `video.html`. O vídeo 1 e o motor comum não mudaram.
- Componentes do 21st.dev (fornecidos pelo Jarvis), adaptados ao motor, sem scroll, quadro a quadro a 60 fps:
  - **Zoom Parallax** (@shaban) na cena 3: cada card cresce a partir do centro da câmera numa taxa pela profundidade (Chapada mais perto, 1,36×; Lençóis mais longe, 1,11×). A rota é refeita a cada quadro e fica presa aos cards.
  - **Dual Wipe Reveal** (@soralabs, MIT) na entrada da cena 4: a cortina de cobertura (teal escuro) nasce do card de Noronha e cobre a tela; depois as duas cortinas encolhem em scaleX com origem à direita (revela da esquerda para a direita), 0,5 s cada, 0,1 s de intervalo, cubic-bezier(0.65, 0, 0.35, 1). Quadro de referência: `transicoes/s04_dual-wipe-reveal_meio.png`.
- Sons (kit `sons-jean`, WAV, no quadro do movimento): 6 no vídeo, máx. 2 por transição. `whoosh-transicao` no início da varredura do Dual Wipe; `whoosh-circulo` na virada (card de Noronha vira a tela teal). Mixados abaixo da narração (duck pela voz).

## Render final (12/12/2026)

- `roteiro-brasil.mp4`: 1080x1920, 60 fps, H.264 CRF 18, 15,17 s, 3,9 MB. AAC 48 kHz estéreo: narração + 6 efeitos do kit, sem música.
- `capa-roteiro-brasil.jpg`: 1080x1920, quadro do gancho (t = 1,59 s).
- Narração: `narracao_video2_roteiro_brasil.wav` (14,88 s). Tempo de cada palavra tirado do áudio (`../2026-12-12-motor-comum/alinhar_narracao.py`, gera `narracao-tempos.js`).
- Ajustes da conferência do MP4: um brilho teal suave atrás do gancho enquanto a voz diz "Olha essa" (antes, a tela ficava parada por 0,73 s). O brilho some antes das palavras assentarem, então a tela do gancho continua igual à aprovada. O fecho também começa 0,11 s antes, para a pausa depois de "editado." não ficar parada.
- Refazer: `node ../../motion-kaykehs/scripts/render.mjs video.html --out sem-som.mp4 --fps 60 --sub 4 --crf 18 --parts 4`, depois `python3 ../2026-12-12-motor-comum/mixar.py sem-som.mp4 narracao_video2_roteiro_brasil.wav tempos-e-sons.json roteiro-brasil.mp4`.
