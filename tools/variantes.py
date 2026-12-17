"""Gera as larguras alternativas (srcset) das fotos de assets/img.

Uso: python tools/variantes.py
Para cada foto com mais de 600 px de largura, cria nome-480.webp, nome-800.webp,
nome-1200.webp e nome-1600.webp (só as menores que o original). O original
continua sendo a maior opção do srcset. Rodar de novo após trocar uma foto.
"""
from pathlib import Path
from PIL import Image

PASTA = Path(__file__).resolve().parent.parent / 'assets' / 'img'
LARGURAS = (480, 800, 1200, 1600)

for foto in sorted(PASTA.glob('*.webp')):
    if any(foto.stem.endswith(f'-{l}') for l in LARGURAS):
        continue
    if foto.stem == 'mapa':  # gerado por tools/midia.py (só larguras >= 1200)
        continue
    with Image.open(foto) as im:
        if im.width <= 600:
            continue
        for l in LARGURAS:
            if l >= im.width * 0.9:
                break
            alt = round(im.height * l / im.width)
            destino = foto.with_name(f'{foto.stem}-{l}.webp')
            im.resize((l, alt), Image.LANCZOS).save(destino, 'WEBP', quality=78, method=6)
            print(f'{destino.name:42} {l}x{alt} {destino.stat().st_size // 1024} KB')
