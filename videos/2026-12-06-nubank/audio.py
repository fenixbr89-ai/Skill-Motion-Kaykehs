# Mixagem: narração + poucos efeitos da pasta "Ui sounds" (Drive), só nos momentos principais.
import subprocess
S = 'sfx/'
# (arquivo, corte_ini, corte_fim, instante_no_video, volume)
CUES = [
    ('open',    0.00, 0.29, 0.10, 0.60),  # logo aparece
    ('swipe',   0.12, 0.30, 2.84, 0.55),  # entrada do cartão
    ('pop',     0.00, 0.19, 4.70, 0.65),  # botão do empréstimo
    ('confirm', 0.00, 0.74, 6.30, 0.65),  # Pix
    ('swipe',   0.12, 0.30, 8.00, 0.55),  # chicote -> leque
    ('twinkle', 0.00, 0.94, 9.80, 0.55),  # logo roxo
]
inp = ['-i', 'narracao.wav']; fl = []; lab = ['[v]']
fl.append('[0:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=16.1[v]')
for k, (f, a, b, t, vol) in enumerate(CUES, 1):
    inp += ['-i', S + f + '.mp3']
    ms = int(t * 1000)
    fl.append(f'[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=out:st={max(0,b-a-0.06):.3f}:d=0.06,'
              f'aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[s{k}]')
    lab.append(f'[s{k}]')
fl.append(''.join(lab) + f'amix=inputs={len(lab)}:normalize=0,alimiter=limit=0.9,atrim=0:16.1[out]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inp, '-filter_complex', ';'.join(fl), '-map', '[out]', 'mix.wav'], check=True)
print('mix.wav ok')
