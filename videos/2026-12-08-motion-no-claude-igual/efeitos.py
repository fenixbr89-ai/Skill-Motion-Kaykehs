#!/usr/bin/env python3
"""Mistura a narração com os efeitos sonoros do Kayke (assets/sfx, do Drive dele).

Uso: python3 efeitos.py <video-mudo.mp4> <narracao.wav> <saida.mp4>

Poucos efeitos, só nos momentos principais (o Kayke prefere poucos; ver exemplos.md).
Os tempos estão no tempo da referência e são convertidos para o tempo da narração pelo
mesmo MAPA_P do video.html.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

DURACAO = 60.5
SFX = Path(__file__).parent / 'assets' / 'sfx'


def mapa_p():
    html = (Path(__file__).parent / 'video.html').read_text()
    return json.loads(re.search(r'const MAPA_P = (\[.*?\]);', html).group(1))


def para_novo(o, m):
    for a, b in zip(m, m[1:]):
        if o <= b[0]:
            return a[1] + (b[1] - a[1]) * (o - a[0]) / (b[0] - a[0])
    return m[-1][1] + (o - m[-1][0])


# (tempo na referência, arquivo em assets/sfx, início no arquivo, duração, volume)
# Os arquivos do Kayke são pacotes com várias variações: cada entrada recorta só uma.
EFEITOS = [
    (0.18, 'swipe.mp3', 0.05, 0.40, 0.49),       # perguntas entrando
    (8.88, 'swipe.mp3', 1.25, 0.40, 0.49),       # clique em Novo projeto → tela do projeto
    (10.45, 'ui02.mp3', 0.0, 0.40, 0.63),        # primeiro arquivo cai na área
    (15.62, 'notif21.mp3', 0.0, 0.20, 0.63),     # começa a gravar
    (33.8, 'select_dry.mp3', 0.0, 0.75, 2.24),    # roteiro copiado
    (34.55, 'swipe.mp3', 2.45, 0.40, 0.49),      # abre a IA de áudio
    (42.3, 'ui02.mp3', 0.0, 0.40, 0.63),         # narracao.mp3 enviada
    (62.15, 'twinkle.mp3', 0.0, 2.0, 1.12),       # Pronto
    (63.05, 'notif01.mp3', 0.0, 0.40, 1.26),      # salvar enche
]


def main():
    mudo, narr, saida = sys.argv[1:4]
    m = mapa_p()
    args = ['ffmpeg', '-y', '-v', 'error', '-i', mudo, '-i', narr]
    filtros = ['[1:a]aresample=48000,volume=1.0[n]']
    for i, (t, nome, ini, dur, vol) in enumerate(EFEITOS):
        args += ['-i', str(SFX / nome)]
        d = int(max(0, para_novo(t, m)) * 1000)
        fade = min(0.15, dur / 3)
        filtros.append(f'[{i + 2}:a]atrim={ini}:{ini + dur},asetpts=PTS-STARTPTS,aresample=48000,'
                       f'aformat=channel_layouts=stereo,afade=t=out:st={dur - fade}:d={fade},'
                       f'volume={vol},adelay={d}|{d}[e{i}]')
        print(f'{nome:16s} {para_novo(t, m):6.2f}s')
    entradas = '[n]' + ''.join(f'[e{i}]' for i in range(len(EFEITOS)))
    filtros.append(f'{entradas}amix=inputs={len(EFEITOS) + 1}:normalize=0:duration=longest,apad=whole_dur={DURACAO},'
                   f'atrim=0:{DURACAO},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
    args += ['-filter_complex', ';'.join(filtros), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
             '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', str(DURACAO), saida]
    subprocess.run(args, check=True)
    print('pronto:', saida)


if __name__ == '__main__':
    main()
