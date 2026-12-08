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
tests/            testes automatizados das animações (Chrome real)
  img/            imagens otimizadas em WebP (exportadas do .fig)
  icons/          ícones e grafismos em SVG (vetores extraídos do .fig)
```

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

O leiaute usa **Neue Montreal** (texto), **Mont Bold** (títulos) e **Antonio** (títulos condensados). Neue Montreal e Mont são fontes comerciais e não vêm no arquivo do Figma. Até os arquivos licenciados serem adicionados, o site usa as alternativas do Google Fonts **Inter Tight** e **Montserrat**; Antonio já é a fonte oficial.

Para ativar as fontes oficiais, copie os `.woff2` para `assets/fonts/` e descomente as linhas `url(...)` em `assets/css/fonts.css`.

## Pendências de conteúdo

- **WhatsApp e e-mail de orçamentos:** o documento de textos traz "[Inserir Aqui]". Usei os dados do Figma: `(11) 99003-6006` e `falecom@flyprint.com.br`.
- **Avaliações do Google (Home):** os cards ainda são os placeholders do Figma. Faltam os depoimentos reais ou um widget de avaliações.
- **Certificações e "Nossas Práticas" (Qualidade):** os textos dizem "[Inserir Aqui todos os certificados]". Os itens são placeholders.
- **Vídeos (Serviços) e fotos dos produtos:** só a aba Offset tem fotos. As outras abas usam o placeholder de imagem do Figma.
- **Redes sociais:** os links do Instagram e do Facebook apontam para os domínios genéricos. Falta informar os perfis.
- **Hero da Home:** no Figma a área se chama "ÁREA DO VÍDEO". Por enquanto ela usa a foto. Se houver um vídeo, basta trocar o `<img class="hero__bg">` por um `<video autoplay muted loop playsinline>`.
