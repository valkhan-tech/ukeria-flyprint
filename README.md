# Fly Print — site institucional

Site estático (HTML, CSS e JS puros, sem build) implementado a partir do leiaute Figma `SITE FLY PRINT.fig` e dos textos oficiais `TEXTOS SITE FLYPRINT.pdf`.

## Páginas

| Arquivo | Página |
| --- | --- |
| `index.html` | Home |
| `quem-somos.html` | Quem Somos (história, missão, visão e valores) |
| `servicos.html` | Serviços: abas Offset, Digital, Brindes, Materiais Promocionais, Comunicação Visual e Editorial (link direto: `servicos.html#editorial`) |
| `qualidade.html` | Qualidade (certificações e sustentabilidade) |
| `contato.html` | Contato (formulário de orçamento, mapa e FAQ) |

**Blog (só como referência):** `blog.html` e `blog-*.html` ficam no repositório, mas **não fazem parte desta versão**: nenhuma página aponta para eles e todos têm `noindex`. Para publicar o blog, inclua o link no menu e no rodapé e retire a meta `robots`.

## Estrutura

```text
assets/
  css/fonts.css   @font-face das fontes oficiais (veja "Fontes")
  css/style.css   estilos do site (desktop fiel ao Figma 1920px + responsivo)
  css/animacoes.css  animações: estados iniciais, giro dos asteriscos, hovers
  js/main.js      menu mobile, acordeões, abas/carrossel de serviços, logos, formulário
  js/animacoes.js entrada do hero (voo do avião), revelação ao rolar, contador
  img/            imagens em WebP; nome-480/800/1200/1600.webp são as larguras do srcset
  img/og/         imagens de compartilhamento 1200x630 (WhatsApp, LinkedIn, Facebook)
  img/servicos/   cards das abas de Serviços (fotos e animações) e pôsteres dos vídeos
  img/clientes/   logos de clientes (brancos, para o fundo azul)
  video/          vídeos do hero e das abas (H.264, sem áudio)
  icons/          ícones e grafismos em SVG (vetores extraídos do .fig)
  fonts/          fontes livres servidas pelo próprio site (WOFF2, subconjunto latino)
tests/            testes automatizados (Chrome real): animações, imagens e SEO
tools/variantes.py  gera as larguras do srcset (Python + Pillow)
tools/midia.py      gera fotos, animações, vídeos, logos e marca a partir do material do cliente
docs/identidade-visual.md   guia de identidade visual para qualquer mudança visual
tools/dominio.py    aplica o domínio oficial na publicação (veja "SEO")
robots.txt, llms.txt, favicon.ico, apple-touch-icon.png   arquivos da raiz do site
```

Ao publicar, envie só os arquivos do site (as páginas `.html`, `assets/` e os arquivos da raiz acima). `tests/`, `tools/`, `docs/`, `node_modules/` e os arquivos do Figma ficam fora.

Para ver localmente, abra `index.html` no navegador ou rode um servidor estático, por exemplo `npx serve .`.

## Animações

As animações usam só CSS e JavaScript, sem bibliotecas. O design está em `docs/superpowers/specs/2026-12-07-animacoes-design.md`.

- **Entrada do hero:** o avião de papel voa em arco até a posição do logo em todo carregamento da página. Depois, o título sobe linha a linha e o texto aparece.
- **Asteriscos:** os de fundo dão uma volta a cada 30 s; os selos laranja, a cada 10 s.
- **Ao rolar:** títulos sobem linha a linha, textos fazem fade com subida, fotos sobem até o lugar acompanhando a rolagem e os cards entram em sequência. Imagens nunca ficam transparentes nem recortadas: blocos e cards com imagem só se deslocam.

Os efeitos são ligados pela marcação no HTML:

| Marcação | Efeito |
| --- | --- |
| `data-voo` | o avião que voa na entrada (um por página) |
| `data-linhas` | título dividido em linhas nos `<br>`; no `h1` faz parte da entrada, nos demais aparece ao rolar |
| `data-entrada` | texto do hero que aparece depois do título |
| `class="revela"` | fade com subida de 24 px ao rolar |
| `class="revela-foto"` | foto sobe até o lugar acompanhando a rolagem (sempre visível) |
| `data-sequencia` | os filhos diretos entram um a um, com 80 ms entre eles |
| `data-contador="24"` | número que conta de 0 até o valor ao aparecer |
| `gira-fundo`, `gira-selo`, `gira-reverso` | giro de 30 s, giro de 10 s e sentido contrário |

