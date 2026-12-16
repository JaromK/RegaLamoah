/* פסיפס (Fill-a-Pix) — a number in a square says how many squares are coloured among the nine around it, itself
   included. Colour the squares to match every number, and a picture made of patches appears. A board starts with a
   number in every square and numbers are taken away while logic alone still solves it, so every board has one answer:
   up to level 50 one number at a time is enough; 51–100 may need a 'what if'. Tap: colour, again: ✕ (not coloured),
   again: empty. A hint teaches the next step (purple: the squares, blue: the number that decides them). Untimed. */
(function () {
  'use strict';

  /* R × C, keep: share of squares that keep their number (more = easier), deep: 'what if' boards */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L <= 10) return { R: 5, C: 5, keep: 0.55, rounds: 3 };
    if (L <= 25) return { R: 6, C: 6, keep: L <= 18 ? 0.45 : 0.35, rounds: 2 };
    if (L <= 50) return { R: 7, C: 7, keep: L <= 38 ? 0.3 : 0, rounds: 2 };
    if (L <= 75) return { R: 7, C: 7, keep: 0, deep: true, ifs: 4, rounds: 2 };
    return { R: 8, C: 8, keep: 0, deep: true, ifs: 6, rounds: 1 };
  }

  function around(R, C, i) {
    var r = Math.floor(i / C), c = i % C, out = [];
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var rr = r + dr, cc = c + dc;
      if (rr >= 0 && cc >= 0 && rr < R && cc < C) out.push(rr * C + cc);
    }
    return out;
  }

  /* one number at a time, until nothing more: K[i] 1 coloured, 2 not, 0 open. Returns { bad: clue } when a number
     can no longer be met, else { steps } (K is filled in place) */
  function simple(P, K, W) {
    var steps = 0;
    for (;;) {
      var moved = false;
      for (var i = 0; i < P.clue.length; i++) {
        if (P.clue[i] < 0) continue;
        var on = 0, open = [];
        W[i].forEach(function (j) { if (K[j] === 1) on++; else if (!K[j]) open.push(j); });
        var need = P.clue[i] - on;
        if (need < 0 || need > open.length) return { bad: i, steps: steps };
        if (open.length && (need === 0 || need === open.length)) {
          open.forEach(function (j) { K[j] = need ? 1 : 2; }); moved = true; steps += open.length;
        }
      }
      if (!moved) return { steps: steps };
    }
  }
  /* solve as far as logic goes (with 'what if' when deep, at most `deep` of them when it is a number): true when
     every square is decided. A board's hints then need no more 'what if' than that */
  function solves(P, W, deep) {
    var K = P.clue.map(function () { return 0; }), ifs = 0;
    for (;;) {
      if (simple(P, K, W).bad !== undefined) return false;
      if (K.every(Boolean)) return true;
      if (!deep || (typeof deep === 'number' && ifs >= deep)) return false;
      var moved = false; ifs++;
      for (var i = 0; i < K.length && !moved; i++) if (!K[i]) for (var v = 1; v <= 2 && !moved; v++) {
        var T = K.slice(); T[i] = v;
        if (simple(P, T, W).bad !== undefined) { K[i] = 3 - v; moved = true; }
      }
      if (!moved) return false;
    }
  }

  function makePuzzle(sp, rnd) {
    var R = sp.R, C = sp.C, N = R * C, W = [];
    for (var i = 0; i < N; i++) W.push(around(R, C, i));
    for (var attempt = 0; attempt < 40; attempt++) {
      // patches: random squares, then each takes what most of its neighbours are
      var a = []; for (i = 0; i < N; i++) a.push(rnd.randInt(1, 100) <= 50 ? 1 : 0);
      var sol = a.map(function (_, i) { var s = 0; W[i].forEach(function (j) { s += a[j]; }); return s * 2 > W[i].length ? 1 : s * 2 === W[i].length ? a[i] : 0; });
      var on = sol.filter(Boolean).length;
      if (on < N * 0.3 || on > N * 0.7) continue;
      var full = sol.map(function (_, i) { var s = 0; W[i].forEach(function (j) { s += sol[j]; }); return s; });
      var P = { R: R, C: C, sol: sol, clue: full.slice() };
      if (!solves(P, W, sp.deep ? sp.ifs : false)) continue; // even with every number, logic must solve it
      // take numbers away while logic still solves the board
      var order = rnd.shuffle(sol.map(function (_, i) { return i; })), left = N, keepMin = Math.round(N * sp.keep);
      for (var k = 0; k < order.length && left > keepMin; k++) {
        var x = order[k], was = P.clue[x];
        P.clue[x] = -1;
        if (solves(P, W, false) || (sp.deep && solves(P, W, sp.ifs))) left--; else P.clue[x] = was;
      }
      if (sp.deep && solves(P, W, false)) { if (attempt < 30) continue; } // 51–100: a board that needs a 'what if'
      return P;
    }
    return null;
  }

  var css = [
    '.mo-grid{--cell:3.2rem;display:grid;grid-template-columns:repeat(var(--c),var(--cell));gap:2px;padding:3px;background:var(--line);',
    'border-radius:10px;direction:ltr;flex:none;}',
    '.mo-cell{position:relative;width:var(--cell);height:var(--cell);padding:0;margin:0;border:0;border-radius:4px;background:var(--surface);',
    'cursor:pointer;display:grid;place-items:center;font-family:var(--font-display);font-weight:900;font-size:calc(var(--cell) * .55);line-height:1;color:var(--ink);}',
    '.mo-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;z-index:2;}',
    '.mo-cell.is-on{background:#2f5d8a;color:#fff;}',
    '.mo-cell.is-x::after{content:"✕";position:absolute;inset:0;display:grid;place-items:center;color:#9a958c;font-size:calc(var(--cell) * .42);}',
    '.mo-cell.is-x.has-num::after{inset:auto 2px 0 auto;font-size:calc(var(--cell) * .28);}',
    '.mo-cell.is-done{color:#a8a39a;}.mo-cell.is-on.is-done{color:#9fbad6;}',
    '.mo-cell.is-bad{color:var(--c-red);}.mo-cell.is-on.is-bad{color:#ffb3ad;}',
    '.mo-cell.is-tip{box-shadow:inset 0 0 0 4px var(--c-purple);}',
    '.mo-cell.is-why{box-shadow:inset 0 0 0 4px var(--c-blue);z-index:1;}',
    '.mo-cell.is-tip.is-why{box-shadow:inset 0 0 0 4px var(--c-purple),inset 0 0 0 8px var(--c-blue);}',
    '.mo-cell.is-area{background:var(--c-blue-soft);}.mo-cell.is-on.is-area{background:#4a7fb5;}',
    '.mo-cell.is-wrong{box-shadow:inset 0 0 0 4px var(--c-red);}',
    '.mo-grid.is-solved .mo-cell{color:transparent;}.mo-grid.is-solved .mo-cell.is-x::after{content:none;}',
    '.mo-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.mo-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '.mo-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;max-width:26rem;line-height:1.35;}'
  ].join('');

  BrainGames.register({
    id: 'mosaic',
    name: 'פסיפס',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'צבעו משבצות לפי המספרים, ותגלו ציור',
    benefit: 'הסקת מסקנות, ספירה וריכוז',
    instructions: [
      'מספר אומר כמה משבצות צבועות יש ב-9 המשבצות שסביבו, כולל המשבצת שלו עצמו.',
      'צבעו משבצות כך שכל המספרים יתאימו. בסוף מתגלה ציור.',
      'לחיצה על משבצת: צבועה, לחיצה נוספת: ✕ (בטוח לא צבועה), ועוד אחת: ריקה. מספר שהסתדר נהיה אפור.',
      'יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // 4 × 4: a 3 in the corner and three 0s; colour the corner three
      puzzle: { R: 4, C: 4, sol: [1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        clue: [3, -1, -1, 0, -1, -1, -1, -1, -1, -1, 0, -1, 0, -1, -1, -1] },
      steps: [
        { say: 'מספר אומר כמה משבצות צבועות יש סביבו: ב-9 המשבצות המסומנות, כולל המשבצת של המספר עצמו.',
          mark: function (b) { var c = b.querySelectorAll('.mo-cell'); return { boxes: [[c[5], c[6], c[7], c[9], c[10], c[11], c[13], c[14], c[15]]] }; }, show: '.mo-grid' },
        { say: 'ה-0 אומר: אף משבצת סביבו לא צבועה, גם לא הוא עצמו. כך גם שני ה-0 האחרים.',
          mark: function (b) { var c = b.querySelectorAll('.mo-cell'); return { boxes: [[c[5], c[6], c[7], c[9], c[10], c[11], c[13], c[14], c[15]]] }; }, show: '.mo-grid' },
        { say: 'ל-3 בפינה יש רק 4 משבצות סביבו. האחת עם ה-✗ נוגעת ב-0, אז היא לא צבועה. שלוש האחרות צבועות: לחצו על המסומנת.',
          mark: function (b) { var c = b.querySelectorAll('.mo-cell'); return { boxes: [[c[0], c[1], c[4], c[5]]], nos: [c[5]] }; },
          tap: function (b) { return b.querySelectorAll('.mo-cell')[0]; },
          wait: function (b) { return b.querySelectorAll('.mo-cell')[0].classList.contains('is-on'); } },
        { say: 'ועכשיו את זו.',
          tap: function (b) { return b.querySelectorAll('.mo-cell')[1]; },
          wait: function (b) { return b.querySelectorAll('.mo-cell')[1].classList.contains('is-on'); } },
        { say: 'ואת האחרונה.',
          tap: function (b) { return b.querySelectorAll('.mo-cell')[4]; },
          why: 'כל הכבוד! כל המספרים מתאימים. טיפ: לחיצה נוספת על משבצת שמה ✕ (בטוח לא צבועה), וזה עוזר לספור.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, solves: solves, simple: simple, around: around },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' ציורים בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        if (ctx.tutorial) { play(JSON.parse(JSON.stringify(ctx.tutorial.puzzle))); return; } // the guided round's own board
        // a big board takes a moment to build: say so first
        root.innerHTML = ''; ctx.setStatus('בונים ציור…');
        setTimeout(function () { play(ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 10)); }, 40); // not a board played lately
      }

      var START = 'לחצו על משבצת כדי לצבוע אותה (לחיצה נוספת: ✕)';
      function play(P) {
        if (!ctx.isActive()) return;
        root.innerHTML = '';
        root.__mo = P; // read by the guided round and the automated tests
        var R = P.R, C = P.C, N = R * C, W = [];
        for (var i = 0; i < N; i++) W.push(around(R, C, i));
        var m = P.sol.map(function () { return 0; }); // 0 empty, 1 coloured, 2 ✕
        var past = [], done = false, hints = 0, tip = null; // tip: { cells (purple), why (blue number), wrong }
        var cells = [];
        for (i = 0; i < N; i++) (function (i) {
          cells.push(el('button', { class: 'mo-cell' + (P.clue[i] >= 0 ? ' has-num' : ''), type: 'button', onclick: function () { tap(i); } },
            P.clue[i] >= 0 ? String(P.clue[i]) : ''));
        })(i);
        var grid = el('div', { class: 'mo-grid', style: { '--c': C } }, cells);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions mo-acts' }, [hintBtn, undoBtn, clearBtn]);
        var rule = el('p', { class: 'mo-rule' }, 'מספר = כמה צבועות ב-9 המשבצות שסביבו, כולל הוא עצמו.');
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [rule, acts]));
        ctx.setStatus(START);
        draw();
        setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.8rem - 6px - ' + (C - 1) * 2 + 'px) / ' + C + '), ' + (C <= 5 ? 5.5 : 4.8) + 'rem)', 30); }, 0);

        function count(i) { var on = 0, open = 0; W[i].forEach(function (j) { if (m[j] === 1) on++; else if (!m[j]) open++; }); return { on: on, open: open }; }
        function draw() {
          var area = tip && tip.why !== undefined && tip.why >= 0 ? W[tip.why] : [];
          cells.forEach(function (b, i) {
            var cl = 'mo-cell' + (P.clue[i] >= 0 ? ' has-num' : '') + (m[i] === 1 ? ' is-on' : m[i] === 2 ? ' is-x' : '');
            if (P.clue[i] >= 0) {
              var k = count(i);
              if (k.on > P.clue[i] || k.on + k.open < P.clue[i]) cl += ' is-bad';
              else if (!k.open && k.on === P.clue[i]) cl += ' is-done';
            }
            if (area.indexOf(i) !== -1) cl += ' is-area';
            if (tip && tip.cells && tip.cells.indexOf(i) !== -1) cl += tip.wrong ? ' is-wrong' : ' is-tip';
            if (tip && tip.why === i) cl += ' is-why';
            b.className = cl;
            b.setAttribute('aria-label', (P.clue[i] >= 0 ? P.clue[i] + ', ' : '') + (m[i] === 1 ? 'צבועה' : m[i] === 2 ? 'לא צבועה' : 'ריקה'));
            b.disabled = done;
          });
          grid.classList.toggle('is-solved', done);
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !m.some(Boolean);
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done) return;
          ctx.sound('tap'); past.push(m.slice()); tip = null;
          m[i] = (m[i] + 1) % 3;
          draw();
          var bad = -1;
          for (var j = 0; j < N && bad < 0; j++) if (P.clue[j] >= 0) { var k = count(j); if (k.on > P.clue[j]) bad = j; }
          ctx.setStatus(bad >= 0 ? 'סביב ה-' + P.clue[bad] + ' האדום יש יותר מדי משבצות צבועות' : START);
          check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); m = past.pop(); tip = null; draw(); ctx.setStatus(START); }
        function clearAll() { if (done || !m.some(Boolean)) return; ctx.sound('tap'); past.push(m.slice()); m = m.map(function () { return 0; }); tip = null; ctx.setStatus('הלוח נוקה (אפשר "בטל")'); draw(); }
        function check() {
          for (var i = 0; i < N; i++) if ((m[i] === 1) !== !!P.sol[i]) return;
          done = true; tip = null; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('הציור מוכן!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS + 500); }).then(nextRound);
        }

        /* a hint: a wrong mark first; else a number that decides the squares around it; else 'what if'; else it is
           said. It never colours a square itself. */
        function say(cellsTo, why, msg) { tip = { cells: cellsTo, why: why }; draw(); ctx.setStatus('רמז: ' + msg); }
        function hint() {
          if (done) return;
          hints++;
          for (var i = 0; i < N; i++) if ((m[i] === 1 && !P.sol[i]) || (m[i] === 2 && P.sol[i])) {
            tip = { cells: [i], wrong: true }; draw();
            ctx.setStatus(m[i] === 1 ? 'רמז: את המשבצת המסומנת באדום לא צובעים. לחצו עליה פעם אחת: יהיה בה ✕'
              : 'רמז: דווקא את המשבצת המסומנת באדום צובעים. לחצו עליה פעמיים: היא תיצבע');
            return;
          }
          // one number decides: all the open squares around it are coloured, or none is
          var best = null;
          for (i = 0; i < N; i++) {
            if (P.clue[i] < 0) continue;
            var on = 0, open = [];
            W[i].forEach(function (j) { if (m[j] === 1) on++; else if (!m[j]) open.push(j); });
            var need = P.clue[i] - on;
            if (!open.length || (need !== 0 && need !== open.length)) continue;
            if (!best || open.length > best.open.length) best = { i: i, on: on, open: open, need: need };
          }
          if (best) {
            var v = P.clue[best.i], many = best.open.length > 1;
            var colored = function (k) { return k === 1 ? 'משבצת צבועה אחת' : k + ' משבצות צבועות'; };
            if (best.need === 0) say(best.open, best.i, (v === 0 ? 'ה-0 המסומן בכחול: אף משבצת סביבו לא צבועה, גם לא הוא עצמו. '
              : 'ל-' + v + ' המסומן בכחול כבר יש ' + colored(v) + ' סביבו, אז השאר לא צבועות. ') +
              (many ? 'סמנו ✕ במשבצות הסגולות' : 'סמנו ✕ במשבצת הסגולה') + ' (שתי לחיצות).');
            else say(best.open, best.i, 'ה-' + v + ' המסומן בכחול צריך ' + (best.on ? 'עוד ' : '') + colored(best.need) + ', ' +
              (many ? 'ונשארו סביבו בדיוק ' + best.need + ' משבצות פתוחות (הסגולות): צבעו את כולן.' : 'ונשארה סביבו רק משבצת פתוחה אחת (הסגולה): צבעו אותה.'));
            return;
          }
          // what if: colour it (or not), follow the numbers, and one number can no longer be met
          var K = m.slice(), pick = null;
          for (i = 0; i < N; i++) if (!K[i]) for (var v2 = 1; v2 <= 2; v2++) {
            var T = K.slice(); T[i] = v2;
            var f = simple(P, T, W);
            if (f.bad === undefined) continue;
            // prefer a square whose answer at once lets a number decide more squares (then plain steps follow), then the shorter way
            var A = K.slice(); A[i] = 3 - v2; var opens = (simple(P, A, W).steps > 0) ? 1 : 0;
            if (!pick || opens > pick.opens || (opens === pick.opens && f.steps < pick.f.steps)) pick = { i: i, v: v2, f: f, T: T, opens: opens };
          }
          if (pick) {
            var b = pick.f.bad, k2 = 0; W[b].forEach(function (j) { if (pick.T[j] === 1) k2++; });
            var then = pick.f.steps ? 'זה יחייב עוד צעדים, ובסוף ' : '';
            say([pick.i], b, 'נסו לחשוב: ' + (pick.v === 1 ? 'אם נצבע את המשבצת הסגולה, ' : 'אם המשבצת הסגולה לא תהיה צבועה, ') + then +
              'סביב ה-' + P.clue[b] + ' הכחול יהיו ' + (k2 > P.clue[b] ? 'יותר מדי משבצות צבועות' : 'פחות מדי משבצות צבועות') + '. ' +
              (pick.v === 1 ? 'לכן היא לא צבועה: סמנו בה ✕ (שתי לחיצות).' : 'לכן צובעים אותה: לחצו עליה.'));
            return;
          }
          for (i = 0; i < N; i++) if (!m[i]) {
            say([i], -1, 'זה צעד קשה, אז הנה הוא: ' + (P.sol[i] ? 'צבעו את המשבצת הסגולה.' : 'המשבצת הסגולה לא צבועה: סמנו בה ✕ (שתי לחיצות).'));
            return;
          }
          ctx.setStatus('רמז: בדקו את המספרים האדומים');
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
