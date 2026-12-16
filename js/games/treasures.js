/* אוצרות — treasures are hidden in the squares. Some squares are open and show how many treasures touch them
   (also at the corners). Mark every treasure; no exploding, only working it out. Every puzzle has exactly one
   solution. Logic. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = board side, dens = share of squares with a treasure, open = share of the other squares shown. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    // 51–100: more treasures and fewer open squares, then an 8 × 8 field
    if (L > 75) return { n: 8, dens: 0.25, open: 0.3 };
    if (L > 50) return { n: 7, dens: 0.28, open: 0.28 };
    if (L <= 6) return { n: 5, dens: 0.2, open: 0.75 };
    if (L <= 12) return { n: 5, dens: 0.24, open: 0.55 };
    if (L <= 22) return { n: 6, dens: 0.22, open: 0.55 };
    if (L <= 32) return { n: 6, dens: 0.25, open: 0.4 };
    if (L <= 42) return { n: 7, dens: 0.22, open: 0.45 };
    return { n: 7, dens: 0.25, open: 0.33 };
  }

  function around(n, i) {
    var r = Math.floor(i / n), c = i % n, out = [];
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      var rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
    }
    return out;
  }
  // number of ways to place the treasures (open squares hold none), stop at `limit`
  function count(n, opens, nums, total, limit) {
    var unknown = [], val = {}, found = 0;
    for (var i = 0; i < n * n; i++) if (!opens[i]) unknown.push(i);
    var cons = [];
    for (i = 0; i < n * n; i++) if (opens[i]) cons.push({ k: nums[i], cells: around(n, i).filter(function (x) { return !opens[x]; }) });
    var byCell = {}; unknown.forEach(function (x) { byCell[x] = []; });
    cons.forEach(function (c) { c.cells.forEach(function (x) { byCell[x].push(c); }); });
    // cells that touch numbers first
    unknown.sort(function (a, b) { return byCell[b].length - byCell[a].length; });
    function ok(c) {
      var t = 0, u = 0;
      c.cells.forEach(function (x) { if (val[x] === 1) t++; else if (val[x] === undefined) u++; });
      return t <= c.k && t + u >= c.k;
    }
    var placed = 0;
    (function go(j) {
      if (found >= limit) return;
      if (placed > total || placed + (unknown.length - j) < total) return;
      if (j === unknown.length) { found++; return; }
      var x = unknown[j];
      for (var v = 0; v <= 1; v++) {
        val[x] = v; if (v) placed++;
        if (byCell[x].every(ok)) go(j + 1);
        if (v) placed--;
        delete val[x];
      }
    })(0);
    return found;
  }
  function makePuzzle(sp, rnd) {
    var n = sp.n, N = n * n;
    var total = Math.max(3, Math.round(N * sp.dens));
    var cells = rnd.shuffle(Array.apply(null, { length: N }).map(function (_, i) { return i; }));
    var treasure = {}; cells.slice(0, total).forEach(function (i) { treasure[i] = true; });
    var nums = [];
    for (var i = 0; i < N; i++) nums.push(around(n, i).filter(function (x) { return treasure[x]; }).length);
    var opens = {}; for (i = 0; i < N; i++) if (!treasure[i]) opens[i] = true;
    if (count(n, opens, nums, total, 2) !== 1) return null;
    var safe = Object.keys(opens).map(Number), target = Math.round(safe.length * sp.open), shown = safe.length;
    rnd.shuffle(safe).forEach(function (i) {
      if (shown <= target) return;
      delete opens[i];
      if (count(n, opens, nums, total, 2) === 1) shown--; else opens[i] = true;
    });
    return settle({ n: n, treasure: treasure, opens: opens, nums: nums, total: total }, rnd);
  }

  /* ---------- the hint's logic. K[i]: 0 unknown, 1 treasure, 2 none (closed squares only) ---------- */
  function consOf(P, K) { // every open number with closed squares around it: what it still needs
    var out = [];
    for (var i = 0; i < P.n * P.n; i++) if (P.opens[i]) {
      var nb = around(P.n, i).filter(function (x) { return !P.opens[x]; });
      var have = nb.filter(function (x) { return K[x] === 1; }).length, free = nb.filter(function (x) { return !K[x]; });
      out.push({ at: i, k: P.nums[i], need: P.nums[i] - have, free: free });
    }
    return out;
  }
  function closedFree(P, K) { var o = []; for (var i = 0; i < P.n * P.n; i++) if (!P.opens[i] && !K[i]) o.push(i); return o; }
  function leftOf(P, K) { return P.total - K.filter(function (v) { return v === 1; }).length; }
  /* a step: { cells, v (1 treasure / 2 none), kind, a (a number), b (a second number) } or null; { bad } on a contradiction */
  function plainStep(P, K) {
    var C = consOf(P, K), k, j;
    for (k = 0; k < C.length; k++) if (C[k].need < 0 || C[k].need > C[k].free.length) return { bad: C[k].at, over: C[k].need < 0 };
    var left = leftOf(P, K), cf = closedFree(P, K);
    if (left < 0 || left > cf.length) return { bad: -1 };
    for (k = 0; k < C.length; k++) {
      if (!C[k].free.length) continue;
      if (C[k].need === 0) return { cells: C[k].free, v: 2, kind: 'full', a: C[k] };
      if (C[k].need === C[k].free.length) return { cells: C[k].free, v: 1, kind: 'fill', a: C[k] };
    }
    // two numbers: all of A's closed squares touch B too
    for (k = 0; k < C.length; k++) for (j = 0; j < C.length; j++) {
      var A = C[k], B = C[j];
      if (k === j || !A.free.length || A.free.length >= B.free.length) continue;
      if (!A.free.every(function (x) { return B.free.indexOf(x) !== -1; })) continue;
      var rest = B.free.filter(function (x) { return A.free.indexOf(x) === -1; }), d = B.need - A.need;
      if (d === 0) return { cells: rest, v: 2, kind: 'pair0', a: A, b: B };
      if (d === rest.length) return { cells: rest, v: 1, kind: 'pairAll', a: A, b: B, d: d };
    }
    if (cf.length && left === 0) return { cells: cf, v: 2, kind: 'total0' };
    if (cf.length && left === cf.length) return { cells: cf, v: 1, kind: 'totalAll' };
    return null;
  }
  function follow(P, K) {
    for (var steps = 0; steps < 400; steps++) {
      var st = plainStep(P, K);
      if (!st) return { steps: steps };
      if (st.bad !== undefined) return { bad: st.bad, over: st.over, steps: steps };
      st.cells.forEach(function (x) { K[x] = st.v; });
    }
    return { steps: 400 };
  }
  function nextStep(P, K) {
    var st = plainStep(P, K);
    if (st && st.bad === undefined) return st;
    if (st) return null;
    var best = null, cf = closedFree(P, K);
    for (var q = 0; q < cf.length; q++) {
      var i = cf[q], right = P.treasure[i] ? 1 : 2, T = K.slice();
      T[i] = 3 - right;
      var f = follow(P, T);
      if (f.bad === undefined) continue;
      var A2 = K.slice(); A2[i] = right; var p = plainStep(P, A2), opens = p && p.bad === undefined ? 1 : 0;
      var score = opens * 1000 - f.steps;
      if (!best || score > best.score) best = { cells: [i], v: right, kind: 'if', bad: f.bad, over: f.over, steps: f.steps, score: score };
    }
    return best;
  }
  // the hint's own logic must solve the board: where it gets stuck (or after 4 'what if'), a square there is opened
  function settle(P, rnd) {
    var n = P.n, N = n * n;
    for (var pass = 0; pass < 6; pass++) {
      var K = []; for (var i = 0; i < N; i++) K.push(0);
      var ifs = 0, added = false;
      for (var t = 0; t < N; t++) {
        var cf = closedFree(P, K); if (!cf.length) break;
        var st = nextStep(P, K);
        if (st && st.kind === 'if') ifs++;
        if (!st || (st.kind === 'if' && ifs > 4)) {
          var near = (st ? st.cells : cf).concat(cf), j = -1;
          for (var q = 0; q < near.length && j < 0; q++) { var x = near[q]; if (!P.treasure[x]) j = x; else { var nb = around(n, x).filter(function (y) { return !P.opens[y] && !P.treasure[y] && !K[y]; }); if (nb.length) j = nb[0]; } }
          if (j < 0) break;
          P.opens[j] = true; added = true; break;
        }
        st.cells.forEach(function (x) { K[x] = st.v; });
      }
      if (!added) break;
    }
    return P;
  }

  var css = [
    /* the square's side (--cell) is set by ctx.fitSize to the room the screen has (again after a long hint) */
    '.ts-grid{--n:6;--cell:3rem;display:grid;grid-template-columns:repeat(var(--n),var(--cell));grid-auto-rows:var(--cell);gap:3px;direction:ltr;flex:none;}',
    '.ts-cell{width:var(--cell);height:var(--cell);min-width:0;border-radius:8px;border:2px solid var(--line);background:var(--c-green-soft);padding:0;cursor:pointer;',
    'display:grid;place-items:center;font-size:calc(var(--cell) * .55);line-height:1;color:var(--ink);font-family:var(--font-display);font-weight:900;}',
    '.ts-cell.is-open{background:var(--surface);border-color:var(--surface-2);cursor:default;color:var(--c-blue);}',
    '.ts-cell.is-open.n0{color:var(--ink-soft);}',
    '.ts-cell.is-x{color:var(--ink-soft);font-size:calc(var(--cell) * .44);}',
    '.ts-cell.is-full{color:var(--c-green);}',
    '.ts-cell.is-over{color:var(--c-red);}',
    '.ts-cell.is-tip{box-shadow:0 0 0 4px var(--c-purple);}',
    '.ts-cell.is-wrong{box-shadow:0 0 0 4px var(--c-red);}',
    '.ts-cell.is-why{box-shadow:0 0 0 4px var(--c-blue);}',
    '.ts-count{margin:0;font-weight:800;font-size:1.05rem;}',
    '.ts-c1 .ts-count{font-size:.92rem;line-height:1.1;}.ts-c1 .g-side{gap:.25rem;}.play-board:has(.ts-c1){gap:.35rem;}',
    '.ts-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.ts-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
  ].join('');

  BrainGames.register({
    id: 'treasures',
    maxLevel: 100,
    name: 'אוצרות',
    skill: 'fun',
    tagline: 'מספרים מגלים כמה אוצרות מסביב. מצאו את כולם',
    benefit: 'הסקת מסקנות וריכוז',
    instructions: [
      'במשבצות הירוקות מוסתרים אוצרות. מספר במשבצת פתוחה אומר כמה אוצרות נוגעים בה (גם באלכסון).',
      'לחיצה על משבצת ירוקה: פעם אחת 💎 (יש כאן אוצר), פעם שנייה ✗ (אין), פעם שלישית ריקה.',
      'מספר נצבע ירוק כשסביבו בדיוק מספיק אוצרות, ואדום כשיש יותר מדי. למעלה כתוב כמה אוצרות יש בסך הכול.',
      'שום דבר לא מתפוצץ. יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      puzzle: { n: 3, treasure: { 0: true, 8: true }, opens: { 1: true, 3: true, 4: true, 5: true, 6: true, 7: true },
        nums: [1, 1, 0, 1, 2, 1, 0, 1, 1], total: 2 },
      steps: [
        { say: 'מתחת לחלק מהמשבצות הסגורות מסתתר אוצר 💎. מספר במשבצת פתוחה = כמה אוצרות נוגעים בה מסביב (גם באלכסון).', show: '.ts-grid' },
        { say: 'המספר 1 שמתחת למשבצת המסומנת נוגע רק במשבצת סגורה אחת: המסומנת. אז האוצר שלו חייב להיות בה. לחצו עליה.',
          tap: function (b) { return b.querySelectorAll('.ts-cell')[0]; }, wait: function (b) { var c = b.querySelectorAll('.ts-cell')[0]; return !!c && c.textContent.trim() === '💎'; },
          why: 'נכון! ה-1 צריך אוצר אחד, והיה רק מקום אחד.' },
        { say: 'המספר 1 שליד המשבצת המסומנת כבר נוגע באוצר שמצאתם. אז במשבצת המסומנת אין אוצר. סמנו בה ✗: לחצו עליה פעמיים.',
          tap: function (b) { return b.querySelectorAll('.ts-cell')[2]; }, wait: function (b) { var c = b.querySelectorAll('.ts-cell')[2]; return !!c && c.textContent.trim() === '✗'; },
          why: 'נכון! ✗ עוזר לזכור איפה בטוח אין אוצר.' },
        { say: 'והאוצר האחרון: המספר 1 שליד המשבצת המסומנת נוגע רק בה מבין הסגורות. לחצו עליה.',
          tap: function (b) { return b.querySelectorAll('.ts-cell')[8]; }, wait: function (b) { var c = b.querySelectorAll('.ts-cell')[8]; return !!c && c.textContent.trim() === '💎'; },
          why: 'נכון! מצאתם את שני האוצרות.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, count: count, nextStep: nextStep },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.n === 5 ? 3 : 2, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'מצאתם את כל האוצרות ב-' + good + ' מתוך ' + ROUNDS + ' לוחות' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 60); // not a riddle played lately
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__ts = P; // read by the automated tests
        var n = P.n, N = n * n;
        var m = Array.apply(null, { length: N }).map(function () { return 0; }); // 0 none, 1 treasure, 2 ✗
        var done = false, hints = 0, past = [], tip = null;
        var cells = [];
        for (var i = 0; i < N; i++) (function (i) {
          cells.push(el('button', { class: 'ts-cell', type: 'button', onclick: function () { tap(i); } }));
        })(i);
        var grid = el('div', { class: 'ts-grid', style: { '--n': n } }, cells);
        var countEl = el('p', { class: 'ts-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions ts-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [countEl, acts]));
        ctx.setStatus('מצאו ' + P.total + ' אוצרות');
        draw();
        function fit() {
          root.classList.remove('ts-c1');
          var max = 'min(calc((100vw - 1.6rem - ' + (n - 1) * 3 + 'px) / ' + n + '), ' + (n <= 6 ? 4.4 : 4) + 'rem)';
          // at the smallest squares and still too tall (8 × 8 and a long hint): the count line gets tighter
          if (ctx.fitSize(grid, '--cell', max, 28, 26) <= 28.5) { ctx.fitSteps(root, ['ts-c1']); ctx.fitSize(grid, '--cell', max, 28, 26); }
        }
        fit(); setTimeout(fit, 0);

        function draw() {
          var marked = m.filter(function (v) { return v === 1; }).length;
          cells.forEach(function (b, i) {
            var open = !!P.opens[i], cls = 'ts-cell';
            if (open) {
              var k = P.nums[i], have = around(n, i).filter(function (x) { return m[x] === 1; }).length;
              cls += ' is-open n' + k + (k && have === k ? ' is-full' : have > k ? ' is-over' : '');
              b.textContent = String(k);
              b.setAttribute('aria-label', k + ' אוצרות מסביב');
            } else {
              cls += m[i] === 2 ? ' is-x' : '';
              b.textContent = m[i] === 1 ? '💎' : m[i] === 2 ? '✗' : '';
              b.setAttribute('aria-label', m[i] === 1 ? 'אוצר' : m[i] === 2 ? 'אין אוצר' : 'משבצת סגורה');
            }
            if (tip && (tip.i === i || (tip.cells && tip.cells.indexOf(i) !== -1))) cls += tip.wrong ? ' is-wrong' : ' is-tip';
            else if (tip && tip.why && tip.why.indexOf(i) !== -1) cls += ' is-why';
            b.className = cls;
            b.disabled = done || open;
          });
          countEl.textContent = 'סימנתם ' + marked + ' מתוך ' + P.total + ' אוצרות';
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !m.some(Boolean);
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done || P.opens[i]) return;
          ctx.sound('tap'); past.push(m.slice()); tip = null;
          m[i] = (m[i] + 1) % 3;
          draw(); check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); m = past.pop(); tip = null; draw(); }
        function clearAll() { if (done) return; ctx.sound('tap'); past.push(m.slice()); m = m.map(function () { return 0; }); tip = null; ctx.setStatus('הלוח נוקה (אפשר "בטל")'); draw(); }
        function check() {
          for (var i = 0; i < N; i++) if (!P.opens[i] && (m[i] === 1) !== !!P.treasure[i]) {
            if (m.filter(function (v) { return v === 1; }).length === P.total) ctx.setStatus('סימנתם ' + P.total + ' אוצרות, אבל לא כולם במקום. בדקו את המספרים');
            return;
          }
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('מצאתם את כל האוצרות!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, מצאתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        /* a hint: a wrong mark first (red, and how to fix it); else the next step and why (purple: the squares, blue: the
           numbers that decide them): one number; two numbers compared; the count of treasures; 'what if'; only then the
           step itself */
        function hint() { hint0(); setTimeout(fit, 0); }
        function hint0() {
          if (done) return;
          hints++;
          for (var i = 0; i < N; i++) if (!P.opens[i] && m[i] && (m[i] === 1) !== !!P.treasure[i]) {
            tip = { i: i, wrong: true }; draw();
            ctx.setStatus(m[i] === 1 ? 'רמז: במשבצת המסומנת באדום אין אוצר. לחצו עליה פעם אחת: יהיה בה ✗' : 'רמז: דווקא במשבצת המסומנת באדום יש אוצר. לחצו עליה פעמיים: יהיה בה 💎');
            return;
          }
          var K = m.map(function (v, x) { return P.opens[x] ? 0 : v; }), st = nextStep(P, K);
          if (!st) {
            var j = closedFree(P, K)[0]; if (j === undefined) return;
            tip = { cells: [j] }; draw();
            ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: ' + (P.treasure[j] ? 'במשבצת הסגולה יש אוצר. לחצו עליה' : 'במשבצת הסגולה אין אוצר. סמנו בה ✗ (שתי לחיצות)'));
            return;
          }
          var many = st.cells.length > 1;
          var act = st.v === 1 ? (many ? 'בכולן אוצר, לחצו על כל אחת' : 'יש בה אוצר, לחצו עליה')
            : (many ? 'אין בהן אוצר, סמנו ✗ בכל אחת (שתי לחיצות)' : 'אין בה אוצר, סמנו בה ✗ (שתי לחיצות)');
          // after 'in the squares…': what is there, and how to mark it
          var actIn = st.v === 1 ? 'יש אוצר: לחצו ' + (many ? 'על כל אחת' : 'עליה') : 'אין אוצר: סמנו ' + (many ? '✗ בכל אחת' : 'בה ✗') + ' (שתי לחיצות)';
          var sq = many ? 'המשבצות הסגולות' : 'המשבצת הסגולה', T = function (k) { return k === 1 ? 'אוצר אחד' : k + ' אוצרות'; }, text, why = [];
          if (st.kind === 'full') { why = [st.a.at]; text = (st.a.k ? 'ל-' + st.a.k + ' הכחול כבר יש ' + T(st.a.k) + ' סביבו' : 'ה-0 הכחול: אין אוצר סביבו') + '. ב' + sq.replace(/^ה/, '') + ' שסביבו ' + actIn + '.'; }
          else if (st.kind === 'fill') { why = [st.a.at]; text = 'ה-' + st.a.k + ' הכחול צריך עוד ' + T(st.a.need) + ', ונשארו סביבו בדיוק ' + (many ? st.cells.length + ' משבצות סגורות' : 'משבצת סגורה אחת') + ' (' + (many ? 'הסגולות' : 'הסגולה') + '): ' + act + '.'; }
          else if (st.kind === 'pair0' || st.kind === 'pairAll') {
            why = [st.a.at, st.b.at];
            var A = 'ה-' + st.a.k, B = 'ה-' + st.b.k, inP = many ? 'בסגולות' : 'בסגולה';
            if (st.a.k === st.b.k) { // the same number twice: name each by its place
              var ra = Math.floor(st.a.at / n), rb = Math.floor(st.b.at / n), ca = st.a.at % n, cb = st.b.at % n;
              if (ra !== rb) { A += ra < rb ? ' העליון' : ' התחתון'; B += rb < ra ? ' העליון' : ' התחתון'; }
              else { A += ca > cb ? ' הימני' : ' השמאלי'; B += cb > ca ? ' הימני' : ' השמאלי'; }
            }
            var inP2 = many ? 'בסגולות' : 'בסגולה';
            text = 'כל המקומות של ' + A + ' ליד ' + B + ', ' + (st.kind === 'pair0'
              ? 'ושניהם צריכים עוד ' + T(st.a.need) + '. אז ' + inP2 + ' ' + actIn + '.'
              : 'ו' + B + ' צריך עוד ' + T(st.d) + ' יותר. אז ' + inP2 + ', שלא ליד ' + A + ', ' + actIn + '.');
          }
          else if (st.kind === 'total0') text = 'מצאתם כבר את כל ' + P.total + ' האוצרות. ב' + sq.replace(/^ה/, '') + ' ' + actIn + '.';
          else if (st.kind === 'totalAll') text = (leftOf(P, K) === 1 ? 'נשאר אוצר אחד, ובדיוק משבצת סגורה אחת (הסגולה)' : 'נשארו ' + T(leftOf(P, K)) + ', ובדיוק ' + st.cells.length + ' משבצות סגורות (הסגולות)') + ': ' + act + '.';
          else {
            why = st.bad >= 0 ? [st.bad] : [];
            var badTxt = st.bad >= 0 ? 'סביב ה-' + P.nums[st.bad] + ' הכחול יהיו ' + (st.over ? 'יותר מדי אוצרות' : 'פחות מדי אוצרות') : 'מספר האוצרות לא יסתדר';
            text = 'נסו לחשוב: ' + (st.v === 1 ? 'אם במשבצת הסגולה לא יהיה אוצר' : 'אם במשבצת הסגולה יהיה אוצר') + ', ' + (st.steps ? 'אחרי מה שזה מכריח, ' : '') + badTxt + '. לכן ' + act + '.';
          }
          tip = { cells: st.cells, why: why }; draw();
          ctx.setStatus('רמז: ' + text);
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
