/* מחיקה לסכום (Sumplete) — a square of numbers with a sum at the end of every row and column. Cross out numbers so
   that in each row and each column the numbers left add up to its sum. Every board has exactly one answer (checked by
   a full search). Tap: ✕ crossed out, again: ◯ stays for sure, again: as before. A hint teaches the next step from the
   sums (purple: the number, blue: the row or column that decides it), never in a loop; "what if" when one line is not
   enough; only then it is said. Math, logic. Untimed. */
(function () {
  'use strict';

  /* n: board side; max: the biggest number (small numbers give a sum more ways, so a row alone decides less);
     tries: boards made, the hardest kept; deep: prefer boards that need a 'what if' (a row and a column together are
     not enough) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L <= 8) return { n: 3, max: 9, tries: 1, rounds: 3 };
    if (L <= 25) return { n: 4, max: 9, tries: L <= 15 ? 2 : 4, rounds: 3 };
    if (L <= 50) return { n: 5, max: L <= 38 ? 9 : 7, tries: 6, rounds: 2 };
    if (L <= 75) return { n: 6, max: L <= 62 ? 7 : 6, tries: 8, rounds: 1 };
    return { n: 7, max: L <= 88 ? 6 : 5, tries: 8, deep: true, rounds: 1 };
  }

  function lines(n) {
    var out = [];
    for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push(r * n + c); out.push({ kind: 'row', k: r, cells: row }); }
    for (c = 0; c < n; c++) { var col = []; for (r = 0; r < n; r++) col.push(r * n + c); out.push({ kind: 'col', k: c, cells: col }); }
    return out;
  }
  // the ways a line can keep numbers that add up to its sum: masks over the line (bit j = its j-th square stays),
  // fitting what is known (known[i]: 1 crossed out, 2 stays)
  function waysOf(g, cells, sum, known) {
    var out = [], m = cells.length;
    for (var mask = 0; mask < (1 << m); mask++) {
      var s = 0, ok = true;
      for (var j = 0; j < m && ok; j++) {
        var keep = (mask >> j) & 1, kn = known ? known[cells[j]] : 0;
        if ((kn === 1 && keep) || (kn === 2 && !keep)) ok = false;
        if (keep) s += g[cells[j]];
      }
      if (ok && s === sum) out.push(mask);
    }
    return out;
  }
  // the number of answers (up to limit): rows one by one, columns kept within reach
  function count(n, g, rs, cs, limit) {
    var opts = [];
    for (var r = 0; r < n; r++) {
      var cells = []; for (var c = 0; c < n; c++) cells.push(r * n + c);
      opts.push(waysOf(g, cells, rs[r]));
    }
    var colSum = [], left = [], found = 0;
    for (c = 0; c < n; c++) { colSum.push(0); var t = 0; for (r = 0; r < n; r++) t += g[r * n + c]; left.push(t); }
    (function go(r) {
      if (found >= limit) return;
      if (r === n) { for (var c = 0; c < n; c++) if (colSum[c] !== cs[c]) return; found++; return; }
      for (c = 0; c < n; c++) left[c] -= g[r * n + c];
      for (var o = 0; o < opts[r].length && found < limit; o++) {
        var mask = opts[r][o], ok = true;
        for (c = 0; c < n; c++) if ((mask >> c) & 1) colSum[c] += g[r * n + c];
        for (c = 0; c < n && ok; c++) if (colSum[c] > cs[c] || colSum[c] + left[c] < cs[c]) ok = false;
        if (ok) go(r + 1);
        for (c = 0; c < n; c++) if ((mask >> c) & 1) colSum[c] -= g[r * n + c];
      }
      for (c = 0; c < n; c++) left[c] += g[r * n + c];
    })(0);
    return found;
  }

  /* what the rows and columns decide one by one (each alone), until nothing more: { K, bad } (bad: a line left with no
     way). K[i]: 1 crossed out, 2 stays, 0 open */
  function deduce(P, K) {
    var L = lines(P.n);
    for (;;) {
      var moved = false;
      for (var a = 0; a < L.length; a++) {
        var line = L[a], sum = line.kind === 'row' ? P.rs[line.k] : P.cs[line.k];
        var ws = waysOf(P.g, line.cells, sum, K);
        if (!ws.length) return { K: K, bad: line };
        line.cells.forEach(function (x, j) {
          if (K[x]) return;
          if (ws.every(function (w) { return (w >> j) & 1; })) { K[x] = 2; moved = true; }
          else if (ws.every(function (w) { return !((w >> j) & 1); })) { K[x] = 1; moved = true; }
        });
      }
      if (!moved) return { K: K, bad: null };
    }
  }
  // how hard a board is: lines with more than one way at the start, and whether rows and columns alone solve it
  function grade(P) {
    var L = lines(P.n), amb = 0;
    L.forEach(function (line) { if (waysOf(P.g, line.cells, line.kind === 'row' ? P.rs[line.k] : P.cs[line.k]).length > 1) amb++; });
    var d = deduce(P, P.g.map(function () { return 0; }));
    return { amb: amb, byLines: d.K.every(Boolean) };
  }
  function makePuzzle(sp, rnd) {
    var best = null, bestScore = -1;
    for (var t = 0; t < sp.tries; t++) {
      var P = makeOne(sp, rnd);
      if (!P) continue;
      var gr = grade(P);
      // up to 75 a board is solved by rows and columns alone; 76–100 prefer one that needs a 'what if'
      var score = gr.amb + (sp.deep ? (gr.byLines ? 0 : 100) : (gr.byLines ? 100 : 0));
      if (score > bestScore) { best = P; bestScore = score; }
    }
    return best;
  }
  function makeOne(sp, rnd) {
    var n = sp.n, N = n * n;
    for (var attempt = 0; attempt < 400; attempt++) {
      var g = [], keep = [];
      for (var i = 0; i < N; i++) { g.push(rnd.randInt(1, sp.max || 9)); keep.push(rnd.randInt(1, 100) <= 55 ? 1 : 0); }
      // every row and column keeps at least one number and crosses out at least one
      var ok = true;
      for (var r = 0; r < n && ok; r++) {
        var kr = 0, kc = 0;
        for (var c = 0; c < n; c++) { kr += keep[r * n + c]; kc += keep[c * n + r]; }
        if (!kr || kr === n || !kc || kc === n) ok = false;
      }
      if (!ok) continue;
      var rs = [], cs = [];
      for (r = 0; r < n; r++) { var s = 0, t = 0; for (c = 0; c < n; c++) { s += keep[r * n + c] * g[r * n + c]; t += keep[c * n + r] * g[c * n + r]; } rs.push(s); cs.push(t); }
      if (count(n, g, rs, cs, 2) === 1) return { n: n, g: g, rs: rs, cs: cs, keep: keep };
    }
    return null;
  }

  var css = [
    '.su-grid{--cell:3.4rem;display:grid;grid-template-columns:repeat(var(--m),var(--cell));gap:4px;direction:rtl;flex:none;}',
    '.su-cell{position:relative;width:var(--cell);height:var(--cell);padding:0;margin:0;border-radius:10px;border:2px solid var(--line);',
    'background:var(--surface);cursor:pointer;display:grid;place-items:center;font-family:var(--font-display);font-weight:900;',
    'font-size:calc(var(--cell) * .55);line-height:1;color:var(--ink);}',
    '.su-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;}',
    /* crossed out: grey, the number faint, a red ✕ over it */
    '.su-cell.is-out{background:var(--c-black-soft);color:var(--ink-soft);opacity:.85;}',
    '.su-cell.is-out::after{content:"✕";position:absolute;inset:0;display:grid;place-items:center;color:var(--c-red);font-size:calc(var(--cell) * .8);font-weight:900;opacity:.8;}',
    '.su-cell.is-keep{box-shadow:inset 0 0 0 4px var(--c-green);border-radius:50%;}',
    '.su-sum{width:var(--cell);height:var(--cell);border-radius:10px;background:#3b3a36;color:#fff;display:grid;place-items:center;',
    'font-family:var(--font-display);font-weight:900;font-size:calc(var(--cell) * .5);line-height:1;}',
    '.su-sum.is-ok{background:var(--c-green);}',
    '.su-sum.is-low{background:var(--c-red);}',
    '.su-sum.is-why{box-shadow:0 0 0 4px var(--c-blue);}',
    '.su-cell.is-line{background:var(--c-blue-soft);}',
    '.su-cell.is-line.is-out{background:var(--c-black-soft);}',
    '.su-cell.is-tip{box-shadow:0 0 0 4px var(--c-purple);z-index:1;}',
    '.su-cell.is-keep.is-tip{box-shadow:inset 0 0 0 4px var(--c-green),0 0 0 4px var(--c-purple);}',
    '.su-cell.is-wrong{box-shadow:0 0 0 4px var(--c-red);z-index:1;}',
    '.su-corner{width:var(--cell);height:var(--cell);}',
    '.su-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.su-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '.su-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;max-width:26rem;line-height:1.35;}'
  ].join('');

  BrainGames.register({
    id: 'sumplete',
    name: 'מחיקה לסכום',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'מחקו מספרים עד שכל שורה וכל טור מגיעים לסכום שבקצה',
    benefit: 'חשבון בראש, הסקת מסקנות וריכוז',
    instructions: [
      'בקצה של כל שורה ושל כל טור יש סכום (במשבצת הכהה).',
      'מחקו מספרים כך שבכל שורה ובכל טור, המספרים שנשארו יחד שווים לסכום שבקצה. הסכום נהיה ירוק כשהוא מתאים.',
      'לחיצה על מספר: ✕ מחוק, לחיצה נוספת: עיגול (בטוח נשאר), ועוד אחת: כמו בהתחלה.',
      'יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      //  3 5 2 | 8       cross out 2, 1, 7: the bottom row could be 7 alone, but the middle column needs 5
      //  4 1 6 | 10
      //  2 7 5 | 7
      //  9 5 11
      puzzle: { n: 3, g: [3, 5, 2, 4, 1, 6, 2, 7, 5], rs: [8, 10, 7], cs: [9, 5, 11], keep: [1, 1, 0, 1, 0, 1, 1, 0, 1] },
      steps: [
        { say: 'בקצה כל שורה וכל טור יש סכום. מוחקים מספרים עד שהמספרים שנשארו שווים לסכום שבקצה.', show: '.su-grid' },
        { say: 'בשורה העליונה צריך לצאת 8. רק 3+5 נותנים 8, אז את ה-2 מוחקים. לחצו עליו.',
          mark: function (b) { var c = b.querySelectorAll('.su-cell'); return { boxes: [[c[0], c[1], c[2]]] }; },
          tap: function (b) { return b.querySelectorAll('.su-cell')[2]; },
          wait: function (b) { return b.querySelectorAll('.su-cell')[2].classList.contains('is-out'); },
          why: 'נכון! נשארו 3+5=8, והסכום של השורה נהיה ירוק.' },
        { say: 'בשורה האמצעית צריך לצאת 10: זה 4+6. מחקו את ה-1.',
          mark: function (b) { var c = b.querySelectorAll('.su-cell'); return { boxes: [[c[3], c[4], c[5]]] }; },
          tap: function (b) { return b.querySelectorAll('.su-cell')[4]; },
          wait: function (b) { return b.querySelectorAll('.su-cell')[4].classList.contains('is-out'); } },
        { say: 'בשורה התחתונה צריך 7. אפשר 2+5, אבל גם 7 לבד! איך יודעים? בטור האמצעי צריך 5, וה-5 שלמעלה כבר נותן 5. לכן מוחקים את ה-7.',
          mark: function (b) { var c = b.querySelectorAll('.su-cell'); return { boxes: [[c[1], c[4], c[7]]] }; },
          tap: function (b) { return b.querySelectorAll('.su-cell')[7]; },
          why: 'כל הכבוד! כל הסכומים ירוקים. כך עובדים: בודקים אילו מספרים יכולים לתת את הסכום, ושורה וטור עוזרים זה לזה. טיפ: לחיצה נוספת על מספר מסמנת עיגול: בטוח נשאר.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, count: count, waysOf: waysOf, grade: grade, deduce: deduce },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' לוחות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 20)); // not a board played lately
      }

      var START = 'לחצו על מספר כדי למחוק אותו (לחיצה נוספת: עיגול)';
      function play(P) {
        root.innerHTML = '';
        root.__sp = P; // read by the guided round and the automated tests
        var n = P.n, N = n * n, g = P.g, L = lines(n);
        var m = g.map(function () { return 0; }); // 0 as is, 1 crossed out, 2 stays
        var past = [], done = false, hints = 0, tip = null; // tip: { i, wrong, line }
        var cells = [], sums = [], kids = [];
        for (var r = 0; r <= n; r++) for (var c = 0; c <= n; c++) {
          if (r < n && c < n) (function (i) {
            var b = el('button', { class: 'su-cell', type: 'button', onclick: function () { tap(i); } }, String(g[i]));
            cells.push(b); kids.push(b);
          })(r * n + c);
          else if (r === n && c === n) kids.push(el('span', { class: 'su-corner', 'aria-hidden': 'true' }));
          else { var s = el('span', { class: 'su-sum' }, String(c === n ? P.rs[r] : P.cs[c])); sums.push({ el: s, line: c === n ? L[r] : L[n + c], sum: c === n ? P.rs[r] : P.cs[c] }); kids.push(s); }
        }
        var grid = el('div', { class: 'su-grid', style: { '--m': n + 1 } }, kids);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions su-acts' }, [hintBtn, undoBtn, clearBtn]);
        var rule = el('p', { class: 'su-rule' }, 'בכל שורה ובכל טור: המספרים שלא נמחקו = הסכום שבקצה.');
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [rule, acts]));
        ctx.setStatus(START);
        draw();
        setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.8rem - ' + n * 4 + 'px) / ' + (n + 1) + '), ' + (n <= 4 ? 5.5 : 4.6) + 'rem)', 30); }, 0);

        function lineSum(line) { var s = 0; line.cells.forEach(function (i) { if (m[i] !== 1) s += g[i]; }); return s; }
        function draw() {
          var hl = tip && tip.line ? tip.line.cells : [];
          cells.forEach(function (b, i) {
            b.className = 'su-cell' + (m[i] === 1 ? ' is-out' : m[i] === 2 ? ' is-keep' : '') + (hl.indexOf(i) !== -1 ? ' is-line' : '') +
              (tip && tip.i === i ? (tip.wrong ? ' is-wrong' : ' is-tip') : '');
            b.setAttribute('aria-label', g[i] + (m[i] === 1 ? ', מחוק' : m[i] === 2 ? ', נשאר' : ''));
            b.disabled = done;
          });
          sums.forEach(function (s) {
            var now = lineSum(s.line);
            s.el.className = 'su-sum' + (now === s.sum ? ' is-ok' : now < s.sum ? ' is-low' : '') + (tip && tip.line === s.line ? ' is-why' : '');
          });
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !m.some(Boolean);
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done) return;
          ctx.sound('tap'); past.push(m.slice()); tip = null;
          m[i] = (m[i] + 1) % 3;
          draw();
          var low = sums.filter(function (s) { return lineSum(s.line) < s.sum; })[0];
          ctx.setStatus(low ? 'בסכום האדום נמחק יותר מדי: מה שנשאר קטן מ-' + low.sum + '. החזירו מספר (↶ בטל)' : START);
          check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); m = past.pop(); tip = null; draw(); ctx.setStatus(START); }
        function clearAll() { if (done || !m.some(Boolean)) return; ctx.sound('tap'); past.push(m.slice()); m = m.map(function () { return 0; }); tip = null; ctx.setStatus('הלוח נוקה (אפשר "בטל")'); draw(); }
        function check() {
          if (!sums.every(function (s) { return lineSum(s.line) === s.sum; })) return;
          done = true; tip = null; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('כל הסכומים מתאימים!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }

        /* a hint: a wrong mark first; else one number that a row or a column decides (the ways to its sum are said
           when there are few); else 'what if'; else it is said. Never fills the board. */
        function name(line) { return line.kind === 'row' ? 'בשורה הכחולה' : 'בטור הכחול'; }
        function waysText(line, ws) {
          var seen = {}, out = [];
          ws.forEach(function (mask) {
            var parts = []; line.cells.forEach(function (x, j) { if ((mask >> j) & 1) parts.push(g[x]); });
            var t = parts.join('+'), k = parts.slice().sort().join('+'); if (!seen[k]) { seen[k] = 1; out.push('\u2066' + t + '\u2069'); } // the same numbers once; kept left to right inside Hebrew
          });
          return out;
        }
        // what one line decides: [{ i, v: 1 crossed out | 2 stays, line, ws }]
        function decide(line, K) {
          var ws = waysOf(g, line.cells, line === null ? 0 : sumOf(line), K), out = [];
          if (!ws.length) return { none: true, ws: ws };
          line.cells.forEach(function (x, j) {
            if (K[x]) return;
            var inAll = ws.every(function (w) { return (w >> j) & 1; }), inNone = ws.every(function (w) { return !((w >> j) & 1); });
            if (inAll) out.push({ i: x, v: 2 }); else if (inNone) out.push({ i: x, v: 1 });
          });
          return { ws: ws, out: out };
        }
        function sumOf(line) { return line.kind === 'row' ? P.rs[line.k] : P.cs[line.k]; }
        // follow what the lines decide; the first line left with no way, or null
        function follow(K) {
          var steps = 0;
          for (;;) {
            var moved = false;
            for (var a = 0; a < L.length; a++) {
              var d = decide(L[a], K);
              if (d.none) return { line: L[a], steps: steps };
              d.out.forEach(function (x) { K[x.i] = x.v; moved = true; steps++; });
            }
            if (!moved) return null;
          }
        }
        function say(i, line, msg) { tip = { i: i, line: line }; draw(); ctx.setStatus('רמז: ' + msg); }
        function hint() {
          if (done) return;
          hints++;
          for (var i = 0; i < N; i++) if ((m[i] === 1 && P.keep[i]) || (m[i] === 2 && !P.keep[i])) {
            tip = { i: i, wrong: true }; draw();
            ctx.setStatus(m[i] === 1 ? 'רמז: את ה-' + g[i] + ' המסומן באדום לא צריך למחוק. לחצו עליו פעם אחת: הוא יסומן בעיגול'
              : 'רמז: דווקא את ה-' + g[i] + ' המסומן באדום צריך למחוק. לחצו עליו פעמיים: הוא יימחק');
            return;
          }
          var K = m.slice();
          // one line decides a number: the line with the fewest ways first
          var best = null;
          L.forEach(function (line) {
            var d = decide(line, K);
            if (d.none || !d.out.length) return;
            if (!best || d.ws.length < best.ws.length) best = { line: line, ws: d.ws, x: d.out[0] };
          });
          if (best) {
            var v = g[best.x.i], S = sumOf(best.line), wt = waysText(best.line, best.ws), few = wt.length <= 3;
            var ways = few ? (wt.length === 1 ? 'יש רק דרך אחת להגיע ל-' + S + ': ' : 'הדרכים להגיע ל-' + S + ': ') + wt.join(', ') + '. ' : '';
            say(best.x.i, best.line, name(best.line) + ' צריך לצאת ' + S + '. ' + ways + (best.x.v === 1
              ? (few ? 'ה-' + v + ' המסומן לא נמצא ' + (wt.length === 1 ? 'בה' : 'באף אחת מהן') : 'בשום דרך להגיע ל-' + S + ' ה-' + v + ' המסומן לא נשאר') + ': מחקו אותו.'
              : (few ? 'ה-' + v + ' המסומן נמצא ב' + (wt.length === 1 ? 'ה' : 'כולן') : 'בכל דרך להגיע ל-' + S + ' ה-' + v + ' המסומן נשאר') + ': הוא נשאר. סמנו אותו בעיגול (שתי לחיצות).'));
            return;
          }
          // what if: cross it out (or keep it), follow what the lines decide, and a line has no way left
          var pick = null;
          for (i = 0; i < N; i++) if (!K[i]) for (var v2 = 1; v2 <= 2; v2++) {
            var T = K.slice(); T[i] = v2;
            var f = follow(T);
            if (f && (!pick || f.steps < pick.f.steps)) pick = { i: i, v: v2, f: f };
          }
          if (pick) {
            var then = pick.f.steps ? 'זה יחייב עוד מחיקות, ובסוף ' : '';
            say(pick.i, pick.f.line, 'נסו לחשוב: ' + (pick.v === 1 ? 'אם נמחק את ה-' + g[pick.i] + ' המסומן, ' : 'אם ה-' + g[pick.i] + ' המסומן יישאר, ') + then +
              (pick.f.line.kind === 'row' ? 'בשורה הכחולה' : 'בטור הכחול') + ' כבר לא יהיה אפשר להגיע ל-' + sumOf(pick.f.line) + '. ' +
              (pick.v === 1 ? 'לכן הוא נשאר: סמנו אותו בעיגול (שתי לחיצות).' : 'לכן מוחקים אותו: לחצו עליו.'));
            return;
          }
          for (i = 0; i < N; i++) if (!K[i]) {
            tip = { i: i }; draw();
            ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: ' + (P.keep[i] ? 'ה-' + g[i] + ' המסומן נשאר. סמנו אותו בעיגול.' : 'מחקו את ה-' + g[i] + ' המסומן.'));
            return;
          }
          ctx.setStatus('רמז: בדקו את הסכומים האדומים');
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
