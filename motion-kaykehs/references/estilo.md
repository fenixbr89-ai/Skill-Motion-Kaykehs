# Estilo visual

Vale para todos os tipos de vídeo. O arquivo do tipo (`tipos/`) acrescenta o que é específico.

## Cores

> **Padrão desde 2026-12-08: o vídeo do Muse.** Bege do Jolly, branco/off-white `#F5F5F5`, azul `#0A66E4` (destaque claro `#3D9BFF` no escuro) e preto. Fundo claro = off-white com brilho azul suave nos cantos, **sem pontilhado nem padrão**. Final escuro = preto puro. As regras abaixo sobre cor de marca valem só quando o Kayke pedir as cores do cliente.

- **Cores da marca do cliente (quando pedirem)** (logo, site, fachada, uniforme). Pegar os valores exatos (hex) do material do cliente.
- **Cliente sem marca definida:** perguntar. Se o cliente não souber, propor 2–3 paletas pelo ramo e deixar escolher:

| Ramo | Sugestão de destaque |
| --- | --- |
| Saúde, clínica, bem-estar | azul-petróleo, verde-água |
| Comida, delivery | vermelho, laranja, amarelo |
| Tecnologia, app | azul, violeta |
| Luxo, estética, joias | dourado, champanhe, preto |
| Indústria, oficina, construção | amarelo, laranja-segurança |
| Educação, curso | azul, roxo, verde |

- A skill **não tem paleta própria**: nunca usar uma cor "padrão" da skill no lugar da marca.
- Fundos alternando **escuro** (radial escuro com brilho da cor da marca atrás do elemento principal) e **claro** (off-white com brilho suave). Telas de cor sólida da marca para dar respiro.
- Texto sobre cor clara da marca: escuro. Sobre cor escura: branco.

## Tipografia

- **Só Inter Display / Inter em Bold/ExtraBold**, como no vídeo do Muse. **Nunca serifada, itálico ou peso fino (Light/Thin)**, nem em números, nem em palavras soltas, nem em CTA em maiúsculas. Números de lista vão dentro do ícone squircle azul, em branco.
- Títulos curtos em **2 linhas**, ~106 px em 1080 de largura, letter-spacing -0,035em.
- **Destaque da palavra-chave:** cor da marca (fundo escuro) ou peso mais forte (fundo claro).
- **Marca-texto, caixa ou faixa atrás do texto: só se pedirem.**
- Estilo "premium local": linha fina pequena em minúsculas + palavra grande em negrito ("quando a demanda" / "aperta...").
- **Texto com continuidade:** o texto das cenas é a própria narração, palavra por palavra, na ordem. Quando uma frase continua na cena seguinte, a cena começa com o conector em minúscula ("e descobre...", "e até compra...") e a anterior termina com vírgula; ponto só no fim da frase. Nada de títulos soltos que não batem com a fala.
- **No máximo 2 linhas de texto na tela ao mesmo tempo** (pedido do Kayke). Frase longa: 2 linhas com fonte um pouco menor, ou dividir em duas frases que se substituem.
- Nada para ler abaixo de 28 px (em 1080). No máximo ~5 palavras por linha de chamada: cortar palavras, nunca encolher.

## Composição

- Um assunto por cena, centralizado, empilhado na vertical.
- Logo do cliente **pequeno no canto superior esquerdo** de toda cena (se houver logo).
- Elementos 3D reais (perspective, preserve-3d, camadas de espessura), sempre com sombra suave e realista.
- **Cards flutuando à frente** do celular/objeto (translateZ extra ~110 px): o objeto inclinado nunca corta um card.
- Profundidade: ícones grandes desfocados nos cantos, closes com o fundo desfocado (blur 7 px, translateZ -160 px).
- O primeiro quadro já é o gancho (uma frase forte, o produto ou o resultado), nunca tela preta ou só logo.

## Área segura (Reels, TikTok, Shorts) em 1080×1920

- Todo o conteúdo da cena reduzido para **~74%** (origem x = 50%, y ≈ 800 px), com o **fundo sempre na tela inteira** (o fundo fica na camada de fora, nunca dentro do conteúdo reduzido).
- Textos e botões longe do **topo (220 px)**, da **legenda embaixo (420 px)**, da **direita (120 px, botões do app)** e da esquerda (60 px).
- Fora da área segura, só fundo e objeto sangrando para fora da tela.
- `scripts/keyframes.mjs` avisa quando um texto sai dessa área.

## O que NÃO fazer

- Efeitos que batem ou tremem: screen shake, slam, impacto com tremida.
- A cena inteira subindo/deslizando para cima como transição, ou a câmera subindo sozinha.
- Cenas paradas, quadros congelados, transições com tranco, cortes rápidos demais (1 s).
- Caixa, faixa ou marca-texto atrás das palavras sem pedido.
- Linhas decorativas no fundo, padrões, visual de "cartaz chapado" só com texto e ícones.
- Rabiscos, raios, linhas radiando, círculos ou anéis em volta de elementos, ícones, fotos e logos.
- Abertura de "alerta" com faixas zebradas.
- Cursor do mouse aparecendo em CTA.
- Logo oficial do WhatsApp: usar ícone genérico de balão.
- Marca, logo, layout ou textos de outras empresas, ou ficar parecido demais com a referência.
- Recursos do produto que o cliente não confirmou.
- Cara de "vídeo gerado": todo elemento entrando com o mesmo fade + subida, todas as cenas entrando do mesmo jeito, título que continua deslizando depois de assentar.
