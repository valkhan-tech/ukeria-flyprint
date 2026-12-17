# Identidade visual da Fly Print — guia para o site

Guia de consulta para **qualquer alteração visual** no site: cores, tipografia, logo, elementos gráficos, ícones, fotos e movimento. Resume o manual "Identidade Visual + Manual de Marca" (Ukêria, abril de 2026) e mostra como cada regra se aplica ao código deste repositório.

- **Fonte oficial:** `docs/referencia/identidade-visual/IDENTIDADE VISUAL - FLYPRINT (1).pdf` (37 páginas). Em caso de dúvida, o manual prevalece sobre este guia.
- **Arquivos originais da marca:** `docs/referencia/identidade-visual/` (logos em PDF/PNG/JPG, símbolos, elementos, tipografia, papelaria). Essa pasta não vai para o Git (está no `.gitignore`, ocupa 2,2 GB). Peça a cópia à equipe se ela não estiver na sua máquina.

---

## 1. Essência: o que a marca precisa transmitir

Toda escolha visual deve reforçar a proposta de valor emocional: **"A Fly Print transforma um processo técnico e potencialmente estressante em uma experiência de confiança, cuidado e realização."**

O cliente percorre quatro sentimentos, e o site deve sustentar cada um:

| Sentimento | O que significa | Como aparece no site |
|---|---|---|
| **Segurança** | "Estou em boas mãos": a Fly cuida e comunica cada etapa. | Layout organizado, informação clara, contatos sempre à vista. |
| **Alívio** | Não há ansiedade, porque há acompanhamento. | Processo explicado, prazos, FAQ, operação 24 h em destaque. |
| **Satisfação / UAU** | O resultado supera o esperado. | Fotos de produto bem feitas e grandes, acabamento visual impecável. |
| **Realização** | Uma visão foi materializada. | Mensagens de resultado: "Materializamos visões". |

### Valores

| Valor | Frase oficial |
|---|---|
| **Realização** | Recebemos a bola quadrada e entregamos o resultado redondo. |
| **Envolvimento** | Vamos com você do começo até o UAU do seu cliente. |
| **Excelência** | Seu projeto é nosso projeto. Aqui qualidade não é promessa, é entrega. |
| **Disciplina** | Cada etapa tem um propósito. Cada processo, um resultado. |

### Tom de voz

A Fly fala em quatro tons ao mesmo tempo:

| Tom | Regra | Faça | Evite |
|---|---|---|---|
| **Apaixonado** | Deixe claro os pontos positivos e incríveis. | Traga a experiência do dia a dia; incentive ligações. | Querer conquistar todos com o mesmo argumento. |
| **Coerente** | Comunique sem rodeios e fale com assertividade. | Frases curtas, em ordem direta. | Textos instrumentais e complicados. |
| **Habilidoso** | Valide o que diz com vivência e bagagem. | Mostre conhecimento prático de forma clara. | Parecer que sabe tudo; feche a porta a novas ideias. |
| **Audacioso** | Seja safo e saiba como alcançar o objetivo. | Questione o óbvio; mostre outro lado do prisma. | Questionar tudo sem direção. |

**Slogans e frases oficiais** (usar exatamente assim):

- Materializando visões com segurança e excelência.
- Não entregamos apenas impressões. Materializamos visões.
- Segurança para quem cria, precisão para quem recebe.
- Aqui qualidade não é promessa, é entrega.
- Na Fly Print, transformamos a complexidade da criação na exatidão da entrega.

### Conceito criativo

O moodboard parte do universo **espacial**: astronautas, foguetes e a missão Artemis II da NASA (o retorno à Lua). A ideia é evolução, movimento e um novo ciclo, a nova fase da Fly após quase 10 anos. É daí que vêm o símbolo (avião de papel que vira foguete) e as estrelas/explosões.

---

## 2. Cores

| Nome | Hex | Token no CSS | Papel na marca |
|---|---|---|---|
| **Off White** | `#fafafa` | `--branco`, `--cinza-claro` | Material físico (papel, impressão, textura); modernidade. |
| **Preto** | `#000000` | `--preto` | Excelência, disciplina (organização visual), sofisticação. |
| **Azul** | `#00a1e4` | `--azul` | Confiança (herança da marca), técnica, segurança. |
| **Laranja** | `#f1631b` | `--laranja` | Audácia, proximidade, ação, energia. |

Os tokens já estão em `assets/css/style.css` (`:root`). **Use sempre os tokens, nunca o hex direto.** Os cinzas (`--cinza`, `--cinza-card`) são neutros de apoio do leiaute, não cores de marca.

### Contraste (acessibilidade, WCAG 2.1 AA)

| Combinação | Contraste | Texto normal (≥ 4,5) | Título grande / ícone (≥ 3) |
|---|---|---|---|
| Preto × Off White | 20,1 | ✅ | ✅ |
| Azul × Preto | 7,2 | ✅ | ✅ |
| Laranja × Preto | 6,5 | ✅ | ✅ |
| Laranja × Off White | 3,1 | ❌ | ✅ |
| Azul × Off White | 2,8 | ❌ | ❌ |
| Azul × Laranja | 1,1 | ❌ | ❌ |

