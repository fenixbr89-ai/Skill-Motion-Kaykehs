import pathlib
import subprocess
import sys

import numpy as np
import pytest
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import compor_tela  # noqa: E402

FUNDO = RAIZ / "assets" / "serie-marcas" / "notebook-greenscreen.png"
SCRIPT = RAIZ / "scripts" / "compor_tela.py"


def perto(p, esperado, tol):
    return abs(p[0] - esperado[0]) <= tol and abs(p[1] - esperado[1]) <= tol


def test_achar_tela_retangulo():
    img = Image.new("RGB", (1080, 1920), (0, 0, 0))
    img.paste((0, 220, 0), (100, 700, 981, 1251))  # x 100..980, y 700..1250
    tl, tr, br, bl = compor_tela.achar_tela(img)
    assert perto(tl, (100, 700), 3)
    assert perto(tr, (980, 700), 3)
    assert perto(br, (980, 1250), 3)
    assert perto(bl, (100, 1250), 3)


def test_achar_tela_foto_real():
    img = Image.open(FUNDO).convert("RGB").resize((1080, 1920), Image.LANCZOS)
    cantos = compor_tela.achar_tela(img)
    assert perto(cantos[0], (98, 746), 15)
    assert perto(cantos[2], (992, 1314), 15)


def test_limpar_gancho():
    assert compor_tela.limpar_gancho("Claude cozinhou 🤯") == ("Claude cozinhou", True)
    assert compor_tela.limpar_gancho("sem emoji") == ("sem emoji", False)


def gerar_motion(caminho, w, h, dur=2):
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi",
         "-i", f"color=c=red:s={w}x{h}:r=30:d={dur}", "-pix_fmt", "yuv420p", str(caminho)],
        check=True,
    )


def checar_saida(saida, tmp_path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height,r_frame_rate:format=duration",
         "-of", "default=nw=1", str(saida)],
        capture_output=True, text=True, check=True,
    ).stdout
    info = dict(l.split("=") for l in out.split())
    assert (int(info["width"]), int(info["height"])) == (1080, 1920)
    assert info["r_frame_rate"] == "30/1"
    assert abs(float(info["duration"]) - 2.0) < 0.1
    png = tmp_path / "meio.png"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-ss", "1.0", "-i", str(saida),
         "-frames:v", "1", str(png)], check=True)
    a = np.array(Image.open(png).convert("RGB")).astype(int)
    tela = a[790:1270, 150:940]  # bem dentro da tela (com zoom de ate 6%)
    verde = (tela[..., 1] > 150) & (tela[..., 0] < 100)
    assert verde.mean() < 0.005
    assert (tela[..., 0] > 150).mean() > 0.9  # o motion vermelho esta ali


@pytest.mark.parametrize("w,h", [(1920, 1200), (1080, 1920)])
def test_composicao(tmp_path, w, h):
    motion = tmp_path / "motion.mp4"
    saida = tmp_path / "saida.mp4"
    gerar_motion(motion, w, h)
    subprocess.run(
        [sys.executable, str(SCRIPT), str(motion), str(saida), "--gancho", "Teste de gancho"],
        check=True,
    )
    checar_saida(saida, tmp_path)
