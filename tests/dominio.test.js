// tools/dominio.py: aplica o domínio oficial numa cópia do site, sem tocar no repositório.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { RAIZ } = require('./ajuda');

const INDEXAVEIS = ['index.html', 'quem-somos.html', 'servicos.html', 'qualidade.html', 'contato.html'];
const DOMINIO = 'https://exemplo.com.br';

function copiaDoSite() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flyprint-'));
  for (const f of fs.readdirSync(RAIZ)) {
    if (f.endsWith('.html') || ['robots.txt', 'llms.txt'].includes(f)) fs.copyFileSync(path.join(RAIZ, f), path.join(dir, f));
  }
  return dir;
}
const aplicar = (dir, dominio) => execFileSync('python', [path.join(RAIZ, 'tools', 'dominio.py'), dominio, '--raiz', dir], { encoding: 'utf8' });

test('dominio.py preenche canonical, og:url, og:image, JSON-LD, sitemap, robots e llms.txt', () => {
  const dir = copiaDoSite();
  try {
    aplicar(dir, DOMINIO + '/');
    const ler = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
    for (const pg of INDEXAVEIS) {
      const url = DOMINIO + (pg === 'index.html' ? '/' : '/' + pg);
      const h = ler(pg);
      assert.match(h, new RegExp(`<link rel="canonical" href="${url}">`), pg);
      assert.match(h, new RegExp(`<meta property="og:url" content="${url}">`), pg);
      assert.match(h, new RegExp(`<meta property="og:image" content="${DOMINIO}/assets/img/og/`), pg);
      const ld = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      const pagina = ld['@graph'].find((n) => n['@id'] === url + '#pagina');
      assert.ok(pagina, `${pg}: @id absoluto da página`);
      assert.equal(pagina.about['@id'], DOMINIO + '/#empresa');
    }
    assert.doesNotMatch(ler('blog.html'), /rel="canonical"/, 'blog (noindex) fica sem canonical');
    const locs = [...ler('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    assert.deepEqual(locs, INDEXAVEIS.map((pg) => DOMINIO + (pg === 'index.html' ? '/' : '/' + pg)).sort());
    assert.match(ler('robots.txt'), new RegExp(`^Sitemap: ${DOMINIO}/sitemap.xml$`, 'm'));
    assert.match(ler('llms.txt'), new RegExp(`\\[Quem Somos\\]\\(${DOMINIO}/quem-somos.html\\)`));

    // Rodar de novo, até com outro domínio, não duplica nada.
    const antes = INDEXAVEIS.map(ler).join('');
    aplicar(dir, DOMINIO);
    assert.equal(INDEXAVEIS.map(ler).join(''), antes);
    aplicar(dir, 'https://outro.com.br');
    const h = ler('contato.html');
    assert.equal((h.match(/rel="canonical"/g) || []).length, 1);
    assert.match(h, /<link rel="canonical" href="https:\/\/outro.com.br\/contato.html">/);
    assert.equal((ler('robots.txt').match(/^Sitemap:/gm) || []).length, 1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('dominio.py não mexe em links externos do llms.txt', () => {
  const dir = copiaDoSite();
  try {
    fs.appendFileSync(path.join(dir, 'llms.txt'), '\n- [WhatsApp](https://wa.me/5511990036006)\n');
    aplicar(dir, DOMINIO);
    aplicar(dir, 'https://outro.com.br');
    const t = fs.readFileSync(path.join(dir, 'llms.txt'), 'utf8');
    assert.match(t, /\[WhatsApp\]\(https:\/\/wa.me\/5511990036006\)/);
    assert.match(t, /\[Quem Somos\]\(https:\/\/outro.com.br\/quem-somos.html\)/);
    assert.doesNotMatch(t, /exemplo\.com\.br/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
