#!/usr/bin/env python3
"""Junta o vídeo mudo, a narração e os efeitos sonoros (os do vídeo do Spotify, poucos e baixos, só nos momentos principais) e uma música de fundo baixinha.
Uso: python3 audio.py <video-mudo.mp4> <saida.mp4>"""
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
mudo, saida = sys.argv[1:3]
DURACAO = 22.6
NARRACAO = AQUI / 'assets/narracao.wav'

# Sons da pasta "Ui sounds" (os mesmos do vídeo do Spotify, recortados de videos/2026-12-03-spotify/audio/efeitos-v3.wav).
# (segundo do vídeo em que o som deve bater, arquivo em assets/sfx, pico do som dentro do arquivo, volume)
EFEITOS = [
    (0.62, 'pancada.wav', 0.26, 0.7),   # as barras viram o pacote ("pop")
    (1.80, 'clique-a.wav', 0.11, 0.6),  # preço do Empório
    (2.02, 'clique-b.wav', 0.10, 0.6),  # preço do Central
    (2.24, 'clique-c.wav', 0.22, 0.6),  # preço do Vila
    (3.20, 'swoosh.wav', 0.08, 0.55),   # mergulho para o round 1
    (4.57, 'brilho.wav', 0.12, 0.55),   # "Código lido"
    (5.32, 'clique-d.wav', 0.11, 0.6),  # Vila fica verde na lista
    (8.30, 'pop.wav', 0.05, 0.6),       # selo "mais barato" (1º ponto no placar)
    (11.45, 'grave.wav', 0.21, 0.6),    # total cai para R$ 142,30 (2º ponto no placar)
    (14.95, 'pop.wav', 0.05, 0.5),      # 3º ponto no placar (Vila 3 × 0)
    (17.20, 'toque.wav', 0.06, 0.7),    # toque no coração
]
# Música de fundo baixinha (a mesma trilha feita do zero para o vídeo do Muse), abaixando quando a voz fala.
MUSICA = AQUI / 'assets/musica.wav'
MUSICA_DB = -16

args = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', str(NARRACAO), '-i', str(MUSICA)]
for _, arq, _, _ in EFEITOS:
    args += ['-i', str(AQUI / 'assets/sfx' / arq)]
f = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=%s,asplit=2[n][nsc]' % DURACAO,
     f'[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DURACAO},volume={MUSICA_DB}dB,'
     f'afade=t=in:d=0.4,afade=t=out:st={DURACAO - 1.2}:d=1.2[m0]',
     '[m0][nsc]sidechaincompress=threshold=0.05:ratio=2:attack=60:release=500[m]']
for i, (t, _, pico, vol) in enumerate(EFEITOS):
    d = int(max(0, t - pico) * 1000)
    f.append(f'[{i + 3}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={d}|{d}[e{i}]')
ent = '[n][m]' + ''.join(f'[e{i}]' for i in range(len(EFEITOS)))
f.append(f'{ent}amix=inputs={len(EFEITOS) + 2}:normalize=0:duration=first,atrim=0:{DURACAO},'
         'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
args += ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', saida]
subprocess.run(args, check=True)
print('pronto:', saida)
