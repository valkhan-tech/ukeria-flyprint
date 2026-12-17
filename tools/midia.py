"""Gera as mídias do site a partir do material original do cliente.

Uso: python tools/midia.py [fotos] [servicos] [videos] [clientes] [marca]
     (sem argumentos, roda tudo)

Entrada: docs/referencia/imagens e docs/referencia/identidade-visual (fora do git).
Saída:   assets/img, assets/img/servicos, assets/img/clientes, assets/video, assets/icons.

Requer Pillow e ffmpeg no PATH. A etapa "marca" (logo e símbolo em SVG) usa
PyMuPDF (pip install pymupdf). Rodar de novo quando o cliente mandar material novo.
"""
import io
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageOps, ImageSequence, ImageStat

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / 'docs' / 'referencia' / 'imagens'
MARCA = RAIZ / 'docs' / 'referencia' / 'identidade-visual'
IMG = RAIZ / 'assets' / 'img'
VIDEO = RAIZ / 'assets' / 'video'
ICONES = RAIZ / 'assets' / 'icons'
LARGURAS = (480, 800, 1200, 1600)

# ---------------------------------------------------------------------------
# Fotos que o site já usa: nome no site -> (original, largura máxima)
FOTOS = {
    'home-producao-24h': ('1 - HOME/HOME - 1 IMAGEM.jpg', 900),
    'home-promocional': ('1 - HOME/HOME -  BRINDES.jpg', 900),
    'home-editorial': ('1 - HOME/HOME - EDITORIAL.jpg', 900),
    'home-comunicacao-visual': ('1 - HOME/HOME - COMUNICAÇÃO VISUAL.png', 900),
    'quem-somos-hero': ('2 - QUEM SOMOS/BANNER - QUEM SOMOS.jpeg', 1264),
    'historia-1': ('2 - QUEM SOMOS/01 - QUEM SOMOS.jpeg', 1280),
    'historia-2': ('2 - QUEM SOMOS/02 - QUEM SOMOS.jpeg', 900),
    'historia-3': ('2 - QUEM SOMOS/03 - QUEM SOMOS 1.jpeg', 900),
    'historia-4': ('2 - QUEM SOMOS/03 - QUEM SOMOS 2.jpeg', 900),
    'historia-5': ('2 - QUEM SOMOS/03 - QUEM SOMOS 3.jpeg', 900),
    'historia-6': ('2 - QUEM SOMOS/04 - QUEM SOMOS.jpeg', 1200),
    'servicos-hero': ('3 - SERVIÇOS/BANNER - SERVIÇOS.jpg', 2000),
    'qualidade-hero': ('4 - QUALIDADE/BANNER - QUALIDADE.jpg', 2400),
    'qualidade-sustentabilidade': ('4 - QUALIDADE/QUALIDADE - IMAGEM 1.jpg', 800),
    'contato-cta': ('5 - CONTATO/CONTATO - IMAGEM 1.jpg', 2000),
    'mapa': ('5 - CONTATO/MAPA - CONTATO.png', 2432),
}

