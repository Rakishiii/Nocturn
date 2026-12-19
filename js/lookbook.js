/* Lookbook: poster collage, parallax, typed captions, shop-the-look lightbox. */
(function () {
  var N = window.Nocturn || {};
  var reduced = N.reducedMotion != null ? N.reducedMotion : matchMedia('(prefers-reduced-motion: reduce)').matches;
  var money = N.money || function (n) { return '$' + n; };

  // Each frame: hero art (product/colorway/view), backdrop, words, and the look's items.
  var LOOKS = [
    { words: 'After hours', bg: 'asphalt', art: ['night-shift-hoodie', 'signal', 'front'], tape: 'Look 01', sticker: 'Night Shift', rot: -1.2, speed: 40,
      items: [['night-shift-hoodie', 'signal'], ['cargo-pant-07', 'asphalt'], ['nx-07-runner', 'concrete']] },
    { words: 'Last train', bg: 'glacier', art: ['nx-07-runner', 'glacier', 'side'], tape: 'Look 02', sticker: '00:47', rot: 1.4, speed: -30,
      items: [['nx-07-runner', 'glacier'], ['shift-tee', 'chalk']] },
    { words: 'No signal', bg: 'concrete', art: ['night-cap', 'asphalt', 'front'], tape: 'Look 03', sticker: 'Restock 03.25', rot: -0.8, speed: 20,
      items: [['night-cap', 'asphalt'], ['shift-tee', 'asphalt'], ['nx-07-runner', 'concrete']] },
    { words: 'Seven layers', bg: 'asphalt', art: ['nx-07-runner', 'rust-signal', 'side'], tape: 'Look 04', sticker: '500 pairs', rot: 0.9, speed: -45,
      items: [['nx-07-runner', 'rust-signal'], ['crew-socks', 'mixed']] },
    { words: 'City glow', bg: 'signal', art: ['night-shift-hoodie', 'asphalt', 'front'], tape: 'Look 05', sticker: 'Batch 07', rot: -1.6, speed: 30,
      items: [['night-shift-hoodie', 'asphalt'], ['cargo-pant-07', 'asphalt'], ['nx-07-runner', 'concrete']] },
    { words: 'Shift end', bg: 'glacier', art: ['shift-tee', 'asphalt', 'front'], tape: 'Look 06', sticker: '04:12', rot: 1.1, speed: -20,
      items: [['shift-tee', 'asphalt'], ['cargo-pant-07', 'olive'], ['utility-tote', 'concrete']] },
    { words: 'Late carry', bg: 'signal', art: ['utility-tote', 'concrete', 'front'], tape: 'Look 07', sticker: 'Low stock', rot: -0.6, speed: 35,
      items: [['utility-tote', 'concrete'], ['night-cap', 'signal']] },
    { words: 'Exit 07', bg: 'concrete', art: ['cargo-pant-07', 'olive', 'front'], tape: 'Look 08', sticker: 'Ripstop', rot: 1.5, speed: -35,
      items: [['cargo-pant-07', 'olive'], ['night-shift-hoodie', 'concrete'], ['nx-07-runner', 'glacier']] },
    { words: 'Home by five', bg: 'asphalt', art: ['night-shift-hoodie', 'concrete', 'back'], tape: 'Look 09', sticker: 'Puff print', rot: -0.7, speed: 25,
      items: [['night-shift-hoodie', 'concrete'], ['crew-socks', 'mixed'], ['nx-07-runner', 'concrete']] }
  ];

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }
  function resolve(pair) {
    var p = window.getProduct(pair[0]);
    if (!p) return null;
    var cw = p.colorways.find(function (c) { return c.id === pair[1]; }) || p.colorways[0];
    return { p: p, cw: cw };
  }
  function shortName(d) {
    return d.p.name.replace(' 3-pack', '').replace('Night Shift ', '') + ' ' + d.cw.name;
  }
  function caption(look, i) {
    var names = look.items.map(resolve).filter(Boolean).map(shortName);
    return 'Look ' + String(i + 1).padStart(2, '0') + ': ' + names.join(', ');
  }

  var grid = document.getElementById('lb-grid');
  grid.innerHTML = LOOKS.map(function (look, i) {
    var cap = caption(look, i);
    var a = look.art;
    var art = window.NocturnArt ? NocturnArt.render(a[0], a[1], { view: a[2] }) : '';
    return '<li class="lb-item lb-item--' + (i + 1) + '" data-speed="' + look.speed + '">' +
      '<button class="lb-frame lb-frame--' + look.bg + '" type="button" data-look="' + i + '" data-cursor="View" style="--r:' + look.rot + 'deg"' +
        ' aria-label="' + esc(cap) + '. Shop the look" aria-haspopup="dialog">' +
        '<span class="lb-frame__words" aria-hidden="true">' + esc(look.words) + '</span>' +
        '<span class="lb-frame__art" aria-hidden="true">' + art + '</span>' +
        '<span class="tape lb-frame__tape" aria-hidden="true">' + esc(look.tape) + '</span>' +
        '<span class="sticker sticker--chalk lb-frame__sticker" aria-hidden="true">' + esc(look.sticker) + '</span>' +
        '<span class="lb-frame__cap mono" aria-hidden="true" data-text="' + esc(cap) + '">' + (reduced ? esc(cap) : '') + '</span>' +
      '</button></li>';
  }).join('');

  // Captions type in once, the first time their frame enters the screen.
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target.querySelector('.lb-frame__cap');
        var text = el.getAttribute('data-text');
        var n = 0;
        var t = setInterval(function () {
          n += 2;
          el.textContent = text.slice(0, n);
          if (n >= text.length) clearInterval(t);
        }, 24);
      });
    }, { threshold: 0.35 });
    grid.querySelectorAll('.lb-frame').forEach(function (f) { io.observe(f); });
  } else {
    grid.querySelectorAll('.lb-frame__cap').forEach(function (el) { el.textContent = el.getAttribute('data-text'); });
  }

  // Parallax: each frame drifts at its own speed. Desktop and tablet only.
  window.addEventListener('load', function () {
    if (reduced || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', function () {
      gsap.utils.toArray('.lb-item').forEach(function (item) {
        var s = +item.getAttribute('data-speed');
        gsap.fromTo(item, { y: s }, {
          y: -s, ease: 'none',
          scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    });
  });

  // Lightbox
  var dialog = document.getElementById('lb-dialog');
  var current = null;

  // Size "Add all" uses: middle of the run (M, EU 42) or nearest in stock, shown on each row.
  function firstSize(d) { return N.defaultSize(d.p, d.cw); }

  function open(i) {
    var look = LOOKS[i];
    var items = look.items.map(resolve).filter(Boolean);
    current = items;
    document.getElementById('lb-dialog-kicker').textContent = look.tape + ' / Drop 07';
    document.getElementById('lb-dialog-title').textContent = look.words;
    document.getElementById('lb-dialog-items').innerHTML = items.map(function (d) {
      var url = 'product.html?id=' + encodeURIComponent(d.p.id) + '&c=' + encodeURIComponent(d.cw.id);
      var art = window.NocturnArt ? NocturnArt.render(d.p.id, d.cw.id, { label: d.p.name + ', ' + d.cw.name }) : '';
      var size = firstSize(d);
      return '<li class="lb-look">' +
        '<a class="lb-look__art" href="' + url + '" tabindex="-1" aria-hidden="true">' + art + '</a>' +
        '<div><a class="lb-look__name" href="' + url + '">' + esc(d.p.name) + '</a>' +
        '<p class="mono lb-look__meta">' + esc(d.p.code) + ' / ' + esc(d.cw.name) + ' / ' + (size ? 'Size ' + esc(size) : 'Sold out') + '</p></div>' +
        '<p class="mono lb-look__price">' + money(d.p.price) + '</p></li>';
    }).join('');
    var total = items.filter(firstSize).reduce(function (s, d) { return s + d.p.price; }, 0);
    document.getElementById('lb-dialog-total').textContent = 'Look total ' + money(total);
    var btn = document.getElementById('lb-add-all');
    btn.textContent = 'Add all to cart';
    btn.disabled = false;
    dialog.showModal();
  }

  grid.addEventListener('click', function (e) {
    var f = e.target.closest('.lb-frame');
    if (f) open(+f.getAttribute('data-look'));
  });

  dialog.addEventListener('click', function (e) {
    // click on the backdrop (the dialog box itself, outside the inner panel) closes
    if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
  });

  document.getElementById('lb-add-all').addEventListener('click', function () {
    if (!current || !N.cart) return;
    var added = 0;
    current.forEach(function (d) {
      var size = firstSize(d);
      if (!size) return;
      N.cart.add({ id: d.p.id, colorway: d.cw.id, size: size, qty: 1 });
      added++;
    });
    this.textContent = 'Added';
    this.disabled = true;
    dialog.close();
    if (added && N.openDrawer) N.openDrawer();
  });
})();
