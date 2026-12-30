/* The pictures of the book (js/book.js): every scene is drawn here as SVG, 800 × 600. The middle is what always shows:
   a phone cuts the top and bottom (about y 150–450), a computer the two sides (about x 140–660).
   BG.BookArt.scene(name) → the SVG text. */
(function () {
  'use strict';
  var BG = window.BrainGames;
  var uid = 0;

  /* ---------- small helpers ---------- */
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; } // the same picture every time
  function n(x) { return Math.round(x * 10) / 10; }
  function rect(x, y, w, h, fill, more) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" fill="' + fill + '" ' + (more || '') + '/>'; }
  function circ(x, y, r, fill, more) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + fill + '" ' + (more || '') + '/>'; }
  function ell(x, y, rx, ry, fill, more) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + fill + '" ' + (more || '') + '/>'; }
  function path(d, fill, more) { return '<path d="' + d + '" fill="' + fill + '" ' + (more || '') + '/>'; }
  function line(d, stroke, w, more) { return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" ' + (more || '') + '/>'; }
  function g(inner, more) { return '<g ' + (more || '') + '>' + inner + '</g>'; }
  function at(x, y, s, inner, more) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ') scale(' + s + ')" ' + (more || '') + '>' + inner + '</g>'; }
  function lin(id, stops, h) { // stops: [[offset, colour, opacity]]
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (h ? 1 : 0) + '" y2="' + (h ? 0 : 1) + '">' + stops.map(stop).join('') + '</linearGradient>';
  }
  function rad(id, stops) { return '<radialGradient id="' + id + '">' + stops.map(stop).join('') + '</radialGradient>'; }
  function stop(s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] === undefined ? '' : ' stop-opacity="' + s[2] + '"') + '/>'; }
  function arch(x, y, w, h) { // a window or a door with a round top; x, y = its top left
    var r = w / 2;
    return 'M' + n(x) + ' ' + n(y + h) + 'V' + n(y + r) + 'A' + n(r) + ' ' + n(r) + ' 0 0 1 ' + n(x + w) + ' ' + n(y + r) + 'V' + n(y + h) + 'Z';
  }

  /* one scene: D = its definitions; every id is its own, so two pictures on a page do not mix */
  function scene(draw) {
    var P = 'bk' + (++uid) + '-', defs = '';
    var S = {
      url: function (k) { return 'url(#' + P + k + ')'; },
      lin: function (k, stops, h) { defs += lin(P + k, stops, h); return 'url(#' + P + k + ')'; },
      rad: function (k, stops) { defs += rad(P + k, stops); return 'url(#' + P + k + ')'; },
      clip: function (k, d) { defs += '<clipPath id="' + P + k + '">' + d + '</clipPath>'; return 'clip-path="url(#' + P + k + ')"'; }
    };
    S.glow = S.rad('glow', [[0, '#ffe9a8', .95], [.25, '#ffcf6b', .55], [1, '#ffb347', 0]]);
    S.win = S.lin('win', [[0, '#ffe7a3'], [1, '#f6a63c']]);
    S.stone = S.lin('stone', [[0, '#e3bd8c'], [1, '#b98558']]);
    S.stoneN = S.lin('stoneN', [[0, '#9a7a86'], [1, '#5d4a68']]);
    S.side = S.lin('side', [[0, '#2a1a3a', 0], [1, '#2a1a3a', .42]], true);
    var body = draw(S);
    return '<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>' + defs + '</defs>' + body + '</svg>';
  }

  /* ---------- sky, sea, light ---------- */
  function sky(S, kind, seed) {
    var c = { dusk: [[0, '#23265e'], [.35, '#5b3f86'], [.62, '#c65f7c'], [.82, '#f59a62'], [1, '#ffd08a']],
      night: [[0, '#0c1238'], [.55, '#232a66'], [1, '#54508f']],
      dawn: [[0, '#38539c'], [.45, '#8f7fc0'], [.75, '#f7a58f'], [1, '#ffe0a3']] }[kind];
    var o = rect(0, 0, 800, 600, S.lin('sky', c)), R = rnd(seed || 7), i;
    for (i = 0; i < (kind === 'night' ? 70 : 34); i++) {
      var y = R() * (kind === 'night' ? 330 : 200);
      o += circ(R() * 800, y, .7 + R() * 1.5, '#fff6da', 'opacity="' + n(.4 + R() * .6) + '"' + (i % 5 === 0 ? ' class="bk-tw" style="animation-delay:-' + n(R() * 4) + 's"' : ''));
    }
    return o;
  }
  function moon(S, x, y, r) {
    return circ(x, y, r * 3.2, S.rad('halo', [[0, '#fff3cf', .55], [.35, '#ffe6b0', .22], [1, '#ffe6b0', 0]])) + circ(x, y, r, '#fff4d6') +
      circ(x - r * .3, y - r * .2, r * .2, '#eedcb0', 'opacity=".7"') + circ(x + r * .32, y + r * .28, r * .14, '#eedcb0', 'opacity=".7"') + circ(x + r * .1, y - r * .45, r * .1, '#eedcb0', 'opacity=".6"');
  }
  function clouds(col, op, y) {
    return g([[90, y, 1], [470, y + 46, 1.3], [660, y - 20, .8]].map(function (c) {
      return at(c[0], c[1], c[2], ell(0, 0, 90, 9, col) + ell(40, -8, 60, 9, col) + ell(-46, 7, 60, 6, col));
    }).join(''), 'opacity="' + op + '" class="bk-drift"');
  }
  function sea(S, y, moonX, dark) {
    var o = rect(0, y, 800, 600 - y, S.lin('sea', dark ? [[0, '#3b4a86'], [1, '#0d1536']] : [[0, '#e58f7a'], [.18, '#6d5f9e'], [1, '#1d2658']])), R = rnd(33), i;
    if (moonX) for (i = 0; i < 16; i++) o += ell(moonX + (R() - .5) * (14 + i * 4), y + 6 + i * i * .9 + i * 3, 10 + R() * 22, 1.6 + i * .12, '#ffeec2', 'opacity="' + n(.75 - i * .035) + '" class="bk-tw" style="animation-delay:-' + n(R() * 4) + 's"');
    for (i = 0; i < 26; i++) {
      var yy = y + 10 + R() * (590 - y), x = R() * 780, w = 14 + (yy - y) * .14;
      o += line('M' + n(x) + ' ' + n(yy) + 'q' + n(w / 2) + ' -5 ' + n(w) + ' 0', '#c9d0ff', 1.6, 'opacity=".32" class="bk-wave" style="animation-delay:-' + n(R() * 5) + 's"');
    }
    return o;
  }
  function glow(S, x, y, r, op) { return circ(x, y, r, S.glow, 'class="bk-flick" opacity="' + (op || .8) + '"'); }
  function lampPost(S, x, y, h) {
    return line('M' + x + ' ' + y + 'V' + (y - h), '#231a33', 7) + rect(x - 13, y - 9, 26, 9, '#231a33', 'rx="3"') + line('M' + (x - 14) + ' ' + (y - h + 14) + 'q14 12 28 0', '#231a33', 4) +
      glow(S, x, y - h - 20, 95, .75) + path('M' + (x - 13) + ' ' + (y - h - 36) + 'h26l-5 34h-16z', '#ffe7a3', 'stroke="#231a33" stroke-width="3.5"') + path('M' + (x - 17) + ' ' + (y - h - 36) + 'l17 -15 17 15z', '#231a33');
  }

  /* ---------- houses of Jaffa ---------- */
  /* a stone house: o = { lit: windows with light, roof: flat | dome | tile, door, night, seed } */
  function house(S, x, y, w, h, o) {
    o = o || {}; var R = rnd(o.seed || Math.round(x * 3 + w)), out = '', i, j;
    var wall = o.night ? S.stoneN : S.stone, dk = o.night ? '#3a2d4c' : '#8a5a3c';
    if (o.roof === 'dome') out += path('M' + (x + w * .14) + ' ' + y + 'a' + n(w * .36) + ' ' + n(w * .34) + ' 0 0 1 ' + n(w * .72) + ' 0z', o.night ? '#7d6a8c' : '#d9b48a') + line('M' + (x + w / 2) + ' ' + n(y - w * .34) + 'v-14', dk, 3);
    if (o.roof === 'tile') out += path('M' + (x - 8) + ' ' + y + 'l' + n(w * .2) + ' -34h' + n(w * .6) + 'l' + n(w * .2 + 8) + ' 34z', o.night ? '#6b3b55' : '#b5533c') + line('M' + (x + 10) + ' ' + (y - 11) + 'h' + (w - 20), o.night ? '#553047' : '#96402d', 2.5) + line('M' + (x + 18) + ' ' + (y - 22) + 'h' + (w - 36), o.night ? '#553047' : '#96402d', 2.5);
    out += rect(x, y, w, h, wall);
    for (i = 0; i < w * h / 900; i++) out += rect(x + 5 + R() * (w - 32), y + 12 + Math.floor(R() * (h - 20) / 13) * 13, 14 + R() * 12, 9, R() < .5 ? '#fff' : '#3a2140', 'opacity="' + (R() < .5 ? .1 : .08) + '" rx="1.5"'); // single stones
    out += rect(x, y, w, h, S.side) + rect(x - 4, y - 5, w + 8, 9, o.night ? '#85708f' : '#ecd0a4', 'rx="2"');
    var cols = Math.max(1, Math.floor(w / 46)), rows = Math.max(1, Math.floor((h - (o.door ? 70 : 20)) / 62)), ww = 18, gap = w / cols;
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
      var wx = x + gap * i + gap / 2 - ww / 2, wy = y + 20 + j * 62, lit = R() < (o.lit === undefined ? .55 : o.lit);
      out += path(arch(wx - 3, wy - 3, ww + 6, 36), dk, 'opacity=".55"') + path(arch(wx, wy, ww, 32), lit ? S.win : '#2b2348');
      if (lit) out += line('M' + n(wx + ww / 2) + ' ' + n(wy + 2) + 'v30M' + n(wx) + ' ' + n(wy + 16) + 'h' + ww, '#8a4f20', 1.8);
      out += rect(wx - 5, wy + 32, ww + 10, 4, o.night ? '#85708f' : '#ecd0a4');
    }
    if (o.door) out += door(S, x + w / 2 - 19, y + h - 66, 38, 66, o.door);
    return out;
  }
  function door(S, x, y, w, h, col) {
    return path(arch(x - 6, y - 6, w + 12, h + 6), '#f0d6ac') + path(arch(x, y, w, h), col) + line('M' + (x + w / 2) + ' ' + (y + 2) + 'V' + (y + h), '#00000055', 2) +
      line('M' + (x + 4) + ' ' + (y + h * .45) + 'h' + (w - 8) + 'M' + (x + 4) + ' ' + (y + h * .8) + 'h' + (w - 8), '#00000040', 3) + circ(x + w * .62, y + h * .6, Math.max(2, w * .05), '#f2c34e');
  }
  function vine(x, y, len, seed) { // bougainvillea
    var R = rnd(seed || 5), o = line('M' + x + ' ' + y + 'q-14 ' + n(len / 2) + ' 6 ' + len, '#2f5a3a', 4), i;
    for (i = 0; i < len / 3; i++) { var t = R(), px = x + (R() - .5) * 46, py = y + t * len; o += i % 3 ? circ(px, py, 5 + R() * 4, ['#d63a86', '#ef5fa0', '#b92a72'][i % 3]) : ell(px, py, 8, 4.5, '#3f7a4a', 'transform="rotate(' + n(R() * 90) + ' ' + n(px) + ' ' + n(py) + ')"'); }
    return o;
  }
  /* the far hill of old Jaffa, with the church tower and a minaret */
  function hill(S, y, night) {
    var c1 = night ? '#2f2b5e' : '#6b4479', c2 = night ? '#262350' : '#563767', R = rnd(19), o = '', i, x;
    for (x = -10, i = 0; x < 800; i++) { var w = 34 + R() * 40, h = 40 + Math.sin(x / 800 * Math.PI) * 95 + R() * 26; o += rect(x, y - h, w + 1, h + 4, i % 2 ? c1 : c2) + (i % 4 === 1 ? path('M' + n(x + 4) + ' ' + n(y - h) + 'a' + n(w / 2 - 4) + ' ' + n(w / 2 - 6) + ' 0 0 1 ' + n(w - 8) + ' 0z', c1) : '');
      if (R() < .7) o += path(arch(x + w * .35, y - h + 12, 8, 14), '#ffc869', 'opacity=".9"'); if (R() < .4) o += path(arch(x + w * .65, y - h + 36, 8, 14), '#ffc869', 'opacity=".75"'); x += w; }
    o += rect(388, y - 236, 34, 130, c1) + rect(382, y - 240, 46, 7, c2) + path('M386 ' + (y - 240) + 'l19 -46 19 46z', c2) + line('M405 ' + (y - 286) + 'v-16M399 ' + (y - 296) + 'h12', c2, 3) + path(arch(398, y - 222, 14, 24), '#ffc869');
    o += rect(560, y - 214, 16, 120, c2) + rect(554, y - 178, 28, 6, c1) + path('M558 ' + (y - 214) + 'q10 -34 20 0z', c1);
    return o;
  }

  /* ---------- clocks ---------- */
  function clock(cx, cy, r, h, m, o) {
    o = o || {}; var s = circ(cx, cy, r, o.rim || '#3a2618') + circ(cx, cy, r * .88, o.face || '#fff6df'), i, a;
    for (i = 0; i < 12 && !o.nums; i++) { a = i * 30 * Math.PI / 180; var big = i % 3 === 0;
      s += line('M' + n(cx + Math.sin(a) * r * .8) + ' ' + n(cy - Math.cos(a) * r * .8) + 'L' + n(cx + Math.sin(a) * r * (big ? .64 : .71)) + ' ' + n(cy - Math.cos(a) * r * (big ? .64 : .71)), '#3a2618', r * (big ? .06 : .035)); }
    if (o.nums) for (i = 1; i <= 12; i++) { a = i * 30 * Math.PI / 180; s += '<text x="' + n(cx + Math.sin(a) * r * .69) + '" y="' + n(cy - Math.cos(a) * r * .69) + '" font-size="' + n(r * .24) + '" font-weight="800" font-family="Rubik,Arial,sans-serif" fill="#3a2618" text-anchor="middle" dominant-baseline="central">' + i + '</text>'; }
    if (h !== null && h !== undefined) {
      var ha = (h % 12 + m / 60) * 30, ma = m * 6;
      s += '<g transform="rotate(' + n(ha) + ' ' + cx + ' ' + cy + ')">' + line('M' + cx + ' ' + n(cy + r * .1) + 'V' + n(cy - r * .42), o.hand || '#1c1410', r * .1) + '</g><g transform="rotate(' + n(ma) + ' ' + cx + ' ' + cy + ')">' + line('M' + cx + ' ' + n(cy + r * .14) + 'V' + n(cy - r * (o.nums ? .8 : .72)), o.hand || '#1c1410', r * .055) + '</g>';
    }
    return s + circ(cx, cy, r * .07, o.hand || '#1c1410');
  }
  /* the clock tower of Jaffa: a square stone tower in three parts; cx = its middle, y = the ground, k = size */
  function tower(S, cx, y, k, h, m, o) {
    o = o || {};
    var w = 150, s = '';
    s += rect(-w / 2 - 10, -14, w + 20, 14, '#caa074') + rect(-w / 2, -190, w, 178, S.stone) + rect(-w / 2, -190, w, 178, S.side) + rect(-w / 2 - 8, -200, w + 16, 12, '#f0d5a8');
    s += path(arch(-64, -160, 26, 60), '#2b2348') + path(arch(38, -160, 26, 60), '#2b2348') + (o.closed === false ? path(arch(-27, -128, 54, 116), '#160f24') + path('M-27 -12v-90l-24 16v82z', '#6b3f24') : door(S, -27, -128, 54, 116, '#6b3f24'));
    s += rect(-60, -322, 120, 122, S.stone) + rect(-60, -322, 120, 122, S.side) + rect(-68, -332, 136, 12, '#f0d5a8');
    s += [-44, -13, 18].map(function (x) { return path(arch(x, -300, 26, 74), '#7a4f35') + path(arch(x + 3, -296, 20, 70), S.win) + line('M' + (x + 13) + ' -294v68M' + (x + 3) + ' -262h20', '#7a4f35', 2); }).join('');
    s += rect(-50, -440, 100, 108, S.stone) + rect(-50, -440, 100, 108, S.side) + rect(-58, -450, 116, 12, '#f0d5a8') + glow(S, 0, -386, 95, .6) + clock(0, -386, 40, h, m);
    s += [-54, -30, -6, 18, 40].map(function (x) { return rect(x, -462, 14, 13, '#dcb684'); }).join('') + path('M-34 -462q34 -58 68 0z', '#8c4a3a') + line('M0 -492v-34', '#5a3326', 4) + circ(0, -528, 5, '#f2c34e');
    return at(cx, y, k, s);
  }

  /* ---------- people (from the waist up unless legs) ---------- */
  /* o = { skin, hair, coat, coat2, face: 'smile' | 'calm' | 'sly' | 'wow', style: function → more on top, back: behind the head, long } — the head's middle is 0,0; the head is about 100 tall */
  function person(o) {
    var sk = o.skin || '#e9b48a', sh = o.shade || '#c98b63', s = '';
    s += (o.back || '');
    s += path('M-104 430L-92 250q-6 -140 44 -168q48 -20 96 0q50 28 44 168l12 180z', o.coat) + path('M10 74q74 4 80 176l12 180h-62z', '#000', 'opacity=".13"');
    s += path('M-20 40h40v34q-20 22 -40 0z', sh);
    s += (o.collar || path('M-34 80l34 34 34 -34 -12 -8 -22 22 -22 -22z', o.coat2 || '#fff'));
    s += ell(-44, 2, 9, 13, sh) + ell(44, 2, 9, 13, sk) + path('M-44 -8q0 -52 44 -52t44 52q0 60 -44 64q-44 -4 -44 -64z', sk) + path('M12 -58q32 8 32 50q0 60 -44 64q30 -20 30 -62q0 -30 -18 -52z', sh, 'opacity=".45"');
    s += (o.hair || '');
    var b = o.face || 'smile', brow = o.brow || '#4a3226';
    s += (b === 'sly' ? line('M-30 -20l20 5M30 -20l-20 5', brow, 4.5) : b === 'wow' ? line('M-29 -24q9 -7 18 -1M29 -24q-9 -7 -18 -1', brow, 4.5) : line('M-29 -18q9 -6 18 0M29 -18q-9 -6 -18 0', brow, 4.5));
    s += b === 'closed' ? line('M-26 -1q7 6 14 0M12 -1q7 6 14 0', '#2a1a14', 3.5) : ell(-19, -2, 4.6, b === 'sly' ? 3.6 : 5.6, '#2a1a14') + ell(19, -2, 4.6, b === 'sly' ? 3.6 : 5.6, '#2a1a14') + circ(-17.4, -4, 1.6, '#fff') + circ(20.6, -4, 1.6, '#fff');
    s += path('M-3 -2q-8 20 -4 21q5 4 11 0', 'none', 'stroke="' + sh + '" stroke-width="3.5" stroke-linecap="round"');
    s += circ(-28, 16, 8, '#e2735a', 'opacity=".28"') + circ(28, 16, 8, '#e2735a', 'opacity=".28"');
    s += b === 'smile' ? path('M-16 27q16 17 32 0q-16 6 -32 0z', '#7a2b22', 'stroke="#7a2b22" stroke-width="2.5" stroke-linejoin="round"') : b === 'sly' ? line('M-13 31q15 3 26 -5', '#5c2a2a', 3.6) : b === 'wow' ? ell(0, 32, 7, 8, '#6b231c') : line('M-12 30q12 5 24 0', '#7a2b22', 3.6);
    return s + (o.top || '');
  }
  function margalit() {
    return person({ skin: '#e6b08a', coat: '#9c2f52', coat2: '#f5d9a8', brow: '#a99d98', face: 'smile',
      back: ell(0, -6, 60, 62, '#3f7a74') + path('M-60 0q-6 70 -40 104h200q-34 -34 -40 -104z', '#35695f'),
      hair: path('M-46 -14q2 -44 46 -48q44 4 46 48q-14 -28 -46 -30q-32 2 -46 30z', '#e8e2dc') + path('M-52 -4q-4 -66 52 -68q56 2 52 68q-6 -46 -52 -50q-46 4 -52 50z', '#4a918a'),
      top: circ(-19, -1, 13, 'none', 'stroke="#c99a3a" stroke-width="3"') + circ(19, -1, 13, 'none', 'stroke="#c99a3a" stroke-width="3"') + line('M-6 -2q6 -4 12 0', '#c99a3a', 3) + [-40, -20, 0, 20, 40].map(function (x) { return circ(x, 92 + 14 - Math.abs(x) * .3, 6, '#f2c34e'); }).join('') });
  }
  function captain() {
    return person({ skin: '#cf8f66', shade: '#a86a45', coat: '#1f3f66', coat2: '#e9eef5', brow: '#e8e2dc', face: 'calm',
      hair: path('M-46 6q-4 74 46 76q50 -2 46 -76q-10 26 -24 20q-22 -10 -44 0q-14 6 -24 -20z', '#ece6df') + path('M-14 26q14 -10 28 0q-14 8 -28 0z', '#ece6df'),
      top: path('M-52 -30q0 -46 52 -48q52 2 52 48z', '#16304f') + path('M-56 -32q56 -20 112 0q-8 18 -56 14q-48 4 -56 -14z', '#0f2138') + circ(0, -50, 10, '#f2c34e') + line('M0 -56v12M-5 -48q5 6 10 0', '#16304f', 2.5) + line('M-12 32q12 6 24 0', '#7a2b22', 3.6) + rect(-46, 128, 14, 14, '#f2c34e', 'rx="7"') + rect(-46, 168, 14, 14, '#f2c34e', 'rx="7"') });
  }
  function tamar(face) {
    return person({ skin: '#dda379', coat: '#e0913a', coat2: '#fff3d6', face: face || 'smile',
      back: path('M-58 -10q-10 90 -34 120q40 8 60 -20h64q20 28 60 20q-24 -30 -34 -120z', '#3b241c'),
      hair: path('M-48 0q-4 -62 48 -64q52 2 48 64q-8 -34 -40 -42q-26 22 -56 42z', '#4a2d22'),
      top: circ(40, -46, 12, '#d63a86') + circ(52, -38, 8, '#ef5fa0') + circ(34, -36, 6, '#f2c34e') });
  }
  function aharon(face) {
    return person({ skin: '#e9bd98', coat: '#5a4632', coat2: '#d9c7a3', brow: '#d8d0c8', face: face || 'wow',
      hair: path('M-50 8q-14 -30 2 -44q6 30 8 40zM50 8q14 -30 -2 -44q-6 30 -8 40z', '#e4ddd4') + path('M-24 28q24 -16 48 0q-6 12 -24 6q-18 6 -24 -6z', '#e4ddd4'),
      top: circ(19, -2, 15, '#bfe3ff', 'fill-opacity=".35" stroke="#c99a3a" stroke-width="4"') + line('M33 6q16 30 6 70', '#c99a3a', 2) + path('M-60 116h120v134h-120z', '#7b5a36', 'opacity=".7"') + line('M-40 118v-34M40 118v-34', '#7b5a36', 8) });
  }
  function silence(face) {
    return person({ skin: '#d5cfe0', shade: '#a59cbd', coat: '#17132b', coat2: '#6d4fa8', brow: '#17132b', face: face || 'sly',
      back: path('M-132 430L-120 260q0 -190 60 -200l60 24 60 -24q60 10 60 200l12 170z', '#0d0a1c') + path('M-72 88l-16 -56 50 34zM72 88l16 -56 -50 34z', '#221b40'),
      hair: path('M-45 -10q0 -44 45 -46t45 46q-10 -26 -26 -28h-38q-16 2 -26 28z', '#17132b'),
      top: rect(-42, -138, 84, 92, '#17132b', 'rx="5"') + rect(-42, -72, 84, 15, '#6d4fa8') + ell(0, -46, 72, 12, '#17132b') + ell(0, -49, 72, 9, '#241d42') + line('M-10 26q10 -5 20 0', '#17132b', 4) + path('M-9 96l9 9 9 -9 9 14 -18 -5 -18 5z', '#b892ff') + line('M20 150q24 24 46 10', '#f2c34e', 3) });
  }
  /* דקה, the ginger cat, sitting; 0,0 = the ground under her; about 150 tall */
  function cat(o) {
    o = o || {}; var c = '#e8893a', d = '#c4641f';
    return line('M42 -10q56 -6 46 -56q-4 -20 -20 -18', c, 15, 'class="bk-tail"') + path('M-44 0q-10 -78 24 -96h40q34 18 26 96z', c) + path('M-18 0q-4 -50 18 -62q22 12 18 62z', '#fbe3c4') +
      line('M-40 -30q12 2 18 -4M-40 -48q12 2 16 -4M44 -30q-12 2 -18 -4M42 -48q-12 2 -16 -4', d, 5) + ell(-20, -3, 14, 8, '#fbe3c4') + ell(18, -3, 14, 8, '#fbe3c4') +
      path('M-40 -128l-4 -40 28 18zM40 -128l4 -40 -28 18z', c) + path('M-36 -136l-2 -20 14 10zM36 -136l2 -20 -14 10z', '#f4b3a0') + ell(0, -118, 44, 37, c) + ell(0, -104, 24, 17, '#fbe3c4') +
      line('M0 -154v14M-12 -152l3 12M12 -152l-3 12', d, 5) + (o.sleep ? line('M-25 -120q8 7 16 0M9 -120q8 7 16 0', '#2a1a14', 3.5) : ell(-17, -121, 8, 10, '#bfe06a') + ell(17, -121, 8, 10, '#bfe06a') + ell(-16, -121, 3, 9, '#1c1410') + ell(16, -121, 3, 9, '#1c1410')) +
      path('M-5 -110h10l-5 6z', '#c14a4a') + line('M0 -104q-6 8 -12 3M0 -104q6 8 12 3', '#7a3b1c', 2.6) + line('M-24 -106l-28 -5M-24 -101l-27 5M24 -106l28 -5M24 -101l27 5', '#fff', 1.8, 'opacity=".85"') +
      path('M-34 -90q34 20 68 0v11q-34 20 -68 0z', '#1a7f8c') + circ(0, -70, 9, '#f2c34e') + line('M0 -75v6h4', '#5a3a10', 2);
  }

  /* ---------- things ---------- */
  function crate(x, y, w, h) { return rect(x, y, w, h, '#a06a3c') + rect(x, y, w, h, 'none', 'stroke="#5f3a1e" stroke-width="5"') + line('M' + x + ' ' + (y + h / 3) + 'h' + w + 'M' + x + ' ' + (y + 2 * h / 3) + 'h' + w, '#5f3a1e', 3) + line('M' + (x + 4) + ' ' + (y + h - 4) + 'L' + (x + w - 4) + ' ' + (y + 4), '#7d4f2a', 6); }
  function barrel(x, y, k) { return at(x, y, k, path('M-26 0q-12 -40 0 -80h52q12 40 0 80z', '#8a5530') + line('M-31 -22h62M-31 -58h62', '#3c2a22', 6) + line('M-10 -78q-5 38 0 76M10 -78q5 38 0 76', '#5f3a1e', 2.5) + ell(0, -80, 26, 7, '#6b4023')); }
  function boat(x, y, k, col, mast) { return at(x, y, k, (mast ? line('M0 -20V-160', '#4a2d22', 7) + path('M8 -156q70 50 74 116h-74z', '#f3e2c0', 'opacity=".95"') + path('M-8 -140q-40 46 -46 100h46z', '#e3cda2', 'opacity=".95"') : '') + path('M-100 -34q100 26 200 0q-16 50 -46 54h-108q-30 -4 -46 -54z', col) + line('M-98 -30q98 26 196 0', '#fff3d6', 7) + line('M-84 -8q84 20 168 0', '#00000033', 5), 'class="bk-bob"'); }
  function gear(x, y, r, col, dk, spin) {
    var s = '', i; for (i = 0; i < 10; i++) s += '<rect x="' + n(x - r * .13) + '" y="' + n(y - r * 1.18) + '" width="' + n(r * .26) + '" height="' + n(r * .36) + '" fill="' + col + '" transform="rotate(' + i * 36 + ' ' + x + ' ' + y + ')"/>';
    return '<g' + (spin ? ' class="bk-spin" style="transform-origin:' + x + 'px ' + y + 'px;animation-duration:' + Math.abs(spin) + 's' + (spin < 0 ? ';animation-direction:reverse' : '') + '"' : '') + '>' + s + circ(x, y, r, col) + circ(x, y, r * .72, dk) + circ(x, y, r * .6, col) + circ(x, y, r * .22, dk) + line('M' + n(x - r * .55) + ' ' + y + 'h' + n(r * 1.1) + 'M' + x + ' ' + n(y - r * .55) + 'v' + n(r * 1.1), dk, r * .08) + '</g>';
  }
  function lantern(S, x, y, k) { return glow(S, x, y, 210 * k, .95) + at(x, y, k, line('M-20 -44q20 -40 40 0', '#8a4f20', 5) + path('M-26 -44h52l-8 -16h-36z', '#b0672a') + rect(-22, -44, 44, 70, '#ffe7a3', 'stroke="#8a4f20" stroke-width="5"') + path('M0 -26q15 22 0 40q-15 -18 0 -40z', '#ff9b2f', 'class="bk-flick"') + rect(-28, 26, 56, 11, '#b0672a', 'rx="3"')); }
  function key(x, y, k, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + k + ')">' + circ(0, 0, 34, 'none', 'stroke="#c98a2b" stroke-width="13"') + circ(0, 0, 34, 'none', 'stroke="#ffd977" stroke-width="3"') + circ(0, -34, 10, '#c98a2b') + circ(-34, 0, 10, '#c98a2b') + circ(0, 34, 10, '#c98a2b') + rect(38, -7, 124, 14, '#c98a2b') + rect(38, -7, 124, 4, '#ffd977') + rect(126, 7, 12, 30, '#c98a2b') + rect(146, 7, 12, 22, '#c98a2b') + '</g>'; }
  function cobbles(y, c1, c2, seed) { // the paving, stones getting bigger towards us
    var R = rnd(seed || 11), o = rect(0, y, 800, 600 - y, c1), r = 0, yy = y;
    while (yy < 600) { var h = 7 + r * 3.4, w = 26 + r * 9, x = -R() * w; for (; x < 800; x += w + 3) o += rect(x, yy + 1.5, w, h - 1.5, R() < .5 ? c2 : '#fff', 'rx="' + n(h / 3) + '" opacity="' + n(R() < .5 ? .28 : .1) + '"'); yy += h + 1; r++; }
    return o;
  }
  function shade(op) { return rect(0, 0, 800, 600, '#0b0820', 'opacity="' + op + '"'); }
  function person2(x, y, k, who) { return at(x, y, k, who); }

  /* ---------- the scenes ---------- */
  var SCENES = {
    square: function (S) {
      return sky(S, 'dusk', 5) + moon(S, 214, 176, 26) + clouds('#ffd9b0', .32, 120) + hill(S, 430) +
        house(S, 20, 300, 150, 190, { roof: 'tile', seed: 4 }) + house(S, 165, 340, 118, 150, { roof: 'flat', seed: 8, door: '#1a7f8c' }) + house(S, 530, 330, 130, 160, { roof: 'dome', seed: 6, door: '#2d5fa8' }) + house(S, 655, 290, 160, 200, { roof: 'tile', seed: 2 }) +
        cobbles(486, '#7d5a63', '#e8b98c') + ell(406, 500, 150, 16, '#2a1a3a', 'opacity=".4"') + tower(S, 400, 498, .8, 9, 0) + lampPost(S, 236, 520, 150) + lampPost(S, 590, 520, 150) + vine(664, 296, 90, 3) + at(520, 545, .5, cat());
    },
    letter: function (S) {
      return rect(0, 0, 800, 600, S.lin('wood', [[0, '#6b4023'], [1, '#3d2213']])) + [90, 210, 330, 450, 570].map(function (y) { return line('M0 ' + y + 'h800', '#2e180c', 4, 'opacity=".6"') + line('M0 ' + (y - 40) + 'q200 14 420 -4t380 6', '#8a5530', 2, 'opacity=".5"'); }).join('') + glow(S, 640, 110, 420, .75) +
        '<g transform="rotate(-5 400 300)">' + rect(196, 124, 408, 380, '#000', 'opacity=".28"') + rect(186, 112, 408, 380, S.lin('paper', [[0, '#fdf0cf'], [1, '#e9cf9a']])) + path('M186 112h408v26q-60 -12 -110 2t-150 -4 -148 4z', '#f7e4b8') +
        '<text x="390" y="180" text-anchor="middle" font-family="Rubik,Arial,sans-serif" font-size="30" font-weight="800" fill="#4a2a18">למי שיודע לחשוב</text>' +
        [214, 240, 266, 292].map(function (y, i) { return line('M' + (i === 3 ? 330 : 236) + ' ' + y + 'q40 -7 80 0t80 0 80 0 ' + (i === 3 ? '0 0' : '70 0'), '#7a5236', 3.5, 'opacity=".75"'); }).join('') + clock(300, 390, 58, 12, 0, { face: '#fff6df' }) + key(420, 390, .8, 0) + '</g>' +
        '<g transform="rotate(9 640 440)">' + path('M560 380h190v120h-190z', '#f3dcae') + path('M560 380l95 66 95 -66', 'none', 'stroke="#c9a56b" stroke-width="4"') + circ(655, 446, 20, '#a3243c') + '<text x="655" y="447" text-anchor="middle" dominant-baseline="central" font-family="Rubik,Arial" font-size="22" font-weight="800" fill="#ffd9d9">א</text></g>';
    },
    catstep: function (S) {
      return sky(S, 'dusk', 9) + house(S, 40, 60, 250, 480, { seed: 12, lit: .6 }) + house(S, 520, 30, 260, 510, { seed: 14, lit: .5 }) + house(S, 290, 230, 230, 300, { night: true, seed: 3, roof: 'dome', lit: .8 }) + cobbles(500, '#6a4b5c', '#e8b98c', 4) + [0, 1, 2].map(function (i) { return rect(250 - i * 26, 440 + i * 26, 300 + i * 52, 28, ['#d8ae80', '#c79a6e', '#b2855c'][i]) + rect(250 - i * 26, 440 + i * 26, 300 + i * 52, 6, '#f3d6a8'); }).join('') +
        vine(286, 120, 190, 8) + vine(524, 90, 150, 2) + lampPost(S, 610, 520, 210) + glow(S, 400, 380, 190, .35) + at(400, 442, 1.35, cat());
    },
    towerdoor: function (S) {
      return sky(S, 'night', 4) + moon(S, 610, 130, 30) + house(S, -20, 200, 170, 330, { night: true, seed: 5 }) + house(S, 660, 230, 170, 300, { night: true, seed: 7, roof: 'dome' }) + cobbles(520, '#4a3b5c', '#b99ac0', 6) +
        tower(S, 400, 540, 1.75, 9, 0) + lampPost(S, 214, 555, 230) + '<g transform="rotate(-4 400 420)">' + rect(366, 392, 68, 46, '#17132b', 'stroke="#b892ff" stroke-width="2"') + '<text x="400" y="416" text-anchor="middle" dominant-baseline="central" font-family="Rubik,Arial" font-size="19" font-weight="700" fill="#e7dcff">ששש…</text></g>' + at(560, 565, .95, cat());
    },
    market: function (S) {
      var R = rnd(21), o = rect(0, 0, 800, 600, S.lin('mk', [[0, '#241a3d'], [1, '#5a3140']])) + house(S, -30, 0, 190, 560, { night: true, seed: 3 }) + house(S, 650, 0, 190, 560, { night: true, seed: 5 }), i;
      o += glow(S, 400, 190, 420, .55) + rect(130, 190, 540, 260, '#4a2a22') + [220, 290, 360].map(function (y) { return rect(130, y + 44, 540, 9, '#8a5530'); }).join('');
      for (i = 0; i < 17; i++) { var x = 160 + (i % 6) * 96 + R() * 12, y = 236 + Math.floor(i / 6) * 70; if (x > 300 && x < 500) continue; o += i % 3 === 2 ? rect(x - 17, y - 30, 34, 58, '#6b3f24', 'rx="8"') + clock(x, y - 10, 14, Math.floor(R() * 12), R() * 60) + rect(x - 2, y + 6, 4, 14, '#f2c34e') : clock(x, y, 20 + R() * 7, Math.floor(R() * 12), R() * 60, { rim: ['#c98a2b', '#3a2618', '#1a7f8c'][i % 3] }); }
      o += [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return path('M' + (112 + k * 64) + ' 130h64v56q-32 26 -64 0z', k % 2 ? '#f5e6c8' : '#c23b3b'); }).join('') + rect(108, 120, 584, 14, '#5f3a1e') + line('M130 134V470M670 134V470', '#5f3a1e', 12);
      o += [210, 400, 590].map(function (x) { return line('M' + x + ' 134v26', '#231a33', 3) + glow(S, x, 176, 70, .9) + circ(x, 176, 11, '#ffe7a3'); }).join('');
      o += at(400, 262, 1.02, margalit()) + rect(100, 440, 600, 26, '#b27a48') + rect(100, 440, 600, 7, '#e0ab74') + rect(120, 466, 560, 140, '#6b3f24') + [170, 290, 410, 530, 650].map(function (x) { return line('M' + (x - 20) + ' 470v130', '#4a2a18', 4); }).join('');
      o += [[250, 5, 2], [312, 3, 3], [462, 6, 4], [524, 1, 1]].map(function (d, k) { return '<g transform="rotate(' + [-8, 5, -4, 9][k] + ' ' + d[0] + ' 428)">' + rect(d[0] - 26, 414, 54, 27, '#fffaf0', 'rx="5" stroke="#3a2618" stroke-width="2.5"') + line('M' + (d[0] + 1) + ' 417v21', '#3a2618', 2) + circ(d[0] - 13, 427, 3.4, '#1c1410') + circ(d[0] + 10, 422, 3, '#1c1410') + circ(d[0] + 18, 433, 3, '#1c1410') + '</g>'; }).join('');
      return o + at(612, 440, .62, cat());
    },
    lanternshop: function (S) { return SCENES.market(S) + lantern(S, 268, 386, 1.3); },
    stranger: function (S) {
      return rect(0, 0, 800, 600, S.lin('st', [[0, '#120e2b'], [1, '#3a2348']])) + house(S, -20, -20, 230, 580, { night: true, seed: 9, lit: .15 }) + house(S, 600, -20, 230, 580, { night: true, seed: 10, lit: .15 }) + circ(400, 280, 330, S.rad('mist', [[0, '#8f6bd6', .55], [1, '#8f6bd6', 0]])) + cobbles(520, '#2b2146', '#8f7bb8', 3) +
        at(400, 246, 1.18, silence()) + ell(400, 575, 330, 30, '#b9a3ff', 'opacity=".16" class="bk-drift"') + ell(300, 540, 260, 20, '#b9a3ff', 'opacity=".14" class="bk-drift"') +
        glow(S, 512, 392, 90, .55) + line('M470 330q46 20 42 36', '#f2c34e', 4) + clock(512, 398, 34, null, 0, { rim: '#e0a73a' }) + path('M456 446q20 -26 54 -16q34 4 22 22q-30 22 -76 14z', '#d5cfe0');
    },
    harbour: function (S) {
      return sky(S, 'night', 12) + moon(S, 250, 150, 34) + clouds('#8f88c9', .3, 200) + sea(S, 330, 250, true) + at(120, 334, .5, rect(-16, -150, 32, 150, '#e9e2ef') + rect(-16, -110, 32, 26, '#b0394a') + rect(-16, -58, 32, 26, '#b0394a') + rect(-22, -172, 44, 24, '#2b2348') + glow(S, 0, -160, 120, .8) + rect(-10, -168, 20, 16, '#ffe7a3') + path('M-22 -172l22 -18 22 18z', '#2b2348')) +
        house(S, 560, 190, 260, 270, { night: true, seed: 6, roof: 'tile', lit: .2 }) + path(arch(620, 330, 84, 130), '#0e0a1e') + boat(300, 400, .8, '#a3303f', true) + boat(486, 372, .5, '#2d6fa8', true) +
        rect(0, 452, 800, 150, '#5a4256') + rect(0, 452, 800, 9, '#a98aa0') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return line('M' + (i * 88) + ' 462l-24 140', '#3a2a44', 3); }).join('') + lampPost(S, 566, 476, 190) +
        barrel(212, 480, .8) + barrel(256, 494, .7) + line('M150 500q60 50 150 20t130 30', '#d9c7a3', 3, 'stroke-dasharray="3 7"') + at(440, 350, .82, captain()) + path('M356 500q90 -60 190 6q20 60 -10 100h-190q-20 -60 10 -106z', '#c9b48a', 'opacity=".35"') + line('M362 520q80 -40 170 6M356 546q90 -36 186 6M366 494l30 100M410 478l20 120M460 478l0 120M506 490l-20 110', '#e8d9b5', 2, 'opacity=".8"') + at(330, 540, .7, cat());
    },
    dark: function (S) {
      return rect(0, 0, 800, 600, '#07050f') + rect(0, 0, 800, 600, S.rad('dk', [[0, '#2a2350', .9], [.6, '#120e26', .6], [1, '#07050f', 0]])) + path('M250 600V250q150 -170 300 0V600z', '#0b0818') + line('M250 600V250q150 -170 300 0V600', '#4c4178', 12) +
        [[330, 300], [470, 340], [386, 400], [520, 270]].map(function (e, i) { return ell(e[0], e[1], 5, 7, '#8f7bd6', 'class="bk-tw" style="animation-delay:-' + i + 's" opacity=".6"') + ell(e[0] + 18, e[1], 5, 7, '#8f7bd6', 'class="bk-tw" style="animation-delay:-' + i + 's" opacity=".6"'); }).join('') + crate(150, 440, 90, 84) + crate(566, 420, 100, 96) + shade(.25) + at(300, 575, .9, cat());
    },
    lit: function (S) {
      return rect(0, 0, 800, 600, S.lin('lt', [[0, '#2a1a22'], [1, '#5a3626']])) + [80, 240, 400, 560, 720].map(function (x) { return line('M' + x + ' 0v330', '#3d2418', 16); }).join('') + rect(0, 70, 800, 20, '#3d2418') + glow(S, 330, 250, 430, .85) + crate(140, 232, 100, 98) + crate(170, 140, 84, 92) + crate(560, 222, 110, 108) + barrel(516, 334, .9) +
        rect(0, 330, 800, 270, '#7a4d30') + [0, 1, 2, 3, 4, 5].map(function (i) { return line('M0 ' + (346 + i * i * 9) + 'h800', '#4f2f1c', 4); }).join('') + path('M250 392l70 -20 60 12 70 -16 90 24 -18 70 -70 18 -100 -8 -90 6z', '#05070f') + path('M262 398l58 -14 60 12 72 -16 74 20 -14 50 -64 14 -98 -8 -78 6z', '#12325a') + line('M320 420q30 -8 60 0M400 440q30 -8 60 0', '#7fb2e8', 3, 'class="bk-wave"') +
        lantern(S, 300, 270, 1.15) + crate(436, 250, 96, 84) + glow(S, 484, 206, 90, .9) + gear(484, 208, 32, '#f2c34e', '#a86a14', 14);
    },
    boxes: function (S) { // the back room of the market: five boxes of the clockmaker, each with its own sign
      function box(k, sign) { var x = 104 + k * 120; return rect(x, 270, 108, 112, '#a06a3c', 'rx="8" stroke="#5f3a1e" stroke-width="6"') + path('M' + (x - 5) + ' 274q59 -52 118 0z', '#8a5530', 'stroke="#5f3a1e" stroke-width="6"') + rect(x + 45, 262, 18, 22, '#f2c34e', 'rx="4"') + circ(x + 54, 334, 35, '#3d2213') + '<g transform="translate(' + (x + 54) + ' 334)">' + sign + '</g>'; }
      var star = 'M', i, a, q;
      for (i = 0; i < 10; i++) { a = i * Math.PI / 5; q = i % 2 ? 11 : 27; star += (i ? 'L' : '') + n(Math.sin(a) * q) + ' ' + n(-Math.cos(a) * q); }
      var signs = [circ(0, 0, 13, '#ffb020') + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return '<g transform="rotate(' + k * 45 + ')">' + line('M0 -18v-9', '#ffb020', 5) + '</g>'; }).join(''),
        circ(0, -20, 6, 'none', 'stroke="#9fd0ff" stroke-width="4"') + line('M0 -14v38M-13 -5h26M-22 8q4 18 22 16q18 2 22 -16', '#9fd0ff', 5), path(star + 'z', '#ffd75e'),
        path('M8 -26a27 27 0 1 0 0 52a21 21 0 0 1 0 -52z', '#e8e4ff'), path('M-26 0q20 -22 38 0l14 -12v24l-14 -12q-18 22 -38 0z', '#8fe0c8') + circ(-14, -2, 3, '#123')];
      return rect(0, 0, 800, 600, S.lin('bx', [[0, '#241a3d'], [1, '#5a3626']])) + [40, 250, 550, 760].map(function (x) { return line('M' + x + ' 0v390', '#3d2418', 14); }).join('') + rect(0, 382, 800, 220, '#7a4d30') + line('M0 410h800M0 464h800M0 534h800', '#4f2f1c', 4) + glow(S, 400, 230, 400, .8) + clock(400, 130, 34, 11, 45, { rim: '#c98a2b' }) +
        signs.map(function (g, k) { return box(k, g); }).join('') + at(620, 470, .7, cat());
    },
    pier: function (S) { // a fishing rod left at the end of the pier
      return sky(S, 'night', 12) + moon(S, 540, 130, 34) + clouds('#8f88c9', .3, 190) + sea(S, 300, 540, true) + rect(0, 430, 800, 170, '#5a4256') + rect(0, 430, 800, 9, '#a98aa0') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return line('M' + (i * 88) + ' 440l-24 160', '#3a2a44', 3); }).join('') +
        rect(318, 372, 26, 78, '#3a2a44', 'rx="5"') + line('M330 440L470 190', '#d9a35c', 8) + line('M470 190q30 90 24 190', '#e8f1ff', 2) + '<g class="bk-bob" transform="translate(494 372)">' + path('M-6 0q26 -30 52 0l20 -16v32l-20 -16q-26 30 -52 0z', '#bfe3f5', 'stroke="#2f5f7e" stroke-width="3"') + circ(8, -3, 4, '#123') + '</g>' + at(250, 470, .85, cat());
    },
    fishstall: function (S) { // the fishmonger's stall, about to close
      function fish(x, y, k, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + path('M-34 0q34 -36 66 0l24 -18v36l-24 -18q-32 36 -66 0z', f, 'stroke="#2f5f7e" stroke-width="3"') + circ(-18, -4, 4, '#123') + '</g>'; }
      return rect(0, 0, 800, 600, S.lin('fs', [[0, '#1a1c3d'], [1, '#2f4a5e']])) + house(S, -30, 0, 190, 560, { night: true, seed: 4 }) + house(S, 650, 0, 190, 560, { night: true, seed: 8 }) + glow(S, 400, 230, 400, .7) + rect(140, 180, 520, 240, '#23384a') +
        [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return path('M' + (144 + k * 64) + ' 130h64v56q-32 26 -64 0z', k % 2 ? '#eef6fa' : '#2d7fb0'); }).join('') + rect(138, 120, 524, 14, '#17405c') + [260, 540].map(function (x) { return line('M' + x + ' 134v40', '#17202b', 3) + glow(S, x, 190, 80, .9) + circ(x, 190, 11, '#ffe7a3'); }).join('') +
        fish(300, 270, 1.1, '#9fc9dd') + fish(420, 250, 1.3, '#bfe3f5') + fish(530, 280, 1, '#f0a58a') + rect(120, 350, 560, 60, '#dfeef5') + [170, 260, 350, 440, 530, 620].map(function (x, k) { return fish(x, 366, .8, k % 2 ? '#8fb8cc' : '#bcd9e6'); }).join('') + rect(120, 392, 560, 200, '#2d5f7e') + line('M120 440h560M120 500h560', '#1f465e', 4) + at(330, 480, .9, cat());
    },
    cellar: function (S) { // the jars of stolen sounds
      var o = rect(0, 0, 800, 600, S.lin('ce', [[0, '#17122e'], [1, '#43304f']])), R = rnd(33), i, y;
      function jar(x, y, k, col, sign) { return glow(S, x, y - 24 * k, 62 * k, .5) + rect(x - 20 * k, y - 50 * k, 40 * k, 50 * k, col, 'rx="' + n(9 * k) + '" opacity=".9"') + rect(x - 14 * k, y - 45 * k, 6 * k, 38 * k, '#fff', 'opacity=".45" rx="3"') + rect(x - 15 * k, y - 60 * k, 30 * k, 11 * k, '#8a5530', 'rx="3"') + (sign || ''); }
      [214, 300, 386, 472].forEach(function (yy) { o += rect(70, yy, 660, 13, '#8a5530') + rect(70, yy + 13, 660, 6, '#3d2213'); });
      for (y = 0; y < 3; y++) for (i = 0; i < 11; i++) o += jar(110 + i * 58 + R() * 8, 300 + y * 86, .72 + R() * .22, ['#8fd0e8', '#d9a0e8', '#f2c34e', '#8fe0b0', '#f29a8a'][Math.floor(R() * 5)]);
      return o + jar(290, 214, 1.55, '#ffd75e', path('M290 146q-20 4 -21 30q-1 12 -9 18h60q-8 -6 -9 -18q-1 -26 -21 -30z', '#7a4a10') + circ(290, 199, 6, '#7a4a10')) + jar(510, 214, 1.55, '#7fc4f0', line('M486 168q12 -13 24 0t24 0M486 186q12 -13 24 0t24 0', '#123f78', 6)) + at(560, 560, .8, cat());
    },
    machine: function (S) { // under the tower
      return rect(0, 0, 800, 600, S.lin('ma', [[0, '#17122e'], [1, '#4a3040']])) + glow(S, 560, 180, 330, .7) + gear(250, 270, 128, '#8a5a34', '#4f2f1c', 40) + gear(452, 200, 84, '#c98a2b', '#6b4310', -26) + gear(420, 366, 62, '#a8743e', '#5f3a1e', 20) + gear(100, 130, 70, '#6b4a3a', '#33211a', -22) + gear(96, 440, 80, '#6b4a3a', '#33211a', 25) +
        rect(0, 470, 800, 140, '#33233a') + rect(0, 470, 800, 9, '#8f6f86') + rect(530, 420, 96, 52, '#5d5f7a', 'rx="8"') + line('M578 426L604 292', '#c9d2dc', 14) + circ(606, 284, 24, '#d7261e') + lantern(S, 540, 130, .7) + at(330, 545, .75, cat());
    },
    lamproom: function (S) { // the top of the lighthouse
      return sky(S, 'night', 30) + sea(S, 400, 150, true) + path('M400 260L-60 60v360z', '#ffe7a3', 'opacity=".42" class="bk-flick"') + path('M400 260L860 60v360z', '#ffe7a3', 'opacity=".42" class="bk-flick"') + glow(S, 400, 260, 300, 1) +
        rect(318, 430, 164, 60, '#2b2348') + ell(400, 262, 92, 150, '#fff3c0', 'stroke="#c98a2b" stroke-width="12"') + [170, 200, 230, 262, 294, 324, 354].map(function (y, i) { var w = [58, 76, 86, 90, 86, 76, 58][i]; return line('M' + (400 - w) + ' ' + y + 'h' + (w * 2), '#e0a73a', 4); }).join('') + circ(400, 262, 34, '#fff') +
        line('M120 0v480M680 0v480', '#2b2348', 18) + rect(0, 476, 800, 130, '#3d3358') + rect(0, 476, 800, 10, '#8f88c9') + at(230, 545, .85, cat());
    },
    boatnight: function (S) { // a boat on the water at night
      return sky(S, 'night', 41) + moon(S, 540, 170, 44) + clouds('#8f88c9', .3, 210) + sea(S, 330, 540, true) + hill(S, 336, true) + tower(S, 180, 346, .28, 12, 0) + boat(330, 430, 1.35, '#a3303f', true) + line('M120 500q40 -12 80 0t80 0M430 520q40 -12 80 0t80 0', '#7fb2e8', 4, 'class="bk-wave" opacity=".7"') + at(290, 398, .5, cat());
    },
    water: function (S) {
      return rect(0, 0, 800, 600, S.lin('wt', [[0, '#1c3f6e'], [.5, '#0c1d42'], [1, '#04070f']])) + path('M300 0h200l130 600h-460z', '#7fb2e8', 'opacity=".12"') + path('M360 0h80l40 600h-160z', '#cfe6ff', 'opacity=".12"') + [[250, 200, 6], [280, 260, 10], [540, 180, 8], [520, 300, 5], [330, 130, 7], [470, 110, 11], [580, 400, 7]].map(function (b) { return circ(b[0], b[1], b[2], 'none', 'stroke="#bfe0ff" stroke-width="2.5" opacity=".7"'); }).join('') +
        clock(400, 310, 96, 9, 0, { face: '#cfe0ee', rim: '#4f6f92', hand: '#2a3f5c' }) + line('M330 250l50 40 -14 40 60 50', '#4f6f92', 4) + line('M190 600q20 -80 -10 -150M610 600q-30 -70 10 -130M650 600q-10 -60 10 -100', '#1f6a5c', 11);
    },
    alley: function (S) {
      var o = sky(S, 'night', 14) + moon(S, 420, 90, 24);
      o += path('M0 0h250v600h-250z', S.stone) + path('M550 0h250v600h-250z', S.stone) + shade(.28) + path('M250 0l70 130v330l-70 140z', '#8a6470') + path('M550 0l-70 130v330l70 140z', '#75536a') + rect(320, 200, 160, 260, S.stoneN) + path(arch(362, 300, 76, 160), '#1c1638') + cobbles(460, '#5c4560', '#d8aeb0', 9) + path('M250 0v600M550 0v600', 'none') +
        path('M236 60q164 -66 328 0v34q-164 -64 -328 0z', '#a97f66') + vine(262, 70, 200, 6) + vine(548, 90, 130, 7);
      for (var i = 0, R = rnd(8); i < 46; i++) { var l = i % 2; o += rect(l ? 556 + R() * 200 : R() * 200, 20 + Math.floor(R() * 26) * 22, 30 + R() * 20, 17, R() < .5 ? '#fff' : '#3a2140', 'opacity=".09" rx="2"'); }
      o += path(arch(574, 230, 112, 240), '#f0d6ac') + path(arch(584, 242, 92, 228), '#1f63b5') + line('M630 246v224M590 330h80M590 410h80', '#123f78', 5) + circ(652, 370, 5, '#f2c34e') + rect(596, 180, 68, 40, '#1a4f94', 'rx="6" stroke="#f0d6ac" stroke-width="4"') + '<text x="630" y="202" text-anchor="middle" dominant-baseline="central" font-family="Rubik,Arial" font-size="28" font-weight="800" fill="#fff6df">24</text>';
      o += line('M206 170h34', '#231a33', 6) + glow(S, 226, 204, 130, .9) + path('M214 184h24l-4 32h-16z', '#ffe7a3', 'stroke="#231a33" stroke-width="3"') + rect(176, 262, 78, 44, '#2f6f9e', 'rx="5" stroke="#f3e2c0" stroke-width="3"') + line('M198 278q8 -10 16 0t16 0M198 292q8 -10 16 0t16 0', '#fff6df', 3);
      return o;
    },
    tamar: function (S) { return SCENES.alley(S) + [0, 1].map(function (i) { return rect(500 - i * 20, 470 + i * 26, 260 + i * 40, 28, i ? '#a9806a' : '#c79a7c'); }).join('') + at(400, 320, .98, tamar()) + '<g transform="translate(400 520)">' + rect(-84, -44, 168, 104, '#1a5fd6', 'rx="10"') + [0, 1, 2].map(function (r) { return [0, 1, 2, 3, 4].map(function (c) { var v = [0, 0, 0, 0, 0, 0, 1, 2, 0, 0, 1, 2, 1, 1, 2][r * 5 + c]; return circ(-62 + c * 31, -24 + r * 31, 12, v === 1 ? '#f2b800' : v === 2 ? '#d7261e' : '#0f3a86'); }).join(''); }).join('') + '</g>' + at(250, 560, .75, cat()); },
    opendoor: function (S) { return SCENES.alley(S) + path(arch(584, 242, 92, 228), S.win) + glow(S, 630, 370, 330, .95) + path('M584 470V262l-44 34v214z', '#1f63b5') + at(400, 320, .98, tamar()) + at(530, 560, .8, cat()); },
    roofs: function (S) {
      return sky(S, 'night', 17) + moon(S, 400, 150, 48) + sea(S, 300, 400, true) + hill(S, 360, true) + tower(S, 236, 372, .32, 9, 0) + path('M0 392h330v210h-330z', S.stone) + path('M470 372h330v230h-330z', S.stone) + shade(.16) + rect(0, 382, 336, 16, '#f0d5a8') + rect(464, 362, 336, 16, '#f0d5a8') + path('M330 398h140v202h-140z', '#120d26') + path('M330 398l30 202h80l30 -222z', '#1d1638') +
        '<g transform="rotate(-6 400 386)">' + rect(300, 376, 204, 13, '#a06a3c') + rect(300, 376, 204, 4, '#d9a06a') + '</g>' + path(arch(580, 210, 100, 154), '#f0d6ac') + path(arch(590, 222, 80, 142), S.win) + glow(S, 630, 300, 190, .8) + line('M630 224v140M590 300h80', '#8a4f20', 5) + at(520, 364, .72, cat()) + barrel(160, 384, .9) + line('M60 384V250h160v134', '#4a2d22', 5) + path('M70 252h50v60h-50z', '#e8dfee', 'class="bk-cloth"') + path('M134 252h44v78h-44z', '#d63a86', 'class="bk-cloth"');
    },
    workshop: function (S) { return workshop(S) + at(400, 268, .98, aharon()) + bench(S) + circ(400, 250, 230, '#9fd0ff', 'opacity=".13"'); },
    keyfound: function (S) { return workshop(S) + shade(.4) + rect(270, 170, 260, 250, '#3d2213', 'rx="12" stroke="#8a5530" stroke-width="12"') + glow(S, 400, 295, 250, 1) + key(330, 292, 1.05, -8) + bench(S) + at(250, 446, .75, cat()); },
    awake: function (S) { return workshop(S, true) + glow(S, 400, 260, 300, .8) + at(400, 268, .98, aharon('smile')) + bench(S) + at(552, 446, .8, cat()); },
    quiet: function (S) { return sky(S, 'dawn', 3) + sea(S, 340, 0, false) + hill(S, 380) + tower(S, 250, 470, .6, null, 0) + cobbles(462, '#8a7aa0', '#e8dff5', 5) + at(505, 330, .85, silence('closed')) + rect(0, 0, 800, 600, '#cfd6ef', 'opacity=".28"') + ell(300, 480, 300, 22, '#fff', 'opacity=".3" class="bk-drift"') + ell(600, 520, 300, 26, '#fff', 'opacity=".28" class="bk-drift"'); },
    stairs: function (S) {
      var o = rect(0, 0, 800, 600, S.lin('tw', [[0, '#1a1433'], [1, '#5a3d4c']])), i, R = rnd(6);
      for (i = 0; i < 90; i++) o += rect(R() * 780, Math.floor(R() * 25) * 24, 40 + R() * 24, 20, R() < .5 ? '#fff' : '#000', 'opacity=".07" rx="3"');
      o += path(arch(590, 90, 66, 130), '#0e1640') + circ(626, 142, 13, '#fff4d6') + glow(S, 180, 210, 190, .85) + path('M168 220h24l-4 50h-16z', '#5f3a1e') + path('M180 180q22 26 0 46q-22 -20 0 -46z', '#ff9b2f', 'class="bk-flick"');
      for (i = 0; i < 11; i++) o += path('M' + (120 + i * 52) + ' ' + (560 - i * 44) + 'h' + (110 - i * 3) + 'v24h-' + (110 - i * 3) + 'z', '#c79a7c') + rect(120 + i * 52, 584 - i * 44, 110 - i * 3, 34, '#7d5a56');
      return o + line('M400 -10V430', '#d9b27a', 13) + line('M396 0l8 14M396 40l8 14M396 80l8 14M396 120l8 14M396 160l8 14M396 200l8 14M396 240l8 14M396 280l8 14M396 320l8 14M396 360l8 14M396 400l8 14', '#8a6236', 4) + circ(400, 434, 16, '#d9b27a') + '<g transform="rotate(-5 400 296)">' + rect(326, 262, 148, 70, '#17132b', 'rx="4" stroke="#b892ff" stroke-width="3"') + '<text x="400" y="298" text-anchor="middle" dominant-baseline="central" font-family="Rubik,Arial" font-size="30" font-weight="800" fill="#e7dcff">משכו בי</text></g>' + at(218, 516, .7, cat());
    },
    bell: function (S) { return rect(0, 0, 800, 600, S.rad('bl', [[0, '#5d6fb5'], [1, '#0f1230']])) + '<g class="bk-swing" style="transform-origin:400px 60px">' + line('M400 0v110', '#8a6236', 12) + path('M400 96q-84 10 -92 170q-6 60 -46 92h276q-40 -32 -46 -92q-8 -160 -92 -170z', '#8fa3c9') + path('M430 100q66 24 70 166q4 60 38 92h-70q-24 -40 -24 -100q0 -110 -14 -158z', '#5f73a3') + rect(252, 352, 296, 16, '#a9bbdc', 'rx="8"') + circ(400, 392, 25, '#5f73a3') + '</g>' + (function () { var R = rnd(4), o = '', i; for (i = 0; i < 60; i++) o += circ(R() * 800, R() * 600, 2 + R() * 4, '#fff', 'opacity="' + n(.4 + R() * .5) + '"'); return o; })(); },
    dial: function (S) {
      var o = rect(0, 0, 800, 600, S.lin('di', [[0, '#1a1433'], [1, '#3f2a44']])) + circ(400, 262, 300, '#f7e2ae', 'opacity=".95"') + circ(400, 262, 300, 'none', 'stroke="#5a3d2a" stroke-width="22"') + circ(400, 262, 250, 'none', 'stroke="#c9a56b" stroke-width="4"'), i, a;
      for (i = 0; i < 12; i++) { a = i * Math.PI / 6; o += line('M' + n(400 + Math.sin(a) * 276) + ' ' + n(262 - Math.cos(a) * 276) + 'L' + n(400 + Math.sin(a) * 232) + ' ' + n(262 - Math.cos(a) * 232), '#5a3d2a', 14); }
      return o + gear(196, 150, 66, '#8a5a34', '#4f2f1c') + gear(300, 72, 44, '#a8743e', '#5f3a1e') + gear(620, 196, 74, '#8a5a34', '#4f2f1c') + gear(536, 84, 40, '#a8743e', '#5f3a1e') + at(400, 246, 1.02, silence()) +
        rect(90, 452, 620, 160, '#3d2213') + rect(90, 446, 620, 16, '#8a5530') + '<g>' + rect(212, 424, 376, 62, '#a06a3c', 'rx="30"') + rect(212, 424, 376, 10, '#d9a06a', 'rx="5"') + [0, 1, 2, 3, 4, 5].map(function (k) { return ell(276 + k * 50, 446, 19, 9, '#5f3a1e') + ell(276 + k * 50, 470, 19, 9, '#5f3a1e') + [-6, 4].map(function (d, q) { return circ(276 + k * 50 + d, 444 + q * 3, 4.5, ['#8fd0e8', '#d63a86', '#f2c34e'][(k + q) % 3]) + circ(276 + k * 50 + d, 469 + q * 3, 4.5, ['#f2c34e', '#8fd0e8', '#d63a86'][(k + q) % 3]); }).join(''); }).join('') + ell(238, 456, 14, 23, '#5f3a1e') + ell(562, 456, 14, 23, '#5f3a1e') + '</g>';
    },
    triumph: function (S) {
      var R = rnd(12), o = sky(S, 'dawn', 6) + circ(400, 330, 460, S.rad('sun', [[0, '#fff3c0', .95], [.4, '#ffd98a', .5], [1, '#ffd98a', 0]])) + hill(S, 430) + house(S, 30, 330, 150, 170, { seed: 4, roof: 'tile', lit: 1 }) + house(S, 640, 320, 150, 180, { seed: 2, roof: 'dome', lit: 1 }) + cobbles(490, '#a5786a', '#ffe0b0') + tower(S, 400, 505, .98, 12, 0, { closed: false }), i;
      for (i = 0; i < 12; i++) { var bx = 150 + R() * 500, by = 70 + R() * 210; if (Math.abs(bx - 400) < 70) bx += 120; o += line('M' + n(bx) + ' ' + n(by) + 'q9 -11 18 0q9 -11 18 0', '#4a3a6a', 3.5, 'class="bk-drift"'); }
      [120, 170, 220].forEach(function (r) { o += circ(400, 127, r, 'none', 'stroke="#fff3c0" stroke-width="5" opacity=".5" class="bk-tw"'); });
      return o + at(268, 415, .56, aharon('smile')) + at(536, 420, .54, tamar()) + at(610, 432, .5, margalit()) + at(330, 570, .6, cat());
    },
    lighthouse: function (S) { return sky(S, 'night', 22) + moon(S, 220, 150, 26) + sea(S, 360, 220, true) + path('M440 420q80 -60 200 -50q120 10 170 60v180h-420q-10 -120 50 -190z', '#2b2146') + path('M530 140l340 -110v210z', '#ffe7a3', 'opacity=".3" class="bk-flick"') + path('M530 150l-540 -60v170z', '#ffe7a3', 'opacity=".34" class="bk-flick"') + path('M500 190h60l18 206h-96z', '#efe6f2') + path('M494 246h72l5 50h-82zM486 340h88l4 50h-96z', '#b0394a') + rect(488, 178, 84, 13, '#2b2348') + rect(506, 128, 48, 50, '#ffe7a3', 'stroke="#2b2348" stroke-width="5"') + path('M496 128l34 -32 34 32z', '#2b2348') + glow(S, 530, 152, 150, 1) + boat(270, 460, .7, '#2d6fa8', true) + at(440, 480, .6, cat()); }
  };
  function workshop(S, alive) {
    var o = rect(0, 0, 800, 600, S.lin('ws', [[0, '#4a2f2a'], [1, '#7a4d34']])), i, R = rnd(41);
    for (i = 0; i < 9; i++) o += rect(i * 92, 0, 88, 460, i % 2 ? '#5f3b2e' : '#573529', 'opacity=".7"');
    o += glow(S, 400, 80, 420, .7) + line('M400 0v52', '#231a33', 4) + path('M360 78q40 -52 80 0z', '#1a7f8c') + ell(400, 80, 20, 8, '#ffe7a3');
    [[60, 90], [60, 300], [130, 400], [740, 100], [735, 300], [680, 404], [310, 92], [500, 96]].forEach(function (c, k) { o += clock(c[0], c[1], 26 + R() * 12, Math.floor(R() * 12), R() * 60, { rim: ['#c98a2b', '#3a2618', '#8a5530'][k % 3], face: '#f3e2c0' }); });
    o += (alive ? gear(300, 180, 34, '#e0a73a', '#8a5a14', 9) + gear(502, 184, 30, '#e0a73a', '#8a5a14', -8) : '');
    // the two clocks of the riddle: red ten to nine, blue twenty-five to ten
    o += clock(222, 262, 78, 8, 50, { rim: '#d7261e', nums: true }) + clock(578, 262, 78, 9, 35, { rim: '#1a5fd6', nums: true });
    return o;
  }
  function bench(S) { return rect(60, 446, 680, 24, '#b27a48') + rect(60, 446, 680, 7, '#e0ab74') + rect(80, 470, 640, 140, '#5f3a1e') + gear(300, 436, 14, '#f2c34e', '#8a5a14') + gear(336, 440, 10, '#c98a2b', '#5f3a1e') + line('M470 440l46 -14', '#c9d2dc', 6) + line('M516 426l24 -8', '#a3243c', 10) + rect(560, 424, 66, 20, '#fdf0cf', 'transform="rotate(-4 590 434)"'); }

  /* ---------- the map: 600 × 560, the sea on the left, as on a real map (north is up) ---------- */
  function map() {
    return scene(function (S) {
      var o = '', i, R = rnd(77);
      o += rect(0, 0, 600, 560, S.lin('mp', [[0, '#f7e6bd'], [1, '#e6c88f']]));
      o += path('M0 0h236q-20 60 10 110q30 60 -14 110q-50 46 -36 96q10 40 -30 74q-46 40 -22 90q16 40 4 80H0z', S.lin('ms', [[0, '#9cc7cf'], [1, '#5f9fb0']])) + line('M236 0q-20 60 10 110q30 60 -14 110q-50 46 -36 96q10 40 -30 74q-46 40 -22 90q16 40 4 80', '#7a5a34', 4) + line('M226 0q-20 60 10 110q30 60 -14 110q-50 46 -36 96q10 40 -30 74q-46 40 -22 90q16 40 4 80', '#fff', 3, 'opacity=".5"');
      for (i = 0; i < 22; i++) { var x = R() * 130, y = 16 + R() * 530; o += line('M' + n(x) + ' ' + n(y) + 'q8 -7 16 0t16 0', '#e9f6f7', 2.4, 'opacity=".8"'); }
      for (i = 0; i < 70; i++) { x = 262 + R() * 320; y = 20 + R() * 520; var w = 13 + R() * 12; if (Math.abs(x - 396) < 30 || Math.abs(y - 226) < 22) continue; o += rect(x, y, w, w * .8, ['#dcb77c', '#cfa566', '#e2c48f'][i % 3], 'stroke="#a67c45" stroke-width="1.3"') + (i % 4 ? '' : path('M' + n(x) + ' ' + n(y) + 'l' + n(w / 2) + ' -7 ' + n(w / 2) + ' 7z', '#b5533c')); }
      o += line('M396 0V560M236 226H600M396 84H474M396 336H300M236 226q-24 90 -122 176', '#fbf1d6', 15) + line('M396 0V560M236 226H600M396 84H474M396 336H300M236 226q-24 90 -122 176', '#b48a50', 1.6, 'stroke-dasharray="7 8"');
      o += at(62, 270, .34, boat(0, 0, 1, '#a3303f', true)) + at(70, 96, .26, boat(0, 0, 1, '#2d6fa8', true)) + at(545, 500, 1, circ(0, 0, 34, '#f3dcae', 'stroke="#7a5a34" stroke-width="3"') + path('M0 -28l8 28h-16z', '#a3243c') + path('M0 28l8 -28h-16z', '#7a5a34') + '<text x="0" y="-38" text-anchor="middle" font-family="Rubik,Arial" font-size="17" font-weight="800" fill="#7a5a34">צפון</text>');
      return o + rect(5, 5, 590, 550, 'none', 'stroke="#7a5a34" stroke-width="6" rx="8"') + rect(14, 14, 572, 532, 'none', 'stroke="#7a5a34" stroke-width="1.6" rx="4"');
    }).replace('viewBox="0 0 800 600"', 'viewBox="0 0 600 560"');
  }
  BG.BookArt = { scene: function (name) { return scene(SCENES[name] || SCENES.square); }, map: map, names: Object.keys(SCENES), scenes: SCENES,
    kit: { scene: scene, rnd: rnd, n: n, rect: rect, circ: circ, ell: ell, path: path, line: line, at: at, arch: arch, sky: sky, moon: moon, clouds: clouds, sea: sea, glow: glow, house: house, clock: clock, tower: tower, person: person,
      margalit: margalit, captain: captain, tamar: tamar, aharon: aharon, silence: silence, cat: cat, boat: boat, lantern: lantern, key: key, cobbles: cobbles } }; // js/book/art2.js draws with them
})();
