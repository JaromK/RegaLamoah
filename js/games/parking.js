/* פנו את הדרך — a 6 × 6 car park. Every car drives only forward and back along its own direction. Move cars out of
   the way until the red car can drive out through the gate. Drag a car, or tap one of its ends to move it one square
   that way. Every board needs a known least number of moves (2 at level 1, 14 at level 50, up to 26 at 100): the
   easy ones are built on the spot, the hard ones come from a bank found offline by search (each one checked by
   going through every position the cars can reach). Undo, start over, a hint that marks the car that has to move.
   Planning ahead. Untimed. */
(function () {
  'use strict';

  var n = 6, ROW = 2; // the red car's row; the gate is at its left end

  /* hard boards (found offline, see the comment at the top): by the least number of moves, each car as 3 letters:
     kind (a = across 2, b = across 3, c = up-down 2, d = up-down 3), row, column; the red car first */
  var BANK = {
    9: ['a24a52c12b13b00c44c23c10c45a04a50d21', 'a22b53c02b32a00c10c25c11c41c14', 'a22d00c32a01c44c11a30b50c43', 'a23b30c11c40c12b01b53c34c33a04', 'a23d00b50a30c11b40c43c22', 'a23c12c11d10b31a40c42b01', 'a22d32a50d01c20d33', 'a23c42a02a40a31c20c12d01', 'a22a44c02c21a00b41a10a32c20', 'a24c22a30b40c11d35b50d00b12a01', 'a23c20c40a00c04a02c21d22a10', 'a23a40a12c33c32b51d01c25', 'a23a52c41a30c15a42d12a01c34', 'a22a00c20a10c40a03c21d24c25c02a54', 'a24c13a42a32c11c10a03a30a00a54c35', 'a22c02c20c40c34d21a10c35a32a51', 'a22c32c10c43a40a12d01b02', 'a24a10c20c40a02c23a00a12c05a42c21'],
    10: ['a22c42a43a50a32d01d10b02a40', 'a23d10b50a33c11b40c43c12a02', 'a22a00c10a03a34a42c21c02a32c41', 'a24d13a00b41a52d30c45c04c05a10', 'a23a30b01a13c11d33c40a41a51a34d12', 'a23d22a51d01c20d33a40', 'a23c20c40a00c04a02c21d12a10a42', 'a23a40a12c33c32b50d01c05c20', 'a23a52c11a30a42d02a00c34c40', 'a22c40a10c20c21d24c02a54a04a13a00c43', 'a24c13a42a32c11c40a02a30a00a52c05c10'],
    11: ['a23a53c22b10c04c03c40c45a00a51d21c20', 'a23d00c12a01c34c41a32b53c03a30', 'a24c12a42a50a34d11d10b01a40c45', 'a24c12c11d00b31a40c42b02c05', 'a22a00c30a03a34a42c11c02a32c31a50', 'a24d13b41a50d20a10a53', 'a23d22a50d01d33a40c20a13', 'a24c40a00c34a02c41d12a10a42d13', 'a21c40a10c20c31d24c02a54a03a13c43c23', 'a22c02c20c40c14d21a10c25a33a51c43', 'a22c42c20c33a40a13d01b02a31', 'a22a10c20c40a02c33a00a12c15a41c21a53a34'],
    12: ['a21a31c40b03d23c20c02a10', 'a24b30c11c40c12b00b52c34c23a03c05', 'a24c22a42a50a34d01d00b02a40c45a12', 'a24c12c21d10b32a40c42b02c05a50', 'a24c12c21d00a40c32b02c05a52a50', 'a22a00c40a03a34a42c11c02a32c31a51c20', 'a24d13b41a50d20a10a53c45', 'a21d32a53d03a40a11c20c00a33', 'a23c42a04a40a30c00c22d01a02', 'a23a43c22c21a01b40a11a33c00a54a52c20c03', 'a21a50a02c13d00a30c33a40a11c32', 'a24c23c00a02a40c04b11c20c45a42', 'a21c40a10c20d24c02a54a00a13c43c23c05', 'a21d03c00a40a33a53a01c20a11d32', 'a24d03c00a40a33a53c20a11d32c21', 'a24c32c10d01a30a51c43c44c40c13c45c12'],
    13: ['a21a31c40b03d13c20c02a10c41c42', 'a22c42a43a50a32d11d00b03a40c45a12a01', 'a24a00c30a02a34a42c11c12a32c31a50c10c04', 'a24a30b02a13c11d23c40a41a53d12c05', 'a24d22a53d13a43a11c40c10a30a51', 'a23c42a04a40a30c00c22d01a02a12', 'a22c32a30b43c11d15b50d00b12a01a53', 'a23c40a00c04a02c21d12a10a41d33c20', 'a24c23c00a02a40b11c20a42c45a50', 'a23a52c41a31a42d02a00c34c30c03', 'a21c40a10c20d24c02a54a03a13c43c23c05a00', 'a23c22c20c43a40a12d11b01a33c42'],
    14: ['a21a31c40b03d13c20c02a10c42c41c15', 'a24d20b53a31c11b43c23c42a02b12', 'a22a00c40a03a34c11c02a32c31a54c20c14', 'a24d21c44c03c00b50c22c23d20a42', 'a24d22a53d13a43a11c40c10a30a51a01', 'a24d22a53d03a43a11c40c10a30a51a00', 'a24c42a04a40a30c00c22d01a02a12a50', 'a22c32a30b43c11d15b50d00b12a03a53a01', 'a22c32a30b43c01d15b50d00b12a04a53a02', 'a21a50a03c13d10a31c33a40a11c42a34', 'a23c40a00c04a02c21d12a10a41d33c20a34c15', 'a24c23c00a02a40b13c20a42c45a52a50', 'a22a54c21a33a40d32a04c14c00c03c20', 'a23c22c00c43a40a12d11b03a33c42a01'],
    15: ['a21a31c40b03d23c20c02a10c42c41c25c14', 'a24d20a31c11b43c23c42a00b12a50', 'a24d20a31c11b43c23c42a02b12a50', 'a24a30b01a11c41d13c00a42a54c35', 'a21a50a00c03d10a31c23a40a11c42a34a43', 'a23a54c01a30a41d12a02c04c00c43c40a51', 'a23c22c00c43a40a12d11b03a33c42a01a50', 'a23c22c00c33a40a12d11b03c42a01a50a53a34'],
    16: ['a24b50c22b33a02c30c45c01c31c04c13', 'a21a50a01c03d10a31c23a40a11c42a34a43a53', 'a23a54c41a30a44d22a02c04c00c33c40a52c01'],
    17: ['a24a52c12b13c23c30c45a00a50d11c10a02a42', 'a24b50c22b33a02c10c45c01c31c04c13c30', 'a22d10c42a04c14c11a33b53c03a31a40', 'a24d13b43a50d20a10a53c05a01c32', 'a23c42a04a40a30c00c22d01a02a13a50c33', 'a22c43a41a34c21c30a04a32a00a50c15c10c02', 'a23c43a41a34c21c30a04a32a00a50c15c10c02'],
    18: ['a24a33c20d03c00c22a11c42c35c04', 'a24d13b41a50d20a10a52c05a02c12c44', 'a23c42a04a40a30c00c22d01a02a13a50c33c15', 'a21a50a00c13d10a31c33a40a11c42a34a44a53a03', 'a21a50a00c13d10a31c33a40a11c42a34a53a02', 'a24a54c41a30d22a02c04c00c33c40a52c01c35', 'a24c05c43c44d12c21a03d10c01a13c23a34'],
    19: ['a21a52c32b11c23c00c25a02a50c20a04a40a14', 'a21a52c32b11c23c00c25a50c20a40a14a03', 'a23b51c32b33a01c00c15c11c31c04c03c20c12', 'a24b50c12b33a02c00c01c31c04c13c30c32', 'a22d10c42a04c14c11a33b53c03a31a40c35', 'a24a30b02a11c41d13c00a42a54c35c22', 'a22c42a03a44a32c20c02d11a00a13a50c43c05a34', 'a24c42a03a32c30c02d21a00a50c43c05a34', 'a24c05c43c04c31a02d10c11a12c23a34c32'],
    20: ['a24a33c30d03c10c42a11c22c35c04a01', 'a24c23c00a40b12c20a42c35a50a52a02c11'],
    21: ['a24a33c30d03c00c42a11c22c35c04a01c31', 'a24a33c20d03c00c42a11c22c35c04a01c21', 'a24c05c43c04c31a02d00c11a12c23a34c22c42'],
    22: ['a24d13b41a50d20a10a52c05a02c12c44c45', 'a24c30a00c04a02c41d22a11a43d13c10c35', 'a23a44a10c43c02b50d21c25c30b32', 'a24c23c00a40b13c20a42c45a50a52a03c11a34', 'a24c23c00a40b12c20a42c45a50a52a02c11a34', 'a22a50c21a34d32a04c14c00c33c20a53c01c45a40'],
    23: ['a22d00c42a04c34c11a32b53c03a30a40c35c15', 'a22d00c42a04c24c11a32b53c03a30a40c35c15', 'a24d03b41a50d20a10a52c05a00c02c44c45c21', 'a24d13b42a50d20a10a53c05a00c02c45c31', 'a24d01c44c03c00b50c02c23d20a42a04', 'a23a50c31d02a00c44c03c30a52c11c45a42'],
    24: ['a23a44a10c43c12b50d21c15c20b32a02', 'a23a44a10c43c02b50d21c15c30b32a00'],
    25: ['a22d01c44c03c00b50c02c43d20a41a04c15', 'a22d01c14c03c00b50c02c43d20a41a04c15', 'a24a30b02a11c41d13c40a43a52c35c32a54', 'a24c30a00c04a02c31d32a11a43d13c10c45a50', 'a23a50c31d02a00c44c03c30a52c11c25a42c10', 'a23a50c31d02a00c44c03c30a52c11c35a42c10'],
    26: ['a24c42c20d31a34a53c33c04c40c13c45c12a01'],
    27: ['a24c42c00d21a34a50c43c04c20c23c05c22a02c01'],
    28: ['a24a33b00a10c31d03c30a43a51c35c12a54c32', 'a24a33b00a11c31d03c30a43a50c35c22a54c42']
  };

  /* the least number of moves the board needs */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    var t = L <= 50 ? Math.round(2 + (L - 1) * 12 / 49) : Math.round(15 + (L - 51) * 11 / 49);
    return { level: L, t: t, rounds: t <= 6 ? 3 : t <= 12 ? 2 : 1, slack: L > 50 ? Math.max(3, Math.round(t * (0.5 - (L - 51) * 0.25 / 49))) : 0 };
  }

  function decode(s) {
    var V = [], p = [];
    for (var i = 0; i < s.length; i += 3) {
      var k = 'abcd'.indexOf(s[i]), h = k < 2, len = 2 + (k % 2), r = Number(s[i + 1]), c = Number(s[i + 2]);
      V.push({ h: h, len: len, r: r, c: c }); p.push(h ? c : r);
    }
    return { V: V, p: p };
  }
  function enc(p) { return String.fromCharCode.apply(null, p.map(function (x) { return 48 + x; })); }
  function occupancy(V, p) {
    var occ = []; for (var i = 0; i < n * n; i++) occ.push(-1);
    V.forEach(function (v, id) { for (var k = 0; k < v.len; k++) { var r = v.h ? v.r : p[id] + k, c = v.h ? p[id] + k : v.c; occ[r * n + c] = id; } });
    return occ;
  }
  // how far car id can go: [lowest, highest] start square
  function range(V, p, id, occ) {
    occ = occ || occupancy(V, p);
    var v = V[id], at = function (x) { return v.h ? occ[v.r * n + x] : occ[x * n + v.c]; };
    var lo = p[id], hi = p[id];
    while (lo - 1 >= 0 && at(lo - 1) < 0) lo--;
    while (hi + v.len < n && at(hi + v.len) < 0) hi++;
    return [lo, hi];
  }
  function neighbours(V, p) {
    var occ = occupancy(V, p), out = [];
    V.forEach(function (v, id) {
      var R = range(V, p, id, occ);
      for (var x = R[0]; x <= R[1]; x++) if (x !== p[id]) { var q = p.slice(); q[id] = x; out.push(q); }
    });
    return out;
  }
  /* every position the cars can reach from p, and each one's least number of moves to a free way out */
  function graph(V, p0, cap) {
    var seen = {}, list = [p0], size = 1;
    seen[enc(p0)] = p0;
    for (var qi = 0; qi < list.length; qi++) {
      var nb = neighbours(V, list[qi]);
      for (var j = 0; j < nb.length; j++) {
        var k = enc(nb[j]);
        if (!seen[k]) { if (++size > cap) return null; seen[k] = nb[j]; list.push(nb[j]); }
      }
    }
    var dist = {}, fr = [];
    list.forEach(function (p) { if (p[0] === 0) { dist[enc(p)] = 0; fr.push(p); } });
    for (var d = 1; fr.length; d++) {
      var nx = [];
      fr.forEach(function (p) { neighbours(V, p).forEach(function (q) { var k = enc(q); if (dist[k] === undefined) { dist[k] = d; nx.push(q); } }); });
      fr = nx;
    }
    return { seen: seen, dist: dist };
  }

  // a random car park with k cars (no other car across the red car's row: it could never get past)
  function randomLayout(k, rnd) {
    var V = [{ h: true, len: 2, r: ROW, c: rnd.randInt(2, 4) }], p = [V[0].c];
    var occ = occupancy(V, p);
    for (var t = 0; V.length < k && t < 300; t++) {
      var len = rnd.randInt(0, 9) < 3 ? 3 : 2, h = rnd.randInt(0, 1) === 1;
      var r = h ? rnd.randInt(0, n - 1) : rnd.randInt(0, n - len), c = h ? rnd.randInt(0, n - len) : rnd.randInt(0, n - 1);
      if (h && r === ROW) continue;
      var ok = true;
      for (var i = 0; i < len; i++) if (occ[(h ? r : r + i) * n + (h ? c + i : c)] >= 0) ok = false;
      if (!ok) continue;
      V.push({ h: h, len: len, r: r, c: c }); p.push(h ? c : r);
      occ = occupancy(V, p);
    }
    return { V: V, p: p };
  }

  /* a board that needs exactly t moves: built on the spot for small t; from the bank for larger t (any board of
     the bank that needs t or more, started from one of its positions that needs exactly t) */
  function makePuzzle(sp, rnd, pickBank) {
    var t = sp.t, best = null;
    function from(L) {
      var G = graph(L.V, L.p, 90000);
      if (!G) return null;
      var at = [];
      Object.keys(G.dist).forEach(function (k) { if (G.dist[k] === t) at.push(k); });
      if (!at.length) return null;
      var p = G.seen[at[rnd.randInt(0, at.length - 1)]];
      return { V: L.V.map(function (v, i) { return { h: v.h, len: v.len, r: v.h ? v.r : p[i], c: v.h ? p[i] : v.c }; }), p: p.slice(), t: t, G: G };
    }
    if (t <= 6) {
      var t0 = Date.now();
      while (Date.now() - t0 < 1500) {
        var P = from(randomLayout(Math.min(9, 3 + Math.ceil(t / 2) + rnd.randInt(0, 1)), rnd));
        if (P) return P;
      }
    }
    var codes = [];
    Object.keys(BANK).forEach(function (d) { if (Number(d) >= t) codes = codes.concat(BANK[d]); });
    if (pickBank) codes = pickBank(codes);
    for (var i = 0; i < codes.length; i++) { var Q = from(decode(codes[i])); if (Q) { Q.code = codes[i]; return Q; } }
    return best;
  }

  var COLORS = ['#1a5fd6', '#13893a', '#e0a800', '#8a2fd0', '#e8710a', '#0f8a9d', '#8d6e63', '#5f6f7a', '#c2185b', '#2e7d32', '#3949ab', '#6d4c41', '#00897b'];

  var css = [
    // clipped: the red car driving out must not widen the page (a phone zooms out when the page grows wider)
    '.pk-wrap{--cell:3.2rem;position:relative;flex:none;direction:ltr;padding-left:calc(var(--cell) * .55);overflow:hidden;overflow:clip;}',
    '.pk-board{position:relative;width:calc(6 * var(--cell));height:calc(6 * var(--cell));padding:5px;box-sizing:content-box;',
    'background-color:#d9d6cf;background-image:linear-gradient(#c6c2b8 1px,transparent 1px),linear-gradient(90deg,#c6c2b8 1px,transparent 1px);',
    'background-size:var(--cell) var(--cell);background-position:5px 5px;border:5px solid #6b655b;border-radius:12px;touch-action:none;',
    '-webkit-user-select:none;user-select:none;}',
    // the gate: a gap in the left wall at the red car's row, with a sign outside
    '.pk-gate{position:absolute;left:-5px;width:5px;background:#d9d6cf;}',
    '.pk-sign{position:absolute;left:0;width:calc(var(--cell) * .55);display:grid;place-items:center;font-size:calc(var(--cell) * .55);',
    'font-weight:900;color:var(--c-green);line-height:1;}',
    '.pk-car{position:absolute;box-sizing:border-box;display:flex;border-radius:12px;border:3px solid rgba(0,0,0,.35);',
    'box-shadow:0 3px 0 rgba(0,0,0,.25);cursor:grab;transition:left .16s ease-out,top .16s ease-out,transform .5s ease-in,opacity .5s ease-in;touch-action:none;}',
    '.pk-car.is-drag{transition:none;cursor:grabbing;z-index:3;}',
    '.pk-car.is-v{flex-direction:column;}',
    '.pk-seg{flex:1 1 0;display:grid;place-items:center;color:rgba(255,255,255,.75);font-weight:900;font-size:calc(var(--cell) * .38);line-height:1;padding:0;margin:0;border:0;background:transparent;cursor:inherit;font-family:inherit;}',
    '.pk-roof{position:absolute;inset:22%;border-radius:8px;background:rgba(255,255,255,.28);pointer-events:none;}',
    '.pk-car.is-red{background:var(--c-red);}',
    '.pk-car.is-red .pk-roof{display:grid;place-items:center;background:none;inset:0;font-size:calc(var(--cell) * .62);font-weight:900;color:#fff;}',
    '.pk-car.is-tip{box-shadow:0 0 0 5px var(--c-purple);z-index:2;}',
    '.pk-ghost{position:absolute;border:4px dashed var(--c-purple);border-radius:10px;background:rgba(124,58,237,.1);pointer-events:none;z-index:1;}',
    '.pk-car.is-no{animation:pk-shake .35s;}',
    '.pk-car.is-out{transform:translateX(calc(-3 * var(--cell)));opacity:0;}',
    '@keyframes pk-shake{25%{translate:-4px 0;}75%{translate:4px 0;}}',
    '.pk-count{flex:none;align-self:center;padding:.3rem .6rem;border-radius:999px;background:var(--c-blue-soft);font-weight:800;font-size:1rem;white-space:nowrap;}',
    '.pk-count.is-over{background:var(--c-red-soft);color:var(--c-red);}',
    '.pk-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.pk-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '@media (prefers-reduced-motion: reduce){.pk-car{transition:none;}.pk-car.is-no{animation:none;}}'
  ].join('');

  BrainGames.register({
    id: 'parking',
    name: 'פנו את הדרך',
    skill: 'executive',
    isNew: true,
    maxLevel: 100,
    tagline: 'הזיזו את המכוניות כדי שהמכונית האדומה תצא מהחניון',
    benefit: 'תכנון קדימה, סדר פעולות וגמישות מחשבתית',
    instructions: [
      'המטרה: להוציא את המכונית האדומה (עם החץ) דרך היציאה שבצד הלוח.',
      'כל רכב נוסע רק קדימה ואחורה, בכיוון שבו הוא עומד. רכבים לא עוברים זה דרך זה.',
      'גררו רכב באצבע, או לחצו על אחד הקצוות שלו כדי להזיז אותו משבצת אחת לכיוון הזה.',
      'כתוב בכמה צעדים אפשר לפתור. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // the red car; a car standing in its way (up-down), which cannot go up because of a car at the top
      puzzle: { V: [{ h: true, len: 2, r: 2, c: 2 }, { h: false, len: 2, r: 1, c: 1 }, { h: true, len: 2, r: 0, c: 0 }, { h: false, len: 3, r: 3, c: 4 }], p: [2, 1, 0, 3], t: 2 },
      steps: [
        { say: 'המטרה: להוציא את המכונית האדומה דרך היציאה (החץ הירוק). כל רכב נוסע רק קדימה ואחורה, בכיוון שבו הוא עומד.', show: '.pk-board' },
        { say: 'הרכב המסומן עומד בדרך. למעלה אין לו מקום, אז מורידים אותו: לחצו על הקצה התחתון שלו.',
          tap: function (b) { var c = b.querySelectorAll('.pk-car')[1]; return c && c.lastChild.previousSibling; },
          wait: function (b) { return b.__pk && b.__pk.p[1] === 2; } },
        { say: 'הוא ירד משבצת, אבל עדיין חוסם. לחצו שוב על הקצה התחתון.',
          tap: function (b) { var c = b.querySelectorAll('.pk-car')[1]; return c && c.lastChild.previousSibling; },
          wait: function (b) { return b.__pk && b.__pk.p[1] === 3; },
          why: 'הדרך פנויה! אפשר גם לגרור רכב באצבע, כמה משבצות בבת אחת.' },
        { say: 'עכשיו המכונית האדומה: לחצו על הקצה השמאלי שלה, עד שהיא יוצאת.',
          tap: function (b) { var c = b.querySelector('.pk-car.is-red'); return c && c.firstChild; },
          wait: function (b) { return b.__pk && b.__pk.p[0] === 0; },
          why: 'כל הכבוד! המכונית יצאה. בלוחות הבאים צריך לחשוב איזה רכב להזיז קודם, כדי לפנות מקום לאחרים.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, graph: graph, neighbours: neighbours, decode: decode, enc: enc, range: range, BANK: BANK },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function pickBank(codes) { return ctx.unseenFirst('bank', codes, function (s) { return s; }); }
      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'הוצאתם את המכונית ב-' + good + ' מתוך ' + ROUNDS + ' חניונים בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P;
        if (ctx.tutorial) { P = JSON.parse(JSON.stringify(ctx.tutorial.puzzle)); P.G = graph(P.V, P.p, 90000); }
        else { P = makePuzzle(sp, ctx, pickBank); if (P.code) ctx.markSeen('bank', [P.code], function (s) { return s; }); }
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        var V = P.V, p = P.p.slice(), past = [], moves = 0, lastCar = -1, done = false, hints = 0, tip = -1, picked = 0, overSaid = false;
        var limit = 0; // no move limit: every car out is a success, in any number of moves (user)
        root.__pk = { V: V, p: p, t: P.t }; // read by the tutorial and the automated tests
        var cars = V.map(function (v, id) {
          var segs = [];
          for (var k = 0; k < v.len; k++) (function (k) {
            var mark = k === 0 ? (v.h ? '‹' : '˄') : k === v.len - 1 ? (v.h ? '›' : '˅') : '';
            segs.push(el('button', { class: 'pk-seg', type: 'button', tabindex: k === 0 ? '0' : '-1',
              'aria-label': (id === 0 ? 'המכונית האדומה' : 'רכב') + ', ' + (k === 0 ? (v.h ? 'להזיז שמאלה' : 'להזיז למעלה') : k === v.len - 1 ? (v.h ? 'להזיז ימינה' : 'להזיז למטה') : 'אמצע'),
              onclick: function () { if (Date.now() - dragEnd < 400) return; picked = id; if (k === 0) step(id, -1); else if (k === v.len - 1) step(id, 1); } }, id === 0 ? '' : mark));
          })(k);
          segs.push(el('span', { class: 'pk-roof', 'aria-hidden': 'true' }, id === 0 ? '⬅' : '')); // an arrow to the gate (a car picture faces different ways on different phones)
          var c = el('div', { class: 'pk-car' + (v.h ? '' : ' is-v') + (id === 0 ? ' is-red' : ''), 'data-id': id,
            style: { background: id === 0 ? '' : COLORS[(id - 1) % COLORS.length] } }, segs);
          return c;
        });
        var board = el('div', { class: 'pk-board' }, cars.concat([el('span', { class: 'pk-gate', 'aria-hidden': 'true' })]));
        var sign = el('span', { class: 'pk-sign', 'aria-label': 'יציאה' }, '⬅');
        var wrap = el('div', { class: 'pk-wrap' }, [sign, board]);
        var countEl = el('span', { class: 'pk-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var acts = el('div', { class: 'g-actions pk-acts' }, [countEl, hintBtn, undoBtn, resetBtn]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [acts]));
        ctx.setStatus('גררו רכב, או לחצו על קצה שלו. אפשר לפתור ב-' + P.t + ' צעדים' + (limit ? ' (עד ' + limit + ' נחשב)' : ''));
        draw();
        // sized at once (the board is on the page already): drawn first at the default size, a new board would stand
        // wider than a phone for a moment, and the phone would zoom out; sized again after the status line settles
        function fit() { ctx.fitSize(wrap, '--cell', 'min(calc((100vw - 2.6rem - 20px) / 6.55), 5.6rem)', 34); }
        fit(); setTimeout(fit, 0);

        function cellPx() { return (board.clientWidth - 10) / n; }
        function place(id, x) {
          var v = V[id], c = cellPx();
          var r = v.h ? v.r : x, col = v.h ? x : v.c;
          cars[id].style.left = (5 + col * c + 2) + 'px'; cars[id].style.top = (5 + r * c + 2) + 'px';
          cars[id].style.width = ((v.h ? v.len : 1) * c - 4) + 'px'; cars[id].style.height = ((v.h ? 1 : v.len) * c - 4) + 'px';
        }
        function draw() {
          V.forEach(function (v, id) { place(id, p[id]); cars[id].classList.toggle('is-tip', id === tip); });
          if (tip >= 0 && tipTo >= 0) {
            if (!ghost) { ghost = el('span', { class: 'pk-ghost', 'aria-hidden': 'true' }); board.appendChild(ghost); }
            var gv = V[tip], gc = cellPx(), gr = gv.h ? gv.r : tipTo, gcol = gv.h ? tipTo : gv.c;
            ghost.hidden = false;
            ghost.style.left = (5 + gcol * gc + 2) + 'px'; ghost.style.top = (5 + gr * gc + 2) + 'px';
            ghost.style.width = ((gv.h ? gv.len : 1) * gc - 4) + 'px'; ghost.style.height = ((gv.h ? 1 : gv.len) * gc - 4) + 'px';
          } else if (ghost) ghost.hidden = true;
          var gate = board.querySelector('.pk-gate'), c = cellPx();
          gate.style.top = (5 + ROW * c) + 'px'; gate.style.height = c + 'px';
          sign.style.top = (5 + 5 + ROW * c) + 'px'; sign.style.height = c + 'px';
          countEl.textContent = 'צעדים ' + moves + (limit ? '/' + limit : '');
          countEl.classList.toggle('is-over', !!limit && moves > limit);
          undoBtn.disabled = done || !past.length;
          resetBtn.disabled = done || !past.length;
          hintBtn.disabled = done;
        }
        if (window.ResizeObserver) new ResizeObserver(function () { if (board.isConnected && !drag) draw(); }).observe(board);

        function moveTo(id, x) {
          if (x === p[id]) return;
          var old = p[id];
          past.push({ p: p.slice(), moves: moves, last: lastCar });
          if (id !== lastCar) moves++;
          lastCar = id; p[id] = x; root.__pk.p = p;
          // on the way to the hint's place (tap by tap) the mark stays
          if (!(id === tip && (tipTo - x) * (tipTo - old) > 0 && Math.abs(tipTo - x) < Math.abs(tipTo - old))) { tip = -1; tipTo = -1; }
          ctx.sound('tap');
          draw();
          if (limit && moves > limit && !overSaid) { overSaid = true; ctx.setStatus('עברתם את ' + limit + ' הצעדים. סיימו את הלוח, אבל הפעם הוא לא ייחשב'); }
          if (p[0] === 0) solved();
        }
        function no(id, msg) {
          ctx.sound('bad');
          cars[id].classList.remove('is-no'); void cars[id].offsetWidth; cars[id].classList.add('is-no');
          ctx.setStatus(msg);
        }
        function step(id, d) {
          if (done) return;
          var R = range(V, p, id), x = p[id] + d;
          if (x < R[0] || x > R[1]) {
            no(id, id === 0 && d > 0 ? 'המכונית האדומה צריכה לנסוע לכיוון היציאה, לצד השני' : 'אין לרכב הזה מקום לזוז לכיוון הזה: משהו עומד לו בדרך או שזה סוף הלוח');
            return;
          }
          moveTo(id, x);
        }
        // keyboard: the arrow keys move the car last touched, along its own direction
        ctx.arrows(function (dx, dy) { if (done) return; var v = V[picked]; if (v.h && dx) step(picked, dx); else if (!v.h && dy) step(picked, dy); });

        // dragging a car: it follows the finger along its direction, as far as it is free, and stops on a square
        var drag = null, dragEnd = 0;
        board.addEventListener('pointerdown', function (e) {
          if (done) return;
          var c = e.target.closest && e.target.closest('.pk-car');
          if (!c) return;
          var id = Number(c.getAttribute('data-id'));
          drag = { id: id, x0: e.clientX, y0: e.clientY, p0: p[id], R: range(V, p, id), moved: false, at: p[id] };
          picked = id;
        });
        function onMove(e) {
          if (!drag) return;
          var v = V[drag.id], dpx = v.h ? e.clientX - drag.x0 : e.clientY - drag.y0;
          if (!drag.moved && Math.abs(dpx) < 8) return;
          if (!drag.moved) { drag.moved = true; cars[drag.id].classList.add('is-drag'); }
          e.preventDefault();
          var x = Math.max(drag.R[0], Math.min(drag.R[1], drag.p0 + dpx / cellPx()));
          drag.at = x;
          var c = cellPx();
          if (v.h) cars[drag.id].style.left = (5 + x * c + 2) + 'px'; else cars[drag.id].style.top = (5 + x * c + 2) + 'px';
        }
        function onUp() {
          if (!drag) return;
          var D = drag; drag = null;
          if (!D.moved) return; // a tap: the button's own click moves it
          dragEnd = Date.now();
          cars[D.id].classList.remove('is-drag');
          var x = Math.round(D.at);
          if (x === p[D.id]) draw(); else moveTo(D.id, x);
        }
        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        root.__pkOff = function () { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); };

        function undo() {
          if (done || !past.length) return;
          var s = past.pop(); for (var i = 0; i < p.length; i++) p[i] = s.p[i];
          moves = s.moves; lastCar = s.last; tip = -1;
          ctx.sound('tap'); draw();
        }
        function reset() {
          if (done || !past.length) return;
          for (var i = 0; i < p.length; i++) p[i] = P.p[i];
          past = []; moves = 0; lastCar = -1; tip = -1;
          ctx.sound('tap'); draw(); ctx.setStatus('מתחילים מההתחלה. אפשר לפתור ב-' + P.t + ' צעדים');
        }
        function solved() {
          done = true; draw();
          root.__pkOff();
          setTimeout(function () { cars[0].classList.add('is-out'); }, 120);
          var over = limit && moves > limit, ok = hints <= 2 && !over;
          if (ok) good++;
          var msg = moves <= P.t ? 'יצאה! ב-' + moves + ' צעדים, הכי מעט שאפשר' : 'יצאה! ב-' + moves + ' צעדים. אפשר ' + (ok ? 'גם' : 'היה') + ' ב-' + P.t + '.';
          if (!ok && !over) msg += ' (בעזרת ' + hints + ' רמזים)';
          // not counted, but solved: said warmly with the happy sound (user), and on after a tap
          if (!ok) { ctx.cheer('כל הכבוד, הרכב יצא! 👏 ' + (over ? 'אפשר היה גם ב-' + P.t + ' צעדים. בפעם הבאה ננסה, כדי שייספר' : 'בפעם הבאה ננסה עם פחות רמזים, כדי שייספר')); ctx.next('ממשיכים ←', acts).then(nextRound); return; }
          ctx.setStatus(msg);
          ctx.feedback(true).then(function () {
            // the fewest: on at once; more: 'אפשר גם ב-' long enough to read
            return ctx.wait(moves <= P.t ? 1500 : ctx.readMs(msg) + 1500);
          }).then(nextRound);
        }
        /* a hint marks the car that has to move now on a shortest way (not where to) */
        /* a hint: the next move of a shortest way out (purple: the car; purple dashes: where it stops), which way, how far
           and why */
        var tipTo = -1, ghost = null;
        function hint() {
          if (done) return;
          hints++;
          var d = P.G.dist[enc(p)];
          var R0 = range(V, p, 0);
          var go = null;
          if (R0[0] === 0) go = { id: 0, x: 0 };
          else {
            var nb = neighbours(V, p), best = null;
            nb.forEach(function (q) {
              if (P.G.dist[enc(q)] !== d - 1) return;
              var id = -1; for (var j = 0; j < p.length; j++) if (q[j] !== p[j]) id = j;
              var v = V[id], inWay = id !== 0 && !v.h && v.c < p[0] && v.r <= ROW && v.r + v.len > ROW;
              var score = (id === 0 ? 0 : inWay ? 1 : 2) * 100 + Math.abs(q[id] - p[id]);
              if (!best || score < best.score) best = { id: id, x: q[id], score: score, inWay: inWay };
            });
            if (!best) return;
            go = best;
          }
          tip = go.id; tipTo = go.x; draw();
          var v = V[go.id], k = Math.abs(go.x - p[go.id]), back = go.x < p[go.id];
          var dir = v.h ? (back ? 'שמאלה' : 'ימינה') : (back ? 'למעלה' : 'למטה');
          var how = (k === 1 ? 'משבצת אחת' : k + ' משבצות') + ' ' + dir + ', עד המקום המקווקו';
          var end = v.h ? (back ? 'השמאלי' : 'הימני') : (back ? 'העליון' : 'התחתון');
          var tap = 'גררו ' + (go.id === 0 ? 'אותה' : 'אותו') + ' לשם, או לחצו ' + (k === 1 ? 'פעם אחת' : k + ' פעמים') + ' על הקצה ' + end + ' ' + (go.id === 0 ? 'שלה' : 'שלו') + '.';
          var why = go.id === 0 ? (R0[0] === 0 ? 'הדרך שלה אל היציאה פנויה' : 'זה מקרב אותה ליציאה, ומשם הדרך תיפתח')
            : go.inWay ? 'הוא עומד בדרך של המכונית האדומה, ושם הוא כבר לא חוסם אותה'
            : 'כך הוא מפנה מקום לרכב אחר שחוסם את האדומה';
          var rest = d - 1;
          ctx.setStatus('רמז: הזיזו את ' + (go.id === 0 ? 'המכונית האדומה' : 'הרכב הסגול') + ' ' + how + ': ' + why +
            (rest > 0 ? ' (בדרך הקצרה ביותר נשארו אחר כך ' + (rest === 1 ? 'צעד אחד' : rest + ' צעדים') + ')' : '') + '. ' + tap);
          setTimeout(fit, 0);
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); if (root.__pkOff) root.__pkOff(); };
    }
  });
})();
