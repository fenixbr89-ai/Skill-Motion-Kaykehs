# Junta template + fontes + ícone + JS (esbuild) num único video.html (file:// não carrega módulos nem texturas externas no WebGL).
import base64, pathlib, subprocess, sys
D = pathlib.Path(__file__).resolve().parent.parent
NPM = pathlib.Path(sys.argv[1])  # pasta com node_modules (three, esbuild)
js = subprocess.run([str(NPM / 'node_modules/.bin/esbuild'), str(D / 'src/main.js'), '--bundle', '--format=iife', '--minify'],
                    capture_output=True, text=True, check=True, env={'NODE_PATH': str(NPM / 'node_modules'), 'PATH': '/usr/bin:/bin:/opt/node22/bin'}).stdout
b64 = lambda p: base64.b64encode((D / 'assets' / p).read_bytes()).decode()
letras = ''.join('<span data-w>&nbsp;</span>' if ch == ' ' else f'<span data-w>{ch}</span>' for ch in 'SOUND IS EVERYTHING.')
h = (D / 'src/template.html').read_text()
for k, v in {'__F500__': b64('figtree-latin-500-normal.woff2'), '__F700__': b64('figtree-latin-700-normal.woff2'),
             '__F800__': b64('figtree-latin-800-normal.woff2'), '__F900__': b64('figtree-latin-900-normal.woff2'),
             '__ICONE__': b64('spotify-icone.png'), '__LETRAS__': letras}.items():
    h = h.replace(k, v)
h = h.replace('__JS__', js.replace('</script', '<\\/script'))
(D / 'video.html').write_text(h)
print('video.html', len(h) // 1024, 'KB')
