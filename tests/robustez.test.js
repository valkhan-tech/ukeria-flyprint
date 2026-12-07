const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abrir, espera } = require('./ajuda');

// Intercepta o animacoes.js: aborta (atraso < 0) ou atrasa a resposta.
const interceptar = (atraso) => async (p) => {
  await p.setRequestInterception(true);
  p.on('request', (r) => {
    if (!r.url().endsWith('animacoes.js')) return r.continue();
    if (atraso < 0) return r.abort();
    setTimeout(() => r.continue(), atraso);
  });
};

// Sem as fontes externas, para a medida não depender da rede.
const semFontes = async (p) => {
  await p.setRequestInterception(true);
  p.on('request', (r) => (/fonts\.(googleapis|gstatic)/.test(r.url()) ? r.abort() : r.continue()));
};

async function lcp(pagina, opcoes) {
  const { pagina: p, fechar } = await abrir(pagina, { ...opcoes, antes: semFontes });
  try {
    await espera(3500);
    return await p.evaluate(() => new Promise((ok) => {
      new PerformanceObserver((l) => { const e = l.getEntries(); ok(e[e.length - 1].startTime); })
        .observe({ type: 'largest-contentful-paint', buffered: true });
    }));
  } finally { await fechar(); }
}

test('a entrada não atrasa a maior pintura da primeira tela (LCP)', async () => {
  for (const [pag, largura] of [['index.html', 1440], ['contato.html', 1440], ['servicos.html', 1440], ['contato.html', 390]]) {
    const animado = await lcp(pag, { largura });
    const pronto = await lcp(pag, { largura, reduzir: true });
    assert.ok(animado <= pronto + 400, `${pag} ${largura}px: LCP ${Math.round(animado)} ms animado vs ${Math.round(pronto)} ms sem animação`);
  }
});

test('se o script das animações não carregar, o conteúdo aparece', async () => {
  const { pagina, fechar } = await abrir('index.html', { antes: interceptar(-1) });
  try {
    await espera(5000);
    const r = await pagina.evaluate(() => ({
      botao: getComputedStyle(document.querySelector('.home-hero__lateral')).opacity,
      revela: [...document.querySelectorAll('.revela, .revela-foto, [data-sequencia] > *')].map((el) => getComputedStyle(el).opacity).filter((o) => o !== '1').length,
    }));
    assert.equal(r.botao, '1');
    assert.equal(r.revela, 0);
  } finally { await fechar(); }
});

test('se a entrada falhar, o resto da página ainda se revela', async () => {
  const { pagina, fechar } = await abrir('index.html', {
    antes: (p) => p.evaluateOnNewDocument(() => { Element.prototype.animate = function () { throw new Error('falha simulada'); }; }),
  });
  try {
    await espera(1500);
    const r = await pagina.evaluate(() => ({
      lateral: getComputedStyle(document.querySelector('.home-hero__lateral')).opacity,
      js: document.documentElement.classList.contains('js-anima'),
    }));
    assert.equal(r.lateral, '1', JSON.stringify(r));
  } finally { await fechar(); }
});

test('com o script lento o título não aparece e some de novo', async () => {
  const { pagina, fechar } = await abrir('index.html', { antes: interceptar(2500), semEsperar: true });
  try {
    await pagina.waitForFunction(() => performance.now() >= 1000 && document.querySelector('.home-hero h1'), { polling: 50 });
    const op = await pagina.$eval('.home-hero h1', (h) => getComputedStyle(h).opacity);
    const linhas = await pagina.$$eval('.home-hero h1 .linha', (l) => l.length);
    assert.ok(op === '0' || linhas > 0, `título pintado inteiro antes do script (opacity ${op})`);
  } finally { await fechar(); }
});

test('leitor de tela ouve "Produção 24 horas" desde o início', async () => {
  const { pagina, fechar } = await abrir('index.html');
  try {
    const snap = await pagina.accessibility.snapshot({ interestingOnly: true });
    const textos = [];
    (function andar(n) { if (!n) return; if (n.name) textos.push(n.name); (n.children || []).forEach(andar); })(snap);
    const titulo = textos.filter((t) => /produção/i.test(t));
    assert.ok(titulo.some((t) => /24/.test(t)) && !titulo.some((t) => /\b0\b/.test(t)), JSON.stringify(titulo));
  } finally { await fechar(); }
});
