const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abrir, PAGINAS } = require('./ajuda');

const opacidades = (p) => p.$$eval('.revela', (els) => els.map((el) => getComputedStyle(el).opacity));

test('sem JS todo .revela fica visível', async () => {
  const { pagina, fechar } = await abrir('quem-somos.html', { js: false });
  try {
    const ops = await opacidades(pagina);
    assert.ok(ops.length > 0);
    assert.deepEqual(ops.filter((o) => o !== '1'), []);
  } finally { await fechar(); }
});

test('com JS a página marca html.js-anima', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    assert.equal(await pagina.evaluate(() => document.documentElement.classList.contains('js-anima')), true);
  } finally { await fechar(); }
});

test('reduzir movimento não marca js-anima', async () => {
  const { pagina, fechar } = await abrir('index.html', { reduzir: true });
  try {
    assert.equal(await pagina.evaluate(() => document.documentElement.classList.contains('js-anima')), false);
    const ops = await opacidades(pagina);
    assert.deepEqual(ops.filter((o) => o !== '1'), []);
  } finally { await fechar(); }
});

test('sem erros no console', async () => {
  for (const nome of PAGINAS) {
    const { erros, fechar } = await abrir(nome);
    try { assert.deepEqual(erros, [], nome); } finally { await fechar(); }
  }
});
