// Crédito de desenvolvimento no rodapé de todas as páginas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PAGINAS, RAIZ } = require('./ajuda');

for (const pg of PAGINAS) {
  test(`${pg}: rodapé credita Ukêria e Valkhan Tech, com links rastreados`, () => {
    const h = fs.readFileSync(path.join(RAIZ, pg), 'utf8');
    const rodape = h.slice(h.indexOf('<footer'), h.indexOf('</footer>'));
    const credito = (rodape.match(/<p class="footer__credito">([\s\S]*?)<\/p>/) || [])[1];
    assert.ok(credito, 'parágrafo do crédito');
    assert.equal(credito.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim(), 'Desenvolvido por Ukêria & Valkhan Tech');
    const links = [...credito.matchAll(/<a href="([^"]+)" target="_blank" rel="noopener">([^<]+)<\/a>/g)].map((m) => [m[2], m[1]]);
    assert.deepEqual(links, [
      ['Ukêria', 'https://ukeria.com.br?utm_source=flyprint.com.br'],
      ['Valkhan Tech', 'https://valkhan.com.br?utm_source=flyprint.com.br'],
    ]);
  });
}
