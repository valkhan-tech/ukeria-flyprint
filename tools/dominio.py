"""Aplica o domínio oficial ao site, na hora de publicar nele.

Uso:  python tools/dominio.py https://www.flyprint.com.br
      python tools/dominio.py https://www.flyprint.com.br --raiz pasta/da/copia

Enquanto o site roda em endereço provisório (GitHub Pages), as páginas não
têm domínio fixo: o JSON-LD usa endereços relativos e não há canonical nem
sitemap. Este script, nas páginas indexáveis (meta robots "index"):
  - insere <link rel="canonical"> e og:url;
  - torna absolutos og:image e os endereços do JSON-LD;
  - gera sitemap.xml e aponta o robots.txt para ele;
  - torna absolutos os links do llms.txt.
Pode rodar de novo (inclusive com outro domínio): nada é duplicado.
"""
import argparse
import datetime
import io
import json
import re
from pathlib import Path
from urllib.parse import urljoin

CHAVES_URL = {'@id', 'url', 'item', 'image', 'logo', 'primaryImageOfPage'}


def ler(p):
    return io.open(p, encoding='utf-8', newline='').read()


def gravar(p, s):
    io.open(p, 'w', encoding='utf-8', newline='').write(s)


def url_da_pagina(base, nome):
    return base if nome == 'index.html' else base + nome


def relativo(v, base_antiga):
    """Desfaz uma aplicação anterior: volta o endereço à forma relativa."""
    if base_antiga and v.startswith(base_antiga):
        resto = v[len(base_antiga):]
        return './' + resto if resto == '' or resto.startswith('#') else resto
    return v


def ajusta_json(o, pagina, base_antiga):
    if isinstance(o, dict):
        return {k: (urljoin(pagina, relativo(v, base_antiga)) if k in CHAVES_URL and isinstance(v, str) and not v.startswith(('mailto:', 'tel:'))
                    else ajusta_json(v, pagina, base_antiga)) for k, v in o.items()}
    if isinstance(o, list):
        return [ajusta_json(v, pagina, base_antiga) for v in o]
    return o


def aplica_pagina(s, base, nome):
    nl = '\r\n' if '\r\n' in s else '\n'
    pagina = url_da_pagina(base, nome)
    antiga = re.search(r'<link rel="canonical" href="([^"]*)">', s)
    base_antiga = None
    if antiga:
        base_antiga = antiga.group(1)
        if base_antiga.endswith(nome):
            base_antiga = base_antiga[:-len(nome)]
    s = re.sub(r'[ \t]*<link rel="canonical" href="[^"]*">\r?\n', '', s)
    s = re.sub(r'[ \t]*<meta property="og:url" content="[^"]*">\r?\n', '', s)
    s = re.sub(r'([ \t]*)(<meta name="robots" content="index[^"]*">)',
               lambda m: f'{m.group(1)}{m.group(2)}{nl}{m.group(1)}<link rel="canonical" href="{pagina}">', s, count=1)

    def og(m):
        img = urljoin(pagina, relativo(m.group(2), base_antiga))
        return f'{m.group(1)}<meta property="og:image" content="{img}">{nl}{m.group(1)}<meta property="og:url" content="{pagina}">'
    s = re.sub(r'([ \t]*)<meta property="og:image" content="([^"]*)">', og, s, count=1)

    def ld(m):
        dados = ajusta_json(json.loads(m.group(1)), pagina, base_antiga)
        return '<script type="application/ld+json">' + nl + json.dumps(dados, ensure_ascii=False, indent=1).replace('\n', nl) + nl + '  </script>'
    return re.sub(r'<script type="application/ld\+json">\s*(.*?)\s*</script>', ld, s, flags=re.S)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('dominio', help='endereço oficial, por exemplo https://www.flyprint.com.br')
    ap.add_argument('--raiz', default=str(Path(__file__).resolve().parent.parent), help='pasta do site (padrão: o repositório)')
    a = ap.parse_args()
    if not re.match(r'^https?://[^/]+', a.dominio):
        ap.error('informe o endereço completo, com https://')
    base = a.dominio.rstrip('/') + '/'
    raiz = Path(a.raiz)

    indexaveis = []
    for p in sorted(raiz.glob('*.html')):
        s = ler(p)
        if not re.search(r'<meta name="robots" content="index', s):
            continue
        gravar(p, aplica_pagina(s, base, p.name))
        indexaveis.append(p.name)
    indexaveis.sort(key=lambda n: (n != 'index.html', n))

    hoje = datetime.date.today().isoformat()
    linhas = [f'  <url><loc>{url_da_pagina(base, n)}</loc><lastmod>{hoje}</lastmod></url>' for n in indexaveis]
    gravar(raiz / 'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + '\n'.join(linhas) + '\n</urlset>\n')

    robots = raiz / 'robots.txt'
    anterior = re.search(r'^Sitemap: (.*)sitemap\.xml$', ler(robots), flags=re.M)
    base_anterior = anterior.group(1) if anterior else None
    r = re.sub(r'\n*^Sitemap:.*$', '', ler(robots), flags=re.M).rstrip('\r\n')
    gravar(robots, r + f'\n\nSitemap: {base}sitemap.xml\n')

    llms = raiz / 'llms.txt'
    if llms.exists():
        t = ler(llms)
        # Links do próprio site (relativos, ou com o domínio de uma aplicação anterior)
        # ficam absolutos no domínio novo; links externos não mudam.
        def link(m):
            alvo = relativo(m.group(1), base_anterior)
            return '](' + (alvo if re.match(r'^[a-z]+:', alvo) else urljoin(base, alvo)) + ')'
        t = re.sub(r'\]\(([^)]+)\)', link, t)
        gravar(llms, t)

    print(f'Domínio {base} aplicado em {len(indexaveis)} páginas, sitemap.xml, robots.txt e llms.txt.')


if __name__ == '__main__':
    main()
