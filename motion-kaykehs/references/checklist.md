# Checklist de entrega

## Antes de renderizar

- [ ] Keyframes aprovados (uma imagem por cena, na ordem) e nenhum aviso de área segura do `keyframes.mjs`.
- [ ] Ritmo do `references/ritmo-jean.md`: palco único, nenhuma cena acima de 3 s, evento a cada 0,7–1,5 s, transformação de um elemento na próxima cena só em algumas cenas, saídas variadas, um objeto visual por ideia.
- [ ] Componentes do 21st.dev mandados pelo Jarvis adaptados para o tempo do vídeo; nenhum Typewriter nem Text Highlight.
- [ ] Conteúdo um pouco menor dentro do quadro (margem segura do Instagram), sem enfeite de editor, sem tela de computador.
- [ ] Nada copiado de outra marca; nada inventado sobre o produto (o que não foi confirmado foi avisado).
- [ ] Textos e botões dentro da área segura (topo 220 px, base 420 px, direita 120 px, esquerda 60 px em 1080×1920).
- [ ] Fundo ocupa a tela inteira em todas as cenas e transições (sem retângulo aparecendo).
- [ ] Logo pequeno no canto superior esquerdo (se houver logo). Sem assinatura do criador nem marca d'água.
- [ ] Cards sempre à frente do celular/objeto, nunca cortados.
- [ ] Sem linhas no fundo, anéis, raios, rabiscos, slam ou tremida.
- [ ] Cores da marca do cliente (nenhuma cor "padrão" da skill).
- [ ] Sem caixa/marca-texto atrás do texto, a menos que tenham pedido.
- [ ] Câmera no modo combinado (calma ou muito efeito) e nunca parada.
- [ ] IDs de SVG únicos por cena.

## Depois de renderizar

- [ ] `checar_ritmo.py`: 1080×1920, 60 fps, bitrate ≥ 10 Mbps (ou CRF 18–20), maior pausa ≤ 0,7 s, corte seco nenhum, cenas ≤ 3 s, sons no quadro do movimento.
- [ ] Quadro do clique: o anterior com Seguir, o do clique com Seguindo, sem mistura (contadores idem, sem dígito fantasma). Texto de botão, pílula e card centralizado nos dois estados.
- [ ] Som: narração da Manus + efeitos (máx. 2 por transição) + trilha sumindo antes do CTA (ou o que o Kayke decidiu para o vídeo).
- [ ] Entregar com a duração total e a duração de cada cena.
- [ ] `checar_saltos.py` sem picos isolados (salto no 1º quadro de transição) e sem trechos congelados.
- [ ] Quadros antes/depois de cada transição conferidos.
- [ ] 1080×1920 (ou o formato pedido), 60 fps, H.264, yuv420p, faststart.
- [ ] Narração (se houver) sincronizada: cada cena começa logo depois da frase anterior; final segura ~0,8 s.
- [ ] Uma única versão, sem marca d'água.
- [ ] Prancha numerada junto para mostrar ao cliente.
