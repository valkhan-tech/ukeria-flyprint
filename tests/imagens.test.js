// Imagens nunca ficam escondidas pelas animações: só se deslocam.
const test = require('node:test');
const assert = require('node:assert/strict');
const { abrir, PAGINAS } = require('./ajuda');

// Opacidade efetiva (produto dos ancestrais) e recortes de cada <img> da página.
async function estadoDasImagens(p) {
  return p.evaluate(() => [...document.querySelectorAll('img')].map((img) => {
    let el = img, opacidade = 1, recorte = 'none';
    while (el && el.nodeType === 1) {
      const cs = getComputedStyle(el);
      opacidade *= parseFloat(cs.opacity);
      if (cs.visibility === 'hidden') opacidade = 0;
      if (cs.clipPath !== 'none' && recorte === 'none') recorte = cs.clipPath;
      el = el.parentElement;
    }
    return { src: img.getAttribute('src'), opacidade: Math.round(opacidade * 100) / 100, recorte };
  }));
}

for (const pagina of PAGINAS) {
  test(`${pagina}: com animação, toda imagem fica tão visível quanto sem animação, antes de rolar`, async () => {
    const base = await abrir(pagina, { reduzir: true });
    const esperado = await estadoDasImagens(base.pagina);
    await base.fechar();

    const { pagina: p, fechar } = await abrir(pagina);
    try {
      await p.waitForFunction(() => document.documentElement.classList.contains('voo-concluido'), { timeout: 8000 });
      const atual = await estadoDasImagens(p);
      assert.equal(atual.length, esperado.length);
      atual.forEach((img, i) => {
        assert.equal(img.opacidade, esperado[i].opacidade, `${img.src}: opacidade ${img.opacidade}, esperado ${esperado[i].opacidade}`);
        assert.equal(img.recorte, esperado[i].recorte, `${img.src}: recortada por ${img.recorte}`);
      });
    } finally { await fechar(); }
  });
}

test('index.html: a foto da produção sobe até o lugar acompanhando a rolagem, sempre visível', async () => {
  const { pagina: p, fechar } = await abrir('index.html');
  try {
    const ler = () => p.evaluate(() => {
      const f = document.querySelector('.producao__foto');
      const cs = getComputedStyle(f);
      return { y: new DOMMatrixReadOnly(cs.transform).m42, opacidade: cs.opacity, recorte: cs.clipPath };
    });
    // Ainda abaixo da dobra: deslocada para baixo, mas visível. A linha do tempo
    // da rolagem só fica ativa no primeiro quadro, por isso a espera.
    await p.waitForFunction(() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.producao__foto')).transform).m42 > 20, { timeout: 5000 }).catch(() => {});
    const antes = await ler();
    assert.ok(antes.y > 20, `deslocamento antes de rolar: ${antes.y}`);
    assert.equal(antes.opacidade, '1');
    assert.equal(antes.recorte, 'none');
    // Rolando até a foto ficar no meio da tela: chega ao lugar.
    await p.evaluate(() => document.querySelector('.producao__foto').scrollIntoView({ block: 'center' }));
    await p.waitForFunction(() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.producao__foto')).transform).m42 === 0, { timeout: 3000 });
  } finally { await fechar(); }
});