Regras que saem dessa tabela:

1. **Sobre fundo azul ou laranja, o texto é preto.** É assim que o manual aplica (logo, carrosséis, camisetas). Texto branco sobre azul (2,8) não passa nem para títulos.
2. **Azul e laranja sobre fundo claro só em títulos grandes ou elementos decorativos.** O azul em fundo claro não chega a 3:1, então nesses casos aumente o peso/tamanho ou use preto.
3. **No fundo preto, azul e laranja funcionam para tudo.** O fundo predominante do site é preto, o que favorece a paleta.
4. **Nunca azul sobre laranja** (ou o contrário) para texto.
5. O logo é exceção: "Print" em azul sobre Off White segue o manual.

---

## 3. Tipografia

| Uso | Família oficial | Fallback em uso hoje | Token |
|---|---|---|---|
| **Títulos** | Mont (Bold) | Montserrat 700 (livre) | `--f-titulo` |
| **Subtítulos / rótulos condensados** | Antonio | Antonio (já é a oficial) | `--f-cond` |
| **Corpo de texto** | PP Neue Montreal | Inter Tight (livre) | `--f-texto` |

- Antonio é sempre em **caixa alta** nos subtítulos (padrão do manual e do site: `.t-cond`).
- Neue Montreal aparece em Book (400) e Medium (500) no corpo e em Bold para ênfase dentro da frase ("Aqui **qualidade**, não é promessa **é entrega**").
- Combinação característica dos títulos do manual: **uma palavra condensada leve (Antonio) + uma palavra pesada (Mont)**, por exemplo "LOGO**MARCA**", "PALETA de **CORES**", "TOM de **VOZ**". Use em títulos de seção quando quiser o visual da marca.

### Situação das licenças

O cliente enviou os arquivos em `docs/referencia/identidade-visual/TIPOGRAFIA/`:

- **Antonio** (variável): licença livre (OFL). Já está no site, servida de `assets/fonts/`.
- **PP Neue Montreal** (Book, Medium, Bold, Italic, Thin, SemiBold Italic): da Pangram Pangram, que libera uso pessoal. **Uso em site exige a licença web.** Confirmar com o cliente antes de publicar.
- **Mont**: vieram só `Mont-HeavyDEMO` e `Mont-ExtraLightDEMO`. São **versões de demonstração** (uso não comercial) e **não incluem o peso Bold** usado nos títulos. É preciso comprar a licença web da Fontfabric (Bold) antes de usar.

Até as licenças chegarem, o site segue com Montserrat e Inter Tight. Para trocar, veja a seção "Fontes" do `README.md`: basta copiar os `.woff2` licenciados para `assets/fonts/` e ativar as linhas `url(...)` em `assets/css/fonts.css`.

---

## 4. Logo

### Versões

| Versão | Composição | Quando usar |
|---|---|---|
| **Principal** (imagotipo) | "FLY**Print**" + baseline "Digital · Off-set" | Papelaria, rodapé, aplicações com espaço. |
| **Logotipo** | "FLY**Print**" sem baseline | Cabeçalho do site e áreas pequenas. |
| **Informal** (símbolo) | Só o avião/foguete | Favicon, avatar, carimbo, elemento decorativo. |

"FLY" é sempre a tipografia mais pesada; "Print" é sempre a parte em azul (nas versões coloridas). O símbolo é um avião de papel que vira foguete: tirar do papel (realização), precisão (excelência), processo controlado (disciplina), lançar e ir além (audácia).

### Cores permitidas

Arquivos em `LOGO/PNG/`, `LOGO/JPG/` e `LOGO/PDF/` (vetorial). A numeração dos arquivos indica o fundo:

| Arquivo | Fundo | "FLY" | "Print" |
|---|---|---|---|
| `LOGO FLYPRINT 1` | Off White | preto | azul |
| `LOGO FLYPRINT 2` | Preto | branco | azul |
| `LOGO FLYPRINT 3` | Azul | preto | branco |
| `LOGO FLYPRINT 4` | Laranja | preto | azul |
| `… 1 SILHUETA` | Off White | preto | preto |
| `… 2 SILHUETA` | Preto/escuro | branco | branco |

Símbolo: `FLYPRINT - SIMBOLO 1` a `10` (com fundo), e `SIMBOLO 1/2/3` sem fundo (preto, azul, off white).

**No site:** o cabeçalho usa a versão 2 (fundo preto) e o símbolo azul, em SVG extraído dos PDFs oficiais: `assets/img/logo-flyprint.svg` e `assets/img/simbolo-fly.svg` (gerados por `python tools/midia.py marca`). O `logo-flyprint.webp` fica só para o JSON-LD.

### Regras

- **Zona de proteção:** o manual marca a área livre com quadrados laranja em volta do logo (página 22), sem dar a medida por escrito. Pelas marcações, ela equivale à altura do "F" de "FLY". Nada de texto, borda ou corte nessa área.
- **Não:** distorcer, girar, trocar as cores fora da tabela, aplicar sombra/contorno, colocar sobre foto sem contraste, separar "FLY" de "Print", recriar o logo com fonte do sistema.
- **Tamanho mínimo no site** (proposta deste guia; o manual não define): logotipo com 120 px de largura; símbolo com 24 px.

