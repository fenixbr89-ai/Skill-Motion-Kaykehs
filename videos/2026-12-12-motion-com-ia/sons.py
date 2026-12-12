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
CLIQUE = INICIO["c12b"] + 1.2

# cena | tempo na cena (s) | arquivo | volume (dB) | o que acontece no mesmo quadro
SONS = [
    ("c03", 0.6, "pop-elemento.wav", -6, "balão do pedido chega"),
    ("cpedido", 0.0, "whoosh-circulo.wav", -4, "círculo abre a cena do pedido (transição grande)"),
    ("c04", 0.3, "pop-cascata-1.wav", -8, "card cor (cascata)"),
    ("c04", 0.37, "pop-cascata-2.wav", -8, "card texto (cascata)"),
    ("c04", 0.44, "pop-cascata-3.wav", -8, "card movimento (cascata)"),
    ("c06", 1.0, "ding-check.wav", -4, "check das telas aprovadas"),
    ("c11", 0.0, "whoosh-circulo.wav", -4, "círculo da cor da marca cobre a tela (transição grande)"),
    ("c11", 0.3, "chime-logo.wav", -2, "estrela da marca chega"),
    ("c12b", 0.3, "pop-pilula-cta.wav", -2, "card do perfil com o Seguir chega"),
    ("c12b", 1.2, "clique-seguir.wav", 0, "clique da mãozinha: Seguir vira Seguindo"),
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
