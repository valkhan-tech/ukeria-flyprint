// SEO, dados estruturados e boas práticas de imagem, lidos direto dos arquivos.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PAGINAS, RAIZ } = require('./ajuda');

const BASE = 'https://www.flyprint.com.br';
const INDEXAVEIS = ['index.html', 'quem-somos.html', 'servicos.html', 'qualidade.html', 'contato.html'];
const ler = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const urlDe = (pg) => BASE + (pg === 'index.html' ? '/' : '/' + pg);
const meta = (html, re) => (html.match(re) || [])[1];
const decodifica = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"');

for (const pg of INDEXAVEIS) {
  test(`${pg}: título, descrição, canonical e Open Graph completos`, () => {
    const h = ler(pg);
    const titulo = meta(h, /<title>([^<]*)<\/title>/);
    assert.ok(titulo.length >= 20 && titulo.length <= 65, `título com ${titulo.length} caracteres: ${titulo}`);
    const desc = decodifica(meta(h, /<meta name="description" content="([^"]*)"/));
    assert.ok(desc.length >= 70 && desc.length <= 160, `descrição com ${desc.length} caracteres`);
    assert.equal(meta(h, /<link rel="canonical" href="([^"]*)"/), urlDe(pg));
    assert.equal(meta(h, /<meta property="og:url" content="([^"]*)"/), urlDe(pg));
    assert.match(h, /<meta name="robots" content="index, follow/);
    const og = meta(h, /<meta property="og:image" content="([^"]*)"/);
    assert.ok(og.startsWith(BASE + '/'), `og:image absoluta: ${og}`);
    assert.ok(fs.existsSync(path.join(RAIZ, og.slice(BASE.length + 1))), `arquivo do og:image existe: ${og}`);
    assert.match(h, /<meta name="twitter:card" content="summary_large_image">/);
  });

  test(`${pg}: JSON-LD válido, ligado à empresa`, () => {
    const blocos = [...ler(pg).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.equal(blocos.length, 1);
    const dados = JSON.parse(blocos[0][1]);
    const tipos = dados['@graph'].map((n) => n['@type']);
    const pagina = dados['@graph'].find((n) => n['@id'] === urlDe(pg) + '#pagina');
    assert.ok(pagina, 'nó da página');
    assert.equal(pagina.about['@id'], BASE + '/#empresa');
    if (pg === 'index.html') {
      const empresa = dados['@graph'].find((n) => n['@type'] === 'LocalBusiness');
      assert.equal(empresa.telephone, '+55-11-2219-0381');
      assert.equal(empresa.address.postalCode, '04224-010');
      assert.equal(empresa.openingHoursSpecification.dayOfWeek.length, 7);
    } else {
      assert.ok(tipos.includes('BreadcrumbList'));
    }
    if (pg === 'contato.html') {
      const faq = dados['@graph'].find((n) => n['@type'] === 'FAQPage');
      assert.equal(faq.mainEntity.length, 8);
      faq.mainEntity.forEach((q) => assert.ok(q.name.endsWith('?') && q.acceptedAnswer.text.length > 20));
    }
    if (pg === 'servicos.html') {
      assert.equal(dados['@graph'].find((n) => n['@type'] === 'ItemList').itemListElement.length, 6);
    }
  });
}

test('sitemap lista exatamente as páginas indexáveis; robots aponta para ele', () => {
  const locs = [...ler('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs.sort(), INDEXAVEIS.map(urlDe).sort());
  assert.match(ler('robots.txt'), new RegExp(`Sitemap: ${BASE}/sitemap.xml`));
  assert.ok(fs.existsSync(path.join(RAIZ, 'llms.txt')));
});

for (const pg of PAGINAS.filter((p) => !INDEXAVEIS.includes(p))) {
  test(`${pg}: página de referência do blog fica fora do índice`, () => {
    assert.match(ler(pg), /<meta name="robots" content="noindex/);
  });
}

for (const pg of PAGINAS) {
  test(`${pg}: imagens com dimensões, alt, srcset válido e fontes locais`, () => {
    const h = ler(pg);
    assert.doesNotMatch(h, /fonts\.googleapis|fonts\.gstatic/);
    for (const [tag] of h.matchAll(/<img\b[^>]*>/g)) {
      const src = meta(tag, /src="([^"]+)"/);
      assert.match(tag, /\swidth="\d+"/, `width em ${src}`);
      assert.match(tag, /\sheight="\d+"/, `height em ${src}`);
      assert.match(tag, /\salt="[^"]*"/, `alt em ${src}`);
      if (/loading="lazy"/.test(tag)) assert.match(tag, /decoding="async"/, `decoding em ${src}`);
      const srcset = meta(tag, /srcset="([^"]+)"/);
      if (srcset) {
        assert.match(tag, /\ssizes="[^"]+"/, `sizes em ${src}`);
        for (const c of srcset.split(',')) {
          const arq = c.trim().split(' ')[0];
          assert.ok(fs.existsSync(path.join(RAIZ, arq)), `variante existe: ${arq}`);
        }
      }
    }
    for (const href of [...h.matchAll(/<link rel="(?:icon|apple-touch-icon|preload)"[^>]*href="([^"]+)"/g)].map((m) => m[1])) {
      assert.ok(fs.existsSync(path.join(RAIZ, href)), `arquivo existe: ${href}`);
    }
  });
}
