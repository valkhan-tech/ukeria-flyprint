# Plano de ação: identidade visual e novas imagens

> Situação em 17/12/2026: **aprovado e implementado** (ver §9, "Execução"). As respostas do cliente estão na §7.
> Guia visual de referência: [identidade-visual.md](identidade-visual.md).
> Material do cliente: `docs/referencia/identidade-visual` e `docs/referencia/imagens` (491 MB de imagens, fora do git pelo `.gitignore`).

## 1. Resumo

O cliente entregou três tipos de material:

1. **O manual da marca.** A paleta do manual é idêntica à que o site já usa. Não é preciso trocar cores. É preciso ajustar contraste, tipografia (licenças), ícones e links oficiais.
2. **Fotos que o site já usa, em resolução original.** São 15 fotos, de até 8192 px, mais o mapa. Vamos gerar de novo as variantes WebP a partir desses originais. Os nomes dos arquivos do site não mudam.
3. **Conteúdo que falta no site hoje:**
   - **Vídeo do banner da Home.** Resolve a pendência "ÁREA DO VÍDEO".
   - **6 vídeos verticais de serviço.** Ocupam o espaço `.servico__video`, que hoje mostra um ícone.
   - **44 imagens de serviço.** Hoje só a aba Offset tem fotos. As outras 5 abas mostram `icone-imagem`. Do total, 24 são GIFs animados em stop-motion.
   - **Mapa do Contato em alta resolução.**
   - **39 logos de clientes.** O site tem 13 hoje.
   - **Ícones oficiais em SVG.**

O ganho maior é na página **Serviços**: ela sai de placeholders e passa a mostrar conteúdo real. O maior risco é o **peso**: os originais somam centenas de MB. A seção 4 mostra que dá para ficar leve.

## 2. Classificação dos arquivos recebidos

Legenda das ações:

- **Substituir:** gerar de novo o arquivo que o site já usa, a partir do original.
- **Nova:** imagem nova, que entra no site.
- **Referência:** serve só de guia, não vai para o site.

### 2.1 Home (`1 - HOME`)

| Original | Destino no site | Ação |
|---|---|---|
| `HOME - 1 IMAGEM.jpg` | `home-producao-24h` | Substituir |
| `HOME -  BRINDES.jpg` | `home-promocional` | Substituir |
| `HOME - EDITORIAL.jpg` | `home-editorial` | Substituir |
| `HOME - COMUNICAÇÃO VISUAL.png` | `home-comunicacao-visual` | Substituir |
| `VÍDEO - HOME BANNER.mov` | `video/home-hero-{720,1080}.mp4` + pôster `home-hero` | Nova (o vídeo entra no hero; ver §3.1) |
| `LOGOS/01–39 LOGO.png` | `clientes/<nome>.webp` | 13 substituídas e 26 novas (ver §3.6) |

### 2.2 Quem Somos (`2 - QUEM SOMOS`)

| Original | Destino | Ação |
|---|---|---|
| `BANNER - QUEM SOMOS.jpeg` | `quem-somos-hero` | Substituir |
| `01 - QUEM SOMOS.jpeg` | `historia-1` | Substituir |
| `02 - QUEM SOMOS.jpeg` | `historia-2` | Substituir |
| `03 - QUEM SOMOS 1/2/3.jpeg` | `historia-3/4/5` | Substituir |
| `04 - QUEM SOMOS.jpeg` | `historia-6` | Substituir |

### 2.3 Serviços (`3 - SERVIÇOS`)

- `BANNER - SERVIÇOS.jpg` vira `servicos-hero`. Ação: substituir.
- Nas tabelas a seguir, a ordem é a dos arquivos `ORDEM ... .png`, que valem como referência de layout. Os destinos seguem o padrão `servicos/<aba>-<item>`.
- Tipos de mídia:
  - **GIF:** vira animação (ver §4.3).
  - **Foto:** vira WebP responsivo.

**Offset:** os mesmos 8 itens de hoje, em ordem nova.

