# Animações do site Fly Print — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar vida ao site com o voo de entrada do avião, os asteriscos girando e revelações minimalistas ao rolar, sem atrasar o conteúdo.

**Architecture:** Um CSS (`assets/css/animacoes.css`) e um JS (`assets/js/animacoes.js`) novos, carregados em todas as páginas. As funções puras (trajetória e divisão em linhas) ficam expostas para testes no Node; a parte de DOM é testada no Chrome real via puppeteer-core. Os estados iniciais escondidos só valem quando `<html>` tem a classe `js-anima`, aplicada por um script inline no `<head>` e só sem `prefers-reduced-motion`.

**Tech Stack:** HTML/CSS/JS puros (sem build). Testes: `node:test` + `puppeteer-core` (dependência só de desenvolvimento) usando o Chrome instalado.

**Spec:** `docs/superpowers/specs/2026-12-07-animacoes-design.md`

## Global Constraints

- Sem bibliotecas de animação e sem build: o site continua sendo arquivos estáticos.
- Animar só `transform`, `opacity` e `clip-path`.
- Durações de 0,5 a 0,8 s (exceto o voo, de 1,9 s, e o loop dos asteriscos) com `cubic-bezier(.2,.7,.2,1)`.
- Botão "Solicitar Orçamento" do hero da Home visível e clicável em **menos de 3 s** após o carregamento.
- O texto do hero existe no HTML desde o início; a animação só o revela.
- `prefers-reduced-motion: reduce`: nada voa nem gira e todo o conteúdo aparece pronto.
- Sem JavaScript, todo o conteúdo fica visível.
- Asteriscos de fundo: 1 volta a cada **30 s**. Selos laranja: 1 volta a cada **10 s**. Asterisco da faixa laranja do Quem Somos: sentido **reverso**.
- Sequência das grades de cards: **80 ms** entre itens. Linhas de título: **80 ms** entre linhas. Fade com subida de **24 px**.
- Chrome para os testes: `process.env.CHROME_PATH`, com padrão `C:/Program Files/Google/Chrome/Application/chrome.exe`.

## Review Focus

1. **Página aberta por âncora** (`servicos.html#editorial`, `contato.html#orcamento`): o conteúdo que já está na tela ao abrir precisa aparecer sem esperar rolagem. Teste na Task 5.
2. **Aba de serviço trocada depois do carregamento:** os cards da aba que estava oculta (`hidden`) precisam se revelar quando a aba aparece. Teste na Task 5.
3. **Janela redimensionada durante o voo:** o avião precisa terminar exatamente na posição do layout atual, sem ficar deslocado. Teste na Task 3.
4. **Celular (390 px):** a trajetória do voo precisa ser proporcional e não pode criar barra de rolagem horizontal. Teste na Task 3.
5. **"Reduzir movimento" ativado:** nada voa nem gira, e o contador já mostra "24". Testes nas Tasks 1, 4 e 6.

---

## Estrutura de arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| `assets/css/animacoes.css` (novo) | Estados iniciais e finais, keyframes, hovers, giro dos asteriscos, `prefers-reduced-motion` |
| `assets/js/animacoes.js` (novo) | Funções puras + orquestração: entrada do hero, revelação ao rolar, contador |
| `assets/js/main.js` | Perde o bloco de revelação (linhas 141-152), que passa para `animacoes.js` |
| `assets/css/style.css` | Perde `.revela` (317-318, 901) e as imagens de fundo dos asteriscos (286-287, 386) |
| 9 páginas `.html` | Script inline no `<head>`, `<link>` e `<script>` novos, marcações `data-*`, `<img>` dos asteriscos |
| `package.json`, `tests/` (novos) | Testes |

**Atributos de marcação** (o contrato entre o HTML e o JS):

- `data-voo`: o avião que voa no carregamento.
- `data-linhas`: um título dividido em linhas nos `<br>`.
- `data-entrada`: elementos do hero que aparecem depois do título.
- `.revela`: fade com subida.
- `.revela-foto`: revelação em cortina.
- `data-sequencia`: container cujos filhos diretos entram em sequência.
- `data-contador="24"`: contador.
- `.gira-fundo`, `.gira-selo`, `.gira-reverso`: giro dos asteriscos.

---

### Task 1: Base: testes, arquivos novos e "visível sem JS"

**Files:**

