#!/usr/bin/env python3
"""Mixa os efeitos do kit sons-jean no vídeo roxo, no mesmo quadro do movimento.

Uso: python3 sons.py  (lê video-sem-som.mp4, grava motion-com-ia.mp4)
Tempos = início da cena (SCENES do video.html) + momento do movimento dentro da cena.
"""
import pathlib
import subprocess

AQUI = pathlib.Path(__file__).resolve().parent
KIT = AQUI.parents[1] / "motion-kaykehs" / "sons-jean"
DUR = 41.0

# segundo | arquivo | volume (dB) | o que acontece na tela
SONS = [
    (4.90, "pop-elemento.wav", -14, "c03: balão do pedido entra"),
    (7.40, "whoosh-circulo.wav", -12, "cloop: círculo abre a cena da bolinha"),
    (10.40, "whoosh-transicao.wav", -14, "cloop: bolinha decola e vira avião"),
    (12.15, "pop-elemento.wav", -14, "cloop: triângulo pousa nas letras"),
    (16.40, "pop-cascata-1.wav", -16, "c04: ícone cor"),
    (16.47, "pop-cascata-2.wav", -16, "c04: ícone texto"),
    (16.54, "pop-cascata-3.wav", -16, "c04: ícone movimento"),
    (22.60, "ding-check.wav", -12, "c06: check das telas aprovadas"),
    (34.50, "chime-logo.wav", -10, "c11: estrela da marca aparece"),
    (38.80, "clique-seguir.wav", -8, "c12: botão Seguir"),
]


def main():
    args = ["ffmpeg", "-y", "-v", "error", "-i", str(AQUI / "video-sem-som.mp4"),
            "-f", "lavfi", "-t", str(DUR), "-i", "anullsrc=r=48000:cl=stereo"]
    filtros, rotulos = [], ["[1:a]"]
    for i, (seg, arq, db, _) in enumerate(SONS):
        args += ["-i", str(KIT / arq)]
        ms = round(seg * 1000)
        filtros.append(f"[{i + 2}:a]volume={db}dB,adelay={ms}|{ms}[s{i}]")
        rotulos.append(f"[s{i}]")
    # +8 dB no total: sem narração, os volumes sugeridos (relativos à voz) ficam baixos demais
    filtros.append(f"{''.join(rotulos)}amix=inputs={len(rotulos)}:normalize=0:duration=first,volume=8dB,"
                   f"alimiter=limit=0.89[a]")
    args += ["-filter_complex", ";".join(filtros), "-map", "0:v", "-map", "[a]", "-c:v", "copy",
             "-c:a", "aac", "-b:a", "192k", "-t", str(DUR), "-movflags", "+faststart",
             str(AQUI / "motion-com-ia.mp4")]
    subprocess.run(args, check=True)
    print("pronto: motion-com-ia.mp4")


if __name__ == "__main__":
    main()
