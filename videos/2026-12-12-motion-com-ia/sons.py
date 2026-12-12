#!/usr/bin/env python3
"""Áudio final do vídeo roxo: narração do Kayke + efeitos nos momentos-chave + trilha de fundo que cai antes do CTA.

Uso: python3 sons.py   (lê video-sem-som.mp4, narracao.wav e trilha.mp3; grava motion-com-ia.mp4)

- Narração: narracao.wav (30,24 s), começa no quadro 0. Normalizada para -16 LUFS. O ritmo.js tem os tempos de cada
  palavra (NARR) e as cenas começam logo antes de cada frase.
- Trilha: trilha.mp3 (TremoxBeatz, "Crying for you", Pixabay, 94 BPM; fora do GitHub pela licença, pedir ao Jarvis se faltar). Trecho a partir de 16,22 s, para a entrada da
  batida (20,43 s da trilha) cair em 4,21 s, no início de "pega essa bolinha". Fica 16 dB abaixo da narração o tempo
  todo, entra com fade de 0,4 s e cai forte (fade de 0,25 s) antes do CTA "quer aprender?". O clique do Seguir fica no silêncio.
- Efeitos: kit motion-kaykehs/sons-jean (WAV: começa no ataque = mesmo quadro do movimento). No máximo 2 por transição.
  Abaixo da narração, menos o impacto da estrela. Os tempos são os mesmos do ritmo.js (conferidos no página).
"""
import pathlib
import subprocess

AQUI = pathlib.Path(__file__).resolve().parent
KIT = AQUI.parents[1] / "motion-kaykehs" / "sons-jean"
DUR = 31.0
TRILHA_INICIO = 16.22          # 20,43 (entrada da batida) - 4,21 (início de s04)
TRILHA_CAI = 27.68             # cai antes de "quer aprender?" (s15 começa em 27,93; a voz em 28,10)
TRILHA_DB = -16                # abaixo da narração

# segundo | arquivo | volume (dB) | o que acontece no mesmo quadro (tempo vindo do ritmo.js)
SONS = [
    (1.12, "pop-elemento.wav", -14, "palavra editado. vira a pílula roxa (PILL)"),
    (3.184, "pop-elemento.wav", -14, "balão da IA chega (at('s03', 0.5))"),
    (15.98, "whoosh-circulo.wav", -12, "círculo roxo cobre a tela (S.s08)"),
    (18.429, "pop-cascata-1.wav", -16, "telas em cascata"),
    (18.499, "pop-cascata-2.wav", -16, "telas em cascata"),
    (18.857, "ding-check.wav", -12, "check na palavra aprovo (TCK)"),
    (26.46, "boom-impacto.wav", -4, "estrela da marca explode e o roxo cobre a tela (S.s14), único acima da narração"),
    (26.51, "chime-logo.wav", -10, "estrela da marca assenta"),
    (29.357, "pop-pilula-cta.wav", -12, "botão Seguir chega (at('s16', 0.5))"),
    (30.2, "clique-seguir.wav", 0, "clique da mãozinha: Seguir vira Seguindo (CL), no silêncio"),
]


def main():
    args = ["ffmpeg", "-y", "-v", "error", "-i", str(AQUI / "video-sem-som.mp4"),
            "-i", str(AQUI / "narracao.wav"),
            "-ss", f"{TRILHA_INICIO}", "-t", f"{DUR}", "-i", str(AQUI / "trilha.mp3")]
    filtros = [
        "[1:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo,"
        f"apad=whole_dur={DUR}[voz]",
        f"[2:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,volume={TRILHA_DB}dB,"
        f"afade=t=in:st=0:d=0.4,afade=t=out:st={TRILHA_CAI}:d=0.25,apad=whole_dur={DUR}[tri]",
    ]
    rotulos, n = ["[voz]", "[tri]"], 3
    for k, (seg, arq, db, nota) in enumerate(SONS):
        args += ["-i", str(KIT / arq)]
        ms = round(seg * 1000)
        filtros.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[s{k}]")
        rotulos.append(f"[s{k}]")
        n += 1
        print(f"{seg:7.3f}s  {arq:22s} {db:4d} dB  {nota}")
    filtros.append(f"{''.join(rotulos)}amix=inputs={len(rotulos)}:normalize=0:duration=first,alimiter=limit=0.89[a]")
    args += ["-filter_complex", ";".join(filtros), "-map", "0:v", "-map", "[a]", "-c:v", "copy",
             "-c:a", "aac", "-b:a", "256k", "-t", f"{DUR}", "-movflags", "+faststart", str(AQUI / "motion-com-ia.mp4")]
    subprocess.run(args, check=True)
    print(f"pronto: motion-com-ia.mp4 ({DUR:.2f} s, narração + efeitos + trilha)")


if __name__ == "__main__":
    main()
