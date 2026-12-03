import pathlib
import subprocess
import sys

import numpy as np
import pytest
from PIL import Image, ImageDraw, ImageFilter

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


def quadro(saida, tmp_path, t="1.0"):
    png = tmp_path / f"q{t}.png"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", t, "-i", str(saida),
                    "-frames:v", "1", str(png)], check=True)
    return Image.open(png).convert("RGB")


def test_sem_verde_na_borda(tmp_path):
    """Faixa fina ao redor do perimetro da tela (dentro e fora) sem residuo verde."""
    motion = tmp_path / "motion.mp4"
    saida = tmp_path / "saida.mp4"
    gerar_motion(motion, 1920, 1200)
    subprocess.run([sys.executable, str(SCRIPT), str(motion), str(saida), "--zoom", "1.0"], check=True)
    bg = Image.open(FUNDO).convert("RGB").resize((1080, 1920), Image.LANCZOS)
    cantos = compor_tela.achar_tela(bg)
    poly = Image.new("L", (1080, 1920), 0)
    ImageDraw.Draw(poly).polygon(cantos, fill=255)
    grande = poly.filter(ImageFilter.MaxFilter(9))   # +4 px
    pequeno = poly.filter(ImageFilter.MinFilter(9))  # -4 px
    banda = (np.array(grande) > 0) & ~(np.array(pequeno) > 0)
    a = np.array(quadro(saida, tmp_path)).astype(int)
    verde = (a[..., 1] > 150) & (a[..., 0] < 100) & (a[..., 2] < 100)
    assert banda.sum() > 1000
    assert (verde & banda).sum() / banda.sum() < 0.001


def test_motion_vertical_e_esticado_nao_cortado(tmp_path):
    """1080x1920: topo vermelho e base azul precisam aparecer nas bordas da tela."""
    motion = tmp_path / "motion.mp4"
    saida = tmp_path / "saida.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi",
         "-i", "color=c=gray:s=1080x1920:r=30:d=2",
         "-vf", "drawbox=x=0:y=0:w=1080:h=400:color=red:t=fill,"
                "drawbox=x=0:y=1520:w=1080:h=400:color=blue:t=fill",
         "-pix_fmt", "yuv420p", str(motion)], check=True)
    subprocess.run([sys.executable, str(SCRIPT), str(motion), str(saida), "--zoom", "1.0"], check=True)
    bg = Image.open(FUNDO).convert("RGB").resize((1080, 1920), Image.LANCZOS)
    tl, tr, br, bl = compor_tela.achar_tela(bg)
    a = np.array(quadro(saida, tmp_path)).astype(int)
    cx = (tl[0] + br[0]) // 2
    topo = a[tl[1] + 12, cx]
    base = a[br[1] - 12, cx]
    meio = a[(tl[1] + br[1]) // 2, cx]
    assert topo[0] > 180 and topo[1] < 80 and topo[2] < 80, topo
    assert base[2] > 180 and base[0] < 80 and base[1] < 80, base
    assert abs(meio[0] - meio[2]) < 40 and meio[0] > 80, meio  # cinza no meio