# ---------------------------------------------------------------------------
# Serviços: aba -> [(slug, arquivo original)] na ordem das imagens "ORDEM".
SV = '3 - SERVIÇOS/SUBMENU/'
SERVICOS = {
    'offset': ('01 - OFFSET', 'VIDEO - OffSet.mp4', [
        ('flyers-folhetos', '1 - FLYERs E FOLHETOS.gif'),
        ('brochuras', '2 - BROCHURAS.jpeg'),
        ('revistas-publicacoes', '3 - REVISTAS E PUBLICAÇÕES.gif'),
        ('cartazes', '4 - CARTAZES.jpeg'),
        ('catalogos', '5 - CATÁLOGOS.jpeg'),
        ('folders', '6 - FOLDERS.gif'),
        ('materiais-divulgacao', '7 - MATERIAIS DE DIVULGAÇÃO.jpeg'),
        ('embalagens-alimenticias', '8 - EMABALAGENS ALIMENTÍCIAS.gif'),
    ]),
    'digital': ('02 - DIGITAL', 'VIDEO - DIGITAL.mp4', [
        ('cartoes-visita', '1 - CARTÃO DE VISITA.gif'),
        ('papel-timbrado', '2 - PAPEL TIMBRADO.jpg'),
        ('envelopes', '3 - ENVELOPES PERSONALIZADOS.gif'),
        ('apostilas', '4 - APOSTILAS.jpg'),
        ('flyers-folders', '5 - FLYERS E FOLDERS.png'),
        ('cardapios', '6 - CARDÁPIOS.gif'),
        ('convites', '7 - CONVITES.jpeg'),
        ('pastas-corporativas', '8 - PASTAS CORPORATIVAS.gif'),
    ]),
    'brindes': ('03 - BRINDES', 'VIDEO - BRINDES.mp4', [
        ('press-kits', '1 - PRESS KITS.gif'),
        ('kits-corporativos', '2 - KITS CORPORATIVOS.png'),
        ('sacolas', '3 - SACOLAS PERSONALIZADAS.gif'),
        ('blocos-anotacoes', '4 - BLOCO DE ANOTAÇÕES.jpg'),
        ('cadernos', '5 - CADERNOS PERSONALIZADOS.gif'),
        ('caixas', '6 - CAIXAS PERSONALIZADAS.jpeg'),
    ]),
    'materiais-promocionais': ('04 - MATERIAIS PROMOCIONAIS', 'VIDEO - MATERIAIS PROMOCIONAIS.mp4', [
        ('bandeirola', '1 - BANDEIROLA.gif'),
        ('displays-chao', '2 - DISPLAY DE CHÃO.jpg'),
        ('displays-balcao', '3 - DISPLAY DE BALCÃO.gif'),
        ('testeiras', '4 - TESTEIRA.jpg'),
        ('reguas-gondola', '5 - RÉGUA DE GÔNDOLA.gif'),
        ('cubos', '6 - CUBOS PROMOCIONAIS.gif'),
    ]),
    'comunicacao-visual': ('05 - COMUNICAÇÃO VISUAL', 'VIDEO - COMUNICAÇAO VISUAL.mp4', [
        ('adesivos', '1 - ADESIVOS.gif'),
        ('banners', '2 - BANNERS.jpeg'),
        ('placas-sinalizacao', '3 - PLACA DE SINALIZAÇÃO.gif'),
        ('fachadas', '4 - FACHADAS.jpeg'),
        ('paineis', '5 - PAINÉIS.jpeg'),
        ('mobiles', '6 - MÓBILES.gif'),
        ('envelopamento', '7 - ENVELOPAMENTO DE AMBIENTES.png'),
        ('crachas', '8 - CRACHÁS E CREDENCIAIS.gif'),
    ]),
    'editorial': ('06 - EDITORIAL', 'VIDEO - EDITORIAL.mp4', [
        ('livros', '1 - LIVROS.gif'),
        ('informativos', '2 - INFORMATIVOS.gif'),
        ('catalogos', '3 - CATÁLOGO.jpg'),
        ('anuarios', '4 - ANUÁRIO.jpg'),
        ('manuais', '5 - MANUAIS.jpg'),
        ('revistas', '6 - REVISTA.gif'),
        ('cadernos', '7 - CADERNOS.jpg'),
        ('apostilas', '8 - APOSTILAS.gif'),
    ]),
}
CARD = (738, 554)      # 2x o card do carrossel (369 x 277)
CARD_P = (480, 360)    # versão para celular
POSTER_VIDEO = 738     # 2x a coluna do vídeo (369 px)

