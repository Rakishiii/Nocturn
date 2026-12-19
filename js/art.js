/* NOCTURN product art: every function returns inline SVG markup.
   Colours live in CSS custom properties on the root (--c-upper, --c-body ...),
   so a colorway switch only changes variables. Animation code should target
   the wrapper element and [data-part] groups only, never inner paths, so the
   SVG can later be swapped for a transparent PNG. */
(function () {
  var SH = 'rgba(28,28,26,.18)';   // shadow overlay (light from top-left)
  var SH2 = 'rgba(28,28,26,.32)';  // deep shadow
  var HL = 'rgba(255,255,255,.28)'; // highlight edge
  var LN = 'rgba(28,28,26,.45)';   // seams and stitching
  var DISPLAY = "font-family:Archivo,'Arial Black',sans-serif;font-weight:900;font-variation-settings:'wdth' 125";
  var OUT = ' stroke="rgba(28,28,26,.55)" stroke-width="2" stroke-linejoin="round"'; // outline keeps chalk pieces visible on chalk cards
  var MONO = "font-family:'JetBrains Mono',ui-monospace,monospace";

  var VIEWS = {
    'nx-07-runner': ['side', 'top', 'sole'],
    'night-shift-hoodie': ['front', 'back', 'detail'],
    'shift-tee': ['front', 'back'],
    'cargo-pant-07': ['front', 'back'],
    'coach-jacket-06': ['front', 'back'],
    'night-cap': ['front'],
    'crew-socks': ['front'],
    'utility-tote': ['front']
  };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }
  function vars(colors) {
    return Object.keys(colors).map(function (k) { return '--c-' + k + ':' + colors[k]; }).join(';');
  }
  function c(name) { return 'var(--c-' + name + ')'; }
  function p(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function line(d, stroke, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (w || 1.5) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  }
  function stitch(d, stroke) { return line(d, stroke || LN, 1.2, ' stroke-dasharray="3 3"'); }
  function group(part, inner, prefix, style) {
    return '<g data-part="' + part + '"' + (prefix ? ' id="' + prefix + '-' + part + '"' : '') +
      ' style="transform-box:fill-box;transform-origin:center' + (style ? ';' + style : '') + '">' + inner + '</g>';
  }

  /* ---------- NX-07 Runner ---------- */
  var UPPER = 'M62 200 L54 156 Q48 112 64 94 Q84 80 106 92 Q138 114 178 116 Q202 116 218 106 L236 96 Q296 118 352 146 Q420 176 500 182 Q552 186 566 204 L562 212 L64 208 Z';

  function sneakerSide(o) {
    var px = o.idPrefix;
    var treads = '';
    for (var x = 70; x < 552; x += 20) treads += '<rect x="' + x + '" y="252" width="9" height="7" fill="' + SH2 + '"/>';

    var outsole = group('outsole',
      p('M50 232 L552 236 Q576 238 576 250 Q574 260 556 260 L64 260 Q46 258 44 246 Q44 234 50 232 Z', c('sole')) +
      p('M50 232 L552 236 Q576 238 576 250 Q574 260 556 260 L64 260 Q46 258 44 246 Q44 234 50 232 Z', 'rgba(28,28,26,.42)') +
      treads +
      line('M52 236 L552 240', HL, 1.5), px);

    var midsole = group('midsole',
      p('M48 186 Q42 212 50 236 L554 238 Q576 234 572 216 Q566 204 540 204 L320 206 Q170 204 48 186 Z', c('sole'), OUT) +
      p('M50 222 Q48 230 50 236 L554 238 Q570 236 572 226 Q400 232 50 222 Z', SH) +
      line('M64 218 Q124 206 184 218 T304 218 T424 220 T546 222', 'rgba(28,28,26,.3)', 2) +
      line('M50 190 Q170 208 320 209 L540 207', HL, 2) +
      p('M80 200 L150 205 L150 214 L80 210 Z', c('tag'), ' opacity=".9"'), px);

    var insole = group('insole',
      p('M76 190 Q60 182 80 176 Q300 186 520 192 Q548 196 538 204 Q300 202 80 198 Z', c('sole')) +
      p('M80 194 Q300 200 536 202 L538 204 Q300 202 80 198 Z', SH2) +
      line('M84 180 Q300 190 516 195', HL, 1.5) +
      '<text x="250" y="196" style="' + MONO + ';font-size:7px" fill="rgba(28,28,26,.6)">NOCTURN / RECYCLED</text>',
      px, o.showInsole ? '' : 'opacity:0');

    var tongue = group('tongue',
      p('M204 112 Q194 78 210 62 Q230 50 252 64 Q262 84 252 108 Z', c('upper')) +
      p('M238 58 Q262 70 252 108 L238 110 Q248 84 238 58 Z', SH) +
      line('M210 64 Q228 52 248 62', HL, 2) +
      '<g transform="rotate(-10 226 72)"><rect x="212" y="66" width="30" height="13" fill="' + c('tag') + '"/>' +
      '<text x="227" y="75.5" text-anchor="middle" style="' + MONO + ';font-size:7px;font-weight:700" fill="#1c1c1a">07</text></g>' +
      /* heel pull tab */
      p('M50 118 L46 66 Q46 58 54 58 L68 58 Q76 58 76 66 L74 110 Z', c('tag')) +
      p('M68 58 Q76 58 76 66 L74 110 L66 112 Z', SH) +
      '<text transform="translate(64 96) rotate(-90)" style="' + MONO + ';font-size:6.5px;font-weight:700;letter-spacing:.5px" fill="#1c1c1a">NOCTURN</text>',
      px);

    var upper = group('upper',
      p(UPPER, c('upper'), OUT) +
      /* mesh texture */
      line('M260 128 Q340 160 420 176', 'rgba(28,28,26,.14)', 1, ' stroke-dasharray="1.5 4"') +
      line('M250 140 Q330 172 420 186', 'rgba(28,28,26,.14)', 1, ' stroke-dasharray="1.5 4"') +
      line('M246 156 Q330 184 420 196', 'rgba(28,28,26,.14)', 1, ' stroke-dasharray="1.5 4"') +
      line('M120 140 Q160 150 200 150', 'rgba(28,28,26,.14)', 1, ' stroke-dasharray="1.5 4"') +
      /* shadow along the bottom and under the collar */
      p('M64 208 L562 212 L566 204 Q556 192 530 188 Q420 198 300 198 Q170 196 58 186 Z', SH) +
      p('M106 92 Q138 114 178 116 Q202 116 218 106 L222 118 Q200 128 176 128 Q136 126 106 104 Z', SH) +
      /* collar lining */
      p('M66 94 Q84 82 106 92 Q138 114 178 116 Q202 116 218 106 L218 112 Q200 122 178 122 Q136 120 104 98 Q86 88 68 100 Z', 'rgba(28,28,26,.55)') +
      line('M58 150 Q52 112 66 96', HL, 2.5) +
      line('M300 124 Q400 170 510 182', HL, 2), px);

    var overlays = group('overlays',
      /* toe cap */
      p('M466 180 Q530 180 560 196 Q568 202 566 206 L562 212 L470 210 Q448 196 466 180 Z', c('overlays')) +
      p('M470 210 L562 212 L566 206 Q520 204 468 202 Z', SH) +
      line('M468 182 Q530 182 558 196', HL, 1.5) +
      stitch('M474 186 Q530 186 552 198') +
      /* eyelet stay */
      p('M220 104 L238 94 Q300 118 384 156 L376 172 Q300 140 228 120 Z', c('overlays')) +
      stitch('M232 112 Q300 134 378 164') +
      /* side panel with the N mark */
      p('M170 206 Q180 160 238 128 Q262 122 280 130 L346 164 Q318 176 310 206 Z', c('overlays')) +
      p('M310 206 Q318 176 346 164 L352 168 Q328 182 322 206 Z', SH) +
      stitch('M180 200 Q188 166 238 136 Q260 130 278 138 L334 166') +
      line('M178 204 Q184 162 236 130', HL, 1.5) +
      /* stencil N: three slanted bars with stencil gaps, not a swoosh */
      p('M214 188 L223 154 L233 154 L224 188 Z M236 154 L246 154 L254 188 L244 188 Z M257 188 L266 154 L276 154 L267 188 Z', c('sole')) +
      p('M214 188 L216 181 L226 181 L224 188 Z M244 188 L242 181 L252 181 L254 188 Z M257 188 L259 181 L269 181 L267 188 Z', 'rgba(28,28,26,.12)') +
      /* heel counter */
      p('M62 200 L54 156 Q50 120 62 100 Q92 118 104 158 Q110 186 128 206 L64 208 Z', c('overlays')) +
      p('M104 158 Q110 186 128 206 L114 206 Q98 186 94 160 Q88 132 72 112 Q92 124 104 158 Z', SH) +
      stitch('M68 110 Q90 128 96 162 Q102 188 116 202') +
      line('M58 154 Q54 122 62 104', HL, 1.5), px);

    var eyelets = [[240, 104], [270, 116], [300, 128], [330, 141], [360, 154]];
    var laceD = 'M232 92';
    eyelets.forEach(function (e, i) {
      laceD += ' L' + (e[0] + (i % 2 ? 10 : -6)) + ' ' + (e[1] + (i % 2 ? -12 : 2));
      laceD += ' L' + (e[0] + 2) + ' ' + (e[1] + 6);
    });
    var eyeletDots = eyelets.map(function (e) {
      return '<circle cx="' + (e[0] + 2) + '" cy="' + (e[1] + 6) + '" r="4" fill="' + c('sole') + '" stroke="rgba(28,28,26,.6)" stroke-width="1.5"/>';
    }).join('');
    var laces = group('laces',
      eyeletDots +
      line(laceD, c('laces'), 4.5) +
      line(laceD, HL, 1.2) +
      /* bow loops */
      line('M232 92 Q214 70 226 62 Q238 60 236 88', c('laces'), 4) +
      line('M234 92 Q254 72 262 82 Q262 94 238 94', c('laces'), 4) +
      line('M234 94 Q230 104 224 108', c('laces'), 4), px);

    // Draw order: tongue sits behind the upper; laces sit on top.
    return { viewBox: '0 0 600 300', body: outsole + midsole + insole + tongue + upper + overlays + laces };
  }

  function sneakerTop() {
    var sole = 'M56 150 Q56 98 112 94 L420 90 Q524 88 562 128 Q580 150 562 172 Q524 212 420 210 L112 206 Q56 202 56 150 Z';
    var upper = 'M74 150 Q74 110 118 108 L420 104 Q512 104 546 134 Q558 150 546 166 Q512 196 420 196 L118 192 Q74 190 74 150 Z';
    // Straight-bar lacing: one flat lace across each eyelet pair, bow at the collar end.
    var bars = '', holes = '', x;
    for (x = 226; x <= 346; x += 20) {
      bars += line('M' + x + ' 127 L' + x + ' 173', c('laces'), 5) + line('M' + (x - 1.5) + ' 128 L' + (x - 1.5) + ' 172', HL, 1);
      holes += '<circle cx="' + x + '" cy="126" r="3.4" fill="' + c('sole') + '" stroke="' + LN + '"/><circle cx="' + x + '" cy="174" r="3.4" fill="' + c('sole') + '" stroke="' + LN + '"/>';
    }
    bars += line('M226 150 Q204 128 196 138 Q194 150 226 150', c('laces'), 4) +
      line('M226 150 Q204 172 196 162 Q194 150 226 150', c('laces'), 4) +
      line('M224 152 Q214 170 204 186', c('laces'), 4) + line('M226 152 Q222 172 218 190', c('laces'), 4);
    var body =
      p(sole, c('sole'), OUT) + p('M56 150 Q56 202 112 206 L420 210 Q524 212 562 172 Q580 150 572 150 Q520 196 420 200 L112 198 Q64 196 56 150 Z', SH) +
      group('upper', p(upper, c('upper')) + p('M74 150 Q74 190 118 192 L420 196 Q512 196 546 166 Q558 150 552 150 Q500 184 420 182 L118 178 Q84 176 74 150 Z', SH) + line('M118 108 L420 104 Q500 104 540 128', HL, 2)) +
      group('overlays',
        p('M470 112 Q528 116 548 138 Q560 150 548 162 Q528 184 470 188 Q490 150 470 112 Z', c('overlays')) +
        p('M74 150 Q74 110 118 108 L150 108 Q128 150 150 192 L118 192 Q74 190 74 150 Z', c('overlays')) +
        stitch('M478 120 Q526 124 542 144') + stitch('M144 114 Q126 150 144 186')) +
      '<ellipse cx="150" cy="150" rx="46" ry="30" fill="rgba(28,28,26,.6)"/>' +
      p('M132 132 Q170 128 182 150 Q170 172 132 168 Q116 150 132 132 Z', c('sole'), ' opacity=".7"') +
      group('tongue', p('M188 124 L364 128 Q380 150 364 172 L188 176 Q178 150 188 124 Z', c('upper')) + p('M188 166 L364 164 Q372 168 364 172 L188 176 Z', SH) + '<rect x="192" y="142" width="22" height="16" fill="' + c('tag') + '"/>') +
      group('laces', holes + bars);
    return { viewBox: '0 0 600 300', body: body };
  }

  function sneakerSole() {
    var outline = 'M56 150 Q56 98 112 94 L420 90 Q524 88 562 128 Q580 150 562 172 Q524 212 420 210 L112 206 Q56 202 56 150 Z';
    var lugs = '';
    for (var x = 250; x <= 500; x += 22) {
      for (var y = 112; y <= 180; y += 17) {
        var dx = (y - 146) * (y - 146) / 30;
        if (x + dx > 528 || x - dx < 240) continue;
        lugs += '<path d="M' + x + ' ' + y + ' l8 6 l-8 6 l-6 0 l8 -6 l-8 -6 Z" fill="' + SH2 + '"/>';
      }
    }
    for (x = 96; x <= 200; x += 20) lugs += '<rect x="' + x + '" y="120" width="10" height="60" rx="2" fill="' + SH2 + '"/>';
    var body =
      group('outsole',
        p(outline, c('sole')) + p(outline, 'rgba(28,28,26,.4)') +
        p('M70 150 Q70 112 114 108 L420 104 Q512 104 546 134 Q558 150 546 166 Q512 196 420 196 L114 192 Q70 188 70 150 Z', c('sole'), ' opacity=".35"') +
        lugs +
        p('M212 118 L236 118 L236 182 L212 182 Z', c('overlays')) +
        '<circle cx="150" cy="150" r="10" fill="' + c('tag') + '"/>' +
        '<text x="225" y="154" text-anchor="middle" transform="rotate(-90 225 150)" style="' + MONO + ';font-size:9px;font-weight:700" fill="' + c('sole') + '">NX-07</text>' +
        line('M112 96 L420 92 Q520 90 556 126', HL, 2));
    return { viewBox: '0 0 600 300', body: body };
  }

  /* ---------- Apparel ---------- */
  var HOODIE = 'M146 78 L254 78 Q286 86 304 104 Q332 132 344 202 L364 312 L320 322 L302 222 L302 344 L98 344 L98 222 L80 322 L36 312 L56 202 Q68 132 96 104 Q114 86 146 78 Z';

  function hoodieBase() {
    return p(HOODIE, c('body'), OUT) +
      p('M260 108 Q290 116 300 140 L302 344 L266 344 Q280 230 260 108 Z', SH) +
      p('M320 322 L364 312 L346 210 Q336 160 318 130 Q330 220 320 322 Z', SH) +
      line('M40 300 L58 204 Q70 134 98 106 Q116 88 146 80', HL, 2.5) +
      stitch('M112 98 Q104 160 98 222') + stitch('M288 98 Q296 160 302 222') +
      /* cuffs */
      p('M36 312 L80 322 L76 346 L32 336 Z', c('trim')) + p('M364 312 L320 322 L324 346 L368 336 Z', c('trim')) +
      line('M44 316 L40 338 M54 318 L50 340 M64 320 L60 342 M356 316 L360 338 M346 318 L350 340 M336 320 L340 342', 'rgba(255,255,255,.14)', 1.2) +
      /* hem rib */
      p('M98 344 L302 344 L302 370 L98 370 Z', c('trim')) +
      line('M110 348 L110 366 M126 348 L126 366 M142 348 L142 366 M158 348 L158 366 M174 348 L174 366 M190 348 L190 366 M206 348 L206 366 M222 348 L222 366 M238 348 L238 366 M254 348 L254 366 M270 348 L270 366 M286 348 L286 366', 'rgba(255,255,255,.14)', 1.2);
  }

  function hoodieFront() {
    return { viewBox: '0 0 400 400', body: group('body',
      hoodieBase() +
      /* kangaroo pocket */
      p('M138 252 L262 252 L282 334 L118 334 Z', c('body')) +
      p('M138 252 L262 252 L282 334 L118 334 Z', SH) +
      line('M138 252 L118 334 M262 252 L282 334', 'rgba(28,28,26,.5)', 2) +
      stitch('M142 258 L258 258') +
      /* hood */
      p('M146 84 Q138 26 200 22 Q262 26 254 84 Q234 108 200 110 Q166 108 146 84 Z', c('body'), OUT) +
      p('M224 28 Q262 34 254 84 Q240 100 226 104 Q248 60 224 28 Z', SH) +
      p('M162 82 Q164 42 200 40 Q236 42 238 82 Q222 98 200 99 Q178 98 162 82 Z', c('trim')) +
      p('M170 80 Q172 52 200 50 Q228 52 230 80 Q216 90 200 91 Q184 90 170 80 Z', 'rgba(28,28,26,.45)') +
      line('M148 80 Q140 32 196 24', HL, 2) +
      /* drawstrings */
      line('M184 100 Q180 140 186 178', c('print'), 4) + line('M216 100 Q222 140 214 178', c('print'), 4) +
      '<rect x="182" y="176" width="8" height="14" rx="2" fill="' + c('trim') + '"/><rect x="210" y="176" width="8" height="14" rx="2" fill="' + c('trim') + '"/>' +
      /* chest logo */
      '<text x="250" y="150" text-anchor="middle" style="' + DISPLAY + ';font-size:9px" fill="' + c('print') + '">NOCTURN</text>'
    ) };
  }

  function hoodieBack() {
    return { viewBox: '0 0 400 400', body: group('body',
      hoodieBase() +
      p('M140 90 Q136 20 200 16 Q264 20 260 90 Q232 112 200 112 Q168 112 140 90 Z', c('body'), OUT) +
      p('M226 22 Q264 30 260 90 Q246 104 228 110 Q250 60 226 22 Z', SH) +
      stitch('M200 18 L200 110') +
      line('M142 86 Q136 28 194 18', HL, 2) +
      /* puff print: offset shadow layer fakes the raised ink */
      '<g style="' + DISPLAY + '" text-anchor="middle">' +
      '<text x="201.5" y="185.5" font-size="34" fill="rgba(28,28,26,.35)">NIGHT</text>' +
      '<text x="200" y="184" font-size="34" fill="' + c('print') + '">NIGHT</text>' +
      '<text x="201.5" y="219.5" font-size="34" fill="rgba(28,28,26,.35)">SHIFT</text>' +
      '<text x="200" y="218" font-size="34" fill="' + c('print') + '">SHIFT</text>' +
      '<text x="201.5" y="291.5" font-size="64" fill="rgba(28,28,26,.35)">07</text>' +
      '<text x="200" y="290" font-size="64" fill="' + c('print') + '">07</text></g>' +
      '<text x="200" y="312" text-anchor="middle" style="' + MONO + ';font-size:8px" fill="' + c('print') + '">made for the hours after midnight</text>'
    ) };
  }

  function hoodieDetail() {
    var ribs = '';
    for (var x = 30; x < 380; x += 14) ribs += line('M' + x + ' 250 L' + (x - 6) + ' 380', 'rgba(28,28,26,.28)', 3) + line('M' + (x + 3) + ' 250 L' + (x - 3) + ' 380', 'rgba(255,255,255,.1)', 1.5);
    return { viewBox: '0 0 400 400', body: group('body',
      p('M0 0 L400 0 L400 256 L0 240 Z', c('body')) +
      p('M0 160 Q200 200 400 180 L400 256 L0 240 Z', SH) +
      line('M0 40 Q200 70 400 30', 'rgba(28,28,26,.12)', 14) +
      line('M0 120 Q220 150 400 110', 'rgba(28,28,26,.1)', 18) +
      line('M0 20 Q180 44 400 12', HL, 3) +
      stitch('M0 228 L400 244') + stitch('M0 236 L400 252') +
      p('M0 240 L400 256 L400 400 L0 400 Z', c('trim')) + ribs +
      p('M0 240 L400 256 L400 270 L0 254 Z', 'rgba(28,28,26,.35)') +
      /* drawstring crossing the cuff */
      line('M60 -10 Q140 120 210 200 Q262 262 300 330', c('print'), 14) +
      line('M60 -10 Q140 120 210 200 Q262 262 300 330', 'rgba(28,28,26,.25)', 14, ' stroke-dasharray="4 6"') +
      line('M56 -10 Q134 118 204 200', HL, 3) +
      '<g transform="rotate(-38 312 350)"><rect x="300" y="318" width="24" height="56" rx="4" fill="#8a8a85"/>' +
      '<rect x="300" y="318" width="8" height="56" fill="rgba(255,255,255,.35)"/>' +
      '<rect x="300" y="318" width="24" height="6" fill="rgba(28,28,26,.4)"/></g>' +
      '<g transform="rotate(4 330 90)"><rect x="276" y="72" width="108" height="30" rx="6" fill="#f4d02a"/>' +
      '<text x="330" y="91" text-anchor="middle" style="' + MONO + ';font-size:10px" fill="#1c1c1a">480gsm</text></g>'
    ) };
  }

  var TEE = 'M146 66 Q200 90 254 66 L306 82 L366 150 L330 194 L300 166 L300 356 L100 356 L100 166 L70 194 L34 150 L94 82 Z';
  function teeBase() {
    return p(TEE, c('body'), OUT) +
      // narrow side shadow plus a hem shadow, so light tees don't get a grey band
      p('M288 118 Q298 140 300 166 L300 356 L288 356 Q294 240 288 118 Z', SH) +
      p('M100 340 L300 340 L300 356 L100 356 Z', SH) +
      p('M330 194 L366 150 L352 136 L318 178 Z', SH) +
      line('M38 148 L96 84 L146 68', HL, 2.5) +
      stitch('M100 166 L100 356') + stitch('M300 166 L300 356') +
      stitch('M94 82 Q106 130 100 166') + stitch('M306 82 Q294 130 300 166') +
      stitch('M44 160 L78 186') + stitch('M356 160 L322 186') +
      stitch('M100 346 L300 346');
  }
  function teeFront() {
    return { viewBox: '0 0 400 400', body: group('body',
      teeBase() +
      line('M146 66 Q200 98 254 66', c('trim'), 9) +
      line('M150 72 Q200 100 250 72', 'rgba(28,28,26,.25)', 1.5) +
      '<text x="250" y="132" text-anchor="middle" style="' + DISPLAY + ';font-size:9px" fill="' + c('print') + '">NOCTURN</text>'
    ) };
  }
  function teeBack() {
    return { viewBox: '0 0 400 400', body: group('body',
      teeBase() +
      line('M146 66 Q200 78 254 66', c('trim'), 9) +
      '<text x="200" y="118" text-anchor="middle" style="' + DISPLAY + ';font-size:16px" fill="' + c('print') + '">NOCTURN</text>' +
      '<text x="200" y="136" text-anchor="middle" style="' + MONO + ';font-size:8px" fill="' + c('print') + '">Drop 07 / Night Shift</text>'
    ) };
  }

  var PANT = 'M118 40 L282 40 L286 70 L304 372 L214 372 L200 138 L186 372 L96 372 L114 70 Z';
  function pantBase() {
    return p(PANT, c('body'), OUT) +
      p('M250 70 L286 70 L304 372 L272 372 Q276 200 250 70 Z', SH) +
      p('M200 138 L214 372 L204 372 Z', SH2) +
      line('M114 72 L96 368', HL, 2.5) +
      /* waistband + loops */
      p('M118 40 L282 40 L284 62 L116 62 Z', c('trim')) +
      p('M138 36 h8 v30 h-8 Z M196 36 h8 v30 h-8 Z M254 36 h8 v30 h-8 Z', c('body')) +
      /* articulated knees */
      stitch('M110 242 Q140 252 186 244') + stitch('M110 256 Q140 266 188 258') +
      stitch('M214 244 Q260 252 292 242') + stitch('M214 258 Q260 266 294 256') +
      /* drawcord hems */
      p('M96 358 L186 358 L186 372 L96 372 Z', c('trim')) + p('M214 358 L304 358 L304 372 L214 372 Z', c('trim')) +
      line('M150 372 Q154 386 146 392 M250 372 Q246 386 254 392', c('print'), 2.5);
  }
  function pantFront() {
    return { viewBox: '0 0 400 400', body: group('body',
      pantBase() +
      stitch('M200 62 L200 136') + stitch('M206 62 Q208 110 200 136') +
      line('M124 64 Q140 100 168 104 M276 64 Q260 100 232 104', LN, 1.5) +
      /* bellows cargo pockets */
      p('M104 168 L150 168 L148 232 L102 232 Z', c('body')) + p('M104 168 L150 168 L148 232 L102 232 Z', SH) +
      p('M102 160 L152 160 L152 180 L102 180 Z', c('body')) + stitch('M106 176 L148 176') +
      p('M250 168 L296 168 L298 232 L252 232 Z', c('body')) + p('M250 168 L296 168 L298 232 L252 232 Z', SH) +
      p('M248 160 L298 160 L298 180 L248 180 Z', c('body')) + stitch('M252 176 L294 176') +
      '<rect x="270" y="178" width="8" height="16" fill="' + c('print') + '"/>' +
      '<text x="128" y="54.5" text-anchor="middle" style="' + MONO + ';font-size:7px" fill="' + c('print') + '">07</text>'
    ) };
  }
  function pantBack() {
    return { viewBox: '0 0 400 400', body: group('body',
      pantBase() +
      line('M116 90 Q200 110 284 90', LN, 1.5) + stitch('M200 62 L200 136') +
      p('M132 104 L182 108 L180 160 L134 156 Z', SH) + p('M130 100 L184 104 L184 120 L130 116 Z', c('body')) +
      p('M218 108 L268 104 L266 156 L220 160 Z', SH) + p('M216 104 L270 100 L270 116 L216 120 Z', c('body')) +
      '<rect x="252" y="44" width="22" height="12" fill="#f4d02a"/>' +
      '<text x="263" y="53" text-anchor="middle" style="' + MONO + ';font-size:6px" fill="#1c1c1a">CP-07</text>'
    ) };
  }

  var JACKET = 'M150 66 L250 66 Q286 76 306 98 Q330 128 342 200 L366 318 L322 328 L302 222 L302 352 L98 352 L98 222 L78 328 L34 318 L58 200 Q70 128 94 98 Q114 76 150 66 Z';
  function jacketBase() {
    return p(JACKET, c('body'), OUT) +
      p('M262 98 Q292 112 302 150 L302 352 L268 352 Q282 220 262 98 Z', SH) +
      p('M322 328 L366 318 L348 214 Q338 160 320 126 Q332 220 322 328 Z', SH) +
      line('M38 306 L60 204 Q72 132 96 100 Q116 78 150 68', HL, 2.5) +
      stitch('M110 92 Q104 160 98 222') + stitch('M290 92 Q296 160 302 222') +
      p('M34 318 L78 328 L76 342 L32 332 Z', c('trim')) + p('M366 318 L322 328 L324 342 L368 332 Z', c('trim')) +
      p('M98 340 L302 340 L302 354 L98 354 Z', c('trim')) +
      line('M150 354 Q146 370 154 378 M250 354 Q254 370 246 378', c('print'), 2.5);
  }
  function jacketFront() {
    var snaps = '';
    for (var y = 104; y <= 320; y += 54) snaps += '<circle cx="206" cy="' + y + '" r="5" fill="#8a8a85" stroke="rgba(28,28,26,.6)"/>';
    return { viewBox: '0 0 400 400', body: group('body',
      jacketBase() +
      /* collar */
      p('M150 66 L200 110 L250 66 L262 74 L210 128 L200 116 L190 128 L138 74 Z', c('trim')) +
      p('M200 110 L210 128 L200 116 Z', SH2) +
      line('M200 116 L200 340', 'rgba(28,28,26,.55)', 2) + line('M212 128 L212 340', 'rgba(28,28,26,.25)', 1.2) +
      snaps +
      line('M118 240 L166 234', LN, 3) + line('M282 240 L234 234', LN, 3) +
      '<text x="256" y="150" text-anchor="middle" style="' + DISPLAY + ';font-size:8px" fill="' + c('print') + '">NOCTURN</text>'
    ) };
  }
  var uid = 0;
  function jacketBack() {
    var arc = 'nocturn-arc-' + (++uid); // unique: several jackets can share a page
    return { viewBox: '0 0 400 400', body: group('body',
      jacketBase() +
      p('M140 66 Q200 84 260 66 L262 80 Q200 98 138 80 Z', c('trim')) +
      stitch('M102 118 Q200 132 298 118') +
      '<path id="' + arc + '" d="M118 206 Q200 150 282 206" fill="none"/>' +
      '<text style="' + DISPLAY + ';font-size:26px" fill="' + c('print') + '" text-anchor="middle"><textPath href="#' + arc + '" startOffset="50%">NOCTURN</textPath></text>' +
      '<text x="200" y="262" text-anchor="middle" style="' + DISPLAY + ';font-size:46px" fill="' + c('print') + '">06</text>' +
      '<text x="200" y="284" text-anchor="middle" style="' + MONO + ';font-size:8px" fill="' + c('print') + '">coach division</text>'
    ) };
  }

  function capFront() {
    return { viewBox: '0 0 400 400', body: group('body',
      /* crown */
      p('M84 248 Q80 112 200 98 Q320 112 316 248 Z', c('body'), OUT) +
      p('M240 108 Q318 128 316 248 L272 248 Q280 160 240 108 Z', SH) +
      line('M90 230 Q88 132 190 102', HL, 3) +
      stitch('M200 100 L200 246') + stitch('M200 100 Q140 140 132 246') + stitch('M200 100 Q260 140 268 246') +
      /* eyelets */
      '<circle cx="152" cy="150" r="3" fill="' + c('trim') + '"/><circle cx="248" cy="150" r="3" fill="' + c('trim') + '"/>' +
      '<ellipse cx="200" cy="100" rx="11" ry="5" fill="' + c('trim') + '"/>' +
      /* embroidered 07 */
      '<text x="200" y="210" text-anchor="middle" style="' + DISPLAY + ';font-size:44px" fill="' + c('print') + '">07</text>' +
      '<text x="200" y="210" text-anchor="middle" style="' + DISPLAY + ';font-size:44px" fill="none" stroke="rgba(28,28,26,.25)" stroke-width="1" stroke-dasharray="2 2">07</text>' +
      /* sweatband edge + brim */
      p('M84 244 Q200 232 316 244 L318 256 Q200 246 82 256 Z', c('trim')) +
      p('M64 260 Q200 238 336 260 Q350 300 286 318 Q200 334 114 318 Q50 300 64 260 Z', c('body'), OUT) +
      p('M64 260 Q200 238 336 260 Q350 300 286 318 Q200 334 114 318 Q50 300 64 260 Z', SH) +
      p('M114 318 Q200 334 286 318 Q340 302 342 278 Q330 310 200 318 Q90 314 64 280 Q66 304 114 318 Z', SH2) +
      stitch('M84 266 Q200 248 316 266') + stitch('M86 278 Q200 260 314 278') +
      line('M70 262 Q200 240 330 262', HL, 2)
    ) };
  }

  function sock(x, y, rot, fill, stripe) {
    var ribs = '';
    for (var i = 8; i < 60; i += 9) ribs += line('M' + i + ' 6 L' + i + ' 44', 'rgba(28,28,26,.16)', 1.5);
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      p('M0 0 L64 0 L64 170 Q64 198 92 212 L156 238 Q186 252 174 280 Q162 302 130 294 L40 266 Q0 252 0 200 Z', fill, OUT) +
      p('M48 0 L64 0 L64 170 Q64 198 92 212 L156 238 Q186 252 174 280 Q170 288 162 292 Q166 258 110 242 Q50 220 48 170 Z', SH) +
      line('M4 4 L4 196 Q6 240 40 260', HL, 2.5) +
      p('M0 0 L64 0 L64 48 L0 48 Z', 'rgba(255,255,255,.06)') + ribs +
      p('M0 56 L64 56 L64 66 L0 66 Z', stripe) +
      /* heel and toe reinforcement */
      p('M0 200 Q0 252 40 266 L52 270 Q20 240 24 200 Z', stripe, ' opacity=".9"') +
      p('M150 236 Q186 252 174 280 Q162 302 130 294 Q160 270 150 236 Z', stripe) +
      '<text x="32" y="38" text-anchor="middle" style="' + MONO + ';font-size:10px;font-weight:700" fill="' + stripe + '">07</text>' +
      '</g>';
  }
  function socksFront() {
    return { viewBox: '0 0 400 400', body: group('body',
      sock(60, 50, -8, c('body'), c('print')) +
      sock(140, 40, 0, c('trim'), c('body')) +
      sock(216, 52, 8, c('print'), c('trim'))
    ) };
  }

  function toteFront() {
    return { viewBox: '0 0 400 400', body: group('body',
      /* straps behind */
      line('M140 150 Q140 40 200 40 Q260 40 260 150', c('trim'), 16) +
      line('M140 150 Q140 40 200 40 Q260 40 260 150', HL, 2, ' stroke-dasharray="4 4"') +
      p('M84 150 L316 150 L330 372 L70 372 Z', c('body'), OUT) +
      p('M270 150 L316 150 L330 372 L282 372 Q290 260 270 150 Z', SH) +
      p('M84 150 L316 150 L317 172 L83 172 Z', SH) +
      line('M86 152 L72 368', HL, 3) +
      stitch('M88 162 L312 162') + stitch('M76 360 L324 360') +
      /* strap anchors */
      p('M130 150 h20 v46 h-20 Z M250 150 h20 v46 h-20 Z', c('trim')) +
      line('M130 186 L150 196 M150 186 L130 196 M250 186 L270 196 M270 186 L250 196', HL, 1.5) +
      /* taped label */
      '<g transform="rotate(-4 200 270)"><path d="M120 250 l4 -3 l-2 -4 l156 0 l-3 4 l3 3 l-2 4 l3 4 l-3 4 l3 4 l-3 4 l3 3 l-156 0 l2 -3 l-4 -4 l4 -4 l-4 -4 l4 -4 Z" fill="#f4d02a"/>' +
      '<text x="200" y="266" text-anchor="middle" style="' + DISPLAY + ';font-size:16px" fill="#1c1c1a">NOCTURN</text></g>' +
      '<text x="200" y="300" text-anchor="middle" style="' + MONO + ';font-size:9px" fill="' + c('trim') + '">UT-07 / 18 L</text>' +
      '<rect x="300" y="190" width="10" height="22" fill="' + c('print') + '"/>'
    ) };
  }

  var DRAW = {
    'nx-07-runner': { side: sneakerSide, top: sneakerTop, sole: sneakerSole },
    'night-shift-hoodie': { front: hoodieFront, back: hoodieBack, detail: hoodieDetail },
    'shift-tee': { front: teeFront, back: teeBack },
    'cargo-pant-07': { front: pantFront, back: pantBack },
    'coach-jacket-06': { front: jacketFront, back: jacketBack },
    'night-cap': { front: capFront },
    'crew-socks': { front: socksFront },
    'utility-tote': { front: toteFront }
  };

  function render(productId, colorwayId, opts) {
    opts = opts || {};
    var product = window.getProduct && window.getProduct(productId);
    var draw = DRAW[productId];
    if (!product || !draw) return '';
    var cw = product.colorways.find(function (x) { return x.id === colorwayId; }) || product.colorways[0];
    var view = draw[opts.view] ? opts.view : VIEWS[productId][0];
    var art = draw[view](opts);
    var label = opts.label || (product.name + ', ' + cw.name + ', ' + view + ' view');
    return '<svg class="art-svg" xmlns="http://www.w3.org/2000/svg" viewBox="' + art.viewBox + '" role="img" aria-label="' + esc(label) +
      '" data-product="' + productId + '" data-view="' + view + '" style="' + vars(cw.colors) + '">' + art.body + '</svg>';
  }

  function applyColors(el, colors) {
    if (!el) return;
    Object.keys(colors).forEach(function (k) { el.style.setProperty('--c-' + k, colors[k]); });
  }

  window.NocturnArt = {
    render: render,
    applyColors: applyColors,
    views: function (productId) { return (VIEWS[productId] || []).slice(); }
  };
})();
