/* More pictures of the book, for chapters 2 and 3: the island that is on no map, Rosa, and the hour of midnight.
   Same rules and helpers as js/book/art.js (loaded before this file). */
(function () {
  'use strict';
  var A = window.BrainGames.BookArt, K = A.kit, C = A.scenes;
  var rnd = K.rnd, n = K.n, rect = K.rect, circ = K.circ, ell = K.ell, path = K.path, line = K.line, at = K.at, arch = K.arch;
  var sky = K.sky, moon = K.moon, clouds = K.clouds, sea = K.sea, glow = K.glow, house = K.house, clock = K.clock, person = K.person, cat = K.cat, boat = K.boat, lantern = K.lantern, key = K.key, cobbles = K.cobbles;

  /* ---------- the new people ---------- */
  function rosa(face) {
    return person({ skin: '#e3ad86', coat: '#7a2f6b', coat2: '#f3c6d8', brow: '#6e5b58', face: face || 'smile',
      back: path('M-60 -6q-8 -60 60 -64q68 4 60 64q8 60 -14 96h-92q-22 -36 -14 -96z', '#8d8590'),
      hair: path('M-47 0q-4 -58 47 -62q51 4 47 62q-10 -34 -42 -40q-30 16 -52 40z', '#b8b0ba'),
      top: circ(-42, -40, 12, '#c0273f') + circ(-51, -31, 8, '#e0445c') + circ(-33, -47, 7, '#e0445c') + path('M-78 96q78 60 156 0l10 40q-88 60 -176 0z', '#3f7f8f', 'opacity=".9"') + circ(0, 128, 9, '#f2c34e') });
  }
  function mayor() {
    return person({ skin: '#e8b48e', coat: '#3f6b4a', coat2: '#f3ead2', brow: '#8a5a2e', face: 'wow',
      hair: path('M-48 4q-12 -20 -2 -36q8 18 8 34zM48 4q12 -20 2 -36q-8 18 -8 34z', '#a86a34') + path('M-30 24q15 -14 30 0q15 -14 30 0q-8 12 -30 4q-22 8 -30 -4z', '#a86a34'),
      top: rect(-34, -98, 68, 50, '#3f6b4a', 'rx="6"') + ell(0, -48, 60, 9, '#2f5238') + path('M-60 84L50 196l16 -14L-44 72z', '#d9b13f') + rect(-86, 170, 60, 64, '#fff6dc', 'rx="5" stroke="#8a5a2e" stroke-width="4"') + rect(-86, 170, 60, 16, '#b0394a') + line('M-74 204h36M-74 218h24', '#8a5a2e', 4) });
  }
  function gardener() {
    return person({ skin: '#c98a5e', shade: '#a26a42', coat: '#5c7d3a', coat2: '#e9d9a6', brow: '#5a3a22', face: 'smile',
      hair: path('M-40 16q-2 44 40 48q42 -4 40 -48q-12 22 -40 14q-28 8 -40 -14z', '#6b4527'),
      top: ell(0, -38, 78, 13, '#d9b45a') + path('M-40 -40q4 -46 40 -46t40 46z', '#e8c873') + rect(-41, -52, 82, 10, '#a3303f') + line('M-16 32q16 12 32 0', '#5c2a1a', 4) });
  }
  // the twelfth hour: small, round, dark blue, with the stars of the night inside it
  function midnight(S, x, y, k, face) {
    var o = '', i; for (i = 0; i < 12; i++) o += circ(Math.sin(i * Math.PI / 6) * 74, -Math.cos(i * Math.PI / 6) * 74, i ? 4 : 9, i ? '#f2c34e' : '#fff3c0');
    return circ(x, y, 190 * k, S.rad('mid', [[0, '#9db4ff', .85], [.5, '#6f7fe0', .3], [1, '#6f7fe0', 0]]), 'class="bk-flick"') + at(x, y, k, circ(0, 0, 92, '#f2c34e') + circ(0, 0, 85, '#1a2560') + o + circ(-40, -30, 3, '#fff') + circ(46, -22, 2.5, '#fff') + circ(34, 44, 2.5, '#fff') + circ(-44, 34, 2, '#fff') +
      (face === 'sleep' ? line('M-32 -4q9 8 18 0M14 -4q9 8 18 0', '#fff3c0', 5) : ell(-22, -4, 9, 12, '#fff') + ell(22, -4, 9, 12, '#fff') + circ(-20, -2, 5, '#1a1440') + circ(24, -2, 5, '#1a1440')) + (face === 'sad' ? line('M-13 30q13 -10 26 0', '#fff3c0', 5) : line('M-13 24q13 12 26 0', '#fff3c0', 5)) + circ(-38, 16, 8, '#ff9fb8', 'opacity=".5"') + circ(38, 16, 8, '#ff9fb8', 'opacity=".5"'));
  }
  function hour(S, x, y, k, col) { // a lost hour, small as a lamp
    return glow(S, x, y, 60 * k, .8) + at(x, y, k, circ(0, 0, 17, col || '#ffd977', 'stroke="#a8742a" stroke-width="3"') + circ(-6, -2, 2.6, '#3a2140') + circ(6, -2, 2.6, '#3a2140') + line('M-5 6q5 4 10 0', '#3a2140', 2.4));
  }
  function isle(x, y, k) { return at(x, y, k, path('M-230 0q30 -60 90 -66q40 -96 110 -84q60 6 90 70q80 4 150 80z', '#1d2a4a') + path('M-60 -112q20 -34 50 -38q60 6 90 70q-70 -30 -140 -32z', '#2f4668') + path('M-8 -178l34 -26 34 26z', '#0f1730') + rect(-2, -178, 56, 34, '#31446a') + rect(16, -170, 18, 18, '#ffe7a3')); }
  function tree(S, x, y, h, w) { return path('M' + (x - w) + ' ' + y + 'q' + w * .6 + ' -' + h * .5 + ' ' + w * .3 + ' -' + h + 'h' + w * 1.3 + 'q-' + w * .2 + ' ' + h * .5 + ' ' + w * .4 + ' ' + h + 'z', '#2a2440') + line('M' + x + ' ' + (y - h) + 'q-60 -40 -110 -30M' + x + ' ' + (y - h) + 'q50 -50 120 -36M' + x + ' ' + (y - h * .8) + 'q50 -20 80 -14', '#2a2440', 13); }
  function pendulum(x, y, len, k) { return '<g class="bk-swing" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:-' + (x % 5) + 's">' + line('M' + x + ' ' + y + 'v' + len, '#c98a2b', 4) + circ(x, y + len, 17 * k, '#f2c34e', 'stroke="#a8742a" stroke-width="4"') + circ(x - 4, y + len - 5, 5 * k, '#fff3c0') + '</g>'; }
  function wood(S) {
    var R = rnd(17), o = rect(0, 0, 800, 600, S.lin('wd', [[0, '#101a3a'], [.6, '#24506a'], [1, '#1a3346']])) + glow(S, 400, 300, 330, .3), i;
    for (i = 0; i < 40; i++) o += ell(R() * 800, 20 + R() * 110, 50 + R() * 50, 26 + R() * 20, ['#1d4a52', '#245a5c', '#18394a'][i % 3], 'opacity=".9"');
    return o + rect(0, 450, 800, 150, '#1b3a3c') + tree(S, 120, 480, 340, 34) + tree(S, 690, 480, 350, 38) + tree(S, 270, 456, 300, 20) + tree(S, 545, 456, 300, 20) + [[180, 120, 130, 1], [250, 100, 190, .9], [350, 90, 120, .8], [470, 96, 150, .8], [560, 110, 200, 1], [630, 120, 120, 1]].map(function (d) { return pendulum(d[0], d[1], d[2], d[3]); }).join('');
  }
  function streets(S) { return sky(S, 'dusk', 23) + house(S, 20, 170, 190, 320, { seed: 31, lit: .9, roof: 'tile' }) + house(S, 210, 230, 140, 260, { seed: 32, lit: .9, roof: 'dome' }) + house(S, 450, 220, 150, 270, { seed: 33, lit: .9, roof: 'tile' }) + house(S, 600, 160, 190, 330, { seed: 34, lit: .9, roof: 'dome' }) + clock(400, 160, 52, 11, 59) + line('M400 212V300', '#5a3a2a', 9) + cobbles(462, '#8a6a68', '#e8c9a8', 15); }
  function room(S) { return rect(0, 0, 800, 600, S.lin('rm', [[0, '#5b3350'], [1, '#8a4f44']])) + path(arch(90, 130, 150, 220), '#1a2560', 'stroke="#d9b48a" stroke-width="12"') + circ(180, 210, 26, '#fff4d6') + line('M165 130v220M90 250h150', '#d9b48a', 6) + rect(560, 170, 170, 12, '#c98a5a') + [[590, '#3f7f8f'], [630, '#d9b13f'], [672, '#b0394a'], [706, '#5c7d3a']].map(function (j) { return rect(j[0] - 13, 128, 26, 42, j[1], 'rx="6"'); }).join('') + clock(640, 260, 36, 12, 0); }
  function table() { return rect(80, 446, 640, 24, '#b27a48') + rect(80, 446, 640, 7, '#e0ab74') + rect(110, 470, 580, 140, '#6b3f24') + [270, 540].map(function (x) { return ell(x, 446, 50, 11, '#f3ead2') + ell(x, 443, 34, 7, '#d98a3a') + line('M' + (x - 10) + ' 430q-8 -14 0 -26M' + (x + 10) + ' 430q8 -14 0 -26', '#fff', 3, 'opacity=".5"'); }).join(''); }
  function sand(y) { return path('M0 ' + y + 'q200 -30 400 0t400 -10V600H0z', '#c9a878') + path('M0 ' + (y + 20) + 'q200 -24 400 0t400 -8V600H0z', '#dcbd8c'); }
  function beach(S) { return sky(S, 'night', 51) + moon(S, 250, 150, 34) + sea(S, 300, 250, true) + sand(400); }

  C.island = function (S) { return sky(S, 'night', 52) + moon(S, 250, 160, 32) + sea(S, 350, 250, true) + isle(520, 362, .95) + circ(546, 194, 70, S.glow, 'class="bk-flick"') + boat(290, 470, 1, '#a3303f', true) + at(262, 446, .4, cat()); };
  C.blackboat = function (S) { return sky(S, 'night', 53) + moon(S, 560, 160, 34) + clouds('#8f88c9', .35, 220) + sea(S, 330, 560, true) + at(400, 340, .78, K.silence('calm')) + boat(400, 480, 2, '#17132b', false) + rect(0, 516, 800, 84, '#101942') + line('M200 540q40 -12 80 0t80 0M430 560q40 -12 80 0t80 0', '#7fb2e8', 4, 'class="bk-wave" opacity=".6"') + at(520, 446, .55, cat()); };
  C.lostbeach = function (S) { return beach(S) + line('M250 440v-90', '#5a3a2a', 6) + path('M190 356q60 -70 120 0q-15 -10 -30 0q-15 -10 -30 0q-15 -10 -30 0q-15 -10 -30 0z', '#b0394a') + key(360, 480, .42, 18) + clock(560, 430, 34, 4, 20) + path('M446 500l34 -40 22 18 -26 34q-22 14 -30 -12z', '#3f7f8f') + line('M462 480l22 18', '#fff', 5) + circ(620, 500, 18, '#e0913a') + hour(S, 430, 400, 1.2) + hour(S, 320, 420, .8, '#ffc1d2') + hour(S, 520, 370, .8, '#bfe6ff') + hour(S, 200, 480, .9, '#c9f0b0'); };
  C.forest = function (S) { return wood(S) + hour(S, 330, 420, .9) + hour(S, 480, 440, .8, '#bfe6ff') + at(410, 500, .62, cat()); };
  C.gardener = function (S) { return wood(S) + at(400, 270, 1, gardener()) + hour(S, 250, 400, .9, '#c9f0b0'); };
  C.garden = function (S) { return wood(S) + glow(S, 400, 260, 300, .8) + at(400, 275, 1, rosa()) + [[200, 470], [270, 500], [540, 500], [610, 470]].map(function (f) { return line('M' + f[0] + ' ' + (f[1] + 40) + 'v-40', '#3f7a3a', 6) + circ(f[0], f[1] - 8, 19, '#c0273f') + circ(f[0], f[1] - 8, 9, '#e8748a'); }).join(''); };
  C.village = function (S) { return streets(S) + at(330, 500, .5, cat()) + hour(S, 480, 440, .9); };
  C.mayor = function (S) { return streets(S) + at(400, 275, 1, mayor()); };
  C.cave = function (S) { var o = rect(0, 0, 800, 600, '#141030') + path('M150 600V330q30 -210 250 -210t250 210v270z', S.lin('cv', [[0, '#3b56a8'], [1, '#16305e']])) + glow(S, 400, 260, 200, .5); o += [200, 260, 330, 480, 550, 610].map(function (x, i) { return path('M' + (x - 22) + ' ' + (120 + (i % 3) * 14) + 'h44l-22 ' + (70 + (i % 2) * 40) + 'z', '#1c1740'); }).join('') + rect(0, 440, 800, 160, '#1b3a70') + line('M170 470q40 -12 80 0t80 0M430 490q40 -12 80 0t80 0M260 530q40 -12 80 0t80 0', '#8fc2ff', 4, 'class="bk-wave" opacity=".8"'); return o + hour(S, 340, 330, .9, '#bfe6ff') + hour(S, 460, 300, 1.1, '#bfe6ff') + boat(400, 470, .9, '#a3303f', false); };
  function stage(S) { return rect(0, 0, 800, 600, '#2a1430') + path('M400 40L170 600h460z', '#ffe7a3', 'opacity=".22"') + [0, 1, 2, 3].map(function (i) { return path('M' + i * 46 + ' 0h46v470q-23 24 -46 0z', i % 2 ? '#8f2335' : '#b0394a') + path('M' + (754 - i * 46) + ' 0h46v470q-23 24 -46 0z', i % 2 ? '#8f2335' : '#b0394a'); }).join('') + path('M0 0h800v70q-50 40 -100 0q-50 40 -100 0q-50 40 -100 0q-50 40 -100 0q-50 40 -100 0q-50 40 -100 0q-50 40 -100 0q-50 40 -100 0z', '#c94a5a'); }
  C.stage = function (S) { return stage(S) + at(400, 270, 1, rosa('smile')) + rect(0, 470, 800, 130, '#6b3f24') + rect(0, 470, 800, 10, '#c98a5a'); };
  C.cliffhouse = function (S) { return sky(S, 'night', 54) + moon(S, 230, 170, 34) + sea(S, 420, 230, true) + path('M330 600q10 -190 70 -214h400v214z', '#4a3a5c') + house(S, 460, 210, 220, 180, { seed: 41, lit: 1, night: true, roof: 'tile' }) + path(arch(540, 290, 60, 100), '#1f63b5', 'stroke="#ffe7a3" stroke-width="5"') + line('M400 386V290M680 386', '#3a2a22', 6) + line('M400 296q30 12 62 4', '#e9e0d0', 3) + path('M414 300h26v36h-26z', '#bfe0ff') + path('M444 302h12v24h-12z', '#fff') + at(420, 420, .5, cat()); };
  C.rosa = function (S) { return room(S) + glow(S, 400, 230, 260, .6) + at(400, 270, 1, rosa()) + table(); };
  C.rosasad = function (S) { return room(S) + at(400, 270, 1, rosa('calm')) + table(); };
  C.reunion = function (S) { return sky(S, 'night', 55) + moon(S, 400, 130, 34) + sea(S, 330, 400, true) + glow(S, 400, 300, 320, .7) + at(300, 290, .95, K.silence('closed')) + at(490, 310, .92, rosa('closed')); };
  C.midnight = function (S) { return sky(S, 'night', 56) + clouds('#8f88c9', .3, 430) + midnight(S, 400, 290, 1.25); };
  C.midnightsad = function (S) { return sky(S, 'night', 57) + clouds('#8f88c9', .3, 430) + midnight(S, 400, 290, 1.25, 'sad'); };
  C.gate = function (S) { return sky(S, 'night', 58) + sea(S, 400, 400, true) + circ(400, 330, 260, S.rad('gt', [[0, '#cfe6ff', .9], [.6, '#6fa8ff', .45], [1, '#6fa8ff', 0]])) + path('M230 460V300a170 170 0 0 1 340 0v160h-60V300a110 110 0 0 0 -220 0v160z', '#7fb2e8') + path('M290 460V300a110 110 0 0 1 220 0v160z', '#fff3c0', 'opacity=".75" class="bk-flick"') + K.tower(S, 400, 460, .42, 12, 0) + midnight(S, 610, 250, .4); };
  C.gather = function (S) { return beach(S) + [[190, K.aharon('smile')], [300, K.tamar()], [410, rosa()], [520, K.silence('calm')], [625, K.captain()]].map(function (w) { return at(w[0], 320, .62, w[1]); }).join('') + at(400, 540, .55, cat()); };
  C.town = function (S) { return sky(S, 'night', 59) + house(S, 0, 250, 190, 230, { seed: 3, lit: 1, night: true }) + house(S, 610, 250, 190, 230, { seed: 4, lit: 1, night: true, roof: 'tile' }) + K.tower(S, 400, 470, .82, 12, 0) + [[170, K.margalit()], [280, K.aharon('smile')], [520, K.tamar()], [630, K.captain()]].map(function (w) { return at(w[0], 380, .55, w[1]); }).join('') + [240, 340, 460, 560].map(function (x) { return glow(S, x, 160, 60, .7); }).join('') + at(400, 545, .6, cat()); };
// the sun of Jaffa rises over the town, never over the sea
  C.morning = function (S) { return sky(S, 'dawn', 60) + circ(560, 300, 58, '#fff0b8') + glow(S, 560, 300, 280, .85) + house(S, 0, 270, 200, 220, { seed: 3, roof: 'dome' }) + house(S, 200, 330, 110, 160, { seed: 5 }) + house(S, 500, 330, 130, 160, { seed: 6 }) + house(S, 620, 270, 190, 220, { seed: 4, roof: 'tile' }) + K.tower(S, 400, 474, .84, 12, 1) + cobbles(470, '#b48a7a', '#ffe9c8', 21) + at(285, 520, .62, cat()); };
  C.isledawn = function (S) { return sky(S, 'dawn', 62) + sea(S, 330, 0, true) + glow(S, 480, 270, 260, .5) + isle(480, 342, 1) + boat(240, 460, .9, '#a3303f', true) + at(214, 436, .36, cat()); };
  C.paling = function (S) { return sky(S, 'dawn', 61) + sea(S, 330, 0, true) + isle(560, 342, .7) + boat(300, 450, 1.25, '#a3303f', true) + midnight(S, 330, 240, .34, 'sad') + at(265, 420, .45, cat()); };
  C.oldjaffa = function (S) { return C.square(S) + rect(0, 0, 800, 600, '#d9a45a', 'opacity=".34"') + rect(0, 0, 800, 600, 'none', 'stroke="#5a3a1a" stroke-width="40" opacity=".35"'); };
  C.asleep = function (S) { return rect(0, 0, 800, 600, S.lin('as', [[0, '#141c48'], [1, '#3a3f7c']])) + path(arch(310, 110, 180, 210), '#0c1238', 'stroke="#8f88c9" stroke-width="10"') + moon(S, 400, 200, 34) + rect(130, 400, 540, 120, '#5b4a8c', 'rx="26"') + rect(120, 330, 26, 220, '#6b4023', 'rx="8"') + ell(250, 384, 86, 34, '#f3ead2') + at(262, 372, .6, circ(0, 0, 46, '#d5cfe0') + path('M-45 -6q0 -44 45 -46t45 46q-10 -26 -26 -28h-38q-16 2 -26 28z', '#17132b') + line('M-28 2q8 7 16 0M12 2q8 7 16 0', '#17132b', 4) + line('M-10 24q10 8 20 0', '#17132b', 4)) + path('M310 390q180 -40 350 10v110H300z', '#7a67b5') + at(560, 402, .5, cat({ sleep: true })) + '<text x="350" y="330" font-size="34" font-weight="800" fill="#cfe0ff" font-family="Rubik,Arial" opacity=".8">zzz</text>'; };
  C.singers = function (S) { return rect(0, 0, 800, 600, S.rad('sg', [[0, '#6d7fd0'], [1, '#0f1230']])) + at(290, 290, .95, K.silence('smile')) + at(505, 305, .92, rosa('smile')) + midnight(S, 400, 170, .42); };

  /* ---------- the map of the island: 600 × 560 ---------- */
  A.maps = { jaffa: A.map, island: function () {
    return K.scene(function (S) {
      var o = rect(0, 0, 600, 560, S.lin('im', [[0, '#8fc0cc'], [1, '#4f8fa8']])), R = rnd(91), i;
      for (i = 0; i < 40; i++) o += line('M' + n(R() * 570) + ' ' + n(R() * 550) + 'q8 -7 16 0t16 0', '#e9f6f7', 2.4, 'opacity=".7"');
      o += path('M210 60q150 -50 270 30q90 70 70 200q-10 150 -150 200q-150 40 -230 -50q-60 -70 -20 -170q-20 -130 60 -210z', S.lin('ig', [[0, '#f7e6bd'], [1, '#dfc088']]), 'stroke="#7a5a34" stroke-width="5"');
      for (i = 0; i < 26; i++) { var x = 380 + R() * 140, y = 250 + R() * 150; o += path('M' + n(x) + ' ' + n(y) + 'l13 -26 13 26z', '#6f9a5a', 'opacity=".75"'); }
      o += line('M190 400q90 -40 130 -120q30 -80 110 -140M320 280q90 20 140 40', '#fbf1d6', 13) + line('M190 400q90 -40 130 -120q30 -80 110 -140M320 280q90 20 140 40', '#a67c45', 2, 'stroke-dasharray="7 8"');
      return o + at(80, 470, .34, boat(0, 0, 1, '#a3303f', true)) + at(70, 90, .3, boat(0, 0, 1, '#17132b', false)) + rect(5, 5, 590, 550, 'none', 'stroke="#7a5a34" stroke-width="6" rx="8"');
    }).replace('viewBox="0 0 800 600"', 'viewBox="0 0 600 560"');
  } };
  A.names = Object.keys(C);
})();
