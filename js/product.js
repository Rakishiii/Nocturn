/* Product page: renders from ?id= (&c= colorway). */
(function () {
  var root = document.getElementById('pdp');
  if (!root || !window.NOCTURN_PRODUCTS || !window.Nocturn) return;

  var N = window.Nocturn;
  var esc = N.esc;
  var reduced = N.reducedMotion;
  var gsap = window.gsap && !reduced ? window.gsap : null;
  var params = new URLSearchParams(location.search);
  var product = window.getProduct(params.get('id') || '');

  if (!product) {
    document.title = 'Not found | NOCTURN';
    root.innerHTML =
      '<section class="pdp-missing frame" data-coord-tl="N 07 / 404" data-coord-br="Lost / 00">' +
        '<span class="tape tape--lg pdp-missing__tape" style="--rot:-4deg">Error 404</span>' +
        '<h1 class="pdp-missing__title">This product doesn\'t exist</h1>' +
        '<p class="mono">Wrong code, or it never left the warehouse.</p>' +
        '<a class="btn btn--primary btn--lg" href="shop.html">Back to shop</a>' +
      '</section>';
    return;
  }

  var CAT = { footwear: 'Footwear', tops: 'Tops', accessories: 'Accessories' };
  var BADGE = { 'New': 'sticker--chalk', 'Low stock': 'sticker--tape', 'Sold out': 'sticker--signal' };
  var cw = product.colorways.find(function (c) { return c.id === params.get('c'); }) || product.colorways[0];
  var views = NocturnArt.views(product.id);
  var isShoe = product.category === 'footwear';
  var selectedSize = null;
  var guide = product.id === 'nx-07-runner' || product.id === 'crew-socks' ? 'shoe' : product.sizes.length > 1 ? 'apparel' : null;

  document.title = product.name + ' | NOCTURN';
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', product.name + ' (' + product.code + '). ' + product.description);

  function art(view, extra) { return NocturnArt.render(product.id, cw.id, Object.assign({ view: view }, extra || {})); }
  function soldOutAll() { return product.sizes.every(function (s) { return cw.soldOut.indexOf(s) > -1; }); }

  /* ---------- Markup ---------- */
  root.innerHTML =
    '<div class="pdp__grid">' +
      '<section class="gallery" aria-label="Product images">' +
        '<div class="gallery__stage frame" data-coord-tl="' + esc(product.code) + '" data-coord-br="' + esc(viewLabel(views[0])) + '">' +
          views.map(function (v, i) {
            return '<div class="gallery__view' + (i ? '' : ' is-active') + '" data-view="' + v + '"' + (i ? ' aria-hidden="true"' : '') + '>' +
              '<div class="art gallery__art">' + art(v) + '</div></div>';
          }).join('') +
          (isShoe ? '<span class="tape gallery__hint" style="--rot:-3deg" id="tilt-hint">Drag to rotate</span>' : '') +
          '<span class="sticker sticker--dark gallery__batch" style="--rot:5deg">' + esc(product.batch) + '</span>' +
        '</div>' +
        (views.length > 1 ? '<div class="gallery__thumbs" role="group" aria-label="Choose a view">' +
          views.map(function (v, i) {
            return '<button class="gallery__thumb" type="button" data-view="' + v + '" aria-pressed="' + !i + '" aria-label="' + v + ' view">' +
              '<span class="art" aria-hidden="true">' + art(v) + '</span><span class="mono">' + v + '</span></button>';
          }).join('') + '</div>' : '') +
      '</section>' +

      '<section class="pdp__info" aria-label="Product details">' +
        '<nav class="crumbs mono" aria-label="Breadcrumb"><ol role="list">' +
          '<li><a href="shop.html">Shop</a></li>' +
          '<li><a href="shop.html?cat=' + product.category + '">' + CAT[product.category] + '</a></li>' +
          '<li aria-current="page">' + esc(product.name) + '</li></ol></nav>' +
        '<div class="pdp__title-row">' +
          '<h1 class="pdp__name">' + esc(product.name) + '</h1>' +
          (product.badge ? '<span class="sticker ' + BADGE[product.badge] + ' pdp__badge" style="--rot:7deg">' + esc(product.badge) + '</span>' : '') +
        '</div>' +
        '<div class="pdp__meta">' + N.barcode(product.code) + '<p class="pdp__price mono">' + N.money(product.price) + '</p></div>' +
        '<p class="pdp__desc">' + esc(product.description) + '</p>' +

        '<fieldset class="pdp__field">' +
          '<legend class="mono">Colorway: <strong id="cw-name">' + esc(cw.name) + '</strong></legend>' +
          '<div class="swatches">' + product.colorways.map(function (c) {
            var hex = c.colors.upper || c.colors.body;
            return '<button class="swatch" type="button" data-cw="' + c.id + '" aria-pressed="' + (c === cw) + '" aria-label="' + esc(c.name) + '" style="--sw:' + hex + '"></button>';
          }).join('') + '</div>' +
        '</fieldset>' +

        '<fieldset class="pdp__field">' +
          '<legend class="mono pdp__size-legend"><span>Size</span>' +
            (guide ? '<button class="link mono pdp__guide-btn" type="button" id="open-guide" aria-haspopup="dialog">Size guide</button>' : '') + '</legend>' +
          '<div class="sizes" id="sizes"></div>' +
          '<p class="form-msg is-error" id="size-msg" role="alert"></p>' +
        '</fieldset>' +

        '<button class="btn btn--primary btn--lg btn--block pdp__add" type="button" id="add-btn" data-cursor="Add">Add to cart</button>' +
        '<p class="mono pdp__ship">Free shipping over ' + N.money(N.FREE_SHIP) + '. Ships in 2-4 days.</p>' +

        '<div class="accordions">' +
          acc('details', 'Details', '<ul>' + product.details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>') +
          acc('materials', 'Materials', '<ul>' + product.materials.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>') +
          acc('shipping', 'Shipping and returns', '<p>Free shipping over ' + N.money(N.FREE_SHIP) + ', otherwise $12. Ships in 2-4 days. Returns within 30 days, unworn, tags on. Drop items cannot be swapped for another size once the batch sells out.</p>') +
        '</div>' +
      '</section>' +
    '</div>' +

    '<section class="fit" aria-labelledby="fit-title">' +
      '<div class="fit__head">' +
        '<h2 class="fit__title" id="fit-title">Complete the fit</h2>' +
        '<div class="fit__nav">' +
          '<button class="btn btn--ghost fit__btn" type="button" data-dir="-1">Previous</button>' +
          '<button class="btn btn--ghost fit__btn" type="button" data-dir="1">Next</button>' +
        '</div>' +
      '</div>' +
      '<ul class="fit__track" role="list" id="fit-track">' + related().map(mini).join('') + '</ul>' +
    '</section>';

  function acc(id, title, body) {
    return '<div class="acc" id="' + id + '">' +
      '<h3 class="acc__h"><button class="acc__btn" type="button" aria-expanded="false" aria-controls="acc-' + id + '" id="acc-btn-' + id + '">' +
        '<span>' + title + '</span><span class="acc__icon" aria-hidden="true"></span></button></h3>' +
      '<div class="acc__panel" id="acc-' + id + '" role="region" aria-labelledby="acc-btn-' + id + '" inert><div class="acc__inner">' + body + '</div></div>' +
    '</div>';
  }

  function related() {
    var others = window.NOCTURN_PRODUCTS.filter(function (p) { return p.id !== product.id; });
    // Other categories first: the point is to finish the outfit.
    others.sort(function (a, b) {
      return (a.category === product.category) - (b.category === product.category) || a.featured - b.featured;
    });
    return others.slice(0, 4);
  }

  function mini(p) {
    return '<li class="mini">' +
      '<div class="mini__art art">' + NocturnArt.render(p.id, p.colorways[0].id, {}) + '</div>' +
      '<div class="mini__info"><h3 class="mini__name"><a href="product.html?id=' + p.id + '" data-cursor="View">' + esc(p.name) + '</a></h3>' +
      '<p class="mono">' + N.money(p.price) + '</p></div></li>';
  }

  /* ---------- Sizes ---------- */
  var sizesEl = document.getElementById('sizes');
  var sizeMsg = document.getElementById('size-msg');
  var addBtn = document.getElementById('add-btn');

  function renderSizes() {
    if (selectedSize && cw.soldOut.indexOf(selectedSize) > -1) selectedSize = null;
    if (!selectedSize && product.sizes.length === 1 && cw.soldOut.indexOf(product.sizes[0]) < 0) selectedSize = product.sizes[0];
    sizesEl.innerHTML = product.sizes.map(function (s) {
      var out = cw.soldOut.indexOf(s) > -1;
      return '<button class="size" type="button" data-size="' + esc(s) + '"' +
        (out ? ' disabled aria-label="' + esc(s) + ', sold out"' : ' aria-pressed="' + (s === selectedSize) + '"') + '>' + esc(s) + '</button>';
    }).join('');
    var gone = soldOutAll();
    addBtn.disabled = gone;
    addBtn.textContent = gone ? 'Sold out. Restock 03.25' : 'Add to cart';
  }

  sizesEl.addEventListener('click', function (e) {
    var b = e.target.closest('.size');
    if (!b || b.disabled) return;
    selectedSize = b.dataset.size;
    sizeMsg.textContent = '';
    sizesEl.querySelectorAll('.size:not([disabled])').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  });

  /* ---------- Colorway ---------- */
  root.querySelector('.swatches').addEventListener('click', function (e) {
    var b = e.target.closest('.swatch');
    if (!b || b.dataset.cw === cw.id) return;
    cw = product.colorways.find(function (c) { return c.id === b.dataset.cw; });
    root.querySelectorAll('.swatch').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    document.getElementById('cw-name').textContent = cw.name;
    root.querySelectorAll('.gallery .art-svg').forEach(function (svg) {
      NocturnArt.applyColors(svg, cw.colors);
      svg.setAttribute('aria-label', product.name + ', ' + cw.name + ', ' + svg.dataset.view + ' view');
    });
    renderSizes();
    try { history.replaceState(null, '', '?id=' + product.id + '&c=' + cw.id); } catch (err) { /* some file:// setups refuse; the page still works */ }
  });

  /* ---------- Gallery ---------- */
  var stage = root.querySelector('.gallery__stage');
  // corner label names the view on show (the batch already has its own sticker)
  function viewLabel(v) { return 'View ' + ('0' + (views.indexOf(v) + 1)).slice(-2) + ' / ' + v; }
  function showView(v) {
    root.querySelector('.gallery__stage').dataset.coordBr = viewLabel(v);
    root.querySelectorAll('.gallery__view').forEach(function (el) {
      var on = el.dataset.view === v;
      el.classList.toggle('is-active', on);
      el.toggleAttribute('aria-hidden', !on);
    });
    root.querySelectorAll('.gallery__thumb').forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.view === v)); });
    var hint = document.getElementById('tilt-hint');
    if (hint) hint.hidden = v !== 'side';
  }
  var thumbs = root.querySelector('.gallery__thumbs');
  if (thumbs) thumbs.addEventListener('click', function (e) {
    var t = e.target.closest('.gallery__thumb');
    if (t) showView(t.dataset.view);
  });

  /* Drag (or arrow keys) to tilt the sneaker side view, max 35deg (20 read too flat). */
  if (isShoe) {
    var side = root.querySelector('.gallery__view[data-view="side"] .gallery__art');
    var startX = null, tilt = 0;
    var clamp = function (v) { return Math.max(-35, Math.min(35, v)); };
    var setTilt = function (deg, spring) {
      tilt = clamp(deg);
      side.style.transition = spring ? 'transform 0.6s var(--ease-back)' : 'none';
      side.style.transform = 'rotateY(' + tilt + 'deg) rotateX(' + (-Math.abs(tilt) * 0.25) + 'deg)';
    };
    stage.tabIndex = 0;
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', 'Sneaker views. Drag, or use the left and right arrow keys, to tilt.');
    stage.addEventListener('pointerdown', function (e) {
      if (!root.querySelector('.gallery__view[data-view="side"].is-active')) return;
      startX = e.clientX;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
    });
    stage.addEventListener('pointermove', function (e) { if (startX !== null) setTilt((e.clientX - startX) / 6, false); });
    var end = function () {
      if (startX === null) return;
      startX = null;
      stage.classList.remove('is-dragging');
      setTilt(0, true);
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      showView('side');
      setTilt(tilt + (e.key === 'ArrowRight' ? 5 : -5), true);
    });
  }

  /* ---------- Add to cart ---------- */
  addBtn.addEventListener('click', function () {
    if (addBtn.disabled) return;
    if (!selectedSize) {
      sizeMsg.textContent = 'Pick a size first.';
      sizesEl.classList.remove('is-shake');
      void sizesEl.offsetWidth; // restart the CSS animation
      sizesEl.classList.add('is-shake');
      return;
    }
    N.cart.add({ id: product.id, colorway: cw.id, size: selectedSize, qty: 1 });
    addBtn.textContent = 'Added';
    N.flyToCart(stage, product.id, cw.id);
    setTimeout(N.openDrawer, reduced ? 0 : 780);
    setTimeout(function () { if (!addBtn.disabled) addBtn.textContent = 'Add to cart'; }, 2000);
  });
  sizesEl.addEventListener('animationend', function () { sizesEl.classList.remove('is-shake'); });

  /* ---------- Accordions ---------- */
  function setAcc(b, open) {
    b.setAttribute('aria-expanded', String(open));
    var panel = document.getElementById(b.getAttribute('aria-controls'));
    panel.classList.toggle('is-open', open);
    panel.inert = !open;
  }
  root.querySelectorAll('.acc__btn').forEach(function (b) {
    b.addEventListener('click', function () { setAcc(b, b.getAttribute('aria-expanded') !== 'true'); });
  });

  /* ---------- Size guide ---------- */
  var dialog = document.getElementById('size-guide');
  var openGuide = document.getElementById('open-guide');
  if (openGuide && dialog) {
    var rows = guide === 'shoe'
      ? [['EU', 'US', 'UK', 'cm'], ['39', '6.5', '6', '24.5'], ['40', '7', '6.5', '25'], ['41', '8', '7.5', '26'], ['42', '8.5', '8', '26.5'],
         ['43', '9.5', '9', '27.5'], ['44', '10', '9.5', '28'], ['45', '11', '10.5', '29'], ['46', '12', '11.5', '30']]
      : [['Size', 'EU', 'US', 'UK', 'Chest cm'], ['XS', '44', 'XS', '34', '104'], ['S', '46', 'S', '36', '110'], ['M', '48', 'M', '38', '116'],
         ['L', '50', 'L', '40', '122'], ['XL', '52', 'XL', '42', '128'], ['XXL', '54', 'XXL', '44', '134']];
    document.getElementById('size-guide-body').innerHTML =
      '<table class="size-table mono"><caption class="visually-hidden">' + esc(product.name) + ' size chart</caption><thead><tr>' +
      rows[0].map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.slice(1).map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table><p class="mono size-table__note">' + (guide === 'shoe' ? 'Fits true to size. Between sizes, go up.' : 'Boxy fit. Size down for a closer cut.') + '</p>';
    openGuide.addEventListener('click', function () { dialog.showModal(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog || e.target.closest('[data-close]')) dialog.close(); });
  }

  /* ---------- Complete the fit ---------- */
  var track = document.getElementById('fit-track');
  root.querySelectorAll('.fit__btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var step = track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 16 : 300;
      track.scrollBy({ left: step * Number(b.dataset.dir), behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  renderSizes();

  /* Footer deep links: #size-guide opens the chart, #shipping opens that accordion. */
  function onHash() {
    if (location.hash === '#size-guide' && openGuide && !dialog.open) dialog.showModal();
    if (location.hash === '#shipping') {
      setAcc(document.getElementById('acc-btn-shipping'), true);
      document.getElementById('shipping').scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    }
  }
  window.addEventListener('hashchange', onHash);
  onHash();

  /* Entrance: one load sequence. */
  if (gsap) {
    gsap.from('.pdp__info > *', { y: 24, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity' });
    gsap.from('.gallery__view.is-active', { y: -40, opacity: 0, duration: 0.7, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
    gsap.from('.pdp__badge, .gallery__batch, .gallery__hint', { scale: 1.3, rotation: '-=8', opacity: 0, duration: 0.45, ease: 'back.out(1.6)', stagger: 0.1, delay: 0.35 });
  }
})();
