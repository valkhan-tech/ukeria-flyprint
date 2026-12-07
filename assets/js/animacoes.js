/* Animações do site Fly Print: funções puras (testadas no Node) e a
   orquestração no navegador. Sem dependências. */
(function () {
  'use strict';
  var api = {};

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
