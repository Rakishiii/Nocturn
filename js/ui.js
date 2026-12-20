/* NOCTURN shared UI: header, footer, marquee, cart + drawer, toast,
   page wipe, cursor, magnetic buttons, text scramble. Exposes window.Nocturn. */
(function () {
  'use strict';

  var doc = document;
  var html = doc.documentElement;
  var body = doc.body;
  var page = body.getAttribute('data-page') || '';
  var STORE_KEY = 'nocturn-cart';
  var WIPE_KEY = 'nocturn-wipe';
  var FREE_SHIP = 150;
  var MAX_QTY = 10;

  // ?reduced forces reduced motion for this tab; kept in sessionStorage so it survives page links. ?reduced=0 clears it.
  // (index.html's head script repeats this, because it runs before this file.)
  var reducedFlag = (function () {
    var m = /[?&]reduced(?:=([^&]*))?(?:&|$)/.exec(location.search);
    try {
      if (m) { if (m[1] === '0') sessionStorage.removeItem('nocturn-reduced'); else sessionStorage.setItem('nocturn-reduced', '1'); }
      return sessionStorage.getItem('nocturn-reduced') === '1';
    } catch (e) { return !!m && m[1] !== '0'; }
  })();
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches || reducedFlag;
  if (reducedMotion) html.classList.add('reduce-motion');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) {
    var v = Math.round(n * 100) / 100;
    return '$' + (v % 1 ? v.toFixed(2) : String(v));
  }
  function getProduct(id) { return window.getProduct ? window.getProduct(id) : null; }
  function findColorway(p, cid) {
    if (!p) return null;
    return p.colorways.find(function (c) { return c.id === cid; }) || null;
  }

  /* ------------------------------------------------------------------
     Cart (localStorage, validated on read)
     ------------------------------------------------------------------ */
  function keyOf(i) { return i.id + '|' + i.colorway + '|' + i.size; }

  function readStore() {
    var raw = [];
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (e) { raw = []; }
    if (!Array.isArray(raw)) return [];
    // Storage is user-editable: keep only lines that still match the catalogue
    var seen = {};
    return raw.filter(function (i) {
      var p = i && getProduct(i.id);
      var cw = p && findColorway(p, i.colorway);
      if (!cw || p.sizes.indexOf(i.size) < 0 || (cw.soldOut || []).indexOf(i.size) > -1) return false;
      var k = keyOf(i);
      if (seen[k]) return false;
      return (seen[k] = true);
    }).map(function (i) {
      var q = Math.min(MAX_QTY, Math.max(1, parseInt(i.qty, 10) || 1));
      return { key: keyOf(i), id: i.id, colorway: i.colorway, size: i.size, qty: q };
    });
  }
  var items = readStore();

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(items)); } catch (e) { /* private mode: cart lives for this page only */ }
    doc.dispatchEvent(new CustomEvent('nocturn:cart', { detail: { items: cart.items(), count: cart.count(), subtotal: cart.subtotal() } }));
  }

  var cart = {
    items: function () { return items.map(function (i) { return Object.assign({}, i); }); },
    add: function (o) {
      var p = getProduct(o.id);
      var cw = p && findColorway(p, o.colorway);
      if (!cw || p.sizes.indexOf(o.size) < 0 || (cw.soldOut || []).indexOf(o.size) > -1) return false;
      var qty = Math.max(1, parseInt(o.qty, 10) || 1);
      var k = keyOf(o);
      var ex = items.find(function (i) { return i.key === k; });
      if (ex) ex.qty = Math.min(MAX_QTY, ex.qty + qty);
      else items.push({ key: k, id: o.id, colorway: o.colorway, size: o.size, qty: Math.min(MAX_QTY, qty) });
      save();
      return true;
    },
    setQty: function (key, n) {
      n = parseInt(n, 10) || 0;
      if (n < 1) return cart.remove(key);
      var it = items.find(function (i) { return i.key === key; });
      if (it) { it.qty = Math.min(MAX_QTY, n); save(); }
      return null;
    },
    remove: function (key) {
      var idx = items.findIndex(function (i) { return i.key === key; });
      if (idx < 0) return null;
      var removed = items.splice(idx, 1)[0];
      save();
      return { item: removed, index: idx };
    },
    restore: function (item, index) {
      if (!item) return;
      if (items.some(function (i) { return i.key === item.key; })) return;
      items.splice(Math.min(Math.max(0, index | 0), items.length), 0, item);
      save();
    },
    clear: function () { items = []; save(); },
    count: function () { return items.reduce(function (s, i) { return s + i.qty; }, 0); },
    subtotal: function () {
      return items.reduce(function (s, i) { var p = getProduct(i.id); return s + (p ? p.price * i.qty : 0); }, 0);
    }
  };

  // Keep tabs in sync
  window.addEventListener('storage', function (e) {
    // key is null when another tab calls localStorage.clear()
    if (e.key === STORE_KEY || e.key === null) { items = readStore(); save(); }
  });

  function resolve(item) {
    var p = getProduct(item.id);
    var c = findColorway(p, item.colorway);
    return { product: p, colorway: c, lineTotal: p ? p.price * item.qty : 0 };
  }

  function artFor(id, colorway, label) {
    if (!window.NocturnArt) return '';
    try {
      return window.NocturnArt.render(id, colorway, { view: id === 'nx-07-runner' ? 'side' : 'front', label: label });
    } catch (e) { return ''; }
  }

  // Default size for one-tap adds (Quick add, lookbook "Add all"): the middle of the run
  // (M, EU 42), else the nearest size still in stock. Null when the colorway is sold out.
  function defaultSize(p, cw) {
    var mid = Math.floor((p.sizes.length - 1) / 2); // XS..XXL -> M, EU 39..46 -> EU 42
    var order = p.sizes.map(function (s, i) { return { s: s, d: Math.abs(i - mid) + (i < mid ? 0.5 : 0) }; })
      .sort(function (a, b) { return a.d - b.d; });
    var hit = order.find(function (o) { return (cw.soldOut || []).indexOf(o.s) < 0; });
    return hit ? hit.s : null;
  }

  // Promo rule: the only place the code and rate live. Applied state lasts for the session.
  var PROMO_KEY = 'nocturn-promo';
  var promo = {
    code: 'NIGHT07',
    rate: 0.1,
    active: function () {
      try { return sessionStorage.getItem(PROMO_KEY) === promo.code; } catch (e) { return false; }
    },
    apply: function (input) {
      if (String(input || '').trim().toUpperCase() !== promo.code) return false;
      try { sessionStorage.setItem(PROMO_KEY, promo.code); } catch (e) { /* private mode: lasts for this page */ }
      promo._on = true;
      return true;
    },
    discount: function (subtotal) {
      return promo._on || promo.active() ? Math.round(subtotal * promo.rate * 100) / 100 : 0;
    }
  };

  function shipBarHTML(subtotal) {
    var left = Math.max(0, FREE_SHIP - subtotal);
    var pct = Math.min(1, subtotal / FREE_SHIP);
    var text = left > 0 ? 'You\u2019re ' + money(left) + ' away from free shipping' : 'Free shipping unlocked';
    return '<div class="ship-bar">' +
      '<p class="ship-bar__text">' + text + '</p>' +
      '<div class="ship-bar__track" role="progressbar" aria-label="Free shipping progress" aria-valuemin="0" aria-valuemax="' + FREE_SHIP + '" aria-valuenow="' + Math.min(FREE_SHIP, Math.round(subtotal)) + '">' +
      '<span class="ship-bar__fill" style="transform:scaleX(' + pct.toFixed(3) + ')"></span></div></div>';
  }

  function barcode(code) {
    return '<span class="barcode" aria-label="Product code ' + esc(code) + '"><span class="barcode__bars" aria-hidden="true"></span><span class="barcode__code">' + esc(code) + '</span></span>';
  }

  /* ------------------------------------------------------------------
     Injected chrome
     ------------------------------------------------------------------ */
  var NAV = [
    { href: 'index.html', label: 'Drop 07', page: 'home' },
    { href: 'shop.html', label: 'Shop', page: 'shop' },
    { href: 'lookbook.html', label: 'Lookbook', page: 'lookbook' }
  ];
  function cur(p) { return p === page ? ' aria-current="page"' : ''; }

  var headerHTML =
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<header class="site-header"><div class="container site-header__inner">' +
      '<a class="wordmark" href="index.html" aria-label="NOCTURN home">NOCTURN</a>' +
      '<nav class="site-nav" aria-label="Main">' +
        NAV.map(function (n) { return '<a href="' + n.href + '" data-scramble' + cur(n.page) + '>' + n.label + '</a>'; }).join('') +
      '</nav>' +
      '<div class="site-header__actions">' +
        '<button class="cart-btn" type="button" aria-haspopup="dialog" aria-controls="cart-drawer">Cart (<span class="cart-btn__count" data-cart-count>0</span>)</button>' +
        '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu">Menu</button>' +
      '</div>' +
    '</div></header>';

  var menuHTML =
    '<div class="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" inert>' +
      '<div class="mobile-menu__top"><a class="wordmark" href="index.html">NOCTURN</a>' +
      '<button class="mobile-menu__close" type="button">Close</button></div>' +
      '<ul class="mobile-menu__links">' +
        NAV.concat([{ href: 'cart.html', label: 'Cart', page: 'cart' }]).map(function (n, i) {
          return '<li><a class="mobile-menu__link" style="--i:' + i + '" href="' + n.href + '"' + cur(n.page) + '>' + n.label + '</a></li>';
        }).join('') +
      '</ul>' +
      '<p class="mobile-menu__foot mono">Drop 07 / Night Shift / Batch 07</p>' +
    '</div>';

  var drawerHTML =
    '<div class="drawer-overlay" data-drawer-close></div>' +
    '<aside class="drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" inert>' +
      '<div class="drawer__head"><h2 class="drawer__title" id="drawer-title">Cart</h2>' +
      '<button class="drawer__close" type="button" data-drawer-close>Close</button></div>' +
      '<div class="drawer__ship" data-drawer-ship></div>' +
      '<div class="drawer__body"><ul class="drawer__list" data-drawer-list></ul>' +
        '<div class="drawer__empty" data-drawer-empty hidden><p>Nothing in here yet. The night is young.</p>' +
        '<a class="btn btn--primary" href="shop.html">Shop Drop 07</a></div></div>' +
      '<div class="drawer__foot" data-drawer-foot>' +
        '<div class="drawer__row"><span>Subtotal</span><span class="mono" data-drawer-subtotal>$0</span></div>' +
        '<p class="mono muted">Shipping and taxes at checkout.</p>' +
        '<button class="btn btn--primary btn--lg btn--block" type="button" data-checkout data-cursor="Pay">Checkout</button>' +
        '<a class="link mono" href="cart.html" style="justify-self:center">View full cart</a>' +
        '<p class="drawer__notice" data-drawer-notice role="status" hidden></p>' +
      '</div>' +
    '</aside>';

  var MARQUEE_TEXT = ['Drop 07', 'Night Shift', '500 pairs', 'Free shipping over $150', 'Restock 03.25'];
  function marqueeGroup(hidden) {
    var s = MARQUEE_TEXT.map(function (t) { return '<span>' + t + ' /</span>'; }).join('');
    return '<div class="marquee__group"' + (hidden ? ' aria-hidden="true"' : '') + '>' + s + s + s + '</div>';
  }

  var footerHTML =
    '<footer class="site-footer section--dark">' +
      '<div class="container site-footer__top">' +
        '<div><h2 class="site-footer__heading">Get drop alerts</h2>' +
          '<form class="alerts-form" data-alerts novalidate>' +
            '<label class="visually-hidden" for="footer-email">Email address</label>' +
            '<input class="input input--dark" id="footer-email" type="email" name="email" placeholder="you@domain.com" autocomplete="email" required>' +
            '<button class="btn btn--primary" type="submit">Notify me</button>' +
            '<p class="form-msg" aria-live="polite"></p>' +
          '</form></div>' +
        '<nav class="site-footer__cols" aria-label="Footer">' +
          '<div><h2>Shop</h2><ul>' +
            '<li><a href="index.html">Drop 07</a></li>' +
            '<li><a href="shop.html">All products</a></li>' +
            '<li><a href="shop.html?cat=footwear">Footwear</a></li>' +
            '<li><a href="shop.html?cat=tops">Tops</a></li>' +
            '<li><a href="shop.html?cat=accessories">Accessories</a></li>' +
          '</ul></div>' +
          '<div><h2>Help</h2><ul>' +
            '<li><a href="product.html?id=nx-07-runner#shipping">Shipping</a></li>' +
            '<li><a href="product.html?id=nx-07-runner#shipping">Returns</a></li>' +
            '<li><a href="product.html?id=nx-07-runner#size-guide">Size guide</a></li>' +
          '</ul></div>' +
          '<div><h2>Social</h2><ul>' +
            '<li><a href="#">Instagram</a></li>' +
            '<li><a href="#">TikTok</a></li>' +
          '</ul></div>' +
        '</nav>' +
      '</div>' +
      '<div class="container site-footer__meta">' +
        '<p class="site-footer__tagline">Made for the hours after midnight.</p>' +
        '<p class="mono">NOCTURN is a fictional brand. Products and prices are sample content.</p>' +
      '</div>' +
      '<div class="site-footer__wordmark" aria-hidden="true">NOCTURN</div>' +
    '</footer>';

  body.insertAdjacentHTML('afterbegin', headerHTML);
  var marqueeSlot = $('[data-marquee]');
  if (marqueeSlot) {
    marqueeSlot.className = 'marquee';
    marqueeSlot.setAttribute('role', 'marquee');
    marqueeSlot.setAttribute('aria-label', MARQUEE_TEXT.join(', '));
    marqueeSlot.innerHTML = '<div class="marquee__track">' + marqueeGroup(false) + marqueeGroup(true) + '</div>';
    // read once via the aria-label, not every repeated span
    $$('.marquee__group', marqueeSlot)[0].setAttribute('aria-hidden', 'true');
  }
  var main = $('#main');
  if (main) {
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    main.insertAdjacentHTML('afterend', footerHTML);
  } else {
    body.insertAdjacentHTML('beforeend', footerHTML);
  }
  body.insertAdjacentHTML('beforeend', menuHTML + drawerHTML +
    '<div class="toast-region" aria-live="polite"></div><div class="wipe" aria-hidden="true"></div><div class="grain" aria-hidden="true"></div>');

  var header = $('.site-header');
  var cartBtn = $('.cart-btn');
  var countEl = $('[data-cart-count]');
  var menuBtn = $('.menu-btn');
  var menu = $('#mobile-menu');
  var drawer = $('#cart-drawer');
  var toastRegion = $('.toast-region');
  var wipe = $('.wipe');

  /* Header border on scroll */
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 4); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     Focus trap helper (drawer, menu)
     ------------------------------------------------------------------ */
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  // Make everything behind an open drawer or menu unreachable, screen readers included.
  function setBackground(off) {
    $$('body > *').forEach(function (el) {
      // only page content goes inert; overlay, toast (Undo), wipe and cursor stay live
      if (!el.matches('header, main, footer, nav, section, dialog, [data-marquee], .marquee, .skip-link, .preloader')) return;
      if (off) { if (!el.inert) { el.inert = true; el.setAttribute('data-bg-inert', ''); } }
      else if (el.hasAttribute('data-bg-inert')) { el.inert = false; el.removeAttribute('data-bg-inert'); }
    });
  }
  function trap(e, root) {
    if (e.key !== 'Tab') return;
    var f = $$(FOCUSABLE, root).filter(function (el) { return el.offsetParent !== null && !el.closest('[hidden]'); });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!root.contains(doc.activeElement)) { e.preventDefault(); first.focus(); }
  }

  /* ------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------ */
  var menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    setBackground(open || drawerOpen);
    menuBtn.setAttribute('aria-expanded', String(open));
    html.classList.toggle('is-locked', open || drawerOpen);
    if (open) $('.mobile-menu__close', menu).focus();
    else menuBtn.focus();
  }
  menuBtn.addEventListener('click', function () { setMenu(true); });
  $('.mobile-menu__close', menu).addEventListener('click', function () { setMenu(false); });
  menu.addEventListener('keydown', function (e) { trap(e, menu); });

  /* ------------------------------------------------------------------
     Cart drawer
     ------------------------------------------------------------------ */
  var drawerOpen = false;
  var drawerReturn = null;

  function lineHTML(i) {
    var r = resolve(i);
    var name = r.product.name;
    var full = esc(name + ', ' + r.colorway.name + ', ' + i.size); // tells apart lines of the same product
    return '<li class="line" data-key="' + esc(i.key) + '">' +
      '<div class="line__art">' + artFor(i.id, i.colorway, name + ', ' + r.colorway.name) + '</div>' +
      '<div><p class="line__name">' + esc(name) + '</p>' +
        '<p class="line__meta">' + esc(r.colorway.name) + ' / ' + esc(i.size) + '</p>' +
        '<div class="line__controls">' +
          '<div class="stepper" role="group" aria-label="Quantity for ' + full + '">' +
            '<button type="button" data-qty="-1" aria-label="Decrease quantity, ' + full + '">-</button>' +
            '<span class="stepper__val" aria-live="polite">' + i.qty + '</span>' +
            '<button type="button" data-qty="1" aria-label="Increase quantity, ' + full + '"' + (i.qty >= MAX_QTY ? ' disabled' : '') + '>+</button>' +
          '</div>' +
          '<button class="line__remove" type="button" data-remove>Remove<span class="visually-hidden"> ' + full + '</span></button>' +
        '</div></div>' +
      '<p class="line__price">' + money(r.lineTotal) + '</p>' +
    '</li>';
  }

  function renderDrawer() {
    var list = $('[data-drawer-list]', drawer);
    var sub = cart.subtotal();
    list.innerHTML = items.map(lineHTML).join('');
    $('[data-drawer-empty]', drawer).hidden = items.length > 0;
    $('[data-drawer-foot]', drawer).hidden = items.length === 0;
    // free shipping threshold applies after the promo, same as the cart page
    $('[data-drawer-ship]', drawer).innerHTML = shipBarHTML(sub - promo.discount(sub));
    $('[data-drawer-subtotal]', drawer).textContent = money(sub);
  }

  drawer.addEventListener('click', function (e) {
    var line = e.target.closest('.line');
    if (!line) return;
    var key = line.getAttribute('data-key');
    var it = items.find(function (i) { return i.key === key; });
    if (!it) return;
    var step = e.target.closest('[data-qty]');
    // minus on a qty-1 line removes it, so route it through remove (toast with Undo)
    if (step && it.qty + parseInt(step.getAttribute('data-qty'), 10) < 1) step = null;
    if (step) {
      var idx = $$('.line', drawer).indexOf(line);
      var which = step.getAttribute('data-qty');
      cart.setQty(key, it.qty + parseInt(which, 10));
      // re-render replaced the button: put focus back on its twin
      var again = $$('.line', drawer)[idx];
      var target = again && (again.getAttribute('data-key') === key) && $('[data-qty="' + which + '"]', again);
      (target && !target.disabled ? target : $('.drawer__close', drawer)).focus();
    } else if (e.target.closest('[data-remove]') || e.target.closest('[data-qty]')) {
      var res = cart.remove(key);
      $('.drawer__close', drawer).focus();
      if (res) toast(resolve(res.item).product.name + ' removed.', { action: { label: 'Undo', onClick: function () { cart.restore(res.item, res.index); } }, duration: 5000 });
    }
  });

  function openDrawer() {
    if (drawerOpen) return;
    if (menuOpen) setMenu(false);
    // Safari doesn't focus buttons on click, so activeElement can be <main tabindex=-1>; only return to tabbable elements.
    var a = doc.activeElement;
    drawerReturn = a && a !== body && a.tabIndex >= 0 ? a : cartBtn;
    renderDrawer();
    $('[data-drawer-notice]', drawer).hidden = true;
    drawerOpen = true;
    drawer.inert = false;
    setBackground(true);
    html.classList.add('is-drawer-open', 'is-locked');
    $('.drawer__close', drawer).focus();
  }
  function closeDrawer() {
    if (!drawerOpen) return;
    drawerOpen = false;
    drawer.inert = true;
    setBackground(menuOpen);
    html.classList.remove('is-drawer-open');
    html.classList.toggle('is-locked', menuOpen);
    var back = drawerReturn && doc.contains(drawerReturn) ? drawerReturn : cartBtn;
    back.focus();
  }
  cartBtn.addEventListener('click', openDrawer);
  $$('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', closeDrawer); });
  drawer.addEventListener('keydown', function (e) { trap(e, drawer); });

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (drawerOpen) closeDrawer();
    else if (menuOpen) setMenu(false);
  });

  function demoCheckout() {
    var msg = 'This is a demo store. No payment is taken.';
    if (drawerOpen) {
      var n = $('[data-drawer-notice]', drawer);
      n.textContent = msg;
      n.hidden = false;
    } else {
      toast(msg, { duration: 5000 });
    }
  }
  doc.addEventListener('click', function (e) {
    if (e.target.closest('[data-checkout]')) { e.preventDefault(); demoCheckout(); }
  });

  /* Count + bump */
  var lastCount = cart.count();
  function updateCount() {
    var n = cart.count();
    countEl.textContent = n;
    cartBtn.setAttribute('aria-label', 'Open cart, ' + n + (n === 1 ? ' item' : ' items'));
    if (n > lastCount) bump();
    lastCount = n;
  }
  function bump() {
    countEl.classList.remove('is-bump');
    void countEl.offsetWidth; // restart the keyframe
    countEl.classList.add('is-bump');
  }
  doc.addEventListener('nocturn:cart', function () {
    updateCount();
    if (drawerOpen) renderDrawer();
  });
  countEl.textContent = lastCount;
  cartBtn.setAttribute('aria-label', 'Open cart, ' + lastCount + (lastCount === 1 ? ' item' : ' items'));

  /* ------------------------------------------------------------------
     Fly to cart
     ------------------------------------------------------------------ */
  function flyToCart(fromEl, id, colorway) {
    if (!fromEl || reducedMotion) { bump(); return; }
    var a = fromEl.getBoundingClientRect();
    var b = cartBtn.getBoundingClientRect();
    var el = doc.createElement('div');
    el.className = 'fly';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = artFor(id || 'nx-07-runner', colorway || 'concrete', '') ||
      '<svg viewBox="0 0 10 10"><rect width="10" height="10" fill="#ff4f00"/></svg>';
    var sx = a.left + a.width / 2 - 36, sy = a.top + a.height / 2 - 36;
    el.style.left = sx + 'px';
    el.style.top = sy + 'px';
    body.appendChild(el);
    var dx = b.left + b.width / 2 - 36 - sx, dy = b.top + b.height / 2 - 36 - sy;
    var anim = el.animate([
      { transform: 'translate(0,0) scale(1.4) rotate(0deg)', opacity: 1 },
      { transform: 'translate(' + dx * 0.45 + 'px,' + (dy * 0.45 - 90) + 'px) scale(1) rotate(-14deg)', opacity: 1, offset: 0.45 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.25) rotate(-24deg)', opacity: 0.4 }
    ], { duration: 750, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' });
    anim.onfinish = function () { el.remove(); bump(); };
  }

  /* ------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------ */
  function toast(msg, opts) {
    opts = opts || {};
    var t = doc.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    var p = doc.createElement('span');
    p.textContent = msg;
    t.appendChild(p);
    var timer, ms = opts.duration || 4000;
    function dismiss() { clearTimeout(timer); if (t.parentNode) t.remove(); if (undoToast && undoToast.t === t) undoToast = null; }
    if (opts.action) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'toast__action';
      b.textContent = opts.action.label;
      b.setAttribute('aria-keyshortcuts', IS_MAC ? 'Meta+Z' : 'Control+Z');
      var hint = doc.createElement('kbd');
      hint.className = 'toast__key';
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = IS_MAC ? '\u2318Z' : 'Ctrl+Z';
      b.appendChild(hint);
      var run = function () { dismiss(); opts.action.onClick(); };
      b.addEventListener('click', run);
      t.appendChild(b);
      undoToast = { t: t, run: run };
    }
    // the toast sits at the end of the page, so it waits while someone is reading or reaching it
    t.addEventListener('mouseenter', function () { clearTimeout(timer); });
    t.addEventListener('focusin', function () { clearTimeout(timer); });
    t.addEventListener('mouseleave', function () { if (!t.contains(doc.activeElement)) timer = setTimeout(dismiss, ms); });
    t.addEventListener('focusout', function (e) { if (!t.contains(e.relatedTarget)) timer = setTimeout(dismiss, ms); });
    toastRegion.appendChild(t);
    timer = setTimeout(dismiss, ms);
    return dismiss;
  }
  // Ctrl/Cmd+Z runs the newest toast's action (Undo), unless the person is typing in a field
  var IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var undoToast = null;
  doc.addEventListener('keydown', function (e) {
    if (!undoToast || (e.key || '').toLowerCase() !== 'z' || e.shiftKey || e.altKey || !(IS_MAC ? e.metaKey : e.ctrlKey)) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    e.preventDefault();
    undoToast.run();
  });

  /* ------------------------------------------------------------------
     Drop alerts forms (footer + any form[data-alerts])
     ------------------------------------------------------------------ */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  doc.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-alerts]');
    if (!form) return;
    e.preventDefault();
    var input = $('input[type="email"]', form);
    var msg = $('.form-msg', form);
    if (!msg) { msg = doc.createElement('p'); msg.className = 'form-msg'; msg.setAttribute('aria-live', 'polite'); form.appendChild(msg); }
    var ok = EMAIL_RE.test(input.value.trim());
    input.setAttribute('aria-invalid', String(!ok));
    msg.classList.toggle('is-error', !ok);
    msg.textContent = ok ? 'You\u2019re on the list.' : 'That email doesn\u2019t look right.';
    if (ok) { input.value = ''; } else { input.focus(); }
  });

  /* ------------------------------------------------------------------
     Page wipe transitions
     ------------------------------------------------------------------ */
  var WIPE_MS = 400;
  var WIPE_EASE = 'cubic-bezier(0.87, 0, 0.13, 1)';
  function wipeFlag(v) {
    try {
      if (v === undefined) return sessionStorage.getItem(WIPE_KEY) === '1';
      if (v) sessionStorage.setItem(WIPE_KEY, '1'); else sessionStorage.removeItem(WIPE_KEY);
    } catch (e) { return false; }
  }

  if (!reducedMotion && wipeFlag()) {
    wipeFlag(false);
    wipe.classList.add('is-covering');
    requestAnimationFrame(function () {
      var a = wipe.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
        { duration: WIPE_MS, easing: WIPE_EASE, delay: 60 });
      a.onfinish = function () { wipe.classList.remove('is-covering'); };
    });
  } else {
    wipeFlag(false);
  }
  // Back/forward cache restores the covered panel: reset it
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { wipe.classList.remove('is-covering'); wipe.getAnimations().forEach(function (a) { a.cancel(); }); }
  });

  doc.addEventListener('click', function (e) {
    if (reducedMotion || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    var url;
    try { url = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (url.protocol !== location.protocol || url.host !== location.host) return;
    if (!/\.html$/i.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash link
    e.preventDefault();
    wipeFlag(true);
    wipe.classList.add('is-covering');
    var anim = wipe.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }],
      { duration: WIPE_MS, easing: WIPE_EASE });
    anim.onfinish = function () { location.href = url.href; };
  });

  /* ------------------------------------------------------------------
     Text scramble (300ms) on [data-scramble]
     ------------------------------------------------------------------ */
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#';
  function scramble(el) {
    if (reducedMotion || el._scrambling) return;
    var text = el._text || (el._text = el.textContent);
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
    el._scrambling = true;
    var start = performance.now();
    (function frame(now) {
      var t = Math.min(1, (now - start) / 300);
      var reveal = Math.floor(t * text.length);
      var out = '';
      for (var i = 0; i < text.length; i++) {
        out += i < reveal || text[i] === ' ' ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (t < 1) requestAnimationFrame(frame);
      else { el.textContent = text; el._scrambling = false; }
    })(start);
  }
  $$('[data-scramble]').forEach(function (el) {
    el.addEventListener('mouseenter', function () { scramble(el); });
    el.addEventListener('focus', function () { scramble(el); });
  });

  /* ------------------------------------------------------------------
     Custom cursor + magnetic buttons (fine pointer, motion allowed)
     ------------------------------------------------------------------ */
  if (finePointer && !reducedMotion) {
    var cursor = doc.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<div class="cursor__dot"><span class="cursor__label"></span></div>';
    body.appendChild(cursor);
    var label = $('.cursor__label', cursor);
    var mx = -100, my = -100, cx = -100, cy = -100, running = false;
    function loop() {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      if (Math.abs(mx - cx) > 0.1 || Math.abs(my - cy) > 0.1) requestAnimationFrame(loop);
      else running = false;
    }
    doc.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      cursor.classList.add('is-visible');
      html.classList.add('has-cursor'); // hide the system pointer only once the dot is showing
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    doc.addEventListener('mouseleave', function () { cursor.classList.remove('is-visible'); html.classList.remove('has-cursor'); });
    doc.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor]');
      var h = !t && e.target.closest('a, button, [role="button"], label, select');
      cursor.classList.toggle('is-active', !!t);
      cursor.classList.toggle('is-hover', !!h);
      if (t) label.textContent = t.getAttribute('data-cursor');
    });

    var MAG = 8;
    doc.addEventListener('mousemove', function (e) {
      var b = e.target.closest('.btn--primary');
      if (!b || b.disabled) return;
      var r = b.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width - 0.5) * 2 * MAG;
      var y = ((e.clientY - r.top) / r.height - 0.5) * 2 * MAG;
      b.style.transition = 'translate 0.15s linear, background-color 0.2s, color 0.2s, border-color 0.2s';
      b.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      if (!b._magBound) {
        b._magBound = true;
        b.addEventListener('mouseleave', function () { b.style.transition = ''; b.style.translate = ''; });
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     Public API
     ------------------------------------------------------------------ */
  window.Nocturn = {
    cart: cart,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    flyToCart: flyToCart,
    toast: toast,
    demoCheckout: demoCheckout,
    money: money,
    resolve: resolve,
    shipBarHTML: shipBarHTML,
    barcode: barcode,
    esc: esc,
    reducedMotion: reducedMotion,
    finePointer: finePointer,
    FREE_SHIP: FREE_SHIP,
    promo: promo,
    defaultSize: defaultSize,
    MAX_QTY: MAX_QTY
  };
})();
