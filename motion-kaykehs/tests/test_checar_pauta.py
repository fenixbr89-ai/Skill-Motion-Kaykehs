import pathlib
import subprocess
import sys
from datetime import date

RAIZ = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import checar_pauta  # noqa: E402

SCRIPT = RAIZ / "scripts" / "checar_pauta.py"
MODELO = RAIZ / "references" / "pauta-modelo.md"
HOJE = date(2026, 12, 3)

NARRACAO = " ".join(["palavra"] * 80)


def pauta(marca="iFood", narracao=NARRACAO, legenda="Feito com IA. Projeto não oficial, sem vínculo com a marca.", elementos=True, extra=""):
    partes = [
        f"## Marca\n{marca}\n",
        "## Por que hoje\nA marca está em todo feed hoje.\n",
        "## Gancho\nClaude cozinhou\n",
        f"## Narração\n{narracao}\n",
        "## Cenas\n1. Logo gigante na tela\n",
    ]
    if elementos:
        partes.append("## Elementos 3D\n- Logo em 3D\n")
    partes.append(f"## Legenda\n{legenda}\n{extra}\n")
    return "\n".join(partes)


def test_modelo_do_repo_e_valido():
    assert checar_pauta.checar(MODELO.read_text(encoding="utf-8"), "", HOJE) == []


def test_pauta_valida():
    assert checar_pauta.checar(pauta(), "", HOJE) == []


def test_falta_secao():
    erros = checar_pauta.checar(pauta(elementos=False), "", HOJE)
    assert any("## Elementos 3D" in e for e in erros)


def test_narracao_curta_e_longa():
    for n in (50, 120):
        erros = checar_pauta.checar(pauta(narracao=" ".join(["a"] * n)), "", HOJE)
        assert any("Narração" in e and str(n) in e for e in erros)


def test_limites_da_narracao():
    for n in (65, 105):
        assert checar_pauta.checar(pauta(narracao=" ".join(["a"] * n)), "", HOJE) == []
    for n in (64, 106):
        assert checar_pauta.checar(pauta(narracao=" ".join(["a"] * n)), "", HOJE) != []


def test_palavra_proibida():
    erros = checar_pauta.checar(pauta(extra="Aproveite a Black Friday"), "", HOJE)
    assert any("black" in e.lower() for e in erros)


def test_blackberry_nao_bloqueia():
    assert checar_pauta.checar(pauta(marca="Blackberry"), "", HOJE) == []


def test_outras_proibidas():
    for termo in ["preço", "ORÇAMENTO", "desconto", "promoção", "30% off", "comenta quero"]:
        assert checar_pauta.checar(pauta(extra=termo), "", HOJE), termo


def test_legenda_sem_aviso():
    erros = checar_pauta.checar(pauta(legenda="Só uma legenda."), "", HOJE)
    assert any("projeto não oficial" in e for e in erros)


def test_marca_repetida_com_caixa_e_acento():
    usadas = "# Marcas usadas\n\n2026-11-20 | iFood\n"
    for marca in ["IFOOD", "ifood", "iFood"]:
        erros = checar_pauta.checar(pauta(marca=marca), usadas, HOJE)
        assert any("repet" in e.lower() for e in erros), marca
    usadas = "2026-11-20 | Café Três Corações\n"
    assert checar_pauta.checar(pauta(marca="CAFE TRES CORACOES"), usadas, HOJE)


def test_marca_antiga_ok():
    assert checar_pauta.checar(pauta(marca="IFOOD"), "2026-09-01 | iFood\n", HOJE) == []


def test_limite_60_dias():
    assert checar_pauta.checar(pauta(), "2026-10-04 | iFood\n", HOJE) == []  # 60 dias
    assert checar_pauta.checar(pauta(), "2026-10-05 | iFood\n", HOJE) != []  # 59 dias


def test_cli(tmp_path):
    p = tmp_path / "pauta.md"
    u = tmp_path / "usadas.md"
    u.write_text("2026-11-20 | iFood\n", encoding="utf-8")
    p.write_text(pauta(), encoding="utf-8")
    r = subprocess.run([sys.executable, str(SCRIPT), str(p), str(u), "--hoje", "2026-12-03"], capture_output=True, text=True)
    assert r.returncode == 1 and "repet" in r.stdout.lower()
    u.write_text("", encoding="utf-8")
    r = subprocess.run([sys.executable, str(SCRIPT), str(p), str(u), "--hoje", "2026-12-03"], capture_output=True, text=True)
    assert r.returncode == 0 and "Pauta OK" in r.stdout
