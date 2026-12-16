/* ציור נסתר — a small nonogram: colour the cells by the number clues to reveal a picture (logic). Untimed.
   Row clues are on the right and read right to left; column clues read top to bottom.
   Every puzzle is checked to be solvable line by line, without guessing. */
(function () {
  'use strict';

  /* Per level (1–50): rows × cols (at most 6 × 5 so cells stay about 52px on a phone), share of filled
     cells, the fewest solving passes (how many times all lines must be revisited: more = harder),
     autoX = finished lines get their empty cells crossed automatically (a help for the early levels).
     31–50 (the board is full and passes rarely go past 7): free = at most this many cells can be worked
     out from a single line's numbers at the start (fewer = harder to get going), noDim = clues of
     finished lines are no longer greyed out (less help), tries = how many random pictures to try. */
  var LEVELS = [
    { r: 3, c: 3, fill: 0.6, passes: 1, autoX: true },   // 1
    { r: 3, c: 3, fill: 0.55, passes: 1, autoX: true },  // 2
    { r: 4, c: 4, fill: 0.6, passes: 1, autoX: true },   // 3
    { r: 4, c: 4, fill: 0.55, passes: 2, autoX: true },  // 4
    { r: 4, c: 4, fill: 0.5, passes: 2, autoX: true },   // 5
    { r: 5, c: 4, fill: 0.55, passes: 2, autoX: true },  // 6
    { r: 5, c: 5, fill: 0.6, passes: 2, autoX: true },   // 7
    { r: 5, c: 5, fill: 0.55, passes: 2, autoX: true },  // 8
    { r: 5, c: 5, fill: 0.5, passes: 3, autoX: true },   // 9
    { r: 5, c: 5, fill: 0.5, passes: 3 },                // 10
    { r: 6, c: 5, fill: 0.55, passes: 2 },               // 11
    { r: 6, c: 5, fill: 0.5, passes: 3 },                // 12
    { r: 6, c: 5, fill: 0.5, passes: 3 },                // 13
    { r: 6, c: 5, fill: 0.55, passes: 3 },               // 14
    { r: 6, c: 5, fill: 0.5, passes: 3 },                // 15
    { r: 6, c: 5, fill: 0.5, passes: 4 },                // 16
    { r: 6, c: 5, fill: 0.48, passes: 4 },               // 17
    { r: 6, c: 5, fill: 0.48, passes: 4 },               // 18
    { r: 6, c: 5, fill: 0.46, passes: 5 },               // 19
    { r: 6, c: 5, fill: 0.46, passes: 5 },               // 20
    { r: 6, c: 5, fill: 0.45, passes: 5 },               // 21
    { r: 6, c: 5, fill: 0.45, passes: 6 },               // 22
    { r: 6, c: 5, fill: 0.44, passes: 6 },               // 23
    { r: 6, c: 5, fill: 0.44, passes: 6 },               // 24
    { r: 6, c: 5, fill: 0.43, passes: 7 },               // 25
    { r: 6, c: 5, fill: 0.43, passes: 7 },               // 26
    { r: 6, c: 5, fill: 0.42, passes: 7 },               // 27
    { r: 6, c: 5, fill: 0.42, passes: 7 },               // 28
    { r: 6, c: 5, fill: 0.4, passes: 7 },                // 29
    { r: 6, c: 5, fill: 0.4, passes: 7 },                // 30
    // 31–50: harder starts (free), then no greying of finished lines (36+), then deeper chains (46+)
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 8, tries: 20000 }, // 31
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 7, tries: 20000 }, // 32
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 6, tries: 20000 }, // 33
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 6, tries: 20000 }, // 34
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 5, tries: 20000 }, // 35
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 5, noDim: true, tries: 20000 }, // 36
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 4, noDim: true, tries: 20000 }, // 37
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 4, noDim: true, tries: 20000 }, // 38
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 3, noDim: true, tries: 20000 }, // 39
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 3, noDim: true, tries: 20000 }, // 40
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 3, noDim: true, tries: 20000 }, // 41
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 2, noDim: true, tries: 20000 }, // 42
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 2, noDim: true, tries: 20000 }, // 43
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 2, noDim: true, tries: 20000 }, // 44
    { r: 6, c: 5, fill: 0.4, passes: 7, free: 2, noDim: true, tries: 20000 }, // 45
    { r: 6, c: 5, fill: 0.4, passes: 8, free: 3, noDim: true, tries: 15000 }, // 46
    { r: 6, c: 5, fill: 0.4, passes: 8, free: 3, noDim: true, tries: 15000 }, // 47
    { r: 6, c: 5, fill: 0.4, passes: 8, free: 2, noDim: true, tries: 15000 }, // 48
    { r: 6, c: 5, fill: 0.4, passes: 8, free: 2, noDim: true, tries: 15000 }, // 49
    { r: 6, c: 5, fill: 0.4, passes: 8, free: 2, noDim: true, tries: 15000 } // 50
  ];
  // 51–100: bigger pictures (7 × 6, then 8 × 7) with fewer free squares
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push(L5 <= 75 ? { r: 7, c: 6, fill: 0.42, passes: 8, free: 2, noDim: true, tries: 15000 }
    : { r: 8, c: 7, fill: 0.45, passes: 8, free: 1, noDim: true, tries: 15000 });

  /* ---------- pure model ---------- */
  function runs(line) {
    var out = [], k = 0;
    line.forEach(function (v) { if (v) k++; else if (k) { out.push(k); k = 0; } });
    if (k) out.push(k);
    return out.length ? out : [0];
  }
  // all ways to place the runs in a line of length n
  // placements are only read (filtered into new arrays), so they are kept per clue and length
  var placementCache = {};
  function placements(clue, n) {
    var key = n + ':' + clue.join(',');
    return placementCache[key] || (placementCache[key] = makePlacements(clue, n));
  }
  function makePlacements(clue, n) {
    if (clue.length === 1 && clue[0] === 0) { var z = []; for (var i = 0; i < n; i++) z.push(0); return [z]; }
    var out = [];
    (function rec(idx, pos, acc) {
      if (idx === clue.length) { var a = acc.slice(); while (a.length < n) a.push(0); out.push(a); return; }
      var len = clue[idx];
      var rest = 0;
      for (var j = idx + 1; j < clue.length; j++) rest += clue[j] + 1;
      for (var s = pos; s + len + rest <= n; s++) {
        var a2 = acc.slice();
        while (a2.length < s) a2.push(0);
        for (var t = 0; t < len; t++) a2.push(1);
        if (idx < clue.length - 1) a2.push(0);
        rec(idx + 1, a2.length, a2);
      }
    })(0, 0, []);
    return out;
  }
  // line-by-line solving; returns { solved, passes }
  function solve(rowClues, colClues, R, C) {
    var g = [];
    for (var r = 0; r < R; r++) { g.push([]); for (var c = 0; c < C; c++) g[r].push(-1); }
    var rowP = rowClues.map(function (cl) { return placements(cl, C); });
    var colP = colClues.map(function (cl) { return placements(cl, R); });
    function apply(cands, get, set, n) {
      var known = [];
      for (var i = 0; i < n; i++) known.push(get(i));
      var ok = cands.filter(function (p) { for (var i = 0; i < n; i++) if (known[i] !== -1 && known[i] !== p[i]) return false; return true; });
      var changed = false;
      if (!ok.length) return { ok: [], changed: false, bad: true };
      for (var j = 0; j < n; j++) {
        if (known[j] !== -1) continue;
        var v = ok[0][j];
        if (ok.every(function (p) { return p[j] === v; })) { set(j, v); changed = true; }
      }
      return { ok: ok, changed: changed };
    }
    var passes = 0, changed = true;
    while (changed && passes < 30) {
      changed = false; passes++;
      for (var rr = 0; rr < R; rr++) {
        var res = apply(rowP[rr], function (i) { return g[rr][i]; }, function (i, v) { g[rr][i] = v; }, C);
        if (res.bad) return { solved: false, passes: passes };
        rowP[rr] = res.ok; changed = changed || res.changed;
      }
      for (var cc = 0; cc < C; cc++) {
        var res2 = apply(colP[cc], function (i) { return g[i][cc]; }, function (i, v) { g[i][cc] = v; }, R);
        if (res2.bad) return { solved: false, passes: passes };
        colP[cc] = res2.ok; changed = changed || res2.changed;
      }
    }
    var solved = g.every(function (row) { return row.every(function (v) { return v !== -1; }); });
    return { solved: solved, passes: passes - 1 };
  }

  // The grid is drawn right to left (column 0 is the rightmost), so a row's clue read right to left
  // is simply runs(row): the run nearest the right edge comes first.
  function rowClue(row) { return runs(row); }
  function colClue(grid, c) { return runs(grid.map(function (row) { return row[c]; })); }

  // How many cells can be worked out from one line's numbers alone, on the empty board.
  function freeCells(rowClues, colClues, R, C) {
    var known = {};
    rowClues.forEach(function (cl, r) {
      var P = placements(cl, C);
      for (var c = 0; c < C; c++) if (P.every(function (p) { return p[c] === P[0][c]; })) known[r * C + c] = true;
    });
    colClues.forEach(function (cl, c) {
      var P = placements(cl, R);
      for (var r = 0; r < R; r++) if (P.every(function (p) { return p[r] === P[0][r]; })) known[r * C + c] = true;
    });
    return Object.keys(known).length;
  }

  // the same picture turned or mirrored is the same riddle (user: no repeats, even in another look): the smallest version
  function riddleKey(P) {
    var g = P.grid, R = g.length, C = g[0].length, best = null;
    for (var t = 0; t < 8; t++) {
      if (t >= 4 && R !== C) break;
      var out = [];
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var rr = t & 1 ? R - 1 - r : r, cc = t & 2 ? C - 1 - c : c;
        if (t & 4) { var x = rr; rr = cc; cc = x; }
        out[rr * C + cc] = g[r][c] ? 1 : 0;
      }
      var s = out.join('');
      if (best === null || s < best) best = s;
    }
    return R + 'x' + C + ':' + best;
  }

  function makePuzzle(spec, rnd) {
    var best = null, bestScore = -Infinity;
    var tries = spec.tries || 3000;
    for (var attempt = 0; attempt < tries; attempt++) {
      var grid = [];
      for (var r = 0; r < spec.r; r++) {
        grid.push([]);
        for (var c = 0; c < spec.c; c++) grid[r].push(rnd() < spec.fill ? 1 : 0);
      }
      var filled = grid.reduce(function (s, row) { return s + row.reduce(function (a, b) { return a + b; }, 0); }, 0);
      if (filled < 2) continue;
      var rc = grid.map(function (row) { return runs(row); });     // solver works left to right
      var cc = [];
      for (var k = 0; k < spec.c; k++) cc.push(colClue(grid, k));
      var res = solve(rc, cc, spec.r, spec.c);
      if (!res.solved) continue;
      var pz = { grid: grid, passes: res.passes };
      if (spec.free === undefined) {
        if (res.passes >= spec.passes) return pz;
        if (!best || res.passes > best.passes) best = pz;
        continue;
      }
      if (res.passes < spec.passes - 2) continue; // free cells only matter for the deep puzzles
      pz.free = freeCells(rc, cc, spec.r, spec.c);
      if (res.passes >= spec.passes && pz.free <= spec.free) return pz;
      // otherwise keep the hardest so far: deep first, then few free cells
      var score = Math.min(res.passes, spec.passes) * 10 - Math.max(0, pz.free - spec.free);
      if (score > bestScore) { bestScore = score; best = pz; }
    }
    return best;
  }

  var css = [
    '.ng-wrap{display:grid;grid-template-columns:auto auto;gap:.3rem;direction:rtl;align-items:end;justify-content:center;}',
    '.ng-corner{grid-column:1;grid-row:1;}',
    '.ng-colclues{grid-column:2;grid-row:1;display:grid;grid-template-columns:repeat(var(--c),var(--ng));gap:3px;direction:rtl;align-items:end;}',
    '.ng-cc{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;font-weight:800;font-size:1.05rem;line-height:1.15;',
    'font-variant-numeric:tabular-nums;color:var(--logic);}',
    '.ng-grid{grid-column:2;grid-row:2;display:grid;grid-template-columns:repeat(var(--c),var(--ng));gap:3px;direction:rtl;}',
    '.ng-rowclues{grid-column:1;grid-row:2;display:grid;grid-auto-rows:var(--ng);gap:3px;}',
    '.ng-rc{display:flex;align-items:center;justify-content:flex-end;gap:.35rem;padding-inline-end:.3rem;font-weight:800;font-size:1.05rem;',
    'font-variant-numeric:tabular-nums;color:var(--logic);white-space:nowrap;}',
    '.ng-cell{width:var(--ng);height:var(--ng);padding:0;border-radius:6px;border:2px solid var(--line);background:var(--surface);',
    'cursor:pointer;font-size:1.3rem;font-weight:900;color:var(--ink-soft);display:grid;place-items:center;position:relative;}',
    '.ng-cell.is-on{background:var(--ink);border-color:var(--ink);}',
    '.ng-cell.is-x::after{content:"";position:absolute;inset:24%;',
    'background:linear-gradient(45deg,transparent calc(50% - 1.5px),var(--ink-soft) calc(50% - 1.5px),var(--ink-soft) calc(50% + 1.5px),transparent calc(50% + 1.5px)),',
    'linear-gradient(-45deg,transparent calc(50% - 1.5px),var(--ink-soft) calc(50% - 1.5px),var(--ink-soft) calc(50% + 1.5px),transparent calc(50% + 1.5px));}',
    '.ng-cell:disabled{cursor:default;}',
    '.ng-done .ng-cell.is-on{background:var(--good);border-color:var(--good);}',
    '.ng-done .ng-cell.is-x::after{content:"";}',
    '.ng-line-ok{opacity:.45;}',
    '.ng-actions{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:26rem;}.ng-actions .btn{flex:1 1 auto;min-width:0;padding-inline:.45rem;font-size:.95rem;white-space:nowrap;}',
    /* the hint: the squares to mark purple; the line and its numbers blue (why) */
    '.ng-tip{opacity:1;background:var(--c-blue-soft);outline:3px solid var(--c-blue);border-radius:6px;}',
    '.ng-cell.is-tipline{box-shadow:0 0 0 2px var(--c-blue);}',
    '.ng-cell.is-tip{box-shadow:inset 0 0 0 4px var(--c-purple);}',
    '.ng-cell.is-bad{box-shadow:inset 0 0 0 4px var(--c-red);}',
    /* a long hint on a short screen (8 × 7, columns with 4 numbers): the numbers and the gaps get tighter, then the buttons */
    '.ng-c1 .ng-cc{line-height:1;font-size:.98rem;}.ng-c1 .ng-grid,.ng-c1 .ng-rowclues{gap:2px;}.ng-c1 .ng-colclues{gap:2px;}.play-board:has(.ng-c1){gap:.35rem;}',
    '.ng-c2 .ng-actions .btn{min-height:2.6rem;padding-block:.2rem;}',
    '.ng-hint{margin:0;font-size:1.05rem;color:var(--ink-soft);text-align:center;}'
  ].join('');

  BrainGames.register({
    id: 'nonogram',
    maxLevel: 100,
    name: 'ציור נסתר',
    skill: 'logic',
    tagline: 'צבעו משבצות לפי המספרים וגלו ציור',
    benefit: 'חשיבה לוגית שלב אחרי שלב',
    instructions: [
      'המספרים מימין לכל שורה ומעל כל טור אומרים כמה משבצות צבועות ברצף יש שם, לפי הסדר.',
      'למשל "2 1": קודם שתי משבצות צבועות צמודות, אחר כך לפחות משבצת ריקה, ואז עוד אחת.',
      'לחיצה צובעת משבצת, לחיצה שנייה מסמנת ✗ (בטוח ריקה), ושלישית מנקה.',
      'כשכל המשבצות הנכונות צבועות, הציור מתגלה. אין שעון.',
      'ברמות הגבוהות המספרים של שורה שהושלמה כבר לא נצבעים באפור, אז בדקו בעצמכם.'
    ],
    css: css,
    _model: { runs: runs, solve: solve, makePuzzle: makePuzzle, freeCells: freeCells, LEVELS: LEVELS, riddleKey: riddleKey },
    tutorial: BrainGames.followTutorial('המספרים ליד כל שורה ומעל כל טור אומרים כמה משבצות צבועות ברצף יש בה. למשל "3" = שלוש צבועות צמודות, ו"1 1" = שתי צבועות עם רווח ביניהן.', 'צבעו את המשבצת המסומנת (לחיצה = צבע, לחיצה שנייה = ✗ "ריקה"). ממשיכים עם המסומנות.', 'הציור התגלה! טיפ: מתחילים מהשורה עם המספר הגדול ביותר.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var ROUNDS = level <= 9 ? 4 : 3;
      var round = 0, solved = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: solved, total: ROUNDS, note: 'גיליתם ' + solved + ' מתוך ' + ROUNDS + ' ציורים' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        play(ctx.noRepeat(function () { return makePuzzle(spec, Math.random); }, riddleKey)); // not a picture played lately (turned or mirrored too)
      }

      function play(pz) {
        root.innerHTML = '';
        var R = spec.r, C = spec.c, grid = pz.grid;
        root.__ng = grid; // read by the automated tests
        var state = grid.map(function (row) { return row.map(function () { return 0; }); }); // 0 empty, 1 on, 2 x
        var done = false, hints = 0;
        // on short screens the height limit may not shrink cells below 82% of what the width allows (scroll a little instead)
        var cellPx = 'min(3.4rem, calc((100vw - 7.5rem) / ' + C + '), max(calc((100svh - 22rem) / ' + (R + 1.6) + '), calc((100vw - 7.5rem) * .82 / ' + C + ')))';

        var colClues = [], rowClues = [], cellBtns = [];
        for (var c = 0; c < C; c++) {
          colClues.push(el('div', { class: 'ng-cc' }, colClue(grid, c).map(function (n) { return el('span', null, String(n)); })));
        }
        var cells = [];
        for (var r = 0; r < R; r++) {
          cellBtns.push([]);
          for (c = 0; c < C; c++) {
            (function (r, c) {
              var b = el('button', { class: 'ng-cell', type: 'button', 'aria-label': 'שורה ' + (r + 1) + ', טור ' + (c + 1), onclick: function () { tap(r, c); } });
              cellBtns[r].push(b);
              cells.push(b);
            })(r, c);
          }
          rowClues.push(el('div', { class: 'ng-rc' }, rowClue(grid[r]).map(function (n) { return el('span', null, String(n)); })));
        }
        // grid is drawn right to left (dir: rtl), so column 0 is the rightmost; rows read the same way
        var wrap = el('div', { class: 'ng-wrap', style: { '--c': C, '--ng': cellPx } }, [
          el('div', { class: 'ng-corner' }),
          el('div', { class: 'ng-colclues' }, colClues),
          el('div', { class: 'ng-rowclues' }, rowClues),
          el('div', { class: 'ng-grid' }, cells)
        ]);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: function () { hint(); fitCells(false); } }, 'רמז');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה הכול');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var showBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reveal }, 'פתרון');
        var actions = el('div', { class: 'g-actions ng-actions' }, [hintBtn, undoBtn, clearBtn, showBtn]);
        ctx.lastResort(showBtn, hintBtn); // the solution only after trying (two hints)
        var past = []; // earlier boards, for "בטל"
        root.appendChild(wrap);
        root.appendChild(actions);
        ctx.setStatus('צבעו את המשבצות לפי המספרים');
        render();
        /* the squares take the room there really is: the width beside the row numbers, and the free height. At the
           start of a round they may grow; later (a long hint in the status line) they only shrink, once, if needed */
        function fitCells(grow) {
          if (!wrap.isConnected) return;
          var cell = wrap.querySelector('.ng-cell').getBoundingClientRect().width;
          var rc = wrap.querySelector('.ng-rowclues').getBoundingClientRect().width;
          var cs = getComputedStyle(root), inner = root.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          var wMax = Math.floor((inner - rc - 10 - (C - 1) * 3) / C);
          var app = document.querySelector('.app');
          var below = parseFloat(cs.paddingBottom) + 2 + (app ? parseFloat(getComputedStyle(app).paddingBottom) : 0) + (grow ? 12 : 2);
          var free = Math.floor(window.innerHeight - (actions.getBoundingClientRect().bottom + window.scrollY) - below);
          var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
          var t = Math.min(wMax, cell + Math.floor(free / R), 4.2 * rem);
          if (grow ? t > cell : t < cell) wrap.style.setProperty('--ng', Math.max(R >= 8 ? 26 : 28, t) + 'px'); // (8 rows: 26, so a hint fits on a phone)
          if (!grow) ctx.fitSteps(root, ['ng-c1', 'ng-c2']);
        }
        setTimeout(function () { fitCells(true); }, 0);
        // the screen changed: from the first size again, grown into the room (or smaller when it is short)
        ctx.onScreenChange(wrap, function () { wrap.style.setProperty('--ng', cellPx); fitCells(true); fitCells(false); }, 'ng-cells');

        // the grid buttons are in DOM order r, c (c = 0 rightmost in rtl): grid[r][c] uses the same c
        function lineOk(arr, clue) { return runs(arr).join() === clue.join(); }

        function render() {
          for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
            var b = cellBtns[r][c];
            b.classList.toggle('is-on', state[r][c] === 1);
            b.classList.toggle('is-x', state[r][c] === 2);
            b.disabled = done;
          }
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || state.every(function (row) { return row.every(function (v) { return !v; }); });
          // dim the clues of lines that are already right (not from level 36: less help)
          if (spec.noDim) return;
          for (r = 0; r < R; r++) {
            var on = state[r].map(function (v) { return v === 1 ? 1 : 0; });
            rowClues[r].classList.toggle('ng-line-ok', lineOk(on, runs(grid[r])));
          }
          for (var c2 = 0; c2 < C; c2++) {
            var col = state.map(function (row) { return row[c2] === 1 ? 1 : 0; });
            colClues[c2].classList.toggle('ng-line-ok', lineOk(col, colClue(grid, c2)));
          }
        }

        function autoCross() {
          if (!spec.autoX) return;
          for (var r = 0; r < R; r++) {
            var on = state[r].map(function (v) { return v === 1 ? 1 : 0; });
            if (lineOk(on, runs(grid[r]))) for (var c = 0; c < C; c++) if (state[r][c] === 0) state[r][c] = 2;
          }
          for (var c2 = 0; c2 < C; c2++) {
            var col = state.map(function (row) { return row[c2] === 1 ? 1 : 0; });
            if (lineOk(col, colClue(grid, c2))) for (var r2 = 0; r2 < R; r2++) if (state[r2][c2] === 0) state[r2][c2] = 2;
          }
        }

        /* "לימוד הכללים": a square that a row's (or a column's) numbers force, given what is painted already: every way to
           lay out that line's numbers paints it. Else any square of the picture. */
        function tutForced() {
          function forced(clue, known, len) {
            var ps = placements(clue, len).filter(function (p) { return p.every(function (v, i) { return known[i] === 1 ? v === 1 : known[i] === 2 ? v === 0 : true; }); });
            var out = [];
            for (var i = 0; i < len; i++) if (known[i] !== 1 && ps.length && ps.every(function (p) { return p[i] === 1; })) out.push(i);
            return out;
          }
          for (var r2 = 0; r2 < R; r2++) { var f = forced(rowClue(grid[r2]), state[r2], C); if (f.length) return { r: r2, c: f[0], line: 'row' }; }
          for (var c2 = 0; c2 < C; c2++) {
            var col = state.map(function (row) { return row[c2]; }), f2 = forced(colClue(grid, c2), col, R);
            if (f2.length) return { r: f2[0], c: c2, line: 'col' };
          }
          for (var r3 = 0; r3 < R; r3++) for (var c3 = 0; c3 < C; c3++) if (grid[r3][c3] === 1 && state[r3][c3] !== 1) return { r: r3, c: c3, line: null };
          return null;
        }
        root.__tutNext = function () { // "לימוד הכללים": a square of the picture not painted yet (one that its line forces)
          if (done) return null;
          var t = tutForced();
          return t ? cellBtns[t.r][t.c] : null;
        };
        root.__tutSay = function () { // why: the numbers of its row or column leave no other way
          if (done) return null;
          var t = tutForced();
          if (!t || !t.line) return null;
          var nums = (t.line === 'row' ? rowClue(grid[t.r]) : colClue(grid, t.c)).join(', ');
          return (t.line === 'row' ? 'בשורה של המשבצת המסומנת' : 'בטור של המשבצת המסומנת') + ' המספרים ' + nums +
            '. בכל דרך לסדר אותם, המשבצת המסומנת יוצאת צבועה. לכן צובעים אותה: לחצו עליה.';
        };
        function tap(r, c) {
          if (done) return;
          ctx.sound('tap');
          if (tip || cellBtns[r][c].classList.contains('is-bad')) clearTip();
          snapshot();
          state[r][c] = (state[r][c] + 1) % 3;
          if (state[r][c] === 1) autoCross();
          render();
          checkDone();
        }

        function snapshot() { past.push(state.map(function (row) { return row.slice(); })); }
        function undo() {
          if (done || !past.length) return;
          ctx.sound('tap'); clearTip();
          state = past.pop();
          ctx.setStatus('הצעד האחרון בוטל');
          render();
        }
        function clearAll() {
          if (done) return;
          ctx.sound('tap'); clearTip();
          snapshot(); // "בטל" brings the board back
          state.forEach(function (row) { for (var c = 0; c < C; c++) row[c] = 0; });
          ctx.setStatus('הלוח נוקה. אפשר להתחיל מחדש (או "בטל")');
          render();
        }

        // Hint: fix one cell that is wrong or still open (a filled one first).
        /* A hint that teaches: point at a row or column where some cell can already be worked out for sure, and
           explain how; a second tap says how many such cells there are. It never colours a cell. */
        var tip = null; // { kind: 'r' | 'c', i, n, fill, step }
        function lineOf(kind, i) {
          var out = [], L = kind === 'r' ? C : R;
          for (var j = 0; j < L; j++) {
            var r = kind === 'r' ? i : j, c = kind === 'r' ? j : i;
            // only right marks count as known: a coloured cell that should be coloured, an X where it should be empty
            out.push(state[r][c] === 1 && grid[r][c] === 1 ? 1 : state[r][c] === 2 && grid[r][c] === 0 ? 0 : -1);
          }
          return out;
        }
        // cells of a line that every way of placing its numbers agrees on, and that are not marked yet
        function sureCells(kind, i) {
          var known = lineOf(kind, i);
          var clue = kind === 'r' ? runs(grid[i]) : colClue(grid, i);
          var ps = placements(clue, known.length).filter(function (p) { return p.every(function (v, j) { return known[j] < 0 || known[j] === v; }); });
          var out = [];
          known.forEach(function (k, j) {
            if (k >= 0 || !ps.length) return;
            var v = ps[0][j];
            if (ps.every(function (p) { return p[j] === v; })) out.push({ j: j, v: v });
          });
          return out;
        }
        function clearTip() {
          tip = null;
          rowClues.forEach(function (x) { x.classList.remove('ng-tip'); });
          colClues.forEach(function (x) { x.classList.remove('ng-tip'); });
          cellBtns.forEach(function (row) { row.forEach(function (b) { b.classList.remove('is-tipline', 'is-bad', 'is-tip'); }); });
        }
        /* a hint: a wrong mark first (red, and how to fix it); else the squares one row or column decides (purple), with
           that line and its numbers in blue and why: a 0, the numbers already all painted, numbers that fill the line
           exactly, or every way to lay out the numbers (with what is marked) agrees there. Painted squares first.
           (Every picture can be solved one line at a time, so there is always such a line.) */
        function hint() {
          if (done) return;
          hints++;
          clearTip();
          for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (state[r][c] && (state[r][c] === 1) !== (grid[r][c] === 1)) {
            cellBtns[r][c].classList.add('is-bad');
            ctx.setStatus(state[r][c] === 1 ? 'רמז: המשבצת המסומנת באדום לא צבועה בציור. לחצו עליה פעם אחת: יהיה בה X'
              : 'רמז: דווקא המשבצת המסומנת באדום צבועה בציור. לחצו עליה פעמיים: היא תיצבע');
            return;
          }
          var best = null;
          ['r', 'c'].forEach(function (kind) {
            for (var i = 0; i < (kind === 'r' ? R : C); i++) {
              var sc = sureCells(kind, i), f = sc.filter(function (x) { return x.v === 1; });
              var pick = f.length ? f : sc;
              var score = (f.length ? 100 : 0) + pick.length;
              if (pick.length && (!best || score > best.score)) best = { kind: kind, i: i, score: score, cells: pick, v: pick[0].v };
            }
          });
          if (!best) return;
          tip = { kind: best.kind, i: best.i };
          var isRow = best.kind === 'r', len = isRow ? C : R;
          (isRow ? rowClues[best.i] : colClues[best.i]).classList.add('ng-tip');
          var at = function (j) { return isRow ? cellBtns[best.i][j] : cellBtns[j][best.i]; };
          for (var j = 0; j < len; j++) at(j).classList.add('is-tipline');
          best.cells.forEach(function (x) { at(x.j).classList.add('is-tip'); });
          var clue = isRow ? runs(grid[best.i]) : colClue(grid, best.i), known = lineOf(best.kind, best.i);
          var many = best.cells.length > 1, line = isRow ? 'בשורה הכחולה' : 'בטור הכחול';
          var nums = clue.length === 1 ? 'המספר ' + clue[0] : 'המספרים ' + clue.join(', '); // read right to left, as on the board
          var paint = best.v === 1, inP = many ? 'המשבצות הסגולות' : 'המשבצת הסגולה';
          var act = paint ? (many ? 'לחצו על כל אחת' : 'לחצו עליה') : (many ? 'סמנו X בכל אחת (שתי לחיצות)' : 'סמנו בה X (שתי לחיצות)');
          var painted = known.filter(function (v) { return v === 1; }).length, sum = clue.reduce(function (a2, b2) { return a2 + b2; }, 0);
          var exact = sum + clue.length - 1 === len && !known.some(function (v) { return v >= 0; });
          var owner = isRow ? 'השורה הכחולה' : 'הטור הכחול', it = isRow ? 'אותה' : 'אותו', inIt = isRow ? 'בה' : 'בו', its = isRow ? 'שלה' : 'שלו';
          var list = clue.join(', '), state1 = paint ? (many ? 'צבועות' : 'צבועה') : (many ? 'ריקות' : 'ריקה');
          var text;
          if (clue[0] === 0) text = line + ' המספר 0: אין ' + inIt + ' אף משבצת צבועה. ' + act + '.';
          else if (!paint && painted === sum) text = line + ' ' + nums + (sum === 1 ? ', והמשבצת ' + its + ' כבר צבועה.' : ', וכבר צבועות כל ' + sum + ' המשבצות ' + its + '.') + ' אז ' + inP + ' ' + state1 + ': ' + act + '.';
          else if (exact) text = (clue.length > 1 ? 'המספרים של ' + owner + ' (' + list + ') ממלאים ' + it + ' בדיוק, עם משבצת ריקה אחת בין כל שניים'
            : 'המספר של ' + owner + ' (' + clue[0] + ') ממלא ' + it + ' בדיוק') + '. אז ' + inP + ' ' + state1 + ': ' + act + '.';
          else text = line + ' ' + nums + '. בכל סידור ' + (clue.length > 1 ? 'שלהם' : 'שלו') + (known.some(function (v) { return v >= 0; }) ? ' שמתאים למה שסימנתם' : '') + ', ' + (many ? 'הסגולות' : 'הסגולה') + ' ' + state1 + ': ' + act + '.';
          ctx.setStatus('רמז: ' + text);
        }

        // Stuck: show the picture (the round does not count as solved).
        function reveal() {
          if (done) return;
          for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) state[r][c] = grid[r][c] ? 1 : 0;
          hints = 99;
          checkDone();
        }

        function checkDone() {
          for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if ((state[r][c] === 1) !== (grid[r][c] === 1)) return;
          done = true;
          if (hints <= 2) solved++;
          wrap.classList.add('ng-done');
          for (r = 0; r < R; r++) for (c = 0; c < C; c++) if (state[r][c] === 2) state[r][c] = 0;
          render();
          ctx.setStatus(hints === 99 ? 'זה הציור' : hints > 2 ? 'הציור התגלה, בעזרת רמזים' : 'מצוין! גיליתם את הציור');
          ctx.feedback(hints === 99 ? false : hints <= 2 || 'fixed', hints === 99 ? 'הנה הציור' : hints > 2 ? 'כל הכבוד, גיליתם את הציור! (עם קצת עזרה) 👏' : undefined).then(function () {
            actions.innerHTML = '';
            if (hints !== 99) { ctx.wait(ctx.SOLVED_MS).then(nextRound); return; } // a correct answer moves on by itself
            var next = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { next.disabled = true; nextRound(); } },
              round >= ROUNDS ? 'לסיכום' : 'לציור הבא');
            actions.appendChild(next);
            fitCells(false);
          });
        }
      }

      nextRound();
    }
  });
})();