Sem JavaScript, ou com "reduzir movimento" ativado no sistema, nada se move e todo o conteúdo aparece pronto.

### Testes

Os testes abrem as páginas no Google Chrome instalado na máquina:

```bash
npm install
npm test
```

Se o Chrome estiver em outro caminho, defina a variável `CHROME_PATH`.

## Formulário de orçamento

O formulário valida os campos e abre o WhatsApp `(11) 99003-6006` com a mensagem já preenchida. O número fica em `assets/js/main.js` (constante `WHATSAPP`).

## Fontes

O leiaute usa **Neue Montreal** (texto), **Mont Bold** (títulos) e **Antonio** (títulos condensados). Neue Montreal e Mont são fontes comerciais e não vêm no arquivo do Figma. Até os arquivos licenciados serem adicionados, o site usa as alternativas livres **Inter Tight** e **Montserrat**; Antonio já é a fonte oficial. As três são servidas pelo próprio site, de `assets/fonts/`, sem depender do Google Fonts.

Para ativar as fontes oficiais, copie os `.woff2` para `assets/fonts/` e descomente as linhas `url(...)` em `assets/css/fonts.css`.

## SEO, buscadores de IA e desempenho

- **Domínio:** o site não tem domínio fixo, porque por enquanto roda no GitHub Pages. O JSON-LD usa endereços relativos, e o `og:image` usa caminho relativo. As páginas ainda não têm `canonical`, `og:url` nem `sitemap.xml`, que exigem endereço absoluto. Ao publicar no domínio oficial, rode uma vez `python tools/dominio.py https://www.flyprint.com.br` (com o endereço real) e faça o commit. O script preenche `canonical`, `og:url`, `og:image` e o JSON-LD com endereços absolutos, gera o `sitemap.xml`, adiciona a linha `Sitemap:` ao `robots.txt` e ajusta os links do `llms.txt`. Pode rodar de novo, inclusive com outro domínio.
- **Dados estruturados (schema.org):** a Home descreve a empresa (`LocalBusiness`: endereço, telefones, e-mail, CNPJ, funcionamento 24h, fundação em 2017). As páginas internas têm trilha (`BreadcrumbList`), Serviços lista os 6 serviços e Contato marca as 8 perguntas do FAQ (`FAQPage`), o que ajuda respostas diretas no Google e em assistentes de IA.
- **`llms.txt`:** resumo factual da empresa e das páginas para assistentes de IA (ChatGPT, Perplexity, Gemini). Atualize junto com os textos do site.
- **Blog:** as páginas do blog ficam com `noindex` e fora do sitemap até a publicação. Ao publicar, troque para `index, follow` e rode `tools/dominio.py` de novo: o canonical e o sitemap passam a incluí-las.
- **Imagens:** toda `<img>` tem `width`/`height` (sem saltos de layout), `alt`, e as fotos têm `srcset`/`sizes` medidos no layout real. Depois de trocar ou adicionar uma foto, rode `python tools/variantes.py` e copie o padrão de `srcset` de uma foto vizinha. O material do cliente fica em `docs/referencia/` (fora do git) e é convertido por `python tools/midia.py` (requer ffmpeg; a etapa `marca` usa PyMuPDF).
- **Vídeos e animações:** vídeos mudos, com `preload="none"`, que só tocam na tela e na aba ativa, com botão de pausa. Com `prefers-reduced-motion` ou economia de dados, nada toca e as animações dos cards viram imagem parada.
- **Hospedagem:** configure cache longo (por exemplo um ano) para `assets/` e HTTPS com redirecionamento único para o domínio canônico.
- Os testes `tests/seo.test.js` e `tests/dominio.test.js` conferem tudo isso a cada `npm test`.

## Pendências de conteúdo

- **WhatsApp e e-mail de orçamentos:** o documento de textos traz "[Inserir Aqui]". Usei os dados do Figma: `(11) 99003-6006` e `falecom@flyprint.com.br`.
- **Avaliações do Google (Home):** os cards ainda são os placeholders do Figma. Faltam os depoimentos reais ou um widget de avaliações.
- **Certificações e "Nossas Práticas" (Qualidade):** os textos dizem "[Inserir Aqui todos os certificados]". Os itens são placeholders.
- **Logos da Patties e da Zeiss:** vieram com fundo cinza. Estão em uso até o cliente mandar as versões finais; depois, rodar `python tools/midia.py clientes`.
- **Fontes oficiais (Mont e PP Neue Montreal):** licenças web solicitadas. Até lá, Montserrat e Inter Tight.
