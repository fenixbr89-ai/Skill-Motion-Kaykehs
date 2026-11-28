# Tipo: empresa local ("Motion premium")

Para cliente que não é app: assistência técnica, loja, oficina, clínica, salão, restaurante, prestador de serviço.

## Estrutura

1. **Problema** em fundo escuro com brilho radial na cor da marca. Abrir com **ícone 3D + pergunta direta** ("sua empilhadeira parou no meio do turno?").
2. **Virada** com o logo (logo em ícone 3D, sem linhas radiando).
3. **Solução** em fundo claro: serviços, diferenciais, prova (fotos reais, marcas atendidas, números confirmados).
4. **CTA** de contato.

## Visual

- Texto pequeno e em minúsculas: linha fina pequena + palavra grande em negrito.
- **Ícones 3D brilhantes** na cor da marca: squircle com gradiente, brilho no topo, sombra colorida, flutuando; ícones grandes desfocados nos cantos para profundidade.
- **Cards de vidro** (glassmorphism: fundo translúcido, backdrop-filter blur, borda clara de 1 px) girando em perspectiva 3D.
- Elementos aprovados: medidor com ponteiro indo ao vermelho, ícones virando X, carrossel 3D de marcas, foto real em card 3D inclinado, contador de bateria 0 → 100%, celular com borda neon e chat "digitando...", lente circular com notificações empilhando.

## CTA final

- Logo em ícone 3D, @ do perfil do cliente, "chame no whatsapp agora".
- Botão grande na cor da marca: **"Chamar no WhatsApp"** com ícone genérico de balão (não o logo oficial).
- Cada contato numa **caixa** com ícone de telefone na cor da marca, **NOME** em cima e número grande.
- Sem cursor. Sem verde se a marca não usa verde.

## Fotos do cliente

Só as que o cliente indicar. Recortar na vertical, ampliar com nitidez (Lanczos + unsharp) e usar zoom leve para não perder qualidade:

```bash
ffmpeg -i foto.jpg -vf "scale=-1:2400:flags=lanczos,unsharp=5:5:0.8" foto_hd.jpg
```

## Variações por ramo

| Ramo | Gancho (pergunta) | Ícones/elementos |
| --- | --- | --- |
| Assistência técnica | "seu celular apagou do nada?" | bateria 0 → 100%, ícone de ferramenta, medidor |
| Restaurante/delivery | "bateu a fome agora?" | prato em card 3D, cronômetro de entrega, cardápio em cascata |
| Clínica/estética | "quer resultado sem dor de cabeça?" | agenda girando, antes/depois em cards (só fotos reais autorizadas) |
| Loja | "procurando X com preço justo?" | produtos em carrossel 3D, etiqueta com contador de preço |
| Oficina/serviço | "seu carro fez aquele barulho?" | medidor ao vermelho, ícones virando X → check |
