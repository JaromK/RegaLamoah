/* החלק החסר — pick the piece that fills the hole in the board exactly (perception). */
(function () {
  'use strict';

  var ROUNDS = 7;

  // Per level (1–50): board size, hole size (cells), options shown, rotation allowed.
  var LEVELS = [
    { n: 4, hole: 2, options: 3, rot: false }, // 1
    { n: 4, hole: 3, options: 3, rot: false }, // 2
    { n: 4, hole: 3, options: 3, rot: false }, // 3
    { n: 4, hole: 4, options: 3, rot: false }, // 4
    { n: 5, hole: 4, options: 3, rot: false }, // 5
    { n: 5, hole: 4, options: 4, rot: false }, // 6
    { n: 5, hole: 5, options: 4, rot: false }, // 7
    { n: 5, hole: 5, options: 4, rot: false }, // 8
    { n: 5, hole: 6, options: 4, rot: false }, // 9
    { n: 5, hole: 6, options: 4, rot: false }, // 10
    { n: 4, hole: 3, options: 3, rot: true },  // 11
    { n: 4, hole: 4, options: 3, rot: true },  // 12
    { n: 5, hole: 4, options: 4, rot: true },  // 13
    { n: 5, hole: 5, options: 4, rot: true },  // 14
    { n: 5, hole: 5, options: 4, rot: true },  // 15
    { n: 5, hole: 6, options: 4, rot: true },  // 16
    { n: 5, hole: 6, options: 4, rot: true },  // 17
    { n: 5, hole: 6, options: 4, rot: true },  // 18
    { n: 5, hole: 7, options: 4, rot: true },  // 19
    { n: 5, hole: 7, options: 4, rot: true },  // 20
    // 21–30: bigger holes; every wrong piece has the same number of cells as the hole
    { n: 5, hole: 7, options: 4, rot: true, same: true }, // 21
    { n: 5, hole: 7, options: 4, rot: true, same: true }, // 22
    { n: 5, hole: 8, options: 4, rot: true, same: true }, // 23
    { n: 5, hole: 8, options: 4, rot: true, same: true }, // 24
    { n: 5, hole: 8, options: 4, rot: true, same: true }, // 25
    { n: 5, hole: 9, options: 4, rot: true, same: true }, // 26
    { n: 5, hole: 9, options: 4, rot: true, same: true }, // 27
    { n: 5, hole: 10, options: 4, rot: true, same: true }, // 28
    { n: 5, hole: 10, options: 4, rot: true, same: true }, // 29
    { n: 5, hole: 10, options: 4, rot: true, same: true }, // 30
    // 31–50: every wrong piece also fills the same box as the hole (box); from 36 there are six pieces
    // to choose from, and from 41 the right piece is always shown turned (turned), never as the hole sits
    { n: 5, hole: 10, options: 4, rot: true, same: true, box: true }, // 31
    { n: 5, hole: 10, options: 4, rot: true, same: true, box: true }, // 32
    { n: 5, hole: 10, options: 4, rot: true, same: true, box: true }, // 33
    { n: 5, hole: 11, options: 4, rot: true, same: true, box: true }, // 34
    { n: 5, hole: 11, options: 4, rot: true, same: true, box: true }, // 35
    { n: 5, hole: 10, options: 6, rot: true, same: true, box: true }, // 36
    { n: 5, hole: 10, options: 6, rot: true, same: true, box: true }, // 37
    { n: 5, hole: 11, options: 6, rot: true, same: true, box: true }, // 38
    { n: 5, hole: 11, options: 6, rot: true, same: true, box: true }, // 39
    { n: 5, hole: 11, options: 6, rot: true, same: true, box: true }, // 40
    { n: 5, hole: 11, options: 6, rot: true, same: true, box: true, turned: true }, // 41
    { n: 5, hole: 11, options: 6, rot: true, same: true, box: true, turned: true }, // 42
    { n: 5, hole: 11, options: 6, rot: true, same: true, box: true, turned: true }, // 43
    { n: 5, hole: 12, options: 6, rot: true, same: true, box: true, turned: true }, // 44
    { n: 5, hole: 12, options: 6, rot: true, same: true, box: true, turned: true }, // 45
    { n: 5, hole: 12, options: 6, rot: true, same: true, box: true, turned: true }, // 46
    { n: 5, hole: 12, options: 6, rot: true, same: true, box: true, turned: true }, // 47
    { n: 5, hole: 13, options: 6, rot: true, same: true, box: true, turned: true }, // 48
    { n: 5, hole: 13, options: 6, rot: true, same: true, box: true, turned: true }, // 49
    { n: 5, hole: 13, options: 6, rot: true, same: true, box: true, turned: true }  // 50
  ];
  // 51–100: a 6 × 6 board with the 13-square hole somewhere in it (more to compare; a bigger hole cannot be made)
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ n: 6, hole: 13, options: 6, rot: true, same: true, box: true, turned: true });
  var MAX_EXTENT = 4; // pieces stay within a 4 × 4 box so the option cards stay readable

  /* ---------- shape helpers (shape = array of [row, col]) ---------- */
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function normalize(s) {
    var minR = Infinity, minC = Infinity;
    s.forEach(function (p) { if (p[0] < minR) minR = p[0]; if (p[1] < minC) minC = p[1]; });
    return s.map(function (p) { return [p[0] - minR, p[1] - minC]; })
      .sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  }
  function keyOf(s) { return normalize(s).map(function (p) { return p[0] + ',' + p[1]; }).join(';'); }
  function rot90(s) { return normalize(s.map(function (p) { return [p[1], -p[0]]; })); }
  function rotate(s, q) { var out = normalize(s); for (var i = 0; i < q; i++) out = rot90(out); return out; }
  function reflect(s) { return normalize(s.map(function (p) { return [p[0], -p[1]]; })); }
  function extent(s) {
    var h = 0, w = 0;
    s.forEach(function (p) { if (p[0] + 1 > h) h = p[0] + 1; if (p[1] + 1 > w) w = p[1] + 1; });
    return { h: h, w: w };
  }
  function small(s) { var e = extent(normalize(s)); return e.h <= MAX_EXTENT && e.w <= MAX_EXTENT; }
  function has(s, r, c) { for (var i = 0; i < s.length; i++) if (s[i][0] === r && s[i][1] === c) return true; return false; }
  function connected(s) {
    if (!s.length) return false;
    var seen = [s[0]], stack = [s[0]];
    while (stack.length) {
      var p = stack.pop();
      DIRS.forEach(function (d) {
        var r = p[0] + d[0], c = p[1] + d[1];
        if (has(s, r, c) && !has(seen, r, c)) { seen.push([r, c]); stack.push([r, c]); }
      });
    }
    return seen.length === s.length;
  }
  // Class key: with rotation allowed, all 4 turns count as the same piece.
  function classKey(s, rot) {
    if (!rot) return keyOf(s);
    var ks = [0, 1, 2, 3].map(function (q) { return keyOf(rotate(s, q)); }).sort();
    return ks[0];
  }
  function neighbours(s) {
    var out = [];
    s.forEach(function (p) {
      DIRS.forEach(function (d) {
        var r = p[0] + d[0], c = p[1] + d[1];
        if (!has(s, r, c) && !has(out, r, c)) out.push([r, c]);
      });
    });
    return out;
  }

  // Random connected hole of k cells inside an n × n board (absolute board coordinates).
  function growHole(n, k, rnd) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var s = [[rnd.randInt(0, n - 1), rnd.randInt(0, n - 1)]];
      var guard = 0;
      while (s.length < k && guard++ < 200) {
        var nb = neighbours(s).filter(function (p) { return p[0] >= 0 && p[0] < n && p[1] >= 0 && p[1] < n; });
        if (!nb.length) break;
        var cand = s.concat([rnd.pick(nb)]);
        if (small(cand)) s = cand;
      }
      if (s.length === k) return s;
    }
    return null;
  }

  function addCell(s, rnd) {
    var nb = rnd.shuffle(neighbours(s));
    for (var i = 0; i < nb.length; i++) { var c = s.concat([nb[i]]); if (small(c)) return normalize(c); }
    return null;
  }
  function removeCell(s, rnd) {
    if (s.length < 2) return null;
    var idx = rnd.shuffle(s.map(function (p, i) { return i; }));
    for (var i = 0; i < idx.length; i++) {
      var rest = s.filter(function (p, j) { return j !== idx[i]; });
      if (connected(rest)) return normalize(rest);
    }
    return null;
  }
  function moveCell(s, rnd) {
    var idx = rnd.shuffle(s.map(function (p, i) { return i; }));
    for (var i = 0; i < idx.length; i++) {
      var rest = s.filter(function (p, j) { return j !== idx[i]; });
      if (!connected(rest)) continue;
      var nb = rnd.shuffle(neighbours(rest));
      for (var k = 0; k < nb.length; k++) {
        if (nb[k][0] === s[idx[i]][0] && nb[k][1] === s[idx[i]][1]) continue;
        var cand = rest.concat([nb[k]]);
        if (small(cand)) return normalize(cand);
      }
    }
    return null;
  }

  // Build one round: { n, hole (board coords), options: [shape], answer: index }.
  function riddleKey(R) { return classKey(normalize(R.hole), R.rot) + (R.rot ? 'r' : ''); }

  function makeRound(spec, rnd) {
    for (var attempt = 0; attempt < 300; attempt++) {
      var hole = growHole(spec.n, spec.hole, rnd);
      if (!hole) continue;
      var shape = normalize(hole);
      var target = classKey(shape, spec.rot);
      var used = {}; used[target] = true;
      var distractors = [];
      var hb = extent(shape);
      function tryAdd(s) {
        if (!s || !small(s) || distractors.length >= spec.options - 1) return;
        if (spec.box) { // same outline box as the hole (either way round when pieces may turn)
          var e = extent(normalize(s));
          if (!((e.h === hb.h && e.w === hb.w) || (spec.rot && e.h === hb.w && e.w === hb.h))) return;
        }
        var k = classKey(s, spec.rot);
        if (used[k]) return;
        used[k] = true;
        distractors.push(normalize(s));
      }
      // 1. Same cell count, different look: the mirror image, or (without rotation) a turned copy.
      var near = [reflect(shape)];
      if (!spec.rot) near.push(rotate(shape, 1), rotate(shape, 2), rotate(shape, 3));
      rnd.shuffle(near).forEach(function (s) { if (distractors.length < 1) tryAdd(s); });
      // 2. Same count, one cell moved.
      tryAdd(moveCell(shape, rnd));
      // 3. One cell more or fewer (as a last resort only when needed).
      var extra = rnd.shuffle([function () { return addCell(shape, rnd); }, function () { return removeCell(shape, rnd); }]);
      for (var e = 0; e < (spec.box ? 80 : spec.same ? 30 : 4) && distractors.length < spec.options - 1; e++) tryAdd(moveCell(shape, rnd));
      if (spec.same && distractors.length < spec.options - 1) continue; // same cell count only: try another hole
      extra.forEach(function (f) { tryAdd(f()); });
      for (var g = 0; g < 10 && distractors.length < spec.options - 1; g++) tryAdd(rnd.pick(extra)());
      if (distractors.length < spec.options - 1) continue;
      var correct = spec.rot ? rotate(shape, rnd.randInt(spec.turned ? 1 : 0, 3)) : shape;
      // turned: never in the hole's own position (only possible when a turn changes the look)
      if (spec.turned) for (var q = 0; q < 3 && keyOf(correct) === keyOf(shape); q++) correct = rot90(correct);
      var shown = distractors.map(function (s) { return spec.rot ? rotate(s, rnd.randInt(0, 3)) : s; });
      var options = rnd.shuffle([correct].concat(shown));
      return { n: spec.n, hole: hole, options: options, answer: options.indexOf(correct), rot: spec.rot };
    }
    return null;
  }

  // Does `piece` fill `hole` exactly? (the rule the player is judged by)
  function fitsHole(piece, hole, rot) {
    var hk = keyOf(hole);
    for (var q = 0; q < (rot ? 4 : 1); q++) if (keyOf(rotate(piece, q)) === hk) return true;
    return false;
  }

  var css = [
    '.fp-board{--n:4;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:3px;direction:ltr;',
    'width:var(--fw,100%);max-width:min(17rem,calc(100svh - 26.5rem));min-width:10rem;padding:5px;border-radius:var(--radius-sm);',
    'background:var(--surface);border:2px solid var(--line);}',
    '.fp-cell{aspect-ratio:1;border-radius:4px;background:var(--perception);}',
    '.fp-cell.fp-hole{background:var(--surface);border:2px dashed var(--ink-soft);}',
    '.fp-cell.fp-filled{background:var(--good);border:none;}',
    '.fp-cell.fp-filled-bad{background:var(--sun);border:none;}',
    '.fp-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem;width:100%;max-width:20rem;}',
    '.fp-opts.fp-three{grid-template-columns:repeat(3,minmax(0,1fr));max-width:22rem;}',
    '.fp-opt.g-choice{min-height:3.5rem;padding:.6rem;display:flex;align-items:center;justify-content:center;position:relative;}',
    '.fp-mini{--n:4;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:2px;direction:ltr;width:100%;max-width:4.8rem;}',
    '.fp-mini .fp-cell{background:transparent;}',
    '.fp-mini .fp-cell.fp-on{background:var(--perception);}',
    '.fp-opt.is-correct .fp-cell.fp-on{background:var(--good);}',
    '.fp-opt.is-wrong .fp-cell.fp-on{background:var(--bad);}',
    '.fp-mark{position:absolute;top:.2rem;inset-inline-start:.4rem;font-size:1.2rem;font-weight:900;line-height:1;}'
  ].join('');

  BrainGames.register({
    id: 'fit-piece',
    maxLevel: 100,
    name: 'החלק החסר',
    skill: 'perception',
    tagline: 'מצאו את החלק שממלא את החור',
    benefit: 'תפיסת צורות והתאמה מרחבית',
    instructions: [
      'בלוח חסר חלק, והוא מסומן בקו מקווקו.',
      'מתחת ללוח יש כמה חלקים. רק אחד ממלא את החור בדיוק.',
      'לחצו על החלק המתאים.',
      'בשלבים מתקדמים החלק מוצג מסובב, ואפשר לסובב אותו בדמיון. אבל אי אפשר להפוך אותו (כמו תמונה במראה): חלק שהוא היפוך של החור לא נכנס.',
      'ברמות הגבוהות כל החלקים דומים מאוד: אותו מספר משבצות ואותו גודל. השוו משבצת אחרי משבצת.'
    ],
    css: css,
    _model: { LEVELS: LEVELS, makeRound: makeRound, fitsHole: fitsHole, normalize: normalize, riddleKey: riddleKey },
    tutorial: BrainGames.answerTutorial('בצורה למעלה חסר חלק (המשבצות המקווקוות). מוצאים איזה חלק ממלא אותו בדיוק.',
      'איזה חלק מתאים? המסומן: לחצו עליו.',
      'נכון! החלק הזה ממלא בדיוק את המקום החסר.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var round = 0, score = 0;

      function nextRound() {
        if (round >= ROUNDS) {
          ctx.finish({
            correct: score,
            total: ROUNDS,
            note: 'השלמתם ' + score + ' מתוך ' + ROUNDS + ' לוחות עם חור של ' + spec.hole + ' משבצות'
          });
          return;
        }
        round++;
        ctx.setProgress(round, ROUNDS);
        playRound();
      }

      function playRound() {
        root.innerHTML = '';
        // not a riddle played lately: known by the hole's shape (where it sits on the board is only its look)
        var R = ctx.noRepeat(function () { return makeRound(spec, ctx); }, riddleKey);
        var n = R.n;
        var holeMap = {};
        R.hole.forEach(function (p) { holeMap[p[0] * n + p[1]] = true; });
        var cells = [];
        for (var i = 0; i < n * n; i++) {
          cells.push(el('div', { class: 'fp-cell' + (holeMap[i] ? ' fp-hole' : '') }));
        }
        var board = el('div', { class: 'fp-board', style: { '--n': n }, role: 'img', 'aria-label': 'לוח עם חור של ' + R.hole.length + ' משבצות' }, cells);

        // all option cards share one box size so the pieces keep the same scale
        var box = 1;
        R.options.forEach(function (s) { var e = extent(s); box = Math.max(box, e.h, e.w); });
        var marks = [];
        var buttons = R.options.map(function (s, idx) {
          var e = extent(s);
          var offR = Math.floor((box - e.h) / 2), offC = Math.floor((box - e.w) / 2);
          var mini = [];
          for (var r = 0; r < box; r++) for (var c = 0; c < box; c++) {
            mini.push(el('div', { class: 'fp-cell' + (has(s, r - offR, c - offC) ? ' fp-on' : '') }));
          }
          var mark = el('span', { class: 'fp-mark', 'aria-hidden': 'true' }, '');
          marks.push(mark);
          return el('button', {
            class: 'g-choice fp-opt', type: 'button', 'data-tut': ctx.tutorial && idx === R.answer ? 'answer' : null,
            // "לימוד הכללים": count the squares of the hole, then compare the shape
            'data-tut-say': ctx.tutorial && idx === R.answer ? 'סופרים את המשבצות המקווקוות בחור: ' + R.hole.length + '. בודקים כל חלק: ' +
              R.options.map(function (p2, j) { return j === R.answer ? null : p2.length !== R.hole.length ? 'באחד ' + p2.length + ' משבצות' : 'לאחד יש ' + p2.length + ' משבצות, אבל צורה אחרת'; })
                .filter(Boolean).join('; ') + '. רק במסומן ' + R.hole.length + ' משבצות, ובדיוק הצורה של החור.' : null,
            'aria-label': 'חלק ' + (idx + 1) + ' (' + s.length + ' משבצות)',
            onclick: function () { onPick(idx); }
          }, [el('div', { class: 'fp-mini', style: { '--n': box } }, mini), mark]);
        });
        var opts = el('div', { class: 'fp-opts' + (buttons.length === 3 || buttons.length === 6 ? ' fp-three' : '') }, buttons);

        root.appendChild(board);
        root.appendChild(opts);
        // the board as big as the room allows, so the answers always stay on the screen
        board.style.maxWidth = 'none';
        setTimeout(function () { ctx.fitSize(board, '--fw', 'min(calc(100vw - 3rem), 20rem)', 150); }, 0);
        ctx.setStatus(spec.rot ? 'איזה חלק מתאים? אפשר לסובב, אבל לא להפוך (כמו במראה)' : 'איזה חלק ממלא את החור?');

        root.__fp = { R: R, mirror: function (k) { return classKey(reflect(R.options[k]), R.rot) === classKey(R.hole, R.rot) && k !== R.answer; } }; // read by the automated tests
        var done = false;
        function onPick(idx) {
          if (done) return;
          done = true;
          ctx.sound('tap');
          buttons.forEach(function (b) { b.disabled = true; });
          var ok = idx === R.answer;
          if (ok) score++;
          buttons[idx].classList.add(ok ? 'is-correct' : 'is-wrong');
          marks[idx].textContent = ok ? '✓' : '✗';
          if (!ok) { buttons[R.answer].classList.add('is-correct'); marks[R.answer].textContent = '✓'; }
          R.hole.forEach(function (p) {
            var c = cells[p[0] * n + p[1]];
            c.classList.remove('fp-hole');
            c.classList.add('fp-filled');
          });
          ctx.setStatus(ok ? 'מצוין! החלק נכנס בדיוק' : 'החלק הירוק נכנס בדיוק');
          var why = '';
          if (!ok) {
            var picked = R.options[idx];
            if (picked.length !== R.hole.length) why = 'בחלק הזה ' + picked.length + ' משבצות, ובחור ' + R.hole.length;
            else if (classKey(reflect(picked), R.rot) === classKey(R.hole, R.rot)) why = 'החלק הזה הפוך, כמו תמונה במראה: ' + (R.rot ? 'מותר לסובב, אבל לא להפוך' : 'הוא לא נכנס');
            else if (!R.rot && classKey(picked, true) === classKey(R.hole, true)) why = 'החלק הזה מסובב. כאן החלק צריך להיות בדיוק כמו החור, בלי לסובב';
            else why = 'הצורה של החלק שונה מהחור';
          }
          ctx.feedback(ok, ok ? undefined : why).then(function () {
            if (ok) return ctx.wait(900);
            var go = ctx.next();
            // the button adds a row: the board gives up exactly that much, so everything stays on one screen
            var over = document.documentElement.scrollHeight - window.innerHeight;
            if (over > 0) board.style.maxWidth = Math.max(140, Math.floor(board.getBoundingClientRect().width - over - 2)) + 'px';
            return go;
          }).then(nextRound);
        }
      }

      nextRound();
    }
  });
})();
