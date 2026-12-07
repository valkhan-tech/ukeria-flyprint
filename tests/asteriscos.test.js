const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abrir } = require('./ajuda');

async function estilo(pagina, nome, sel, opcoes = {}) {
  const { pagina: p, fechar } = await abrir(pagina, opcoes);
  try {
    return await p.$eval(sel, (el) => {
      const c = getComputedStyle(el);
      return { dur: c.animationDuration, it: c.animationIterationCount, dir: c.animationDirection, nome: c.animationName, fundo: c.backgroundImage };
    });
  } finally { await fechar(); }
}

test('asterisco da Home gira 1 volta / 30 s', async () => {
  const e = await estilo('index.html', 'home', '.clientes .asterisco-fundo');
  assert.equal(e.dur, '30s');
  assert.equal(e.it, 'infinite');
});

test('selo 24h gira 1 volta / 10 s', async () => {
  assert.equal((await estilo('index.html', '', '.producao__selo')).dur, '10s');
});

test('selo da Missão gira 1 volta / 10 s', async () => {
  assert.equal((await estilo('quem-somos.html', '', '.mvv__icone[src*="selo-missao"]')).dur, '10s');
});

test('faixa laranja do Quem Somos gira ao contrário', async () => {
  const e = await estilo('quem-somos.html', '', '.faixa-cta--laranja .asterisco-fundo');
  assert.equal(e.dir, 'reverse');
  assert.equal(e.dur, '30s');
});

test('faixa azul da Qualidade e lista do Blog giram 1 volta / 30 s', async () => {
  assert.equal((await estilo('qualidade.html', '', '.faixa-cta--azul .asterisco-fundo')).dur, '30s');
  assert.equal((await estilo('blog.html', '', '.blog-lista__asterisco')).dur, '30s');
});

test('as faixas não usam mais o asterisco como imagem de fundo', async () => {
  assert.equal((await estilo('index.html', '', '.clientes')).fundo, 'none');
  assert.equal((await estilo('qualidade.html', '', '.faixa-cta--azul')).fundo, 'none');
  assert.equal((await estilo('quem-somos.html', '', '.faixa-cta--laranja')).fundo, 'none');
});

test('reduzir movimento para o giro', async () => {
  for (const pag of ['index.html', 'quem-somos.html', 'qualidade.html', 'blog.html']) {
    const { pagina, fechar } = await abrir(pag, { reduzir: true });
    try {
      const nomes = await pagina.$$eval('.gira-fundo, .gira-selo', (els) => els.map((el) => getComputedStyle(el).animationName));
      assert.ok(nomes.length > 0, pag);
      assert.deepEqual(nomes.filter((n) => n !== 'none'), [], pag);
    } finally { await fechar(); }
  }
});