# ---------------------------------------------------------------------------
# Logos de clientes, na ordem dos arquivos "NN LOGO.png".
CLIENTES = [
    ('unilever', 'Unilever'), ('la-pastina', 'La Pastina'), ('prata', 'Prata'),
    ('patties', 'Patties Famous Hamburgers'), ('medtronic', 'Medtronic'), ('k-pharma', 'K Pharma'),
    ('leo', 'LEO Pharma'), ('novo-nordisk', 'Novo Nordisk'), ('avita', 'Avita'), ('lg', 'LG'),
    ('nurnberg-messe', 'NürnbergMesse'), ('albert-sabin', 'Hospital Albert Sabin'),
    ('oswaldo-cruz', 'Hospital Alemão Oswaldo Cruz'), ('sao-camilo', 'Hospital São Camilo'),
    ('saint-gobain', 'Saint-Gobain'), ('elanco', 'Elanco'), ('viapol', 'Viapol'), ('makita', 'Makita'),
    ('lorenzetti', 'Lorenzetti'), ('gru-airport', 'GRU Airport'), ('nautica', 'Nautica'),
    ('accor', 'Accor Hotels'), ('helbor', 'Helbor'), ('sesi', 'SESI'), ('you-bilingue', 'You Bilíngue'),
    ('senac', 'Senac'), ('cellep', 'Cellep'), ('febracis', 'Febracis'),
    ('cruzeiro-do-sul', 'Cruzeiro do Sul Educacional'), ('ccr', 'CCR'), ('ecovias', 'Ecovias'),
    ('webmotors', 'Webmotors'), ('via-quatro', 'ViaQuatro'), ('ecopistas', 'Ecopistas'),
    ('aeropostale', 'Aéropostale'), ('zeiss', 'Zeiss'), ('arezzo', 'Arezzo&Co'),
    ('marco-boni', 'Marco Boni'), ('aramis', 'Aramis'),
]
LOGO_AREA = 5200        # área visual (px²) igual para todos os logos
LOGO_ALT = (28, 92)     # altura mínima e máxima em px
LOGO_LARG = 200         # largura máxima em px


def para_srgb(im):
    """Corrige orientação, converte o perfil de cor para sRGB e descarta EXIF."""
    im = ImageOps.exif_transpose(im)
    icc = im.info.get('icc_profile')
    if icc:
        try:
            from PIL import ImageCms
            origem = ImageCms.ImageCmsProfile(io.BytesIO(icc))
            im = ImageCms.profileToProfile(im.convert('RGB'), origem, ImageCms.createProfile('sRGB'))
        except Exception:
            pass
    return im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') and 'A' in im.getbands() else 'RGB')


def salvar(im, destino, **kw):
    kw.setdefault('quality', 80)
    im.save(destino, 'WEBP', method=6, **kw)
    return destino.stat().st_size // 1024


def cobrir(im, tamanho):
    """Recorta no centro e redimensiona para preencher `tamanho` (como object-fit: cover)."""
    return ImageOps.fit(im, tamanho, Image.LANCZOS, centering=(0.5, 0.5))


def fotos():
    for nome, (arquivo, maxima) in FOTOS.items():
        with Image.open(ORIGEM / arquivo) as bruto:
            im = para_srgb(bruto)
        if im.mode == 'RGBA':
            im = im.convert('RGB')
        largura = min(maxima, im.width)
        alt = round(im.height * largura / im.width)
        base = im.resize((largura, alt), Image.LANCZOS)
        # Heroes grandes ficam escurecidos no site: qualidade menor não aparece e pesa bem menos.
        q = 66 if largura >= 2000 else 80
        kb = salvar(base, IMG / f'{nome}.webp', quality=q)
        print(f'{nome:28} {largura}x{alt} {kb} KB')
        for l in LARGURAS:
            if l >= largura * 0.9:
                break
            if nome == 'mapa' and l < 1200:   # caixa de 500 px de altura: sempre ~1216 px de largura
                continue
            v = im.resize((l, round(im.height * l / im.width)), Image.LANCZOS)
            salvar(v, IMG / f'{nome}-{l}.webp', quality=min(q, 78))


