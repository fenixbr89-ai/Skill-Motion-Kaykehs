#!/usr/bin/env python3
"""Junta o vídeo mudo, a narração e poucos efeitos sonoros.
Uso: python3 audio.py <video-mudo.mp4> <narracao.wav> <pasta-efeitos> <saida.mp4>"""
import subprocess
import sys

mudo, narracao, pasta, saida = sys.argv[1:5]
INICIO_NARRACAO = 1.6   # a narração começa depois da logo
DURACAO = 29.0

# (segundo do vídeo, arquivo, quanto usar, volume)
EFEITOS = [
    (0.05, 'ES_Hi-Tech GUI, Glassy, Blurry Tones 07 - Epidemic Sound.mp3', 1.45, 0.50),          # logo surge
    (1.25, 'ES_UI, Swipe 02 - Epidemic Sound.mp3', 0.26, 0.40),                                   # onda azul
    (10.15, 'ES_Futuristic Technology, UI Confirm Tone, Bright 02 - Epidemic Sound.mp3', 0.42, 0.45),  # aprovado
    (13.55, 'ES_Menu UI, Select, Notification 21 - Epidemic Sound.mp3', 0.29, 0.35),              # toque na Área Pix
    (15.90, 'ES_Text Message, Notification, Confirm, Round, Soft - Epidemic Sound.mp3', 1.20, 0.45),  # Pix enviado
    (21.80, 'SFX- Ui02.mp3', 0.40, 0.30),                                                         # logo final
]

args = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', narracao]
for _, arq, _, _ in EFEITOS:
    args += ['-i', f'{pasta}/{arq}']
ms = int(INICIO_NARRACAO * 1000)
filtros = [f'[1:a]aresample=48000,volume=0.9,adelay={ms}|{ms}[n]']
for i, (t, _, dur, vol) in enumerate(EFEITOS):
    d = int(t * 1000)
    filtros.append(f'[{i + 2}:a]aresample=48000,atrim=0:{dur},afade=t=out:st={max(0, dur - 0.08)}:d=0.08,'
                   f'volume={vol},adelay={d}|{d}[e{i}]')
entradas = '[n]' + ''.join(f'[e{i}]' for i in range(len(EFEITOS)))
filtros.append(f'{entradas}amix=inputs={len(EFEITOS) + 1}:normalize=0:duration=longest,apad=whole_dur={DURACAO},'
               'atrim=0:{0},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]'.format(DURACAO))
args += ['-filter_complex', ';'.join(filtros), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-shortest', saida]
subprocess.run(args, check=True)
print('pronto:', saida)
