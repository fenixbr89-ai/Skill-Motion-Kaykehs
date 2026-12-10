# Imagens: buscar, nunca desenhar

Pedido do Kayke (2026-12-10): **"não quero que você faça desenhos, procure na internet imagens"**.

## O que vem de imagem e o que fica em código

| Imagem real (do cliente ou buscada) | Código (HTML/CSS) |
| --- | --- |
| Produto, embalagem, comida, objeto | Interface do app: telas, listas, botões, cards, chips, textos |
| Pessoa, rosto (só se pedirem) | Celular 3D (`assets/celular-3d.js`) |
| Loja, prateleira, fachada, ambiente | Fundos lisos ou em degradê da cor da marca |
| Mapa (recorte real de OpenStreetMap) | Rota, pinos e etiquetas de preço por cima do mapa |
| Paisagem, cidade, textura real | Ícones de interface (coração, seta, check) |

Na dúvida: se é uma coisa do mundo real, é imagem.

**Mãos: não usar** (nem foto real, nem desenho). Para mostrar "escanear", "tocar" ou "segurar", use o celular 3D sozinho, com a ação acontecendo na tela.

## Onde buscar

1. **Fotos do cliente** sempre primeiro.
2. `scripts/buscar_imagens.py`: busca no **Openverse** (agrega Flickr, Wikimedia e outros, só licenças que permitem uso comercial) e, se não achar, no **Wikimedia Commons**.

```bash
python3 scripts/buscar_imagens.py "coffee bag" --out imagens/cafe --n 12
# baixa as candidatas em imagens/cafe/, monta imagens/cafe/prancha.jpg e grava imagens/cafe/creditos.json
```

3. Olhar a prancha, escolher, copiar a escolhida para `assets/` do vídeo e anotar em `creditos.md` (título, autor, licença, link).
4. Se a rede bloquear a busca ou nada servir: **avisar o Kayke e pedir a imagem** (ou a liberação do site). Nunca desenhar no lugar.

Buscar em inglês costuma achar mais ("supermarket shelf", "hand holding smartphone", "coffee bag").

## Cuidados

- **Marca de outra empresa:** produto com logo visível de outra marca não entra (regra "nada copiado"), a não ser que o vídeo seja sobre ela (`tipos/serie-marcas.md`). Preferir embalagem sem marca legível ou desfocar o rótulo.
- **Pessoas:** só fotos com licença livre; nada de rosto reconhecível de pessoa famosa.
- **Recortar o fundo** quando o objeto flutuar na cena: `rembg` (se instalado) ou máscara com Pillow; senão usar a foto inteira dentro de um card com cantos arredondados.
- **Resolução:** no mínimo a largura em que a imagem aparece × 2. Imagem pequena: `ffmpeg -vf "scale=-1:2400:flags=lanczos,unsharp=5:5:0.8"`.
- Mapa: recorte de OpenStreetMap com o crédito "© OpenStreetMap contributors" em `creditos.md`.