def quadros_gif(caminho):
    with Image.open(caminho) as gif:
        lista = [(para_srgb(q.copy()).convert('RGB'), q.info.get('duration', 100)) for q in ImageSequence.Iterator(gif)]
    return [q for q, _ in lista], [d for _, d in lista]


def mais_cheio(quadros):
    desvio = [sum(ImageStat.Stat(q.convert('L')).stddev) for q in quadros]
    # Entre quadros quase iguais, prefere o mais tardio (produto montado).
    topo = max(desvio)
    return max(i for i, d in enumerate(desvio) if d >= topo * 0.97)


def servicos():
    pasta = IMG / 'servicos'
    pasta.mkdir(exist_ok=True)
    for aba, (dir_aba, video, itens) in SERVICOS.items():
        for slug, arquivo in itens:
            caminho = ORIGEM / SV / dir_aba / arquivo
            nome = f'{aba}-{slug}'
            if caminho.suffix.lower() == '.gif':
                quadros, duracoes = quadros_gif(caminho)
                for tam, suf in ((CARD, ''), (CARD_P, '-480')):
                    q = [cobrir(f, tam) for f in quadros]
                    destino = pasta / f'{nome}{suf}.webp'
                    q[0].save(destino, 'WEBP', save_all=True, append_images=q[1:], duration=duracoes,
                              loop=0, quality=75, method=6)
                    # O stop-motion começa (e às vezes termina) vazio: a versão estática
                    # é o quadro com mais conteúdo (maior variação de tons).
                    salvar(q[mais_cheio(q)], pasta / f'{nome}-estatico{suf}.webp', quality=78)
                print(f'{nome:40} animado {len(quadros)} quadros {(pasta / (nome + ".webp")).stat().st_size // 1024} KB')
            else:
                with Image.open(caminho) as bruto:
                    im = para_srgb(bruto).convert('RGB')
                kb = salvar(cobrir(im, CARD), pasta / f'{nome}.webp', quality=78)
                salvar(cobrir(im, CARD_P), pasta / f'{nome}-480.webp', quality=78)
                print(f'{nome:40} foto {kb} KB')


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


def h264(origem, destino, largura, crf):
    ffmpeg('-i', str(origem), '-vf', f'scale={largura}:-2,format=yuv420p', '-c:v', 'libx264', '-crf', str(crf),
           '-preset', 'slow', '-profile:v', 'high', '-movflags', '+faststart', '-an', str(destino))
    print(f'{destino.name:40} {destino.stat().st_size // 1024} KB')


def videos():
    VIDEO.mkdir(exist_ok=True)
    (IMG / 'servicos').mkdir(exist_ok=True)
    hero = ORIGEM / '1 - HOME' / 'VÍDEO - HOME BANNER.mov'   # HEVC: não toca em todo navegador
    h264(hero, VIDEO / 'home-hero-720.mp4', 1280, 26)
    h264(hero, VIDEO / 'home-hero-1080.mp4', 1920, 25)
    for aba, (dir_aba, video, _) in SERVICOS.items():
        origem = ORIGEM / SV / dir_aba / video
        h264(origem, VIDEO / f'servico-{aba}.mp4', 720, 27)
        quadro = VIDEO / f'_{aba}.png'
        ffmpeg('-ss', '1', '-i', str(origem), '-frames:v', '1', '-vf', f'scale={POSTER_VIDEO}:-2', str(quadro))
        with Image.open(quadro) as im:
            salvar(im.convert('RGB'), IMG / 'servicos' / f'video-{aba}.webp', quality=72)
        quadro.unlink()


