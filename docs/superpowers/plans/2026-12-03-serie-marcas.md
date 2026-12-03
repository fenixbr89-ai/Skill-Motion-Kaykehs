# Série Marcas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pauta diária automática de vídeo de marca famosa + composição do motion na foto do notebook com tela verde.

**Architecture:** A skill `motion-kaykehs` ganha o tipo `serie-marcas` (referência + template de pauta + validador `checar_pauta.py`) e o script `compor_tela.py` (chroma key + encaixe em 4 cantos + push-in + gancho no topo). Uma tarefa agendada na nuvem gera a pauta às 07:17 BRT, valida com `checar_pauta.py`, faz commit/push e notifica.

**Tech Stack:** Python 3 (Pillow, numpy, pytest), ffmpeg/ffprobe, tarefa agendada (create_trigger).

**Spec:** `docs/superpowers/specs/2026-12-03-serie-marcas-design.md`

## Global Constraints
- Vídeo final 1080×1920, 30 fps. Motion da tela renderizado em **1920×1200** (tela do notebook é ~16:10).
- Narração 25–40 s → roteiro de **65 a 105 palavras** (≈2,6 palavras/s).
- Proibido na pauta: `black`, `preço`, `orçamento`, `desconto`, `promoção`, `% off`, `comenta quero` (case-insensitive).
- Legenda sempre contém `projeto não oficial`.
- Marca não pode repetir em menos de 60 dias (`pautas/marcas-usadas.md`, linhas `AAAA-MM-DD | Marca`).
- Exceção à regra 3 (marca de terceiros) vale só em `references/tipos/serie-marcas.md`. Regra 1 (aprovar keyframes) continua.

## Review Focus
- Foto de fundo em resolução diferente de 1080×1920 (a atual é 941×1672): deve ser redimensionada, não distorcida nem cortada.
- Vídeo do motion com proporção diferente de 16:10: deve encaixar esticando nos 4 cantos sem sobrar verde.
- Bordas verdes residuais (anti-aliasing) em volta da tela após o key.
- Marca escrita com caixa/acentos diferentes ("iFood" vs "ifood") deve contar como repetida.
- Gancho com emoji: Pillow não desenha emoji colorido → remover emoji e avisar, nunca quadrado vazio.

---

### Task 1: `compor_tela.py`

**Files:**
- Create: `motion-kaykehs/assets/serie-marcas/notebook-greenscreen.png` (foto enviada)
- Create: `motion-kaykehs/scripts/compor_tela.py`
- Test: `motion-kaykehs/tests/test_compor_tela.py`

**Interfaces:**
- Produces: `achar_tela(img: PIL.Image) -> list[tuple[int,int]]` (4 cantos TL,TR,BR,BL do maior bloco verde);
  `limpar_gancho(texto: str) -> tuple[str, bool]` (texto sem emoji, houve_emoji);
  CLI `python3 compor_tela.py motion.mp4 saida.mp4 [--fundo PNG] [--gancho TEXTO] [--zoom 1.06]`.

- [ ] **Step 1: testes que falham**
  - `test_achar_tela_retangulo`: imagem 1080×1920 preta com retângulo verde (0,220,0) em (100,700)-(980,1250) → cantos a ±3 px.
  - `test_achar_tela_foto_real`: na foto do asset reescalada a 1080×1920, TL ≈ (98,746), BR ≈ (992,1314) a ±15 px.
  - `test_limpar_gancho`: `"Claude cozinhou 🤯"` → `("Claude cozinhou", True)`.
  - `test_composicao`: motion sintético 1920×1200 vermelho, 2 s (ffmpeg lavfi) → saída 1080×1920, 30 fps, duração 2,0±0,1 s; no quadro do meio, dentro da tela, < 0,5 % de pixels com G>150 e R<100.
  - `test_motion_proporcao_errada`: motion 1080×1920 → mesma checagem de verde.
