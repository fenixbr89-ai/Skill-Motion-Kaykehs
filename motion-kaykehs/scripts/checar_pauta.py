#!/usr/bin/env python3
"""Valida a pauta diária da série de marcas (formato em references/pauta-modelo.md).

Confere: seções obrigatórias, narração opcional (se houver, 65 a 105 palavras), palavras proibidas,
aviso "projeto não oficial" na legenda e marca repetida em menos de 60 dias.

Uso: python3 checar_pauta.py pauta.md pautas/marcas-usadas.md [--hoje AAAA-MM-DD]
Sai com código 1 e um erro por linha se algo estiver errado; "Pauta OK" e código 0 se estiver tudo certo.
"""
import argparse
import re
import sys
import unicodedata
from datetime import date

SECOES = ["Marca", "Por que hoje", "Gancho", "Cenas", "Elementos 3D", "Legenda"]
# "## Narração" é opcional: só em vídeo institucional. Se existir, 65 a 105 palavras.
PALAVRAS_MIN, PALAVRAS_MAX = 65, 105
JANELA_DIAS = 60
# casados contra o texto já sem acentos e em minúsculas
PROIBIDAS = [
    (r"\bblack\b", "black"),
    (r"preco", "preço"),
    (r"orcamento", "orçamento"),
    (r"desconto", "desconto"),
    (r"promocao", "promoção"),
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


def sem_acentos(texto):
    return "".join(c for c in unicodedata.normalize("NFKD", texto.lower()) if not unicodedata.combining(c))


def normalizar_marca(texto):
    return "".join(c for c in sem_acentos(texto) if c.isalnum())


def mesma_marca(a, b):
    """Igual, ou um nome normalizado é prefixo do outro (ambos com 3+ caracteres)."""
    if a == b:
        return True
    return len(a) >= 3 and len(b) >= 3 and (a.startswith(b) or b.startswith(a))


def contar_palavras(texto):
    texto = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texto)  # links
    return sum(1 for t in texto.split() if re.search(r"\w", t))


def marcas_usadas(usadas):
    """Devolve (entradas [(data, marca)], erros). Linha com data fora do formato é erro, não é ignorada."""
    entradas, erros = [], []
    for linha in usadas.splitlines():
        txt = linha.strip()
        if not txt or txt.startswith("#") or not re.search(r"\d{4}-\d{2}-\d{2}", txt):
            continue
        m = re.fullmatch(r"(\d{4}-\d{2}-\d{2}) \| (.+)", txt)
        if not m:
            erros.append(f"marcas-usadas: linha fora do formato 'AAAA-MM-DD | Marca': '{txt}'.")
            continue
        try:
            entradas.append((date.fromisoformat(m.group(1)), m.group(2).strip()))
        except ValueError:
            erros.append(f"marcas-usadas: data inválida em '{txt}'.")
    return entradas, erros


def checar(pauta, usadas, hoje):
    erros = []
    secoes = dividir_secoes(pauta)
    for nome in SECOES:
        if nome not in secoes or not secoes[nome]:
            erros.append(f"Falta a seção '## {nome}' (ou ela está vazia).")

    if "Narração" in secoes and not secoes["Narração"]:
        erros.append("A seção '## Narração' está vazia: preencha (vídeo institucional) ou remova.")
    elif secoes.get("Narração"):
        n = contar_palavras(secoes["Narração"])
        if not PALAVRAS_MIN <= n <= PALAVRAS_MAX:
            erros.append(f"Narração com {n} palavras: precisa ter de {PALAVRAS_MIN} a {PALAVRAS_MAX} (25–40 s).")

    for padrao, nome in PROIBIDAS:
        if re.search(padrao, sem_acentos(pauta)):
            erros.append(f"Palavra proibida na pauta: '{nome}'.")

    if secoes.get("Legenda") and AVISO not in secoes["Legenda"].lower():
        erros.append(f"A legenda precisa conter '{AVISO}'.")

    entradas, erros_usadas = marcas_usadas(usadas)
    erros.extend(erros_usadas)

    linhas_marca = [l.strip() for l in secoes.get("Marca", "").splitlines() if l.strip()]
    if linhas_marca:
        marca = linhas_marca[0]
        if re.search(r"[(:*—]| - ", marca) or len(marca.split()) > 4:
            erros.append(
                f"A primeira linha de '## Marca' deve ser só o nome da marca (sem parênteses, ':', '*', '—', ' - '; "
                f"no máximo 4 palavras): '{marca}'."
            )
        chave = normalizar_marca(marca)
        for d, nome in entradas:
            if d == hoje and normalizar_marca(nome) == chave:
                continue  # registro de hoje da própria pauta (re-checagem acidental)
            if mesma_marca(normalizar_marca(nome), chave) and (hoje - d).days < JANELA_DIAS:
                erros.append(
                    f"Marca repetida: '{marca}' já foi usada em {d.isoformat()} como '{nome}' "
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
        print(f"Erro: arquivo de marcas usadas não encontrado: {a.usadas}")
        sys.exit(1)
    erros = checar(pauta, usadas, hoje)
    if erros:
        print("\n".join(erros))
        sys.exit(1)
    print("Pauta OK")


if __name__ == "__main__":
    main()
