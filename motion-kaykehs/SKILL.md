---
name: motion-kaykehs
description: Cria vídeos motion (anúncios, criativos, reels, vinhetas, aulas) para qualquer tipo de negócio: app, empresa local, curso, loja, serviço, profissional, lançamento. Use sempre que pedirem um vídeo, criativo ou motion. Traz o estilo, o fluxo keyframes → aprovação → vídeo, um catálogo de efeitos de câmera e os scripts para renderizar HTML/CSS 3D quadro a quadro.
---

# Motion Kayke.hs

Vídeos motion feitos **do zero** em HTML/CSS 3D, renderizados quadro a quadro, com cara de anúncio de marca grande e o ritmo do Jean Lino / Íon: palco único, nada parado, evento novo a cada 0,7–1,5 s.

**Estilo de referência de todo vídeo novo do Kayke:** `references/ritmo-jean.md` + a versão final aprovada do vídeo roxo em `references/exemplos.md` ("Versão final aprovada", 12/12/2026: narração da Manus sincronizada cena a cena, legenda entrando com a voz). Ler os dois antes de começar.

**Prioridade:** o pedido da pessoa > o tipo de vídeo (`references/tipos/`) > o estilo padrão (`references/estilo.md`).

## Regras que valem sempre

1. **Imagens antes do vídeo.** Primeiro as telas estáticas (keyframes) de cada cena e a prancha numerada. **Nunca renderizar antes da aprovação**, nem quando o estilo de um vídeo pronto mudar.
2. **Cores do cliente.** Usar as cores da marca de quem o vídeo é. Sem marca definida, perguntar ou propor uma paleta pelo ramo (`references/estilo.md`). Nunca uma paleta fixa da skill.
3. **Nada copiado.** Referências (vídeos, sites, prints) servem só para ritmo e estilo. Nunca usar marca, logo, layout ou texto de outra empresa. **Exceção:** `references/tipos/serie-marcas.md` (série de marca famosa, sempre "projeto não oficial").
4. **Nada inventado.** Só recursos, fotos e dados reais do cliente. O que não estiver confirmado, avisar.
5. **Sem tremer e sem corte seco:** sem screen shake, sem palavras batendo na tela (slam), nada parado (pausa máxima 0,7 s), nenhuma cena acima de 3 s.
6. **Ritmo do Jean (`references/ritmo-jean.md`):** palco único; evento novo a cada 0,7–1,5 s; elemento entra borrado com motion blur, assenta com overshoot de mola, encolhe e sobe para dar lugar ao próximo; saídas criativas variadas; cascata de ~70 ms; em **algumas** cenas (onde encaixar) um elemento da cena anterior vira a próxima.
7. **Texto limpo:** sem caixa, faixa ou marca-texto atrás das palavras, **a menos que peçam**. Destaque padrão = cor da marca ou peso da fonte.
8. **Câmera:** por padrão, passeando em 3D sem parar (drift leve + empurrão por cena). **Efeitos de câmera fortes só quando pedirem** (`references/camera.md`).
9. **Fundo limpo:** sem linhas, padrões, rabiscos, raios ou anéis em volta de elementos. Só sombra suave.
10. **Uma versão, sem marca d'água**, sem assinatura do criador nas cenas, sem enfeite de editor, sem tela de computador. **Som padrão:** narração humana da Manus + efeitos nos momentos-chave no quadro do movimento + trilha de fundo sumindo antes do CTA (sem a narração, perguntar).
11. **Formato padrão:** 1080×1920 Full HD de verdade, **60 fps**, bitrate alto (10–20 Mbps com `--mbps 14`, ou CRF 18–20). Conteúdo um pouco menor dentro do quadro, com margem segura do Instagram (topo 220, base 420, direita 120, esquerda 60 px). Aula em tela cheia: 1920×1080.

## Fluxo (detalhe em `references/fluxo.md`)