| # | Item | Tipo | Hoje no site |
|---|---|---|---|
| 1 | Flyers e Folhetos | GIF | `offset-flyers` (substituir) |
| 2 | Brochuras | foto | `offset-brochuras` (substituir) |
| 3 | Revistas e Publicações | GIF | `offset-revistas` (substituir) |
| 4 | Cartazes | foto | placeholder (nova) |
| 5 | Catálogos | foto | `offset-catalogos` (substituir) |
| 6 | Folders | GIF | `offset-folders` (substituir) |
| 7 | Materiais de Divulgação | foto | `offset-materiais-divulgacao` (substituir) |
| 8 | Embalagens Alimentícias | GIF | `offset-embalagens` (substituir) |

**Digital:** 8 itens, todos novos. "Flyers e Folhetos" e "Folders" passam a ser um só item, "Flyers e Folders". Entra "Cardápios".

| # | Item | Tipo |
|---|---|---|
| 1 | Cartões de Visita | GIF |
| 2 | Papel Timbrado | foto |
| 3 | Envelopes Personalizados | GIF |
| 4 | Apostilas | foto |
| 5 | Flyers e Folders | foto |
| 6 | Cardápios | GIF |
| 7 | Convites | foto |
| 8 | Pastas Corporativas | GIF |

**Brindes:** 6 itens, todos novos. Sai do carrossel "Rótulos Personalizados".

| # | Item | Tipo |
|---|---|---|
| 1 | Press Kits | GIF |
| 2 | Kits Corporativos | foto |
| 3 | Sacolas Personalizadas | GIF |
| 4 | Blocos de Anotações | foto |
| 5 | Cadernos Personalizados | GIF |
| 6 | Caixas Personalizadas | foto |

**Materiais Promocionais:** 6 itens, todos novos. Saem do carrossel "Wobblers" e "Móbiles Promocionais".

| # | Item | Tipo |
|---|---|---|
| 1 | Bandeirola | GIF |
| 2 | Displays de Chão | foto |
| 3 | Displays de Balcão | GIF |
| 4 | Testeiras | foto |
| 5 | Réguas de Gôndola | GIF |
| 6 | Cubos Promocionais | GIF |

A imagem ORDEM trazia o rótulo "MÓBILES PROMOCIONAIS" sobre o card da Bandeirola; o cliente confirmou **Bandeirola**.

**Comunicação Visual:** 8 itens, todos novos. Saem do carrossel "Lonas Impressas" e "Totens". Entram "Móbiles" e "Crachás e Credenciais".

| # | Item | Tipo |
|---|---|---|
| 1 | Adesivos | GIF |
| 2 | Banners | foto |
| 3 | Placas de Sinalização | GIF |
| 4 | Fachadas | foto |
| 5 | Painéis | foto |
| 6 | Móbiles | GIF |
| 7 | Envelopamento de Ambientes | foto (a mesma da Home, então reaproveita `home-comunicacao-visual`) |
| 8 | Crachás e Credenciais | GIF |

**Editorial:** 8 itens, todos novos. Sai do carrossel "Jornais". Entra "Cadernos".

| # | Item | Tipo |
|---|---|---|
| 1 | Livros | GIF |
| 2 | Informativos | GIF |
| 3 | Catálogos | foto |
| 4 | Anuários | foto |
| 5 | Manuais | foto |
| 6 | Revistas | GIF |
| 7 | Cadernos | foto |
| 8 | Apostilas | GIF |

**Vídeos das abas:** 6 vídeos `VIDEO - <ABA>.mp4`, todos 4K verticais (2160×3840), de 10 a 13 s, de 29 a 37 MB cada, com áudio. Cada um vira `video/servico-<aba>.mp4` com pôster próprio e ocupa o `.servico__video` da sua aba.

### 2.4 Qualidade e Contato

| Original | Destino | Ação |
|---|---|---|
| `BANNER - QUALIDADE.jpg` | `qualidade-hero` | Substituir |
| `QUALIDADE - IMAGEM 1.jpg` | `qualidade-sustentabilidade` | Substituir |
| `CONTATO - IMAGEM 1.jpg` | `contato-cta` | Substituir |
| `MAPA - CONTATO.png` (4864×2000) | `mapa` | Substituir. O arquivo tem 4× a caixa de 1216×500; geramos as variantes até 2432 px. |

