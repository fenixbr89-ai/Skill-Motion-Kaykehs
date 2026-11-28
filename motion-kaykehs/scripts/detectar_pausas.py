#!/usr/bin/env python3
"""Detecta as pausas da narração e sugere o início de cada cena.

Uso: python3 detectar_pausas.py narracao.mp3 [--ruido -35] [--min 0.25] [--atraso 0.05] [--final 0.8]
     [--adaptativo]  (usa o limiar medido pelo loudnorm em vez de um valor fixo)

Saída: lista de frases (início–fim) e, para cada frase, o início sugerido da cena que começa nela:
0,05 s depois que a frase anterior termina (a transição cai na pausa). O vídeo termina ~0,8 s
depois da última fala.
"""
import argparse
import json
import re
import subprocess


def ffmpeg_stderr(argv):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *argv], capture_output=True, text=True).stderr


def duracao(arq):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq],
                         capture_output=True, text=True).stdout
    return float(out.strip())


def limiar_adaptativo(arq):
    err = ffmpeg_stderr(["-i", arq, "-map", "0:a", "-af", "loudnorm=print_format=json", "-f", "null", "-"])
    j = json.loads(err[err.rindex("{"):err.rindex("}") + 1])
    return float(j["input_thresh"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--ruido", type=float, default=-35.0, help="dB abaixo do qual é silêncio")
    ap.add_argument("--min", type=float, default=0.25, help="pausa mínima em segundos")
    ap.add_argument("--atraso", type=float, default=0.05, help="cena começa X s depois da frase anterior")
    ap.add_argument("--final", type=float, default=0.8, help="segura X s depois da última fala")
    ap.add_argument("--adaptativo", action="store_true")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()

    ruido = limiar_adaptativo(a.audio) if a.adaptativo else a.ruido
    err = ffmpeg_stderr(["-i", a.audio, "-map", "0:a", "-af", f"silencedetect=noise={ruido}dB:d={a.min}",
                         "-f", "null", "-"])
    total = duracao(a.audio)
    ini = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", err)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    silencios = list(zip(ini, fim + [total] * (len(ini) - len(fim))))

    # frases = trechos entre silêncios
    frases, cursor = [], 0.0
    for s, e in silencios:
        s = max(0.0, s)
        if s - cursor > 0.05:
            frases.append((cursor, s))
        cursor = e
    if total - cursor > 0.05:
        frases.append((cursor, total))

    cenas = []
    for i, (s, e) in enumerate(frases):
        inicio = 0.0 if i == 0 else frases[i - 1][1] + a.atraso
        cenas.append({"frase": i + 1, "fala_inicio": round(s, 3), "fala_fim": round(e, 3),
                      "cena_inicio": round(inicio, 3)})
    fim_video = round(frases[-1][1] + a.final, 3) if frases else total

    if a.json:
        print(json.dumps({"limiar_db": ruido, "frases": cenas, "fim_video": fim_video}, ensure_ascii=False, indent=2))
        return
    print(f"limiar: {ruido:.1f} dB   pausa mínima: {a.min}s   duração do áudio: {total:.2f}s\n")
    print(" frase   fala (início–fim)    cena começa em")
    for c in cenas:
        print(f"  {c['frase']:>3}   {c['fala_inicio']:6.2f} – {c['fala_fim']:6.2f}      {c['cena_inicio']:6.2f}")
    print(f"\nfim do vídeo: {fim_video:.2f}s")
    print("Junte frases da mesma cena: a cena começa no 'cena começa em' da primeira frase dela.")


if __name__ == "__main__":
    main()