1. **Briefing:** cliente, ramo, oferta, público, logo, cores, fotos reais, contatos, duração. Perguntar o que faltar de uma vez só.
2. **Tipo e estilo:** escolher o arquivo em `references/tipos/` e oferecer os estilos como múltipla escolha. Perguntar se querem câmera calma (padrão) ou **muitos efeitos de câmera**.
3. **Roteiro + narração:** texto corrido, sem números nem minutagem.
3b. **Componentes do 21st.dev (regra permanente):** o Jarvis manda, pelo Kayke, código e prompt de componentes de motion do 21st.dev para deixar o vídeo mais dinâmico; o Claude adapta para o tempo do vídeo. Compatíveis, proibidos e como adaptar: `references/componentes-21st.md`.
4. **Keyframes:** `scripts/keyframes.mjs` + `scripts/prancha.py` → mostrar e esperar aprovação.
5. **Descrição da animação** de cada cena, quando pedirem.
6. **Render:** `scripts/render.mjs --fps 60 --sub 4 --mbps 14`, depois conferir com `scripts/checar_ritmo.py` (pausa, corte seco, cenas ≤ 3 s, bitrate, som) e `scripts/checar_saltos.py`.
7. **Áudio:** com a narração, `scripts/detectar_pausas.py` → cada cena começa logo depois da frase anterior.
8. **Entrega:** `references/checklist.md`.

## Qual tipo de vídeo

| Pedido | Ler |
| --- | --- |
| App, plataforma, sistema, delivery, mobilidade | `references/tipos/app-3d.md` |
| Empresa local: assistência técnica, loja, oficina, clínica, restaurante, serviço | `references/tipos/negocio-local.md` |
| Aula, curso, explicação, tutorial, infoproduto | `references/tipos/curso.md` |
| Série marcas / vídeo diário de marca famosa | `references/tipos/serie-marcas.md` |
| Qualquer outro negócio | `references/tipos/qualquer-negocio.md` |

## Referências

- `references/ritmo-jean.md`: **o padrão aprovado** (vídeo roxo): palco único, ritmo, entradas, transformações, saídas, objeto por ideia, qualidade, som, comandos.
- `references/componentes-21st.md`: **componentes de motion do 21st.dev** que o Jarvis manda (compatíveis, proibidos, como adaptar).
- `references/estilo.md`: visual, cores, tipografia, área segura, o que não fazer.
- `references/movimento.md`: curvas, molas, texto, transições conectadas e clássicas.
- `references/camera.md`: catálogo de efeitos de câmera (modo calmo e modo "muito efeito").
- `references/fluxo.md`: briefing, aprovação, narração e áudio, ajustes.
- `references/tecnica.md`: como montar a página, render, variações em lote, legendas, bugs conhecidos.
- `references/checklist.md`: conferência antes de entregar.
- `references/kayke.md`: **material e regras do Kayke** (foto, avatar, cursor, sons, regras de movimento e de som). Ler antes de qualquer vídeo.
- `references/exemplos.md`: **memória** dos vídeos aprovados (Mercado Pago e a referência de ritmo do Spotify Wrapped) e do que o Kayke já pediu ou rejeitou. Ler antes de começar um vídeo novo.

## Assets e scripts

- `assets/base-cenas.html`: esqueleto de vídeo (4 cenas, 12 s) com área segura, mola, texto palavra por palavra e 3 transições. Troque `MODO_CAMERA` para `'intensa'` para ver os efeitos de câmera. Copie e adapte.
- `assets/camera.js`: os efeitos de câmera prontos (`camera(el, 'orbita', x)`).
- `assets/celular-3d.js`: celular 3D realista (`criarCelular(pai).pose({...})`).
- `scripts/jean.js`: peças do ritmo do Jean (`JEAN.chega`, `vai`, `giraSai`, `virada`, `desenha`, `respira`, `lerpB`/`caixa`/`blurCaixa`, `q60`, `CASCATA`).
- `scripts/render.mjs`: renderiza o HTML quadro a quadro (`--fps 60 --sub 4`: motion blur por mistura de 4 amostras; `--mbps 14`: bitrate alto), em partes paralelas.
- `scripts/checar_ritmo.py`: formato, bitrate, maior pausa, corte seco, início dos sons e duração de cada cena.
- `scripts/keyframes.mjs`: uma imagem por cena para aprovação, com aviso de texto fora da área segura (no palco único confere a página inteira).
- `scripts/prancha.py`: prancha numerada.
- `scripts/detectar_pausas.py`: pausas da narração → início de cada cena.
- `scripts/checar_saltos.py`: saltos e trechos congelados.

## Material do Kayke (onde fica cada coisa)

| O que | Caminho | No GitHub? |
| --- | --- | --- |
| Foto do Kayke (original) | `assets/kayke-foto.jpg` | sim |
| Avatar do Kayke (recorte redondo) | `assets/kayke-avatar.jpg` | sim |
| Cursor de mãozinha (fundo transparente) | `assets/cursor-mao.png` | sim |
| Efeitos sonoros do Kayke (Epidemic Sound) | `assets/sons/` | **não** (licença). `assets/sons/lista.json` guarda os ids e `python3 scripts/baixar_sons.py` baixa tudo de novo |
| Kit de sons do Jean (originais) | `sons-jean/` | sim |
| Ícones do Kayke (304 PNG 1024x1024, por categoria) | `assets/icones-kayke/<categoria>/<nome>.png` | sim |

