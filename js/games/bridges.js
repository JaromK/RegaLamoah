/* גשרים — islands with numbers. Join them with straight bridges (across or down, one or two between the same two
   islands) so every island has as many bridges as its number, no bridges cross, and all the islands are joined
   into one. Any arrangement that keeps the rules counts. Logic, planning. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = board side, k = islands. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    // 51–100: more islands and a fourth loop (9 × 9 stays the largest board: islands must stay big on a phone)
    if (L > 50) return { n: 9, k: L <= 75 ? 17 : 18, loops: 4, hard: 1 };
    // harder than before (user request): more islands on bigger boards, and from level 13 extra bridges that close
    // loops, so fewer moves are forced; still exactly one solution
    // hard = share of boards that the obvious rules alone cannot finish (they need looking ahead: "if I join these,
    // that group is cut off")
    if (L <= 4) return { n: 6, k: 5, loops: 0, hard: 0 };
    if (L <= 8) return { n: 7, k: 7, loops: 0, hard: 0 };
    if (L <= 12) return { n: 7, k: 9, loops: 0, hard: 0.2 };
    if (L <= 18) return { n: 8, k: 10, loops: 1, hard: 0.5 };
    if (L <= 25) return { n: 8, k: 12, loops: 1, hard: 0.6 };
    if (L <= 32) return { n: 9, k: 13, loops: 2, hard: 0.8 };
    if (L <= 38) return { n: 9, k: 15, loops: 2, hard: 0.9 };
    if (L <= 45) return { n: 9, k: 16, loops: 3, hard: 1 }; // 9 × 9 at most: the islands stay big enough on a phone
    return { n: 9, k: 17, loops: 3, hard: 1 };
  }

  /* islands: [{ r, c, need }]; edges: [{ a, b, horiz, cells: [i…] }] between islands that see each other */
  function edgesOf(n, islands) {
    var at = {}; islands.forEach(function (s, i) { at[s.r * n + s.c] = i; });
    var out = [];
    islands.forEach(function (s, i) {
      [[0, 1], [1, 0]].forEach(function (d) {
        var cells = [], r = s.r + d[0], c = s.c + d[1];
        while (r < n && c < n && at[r * n + c] === undefined) { cells.push(r * n + c); r += d[0]; c += d[1]; }
        if (r < n && c < n && cells.length) out.push({ a: i, b: at[r * n + c], horiz: d[0] === 0, cells: cells });
      });
    });
    return out;
  }
  function crosses(e, f) { return e.horiz !== f.horiz && e.cells.some(function (x) { return f.cells.indexOf(x) !== -1; }); }
  function connected(islands, edges, val) {
    var seen = { 0: true }, stack = [0];
    while (stack.length) {
      var i = stack.pop();
      edges.forEach(function (e, k) {
        if (!val[k]) return;
        var j = e.a === i ? e.b : e.b === i ? e.a : -1;
        if (j >= 0 && !seen[j]) { seen[j] = true; stack.push(j); }
      });
    }
    return Object.keys(seen).length === islands.length;
  }
  // number of ways to build the bridges, up to `limit`
  function count(islands, edges, limit) {
    var val = edges.map(function () { return 0; }), sum = islands.map(function () { return 0; }), found = 0;
    var cap = islands.map(function () { return 0; });
    edges.forEach(function (e) { cap[e.a] += 2; cap[e.b] += 2; });
    (function go(k) {
      if (found >= limit) return;
      if (k === edges.length) {
        if (islands.every(function (s, i) { return sum[i] === s.need; }) && connected(islands, edges, val)) found++;
        return;
      }
      var e = edges[k];
      for (var v = 0; v <= 2; v++) {
        if (v && edges.some(function (f, j) { return j < k && val[j] && crosses(e, f); })) break;
        if (sum[e.a] + v > islands[e.a].need || sum[e.b] + v > islands[e.b].need) break;
        // what is still free for each end after this edge must be able to reach its number
        cap[e.a] -= 2; cap[e.b] -= 2; sum[e.a] += v; sum[e.b] += v; val[k] = v;
        if (sum[e.a] + cap[e.a] >= islands[e.a].need && sum[e.b] + cap[e.b] >= islands[e.b].need) go(k + 1);
        cap[e.a] += 2; cap[e.b] += 2; sum[e.a] -= v; sum[e.b] -= v; val[k] = 0;
      }
    })(0);
    return found;
  }
  /* Do the obvious rules alone finish this board? (an island takes every bridge it can still take; a bridge must
     be there when the others cannot make up the number) */
  function obvious(islands, E, sol) {
    var val = E.map(function () { return 0; }), changed = true;
    while (changed) {
      changed = false;
      var sum = islands.map(function () { return 0; });
      E.forEach(function (e, k) { sum[e.a] += val[k]; sum[e.b] += val[k]; });
      islands.forEach(function (isl, i) {
        var left = isl.need - sum[i]; if (left <= 0) return;
        var mine = [], caps = [];
        E.forEach(function (e, k) {
          if (e.a !== i && e.b !== i) return;
          var j = e.a === i ? e.b : e.a;
          var blocked = !val[k] && E.some(function (f, q) { return val[q] && crosses(e, f); });
          mine.push(k); caps.push(blocked ? 0 : Math.min(2 - val[k], islands[j].need - sum[j]));
        });
        var total = caps.reduce(function (a, b) { return a + b; }, 0);
        mine.forEach(function (k, t) {
          var atLeast = left - (total - caps[t]);
          if (atLeast > 0) { val[k] += atLeast; sum[E[k].a] += atLeast; sum[E[k].b] += atLeast; changed = true; }
        });
      });
    }
    return val.every(function (v, k) { return v === sol[k]; });
  }
  /* ---------- the hint's logic: lo[k] = bridges built (or known), hi[k] = the most there can be ---------- */
  function sumsOf(P, lo) { var s = P.islands.map(function () { return 0; }); P.edges.forEach(function (e, k) { s[e.a] += lo[k]; s[e.b] += lo[k]; }); return s; }
  // would `lo` with `add` more on edge k close a group of islands that are all full, apart from the rest?
  function closes(P, lo, k, add) {
    var I = P.islands, E = P.edges, L = lo.slice(); L[k] += add;
    var s = sumsOf(P, L), seen = {}, stack = [E[k].a]; seen[E[k].a] = 1;
    while (stack.length) {
      var i = stack.pop();
      E.forEach(function (e, q) { if (!L[q]) return; var j = e.a === i ? e.b : e.b === i ? e.a : -1; if (j >= 0 && !seen[j]) { seen[j] = 1; stack.push(j); } });
    }
    var grp = Object.keys(seen).map(Number);
    return grp.length < I.length && grp.every(function (i) { return s[i] === I[i].need; }) ? grp : null;
  }
  // how many more bridges each edge can still take; iso: also not closing a group off
  function capsOf(P, lo, hi, iso) {
    var I = P.islands, E = P.edges, s = sumsOf(P, lo);
    return E.map(function (e, k) {
      if (!lo[k] && E.some(function (f, q) { return lo[q] && crosses(e, f); })) return 0;
      var c = Math.max(0, Math.min(hi[k] - lo[k], I[e.a].need - s[e.a], I[e.b].need - s[e.b]));
      if (iso) while (c > 0 && closes(P, lo, k, c)) c--;
      return c;
    });
  }
  /* a step: { k, v (bridges on edge k after it), i (the island that decides), kind 'one' | 'all' | 'least', left, rest,
     iso: { j, to } when a bridge to island j would close a group off } — or { bad } when lo/hi cannot be finished */
  function plainStep(P, lo, hi, iso) {
    var I = P.islands, E = P.edges, s = sumsOf(P, lo), cap = capsOf(P, lo, hi, iso), plain = iso ? capsOf(P, lo, hi, false) : cap;
    for (var i = 0; i < I.length; i++) {
      var left = I[i].need - s[i]; if (left <= 0) continue;
      var mine = []; E.forEach(function (e, k) { if (e.a === i || e.b === i) mine.push(k); });
      var total = mine.reduce(function (t, k) { return t + cap[k]; }, 0);
      if (left > total) return { bad: { kind: 'short', i: i } };
    }
    for (i = 0; i < I.length; i++) {
      left = I[i].need - s[i]; if (left <= 0) continue;
      mine = []; E.forEach(function (e, k) { if (e.a === i || e.b === i) mine.push(k); });
      total = mine.reduce(function (t, k) { return t + cap[k]; }, 0);
      var open = mine.filter(function (k) { return cap[k] > 0; });
      for (var t = 0; t < open.length; t++) {
        var k = open[t], least = left - (total - cap[k]);
        if (least <= 0) continue;
        var st = { k: k, v: lo[k] + least, i: i, left: left, rest: total - cap[k], open: open,
          kind: open.length === 1 ? 'one' : total === left ? 'all' : 'least' };
        if (iso) { var cut = mine.filter(function (q) { return cap[q] < plain[q]; })[0];
          if (cut !== undefined) st.iso = { k: cut, j: E[cut].a === i ? E[cut].b : E[cut].a, to: lo[cut] + cap[cut] }; }
        return st;
      }
    }
    return null;
  }
  function follow(P, lo, hi) {
    lo = lo.slice();
    for (var n = 0; n < 300; n++) {
      var st = plainStep(P, lo, hi, false) || plainStep(P, lo, hi, true);
      if (!st) return { steps: n };
      if (st.bad) return { bad: st.bad, steps: n };
      lo[st.k] = st.v;
    }
    return { steps: n };
  }
  // the next hint for bridges val (none of them wrong): a plain step, else 'what if no more bridges on this line'
  function nextStep(P, val) {
    var hi = P.edges.map(function () { return 2; });
    var st = plainStep(P, val, hi, false) || plainStep(P, val, hi, true);
    if (st && !st.bad) return st;
    var best = null;
    P.edges.forEach(function (e, k) {
      if (val[k] >= P.sol[k] || (best && !best.steps)) return;
      var h = hi.slice(); h[k] = val[k];
      var f = follow(P, val, h);
      if (f.bad && (!best || f.steps < best.steps)) best = { k: k, v: val[k] + 1, kind: 'if', bad: f.bad, steps: f.steps };
    });
    return best;
  }
  // the hint's own logic solves the board, with at most `cap` 'what if'
  function hintSolves(P, cap) {
    var val = P.edges.map(function () { return 0; }), ifs = 0;
    for (var t = 0; t < 300; t++) {
      if (val.every(function (v, k) { return v === P.sol[k]; })) return true;
      var st = nextStep(P, val);
      if (!st) return false;
      if (st.kind === 'if' && ++ifs > cap) return false;
      val[st.k] = st.v;
    }
    return false;
  }

  function makePuzzle(sp, rnd) {
    var n = sp.n;
    var wantHard = rnd.randInt(1, 100) <= (sp.hard || 0) * 100;
    for (var attempt = 0; attempt < 3000; attempt++) { // 51–100 needs many tries (each is a few ms)
      var islands = [{ r: rnd.randInt(0, n - 1), c: rnd.randInt(0, n - 1), need: 0 }];
      var used = {}; used[islands[0].r * n + islands[0].c] = 'I';
      var bridges = [];
      for (var t = 0; t < 400 && islands.length < sp.k; t++) {
        var from = rnd.pick(islands), d = rnd.pick([[0, 1], [0, -1], [1, 0], [-1, 0]]), len = rnd.randInt(2, Math.max(2, n - 2));
        var r = from.r + d[0] * len, c = from.c + d[1] * len;
        if (r < 0 || c < 0 || r >= n || c >= n || used[r * n + c]) continue;
        var path = [], okp = true;
        for (var s = 1; s < len; s++) { var x = (from.r + d[0] * s) * n + from.c + d[1] * s; if (used[x]) { okp = false; break; } path.push(x); }
        // no island right next to another one (keeps the board readable)
        var near = [[0, 1], [1, 0], [0, -1], [-1, 0]].some(function (q) { var rr = r + q[0], cc = c + q[1]; return rr >= 0 && cc >= 0 && rr < n && cc < n && used[rr * n + cc] === 'I'; });
        if (!okp || near) continue;
        var w = rnd.randInt(1, 2);
        path.forEach(function (x) { used[x] = 'B'; });
        used[r * n + c] = 'I';
        var isl = { r: r, c: c, need: w }; from.need += w;
        islands.push(isl);
        bridges.push({ a: islands.indexOf(from), b: islands.length - 1, w: w });
      }
      if (islands.length < sp.k) continue;
      // extra bridges between islands that see each other over open water: they close loops
      var extra = 0;
      rnd.shuffle(edgesOf(n, islands)).forEach(function (e) {
        if (extra >= (sp.loops || 0)) return;
        if (bridges.some(function (x) { return (x.a === e.a && x.b === e.b) || (x.a === e.b && x.b === e.a); })) return;
        if (e.cells.some(function (x) { return used[x]; })) return;
        var w2 = rnd.randInt(1, 2);
        e.cells.forEach(function (x) { used[x] = 'B'; });
        islands[e.a].need += w2; islands[e.b].need += w2;
        bridges.push({ a: e.a, b: e.b, w: w2 });
        extra++;
      });
      if (extra < (sp.loops || 0)) continue;
      if (islands.some(function (x) { return x.need > 8; })) continue;
      var E = edgesOf(n, islands);
      if (count(islands, E, 2) !== 1) continue;
      var sol = E.map(function (e) { var b = bridges.filter(function (x) { return (x.a === e.a && x.b === e.b) || (x.a === e.b && x.b === e.a); })[0]; return b ? b.w : 0; });
      if (wantHard && obvious(islands, E, sol)) continue;
      var P = { n: n, islands: islands, edges: E, sol: sol, hard: wantHard };
      if (!hintSolves(P, sp.n >= 9 ? 4 : 3)) continue; // the hint can always say why
      return P;
    }
    return null;
  }

  var css = [
    '.br2-wrap{width:min(100%,calc(100svh - 17rem),30rem);aspect-ratio:1;}',
    '.br2-svg{width:100%;height:100%;display:block;touch-action:manipulation;}',
    '.br2-grid{stroke:var(--line);stroke-width:.02;}',
    '.br2-bridge{stroke:var(--ink);stroke-width:.09;stroke-linecap:round;pointer-events:none;}',
    '.br2-maybe{stroke:var(--ink-soft);stroke-width:.05;stroke-dasharray:.12 .14;opacity:.55;pointer-events:none;}',
    '.br2-maybe.is-near{stroke:var(--c-blue);opacity:1;stroke-width:.07;}',
    '.br2-hit{stroke:transparent;stroke-width:.55;cursor:pointer;}',
    '.br2-isl.is-reach circle{stroke:var(--c-blue);stroke-width:.11;fill:var(--c-blue-soft);}',
    '.br2-isl circle{fill:var(--surface);stroke:var(--ink);stroke-width:.06;cursor:pointer;}',
    '.br2-isl{cursor:pointer;}',
    '.br2-isl text{font-family:var(--font-display);font-weight:900;font-size:.56px;fill:var(--ink);pointer-events:none;}',
    '.br2-isl.is-sel circle{fill:var(--c-yellow-soft);stroke:var(--c-yellow);stroke-width:.11;}',
    '.br2-isl.is-ok circle{fill:var(--c-green-soft);stroke:var(--c-green);}',
    '.br2-isl.is-over circle{fill:var(--c-red-soft);stroke:var(--c-red);}',
    '.br2-isl.is-why circle{stroke:var(--c-blue);stroke-width:.14;}',
    '.br2-tipline{stroke:var(--c-purple);stroke-width:.3;stroke-linecap:round;opacity:.55;pointer-events:none;}.br2-tipline.is-wrong{stroke:var(--c-red);}',
    '.br2-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:30rem;}.br2-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '@media (min-width:900px){.g-split .br2-wrap{width:min(calc(100svh - 12.5rem),38rem);flex:none;}}'
  ].join('');

  BrainGames.register({
    id: 'bridges',
    maxLevel: 100,
    name: 'גשרים',
    skill: 'executive',
    tagline: 'חברו את האיים בגשרים לפי המספרים',
    benefit: 'תכנון וחשיבה לוגית',
    instructions: [
      'על כל אי כתוב כמה גשרים יוצאים ממנו. גשרים עוברים רק ישר: לרוחב או לאורך.',
      'הקווים המקווקווים מראים איפה אפשר לבנות גשר. לחצו על קו: גשר. עוד לחיצה: גשר כפול. עוד לחיצה: הגשר נמחק. (אפשר גם ללחוץ על אי ואז על אי מודגש.)',
      'גשרים לא חוצים זה את זה, ובסוף כל האיים מחוברים יחד. אי נצבע ירוק כשיש לו בדיוק מספיק גשרים.',
      'יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      puzzle: { n: 4, islands: [{ r: 0, c: 0, need: 1 }, { r: 0, c: 3, need: 3 }, { r: 3, c: 3, need: 2 }] },
      steps: [
        { say: 'כל עיגול הוא אי, והמספר בו = כמה גשרים יוצאים ממנו. גשר הולך ישר, לרוחב או לאורך, ובין שני איים אפשר גשר אחד או שניים. בסוף כל האיים מחוברים. וגשרים לא חוצים זה את זה.', show: '.br2-svg' },
        { say: 'לאי 2 יש רק שכן אחד: האי 3. אז שני הגשרים שלו הולכים אליו. לחצו פעמיים על הקו המקווקו ביניהם (פעם אחת = גשר, פעמיים = גשר כפול).',
          tap: function (b) { return [].find.call(b.querySelectorAll('.br2-hit'), function (l) { var t = l.getAttribute('aria-label') || ''; return t.indexOf('בין 3 ל-2') !== -1 || t.indexOf('בין 2 ל-3') !== -1; }); }, wait: function (b) { var l = (function (b) { return [].find.call(b.querySelectorAll('.br2-hit'), function (l) { var t = l.getAttribute('aria-label') || ''; return t.indexOf('בין 3 ל-2') !== -1 || t.indexOf('בין 2 ל-3') !== -1; }); })(b); return !!l && /\(2\)/.test(l.getAttribute('aria-label')); },
          why: 'נכון! לאי 2 יש עכשיו שני גשרים.' },
        { say: 'לאי 3 חסר עוד גשר אחד, ולאי 1 צריך גשר אחד. חברו ביניהם: לחצו פעם אחת על הקו המקווקו.',
          tap: function (b) { return [].find.call(b.querySelectorAll('.br2-hit'), function (l) { var t = l.getAttribute('aria-label') || ''; return t.indexOf('בין 1 ל-3') !== -1 || t.indexOf('בין 3 ל-1') !== -1; }); }, wait: function (b) { var l = (function (b) { return [].find.call(b.querySelectorAll('.br2-hit'), function (l) { var t = l.getAttribute('aria-label') || ''; return t.indexOf('בין 1 ל-3') !== -1 || t.indexOf('בין 3 ל-1') !== -1; }); })(b); return !!l && /\(1\)/.test(l.getAttribute('aria-label')); },
          why: 'נכון! לכל אי בדיוק המספר שלו, וכולם מחוברים.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, count: count, edgesOf: edgesOf, obvious: obvious, nextStep: nextStep, hintSolves: hintSolves },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : 3, round = 0, good = 0; // three boards at every level (user request)
      var NS = 'http://www.w3.org/2000/svg';

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'חיברתם ' + good + ' מתוך ' + ROUNDS + ' ארכיפלגים' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = null;
        if (ctx.tutorial) { // the guided round's own islands; the places for bridges follow from them
          var TI = JSON.parse(JSON.stringify(ctx.tutorial.puzzle.islands));
          P = { n: ctx.tutorial.puzzle.n, islands: TI, edges: edgesOf(ctx.tutorial.puzzle.n, TI) };
          P.sol = P.edges.map(function () { return 0; });
          (function find(k) { // its few lines: try every way, so the hint knows the answer
            if (k === P.edges.length) { var sm = sumsOf(P, P.sol); return P.islands.every(function (x, i) { return sm[i] === x.need; }) && connected(P.islands, P.edges, P.sol); }
            for (var v = 0; v <= 2; v++) { P.sol[k] = v; if (find(k + 1)) return true; }
            P.sol[k] = 0; return false;
          })(0);
        }
        else P = ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 20); // not a riddle played lately
        if (!P) P = makePuzzle({ n: sp.n, k: sp.k - 2, loops: Math.max(0, sp.loops - 1) }, ctx) || makePuzzle(spec(8), ctx); // very rare
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__br = P; // read by the automated tests
        var n = P.n, I = P.islands, E = P.edges;
        var val = E.map(function () { return 0; }), sel = -1, done = false, hints = 0, past = [], tip = null;
        var wrap = el('div', { class: 'br2-wrap' });
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '-0.5 -0.5 ' + n + ' ' + n); svg.setAttribute('class', 'br2-svg');
        svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'איים וגשרים');
        wrap.appendChild(svg);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions br2-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [acts]));
        ctx.setStatus('לחצו על קו מקווקו בין שני איים כדי לבנות גשר');
        draw();

        function add(tag, attrs, parent) {
          var e = document.createElementNS(NS, tag);
          Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
          (parent || svg).appendChild(e); return e;
        }
        function sums() { var s = I.map(function () { return 0; }); E.forEach(function (e, k) { s[e.a] += val[k]; s[e.b] += val[k]; }); return s; }
        function draw() {
          while (svg.firstChild) svg.removeChild(svg.firstChild);
          for (var g = 0; g < n; g++) {
            add('line', { x1: g, y1: -0.5, x2: g, y2: n - 0.5, class: 'br2-grid' });
            add('line', { x1: -0.5, y1: g, x2: n - 0.5, y2: g, class: 'br2-grid' });
          }
          // the hint's line: purple (build here) or red (a wrong bridge), wide and under the bridges
          if (tip && tip.k >= 0) { var TA = I[E[tip.k].a], TB = I[E[tip.k].b];
            add('line', { x1: TA.c, y1: TA.r, x2: TB.c, y2: TB.r, class: 'br2-tipline' + (tip.wrong ? ' is-wrong' : '') }); }
          // every place a bridge can go: a faint dashed line (not where it would cross a bridge); the bridges drawn;
          // and over each a wide invisible strip, so a tap anywhere between two islands builds or changes that bridge
          E.forEach(function (e, k) {
            var A = I[e.a], B = I[e.b];
            var blocked = !val[k] && E.some(function (f, j) { return val[j] && crosses(e, f); });
            if (!val[k] && !blocked) add('line', { x1: A.c, y1: A.r, x2: B.c, y2: B.r, class: 'br2-maybe' + (sel >= 0 && (e.a === sel || e.b === sel) ? ' is-near' : '') });
            var off = val[k] === 2 ? [-0.11, 0.11] : val[k] ? [0] : [];
            off.forEach(function (o) {
              add('line', { x1: A.c + (e.horiz ? 0 : o), y1: A.r + (e.horiz ? o : 0), x2: B.c + (e.horiz ? 0 : o), y2: B.r + (e.horiz ? o : 0), class: 'br2-bridge' });
            });
            if (blocked) return;
            var hit = add('line', { x1: A.c, y1: A.r, x2: B.c, y2: B.r, class: 'br2-hit', role: 'button',
              'aria-label': 'גשר בין ' + A.need + ' ל-' + B.need + (val[k] ? ' (' + val[k] + ')' : '') });
            hit.addEventListener('click', function () { tapEdge(k); });
          });
          var s = sums();
          I.forEach(function (isl, i) {
            var reach = sel >= 0 && i !== sel && E.some(function (e) { return (e.a === sel && e.b === i) || (e.b === sel && e.a === i); });
            var cls = 'br2-isl' + (i === sel ? ' is-sel' : '') + (reach ? ' is-reach' : '') + (s[i] === isl.need ? ' is-ok' : s[i] > isl.need ? ' is-over' : '') + (tip && tip.why && tip.why.indexOf(i) !== -1 ? ' is-why' : '');
            var gEl = add('g', { class: cls, role: 'button', 'aria-label': 'אי ' + isl.need + (s[i] === isl.need ? ', מלא' : '') });
            add('rect', { x: isl.c - 0.5, y: isl.r - 0.5, width: 1, height: 1, fill: 'transparent' }, gEl); // the whole square is the target
            add('circle', { cx: isl.c, cy: isl.r, r: 0.44 }, gEl);
            var t = add('text', { x: isl.c, y: isl.r + 0.2, 'text-anchor': 'middle' }, gEl); t.textContent = String(isl.need);
            gEl.addEventListener('click', function () { tapIsland(i); });
          });
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !val.some(Boolean);
          hintBtn.disabled = done;
        }
        function tapIsland(i) {
          if (done) return;
          ctx.sound('tap'); tip = null;
          if (sel < 0 || sel === i) { sel = sel === i ? -1 : i; draw(); return; }
          var k = E.findIndex(function (e) { return (e.a === sel && e.b === i) || (e.a === i && e.b === sel); });
          if (k < 0) { ctx.setStatus('לאי הזה אין קו מקווקו מהאי שבחרתם. בחרו אחד מהאיים המודגשים'); sel = i; draw(); return; }
          sel = -1;
          tapEdge(k);
        }
        // a tap on the line between two islands: no bridge → bridge → double bridge → none
        function tapEdge(k) {
          if (done) return;
          ctx.sound('tap'); tip = null;
          var nv = (val[k] + 1) % 3;
          if (nv && E.some(function (f, j) { return val[j] && crosses(E[k], f); })) { ctx.setStatus('הגשר הזה היה חוצה גשר אחר'); sel = -1; draw(); return; }
          past.push(val.slice());
          val[k] = nv; sel = -1;
          ctx.setStatus(nv === 2 ? 'גשר כפול' : nv === 1 ? 'גשר' : 'הגשר נמחק');
          draw(); check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); val = past.pop(); sel = -1; tip = null; draw(); }
        function clearAll() { if (done) return; ctx.sound('tap'); past.push(val.slice()); val = val.map(function () { return 0; }); sel = -1; tip = null; ctx.setStatus('כל הגשרים נמחקו (אפשר "בטל")'); draw(); }
        function check() {
          var s = sums();
          if (!I.every(function (isl, i) { return s[i] === isl.need; })) return;
          if (!connected(I, E, val)) { ctx.setStatus('לכל האיים יש מספיק גשרים, אבל הם לא מחוברים כולם יחד'); return; }
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('מצוין! כל האיים מחוברים');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, חיברתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        /* a hint: a wrong bridge first (red, and how to fix it); else the next bridge and why (purple: the line, blue:
           the islands that decide it): an island with one neighbour left, or with just as much room as it needs, or
           not enough room without this line (also when a bridge would close a group of islands off); 'what if'; only
           then the bridge itself */
        function hint() {
          if (done) return;
          hints++; sel = -1;
          var k, nm = function (i) { return 'ה-' + I[i].need; };
          var taps = function (k, v) { return ((v - val[k] + 3) % 3) === 1 ? 'לחצו עליו פעם אחת' : 'לחצו עליו פעמיים'; };
          for (k = 0; k < E.length; k++) if (val[k] > P.sol[k]) {
            tip = { k: k, wrong: true }; draw();
            ctx.setStatus(P.sol[k] ? 'רמז: בקו האדום צריך רק גשר אחד, לא כפול. ' + taps(k, P.sol[k]) : 'רמז: הגשר בקו האדום לא צריך להיות שם. ' + taps(k, 0) + ': הוא יימחק');
            return;
          }
          var st = nextStep(P, val);
          if (!st) {
            k = E.findIndex(function (e, q) { return val[q] < P.sol[q]; }); if (k < 0) return;
            tip = { k: k, why: [] }; draw();
            ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: בקו הסגול צריך ' + (P.sol[k] === 2 ? 'גשר כפול' : 'גשר') + '. ' + taps(k, P.sol[k]));
            return;
          }
          var goal = st.v === 2 ? 'גשר כפול' : 'גשר', act = taps(st.k, st.v), text, why = [];
          if (st.kind === 'if') {
            var b = st.bad;
            text = 'נסו לחשוב: אם בקו הסגול לא ' + (val[st.k] ? 'יהיה עוד גשר' : 'יהיה גשר') + ', ' + (st.steps ? 'אחרי מה שזה מכריח, ' : '') +
              'לאי ' + nm(b.i) + ' הכחול לא יהיו מספיק גשרים. לכן בקו הסגול צריך ' + goal + ': ' + act + '.';
            why = [b.i];
          } else {
            var i = st.i, j = E[st.k].a === i ? E[st.k].b : E[st.k].a;
            var need = st.left === 1 ? 'חסר עוד גשר אחד' : 'חסרים עוד ' + st.left + ' גשרים';
            var isoTxt = st.iso ? ' ' + (st.iso.to ? 'גשר כפול' : 'גשר') + ' אל ' + nm(st.iso.j) + ' הכחול היה סוגר קבוצת איים לבד, מנותקת מהשאר.' : '';
            why = st.open.map(function (q) { return E[q].a === i ? E[q].b : E[q].a; }).concat([i]);
            if (st.iso) why.push(st.iso.j);
            if (st.kind === 'one') text = 'לאי ' + nm(i) + ' הכחול ' + need + '.' + isoTxt + ' נשאר לו רק שכן אחד שאפשר לחבר אליו: ' + nm(j) + '. אז בקו הסגול צריך ' + goal + ': ' + act + '.';
            else if (st.kind === 'all') text = 'לאי ' + nm(i) + ' הכחול ' + need + '.' + isoTxt + ' בדיוק כך עוד אפשר לבנות ממנו לשכנים (בכחול), אז בכל מקום צריך כמה שאפשר. בקו הסגול: ' + goal + ', ' + act + '.';
            else text = 'לאי ' + nm(i) + ' הכחול ' + need + '.' + isoTxt + ' בלי הקו הסגול אפשר לבנות ממנו רק עוד ' + (st.rest === 1 ? 'גשר אחד' : st.rest) + ', אז בקו הסגול צריך ' + (st.v === 2 ? 'גשר כפול' : 'לפחות גשר אחד') + ': ' + act + '.';
          }
          tip = { k: st.k, why: why }; draw();
          ctx.setStatus('רמז: ' + text);
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