### 2.5 Ícones e marca

| Original | Destino | Ação |
|---|---|---|
| `ICONES/SVG/ICON *.svg` (7) | `assets/icons/*.svg` | Substituir os ícones do rodapé e do Contato. Usar as cores oficiais: telefone, WhatsApp e e-mail em laranja; local, site, Facebook e Instagram em azul. Minificar com SVGO. |
| `ICONES/SVG/ELEMENTO 1–4.svg` | — | Referência. São os mesmos asteriscos animados que o site já usa. Conferir o traço. |
| `identidade-visual/LOGO/PDF/*` | `assets/img/logo-flyprint.svg`, `simbolo-fly.svg` | Nova. Extrair o vetor do PDF e trocar o WebP por SVG, que é mais nítido e mais leve. |

## 3. Plano por página

### 3.1 Home

**Hero em vídeo:**

- Marcação: `<video autoplay muted loop playsinline preload="metadata" poster="assets/img/home-hero-1200.webp">` com dois `<source>`:
  - 1280 px, para telas até 900 px;
  - 1920 px, para telas maiores, escolhido pelo atributo `media`, com fallback no JS.
- O texto que já está gravado no vídeo ("Materializamos visões com EXCELÊNCIA EM CADA ETAPA") pode duplicar o H1. Ver a pergunta 1 da §7.
- Com `prefers-reduced-motion: reduce`, o vídeo não toca e fica só o pôster. Isso respeita a regra já testada no site.
- O pôster é o maior elemento visível ao abrir a página (LCP). Ele recebe `fetchpriority="high"` e o `preload` que o site já faz hoje.
- O avião da animação de entrada continua por cima do vídeo.

**Outras mudanças:**

- **Fotos 24h, Promocional, Editorial e Comunicação Visual:** gerar de novo a partir dos originais.
- **Clientes:** ver §3.6.

### 3.2 Quem Somos

As 7 fotos são geradas de novo a partir dos originais. Não muda nada no HTML.

### 3.3 Serviços (a maior mudança)

- **Cards das 6 abas:** atualizar conforme as tabelas da §2.3. Muda o número de itens: Brindes e Promocionais passam a ter 6. Mudam também a ordem, os rótulos, o `alt` e o `aria-label`.
- **Carrossel:** conferir se aceita 6 itens sem quebrar a navegação das setas.
- **Vídeo de cada aba:**
  - o `.servico__video placeholder` vira `<video muted loop playsinline preload="none" poster>`;
  - o vídeo só carrega quando a aba fica ativa e visível na tela (`IntersectionObserver` + troca de aba);
  - pausa quando a aba sai de vista.
- **GIFs:**
  - viram WebP animado, com pôster estático tirado do **último quadro**;
  - o primeiro quadro dos stop-motions é vazio (ver o guia, §7);
  - com movimento reduzido, mostra só o pôster.
- **Dados estruturados:** atualizar o JSON-LD `OfferCatalog` / `Service` com a lista nova de itens. Fazer o mesmo no `llms.txt`.

### 3.4 Qualidade e Contato

- Gerar de novo o hero, a imagem de sustentabilidade, a do CTA e o mapa.
- **Ícones de contato:** usar os SVGs oficiais.

### 3.5 Rodapé e dados institucionais

- Link do **Instagram**: `https://www.instagram.com/flyprint_grafica/`. Hoje aponta para `instagram.com` genérico.
- **Facebook:** o manual não traz a URL. Ver §7.
- **JSON-LD `Organization.sameAs`:** incluir o Instagram oficial.

### 3.6 Logos de clientes (Home)

- **Tratamento dos 39 PNGs.** São de 1080×1080, brancos sobre fundo transparente e com muita sobra de margem. Para cada um:
  - cortar a margem transparente;
  - exportar em WebP com altura de 120 px e 2× para telas de alta densidade, sem perda;
  - usar `width`/`height` reais e `alt` com o nome da marca.
