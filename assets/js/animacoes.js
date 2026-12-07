/* Animações do site Fly Print: funções puras (testadas no Node) e a
   orquestração no navegador. Sem dependências. */
(function () {
  'use strict';
  var api = {};

  /* ---------- Funções puras ---------- */
  var INCLINACAO = -35; // inclinação do avião no logo, em graus

  function arredonda(v, casas) {
    var f = Math.pow(10, casas);
    var n = Math.round(v * f) / f;
    return n === 0 ? 0 : n;
  }

  // Quadros do voo em arco, relativos à posição final (0,0). Bézier cúbica
  // que passa por baixo e chega com a tangente na inclinação do logo.
  function arcoKeyframes(inicio, passos) {
    passos = passos || 24;
    var x0 = inicio.x, y0 = inicio.y, dist = Math.abs(x0);
    var rad = INCLINACAO * Math.PI / 180;
    var p1 = { x: x0 * 0.55, y: y0 * 1.35 };
    var p2 = { x: -Math.cos(rad) * dist * 0.35, y: -Math.sin(rad) * dist * 0.35 };
    var quadros = [];
    for (var i = 0; i <= passos; i++) {
      var t = i / passos;
      if (i === passos) {
        quadros.push({ transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1, offset: 1 });
        break;
      }
      var u = 1 - t;
      var x = u * u * u * x0 + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x;
      var y = u * u * u * y0 + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y;
      var dx = 3 * u * u * (p1.x - x0) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (0 - p2.x);
      var dy = 3 * u * u * (p1.y - y0) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (0 - p2.y);
      var giro = Math.atan2(dy, dx) * 180 / Math.PI - INCLINACAO;
      quadros.push({
        transform: 'translate(' + arredonda(x, 1) + 'px, ' + arredonda(y, 1) + 'px) rotate(' +
          arredonda(giro, 1) + 'deg) scale(' + arredonda(0.6 + 0.4 * t, 2) + ')',
        opacity: arredonda(Math.min(1, t / 0.1), 2),
        offset: arredonda(t, 4)
      });
    }
    return quadros;
  }
  api.arcoKeyframes = arcoKeyframes;

  // Ponto de partida do voo: fora da tela à esquerda, um pouco abaixo.
  function pontoInicial(alvo, viewport) {
    return { x: -(alvo.left + alvo.width + 40), y: Math.min(viewport.altura * 0.25, 260) };
  }
  api.pontoInicial = pontoInicial;

  // Separa um innerHTML nos <br>, descartando linhas vazias.
  function dividirTextoEmLinhas(html) {
    return html.split(/<br\s*\/?>/i).map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 0; });
  }
  api.dividirTextoEmLinhas = dividirTextoEmLinhas;

  /* ---------- Entrada do hero ---------- */
  var SUAVE = 'cubic-bezier(.2,.7,.2,1)';
  var VOO_MS = 1900, LINHAS_APOS_VOO = 1100, LINHA_MS = 700, ENTRE_LINHAS = 80;
  var ENTRADA_APOS_LINHA = 400, ENTRADA_MS = 600;

  // Divide cada [data-linhas] em .linha > .linha__texto, preservando o HTML de cada linha.
  function dividirLinhas(raiz) {
    raiz.querySelectorAll('[data-linhas]').forEach(function (el) {
      if (el.querySelector('.linha')) return;
      el.innerHTML = dividirTextoEmLinhas(el.innerHTML).map(function (linha, i) {
        return '<span class="linha"><span class="linha__texto" style="--l:' + i + '">' + linha + '</span></span>';
      }).join('');
    });
  }
  api.dividirLinhas = dividirLinhas;

  function terminar(els, animacoes) {
    els.forEach(function (el) { el.classList.add('entrou'); });
    animacoes.forEach(function (a) { a.cancel(); });
  }

  // Sequência de entrada: voo do avião, título linha a linha, texto e botão.
  function entradaHero(raiz) {
    dividirLinhas(raiz);
    var aviao = raiz.querySelector('[data-voo]');
    var titulo = raiz.querySelector('h1[data-linhas]');
    var entradas = Array.prototype.slice.call(raiz.querySelectorAll('[data-entrada]'));
    var marcados = [aviao, titulo].filter(Boolean).concat(entradas);
    var html = raiz.documentElement;

    if (!marcados.length || typeof Element.prototype.animate !== 'function') {
      terminar(marcados, []);
      html.classList.add('voo-concluido');
      return Promise.resolve();
    }

    var animacoes = [];
    var inicioLinhas = 0;
    if (aviao) {
      var r = aviao.getBoundingClientRect();
      var inicio = pontoInicial(r, { largura: window.innerWidth, altura: window.innerHeight });
      animacoes.push(aviao.animate(arcoKeyframes(inicio), {
        duration: VOO_MS, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'backwards'
      }));
      inicioLinhas = LINHAS_APOS_VOO;
    }
    if (titulo) {
      titulo.querySelectorAll('.linha__texto').forEach(function (linha, i) {
        animacoes.push(linha.animate(
          [{ transform: 'translateY(105%)' }, { transform: 'none' }],
          { duration: LINHA_MS, delay: inicioLinhas + i * ENTRE_LINHAS, easing: SUAVE, fill: 'both' }
        ));
      });
    }
    entradas.forEach(function (el) {
      animacoes.push(el.animate(
        [{ opacity: 0.01, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
        { duration: ENTRADA_MS, delay: inicioLinhas + ENTRADA_APOS_LINHA, easing: SUAVE, fill: 'both' }
      ));
    });

    // Cada elemento passa ao estado final do CSS assim que sua animação acaba,
    // e a animação é descartada: um resize posterior não deixa nada preso.
    var fins = animacoes.map(function (a) {
      return a.finished.then(function () {
        var el = a.effect.target;
        if (!el.classList.contains('linha__texto')) terminar([el], [a]);
      });
    });
    return Promise.all(fins).then(function () {
      terminar(marcados, animacoes);
      html.classList.add('voo-concluido');
    });
  }
  api.entradaHero = entradaHero;

  /* ---------- Revelar ao rolar ---------- */
  // Observa .revela, .revela-foto, títulos [data-linhas] fora do hero e os filhos
  // de [data-sequencia]; marca .visivel quando cruzam a viewport. O que já está
  // na tela ao carregar (inclusive por âncora) é revelado no primeiro aviso do
  // observer; o que está em aba oculta (hidden) é revelado quando a aba aparece.
  function observarRevelacao(doc) {
    dividirLinhas(doc);
    var alvos = Array.prototype.slice.call(doc.querySelectorAll('.revela, .revela-foto, [data-linhas]:not(h1)'));
    doc.querySelectorAll('[data-sequencia]').forEach(function (grade) {
      Array.prototype.forEach.call(grade.children, function (filho, i) {
        filho.style.setProperty('--i', i);
        alvos.push(filho);
      });
    });
    if (!('IntersectionObserver' in window)) {
      alvos.forEach(function (el) { el.classList.add('visivel'); });
      return null;
    }
    var obs = new IntersectionObserver(function (entradas) {
      var lote = 0; // a sequência recomeça a cada lote, para não atrasar cards vistos depois
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.parentElement && el.parentElement.hasAttribute('data-sequencia')) el.style.setProperty('--i', lote++);
        el.classList.add('visivel');
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    alvos.forEach(function (el) { obs.observe(el); });
    return obs;
  }
  api.observarRevelacao = observarRevelacao;

  /* ---------- Contador ---------- */
  // Conta de 0 até `ate` com desaceleração no final (1 - (1 - t)^3).
  function contar(el, ate, duracaoMs) {
    duracaoMs = duracaoMs || 1200;
    var inicio = null;
    function passo(agora) {
      if (inicio === null) inicio = agora;
      var t = Math.min(1, (agora - inicio) / duracaoMs);
      el.textContent = String(Math.round(ate * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  api.contar = contar;

  // O número final já está no HTML; só é zerado quando a página vai animar.
  function observarContadores(doc) {
    var els = doc.querySelectorAll('[data-contador]');
    if (!els.length || !('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        obs.unobserve(en.target);
        contar(en.target, Number(en.target.getAttribute('data-contador')));
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { el.textContent = '0'; obs.observe(el); });
  }

  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.FlyAnima = api;

  if (typeof document !== 'undefined') {
    var iniciar = function () {
      var html = document.documentElement;
      var anima = html.classList.contains('js-anima');
      html.classList.add('anima-pronta'); // desarma o fallback do <head>
      // Se qualquer etapa falhar, a página volta ao estado sem animação: tudo visível.
      var desligar = function () { html.classList.remove('js-anima'); };
      try { if (anima) entradaHero(document).catch(desligar); } catch (e) { desligar(); }
      try { observarRevelacao(document); } catch (e) { desligar(); }
      try { if (anima) observarContadores(document); } catch (e) { desligar(); }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();
  }
})();
