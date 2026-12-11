#!/usr/bin/env python3
"""Baixa os efeitos sonoros do Kayke (pasta do Google Drive) para assets/sons.

Os arquivos não ficam no GitHub (repositório público; licença Epidemic Sound
não deixa redistribuir). Este script baixa de novo pela lista de ids em
assets/sons/lista.json. Pasta original:
https://drive.google.com/drive/folders/1a-gQtvK-8sLD449GH9W_ZhZYTzvGGnmy

Uso: python3 motion-kaykehs/scripts/baixar_sons.py
"""
import json
import os
import urllib.request

PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sons')
URL = 'https://drive.usercontent.google.com/download?id={}&export=download&confirm=t'

for item in json.load(open(os.path.join(PASTA, 'lista.json'), encoding='utf-8')):
    destino = os.path.join(PASTA, item['arquivo'])
    if os.path.exists(destino) and os.path.getsize(destino) > 1000:
        continue
    print('baixando', item['arquivo'])
    with urllib.request.urlopen(URL.format(item['id'])) as r, open(destino, 'wb') as f:
        f.write(r.read())
print('pronto:', PASTA)
