/* Shop page: grid, filters, sort, card hover, quick add. */
(function () {
  var grid = document.getElementById('shop-grid');
  if (!grid || !window.NOCTURN_PRODUCTS || !window.Nocturn) return;

  var products = window.NOCTURN_PRODUCTS;
  var countEl = document.getElementById('shop-count');
  var sortEl = document.getElementById('shop-sort');
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var gsap = window.gsap && !window.Nocturn.reducedMotion ? window.gsap : null;

  function money(n) { return window.Nocturn && Nocturn.money ? Nocturn.money(n) : '$' + n; }
  function art(id, cw) { return window.NocturnArt ? NocturnArt.render(id, cw, {}) : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function swatchHex(cw) { var c = cw.colors; return c.upper || c.body; }
  function isSoldOut(p) {
    return p.colorways.every(function (cw) { return p.sizes.every(function (s) { return cw.soldOut.indexOf(s) > -1; }); });
  }
  function firstAvailable(p) {
    for (var i = 0; i < p.colorways.length; i++) {
      var cw = p.colorways[i];
      var size = window.Nocturn.defaultSize(p, cw); // middle size, not the smallest
      if (size) return { colorway: cw.id, size: size };
    }
    return null;
  }
  var BADGE = { 'New': 'sticker--chalk', 'Low stock': 'sticker--tape', 'Sold out': 'sticker--signal' };

  function card(p) {
    var soldOut = isSoldOut(p);
    var href = 'product.html?id=' + encodeURIComponent(p.id);
    var alt = p.colorways[1];
    var li = document.createElement('li');
    li.className = 'card' + (soldOut ? ' is-soldout' : '') + (alt ? ' has-alt' : '');
    li.dataset.id = p.id;
    li.dataset.cat = p.category;
    li.innerHTML =
      '<div class="card__art">' +
        '<div class="art card__view card__view--a">' + art(p.id, p.colorways[0].id) + '</div>' +
        (alt ? '<div class="art card__view card__view--b" aria-hidden="true">' + art(p.id, alt.id) + '</div>' : '') +
        (p.badge ? '<span class="sticker ' + BADGE[p.badge] + ' card__badge" style="--rot:' + (soldOut ? 6 : -5) + 'deg">' + esc(p.badge) + '</span>' : '') +
        '<button class="card__quick" type="button" data-cursor="Add"' + (soldOut ? ' disabled aria-disabled="true"' : '') +
          ' aria-label="' + (soldOut ? 'Sold out: ' : 'Quick add ') + esc(p.name) + '">' + (soldOut ? 'Sold out' : 'Quick add') + '</button>' +
      '</div>' +
      '<div class="card__info">' +
        '<h2 class="card__name"><a class="card__link" href="' + href + '" data-cursor="View">' + esc(p.name) + '</a></h2>' +
        '<div class="card__meta">' +
          window.Nocturn.barcode(p.code) +
          '<span class="card__price mono">' + money(p.price) + '</span>' +
        '</div>' +
        '<ul class="card__dots" role="list" aria-label="' + p.colorways.length + (p.colorways.length > 1 ? ' colorways: ' : ' colorway: ') +
          esc(p.colorways.map(function (c) { return c.name; }).join(', ')) + '">' +
          p.colorways.map(function (cw) { return '<li style="background:' + swatchHex(cw) + '"></li>'; }).join('') +
        '</ul>' +
      '</div>';
    return li;
  }

  var cards = products.map(function (p) { var el = card(p); grid.appendChild(el); return { p: p, el: el }; });

  grid.addEventListener('click', function (e) {
    var btn = e.target.closest('.card__quick');
    if (!btn || btn.disabled) return;
    var id = btn.closest('.card').dataset.id;
    var pick = firstAvailable(window.getProduct(id));
    if (!pick || !window.Nocturn) return;
    Nocturn.cart.add({ id: id, colorway: pick.colorway, size: pick.size, qty: 1 });
    Nocturn.openDrawer();
  });

  /* Filter + sort */
  var params = new URLSearchParams(location.search);
  var state = { filter: 'all', sort: 'featured' };
  if (chips.some(function (c) { return c.dataset.filter === params.get('cat'); })) state.filter = params.get('cat');

  function ordered() {
    var list = cards.slice();
    if (state.sort === 'price-asc') list.sort(function (a, b) { return a.p.price - b.p.price; });
    else if (state.sort === 'price-desc') list.sort(function (a, b) { return b.p.price - a.p.price; });
    else list.sort(function (a, b) { return a.p.featured - b.p.featured; });
    return list;
  }

  function apply(animate) {
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.filter === state.filter)); });
    var list = ordered();
    var show = list.filter(function (c) { return state.filter === 'all' || c.p.category === state.filter; });
    var outgoing = cards.filter(function (c) { return !c.el.hidden; }).map(function (c) { return c.el; });
    countEl.textContent = show.length + (show.length === 1 ? ' item' : ' items');

    function swap() {
      list.forEach(function (c) { grid.appendChild(c.el); c.el.hidden = show.indexOf(c) < 0; });
      if (gsap && animate) {
        gsap.fromTo(show.map(function (c) { return c.el; }),
          { opacity: 0, scale: 0.94, y: 16 },
          { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.04, clearProps: 'transform,opacity' });
      }
    }
    if (gsap && animate && outgoing.length) {
      gsap.killTweensOf(cards.map(function (c) { return c.el; }));
      gsap.to(outgoing, { opacity: 0, scale: 0.94, duration: 0.22, ease: 'power3.in', onComplete: swap });
    } else swap();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      if (state.filter === chip.dataset.filter) return;
      state.filter = chip.dataset.filter;
      apply(true);
    });
  });
  sortEl.addEventListener('change', function () { state.sort = sortEl.value; apply(true); });

  apply(false);
})();
