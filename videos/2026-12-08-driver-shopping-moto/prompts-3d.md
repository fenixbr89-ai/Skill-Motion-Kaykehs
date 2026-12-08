# Prompts 3D — Driver Shopping, aluguel de moto

Mesmo estilo das mãos e da chave que o Kayke gerou: render 3D macio, fundo branco liso.

## Regras para todas as imagens

- **Fundo:** branco puro `#FFFFFF`, liso, sem sombra no chão. Se o gerador fizer PNG transparente, melhor ainda.
- **Sem texto e sem números** na imagem. Números e valores eu coloco no código (o gerador erra letra).
- **Objeto centralizado**, inteiro, com bastante margem em volta. Nada cortado na borda.
- **Formato:** 1:1, o maior tamanho que o gerador der (2048 px ideal).
- **Cores da marca:** amarelo `#FFCB05`, amarelo escuro `#F3A900`, preto `#0A0A0A`, prata/cromado.
- Salvar com o **código** do nome do arquivo (ex.: `A05-escudo.png`) para eu saber onde vai.

## Estilo base (colar no fim de todo prompt)

```
3D render, soft clay and glossy plastic materials, smooth rounded shapes, premium app-icon style, studio lighting with soft key light from top-left, subtle rim light, gentle ambient occlusion, centered, isolated on a pure flat white background #FFFFFF, no ground shadow, no text, no letters, no numbers, no logo, color palette: brand yellow #FFCB05, deep yellow #F3A900, matte black #0A0A0A, brushed silver, high detail, 2048x2048
```

## Ícones da marca (aparecem desfocados nos cantos e nos cards)

Mesmo formato para todos: quadrado de cantos bem arredondados (squircle) amarelo brilhante, com o símbolo em preto em alto-relevo.

| Código | Arquivo | Cena |
| --- | --- | --- |
| A01 | `A01-icone-coracao.png` | 1 (sonho) |
| A02 | `A02-icone-carteira.png` | 2, 5 |
| A03 | `A03-icone-documento.png` | 2 |
| A04 | `A04-icone-calendario.png` | 6, 7 |
| A05 | `A05-icone-escudo.png` | 5 |
| A06 | `A06-icone-relogio.png` | 6 |
| A07 | `A07-icone-telefone.png` | 10 |

```
A01: a glossy yellow squircle app icon (rounded square, very round corners, slightly thick like a button), with a black embossed heart symbol in the center
A02: a glossy yellow squircle app icon (rounded square, very round corners, slightly thick like a button), with a black embossed wallet symbol in the center
A03: a glossy yellow squircle app icon (rounded square, very round corners, slightly thick like a button), with a black embossed paper document symbol in the center
A04: a glossy yellow squircle app icon (rounded square, very round corners, slightly thick like a button), with a black embossed calendar symbol in the center
A05: a glossy yellow squircle app icon (rounded square, very round corners, slightly thick like a button), with a black embossed shield with check mark symbol in the center
A06: a glossy yellow squircle app icon (rounded square, very round corners, slightly thick like a button), with a black embossed clock symbol in the center
A07: a glossy yellow squircle app icon (rounded square, very round corners, slightly thick like a button), with a black embossed telephone handset symbol in the center
```

## Objetos de cada cena

**B01: cena 1, "o sonho da moto própria".** Nuvem de pensamento com uma moto dentro (a foto real da moto entra por cima no código).
```
a soft 3D thought bubble cloud, glossy white and light yellow, puffy rounded shape, with small trailing bubbles at the bottom left, empty inside
```

**B02: cena 2, "sem entradas mirabolantes".** Pilha de dinheiro bloqueada.
```
a neat stack of generic yellow and black banknotes (no real currency design, no text) with a big glossy red circular prohibition sign floating in front of it
```

**B03: cena 2, alternativa.** Cofre/porquinho vazio virado de lado.
```
a cute glossy black piggy bank with yellow details, lying on its side, empty, with a small yellow coin falling out
```

**B04: cena 5, "nenhum real de caução".** Escudo de proteção.
```
a thick glossy 3D shield, matte black body with a yellow #FFCB05 rim, a big yellow check mark embossed in the center
```

**B05: cena 6, "20 primeiros dias".** Calendário de mesa sem números (eu escrevo "20" por cima).
```
a 3D desk calendar, black base with two yellow binder rings on top, blank white page with no numbers and no text, slightly tilted toward the viewer
```

**B06: cena 7, "depois, apenas R$ 55".** Etiqueta de preço com seta para baixo.
```
a glossy yellow 3D price tag with a round hole and a short black string, a big black arrow pointing down floating next to it, blank tag with no text
```

**B07: cena 7, alternativa.** Moedas descendo.
```
three stacks of glossy yellow gold coins, decreasing in height from left to right like a descending bar chart, coins with plain faces and no symbols
```

**B08: cena 8, "plano de 36 meses".** Bandeira de chegada.
```
a 3D checkered finish flag on a short black pole, the checker pattern in yellow #FFCB05 and black, waving softly
```

**B09: cena 8, alternativa.** Ampulheta.
```
a 3D hourglass with a black frame and yellow sand, most of the sand already in the bottom chamber
```

**B10: cena 9, as mãos com chaveiro amarelo** (a mesma arte que você já fez, só trocando o chaveiro vermelho por amarelo).
```
two 3D cartoon hands, the left hand in a navy blue sleeve handing a motorcycle key to the open right hand in a grey sleeve, the key has a black rubber head and a silver blade, a yellow #FFCB05 rubber key tag hanging from a metal ring with a small black motorcycle silhouette on the tag, no text on the tag
```

**B11: cena 10, CTA.** Celular com balão de conversa.
```
a 3D smartphone floating slightly tilted, black body, blank dark screen, with two glossy yellow chat bubbles popping out of the screen, generic chat bubbles, no app logo
```

## Logo

**L01: logo DS como ícone de app 3D** (só se o gerador aceitar a logo como imagem de referência). Mandar também a logo original em PNG.
```
turn the attached logo into a 3D app icon: a thick glossy black squircle (rounded square) with the logo embossed on the front in its original colors (silver D, yellow S, yellow shopping cart), soft studio light, centered on a pure flat white background, keep the logo exactly as it is, do not change letters or shapes
```

## Prioridade

1. Logo em PNG (L01 se der).
2. B04, B05, B06, B08 (um objeto principal por cena).
3. A01 a A07 (ícones dos cantos).
4. O resto é opcional.
