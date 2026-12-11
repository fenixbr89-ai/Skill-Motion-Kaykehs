---
name: motion-kaykehs
description: Cria vídeos motion (anúncios, criativos, reels, vinhetas, aulas) para qualquer tipo de negócio: app, empresa local, curso, loja, serviço, profissional, lançamento. Use sempre que pedirem um vídeo, criativo ou motion. Traz o estilo, o fluxo keyframes → aprovação → vídeo, um catálogo de efeitos de câmera e os scripts para renderizar HTML/CSS 3D quadro a quadro.
---

# Motion Kayke.hs

Vídeos motion feitos **do zero** em HTML/CSS 3D, renderizados quadro a quadro, com cara de anúncio de marca grande, movimento fluido e ritmo calmo.

**Prioridade:** o pedido da pessoa > o tipo de vídeo (`references/tipos/`) > o estilo padrão (`references/estilo.md`).

**Vídeos do Instagram @kayke.hs:** usar `references/estilo-jeanlino.md` (3 formatos, ritmo rápido, motion blur, texto digitado, fechamento Seguir → Seguindo + CTA com palavra-chave). Nesses vídeos ele vale em cima das regras 5, 6 e 10 e de `movimento.md`, no que conflitar. **Sempre** assistir antes ao vídeo de referência do formato escolhido em `videos/referencias/jeanlino/` (o README diz qual usar para cada tema).

## Regras que valem sempre

1. **Imagens antes do vídeo.** Primeiro as telas estáticas (keyframes) de cada cena e a prancha numerada. **Nunca renderizar antes da aprovação**, nem quando o estilo de um vídeo pronto mudar.
2. **Cores do cliente.** Usar as cores da marca de quem o vídeo é. Sem marca definida, perguntar ou propor uma paleta pelo ramo (`references/estilo.md`). Nunca uma paleta fixa da skill.
3. **Nada copiado.** Referências (vídeos, sites, prints) servem só para ritmo e estilo. Nunca usar marca, logo, layout ou texto de outra empresa. **Exceção:** `references/tipos/serie-marcas.md` (série de marca famosa, sempre "projeto não oficial").
4. **Nada inventado.** Só recursos, fotos e dados reais do cliente. O que não estiver confirmado, avisar.
5. **Sem tremer:** sem screen shake, sem palavras batendo na tela (slam), sem cortes de 1 s, sem cena parada.
6. **Fluidez:** easing suave em tudo, transições de 0,5–0,8 s sobrepostas, velocidade contínua na emenda.
7. **Texto limpo:** sem caixa, faixa ou marca-texto atrás das palavras, **a menos que peçam**. Destaque padrão = cor da marca ou peso da fonte.
8. **Câmera:** por padrão, calma e contínua até o fim da cena. **Efeitos de câmera fortes só quando pedirem** (`references/camera.md`).
9. **Fundo limpo:** sem linhas, padrões, rabiscos, raios ou anéis em volta de elementos. Só sombra suave.
10. **Uma versão, sem marca d'água**, sem assinatura do criador nas cenas. Sem áudio, a menos que mandem a narração ou peçam trilha.
11. **Formato padrão:** 1080×1920, 30 fps (amostrado a 60 fps e mesclado, para motion blur). Aula em tela cheia: 1920×1080.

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
- `references/estilo-jeanlino.md`: estilo dos vídeos do Instagram @kayke.hs: as 9 técnicas de motion com tempos em quadros, o fechamento, os 3 formatos e a ordem de entrega.
- `references/movimento.md`: curvas, molas, texto, transições conectadas e clássicas.
- `references/camera.md`: catálogo de efeitos de câmera (modo calmo e modo "muito efeito").
- `references/fluxo.md`: briefing, aprovação, narração e áudio, ajustes.
- `references/tecnica.md`: como montar a página, render, variações em lote, legendas, bugs conhecidos.
- `references/checklist.md`: conferência antes de entregar.
- `references/exemplos.md`: **memória** dos vídeos aprovados (Mercado Pago e a referência de ritmo do Spotify Wrapped) e do que o Kayke já pediu ou rejeitou. Ler antes de começar um vídeo novo.

## Assets e scripts

- `assets/base-cenas.html`: esqueleto de vídeo (4 cenas, 12 s) com área segura, mola, texto palavra por palavra e 3 transições. Troque `MODO_CAMERA` para `'intensa'` para ver os efeitos de câmera. Copie e adapte.
- `assets/efeitos-jean.js`: os 44 efeitos do estilo @eujeanlino (entrada com blur e mola, whip, eco, digitação, odômetro, morph, olho de peixe, wipes, pixels, guias de design, fechamento Seguir -> Seguindo...). Catálogo em `references/estilo-jeanlino.md`.
- `assets/kayke-avatar.jpg` (recorte redondo) e `assets/kayke-foto.jpg` (original): a foto do Kayke. **Sempre** no card do fechamento (já é o padrão de `J.criaFechamento`). O nome no card é **Kayke.hs, sem @**.
- `assets/logos/`: logos **reais** de apps e lojas (iFood, Uber, Spotify, Shopee, Pix), em símbolo e em ícone de app (`app-<marca>.svg`). Quando um vídeo mostrar um app ou loja de verdade, usar sempre o logo real, nunca uma letra num quadrado. Para outra marca, buscar no Simple Icons (o README da pasta explica).
- `assets/cena-logo.html` (prévia: `assets/cena-logo.png`): **cena de logo aprovada pelo Kayke** (cena 12 do Sobra+). A cor da marca cobre a tela num círculo do centro, o logo nasce de um brilho, sobe e a frase entra letra por letra. Usar como padrão para a cena da marca. **Sem anéis ou círculos em volta do logo.**
- `assets/cursor-mao.png`: o cursor de mãozinha do Kayke (fundo transparente). **Sempre** que um vídeo tiver cursor ou clique, usar essa mão (`<div class="j-mao">` depois de `J.css`), nunca uma bolinha ou a seta do sistema.
- `assets/sons/`: os efeitos sonoros do Kayke (pasta dele no Drive). **Sempre** usar estes sons. Os arquivos não vão para o GitHub (licença Epidemic Sound); `lista.json` guarda os ids e `python3 scripts/baixar_sons.py` baixa de novo. Mixar com `scripts/sons.py` (linha `segundo | nome | volume | duração | adianto`).
- `assets/demo-jean.html`: todos esses efeitos funcionando, recriados das referências. Copie as cenas e adapte.
- `assets/fontes/`: Poppins e Playfair Display itálico (fontes do estilo, licença OFL).
- `assets/camera.js`: os efeitos de câmera prontos (`camera(el, 'orbita', x)`).
- `assets/celular-3d.js`: celular 3D realista (`criarCelular(pai).pose({...})`).
- `scripts/render.mjs`: renderiza o HTML quadro a quadro (60 → 30 fps com motion blur), em partes paralelas.
- `scripts/keyframes.mjs`: uma imagem por cena para aprovação, com aviso de texto fora da área segura.
- `scripts/prancha.py`: prancha numerada.
- `scripts/detectar_pausas.py`: pausas da narração → início de cada cena.
- `scripts/checar_saltos.py`: saltos e trechos congelados.
