#!/usr/bin/env python3
"""Áudio do vídeo roxo: SEM música (decisão do Kayke). Só efeitos sonoros nos momentos-chave.

Uso: python3 sons.py   (lê video-sem-som.mp4 e grava motion-com-ia.mp4)

- Os tempos saem do ritmo.js (ORDEM em segundos): segundo = início da cena + momento do movimento dentro dela.
- Sem trilha de fundo: o ritmo vem das cenas curtas e do movimento.
- Efeitos: kit motion-kaykehs/sons-jean (WAV, começa no ataque = mesmo quadro do movimento), no máximo 2 por transição.
  Os sons do Epidemic do Kayke (assets/sons/) vêm primeiro quando estiverem disponíveis.
"""
import pathlib
import re
import subprocess

AQUI = pathlib.Path(__file__).resolve().parent
KIT = AQUI.parents[1] / "motion-kaykehs" / "sons-jean"
JS = (AQUI / "ritmo.js").read_text()

ORDEM = re.findall(r"\['(\w+)', ([\d.]+)\]", re.search(r"const ORDEM = \[(.*?)\];", JS, re.S).group(1))
INICIO, acc = {}, 0.0
for cena, b in ORDEM:
    INICIO[cena] = acc
    acc += float(b)
DUR = acc
CLIQUE = INICIO["s16"] + 1.3

# cena | tempo na cena (s) | arquivo | volume (dB) | o que acontece no mesmo quadro
SONS = [
    ("s01", 1.05, "pop-elemento.wav", -6, "palavra editado. vira a pílula roxa"),
    ("s03", 0.5, "pop-elemento.wav", -6, "balão da IA chega"),
    ("s08", 0.0, "whoosh-circulo.wav", -4, "círculo roxo cobre a tela (transição grande)"),
    ("s09", 0.1, "pop-cascata-1.wav", -8, "telas em cascata"),
    ("s09", 0.17, "pop-cascata-2.wav", -8, "telas em cascata"),
    ("s09", 0.24, "pop-cascata-3.wav", -8, "telas em cascata"),
    ("s09", 0.9, "ding-check.wav", -4, "check das telas aprovadas"),
    ("s14", 0.0, "whoosh-circulo.wav", -4, "círculo roxo sai da estrela e cobre a tela"),
    ("s14", 0.05, "chime-logo.wav", -2, "estrela da marca chega"),
    ("s16", 0.5, "pop-pilula-cta.wav", -2, "botão Seguir chega"),
    ("s16", 1.3, "clique-seguir.wav", 0, "clique da mãozinha: Seguir vira Seguindo"),
]


def main():
    args = ["ffmpeg", "-y", "-v", "error", "-i", str(AQUI / "video-sem-som.mp4"),
            "-f", "lavfi", "-t", f"{DUR}", "-i", "anullsrc=r=48000:cl=stereo"]
    filtros, rotulos, n = [], ["[1:a]"], 2
    for k, (cena, lt, arq, db, nota) in enumerate(SONS):
        seg = INICIO[cena] + lt
        args += ["-i", str(KIT / arq)]
        ms = round(seg * 1000)
        filtros.append(f"[{n}:a]aresample=48000,volume={db}dB,adelay={ms}|{ms}[s{k}]")
        rotulos.append(f"[s{k}]")
        n += 1
        print(f"{seg:7.3f}s  {arq:22s} {nota}")
    filtros.append(f"{''.join(rotulos)}amix=inputs={len(rotulos)}:normalize=0:duration=first,alimiter=limit=0.89[a]")
    args += ["-filter_complex", ";".join(filtros), "-map", "0:v", "-map", "[a]", "-c:v", "copy",
             "-c:a", "aac", "-b:a", "192k", "-t", f"{DUR}", "-movflags", "+faststart", str(AQUI / "motion-com-ia.mp4")]
    subprocess.run(args, check=True)
    print(f"pronto: motion-com-ia.mp4 ({DUR:.3f} s, sem música)")


if __name__ == "__main__":
    main()
