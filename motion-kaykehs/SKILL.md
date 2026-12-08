---
name: motion-kaykehs
description: Cria vídeos motion (anúncios, criativos, reels, vinhetas, aulas) para qualquer tipo de negócio: app, empresa local, curso, loja, serviço, profissional, lançamento. Use sempre que pedirem um vídeo, criativo ou motion. Traz o estilo, o fluxo keyframes → aprovação → vídeo, um catálogo de efeitos de câmera e os scripts para renderizar HTML/CSS 3D quadro a quadro.
---

# Motion Kayke.hs

Vídeos motion feitos **do zero** em HTML/CSS 3D, renderizados quadro a quadro, com cara de anúncio de marca grande, movimento fluido e ritmo calmo.

**Prioridade:** o pedido da pessoa > o tipo de vídeo (`references/tipos/`) > o estilo padrão (`references/estilo.md`).

## Regras que valem sempre

1. **Imagens antes do vídeo.** Primeiro as telas estáticas (keyframes) de cada cena e a prancha numerada. **Nunca renderizar antes da aprovação**, nem quando o estilo de um vídeo pronto mudar.
2. **Padrão visual = vídeo do Muse** (`videos/referencias/muse-meta-9x16.mp4`, pedido do Kayke em 2026-12-08). Paleta: bege do Jolly, branco/off-white `#F5F5F5`, azul `#0A66E4` e preto. Fonte só Inter Display/Inter em negrito (sem serifa, sem itálico, sem peso fino). Fundo claro com brilho azul suave, sem pontilhado nem padrão; títulos centralizados; ícones squircle azuis; cards brancos com sombra; final escuro com o card de perfil "Seguir" → "Seguindo". Vídeo de referência de outra pessoa serve só para a estrutura: o visual é sempre o do Muse. Cor de marca do cliente só como detalhe (logo, foto) ou quando o Kayke pedir.
3. **Nada copiado.** Referências (vídeos, sites, prints) servem só para ritmo e estilo. Nunca usar marca, logo, layout ou texto de outra empresa. **Exceção:** `references/tipos/serie-marcas.md` (série de marca famosa, sempre "projeto não oficial").
4. **Nada inventado.** Só recursos, fotos e dados reais do cliente. O que não estiver confirmado, avisar.
5. **Sem tremer:** sem screen shake, sem palavras batendo na tela (slam), sem cortes de 1 s, sem cena parada.
6. **Fluidez:** easing suave em tudo, transições de 0,5–0,8 s sobrepostas, velocidade contínua na emenda.
7. **Texto limpo:** sem caixa, faixa ou marca-texto atrás das palavras, **a menos que peçam**. Destaque padrão = cor da marca ou peso da fonte.
8. **Câmera:** por padrão, calma e contínua até o fim da cena. **Efeitos de câmera fortes só quando pedirem** (`references/camera.md`).
9. **Fundo limpo:** sem linhas, padrões, rabiscos, raios ou anéis em volta de elementos. Só sombra suave.
10. **Uma versão, sem marca d'água**, sem assinatura do criador nas cenas. Sem áudio, a menos que mandem a narração ou peçam trilha.
11. **Texto na tela: no máximo 2 linhas por vez.** Frase longa vira 2 linhas mais curtas, ou duas frases em sequência (uma sai, a outra entra no mesmo lugar). Nunca 3 linhas ou mais, somando todos os textos visíveis da cena.
12. **Sem selo de modelo de IA** (ex.: "Claude Opus 5.5") no vídeo, mesmo que venha no roteiro. Só se o Kayke pedir de novo, com todas as letras.
13. **Formato padrão:** 1080×1920, 30 fps (amostrado a 60 fps e mesclado, para motion blur). Aula em tela cheia: 1920×1080.

## Fluxo (detalhe em `references/fluxo.md`)

1. **Briefing:** cliente, ramo, oferta, público, logo, cores, fotos reais, contatos, duração. Perguntar o que faltar de uma vez só.
2. **Tipo e estilo:** escolher o arquivo em `references/tipos/` e oferecer os estilos como múltipla escolha. Perguntar se querem câmera calma (padrão) ou **muitos efeitos de câmera**.
3. **Roteiro + narração:** texto corrido, sem números nem minutagem.
4. **Keyframes:** `scripts/keyframes.mjs` + `scripts/prancha.py` → mostrar e esperar aprovação.
5. **Descrição da animação** de cada cena, quando pedirem.
6. **Render:** `scripts/render.mjs`, depois conferir com `scripts/checar_saltos.py`.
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

- `references/estilo.md`: visual, cores, tipografia, área segura, o que não fazer.
- `references/movimento.md`: curvas, molas, texto, transições conectadas e clássicas.
- `references/camera.md`: catálogo de efeitos de câmera (modo calmo e modo "muito efeito").
- `references/fluxo.md`: briefing, aprovação, narração e áudio, ajustes.
- `references/tecnica.md`: como montar a página, render, variações em lote, legendas, bugs conhecidos.
- `references/checklist.md`: conferência antes de entregar.
- `references/exemplos.md`: **memória** dos vídeos aprovados (Muse, a referência principal em `videos/referencias/muse-meta-9x16.mp4`; Mercado Pago; e a referência de ritmo do Spotify Wrapped) e do que o Kayke já pediu ou rejeitou. Ler antes de começar um vídeo novo.

## Assets e scripts

- `assets/base-cenas.html`: esqueleto de vídeo (4 cenas, 12 s) com área segura, mola, texto palavra por palavra e 3 transições. Troque `MODO_CAMERA` para `'intensa'` para ver os efeitos de câmera. Copie e adapte.
- `assets/camera.js`: os efeitos de câmera prontos (`camera(el, 'orbita', x)`).
- `assets/celular-3d.js`: celular 3D realista (`criarCelular(pai).pose({...})`).
- `scripts/render.mjs`: renderiza o HTML quadro a quadro (60 → 30 fps com motion blur), em partes paralelas.
- `scripts/keyframes.mjs`: uma imagem por cena para aprovação, com aviso de texto fora da área segura.
- `scripts/prancha.py`: prancha numerada.
- `scripts/detectar_pausas.py`: pausas da narração → início de cada cena.
- `scripts/checar_saltos.py`: saltos e trechos congelados.
