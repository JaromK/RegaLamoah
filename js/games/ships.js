/* צוללות — a fleet is hidden on the sea. The numbers at the edges say how many ship squares are in each row and
   column; ships never touch, not even at a corner. A few squares are shown at the start. Every puzzle has exactly
   one solution. Logic. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = sea size, fleet = ship lengths, extra = squares shown beyond what makes the answer unique. */
  function spec(level) {
    var L = Math.max(1, Math.min(50, level));
    if (L <= 8) return { n: 6, fleet: [3, 2, 2, 1, 1], extra: 3 };
    if (L <= 18) return { n: 6, fleet: [3, 2, 2, 1, 1, 1], extra: 1 };
    if (L <= 30) return { n: 7, fleet: [4, 3, 2, 2, 1, 1], extra: 1 };
    if (L <= 40) return { n: 7, fleet: [4, 3, 2, 2, 1, 1], extra: 0 };
    return { n: 7, fleet: [4, 3, 3, 2, 1, 1], extra: 0 }; // 7 × 7 at most: the squares stay big on a phone
  }

  // the squares of a ship of length len at r, c (down = vertical), or null if it leaves the sea
  function shipCells(n, r, c, len, down) {
    var out = [];
    for (var k = 0; k < len; k++) {
      var rr = r + (down ? k : 0), cc = c + (down ? 0 : k);
      if (rr >= n || cc >= n) return null;
      out.push(rr * n + cc);
    }
    return out;
  }
  function touching(n, i) {
    var r = Math.floor(i / n), c = i % n, out = [];
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var rr = r + dr, cc = c + dc;
      if ((dr || dc) && rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
    }
    return out;
  }
  // number of fleets that fit the edge numbers and the shown squares (shown: i → 1 ship, 2 water), up to `limit`
  function count(n, fleet, rows, cols, shown, limit) {
    var occ = Array.apply(null, { length: n * n }).map(function () { return 0; }); // 1 ship, 2 blocked (next to a ship)
    var rowN = rows.map(function () { return 0; }), colN = cols.map(function () { return 0; }), found = 0;
    var order = fleet.slice().sort(function (a, b) { return b - a; });
    (function go(k, minPos) {
      if (found >= limit) return;
      if (k === order.length) {
        for (var i = 0; i < n; i++) if (rowN[i] !== rows[i] || colN[i] !== cols[i]) return;
        for (var s in shown) if (shown[s] === 1 && occ[s] !== 1) return;
        found++; return;
      }
      var len = order[k];
      // ships of the same length are placed in order, so each fleet is counted once
      var start = k > 0 && order[k - 1] === len ? minPos : 0;
      for (var pos = start; pos < n * n * 2; pos++) {
        var down = pos % 2 === 1, cell = Math.floor(pos / 2);
        if (len === 1 && down) continue;
        var cs = shipCells(n, Math.floor(cell / n), cell % n, len, down);
        if (!cs || cs.some(function (x) { return occ[x] || shown[x] === 2; })) continue;
        var bad = cs.some(function (x) { var r = Math.floor(x / n), c = x % n; return rowN[r] + 1 > rows[r] || colN[c] + 1 > cols[c]; });
        if (bad) continue;
        // place: mark it and the squares around it
        var marked = [];
        cs.forEach(function (x) { occ[x] = 1; rowN[Math.floor(x / n)]++; colN[x % n]++; });
        cs.forEach(function (x) { touching(n, x).forEach(function (y) { if (!occ[y]) { occ[y] = 2; marked.push(y); } }); });
        go(k + 1, pos + 1);
        marked.forEach(function (y) { occ[y] = 0; });
        cs.forEach(function (x) { occ[x] = 0; rowN[Math.floor(x / n)]--; colN[x % n]--; });
        if (found >= limit) return;
      }
    })(0, 0);
    return found;
  }
  function makePuzzle(sp, rnd) {
    var n = sp.n;
    for (var attempt = 0; attempt < 80; attempt++) {
      var occ = Array.apply(null, { length: n * n }).map(function () { return 0; }), ship = {}, ok = true;
      sp.fleet.slice().sort(function (a, b) { return b - a; }).forEach(function (len) {
        if (!ok) return;
        for (var t = 0; t < 200; t++) {
          var cs = shipCells(n, rnd.randInt(0, n - 1), rnd.randInt(0, n - 1), len, rnd.randInt(0, 1) === 1);
          if (!cs || cs.some(function (x) { return occ[x]; })) continue;
          cs.forEach(function (x) { occ[x] = 1; ship[x] = true; });
          cs.forEach(function (x) { touching(n, x).forEach(function (y) { if (!occ[y]) occ[y] = 2; }); });
          return;
        }
        ok = false;
      });
      if (!ok) continue;
      var rows = [], cols = [];
      for (var i = 0; i < n; i++) { rows.push(0); cols.push(0); }
      Object.keys(ship).forEach(function (x) { rows[Math.floor(x / n)]++; cols[x % n]++; });
      // show squares (ship ones first) until the fleet is the only one, then a few more for the easy levels
      var shown = {}, order = rnd.shuffle(Array.apply(null, { length: n * n }).map(function (_, k) { return k; }));
      order.sort(function (a, b) { return (ship[b] ? 1 : 0) - (ship[a] ? 1 : 0); });
      var pool = order.slice(), guard = 0;
      while (count(n, sp.fleet, rows, cols, shown, 2) !== 1 && guard++ < 30) {
        var pickI = pool.splice(rnd.randInt(0, Math.min(pool.length - 1, 8)), 1)[0];
        shown[pickI] = ship[pickI] ? 1 : 2;
      }
      if (guard >= 30) continue;
      // drop shown squares that are not needed
      rnd.shuffle(Object.keys(shown)).forEach(function (k) {
        var v = shown[k]; delete shown[k];
        if (count(n, sp.fleet, rows, cols, shown, 2) !== 1) shown[k] = v;
      });
      for (var e = 0; e < sp.extra && pool.length; e++) { var x = pool.shift(); if (shown[x] === undefined) shown[x] = ship[x] ? 1 : 2; }
      return { n: n, fleet: sp.fleet, ship: ship, rows: rows, cols: cols, shown: shown };
    }
    return null;
  }

  var css = [
    /* the sea: a blue panel; the numbers in a narrow strip so the squares stay big */
    '.sh2-sea{background:#cfe6fb;border-radius:16px;padding:6px;box-shadow:inset 0 0 0 2px #8fbfec;}',
    '.sh2-grid{display:grid;grid-template-columns:calc(var(--cs) * .62) repeat(var(--n),var(--cs));grid-template-rows:calc(var(--cs) * .62) repeat(var(--n),var(--cs));',
    'gap:2px;direction:ltr;justify-content:center;}',
    '.sh2-cell{position:relative;border:0;border-radius:6px;background:#e9f4fe;padding:0;cursor:pointer;display:grid;place-items:center;',
    'font-size:calc(var(--cs) * .55);line-height:1;color:#3d84c9;font-weight:900;}',
    '.sh2-cell.is-water{background:#a9d1f5;}',
    /* a submarine part: dark body with a round window; the ends of a submarine are rounded, and its first part has a tower */
    '.sh2-cell.is-ship{background:#2c3e57;border-radius:0;color:transparent;}',
    '.sh2-cell.is-ship::after{content:"";width:28%;height:28%;border-radius:50%;background:#ffd23a;box-shadow:0 0 0 2px #1c2a3d;}',
    '.sh2-cell.sub-l{border-top-left-radius:50%;border-bottom-left-radius:50%;}.sh2-cell.sub-r{border-top-right-radius:50%;border-bottom-right-radius:50%;}',
    '.sh2-cell.sub-t{border-top-left-radius:50%;border-top-right-radius:50%;}.sh2-cell.sub-b{border-bottom-left-radius:50%;border-bottom-right-radius:50%;}',
    '.sh2-cell.sub-one{border-radius:45%;}',
    '.sh2-cell.sub-tower::before{content:"";position:absolute;top:-14%;left:38%;width:24%;height:30%;background:#2c3e57;border-radius:3px 3px 0 0;}',
    '.sh2-cell.is-shown{box-shadow:inset 0 0 0 3px var(--ink);cursor:default;}',
    '.sh2-cell.is-ship.is-shown{box-shadow:0 0 0 3px #ffd23a;}',
    '.sh2-cell.is-tip{box-shadow:0 0 0 3px var(--c-purple);}',
    '.sh2-cell.is-wrong{box-shadow:0 0 0 3px var(--c-red);}',
    '.sh2-num{display:grid;place-items:center;font-weight:900;font-size:calc(var(--cs) * .46);color:#1d4f80;}',
    '.sh2-num.is-ok{color:var(--c-green);}.sh2-num.is-over{color:var(--c-red);}',
    '.sh2-key{margin:0;display:flex;flex-wrap:wrap;justify-content:center;gap:.15rem .9rem;font-size:1rem;font-weight:700;color:var(--ink);line-height:1.3;}',
    '.sh2-key span{display:inline-flex;align-items:center;gap:.3rem;}',
    '.sh2-sw{position:relative;display:inline-grid;place-items:center;width:1.5rem;height:1.5rem;border-radius:5px;font-style:normal;font-weight:900;}',
    '.sh2-sw.is-water{background:#a9d1f5;color:#3d84c9;font-size:1.1rem;line-height:1;}',
    '.sh2-sw.is-ship{background:#2c3e57;border-radius:45%;}.sh2-sw.is-ship::after{content:"";width:30%;height:30%;border-radius:50%;background:#ffd23a;}',
    /* the fleet to find, drawn as the same submarines */
    '.sh2-fleet{display:flex;flex-wrap:wrap;gap:.4rem .7rem;justify-content:center;max-width:26rem;direction:ltr;}',
    '.sh2-boat{display:flex;}.sh2-boat span{width:1.25rem;height:1.25rem;background:#2c3e57;position:relative;display:grid;place-items:center;}',
    '.sh2-boat span::after{content:"";width:30%;height:30%;border-radius:50%;background:#ffd23a;}',
    '.sh2-boat span:first-child{border-top-left-radius:50%;border-bottom-left-radius:50%;}',
    '.sh2-boat span:last-child{border-top-right-radius:50%;border-bottom-right-radius:50%;}',
    '.sh2-boat.is-found span{background:var(--c-green);}',
    '.sh2-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:26rem;}.sh2-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'ships',
    name: 'צוללות',
    skill: 'fun',
    isNew: true,
    tagline: 'מצאו את הצוללות שמסתתרות בים, לפי המספרים בשוליים',
    benefit: 'הסקת מסקנות ותכנון',
    instructions: [
      'בים מסתתרות הצוללות שמצוירות מתחת ללוח (צוללת של 3 משבצות, של 2, של 1…). כל צוללת היא קו ישר, לרוחב או לאורך.',
      'המספר ליד כל שורה ומעל כל טור אומר כמה משבצות של צוללת יש בה. צוללות לא נוגעות זו בזו, גם לא בפינה.',
      'לחיצה על משבצת: פעם אחת צוללת, פעם שנייה ים פתוח ≈, פעם שלישית ריקה. מספר נהיה ירוק כשהשורה נכונה.',
      'יש "רמז", "↶ בטלו" ו"נקו". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      puzzle: { n: 4, fleet: [2, 1], ship: { 0: true, 1: true, 11: true }, rows: [2, 0, 1, 0], cols: [1, 1, 0, 1], shown: { 0: 1 } },
      steps: [
        { say: 'בים מסתתרות צוללות (מתחת ללוח רואים אילו: אחת של 2 משבצות ואחת של 1). המספר ליד כל שורה וכל טור = כמה משבצות של צוללת יש בה.', show: '.sh2-grid' },
        { say: 'חלק מצוללת כבר מופיע. בשורה שלו המספר 2, וצוללת היא קו ישר. אז גם המשבצת שלידו היא צוללת. לחצו עליה.',
          tap: function (b) { return b.querySelectorAll('.sh2-cell')[1]; }, wait: function (b) { return b.querySelectorAll('.sh2-cell')[1].classList.contains('is-ship'); },
          why: 'נכון! הצוללת של 2 משבצות שלמה.' },
        { say: 'בשורה של המשבצת המסומנת צריך משבצת צוללת אחת. שני הטורים הראשונים כבר מלאים, ובטור השלישי 0. נשארה רק המסומנת. לחצו עליה.',
          tap: function (b) { return b.querySelectorAll('.sh2-cell')[11]; }, wait: function (b) { return b.querySelectorAll('.sh2-cell')[11].classList.contains('is-ship'); },
          why: 'נכון! כל המספרים מתאימים, וצוללות לא נוגעות זו בזו.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, count: count },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(50, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.n === 6 ? 3 : 2, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'מצאתם את הצי ב-' + good + ' מתוך ' + ROUNDS + ' ימים' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) : null; // the guided round's own sea
        for (var t = 0; t < 10 && !P; t++) P = makePuzzle(sp, ctx);
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__sh = P; // read by the automated tests
        var n = P.n, N = n * n;
        var m = Array.apply(null, { length: N }).map(function (_, i) { return P.shown[i] || 0; }); // 1 ship, 2 water
        var done = false, hints = 0, past = [], tip = null;
        var cs = 'min(calc((100vw - 3.4rem - ' + (n * 2) + 'px) / ' + (n + 0.62) + '), calc((100svh - 22.5rem) / ' + (n + 0.62) + '), 4rem)';
        var grid = el('div', { class: 'sh2-grid', style: { '--n': n, '--cs': cs } });
        var cells = [], rowEls = [], colEls = [];
        grid.appendChild(el('span'));
        for (var c = 0; c < n; c++) { colEls.push(el('span', { class: 'sh2-num' }, String(P.cols[c]))); grid.appendChild(colEls[c]); }
        for (var r = 0; r < n; r++) {
          rowEls.push(el('span', { class: 'sh2-num' }, String(P.rows[r]))); grid.appendChild(rowEls[r]);
          for (c = 0; c < n; c++) (function (i) {
            var b = el('button', { class: 'sh2-cell', type: 'button', onclick: function () { tap(i); } });
            cells[i] = b; grid.appendChild(b);
          })(r * n + c);
        }
        var fleet = el('div', { class: 'sh2-fleet', 'aria-label': 'הצוללות: ' + P.fleet.join(', ') }, P.fleet.map(function (len) {
          return el('span', { class: 'sh2-boat' }, Array.apply(null, { length: len }).map(function () { return el('span'); }));
        }));
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטלו');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקו');
        var acts = el('div', { class: 'g-actions sh2-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.appendChild(el('div', { class: 'sh2-sea' }, grid));
        // the key shows the marks as they look on the board (user: "≈ = ים" was not clear)
        root.appendChild(el('div', { class: 'sh2-key' }, [
          el('span', null, [el('i', { class: 'sh2-sw is-ship sub-one', 'aria-hidden': 'true' }), 'צוללת']),
          el('span', null, [el('i', { class: 'sh2-sw is-water', 'aria-hidden': 'true' }, '≈'), 'ים, אין שם צוללת']),
          el('span', null, 'המספר בצד = כמה משבצות צוללת יש בשורה')]));
        root.appendChild(fleet); root.appendChild(acts);
        ctx.setStatus('מצאו את ' + P.fleet.length + ' הצוללות שמתחת ללוח');
        draw();
        /* the sea takes the room that is really there (the width of the board on a phone, the free height on a computer):
           the size in the style is only the first guess */
        function fitSea() {
          if (!grid.isConnected) return;
          var cs0 = cells[0].getBoundingClientRect().width;
          var st = getComputedStyle(root), inner = root.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
          var app = document.querySelector('.app');
          var below = parseFloat(st.paddingBottom) + 2 + (app ? parseFloat(getComputedStyle(app).paddingBottom) : 0) + 6;
          var free = Math.floor(window.innerHeight - (acts.getBoundingClientRect().bottom + window.scrollY) - below);
          var byW = (inner - 16 - (n + 1) * 2) / (n + 0.62), byH = cs0 + free / (n + 0.62);
          var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
          var t = Math.floor(Math.min(byW, byH, 4.6 * rem));
          if (t > 20 && Math.abs(t - cs0) >= 1) grid.style.setProperty('--cs', t + 'px');
        }
        setTimeout(fitSea, 0);

        function lineCount(isRow, k, v) {
          var t = 0;
          for (var j = 0; j < n; j++) if (m[isRow ? k * n + j : j * n + k] === v) t++;
          return t;
        }
        function draw() {
          cells.forEach(function (b, i) {
            b.className = 'sh2-cell' + (m[i] === 1 ? ' is-ship' : m[i] === 2 ? ' is-water' : '') + (P.shown[i] ? ' is-shown' : '') +
              (tip && (tip.i === i || (tip.cells && tip.cells.indexOf(i) !== -1)) ? (tip.wrong ? ' is-wrong' : ' is-tip') : '');
            if (m[i] === 1) {
              var rr = Math.floor(i / n), cc = i % n;
              var L = cc > 0 && m[i - 1] === 1, R = cc < n - 1 && m[i + 1] === 1, U = rr > 0 && m[i - n] === 1, D = rr < n - 1 && m[i + n] === 1;
              if (L || R) b.className += (L ? '' : ' sub-l sub-tower') + (R ? '' : ' sub-r');
              else if (U || D) b.className += (U ? '' : ' sub-t sub-tower') + (D ? '' : ' sub-b');
              else b.className += ' sub-one sub-tower';
            }
            b.textContent = m[i] === 2 ? '≈' : '';
            b.setAttribute('aria-label', m[i] === 1 ? 'צוללת' : m[i] === 2 ? 'ים פתוח' : 'לא ידוע');
            b.disabled = done || !!P.shown[i];
          });
          for (var k = 0; k < n; k++) {
            var rs = lineCount(true, k, 1), cs2 = lineCount(false, k, 1);
            rowEls[k].className = 'sh2-num' + (rs === P.rows[k] ? ' is-ok' : rs > P.rows[k] ? ' is-over' : '');
            colEls[k].className = 'sh2-num' + (cs2 === P.cols[k] ? ' is-ok' : cs2 > P.cols[k] ? ' is-over' : '');
          }
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !m.some(function (v, i) { return v && !P.shown[i]; });
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done || P.shown[i]) return;
          ctx.sound('tap'); past.push(m.slice()); tip = null;
          m[i] = (m[i] + 1) % 3;
          draw(); check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); m = past.pop(); tip = null; draw(); }
        function clearAll() { if (done) return; ctx.sound('tap'); past.push(m.slice()); m = m.map(function (_, i) { return P.shown[i] || 0; }); tip = null; ctx.setStatus('הים נוקה (אפשר "בטלו")'); draw(); }
        function check() {
          for (var i = 0; i < N; i++) if ((m[i] === 1) !== !!P.ship[i]) return;
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('מצאתם את כל הצוללות!');
          ctx.feedback(ok, ok ? undefined : 'מצאתם, בעזרת רמזים').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        /* a hint: a wrong mark first; else a rule that decides some squares, and where; it never marks them */
        function hint() {
          if (done) return;
          hints++;
          for (var i = 0; i < N; i++) if (m[i] && (m[i] === 1) !== !!P.ship[i]) {
            tip = { i: i, wrong: true }; ctx.setStatus(m[i] === 1 ? 'רמז: במשבצת המסומנת באדום אין צוללת' : 'רמז: דווקא במשבצת המסומנת באדום יש צוללת'); draw(); return;
          }
          // around a ship square: the corners are always water
          for (i = 0; i < N; i++) {
            if (m[i] !== 1) continue;
            var r = Math.floor(i / n), c = i % n, corners = [];
            [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (d) {
              var rr = r + d[0], cc = c + d[1];
              if (rr >= 0 && rr < n && cc >= 0 && cc < n && !m[rr * n + cc]) corners.push(rr * n + cc);
            });
            if (corners.length) { tip = { cells: corners }; ctx.setStatus('רמז: צוללות לא נוגעות בפינות, אז בפינות של משבצת צוללת תמיד יש מים. מה בסימון הסגול?'); draw(); return; }
          }
          // a line that is already full (the rest is water) or that needs all its open squares
          for (var k = 0; k < 2 * n; k++) {
            var isRow = k < n, idx = isRow ? k : k - n, need = isRow ? P.rows[idx] : P.cols[idx];
            var line = []; for (var j = 0; j < n; j++) line.push(isRow ? idx * n + j : j * n + idx);
            var ships = line.filter(function (x) { return m[x] === 1; }).length, open = line.filter(function (x) { return !m[x]; });
            if (!open.length) continue;
            var name = isRow ? 'בשורה' : 'בטור';
            if (ships === need) { tip = { cells: open }; ctx.setStatus('רמז: ' + name + ' המסומנת כבר יש ' + need + ' משבצות צוללת, כמו המספר. מה יש בשאר?'); draw(); return; }
            if (ships + open.length === need) { tip = { cells: open }; ctx.setStatus('רמז: ' + name + ' המסומנת חסרות ' + (need - ships) + ' משבצות צוללת, ובדיוק כך נשארו פתוחות. מה יש בהן?'); draw(); return; }
          }
          ctx.setStatus('רמז: התחילו מהצוללת הגדולה ביותר: איפה יש מספיק מקום בשורה או בטור בשבילה?');
        }
      }

      nextRound();
    }
  });
})();
