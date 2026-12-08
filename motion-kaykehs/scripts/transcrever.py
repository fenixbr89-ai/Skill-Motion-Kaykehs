#!/usr/bin/env python3
"""Transcreve a narração com o Whisper (openai/whisper) e dá o tempo de cada palavra.

Uso: python3 transcrever.py narracao.mp3 [--modelo small] [--idioma pt] [--saida narracao]

Saída:
  <saida>.words.json   [{"word", "start", "end"}, ...]  tempo de cada palavra, em segundos
  <saida>.frases.json  [{"texto", "start", "end"}, ...]  cada frase (segmento) do Whisper
  <saida>.srt          legenda pronta

Serve para: legenda palavra por palavra sincronizada com a voz, conferir se o texto falado bate com o
roteiro, e marcar o início das cenas na palavra exata (complementa detectar_pausas.py, que só vê silêncio).

Requisitos: pip install openai-whisper (traz o PyTorch) e ffmpeg. Na primeira vez o modelo é baixado
de openaipublic.azureedge.net (tiny 75 MB, base 145 MB, small 480 MB, medium 1,5 GB).
"""
import argparse
import json
import os
import sys


def srt_tempo(s):
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    seg, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{seg:02d},{ms:03d}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio")
    ap.add_argument("--modelo", default="small", help="tiny | base | small | medium | large-v3 (padrão: small)")
    ap.add_argument("--idioma", default="pt", help="código do idioma falado (padrão: pt)")
    ap.add_argument("--saida", help="prefixo dos arquivos de saída (padrão: o nome do áudio sem extensão)")
    a = ap.parse_args()

    try:
        import whisper
    except ImportError:
        sys.exit("Whisper não instalado. Rode: pip install openai-whisper")

    saida = a.saida or os.path.splitext(a.audio)[0]
    modelo = whisper.load_model(a.modelo)
    r = modelo.transcribe(a.audio, language=a.idioma, word_timestamps=True, fp16=False)

    palavras, frases = [], []
    for seg in r["segments"]:
        frases.append({"texto": seg["text"].strip(), "start": round(seg["start"], 3), "end": round(seg["end"], 3)})
        for w in seg.get("words", []):
            palavras.append({"word": w["word"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3)})

    with open(saida + ".words.json", "w", encoding="utf-8") as f:
        json.dump(palavras, f, ensure_ascii=False, indent=1)
    with open(saida + ".frases.json", "w", encoding="utf-8") as f:
        json.dump(frases, f, ensure_ascii=False, indent=1)
    with open(saida + ".srt", "w", encoding="utf-8") as f:
        for i, fr in enumerate(frases, 1):
            f.write(f"{i}\n{srt_tempo(fr['start'])} --> {srt_tempo(fr['end'])}\n{fr['texto']}\n\n")

    for fr in frases:
        print(f"{fr['start']:6.2f}–{fr['end']:6.2f}  {fr['texto']}")
    print(f"\n{len(palavras)} palavras → {saida}.words.json, {saida}.frases.json, {saida}.srt")


if __name__ == "__main__":
    main()
