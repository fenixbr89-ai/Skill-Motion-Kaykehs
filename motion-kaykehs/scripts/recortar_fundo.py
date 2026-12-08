"""Recorta o Jolly do fundo claro dos clipes gerados (sem bibliotecas extras: numpy + PIL).
Fundo = pixels claros e sem cor (cinza/branco) LIGADOS à borda do quadro (flood fill), assim
partes claras dentro do boneco não furam. Borda suavizada. Saída: WebP com transparência.
Uso: python3 recorte.py entrada_dir saida_dir [limiar_croma] [limiar_brilho]
"""
import sys, glob, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ent, sai = sys.argv[1], sys.argv[2]
CROMA = float(sys.argv[3]) if len(sys.argv) > 3 else 16
BRILHO = float(sys.argv[4]) if len(sys.argv) > 4 else 170
os.makedirs(sai, exist_ok=True)
for f in sorted(glob.glob(os.path.join(ent, '*.jpg'))):
    im = Image.open(f).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    croma = a.max(2) - a.min(2)
    lum = a.mean(2)
    cand = (croma < CROMA) & (lum > BRILHO)
    m = Image.fromarray(np.where(cand, 255, 0).astype(np.uint8)).copy()
    w, h = m.size
    pts = [(x, 0) for x in range(0, w, 6)] + [(x, h - 1) for x in range(0, w, 6)] + \
          [(0, y) for y in range(0, h, 6)] + [(w - 1, y) for y in range(0, h, 6)]
    for p in pts:
        if m.getpixel(p) == 255:
            ImageDraw.floodfill(m, p, 128)
    fundo = np.asarray(m) == 128
    alfa = Image.fromarray(np.where(fundo, 0, 255).astype(np.uint8))
    alfa = alfa.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    rgba = im.copy(); rgba.putalpha(alfa)
    rgba.save(os.path.join(sai, os.path.basename(f)[:-4] + '.webp'), quality=88)
print('ok', sai)
