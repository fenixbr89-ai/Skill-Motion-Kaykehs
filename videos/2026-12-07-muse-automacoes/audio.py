#!/usr/bin/env python3
"""Junta o vídeo mudo, a narração, a música bem baixinha (abaixa mais quando a voz fala) e os efeitos.
Uso: python3 audio.py <video-mudo.mp4> <saida.mp4>"""
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
mudo, saida = sys.argv[1:3]
DURACAO = 36.6
NARRACAO = AQUI / 'assets/narracao.wav'
VOL_EFEITOS = 0.65     # sem música de fundo; efeitos 35% mais baixos (pedido do Kayke)

PASSOS = [4.15, 6.10, 8.00, 10.70, 13.25, 15.30, 19.25, 22.95, 27.05, 29.90]
# (segundo do vídeo, arquivo em assets/sfx, quanto usar em s, volume)
EFEITOS = [
    (0.00, 'logo.mp3', 2.2, 0.50),       # intro: som de abertura
    (0.30, 'abrir.mp3', 0.6, 0.40),      # notificação do Muse aparece
] + [(t, 'swipe.mp3', 0.7, 0.16) for t in PASSOS] + [   # troca de passo, bem baixinho
    (5.30, 'mensagem.mp3', 0.9, 0.35),   # 01 resposta no WhatsApp
    (7.25, 'mensagem.mp3', 0.9, 0.30),   # 02 resposta no Direct
    (14.15, 'pedido.mp3', 1.2, 0.40),    # 05 publicado
    (28.65, 'feito.mp3', 1.0, 0.25),     # 09 loja mais barata
    (32.40, 'escuro.mp3', 1.6, 0.40),    # entra a tela escura
    (34.90, 'seguir.mp3', 0.3, 0.60),    # Seguir -> Seguindo
]

args = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', str(NARRACAO)]
for _, arq, _, _ in EFEITOS:
    args += ['-i', str(AQUI / 'assets/sfx' / arq)]
f = [
    '[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=%s[n]' % DURACAO,
]
for i, (t, _, dur, vol) in enumerate(EFEITOS):
    d = int(t * 1000)
    f.append(f'[{i + 2}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{dur},'
             f'afade=t=out:st={max(0, dur - 0.25)}:d=0.25,volume={vol * VOL_EFEITOS:.3f},adelay={d}|{d}[e{i}]')
ent = '[n]' + ''.join(f'[e{i}]' for i in range(len(EFEITOS)))
f.append(f'{ent}amix=inputs={len(EFEITOS) + 1}:normalize=0:duration=first,atrim=0:{DURACAO},'
         'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
args += ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', saida]
subprocess.run(args, check=True)
print('pronto:', saida)
