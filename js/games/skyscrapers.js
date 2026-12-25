/* בניינים — every square is a building 1 to N floors high; every row and column has each height once. A number at
   the edge says how many buildings are seen from there (a tall building hides the shorter ones behind it).
   Every puzzle has exactly one solution. Logic, spatial thinking. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = board side, keep = share of the edge numbers shown, givens = buildings shown at the start. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    // 51–100: no number given, and fewer and fewer edge clues (45% → 25%): each clue has to do more work
    if (L > 50) return { n: 5, keep: Math.round((45 - (L - 51) * 20 / 49)) / 100, givens: 0 };
    if (L <= 6) return { n: 3, keep: 0.75, givens: 1 };
    if (L <= 15) return { n: 4, keep: 0.7, givens: 2 };
    if (L <= 25) return { n: 4, keep: 0.5, givens: 0 };
    if (L <= 38) return { n: 5, keep: 0.65, givens: 2 };
    return { n: 5, keep: 0.5, givens: 1 };
  }

  function seen(line) { var top = 0, k = 0; line.forEach(function (v) { if (v > top) { top = v; k++; } }); return k; }
  // clues: { top: [..n], bottom, left, right } with 0 = no number. Lines are read from the side the number is on.
  function lineOf(g, n, side, k) {
    var out = [];
    for (var j = 0; j < n; j++) {
      if (side === 'top') out.push(g[j * n + k]);
      else if (side === 'bottom') out.push(g[(n - 1 - j) * n + k]);
      else if (side === 'left') out.push(g[k * n + j]);
      else out.push(g[k * n + (n - 1 - j)]);
    }
    return out;
  }
  // can a partly filled line still meet its number? (filled from the clue side, before the first gap)
  function lineOk(line, clue, n) {
    if (!clue) return true;
    if (line.every(Boolean)) return seen(line) === clue;
    var top = 0, k = 0;
    for (var j = 0; j < line.length && line[j]; j++) { if (line[j] > top) { top = line[j]; k++; } }
    if (k > clue) return false;
    // even in the best case the rest cannot add more than (n - top) new tops, nor fewer than 0 / 1
    if (top < n && k + (line.length - j) < clue) return false;
    if (top === n && k !== clue) return false;
    return true;
  }
  function count(n, fixed, clues, limit) {
    var g = fixed.slice(), found = 0;
    function okAt(i) {
      var r = Math.floor(i / n), c = i % n, v = g[i];
      for (var k = 0; k < n; k++) { if (k !== c && g[r * n + k] === v) return false; if (k !== r && g[k * n + c] === v) return false; }
      return lineOk(lineOf(g, n, 'left', r), clues.left[r], n) && lineOk(lineOf(g, n, 'right', r), clues.right[r], n) &&
        lineOk(lineOf(g, n, 'top', c), clues.top[c], n) && lineOk(lineOf(g, n, 'bottom', c), clues.bottom[c], n);
    }
    (function go() {
      if (found >= limit) return;
      var best = -1, bestOpts = null;
      for (var i = 0; i < n * n; i++) {
        if (g[i]) continue;
        var opts = [];
        for (var v = 1; v <= n; v++) { g[i] = v; if (okAt(i)) opts.push(v); g[i] = 0; }
        if (!opts.length) return;
        if (!bestOpts || opts.length < bestOpts.length) { best = i; bestOpts = opts; if (opts.length === 1) break; }
      }
      if (best < 0) { found++; return; }
      for (var k = 0; k < bestOpts.length && found < limit; k++) { g[best] = bestOpts[k]; go(); g[best] = 0; }
    })();
    return found;
  }
  function makePuzzle(sp, rnd) {
    var n = sp.n;
    var rows = rnd.shuffle(Array.apply(null, { length: n }).map(function (_, i) { return i; }));
    var cols = rnd.shuffle(rows.slice()), nums = rnd.shuffle(rows.map(function (x) { return x + 1; }));
    var sol = [];
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) sol.push(nums[(rows[r] + cols[c]) % n]);
    var clues = {};
    ['top', 'bottom', 'left', 'right'].forEach(function (side) { clues[side] = []; for (var k = 0; k < n; k++) clues[side].push(seen(lineOf(sol, n, side, k))); });
    var fixed = sol.map(function () { return 0; });
    rnd.shuffle(sol.map(function (_, k) { return k; })).slice(0, sp.givens).forEach(function (k) { fixed[k] = sol[k]; });
    if (count(n, fixed, clues, 2) !== 1) return null;
    var slots = [];
    ['top', 'bottom', 'left', 'right'].forEach(function (side) { for (var k = 0; k < n; k++) slots.push([side, k]); });
    var target = Math.round(slots.length * sp.keep), shown = slots.length;
    rnd.shuffle(slots).forEach(function (s) {
      if (shown <= target) return;
      var keep = clues[s[0]][s[1]];
      clues[s[0]][s[1]] = 0;
      if (count(n, fixed, clues, 2) === 1) shown--; else clues[s[0]][s[1]] = keep;
    });
    return { n: n, sol: sol, fixed: fixed, clues: clues };
  }

  /* for "לימוד הכללים": one step = tap the square, then the number (the ring moves to the number once the square is picked) */
  function fillStep(cellCls, padSel, i, v, say, why) {
    return {
      say: say, why: why,
      tap: function (b) { var c = b.querySelectorAll(cellCls)[i]; return c && c.classList.contains('is-sel') ? b.querySelectorAll(padSel)[v - 1] : c; },
      wait: function (b) { var c = b.querySelectorAll(cellCls)[i]; return !!c && c.textContent.trim() === String(v); }
    };
  }

  var css = [
    /* the edge numbers take a narrow strip (0.6 of a square), so the buildings get the room */
    '.sk-grid{--cl:calc(var(--cs) * .4);display:grid;grid-template-columns:var(--cl) repeat(var(--n),var(--cs)) var(--cl);',
    'grid-template-rows:var(--cl) repeat(var(--n),var(--cs)) var(--cl);gap:2px;direction:ltr;justify-content:center;}',
    '@media (min-width:900px){.g-split .sk-grid{--cs:min(calc((100svh - 13rem) / (var(--n) + .8)), 7rem) !important;flex:none;}',
    '.g-split .sk-pad{width:min(24rem,100%);}}',
    '.sk-cell{border:2px solid var(--line);border-radius:8px;padding:0;cursor:pointer;position:relative;overflow:hidden;background:var(--surface);',
    'font-family:var(--font-display);font-weight:900;font-size:calc(var(--cs) * .44);color:var(--ink);display:grid;place-items:center;line-height:1;}',
    /* a filled square is drawn as a building: the taller the number, the higher the blue */
    '.sk-cell .bld{position:absolute;left:12%;right:12%;bottom:0;background:var(--c-blue-soft);border:2px solid var(--c-blue);border-bottom:0;border-radius:4px 4px 0 0;}',
    '.sk-cell .num{position:relative;}',
    '.sk-cell.is-fixed{background:var(--surface-2);cursor:default;}',
    /* small numbers (user: as in Sudoku and Kakuro): up to 5 little digits, 3 a row, 1 at the top right */
    '.sk-notes{position:absolute;inset:6%;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;direction:rtl;font-family:var(--font-body);',
    'font-weight:800;font-size:calc(var(--cs) * .27);line-height:1;color:var(--ink-soft);}',
    '.sk-notes span{display:grid;place-items:center;}',
    '.sk-notes span.is-no{color:var(--c-red);}', // already standing big in its row or column
    '.sk-pad.is-notes .g-choice{color:var(--ink-soft);border-style:dashed;}',
    '.sk-note-btn[aria-pressed="true"]{background:var(--c-purple-soft);border-color:var(--c-purple);color:var(--ink);}',
    '.sk-cell.is-sel{border-color:var(--c-yellow);box-shadow:0 0 0 3px var(--c-yellow);}',
    '.sk-cell.is-bad .num{color:var(--c-red);}',
    '.sk-cell.is-tip{box-shadow:0 0 0 4px var(--c-purple);}',
    '.sk-cell.is-wrong{box-shadow:0 0 0 4px var(--c-red);}',
    '.sk-cell.is-why{box-shadow:0 0 0 4px var(--c-blue);}', /* the hint's reason */
    '.sk-clue{display:grid;place-items:center;font-weight:900;font-size:calc(var(--cs) * .37);color:var(--c-red);line-height:1;}',
    '.sk-clue small{display:none;}', // the narrow strip leaves no room for the little arrows; the number is what matters
    '.sk-clue.is-ok{color:var(--c-green);}',
    '.sk-pad{display:grid;grid-template-columns:repeat(calc(var(--n) + 1),minmax(0,1fr));gap:.4rem;width:100%;max-width:22rem;}',
    '.sk-pad .g-choice{min-height:3.2rem;font-size:1.5rem;padding:.2rem;}',
    /* a height already standing in every row and column: crossed out, so the player knows it is done (still tappable) */
    '.sk-pad .g-choice.is-full{background-color:var(--surface-2);background-image:',
    'linear-gradient(to top right,transparent calc(50% - 1.5px),var(--c-red) calc(50% - 1.5px),var(--c-red) calc(50% + 1.5px),transparent calc(50% + 1.5px)),',
    'linear-gradient(to top left,transparent calc(50% - 1.5px),var(--c-red) calc(50% - 1.5px),var(--c-red) calc(50% + 1.5px),transparent calc(50% + 1.5px));}',
    '.sk-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:22rem;}.sk-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'skyscrapers',
    maxLevel: 100,
    name: 'בניינים',
    skill: 'grid',
    tagline: 'בנו את העיר לפי כמה בניינים רואים מכל צד',
    benefit: 'חשיבה לוגית ודמיון מרחבי',
    instructions: [
      'בכל משבצת יש בניין בגובה 1 עד המספר הגדול. בכל שורה ובכל טור יש כל גובה פעם אחת.',
      'המספר בשוליים אומר כמה בניינים רואים משם, כשמסתכלים פנימה. בניין גבוה מסתיר את הנמוכים שמאחוריו.',
      'לחצו על משבצת ואז על מספר (אפשר גם במקלדת). מספר בשוליים נצבע ירוק כשהשורה שלו נכונה. גובה שכבר עומד בכל השורות מסומן ב-X.',
      'יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      puzzle: { n: 3, fixed: [0, 0, 0, 3, 1, 2, 2, 3, 1], sol: [1, 2, 3, 3, 1, 2, 2, 3, 1],
        clues: { top: [0, 0, 1], bottom: [0, 0, 0], left: [3, 0, 0], right: [0, 0, 0] } },
      steps: [
        { say: 'כל מספר הוא גובה של בניין: 1 נמוך, 3 הכי גבוה. בכל שורה ובכל טור כל גובה פעם אחת.', show: '.sk-grid' },
        { say: 'המספרים בשוליים אומרים כמה בניינים רואים מהצד הזה. בניין גבוה מסתיר את הנמוכים שמאחוריו.',
          show: '.sk-clue[aria-label="רואים 1"]' },
        fillStep('.sk-cell', '.sk-pad .g-choice', 2, 3, 'מלמעלה רואים בטור הזה רק בניין אחד. אז הראשון הוא הגבוה ביותר, והוא מסתיר את כל השאר. לחצו על המשבצת, ואז על 3.',
          'נכון! רואים רק אחד כשהגבוה ביותר עומד ראשון.'),
        fillStep('.sk-cell', '.sk-pad .g-choice', 0, 1, 'משמאל לשורה העליונה רואים 3 בניינים, כלומר את כולם. אז הם עולים מהנמוך לגבוה: 1, 2, 3. לחצו על המשבצת הראשונה, ואז על 1.',
          'נכון! כדי לראות את כולם, כל בניין גבוה מזה שלפניו.'),
        fillStep('.sk-cell', '.sk-pad .g-choice', 1, 2, 'ומה בין 1 ל-3? לחצו על המשבצת, ואז על המספר.', 'נכון! 1, 2, 3: רואים את שלושתם.')
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, count: count, seen: seen, lineOf: lineOf },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.n <= 4 ? 3 : 2, round = 0, good = 0;
      /* the game in progress is kept (user, 2026-12-24: "save the exact state of a game, and whenever I come back
         return me to the exact same game and progress"): the level, which city of the level, the ones built, and the
         city itself with every building, small number and hint so far. Not the guided round; the ordinary game, free
         play and the day's workout each keep their own; gone when the level ends; a game of another level is not
         resumed. It has its own storage key (2026-12-25, user: "still not saved"): a page with an older core.js,
         still cached by the browser, dropped the part it did not know from the main data when it read it. */
      var KEEP = !ctx.tutorial, SKEY = 'rega-lamoach-keep', SLOT = ctx.endless ? 'skyscrapers-free' : ctx.daily ? 'skyscrapers-daily' : 'skyscrapers';
      function kept() { try { var o = JSON.parse(localStorage.getItem(SKEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
      function saved() { var b = kept()[SLOT]; return KEEP && b && b.level === level ? b : null; }
      function keep(data) {
        if (!KEEP) return;
        var o = kept();
        if (data) o[SLOT] = data; else delete o[SLOT];
        try { localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) { /* storage may be off */ }
      }
      var resume = saved();
      if (KEEP && !resume) keep(null); // a game of another level: start afresh
      var move = null; // the arrow keys, for the board on show
      ctx.arrows(function (dx, dy) { if (move) move(dx, dy); });

      function nextRound() {
        if (resume) {
          var R = resume; resume = null; good = R.good || 0;
          if (R.next) round = R.round - 1; // the last city was built: on to the next one
          else { round = R.round; ctx.setProgress(round, ROUNDS); play(R.P, R); return; }
        }
        round++;
        if (round > ROUNDS && !ctx.endless) { keep(null); ctx.finish({ correct: good, total: ROUNDS, note: 'בניתם ' + good + ' מתוך ' + ROUNDS + ' ערים' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own city
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 30); // not a riddle played lately
        play(P);
      }

      function play(P, R) { // R: a kept game to go on with
        root.innerHTML = '';
        root.__sk = P; // read by the automated tests
        var n = P.n, g = P.fixed.slice(), sel = -1, done = false, hints = 0, past = [], tip = null;
        var notes = {}, noteMode = false; // notes[i] = { 2: true, ... }: the small numbers in square i
        if (R) { g = R.g.slice(); notes = R.notes || {}; hints = R.hints || 0; past = R.past || []; }
        // after every change: the whole state, for coming back to it
        function store() { if (!done) keep({ level: level, round: round, good: good, P: P, g: g, notes: notes, hints: hints, past: past.slice(-30) }); }
        // the squares take the width (thin side margins; the clue strips are .4 of a square) or the height left on the screen
        var cs = 'min(calc((100vw - 1.8rem - ' + (n + 1) * 2 + 'px) / ' + (n + 0.8) + '), calc((100svh - 22rem) / ' + (n + 0.8) + '), 5.5rem)';
        var csMax = 'min(calc((100vw - 1.8rem - ' + (n + 1) * 2 + 'px) / ' + (n + 0.8) + '), 6.5rem)';
        var grid = el('div', { class: 'sk-grid', style: { '--n': n, '--cs': cs } });
        var cellEls = [], clueEls = { top: [], bottom: [], left: [], right: [] };
        function clueEl(side, k, arrow) {
          var v = P.clues[side][k];
          var e = el('span', { class: 'sk-clue', 'aria-label': v ? 'רואים ' + v : '' }, v ? [String(v), el('small', null, arrow)] : '');
          clueEls[side][k] = e; return e;
        }
        grid.appendChild(el('span'));
        for (var c = 0; c < n; c++) grid.appendChild(clueEl('top', c, '↓'));
        grid.appendChild(el('span'));
        for (var r = 0; r < n; r++) {
          grid.appendChild(clueEl('left', r, '→'));
          for (c = 0; c < n; c++) (function (i) {
            var b = el('button', { class: 'sk-cell', type: 'button', onclick: function () { pick(i); } });
            cellEls[i] = b; grid.appendChild(b);
          })(r * n + c);
          grid.appendChild(clueEl('right', r, '←'));
        }
        grid.appendChild(el('span'));
        for (c = 0; c < n; c++) grid.appendChild(clueEl('bottom', c, '↑'));
        grid.appendChild(el('span'));
        var pad = el('div', { class: 'sk-pad', style: { '--n': n } });
        for (var v = 1; v <= n; v++) (function (v) { pad.appendChild(el('button', { class: 'g-choice', type: 'button', onclick: function () { put(v); } }, String(v))); })(v);
        pad.appendChild(el('button', { class: 'g-choice', type: 'button', 'aria-label': 'מחיקה', onclick: function () { put(0); } }, '⌫'));
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var noteBtn = el('button', { class: 'btn btn-quiet sk-note-btn', type: 'button', 'aria-pressed': 'false', onclick: function () {
          noteMode = !noteMode; noteBtn.setAttribute('aria-pressed', String(noteMode)); pad.classList.toggle('is-notes', noteMode);
          ctx.sound('tap');
          ctx.setStatus(noteMode ? 'טיוטה: לחצו על משבצת ואז על מספר, והוא ייכתב בה קטן. לחיצה נוספת מוחקת אותו. כדי לבנות בניין, לחצו שוב "✏️ טיוטה"' : 'לחצו על משבצת, ואז על גובה הבניין');
        } }, '✏️ טיוטה');
        var acts = el('div', { class: 'g-actions sk-acts' }, [hintBtn, noteBtn, undoBtn, clearBtn]);
        // on a computer the number pad and buttons sit beside the city (shared .g-split layout)
        root.classList.add('g-split');
        root.appendChild(grid); root.appendChild(el('div', { class: 'g-side' }, [pad, acts]));
        ctx.setStatus(R ? 'חזרתם לעיר שהתחלתם, בדיוק כפי שהשארתם אותה. לחצו על משבצת, ואז על גובה הבניין' : 'לחצו על משבצת, ואז על גובה הבניין');
        draw();
        store();
        setTimeout(function () { ctx.fitSize(grid, '--cs', csMax, 34); }, 0); // the city as big as the screen allows

        // height d already stands in the row or column of square i
        function taken(i, d) {
          var r = Math.floor(i / n), c = i % n;
          for (var k = 0; k < n; k++) if (g[r * n + k] === d || g[k * n + c] === d) return true;
          return false;
        }
        function dup(i) {
          var v = g[i]; if (!v) return false;
          var r = Math.floor(i / n), c = i % n;
          for (var k = 0; k < n; k++) { if (k !== c && g[r * n + k] === v) return true; if (k !== r && g[k * n + c] === v) return true; }
          return false;
        }
        function draw() {
          cellEls.forEach(function (b, i) {
            b.innerHTML = '';
            if (g[i]) {
              b.appendChild(el('span', { class: 'bld', style: { height: Math.round(g[i] / n * 82) + '%' } }));
              b.appendChild(el('span', { class: 'num' }, String(g[i])));
            } else if (notes[i] && !done) {
              var box = el('span', { class: 'sk-notes', 'aria-hidden': 'true' });
              for (var d = 1; d <= n; d++) box.appendChild(el('span', notes[i][d] && taken(i, d) ? { class: 'is-no' } : null, notes[i][d] ? String(d) : ''));
              b.appendChild(box);
            }
            b.className = 'sk-cell' + (P.fixed[i] ? ' is-fixed' : '') + (i === sel && !done ? ' is-sel' : '') + (dup(i) ? ' is-bad' : '') +
              (tip && tip.i === i ? (tip.wrong ? ' is-wrong' : ' is-tip') : tip && tip.why === i ? ' is-why' : '');
            b.setAttribute('aria-label', g[i] ? 'בניין בגובה ' + g[i] : 'משבצת ריקה');
            b.disabled = done;
          });
          ['top', 'bottom', 'left', 'right'].forEach(function (side) {
            for (var k = 0; k < n; k++) {
              var line = lineOf(g, n, side, k);
              clueEls[side][k].classList.toggle('is-ok', !!P.clues[side][k] && line.every(Boolean) && seen(line) === P.clues[side][k]);
            }
          });
          [].forEach.call(pad.children, function (b) { b.disabled = done || sel < 0; });
          // a height placed N times with no clash is done: cross it out on the pad
          for (var v = 1; v <= n; v++) {
            var uses = 0, clash = false;
            g.forEach(function (x, i) { if (x === v) { uses++; if (dup(i)) clash = true; } });
            var full = uses === n && !clash, key = pad.children[v - 1];
            key.classList.toggle('is-full', full);
            key.setAttribute('aria-label', full ? v + ', כבר בכל השורות' : String(v));
          }
          store();
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || (!g.some(function (v, i) { return v && !P.fixed[i]; }) && !Object.keys(notes).length);
          noteBtn.disabled = done;
          hintBtn.disabled = done;
        }
        // the arrow keys move the picked square (skipping squares that cannot be picked)
        function stepTo(r0, c0, dr, dc, R, Cn, ok) {
          var r = r0, c = c0;
          for (var k = 0; k < Math.max(R, Cn); k++) { r += dr; c += dc; if (r < 0 || c < 0 || r >= R || c >= Cn) return -1; if (ok(r, c)) return r * Cn + c; }
          return -1;
        }
        move = function (dx, dy) {
          if (done) return;
          if (sel < 0) { sel = P.fixed.findIndex(function (v) { return !v; }); draw(); return; }
          var to = stepTo(Math.floor(sel / n), sel % n, dy, dx, n, n, function (r, c) { return !P.fixed[r * n + c]; });
          if (to >= 0) { sel = to; draw(); }
        };
        function pick(i) { if (done || P.fixed[i]) return; ctx.sound('tap'); sel = i; draw(); }
        function save() { past.push({ g: g.slice(), notes: JSON.parse(JSON.stringify(notes)) }); }
        function put(v) {
          if (done || sel < 0) return;
          if (noteMode) { // a small number: written or erased; ⌫ clears the square's small numbers
            if (g[sel]) { ctx.setStatus('במשבצת הזו כבר יש בניין. מחקו אותו (⌫, בלי טיוטה) כדי לכתוב בה מספרים קטנים'); return; }
            if (!v && !notes[sel]) return;
            ctx.sound('tap'); save(); tip = null;
            if (!v) delete notes[sel];
            else { notes[sel] = notes[sel] || {}; notes[sel][v] = !notes[sel][v]; if (!Object.keys(notes[sel]).some(function (d) { return notes[sel][d]; })) delete notes[sel]; }
            draw(); return;
          }
          if (g[sel] === v) return;
          ctx.sound('tap'); save(); tip = null;
          g[sel] = v;
          if (v) { // the small numbers of this square go, and this height from the small numbers in its row and column
            delete notes[sel];
            var r = Math.floor(sel / n), c = sel % n;
            for (var k = 0; k < n; k++) [r * n + k, k * n + c].forEach(function (x) { if (notes[x]) notes[x][v] = false; });
          }
          draw(); check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); var u = past.pop(); g = u.g; notes = u.notes; tip = null; draw(); }
        function clearAll() { if (done) return; ctx.sound('tap'); save(); g = P.fixed.slice(); notes = {}; tip = null; ctx.setStatus('העיר נוקתה (אפשר "בטל")'); draw(); }
        function check() {
          if (g.some(function (v) { return !v; })) return;
          var ok1 = !g.some(function (_, i) { return dup(i); }) && ['top', 'bottom', 'left', 'right'].every(function (side) {
            for (var k = 0; k < n; k++) if (P.clues[side][k] && seen(lineOf(g, n, side, k)) !== P.clues[side][k]) return false;
            return true;
          });
          if (!ok1) { ctx.setStatus('העיר מלאה, אבל משהו לא מתאים. מספר בשוליים שלא ירוק מראה איפה'); return; }
          done = true; sel = -1; draw();
          var ok = hints <= 2;
          if (ok) good++;
          // solved: the kept game goes on at the next city (so coming back now does not bring this one again)
          if (round < ROUNDS || ctx.endless) keep({ level: level, round: round + 1, good: good, next: true }); else keep(null);
          ctx.setStatus('מצוין! העיר בנויה');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        /* a hint: a wrong building first; else a square with few heights possible, and why */
        function hint() {
          if (done) return;
          hints++;
          var wrong = g.map(function (v, i) { return v && v !== P.sol[i] ? i : -1; }).filter(function (i) { return i >= 0; })[0];
          if (wrong !== undefined) { tip = { i: wrong, wrong: true }; sel = wrong; ctx.setStatus('רמז: הבניין במשבצת המסומנת לא בגובה הנכון'); draw(); return; }
          // an edge "1": the first building is the tallest; an edge equal to N: they rise 1, 2, 3…
          var sides = ['left', 'right', 'top', 'bottom'];
          for (var s = 0; s < 4; s++) for (var k = 0; k < n; k++) {
            var cl = P.clues[sides[s]][k];
            if (cl !== 1 && cl !== n) continue;
            var first = sides[s] === 'left' ? k * n : sides[s] === 'right' ? k * n + n - 1 : sides[s] === 'top' ? k : (n - 1) * n + k;
            if (g[first]) continue;
            tip = { i: first }; sel = first;
            ctx.setStatus(cl === 1 ? 'רמז: מהמספר 1 ליד המשבצת המסומנת רואים רק בניין אחד, אז הוא מסתיר את כולם: זה הבניין הכי גבוה. כמה קומות יש לו?'
              : 'רמז: מהמספר ' + n + ' רואים את כל הבניינים, אז הם עולים מ-1 עד ' + n + '. כמה במשבצת המסומנת?');
            draw(); return;
          }
          // else the square whose right height is easiest: one that is the last open one in its row or column
          for (var i = 0; i < n * n; i++) {
            if (g[i]) continue;
            var r = Math.floor(i / n), c = i % n, rowOpen = 0, colOpen = 0;
            for (var j = 0; j < n; j++) { if (!g[r * n + j]) rowOpen++; if (!g[j * n + c]) colOpen++; }
            if (rowOpen === 1 || colOpen === 1) { tip = { i: i }; sel = i; ctx.setStatus('רמז: ב' + (rowOpen === 1 ? 'שורה' : 'טור') + ' של המשבצת המסומנת חסר רק גובה אחד. איזה?'); draw(); return; }
          }
          deeper();
        }
        /* ---------- deeper hints: what the edge numbers and the buildings standing leave for a square ---------- */
        var PERMS = (function perms(a) { if (a.length < 2) return [a]; var o = []; a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)); }); }); return o; })(
          Array.apply(null, { length: n }).map(function (_, i) { return i + 1; }));
        function lineCells(dir, k) { var o = []; for (var j = 0; j < n; j++) o.push(dir === 'row' ? k * n + j : j * n + k); return o; }
        function known(i, sup) { return sup && sup[i] ? sup[i] : g[i] && g[i] === P.sol[i] ? g[i] : 0; }
        // the heights square i can have as far as its row (or column) goes: its edge numbers and the right buildings in it
        function lineFits(dir, k, i, sup) {
          var cells = lineCells(dir, k), a = P.clues[dir === 'row' ? 'left' : 'top'][k], b = P.clues[dir === 'row' ? 'right' : 'bottom'][k];
          var at = cells.indexOf(i), out = {};
          PERMS.forEach(function (p) {
            for (var j = 0; j < n; j++) { var v = known(cells[j], sup); if (v && v !== p[j]) return; }
            if (a && seen(p) !== a) return;
            if (b && seen(p.slice().reverse()) !== b) return;
            out[p[at]] = 1;
          });
          return Object.keys(out).map(Number);
        }
        function fits(i, sup) {
          var r = Math.floor(i / n), c = i % n, A = lineFits('row', r, i, sup), B = lineFits('col', c, i, sup);
          return A.filter(function (v) { return B.indexOf(v) !== -1; });
        }
        // a height that, in some row or column, only one empty square can take: { i, v, dir } or null
        function onlyPlace(sup) {
          for (var t = 0; t < 2 * n; t++) {
            var dir = t < n ? 'row' : 'col', cells = lineCells(dir, t % n);
            var empty = cells.filter(function (i) { return !known(i, sup); });
            if (empty.length < 2) continue;
            var F = empty.map(function (i) { return fits(i, sup); });
            for (var v = 1; v <= n; v++) {
              if (cells.some(function (i) { return known(i, sup) === v; })) continue;
              var at = empty.filter(function (i, j) { return F[j].indexOf(v) !== -1; });
              if (at.length === 1 && F[empty.indexOf(at[0])].length > 1) return { i: at[0], v: v, dir: dir };
            }
          }
          return null;
        }
        // suppose height v in square i, fill in what is then forced: the first square left with no height (or null)
        function stuckIf(i, v) {
          var sup = {}; sup[i] = v;
          for (var guard = 0; guard < n * n; guard++) {
            var one = -1, ov = 0;
            for (var x = 0; x < n * n; x++) {
              if (known(x, sup)) continue;
              var f = fits(x, sup);
              if (!f.length) return { at: x, steps: guard };
              if (f.length === 1 && one < 0) { one = x; ov = f[0]; }
            }
            if (one < 0) { var op = onlyPlace(sup); if (!op) return null; one = op.i; ov = op.v; }
            sup[one] = ov;
          }
          return null;
        }
        function say(i, msg, why) { tip = { i: i, why: why === undefined ? -1 : why }; sel = i; ctx.setStatus('רמז: ' + msg); draw(); }
        function deeper() {
          var empty = []; for (var i = 0; i < n * n; i++) if (!g[i]) empty.push(i);
          if (!empty.length) return;
          // a square that its row and column leave one height
          for (var e = 0; e < empty.length; e++) {
            var x = empty[e], r = Math.floor(x / n), c = x % n;
            var A = lineFits('row', r, x), B = lineFits('col', c, x), both = A.filter(function (v) { return B.indexOf(v) !== -1; });
            if (both.length !== 1) continue;
            if (A.length === 1 || B.length === 1) say(x, 'בדקו את ה' + (A.length === 1 ? 'שורה' : 'טור') + ' של המשבצת המסומנת: לפי המספרים בשוליים והבניינים שכבר עומדים בה, רק גובה אחד מתאים כאן. איזה?');
            else say(x, 'במשבצת המסומנת: לפי השורה שלה אפשר רק ' + A.join(' או ') + ', ולפי הטור שלה רק ' + B.join(' או ') + '. איזה גובה מתאים לשניהם?');
            return;
          }
          // a height with one place in its row or column
          var op = onlyPlace();
          if (op) { say(op.i, 'ב' + (op.dir === 'row' ? 'שורה' : 'טור') + ' של המשבצת המסומנת חייב לעמוד בניין בגובה ' + op.v + ', וזו המשבצת היחידה בה שבה הוא מתאים (בדקו את המספרים בשוליים של כל אחת). שימו בה ' + op.v + '.'); return; }
          // what if: every height but the right one leaves some square with none
          var best = null;
          empty.forEach(function (x) {
            var f = fits(x);
            if (f.length < 2 || f.length > 3) return;
            var outs = [], steps = 0, why = -1;
            for (var j = 0; j < f.length; j++) {
              if (f[j] === P.sol[x]) continue;
              var res = stuckIf(x, f[j]);
              if (!res) return;
              outs.push(f[j]); steps += res.steps; if (why < 0) why = res.at;
            }
            var score = f.length * 100 + steps;
            if (!best || score < best.score) best = { i: x, f: f, outs: outs, why: why, score: score };
          });
          if (best) {
            say(best.i, 'במשבצת המסומנת אפשר רק ' + best.f.join(' או ') + '. נסו לחשוב: אם יהיה בה ' + best.outs.join(' או ') +
              ', אז אחרי מה שזה מכריח, למשבצת הכחולה לא יישאר אף גובה שמתאים. לכן כאן ' + P.sol[best.i] + '.', best.why);
            return;
          }
          var k = empty.slice().sort(function (a, b) { return fits(a).length - fits(b).length; })[0];
          say(k, 'זה צעד קשה, אז הנה הוא: במשבצת המסומנת בניין בגובה ' + P.sol[k] + '.');
        }
      }

      nextRound();
    }
  });
})();