- **Patties (04) e Zeiss (36)** vieram com fundo cinza, não transparente. Pedir ao cliente versões limpas. Até lá, ficam fora ou são recortadas à mão.
- **Layout:** com 39 logos, a faixa vira uma grade ou um letreiro contínuo e lento. Com movimento reduzido, fica estático.
- **Peso:** a soma das 39 deve ficar abaixo de 150 KB. Todas com `loading="lazy"`.

## 4. Especificações de otimização

### 4.1 Fotos

- **Mesmo pipeline de hoje** (`tools/variantes.py`): WebP com qualidade entre 78 e 82, variantes de 480, 800, 1200 e 1600 px, `srcset`/`sizes`, `width`/`height` e `loading="lazy"` fora da primeira dobra.
- **Novo no script:** aceitar o original como entrada, para não gerar a partir do WebP já comprimido. Também:
  - converter o perfil de cor para sRGB;
  - remover os metadados EXIF;
  - corrigir a orientação.
- **AVIF:** opcional, pelo elemento `<picture>`. Rende 20 a 30% a menos de peso. Recomendo deixar para uma fase 2, porque dobra o número de arquivos.

### 4.2 Vídeos (medido em amostras reais)

| Vídeo | Original | Teste | Resultado |
|---|---|---|---|
| Banner Home | `.mov` HEVC 1080p, 11,5 MB, com áudio | H.264 1920 px, CRF 25, sem áudio | **4,5 MB** |
| Banner Home | — | H.264 1280 px, CRF 26, sem áudio | **2,0 MB** |
| Serviço Offset | 4K vertical, ~33 MB, com áudio | H.264 720×1280, CRF 27, sem áudio | **1,6 MB** |

Regras:

- H.264 (`yuv420p`), com `-movflags +faststart` e sem faixa de áudio.
- O **HEVC não entra no site**, porque não toca no Chrome e no Firefox sem suporte do hardware.
- Opcional: uma versão AV1/WebM como primeira opção (`<source type="video/webm">`), com cerca de 40% a menos de peso.
- Pôsteres em WebP, tirados de um quadro que represente o vídeo.
- Os vídeos ficam em `assets/video/`. Total estimado: cerca de 16 MB entre todos. Só o da Home carrega ao abrir a página; os outros, só quando a aba é aberta.

### 4.3 GIFs em stop-motion (medido)

| GIF | Original | WebP animado 738 px | Pôster (último quadro) |
|---|---|---|---|
| Cubos Promocionais (15 quadros) | 2.267 KB | **272 KB** | 20 KB |
| Flyers e Folhetos (5 quadros) | 783 KB | **109 KB** | 23 KB |

- Caem de 85% a 88%. Por isso a recomendação é **WebP animado**.
- Por que não vídeo: o mesmo GIF em MP4 deu 449 KB, porque o stop-motion tem pouca redundância entre quadros. O WebP animado também se comporta como imagem: tem `alt`, `loading="lazy"` e cabe no `srcset`.
- Largura de 738 px, que é 2× o card. Exportar também uma versão de 480 px para celular.
- Movimento reduzido: um `<picture>` com `<source media="(prefers-reduced-motion: reduce)" srcset="...-poster.webp">` mostra o pôster. Funciona sem JS.

### 4.4 Peso estimado por página

A primeira dobra abaixo considera conexão 4G e é uma estimativa.

| Página | Hoje | Depois | Observação |
|---|---|---|---|
| Home | ~0,5 MB | ~2,5 MB com vídeo 720p | O vídeo é transmitido aos poucos. O LCP continua sendo o pôster. |
| Serviços (aba ativa) | ~0,4 MB | ~1,8 MB | 8 cards em média, metade animados, mais o vídeo da aba. Abas inativas não carregam nada. |

## 5. Fases

