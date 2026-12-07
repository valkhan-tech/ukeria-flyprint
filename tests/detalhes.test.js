const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abrir, espera } = require('./ajuda');

const texto = (p) => p.$eval('[data-contador]', (el) => el.textContent);

test('contador começa do zero quando anima', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try { assert.equal(await texto(pagina), '0'); } finally { await fechar(); }
});

test('contador termina em 24', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    await pagina.$eval('.producao', (el) => el.scrollIntoView({ block: 'center' }));
    await espera(2000);
    assert.equal(await texto(pagina), '24');
  } finally { await fechar(); }
});

test('sem JS e com reduzir movimento o contador mostra 24', async () => {
  for (const opcoes of [{ js: false }, { reduzir: true }]) {
    const { pagina, fechar } = await abrir('index.html', opcoes);
    try { assert.equal(await texto(pagina), '24', JSON.stringify(opcoes)); } finally { await fechar(); }
  }
});

test('botão tem brilho no hover', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    const depois = () => pagina.$eval('.btn', (b) => getComputedStyle(b, '::after').transform);
    assert.notEqual(await pagina.$eval('.btn', (b) => getComputedStyle(b, '::after').content), 'none');
    const antes = await depois();
    await pagina.$eval('.btn', (b) => b.scrollIntoView({ block: 'center' }));
    await espera(3000); // espera a entrada do hero terminar
    await pagina.hover('.btn');
    await espera(700);
    assert.notEqual(await depois(), antes);
  } finally { await fechar(); }
});

test('menu tem sublinhado que cresce do centro', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    const r = await pagina.$eval('.nav a', (a) => { const c = getComputedStyle(a, '::after'); return { origem: c.transformOrigin, tr: c.transform, w: parseFloat(c.width) }; });
    assert.ok(Math.abs(parseFloat(r.origem) - r.w / 2) < 0.01, JSON.stringify(r));
    assert.equal(r.tr, 'matrix(0, 0, 0, 1, 0, 0)');
  } finally { await fechar(); }
});

test('aviões do rodapé e dos CTAs ficam parados', async () => {
  for (const [pag, sel] of [['index.html', '.footer__marca img'], ['servicos.html', '.sv-cta .simbolo']]) {
    const { pagina, fechar } = await abrir(pag);
    try {
      await pagina.$eval(sel, (el) => el.scrollIntoView({ block: 'center' }));
      await espera(300);
      assert.equal(await pagina.$eval(sel, (el) => el.getAnimations().length), 0, pag);
    } finally { await fechar(); }
  }
});
