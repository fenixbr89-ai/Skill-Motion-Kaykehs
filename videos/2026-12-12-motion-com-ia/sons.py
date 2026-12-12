#!/usr/bin/env python3
"""Áudio do vídeo roxo no estilo do Jean: trilha contínua como metrônomo (se houver) + efeitos só nos momentos-chave.

Uso: python3 sons.py   (lê video-sem-som.mp4 e grava motion-com-ia.mp4)

- Os tempos saem do video.html (ORDEM e T): segundo = início da cena + momento do movimento dentro dela.
- Trilha: se existir trilha.wav (ou trilha.mp3) nesta pasta, ela entra por baixo do vídeo inteiro, SOME ~1,5 s antes
  do clique do Seguir (o clique e o pop do card caem no silêncio), volta depois do clique e faz fade-out no fim.
  Sem trilha, o vídeo sai só com os efeitos (não colocar trilha ruim).
- Efeitos: kit motion-kaykehs/sons-jean (WAV, começa no ataque = mesmo quadro do movimento). Os sons do Epidemic do
  Kayke (assets/sons/) vêm primeiro quando estiverem disponíveis.
"""
import pathlib
import re
import subprocess

AQUI = pathlib.Path(__file__).resolve().parent
KIT = AQUI.parents[1] / "motion-kaykehs" / "sons-jean"
HTML = (AQUI / "video.html").read_text()

T = float(re.search(r"const T = ([\d.]+);", HTML).group(1))
ORDEM = re.findall(r"\['(\w+)', ([\d.]+)\]", re.search(r"const ORDEM = \[(.*?)\];", HTML, re.S).group(1))
INICIO, acc = {}, 0.0
for i, (cena, d) in enumerate(ORDEM):
    INICIO[cena] = 0.0 if i == 0 else acc - T
    acc += float(d)
DUR = acc
CLIQUE = INICIO["c12"] + 2.0

# cena | tempo na cena | arquivo | volume (dB) | o que acontece no mesmo quadro
SONS = [
    ("c03", 0.50, "pop-elemento.wav", -14, "balão do pedido entra"),
    ("cloop", 0.00, "whoosh-circulo.wav", -12, "círculo abre a cena da bolinha (transição grande)"),
    ("c04", 0.60, "pop-cascata-1.wav", -16, "card cor (cascata)"),
    ("c04", 0.67, "pop-cascata-2.wav", -16, "card texto (cascata)"),
    ("c04", 0.74, "pop-cascata-3.wav", -16, "card movimento (cascata)"),
    ("c06", 1.60, "ding-check.wav", -12, "check das telas aprovadas"),
    ("c11", 0.00, "whoosh-circulo.wav", -12, "círculo da cor da marca cobre a tela (transição grande)"),
    ("c11", 0.10, "chime-logo.wav", -10, "estrela da marca aparece"),
    ("c12", 1.10, "pop-pilula-cta.wav", -10, "card do perfil com o Seguir entra (no silêncio)"),
    ("c12", 2.00, "clique-seguir.wav", -8, "clique da mãozinha: Seguir vira Seguindo (no silêncio)"),
]


def trilha():
    for nome in ("trilha.wav", "trilha.mp3"):
        if (AQUI / nome).exists():
            return AQUI / nome
    return None


def main():
    args = ["ffmpeg", "-y", "-v", "error", "-i", str(AQUI / "video-sem-som.mp4"),
            "-f", "lavfi", "-t", f"{DUR}", "-i", "anullsrc=r=48000:cl=stereo"]
    filtros, rotulos, n = [], ["[1:a]"], 2
    musica = trilha()
    if musica:
        a, b = CLIQUE - 1.6, CLIQUE - 1.3                      # some em 0,3 s
        c, d = CLIQUE + 0.4, CLIQUE + 0.9                      # volta depois do clique
        f0 = DUR - 1.5                                         # fade-out no fim
        vol = (f"if(lt(t,{a}),1,if(lt(t,{b}),1-(t-{a})/{b - a},if(lt(t,{c}),0,if(lt(t,{d}),(t-{c})/{d - c},"
               f"if(lt(t,{f0}),1,max(0,1-(t-{f0})/1.5))))))")
        args += ["-stream_loop", "-1", "-i", str(musica)]
        filtros.append(f"[{n}:a]atrim=0:{DUR},aresample=48000,volume='{vol}':eval=frame,volume=-6dB[m]")
        rotulos.append("[m]")
        n += 1
    for k, (cena, lt, arq, db, _) in enumerate(SONS):
        seg = INICIO[cena] + lt
        args += ["-i", str(KIT / arq)]
        ms = round(seg * 1000)
        # efeitos abaixo da música; sem música, sobem 8 dB para não sumirem
        ganho = db - 4 if musica else db + 8
        filtros.append(f"[{n}:a]volume={ganho}dB,adelay={ms}|{ms}[s{k}]")
        rotulos.append(f"[s{k}]")
        n += 1
        print(f"{seg:6.2f}s  {arq:22s} {_}")
    filtros.append(f"{''.join(rotulos)}amix=inputs={len(rotulos)}:normalize=0:duration=first,alimiter=limit=0.89[a]")
    args += ["-filter_complex", ";".join(filtros), "-map", "0:v", "-map", "[a]", "-c:v", "copy",
             "-c:a", "aac", "-b:a", "192k", "-t", f"{DUR}", "-movflags", "+faststart", str(AQUI / "motion-com-ia.mp4")]
    subprocess.run(args, check=True)
    print(f"trilha: {musica.name if musica else 'nenhuma (vídeo só com efeitos)'}")
    print(f"pronto: motion-com-ia.mp4 ({DUR:.1f} s)")


if __name__ == "__main__":
    main()
