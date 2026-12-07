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

  /* ---------- Revelar ao rolar ---------- */
  function observarRevelacao(doc) {
    var revela = doc.querySelectorAll('.revela');
    if (!('IntersectionObserver' in window)) {
      revela.forEach(function (el) { el.classList.add('visivel'); });
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visivel'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revela.forEach(function (el) { obs.observe(el); });
  }
  api.observarRevelacao = observarRevelacao;

  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.FlyAnima = api;

  if (typeof document !== 'undefined') {
    var iniciar = function () { observarRevelacao(document); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();
  }
})();
