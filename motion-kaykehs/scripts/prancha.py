#!/usr/bin/env python3
"""Junta os keyframes numa prancha única com as cenas numeradas.

Uso: python3 prancha.py keyframes/ prancha.jpg [--colunas 5] [--largura 300] [--fundo 111111]
"""
import argparse
import pathlib

from PIL import Image, ImageDraw, ImageFont


def fonte(tam):
    for nome in ("Inter-Bold.ttf", "DejaVuSans-Bold.ttf", "Arial Bold.ttf"):
        try:
            return ImageFont.truetype(nome, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pasta")
    ap.add_argument("saida")
    ap.add_argument("--colunas", type=int, default=5)
    ap.add_argument("--largura", type=int, default=300, help="largura de cada miniatura")
    ap.add_argument("--fundo", default="111111")
    a = ap.parse_args()

    imgs = sorted(p for p in pathlib.Path(a.pasta).iterdir() if p.suffix.lower() in (".png", ".jpg", ".jpeg"))
    if not imgs:
        raise SystemExit("nenhuma imagem na pasta")

    w = a.largura
    primeira = Image.open(imgs[0])
    h = round(w * primeira.height / primeira.width)
    gap, rotulo = 24, 44
    cols = min(a.colunas, len(imgs))
    linhas = -(-len(imgs) // cols)
    W = cols * w + (cols + 1) * gap
    H = linhas * (h + rotulo) + (linhas + 1) * gap
    prancha = Image.new("RGB", (W, H), "#" + a.fundo)
    d = ImageDraw.Draw(prancha)
    f = fonte(26)

    for i, p in enumerate(imgs):
        c, l = i % cols, i // cols
        x = gap + c * (w + gap)
        y = gap + l * (h + rotulo + gap)
        im = Image.open(p).convert("RGB").resize((w, h), Image.LANCZOS)
        prancha.paste(im, (x, y + rotulo))
        d.text((x, y + 6), f"{i + 1:02d}", fill="#ffffff", font=f)

    prancha.save(a.saida, quality=92)
    print(f"prancha: {a.saida}  ({len(imgs)} cenas, {W}x{H})")


if __name__ == "__main__":
    main()
