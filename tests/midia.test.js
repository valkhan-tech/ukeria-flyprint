// Material novo do cliente: serviços com fotos/animações/vídeos, vídeo do hero,
// logos de clientes, marca em SVG e dados institucionais.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abrir, espera, PAGINAS, RAIZ } = require('./ajuda');

const ler = (arq) => fs.readFileSync(path.join(RAIZ, arq), 'utf8');
const kb = (arq) => fs.statSync(path.join(RAIZ, arq)).size / 1024;

// Ordem das imagens "ORDEM CARROSSEL" enviadas pelo cliente.
const CARDS = {
  offset: ['Flyers e Folhetos', 'Brochuras', 'Revistas e Publicações', 'Cartazes', 'Catálogos', 'Folders', 'Materiais de Divulgação', 'Embalagens Alimentícias'],
  digital: ['Cartões de Visita', 'Papel Timbrado', 'Envelopes Personalizados', 'Apostilas', 'Flyers e Folders', 'Cardápios', 'Convites', 'Pastas Corporativas'],
  brindes: ['Press Kits', 'Kits Corporativos', 'Sacolas Personalizadas', 'Blocos de Anotações', 'Cadernos Personalizados', 'Caixas Personalizadas'],
  'materiais-promocionais': ['Bandeirola', 'Displays de Chão', 'Displays de Balcão', 'Testeiras', 'Réguas de Gôndola', 'Cubos Promocionais'],
  'comunicacao-visual': ['Adesivos', 'Banners', 'Placas de Sinalização', 'Fachadas', 'Painéis', 'Móbiles', 'Envelopamento de Ambientes', 'Crachás e Credenciais'],
  editorial: ['Livros', 'Informativos', 'Catálogos', 'Anuários', 'Manuais', 'Revistas', 'Cadernos', 'Apostilas'],
};
// Itens que saíram do carrossel mas continuam no portfólio, sem imagem.
const EXTRAS = {
  brindes: ['Rótulos Personalizados'],
  'materiais-promocionais': ['Wobblers', 'Móbiles Promocionais'],
  'comunicacao-visual': ['Lonas Impressas', 'Totens'],
  editorial: ['Jornais'],
};

test('serviços: cada aba tem os cards da ORDEM do cliente, com imagem real', async () => {
  const { pagina, fechar } = await abrir('servicos.html', { reduzir: true });
  try {
    const abas = await pagina.$$eval('.servico', (els) => els.map((s) => ({
      id: s.id,
      cards: [...s.querySelectorAll('.carrossel__item')].map((li) => ({
        titulo: li.querySelector('h3').textContent.trim(),
        src: li.querySelector('img').getAttribute('src'),
        alt: li.querySelector('img').getAttribute('alt'),
        placeholder: !!li.querySelector('.placeholder'),
      })),
    })));
    assert.deepEqual(abas.map((a) => a.id), Object.keys(CARDS));
    for (const aba of abas) {
      assert.deepEqual(aba.cards.map((c) => c.titulo), CARDS[aba.id], aba.id);
      for (const c of aba.cards) {
        assert.equal(c.placeholder, false, `${aba.id}/${c.titulo} ainda é placeholder`);
        assert.match(c.src, /^assets\/img\/servicos\/.+\.webp$/);
        assert.ok(fs.existsSync(path.join(RAIZ, c.src)), c.src);
        assert.ok(c.alt.includes(c.titulo), `alt de ${c.titulo}: ${c.alt}`);
      }
    }
    assert.equal(await pagina.$$eval('img[src*="icone-imagem"], img[src*="icone-video"]', (e) => e.length), 0);
  } finally { await fechar(); }
});

test('serviços: cards em duas linhas na ordem de leitura da ORDEM (1–4 em cima, 5–8 embaixo)', async () => {
  for (const [aba, cols] of [['offset', 4], ['brindes', 3]]) {
    const { pagina, fechar } = await abrir(`servicos.html#${aba}`, { reduzir: true });
    try {
      const pos = await pagina.$$eval(`#${aba} .carrossel__item`, (els) => els.map((e) => {
        const r = e.getBoundingClientRect(); return { x: r.left, y: r.top };
      }));
      for (let i = 1; i < pos.length; i++) {
        if (i % cols) {
          assert.equal(pos[i].y, pos[i - 1].y, `${aba}: item ${i + 1} na mesma linha`);
          assert.ok(pos[i].x > pos[i - 1].x, `${aba}: item ${i + 1} à direita`);
        } else {
          assert.ok(pos[i].y > pos[0].y, `${aba}: item ${i + 1} abre a segunda linha`);
          assert.equal(pos[i].x, pos[0].x, `${aba}: item ${i + 1} alinhado ao primeiro`);
        }
      }
    } finally { await fechar(); }
  }
});

