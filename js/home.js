/* NOCTURN home / Drop 07 launch */
(function () {
  var doc = document;
  var html = doc.documentElement;
  var N = window.Nocturn || {};
  var Art = window.NocturnArt;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var RM = !!N.reducedMotion || html.classList.contains('reduce-motion');
  var SHOE = 'nx-07-runner';
  var shoe = window.getProduct(SHOE);
  if (gsap && ST) gsap.registerPlugin(ST);

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- Art ---------- */
  function draw(el, id, cw, opts) { if (el && Art) el.innerHTML = Art.render(id, cw, opts || {}); }
  draw($('#hero-art'), SHOE, 'concrete', { view: 'side', idPrefix: 'hero', label: 'NX-07 Runner in Concrete, side view' });
  draw($('#explode-art'), SHOE, 'concrete', { view: 'side', idPrefix: 'ex', label: 'NX-07 Runner, the seven layers' });
  draw($('#cw-art'), SHOE, 'concrete', { view: 'side', idPrefix: 'cw', label: 'NX-07 Runner in Concrete' });
  $$('.hoodie__art').forEach(function (el) {
    draw(el, 'night-shift-hoodie', 'asphalt', { view: el.getAttribute('data-view') });
  });
  $$('[data-art]').forEach(function (el) {
    var a = el.getAttribute('data-art').split(':');
    draw(el, a[0], a[1], { view: a[2] });
  });

  /* ---------- Countdown: 7 days from today, 8:00 PM local ---------- */
  var target = new Date();
  target.setDate(target.getDate() + 7);
  target.setHours(20, 0, 0, 0);

  function fmt(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(pad).join(' : ');
  }
  console.assert(fmt(90061000) === '01 : 01 : 01 : 01', 'countdown format');

  var cdDigits = $('[data-countdown]');
  var cdLabel = $('[data-countdown-label]');
  var cdSr = $('[data-countdown-sr]');
  if (cdSr) cdSr.textContent = 'Drops ' + target.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + ', 8:00 PM.';
  function tick() {
    var left = target - Date.now();
    if (left <= 0) {
      cdLabel.textContent = 'Live now';
      cdDigits.textContent = '';
      cdSr.textContent = 'Drop 07 is live now.';
      clearInterval(cdTimer);
      return;
    }
    cdDigits.textContent = fmt(left);
  }
  var cdTimer = setInterval(tick, 1000);
  tick();

  /* ---------- Exploded sneaker data ----------
     Offsets are in the side view's SVG units (600 x 300). ax/ay: leader line anchor on the part. */
  var PARTS = [
    { part: 'tongue',   name: 'Tongue, heel tab', text: 'Padded tongue, pull tab', x: -20, y: -210, r: -8, ax: 46,  ay: 90,  side: 'l' },
    { part: 'laces',    name: 'Laces',            text: 'Waxed flat laces',        x: -15, y: -120, r: 6,  ax: 220, ay: 72,  side: 'l' },
    { part: 'overlays', name: 'Overlays',         text: 'Suede, 1.4 mm',           x: 20,  y: -90,  r: -4, ax: 566, ay: 196, side: 'r' },
    { part: 'upper',    name: 'Upper',            text: 'Ballistic mesh',          x: 0,   y: -35,  r: 3,  ax: 562, ay: 204, side: 'r' },
    { part: 'insole',   name: 'Insole',           text: 'Recycled foam footbed',   x: 0,   y: 25,   r: -3, ax: 66,  ay: 190, side: 'l' },
    { part: 'midsole',  name: 'Midsole',          text: 'Dual-density foam',       x: 0,   y: 80,   r: 2,  ax: 574, ay: 214, side: 'r' },
    { part: 'outsole',  name: 'Outsole',          text: 'Carbon rubber, 4 mm lugs', x: 0,  y: 140,  r: -2, ax: 576, ay: 248, side: 'r' }
  ];
  var exBox = $('.explode__box');
  var exLines = $('.explode__lines');
  var exCallouts = $('.explode__callouts');
  var exList = $('.explode__list');
  var SVGNS = 'http://www.w3.org/2000/svg';

  PARTS.forEach(function (p, i) {
    p.el = $('#ex-' + p.part);
    var px = p.ax + p.x, py = p.ay + p.y;
    var endX = p.side === 'l' ? -12 : 612;
    var path = doc.createElementNS(SVGNS, 'path');
    path.setAttribute('d', 'M' + px + ' ' + py + ' H' + endX);
    path.setAttribute('pathLength', '1');
    path.setAttribute('class', 'explode__line');
    var dot = doc.createElementNS(SVGNS, 'circle');
    dot.setAttribute('cx', px); dot.setAttribute('cy', py); dot.setAttribute('r', '3.5');
    dot.setAttribute('class', 'explode__dot');
    exLines.appendChild(path); exLines.appendChild(dot);
    p.line = path; p.dot = dot;

    var c = doc.createElement('div');
    c.className = 'explode__callout explode__callout--' + p.side;
    c.style.left = ((p.side === 'l' ? -18 : 618) / 600 * 100) + '%';
    c.style.top = (py / 300 * 100) + '%';
    c.innerHTML = '<div class="explode__callout-in"><span class="mono explode__callout-name">' + pad(i + 1) + ' ' + p.name +
      '</span><span class="mono explode__callout-text">' + p.text + '</span></div>';
    exCallouts.appendChild(c);
    p.callout = c.firstChild;
    p.box = c; p.px = px; p.py = py; p.endX = endX;

    var li = doc.createElement('li');
    li.innerHTML = '<span>' + p.name + '</span> ' + p.text;
    exList.appendChild(li);
    p.item = li;
  });

  /* Callouts sit at their part's height, but when the sneaker renders small (short or
     narrow windows) neighbours collide. Push them apart per side, then bend the leader
     line so it still ends at its label. Runs on load, after fonts, and on resize. */
  function layoutCallouts() {
    var bh = exBox.offsetHeight;
    if (!bh) return;
    var s = bh / 300; // px per SVG unit (box keeps the 600 x 300 ratio)
    ['l', 'r'].forEach(function (side) {
      var prev = null;
      PARTS.filter(function (p) { return p.side === side; })
        .sort(function (a, b) { return a.py - b.py; })
        .forEach(function (p) {
          var h = p.box.offsetHeight;
          var y = p.py * s;
          if (prev) y = Math.max(y, prev.y + (prev.h + h) / 2 + 6);
          prev = { y: y, h: h };
          p.box.style.top = (y / bh * 100) + '%';
          var ly = y / s;
          var elbow = p.endX + (side === 'l' ? 24 : -24);
          p.line.setAttribute('d', Math.abs(ly - p.py) < 0.5
            ? 'M' + p.px + ' ' + p.py + ' H' + p.endX
            : 'M' + p.px + ' ' + p.py + ' H' + elbow + ' L' + p.endX + ' ' + ly);
        });
    });
  }
  layoutCallouts();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(layoutCallouts);
  var calloutTimer;
  window.addEventListener('resize', function () { clearTimeout(calloutTimer); calloutTimer = setTimeout(layoutCallouts, 150); });

  // Static labelled diagram: used for reduced motion and when GSAP is unavailable.
  function staticExplode() {
    html.classList.add('explode-static');
    PARTS.forEach(function (p) {
      if (!p.el) return;
      p.el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) rotate(' + p.r + 'deg)';
      if (p.part === 'insole') p.el.style.opacity = '1';
    });
  }

  /* ---------- Colorway switcher ---------- */
  var cwArt = $('#cw-art');
  var cwSvg = cwArt && cwArt.querySelector('svg');
  var cwSection = $('.cw');
  var ghost = $('.cw__ghost');
  var addBtn = $('#cw-add');
  var sizeNote = $('#cw-size');
  var current = 'concrete';
  var swWrap = $('.cw__swatches');

  shoe.colorways.forEach(function (cw) {
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'cw__swatch';
    b.setAttribute('aria-pressed', String(cw.id === current));
    b.setAttribute('data-cw', cw.id);
    b.innerHTML = '<span class="cw__chip" aria-hidden="true" style="--a:' + cw.colors.upper + ';--b:' + cw.colors.overlays + ';--c:' + cw.colors.tag + '"></span>' +
      '<span class="cw__swatch-name">' + cw.name + '</span>' +
      '<span class="mono cw__swatch-hex">' + cw.colors.upper + ' / ' + cw.colors.overlays + '</span>';
    swWrap.appendChild(b);
  });

  function cwById(id) { return shoe.colorways.find(function (c) { return c.id === id; }); }
  function updateBuy() {
    var cw = cwById(current);
    var out = cw.soldOut.indexOf('EU 42') >= 0;
    addBtn.disabled = out;
    addBtn.textContent = out ? 'EU 42 sold out' : 'Add to cart';
    sizeNote.textContent = 'Size EU 42 / ' + cw.name + (out ? ' / restock 03.25' : '');
  }
  updateBuy();

  function setColorway(id) {
    if (id === current) return;
    var cw = cwById(id);
    current = id;
    $$('.cw__swatch').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cw') === id)); });
    $$('.cw__tint').forEach(function (t) { t.classList.toggle('is-active', t.getAttribute('data-tint') === id); });
    updateBuy();

    // Recolour part by part, 40ms apart, bottom of the shoe first.
    var parts = $$('[data-part]', cwSvg).reverse();
    parts.forEach(function (g, i) {
      setTimeout(function () { Art.applyColors(g, cw.colors); }, RM ? 0 : i * 40);
      if (gsap && !RM) gsap.fromTo(g, { y: -8 }, { y: 0, duration: 0.4, delay: i * 0.04, ease: 'back.out(1.6)', overwrite: true });
    });
    setTimeout(function () { Art.applyColors(cwSvg, cw.colors); }, RM ? 0 : parts.length * 40);

    // Outlined name behind the sneaker swaps with a vertical slide.
    var old = ghost.querySelector('.cw__ghost-word:last-child');
    var word = doc.createElement('span');
    word.className = 'cw__ghost-word';
    word.textContent = cw.name;
    ghost.appendChild(word);
    if (gsap && !RM) {
      gsap.to(old, { yPercent: -100, opacity: 0, duration: 0.5, ease: 'power3.out', onComplete: function () { old.remove(); } });
      gsap.fromTo(word, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out' });
    } else {
      old.remove();
    }
  }
  swWrap.addEventListener('click', function (e) {
    var b = e.target.closest('.cw__swatch');
    if (b) setColorway(b.getAttribute('data-cw'));
  });
  addBtn.addEventListener('click', function () {
    if (!N.cart) return;
    if (N.cart.add({ id: SHOE, colorway: current, size: 'EU 42', qty: 1 })) {
      if (N.flyToCart) N.flyToCart(cwArt, SHOE, current);
      N.openDrawer();
    }
  });

  /* ---------- Hoodie track: progress for the native-scroll fallback ---------- */
  var hViewport = $('.hoodie__viewport');
  var hTrack = $('.hoodie__track');
  var hFill = $('.hoodie__fill');
  function nativeProgress() {
    var max = hViewport.scrollWidth - hViewport.clientWidth;
    hFill.style.transform = 'scaleX(' + (max > 0 ? hViewport.scrollLeft / max : 0) + ')';
  }
  // Pinned mode: the row isn't natively scrollable, so keys and sideways swipes scroll the page to a panel's stop.
  var hoodieST = null, hKey = { to: 0, at: 0 };
  function hLast() { return hTrack.children.length - 1; }
  function hGo(to, smooth) {
    to = Math.max(0, Math.min(hLast(), to));
    hKey = { to: to, at: Date.now() };
    // keep the stop 1px inside the pin so the first and last panels stay pinned
    var top = hoodieST.start + (hoodieST.end - hoodieST.start) * to / hLast();
    window.scrollTo({ top: Math.max(hoodieST.start + 1, Math.min(hoodieST.end - 1, top)), behavior: smooth ? 'smooth' : 'auto' });
  }
  hViewport.addEventListener('keydown', function (e) {
    if (!hoodieST) return;
    var last = hLast();
    // a quick repeat press counts from the panel we're already scrolling to, not the mid-scroll position
    var cur = Date.now() - hKey.at < 900 ? hKey.to : Math.round(hoodieST.progress * last);
    var to = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    hGo(to);
  });
  // Sideways swipe on the pinned row: the track follows the finger (pin length equals track travel, so 1px = 1px),
  // then settles on the next or previous panel. Vertical swipes stay native page scrolls.
  var sw = null;
  hViewport.addEventListener('touchstart', function (e) {
    // only while the section is pinned: earlier, a sideways swipe would yank the page down to the pin
    var y = window.scrollY;
    if (!hoodieST || y < hoodieST.start - 2 || y > hoodieST.end + 2 || e.touches.length !== 1) { sw = null; return; }
    var t = e.touches[0];
    sw = { x: t.clientX, y: t.clientY, top: window.scrollY, from: Math.round(hoodieST.progress * hLast()), axis: null, dx: 0 };
  }, { passive: true });
  hViewport.addEventListener('touchmove', function (e) {
    if (!sw || !hoodieST) return;
    var t = e.touches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y;
    if (!sw.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      sw.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (sw.axis !== 'x') return;
    if (e.cancelable) e.preventDefault();
    sw.dx = dx;
    window.scrollTo(0, Math.max(hoodieST.start + 1, Math.min(hoodieST.end - 1, sw.top - dx)));
  }, { passive: false });
  function swipeEnd() {
    if (!sw || sw.axis !== 'x' || !hoodieST) { sw = null; return; }
    var to = Math.abs(sw.dx) > 40 ? sw.from + (sw.dx < 0 ? 1 : -1) : Math.round(hoodieST.progress * hLast());
    sw = null;
    hGo(to, true);
  }
  hViewport.addEventListener('touchend', swipeEnd);
  hViewport.addEventListener('touchcancel', swipeEnd);

  /* ---------- Lookbook teaser fan targets ---------- */
  var cards = $$('.teaser__card');
  function fanned(mobile) {
    var sx = mobile ? 52 : 98;
    return [
      { xPercent: -sx, yPercent: 4, rotation: -9 },
      { xPercent: 0, yPercent: -4, rotation: 1 },
      { xPercent: sx, yPercent: 6, rotation: 8 }
    ];
  }

  /* ---------- No GSAP or reduced motion: everything static, nothing pinned ---------- */
  var preloader = $('.preloader');
  function finishPreloader() {
    try { sessionStorage.setItem('nocturn-preloaded', '1'); } catch (e) {}
    html.classList.add('no-preload');
    html.classList.remove('is-locked');
    if (preloader) preloader.remove();
  }

  if (!gsap || !ST || RM) {
    html.classList.remove('home-intro');
    finishPreloader();
    staticExplode();
    html.classList.add('hoodie-native');
    hViewport.addEventListener('scroll', nativeProgress, { passive: true });
    nativeProgress();
    fanned(window.innerWidth < 900).forEach(function (t, i) {
      cards[i].style.transform = 'translate(' + t.xPercent + '%,' + t.yPercent + '%) rotate(' + t.rotation + 'deg)';
    });
    html.classList.add('home-ready');
    return;
  }

  /* ---------- Hero intro ---------- */
  var lines = $$('.hero__line > span');
  var drop = $('.hero__shoe-drop');
  var shadow = $('.hero__shadow');
  var slaps = $$('.hero [data-slap]');
  var foot = $$('.hero__foot [data-intro]');

  gsap.set(lines, { yPercent: 110 });
  gsap.set(drop, { y: -window.innerHeight * 0.8, rotation: -8, opacity: 0 });
  gsap.set(shadow, { scale: 0.2, opacity: 0 });
  gsap.set(slaps, { opacity: 0 });
  gsap.set(foot, { y: 24, opacity: 0 });
  html.classList.remove('home-intro');

  function heroIntro() {
    var tl = gsap.timeline();
    tl.to(lines, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 })
      .to(drop, { y: 0, rotation: 0, opacity: 1, duration: 0.8, ease: 'back.out(1.6)' }, 0.15)
      .to(shadow, { scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0.45);
    slaps.forEach(function (el, i) {
      tl.fromTo(el, { scale: 1.3, rotation: '+=12', opacity: 0 },
        { scale: 1, rotation: '-=12', opacity: 1, duration: 0.45, ease: 'back.out(1.6)', immediateRender: false }, 0.65 + i * 0.14);
    });
    tl.to(foot, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, 0.8);
    return tl;
  }

  /* ---------- A. Preloader (first visit per session) ---------- */
  if (preloader && !html.classList.contains('no-preload')) {
    html.classList.add('is-locked');
    var counts = $$('.preloader__count', preloader);
    var texts = $$('.preloader__text', preloader);
    var TEXT = 'NOCTURN / Drop 07';
    var c = { v: 0, t: 0 };
    gsap.timeline({ onComplete: finishPreloader })
      .to(c, {
        v: 100, duration: 1.4, ease: 'steps(25)',
        onUpdate: function () { var s = ('00' + Math.round(c.v)).slice(-3); counts.forEach(function (el) { el.textContent = s; }); }
      }, 0)
      .to(c, {
        t: TEXT.length, duration: 1.1, ease: 'none',
        onUpdate: function () { var s = TEXT.slice(0, Math.round(c.t)); texts.forEach(function (el) { el.textContent = s; }); }
      }, 0.15)
      .to('.preloader__half--top', { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, 1.6)
      .to('.preloader__half--bottom', { yPercent: 100, duration: 0.8, ease: 'expo.inOut' }, 1.6)
      .add(heroIntro(), 1.95);
  } else {
    finishPreloader();
    heroIntro();
  }

  /* ---------- Mouse parallax: sneaker and type drift in opposite directions ---------- */
  if (N.finePointer) {
    var shoeX = gsap.quickTo('.hero__shoe', 'x', { duration: 0.6, ease: 'power3.out' });
    var shoeY = gsap.quickTo('.hero__shoe', 'y', { duration: 0.6, ease: 'power3.out' });
    var typeX = gsap.quickTo('.hero__title', 'x', { duration: 0.8, ease: 'power3.out' });
    var typeY = gsap.quickTo('.hero__title', 'y', { duration: 0.8, ease: 'power3.out' });
    var hero = $('.hero');
    hero.addEventListener('mousemove', function (e) {
      var nx = e.clientX / window.innerWidth - 0.5;
      var ny = e.clientY / window.innerHeight - 0.5;
      shoeX(nx * 24); shoeY(ny * 16);
      typeX(nx * -14); typeY(ny * -8);
    });
    hero.addEventListener('mouseleave', function () { shoeX(0); shoeY(0); typeX(0); typeY(0); });
  }

  /* ---------- D. Exploded sneaker, F. hoodie track, G. teaser fan ---------- */
  var mm = gsap.matchMedia();
  mm.add({
    desktop: '(min-width: 900px)', mobile: '(max-width: 899px)',
    touch: 'not all and (hover: hover) and (pointer: fine)'
  }, function (ctx) {
    var mobile = ctx.conditions.mobile;
    var k = mobile ? 0.6 : 1;

    // D. explode: separate, label, hold, snap back, spec strip
    gsap.set(PARTS.map(function (p) { return p.line; }), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(PARTS.map(function (p) { return p.dot; }), { opacity: 0 });
    gsap.set(PARTS.map(function (p) { return p.callout; }), { opacity: 0, x: function (i) { return PARTS[i].side === 'l' ? 12 : -12; } });
    gsap.set(PARTS.map(function (p) { return p.item; }), { opacity: 0.25 });
    gsap.set('.explode__specs > div', { opacity: 0, y: 24 });
    gsap.set(PARTS.map(function (p) { return p.el; }), { transformOrigin: '50% 50%' });

    var ex = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: '#explode', start: 'top top', end: '+=300%', pin: true, scrub: 1, invalidateOnRefresh: true }
    });
    PARTS.forEach(function (p, i) {
      if (!p.el) return;
      ex.to(p.el, { x: p.x * k, y: p.y * k, rotation: p.r, duration: 1 }, i * 0.06);
      if (p.part === 'insole') ex.to(p.el, { opacity: 1, duration: 0.4 }, 0.1);
      ex.to(p.item, { opacity: 1, duration: 0.3 }, 0.3 + i * 0.1);
    });
    if (!mobile) {
      PARTS.forEach(function (p, i) {
        ex.to(p.dot, { opacity: 1, duration: 0.1 }, 1.1 + i * 0.07)
          .to(p.line, { strokeDashoffset: 0, duration: 0.35 }, 1.1 + i * 0.07)
          .to(p.callout, { opacity: 1, x: 0, duration: 0.3 }, 1.3 + i * 0.07);
      });
    }
    ex.to({}, { duration: 0.6 }, '>'); // hold the exploded view for a beat
    var back = ex.duration();
    if (!mobile) {
      ex.to(PARTS.map(function (p) { return p.callout; }), { opacity: 0, duration: 0.3 }, back)
        .to(PARTS.map(function (p) { return p.line; }), { strokeDashoffset: 1, duration: 0.3 }, back)
        .to(PARTS.map(function (p) { return p.dot; }), { opacity: 0, duration: 0.2 }, back);
    }
    PARTS.forEach(function (p) {
      if (!p.el) return;
      ex.to(p.el, { x: 0, y: 0, rotation: 0, duration: 0.8, ease: 'back.out(1.6)' }, back + 0.25);
    });
    ex.to('#ex-insole', { opacity: 0, duration: 0.3 }, back + 0.35)
      .to('.explode__specs > div', { opacity: 1, y: 0, duration: 0.4, stagger: 0.08 }, back + 0.9)
      .to({}, { duration: 0.3 });

    // F. hoodie: the section pins and vertical scroll drives the horizontal track.
    // On touch a sideways swipe drives it too (handlers above), and scrolling settles on a panel.
    var dist = function () { return Math.max(0, hTrack.scrollWidth - hViewport.clientWidth); };
    hoodieST = gsap.timeline({
      scrollTrigger: {
        trigger: '#hoodie', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true,
        // nearest panel, no direction or momentum: entering from above lands on panel 1, a swipe's own settle isn't pushed one further
        snap: ctx.conditions.touch ? { snapTo: 1 / hLast(), directional: false, inertia: false, duration: { min: 0.2, max: 0.5 }, delay: 0.1, ease: 'power1.inOut' } : false
      }
    })
      .to(hTrack, { x: function () { return -dist(); }, ease: 'none' }, 0)
      .fromTo(hFill, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
      .scrollTrigger;

    // G. teaser cards fan out as the section scrolls in
    var fan = fanned(mobile);
    gsap.fromTo(cards,
      { xPercent: 0, yPercent: function (i) { return i * 2; }, rotation: function (i) { return [-3, 2, 5][i]; } },
      {
        xPercent: function (i) { return fan[i].xPercent; },
        yPercent: function (i) { return fan[i].yPercent; },
        rotation: function (i) { return fan[i].rotation; },
        ease: 'power3.out',
        scrollTrigger: { trigger: '.teaser__stage', start: 'top 85%', end: 'center 55%', scrub: 1 }
      });

    // gsap reverts its own tweens and pins
    return function () { hoodieST = null; };
  });

  // Pinned sections measure text: re-measure once the web fonts land.
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ST.refresh(); });
  html.classList.add('home-ready');
})();
