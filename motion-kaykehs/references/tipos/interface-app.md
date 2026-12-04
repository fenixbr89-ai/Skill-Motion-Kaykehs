# Tipo: motion de interface com as telas reais do app (referência: Spotify Wrapped 2026)

Vídeo de 20–30 s que conta uma história usando **as imagens reais do app** (recortes do print), em 2D com leve profundidade, num fundo escuro com feixes de luz da cor da marca. Feito para o Spotify em 2026-12 e aprovado pelo Kayke como **modelo para os próximos**.

- Vídeo pronto: `videos/2026-12-03-spotify/final/` (16:9 com música: `spotify-wrapped-2026-v3-musica.mp4`; no notebook 9:16: `spotify-wrapped-2026-notebook.mp4`).
- Página base para copiar: `assets/interface-app/base-spotify.html` + `assets/interface-app/build.py`.
- Roteiro e prancha: `videos/2026-12-03-spotify/v3/ROTEIRO.md` e `v3/prancha.jpg`.

## O que o Kayke pediu e aprovou (preferências)

1. **Imagens reais do app**, não 3D "muito tecnológico" (a v1 em three.js, com vidro, bloom e anéis, foi rejeitada).
2. **Português do Brasil** em tudo, inclusive nos cards copiados do app (trocar "As tuas..." por "Suas..."). **Nomes das playlists/itens trocados** por nomes brasileiros e genéricos, sem dados pessoais do print (sem foto de perfil, sem nome).
3. **Não copiar a referência.** Vídeo de referência serve para ritmo e estilo. A v2 seguiu a referência de perto e ele pediu para mudar: cada cena precisa ser **uma ideia própria** (ver o catálogo abaixo).
4. **Formato:** YouTube 16:9 (1920×1080) quando for para o YouTube, mesmo que o storyboard dele esteja em 9:16. Depois pode virar 9:16 dentro do notebook.
5. **Cursor de mão pequeno**, com o dedo indicador curto (SVG em `base-spotify.html`, 24×25 px no palco de 960×540).
6. **Som:** música de fundo **sincronizada com a batida** + **poucos efeitos** (cerca de 10 em 24 s, baixos, só nos momentos-chave). Volume final em torno de **-19 LUFS** (ele achou -15 alto demais).
7. Sempre **"projeto não oficial"** quando a marca for de terceiros (descrição do YouTube/legenda). Avisar sobre licença da música e dos efeitos (ex.: Epidemic Sound, faixa do TikTok).

## Visual

- Palco 960×540 renderizado em 2× (1920×1080). Fonte Inter 500–800, `letter-spacing:-0.04em` nos títulos.
- Fundo preto com **2 feixes diagonais** da cor da marca, grandes e desfocados (`blur(70–80px)`), andando devagar, e uma vinheta escura no centro.
- **Câmera global sempre viva:** `scale(1.3*(1+.03 sin(.5t)+.02 sin(.9t))) rotate(.6 sin(.4t)deg)`.
- Texto: palavra por palavra (desfoque + subida, `words()`), destaque só com a cor da marca. Títulos alinhados à esquerda com o objeto à direita, ou centralizados.
- Elementos do app com cantos arredondados e sombra suave; nada de neon, linhas ou anéis decorativos.

## Catálogo de cenas (v3 aprovada, 24 s)

