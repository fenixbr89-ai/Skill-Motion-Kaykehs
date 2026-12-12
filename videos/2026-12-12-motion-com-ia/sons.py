#!/usr/bin/env python3
"""Áudio final do vídeo roxo: narração do Kayke + efeitos nos momentos-chave + trilha de fundo que cai antes do CTA.

Uso: python3 sons.py   (lê video-sem-som.mp4, narracao.wav e trilha.mp3; grava motion-com-ia.mp4)

- Narração: narracao.wav (30,24 s), começa no quadro 0. O respiro depois de "bolinha de novo" sai (0,75 s de silêncio). Normalizada para -16 LUFS. O ritmo.js tem os tempos de cada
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
DUR = 30.07
CORTE_EM, CORTE = 13.7, 0.75     # respiro cortado depois de "bolinha de novo" (silêncio de 13,7 a 14,45 s do narracao.wav)
TRILHA_INICIO = 16.22          # 20,43 (entrada da batida) - 4,21 (início de s04)
TRILHA_CAI = 26.93             # cai antes de "quer aprender?" (s15 começa em 27,18; a voz em 27,35)
TRILHA_DB = -16                # abaixo da narração

# segundo | arquivo | volume (dB) | o que acontece no mesmo quadro (tempo vindo do ritmo.js)
SONS = [
    (1.12, "pop-elemento.wav", -14, "palavra editado. vira a pílula roxa (PILL)"),
    (3.184, "pop-elemento.wav", -14, "balão da IA chega (at('s03', 0.5))"),
    (15.23, "whoosh-circulo.wav", -12, "círculo roxo cobre a tela (S.s08)"),
    (17.679, "pop-cascata-1.wav", -16, "telas em cascata"),
    (17.749, "pop-cascata-2.wav", -16, "telas em cascata"),
    (18.107, "ding-check.wav", -12, "check na palavra aprovo (TCK)"),
    (25.71, "boom-impacto.wav", -4, "estrela da marca explode e o roxo cobre a tela (S.s14), único acima da narração"),
    (25.76, "chime-logo.wav", -10, "estrela da marca assenta"),
    (28.567, "pop-pilula-cta.wav", -12, "botão Seguir chega (at('s16', 0.5))"),
    (29.45, "clique-seguir.wav", 0, "clique da mãozinha: Seguir vira Seguindo (CL), no silêncio"),
]


def main():
    args = ["ffmpeg", "-y", "-v", "error", "-i", str(AQUI / "video-sem-som.mp4"),
            "-i", str(AQUI / "narracao.wav"),
            "-ss", f"{TRILHA_INICIO}", "-t", f"{DUR}", "-i", str(AQUI / "trilha.mp3")]
    filtros = [
        f"[1:a]asplit=2[n1][n2];[n1]atrim=0:{CORTE_EM},afade=t=out:st={CORTE_EM - 0.02}:d=0.02[n1c];"
        f"[n2]atrim=start={CORTE_EM + CORTE},asetpts=PTS-STARTPTS,afade=t=in:d=0.02[n2c];[n1c][n2c]concat=n=2:v=0:a=1,"
        "aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo,"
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
