# Animações do site Fly Print — design

## Intenção

Dar vida ao site e comunicar, logo na entrada, que a Fly é **uma gráfica moderna, com tecnologia e produção 24h**. O tom geral é profissional e minimalista. O hero é a exceção: é o momento de impacto.

## Objetivos

- Fazer do avião de papel (símbolo da marca) o protagonista da entrada de cada página.
- Dar movimento contínuo e sutil aos asteriscos, os grafismos da marca.
- Revelar o conteúdo ao rolar de forma discreta e consistente.

## Não objetivos

- Animação de vídeo ou Lottie. O hero da Home segue com a foto.
- Efeitos de parallax pesados, cursor customizado ou transições entre páginas.

## Anti-objetivos (seria um fracasso mesmo funcionando)

- Atrasar a leitura do título ou o clique em "Solicitar Orçamento". O botão precisa estar visível e clicável em menos de 3 s.
- Piorar a nota de velocidade da primeira tela. O texto existe no HTML desde o início e a animação só o revela.
- Movimento que distraia ou canse: nada pisca e só os asteriscos ficam em loop.

## Abordagens consideradas

| Abordagem | Prós | Contras |
| --- | --- | --- |
| **CSS + JS puro (escolhida)** | Sem dependência; trajetória curva nativa (`offset-path`); segue o padrão atual do site | Encadeamento escrito à mão |
| GSAP + MotionPath | Mais controle sobre trajetória e sequência | ~70 KB e uma dependência externa, para efeitos que o navegador já faz |
| Lottie (After Effects) | Animação de avião livre | Exige o arquivo de animação e um player de ~60 KB |

A escolha foi do Claude: o usuário definiu o resultado e deixou o como em aberto.

## Decidido com o usuário

1. **Entrada do hero: "voo em arco" (opção A do protótipo).** O avião entra pela esquerda, faz uma curva suave e pousa na posição do Figma, em cerca de 1,9 s, com leve aumento de escala. Depois, o título sobe linha a linha, com 80 ms entre linhas. O texto lateral e o botão aparecem por último.
2. **O voo acontece em todo carregamento de página** que tenha o avião no hero: Home, Quem Somos e Qualidade (e o Blog, que está guardado como referência). Cada voo termina na posição do avião daquela página.
3. **Páginas sem avião no hero** (Serviços e Contato): o título sobe linha a linha e o texto aparece em seguida.
4. **Asteriscos e selos giram em loop, velocidade "moderada" (opção C):**
   - asteriscos grandes de fundo: 1 volta a cada 30 s;
   - selos laranja (24h, Missão): 1 volta a cada 10 s;
   - asterisco da faixa laranja do Quem Somos: sentido contrário.
5. **O resto do site segue o plano minimalista proposto e aprovado:**
   - **Ao rolar:** títulos sobem linha a linha; textos e imagens fazem fade com subida de 24 px; as fotos têm uma "cortina" de baixo para cima, como papel saindo da impressora.
   - **Grades de cards:** entram em sequência, com 80 ms entre cada um.
   - **Ao passar o mouse:** zoom leve nas fotos (já existe), brilho atravessando os botões, sublinhado do menu crescendo a partir do centro.
   - **Selo "Produção 24 horas":** conta de 0 a 24 ao aparecer na tela.
   - **Avião do rodapé e dos CTAs:** parado.
   - **Durações:** de 0,5 a 0,8 s, com desaceleração suave no final.

## Restrições

- Site estático: HTML, CSS e JS sem build e sem bibliotecas.
- Com "reduzir movimento" ativado no sistema (`prefers-reduced-motion`), não há voo nem giro: o conteúdo aparece pronto.
- No celular, o voo usa uma trajetória proporcional ao tamanho do hero. As grades empilhadas entram uma a uma ao rolar.
- Sem JavaScript, o conteúdo precisa ficar visível. Os estados iniciais escondidos só valem quando o JS marca a página como pronta para animar.
- Animar apenas `transform`, `opacity` e `clip-path`, para manter 60 fps.

## Fica a critério de quem implementa

- As curvas exatas de cada trajetória: desde que entrem pela esquerda e terminem com o avião na inclinação original.
- O zoom lento de afastamento da foto do hero durante a entrada (proposto e não recusado): em torno de 1,08 → 1 em 2,5 s.
- O nome das classes e a organização do CSS e do JS.
