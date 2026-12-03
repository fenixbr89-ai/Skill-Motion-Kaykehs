#!/usr/bin/env python3
"""Valida a pauta diária da série de marcas (formato em references/pauta-modelo.md).

Confere: seções obrigatórias, narração de 65 a 105 palavras, palavras proibidas,
aviso "projeto não oficial" na legenda e marca repetida em menos de 60 dias.

Uso: python3 checar_pauta.py pauta.md pautas/marcas-usadas.md [--hoje AAAA-MM-DD]
Sai com código 1 e um erro por linha se algo estiver errado; "Pauta OK" e código 0 se estiver tudo certo.
"""
import argparse
import re
import sys
import unicodedata
from datetime import date

SECOES = ["Marca", "Por que hoje", "Gancho", "Narração", "Cenas", "Elementos 3D", "Legenda"]
PALAVRAS_MIN, PALAVRAS_MAX = 65, 105
JANELA_DIAS = 60
PROIBIDAS = [
    (r"\bblack\b", "black"),
    (r"preço", "preço"),
    (r"orçamento", "orçamento"),
    (r"desconto", "desconto"),
    (r"promoção", "promoção"),
    (r"%\s*off", "% off"),
    (r"comenta\s+quero", "comenta quero"),
]
AVISO = "projeto não oficial"


def dividir_secoes(pauta):
    secoes, atual = {}, None
    for linha in pauta.splitlines():
        m = re.match(r"##\s+(.+?)\s*$", linha)
        if m:
            atual = m.group(1)
            secoes[atual] = []
        elif atual is not None:
            secoes[atual].append(linha)
    return {k: "\n".join(v).strip() for k, v in secoes.items()}


def normalizar_marca(texto):
    sem_acento = "".join(c for c in unicodedata.normalize("NFKD", texto.lower()) if not unicodedata.combining(c))
    return "".join(c for c in sem_acento if c.isalnum())


def contar_palavras(texto):
    texto = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texto)  # links
    return sum(1 for t in texto.split() if re.search(r"\w", t))


def marcas_usadas(usadas):
    for linha in usadas.splitlines():
        m = re.match(r"\s*(\d{4}-\d{2}-\d{2})\s*\|\s*(.+?)\s*$", linha)
        if m:
            try:
                yield date.fromisoformat(m.group(1)), m.group(2)
            except ValueError:
                continue


def checar(pauta, usadas, hoje):
    erros = []
    secoes = dividir_secoes(pauta)
    for nome in SECOES:
        if nome not in secoes or not secoes[nome]:
            erros.append(f"Falta a seção '## {nome}' (ou ela está vazia).")

    if secoes.get("Narração"):
        n = contar_palavras(secoes["Narração"])
        if not PALAVRAS_MIN <= n <= PALAVRAS_MAX:
            erros.append(f"Narração com {n} palavras: precisa ter de {PALAVRAS_MIN} a {PALAVRAS_MAX} (25–40 s).")

    for padrao, nome in PROIBIDAS:
        if re.search(padrao, pauta, re.IGNORECASE):
            erros.append(f"Palavra proibida na pauta: '{nome}'.")

    if secoes.get("Legenda") and AVISO not in secoes["Legenda"].lower():
        erros.append(f"A legenda precisa conter '{AVISO}'.")

    linhas_marca = [l.strip() for l in secoes.get("Marca", "").splitlines() if l.strip()]
    if linhas_marca:
        chave = normalizar_marca(linhas_marca[0])
        for d, nome in marcas_usadas(usadas):
            if normalizar_marca(nome) == chave and (hoje - d).days < JANELA_DIAS:
                erros.append(
                    f"Marca repetida: '{linhas_marca[0]}' já foi usada em {d.isoformat()} "
                    f"({(hoje - d).days} dias; o mínimo é {JANELA_DIAS})."
                )
                break
    return erros


def main():
    ap = argparse.ArgumentParser(description="Valida a pauta diária da série de marcas.")
    ap.add_argument("pauta")
    ap.add_argument("usadas", help="pautas/marcas-usadas.md")
    ap.add_argument("--hoje", default=None, help="AAAA-MM-DD (padrão: hoje)")
    a = ap.parse_args()
    hoje = date.fromisoformat(a.hoje) if a.hoje else date.today()
    with open(a.pauta, encoding="utf-8") as f:
        pauta = f.read()
    try:
        with open(a.usadas, encoding="utf-8") as f:
            usadas = f.read()
    except FileNotFoundError:
        usadas = ""
    erros = checar(pauta, usadas, hoje)
    if erros:
        print("\n".join(erros))
        sys.exit(1)
    print("Pauta OK")


if __name__ == "__main__":
    main()