test('serviços: itens sem imagem aparecem como destaque discreto na aba', async () => {
  const { pagina, fechar } = await abrir('servicos.html', { reduzir: true });
  try {
    for (const [aba, itens] of Object.entries(EXTRAS)) {
      const r = await pagina.$eval(`#${aba}`, (s) => {
        const caixa = s.querySelector('.servico__extras');
        return caixa && { itens: [...caixa.querySelectorAll('li')].map((li) => li.textContent.trim()), imgs: caixa.querySelectorAll('img').length };
      });
      assert.ok(r, `#${aba} sem .servico__extras`);
      assert.deepEqual(r.itens, itens);
      assert.equal(r.imgs, 0);
    }
    for (const aba of ['offset', 'digital']) {
      assert.equal(await pagina.$eval(`#${aba}`, (s) => !!s.querySelector('.servico__extras')), false, aba);
    }
  } finally { await fechar(); }
});

test('serviços: animações viram imagem parada com movimento reduzido', async () => {
  const ler = (reduzir) => abrir('servicos.html', { reduzir }).then(async ({ pagina, fechar }) => {
    try {
      const imgs = await pagina.$$eval('#offset .carrossel__item img', (els) => Promise.all(els.map(async (img) => {
        img.loading = 'eager'; await img.decode().catch(() => {});
        return { src: img.getAttribute('src'), atual: img.currentSrc, animada: !!img.closest('picture') };
      })));
      return imgs;
    } finally { await fechar(); }
  });
  const normal = await ler(false);
  const reduzido = await ler(true);
  const animadas = normal.filter((i) => i.animada);
  assert.equal(animadas.length, 4, 'Offset tem 4 animações');
  normal.forEach((img, i) => {
    if (!img.animada) return;
    assert.doesNotMatch(img.atual, /-estatico/, `normal: ${img.atual}`);
    assert.match(reduzido[i].atual, /-estatico(-480)?\.webp$/, `reduzido: ${reduzido[i].atual}`);
  });
});

