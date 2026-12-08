#!/usr/bin/env python3
"""Junta narração + efeitos sonoros (pasta sfx/) no vídeo mudo. Uso: python3 mixar.py mudo.mp4 saida.mp4"""
import subprocess, sys
VID, OUT = sys.argv[1], sys.argv[2]
NARR = 'narracao-v2.wav'
# (segundo, arquivo, volume dB, duração máx.)
EF = [
    (0.22, 'notif_soft.mp3', -12, 1.0),     # barra aparece (notificação)
    *[(t, 'ui01.mp3', -14, 0.2) for t in (0.85, 0.97, 1.09, 1.21, 1.33)],  # digitando a SKILL.md
    (1.40, 'confirm_dry.mp3', -12, 1.2),    # selo "skill criada"
    (1.60, 'swipe.mp3', -14, 1.0),          # janela vira círculo
    (2.85, 'open01.mp3', -12, 1.0),         # perfil abre
    (2.60, 'riser.wav', -14, 2.8),          # seguidores subindo
    (6.60, 'close02.mp3', -10, 1.0),        # "não tanto assim"
    (7.30, 'close09.mp3', -10, 1.0),        # "um pouco menos"
    (8.02, 'close14.mp3', -9, 1.0),         # "tá, vai"
    *[(t, 'msg_clicky.mp3', -15, 0.8) for t in (8.85, 9.25, 9.65, 10.05, 10.45)],  # DMs
    (12.02, 'notif21.mp3', -10, 0.4),       # botão liga
    (14.55, 'twinkle.mp3', -12, 2.2),       # meta 10.000
    (18.08, 'confirm_short.mp3', -10, 1.2), # toque no Seguir
]
cmd = ['ffmpeg', '-v', 'error', '-y', '-i', VID, '-i', NARR]
for _, f, _, _ in EF: cmd += ['-i', f'sfx/{f}']
fl = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0dB[n]']
for i, (t, f, db, d) in enumerate(EF):
    ms = int(t * 1000)
    fl.append(f'[{i+2}:a]aresample=48000,aformat=channel_layouts=stereo,silenceremove=start_periods=1:start_threshold=-45dB,'
              f'atrim=0:{d},afade=t=out:st={max(0, d-0.15)}:d=0.15,volume={db}dB,adelay={ms}|{ms}[e{i}]')
ins = '[n]' + ''.join(f'[e{i}]' for i in range(len(EF)))
fl.append(f'{ins}amix=inputs={len(EF)+1}:normalize=0:duration=longest,alimiter=limit=0.95[a]')
cmd += ['-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
        '-t', subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VID]).decode().strip(),
        '-movflags', '+faststart', OUT]
subprocess.run(cmd, check=True)
print('pronto:', OUT)
