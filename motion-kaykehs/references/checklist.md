# Checklist de entrega

## Antes de renderizar

- [ ] Keyframes e prancha aprovados.
- [ ] Nada copiado de outra marca; nada inventado sobre o produto (o que não foi confirmado foi avisado).
- [ ] Textos e botões dentro da área segura (topo 220 px, base 420 px, direita 120 px, esquerda 60 px em 1080×1920).
- [ ] Fundo ocupa a tela inteira em todas as cenas e transições (sem retângulo aparecendo).
- [ ] Logo pequeno no canto superior esquerdo (se houver logo). Sem assinatura do criador nem marca d'água.
- [ ] Cards sempre à frente do celular/objeto, nunca cortados.
- [ ] Sem linhas no fundo, anéis, raios, rabiscos, slam ou tremida.
- [ ] Nenhum produto, objeto, mão, pessoa, lugar ou mapa desenhado em CSS/SVG: só fotos do cliente ou imagens buscadas, com créditos em `creditos.md`.
- [ ] Cores da marca do cliente (nenhuma cor "padrão" da skill).
- [ ] Sem caixa/marca-texto atrás do texto, a menos que tenham pedido.
- [ ] Câmera no modo combinado (calma ou muito efeito) e nunca parada.
- [ ] IDs de SVG únicos por cena.

## Depois de renderizar

- [ ] `checar_saltos.py` sem picos isolados (salto no 1º quadro de transição) e sem trechos congelados.
- [ ] Quadros antes/depois de cada transição conferidos.
- [ ] 1080×1920 (ou o formato pedido), 30 fps, H.264, yuv420p, faststart.
- [ ] Narração (se houver) sincronizada: cada cena começa logo depois da frase anterior; final segura ~0,8 s.
- [ ] Uma única versão, sem marca d'água.
- [ ] Prancha numerada junto para mostrar ao cliente.
