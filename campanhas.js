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
  var grid = sec.querySelector('.camp-grid');

  function card(c) {
    var msg = c.mensagem_whatsapp || ('Olá! Vi no site o anúncio "' + c.titulo + '" e quero saber mais.');
    var media = c.imagem
      ? '<div class="camp-img"><img src="' + esc(c.imagem) + '" alt="' + esc(c.titulo) + '" loading="lazy"></div>'
      : '';
    return '<article class="camp-card' + (c.imagem ? '' : ' camp-noimg') + '">' + media +
      '<div class="camp-body"><span class="camp-pill">' + esc(c.servico) + '</span>' +
      '<h3>' + esc(c.titulo) + '</h3><p>' + esc(c.texto) + '</p>' +
      '<a class="btn-lg wa" href="https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener">' + WA_ICON + ' ' + esc(c.botao || 'Falar no WhatsApp') + '</a>' +
      '</div></article>';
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
      }
      tabs.innerHTML = grupos.map(function (p) {
        return '<button type="button" role="tab" data-p="' + esc(p) + '">' + esc(p) + '</button>';
      }).join('');
      if (grupos.length < 2) tabs.hidden = true;
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b) mostrar(b.dataset.p);
      });
      var hash = slug(decodeURIComponent(location.hash.replace('#', '')));
      var inicial = grupos.find(function (p) { return slug(p) === hash; });
      mostrar(inicial || grupos[0]);
      sec.hidden = false;
      if (inicial) sec.scrollIntoView();
    })
    .catch(function () {});
})();
