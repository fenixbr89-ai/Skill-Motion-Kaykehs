#!/usr/bin/env python3
"""Junta o vídeo mudo, a narração, a música bem baixinha (abaixa mais quando a voz fala) e os efeitos.
Uso: python3 audio.py <video-mudo.mp4> <saida.mp4>"""
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
mudo, saida = sys.argv[1:3]
DURACAO = 43.45
NARRACAO = AQUI / 'assets/narracao.wav'
MUSICA = AQUI / 'assets/musica.wav'
MUSICA_DB = -12        # baixa, mas dá pra ouvir (a -25 ele não ouviu)

# (segundo do vídeo, arquivo em assets/sfx, quanto usar em s, volume)  -- poucos, só nos momentos principais
EFEITOS = [
    (0.72, 'abrir.mp3', 0.5, 0.45),     # cartões de preço aparecem
    (2.55, 'logo.mp3', 1.8, 0.55),      # logo do Muse
    (8.80, 'gratis.mp3', 1.6, 0.40),    # selo R$ 0
    (9.00, 'swipe.mp3', 1.0, 0.30),     # chicote para as funções
    (21.50, 'pedido.mp3', 1.6, 0.55),   # "Pedido feito!"
    (26.60, 'mensagem.mp3', 1.2, 0.45), # resposta do Muse no chat
    (32.82, 'feito.mp3', 1.4, 0.25),    # "Feito."
    (33.00, 'escuro.mp3', 1.6, 0.45),   # entra a tela escura
    (38.93, 'seguir.mp3', 0.3, 0.60),   # Seguir -> Seguindo
]

args = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', str(NARRACAO), '-i', str(MUSICA)]
for _, arq, _, _ in EFEITOS:
    args += ['-i', str(AQUI / 'assets/sfx' / arq)]
f = [
    '[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=%s,asplit=2[n][chave]' % DURACAO,
    # música: volume baixo e abaixa mais (sidechain) enquanto a voz fala
    f'[2:a]aresample=48000,volume={MUSICA_DB}dB[m0]',
    '[m0][chave]sidechaincompress=threshold=0.05:ratio=2:attack=60:release=500[m]',
]
for i, (t, _, dur, vol) in enumerate(EFEITOS):
    d = int(t * 1000)
    f.append(f'[{i + 3}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{dur},'
             f'afade=t=out:st={max(0, dur - 0.25)}:d=0.25,volume={vol},adelay={d}|{d}[e{i}]')
ent = '[n][m]' + ''.join(f'[e{i}]' for i in range(len(EFEITOS)))
f.append(f'{ent}amix=inputs={len(EFEITOS) + 2}:normalize=0:duration=first,atrim=0:{DURACAO},'
         'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
args += ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', saida]
subprocess.run(args, check=True)
print('pronto:', saida)
