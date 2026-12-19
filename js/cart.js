/* Cart page: full line list, promo, summary, undo remove, empty state. */
(function () {
  var N = window.Nocturn;
  if (!N || !N.cart) return;

  var SHIPPING = 12;
  var promo = N.promo; // code, rate and applied state live in ui.js

  var $ = function (id) { return document.getElementById(id); };
  var money = N.money || function (n) { return '$' + n.toFixed(2); };
  var list = $('cart-list');

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  function lookup(item) {
    var p = window.getProduct(item.id);
    if (!p) return null;
    var cw = p.colorways.find(function (c) { return c.id === item.colorway; }) || p.colorways[0];
    return { p: p, cw: cw };
  }

  function lineHTML(item) {
    var d = lookup(item);
    if (!d) return '';
    var url = 'product.html?id=' + encodeURIComponent(d.p.id) + '&c=' + encodeURIComponent(d.cw.id);
    var art = window.NocturnArt ? NocturnArt.render(d.p.id, d.cw.id, { label: d.p.name + ', ' + d.cw.name }) : '';
    var full = esc(d.p.name + ', ' + d.cw.name + ', ' + item.size); // tells apart lines of the same product
    return '<li class="cline" data-key="' + esc(item.key) + '">' +
      '<a class="cline__art" href="' + url + '" tabindex="-1" aria-hidden="true">' + art + '</a>' +
      '<div class="cline__info">' +
        '<a class="cline__name" href="' + url + '">' + esc(d.p.name) + '</a>' +
        '<p class="mono cline__meta">' + esc(d.p.code) + ' / ' + esc(d.cw.name) + ' / ' + esc(item.size) + '</p>' +
        '<p class="mono cline__unit">' + money(d.p.price) + ' each</p>' +
        '<button class="cline__remove mono" type="button" data-act="remove">Remove<span class="visually-hidden"> ' + full + '</span></button>' +
      '</div>' +
      '<div class="stepper cline__qty" role="group" aria-label="Quantity for ' + full + '">' +
        '<button type="button" data-act="dec" aria-label="Decrease quantity, ' + full + '">-</button>' +
        '<span class="stepper__val mono" aria-live="polite">' + item.qty + '</span>' +
        '<button type="button" data-act="inc" aria-label="Increase quantity, ' + full + '"' + (item.qty >= (N.MAX_QTY || 10) ? ' disabled' : '') + '>+</button>' +
      '</div>' +
      '<p class="mono cline__total">' + money(d.p.price * item.qty) + '</p>' +
    '</li>';
  }

  function totals() {
    var sub = N.cart.subtotal();
    var disc = promo.discount(sub);
    var net = sub - disc; // free shipping threshold applies after the promo
    var ship = net >= N.FREE_SHIP || sub === 0 ? 0 : SHIPPING;
    return { sub: sub, disc: disc, net: net, ship: ship, total: net + ship };
  }

  function render() {
    var items = N.cart.items().filter(lookup);
    var empty = items.length === 0;
    $('cart-full').hidden = empty;
    $('cart-empty').hidden = !empty;
    $('cart-title').textContent = empty ? 'Your cart is empty' : 'Cart';
    document.body.classList.toggle('is-cart-empty', empty);
    var count = N.cart.count();
    $('cart-count').textContent = empty ? '' : count + (count === 1 ? ' item' : ' items');
    if (empty) return;

    list.innerHTML = items.map(lineHTML).join('');

    var t = totals();
    $('sum-subtotal').textContent = money(t.sub);
    $('sum-discount-row').hidden = !t.disc;
    $('sum-discount-row').firstElementChild.textContent = 'Promo ' + promo.code + ' (' + Math.round(promo.rate * 100) + '%)';
    $('sum-discount').textContent = '-' + money(t.disc);
    $('sum-shipping').textContent = t.ship ? money(t.ship) : 'Free';
    $('sum-total').textContent = money(t.total);

    var left = Math.max(0, N.FREE_SHIP - t.net);
    $('cart-ship-text').textContent = left > 0
      ? "You're " + money(left) + ' away from free shipping'
      : 'Free shipping unlocked';
    $('cart-ship-fill').style.transform = 'scaleX(' + Math.min(1, t.net / N.FREE_SHIP) + ')';
  }

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var li = btn.closest('.cline');
    var key = li.getAttribute('data-key');
    var items = N.cart.items();
    var index = items.findIndex(function (i) { return i.key === key; });
    var item = items[index];
    if (!item) return;
    var act = btn.getAttribute('data-act');

    if (act === 'inc') N.cart.setQty(key, item.qty + 1);
    else if (act === 'dec') {
      if (item.qty > 1) N.cart.setQty(key, item.qty - 1);
      else remove(item, index);
    } else if (act === 'remove') remove(item, index);

    // keep keyboard focus on the same control after re-render
    var again = list.querySelector('.cline[data-key="' + CSS.escape(key) + '"] button[data-act="' + act + '"]');
    if (again && again.disabled) again = again.closest('.cline').querySelector('button[data-act="dec"]');
    if (again) again.focus();
  });

  function remove(item, index) {
    var d = lookup(item);
    var r = N.cart.remove(item.key) || { item: item, index: index };
    var target = N.cart.count() ? list.querySelector('.cline__remove') : $('cart-empty').querySelector('a');
    if (target) target.focus();
    if (N.toast) {
      N.toast((d ? d.p.name : 'Item') + ' removed.', {
        action: { label: 'Undo', onClick: function () { N.cart.restore(r.item, r.index); } },
        duration: 5000
      });
    }
  }

  $('promo-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('promo-input');
    var msg = $('promo-msg');
    var code = input.value.trim().toUpperCase();
    if (promo.apply(code)) {
      input.removeAttribute('aria-invalid');
      msg.classList.remove('is-error');
      msg.textContent = promo.code + ' applied. ' + Math.round(promo.rate * 100) + '% off.';
      render();
    } else {
      input.setAttribute('aria-invalid', 'true');
      msg.classList.add('is-error');
      msg.textContent = code ? "That code isn't valid." : 'Enter a code first.';
    }
  });

  $('cart-checkout').addEventListener('click', function () {
    // in-page message only: never a real form or payment step
    $('cart-demo-msg').textContent = 'This is a demo store. No payment is taken.';
  });

  if (window.NocturnArt) {
    $('cart-empty-art').innerHTML = NocturnArt.render('nx-07-runner', 'concrete', {
      view: 'side', label: 'NX-07 Runner drawn upside down'
    });
  }
  if (promo.active()) $('promo-input').value = promo.code;

  document.addEventListener('nocturn:cart', render);
  render();
})();
