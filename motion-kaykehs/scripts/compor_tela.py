#!/usr/bin/env python3
"""Compõe um vídeo motion (1920x1200) dentro da tela verde de uma foto de notebook.

O vídeo ganha perspectiva para encaixar nos 4 cantos da tela, um push-in lento
(zoom de 1.00 até --zoom) e um gancho em texto no topo. Saída 1080x1920 @ 30 fps,
com a mesma duração do motion. Com --audio, a narração entra como trilha (AAC), cortada
ou completada com silêncio para durar o mesmo que o vídeo; sem --audio a saída não tem áudio.

Uso: python3 compor_tela.py motion.mp4 saida.mp4 [--fundo PNG] [--gancho TEXTO] [--zoom 1.06] [--audio ARQUIVO] [--encaixe esticar|barras]
"""
import argparse
import pathlib
import re
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LARGURA, ALTURA, FPS = 1080, 1920, 30
FUNDO_PADRAO = pathlib.Path(__file__).resolve().parent.parent / "assets" / "serie-marcas" / "notebook-greenscreen.png"
VERDE_TELA = "0x2ED611"
EMOJI = re.compile(
    "[\U0001F000-\U0001FAFF\U00002600-\U000027BF\U00002300-\U000023FF\U00002B00-\U00002BFF"
    "\U0001F1E6-\U0001F1FF\U0000FE0F\U0000200D\U000020E3]"
)


def _maior_componente(mascara):
    """Rotula componentes 4-conexos por runs + union-find e devolve a máscara do maior."""
    h = mascara.shape[0]
    pai = []

    def raiz(i):
        while pai[i] != i:
            pai[i] = pai[pai[i]]
            i = pai[i]
        return i

    runs_ant, todas = [], []  # run = (x0, x1, id)
    for y in range(h):
        linha = np.concatenate(([0], mascara[y].astype(np.int8), [0]))
        d = np.diff(linha)
        ini, fim = np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]
        runs = []
        for x0, x1 in zip(ini, fim):
            rid = len(pai)
            pai.append(rid)
            for a0, a1, aid in runs_ant:
                if a0 < x1 and x0 < a1:
                    pai[raiz(rid)] = raiz(aid)
            runs.append((x0, x1, rid))
            todas.append((y, x0, x1, rid))
        runs_ant = runs
    if not todas:
        return None
    area = {}
    for y, x0, x1, rid in todas:
        r = raiz(rid)
        area[r] = area.get(r, 0) + (x1 - x0)
    melhor = max(area, key=area.get)
    saida = np.zeros_like(mascara, dtype=bool)
    for y, x0, x1, rid in todas:
        if raiz(rid) == melhor:
            saida[y, x0:x1] = True
    return saida


def achar_tela(img):
    """Cantos (TL, TR, BR, BL) do maior bloco verde da imagem."""
    a = np.asarray(img.convert("RGB")).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mascara = (g > 120) & (g > r * 1.4) & (g > b * 1.4)
    bloco = _maior_componente(mascara)
    if bloco is None:
        raise ValueError("nenhuma tela verde encontrada na imagem")
    ys, xs = np.nonzero(bloco)
    soma, dif = xs + ys, xs - ys
    tl = (int(xs[soma.argmin()]), int(ys[soma.argmin()]))
    br = (int(xs[soma.argmax()]), int(ys[soma.argmax()]))
    tr = (int(xs[dif.argmax()]), int(ys[dif.argmax()]))
    bl = (int(xs[dif.argmin()]), int(ys[dif.argmin()]))
    return [tl, tr, br, bl]


def limpar_gancho(texto):
    """Remove emoji do gancho. Devolve (texto limpo, houve_emoji)."""
    limpo = EMOJI.sub("", texto)
    houve = limpo != texto
    return re.sub(r"\s+", " ", limpo).strip(), houve


def fonte_bold(tam):
    for nome in ("Inter-Bold.ttf", "DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf", "Arial Bold.ttf"):
        try:
            return ImageFont.truetype(nome, tam)
        except OSError:
            continue
    print("Aviso: nenhuma fonte bold encontrada; usando a fonte padrão do Pillow (o gancho pode ficar feio).", file=sys.stderr)
    try:
        return ImageFont.load_default(size=tam)
    except (TypeError, OSError):
        return ImageFont.load_default()


