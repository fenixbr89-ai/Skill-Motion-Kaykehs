#!/usr/bin/env bash
# Extrai os trechos reais do vídeo de referência (caminhão e árvore): dois planos por cena, em
# câmera lenta suave (60 quadros/s interpolados), ampliados para 1080x1920 (Lanczos + nitidez).
# Uso: ./extrair_cenas_reais.sh referencia.mp4
set -euo pipefail
REF="$1"; cd "$(dirname "$0")"
corte() { # nome lentidao ini1 fim1 ini2 fim2
  mkdir -p "reais/$1"; rm -f "reais/$1"/*.jpg
  local f="setpts=$2*PTS,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,scale=1080:1920:flags=lanczos,unsharp=5:5:0.8,eq=saturation=1.08"
  ffmpeg -v error -y -i "$REF" -an -filter_complex \
    "[0:v]trim=$3:$4,setpts=PTS-STARTPTS,$f[a];[0:v]trim=$5:$6,setpts=PTS-STARTPTS,$f[b];[a][b]concat=n=2:v=1[o]" \
    -map "[o]" -q:v 3 "reais/$1/%04d.jpg"
  echo "$1: $(ls reais/$1 | wc -l) quadros"
}
corte caminhao 2.5 7.89 8.54 8.60 9.54     # comboio visto de cima → caminhão de frente
corte arvore   2.8 2.81 3.30 3.35 4.22    # árvore vista do chão → vista de cima
