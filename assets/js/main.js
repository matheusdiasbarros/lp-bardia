/* =========================================================================
   Bardia Sistemas — comportamento da página
   Carregado com <script defer>: o DOM já existe quando isto roda.

   1. Ano do rodapé
   2. Menu do celular
   3. Linha do cabeçalho ao rolar
   4. Destaque do link da seção visível
   5. Capacidades (acordeão e troca de imagem)

   A animação de entrada do hero é só CSS (seção 14 da folha de estilo).
   Nenhuma dependência externa.
   ========================================================================= */

(function () {
  'use strict';

  var reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var telaGrande = window.matchMedia('(min-width: 900px)');

  function aoMudar(mq, fn) {
    if (mq.addEventListener) { mq.addEventListener('change', fn); }
    else if (mq.addListener) { mq.addListener(fn); }
  }

  function cada(lista, fn) { Array.prototype.forEach.call(lista, fn); }


  /* 1. ANO DO RODAPÉ ----------------------------------------------------- */
  var ano = document.getElementById('ano');
  if (ano) { ano.textContent = new Date().getFullYear(); }


  /* 2. MENU DO CELULAR ----------------------------------------------------
     Abaixo de 900 px o CSS esconde a navegação; o botão alterna data-open
     e mantém aria-expanded em dia. Fecha com Esc, com clique fora, ao
     escolher um link e quando a tela passa a ser grande. */
  var botaoMenu = document.getElementById('nav-toggle');
  var nav = document.getElementById('nav-principal');

  function fecharMenu() {
    nav.removeAttribute('data-open');
    botaoMenu.setAttribute('aria-expanded', 'false');
    botaoMenu.setAttribute('aria-label', 'Abrir menu');
  }

  function abrirMenu() {
    nav.setAttribute('data-open', '');
    botaoMenu.setAttribute('aria-expanded', 'true');
    botaoMenu.setAttribute('aria-label', 'Fechar menu');
  }

  if (botaoMenu && nav) {
    var menuAberto = function () { return botaoMenu.getAttribute('aria-expanded') === 'true'; };

    botaoMenu.addEventListener('click', function () {
      if (menuAberto()) { fecharMenu(); } else { abrirMenu(); }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { fecharMenu(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuAberto()) { fecharMenu(); botaoMenu.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menuAberto() && !nav.contains(e.target) && !botaoMenu.contains(e.target)) { fecharMenu(); }
    });
    aoMudar(telaGrande, function (e) { if (e.matches) { fecharMenu(); } });
  }


  /* 3. LINHA DO CABEÇALHO AO ROLAR ---------------------------------------
     requestAnimationFrame agrupa os eventos de rolagem num cálculo por
     quadro. */
  var cabecalho = document.getElementById('cabecalho');
  var agendado = false;

  function aoRolar() {
    if (agendado) { return; }
    agendado = true;
    window.requestAnimationFrame(function () {
      if (cabecalho) { cabecalho.classList.toggle('is-scrolled', window.scrollY > 8); }
      agendado = false;
    });
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();


  /* 4. DESTAQUE DO LINK DA SEÇÃO VISÍVEL ---------------------------------
     A faixa de detecção é uma linha fina no meio da tela: a seção ativa é
     a que passa pelo centro. Seção sem link no menu (hero, capacidades,
     contato) apaga o destaque. */
  var links = {};
  var todosLinks = document.querySelectorAll('.nav-lista a[href^="#"]');
  cada(todosLinks, function (a) { links[a.getAttribute('href').slice(1)] = a; });

  if ('IntersectionObserver' in window) {
    var espiao = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) { return; }
        cada(todosLinks, function (a) { a.classList.remove('is-active'); });
        var link = links[entrada.target.id];
        if (link) { link.classList.add('is-active'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    cada(document.querySelectorAll('main section[id]'), function (s) { espiao.observe(s); });
  }


  /* 5. CAPACIDADES ---------------------------------------------------------
     No HTML todos os itens vêm abertos (é o que vale sem JavaScript). Aqui o
     primeiro fica aberto e os outros fecham. Um item aberto por vez; no
     celular, tocar no item aberto fecha. Na tela grande, a imagem fixa ao
     lado da lista apaga em 180 ms, troca e reaparece quando a nova já está
     decodificada. */
  var itens = document.querySelectorAll('.cap');
  var figura = document.getElementById('capacidades-figura');
  var imagemFixa = figura && figura.querySelector('img');
  var trocaAtual = 0;

  function marcar(item, aberto) {
    item.classList.toggle('aberto', aberto);
    item.classList.toggle('fechado', !aberto);
    item.querySelector('.cap-botao').setAttribute('aria-expanded', aberto ? 'true' : 'false');
  }

  function trocarImagem(item) {
    var origem = item.querySelector('.cap-img');
    if (!imagemFixa || !origem || imagemFixa.getAttribute('srcset') === origem.getAttribute('srcset')) { return; }

    var esta = ++trocaAtual;
    var aplicar = function () {
      imagemFixa.setAttribute('srcset', origem.getAttribute('srcset'));
      imagemFixa.setAttribute('src', origem.getAttribute('src'));
      imagemFixa.setAttribute('alt', origem.getAttribute('alt'));
    };

    if (reduzMovimento || !telaGrande.matches) { aplicar(); return; }

    figura.classList.add('trocando');
    window.setTimeout(function () {
      if (esta !== trocaAtual) { return; }
      aplicar();
      var mostrar = function () { if (esta === trocaAtual) { figura.classList.remove('trocando'); } };
      if (imagemFixa.decode) { imagemFixa.decode().then(mostrar, mostrar); } else { mostrar(); }
    }, 180);
  }

  function abrir(item) {
    cada(itens, function (outro) { marcar(outro, outro === item); });
    trocarImagem(item);
  }

  cada(itens, function (item, i) {
    marcar(item, i === 0);
    item.querySelector('.cap-botao').addEventListener('click', function () {
      if (!item.classList.contains('aberto')) { abrir(item); }
      else if (!telaGrande.matches) { marcar(item, false); }
    });
  });

  /* Na tela grande sempre há um item aberto, para a imagem ter par */
  aoMudar(telaGrande, function (e) {
    if (e.matches && itens.length && !document.querySelector('.cap.aberto')) { abrir(itens[0]); }
  });

})();
