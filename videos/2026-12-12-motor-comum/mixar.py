#!/usr/bin/env python3
"""Mixa narração + efeitos do kit sons-jean e junta ao vídeo renderizado (sem música).

Uso: python3 mixar.py video-sem-som.mp4 narracao.wav tempos-e-sons.json saida.mp4 [--stems pasta/]

- Narração: 48 kHz estéreo, loudnorm -16 LUFS (pico -1,5 dBTP). Sempre por cima.
- Efeitos: WAV do kit (começam no ataque), atrasados para o quadro exato (quadro60/60 s) e com o ganho do json.
  O barramento de efeitos passa por um sidechaincompress disparado pela narração: se um efeito cair
  junto com a fala, ele abaixa sozinho e a voz continua clara.
- Vídeo copiado sem recompressão; áudio AAC 48 kHz 192 kb/s; duração = a do vídeo.
"""
import json
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]


def dur(arq):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq],
                                capture_output=True, text=True, check=True).stdout)


def main():
    a = sys.argv[1:]
    stems = None
    if "--stems" in a:
        i = a.index("--stems"); stems = Path(a[i + 1]); del a[i:i + 2]
    video, narr, js, out = a
    sons = json.load(open(js))["sons"]
    D = dur(video)
    ins = ["-i", video, "-i", narr]
    fx = []
    for k, s in enumerate(sons):
        ins += ["-i", str(RAIZ / s["arquivo"])]
        ms = round(s["quadro60"] / 60 * 1000)
        fx.append(f"[{k + 2}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms},volume={s['db']}dB[f{k}]")
    f = [f"[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur={D}[narr]",
         "[narr]asplit=3[n1][n2][n3]"] + fx
    f.append("".join(f"[f{k}]" for k in range(len(sons))) + f"amix=inputs={len(sons)}:normalize=0:duration=longest,volume=6dB,apad=whole_dur={D}[fxm]")
    f.append("[fxm][n2]sidechaincompress=threshold=0.03:ratio=4:attack=5:release=180:makeup=1[fxd]")
    f.append("[fxd]asplit=2[fx1][fx2]")
    f.append("[n1][fx1]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89:level=false,atrim=0:" + f"{D}[mix]")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", ";".join(f), "-map", "0:v", "-map", "[mix]",
           "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{D}", "-movflags", "+faststart"]
    if stems:
        stems.mkdir(parents=True, exist_ok=True)
        cmd += [out, "-map", "[n3]", "-t", f"{D}", str(stems / "narracao.wav"), "-map", "[fx2]", "-t", f"{D}", str(stems / "efeitos.wav")]
    else:
        cmd[cmd.index("-filter_complex") + 1] = ";".join(f).replace("[narr]asplit=3[n1][n2][n3]", "[narr]asplit=2[n1][n2]").replace("[fxd]asplit=2[fx1][fx2]", "[fxd]anull[fx1]")
        cmd += [out]
    subprocess.run(cmd, check=True)
    print(f"pronto: {out}  ({D:.2f} s, {len(sons)} efeitos)")


if __name__ == "__main__":
    main()
