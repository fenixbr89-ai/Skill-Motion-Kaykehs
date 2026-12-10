# Tipo: anúncio de app ("Motion App 3D")

Ofereça como opção sempre que o produto for um app ou plataforma.

## Coletar

Nome, logo em alta, cores, prints do app (inspiração para a interface), recursos reais, fotos reais (ex.: dono como motorista), links das lojas.

## Visual

- Cara de anúncio de app de marca grande, sem copiar ninguém.
- **Celular 3D realista** (`assets/celular-3d.js`): iPhone 390×844 com moldura de titânio em gradiente, bezel preto, ilha dinâmica, status 9:41, home bar, botões laterais, reflexo diagonal, 12 camadas de espessura (translateZ), sombra elíptica desfocada no chão.
- Perspectiva variada entre cenas: rotateX 6–12°, rotateY ±16–28°, rotateZ ±3–8°. Grande, sangrando pra fora da tela embaixo.
- **Interface do app feita em código**, bem acabada (só a interface: telas, botões, listas, cards). Tudo que é coisa do mundo real dentro ou fora da tela vem de **imagem buscada** (`references/imagens.md`): foto do produto, da loja, da pessoa, **mapa real** (recorte de OpenStreetMap com crédito) com rota preta e contorno branco por cima; carrinhos vistos de cima; painéis inferiores brancos com cantos 26 px; cards de motorista com foto real, placa e nota; notificações estilo iOS.
- Definir a cor do texto dentro da tela do app (senão herda branco em cena escura).
- **Cards flutuantes** brancos com sombra forte, translateZ ~110 px extra, sempre à frente.

## Roteiro típico (~15 cenas, 30–45 s)

1. Abertura só de texto (o gancho já no 1º quadro, nunca preto nem logo).
2. Tela da marca: fundo na cor da marca + selo do logo.
3–10. Cenas de app no celular, alternando com **closes** de um componente (celular desfocado atrás: blur 7 px, translateZ -160 px).
11. Pagamento: cartões 3D caindo em leque.
12. Tela só de texto ("Simples. Rápido. Seguro.").
13–15. Encerramento: logo, slogan, botões das lojas.

## Movimento específico

- Celular entra com mola (translateY 620 → 0, leve giro) e segue girando ~3°/s.
- Transição "mesmo celular, só a tela troca": mesma pose, mesmo mapa, câmera contínua.
- Rota se desenhando, carrinho andando na rota, contador de preço, digitação na busca, rodinha de horário.
