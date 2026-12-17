/* FLY PRINT — interações do site (sem dependências) */
(function () {
  'use strict';

  var WHATSAPP = '5511990036006'; // (11) 99003-6006

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var aberto = document.body.classList.toggle('menu-aberto');
      toggle.setAttribute('aria-expanded', String(aberto));
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-aberto');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-aberto')) {
        document.body.classList.remove('menu-aberto');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ---------- Acordeões ---------- */
  document.querySelectorAll('.acordeao__botao').forEach(function (botao) {
    botao.addEventListener('click', function () {
      var item = botao.closest('.acordeao__item');
      var abrir = botao.getAttribute('aria-expanded') !== 'true';
      var grupo = botao.closest('.acordeao');
      if (abrir && grupo && grupo.hasAttribute('data-unico')) {
        grupo.querySelectorAll('.acordeao__item.aberto').forEach(function (outro) {
          outro.classList.remove('aberto');
          outro.querySelector('.acordeao__botao').setAttribute('aria-expanded', 'false');
        });
      }
      item.classList.toggle('aberto', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
    });
  });

  /* ---------- Missão / Visão / Valores ---------- */
  var cardsMvv = document.querySelectorAll('.mvv__card');
  function ativarMvv(card) {
    cardsMvv.forEach(function (c) {
      var ativo = c === card;
      c.classList.toggle('ativo', ativo);
      c.setAttribute('aria-expanded', String(ativo));
    });
  }
  cardsMvv.forEach(function (card) {
    card.addEventListener('mouseenter', function () { ativarMvv(card); });
    card.addEventListener('focus', function () { ativarMvv(card); });
    card.addEventListener('click', function () { ativarMvv(card); });
  });

  /* ---------- Vídeos automáticos (hero e abas de serviço) ----------
     Mudos e sem pré-carga: só baixam e tocam quando estão na tela, na aba
     ativa, sem movimento reduzido nem economia de dados, e sem pausa do usuário. */
  var reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var economiaDados = !!(navigator.connection && navigator.connection.saveData);
  var videos = Array.prototype.slice.call(document.querySelectorAll('video.hero__video, .servico__video video'));
  function podeTocar() { return !reduzirMovimento.matches && !economiaDados; }
  function avaliarVideo(v) {
    var aba = v.closest('.servico');
    var visivel = v.naTela && (!aba || !aba.hidden);
    if (visivel && v.dataset.poster && !v.getAttribute('poster')) v.setAttribute('poster', v.dataset.poster);
    if (visivel && podeTocar() && !v.pausadoPeloUsuario) {
      var tocando = v.play();
      if (tocando && tocando.catch) tocando.catch(function () {});
    } else if (!v.paused) {
      v.pause();
    }
  }
  function avaliarVideos() { videos.forEach(avaliarVideo); }
  videos.forEach(function (v) {
    var botao = v.parentElement.querySelector('.video-pausa');
    v.addEventListener('playing', function () { v.classList.add('tocando'); });
    if (botao) {
      botao.hidden = !podeTocar();
      botao.addEventListener('click', function () {
        v.pausadoPeloUsuario = !v.pausadoPeloUsuario;
        botao.setAttribute('aria-pressed', String(v.pausadoPeloUsuario));
        avaliarVideo(v);
      });
    }
  });
  if ('IntersectionObserver' in window) {
    var observadorVideos = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { e.target.naTela = e.isIntersecting; avaliarVideo(e.target); });
    }, { rootMargin: '100px 0px' });
    videos.forEach(function (v) { observadorVideos.observe(v); });
  }
  var aoMudarMovimento = function () {
    videos.forEach(function (v) {
      var botao = v.parentElement.querySelector('.video-pausa');
      if (botao) botao.hidden = !podeTocar();
    });
    avaliarVideos();
  };
  if (reduzirMovimento.addEventListener) reduzirMovimento.addEventListener('change', aoMudarMovimento);

  /* ---------- Abas de serviços (#offset, #digital...) ---------- */
  var servicos = document.querySelectorAll('.servico');
  var linksSubmenu = document.querySelectorAll('.submenu a');
  function mostrarServico(id, rolar) {
    var alvo = document.getElementById(id);
    if (!alvo || !alvo.classList.contains('servico')) return false;
    servicos.forEach(function (s) { s.hidden = s !== alvo; });
    linksSubmenu.forEach(function (a) {
      a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false');
    });
    atualizarSetas(alvo.querySelector('.carrossel'));
    avaliarVideos();
    if (rolar) document.getElementById('servicos').scrollIntoView({ behavior: 'smooth' });
    return true;
  }
  if (servicos.length) {
    linksSubmenu.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var id = a.getAttribute('href').slice(1);
        history.replaceState(null, '', '#' + id);
        mostrarServico(id, true);
      });
    });
    var inicial = location.hash.slice(1);
    if (!mostrarServico(inicial, false)) mostrarServico(servicos[0].id, false);
    else setTimeout(function () { document.getElementById('servicos').scrollIntoView(); }, 0);
    window.addEventListener('hashchange', function () { mostrarServico(location.hash.slice(1), true); });
  }

  /* ---------- Carrossel de serviços: arrastar + setas ---------- */
  function atualizarSetas(carrossel) {
    if (!carrossel) return;
    var trilha = carrossel.querySelector('.carrossel__trilha');
    var ant = carrossel.querySelector('[data-dir="-1"]');
    var prox = carrossel.querySelector('[data-dir="1"]');
    var max = trilha.scrollWidth - trilha.clientWidth - 2;
    var setas = carrossel.querySelector('.carrossel__setas');
    if (setas) setas.hidden = max <= 0;
    if (ant) ant.disabled = trilha.scrollLeft <= 2;
    if (prox) prox.disabled = trilha.scrollLeft >= max;
  }
  document.querySelectorAll('.carrossel').forEach(function (carrossel) {
    var trilha = carrossel.querySelector('.carrossel__trilha');
    carrossel.querySelectorAll('.carrossel__seta').forEach(function (seta) {
      seta.addEventListener('click', function () {
        var passo = trilha.querySelector('.carrossel__item').offsetWidth + 37;
        trilha.scrollBy({ left: passo * Number(seta.dataset.dir), behavior: 'smooth' });
      });
    });
    trilha.addEventListener('scroll', function () { atualizarSetas(carrossel); }, { passive: true });
    window.addEventListener('resize', function () { atualizarSetas(carrossel); });

    // arrastar com o mouse (no toque, o scroll nativo já funciona)
    var inicioX = 0, inicioScroll = 0, arrastando = false;
    trilha.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      arrastando = true; inicioX = e.clientX; inicioScroll = trilha.scrollLeft;
      trilha.classList.add('arrastando');
    });
    window.addEventListener('pointermove', function (e) {
      if (!arrastando) return;
      trilha.scrollLeft = inicioScroll - (e.clientX - inicioX);
    });
    window.addEventListener('pointerup', function () {
      if (!arrastando) return;
      arrastando = false;
      trilha.classList.remove('arrastando');
    });
    atualizarSetas(carrossel);
  });

  /* ---------- Carrossel de logos: duplica a trilha para o loop ---------- */
  document.querySelectorAll('.marquee__trilha').forEach(function (trilha) {
    Array.prototype.slice.call(trilha.children).forEach(function (li) {
      var copia = li.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      trilha.appendChild(copia);
    });
  });

  /* ---------- Compartilhar post ---------- */
  document.querySelectorAll('[data-compartilhar]').forEach(function (a) {
    var url = encodeURIComponent(location.href);
    var titulo = encodeURIComponent(document.title);
    var tipo = a.dataset.compartilhar;
    if (tipo === 'facebook') a.href = 'https://www.facebook.com/sharer/sharer.php?u=' + url;
    if (tipo === 'whatsapp') a.href = 'https://wa.me/?text=' + titulo + '%20' + url;
    if (tipo === 'email') a.href = 'mailto:?subject=' + titulo + '&body=' + url;
  });

  /* ---------- Formulário de orçamento → WhatsApp ---------- */
  var form = document.getElementById('form-orcamento');
  if (form) {
    var regras = {
      nome: function (v) { return v.trim().length >= 2 || 'Informe seu nome.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Informe um e-mail válido.'; },
      telefone: function (v) { return v.replace(/\D/g, '').length >= 10 || 'Informe um telefone com DDD.'; },
      servico: function (v) { return v !== '' || 'Selecione um serviço.'; },
      mensagem: function (v) { return v.trim().length >= 5 || 'Conte um pouco sobre o seu projeto.'; }
    };

    function validar(campo) {
      var regra = regras[campo.name];
      if (!regra) return true;
      var res = regra(campo.value);
      var caixa = campo.closest('.campo');
      var erro = caixa.querySelector('.erro');
      var ok = res === true;
      caixa.classList.toggle('invalido', !ok);
      campo.setAttribute('aria-invalid', String(!ok));
      if (erro) erro.textContent = ok ? '' : res;
      return ok;
    }

    // máscara simples de telefone
    var tel = form.elements.telefone;
    tel.addEventListener('input', function () {
      var d = tel.value.replace(/\D/g, '').slice(0, 11);
      var f = d;
      if (d.length > 2) f = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) f = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
      tel.value = f;
    });

    Array.prototype.forEach.call(form.elements, function (campo) {
      if (!campo.name) return;
      campo.addEventListener('blur', function () { if (campo.value) validar(campo); });
      campo.addEventListener('input', function () {
        if (campo.closest('.campo') && campo.closest('.campo').classList.contains('invalido')) validar(campo);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var primeiroErro = null;
      Object.keys(regras).forEach(function (nome) {
        var campo = form.elements[nome];
        if (!validar(campo) && !primeiroErro) primeiroErro = campo;
      });
      if (primeiroErro) { primeiroErro.focus(); return; }

      var el = form.elements;
      var linhas = [
        '*Solicitação de orçamento — site Fly Print*',
        '',
        '*Nome:* ' + el.nome.value.trim(),
        el.empresa.value.trim() ? '*Empresa:* ' + el.empresa.value.trim() : null,
        '*E-mail:* ' + el.email.value.trim(),
        '*Telefone/WhatsApp:* ' + el.telefone.value.trim(),
        '*Serviço de interesse:* ' + el.servico.value,
        '',
        '*Mensagem:*',
        el.mensagem.value.trim()
      ].filter(function (l) { return l !== null; });

      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(linhas.join('\n'));
      window.open(url, '_blank', 'noopener');
      mostrarToast('Abrimos o WhatsApp com os dados do seu orçamento. É só enviar a mensagem!');
      form.reset();
    });
  }

  function mostrarToast(msg) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('visivel'); });
    setTimeout(function () {
      t.classList.remove('visivel');
      setTimeout(function () { t.remove(); }, 400);
    }, 5000);
  }
})();
