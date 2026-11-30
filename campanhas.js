// Renderiza as campanhas (content/campanhas -> campanhas.json) na página Imóvel Legal.
// Link direto por público: imovel-legal.html#corretores, #advogados ou #proprietarios
(function () {
  var sec = document.getElementById('campanhas');
  if (!sec) return;
  var WA_NUM = '5567992277174';
  var WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.2-.1-1-.4-2-1.2-.7-.6-1.2-1.4-1.4-1.6-.1-.2 0-.4.1-.5.1-.1.3-.3.4-.5.1-.1.2-.3.2-.4.1-.2 0-.3 0-.5s-.6-1.5-.9-2c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 2 3 4.7 4.2.7.3 1.2.4 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.5-.3z"/></svg>';
  var PUBLICOS = ['Proprietários', 'Corretores', 'Advogados'];
  var slug = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var tabs = sec.querySelector('.camp-tabs');
  var PAGE = location.origin + location.pathname;
  var SHARE_ICON = '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 3.9M15.4 6.6L8.6 10.5"/></svg>';
  var LINK_ICON = '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  var porId = {};
  var urlCard = function (c) { return PAGE + '#c-' + c.id; };
  var urlPerfil = function (p) { return PAGE + '#' + slug(p); };
  var textoCard = function (c) {
    return '*' + c.titulo + '*\n\n' + c.texto + '\n\nSaiba mais e fale com a InterCon:\n' + urlCard(c);
  };
  var textoPerfil = function (p) {
    return '*InterCon — serviços para ' + p.toLowerCase() + '*\nRegularização, condomínios, avaliação e Reforme & Alugue com Engenheiro Civil e Corretor de Imóveis.\n\n' + urlPerfil(p);
  };
  function avisar(btn, msg) {
    var orig = btn.innerHTML;
    btn.classList.add('ok');
    btn.textContent = msg;
    setTimeout(function () { btn.innerHTML = orig; btn.classList.remove('ok'); }, 2000);
  }
  function copiar(btn, url) {
    var feito = function () { avisar(btn, 'Link copiado!'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(feito, function () { window.prompt('Copie o link:', url); });
    } else { window.prompt('Copie o link:', url); }
  }
  function compartilhar(btn, titulo, texto, url) {
    if (navigator.share) {
      navigator.share({ title: titulo, text: texto.replace(url, '').trim(), url: url }).catch(function () {});
    } else {
      window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    }
  }
  var grid = sec.querySelector('.camp-grid');

  function card(c) {
    var msg = c.mensagem_whatsapp || ('Olá! Vi no site o anúncio "' + c.titulo + '" e quero saber mais.');
    var media = c.imagem
      ? '<div class="camp-img"><img src="' + esc(c.imagem) + '" alt="' + esc(c.titulo) + '" loading="lazy"></div>'
      : '';
    return '<article class="camp-card' + (c.imagem ? '' : ' camp-noimg') + '" id="c-' + esc(c.id) + '">' + media +
      '<div class="camp-body"><span class="camp-pill">' + esc(c.servico) + '</span>' +
      '<h3>' + esc(c.titulo) + '</h3><p>' + esc(c.texto) + '</p>' +
      '<a class="btn-lg wa" href="https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener">' + WA_ICON + ' ' + esc(c.botao || 'Falar no WhatsApp') + '</a>' +
      '<div class="camp-share">' +
      '<a class="camp-share-btn" href="https://wa.me/?text=' + encodeURIComponent(textoCard(c)) + '" target="_blank" rel="noopener">' + WA_ICON + ' Enviar no WhatsApp</a>' +
      '<button type="button" class="camp-share-btn" data-acao="share" data-id="' + esc(c.id) + '">' + SHARE_ICON + ' Compartilhar</button>' +
      '<button type="button" class="camp-share-btn" data-acao="copiar" data-id="' + esc(c.id) + '">' + LINK_ICON + ' Copiar link</button>' +
      '</div></div></article>';
  }

  fetch('campanhas.json?t=' + Date.now())
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (lista) {
      if (!Array.isArray(lista) || !lista.length) return;
      var grupos = PUBLICOS.filter(function (p) { return lista.some(function (c) { return c.publico === p; }); });
      if (!grupos.length) return;
      function mostrar(p) {
        tabs.querySelectorAll('button').forEach(function (b) {
          var on = b.dataset.p === p;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        grid.innerHTML = lista.filter(function (c) { return c.publico === p; }).map(card).join('');
        perfilBar.innerHTML = '<span>Enviar todos os serviços para ' + esc(p.toLowerCase()) + ':</span>' +
          '<a class="camp-share-btn" href="https://wa.me/?text=' + encodeURIComponent(textoPerfil(p)) + '" target="_blank" rel="noopener">' + WA_ICON + ' WhatsApp</a>' +
          '<button type="button" class="camp-share-btn" data-acao="copiar-perfil" data-p="' + esc(p) + '">' + LINK_ICON + ' Copiar link</button>';
        atual = p;
      }
      var atual = null;
      var perfilBar = document.createElement('div');
      perfilBar.className = 'camp-perfil-share';
      grid.parentNode.insertBefore(perfilBar, grid);
      lista.forEach(function (c) { porId[c.id] = c; });
      sec.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-acao]');
        if (!b) return;
        var c = porId[b.dataset.id];
        if (b.dataset.acao === 'copiar' && c) copiar(b, urlCard(c));
        if (b.dataset.acao === 'share' && c) compartilhar(b, c.titulo, textoCard(c), urlCard(c));
        if (b.dataset.acao === 'copiar-perfil') copiar(b, urlPerfil(b.dataset.p));
      });
      tabs.innerHTML = grupos.map(function (p) {
        return '<button type="button" role="tab" data-p="' + esc(p) + '">' + esc(p) + '</button>';
      }).join('');
      if (grupos.length < 2) tabs.hidden = true;
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b) mostrar(b.dataset.p);
      });
      var hash = decodeURIComponent(location.hash.replace('#', ''));
      var alvo = hash.indexOf('c-') === 0 ? porId[hash.slice(2)] : null;
      var inicial = alvo ? alvo.publico : grupos.find(function (p) { return slug(p) === slug(hash); });
      mostrar(inicial || grupos[0]);
      sec.hidden = false;
      if (alvo) {
        var el = document.getElementById('c-' + alvo.id);
        if (el) { el.classList.add('camp-destaque'); setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 50); }
      } else if (inicial) sec.scrollIntoView();
    })
    .catch(function () {});
})();