def desenhar_gancho(texto, caminho):
    """PNG transparente 1080x1920 com o gancho branco, centralizado em y≈260."""
    img = Image.new("RGBA", (LARGURA, ALTURA), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    tam = 88
    while True:
        f = fonte_bold(tam)
        linhas, atual = [], ""
        for pal in texto.split():
            teste = (atual + " " + pal).strip()
            if d.textlength(teste, font=f) <= LARGURA - 140 or not atual:
                atual = teste
            else:
                linhas.append(atual)
                atual = pal
        linhas.append(atual)
        if len(linhas) <= 3 or tam <= 40:
            break
        tam -= 6
    alt = int(tam * 1.2)
    y = 260 - alt * len(linhas) // 2
    for ln in linhas:
        x = (LARGURA - d.textlength(ln, font=f)) / 2
        d.text((x, y), ln, font=f, fill=(255, 255, 255, 255), stroke_width=max(3, tam // 14), stroke_fill=(0, 0, 0, 255))
        y += alt
    img.save(caminho)


def duracao(caminho):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(caminho)],
        capture_output=True, text=True, check=True,
    ).stdout
    return float(out.strip())


def expandir(cantos, px):
    """Afasta os 4 cantos do centro em px pixels (mata a borda verde)."""
    cx = sum(p[0] for p in cantos) / 4
    cy = sum(p[1] for p in cantos) / 4
    saida = []
    for x, y in cantos:
        sx = 1 if x >= cx else -1
        sy = 1 if y >= cy else -1
        saida.append((x + sx * px, y + sy * px))
    return saida


def ajustar_fundo(caminho):
    """Encaixa a foto dentro de 1080x1920 sem distorcer, completando com preto."""
    img = Image.open(caminho).convert("RGB")
    esc = min(LARGURA / img.width, ALTURA / img.height)
    novo = img.resize((max(1, round(img.width * esc)), max(1, round(img.height * esc))), Image.LANCZOS)
    tela = Image.new("RGB", (LARGURA, ALTURA), (0, 0, 0))
    tela.paste(novo, ((LARGURA - novo.width) // 2, (ALTURA - novo.height) // 2))
    return tela


def recortar_tela(bg):
    """Foto RGBA com a tela transparente. A máscara pega também o verde escuro da borda
    (onde o verde se mistura com a moldura) e cresce 3 px, para não sobrar linha verde."""
    a = np.asarray(bg.convert("RGB")).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bloco = _maior_componente((g > 60) & (g > r * 1.3) & (g > b * 1.3))
    if bloco is None:
        raise ValueError("nenhuma tela verde encontrada na imagem")
    tela = Image.fromarray((bloco * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7))
    rgba = bg.convert("RGBA")
    rgba.putalpha(Image.eval(tela, lambda v: 255 - v))
    return rgba


def compor(motion, saida, fundo, gancho, zoom, audio=None, encaixe="esticar"):
    if zoom < 1.0:
        raise ValueError(f"--zoom precisa ser 1.0 ou maior (recebi {zoom}).")
    dur = duracao(motion)
    bg = ajustar_fundo(fundo)
    tl, tr, br, bl = expandir(achar_tela(bg), 6)
    with tempfile.TemporaryDirectory() as tmp:
        bg_png = pathlib.Path(tmp) / "fundo.png"
        gancho_png = pathlib.Path(tmp) / "gancho.png"
        recortar_tela(bg).save(bg_png)
        if gancho:
            desenhar_gancho(gancho, gancho_png)
        else:
            Image.new("RGBA", (LARGURA, ALTURA)).save(gancho_png)
        # o frame inteiro do motion (qualquer proporção, sem corte) é esticado a 1080x1920
        # e o perspective o leva aos 4 cantos da tela
        # "barras": completa o motion com preto até a proporção da tela (não estica nem corta)
        pad = ""
        if encaixe == "barras":
            asp = ((tr[0] - tl[0]) + (br[0] - bl[0])) / ((bl[1] - tl[1]) + (br[1] - tr[1]))
            pad = (f"pad=w='max(iw,ceil(ih*{asp:.5f}/2)*2)':h='max(ih,ceil(iw/{asp:.5f}/2)*2)':"
                   "x='(ow-iw)/2':y='(oh-ih)/2':color=black,")
        persp = (
            f"perspective=x0={tl[0]}:y0={tl[1]}:x1={tr[0]}:y1={tr[1]}:"
            f"x2={bl[0]}:y2={bl[1]}:x3={br[0]}:y3={br[1]}:sense=destination:interpolation=linear"
        )
        zexpr = f"1+({zoom}-1)*t/{dur:.4f}"
        fc = (
            f"[0:v]fps={FPS},{pad}scale={LARGURA}:{ALTURA},setsar=1,format=yuv444p,{persp}[m];"
            f"[1:v]format=rgba[b];"
            f"[m][b]overlay=format=auto,format=yuv420p,"
            f"scale=w='{LARGURA}*({zexpr})':h='{ALTURA}*({zexpr})':eval=frame:flags=bicubic,"
            f"crop={LARGURA}:{ALTURA}[z];"
            f"[z][2:v]overlay=format=auto,format=yuv420p[v]"
        )
        if audio:
            fc += f";[3:a]aresample=48000,apad,atrim=0:{dur:.4f}[a]"
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(motion),
            "-loop", "1", "-framerate", str(FPS), "-i", str(bg_png),
            "-loop", "1", "-framerate", str(FPS), "-i", str(gancho_png),
        ]
        if audio:
            cmd += ["-i", str(audio)]
        cmd += ["-filter_complex", fc, "-map", "[v]"]
        cmd += ["-map", "[a]", "-c:a", "aac", "-b:a", "192k"] if audio else ["-an"]
        cmd += [
            "-t", f"{dur:.3f}", "-r", str(FPS),
            "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", str(saida),
        ]
        subprocess.run(cmd, check=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("motion", help="vídeo motion (1920x1200)")
    ap.add_argument("saida", help="vídeo final 1080x1920")
    ap.add_argument("--fundo", default=str(FUNDO_PADRAO), help="foto do notebook com tela verde")
    ap.add_argument("--gancho", default="", help="texto de gancho no topo")
    ap.add_argument("--zoom", type=float, default=1.06, help="zoom final do push-in (1.00 = sem zoom)")
    ap.add_argument("--audio", default=None, help="áudio (wav/mp3/m4a, ou o próprio mp4 com som) para usar no vídeo")
    ap.add_argument("--encaixe", choices=["esticar", "barras"], default="esticar",
                    help="esticar (padrão, motion já no tamanho da tela) ou barras (completa com preto, ex.: motion 16:9)")
    a = ap.parse_args()

    gancho = ""
    if a.gancho:
        gancho, houve = limpar_gancho(a.gancho)
        if houve:
            print("Aviso: emoji removido do gancho (a fonte não os renderiza).", file=sys.stderr)
    try:
        compor(a.motion, a.saida, a.fundo, gancho, a.zoom, a.audio, a.encaixe)
    except (ValueError, subprocess.CalledProcessError) as e:
        sys.exit(f"Erro ao compor: {e}")
    print(f"Pronto: {a.saida}")


if __name__ == "__main__":
    main()
