# Skill Motion Kayke.hs

Skill para o Claude criar vídeos motion: anúncios 9:16 com 3D em HTML/CSS, movimento fluido, ritmo calmo e efeitos de câmera sob pedido, para qualquer tipo de negócio (app, empresa local, curso e outros).

## Instalar

Copie a pasta `motion-kaykehs/` para `.claude/skills/` do projeto (ou `~/.claude/skills/`), ou envie como skill em claude.ai.

## MCP do Gemini

O repositório traz o [gemini-mcp](https://github.com/RLabs-Inc/gemini-mcp) em `.mcp.json`: imagens até 4K (Nano Banana Pro), vídeo com Veo, voz (TTS), pesquisa com Google Search, análise de YouTube e mais de 30 ferramentas.

1. Pegue uma chave grátis em https://aistudio.google.com/apikey
2. Defina a variável `GEMINI_API_KEY` (no terminal ou nas configurações do ambiente). Nunca coloque a chave no `.mcp.json`.
3. Abra o Claude Code na pasta do repositório e aprove o servidor `gemini`.

Para conferir, digite `/mcp` no Claude Code: o `gemini` tem que aparecer ligado. No Windows (PowerShell), o comando de instalação é `claude mcp add gemini -s user -e GEMINI_API_KEY=SUA_CHAVE -- cmd /c npx -y @rlabs-inc/gemini-mcp`.

### Prompts prontos

- **Imagem 9:16 que o Claude confere** (`gemini-generate-image`): "Usa o Gemini e cria uma imagem de [O QUE VOCÊ QUER], no formato 9:16. Depois olha a imagem que voltou, me diz o que ficou fraco e pede um ajuste pro Gemini até ficar bom."
- **Por que um vídeo viralizou** (`gemini-youtube`): "Usa o Gemini e assiste este vídeo: [LINK DO YOUTUBE]. Me conta por que ele viralizou: o gancho dos primeiros segundos, o formato, o ritmo e o que eu posso copiar no meu conteúdo."
- **Narração do roteiro** (`gemini-list-voices` + `gemini-speak`): "Escreve um roteiro de 30 segundos sobre [ASSUNTO] e usa o Gemini pra gravar a locução em português. Me mostra as vozes disponíveis antes de escolher e me entrega o arquivo de áudio."

A chave grátis tem limite de uso. Se a imagem não sair ou aparecer erro de limite, confira no AI Studio se a chave tem acesso à geração de imagem.

Os arquivos gerados vão para `gemini-output/` (ignorada pelo git). Para instalar só para você, fora do projeto:

```bash
claude mcp add gemini -s user -- env GEMINI_API_KEY=SUA_CHAVE npx -y @rlabs-inc/gemini-mcp
```

## Requisitos dos scripts

- Node 18+ com `playwright` (Chromium) e `ffmpeg`/`ffprobe` no PATH.
- Python 3 com `Pillow` e `numpy`.

## Estrutura

```
motion-kaykehs/
├── SKILL.md                 regras, fluxo e roteamento
├── references/
│   ├── estilo.md            cores, tipografia, área segura, o que não fazer
│   ├── movimento.md         curvas, molas, texto, transições
│   ├── camera.md            catálogo de efeitos de câmera (calma e intensa)
│   ├── fluxo.md             briefing → keyframes → aprovação → render → narração
│   ├── tecnica.md           contrato setTime(t), render, variações, legendas, bugs conhecidos
│   ├── checklist.md         conferência antes de entregar
│   └── tipos/               app-3d, negocio-local, curso, qualquer-negocio
├── scripts/
│   ├── render.mjs           HTML → MP4 (60→30 fps com motion blur, partes em paralelo)
│   ├── keyframes.mjs        uma imagem por cena + aviso de área segura
│   ├── prancha.py           prancha numerada
│   ├── detectar_pausas.py   pausas da narração → início das cenas
│   └── checar_saltos.py     saltos e trechos congelados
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