test('serviços: vídeo de cada aba é mudo, inline, com pôster e só baixa na aba ativa', async () => {
  const pedidos = [];
  const { pagina, fechar } = await abrir('servicos.html#brindes', {
    antes: (p) => p.on('request', (r) => { if (/\/assets\/video\//.test(r.url())) pedidos.push(r.url()); }),
  });
  try {
    const videos = await pagina.$$eval('.servico video', (vs) => vs.map((v) => ({
      aba: v.closest('.servico').id, muted: v.muted, inline: v.playsInline, loop: v.loop,
      poster: v.getAttribute('poster') || v.dataset.poster, fontes: [...v.querySelectorAll('source')].map((s) => s.getAttribute('src')),
    })));
    assert.equal(videos.length, 6);
    for (const v of videos) {
      assert.ok(v.muted && v.inline && v.loop, JSON.stringify(v));
      assert.match(v.poster, /assets\/img\/servicos\/video-.+\.webp/);
      assert.deepEqual(v.fontes, [`assets/video/servico-${v.aba}.mp4`]);
      assert.ok(fs.existsSync(path.join(RAIZ, v.fontes[0])));
    }
    await pagina.$eval('#brindes video', (v) => v.scrollIntoView({ block: 'center' }));
    await pagina.waitForFunction(() => !document.querySelector('#brindes video').paused, { timeout: 5000 });
    assert.ok(pedidos.length > 0 && pedidos.every((u) => u.includes('servico-brindes')), pedidos.join('\n'));
    // Trocar de aba pausa o vídeo que saiu de cena.
    await pagina.click('.submenu a[href="#editorial"]');
    await espera(300);
    assert.equal(await pagina.$eval('#brindes video', (v) => v.paused), true);
  } finally { await fechar(); }
});

test('vídeos não tocam nem baixam com movimento reduzido', async () => {
  for (const pg of ['index.html', 'servicos.html']) {
    const pedidos = [];
    const { pagina, fechar } = await abrir(pg, {
      reduzir: true,
      antes: (p) => p.on('request', (r) => { if (/\.mp4$/.test(r.url())) pedidos.push(r.url()); }),
    });
    try {
      await pagina.evaluate(() => document.querySelector('video').scrollIntoView({ block: 'center' }));
      await espera(600);
      assert.deepEqual(pedidos, [], pg);
      assert.equal(await pagina.$$eval('video', (vs) => vs.every((v) => v.paused)), true, pg);
    } finally { await fechar(); }
  }
});

test('home: hero em vídeo sobre a foto, que continua sendo a imagem principal', async () => {
  const h = ler('index.html');
  assert.doesNotMatch(h, /\.mov"/);
  const { pagina, fechar } = await abrir('index.html');
  try {
    const r = await pagina.$eval('.home-hero', (s) => {
      const v = s.querySelector('video.hero__video');
      return v && {
        muted: v.muted, inline: v.playsInline, loop: v.loop, preload: v.getAttribute('preload'),
        fontes: [...v.querySelectorAll('source')].map((f) => f.getAttribute('src')),
        foto: s.querySelector('img.hero__bg').getAttribute('fetchpriority'),
        pausa: !!s.querySelector('button.video-pausa'),
      };
    });
    assert.ok(r, 'sem video.hero__video');
    assert.ok(r.muted && r.inline && r.loop, JSON.stringify(r));
    assert.equal(r.preload, 'none');
    assert.equal(r.foto, 'high');
    assert.ok(r.pausa, 'sem botão de pausa');
    for (const f of r.fontes) assert.ok(fs.existsSync(path.join(RAIZ, f)), f);
    await pagina.waitForFunction(() => !document.querySelector('.hero__video').paused, { timeout: 8000 });
    // Botão de pausa (WCAG 2.2.2) para e retoma.
    await pagina.click('.home-hero .video-pausa');
    assert.equal(await pagina.$eval('.hero__video', (v) => v.paused), true);
    assert.equal(await pagina.$eval('.home-hero .video-pausa', (b) => b.getAttribute('aria-pressed')), 'true');
  } finally { await fechar(); }
});

test('home: 39 logos de clientes com nome, dimensões e peso pequeno', () => {
  const h = ler('index.html');
  const trilha = /<ul class="marquee__trilha">([\s\S]*?)<\/ul>/.exec(h)[1];
  const logos = [...trilha.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  assert.equal(logos.length, 39);
  for (const tag of logos) {
    const src = /src="([^"]+)"/.exec(tag)[1];
    assert.match(tag, /alt="[^"]+"/, src);
    assert.ok(kb(src) <= 12, `${src}: ${kb(src).toFixed(1)} KB`);
  }
});

test('orçamento de peso das mídias novas', () => {
  const dir = (d) => fs.readdirSync(path.join(RAIZ, d)).map((f) => `${d}/${f}`);
  for (const f of dir('assets/img/servicos')) {
    const limite = /-estatico|video-/.test(f) ? 60 : 300;
    assert.ok(kb(f) <= limite, `${f}: ${kb(f).toFixed(0)} KB > ${limite}`);
  }
  for (const f of dir('assets/video')) {
    const limite = /home-hero-1080/.test(f) ? 5000 : /home-hero/.test(f) ? 2500 : 2000;
    assert.ok(kb(f) <= limite, `${f}: ${kb(f).toFixed(0)} KB > ${limite}`);
  }
});

test('marca em SVG no cabeçalho e redes oficiais em todas as páginas', () => {
  for (const pg of PAGINAS) {
    const h = ler(pg);
    assert.match(h, /<a class="header__logo"[^>]*>\s*<img src="assets\/img\/logo-flyprint\.svg"/, pg);
    assert.match(h, /href="https:\/\/www\.instagram\.com\/flyprint_grafica\/"/, pg);
    assert.match(h, /href="https:\/\/www\.facebook\.com\/flyprintimpressos\/"/, pg);
    assert.doesNotMatch(h, /href="https:\/\/www\.(instagram|facebook)\.com\/"/, pg);
    assert.match(h, /Fly Print Grafica Editora EIRELLI/, pg);
    assert.doesNotMatch(h, /Editora Ltda/, pg);
  }
  const ld = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(ler('index.html'))[1]);
  const empresa = ld['@graph'].find((n) => n['@id'] === './#empresa');
  assert.equal(empresa.legalName, 'Fly Print Grafica Editora EIRELLI');
  assert.deepEqual(empresa.sameAs, ['https://www.instagram.com/flyprint_grafica/', 'https://www.facebook.com/flyprintimpressos/']);
});