- Create: `package.json`, `tests/ajuda.js`, `tests/base.test.js`, `assets/css/animacoes.css`, `assets/js/animacoes.js`
- Modify: `assets/js/main.js:141-152`, `assets/css/style.css:317-318,901`, as 9 páginas `.html`

**Interfaces:**

- Produces:
  - `tests/ajuda.js` exporta `abrir(pagina: string, opcoes?: {largura?: number, altura?: number, js?: boolean, reduzir?: boolean}) => Promise<{pagina: Page, fechar(): Promise<void>}>`, que abre `file:///<repo>/<pagina>`.
  - `window.FlyAnima` (navegador) e `module.exports` (Node) expõem as funções puras das Tasks 2 e 3.
  - A classe `js-anima` em `<html>`.

- [ ] **Step 1:** Criar `package.json`:
  - `"private": true`
  - `"scripts": {"test": "node --test tests/"}`
  - `devDependencies`: `puppeteer-core`

  Depois, rodar `npm install`.

- [ ] **Step 2: Escrever os testes que falham.** `tests/base.test.js`:
  - `sem JS todo .revela fica visível`: em `quem-somos.html` com `js:false`, todo `.revela` tem `getComputedStyle(el).opacity === '1'`.
  - `com JS a página marca html.js-anima`: em `index.html`, `document.documentElement.classList.contains('js-anima') === true`.
  - `reduzir movimento não marca js-anima`: em `index.html` com `reduzir:true`, a classe está ausente e todo `.revela` tem opacity `'1'`.
  - `sem erros no console`: nas 9 páginas, nenhum `pageerror` nem `console.error`.

- [ ] **Step 3:** Rodar `npm test`. Esperado: FAIL em "sem JS" e "js-anima".

- [ ] **Step 4: Implementar.**
  - **Script inline no `<head>` das 9 páginas**, antes dos `<link>`: `if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('js-anima');`
  - **`<link>` de `assets/css/animacoes.css`** depois do `style.css`.
  - **`<script src="assets/js/animacoes.js" defer>`** antes do `main.js`.
  - **Mover a regra `.revela`** do `style.css` para o `animacoes.css`, prefixada com `.js-anima`. Remover o bloco `.revela` do media `prefers-reduced-motion` em `style.css:901`.
  - **Mover o observer de revelação** de `main.js` para `animacoes.js`: a função `observarRevelacao()` é a base da Task 5.
  - **No `animacoes.js`**, usar o padrão UMD simples: um IIFE que cria `api = {}`, faz `if (typeof module === 'object') module.exports = api; else window.FlyAnima = api;` e só roda o código de DOM quando `typeof document !== 'undefined'`.

- [ ] **Step 5:** Rodar `npm test`. Esperado: PASS.

- [ ] **Step 6: Commit.** `git add package.json package-lock.json tests assets *.html` e depois `git commit -m "Base das animações: arquivos, testes e conteúdo visível sem JS"`.

---

### Task 2: Funções puras: trajetória em arco e divisão em linhas

**Files:**

- Modify: `assets/js/animacoes.js`
- Test: `tests/puras.test.js`

**Interfaces:**

- Produces:
  - `arcoKeyframes(inicio: {x: number, y: number}, passos?: number = 24) => Array<{transform: string, opacity: number, offset: number}>`. Os quadros do voo, em coordenadas relativas à posição final do avião (`0,0`). A trajetória é uma Bézier cúbica de `inicio` até `(0,0)`. Os pontos de controle são escolhidos para fazer uma curva por baixo, chegando com a tangente a **-35°**, que é a inclinação do logo. A rotação de cada quadro é `ângulo da tangente + 35°`; a escala vai de 0,6 a 1; a opacidade vai de 0 a 1 nos primeiros 10%.
  - `pontoInicial(alvo: {left: number, top: number, width: number, height: number}, viewport: {largura: number, altura: number}) => {x: number, y: number}`. Coloca o avião fora da tela à esquerda (`x = -(alvo.left + alvo.width + 40)`), um pouco abaixo (`y = min(viewport.altura * .25, 260)`).
  - `dividirTextoEmLinhas(html: string) => string[]`. Separa o `innerHTML` nos `<br>` (com ou sem barra) e descarta os vazios.