def clientes():
    pasta = IMG / 'clientes'
    for f in pasta.glob('*.webp'):
        f.unlink()
    for i, (slug, nome) in enumerate(CLIENTES, 1):
        with Image.open(ORIGEM / '1 - HOME' / 'LOGOS' / f'{i:02d} LOGO.png') as bruto:
            im = bruto.convert('RGBA')
        caixa = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        im = im.crop(caixa)
        r = im.width / im.height
        alt = max(LOGO_ALT[0], min(LOGO_ALT[1], (LOGO_AREA / r) ** 0.5))
        larg = min(LOGO_LARG, alt * r)
        alt = larg / r
        larg, alt = round(larg), round(alt)
        im.resize((larg * 2, alt * 2), Image.LANCZOS).save(pasta / f'{slug}.webp', 'WEBP', quality=90, method=6)
        print(f'{slug}|{nome}|{larg}|{alt}|{(pasta / (slug + ".webp")).stat().st_size // 1024} KB')


def svg_do_pdf(pdf):
    """Converte a página do PDF em SVG sem o fundo, recortado no desenho."""
    import pymupdf
    s = pymupdf.open(pdf)[0].get_svg_image(text_as_path=True)
    s = re.sub(r'<g clip-path="url\(#clip_[12]\)">\s*<path[^>]*d="M0 0H\d+V\d+H0Z"[^>]*/>\s*</g>\s*', '', s)
    s = re.sub(r'<(use|path)[^>]*fill-opacity="0"[^>]*/>\s*', '', s)
    s = re.sub(r' xmlns:inkscape="[^"]*"', '', s)
    pagina = pymupdf.open(stream=s.encode(), filetype='svg')[0]
    pix = pagina.get_pixmap(alpha=True, dpi=288)
    im = Image.frombytes('RGBA', (pix.width, pix.height), pix.samples)
    x0, y0, x1, y1 = im.getchannel('A').getbbox()
    k = pagina.rect.width / pix.width
    vb = f'{x0 * k:.2f} {y0 * k:.2f} {(x1 - x0) * k:.2f} {(y1 - y0) * k:.2f}'
    return re.sub(r'width="[\d.]+" height="[\d.]+" viewBox="[^"]*"', f'viewBox="{vb}"', s, count=1)


def marca():
    logos = MARCA / 'LOGO' / 'PDF'
    # Versão 2 do manual (fundo preto): "FLY" branco + "Print" azul. Símbolo azul.
    (IMG / 'logo-flyprint.svg').write_text(svg_do_pdf(logos / 'LOGOMARCA' / 'LOGOS FLYPRINT 2026-8.pdf'), encoding='utf-8')
    (IMG / 'simbolo-fly.svg').write_text(svg_do_pdf(logos / 'SIMBOLO' / 'LOGOS FLYPRINT 2026-14.pdf'), encoding='utf-8')
    # Ícones oficiais (cores do manual), sem o tamanho fixo de 1080 px.
    for site, oficial in (('telefone', 'TELEFONE'), ('whatsapp', 'WHATSAPP'), ('email', 'EMAIL'),
                          ('local', 'LOCAL'), ('facebook', 'FACEBOOK'), ('instagram', 'INSTAGRAM')):
        s = (ORIGEM / 'ICONES' / 'SVG' / f'ICON {oficial} FLYPRINT.svg').read_text(encoding='utf-8')
        s = re.sub(r' (width|height|zoomAndPan|preserveAspectRatio|version)="[^"]*"', '', s)
        s = re.sub(r'(\d+\.\d{2})\d+', r'\1', s)   # 2 casas bastam num ícone de 32 px
        (ICONES / f'{site}.svg').write_text(s, encoding='utf-8')
    print('logo-flyprint.svg, simbolo-fly.svg e ícones oficiais gerados')


ETAPAS = {'fotos': fotos, 'servicos': servicos, 'videos': videos, 'clientes': clientes, 'marca': marca}

if __name__ == '__main__':
    if not ORIGEM.exists():
        sys.exit(f'Material original não encontrado em {ORIGEM}')
    if not shutil.which('ffmpeg'):
        print('Aviso: ffmpeg não encontrado; a etapa de vídeos vai falhar.')
    for etapa in (sys.argv[1:] or ETAPAS):
        print(f'== {etapa}')
        ETAPAS[etapa]()
