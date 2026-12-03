# Tipo: série marcas (vídeo diário de marca famosa)

Série diária do @kayke.hs: toda manhã uma sessão agendada escreve a **pauta** de um vídeo sobre uma marca famosa, o Kayke junta as imagens (da internet ou geradas com IA), e o motion roda dentro da tela de um notebook (foto com tela verde). Base: `instagram/swipe.md`.

## Exceção da regra 3 (vale só neste arquivo)

A regra 3 do `SKILL.md` ("nada copiado, nunca usar marca de outra empresa") **não vale aqui**: este tipo usa o nome e o logo de marcas de terceiros, porque a marca famosa é o gancho. Por isso:

- O vídeo é sempre apresentado como **projeto não oficial / feito com IA**, na legenda de toda pauta.
- Nunca inventar comentário, parceria ou pedido da marca ("a marca comentou...").
- Nada de venda: sem preço, oferta, CTA de compra nem "comenta QUERO".
- A regra 1 continua: **keyframes aprovados antes de renderizar**.

## O que o swipe mostra (e o formato aplica)

1. **Marca famosa enchendo a tela já no primeiro quadro.** Resultado pronto, sem explicar processo.
2. **Gancho de 2–3 palavras com "Claude" + emoji** (ex.: "Claude cozinhou"). O compositor tira emoji do gancho; o Kayke coloca o emoji no editor do Instagram.
3. **Sem venda.** Todo reel de venda ficou abaixo da mediana.
4. **Cenário fixo** (mesmo notebook, mesma foto em todo vídeo): é a série reconhecível.
5. **Marca não repete em menos de 60 dias** (`pautas/marcas-usadas.md`).

## Formato

- Vídeo final 1080×1920, 30 fps, **15 a 25 s**, **sem narração**: o Kayke não narra por cima do motion. A mensagem vai nos textos curtos das cenas; a trilha o Kayke coloca no Instagram.
- `## Narração` só existe em **vídeo institucional** (pedido à parte). Se a seção existir, 65 a 105 palavras (25–40 s).
- Motion da tela renderizado em **1920×1200** (a tela do notebook é ~16:10). O compositor estica qualquer motion nos 4 cantos da tela, então render em outro tamanho deforma.
- Cores e visual da marca do dia (regra 2), mas só com o que for reconhecível: logo, cores, produto icônico.

## Fluxo

1. **Pauta**: a sessão diária escreve a pauta no formato de `references/pauta-modelo.md` (`## Marca`, `## Por que hoje`, `## Gancho`, `## Cenas`, `## Elementos 3D`, `## Legenda`; sem `## Narração` na série) e valida:
   `python3 motion-kaykehs/scripts/checar_pauta.py pauta.md pautas/marcas-usadas.md`
   Só segue com "Pauta OK". Corrija até passar (proibidas: black, preço, orçamento, desconto, promoção, % off, comenta quero).
   A pauta é salva em `pautas/AAAA-MM-DD-<slug>.md`; slug = a marca em minúsculas, sem acentos, espaços viram hífens, só `[a-z0-9-]` (ex.: "Café Três Corações" vira `cafe-tres-coracoes`).
2. **Elementos**: o Kayke junta as imagens listadas em `## Elementos 3D`, baixadas da internet (logo e produto oficiais, da página/kit de imprensa da marca) ou geradas com IA a partir dos prompts da pauta.
3. **Keyframes** a 1920×1200 (`scripts/keyframes.mjs` + `scripts/prancha.py`) e **aprovação** antes de renderizar.
4. **Render** a 1920×1200 (`scripts/render.mjs`), conferir com `scripts/checar_saltos.py`.
5. **Composição** no notebook:
   `python3 compor_tela.py motion.mp4 saida.mp4 [--fundo PNG] [--gancho TEXTO] [--zoom 1.06] [--audio ARQUIVO]`
   Série (sem narração): `python3 motion-kaykehs/scripts/compor_tela.py motion.mp4 saida.mp4 --gancho "Claude cozinhou"`
   `--audio` só em vídeo institucional com narração (o áudio vira a trilha em AAC; a duração continua a do motion). `--zoom` precisa ser 1.0 ou maior. Foto de fundo fora de 9:16 é ajustada sem distorcer, com faixas pretas.
   (fundo padrão: `motion-kaykehs/assets/serie-marcas/notebook-greenscreen.png`). Use o `## Gancho` da pauta como `--gancho`.
6. **Legenda**: a da pauta, sempre com "projeto não oficial / feito com IA". A sessão diária anexa `AAAA-MM-DD | Marca` (exatamente a primeira linha de `## Marca`) em `pautas/marcas-usadas.md` logo depois de `checar_pauta.py` imprimir `Pauta OK`, e então faz o commit. Ordem: checar, anexar, commit; nunca rodar o checador de novo depois de anexar. A primeira linha de `## Marca` é só o nome (sem parênteses, ":", "*", travessão; até 4 palavras).