- [ ] **Step 1: Escrever os testes que falham** em `tests/puras.test.js`, com `require('../assets/js/animacoes.js')`:
  - **`arcoKeyframes termina na posição e na inclinação do logo`:** o último quadro tem `transform === 'translate(0px, 0px) rotate(0deg) scale(1)'` e `opacity === 1`.
  - **`arcoKeyframes começa no ponto inicial, invisível`:** com `inicio = {x: -500, y: 200}`, o primeiro quadro contém `translate(-500px, 200px)` e `opacity === 0`.
  - **`arcoKeyframes tem offsets crescentes de 0 a 1`.**
  - **`as rotações nunca passam de 90° em módulo`:** o avião nunca vira de cabeça para baixo.
  - **`pontoInicial fica totalmente fora da tela à esquerda`:** com `alvo = {left: 365, top: 493, width: 88, height: 91}`, `x + alvo.left + alvo.width < 0`.
  - **`dividirTextoEmLinhas`:** `'Materializamos<br>visões com<br/>segurança e<br>excelência.'` resulta em 4 itens; `'a<br><br>b'` resulta em `['a','b']`.

- [ ] **Step 2:** Rodar `npm test -- --test-name-pattern="arco|pontoInicial|dividir"`. Esperado: FAIL (as funções não existem).

- [ ] **Step 3:** Implementar as três funções. Arredondar os valores do `transform` para 1 casa decimal, e o último quadro exatamente com os valores do teste.

- [ ] **Step 4:** Rodar `npm test`. Esperado: PASS.

- [ ] **Step 5: Commit.** `git commit -m "Funções de trajetória do voo e divisão de títulos em linhas"`.

---

### Task 3: Entrada do hero (voo, linhas do título, entrada do texto, zoom da foto)

**Files:**

- Modify: `assets/js/animacoes.js`, `assets/css/animacoes.css`
- Modify (marcação): `index.html`, `quem-somos.html`, `qualidade.html`, `blog.html`, `servicos.html`, `contato.html`
- Test: `tests/hero.test.js`

**Interfaces:**

- Consumes: `arcoKeyframes`, `pontoInicial`, `dividirTextoEmLinhas` (Task 2).
- Produces:
  - `entradaHero(raiz: Document) => Promise<void>`. Resolve quando a sequência termina.
  - A classe `.linha > .linha__texto` gerada a partir de `[data-linhas]`, reutilizada na Task 5.

- [ ] **Step 1: Marcar o HTML.**

  | Página | `data-voo` | `data-linhas` | `data-entrada` |
  | --- | --- | --- | --- |
  | `index.html` | `.simbolo-mini` | `h1` | `.home-hero__lateral` |
  | `quem-somos.html` | `.qs-hero .simbolo` | `h1` | `p` do hero |
  | `qualidade.html` | `.certificacoes .simbolo` | `h1` do hero | `p` do hero |
  | `blog.html` | `.blog-hero .simbolo` | `h1` | `p` |
  | `servicos.html` | (sem avião) | `h1` | `.sv-hero__texto`, `.submenu` |
  | `contato.html` | (sem avião) | `.ct-intro h1` | `.ct-intro p` |

  Na Home, adicionar a classe `hero__bg--zoom` em `.hero__bg`.

- [ ] **Step 2: Escrever os testes que falham** em `tests/hero.test.js`:
  - **`texto do hero está no HTML desde o início`:** em `index.html`, logo no `domcontentloaded`, `h1.textContent` contém `Materializamos` e `excelência.`.
  - **`botão de orçamento visível em menos de 3 s`:** em `index.html`, ler em t=2900 ms `getComputedStyle(document.querySelector('.home-hero__lateral .btn')).opacity`, `=== '1'`, e o `boundingClientRect` do botão dentro da viewport.
  - **`avião termina na posição do layout`:** em `index.html`, depois de 3 s, a diferença entre `getBoundingClientRect()` de `[data-voo]` e o retângulo medido com `animacoes` desligadas (abrir com `reduzir:true`) é ≤ 1 px em `left` e `top`.
  - **`avião pousa certo mesmo se a janela mudar no meio do voo`:** abrir em 1920×1080, em t=600 ms redimensionar para 1280×800 e esperar 3 s. A posição tem diferença ≤ 1 px da medida com `reduzir:true` em 1280×800.
  - **`no celular não aparece rolagem horizontal durante o voo`:** em 390×844, amostrar `document.documentElement.scrollWidth <= 390` a cada 100 ms durante 2,5 s.
  - **`título dividido em 4 linhas na Home`:** `document.querySelectorAll('.home-hero h1 .linha').length === 4`.
  - **`Serviços e Contato animam o título sem avião`:** `.linha` existe nas duas páginas e não existe `[data-voo]`.
  - **`foto do hero da Home faz zoom de afastamento`:** em `index.html`, `.hero__bg--zoom` tem `animationDuration === '2.5s'`. Com `reduzir:true`, `animationName === 'none'`.
  - **`voo em todo carregamento`:** recarregar `index.html` duas vezes. Nas duas, em t=300 ms, `[data-voo]` tem `getAnimations().length > 0`.

