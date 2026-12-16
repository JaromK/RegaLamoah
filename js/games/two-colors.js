/* שני צבעים — fill the grid with red ● and blue ■: never three of the same colour in a row (across or down), and
   every row and column has as many red as blue. Every puzzle has exactly one solution. Logic. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = grid side, keep = share of squares given at the start. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    // 51–100: the same 8 × 8 board with fewer squares given (16% → 11%); a 10 × 10 board is too small on a phone
    if (L > 50) return { n: 8, keep: Math.round(16 - (L - 51) * 5 / 49) / 100, hard: 1 };
    if (L <= 6) return { n: 4, keep: 0.5 - (L - 1) * 0.03 };
    if (L <= 12) return { n: 6, keep: 0.55 - (L - 7) * 0.03 };
    if (L <= 25) return { n: 6, keep: 0.4 - (L - 13) * 0.012 };
    if (L <= 30) return { n: 8, keep: 0.48 - (L - 26) * 0.012 };
    // 31–50 harder (user request): fewer squares at the start, and boards that the three obvious rules alone would
    // finish are mostly thrown away (hard = share of boards that need more than those rules)
    if (L <= 35) return { n: 8, keep: 0.28 - (L - 31) * 0.01, hard: 0.6 };
    if (L <= 40) return { n: 8, keep: 0.23 - (L - 36) * 0.008, hard: 0.8 };
    return { n: 8, keep: 0.19 - (L - 41) * 0.003, hard: 1 };
  }

  // can value v go at (r, c) of grid g (0 empty, 1 red, 2 blue) without breaking a rule?
  function fits(g, n, r, c, v) {
    var row = g[r], k;
    if (c >= 2 && row[c - 1] === v && row[c - 2] === v) return false;
    if (c >= 1 && c + 1 < n && row[c - 1] === v && row[c + 1] === v) return false;
    if (c + 2 < n && row[c + 1] === v && row[c + 2] === v) return false;
    if (r >= 2 && g[r - 1][c] === v && g[r - 2][c] === v) return false;
    if (r >= 1 && r + 1 < n && g[r - 1][c] === v && g[r + 1][c] === v) return false;
    if (r + 2 < n && g[r + 1][c] === v && g[r + 2][c] === v) return false;
    var inRow = 0, inCol = 0;
    for (k = 0; k < n; k++) { if (row[k] === v) inRow++; if (g[k][c] === v) inCol++; }
    return inRow < n / 2 && inCol < n / 2;
  }
  // number of solutions (stops at `limit`)
  function count(g, n, limit) {
    var found = 0;
    (function go(i) {
      if (found >= limit) return;
      while (i < n * n && g[Math.floor(i / n)][i % n]) i++;
      if (i === n * n) { found++; return; }
      var r = Math.floor(i / n), c = i % n;
      for (var v = 1; v <= 2; v++) if (fits(g, n, r, c, v)) { g[r][c] = v; go(i + 1); g[r][c] = 0; }
    })(0);
    return found;
  }
  function empty(n) { return Array.apply(null, { length: n }).map(function () { return Array.apply(null, { length: n }).map(function () { return 0; }); }); }
  /* Do the three obvious rules alone (two in a row, between two, half already there) fill the board? */
  function obvious(given, n) {
    var g = given.map(function (r) { return r.slice(); }), changed = true, lines = [];
    for (var i = 0; i < n; i++) {
      lines.push(Array.apply(null, { length: n }).map(function (_, j) { return [i, j]; }));
      lines.push(Array.apply(null, { length: n }).map(function (_, j) { return [j, i]; }));
    }
    while (changed) {
      changed = false;
      lines.forEach(function (L) {
        var v = L.map(function (p) { return g[p[0]][p[1]]; });
        for (var k = 0; k < n; k++) if (!v[k]) {
          for (var col = 1; col <= 2; col++) {
            if ((k >= 2 && v[k - 1] === col && v[k - 2] === col) || (k + 2 < n && v[k + 1] === col && v[k + 2] === col) ||
                (k >= 1 && k + 1 < n && v[k - 1] === col && v[k + 1] === col)) { g[L[k][0]][L[k][1]] = 3 - col; v[k] = 3 - col; changed = true; break; }
          }
        }
        for (var c2 = 1; c2 <= 2; c2++) if (v.filter(function (x) { return x === c2; }).length === n / 2) {
          L.forEach(function (p, k) { if (!v[k]) { g[p[0]][p[1]] = 3 - c2; v[k] = 3 - c2; changed = true; } });
        }
      });
    }
    return g.every(function (r) { return r.every(Boolean); });
  }
  /* ---------- the hint's logic. g: rows of 0 empty, 1 red, 2 blue ---------- */
  function linesOf(n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      out.push({ dir: 'r', cells: Array.apply(null, { length: n }).map(function (_, j) { return i * n + j; }) });
      out.push({ dir: 'c', cells: Array.apply(null, { length: n }).map(function (_, j) { return j * n + i; }) });
    }
    return out;
  }
  function at(g, n, i) { return g[Math.floor(i / n)][i % n]; }
  // the ways to fill a line's empty squares: half of each colour, never three in a row; [] when none
  function fillings(vals, n) {
    var out = [], v = vals.slice();
    (function go(k, red, blue) {
      if (out.length > 300) return;
      if (k === n) { out.push(v.slice()); return; }
      var fixed = vals[k];
      for (var c = 1; c <= 2; c++) {
        if (fixed && fixed !== c) continue;
        if (k >= 2 && v[k - 1] === c && v[k - 2] === c) continue;
        var r2 = red + (c === 1), b2 = blue + (c === 2);
        if (r2 > n / 2 || b2 > n / 2) continue;
        v[k] = c; go(k + 1, r2, b2);
      }
      v[k] = vals[k];
    })(0, 0, 0);
    return out;
  }
  /* the next step as the hint teaches it: { i, v, kind, why: [squares] } — kind 'pair' (two in a row next to it),
     'between', 'half' (a line has half of one colour), 'line' (every filling of a line agrees), or null */
  function simpleStep(g, n, L) {
    var best = null;
    for (var i = 0; i < n * n && !best; i++) {
      if (at(g, n, i)) continue;
      var r = Math.floor(i / n), c = i % n;
      [[0, 1], [1, 0]].forEach(function (d) {
        for (var v = 1; v <= 2 && !best; v++) {
          var q = function (k) { var rr = r + d[0] * k, cc = c + d[1] * k; return rr >= 0 && cc >= 0 && rr < n && cc < n ? rr * n + cc : -1; };
          var is = function (k) { var x = q(k); return x >= 0 && at(g, n, x) === v; };
          if (is(1) && is(2)) best = { i: i, v: 3 - v, kind: 'pair', col: v, why: [q(1), q(2)] };
          else if (is(-1) && is(-2)) best = { i: i, v: 3 - v, kind: 'pair', col: v, why: [q(-1), q(-2)] };
          else if (is(-1) && is(1)) best = { i: i, v: 3 - v, kind: 'between', col: v, why: [q(-1), q(1)] };
        }
      });
    }
    if (best) return best;
    for (var k = 0; k < L.length; k++) for (var v2 = 1; v2 <= 2; v2++) {
      var cells = L[k].cells, have = cells.filter(function (x) { return at(g, n, x) === v2; }).length;
      var open = cells.filter(function (x) { return !at(g, n, x); });
      if (have === n / 2 && open.length) return { i: open[0], v: 3 - v2, kind: 'half', col: v2, line: L[k], why: cells };
    }
    return null;
  }
  function lineStep(g, n, L) {
    var best = null;
    L.forEach(function (ln) {
      var vals = ln.cells.map(function (x) { return at(g, n, x); }), open = vals.filter(function (x) { return !x; }).length;
      if (!open || (best && open >= best.open)) return;
      var F = fillings(vals, n);
      if (!F.length) return;
      for (var k = 0; k < n; k++) if (!vals[k] && F.every(function (f) { return f[k] === F[0][k]; })) {
        best = { i: ln.cells[k], v: F[0][k], kind: 'line', line: ln, why: ln.cells, open: open,
          red: n / 2 - vals.filter(function (x) { return x === 1; }).length, blue: n / 2 - vals.filter(function (x) { return x === 2; }).length };
        return;
      }
    });
    return best;
  }
  // put what is forced until stuck; { bad: line } when a line can no longer be filled
  function force(g, n, L) {
    for (var steps = 0; steps < n * n; steps++) {
      for (var k = 0; k < L.length; k++) if (!fillings(L[k].cells.map(function (x) { return at(g, n, x); }), n).length) return { bad: L[k], steps: steps };
      var st = simpleStep(g, n, L) || lineStep(g, n, L);
      if (!st) return { steps: steps };
      g[Math.floor(st.i / n)][st.i % n] = st.v;
    }
    return { steps: n * n };
  }
  function nextStep(P, g) {
    var n = P.n, L = linesOf(n);
    var st = simpleStep(g, n, L) || lineStep(g, n, L);
    if (st) return st;
    var best = null;
    for (var i = 0; i < n * n; i++) {
      if (at(g, n, i)) continue;
      var right = P.sol[Math.floor(i / n)][i % n], T = g.map(function (r) { return r.slice(); });
      T[Math.floor(i / n)][i % n] = 3 - right;
      var f = force(T, n, L);
      if (!f.bad) continue;
      if (!best || f.steps < best.steps) best = { i: i, v: right, kind: 'if', why: f.bad.cells, line: f.bad, steps: f.steps };
      if (!f.steps) break;
    }
    return best;
  }
  // the hint's own logic must solve it: where it gets stuck (or after 4 'what if'), that square is given
  function settle(P) {
    var n = P.n;
    for (var pass = 0; pass < 4; pass++) {
      var g = P.given.map(function (r) { return r.slice(); }), ifs = 0, added = false;
      for (var t = 0; t < n * n; t++) {
        var open = -1; for (var x = 0; x < n * n; x++) if (!at(g, n, x)) { open = x; break; }
        if (open < 0) break;
        var st = nextStep(P, g);
        if (st && st.kind === 'if') ifs++;
        if (!st || (st.kind === 'if' && ifs > 4)) {
          var j = st ? st.i : open, r = Math.floor(j / n), c = j % n;
          P.given[r][c] = g[r][c] = P.sol[r][c]; added = true; continue;
        }
        g[Math.floor(st.i / n)][st.i % n] = st.v;
      }
      if (!added) break;
    }
    return P;
  }

  function makePuzzle(sp, rnd) {
    var wantHard = rnd.randInt(1, 100) <= (sp.hard || 0) * 100;
    for (var tries = 0; tries < 40; tries++) {
      var P = makeOne(sp, rnd);
      if (P && (!wantHard || !obvious(P.given, P.n))) return settle(P);
    }
    var Q = makeOne(sp, rnd);
    return Q && settle(Q);
  }
  function makeOne(sp, rnd) {
    var n = sp.n, g = empty(n);
    // a random full grid
    var ok = (function go(i) {
      if (i === n * n) return true;
      var r = Math.floor(i / n), c = i % n;
      var vs = rnd.shuffle([1, 2]);
      for (var k = 0; k < 2; k++) if (fits(g, n, r, c, vs[k])) { g[r][c] = vs[k]; if (go(i + 1)) return true; g[r][c] = 0; }
      return false;
    })(0);
    if (!ok) return null;
    var sol = g.map(function (row) { return row.slice(); });
    // take squares away while the solution stays the only one, down to the level's share
    var cells = rnd.shuffle(Array.apply(null, { length: n * n }).map(function (_, i) { return i; }));
    var keepN = Math.max(2, Math.round(n * n * sp.keep));
    var left = n * n;
    for (var t = 0; t < cells.length && left > keepN; t++) {
      var r = Math.floor(cells[t] / n), c = cells[t] % n, v = g[r][c];
      g[r][c] = 0;
      if (count(g.map(function (row) { return row.slice(); }), n, 2) !== 1) g[r][c] = v; else left--;
    }
    return { n: n, sol: sol, given: g };
  }

  var css = [
    '.tc-grid{--n:6;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:3px;width:min(100%,calc(100svh - 17rem),28rem);direction:ltr;}',
    '.tc-cell{aspect-ratio:1;min-width:0;border-radius:10px;border:2px solid var(--line);background:var(--surface);padding:0;cursor:pointer;',
    'display:grid;place-items:center;font-size:calc(var(--tc-w,min(100vw - 3rem,26rem)) / var(--n) * .42);color:#fff;line-height:1;}',
    '.tc-cell.v1{background:var(--c-red);border-color:var(--c-red);}',
    '.tc-cell.v2{background:var(--c-blue);border-color:var(--c-blue);}',
    '.tc-cell.is-given{box-shadow:inset 0 0 0 3px rgba(0,0,0,.35);cursor:default;}',
    '.tc-cell.is-bad{outline:4px solid var(--c-yellow);outline-offset:-4px;}',
    '.tc-cell.is-tip{outline:5px solid var(--c-purple);outline-offset:1px;}',
    '.tc-cell.is-wrong{outline:5px dashed var(--c-black);outline-offset:-5px;}',
    /* why (the squares that decide it): a green frame, since the squares themselves are red and blue */
    '.tc-cell.is-why{outline:4px solid var(--c-green);outline-offset:1px;}',
    '.tc-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;max-width:26rem;line-height:1.35;}.tc-rule b{white-space:nowrap;}',
    '.tc-rule span{display:inline-block;width:1.1rem;height:1.1rem;border-radius:4px;vertical-align:-.15rem;color:#fff;font-size:.75rem;line-height:1.1rem;}',
    '.tc-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:26rem;}.tc-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '@media (max-width:899px){.tc-acts .btn{min-height:2.9rem;padding-block:.3rem;}.play-board:has(.tc-grid){gap:.5rem;}.play-board:has(.tc-grid) .g-side{gap:.45rem;}}',
    '@media (min-width:900px){.g-split .tc-grid{width:min(calc(100svh - 12.5rem),36rem);flex:none;}.g-split .tc-cell{font-size:calc(min(100svh - 12.5rem,36rem) / var(--n) * .42);}}'
  ].join('');

  BrainGames.register({
    id: 'two-colors',
    maxLevel: 100,
    name: 'שני צבעים',
    skill: 'logic',
    tagline: 'מלאו את הלוח באדום ובכחול לפי שני כללים',
    benefit: 'חשיבה לוגית וקשב לפרטים',
    instructions: [
      'מלאו כל משבצת באדום ● או בכחול ■. לחיצה על משבצת מחליפה: אדום, כחול, ריקה.',
      'כלל 1: אף פעם לא שלוש משבצות באותו צבע ברצף (לרוחב או לאורך).',
      'כלל 2: בכל שורה ובכל טור יש אותו מספר של אדומות ושל כחולות.',
      'שבירת כלל מסומנת בצהוב. יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    /* "לימוד הכללים": a small board where each move shows one rule */
    tutorial: {
      level: 1,
      puzzle: { n: 4, given: [[1, 1, 0, 0], [2, 2, 1, 1], [1, 2, 1, 2], [2, 0, 2, 0]],
        sol: [[1, 1, 2, 2], [2, 2, 1, 1], [1, 2, 1, 2], [2, 1, 2, 1]] },
      steps: [
        { say: 'צריך לצבוע כל משבצת ריקה באדום ● או בכחול ■. יש רק שני כללים, ונלמד אותם עכשיו.', show: '.tc-grid' },
        { say: 'בשורה העליונה יש שתי אדומות צמודות. אסור שלוש באותו צבע ברצף, אז המשבצת המסומנת כחולה. לחצו עליה פעמיים (פעם אחת = אדום, פעמיים = כחול).',
          tap: function (b) { return b.querySelectorAll('.tc-cell')[2]; },
          wait: function (b) { return b.querySelectorAll('.tc-cell')[2].classList.contains('v2'); },
          why: 'נכון! כלל 1: לא שלוש באותו צבע ברצף, לא לרוחב ולא לאורך.' },
        { say: 'כלל 2: בכל שורה חצי אדומות וחצי כחולות. בשורה העליונה כבר יש שתי אדומות, אז גם האחרונה כחולה. לחצו עליה פעמיים.',
          tap: function (b) { return b.querySelectorAll('.tc-cell')[3]; },
          wait: function (b) { return b.querySelectorAll('.tc-cell')[3].classList.contains('v2'); },
          why: 'נכון! שתי אדומות ושתי כחולות בשורה.' },
        { say: 'עכשיו לאורך: בטור השני מלמעלה יש שתי כחולות צמודות. אז המשבצת שמתחתיהן אדומה. לחצו עליה פעם אחת.',
          tap: function (b) { return b.querySelectorAll('.tc-cell')[13]; },
          wait: function (b) { return b.querySelectorAll('.tc-cell')[13].classList.contains('v1'); },
          why: 'נכון! גם לאורך אסור שלוש באותו צבע ברצף.' },
        { say: 'המשבצת האחרונה: בשורה התחתונה יש כבר שתי כחולות ואדומה אחת. מה חסר? לחצו עליה.',
          tap: function (b) { return b.querySelectorAll('.tc-cell')[15]; },
          wait: function (b) { return b.querySelectorAll('.tc-cell')[15].classList.contains('v1'); },
          why: 'נכון! אדומה, כדי שיהיו שתיים מכל צבע. הלוח פתור.' }
      ]
    },
    _model: { nextStep: nextStep, settle: settle, spec: spec, makePuzzle: makePuzzle, count: count, fits: fits, obvious: obvious },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.n === 4 ? 3 : 2, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' לוחות' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = null;
        if (ctx.tutorial) P = JSON.parse(JSON.stringify(ctx.tutorial.puzzle)); // the guided round's own board
        else P = ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 20); // not a riddle played lately
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__tc = P; // read by the automated tests
        var n = P.n, g = P.given.map(function (r) { return r.slice(); });
        var done = false, hints = 0, past = [], tip = null;
        var cells = [];
        for (var i = 0; i < n * n; i++) (function (i) {
          cells.push(el('button', { class: 'tc-cell', type: 'button', onclick: function () { tap(i); } }));
        })(i);
        var grid = el('div', { class: 'tc-grid', style: { '--n': n } }, cells);
        // short, so it takes one line on a phone and leaves the room to the board
        var rule = el('p', { class: 'tc-rule' }, [el('b', null, 'לא 3 ברצף.'), ' ', el('b', null, ['בכל שורה וטור חצי ',
          el('span', { style: { background: 'var(--c-red)' } }, '●'), ' חצי ', el('span', { style: { background: 'var(--c-blue)' } }, '■')])]);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions tc-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [rule, acts]));
        ctx.setStatus('לחצו על משבצת כדי לצבוע אותה');
        draw();
        /* on a phone the board takes the height that is really free (browser bars differ from phone to phone): it
           grows when the round starts, and gives back room once if a long hint needs it */
        function fitGrid(grow) {
          if (!grid.isConnected || window.innerWidth >= 900) return;
          var w = grid.getBoundingClientRect().width;
          var cs = getComputedStyle(root), inner = root.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          var app = document.querySelector('.app');
          var below = parseFloat(cs.paddingBottom) + 2 + (app ? parseFloat(getComputedStyle(app).paddingBottom) : 0) + (grow ? 8 : 2);
          var free = Math.floor(window.innerHeight - (acts.getBoundingClientRect().bottom + window.scrollY) - below);
          var t = Math.min(inner, w + free);
          if (grow ? t > w + 1 : t < w - 1) { t = Math.max(180, t); grid.style.width = t + 'px'; grid.style.setProperty('--tc-w', t + 'px'); }
        }
        setTimeout(function () { fitGrid(true); fitGrid(false); }, 0);
        ctx.onScreenChange(grid, function () { fitGrid(true); fitGrid(false); }, 'tc-grid');

        function given(i) { return !!P.given[Math.floor(i / n)][i % n]; }
        // squares that break a rule now: three in a row, or more than half of one colour in a line
        function badSet() {
          var bad = {}, r, c, k;
          for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
            var v = g[r][c]; if (!v) continue;
            if (c + 2 < n && g[r][c + 1] === v && g[r][c + 2] === v) { bad[r * n + c] = bad[r * n + c + 1] = bad[r * n + c + 2] = true; }
            if (r + 2 < n && g[r + 1][c] === v && g[r + 2][c] === v) { bad[r * n + c] = bad[(r + 1) * n + c] = bad[(r + 2) * n + c] = true; }
          }
          for (k = 0; k < n; k++) for (var v2 = 1; v2 <= 2; v2++) {
            var rowN = 0, colN = 0, rowFull = true, colFull = true;
            for (var j = 0; j < n; j++) { if (g[k][j] === v2) rowN++; if (g[j][k] === v2) colN++; if (!g[k][j]) rowFull = false; if (!g[j][k]) colFull = false; }
            // from level 41 too many of one colour shows only when the line is full (no free warning while guessing)
            if (level >= 41) { if (!rowFull) rowN = 0; if (!colFull) colN = 0; }
            if (rowN > n / 2) for (j = 0; j < n; j++) if (g[k][j] === v2) bad[k * n + j] = true;
            if (colN > n / 2) for (j = 0; j < n; j++) if (g[j][k] === v2) bad[j * n + k] = true;
          }
          return bad;
        }
        function draw() {
          var bad = badSet();
          cells.forEach(function (b, i) {
            var v = g[Math.floor(i / n)][i % n];
            b.className = 'tc-cell' + (v ? ' v' + v : '') + (given(i) ? ' is-given' : '') + (bad[i] ? ' is-bad' : '') +
              (tip && tip.i === i ? (tip.wrong ? ' is-wrong' : ' is-tip') : tip && tip.why && tip.why.indexOf(i) !== -1 ? ' is-why' : '');
            b.textContent = v === 1 ? '●' : v === 2 ? '■' : '';
            b.setAttribute('aria-label', (v === 1 ? 'אדום' : v === 2 ? 'כחול' : 'ריקה') + (given(i) ? ', נתונה' : ''));
            b.disabled = done;
          });
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !cells.some(function (_, i) { return !given(i) && g[Math.floor(i / n)][i % n]; });
          hintBtn.disabled = done;
        }
        function snapshot() { past.push(JSON.stringify(g)); }
        function tap(i) {
          if (done || given(i)) return;
          ctx.sound('tap'); snapshot(); tip = null;
          var r = Math.floor(i / n), c = i % n;
          g[r][c] = (g[r][c] + 1) % 3;
          draw(); check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); g = JSON.parse(past.pop()); tip = null; draw(); }
        function clearAll() {
          if (done) return;
          ctx.sound('tap'); snapshot(); tip = null;
          g = P.given.map(function (r) { return r.slice(); });
          ctx.setStatus('הלוח נוקה (אפשר "בטל")');
          draw();
        }
        function check() {
          for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (!g[r][c]) { ctx.setStatus(Object.keys(badSet()).length ? 'יש כלל שנשבר (מסומן בצהוב)' : 'לחצו על משבצת כדי לצבוע אותה'); return; }
          if (Object.keys(badSet()).length) { ctx.setStatus('הלוח מלא, אבל יש כלל שנשבר (מסומן בצהוב)'); return; }
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('מצוין! הלוח פתור');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        /* a hint: a wrong colour first; else the next step, its colour and why (purple: the square, green frame: why):
           two in a row next to it, between two, half of a line, every way to fill a line, 'what if', and only then the
           step itself */
        function hint() {
          if (done) return;
          hints++;
          var NAME = { 1: 'אדומה ●', 2: 'כחולה ■' }, NAMES = { 1: 'אדומות ●', 2: 'כחולות ■' };
          var taps = function (from, to) { var k = 0, v = from; while (v !== to && k < 3) { v = (v + 1) % 3; k++; } return k === 1 ? 'לחצו עליה פעם אחת' : 'לחצו עליה פעמיים'; };
          for (var i = 0; i < n * n; i++) {
            var r = Math.floor(i / n), c = i % n;
            if (g[r][c] && g[r][c] !== P.sol[r][c]) {
              tip = { i: i, wrong: true }; draw();
              ctx.setStatus('רמז: הצבע במשבצת המסומנת לא נכון. ' + taps(g[r][c], P.sol[r][c]) + ': היא תהיה ' + NAME[P.sol[r][c]]); fitGrid(false); return;
            }
          }
          var st = nextStep(P, g.map(function (row) { return row.slice(); }));
          if (!st) {
            for (i = 0; i < n * n && g[Math.floor(i / n)][i % n]; i++);
            if (i >= n * n) return;
            var v0 = P.sol[Math.floor(i / n)][i % n];
            tip = { i: i }; draw(); ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: המשבצת הסגולה ' + NAME[v0] + '. ' + taps(0, v0)); fitGrid(false); return;
          }
          var lineName = st.line ? (st.line.dir === 'r' ? 'בשורה' : 'בטור') + ' המסומנת בירוק' : '';
          if (st.line) lineName = st.line.dir === 'r' ? 'בשורה המסומנת בירוק' : 'בטור המסומן בירוק';
          var end = ' ' + taps(0, st.v) + '.', text;
          if (st.kind === 'pair') text = 'ליד המשבצת הסגולה יש שתי ' + NAMES[st.col] + ' ברצף (בירוק). שלוש ברצף אסור, אז היא ' + NAME[st.v] + ':';
          else if (st.kind === 'between') text = 'המשבצת הסגולה בין שתי ' + NAMES[st.col] + ' (בירוק). שלוש ברצף אסור, אז היא ' + NAME[st.v] + ':';
          else if (st.kind === 'half') text = lineName + ' כבר יש ' + n / 2 + ' ' + NAMES[st.col] + ', חצי. אז כל השאר שם ' + NAMES[st.v] + ', גם הסגולה:';
          else if (st.kind === 'line') text = lineName + ' חסרות עוד ' + (st.red === 1 ? 'אדומה ● אחת' : st.red + ' אדומות ●') + ' ו' + (st.blue === 1 ? 'כחולה ■ אחת' : '-' + st.blue + ' כחולות ■') +
            '. בכל סידור שלהן בלי שלוש ברצף, המשבצת הסגולה יוצאת ' + NAME[st.v] + ':';
          else text = 'נסו לחשוב: אם המשבצת הסגולה תהיה ' + NAME[3 - st.v] + ', אחרי מה שזה מכריח, ' + lineName.replace(/^ב/, 'ל') + ' לא יהיה סידור בלי שלוש ברצף. לכן היא ' + NAME[st.v] + ':';
          tip = { i: st.i, why: st.why }; draw();
          ctx.setStatus('רמז: ' + text + end); fitGrid(false);
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
