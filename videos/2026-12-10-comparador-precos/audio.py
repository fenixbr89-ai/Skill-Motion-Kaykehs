#!/usr/bin/env python3
"""Junta o vídeo mudo, a narração e os efeitos sonoros (os mesmos do Muse, poucos, só nos momentos principais).
Uso: python3 audio.py <video-mudo.mp4> <saida.mp4>"""
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
mudo, saida = sys.argv[1:3]
DURACAO = 22.6
NARRACAO = AQUI / 'assets/narracao.wav'

# (segundo do vídeo, arquivo em assets/sfx, quanto usar em s, volume)
EFEITOS = [
    (1.70, 'abrir.mp3', 0.5, 0.45),     # as 3 etiquetas de preço aparecem
    (2.66, 'swipe.mp3', 1.0, 0.30),     # chicote para o celular
    (4.55, 'feito.mp3', 1.2, 0.30),     # "Código lido"
    (5.42, 'mensagem.mp3', 1.2, 0.40),  # os 3 preços pulam da tela
    (8.45, 'gratis.mp3', 1.6, 0.40),    # selo "mais barato"
    (11.45, 'pedido.mp3', 1.6, 0.50),   # total cai para R$ 142,30
    (17.20, 'seguir.mp3', 0.3, 0.60),   # toque no coração (favoritos)
    (17.90, 'escuro.mp3', 1.6, 0.45),   # entra a tela escura
]

args = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', str(NARRACAO)]
for _, arq, _, _ in EFEITOS:
    args += ['-i', str(AQUI / 'assets/sfx' / arq)]
f = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=%s[n]' % DURACAO]
for i, (t, _, dur, vol) in enumerate(EFEITOS):
    d = int(t * 1000)
    f.append(f'[{i + 2}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{dur},'
             f'afade=t=out:st={max(0, dur - 0.25)}:d=0.25,volume={vol},adelay={d}|{d}[e{i}]')
ent = '[n]' + ''.join(f'[e{i}]' for i in range(len(EFEITOS)))
f.append(f'{ent}amix=inputs={len(EFEITOS) + 1}:normalize=0:duration=first,atrim=0:{DURACAO},'
         'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
args += ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', saida]
subprocess.run(args, check=True)
print('pronto:', saida)