- [ ] **Step 3:** Rodar `npm test -- --test-name-pattern="hero|avião|título|voo|botão"`. Esperado: FAIL.

- [ ] **Step 4: Implementar.**
  - **CSS:**
    - `.js-anima [data-voo]` e `.js-anima [data-entrada]` com `opacity:0`;
    - `.linha { display:block; overflow:hidden }`;
    - `.js-anima .linha__texto { display:block; transform:translateY(105%) }`;
    - `.hero__bg--zoom`, animado de `scale(1.08)` a `scale(1)` em 2,5 s. A `opacity` de `.hero__bg` não muda.
  - **JS: `entradaHero` faz a sequência:**
    1. Divide `[data-linhas]` em `.linha > .linha__texto`, usando `dividirTextoEmLinhas` e preservando o HTML de cada linha.
    2. Se houver `[data-voo]`, mede o `getBoundingClientRect()`, calcula `pontoInicial`, e roda `el.animate(arcoKeyframes(...), {duration: 1900, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'backwards'})`.
    3. As linhas começam no ponto de 1500 ms do voo (ou imediatamente, sem avião). Cada linha dura 700 ms, com 80 ms entre linhas.
    4. `[data-entrada]` começa 400 ms depois da primeira linha: fade com subida de 24 px em 800 ms.

    Usar `fill: 'backwards'` e retirar o estado inicial pelo CSS ao final (classe `voo-concluido` no `<html>`), para que um resize posterior não deixe o avião preso numa posição calculada.
  - Chamar `entradaHero(document)` no `DOMContentLoaded` só quando `html.js-anima` existe. Quando não existe, não fazer nada.

- [ ] **Step 5:** Rodar `npm test`. Esperado: PASS.

- [ ] **Step 6: Commit.** `git commit -m "Entrada do hero: voo em arco do avião e título linha a linha"`.

---

### Task 4: Asteriscos e selos girando

**Files:**

- Modify: `assets/css/style.css:286-287,386`, `assets/css/animacoes.css`
- Modify (marcação): `index.html` (seção `.clientes`, `.producao__selo`), `quem-somos.html` (faixa laranja, `.mvv__icone` da Missão), `qualidade.html` (faixa azul), `blog.html` (`.blog-lista__asterisco`)
- Test: `tests/asteriscos.test.js`

**Interfaces:**

- Produces: as classes `.asterisco-fundo`, `.gira-fundo`, `.gira-selo`, `.gira-reverso`.

- [ ] **Step 1: Escrever os testes que falham:**
  - **`asterisco da Home gira 1 volta / 30 s`:** `getComputedStyle(document.querySelector('.clientes .asterisco-fundo')).animationDuration === '30s'`, com `animationIterationCount === 'infinite'`.
  - **`selo 24h gira 1 volta / 10 s`:** `.producao__selo` com `animationDuration === '10s'`.
  - **`selo da Missão gira 1 volta / 10 s`.**
  - **`faixa laranja do Quem Somos gira ao contrário`:** `.faixa-cta--laranja .asterisco-fundo` com `animationDirection === 'reverse'`.
  - **`faixa azul da Qualidade e lista do Blog giram 1 volta / 30 s`.**
  - **`as faixas não usam mais o asterisco como imagem de fundo`:** o `backgroundImage` computado de `.clientes`, `.faixa-cta--azul` e `.faixa-cta--laranja` é `'none'`.
  - **`reduzir movimento para o giro`:** com `reduzir:true`, `animationName === 'none'` em todos os `.gira-fundo` e `.gira-selo`.

- [ ] **Step 2:** Rodar `npm test -- --test-name-pattern="gira|asterisco|selo"`. Esperado: FAIL.

