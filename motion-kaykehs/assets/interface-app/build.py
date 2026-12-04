# Embute fontes e imagens (data URI) no video.html: em file:// o Chrome bloqueia fontes externas.
import base64, pathlib, re
D = pathlib.Path(__file__).resolve().parent
h = (D / 'src.html').read_text()
def rep(m):
    p = (D / m.group(2)).resolve()
    mime = {'.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg'}[p.suffix]
    return f'{m.group(1)}data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}'
h = re.sub(r'(src="|url\()((?:\.\./assets|app)/[^")$]+)', rep, h)
# imagens montadas no JS (app/xxx.png dentro de template string)
js_map = {f.stem: 'data:image/png;base64,' + base64.b64encode(f.read_bytes()).decode() for f in (D / 'app').glob('*.png')}
import json
h = h.replace('// =============== dados reais do app ===============', '// =============== dados reais do app ===============\nconst IMG=' + json.dumps(js_map) + ';')
h = h.replace('<img src="app/${f}.png">', '<img src="${IMG[f]}">')
(D / 'video.html').write_text(h)
print('video.html', len(h) // 1024, 'KB')