| Ideia | Como funciona | Serve para |
| --- | --- | --- |
| **Código vira logo** | barras (alturas do código Spotify) sobem do centro para fora, se juntam e viram o círculo do logo com "pop" | abertura de qualquer marca com um padrão gráfico próprio |
| **Logo vira botão** | o logo sobe pequeno sobre a manchete, depois desce, cresce e vira o botão principal do app (Play) | ligar a marca à ação do app |
| **Anel de progresso + clique** | anel fecha em volta do botão, cursor clica, ícone troca (play → pausa) | chamada para ação |
| **Botão vira a tela** | `clip-path: circle()` cresce do botão até a tela inteira na cor da marca, texto em preto; sai com um **furo** (`mask: radial-gradient`) que revela a próxima cena | passagem de impacto (casar com a volta da batida) |
| **Pilha embaralhando** | capas reais empilhadas em 3D; a da frente sai num arco e vai para o fundo, nome da capa embaixo | listas, catálogos, produtos |
| **Grade de atalhos** | grade 2×4 como a tela inicial do app, itens virando (rotateX) em sequência; cursor toca um, os outros escurecem | escolher um item |
| **Stories** | moldura 9:16 com barrinhas de progresso; os cards passam de lado quando a barrinha enche | mostrar 2–4 telas/cards |
| **Karaokê** | barra "tocando agora" vira capa grande + frase em que a cor da marca varre as palavras (`background-clip:text`) | frase de efeito |
| **Parede de capas** | parede inclinada em 3D, câmera se afasta, todas as capas convergem para o centro | "tudo isso" antes do final |
| **Final** | círculo nasce com mola, os detalhes do logo aparecem num wipe (`clip-path: inset`), slogan curto + linha pequena | assinatura |

Evitar (veio da referência e foi recusado): bolinha → notificação, botão "Você está pronto?", túnel de quadros, arco de capas, "e muito mais", nome da marca saindo de trás do símbolo.

## Técnica

- Copie `assets/interface-app/base-spotify.html` para `videos/<data>-<marca>/v1/src.html`, com `app/` (recortes PNG do print) ao lado e `../assets/` (fontes e logo). `python3 build.py` embute tudo em `video.html` (imagens montadas no JS usam o mapa `IMG`).
- Helpers: `K(t,[[t0,v0],[t1,v1,'ease']])`, `spring(t,z,w)`, `put(el,{x,y,s,r,o,b,rx,ry})`, `words(el,t,início)`. `put()` zera o filtro quando `b=0`: os feixes precisam de `b:80` explícito.
- **Bug do Chrome:** elemento com `scale` enorme + `blur` vira retângulos. Para algo encher a tela, use `width/height` reais ou `clip-path` (como na tela verde), nunca `scale(30)`.
- Keyframes: `node <pasta>/momentos.mjs video.html preview nome=tempo ...` (ou `scripts/keyframes.mjs`) e `scripts/prancha.py preview prancha.jpg --colunas 4`. **Aprovação antes de renderizar.**
- Render: `node scripts/render.mjs v1/video.html --out final/x.mp4 --parts 4` (≈ 11 min para 24 s). Conferir com `scripts/checar_saltos.py`; se acusar salto, suavizar só aquela curva e re-renderizar o trecho (`--start/--end`), emendando por número de quadro com ffmpeg.

### Sincronizar com a música

1. `python3 scripts/batida.py musica.mov` → bpm, intervalo entre batidas (BP), batidas fortes e **paradas** (silêncios curtos).
2. Escolha o trecho da música começando numa batida. Se houver parada, ponha o **clique** dentro dela e a **passagem de impacto** (botão vira a tela) exatamente na volta da batida.
3. No HTML, **não refaça os tempos das cenas**: renomeie `setTime` para `setTimeSrc` e use a curva de tempo do fim de `base-spotify.html`: âncoras `[tempo da animação, k*BP]` para cada troca de cena, interpoladas de forma monotônica (sem tranco). Mantenha a velocidade entre ~0,7× e 1,4×. `VIDEO.duration` = fim da última âncora.
4. Efeitos sonoros: converta os momentos para o tempo novo (inverso de `warp`, por bisseção no navegador) e mixe com ffmpeg (`adelay` + `amix` + `alimiter`). Música fazendo fade de ~1,4 s no fim.

### No notebook (9:16)

`python3 scripts/compor_tela.py final/x-com-musica.mp4 final/x-notebook.mp4 --fundo foto.png --encaixe barras --audio final/x-com-musica.mp4`

`--encaixe barras` completa o 16:9 com preto até a proporção da tela (não estica nem corta). A tela é recortada por máscara (sem a linha verde da borda).