- [ ] **Step 3: Implementar.**
  - **Trocar os `background` de asterisco** do `style.css` por `<img class="asterisco-fundo gira-fundo" src="assets/icons/asterisco.svg" alt="">`, como primeiro filho de cada seção. A seção fica com `position:relative; overflow:hidden`; o conteúdo, com `position:relative`.
  - **Posições** (centro de rotação = centro da imagem), em relação à seção de 1920 px, copiadas do Figma:

    | Seção | `width` | `left` | `top` | `opacity` |
    | --- | --- | --- | --- | --- |
    | `.clientes` (Home) | 666px | `calc(50% - 783px)` | -317px | .07 |
    | `.faixa-cta--azul` (Qualidade) | 666px | `calc(50% - 783px)` | 91px | .07 |
    | `.faixa-cta--laranja` (Quem Somos) | 606px | `calc(50% + 276px)` | 57px | .07 (+ `gira-reverso`) |
    | `.blog-lista__asterisco` | (já existente) | | | (+ `gira-fundo`) |

    A cor é preta, via `filter: brightness(0)`.
  - **Animação:**
    - `@keyframes gira { to { transform: rotate(360deg) } }`;
    - `.gira-fundo { animation: gira 30s linear infinite }`;
    - `.gira-selo { animation: gira 10s linear infinite }`;
    - `.gira-reverso { animation-direction: reverse }`;
    - dentro de `@media (prefers-reduced-motion: reduce)`, `animation: none`.
  - **Remover os 3 SVGs `fundo-asterisco-*.svg`**, que ficam sem uso.

- [ ] **Step 4:** Rodar `npm test`. Esperado: PASS. Conferir visualmente a Home, o Quem Somos e a Qualidade em 1920 px contra o PDF do Figma: o asterisco ocupa a mesma região no quadro inicial.

- [ ] **Step 5: Commit.** `git commit -m "Asteriscos e selos girando em loop"`.

---

### Task 5: Revelação ao rolar (linhas, fade, cortina nas fotos, sequência de cards)

**Files:**

- Modify: `assets/js/animacoes.js`, `assets/css/animacoes.css`, páginas `.html` (marcação)
- Test: `tests/rolagem.test.js`

**Interfaces:**

- Consumes: `observarRevelacao()` (Task 1); `.linha > .linha__texto` (Task 3).
- Produces: `observarRevelacao(raiz: Document) => IntersectionObserver`. Adiciona `.visivel` aos alvos ao cruzarem a viewport (`rootMargin: '0px 0px -8% 0px'`), e revela de imediato o que já está na tela no carregamento.

- [ ] **Step 1: Marcar o HTML:**
  - **`data-linhas`** nos `h2` de seção: Home (soluções, clientes, depoimentos, CTA), Qualidade (`.ql-titulo`), FAQ e `h2` de CTA.
  - **`.revela-foto`** no lugar de `.revela` nas fotos: `.producao__foto`, `.historia__foto`, `.historia-tira img`, `.sustentabilidade__foto`, e as figuras dos `.card-solucao`.
  - **`data-sequencia`** em `.solucoes__grid`, `.depoimentos__grid`, `.carrossel__trilha`, `.blog-grid`, `.mvv`. O `.marquee` dos logos fica de fora, porque já está em movimento contínuo.

- [ ] **Step 2: Escrever os testes que falham:**
  - **`elemento abaixo da dobra começa escondido e aparece ao rolar`:**
    - em `quem-somos.html`, a `.historia--4 .historia__texto` começa sem `.visivel` e com opacity `'0'`;
    - depois de `scrollIntoView()` e 1 s, tem `.visivel` e opacity `'1'`;
    - o `transform` computado é `'none'` (subida de 24 px concluída).
  - **`foto revela em cortina`:** `.historia--4 .historia__foto` tem, antes, `clipPath === 'inset(100% 0px 0px)'` e, depois, `'inset(0px)'`.
  - **`cards entram em sequência de 80 ms`:** em `index.html`, o terceiro filho de `.solucoes__grid` tem `transitionDelay` contendo `0.16s`.
  - **`página aberta por âncora mostra o conteúdo já na tela`:** em `servicos.html#editorial`, em t=1200 ms, `#editorial .servico__topo` está com opacity `'1'`. Em `contato.html#orcamento`, `#orcamento .ct-titulo` também.
  - **`aba de serviço trocada revela seus cards`:** em `servicos.html`, clicar em `.submenu a[href="#digital"]`, esperar 1,2 s e conferir se todo `#digital .carrossel__item` visível na viewport tem `.visivel`.
  - **`título de seção dividido em linhas`:** o `h2` de soluções da Home tem `.linha`.

