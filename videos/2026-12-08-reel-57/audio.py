#!/usr/bin/env python3
"""Junta o vídeo mudo, a narração (opção C) e os efeitos sonoros da pasta do Drive.
Uso: python3 audio.py mudo.mp4 assets/narracao.wav assets/sfx reel-57.mp4"""
import subprocess, sys

mudo, narracao, pasta, saida = sys.argv[1:5]
DURACAO = 12.5

# (segundo do vídeo, arquivo, início no arquivo, quanto usar, volume)
EFEITOS = [
    (1.70, 'roll.mp3', 0.00, 0.38, 0.35),           # dígitos do preço rolando
    (3.16, 'swipe.mp3', 0.10, 0.26, 0.30),          # câmera recua para o celular
    (4.25, 'open04.mp3', 0.00, 0.22, 0.45),         # etiqueta 1080x1920
    (4.93, 'confirm_dry.mp3', 0.00, 0.73, 0.55),    # pronto pra postar
    (5.48, 'open08.mp3', 0.10, 0.20, 0.60),         # card de mensagens
    (6.53, 'msg_clicky.mp3', 0.00, 0.69, 0.40),     # mensagem enviada
    (8.08, 'msg_soft.mp3', 0.00, 1.04, 0.40),       # vídeo pronto chegou
    (9.12, 'swipe.mp3', 1.34, 0.20, 0.30),          # cortina preta
    (11.40, 'confirm_short.mp3', 0.00, 0.63, 0.50), # clique no botão
    (11.50, 'twinkle.mp3', 0.00, 0.87, 0.22),       # botão fica azul
]

args = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', narracao]
for e in EFEITOS:
    args += ['-i', f'{pasta}/{e[1]}']
filtros = ['[1:a]aresample=48000,volume=1.0[n]']
for i, (t, _, ini, dur, vol) in enumerate(EFEITOS):
    d = int(t * 1000)
    filtros.append(f'[{i + 2}:a]aresample=48000,atrim={ini}:{ini + dur},asetpts=PTS-STARTPTS,'
                   f'afade=t=out:st={max(0, dur - 0.08)}:d=0.08,volume={vol},adelay={d}|{d}[e{i}]')
entradas = '[n]' + ''.join(f'[e{i}]' for i in range(len(EFEITOS)))
filtros.append(f'{entradas}amix=inputs={len(EFEITOS) + 1}:normalize=0:duration=longest,apad=whole_dur={DURACAO},'
               f'atrim=0:{DURACAO},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
args += ['-filter_complex', ';'.join(filtros), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-shortest', saida]
subprocess.run(args, check=True)
print('pronto:', saida)
