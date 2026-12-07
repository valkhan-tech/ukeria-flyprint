const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abrir, espera, RAIZ } = require('./ajuda');

const caixa = (p, sel) => p.$eval(sel, (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top }; });
const ate = (p, ms) => p.waitForFunction((t) => performance.now() >= t, { polling: 20 }, ms);

test('texto do hero está no HTML desde o início', async () => {
  const fonte = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  const h1 = /<section class="hero home-hero[\s\S]*?<h1[^>]*>([\s\S]*?)<\/h1>/.exec(fonte)[1];
  assert.match(h1, /Materializamos/);
  assert.match(h1, /excelência\./);
  const { pagina, fechar } = await abrir('index.html');
  try {
    assert.match(await pagina.$eval('.home-hero h1', (h) => h.textContent), /Materializamos[\s\S]*excelência\./);
  } finally { await fechar(); }
});

test('botão de orçamento visível em menos de 3 s', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    await ate(pagina, 2900);
    const r = await pagina.$eval('.home-hero__lateral .btn', (b) => {
      const c = b.getBoundingClientRect();
      return { op: getComputedStyle(b).opacity, opPai: getComputedStyle(b.closest('[data-entrada]')).opacity, top: c.top, bottom: c.bottom, w: innerHeight };
    });
    assert.equal(r.op, '1');
    assert.equal(r.opPai, '1');
    assert.ok(r.top >= 0 && r.bottom <= r.w, JSON.stringify(r));
  } finally { await fechar(); }
});

async function posicaoFinal(largura, altura) {
  const { pagina, fechar } = await abrir('index.html', { largura, altura, reduzir: true });
  try { return await caixa(pagina, '[data-voo]'); } finally { await fechar(); }
}

test('avião termina na posição do layout', async () => {
  const esperado = await posicaoFinal(1440, 900);
  const { pagina, fechar } = await abrir('index.html');
  try {
    await ate(pagina, 3000);
    const real = await caixa(pagina, '[data-voo]');
    assert.ok(Math.abs(real.left - esperado.left) <= 1 && Math.abs(real.top - esperado.top) <= 1, JSON.stringify({ real, esperado }));
    assert.equal(await pagina.$eval('[data-voo]', (el) => getComputedStyle(el).opacity), '1');
  } finally { await fechar(); }
});

test('avião pousa certo mesmo se a janela mudar no meio do voo', async () => {
  const esperado = await posicaoFinal(1280, 800);
  const { pagina, fechar } = await abrir('index.html', { largura: 1920, altura: 1080 });
  try {
    await ate(pagina, 600);
    await pagina.setViewport({ width: 1280, height: 800 });
    await espera(3000);
    const real = await caixa(pagina, '[data-voo]');
    assert.ok(Math.abs(real.left - esperado.left) <= 1 && Math.abs(real.top - esperado.top) <= 1, JSON.stringify({ real, esperado }));
  } finally { await fechar(); }
});

test('no celular não aparece rolagem horizontal durante o voo', async () => {
  const { pagina, fechar } = await abrir('index.html', { largura: 390, altura: 844 });
  try {
    assert.ok(await pagina.evaluate(() => document.querySelector('[data-voo]') !== null));
    for (let t = 0; t < 2500; t += 100) {
      const w = await pagina.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(w <= 390, `scrollWidth ${w} em ${t} ms`);
      await espera(100);
    }
  } finally { await fechar(); }
});

test('título dividido em 4 linhas na Home', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    assert.equal(await pagina.evaluate(() => document.querySelectorAll('.home-hero h1 .linha').length), 4);
  } finally { await fechar(); }
});

test('Serviços e Contato animam o título sem avião', async () => {
  for (const nome of ['servicos.html', 'contato.html']) {
    const { pagina, fechar } = await abrir(nome);
    try {
      const r = await pagina.evaluate(() => ({ linhas: document.querySelectorAll('h1 .linha').length, voo: document.querySelectorAll('[data-voo]').length }));
      assert.ok(r.linhas > 0, nome);
      assert.equal(r.voo, 0, nome);
    } finally { await fechar(); }
  }
});

test('foto do hero da Home faz zoom de afastamento', async () => {
  let { pagina, fechar } = await abrir('index.html');
  try {
    assert.equal(await pagina.$eval('.hero__bg--zoom', (el) => getComputedStyle(el).animationDuration), '2.5s');
  } finally { await fechar(); }
  ({ pagina, fechar } = await abrir('index.html', { reduzir: true }));
  try {
    assert.equal(await pagina.$eval('.hero__bg--zoom', (el) => getComputedStyle(el).animationName), 'none');
  } finally { await fechar(); }
});

test('voo em todo carregamento', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    for (let i = 0; i < 2; i++) {
      await pagina.reload({ waitUntil: 'load' });
      await ate(pagina, 300);
      assert.ok(await pagina.$eval('[data-voo]', (el) => el.getAnimations().length > 0), `carga ${i + 1}`);
    }
  } finally { await fechar(); }
});