---

## 5. Elementos gráficos

Cada elemento tem uma função; não use apenas como enfeite.

| Elemento | Significado | Arquivos | Uso no site |
|---|---|---|---|
| **Foguete** (símbolo) | Execução | `LOGO/PNG/SIMBOLO`, `ICONES/SVG/ELEMENTO 4.svg` | Elemento principal de reconhecimento. É o avião que voa na entrada das páginas. |
| **Seleção** (moldura com alças nos cantos) | Precisão, processo técnico, digital | `ELEMENTOS/SELEÇÃO 1–8.png` (horizontal 1–4, retangular 5–8; preto, branco, azul, laranja) | Destacar uma palavra ou citação, como uma seleção de software de design. |
| **Estrelas / explosões** | Impacto e modernidade | `ELEMENTOS/ESTRELA 1–4.png` (explosão), `ESTRELA 5–8.png` (asterisco); `ICONES/SVG/ELEMENTO 1–2.svg` | Fundo, textura e apoio. No site: asteriscos de fundo e selos girando (ver `README.md`, "Animações"). |
| **Textura** | Papel, material físico | `ELEMENTOS/TEXTURA 1` (escura), `TEXTURA 2` (clara) | Fundo sutil em seções grandes. Usar com baixa opacidade. |

As estrelas e os asteriscos aparecem em preto, off white, azul e laranja. No site use sempre as versões **SVG** (`ICONES/SVG/ELEMENTO 1/2.svg`) em vez dos PNG de 1080 px.

---

## 6. Ícones

Os ícones oficiais estão em `docs/referencia/imagens/ICONES/SVG/`, com cor definida pela marca:

| Ícone | Cor oficial |
|---|---|
| Telefone, WhatsApp, E-mail | Laranja |
| Local, Site, Facebook, Instagram | Azul |
| Binóculo (`ELEMENTO 3`) | Laranja |

Regras: use os SVG oficiais (não redesenhe nem misture com bibliotecas de ícones); mantenha o mesmo tamanho dentro de um grupo; sobre fundo azul ou laranja, use a versão preta ou off white do ícone.

---

## 7. Fotografia

Do manual: **"Fotos e imagens com fundo limpo, cores bem definidas e contraste marcante. A composição valoriza o produto e os detalhes, com um visual direto, organizado e contemporâneo."**

Padrões que as fotos novas do cliente já seguem:

- **Produto:** fundo off white liso, luz suave, produto centralizado e inteiro. Mãos com **luvas pretas** manuseando o material (assinatura visual das fotos de serviço).
- **Destaques verticais:** produto sobre fundo **azul/lilás iluminado** (luz fria), com luvas pretas. É o destaque à esquerda de cada aba de Serviços.
- **Produção e estrutura:** galpão, máquinas e equipe em tons frios e verdes. Usar nos heroes e no "Quem Somos".
- **Animações de produto (stop motion):** o produto entra na cena quadro a quadro. O **primeiro quadro é o fundo vazio**, e alguns também terminam vazios: para uma imagem parada, use o quadro com o produto completo (o `tools/midia.py` escolhe o de maior conteúdo).

Regras técnicas para qualquer foto nova no site: WebP com variantes `-480/-800/-1200/-1600`, geradas a partir do original por `python tools/midia.py` (material do cliente) ou `python tools/variantes.py` (demais fotos); animações em WebP animado com versão parada para movimento reduzido; vídeos em H.264 sem áudio; `width`/`height`, `alt` descritivo em português; `loading="lazy"` abaixo da dobra; nunca subir o original da câmera (as fotos do cliente chegam com até 8192 px e 40 MB).

---

## 8. Movimento

O movimento segue o conceito de "lançamento": o avião entra voando, os asteriscos giram devagar. Tudo está documentado no `README.md` (seção "Animações"). Regras fixas:

- Imagens **nunca** ficam invisíveis ou recortadas por animação; elas só se deslocam.
- Respeitar `prefers-reduced-motion`: sem animação, tudo aparece pronto.
- Vídeos de fundo sempre sem som, em loop, com imagem de capa (`poster`) e pausados para quem pede movimento reduzido.

---

## 9. Checklist antes de publicar uma mudança visual

- [ ] Cores só pelos tokens (`--azul`, `--laranja`, `--preto`, `--branco`).
- [ ] Texto sobre azul ou laranja em **preto**; contraste conferido na tabela da seção 2.
- [ ] Títulos em `--f-titulo`, subtítulos em `--f-cond` (caixa alta), corpo em `--f-texto`.
- [ ] Logo em versão e cor da tabela, com zona de proteção.
- [ ] Elementos (foguete, seleção, estrelas) com função, não só enfeite.
- [ ] Ícones oficiais, nas cores oficiais.
- [ ] Fotos otimizadas (WebP + variantes, `width`/`height`, `alt`), nunca o original.
- [ ] Texto no tom de voz: frases curtas, diretas, positivas e assertivas.
- [ ] `npm test` passando.
