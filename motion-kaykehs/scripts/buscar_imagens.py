#!/usr/bin/env python3
"""Busca imagens de licença livre na internet, baixa as candidatas e monta uma prancha para escolher.

Uso: python3 buscar_imagens.py "supermarket shelf" --out imagens/prateleira [--n 12] [--fonte openverse|commons|todas]

Fontes (só licenças que permitem uso comercial):
  - Openverse (api.openverse.org): agrega Flickr, Wikimedia e outros acervos abertos.
  - Wikimedia Commons (commons.wikimedia.org).

Saída na pasta --out:
  01.jpg, 02.jpg ...   as imagens baixadas
  prancha.jpg          miniaturas numeradas, para escolher
  creditos.json        título, autor, licença e link de cada uma (copiar a escolhida para creditos.md)

Não desenhe o que não achar: avise e peça a imagem (references/imagens.md).
"""
import argparse
import io
import json
import pathlib
import time
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw, ImageFont

UA = "motion-video-tool/1.0 (image search for video production)"
LICENCAS_COMMONS = ("cc0", "public domain", "pd", "cc by", "cc-by")


def pegar(url, tentativas=5):
    for i in range(tentativas):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and i < tentativas - 1:  # Wikimedia/Openverse limitam por IP
                espera = 30 * (i + 1)
                print(f"  limite de requisições, esperando {espera} s...")
                time.sleep(espera)
                continue
            raise


def openverse(q, n):
    url = "https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(
        {"q": q, "license_type": "commercial", "page_size": min(n * 2, 40), "mature": "false"})
    d = json.loads(pegar(url))
    out = []
    for r in d.get("results", []):
        if (r.get("width") or 0) < 800:
            continue
        out.append({"url": r["url"], "titulo": r.get("title") or "", "autor": r.get("creator") or "",
                    "licenca": f"{r.get('license', '').upper()} {r.get('license_version') or ''}".strip(),
                    "pagina": r.get("foreign_landing_url") or r["url"], "fonte": f"Openverse/{r.get('source')}"})
    return out


def commons(q, n):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "generator": "search", "gsrsearch": f"{q} filetype:bitmap", "gsrnamespace": 6,
        "gsrlimit": min(n * 2, 40), "prop": "imageinfo", "iiprop": "url|size|extmetadata",
        "iiurlwidth": 1280, "format": "json"})
    d = json.loads(pegar(url))
    out = []
    for p in (d.get("query") or {}).get("pages", {}).values():
        i = p["imageinfo"][0]
        m = i.get("extmetadata", {})
        lic = (m.get("LicenseShortName") or {}).get("value", "")
        if i.get("width", 0) < 800 or not lic.lower().startswith(LICENCAS_COMMONS):
            continue
        autor = (m.get("Artist") or {}).get("value", "")
        out.append({"url": i.get("thumburl") or i["url"], "titulo": p["title"].replace("File:", ""),
                    "autor": autor, "licenca": lic, "pagina": i["descriptionurl"], "fonte": "Wikimedia Commons"})
    return out


def prancha(arqs, saida, larg=260):
    try:
        fonte = ImageFont.truetype("DejaVuSans-Bold.ttf", 28)
    except OSError:
        fonte = ImageFont.load_default()
    cols = 4
    alt = int(larg * 1.25)
    linhas = (len(arqs) + cols - 1) // cols
    folha = Image.new("RGB", (cols * (larg + 10) + 10, linhas * (alt + 10) + 10), "#111111")
    d = ImageDraw.Draw(folha)
    for k, a in enumerate(arqs):
        im = Image.open(a).convert("RGB")
        im.thumbnail((larg, alt))
        x, y = 10 + (k % cols) * (larg + 10), 10 + (k // cols) * (alt + 10)
        folha.paste(im, (x + (larg - im.width) // 2, y + (alt - im.height) // 2))
        d.text((x + 8, y + 6), f"{k + 1:02d}", fill="#ffffff", font=fonte, stroke_width=3, stroke_fill="#000000")
    folha.save(saida, quality=88)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("busca")
    ap.add_argument("--out", required=True)
    ap.add_argument("--n", type=int, default=12)
    ap.add_argument("--fonte", default="todas", choices=["openverse", "commons", "todas"])
    a = ap.parse_args()
    pasta = pathlib.Path(a.out)
    pasta.mkdir(parents=True, exist_ok=True)

    achados = []
    for nome, fn in (("openverse", openverse), ("commons", commons)):
        if a.fonte not in (nome, "todas") or len(achados) >= a.n:
            continue
        try:
            achados += fn(a.busca, a.n)
        except Exception as e:  # noqa: BLE001 - uma fonte falhar não impede a outra
            print(f"  {nome} falhou: {e}")

    creditos, arqs = [], []
    for r in achados:
        if len(arqs) >= a.n:
            break
        try:
            im = Image.open(io.BytesIO(pegar(r["url"]))).convert("RGB")
        except Exception as e:  # noqa: BLE001
            print(f"  não baixou {r['url'][:80]}: {e}")
            continue
        arq = pasta / f"{len(arqs) + 1:02d}.jpg"
        im.save(arq, quality=92)
        arqs.append(arq)
        creditos.append({"arquivo": arq.name, "largura": im.width, "altura": im.height, **r})
        time.sleep(0.5)

    (pasta / "creditos.json").write_text(json.dumps(creditos, ensure_ascii=False, indent=2))
    if not arqs:
        print("Nada encontrado (ou a rede bloqueou). Avise e peça a imagem: nunca desenhe no lugar.")
        return
    prancha(arqs, pasta / "prancha.jpg")
    print(f"{len(arqs)} imagens em {pasta}/ · prancha: {pasta / 'prancha.jpg'} · créditos: {pasta / 'creditos.json'}")


if __name__ == "__main__":
    main()