- [ ] **Step 3:** Rodar `npm test -- --test-name-pattern="rolar|cortina|sequência|âncora|aba|seção"`. Esperado: FAIL.

- [ ] **Step 4: Implementar.**
  - **CSS** (tudo sob `.js-anima`):
    - `.revela-foto { clip-path: inset(100% 0 0 0); transition: clip-path .8s }`, com `.visivel → inset(0)`;
    - `[data-linhas] .linha__texto`, que sobe ao receber `.visivel` no título;
    - `[data-sequencia] > *` com `transition-delay: calc(var(--i) * 80ms)`.
  - **JS:**
    - `observarRevelacao` observa `.revela`, `.revela-foto`, `[data-linhas]` (fora do hero) e `[data-sequencia] > *`, definindo `--i` pelo índice de cada filho;
    - ao trocar de aba, `main.js` não precisa fazer nada: o `IntersectionObserver` dispara quando o `hidden` sai. Conferir pelo teste.

- [ ] **Step 5:** Rodar `npm test`. Esperado: PASS.

- [ ] **Step 6: Commit.** `git commit -m "Revelação ao rolar: linhas, cortina nas fotos e cards em sequência"`.

---

### Task 6: Contador 0→24, hovers e acabamento

**Files:**

- Modify: `assets/js/animacoes.js`, `assets/css/animacoes.css`, `index.html`, `README.md`
- Test: `tests/detalhes.test.js`

**Interfaces:**

- Consumes: `observarRevelacao` (Task 5).
- Produces: `contar(el: HTMLElement, ate: number, duracaoMs?: number = 1200) => void`.

- [ ] **Step 1: Marcar o HTML.** Em `index.html`, trocar `Produção 24 horas.` por `Produção <span data-contador="24">24</span> horas.`. O "24" fica no HTML; o JS só zera quando vai animar.

- [ ] **Step 2: Escrever os testes que falham:**
  - **`contador termina em 24`:** rolar até `.producao` e esperar 2 s. `[data-contador]` tem `textContent === '24'`.
  - **`contador começa do zero quando anima`:** antes de rolar, `textContent === '0'`.
  - **`sem JS e com reduzir movimento o contador mostra 24`:** com `js:false` e com `reduzir:true`, `textContent === '24'`.
  - **`botão tem brilho no hover`:** `getComputedStyle(document.querySelector('.btn'), '::after').content !== 'none'`. Depois de `hover()` e 700 ms, a `transform` do `::after` mudou.
  - **`menu tem sublinhado que cresce do centro`:** `.nav a::after` com `transform-origin` contendo `50%`. Sem hover, `transform === 'matrix(0, 0, 0, 1, 0, 0)'`.
  - **`aviões do rodapé e dos CTAs ficam parados`:** `.footer__marca img` e `.sv-cta .simbolo` têm `getAnimations().length === 0`.

- [ ] **Step 3:** Rodar `npm test -- --test-name-pattern="contador|brilho|sublinhado|parados"`. Esperado: FAIL.

- [ ] **Step 4: Implementar.**
  - **`contar`:** usa `requestAnimationFrame` com desaceleração (`1 - (1 - t)^3`), arredondando para inteiro. É disparado pela revelação de `.producao`.
  - **`.btn`:** `position:relative; overflow:hidden`. O `::after` é uma faixa diagonal branca a 25% de opacidade, que atravessa de `translateX(-120%)` para `translateX(120%)` em 0,7 s no `:hover`.
  - **`.nav a::after`:** sublinhado azul de 2 px, `scaleX(0)` para `scaleX(1)` com `transform-origin: 50%`. Apenas acima de 960 px (no menu mobile, não).
  - **`README.md`:** acrescentar uma seção "Animações" explicando os atributos `data-*` e como rodar `npm test`.

- [ ] **Step 5:** Rodar `npm test`. Esperado: PASS.

- [ ] **Step 6: Conferência visual.** Capturas em 1920×1080 e em 390×844, em t=0,5 s, t=1,5 s e t=3 s, da Home e do Quem Somos. O avião precisa estar no meio do voo em 0,5 s e pousado em 3 s. No quadro final, a comparação lado a lado com o PDF do Figma não pode ter diferença de layout.

- [ ] **Step 7: Commit.** `git commit -m "Contador 24h, hovers e documentação das animações"`.
