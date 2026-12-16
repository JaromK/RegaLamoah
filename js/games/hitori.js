/* מחיקת כפולים — shade squares so that no number appears twice in a row or a column. Shaded squares never touch
   side by side, and all the white squares stay joined together. Every puzzle has exactly one solution.
   Logic, attention. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = board side. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    return { n: L <= 8 ? 4 : L <= 22 ? 5 : L <= 38 ? 6 : L <= 50 ? 7 : 8 }; // 51–100: 8 × 8
  }

  function joined(n, shade) {
    var start = -1;
    for (var i = 0; i < n * n; i++) if (!shade[i]) { start = i; break; }
    if (start < 0) return false;
    var seen = {}, stack = [start], k = 0;
    seen[start] = true;
    while (stack.length) {
      var x = stack.pop(); k++;
      var r = Math.floor(x / n), c = x % n;
      [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) {
        if (p[0] < 0 || p[1] < 0 || p[0] >= n || p[1] >= n) return;
        var y = p[0] * n + p[1];
        if (!shade[y] && !seen[y]) { seen[y] = true; stack.push(y); }
      });
    }
    return k === shade.filter(function (v) { return !v; }).length;
  }
  // number of shadings that keep the rules (up to `limit`)
  function count(n, g, limit) {
    var shade = g.map(function () { return 0; }), found = 0;
    // only squares whose number repeats in their row or column can be shaded; the others are always white
    var maybe = [], isMaybe = {};
    for (var i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n, dup = false;
      for (var k = 0; k < n; k++) { if (k !== c && g[r * n + k] === g[i]) dup = true; if (k !== r && g[k * n + c] === g[i]) dup = true; }
      if (dup) { maybe.push(i); isMaybe[i] = true; }
    }
    var state = {}; // maybe square → 1 white, 2 shaded (decided so far)
    function white(x) { return !isMaybe[x] || state[x] === 1; }
    // can x stay white: no white twin in its row or column among the squares known so far
    function canWhite(x) {
      var r = Math.floor(x / n), c = x % n;
      for (var k = 0; k < n; k++) {
        var a = r * n + k, b = k * n + c;
        if (a !== x && g[a] === g[x] && white(a)) return false;
        if (b !== x && g[b] === g[x] && white(b)) return false;
      }
      return true;
    }
    (function go(j) {
      if (found >= limit) return;
      if (j === maybe.length) { if (joined(n, shade)) found++; return; }
      var x = maybe[j], r = Math.floor(x / n), c = x % n;
      if (canWhite(x)) { state[x] = 1; go(j + 1); delete state[x]; }
      var nbShaded = (r > 0 && shade[x - n]) || (r < n - 1 && shade[x + n]) || (c > 0 && shade[x - 1]) || (c < n - 1 && shade[x + 1]);
      if (!nbShaded) { state[x] = 2; shade[x] = 1; go(j + 1); shade[x] = 0; delete state[x]; }
    })(0);
    return found;
  }
  function makePuzzle(sp, rnd) {
    var n = sp.n;
    for (var attempt = 0; attempt < 300; attempt++) {
      var rows = rnd.shuffle(Array.apply(null, { length: n }).map(function (_, i) { return i; }));
      var cols = rnd.shuffle(rows.slice()), nums = rnd.shuffle(rows.map(function (x) { return x + 1; }));
      var g = [];
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) g.push(nums[(rows[r] + cols[c]) % n]);
      // shade about a fifth of the squares, never side by side, keeping the white joined
      var shade = g.map(function () { return 0; });
      rnd.shuffle(g.map(function (_, i) { return i; })).forEach(function (i) {
        if (shade.filter(Boolean).length >= Math.round(n * n * 0.22)) return;
        var rr = Math.floor(i / n), cc = i % n;
        if ((rr > 0 && shade[i - n]) || (rr < n - 1 && shade[i + n]) || (cc > 0 && shade[i - 1]) || (cc < n - 1 && shade[i + 1])) return;
        shade[i] = 1;
        if (!joined(n, shade)) shade[i] = 0;
      });
      // a shaded square takes a number that is already in its row or column, so it has to go
      var ok = true;
      for (var i = 0; i < n * n && ok; i++) {
        if (!shade[i]) continue;
        var rr = Math.floor(i / n), cc = i % n, opts = [];
        for (var k = 0; k < n; k++) { if (k !== cc && !shade[rr * n + k]) opts.push(g[rr * n + k]); if (k !== rr && !shade[k * n + cc]) opts.push(g[k * n + cc]); }
        if (!opts.length) ok = false; else g[i] = rnd.pick(opts);
      }
      if (!ok) continue;
      if (count(n, g, 2) === 1) return { n: n, g: g, shade: shade };
    }
    return null;
  }

  var css = [
    /* the square's side (--cell) is set by ctx.fitSize to the room the screen has; the number follows it */
    '.hi-grid{--n:5;--cell:3.4rem;display:grid;grid-template-columns:repeat(var(--n),var(--cell));grid-auto-rows:var(--cell);gap:4px;direction:ltr;flex:none;}',
    '.hi-cell{aspect-ratio:1;min-width:0;border-radius:10px;border:2px solid var(--line);background:var(--surface);padding:0;cursor:pointer;',
    'display:grid;place-items:center;font-family:var(--font-display);font-weight:900;font-size:calc(var(--cell) * .55);line-height:1;color:var(--ink);width:var(--cell);height:var(--cell);}',
    /* a phone: the big boards (6 × 6, 7 × 7) take the whole width, with thin margins and gaps, so the squares stay big */
    '@media (max-width:600px){.is-playing .app:has(.hi-big){padding-inline:.45rem;}.play-board:has(.hi-big){padding-inline:.3rem;}',
    '.hi-grid.hi-big{gap:3px;}.hi-big .hi-cell{border-radius:8px;}}',
    '.hi-cell.is-shade{background:var(--c-black);border-color:var(--c-black);color:var(--ink-soft);}',
    '.hi-cell.is-keep{box-shadow:inset 0 0 0 4px var(--c-green);border-radius:50%;}',
    '.hi-cell.is-dup{color:var(--c-red);}',
    '.hi-cell.is-touch{outline:4px solid var(--c-yellow);outline-offset:-4px;}',
    '.hi-cell.is-tip{box-shadow:0 0 0 4px var(--c-purple);}',
    '.hi-cell.is-wrong{box-shadow:0 0 0 4px var(--c-red);}',
    '.hi-cell.is-why{box-shadow:0 0 0 4px var(--c-blue);}.hi-cell.is-keep.is-why{box-shadow:inset 0 0 0 4px var(--c-green),0 0 0 4px var(--c-blue);}',
    '.hi-cell.is-keep.is-tip{box-shadow:inset 0 0 0 4px var(--c-green),0 0 0 4px var(--c-purple);}',
    '.hi-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;max-width:26rem;line-height:1.35;}',
    '.hi-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:26rem;}.hi-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
  ].join('');

  BrainGames.register({
    id: 'hitori',
    maxLevel: 100,
    name: 'מחיקת כפולים',
    skill: 'attention',
    tagline: 'השחירו משבצות עד שאין מספר כפול בשורה',
    benefit: 'קשב לפרטים וחשיבה לוגית',
    instructions: [
      'השחירו משבצות כך שבכל שורה ובכל טור אף מספר לא יופיע פעמיים (מספרים כפולים נצבעים אדום).',
      'שתי משבצות שחורות לא נוגעות זו בזו מהצד. כל המשבצות הלבנות נשארות מחוברות יחד.',
      'לחיצה על משבצת: פעם אחת שחורה, פעם שנייה עיגול ירוק (בטוח נשארת), פעם שלישית רגילה.',
      'יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      //  1 2 1
      //  1 2 3
      //  3 1 2      blacken the corner 1 (twice in its row and in its column), then the middle 2 (the top 2 touches the black)
      puzzle: { n: 3, g: [1, 2, 1, 1, 2, 3, 3, 1, 2], shade: [1, 0, 0, 0, 1, 0, 0, 0, 0] },
      steps: [
        { say: 'בכל שורה ובכל טור אסור שמספר יופיע פעמיים. משחירים מספרים כפולים עד שאין יותר כפולים. לחיצה על משבצת משחירה אותה.', show: '.hi-grid' },
        { say: 'ה-1 המסומן מופיע פעמיים בשורה העליונה, וגם פעמיים בטור שלו. אם נשחיר אותו, נתקן את שניהם בבת אחת. לחצו עליו.',
          mark: function (b) { var c = b.querySelectorAll('.hi-cell'); return { boxes: [[c[0], c[1], c[2]], [c[0], c[3], c[6]]] }; },
          tap: function (b) { return b.querySelectorAll('.hi-cell')[0]; }, wait: function (b) { var c = b.querySelectorAll('.hi-cell')[0]; return !!c && c.classList.contains('is-shade'); },
          whyMark: function (b) { var c = b.querySelectorAll('.hi-cell'); return { boxes: [[c[0], c[1], c[2]], [c[0], c[3], c[6]]], dots: [c[2], c[3]] }; },
          why: 'נכון! עכשיו בשורה העליונה יש רק 1 אחד, וגם בטור (שניהם מסומנים בעיגול).' },
        { say: 'בטור האמצעי יש 2 פעמיים. את ה-2 העליון אסור להשחיר: הוא נוגע במשבצת השחורה, ושתי שחורות לא נוגעות זו בזו. לכן משחירים את ה-2 שבאמצע (המסומן).',
          mark: function (b) { var c = b.querySelectorAll('.hi-cell'); return { boxes: [[c[1], c[4], c[7]]], nos: [c[1]] }; },
          tap: function (b) { return b.querySelectorAll('.hi-cell')[4]; }, wait: function (b) { var c = b.querySelectorAll('.hi-cell')[4]; return !!c && c.classList.contains('is-shade'); },
          whyMark: function (b) { var c = b.querySelectorAll('.hi-cell'); return { boxes: [[c[1], c[4], c[7]]], dots: [c[1]] }; },
          why: 'נכון! בטור נשאר 2 אחד, השחורות לא נוגעות זו בזו, וכל הלבנות מחוברות. כך בוחרים איזה כפול להשחיר.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, count: count, joined: joined },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.n <= 5 ? 3 : 2, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' לוחות' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 20); // not a riddle played lately
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__hi = P; // read by the automated tests
        var n = P.n, N = n * n, g = P.g;
        var m = g.map(function () { return 0; }); // 0 normal, 1 shaded, 2 kept
        var done = false, hints = 0, past = [], tip = null;
        var cells = [];
        for (var i = 0; i < N; i++) (function (i) {
          cells.push(el('button', { class: 'hi-cell', type: 'button', onclick: function () { tap(i); } }, String(g[i])));
        })(i);
        var grid = el('div', { class: 'hi-grid' + (n >= 6 ? ' hi-big' : ''), style: { '--n': n } }, cells);
        var rule = el('p', { class: 'hi-rule' }, 'בלי מספר כפול בשורה או בטור. שחורות לא נוגעות מהצד, והלבנות מחוברות.');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions hi-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [rule, acts]));
        ctx.setStatus('השחירו את המספרים הכפולים');
        draw();
        var gap = n >= 6 ? 3 : 4;
        setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.6rem - ' + (n - 1) * gap + 'px) / ' + n + '), ' + (n <= 5 ? 5.5 : 4.6) + 'rem)', 28, 26); }, 0);

        function shadeArr() { return m.map(function (v) { return v === 1 ? 1 : 0; }); }
        function draw() {
          var dup = {}, touch = {};
          for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
            var i = r * n + c; if (m[i] === 1) {
              if (c < n - 1 && m[i + 1] === 1) touch[i] = touch[i + 1] = true;
              if (r < n - 1 && m[i + n] === 1) touch[i] = touch[i + n] = true;
              continue;
            }
            for (var k = 0; k < n; k++) {
              var a = r * n + k, b = k * n + c;
              if (k !== c && m[a] !== 1 && g[a] === g[i]) dup[i] = true;
              if (k !== r && m[b] !== 1 && g[b] === g[i]) dup[i] = true;
            }
          }
          cells.forEach(function (b, i) {
            b.className = 'hi-cell' + (m[i] === 1 ? ' is-shade' : m[i] === 2 ? ' is-keep' : '') + (dup[i] ? ' is-dup' : '') + (touch[i] ? ' is-touch' : '') +
              (tip && tip.i === i ? (tip.wrong ? ' is-wrong' : ' is-tip') : '') + (tip && tip.why && tip.why.indexOf(i) !== -1 ? ' is-why' : '');
            b.setAttribute('aria-label', g[i] + (m[i] === 1 ? ', מושחר' : m[i] === 2 ? ', נשאר' : ''));
            b.disabled = done;
          });
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !m.some(Boolean);
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done) return;
          ctx.sound('tap'); past.push(m.slice()); tip = null;
          m[i] = (m[i] + 1) % 3;
          draw(); check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); m = past.pop(); tip = null; draw(); }
        function clearAll() { if (done) return; ctx.sound('tap'); past.push(m.slice()); m = m.map(function () { return 0; }); tip = null; ctx.setStatus('הלוח נוקה (אפשר "בטל")'); draw(); }
        function check() {
          var sh = shadeArr();
          for (var i = 0; i < N; i++) if ((sh[i] === 1) !== !!P.shade[i]) {
            // a different shading that keeps every rule counts too
            var okRules = true;
            for (var r = 0; r < n && okRules; r++) { var sr = {}, sc = {}; for (var k = 0; k < n; k++) {
              var a = r * n + k, b = k * n + r;
              if (!sh[a]) { if (sr[g[a]]) okRules = false; sr[g[a]] = true; }
              if (!sh[b]) { if (sc[g[b]]) okRules = false; sc[g[b]] = true; }
              if (sh[a] && ((k < n - 1 && sh[a + 1]) || (r < n - 1 && sh[a + n]))) okRules = false;
            } }
            if (!okRules) return;
            if (!joined(n, sh)) { ctx.setStatus('אין כפולים, אבל המשבצות הלבנות לא מחוברות כולן'); return; }
            break;
          }
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('מצוין! אין יותר כפולים');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        /* a hint: a wrong mark first; else one square to blacken or keep (purple) and the reason (blue): a circled number's twins,
           next to a black square, between two equal numbers, a pair side by side, cutting the white apart, 'what if'; else it is said */
        function hint() {
          if (done) return;
          hints++;
          for (var i = 0; i < N; i++) if ((m[i] === 1 && !P.shade[i]) || (m[i] === 2 && P.shade[i])) {
            tip = { i: i, wrong: true }; ctx.setStatus(m[i] === 1 ? 'רמז: את המשבצת המסומנת באדום לא צריך להשחיר. לחצו עליה פעם אחת: היא תסומן בעיגול'
              : 'רמז: דווקא את המשבצת המסומנת באדום צריך להשחיר. לחצו עליה פעמיים: היא תושחר'); draw(); return;
          }
          var S = m.slice(); // 0 open, 1 black, 2 stays (the marks are all right by now)
          var KEEP = ' סמנו אותה בעיגול (שתי לחיצות)', SHADE = ' השחירו אותו';
          function say(at, why, msg) { tip = { i: at, why: why }; ctx.setStatus('רמז: ' + msg); draw(); }
          // 1. a number in a circle stays, so its twins in the row and the column go black
          for (i = 0; i < N; i++) if (S[i] === 2) {
            var tw = twins(i).filter(function (j) { return !S[j]; });
            if (tw.length) { say(tw[0], [i], 'ה-' + g[i] + ' בעיגול (בכחול) נשאר, אז ה-' + g[i] + ' המסומן ' + line(i, tw[0]) + ' צריך להשחיר.' + SHADE); return; }
          }
          // 2. a red square next to a black one stays
          for (i = 0; i < N; i++) if (open(S, i)) {
            var b = nbs(i).filter(function (x) { return S[x] === 1; })[0];
            if (b !== undefined) { say(i, [b], 'המשבצת המסומנת נוגעת במשבצת השחורה (בכחול), ושתי שחורות לא נוגעות מהצד. אז היא נשארת:' + KEEP); return; }
          }
          // 3. a red square between two equal numbers stays: one of them goes black, and it touches it
          for (i = 0; i < N; i++) if (open(S, i)) {
            var r = Math.floor(i / n), c = i % n, pair = null;
            if (c > 0 && c < n - 1 && g[i - 1] === g[i + 1]) pair = [i - 1, i + 1];
            else if (r > 0 && r < n - 1 && g[i - n] === g[i + n]) pair = [i - n, i + n];
            if (pair) { say(i, pair, 'המשבצת המסומנת נמצאת בין שני ' + g[pair[0]] + ' (בכחול). אחד מהם יושחר, והוא נוגע בה, אז היא נשארת:' + KEEP); return; }
          }
          // 4. two equal numbers side by side: one stays, so every other one in that line goes black
          for (i = 0; i < N; i++) {
            var c2 = i % n, side = [];
            if (c2 < n - 1 && g[i + 1] === g[i]) side.push([i + 1, 1]);
            if (i + n < N && g[i + n] === g[i]) side.push([i + n, n]);
            for (var s = 0; s < side.length; s++) {
              var j = side[s][0], step = side[s][1];
              var others = twins(i).filter(function (x) { return x !== j && !S[x] && (step === 1 ? Math.floor(x / n) === Math.floor(i / n) : x % n === i % n); });
              if (others.length) { say(others[0], [i, j], 'שני ה-' + g[i] + ' הצמודים (בכחול): אחד מהם יושחר והשני יישאר, אז ה-' + g[i] + ' המסומן ' + (step === 1 ? 'באותה שורה' : 'באותו טור') + ' צריך להשחיר.' + SHADE); return; }
            }
          }
          // 5. blackening this square would cut white squares off from the rest
          for (i = 0; i < N; i++) if (open(S, i)) {
            var T = S.slice(); T[i] = 1;
            var cut = cutOff(T);
            if (cut) { say(i, cut, 'אם נשחיר את המשבצת המסומנת, ' + (cut.length > 1 ? 'המשבצות הכחולות יהיו מנותקות' : 'המשבצת הכחולה תהיה מנותקת') + ' משאר המשבצות הלבנות. אז היא נשארת:' + KEEP); return; }
          }
          // 6. what if: blacken it (or keep it), follow what must come, and something breaks
          var best = null;
          for (i = 0; i < N; i++) if (open(S, i)) for (var v = 1; v <= 2; v++) {
            T = S.slice(); T[i] = v;
            var f = follow(T);
            if (f && (!best || f.steps < best.f.steps)) best = { i: i, v: v, f: f };
          }
          if (best) {
            var then = best.f.steps ? 'זה יחייב עוד צעדים, ובסוף ' : '';
            var bad = best.f.kind === 'touch' ? 'שתי המשבצות הכחולות יהיו שחורות זו ליד זו'
              : best.f.kind === 'twice' ? 'ה-' + g[best.f.at[0]] + ' יישאר פעמיים ' + line(best.f.at[0], best.f.at[1]) + ' (בכחול)'
              : (best.f.at.length > 1 ? 'המשבצות הכחולות יהיו מנותקות' : 'המשבצת הכחולה תהיה מנותקת') + ' משאר המשבצות הלבנות';
            say(best.i, best.f.at, 'נסו לחשוב: ' + (best.v === 1 ? 'אם נשחיר את המשבצת המסומנת, ' : 'אם המשבצת המסומנת תישאר, ') + then + bad + '. ' +
              (best.v === 1 ? 'לכן היא נשארת:' + KEEP : 'לכן צריך להשחיר אותה: לחצו עליה.'));
            return;
          }
          for (i = 0; i < N; i++) if (open(S, i)) {
            say(i, [], 'זה צעד קשה, אז הנה הוא: ' + (P.shade[i] ? 'השחירו את המשבצת המסומנת.' : 'המשבצת המסומנת נשארת:' + KEEP)); return;
          }
          ctx.setStatus('רמז: כל המספרים הכפולים כבר הושחרו');
        }
        function nbs(i) {
          var r = Math.floor(i / n), c = i % n, out = [];
          if (r > 0) out.push(i - n); if (r < n - 1) out.push(i + n); if (c > 0) out.push(i - 1); if (c < n - 1) out.push(i + 1);
          return out;
        }
        function twins(i) {
          var r = Math.floor(i / n), c = i % n, out = [];
          for (var k = 0; k < n; k++) { if (k !== c && g[r * n + k] === g[i]) out.push(r * n + k); if (k !== r && g[k * n + c] === g[i]) out.push(k * n + c); }
          return out;
        }
        function line(a, b) { return Math.floor(a / n) === Math.floor(b / n) ? 'באותה שורה' : 'באותו טור'; }
        // an open square whose number is still twice in its row or column (red)
        function open(S, i) { return !S[i] && twins(i).some(function (j) { return S[j] !== 1; }); }
        // the squares that are not black, cut off from the biggest group of them (null if all are joined)
        function cutOff(T) {
          var seen = {}, groups = [];
          for (var i = 0; i < N; i++) if (T[i] !== 1 && !seen[i]) {
            var grp = [], st = [i]; seen[i] = true;
            while (st.length) { var x = st.pop(); grp.push(x); nbs(x).forEach(function (y) { if (T[y] !== 1 && !seen[y]) { seen[y] = true; st.push(y); } }); }
            groups.push(grp);
          }
          if (groups.length < 2) return null;
          groups.sort(function (a, b) { return a.length - b.length; });
          return groups[0];
        }
        // follow the moves that must come; the first broken rule, or null if none
        function follow(T) {
          var steps = 0;
          for (;;) {
            var moved = false;
            for (var i = 0; i < N; i++) {
              if (T[i] === 1) {
                var nb = nbs(i);
                for (var a = 0; a < nb.length; a++) { if (T[nb[a]] === 1) return { kind: 'touch', at: [i, nb[a]], steps: steps }; if (!T[nb[a]]) { T[nb[a]] = 2; moved = true; steps++; } }
              } else if (T[i] === 2) {
                var tw = twins(i);
                for (a = 0; a < tw.length; a++) { if (T[tw[a]] === 2) return { kind: 'twice', at: [i, tw[a]], steps: steps }; if (!T[tw[a]]) { T[tw[a]] = 1; moved = true; steps++; } }
              }
            }
            var cut = cutOff(T);
            if (cut) return { kind: 'cut', at: cut, steps: steps };
            if (moved) continue;
            for (i = 0; i < N && !moved; i++) if (open(T, i)) { T[i] = 1; if (cutOff(T)) { T[i] = 2; moved = true; steps++; } else T[i] = 0; }
            if (!moved) return null;
          }
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