- **Foto e avatar:** só em vídeo do perfil dele (card do fechamento, avatar do perfil). Nunca em vídeo de cliente nem na série marcas.
- **Cursor:** sempre que o vídeo tiver clique, usar a mãozinha dele (`assets/cursor-mao.png`), nunca a seta do sistema nem uma bolinha. O cursor só aparece para clicar, e o clique dispara a próxima cena.
- **Ícones:** 304 no traço dele (linha fina azul #2F7BFF, quadrado arredondado branco com sombra suave, fundo #F2F2F2). Categorias: beleza 25, casa 10, casamento 8, comida 31, compras 5, educacao 30, esporte 25, festa 12, financas 31, geral 5, igreja 5, musica 5, negocios 18, pets 15, saude 29, tecnologia 20, viagem 30. Usar estes; quando faltar um ícone, pedir ao Kayke, não inventar.
- **Sons:** primeiro os dele (`assets/sons/`); o kit `sons-jean/` é complemento para o que os dele não cobrirem.
- Se um desses arquivos não estiver no ambiente, pedir ao Kayke (ou rodar `scripts/baixar_sons.py` para os sons). Nunca trocar por um genérico sem avisar.

## Kit `sons-jean/` (equivalentes limpos dos efeitos do Jean)

17 efeitos originais, sintetizados por código (`sons-jean/gerar-sons.py`, determinístico) a partir dos tipos de efeito observados nos vídeos do Jean Lino. **Nenhum áudio foi extraído dos vídeos dele nem do material pago dele**, por isso podem ir para o GitHub. **WAV 48 kHz é o formato de uso** (começa no ataque, sem silêncio inicial); o MP3 é só para conferir (tem atraso de encoder e quebra a sincronia). Mapa completo em `sons-jean/README.md` e `sons-jean/lista.json`.

| Arquivo | Quando usar | Volume sugerido |
| --- | --- | --- |
| `pop-elemento.wav` | card/pílula/ícone entrando, só nos destaques | -14 dB sob narração |
| `pop-pilula-cta.wav` | pílula do CTA final entrando, no silêncio | -8 dB |
| `clique-seguir.wav` | Seguir virando Seguindo | -8 dB, no silêncio |
| `clique-maozinha.wav` | clique da mãozinha que dispara a cena | -16 dB sob narração |
| `tick-contador.wav` | passos de contador/slider, espaçado | -20 dB |
| `pop-cascata-1.wav` a `pop-cascata-5.wav` | cards/ícones/notificações em cascata, na ordem 1→5 (pitch subindo; repetir o 5 se passar de 5) | -16 dB sob narração |
| `whoosh-transicao.wav` | transição grande de cena, só nas viradas | -14 dB |
| `whoosh-circulo.wav` | círculo expandindo cobrindo a tela / troca de forma | -12 dB |
| `swoosh-scan.wav` | faixas de scan varrendo o card | -16 dB |
| `ding-check.wav` | check/confirmação/conclusão | -12 dB sob narração |
| `chime-logo.wav` | logo aparecendo / fechamento da marca | -10 dB |
| `boom-impacto.wav` | explosão de cor/logo, virada forte (único acima da narração) | -4 dB |
| `riser-virada.wav` | 0,8 s antes da virada, terminando no frame da troca | -14 dB crescendo |

**Regras de som (valem para qualquer efeito):**

1. **Som no mesmo frame do movimento.** Nada atrasado nem adiantado (por isso o WAV).
2. **Máximo 2 efeitos por transição.** Na maioria, 1 ou nenhum.
3. **Volume abaixo da narração**, exceto `boom-impacto.wav`.
4. **Se não tiver efeito bom e limpo para o momento, deixa sem efeito.** Efeito ruim é pior que silêncio.
5. **A música some ~1,5–2 s antes do CTA** (assinatura do Jean): o clique do Seguir e o pop da pílula entram no silêncio.
6. **Não colocar whoosh/pop em cada transição.** O ritmo é visual + narração + trilha; efeito discreto é exceção.
7. O kit é **complemento** de `assets/sons/`: se um som do Kayke servir melhor, usa o dele.
8. Efeito sonoro entra quando o vídeo tiver áudio (narração ou trilha) ou quando pedirem (regra 10).
