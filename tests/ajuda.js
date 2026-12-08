// Utilitários de teste: abre uma página do site no Chrome real.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer-core');

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const RAIZ = path.resolve(__dirname, '..');

const PAGINAS = [
  'index.html', 'quem-somos.html', 'servicos.html', 'qualidade.html', 'contato.html',
  'blog.html', 'blog-materiais-graficos-para-empresas.html',
  'blog-industria-grafica-em-transformacao.html', 'blog-sustentabilidade-na-industria-grafica.html',
];

function url(pagina) {
  const [arquivo, hash] = pagina.split('#');
  return pathToFileURL(path.join(RAIZ, arquivo)).href + (hash ? '#' + hash : '');
}

async function abrir(pagina, opcoes = {}) {
  const { largura = 1440, altura = 900, js = true, reduzir = false, antes, semEsperar = false } = opcoes;
  const navegador = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  const p = await navegador.newPage();
  await p.setViewport({ width: largura, height: altura });
  await p.setJavaScriptEnabled(js);
  // Fixa a preferência nos dois sentidos: sem isso o Chrome herda a do sistema
  // (no Windows, "Efeitos de animação" desligado vira prefers-reduced-motion: reduce).
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduzir ? 'reduce' : 'no-preference' }]);
  const erros = [];
  p.on('pageerror', (e) => erros.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  if (antes) await antes(p);
  if (semEsperar) p.goto(url(pagina), { waitUntil: 'load' }).catch(() => {});
  else await p.goto(url(pagina), { waitUntil: 'load' });
  return { pagina: p, erros, fechar: () => navegador.close() };
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = { abrir, espera, PAGINAS, RAIZ };
