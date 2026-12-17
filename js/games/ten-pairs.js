/* עד 10 — a board of digits. Cross out two numbers that are equal or make 10 together (3 and 7, 5 and 5) when they
   stand next to each other in a row or a column; squares already emptied between them do not count, so numbers far
   apart become neighbours as the board empties. Clear the whole board. The board is built backwards from an empty
   one, so it can always be cleared; at the higher levels many pairs lead to a dead end, and from level 51 only pairs
   that make 10 count. Undo, start over, a hint that names what to look for. Arithmetic and planning. Untimed. */
(function () {
  'use strict';

  /* R × C board; aim: how often a player who takes any pair at random should still clear it (the board closest to
     it of a few tried is kept: lower = more pairs that lead to a dead end); sumOnly: equal numbers are not a pair */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L > 50) return L <= 75 ? { level: L, R: 5, C: 6, aim: 0.08, sumOnly: true, rounds: 1 } : { level: L, R: 6, C: 6, aim: 0.03, sumOnly: true, rounds: 1 };
    var aim = 0.6 - (L - 1) * 0.5 / 49; // 60% at level 1 … 10% at 50
    if (L <= 8) return { level: L, R: 3, C: 4, aim: aim, rounds: 2 };
    if (L <= 18) return { level: L, R: 4, C: 4, aim: aim, rounds: 2 };
    if (L <= 30) return { level: L, R: 4, C: 5, aim: aim, rounds: 2 };
    if (L <= 40) return { level: L, R: 4, C: 6, aim: aim, rounds: 1 };
    return { level: L, R: 5, C: 6, aim: aim, rounds: 1 };
  }

  function match(a, b, sumOnly) { return a + b === 10 || (!sumOnly && a === b); }
  // a and b are in one row or column with only empty squares between them
  function inLine(P, v, a, b) {
    var C = P.C, ra = Math.floor(a / C), ca = a % C, rb = Math.floor(b / C), cb = b % C, step;
    if (a === b) return false;
    if (ra === rb) step = cb > ca ? 1 : -1;
    else if (ca === cb) step = rb > ra ? C : -C;
    else return false;
    for (var i = a + step; i !== b; i += step) if (v[i]) return false;
    return true;
  }
  function moves(P, v) {
    var out = [];
    for (var a = 0; a < v.length; a++) {
      if (!v[a]) continue;
      for (var b = a + 1; b < v.length; b++) if (v[b] && match(v[a], v[b], P.sumOnly) && inLine(P, v, a, b)) out.push([a, b]);
    }
    return out;
  }

  /* backwards: on an empty board, fill two empty squares that stand in one line with only empty squares between them
     (so in the forward game nothing stands between them when they are crossed out) with a pair */
  function build(sp, rnd) {
    var R = sp.R, C = sp.C, N = R * C, v = [];
    for (var i = 0; i < N; i++) v.push(0);
    var P = { R: R, C: C, sumOnly: !!sp.sumOnly };
    for (var left = N; left > 0; left -= 2) {
      var cand = [];
      for (var a = 0; a < N; a++) {
        if (v[a]) continue;
        for (var b = a + 1; b < N; b++) if (!v[b] && lineEmpty(a, b)) cand.push([a, b]);
      }
      if (!cand.length) return null;
      // a pair that leaves an empty square with no partner at all would end the building: try those last
      cand = rnd.shuffle(cand);
      var pr = null;
      for (var k = 0; k < cand.length && !pr; k++) {
        v[cand[k][0]] = v[cand[k][1]] = -1;
        if (left === 2 || allPaired()) pr = cand[k];
        v[cand[k][0]] = v[cand[k][1]] = 0;
      }
      if (!pr) return null;
      var x = rnd.randInt(1, 9), y = sp.sumOnly || rnd.randInt(0, 1) ? 10 - x : x;
      if (y === 10 - x && x === 5 && !sp.sumOnly && rnd.randInt(0, 1)) x = y = rnd.randInt(1, 9); // 5+5 not too often
      v[pr[0]] = x; v[pr[1]] = y;
    }
    function allPaired() {
      for (var a = 0; a < N; a++) {
        if (v[a]) continue;
        var has = false;
        for (var b = 0; b < N && !has; b++) if (b !== a && !v[b] && lineEmpty(Math.min(a, b), Math.max(a, b))) has = true;
        if (!has) return false;
      }
      return true;
    }
    function lineEmpty(a, b) {
      var ra = Math.floor(a / C), ca = a % C, rb = Math.floor(b / C), cb = b % C, step;
      if (ra === rb) step = 1; else if (ca === cb) step = C; else return false;
      for (var i = a + step; i < b; i += step) if (v[i]) return false;
      return true;
    }
    P.v = v;
    return P;
  }

  /* can the board still be cleared? depth-first, remembers dead ends; null when it gave up */
  function solve(P, v, limit) {
    var dead = {}, steps = 0, first = null;
    function go(x, depth) {
      if (++steps > limit) throw 'limit';
      var k = x.join('');
      if (dead[k]) return false;
      if (!x.some(Boolean)) return true;
      var M = moves(P, x);
      for (var m = 0; m < M.length; m++) {
        var y = x.slice(); y[M[m][0]] = y[M[m][1]] = 0;
        if (go(y, depth + 1)) { if (!depth) first = M[m]; return true; }
      }
      dead[k] = true;
      return false;
    }
    try { return go(v.slice(), 0) ? (first || []) : false; } catch (e) { return null; }
  }

  // how often a player who takes any pair at random clears the board (0–1)
  function randomClears(P, rnd, n) {
    var ok = 0;
    for (var t = 0; t < n; t++) {
      var v = P.v.slice();
      for (;;) {
        var M = moves(P, v);
        if (!M.length) break;
        var m = M[rnd.randInt(0, M.length - 1)]; v[m[0]] = v[m[1]] = 0;
      }
      if (!v.some(Boolean)) ok++;
    }
    return ok / n;
  }

  function makePuzzle(sp, rnd) {
    var best = null, bestGap = 2;
    for (var t = 0, got = 0; got < 8 && t < 60; t++) {
      var P = build(sp, rnd);
      if (!P) continue;
      got++;
      var gap = Math.abs(randomClears(P, rnd, 40) - sp.aim);
      if (gap < bestGap) { best = P; bestGap = gap; }
    }
    return best;
  }

  var css = [
    '.tn-grid{--cell:3.6rem;display:grid;grid-template-columns:repeat(var(--c),var(--cell));gap:4px;padding:6px;flex:none;',
    'background:var(--surface-2);border:3px solid var(--ink-soft);border-radius:14px;direction:rtl;}',
    '.tn-cell{width:var(--cell);height:var(--cell);padding:0;margin:0;border:2px solid #cbbfae;border-radius:10px;background:var(--surface);',
    'font-family:var(--font-display);font-weight:900;font-size:calc(var(--cell) * .58);line-height:1;color:var(--ink);cursor:pointer;display:grid;place-items:center;}',
    '.tn-cell:focus-visible{outline:4px solid var(--focus);outline-offset:1px;}',
    '.tn-cell.is-sel{background:var(--c-yellow-soft);border-color:var(--c-yellow);border-width:4px;}',
    '.g-actions .btn.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.tn-cell.is-tip{border-color:var(--c-purple);border-width:4px;box-shadow:0 0 0 3px var(--c-purple);}',
    '.tn-cell.is-no{animation:tn-shake .35s;border-color:var(--c-red);}',
    '.tn-cell.is-gone{background:transparent;border:2px dashed #ddd1bf;color:transparent;cursor:default;}',
    '.tn-cell.is-gone::after{content:"";width:22%;height:22%;border-radius:50%;background:#e3d7c4;}',
    '@keyframes tn-shake{25%{transform:translateX(-5px);}75%{transform:translateX(5px);}}',
    '.tn-count{flex:none;align-self:center;padding:.3rem .6rem;border-radius:999px;background:var(--c-blue-soft);font-weight:800;font-size:1.05rem;white-space:nowrap;}',
    '.tn-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.tn-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '@media (prefers-reduced-motion: reduce){.tn-cell.is-no{animation:none;}}'
  ].join('');

  BrainGames.register({
    id: 'ten-pairs',
    name: 'עד 10',
    skill: 'math',
    isNew: true,
    maxLevel: 100,
    tagline: 'מחקו זוגות של מספרים שווים או כאלה שיחד הם 10, עד שהלוח ריק',
    benefit: 'חשבון בראש, תכנון קדימה וקשב',
    instructions: [
      'לחצו על שני מספרים שהם זוג, והם נמחקים: מספרים שווים (8 ו-8), או מספרים שיחד הם 10 (3 ו-7).',
      'הזוג צריך לעמוד באותה שורה או באותו טור, אחד ליד השני. משבצות שכבר נמחקו לא מפריעות: מעליהם "קופצים".',
      'המטרה: לנקות את כל הלוח. לפעמים כמה זוגות אפשריים, ורק סדר נכון מנקה הכול.',
      'מרמה 51 רק זוגות שיחד הם 10. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // one row: 4 8 8 6 → the two 8s (equal), then 4 and 6 over the emptied squares (make 10)
      puzzle: { R: 1, C: 4, v: [4, 8, 8, 6] },
      steps: [
        { say: 'מוחקים זוגות: שני מספרים שווים, או שני מספרים שיחד הם 10. הזוג צריך לעמוד באותה שורה או באותו טור, אחד ליד השני.', show: '.tn-grid' },
        { say: 'שני ה-8 שווים, והם עומדים זה ליד זה. לחצו על ה-8 המסומן…',
          tap: function (b) { return b.querySelectorAll('.tn-cell')[1]; },
          wait: function (b) { return b.querySelectorAll('.tn-cell')[1].classList.contains('is-sel'); } },
        { say: '…ועכשיו על ה-8 השני.',
          tap: function (b) { return b.querySelectorAll('.tn-cell')[2]; },
          why: 'נכון! שני מספרים שווים הם זוג, והם נמחקו.' },
        { say: 'עכשיו 4 ו-6: יחד הם 10. ביניהם רק משבצות ריקות, ומעליהן קופצים. לחצו על ה-4…',
          tap: function (b) { return b.querySelectorAll('.tn-cell')[0]; },
          wait: function (b) { return b.querySelectorAll('.tn-cell')[0].classList.contains('is-sel'); } },
        { say: '…ועל ה-6.',
          tap: function (b) { return b.querySelectorAll('.tn-cell')[3]; },
          why: 'כל הכבוד! 4 + 6 = 10, והלוח ריק. בלוחות הגדולים חשבו איזה זוג למחוק קודם, כדי שלא יישאר מספר בלי זוג.' }
      ]
    },
    _model: { spec: spec, build: build, makePuzzle: makePuzzle, solve: solve, moves: moves, inLine: inLine, randomClears: randomClears },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'ניקיתם ' + good + ' מתוך ' + ROUNDS + ' לוחות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }); // not a board played lately
        play(P);
      }

      var START = sp.sumOnly && !ctx.tutorial ? 'מחקו שני מספרים שיחד הם 10, באותה שורה או טור, בלי מספר ביניהם'
        : 'מחקו שני מספרים שווים, או שיחד הם 10, באותה שורה או טור, בלי מספר ביניהם';
      function play(P) {
        root.innerHTML = '';
        root.__tn = P; // read by the automated tests
        var N = P.R * P.C, v = P.v.slice(), sel = -1, tip = -1, past = [], done = false, hints = 0;
        var cells = [];
        for (var i = 0; i < N; i++) (function (i) {
          cells.push(el('button', { class: 'tn-cell', type: 'button', 'data-i': i, onclick: function () { tap(i); } }));
        })(i);
        var grid = el('div', { class: 'tn-grid', style: { '--c': P.C } }, cells);
        var countEl = el('span', { class: 'tn-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var acts = el('div', { class: 'g-actions tn-acts' }, [countEl, hintBtn, undoBtn, resetBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [acts]));
        ctx.setStatus(START);
        draw();
        setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 2.4rem - 12px - ' + (P.C - 1) * 4 + 'px) / ' + P.C + '), 5.6rem)', 34); }, 0);

        function draw() {
          var left = 0;
          cells.forEach(function (b, i) {
            b.textContent = v[i] ? String(v[i]) : '';
            b.classList.toggle('is-gone', !v[i]);
            b.classList.toggle('is-sel', i === sel);
            b.classList.toggle('is-tip', i === tip || (tip >= 0 && i === tip2));
            b.disabled = done || !v[i];
            b.setAttribute('aria-label', v[i] ? 'המספר ' + v[i] : 'ריק');
            if (v[i]) left++;
          });
          countEl.textContent = 'נשארו ' + left;
          undoBtn.disabled = done || !past.length;
          resetBtn.disabled = done || !past.length;
          hintBtn.disabled = done;
        }
        function no(i, msg) {
          ctx.sound('bad');
          cells[i].classList.remove('is-no'); void cells[i].offsetWidth; cells[i].classList.add('is-no');
          ctx.setStatus(msg);
        }
        function tap(i) {
          if (done || !v[i]) return;
          tip = -1;
          if (sel < 0) { sel = i; ctx.sound('tap'); draw(); ctx.setStatus('המספר ' + v[i] + ': מה הזוג שלו? ' + (P.sumOnly ? '' : v[i] + ' או ') + (10 - v[i])); return; }
          if (sel === i) { sel = -1; ctx.sound('tap'); draw(); ctx.setStatus(START); return; }
          var a = sel, b = i;
          if (!match(v[a], v[b], P.sumOnly)) {
            sel = i; draw();
            no(i, v[a] + ' ו-' + v[b] + (P.sumOnly ? ' יחד הם ' + (v[a] + v[b]) + ', לא 10' : ' לא שווים, ויחד הם ' + (v[a] + v[b]) + ', לא 10') + '. עכשיו נבחר ה-' + v[b]);
            return;
          }
          var C = P.C;
          if (Math.floor(a / C) !== Math.floor(b / C) && a % C !== b % C) { sel = i; draw(); no(i, 'הם לא באותה שורה ולא באותו טור. עכשיו נבחר ה-' + v[b]); return; }
          if (!inLine(P, v, a, b)) { sel = i; draw(); no(i, 'ביניהם עומד עוד מספר, אז הם לא שכנים. עכשיו נבחר ה-' + v[b]); return; }
          past.push([a, v[a], b, v[b]]); undoBtn.classList.remove('is-tip');
          var said = v[a] === v[b] && v[a] !== 5 ? v[a] + ' ו-' + v[b] + ' שווים' : v[a] + ' + ' + v[b] + ' = 10';
          v[a] = v[b] = 0; sel = -1;
          ctx.sound('good'); draw();
          if (!v.some(Boolean)) { solved(); return; }
          if (!moves(P, v).length) ctx.setStatus('אין עוד זוג על הלוח. לחצו "↶ בטל" ונסו למחוק זוג אחר קודם');
          else ctx.setStatus(said + '. ' + START);
        }
        function undo() {
          if (done || !past.length) return;
          var m = past.pop(); v[m[0]] = m[1]; v[m[2]] = m[3]; sel = -1; tip = -1;
          ctx.sound('tap'); draw();
          if (undoBtn.classList.contains('is-tip') && solve(P, v, 250000) === false) return; // the hint's "tap ↶ בטל k times" stays
          undoBtn.classList.remove('is-tip'); ctx.setStatus(START);
        }
        function reset() {
          if (done || !past.length) return;
          past = []; v = P.v.slice(); sel = -1; tip = -1;
          ctx.sound('tap'); draw(); ctx.setStatus('מתחילים מההתחלה. ' + START);
        }
        function solved() {
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('הלוח נקי!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, ניקיתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(1200); }).then(nextRound);
        }
        /* a hint: a pair that keeps the board clearable (purple: both numbers) and why; a dead end: how many times to tap
           "↶ בטל" */
        var tip2 = -1;
        function hint() {
          if (done) return;
          hints++; sel = -1; tip2 = -1;
          var r = solve(P, v, 250000);
          if (r === false) {
            tip = -1; draw();
            var V = v.slice(), k = 0;
            for (var q = past.length - 1; q >= 0; q--) { V[past[q][0]] = past[q][1]; V[past[q][2]] = past[q][3]; k++; if (solve(P, V, 250000) !== false) break; }
            undoBtn.classList.add('is-tip');
            ctx.setStatus('רמז: מכאן כבר אי אפשר לנקות את כל הלוח: יישאר מספר בלי זוג. לחצו "↶ בטל" ' + (k === 1 ? 'פעם אחת' : k + ' פעמים') + ', ומשם יש דרך.');
            return;
          }
          var pair = r && r.length ? r : moves(P, v)[0];
          if (!pair) return;
          tip = pair[0]; tip2 = pair[1]; draw();
          var x = v[pair[0]], y = v[pair[1]], C = P.C;
          var line = Math.floor(pair[0] / C) === Math.floor(pair[1] / C) ? 'באותה שורה' : 'באותו טור';
          ctx.setStatus('רמז: ' + (x === y && x !== 5 ? x + ' ו-' + y + ' שווים' : x + ' + ' + y + ' = 10') + ', והם ' + line + ' בלי מספר ביניהם (בסגול)' +
            (r && r.length ? '. אחרי שתמחקו אותם, עוד אפשר לנקות את כל הלוח' : '') + '. לחצו על שניהם.');
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
