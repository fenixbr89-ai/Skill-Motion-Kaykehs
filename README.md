# Skill Motion Kayke.hs

Skill para o Claude criar vídeos motion: anúncios 9:16 com 3D em HTML/CSS, movimento fluido, ritmo calmo e efeitos de câmera sob pedido, para qualquer tipo de negócio (app, empresa local, curso e outros).

## Instalar

Copie a pasta `motion-kaykehs/` para `.claude/skills/` do projeto (ou `~/.claude/skills/`), ou envie como skill em claude.ai.

## Requisitos dos scripts

- Node 18+ com `playwright` (Chromium) e `ffmpeg`/`ffprobe` no PATH.
- Python 3 com `Pillow` e `numpy`.

## Estrutura

```
motion-kaykehs/
├── SKILL.md                 regras, fluxo, roteamento, material do Kayke e kit sons-jean
├── references/
│   ├── estilo.md            cores, tipografia, área segura, o que não fazer
│   ├── movimento.md         curvas, molas, texto, transições
│   ├── camera.md            catálogo de efeitos de câmera (calma e intensa)
│   ├── fluxo.md             briefing → keyframes → aprovação → render → narração
│   ├── tecnica.md           contrato setTime(t), render, variações, legendas, bugs conhecidos
│   ├── checklist.md         conferência antes de entregar
│   ├── kayke.md             material (foto, avatar, cursor, sons) e regras do Kayke
│   └── tipos/               app-3d, negocio-local, curso, qualquer-negocio
├── scripts/
│   ├── render.mjs           HTML → MP4 (60→30 fps com motion blur, partes em paralelo)
│   ├── keyframes.mjs        uma imagem por cena + aviso de área segura
│   ├── prancha.py           prancha numerada
│   ├── detectar_pausas.py   pausas da narração → início das cenas
│   └── checar_saltos.py     saltos e trechos congelados
├── sons-jean/               17 efeitos sonoros originais (WAV + MP3), README, lista.json, gerar-sons.py
└── assets/
    ├── base-cenas.html      esqueleto de vídeo com 4 cenas e 3 transições
    ├── camera.js            efeitos de câmera
    └── celular-3d.js        celular 3D realista
```

## Teste rápido

```bash
cd motion-kaykehs
node scripts/keyframes.mjs assets/base-cenas.html --out /tmp/kf && python3 scripts/prancha.py /tmp/kf /tmp/prancha.jpg
node scripts/render.mjs assets/base-cenas.html --out /tmp/teste.mp4 --parts 2                  # câmera calma
node scripts/render.mjs assets/base-cenas.html --out /tmp/teste-intensa.mp4 --hash intensa     # muito efeito
python3 scripts/checar_saltos.py /tmp/teste.mp4
```
