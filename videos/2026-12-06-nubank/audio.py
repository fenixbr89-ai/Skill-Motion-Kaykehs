# Mixagem: narração + poucos efeitos da pasta "Ui sounds" (Drive), só nos momentos principais.
import subprocess, sys
OUT = 'mix.wav'
if '--so-voz' in sys.argv:
    OUT = 'mix-so-voz.wav'
S = 'sfx/'
# (arquivo, corte_ini, corte_fim, instante_no_video, volume)
CUES = [  # mesmos sons do Mercado Pago aprovado
    ('glassy',         0.20, 1.45, 0.05, 0.50),  # logo surge
    ('swipe',          0.12, 0.30, 2.84, 0.40),  # entrada do cartão
    ('select',         0.00, 0.29, 4.70, 0.35),  # toque no botão do empréstimo
    ('confirm-bright', 0.00, 0.42, 6.35, 0.45),  # Pix
    ('msg-soft',       0.00, 1.20, 9.80, 0.45),  # logo roxo
]
inp = ['-i', 'narracao.wav']; fl = []; lab = ['[v]']
fl.append('[0:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=16.1[v]')
for k, (f, a, b, t, vol) in enumerate([] if '--so-voz' in sys.argv else CUES, 1):
    inp += ['-i', S + f + '.mp3']
    ms = int(t * 1000)
    fl.append(f'[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=out:st={max(0,b-a-0.06):.3f}:d=0.06,'
              f'aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[s{k}]')
    lab.append(f'[s{k}]')
fl.append(''.join(lab) + f'amix=inputs={len(lab)}:normalize=0,atrim=0:16.1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inp, '-filter_complex', ';'.join(fl), '-map', '[out]', OUT], check=True)
print('mix.wav ok')
