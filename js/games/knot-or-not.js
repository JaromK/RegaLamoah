/* קשר או לא? — a drawing of a tangled rope, with a hand at each end. If both ends are pulled, does the rope tie into a
   real knot, or does it come loose? Look at every crossing along the rope: when it goes over, under, over, under…
   all the way, it is a knot; when somewhere it goes over twice in a row (or under twice), this drawing comes loose.
   The answer is not guessed from that rule: it is computed (the Kauffman bracket of the drawing, which is 1 exactly
   for a rope that comes loose at these sizes); the boards are chosen so the rule holds. A hint, and every answer,
   number the places the rope passes a crossing, from the left hand on (1 over, 2 under, …: no colour key to learn).
   Spatial perception and attention. Untimed. */
(function () {
  'use strict';

  /* n: lanes the rope runs along (back and forth), c: how many crossings, flips: crossings turned the other way in a
     rope that comes loose (fewer = harder to spot) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L > 50) return L <= 75 ? { level: L, n: 5, c: [7, 9], flips: 1 } : { level: L, n: 5, c: [9, 11], flips: 1 };
    if (L <= 10) return { level: L, n: 3, c: [3, 4], flips: 2 };
    if (L <= 25) return { level: L, n: 3, c: [4, 6], flips: 2 };
    if (L <= 40) return { level: L, n: 5, c: [5, 7], flips: 1 };
    return { level: L, n: 5, c: [6, 8], flips: 1 };
  }

  /* ---- the rope maths: a smooth curve through points, where it crosses itself, and whether it is knotted ---- */
  // crossings of a polyline with itself: {s1, s2 (positions along it), x, y, a, b (segment directions)}
  function crossings(L) {
    var X = [];
    for (var i = 0; i < L.length - 1; i++) for (var j = i + 2; j < L.length - 1; j++) {
      var p = L[i], r = [L[i + 1][0] - p[0], L[i + 1][1] - p[1]], q = L[j], s = [L[j + 1][0] - q[0], L[j + 1][1] - q[1]];
      var den = r[0] * s[1] - r[1] * s[0];
      if (Math.abs(den) < 1e-12) continue;
      var t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / den, u = ((q[0] - p[0]) * r[1] - (q[1] - p[1]) * r[0]) / den;
      if (t >= 0 && t < 1 && u >= 0 && u < 1) X.push({ s1: i + t, s2: j + u, x: p[0] + t * r[0], y: p[1] + t * r[1], a: r, b: s });
    }
    return X;
  }
  /* over[k] = true when the rope's FIRST passage (s1) of crossing k goes over. Returns true when knotted.
     Kauffman bracket from the crossings (the ends are joined far outside: no new crossing) */
  function knotted(X, over) {
    var c = X.length;
    if (c < 3) return false; // fewer than 3 crossings never make a knot
    var pass = [];
    X.forEach(function (x, k) { pass.push({ s: x.s1, k: k, first: true }, { s: x.s2, k: k, first: false }); });
    pass.sort(function (a, b) { return a.s - b.s; });
    var idx = {};
    pass.forEach(function (p, n) { idx[p.k + (p.first ? 'a' : 'b')] = n; });
    var M = 2 * c, cr = [], writhe = 0;
    X.forEach(function (x, k) {
      var o1 = over[k];
      var po = idx[k + (o1 ? 'a' : 'b')], pu = idx[k + (o1 ? 'b' : 'a')];
      var o = o1 ? x.a : x.b, u = o1 ? x.b : x.a;
      // math orientation (y up)
      var O = [o[0], -o[1]], U = [u[0], -u[1]];
      var ui = (pu - 1 + M) % M, uo = pu, oi = (po - 1 + M) % M, oo = po;
      var cr1 = (-U[0]) * O[1] - (-U[1]) * O[0]; // is +o counter-clockwise from -u?
      var b = cr1 > 0 ? oo : oi, d = cr1 > 0 ? oi : oo;
      cr.push([ui, b, uo, d]);
      writhe += (U[0] * O[1] - U[1] * O[0]) > 0 ? -1 : 1;
    });
    // bracket: polynomial in A as {exp: coef}
    var poly = {};
    for (var st = 0; st < (1 << c); st++) {
      var par = []; for (var e = 0; e < M; e++) par.push(e);
      var find = function (x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
      var join = function (x, y) { par[find(x)] = find(y); };
      var nA = 0;
      for (var k = 0; k < c; k++) {
        var q = cr[k];
        if (st & (1 << k)) { join(q[0], q[1]); join(q[2], q[3]); nA++; } else { join(q[0], q[3]); join(q[1], q[2]); }
      }
      var loops = 0; for (e = 0; e < M; e++) if (find(e) === e) loops++;
      // A^(nA - nB) * d^(loops - 1), d = -A^2 - A^-2
      var term = {}; term[nA - (c - nA)] = 1;
      for (var l = 1; l < loops; l++) {
        var nt = {};
        Object.keys(term).forEach(function (ex) { ex = +ex; nt[ex + 2] = (nt[ex + 2] || 0) - term[ex]; nt[ex - 2] = (nt[ex - 2] || 0) - term[ex]; });
        term = nt;
      }
      Object.keys(term).forEach(function (ex) { poly[ex] = (poly[ex] || 0) + term[ex]; });
    }
    // f = (-A^3)^(-w) <K>: the unknot gives exactly 1
    var sgn = writhe % 2 === 0 ? 1 : -1, sh = -3 * writhe, f = {};
    Object.keys(poly).forEach(function (ex) { if (poly[ex]) f[+ex + sh] = poly[ex] * sgn; });
    var keys = Object.keys(f).filter(function (k) { return f[k] !== 0; });
    return !(keys.length === 1 && +keys[0] === 0 && f[keys[0]] === 1);
  }

  var W = 100, GAP = 19, X0 = 12, X1 = 88;
  // where along the rope each crossing is met: [{ s, k, first }] sorted
  function passages(X) {
    var p = [];
    X.forEach(function (x, k) { p.push({ s: x.s1, k: k, first: true }, { s: x.s2, k: k, first: false }); });
    return p.sort(function (a, b) { return a.s - b.s; });
  }

  /* The rope runs along n lanes, back and forth: from the left hand on the top lane to the right, round a bend down,
     back to the left, … to the right hand on the bottom lane. In each column two neighbouring lanes swap places (an X),
     so every crossing stands alone and clear. cols[j] = the upper lanes of the X's in column j. Returns the rope as a
     line of points, or null when the lanes do not join into one rope. */
  function braidRope(n, cols) {
    var m = cols.length, cw = (X1 - X0) / m, H = 2 * 6 + (n - 1) * GAP;
    var y = function (i) { return 6 + i * GAP; };
    // how lanes move through column j
    function through(j, lane) {
      for (var q = 0; q < cols[j].length; q++) { if (cols[j][q] === lane) return lane + 1; if (cols[j][q] + 1 === lane) return lane - 1; }
      return lane;
    }
    var L = [[X0 - 12, y(0)], [X0, y(0)]], lane = 0, dir = 1, used = 0;
    for (var guard = 0; guard < n; guard++) {
      used++;
      for (var k = 0; k < m; k++) {
        var j = dir > 0 ? k : m - 1 - k, xa = X0 + j * cw, xb = xa + cw;
        if (dir < 0) { var tmp = xa; xa = xb; xb = tmp; }
        var to = through(j, lane);
        if (to === lane) L.push([xb, y(lane)]);
        else for (var t = 1; t <= 16; t++) { var f = t / 16, e = (1 - Math.cos(Math.PI * f)) / 2; L.push([xa + (xb - xa) * f, y(lane) + (y(to) - y(lane)) * e]); }
        lane = to;
      }
      // at the right end: the bottom lane is the right hand; on the left side lane 0 is the left hand (a closed loop)
      if (dir > 0 && lane === n - 1) { L.push([X1 + 12, y(lane)]); return used === n ? { L: L, H: H } : null; }
      if (dir < 0 && lane === 0) return null;
      // a bend to the partner lane: (0,1), (2,3)… on the right; (1,2), (3,4)… on the left
      var other = dir > 0 ? (lane % 2 === 0 ? lane + 1 : lane - 1) : (lane % 2 === 1 ? lane + 1 : lane - 1);
      if (other < 0 || other >= n) return null;
      var cx = dir > 0 ? X1 : X0, cy = (y(lane) + y(other)) / 2, r = GAP / 2, sgn = other > lane ? 1 : -1;
      for (t = 1; t <= 12; t++) { var an = Math.PI * t / 12; L.push([cx + dir * r * Math.sin(an), cy - sgn * r * Math.cos(an)]); }
      lane = other; dir = -dir;
    }
    return null;
  }

  /* knot: true for a real knot (the rope goes over and under by turns all along), false for one that comes loose */
  function makePuzzle(sp, knot, rnd) {
    for (var t = 0; t < 3000; t++) {
      var c = rnd.randInt(sp.c[0], sp.c[1]), cols = [], left = c;
      // one X a column on 3 lanes; on 5 lanes sometimes two (lanes 0–1 and 2–3, or 1–2 and 3–4)
      while (left > 0) {
        var two = sp.n >= 5 && left >= 2 && rnd.randInt(0, 1) === 0;
        if (two) { cols.push(rnd.randInt(0, 1) ? [0, 2] : [1, 3]); left -= 2; }
        else { cols.push([rnd.randInt(0, sp.n - 2)]); left--; }
      }
      var R = braidRope(sp.n, cols);
      if (!R) continue;
      var L = R.L, X = crossings(L);
      if (X.length !== c) continue;
      var P = passages(X), alt = X.map(function (x, k) { return P.findIndex(function (p) { return p.k === k && p.first; }) % 2 === 0; });
      if (knot) {
        if (!knotted(X, alt)) continue; // an alternating drawing with a loose twist in it: not a fair board
        return { L: L, H: R.H, X: X, over: alt, knot: true };
      }
      // turn a few crossings the other way, until this drawing comes loose
      for (var tr = 0; tr < 12; tr++) {
        var ov = alt.slice();
        rnd.shuffle(X.map(function (x, k) { return k; })).slice(0, sp.flips).forEach(function (k) { ov[k] = !ov[k]; });
        if (!knotted(X, ov)) return { L: L, H: R.H, X: X, over: ov, knot: false };
      }
    }
    return null;
  }

  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, at) { var e = document.createElementNS(SVGNS, tag); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }
  function pathOf(L, from, to) {
    var d = '';
    for (var i = Math.max(0, Math.floor(from)); i <= Math.min(L.length - 1, Math.ceil(to)); i++) d += (d ? ' L' : 'M') + L[i][0].toFixed(2) + ',' + L[i][1].toFixed(2);
    return d;
  }

  var css = [
    '.ko-wrap{--ko-w:21rem;width:var(--ko-w);max-width:100%;margin-inline:auto;}',
    '.ko-svg{display:block;width:100%;height:auto;overflow:visible;direction:ltr;}',
    '.ko-svg path{fill:none;stroke-linecap:round;stroke-linejoin:round;}',
    '.ko-halo{stroke:var(--surface);stroke-width:7.5;}',
    '.ko-out{stroke:#5a3612;stroke-width:4.2;}',
    '.ko-in{stroke:#d49a5a;stroke-width:2.2;}',
    '.ko-hand{font-size:9px;}',
    // a number on the rope just before it passes a crossing (1, 2, 3… from the left hand)
    '.ko-num circle{fill:#fff;stroke:var(--c-purple);stroke-width:.7;}',
    '.ko-num text{font-size:4.6px;font-weight:900;fill:var(--ink);text-anchor:middle;dominant-baseline:central;font-family:inherit;}',
    '.ko-num.is-ring circle{fill:var(--c-yellow-soft);stroke-width:1.2;}',
    '.ko-ring{fill:none;stroke:var(--c-purple);stroke-width:1.2;}',
    '.ko-hit{fill:transparent;pointer-events:none;}',
    '.ko-choices{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;width:100%;max-width:26rem;margin-inline:auto;}',
    '.ko-choices .g-choice{min-height:3.4rem;font-size:1.25rem;font-weight:800;}'
  ].join('');

  BrainGames.register({
    id: 'knot-or-not',
    name: 'קשר או לא?',
    skill: 'perception',
    isNew: true,
    maxLevel: 100,
    tagline: 'מושכים את שני קצות החבל: האם נוצר קשר, או שהחבל נפתח?',
    benefit: 'תפיסה מרחבית, קשב לפרטים ודמיון',
    instructions: [
      'בציור חבל מסובך, ויד בכל קצה. אם מושכים את שתי הידיים, האם נוצר קשר אמיתי, או שהחבל נפתח לקו ישר?',
      'עקבו אחרי החבל מקצה לקצה, ובדקו בכל הצלבה אם הוא עובר מעל או מתחת.',
      'אם לאורך כל החבל הוא עובר לסירוגין, מעל, מתחת, מעל, מתחת: יש קשר. אם במקום כלשהו הוא עובר פעמיים ברצף מעל (או פעמיים מתחת): בציורים שלנו החבל נפתח.',
      'הרמז ממספר את ההצלבות לאורך החבל מהיד השמאלית, ואומר בכל אחת אם החבל עובר מעל או מתחת. אין שעון.'
    ],
    css: css,
    /* short steps, so the bubble stays under the rope and never covers it */
    tutorial: { level: 1, free: true, steps: [
      { say: 'מושכים את שתי הידיים ✋: האם החבל נקשר, או נפתח לקו ישר? כדי לדעת, בודקים כל הצלבה.', show: '.ko-svg' },
      { say: 'בהצלבה המסומנת: החבל השלם עובר מעל, והחבל שנקטע (יש בו רווח) עובר מתחת.',
        show: function (b) { return b.querySelector('.ko-hit.is-first'); } },
      { say: function (b) { return 'עוברים לאורך החבל מהיד השמאלית, לפי המספרים: ' + (b.__koSeq || '') + '.'; }, show: '.ko-svg' },
      { say: 'מעל ומתחת לסירוגין, כל הדרך: זה קשר. לחצו "יש קשר".', tap: '[data-tut="answer"]',
        why: 'נכון! כשמושכים, הלולאות ננעלות זו בזו, ונוצר קשר.' },
      { say: 'ואם במקום כלשהו החבל עובר פעמיים ברצף מעל, או פעמיים מתחת? שם הלולאה מחליקה החוצה, והחבל נפתח.' }
    ] },
    _model: { spec: spec, makePuzzle: makePuzzle, knotted: knotted, crossings: crossings, passages: passages, braidRope: braidRope },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : 6, round = 0, good = 0;
      var plan = ctx.shuffle([true, true, true, false, false, false]); // as many knots as loose ropes

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'זיהיתם נכון ' + good + ' מתוך ' + ROUNDS + ' חבלים' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = null;
        P = ctx.noRepeat(function () { return makePuzzle(ctx.tutorial ? { n: 3, c: [3, 3], flips: 1 } : sp, ctx.tutorial ? true : plan[round - 1], ctx); }); // not a rope played lately
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__ko = P; // read by the automated tests
        var L = P.L, X = P.X, PS = passages(X), hints = 0, done = false;
        var svg = svgEl('svg', { class: 'ko-svg', viewBox: '-9 -2 ' + (W + 18) + ' ' + (P.H + 4), role: 'img', 'aria-label': 'חבל מסובך עם ' + X.length + ' הצלבות' });
        var whole = pathOf(L, 0, L.length - 1);
        ['ko-out', 'ko-in'].forEach(function (c) { svg.appendChild(svgEl('path', { class: c, d: whole })); });
        // at each crossing the strand that goes over is drawn again on top, with a gap cut around it
        X.forEach(function (x, k) {
          var s = P.over[k] ? x.s1 : x.s2, d = pathOf(L, s - 3.2, s + 3.2);
          ['ko-halo', 'ko-out', 'ko-in'].forEach(function (c) { svg.appendChild(svgEl('path', { class: c, d: d })); });
        });
        [[0, 'l'], [L.length - 1, 'r']].forEach(function (e) {
          var p = L[e[0]], t = svgEl('text', { class: 'ko-hand', x: e[1] === 'l' ? p[0] - 9 : p[0] + 1, y: p[1] + 3.2 });
          t.textContent = '✋'; svg.appendChild(t);
        });
        // a mark on each crossing (unseen) that the tutorial can point at; is-first: the first one from the left hand
        X.forEach(function (x, k) { svg.appendChild(svgEl('circle', { class: 'ko-hit' + (PS[0] && PS[0].k === k ? ' is-first' : ''), cx: x.x, cy: x.y, r: 9 })); });
        var marks = svgEl('g', {}); svg.appendChild(marks);
        var yes = el('button', { class: 'g-choice', type: 'button', onclick: function () { answer(true, yes); } }, '🪢 יש קשר');
        var no = el('button', { class: 'g-choice', type: 'button', onclick: function () { answer(false, no); } }, '〰️ נפתח');
        if (ctx.tutorial) { (P.knot ? yes : no).setAttribute('data-tut', 'answer'); }
        var row = el('div', { class: 'ko-choices' }, [yes, no]);
        var wrap = el('div', { class: 'ko-wrap' }, [svg]);
        root.appendChild(wrap);
        root.appendChild(row);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var acts = el('div', { class: 'g-actions' }, [hintBtn]);
        root.appendChild(acts);
        ctx.setStatus('מושכים את שתי הידיים: האם נוצר קשר?');
        root.__koSeq = seq(PS.length);
        if (ctx.tutorial) nums(PS.length);
        setTimeout(function () { ctx.fitSize(wrap, '--ko-w', 'min(100%, 40rem)', 200); }, 0);

        // a number on the rope a little before each of the first n crossings it passes (1, 2, 3… from the left hand),
        // away from the gap so the gap stays in sight; ring: the numbers to circle
        function nums(n, ring) {
          marks.innerHTML = '';
          PS.slice(0, n).forEach(function (p, i) {
            var at = L[Math.max(0, Math.round(p.s - 5))], on = ring && ring.indexOf(i) !== -1;
            var g = svgEl('g', { class: 'ko-num' + (on ? ' is-ring' : '') });
            if (on) g.appendChild(svgEl('circle', { class: 'ko-ring', cx: at[0], cy: at[1], r: 5.4 }));
            g.appendChild(svgEl('circle', { cx: at[0], cy: at[1], r: 3.5 }));
            var t = svgEl('text', { x: at[0], y: at[1] }); t.textContent = String(i + 1); g.appendChild(t);
            marks.appendChild(g);
          });
        }
        function isOver(i) { return P.over[PS[i].k] === PS[i].first; }
        // "1 מעל, 2 מתחת, 3 מעל…" for the first n numbers
        function seq(n) { return PS.slice(0, n).map(function (p, i) { return (i + 1) + ' ' + (isOver(i) ? 'מעל' : 'מתחת'); }).join(', '); }
        // where the rope goes over twice in a row (or under twice): the first such pair along it
        function sameTwice() {
          for (var i = 0; i + 1 < PS.length; i++) {
            var a = P.over[PS[i].k] === PS[i].first, b = P.over[PS[i + 1].k] === PS[i + 1].first;
            if (a === b) return { i: i, over: a };
          }
          return null;
        }
        /* a hint: the crossings numbered from the left hand up to the place that decides, and the answer: two "over" (or two
           "under") in a row, ringed, and the rope comes undone; over and under in turn all the way, and it is a knot */
        function hint() {
          if (done) return;
          hints++;
          var tw = sameTwice();
          var n = tw ? tw.i + 2 : PS.length;
          nums(n, tw ? [tw.i, tw.i + 1] : null);
          var said = PS.slice(0, n).map(function (p, i) { return (i + 1) + ' ' + (isOver(i) ? 'מעל' : 'מתחת'); });
          var list = n > 4 ? '… ' + said.slice(-4).join(', ') : said.join(', ');
          if (tw) ctx.setStatus('רמז: מהיד השמאלית: ' + list + '. בהצלבות ' + (tw.i + 1) + ' ו-' + (tw.i + 2) + ' (בעיגול) החבל עובר פעמיים ברצף ' + (tw.over ? 'מעל' : 'מתחת') + ': שם הלולאה מחליקה החוצה, והחבל נפתח. לחצו על "' + no.textContent + '".');
          else ctx.setStatus('רמז: מהיד השמאלית: ' + list + '. כל הדרך מעל ומתחת לסירוגין: כשמושכים, הלולאות ננעלות זו בזו, ויש קשר. לחצו על "' + yes.textContent + '".');
          hintBtn.disabled = true;
        }
        function answer(said, b) {
          if (done) return;
          done = true; hintBtn.disabled = true;
          var ok = said === P.knot;
          yes.disabled = no.disabled = true;
          b.classList.add(ok ? 'is-correct' : 'is-wrong');
          if (!ok) (P.knot ? yes : no).classList.add('is-correct');
          var tw = P.knot ? null : sameTwice();
          nums(PS.length, tw ? [tw.i, tw.i + 1] : null);
          if (ok && hints <= 1) good++;
          var why = P.knot ? 'יש קשר: לפי המספרים, החבל עובר מעל ומתחת לסירוגין כל הדרך. כשמושכים, הלולאות ננעלות זו בזו.'
            : 'החבל נפתח: ב-' + (tw.i + 1) + ' וב-' + (tw.i + 2) + ' (בעיגולים) הוא עובר פעמיים ברצף ' + (tw.over ? 'מעל' : 'מתחת') + '. שם הלולאה מחליקה החוצה, וכשמושכים הכול נפתח.';
          ctx.setStatus((ok ? 'נכון! ' : '') + why);
          ctx.feedback(ok).then(function () { return ok ? ctx.wait(ctx.readMs(why)) : ctx.next('הבנתי, ממשיכים', acts); }).then(nextRound);
        }
      }

      nextRound();
    }
  });
})();