- [ ] **Step 2:** `python3 -m pytest motion-kaykehs/tests/test_compor_tela.py -v` → FAIL (módulo não existe).
- [ ] **Step 3: implementar.** Fundo redimensionado a 1080×1920 (LANCZOS). Máscara verde = G>120 e G>R*1.4 e G>B*1.4; maior componente; cantos por extremos de x+y e x−y. ffmpeg: motion → `perspective` para os 4 cantos sobre canvas 1080×1920; fundo com tela verde tornada transparente (`colorkey=0x2ED611:0.3:0.1`) sobreposto ao motion (dilatar 2 px a área do motion para matar a borda); `zoompan`/`scale+crop` de 1.00 → `--zoom` linear na duração; gancho desenhado com Pillow (fonte bold disponível, branco, centralizado em y≈260) como PNG e sobreposto sem zoom. Duração = duração do motion.
- [ ] **Step 4:** pytest → PASS.
- [ ] **Step 5:** commit `feat(serie-marcas): compor motion na tela verde do notebook`.

### Task 2: tipo `serie-marcas` + validador de pauta

**Files:**
- Create: `motion-kaykehs/references/tipos/serie-marcas.md` (formato, exceção da regra 3, render 1920×1200, fluxo pauta→narração+3D→keyframes→aprovação→render→`compor_tela.py`, legenda com aviso, sem venda)
- Create: `motion-kaykehs/references/pauta-modelo.md` (seções: `## Marca`, `## Por que hoje`, `## Gancho`, `## Narração`, `## Cenas`, `## Elementos 3D`, `## Legenda`)
- Create: `pautas/marcas-usadas.md` (cabeçalho + vazio)
- Create: `motion-kaykehs/scripts/checar_pauta.py`
- Modify: `motion-kaykehs/SKILL.md` (linha "série marcas / vídeo diário de marca famosa" na tabela de tipos; nota na regra 3 apontando a exceção)
- Test: `motion-kaykehs/tests/test_checar_pauta.py`

**Interfaces:**
- Produces: `checar(pauta: str, usadas: str, hoje: date) -> list[str]` (lista de erros; vazia = ok); CLI `python3 checar_pauta.py pauta.md pautas/marcas-usadas.md` (exit 1 com erros impressos).

- [ ] **Step 1: testes que falham**: pauta válida → `[]`; faltando `## Elementos 3D` → erro citando a seção; narração com 50 palavras e com 120 → erro de duração; texto com "Black Friday" → erro; legenda sem "projeto não oficial" → erro; marca "IFOOD" com `2026-11-20 | iFood` em usadas e hoje 2026-12-03 → erro de repetição; mesma marca usada em 2026-09-01 → `[]`.
- [ ] **Step 2:** pytest → FAIL.
- [ ] **Step 3:** implementar (normalizar marca: minúsculas, sem acento, sem espaços).
- [ ] **Step 4:** pytest → PASS.
- [ ] **Step 5:** commit `feat(serie-marcas): tipo, modelo de pauta e validador`.

### Task 3: tarefa agendada diária

- [ ] **Step 1:** merge do branch na `main` (a tarefa roda a partir da `main`).
- [ ] **Step 2:** `create_trigger` com `cron_expression: "CRON_TZ=America/Sao_Paulo 17 7 * * *"`, `create_new_session_on_fire: true`, `notifications: {push: true}`, prompt autônomo: ler `instagram/swipe.md`, `references/tipos/serie-marcas.md`, `references/pauta-modelo.md`, `pautas/marcas-usadas.md`; escolher marca (prioriza lançamento/campanha da semana, pesquisa na web); escrever `pautas/AAAA-MM-DD-<marca>.md`; rodar `checar_pauta.py` até passar; anexar a marca em `marcas-usadas.md`; commit e push na `main`; resumo final com gancho e marca.
- [ ] **Step 3:** `fire_trigger` uma vez → conferir que a pauta apareceu na `main` e passa no `checar_pauta.py`.
