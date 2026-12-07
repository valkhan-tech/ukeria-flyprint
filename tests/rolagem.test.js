const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abrir, espera } = require('./ajuda');

const ate = (p, ms) => p.waitForFunction((t) => performance.now() >= t, { polling: 20 }, ms);
const estado = (p, sel) => p.$eval(sel, (el) => {
  const c = getComputedStyle(el);
  return { visivel: el.classList.contains('visivel'), op: c.opacity, tr: c.transform, clip: c.clipPath };
});

test('elemento abaixo da dobra começa escondido e aparece ao rolar', async () => {
  const { pagina, fechar } = await abrir('quem-somos.html');
  try {
    const sel = '.historia--4 .historia__texto';
    const antes = await estado(pagina, sel);
    assert.equal(antes.visivel, false);
    assert.equal(antes.op, '0');
    await pagina.$eval(sel, (el) => el.scrollIntoView({ block: 'center' }));
    await pagina.waitForFunction((s) => { const c = getComputedStyle(document.querySelector(s)); return c.opacity === '1' && c.transform === 'none'; }, { timeout: 2000 }, sel).catch(() => {});
    const depois = await estado(pagina, sel);
    assert.equal(depois.visivel, true);
    assert.equal(depois.op, '1');
    assert.equal(depois.tr, 'none');
  } finally { await fechar(); }
});

test('foto revela em cortina', async () => {
  const { pagina, fechar } = await abrir('quem-somos.html');
  try {
    const sel = '.historia--4 .historia__foto';
    assert.equal((await estado(pagina, sel)).clip, 'inset(100% -24px -24px)');
    await pagina.$eval(sel, (el) => el.scrollIntoView({ block: 'center' }));
    await pagina.waitForFunction((s) => getComputedStyle(document.querySelector(s)).clipPath === 'inset(-24px)', { timeout: 2500 }, sel).catch(() => {});
    assert.equal((await estado(pagina, sel)).clip, 'inset(-24px)');
  } finally { await fechar(); }
});

test('cards entram em sequência de 80 ms', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    const atraso = await pagina.$eval('.solucoes__grid > :nth-child(3)', (el) => getComputedStyle(el).transitionDelay);
    assert.match(atraso, /0\.16s/);
  } finally { await fechar(); }
});

test('hover dos cards da MVV não herda o atraso da sequência', async () => {
  const { pagina, fechar } = await abrir('quem-somos.html');
  try {
    const r = await pagina.$eval('.mvv > :nth-child(3)', (el) => {
      const c = getComputedStyle(el);
      return { prop: c.transitionProperty, atraso: c.transitionDelay };
    });
    const props = r.prop.split(', '); const atrasos = r.atraso.split(', ');
    assert.equal(atrasos[props.indexOf('height')], '0s', JSON.stringify(r));
  } finally { await fechar(); }
});

test('página aberta por âncora mostra o conteúdo já na tela', async () => {
  for (const [pag, sel] of [['servicos.html#editorial', '#editorial .servico__topo'], ['contato.html#orcamento', '#orcamento .ct-titulo']]) {
    const { pagina, fechar } = await abrir(pag);
    try {
      await ate(pagina, 1200);
      assert.equal((await estado(pagina, sel)).op, '1', pag);
      const naTela = await pagina.$eval(sel, (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
      assert.ok(naTela, pag);
    } finally { await fechar(); }
  }
});

test('aba de serviço trocada revela seus cards', async () => {
  const { pagina, fechar } = await abrir('servicos.html');
  try {
    await pagina.click('.submenu a[href="#digital"]');
    await espera(1200);
    const r = await pagina.$$eval('#digital .carrossel__item', (els) => els
      .filter((el) => {
        // visível de fato: dentro da viewport e da área recortada do carrossel
        const c = el.getBoundingClientRect(); const t = el.parentElement.getBoundingClientRect();
        return c.width > 0 && c.top < innerHeight && c.bottom > 0 && c.left < Math.min(innerWidth, t.right) && c.right > Math.max(0, t.left);
      })
      .map((el) => el.classList.contains('visivel')));
    assert.ok(r.length > 0, 'nenhum card na tela');
    assert.deepEqual(r.filter((v) => !v), []);
  } finally { await fechar(); }
});

test('título de seção dividido em linhas', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    assert.ok(await pagina.$eval('.solucoes h2', (h) => h.querySelectorAll('.linha').length > 0));
  } finally { await fechar(); }
});
