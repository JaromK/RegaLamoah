/* קאקורו — a crossword of numbers: each row-run and column-run of white cells adds up to the number in the
   dark clue cell next to it, with no number twice in a run (logic, arithmetic). Every puzzle has one solution.
   Untimed; the player may pick any level on the intro screen. */
(function () {
  'use strict';

  /* Level 1–50: h × w white area (plus one clue row and column), dmax = numbers 1…dmax,
     black = share of extra dark cells inside, givens = share of white cells filled in at the start. */
  function spec(level) {
    var L = level;
    // 51–75: longer runs (fewer black squares); 76–100: an 8 × 8 board
    if (L > 50) return { h: L > 75 ? 8 : 7, w: L > 75 ? 8 : 7, dmax: 9, black: L > 75 ? 0.28 : 0.24, givens: 0 };
    var size = L <= 6 ? 3 : L <= 14 ? 4 : L <= 24 ? 5 : L <= 36 ? 6 : 7;
    var dmax = L <= 4 ? 5 : L <= 10 ? 6 : L <= 18 ? 8 : 9;
    var givens = Math.max(0, 0.34 - L * 0.012);
    return { h: size, w: size, dmax: dmax, black: size <= 3 ? 0.12 : size <= 5 ? 0.22 : 0.28, givens: givens };
  }

  /* Model: R = h+1 rows, C = w+1 columns; row 0 and column 0 are clue cells. Column 0 is the rightmost
     (the grid is shown right-to-left), so an across run reads from its clue towards the left. */
  function runsOf(white, R, C) {
    var runs = [];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (white[r][c]) continue;
      // across run starting right after (r, c)
      var cells = [];
      for (var cc = c + 1; cc < C && white[r][cc]; cc++) cells.push(r * C + cc);
      if (cells.length >= 2) runs.push({ clue: r * C + c, dir: 'a', cells: cells });
      cells = [];
      for (var rr = r + 1; rr < R && white[rr][c]; rr++) cells.push(rr * C + c);
      if (cells.length >= 2) runs.push({ clue: r * C + c, dir: 'd', cells: cells });
    }
    return runs;
  }

  function makePattern(sp, rnd) {
    var R = sp.h + 1, C = sp.w + 1;
    for (var attempt = 0; attempt < 200; attempt++) {
      var white = [];
      for (var r = 0; r < R; r++) { white.push([]); for (var c = 0; c < C; c++) white[r].push(r > 0 && c > 0 && rnd.randInt(1, 100) > sp.black * 100); }
      // every white cell must sit in a run of 2+ cells, and runs may not be longer than dmax
      var changed = true;
      while (changed) {
        changed = false;
        for (r = 1; r < R; r++) for (c = 1; c < C; c++) {
          if (!white[r][c]) continue;
          var a = 1, d = 1, k;
          for (k = c - 1; k > 0 && white[r][k]; k--) a++;
          for (k = c + 1; k < C && white[r][k]; k++) a++;
          for (k = r - 1; k > 0 && white[k][c]; k--) d++;
          for (k = r + 1; k < R && white[k][c]; k++) d++;
          if ((a < 2 && d < 2) || a > sp.dmax || d > sp.dmax) { white[r][c] = false; changed = true; }
        }
      }
      var count = 0;
      for (r = 1; r < R; r++) for (c = 1; c < C; c++) if (white[r][c]) count++;
      if (count >= sp.h * sp.w * 0.6) return { white: white, R: R, C: C };
    }
    return null;
  }

  // runs of every white cell (1 or 2)
  function cellRuns(runs) {
    var map = {};
    runs.forEach(function (run, i) { run.cells.forEach(function (k) { (map[k] = map[k] || []).push(i); }); });
    return map;
  }

  /* combos[D][k * 64 + s] = bit masks of k different digits 1…D that add up to s (bit v = digit v). */
  var combos = {};
  function combosFor(D) {
    if (combos[D]) return combos[D];
    var t = {};
    for (var m = 2; m < (1 << (D + 1)); m += 2) {
      var k = 0, s = 0;
      for (var v = 1; v <= D; v++) if (m & (1 << v)) { k++; s += v; }
      (t[k * 64 + s] = t[k * 64 + s] || []).push(m);
    }
    return (combos[D] = t);
  }
  function bits(m) { var c = 0; while (m) { m &= m - 1; c++; } return c; }

  /* Counts solutions (up to limit). fixed = {cell: digit}. With rnd (and no sums yet) it makes a random filling.
     Each step fills the cell with the fewest possible digits; a run's possible digits come from the digit
     combinations that still reach its sum. */
  function search(P, fixed, limit, rnd) {
    var D = P.dmax, FULL = ((1 << (D + 1)) - 1) & ~1, table = combosFor(D);
    var runs = P.runs, map = P.map, cells = P.cells;
    var val = {}, used = [], filled = [], sumv = [], count = 0, first = null, second = null, nodes = 0, LIMIT = 60000;
    runs.forEach(function () { used.push(0); filled.push(0); sumv.push(0); });
    function place(k, v, sign) {
      map[k].forEach(function (ri) {
        if (sign > 0) { used[ri] |= 1 << v; filled[ri]++; sumv[ri] += v; }
        else { used[ri] &= ~(1 << v); filled[ri]--; sumv[ri] -= v; }
      });
      if (sign > 0) val[k] = v; else delete val[k];
    }
    var bad = false;
    Object.keys(fixed).forEach(function (k) {
      k = Number(k);
      if (map[k].some(function (ri) { return used[ri] & (1 << fixed[k]); })) bad = true;
      place(k, fixed[k], 1);
    });
    if (bad) return { count: 0 };
    function allowed(ri) {
      var run = runs[ri];
      if (run.sum === undefined) return FULL & ~used[ri];
      var list = table[(run.cells.length - filled[ri]) * 64 + (run.sum - sumv[ri])], out = 0;
      if (!list) return 0;
      for (var i = 0; i < list.length; i++) if (!(list[i] & used[ri])) out |= list[i];
      return out;
    }
    function rec() {
      if (count >= limit || nodes++ > LIMIT) return;
      var best = -1, bestDom = 0, bestN = 99;
      for (var i = 0; i < cells.length; i++) {
        var k = cells[i];
        if (val[k]) continue;
        var dom = FULL;
        for (var j = 0; j < map[k].length; j++) dom &= allowed(map[k][j]);
        var n = bits(dom);
        if (n < bestN) { best = k; bestDom = dom; bestN = n; if (n === 0) return; }
      }
      if (best < 0) { count++; if (!first) first = Object.assign({}, val); else if (!second) second = Object.assign({}, val); return; }
      var digits = [];
      for (var v = 1; v <= D; v++) if (bestDom & (1 << v)) digits.push(v);
      if (rnd) digits = rnd.shuffle(digits);
      for (var d = 0; d < digits.length; d++) {
        place(best, digits[d], 1);
        rec();
        place(best, digits[d], -1);
        if (count >= limit) return;
      }
    }
    rec();
    // too long a search: report it as unknown so the caller tries another board
    if (nodes > LIMIT) return { count: -1 };
    return { count: count, first: first, second: second };
  }

  /* for "לימוד הכללים": one step = tap the square, then the number (the ring moves to the number once the square is picked) */
  function fillStep(cellCls, padSel, i, v, say, why) {
    function shown(c) { var lab = c.querySelector('.mc-lab'); var t = c.textContent; return (lab ? t.slice(lab.textContent.length) : t).trim(); }
    return {
      say: say, why: why,
      tap: function (b) { var c = b.querySelectorAll(cellCls)[i]; return c && c.classList.contains('is-sel') ? b.querySelectorAll(padSel)[v - 1] : c; },
      wait: function (b) { var c = b.querySelectorAll(cellCls)[i]; return !!c && shown(c) === String(v); }
    };
  }

  // the guided round's board: a 2×2 block of white squares with its four sums
  function tutorialBoard() {
    var white = [[false, false, false], [false, true, true], [false, true, true]], fill = { 4: 1, 5: 3, 7: 2, 8: 1 };
    var runs = runsOf(white, 3, 3);
    runs.forEach(function (run) { run.sum = run.cells.reduce(function (a, k) { return a + fill[k]; }, 0); });
    return { R: 3, C: 3, white: white, runs: runs, map: cellRuns(runs), cells: [4, 5, 7, 8], dmax: 4, sol: fill, fixed: {}, extra: 0 };
  }

  function makePuzzle(sp, rnd) {
    // try boards for a short while and keep the one that needs the fewest numbers filled in for us
    var best = null, t0 = Date.now();
    for (var attempt = 0; attempt < 60 && (attempt < 3 || Date.now() - t0 < 1200); attempt++) {
      var pat = makePattern(sp, rnd);
      if (!pat) continue;
      var runs = runsOf(pat.white, pat.R, pat.C);
      var cells = [];
      for (var r = 1; r < pat.R; r++) for (var c = 1; c < pat.C; c++) if (pat.white[r][c]) cells.push(r * pat.C + c);
      var P = { R: pat.R, C: pat.C, white: pat.white, runs: runs, map: cellRuns(runs), cells: cells, dmax: sp.dmax };
      var fill = search(P, {}, 1, rnd).first;
      if (!fill) continue;
      runs.forEach(function (run) { run.sum = run.cells.reduce(function (s, k) { return s + fill[k]; }, 0); });
      var fixed = {};
      var order = rnd.shuffle(cells.slice());
      var want = Math.round(cells.length * sp.givens);
      for (var g = 0; g < want; g++) fixed[order[g]] = fill[order[g]];
      // while there is more than one answer, give away a cell where two answers differ
      var extra = 0;
      for (;;) {
        var res = search(P, fixed, 2);
        if (res.count === -1) { extra = 999; break; }
        if (res.count <= 1) break;
        var other = res.first[order[0]] !== undefined && sameFill(res.first, fill, cells) ? res.second : res.first;
        var diff = cells.filter(function (k) { return other[k] !== fill[k]; });
        var k2 = rnd.pick(diff);
        fixed[k2] = fill[k2]; extra++;
      }
      if (extra === 999) continue;
      P.sol = fill; P.fixed = fixed; P.extra = extra;
      if (!best || extra < best.extra) best = P;
      if (extra <= Math.ceil(cells.length * 0.06)) break;
    }
    return best;
  }
  function sameFill(a, b, cells) { return cells.every(function (k) { return a[k] === b[k]; }); }

  var css = [
    /* the grid is a size container: cell text scales with the real cell size (100cqw / columns) */
    '.kk-grid{touch-action:none;user-select:none;-webkit-user-select:none;display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:2px;width:var(--kw, min(100%,30rem,max(calc(100svh - 22.3rem), min(82vw, 22rem))));',
    'direction:rtl;background:var(--ink);border:3px solid var(--ink);border-radius:var(--radius-sm);overflow:hidden;container-type:inline-size;}',
    '.kk-cell{aspect-ratio:1;min-width:0;padding:0;border:0;background:var(--surface);color:var(--c-blue);font-family:var(--font-display);font-weight:900;',
    'font-size:calc(100cqw / var(--c) * .58);line-height:1;cursor:pointer;display:grid;place-items:center;}',
    '.kk-cell.is-given{color:var(--ink);background:var(--surface-2);cursor:default;}',
    /* a sum reached exactly (user: "fill with green when a sum is exactly reached"): the run full, its digits add up
       to the clue and none repeats - its squares go green and the clue number gets a green mark */
    '.kk-cell.is-sumok{background:var(--c-green-soft);}',
    '.kk-n.is-ok{background:var(--c-green);color:#fff;border-radius:.2em;padding:0 .08em;}',
    '.kk-n.is-ok i{color:#fff;}',
    '.kk-cell.is-sel{background:var(--sun);color:var(--c-on-yellow);}',
    '.kk-cell.is-run{background:var(--c-blue-soft);}',
    '.kk-cell.is-clash{color:var(--c-red);text-decoration:underline;}',
    '.kk-black{aspect-ratio:1;min-width:0;background:var(--ink-soft);position:relative;}',
    /* a clue cell: each sum with an arrow to where it counts — "10◂" for the row to its left, "9▾" for the column below */
    '.kk-clue{background:var(--ink);color:var(--surface);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4%;}',
    '.kk-n{display:flex;align-items:center;gap:.05em;font-weight:900;font-size:calc(100cqw / var(--c) * .44);line-height:1;direction:ltr;white-space:nowrap;}',
    '.kk-n i{font-style:normal;font-size:.9em;color:var(--sun);}',
    '.kk-done .kk-cell{background:var(--good-soft);}',
    /* small numbers (notes): up to 9 little digits in a 3 × 3 pattern, 1 at the top right */
    '.kk-notes{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);width:92%;height:92%;direction:rtl;',
    'font-family:var(--font-body);font-weight:800;font-size:calc(100cqw / var(--c) * .24);line-height:1;color:var(--ink-soft);}',
    '.kk-notes span{display:grid;place-items:center;}',
    '.kk-cell.is-sel .kk-notes{color:var(--c-on-yellow);}',
    /* a small number already written big in its row or column (user): red */
    '.kk-notes span.is-no,.kk-cell.is-sel .kk-notes span.is-no{color:var(--c-red);}',
    '.kk-cell.is-focus{box-shadow:inset 0 0 0 4px var(--c-purple);}',
    '.kk-cell.is-focus-run{background:var(--c-purple-soft);}',
    /* the hint's reason: the square that would be left with no number (blue) */
    '.kk-cell.is-why{box-shadow:inset 0 0 0 4px var(--c-blue);}',
    '.kk-cell.is-bad{box-shadow:inset 0 0 0 4px var(--c-red);}',
    '.kk-pad.is-notes .g-choice{font-size:1rem;color:var(--ink-soft);border-style:dashed;}',
    '.kk-note-btn[aria-pressed="true"]{background:var(--c-purple-soft);border-color:var(--c-purple);color:var(--ink);}',
    '.kk-actions{gap:.3rem;flex-wrap:nowrap;}.kk-actions .btn{padding-inline:.55rem;white-space:nowrap;font-size:.9rem;min-width:0;}',
    '.kk-tipbox{display:flex;flex-direction:column;align-items:center;gap:.5rem;width:100%;max-width:30rem;}.kk-tipbox[hidden]{display:none;}',
    '.kk-tipbox .btn{min-width:9rem;}',
    '.kk-tip{margin:0;max-width:30rem;font-size:1rem;font-weight:700;line-height:1.35;text-align:center;background:var(--c-purple-soft);',
    'border:2px solid var(--c-purple);border-radius:var(--radius-sm);padding:.4rem .7rem;}',
    '.kk-combos{display:flex;flex-direction:column;align-items:center;gap:.3rem;width:100%;max-width:30rem;}',
    '.kk-combos .btn{min-width:9rem;}',
    '.kk-combo-list{width:100%;box-sizing:border-box;background:var(--c-blue-soft);border:2px solid var(--c-blue);border-radius:var(--radius-sm);padding:.15rem .5rem;}',
    '.kk-combos[hidden]{display:none;}',
    '.kk-combo-row{margin:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 .55rem;font-size:.95rem;font-weight:700;line-height:1.3;}',
    '.kk-combo-row span{font-size:1.05rem;font-weight:900;color:var(--c-blue);unicode-bidi:isolate;}',
    '.kk-combo-row span.is-out{color:var(--ink-soft);text-decoration:line-through;font-weight:700;opacity:.7;}',
    '.kk-combo-note{margin:0;font-size:.8rem;line-height:1.2;color:var(--ink-soft);}',
    '.kk-combo-acts{display:flex;gap:.4rem;justify-content:center;}',
    '.kk-magic-tabs{display:flex;align-items:center;gap:.3rem;margin:.15rem 0 .25rem;font-weight:700;font-size:.95rem;}',
    '.kk-magic-tabs button{flex:1 1 0;min-width:0;min-height:2.5rem;padding:0;border:2px solid var(--c-blue);border-radius:10px;background:var(--surface);color:var(--c-blue);font:inherit;font-weight:900;font-size:1.15rem;cursor:pointer;}',
    '.kk-magic-tabs button[aria-pressed="true"]{background:var(--c-blue);color:#fff;}',
    '.kk-magic{display:grid;grid-template-columns:1fr 1fr;gap:0 .6rem;}.kk-magic.is-three{grid-template-columns:repeat(3,1fr);}',
    '.kk-magic .kk-combo-row{gap:0 .35rem;flex-wrap:nowrap;white-space:nowrap;}.kk-magic b{min-width:1.4rem;}',
    '.kk-pad{display:grid;grid-template-columns:repeat(var(--k),minmax(0,1fr));gap:.35rem;width:100%;max-width:30rem;}',
    '.kk-pad .g-choice{min-height:2.75rem;font-size:1.45rem;padding:0;}'
  ].join('');

  BrainGames.register({
    id: 'kakuro',
    maxLevel: 100,
    name: 'קאקורו',
    skill: 'classic',
    tagline: 'תשבץ של מספרים: כל שורה וטור מגיעים לסכום',
    benefit: 'חשבון, חשיבה לוגית ותכנון',
    instructions: [
      'במשבצות הכהות כתובים סכומים. החץ מראה לאן הסכום שייך: ◂ למשבצות שמשמאלו באותה שורה, ▾ למשבצות שמתחתיו באותו טור.',
      'מלאו מספרים במשבצות הלבנות כך שכל שורה וכל טור יגיעו לסכום שלהם.',
      'אסור לחזור על אותו מספר באותה שורה או באותו טור. לחצו על משבצת ואז על מספר.',
      'אפשר לבחור כמה משבצות יחד: גוררים את האצבע עליהן, ואז לוחצים על מספר (או על ⌫) והוא נכתב בכולן.',
      'רוצים לרשום אפשרויות? לחצו "✏️ טיוטה" ואז על מספרים, והם ייכתבו קטן במשבצת. "↶ בטל" מבטל את הצעד האחרון.',
      '"🔢 צירופים" מראה את כל הדרכים להגיע לסכומים של המשבצת שבחרתם. למשל 9 בשלוש משבצות: 1+2+6, 1+3+5, 2+3+4. "טבלת הקסם" שם מראה, בלי לבחור משבצת, את הסכומים שיש להם רק דרך אחת.',
      'תקועים? "רמז" מסמן משבצת ומסביר איך לחשוב עליה, בלי לגלות את התשובה. אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      steps: [
        { say: 'בכל משבצת לבנה כותבים מספר. המספר במשבצת הכהה הוא הסכום של המשבצות הלבנות שאחריה, לכיוון החץ. ובאותו סכום אין מספר פעמיים.', show: '.kk-grid' },
        fillStep('.kk-cell', '.kk-pad .g-choice', 0, 1, 'למשבצת המסומנת שני סכומים: 4 בשורה ו-3 בטור. סכום 3 בשתי משבצות הוא רק 1+2. סכום 4 הוא רק 1+3 (2+2 אסור, כי זה פעמיים 2). המספר שמשותף לשניהם: 1. לחצו על המשבצת, ואז על 1.',
          'נכון! 1 מתאים גם לסכום 3 וגם לסכום 4.'),
        fillStep('.kk-cell', '.kk-pad .g-choice', 1, 3, 'בשורה הזאת הסכום 4, וכבר יש 1. כמה חסר? לחצו על המשבצת, ואז על המספר.', 'נכון! 1+3=4.'),
        fillStep('.kk-cell', '.kk-pad .g-choice', 2, 2, 'בטור הזה הסכום 3, וכבר יש 1. כמה חסר?', 'נכון! 1+2=3.'),
        fillStep('.kk-cell', '.kk-pad .g-choice', 3, 1, 'ומה במשבצת האחרונה? בדקו גם את השורה (סכום 3) וגם את הטור (סכום 4).', 'נכון! 2+1=3 בשורה, 3+1=4 בטור.')
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, search: search },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.h <= 4 ? 3 : sp.h <= 5 ? 2 : 1;
      var move = null; // the arrow keys, for the board on show
      ctx.arrows(function (dx, dy) { if (move) move(dx, dy); });
      var round = 0, solved = 0;
      /* the game in progress is kept, as in בניינים (user, 2027-01-02): the level, which board of it, and the board with
         every number, small number, hint and undo step. Not the guided round; the ordinary game, free play and the day's
         workout each keep their own; gone when the level ends; a game of another level is not resumed. */
      var KEEP = !ctx.tutorial && !ctx.test, SKEY = 'rega-lamoach-keep', SLOT = ctx.endless ? 'kakuro-free' : ctx.daily ? 'kakuro-daily' : 'kakuro';
      function kept() { try { var o = JSON.parse(localStorage.getItem(SKEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
      function keep(data) {
        if (!KEEP) return;
        var o = kept();
        if (data) o[SLOT] = data; else delete o[SLOT];
        try { localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) { /* storage may be off */ }
      }
      var resume = KEEP ? kept()[SLOT] : null;
      if (resume && resume.level !== level) resume = null;
      if (!resume) keep(null); // a game of another level: start afresh
      // clue cells show each sum with an arrow (see css)

      function nextRound() {
        if (resume) {
          var R = resume; resume = null; solved = R.solved || 0;
          if (R.next) round = R.round - 1; // the last board was solved: on to the next one
          else { round = R.round; ctx.setProgress(round, ROUNDS); play(R.P, R); return; }
        }
        round++;
        if (round > ROUNDS && !ctx.endless) {
          keep(null);
          ctx.finish({ correct: solved, total: ROUNDS, note: 'פתרתם ' + solved + ' מתוך ' + ROUNDS + (ROUNDS === 1 ? ' לוח' : ' לוחות') });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? tutorialBoard() // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 20); // not a riddle played lately
        play(P);
      }

      function play(P, R) { // R: a kept game to go on with
        root.innerHTML = '';
        var val = Object.assign({}, P.fixed), sel = -1, hints = 0, done = false;
        var more = {}; // more cells picked with sel, by dragging over them: a number goes in all of them
        var notes = {}, noteMode = false, focus = null; // focus = the hinted cell { k, step, bad }
        var undoStack = []; // { val, notes, sel } before each change, for "בטל"
        if (R) { val = R.val; notes = R.notes || {}; hints = R.hints || 0; undoStack = R.undo || []; }
        // after every change: the whole state, for coming back to it
        function store() { if (!done) keep({ level: level, round: round, solved: solved, P: P, val: val, notes: notes, hints: hints, undo: undoStack.slice(-30) }); }
        var across = {}, down = {};
        P.runs.forEach(function (run) { (run.dir === 'a' ? across : down)[run.clue] = run.sum; });
        var btn = {}, kids = [], clueNum = {}; // clueNum[clue + dir]: the number's span
        for (var r = 0; r < P.R; r++) for (var c = 0; c < P.C; c++) {
          (function (k) {
            if (P.white[r][c]) {
              btn[k] = el('button', { class: 'kk-cell' + (P.fixed[k] ? ' is-given' : ''), type: 'button', onclick: function () { pick(k); } });
              kids.push(btn[k]);
            } else if (across[k] || down[k]) {
              var label = (across[k] ? 'סכום שמאלה ' + across[k] : '') + (down[k] ? ' סכום למטה ' + down[k] : '');
              // ltr inside the span: the arrow sits on the side it points to
              kids.push(el('div', { class: 'kk-black kk-clue', 'aria-label': label }, [
                across[k] ? (clueNum[k + 'a'] = el('span', { class: 'kk-n a' }, [el('i', null, '◂'), String(across[k])])) : null,
                down[k] ? (clueNum[k + 'd'] = el('span', { class: 'kk-n d' }, [String(down[k]), el('i', null, '▾')])) : null
              ]));
            } else kids.push(el('div', { class: 'kk-black', 'aria-hidden': 'true' }));
          })(r * P.C + c);
        }
        var grid = el('div', { class: 'kk-grid', style: { '--c': P.C, '--r': P.R } }, kids);
        var pad = el('div', { class: 'kk-pad', style: { '--k': P.dmax >= 8 ? 5 : P.dmax + 1 } });
        for (var v = 1; v <= P.dmax; v++) (function (v) {
          pad.appendChild(el('button', { class: 'g-choice', type: 'button', onclick: function () { put(v); } }, String(v)));
        })(v);
        pad.appendChild(el('button', { class: 'g-choice', type: 'button', 'aria-label': 'מחיקה', onclick: function () { put(0); } }, '⌫'));
        var noteBtn = el('button', { class: 'btn btn-quiet btn-sm kk-note-btn', type: 'button', 'aria-pressed': 'false', onclick: function () {
          noteMode = !noteMode; noteBtn.setAttribute('aria-pressed', String(noteMode)); pad.classList.toggle('is-notes', noteMode);
          ctx.setStatus(noteMode ? 'טיוטה: לחצו על מספר כדי לרשום אותו קטן במשבצת, או למחוק אותו' : 'מלאו מספרים מ-1 עד ' + P.dmax);
        } }, '✏️ טיוטה');
        var hintBtn = el('button', { class: 'btn btn-secondary btn-sm', type: 'button', onclick: hint }, 'רמז');
        var showBtn = el('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: reveal }, 'פתרון');
        var undoBtn = el('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet btn-sm', type: 'button', 'aria-label': 'נקה הכול', onclick: clearAll }, 'נקה');
        /* the ways to make a sum (user, 2026-12-25: "a button to see the combinations to reach numbers, for example to reach 9
           there are 3 options 126, 135, 234"): while it is on, the picked square's row and column sums are listed with
           every set of different numbers that makes them; a set that does not fit the numbers already written is struck out.
           On a phone there is no room for both, so the list takes the place of the number pad until "סגירה". */
        /* "טבלת הקסם" (user, 2026-12-26: switch to it without choosing a square): the sums that only one set of different
           numbers makes, by the number of squares. magic: null = the table while no square is picked, else the picked square's sums. */
        var comboOn = false, magic = null, magicLen = 0;
        function magicOn() { return magic === null ? sel < 0 : magic; }
        var comboList = el('div', { class: 'kk-combo-list', 'aria-live': 'polite' });
        function setCombos(on) {
          comboOn = on; magic = null; ctx.sound('tap');
          pad.hidden = actions.hidden = on;
          render(); fitBoard();
        }
        var magicBtn = el('button', { class: 'btn btn-secondary btn-sm', type: 'button', onclick: function () {
          magic = !magicOn(); ctx.sound('tap'); render(); fitBoard();
        } });
        var comboBox = el('div', { class: 'kk-combos', hidden: true }, [comboList, el('div', { class: 'kk-combo-acts' }, [magicBtn,
          el('button', { class: 'btn btn-primary btn-sm', type: 'button', onclick: function () { setCombos(false); } }, 'סגירה')])]);
        var comboBtn = el('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: function () { hideTip(); setCombos(true); } }, 'צירופים');
        var actions = el('div', { class: 'g-actions kk-actions' }, [undoBtn, clearBtn, noteBtn, comboBtn, hintBtn, showBtn]);
        ctx.lastResort(showBtn, hintBtn); // the solution only after trying (two hints)
        for (var h = 0; h < Math.min(hints, 2); h++) showBtn.__lastResort(); // the hints of a kept game count
        var tip = el('p', { class: 'kk-tip', 'aria-live': 'polite' });
        var gotIt = el('button', { class: 'btn btn-primary', type: 'button', onclick: function () { ctx.sound('tap'); hideTip(); } }, 'הבנתי');
        var tipBox = el('div', { class: 'kk-tipbox', hidden: true }, [tip, gotIt]);
        root.appendChild(grid); root.appendChild(tipBox); root.appendChild(comboBox); root.appendChild(pad); root.appendChild(actions);
        // the board as big as the screen allows (on a computer the board's own rule beside the pad decides)
        function fitBoard() { if (window.innerWidth < 900) ctx.fitSize(grid, '--kw', 'min(calc(100vw - 1.6rem), 30rem)', 250); }
        setTimeout(fitBoard, 0);
        ctx.setStatus(R ? 'חזרתם ללוח שהתחלתם, בדיוק כפי שהשארתם אותו' : 'בחרו משבצת, ואז מספר');
        sel = -1; // the player picks where to start
        render();

        function clash(k) {
          if (!val[k]) return false;
          return P.map[k].some(function (ri) {
            var run = P.runs[ri];
            if (run.cells.some(function (x) { return x !== k && val[x] === val[k]; })) return true;
            var full = run.cells.every(function (x) { return val[x]; });
            return full && run.cells.reduce(function (s, x) { return s + val[x]; }, 0) !== run.sum;
          });
        }
        // d is red in the small numbers of k when the same big number is already in its row or column (user: no more than that)
        function canBe(k, d) {
          return !P.map[k].some(function (ri) { return P.runs[ri].cells.some(function (x) { return x !== k && val[x] === d; }); });
        }
        function runOk(run) {
          var seen = {}, sum = 0;
          for (var i = 0; i < run.cells.length; i++) {
            var v = val[run.cells[i]];
            if (!v || seen[v]) return false;
            seen[v] = true; sum += v;
          }
          return sum === run.sum;
        }
        function drawMagic() {
          var lens = [], D = P.dmax;
          P.runs.forEach(function (run) { if (lens.indexOf(run.cells.length) === -1) lens.push(run.cells.length); }); // only lengths this board has
          lens.sort(function (a, b) { return a - b; });
          if (lens.indexOf(magicLen) === -1) magicLen = lens[0];
          comboList.appendChild(el('p', { class: 'kk-combo-note' }, magicLen >= 7 && magicLen < D
            ? 'רק דרך אחת. "בלי 9" = כל המספרים חוץ מ-9' : 'סכומים שיש להם רק דרך אחת. כמה משבצות בסכום?'));
          comboList.appendChild(el('div', { class: 'kk-magic-tabs' }, lens.map(function (n) {
            return el('button', { type: 'button', 'aria-label': n + ' משבצות', 'aria-pressed': String(n === magicLen),
              onclick: function () { magicLen = n; ctx.sound('tap'); drawCombos(); fitBoard(); } }, String(n));
          })));
          var all = D * (D + 1) / 2, table = combosFor(D), rows = [];
          for (var s = 1; s <= all; s++) {
            var ms = table[magicLen * 64 + s];
            if (!ms || ms.length !== 1) continue;
            var ds = [], no = []; for (var d = 1; d <= D; d++) (ms[0] & (1 << d) ? ds : no).push(d);
            // 7 or 8 of the 9 numbers: shorter to say which are missing, and it fits a phone
            rows.push(el('p', { class: 'kk-combo-row' }, [el('b', null, String(s)),
              magicLen >= 7 && no.length ? el('span', null, 'בלי ' + no.join(', ')) : el('span', { dir: 'ltr' }, ds.join('+'))]));
          }
          comboList.appendChild(el('div', { class: 'kk-magic' + (magicLen === 8 ? ' is-three' : '') }, rows));
        }
        function drawCombos() {
          if (done && comboOn) { comboOn = false; pad.hidden = actions.hidden = false; }
          comboBox.hidden = !comboOn;
          if (!comboOn) return;
          comboList.innerHTML = '';
          magicBtn.textContent = magicOn() ? 'צירופים למשבצת' : 'טבלת הקסם';
          if (magicOn()) { drawMagic(); return; }
          if (sel < 0) { comboList.appendChild(el('p', { class: 'kk-combo-row' }, 'בחרו משבצת, ויופיעו כאן כל הדרכים להגיע לסכומים שלה')); return; }
          var anyOut = false;
          P.map[sel].forEach(function (ri) {
            var run = P.runs[ri], len = run.cells.length;
            var have = 0; run.cells.forEach(function (x) { if (val[x]) have |= 1 << val[x]; });
            var row = el('p', { class: 'kk-combo-row' }, el('b', null, (run.dir === 'a' ? 'בשורה' : 'בטור') + ' ' + run.sum + ' ב-' + len + ':'));
            (combosFor(P.dmax)[len * 64 + run.sum] || []).map(function (m) {
              var ds = []; for (var d = 1; d <= P.dmax; d++) if (m & (1 << d)) ds.push(d);
              return { m: m, t: ds.join('+') };
            }).sort(function (a, b) { return a.t < b.t ? -1 : 1; }).forEach(function (o) { // 1+2+6, 1+3+5, 2+3+4
              var out = (have & o.m) !== have; if (out) anyOut = true;
              row.appendChild(el('span', { class: out ? 'is-out' : null, dir: 'ltr' }, o.t));
            });
            comboList.appendChild(row);
          });
          if (anyOut) comboList.appendChild(el('p', { class: 'kk-combo-note' }, 'מחוק: לא מתאים למספרים שכבר כתובים'));
        }
        function render() {
          drawCombos();
          var okCells = {};
          P.runs.forEach(function (run) {
            var ok = runOk(run);
            if (ok) run.cells.forEach(function (x) { okCells[x] = true; });
            if (clueNum[run.clue + run.dir]) clueNum[run.clue + run.dir].classList.toggle('is-ok', ok && !done);
          });
          var runCells = {};
          if (sel >= 0 && !done && !Object.keys(more).length) P.map[sel].forEach(function (ri) { P.runs[ri].cells.forEach(function (x) { runCells[x] = true; }); });
          var focusRun = {};
          if (focus && !done) P.map[focus.k].forEach(function (ri) { P.runs[ri].cells.forEach(function (x) { focusRun[x] = true; }); });
          P.cells.forEach(function (k) {
            var b = btn[k];
            b.textContent = val[k] ? String(val[k]) : '';
            if (!val[k] && notes[k] && !done) {
              var box = el('span', { class: 'kk-notes', 'aria-hidden': 'true' });
              for (var d = 1; d <= 9; d++) box.appendChild(el('span', notes[k][d] && !canBe(k, d) ? { class: 'is-no' } : null, notes[k][d] ? String(d) : ''));
              b.appendChild(box);
            }
            b.classList.toggle('is-focus', !!focus && focus.k === k && !done);
            b.classList.toggle('is-why', !!focus && focus.why === k && !done);
            b.classList.toggle('is-focus-run', !!focusRun[k] && !(focus && focus.k === k) && k !== sel);
            b.classList.toggle('is-bad', !!focus && !!focus.bad && focus.k === k && !done);
            b.classList.toggle('is-sel', (k === sel || !!more[k]) && !done);
            b.classList.toggle('is-run', !!runCells[k] && k !== sel);
            b.classList.toggle('is-clash', clash(k));
            b.classList.toggle('is-sumok', !!okCells[k] && !done);
            b.disabled = done;
          });
          [].forEach.call(pad.children, function (b) { b.disabled = done || sel < 0; });
          hintBtn.disabled = showBtn.disabled = done;
          undoBtn.disabled = done || !undoStack.length;
          clearBtn.disabled = done || !P.cells.some(function (k) { return (val[k] && !P.fixed[k]) || notes[k]; });
          store();
        }
        // the arrow keys move the picked square (skipping squares that cannot be picked)
        function stepTo(r0, c0, dr, dc, R, Cn, ok) {
          var r = r0, c = c0;
          for (var k = 0; k < Math.max(R, Cn); k++) { r += dr; c += dc; if (r < 0 || c < 0 || r >= R || c >= Cn) return -1; if (ok(r, c)) return r * Cn + c; }
          return -1;
        }
        move = function (dx, dy) {
          if (done) return;
          var isCell = function (r, c) { var k = r * P.C + c; return P.cells.indexOf(k) !== -1 && !P.fixed[k]; };
          more = {};
          if (sel < 0) { sel = P.cells.filter(function (k) { return !P.fixed[k]; })[0]; render(); return; }
          var to = stepTo(Math.floor(sel / P.C), sel % P.C, dy, -dx, P.R, P.C, isCell); // the board reads right to left
          if (to >= 0) { sel = to; render(); }
        };
        root.__kk = P; // (for tests)
        function pick(k) {
          if (done || P.fixed[k]) return;
          if (dragged) { dragged = false; return; } // the end of a drag, not a tap
          ctx.sound('tap'); sel = k; more = {}; hideTip(); render();
        }
        // dragging a finger (or the mouse) from cell to cell picks them all
        var dragging = false, dragged = false, startK = -1;
        function cellAt(e) {
          var t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest ? t.closest('.kk-cell') : null;
          if (!b) return -1;
          for (var k in btn) if (btn[k] === b) return Number(k);
          return -1;
        }
        if (!ctx.tutorial) {
          grid.addEventListener('pointerdown', function (e) {
            var k = cellAt(e);
            dragging = !done && k >= 0 && !P.fixed[k]; dragged = false; startK = k;
          });
          grid.addEventListener('pointermove', function (e) {
            if (dragging && e.pointerType === 'mouse' && !e.buttons) dragging = false; // let go outside the board
            if (!dragging) return;
            var k = cellAt(e);
            if (k < 0 || P.fixed[k] || k === sel || more[k]) return;
            if (!dragged) { // the drag starts: the cell it started on is the first picked
              dragged = true; more = {}; hideTip();
              sel = startK;
            }
            if (k !== sel) more[k] = true;
            ctx.sound('tap'); render();
          });
          var stopDrag = function () {
            dragging = false;
            if (dragged) setTimeout(function () { dragged = false; }, 0); // a click that follows the drag is ignored once
            if (dragged && Object.keys(more).length) ctx.setStatus('נבחרו ' + (Object.keys(more).length + 1) + ' משבצות: לחצו על מספר כדי לכתוב בכולן');
          };
          grid.addEventListener('pointerup', stopDrag); grid.addEventListener('pointercancel', stopDrag);
        }
        function picked() { return sel < 0 ? [] : [sel].concat(Object.keys(more).map(Number).filter(function (x) { return x !== sel && !P.fixed[x]; })); }
        function put(v) {
          if (done || sel < 0) return;
          ctx.sound('tap');
          undoStack.push({ val: Object.assign({}, val), notes: JSON.parse(JSON.stringify(notes)), sel: sel, more: Object.assign({}, more) });
          var ks = picked();
          if (noteMode) { // small numbers (in the cells with no big number): write or erase one in all, or clear them with ⌫
            var empty = ks.filter(function (k) { return !val[k]; });
            if (empty.length) {
              var all = v && empty.every(function (k) { return notes[k] && notes[k][v]; }); // in all of them already: erase it
              empty.forEach(function (k) {
                if (!v) delete notes[k];
                else { notes[k] = notes[k] || {}; notes[k][v] = !all; }
              });
              render(); return;
            }
          }
          if (!tipBox.hidden) { focus = null; hideTip(); } // a number written: the hint goes
          ks.forEach(function (k) {
            if (v) val[k] = v; else delete val[k];
            if (v) { // the number is now used in this row and column: drop it from their small numbers
              P.map[k].forEach(function (ri) { P.runs[ri].cells.forEach(function (x) { if (notes[x]) notes[x][v] = false; }); });
            }
          });
          // the same cells stay picked: the player chooses where to go next
          render(); check();
        }
        // every number and small number the player wrote goes; the given numbers stay (can be undone)
        function clearAll() {
          if (done) return;
          ctx.sound('tap');
          undoStack.push({ val: Object.assign({}, val), notes: JSON.parse(JSON.stringify(notes)), sel: sel, more: Object.assign({}, more) });
          val = Object.assign({}, P.fixed); notes = {};
          focus = null; hideTip();
          ctx.setStatus('הלוח נוקה. אפשר להתחיל מחדש (או "בטל")');
          render();
        }
        function undo() {
          if (done || !undoStack.length) return;
          ctx.sound('tap');
          var u = undoStack.pop();
          val = u.val; notes = u.notes; sel = u.sel; more = u.more || {};
          if (focus && val[focus.k] && !focus.bad) { focus = null; hideTip(); }
          render();
        }
        /* ---------- hints that teach: point at one cell and explain how to work it out, never fill it in ---------- */
        var NAME = { a: 'בשורה', d: 'בטור' };
        // digits that can still go in cell k as far as one run is concerned (only correct numbers count as placed)
        function runOptions(ri, k, sup) {
          var run = P.runs[ri], used = [], empty = 0, rest = run.sum;
          run.cells.forEach(function (x) {
            var v = sup && sup[x] ? sup[x] : val[x] && val[x] === P.sol[x] ? val[x] : 0;
            if (x !== k && v) { used.push(v); rest -= v; } else empty++;
          });
          var out = [];
          for (var d = 1; d <= P.dmax; d++) {
            if (used.indexOf(d) !== -1) continue;
            if (canFill(empty - 1, rest - d, used.concat([d]), 1)) out.push(d);
          }
          return { opts: out, empty: empty, rest: rest, used: used, run: run };
        }
        function canFill(n, sum, used, from) {
          if (n === 0) return sum === 0;
          for (var d = from; d <= P.dmax; d++) {
            if (used.indexOf(d) !== -1 || d > sum) continue;
            if (canFill(n - 1, sum - d, used.concat([d]), d + 1)) return true;
          }
          return false;
        }
        // the ways to fill a run's empty cells (sorted digit lists, at most 2 are needed), to spot "only one way" sums
        function combos(n, sum, used, from, acc, out) {
          if (n === 0) { if (sum === 0) out.push(acc.slice()); return out; }
          for (var d = from; d <= P.dmax && out.length < 2; d++) {
            if (used.indexOf(d) !== -1 || d > sum) continue;
            acc.push(d); combos(n - 1, sum - d, used, d + 1, acc, out); acc.pop();
          }
          return out;
        }
        function hint() {
          if (done) return;
          // 1. a wrong number comes first: mark it, without saying what is right
          var bad = P.cells.filter(function (x) { return val[x] && val[x] !== P.sol[x]; })[0];
          if (bad !== undefined) {
            hints++;
            focus = { k: bad, step: 1, bad: true }; sel = bad; more = {};
            var dup = P.map[bad].some(function (ri) { return P.runs[ri].cells.some(function (x) { return x !== bad && val[x] === val[bad]; }); });
            showTip('המספר ' + val[bad] + ' במשבצת המסומנת באדום לא מתאים. ' +
              (dup ? 'הוא כבר מופיע באותה שורה או באותו טור.' : 'בדקו שוב את הסכום של השורה ושל הטור שלה.') + ' מחקו אותו (⌫) ונסו מספר אחר.');
            render(); return;
          }
          // 2. pressing again on the same cell: list what fits its row and what fits its column
          if (focus && !focus.bad && !val[focus.k] && focus.step === 1) {
            hints++;
            focus.step = 2;
            var infos2 = P.map[focus.k].map(function (ri) { return runOptions(ri, focus.k); });
            var last = infos2.filter(function (o) { return o.empty === 1; })[0];
            if (last) { // one number missing: write out the sum to work out, not the answer
              showTip('חשבו: ' + last.run.sum + (last.used.length ? ' − ' + last.used.join(' − ') : '') + ' = ?');
            } else {
              // a list with a single number would give the answer away: say only how many fit
              showTip(infos2.map(function (o) {
                return o.opts.length === 1 ? NAME[o.run.dir] + ' מתאים רק מספר אחד. איזה?' : NAME[o.run.dir] + ' אפשר רק: ' + o.opts.join(', ');
              }).join('. ') + (infos2.length > 1 ? '. איזה מספר מתאים לשניהם?' : ''));
            }
            render(); return;
          }
          // 3. a new cell: one whose row and column leave a single number, if there is one
          var bestK = -1, bestN = 99;
          P.cells.forEach(function (x) {
            if (val[x]) return;
            var n = fits(x).length;
            if (n < bestN) { bestN = n; bestK = x; }
          });
          if (bestK < 0) return;
          hints++;
          if (bestN > 1) { // no such cell: a number the row (or column) must have, then one step ahead
            var mh = mustHere();
            if (mh) {
              var run = P.runs[mh.ri];
              focus = { k: mh.k, step: 3 }; sel = mh.k; more = {};
              showTip(NAME[run.dir] + ' של המשבצת המסומנת, ' + (mh.ways.length === 1 ? 'הדרך היחידה להגיע לסכום היא ' + mh.ways[0].join(' + ')
                  : 'כל הדרכים להגיע לסכום' + (mh.ways.length <= 3 ? ' (' + mh.ways.map(function (w) { return w.join('+'); }).join(', ') + ')' : '') + ' כוללות ' + mh.d) +
                '. בדקו איפה בה יכול לעמוד ' + mh.d + ': רק במשבצת המסומנת, כי בשאר המשבצות שלה הוא לא מתאים לכיוון השני.');
              render(); return;
            }
            whatIf(); return;
          }
          focus = { k: bestK, step: 1 }; sel = bestK; more = {};
          var infos = P.map[bestK].map(function (ri) { return runOptions(ri, bestK); });
          var one = infos.filter(function (o) { return o.empty === 1; })[0];
          var text;
          if (one) {
            text = 'נסו את המשבצת המסומנת: ' + NAME[one.run.dir] + ' שלה חסר רק מספר אחד. הסכום הוא ' + one.run.sum +
              (one.used.length ? ' וכבר כתוב שם ' + one.used.join(' + ') : '') + '. כמה חסר?';
          } else {
            var uniq = infos.filter(function (o) { return combos(o.empty, o.rest, o.used, 1, [], []).length === 1; })[0];
            if (uniq) {
              var c = combos(uniq.empty, uniq.rest, uniq.used, 1, [], [])[0];
              var other = infos.filter(function (o) { return o !== uniq; })[0];
              text = 'נסו את המשבצת המסומנת. ' + NAME[uniq.run.dir] + ' שלה ' + uniq.empty + ' משבצות ריקות שסכומן ' + uniq.rest +
                ', ויש לזה רק דרך אחת: ' + c.join(' + ') + '.' +
                (other ? ' עכשיו בדקו את ' + (other.run.dir === 'a' ? 'השורה' : 'הטור') + ' שלה: איזה מהמספרים האלה מתאים גם שם?' : '');
            } else {
              text = 'נסו את המשבצת המסומנת. חשבו אילו מספרים מתאימים לשורה שלה ואילו לטור שלה: רק מספר אחד מתאים לשניהם.' +
                ' (לחיצה נוספת על "רמז" תראה את האפשרויות)';
            }
          }
          showTip(text);
          render();
        }
        // the numbers that fit cell k in both its row and its column (sup: numbers supposed in other cells)
        function fits(k, sup) {
          var set = null;
          P.map[k].forEach(function (ri) {
            var o = runOptions(ri, k, sup).opts;
            set = set ? set.filter(function (d) { return o.indexOf(d) !== -1; }) : o;
          });
          return set;
        }
        /* a number every way to reach a run's sum uses, which only one empty cell of the run can take:
           { k, d, ri } or null */
        function mustHere(sup) {
          for (var ri = 0; ri < P.runs.length; ri++) {
            var run = P.runs[ri], used = [], rest = run.sum, empty = [];
            run.cells.forEach(function (x) {
              var v = sup && sup[x] ? sup[x] : val[x] && val[x] === P.sol[x] ? val[x] : 0;
              if (v) { used.push(v); rest -= v; } else empty.push(x);
            });
            if (empty.length < 2) continue;
            var ways = [];
            (function all(n, sum, from, acc) {
              if (!n) { if (!sum) ways.push(acc.slice()); return; }
              for (var d = from; d <= P.dmax && d <= sum; d++) if (used.indexOf(d) === -1) { acc.push(d); all(n - 1, sum - d, d + 1, acc); acc.pop(); }
            })(empty.length, rest, 1, []);
            if (!ways.length) continue;
            var F = empty.map(function (x) { return fits(x, sup); });
            for (var d = 1; d <= P.dmax; d++) {
              if (!ways.every(function (w) { return w.indexOf(d) !== -1; })) continue;
              var at = empty.filter(function (x, i) { return F[i].indexOf(d) !== -1; });
              if (at.length === 1 && F[empty.indexOf(at[0])].length > 1) return { k: at[0], d: d, ri: ri, ways: ways };
            }
          }
          return null;
        }
        /* suppose d in cell k and fill in every cell that then has a single number: the first cell left with no number
           at all (or null if none is) */
        function stuckIf(k, d) {
          var sup = {}; sup[k] = d;
          for (var guard = 0; guard < P.cells.length; guard++) {
            var single = -1, sd = 0;
            for (var i = 0; i < P.cells.length; i++) {
              var x = P.cells[i];
              if (sup[x] || (val[x] && val[x] === P.sol[x])) continue;
              var f = fits(x, sup);
              if (!f.length) return { at: x, steps: guard };
              if (f.length === 1 && single < 0) { single = x; sd = f[0]; }
            }
            if (single < 0) { var mh = mustHere(sup); if (!mh) return null; single = mh.k; sd = mh.d; }
            sup[single] = sd;
          }
          return null;
        }
        /* no cell is settled by its own row and column: a cell where every number but one leads to a cell with no
           number left ("what if"); if there is none, the number is said (the hint never goes round in a loop) */
        function whatIf() {
          var best = null;
          P.cells.forEach(function (x) {
            if (val[x] && val[x] === P.sol[x]) return;
            if (val[x]) return;
            var f = fits(x);
            if (f.length < 2 || f.length > 3) return;
            var outs = [], steps = 0, why = -1;
            for (var i = 0; i < f.length; i++) {
              if (f[i] === P.sol[x]) continue;
              var r = stuckIf(x, f[i]);
              if (!r) return;
              outs.push(f[i]); steps += r.steps; if (why < 0) why = r.at;
            }
            var score = f.length * 100 + steps;
            if (!best || score < best.score) best = { k: x, f: f, outs: outs, why: why, score: score };
          });
          if (best) {
            focus = { k: best.k, step: 3, why: best.why }; sel = best.k; more = {};
            var rightN = P.sol[best.k];
            showTip('במשבצת המסומנת מתאימים לשורה ולטור רק ' + best.f.join(' או ') + '. נסו לחשוב: אם יהיה בה ' + best.outs.join(' או ') +
              ', אז אחרי המשבצות שזה מכריח, למשבצת הכחולה לא יישאר אף מספר שמתאים לשורה ולטור שלה. לכן במשבצת המסומנת: ' + rightN + '.');
            render(); return;
          }
          var k = P.cells.filter(function (x) { return !val[x]; }).sort(function (a, b) { return fits(a).length - fits(b).length; })[0];
          focus = { k: k, step: 3 }; sel = k; more = {};
          showTip('זה צעד קשה, אז הנה הוא: במשבצת המסומנת כתבו ' + P.sol[k] + '.');
          render();
        }
        // a hint under the board takes the place of the number pad and the buttons (no room for all on a phone);
        // "הבנתי" or a tap on a square brings them back, and the hinted square stays marked
        function showTip(t) { tip.textContent = t; tipBox.hidden = false; pad.hidden = actions.hidden = true; ctx.setStatus('רמז'); fitBoard(); }
        function hideTip() { if (tipBox.hidden) return; tipBox.hidden = true; pad.hidden = actions.hidden = false; fitBoard(); }
        function reveal() { if (done) return; val = Object.assign({}, P.sol); hints = 99; focus = null; hideTip(); render(); check(); }
        function check() {
          if (P.cells.some(function (k) { return !val[k]; })) return;
          // any filling that meets every sum is right, even if it differs from ours
          var good = P.cells.every(function (k) { return !clash(k); });
          if (!good) { ctx.setStatus('הלוח מלא, אבל יש סכום שלא מסתדר. המספרים האדומים צריכים תיקון'); return; }
          done = true;
          hideTip(); focus = null;
          var ok = hints <= (P.cells.length > 20 ? 3 : 2);
          if (ok) solved++;
          // solved: the kept game goes on at the next board (so coming back now does not bring this one again)
          if (round < ROUNDS || ctx.endless) keep({ level: level, round: round + 1, solved: solved, next: true }); else keep(null);
          grid.classList.add('kk-done');
          render();
          ctx.setStatus(hints === 99 ? 'זה הפתרון' : ok ? 'מצוין! כל הסכומים נכונים' : 'הלוח פתור, בעזרת רמזים');
          ctx.feedback(hints === 99 ? false : ok || 'fixed', hints === 99 ? 'הנה הפתרון' : ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () {
            actions.innerHTML = '';
            if (hints !== 99) { ctx.solved().then(nextRound); return; }
            var next = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { next.disabled = true; nextRound(); } },
              round >= ROUNDS && !ctx.endless ? 'לסיכום' : 'ללוח הבא');
            actions.appendChild(next);
          });
        }
      }

      nextRound();
    }
  });
})();
