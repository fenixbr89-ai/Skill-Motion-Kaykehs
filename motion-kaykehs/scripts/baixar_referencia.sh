#!/usr/bin/env bash
# Baixa um vídeo de referência (YouTube, Instagram, TikTok, X, link direto de .mp4) com o yt-dlp,
# para estudar o movimento com a skill reanimate.
#
# Uso: bash baixar_referencia.sh <url> <nome> [--inicio 0:12 --fim 0:18]
# Saída: .reanimate/<nome>/referencia.mp4 (pasta fora do git)
#
# A referência é só para estudo de ritmo e movimento (regra 3 da skill): nunca entra no vídeo final.
# Requisitos: pip install yt-dlp, e ffmpeg (para juntar áudio e vídeo e para cortar o trecho).
set -euo pipefail
[ $# -ge 2 ] || { sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; exit 1; }
URL="$1"; NOME="$2"; shift 2
INICIO=""; FIM=""
while [ $# -gt 0 ]; do
  case "$1" in
    --inicio) INICIO="$2"; shift 2;;
    --fim) FIM="$2"; shift 2;;
    *) echo "opção desconhecida: $1" >&2; exit 2;;
  esac
done
command -v yt-dlp >/dev/null || { echo "yt-dlp não instalado. Rode: pip install yt-dlp" >&2; exit 1; }

DIR=".reanimate/$NOME"; mkdir -p "$DIR"
ARGS=(-f "bv*[height<=1920]+ba/b" --merge-output-format mp4 --no-playlist -o "$DIR/referencia.%(ext)s")
# atrás de um proxy com certificado próprio (SSL_CERT_FILE), usar o certificado do sistema
[ -n "${SSL_CERT_FILE:-}" ] && ARGS+=(--compat-options no-certifi)
if [ -n "$INICIO" ] || [ -n "$FIM" ]; then
  ARGS+=(--download-sections "*${INICIO:-0}-${FIM:-inf}" --force-keyframes-at-cuts)
fi
rm -f "$DIR"/referencia.*
yt-dlp "${ARGS[@]}" "$URL" || { echo "falhou o download de $URL (veja o erro acima)" >&2; exit 1; }
ARQ="$(ls "$DIR"/referencia.* 2>/dev/null | head -1)"
[ -n "$ARQ" ] || { echo "nenhum arquivo baixado" >&2; exit 1; }
echo "pronto: $ARQ"
echo "próximo passo: bun .claude/skills/reanimate/scripts/frames.ts --in $ARQ --probe"
