#!/usr/bin/env python3
"""Confere o vídeo final no padrão aprovado (Jean Lino / Íon, vídeo roxo de 12/12/2026).

Uso: python3 checar_ritmo.py video.mp4 [--html video.html]

Mede no MP4:
- formato: 1080x1920, 60 fps, bitrate (alvo 10–20 Mbps ou CRF 18–20);
- maior trecho quase parado (limite 0,7 s; o roxo ficou em 0,32 s);
- corte seco: pico de diferença num quadro só, sem vizinhos (virada de fundo espalhada em vários quadros não conta);
- início de cada efeito sonoro (para comparar com o frame do movimento).
Com --html, lista a duração de cada cena (window.SCENES) e avisa cena acima de 3 s.
"""
import json
import subprocess
import sys

import numpy as np

PARADO = 0.15      # diferença média por pixel (0–255, em 135x240 cinza) abaixo disso = quase parado
LIMITE_PARADO = 0.7


def sonda(arq):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                        "stream=codec_type,width,height,r_frame_rate:format=duration,bit_rate",
                        "-of", "json", arq], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def main():
    a = sys.argv[1:]
    if not a:
        print(__doc__)
        sys.exit(1)
    arq, html = a[0], (a[a.index("--html") + 1] if "--html" in a else None)
    info = sonda(arq)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    dur = float(info["format"]["duration"])
    fps = eval(v["r_frame_rate"])
    mbps = int(info["format"]["bit_rate"]) / 1e6
    tem_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    ok = lambda c: "ok" if c else "ATENÇÃO"
    print(f"formato: {v['width']}x{v['height']}, {fps:g} fps, {dur:.2f} s  [{ok(v['width'] == 1080 and v['height'] == 1920 and fps == 60)}]")
    print(f"bitrate: {mbps:.1f} Mbps  [{'ok' if mbps >= 10 else 'abaixo de 10 Mbps: ok só se foi CRF 18–20; para garantir, render.mjs --mbps 14'}]")

    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-vf", "scale=135:240,format=gray", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, 240, 135).astype(np.float32)
    d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
    run = best = fim = 0
    for i, x in enumerate(d):
        run = run + 1 if x < PARADO else 0
        if run > best:
            best, fim = run, i
    parado = best / fps
    print(f"maior trecho quase parado: {parado:.2f} s (até {fim / fps:.2f} s)  [{ok(parado <= LIMITE_PARADO)}]")
    cortes = [i for i in range(1, len(d) - 1) if d[i] > 30 and d[i] > 4 * max(d[i - 1], d[i + 1])]
    print(f"corte seco: {', '.join(f'{(i + 1) / fps:.2f} s' for i in cortes) or 'nenhum'}  [{ok(not cortes)}]")

    if tem_audio:
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-map", "0:a", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                             capture_output=True, check=True).stdout
        s = np.abs(np.frombuffer(pcm, np.int16).astype(np.float32))
        on = s > 20
        ini = [i / 8000 for i in range(1, len(s)) if on[i] and not on[max(0, i - 800):i].any()]
        print("início dos sons (com trilha contínua só o primeiro aparece): " + (", ".join(f"{x:.3f}" for x in ini) or "nenhum (ou trilha contínua)"))

    if html:
        from pathlib import Path
        js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();"
              f"await p.goto({json.dumps(Path(html).resolve().as_uri())});"
              "console.log(JSON.stringify(await p.evaluate(()=>window.SCENES.map(s=>[s.id,s.end-s.start]))));await b.close()})()")
        cenas = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
        print("cenas:")
        for cid, du in cenas:
            print(f"  {cid:10s} {du:.2f} s  [{ok(du <= 3.0)}]")


if __name__ == "__main__":
    main()