| Fase | Entrega | Estimativa |
|---|---|---|
| **0. Decisões** | Respostas da §7 | Depende do cliente |
| **1. Fundamentos da marca** | Logo e símbolo em SVG, ícones oficiais, link do Instagram, `sameAs`, auditoria de contraste (lista em `identidade-visual.md` §2) | 0,5 dia |
| **2. Fotos que já existem** | `variantes.py` lendo os originais; as 16 imagens regeneradas, incluindo o mapa | 0,5 dia |
| **3. Serviços** | 44 cards (38 novos, 6 substituídos), GIFs convertidos, rótulos e ordem nova, 6 vídeos, carregamento só da aba ativa, JSON-LD e `llms.txt` | 1,5 a 2 dias |
| **4. Hero em vídeo** | Vídeo da Home com pôster e movimento reduzido, junto com o avião | 0,5 dia |
| **5. Clientes** | 39 logos tratados e a faixa ou grade nova | 0,5 dia |
| **6. Verificação** | Testes, Lighthouse (celular e computador), revisão visual por página | 0,5 dia |

Ordem sugerida: as fases 1 e 2 podem começar já, porque não dependem de nenhuma resposta. A fase 3 depende das perguntas 2 e 3 da §7, e a fase 4 depende da pergunta 1.

**Nova ferramenta:** `tools/midia.py`. Converte GIF em WebP animado com pôster, transcodifica os vídeos (ffmpeg) e trata os logos de clientes. É repetível, para quando o cliente mandar material novo.

## 6. Testes a adicionar (`tests/*.test.js`)

- **Serviços:**
  - cada aba tem o número de cards da ORDEM (8, 8, 6, 6, 8, 8), com rótulos na ordem certa;
  - nenhum `icone-imagem` sobra.
- **Vídeos:**
  - todo `<video>` tem `muted`, `playsinline` e `poster`;
  - nenhum `.mov` ou HEVC no HTML;
  - os vídeos das abas inativas não baixam nada;
  - com movimento reduzido, nenhum vídeo toca.
- **Animações:** com movimento reduzido, os cards animados mostram o pôster, verificado pelo `currentSrc`.
- **Imagens:** toda imagem tem `alt`, `width` e `height`. As que ficam abaixo da primeira dobra são `lazy`.
- **Orçamento de peso** (o teste falha se passar):
  - cada WebP animado ≤ 350 KB;
  - cada vídeo de serviço ≤ 2,5 MB;
  - vídeo da Home ≤ 5 MB;
  - cada logo de cliente ≤ 8 KB.
- **Links:** o Instagram aponta para `@flyprint_grafica`.
- **Contraste:** os pares de cor de texto definidos no guia atingem 4.5:1, ou 3:1 para texto grande.

## 7. Perguntas para o cliente

1. **Texto gravado no vídeo da Home.** O vídeo traz "Materializamos visões com EXCELÊNCIA EM CADA ETAPA". O hero já tem esse texto como H1, que é importante para o SEO.
   - **(a)** Manter o H1 visível e pedir uma versão do vídeo **sem texto**. É a minha recomendação.
   - **(b)** Usar o vídeo como está e deixar o H1 só para leitores de tela.
   - **(c)** Manter os dois.
2. **Bandeirola ou Móbiles?** Na aba Materiais Promocionais, a imagem ORDEM mostra o rótulo "MÓBILES PROMOCIONAIS" sobre o card da Bandeirola. Qual dos dois vale?
3. **Serviços que saem do site.** Confirmar a retirada de:
   - Rótulos e Displays de Balcão, em Brindes;
   - Wobblers, Banners e Móbiles, em Promocionais;
   - Lonas e Totens, em Comunicação Visual;
   - Jornais, em Editorial.
4. **Logos sem transparência.** Enviar versões com fundo transparente da **Patties** e da **Zeiss**.
5. **Licenças de fonte para web.**
   - **Mont:** só recebemos as versões DEMO Heavy e ExtraLight. O site usa a Bold. É preciso licença web da Fontfabric.
   - **PP Neue Montreal:** é preciso licença web da Pangram Pangram.
   - Até lá, o site segue com as substitutas livres que já usa: Montserrat e Inter Tight.
6. **Razão social.** A ficha cadastral diz "Fly Print Grafica Editora EIRELLI" e o rodapé diz "Fly Print Gráfica Editora Ltda". Qual é a atual?
7. **Facebook.** Qual é a URL oficial da página?
8. **E-mails.** Exibir algum dos outros e-mails da ficha (atendimento1@, financeiro@)? Ou o site continua só com o principal?

### Respostas do cliente (17/12/2026)

