/* מנורות — a board of white squares and black walls. Put lamps on white squares: a lamp lights its row and its column
   up to the nearest wall. Every white square must be lit, no lamp may light another lamp, and a number on a wall
   tells how many lamps touch it (above, below, right, left). Tap a square: a lamp, then ✕ (sure there is no lamp),
   then empty. Boards are made from a random lamp layout; numbers are taken away while the solution stays the only
   one. Logic. Untimed. */
(function () {
  'use strict';

  /* n × n board, walls: share of wall squares, keep: share of the numbers that stay (the rest are blank walls) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L > 50) return L <= 75 ? { level: L, n: 9, walls: 0.2, keep: 0, rounds: 1 } : { level: L, n: 10, walls: 0.19, keep: 0, rounds: 1 };
    if (L <= 8) return { level: L, n: 5, walls: 0.24, keep: 0.75, rounds: 2 };
    if (L <= 20) return { level: L, n: 6, walls: 0.22, keep: 0.45, rounds: 2 };
    if (L <= 35) return { level: L, n: 7, walls: 0.21, keep: 0.2, rounds: 1 };
    return { level: L, n: 8, walls: 0.2, keep: 0, rounds: 1 };
  }

  // the squares a lamp on i lights (i itself, then each way up to a wall)
  function rays(n, wall, i) {
    var out = [i], r = Math.floor(i / n), c = i % n;
    [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (d) {
      for (var rr = r + d[0], cc = c + d[1]; rr >= 0 && rr < n && cc >= 0 && cc < n && !wall[rr * n + cc]; rr += d[0], cc += d[1]) out.push(rr * n + cc);
    });
    return out;
  }
  function nb4(n, i) {
    var r = Math.floor(i / n), c = i % n, out = [];
    if (r > 0) out.push(i - n); if (r < n - 1) out.push(i + n); if (c > 0) out.push(i - 1); if (c < n - 1) out.push(i + 1);
    return out;
  }

  /* how many solutions (stops at 2). num[i] = the wall's number, or -1 for a blank wall; wall[i] true for walls.
     Each step lights the dark square with the fewest places left to light it from; each place is tried with the
     places before it ruled out, so no solution is counted twice. */
  function countSolutions(n, wall, num, limitSteps) {
    var N = n * n, R = [], steps = 0;
    for (var i = 0; i < N; i++) R.push(wall[i] ? null : rays(n, wall, i));
    var found = 0, sol = null;
    // st: 0 undecided, 1 lamp, 2 no lamp
    function ok(st) {
      for (var w = 0; w < N; w++) {
        if (!wall[w] || num[w] < 0) continue;
        var on = 0, open = 0;
        nb4(n, w).forEach(function (j) { if (wall[j]) return; if (st[j] === 1) on++; else if (st[j] === 0) open++; });
        if (on > num[w] || on + open < num[w]) return false;
      }
      return true;
    }
    function lit(st, i) { return R[i].some(function (j) { return st[j] === 1; }); }
    function place(st, i) {
      var s = st.slice(); s[i] = 1;
      R[i].forEach(function (j) { if (j !== i) { if (s[j] === 1) s = null; else if (s) s[j] = 2; } });
      return s;
    }
    // forced moves from the numbers: a full number rules out its other squares; a number with just enough room fills it
    function settle(st) {
      for (var again = true; again;) {
        again = false;
        for (var w = 0; w < N; w++) {
          if (!wall[w] || num[w] < 0) continue;
          var on = 0, open = [];
          nb4(n, w).forEach(function (j) { if (wall[j]) return; if (st[j] === 1) on++; else if (st[j] === 0) open.push(j); });
          if (!open.length) continue;
          if (on === num[w]) { open.forEach(function (j) { st[j] = 2; }); again = true; }
          else if (on + open.length === num[w]) {
            for (var k = 0; k < open.length; k++) { if (st[open[k]] !== 0) continue; if (lit(st, open[k])) return null; st = place(st, open[k]); if (!st) return null; }
            again = true;
          }
        }
      }
      return st;
    }
    function go(st) {
      if (++steps > limitSteps) throw 'limit';
      st = settle(st);
      if (!st || !ok(st)) return;
      var best = -1, bestC = null;
      for (var i = 0; i < N; i++) {
        if (wall[i] || lit(st, i)) continue;
        var C = R[i].filter(function (j) { return st[j] === 0; });
        if (!C.length) return; // a square nothing can light any more
        if (!bestC || C.length < bestC.length) { best = i; bestC = C; if (C.length === 1) break; }
      }
      if (best < 0) {
        // all lit: the numbers must be exact
        for (var w = 0; w < N; w++) {
          if (!wall[w] || num[w] < 0) continue;
          var on = nb4(n, w).filter(function (j) { return st[j] === 1; }).length;
          if (on !== num[w]) return;
        }
        found++; if (!sol) sol = st.slice();
        return;
      }
      var cur = st.slice();
      for (var k = 0; k < bestC.length && found < 2; k++) {
        var s = place(cur, bestC[k]);
        if (s) go(s);
        cur[bestC[k]] = 2;
      }
    }
    var st0 = []; for (i = 0; i < N; i++) st0.push(wall[i] ? 2 : 0);
    try { go(st0); } catch (e) { return { count: -1 }; }
    return { count: found, sol: sol };
  }

  function makePuzzle(sp, rnd) {
    var n = sp.n, N = n * n;
    for (var t = 0; t < 200; t++) {
      var wall = [];
      for (var i = 0; i < N; i++) wall.push(false);
      // walls in pairs turned half round the centre: a calmer picture
      var want = Math.round(N * sp.walls);
      for (var g = 0; g < want * 3 && wall.filter(Boolean).length < want; g++) {
        var a = rnd.randInt(0, N - 1); wall[a] = true; wall[N - 1 - a] = true;
      }
      // a random lamp layout that lights everything
      var lamp = [], litBy = [];
      for (i = 0; i < N; i++) { lamp.push(false); litBy.push(0); }
      rnd.shuffle(Array.apply(null, { length: N }).map(function (x, k) { return k; })).forEach(function (k) {
        if (wall[k] || litBy[k]) return;
        lamp[k] = true; rays(n, wall, k).forEach(function (j) { litBy[j]++; });
      });
      var num = [];
      for (i = 0; i < N; i++) num.push(wall[i] ? nb4(n, i).filter(function (j) { return lamp[j]; }).length : -1);
      var full = countSolutions(n, wall, num, 200000);
      if (full.count !== 1) continue;
      // take numbers away while the solution stays the only one (down to the level's share)
      var ws = rnd.shuffle(num.map(function (x, k) { return k; }).filter(function (k) { return wall[k]; }));
      var keepAtLeast = Math.round(ws.length * sp.keep);
      for (var k = 0; k < ws.length && ws.length - k > keepAtLeast; k++) {
        var save = num[ws[k]]; num[ws[k]] = -1;
        if (countSolutions(n, wall, num, 200000).count !== 1) num[ws[k]] = save;
      }
      var sol = [];
      for (i = 0; i < N; i++) if (lamp[i]) sol.push(i);
      return { n: n, wall: wall, num: num, sol: sol };
    }
    return null;
  }

  var css = [
    '.lm-grid{--cell:3.2rem;display:grid;grid-template-columns:repeat(var(--n),var(--cell));gap:2px;padding:4px;flex:none;',
    'background:#4a4843;border-radius:12px;direction:ltr;}',
    '.lm-cell{width:var(--cell);height:var(--cell);padding:0;margin:0;border:0;border-radius:4px;background:#fbf8f2;cursor:pointer;',
    'display:grid;place-items:center;font:inherit;font-size:calc(var(--cell) * .62);line-height:1;color:#8a857b;}',
    '.lm-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;}',
    '.lm-cell.is-lit{background:#ffe680;}',
    '.lm-cell.is-x{font-size:calc(var(--cell) * .42);font-weight:900;}',
    '.lm-cell.is-clash{background:var(--c-red-soft);box-shadow:inset 0 0 0 3px var(--c-red);}',
    '.lm-cell.is-wall{background:#1f1e1b;cursor:default;color:#fff;font-family:var(--font-display);font-weight:900;font-size:calc(var(--cell) * .55);}',
    '.lm-cell.is-wall.is-full{color:#7ee29a;}',
    '.lm-cell.is-wall.is-over{color:#ff8a80;}',
    '.lm-cell.is-tip{box-shadow:inset 0 0 0 4px var(--c-purple);}',
    '.lm-cell.is-wall.is-tip{box-shadow:0 0 0 4px var(--c-purple);}',
    /* the hint's reason (a square that would stay dark, a number that would not work out): blue */
    '.lm-cell.is-why{box-shadow:inset 0 0 0 4px var(--c-blue);}',
    '.lm-cell.is-wall.is-why{box-shadow:0 0 0 4px var(--c-blue);}',
    '.lm-count{flex:none;align-self:center;padding:.3rem .6rem;border-radius:999px;background:var(--c-blue-soft);font-weight:800;font-size:1rem;white-space:nowrap;}',
    '.lm-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.lm-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'lamps',
    name: 'מנורות',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'הציבו מנורות כך שכל המשבצות הלבנות יוארו, בלי שמנורה תאיר מנורה',
    benefit: 'הסקת מסקנות, תכנון וריכוז',
    instructions: [
      'מנורה מאירה את כל השורה ואת כל הטור שלה, עד הקיר השחור הקרוב.',
      'הציבו מנורות כך שכל המשבצות הלבנות יוארו (צהוב). אסור שמנורה תאיר מנורה אחרת.',
      'מספר על קיר אומר כמה מנורות צמודות אליו מהצד: למעלה, למטה, מימין ומשמאל. מנורה באלכסון לקיר לא נחשבת. 0 = אף אחת.',
      'לחיצה על משבצת: 💡 מנורה, לחיצה נוספת: ✕ (בטוח שאין כאן מנורה), ועוד אחת: ריק. יש "רמז", "↶ בטלו" ו"נקו". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // 4 × 4: a 2 and a 0; lamps on 1, 4, 7, 13
      puzzle: { n: 4, wall: [false, false, false, false, false, true, false, false, false, false, true, false, false, false, false, false],
        num: [-1, -1, -1, -1, -1, 2, -1, -1, -1, -1, 0, -1, -1, -1, -1, -1], sol: [1, 4, 7, 13] },
      /* every rule its own short step, shown on the board (user: "the tutorial is not understood at all and doesn't
         explain all the rules, for example that diagonal placement does not satisfy the number") */
      steps: [
        { say: 'המטרה: להאיר את כל המשבצות הלבנות. שמים מנורות 💡 במשבצות, והן מאירות.', show: '.lm-grid' },
        { say: 'לחצו על המשבצת המסומנת כדי לשים בה מנורה.',
          tap: function (b) { return b.querySelectorAll('.lm-cell')[13]; },
          wait: function (b) { return b.querySelectorAll('.lm-cell')[13].classList.contains('is-lamp'); },
          why: 'ראיתם? האור (צהוב) הולך לכל השורה ולכל הטור של המנורה, עד שקיר שחור עוצר אותו.' },
        { say: 'מספר על קיר שחור אומר כמה מנורות צמודות אליו מהצד: למעלה, למטה, מימין או משמאל (המשבצות המוקפות).',
          mark: function (b) { var c = b.querySelectorAll('.lm-cell'); return { boxes: [[c[1]], [c[4]], [c[6]], [c[9]]] }; }, show: '.lm-grid' },
        { say: 'מנורה באלכסון לקיר (המשבצות בעיגול הסגול) לא נחשבת למספר! רק מהצד.',
          mark: function (b) { var c = b.querySelectorAll('.lm-cell'); return { dots: [c[0], c[2], c[8]] }; }, show: '.lm-grid' },
        { say: 'ה-0 אומר: אין אף מנורה צמודה אליו מהצד. לכן במשבצות המוקפות אין מנורה.',
          mark: function (b) { var c = b.querySelectorAll('.lm-cell'); return { boxes: [[c[6]], [c[9]], [c[11]], [c[14]]] }; }, show: '.lm-grid' },
        { say: 'ה-2 צריך 2 מנורות צמודות. מימין ולמטה אסור (הן צמודות ל-0), אז נשארו רק למעלה ומשמאל. שימו מנורה למעלה.',
          tap: function (b) { return b.querySelectorAll('.lm-cell')[1]; },
          wait: function (b) { return b.querySelectorAll('.lm-cell')[1].classList.contains('is-lamp'); } },
        { say: 'ועכשיו משמאל ל-2.',
          tap: function (b) { return b.querySelectorAll('.lm-cell')[4]; },
          wait: function (b) { return b.querySelectorAll('.lm-cell')[4].classList.contains('is-lamp'); },
          why: 'ה-2 נהיה ירוק: יש לו בדיוק 2 מנורות צמודות מהצד.' },
        { say: 'כלל נוסף: אסור שמנורה תאיר מנורה אחרת. למשל במשבצת בעיגול הסגול אסור לשים מנורה: היא כבר מוארת מהמנורות שלידה.',
          mark: function (b) { var c = b.querySelectorAll('.lm-cell'); return { dots: [c[0]] }; }, show: '.lm-grid' },
        { say: 'רק בצד ימין עוד חשוך. מותר לשים מנורה גם במשבצת שאין לידה מספר: המסומנת תאיר את הצד, ולא רואה אף מנורה אחרת. לחצו עליה.',
          tap: function (b) { return b.querySelectorAll('.lm-cell')[7]; },
          why: 'כל הכבוד! הכול מואר, אף מנורה לא מאירה מנורה, וה-0 וה-2 נכונים. טיפ: מנורה אפשר לשים בכל משבצת לבנה, גם רחוק מהמספרים: המספרים רק עוזרים. ולחיצה נוספת על משבצת שמה ✕ (בטוח שאין כאן מנורה).' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, countSolutions: countSolutions, rays: rays },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS && !ctx.endless) { ctx.finish({ correct: good, total: ROUNDS, note: 'הארתם ' + good + ' מתוך ' + ROUNDS + ' לוחות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) : ctx.noRepeat(function () { return makePuzzle(sp, ctx); })); // not a board played lately
      }

      var START = 'לחצו על משבצת להצבת מנורה (לחיצה נוספת: ✕)';
      function play(P) {
        root.innerHTML = '';
        root.__lm = P; // read by the automated tests
        var n = P.n, N = n * n, wall = P.wall, num = P.num;
        var st = []; for (var i = 0; i < N; i++) st.push(0); // 0 empty, 1 lamp, 2 ✕
        var R = []; for (i = 0; i < N; i++) R.push(wall[i] ? null : rays(n, wall, i));
        var past = [], done = false, hints = 0, tip = -1, why = -1; // the hint's marks: tip purple (act here), why blue (the reason)
        var cells = [];
        for (i = 0; i < N; i++) (function (i) {
          cells.push(el('button', { class: 'lm-cell' + (wall[i] ? ' is-wall' : ''), type: 'button', 'data-i': i,
            onclick: function () { tap(i); } }, wall[i] && num[i] >= 0 ? String(num[i]) : ''));
        })(i);
        var grid = el('div', { class: 'lm-grid', style: { '--n': n } }, cells);
        var countEl = el('span', { class: 'lm-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטלו');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקו');
        var acts = el('div', { class: 'g-actions lm-acts' }, [countEl, hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [acts]));
        ctx.setStatus(START);
        draw();
        setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.8rem - 8px - ' + (n - 1) * 2 + 'px) / ' + n + '), ' + (n <= 5 ? 6.5 : 5.6) + 'rem)', 30); }, 0);

        function litSet() { var L = {}; for (var i = 0; i < N; i++) if (st[i] === 1) R[i].forEach(function (j) { L[j] = (L[j] || 0) + 1; }); return L; }
        function clashes() { var c = {}; for (var i = 0; i < N; i++) if (st[i] === 1) R[i].forEach(function (j) { if (j !== i && st[j] === 1) { c[i] = 1; c[j] = 1; } }); return c; }
        function around(w) { var on = 0, open = []; nb4(n, w).forEach(function (j) { if (wall[j]) return; if (st[j] === 1) on++; else open.push(j); }); return { on: on, open: open }; }
        function draw() {
          var L = litSet(), C = clashes(), dark = 0;
          cells.forEach(function (b, i) {
            b.classList.toggle('is-tip', i === tip);
            b.classList.toggle('is-why', i === why && i !== tip);
            b.disabled = done || wall[i];
            if (wall[i]) {
              if (num[i] >= 0) { var a = around(i); b.classList.toggle('is-full', num[i] > 0 && a.on === num[i]); b.classList.toggle('is-over', a.on > num[i]); }
              b.setAttribute('aria-label', num[i] >= 0 ? 'קיר ' + num[i] : 'קיר');
              return;
            }
            b.classList.toggle('is-lit', !!L[i]);
            b.classList.toggle('is-lamp', st[i] === 1);
            b.classList.toggle('is-x', st[i] === 2);
            b.classList.toggle('is-clash', !!C[i]);
            b.textContent = st[i] === 1 ? '💡' : st[i] === 2 ? '✕' : '';
            b.setAttribute('aria-label', st[i] === 1 ? 'מנורה' : (L[i] ? 'מואר' : 'חשוך') + (st[i] === 2 ? ', בלי מנורה' : ''));
            if (!L[i]) dark++;
          });
          countEl.textContent = 'חשוכות ' + dark;
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !st.some(Boolean);
          hintBtn.disabled = done;
          return { dark: dark, clash: Object.keys(C).length };
        }
        function tap(i) {
          if (done || wall[i]) return;
          past.push(st.slice()); tip = -1; why = -1;
          st[i] = (st[i] + 1) % 3;
          ctx.sound('tap');
          var s = draw();
          if (s.clash) ctx.setStatus('המנורות המסומנות באדום מאירות זו את זו. בשורה או בטור בלי קיר ביניהן יכולה להיות רק מנורה אחת');
          else if (st[i] === 1) {
            var bad = nb4(n, i).filter(function (w) { return wall[w] && num[w] >= 0 && around(w).on > num[w]; });
            ctx.setStatus(bad.length ? 'ליד הקיר ' + num[bad[0]] + ' יש עכשיו יותר מדי מנורות' : START);
          } else ctx.setStatus(START);
          check(s);
        }
        function check(s) {
          if (s.dark || s.clash) return;
          for (var w = 0; w < N; w++) if (wall[w] && num[w] >= 0 && around(w).on !== num[w]) { ctx.setStatus('הכול מואר, אבל המספר ' + num[w] + ' לא מתאים למספר המנורות שנוגעות בו'); return; }
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('הכול מואר!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        function undo() { if (done || !past.length) return; st = past.pop(); tip = -1; why = -1; ctx.sound('tap'); draw(); ctx.setStatus(START); }
        function clearAll() { if (done || !st.some(Boolean)) return; past.push(st.slice()); st = st.map(function () { return 0; }); tip = -1; why = -1; ctx.sound('tap'); draw(); ctx.setStatus('הלוח נוקה (אפשר "בטלו")'); }

        /* a hint teaches the next deduction; it never places a lamp. It always says what to do in the purple square,
           and the blue mark shows why (user: the old hint on a big board was not useful) */
        function hint() {
          if (done) return;
          hints++;
          function show(i, msg, w) { tip = i; why = w === undefined ? -1 : w; draw(); ctx.setStatus('רמז: ' + msg); }
          var C = clashes(), k;
          for (k in C) { show(Number(k), 'המנורה המסומנת מאירה מנורה אחרת באותה שורה או טור. אחת מהן צריכה לזוז'); return; }
          var isSol = {}; P.sol.forEach(function (x) { isSol[x] = 1; });
          for (var i = 0; i < N; i++) if (st[i] === 1 && !isSol[i]) { show(i, 'המנורה המסומנת לא במקום הנכון: הורידו אותה. בדקו את הקירות עם המספרים שלידה, ואם כל המשבצות שהיא מאירה צריכות אותה'); return; }
          for (i = 0; i < N; i++) if (st[i] === 2 && isSol[i]) { show(i, 'במשבצת המסומנת סימנתם ✕, אבל דווקא בה יש מנורה'); return; }
          var L = litSet();
          var can = function (j) { return !wall[j] && st[j] === 0 && !L[j] && nb4(n, j).every(function (w) { return !wall[w] || num[w] < 0 || around(w).on < num[w]; }); };
          // a number that already has its lamps: the other squares beside it get ✕
          for (var w = 0; w < N; w++) {
            if (!wall[w] || num[w] < 0) continue;
            var a = around(w), empty = a.open.filter(function (j) { return st[j] === 0 && !L[j]; });
            if (a.on === num[w] && empty.length) { show(w, num[w] === 0 ? 'ליד ה-0 המסומן אין אף מנורה: סמנו ✕ בכל המשבצות שצמודות אליו' : 'ל-' + num[w] + ' המסומן כבר יש את כל המנורות שלו: במשבצות האחרות שצמודות אליו אין מנורה (✕)'); return; }
            var room = a.open.filter(can);
            if (room.length && a.on + room.length === num[w]) { show(w, room.length === 1
              ? 'ל-' + num[w] + ' המסומן חסרה מנורה אחת, ויש לו רק משבצת אחת שבה אפשר לשים אותה. שימו בה מנורה'
              : 'ל-' + num[w] + ' המסומן חסרות ' + room.length + ' מנורות, ויש לו בדיוק ' + room.length + ' משבצות שבהן אפשר לשים מנורה. שימו מנורה בכולן'); return; }
          }
          // a dark square that only one place can light: both are marked
          for (i = 0; i < N; i++) {
            if (wall[i] || L[i]) continue;
            var from = R[i].filter(can);
            if (from.length === 1) {
              if (from[0] === i) show(i, 'המשבצת המסומנת חשוכה, ואף משבצת אחרת לא יכולה להאיר אותה: שימו בה מנורה');
              else show(from[0], 'המשבצת הכחולה חשוכה, ורק מנורה במשבצת הסגולה יכולה להאיר אותה. שימו מנורה בסגולה', i);
              return;
            }
          }
          // "what if": a lamp (or no lamp) in one square leads to a square nobody can light or to a number that cannot work out
          var best = null;
          for (i = 0; i < N && !(best && best.steps === 0); i++) {
            if (!can(i)) continue;
            [1, 2].forEach(function (v) {
              var s = st.slice(); s[i] = v;
              var r = follow(s);
              if (r && (!best || r.steps < best.steps)) best = { i: i, v: v, bad: r, steps: r.steps };
            });
          }
          if (best) {
            var b = best.bad, then = best.steps ? ', ואחרי הצעדים שזה מכריח' : '';
            var what = b.kind === 'dark' ? 'המשבצת הכחולה תישאר חשוכה, ואף מנורה לא תוכל להאיר אותה'
              : b.kind === 'clash' ? 'יהיו שתי מנורות שמאירות זו את זו (אחת מהן בכחול)'
              : b.kind === 'over' ? 'לקיר הכחול (' + num[b.at] + ') יהיו יותר מדי מנורות צמודות'
              : 'לקיר הכחול (' + num[b.at] + ') לא יהיו מספיק מנורות צמודות';
            show(best.i, best.v === 1
              ? 'נסו לחשוב: אם תהיה מנורה במשבצת הסגולה' + then + ', ' + what + '. לכן בסגולה אין מנורה: סמנו בה ✕'
              : 'נסו לחשוב: אם לא תהיה מנורה במשבצת הסגולה' + then + ', ' + what + '. לכן בסגולה יש מנורה', b.at);
            return;
          }
          for (i = 0; i < P.sol.length; i++) if (st[P.sol[i]] !== 1) { show(P.sol[i], 'זה צעד קשה, אז הנה הוא: במשבצת המסומנת יש מנורה'); return; }
        }
        /* from s (0 empty, 1 lamp, 2 ✕), make the moves that are forced until none is left; return the first thing that
           goes wrong ({ kind: 'dark' | 'over' | 'under', at, steps }) or null if nothing does */
        function follow(s) {
          for (var steps = 0; steps < N; steps++) {
            var L = {}, i, w;
            for (i = 0; i < N; i++) if (s[i] === 1) R[i].forEach(function (j) { L[j] = 1; });
            for (i = 0; i < N; i++) if (s[i] === 1 && R[i].some(function (j) { return j !== i && s[j] === 1; })) return { kind: 'clash', at: i, steps: steps };
            var free = function (j) { return !wall[j] && s[j] === 0 && !L[j]; };
            var nums = [];
            for (w = 0; w < N; w++) {
              if (!wall[w] || num[w] < 0) continue;
              var on = 0, open = [];
              nb4(n, w).forEach(function (j) { if (wall[j]) return; if (s[j] === 1) on++; else if (free(j)) open.push(j); });
              if (on > num[w]) return { kind: 'over', at: w, steps: steps };
              if (on + open.length < num[w]) return { kind: 'under', at: w, steps: steps };
              nums.push({ on: on, open: open, w: w });
            }
            var full = {}; nums.forEach(function (x) { if (x.on === num[x.w]) x.open.forEach(function (j) { full[j] = 1; }); });
            var src = function (j) { return free(j) && !full[j]; };
            for (i = 0; i < N; i++) if (!wall[i] && !L[i] && !R[i].some(src)) return { kind: 'dark', at: i, steps: steps };
            // the forced moves
            var moved = false;
            nums.forEach(function (x) {
              if (x.on === num[x.w]) x.open.forEach(function (j) { if (s[j] === 0) { s[j] = 2; moved = true; } });
              else if (x.on + x.open.length === num[x.w]) x.open.forEach(function (j) { if (s[j] === 0) { s[j] = 1; moved = true; } });
            });
            if (!moved) for (i = 0; i < N && !moved; i++) {
              if (wall[i] || L[i]) continue;
              var f = R[i].filter(src);
              if (f.length === 1) { s[f[0]] = 1; moved = true; }
            }
            if (!moved) return null;
          }
          return null;
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
