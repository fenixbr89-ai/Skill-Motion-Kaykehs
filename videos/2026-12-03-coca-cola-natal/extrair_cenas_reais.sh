#!/usr/bin/env bash
# Extrai os trechos de vídeo real usados no motion, um JPG por 1/60 s, em 1080x1920.
#   caminhao, arvore: vídeo de referência (2 planos cada, câmera lenta interpolada)
#   luzes:  Pexels 6308497 (luzes na árvore de Natal)          licença Pexels, uso livre
#   bolhas: Pexels 8518236 (cola servida no copo com gelo, 4K)   licença Pexels, uso livre
#   brinde: vídeo da família brindando enviado pelo Kayke
# Uso: ./extrair_cenas_reais.sh referencia.mp4 brinde.mp4
set -euo pipefail
REF="$(realpath "$1")"; BRINDE="$(realpath "$2")"; cd "$(dirname "$0")"
FIM="scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,eq=saturation=1.06"
MI="minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none"
sai() { mkdir -p "reais/$1"; rm -f "reais/$1"/*.jpg; }
dois_planos() { # nome lentidao ini1 fim1 ini2 fim2
  sai "$1"; local f="setpts=$2*PTS,$MI,$FIM"
  ffmpeg -v error -y -i "$REF" -an -filter_complex \
    "[0:v]trim=$3:$4,setpts=PTS-STARTPTS,$f[a];[0:v]trim=$5:$6,setpts=PTS-STARTPTS,$f[b];[a][b]concat=n=2:v=1[o]" \
    -map "[o]" -q:v 3 "reais/$1/%04d.jpg"; echo "$1: $(ls reais/$1 | wc -l) quadros"; }
um_plano() { # nome arquivo ini fim lentidao [crop]
  sai "$1"; local c="${6:-}"; [ -n "$c" ] && c="$c,"
  ffmpeg -v error -y -ss "$3" -to "$4" -i "$2" -an -vf "${c}setpts=$5*PTS,$MI,$FIM" -q:v 3 "reais/$1/%04d.jpg"
  echo "$1: $(ls reais/$1 | wc -l) quadros"; }
baixa() { mkdir -p fontes; [ -s "fontes/$1.mp4" ] || curl -sf -m 300 -A "Mozilla/5.0" -o "fontes/$1.mp4" "$2"; }

baixa luzes  "https://videos.pexels.com/video-files/6308497/6308497-hd_1080_1920_24fps.mp4"
baixa bolhas "https://videos.pexels.com/video-files/8518236/8518236-uhd_3840_2160_25fps.mp4"

dois_planos caminhao 2.5 7.89 8.54 8.60 9.54     # comboio visto de cima → caminhão de frente
dois_planos arvore   2.8 2.81 3.30 3.35 4.22     # árvore vista do chão → vista de cima
um_plano luzes  fontes/luzes.mp4  0.2 4.2 1.0
um_plano bolhas fontes/bolhas.mp4 0.2 3.2 1.25 "crop=1215:2160:1236:0"
um_plano brinde "$BRINDE"         0.2 3.8 1.0