1. **Vídeo da Home:** a frase aparece de forma discreta em parte do vídeo. Mantém o vídeo como está e o H1 visível.
2. **Bandeirola** é o nome do card.
3. **Serviços que saíram do carrossel** continuam no site, sem imagem, como um destaque pequeno ("Também produzimos").
4. **Patties e Zeiss:** usar os logos disponíveis agora; serão trocados quando chegarem os finais.
5. **Licenças de fonte:** solicitadas. O site segue com Montserrat e Inter Tight até lá.
6. **Razão social:** usar a da ficha cadastral, "Fly Print Grafica Editora EIRELLI".
7. **Redes:** Instagram @flyprint_grafica; Facebook https://www.facebook.com/flyprintimpressos/.
8. **Outros e-mails:** não exibir.

## 8. Fora do escopo desta proposta

- Trocar fotos por outras novas que não estejam na pasta do cliente.
- Blog. Continua só como referência, com `noindex`.
- Domínio definitivo. Continua sem nada fixo; `tools/dominio.py` resolve na hora de publicar.

## 9. Execução

Implementado em 17/12/2026, sem commit, para comparação do antes e depois.

- **Pipeline:** `tools/midia.py` gera tudo a partir dos originais (`fotos`, `servicos`, `videos`, `clientes`, `marca`). Rodar de novo quando o cliente mandar material novo, por exemplo os logos finais da Patties e da Zeiss.
- **Fotos:** as 16 imagens foram geradas de novo a partir dos originais, com conversão para sRGB e sem EXIF. Os heroes grandes ficaram mais leves que antes: `servicos-hero` de 138 para 126 KB, `qualidade-hero` de 190 para 177 KB, `contato-cta` de 196 para 180 KB. O mapa passou a ser panorâmico, 2432×1000, com `sizes="1216px"`, porque a caixa tem sempre cerca de 1216 px de largura.
- **Serviços:**
  - 44 cards, em `assets/img/servicos/`, recortados em 4:3.
  - 23 deles são animações em WebP. Com movimento reduzido, cada uma mostra uma versão parada, pelo `<picture>`, sem JS. A versão parada é o quadro com mais conteúdo, porque alguns GIFs também terminam vazios.
  - Ordem em linhas, como na imagem ORDEM: 1 a 4 em cima, 5 a 8 embaixo.
  - Lista "Também produzimos" para os itens sem imagem.
  - JSON-LD com um `OfferCatalog` por serviço e `llms.txt` atualizado.
- **Vídeos:**
  - H.264 sem áudio, com `preload="none"`.
  - Só baixam e tocam quando estão na tela e na aba ativa. Não tocam com movimento reduzido nem com economia de dados.
  - Botão de pausa (WCAG 2.2.2).
  - No hero, o vídeo aparece por cima da foto, que continua sendo a imagem principal (LCP). São 2 MB em 720p e 4,5 MB em 1080p, para telas acima de 1280 px.
  - Vídeos das abas: entre 0,7 e 1,7 MB cada.
- **Clientes:** 39 logos com margem cortada e área visual igual para todos (entre 3 e 11 KB cada). A faixa passou a correr em 120 s.
- **Marca:**
  - Logo e símbolo em SVG, extraídos dos PDFs oficiais. O `logo-flyprint.webp` continua só para o JSON-LD.
  - Ícones oficiais: telefone, WhatsApp e e-mail em laranja.
  - Setas do carrossel com ícone preto sobre azul.
- **Removidos por falta de uso:** `offset-*.webp` antigos, `icone-video.webp`, `simbolo-fly*.webp` e `mapa-480/800`.
- **Testes:** `tests/midia.test.js` cobre:
  - cards e ordem;
  - destaques sem imagem;
  - movimento reduzido;
  - vídeos por aba;
  - hero e pausa;
  - logos;
  - orçamento de peso;
  - marca, redes e razão social.

**Pendências:**

- Auditoria de contraste dos títulos azuis e laranja sobre fundo claro. Ficam como estão, porque o manual usa assim; a lista está no guia, §2.
- Logos finais da Patties e da Zeiss.
- Licenças das fontes.
