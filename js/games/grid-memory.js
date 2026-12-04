/* משבצות זוכרות — remember which grid cells lit up (memory). */
(function () {
  'use strict';

  var ROUNDS = 6;

  // Per level (1–50): grid columns × rows and how many cells light up.
  // At most 4 columns, so tiles stay ≥ 56px with roomy gaps on a 360px phone; up to level 15 the
  // grid stays 4 × 5 (one screen) and difficulty grows through the number of lit cells.
  var LEVELS = [
    { cols: 3, rows: 3, count: 3 },  // 1
    { cols: 3, rows: 4, count: 3 },  // 2
    { cols: 3, rows: 3, count: 4 },  // 3
    { cols: 3, rows: 4, count: 4 },  // 4
    { cols: 4, rows: 4, count: 4 },  // 5
    { cols: 4, rows: 4, count: 5 },  // 6
    { cols: 4, rows: 5, count: 5 },  // 7
    { cols: 4, rows: 4, count: 6 },  // 8
    { cols: 4, rows: 5, count: 6 },  // 9
    { cols: 4, rows: 5, count: 7 },  // 10
    { cols: 4, rows: 4, count: 7 },  // 11
    { cols: 4, rows: 5, count: 7 },  // 12
    { cols: 4, rows: 5, count: 8 },  // 13
    { cols: 4, rows: 5, count: 8 },  // 14
    { cols: 4, rows: 5, count: 9 },  // 15
    { cols: 4, rows: 6, count: 8 },  // 16
    { cols: 4, rows: 6, count: 9 },  // 17
    { cols: 4, rows: 6, count: 9 },  // 18
    { cols: 4, rows: 6, count: 10 }, // 19
    { cols: 4, rows: 6, count: 11 }, // 20
    // 21–30: the same 4 × 6 board, a few more cells to remember
    { cols: 4, rows: 6, count: 12 }, // 21
    { cols: 4, rows: 6, count: 12 }, // 22
    { cols: 4, rows: 6, count: 12 }, // 23
    { cols: 4, rows: 6, count: 13 }, // 24
    { cols: 4, rows: 6, count: 13 }, // 25
    { cols: 4, rows: 6, count: 13 }, // 26
    { cols: 4, rows: 6, count: 13 }, // 27
    { cols: 4, rows: 6, count: 14 }, // 28
    { cols: 4, rows: 6, count: 14 }, // 29
    { cols: 4, rows: 6, count: 14 }, // 30
    // 31–50: the lit cells come in colours (2, then 3 from 41). Tapping a square goes through the colours, and the
    // whole coloured picture is rebuilt, in any order (so fewer cells than on the one-colour levels)
    { cols: 4, rows: 6, count: 8, colors: 2 }, // 31
    { cols: 4, rows: 6, count: 8, colors: 2 }, // 32
    { cols: 4, rows: 6, count: 9, colors: 2 }, // 33
    { cols: 4, rows: 6, count: 9, colors: 2 }, // 34
    { cols: 4, rows: 6, count: 9, colors: 2 }, // 35
    { cols: 4, rows: 6, count: 10, colors: 2 }, // 36
    { cols: 4, rows: 6, count: 10, colors: 2 }, // 37
    { cols: 4, rows: 6, count: 10, colors: 2 }, // 38
    { cols: 4, rows: 6, count: 11, colors: 2 }, // 39
    { cols: 4, rows: 6, count: 11, colors: 2 }, // 40
    { cols: 4, rows: 6, count: 8, colors: 3 }, // 41
    { cols: 4, rows: 6, count: 9, colors: 3 }, // 42
    { cols: 4, rows: 6, count: 9, colors: 3 }, // 43
    { cols: 4, rows: 6, count: 10, colors: 3 }, // 44
    { cols: 4, rows: 6, count: 10, colors: 3 }, // 45
    { cols: 4, rows: 6, count: 10, colors: 3 }, // 46
    { cols: 4, rows: 6, count: 11, colors: 3 }, // 47
    { cols: 4, rows: 6, count: 11, colors: 3 }, // 48
    { cols: 4, rows: 6, count: 12, colors: 3 }, // 49
    { cols: 4, rows: 6, count: 12, colors: 3 } // 50
  ];
  // 51–100: more squares to remember (13 → 15), and a fourth colour from 76
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ cols: 4, rows: 6, count: 13 + Math.floor((L5 - 51) / 17), colors: L5 <= 75 ? 3 : 4 });

  var css = [
    '.play-board.is-tighter .gm-count{font-size:1rem;margin:0;line-height:1.2;}', // a short phone: the count line gives a little room
    '.play-board.is-tight .gm-grid{gap:.3rem;}.play-board.is-tight .gm-key{flex-wrap:nowrap;white-space:nowrap;font-size:.95rem;gap:.15rem;}.play-board.is-tight .gm-keyc{width:1.6rem;height:1.6rem;}',
    '.gm-grid{max-width:16rem;}',
    '.gm-grid.gm-tall{max-width:13rem;}',
    '.gm-grid .g-tile{font-weight:900;color:var(--ink);font-size:clamp(1.6rem,7vw,1.9rem);}',
    '.gm-grid .g-tile.gm-picked{background:var(--memory-soft);border-color:var(--memory);border-width:3px;color:var(--memory);}',
    '.gm-grid .g-tile.is-correct{color:var(--good);border-width:3px;}',
    '.gm-grid .g-tile.is-wrong{color:var(--bad);border-width:3px;}',
    '.gm-grid .g-tile.gm-missed{background:var(--sun-soft);border:3px dashed var(--sun);color:var(--ink);}',
    '.gm-count{font-size:1.2rem;font-weight:700;text-align:center;margin:0;font-variant-numeric:tabular-nums;}',
    '.gm-grid .g-tile.gm-col-y{background:var(--c-yellow);border-color:var(--c-yellow);color:var(--c-on-yellow);}',
    '.gm-grid .g-tile.gm-col-b{background:var(--c-blue);border-color:var(--c-blue);color:#fff;}',
    '.gm-grid .g-tile.gm-col-r{background:var(--c-red);border-color:var(--c-red);color:#fff;}',
    '.gm-grid .g-tile.gm-col-g{background:var(--c-green);border-color:var(--c-green);color:#fff;}', // the fourth colour (76–100)
    '.gm-grid .g-tile.gm-done{background:var(--surface);border:3px solid var(--ink-soft);color:var(--ink-soft);}',
    '.gm-grid .g-tile.gm-soft{opacity:.45;}',
    '.gm-legend{display:flex;flex-wrap:wrap;gap:.2rem 1rem;justify-content:center;color:var(--ink-soft);font-size:1.1rem;}',
    '.gm-key{margin:0;font-size:1.1rem;font-weight:700;display:flex;align-items:center;gap:.3rem;justify-content:center;}',
    '.gm-keyc{display:inline-grid;place-items:center;width:1.7rem;height:1.7rem;border-radius:6px;font-weight:900;}',
    /* the colour levels: a 4 × 6 board, the key and two buttons on one phone screen */
    '.gm-grid.gm-colour{max-width:14.5rem;}.play-board:has(.gm-colour){gap:.6rem;}',
    '.gm-acts{flex-wrap:nowrap;gap:.5rem;width:100%;max-width:22rem;}.gm-acts .btn{min-width:0;flex:1 1 auto;padding-inline:.6rem;white-space:nowrap;}',
    '.gm-keyc.gm-col-y{background:var(--c-yellow);color:var(--c-on-yellow);}.gm-keyc.gm-col-b{background:var(--c-blue);color:#fff;}.gm-keyc.gm-col-r{background:var(--c-red);color:#fff;}.gm-keyc.gm-col-g{background:var(--c-green);color:#fff;}'
  ].join('');

  BrainGames.register({
    id: 'grid-memory',
    maxLevel: 100,
    name: 'משבצות זוכרות',
    skill: 'memory',
    tagline: 'זכרו אילו משבצות נדלקו',
    benefit: 'זיכרון חזותי-מרחבי',
    instructions: [
      'כמה משבצות יידלקו בצהוב. זכרו איפה הן.',
      'קחו את הזמן, וכשתהיו מוכנים לחצו "זכרתי, הלאה".',
      'לחצו על המשבצות שזכרתם. לחיצה נוספת מבטלת בחירה.',
      'כשתבחרו את כל המשבצות נבדוק יחד.',
      'ברמות הגבוהות המשבצות בכמה צבעים. אז כל לחיצה על משבצת מחליפה את הצבע שלה: צהוב ◆, כחול ■, אדום ▲, ריקה. מסמנים בכל סדר, ובסוף לוחצים "בדיקה".'
    ],
    css: css,
    tutorial: { level: 1, free: true, steps: [
      { say: 'משבצות נדלקות, לפעמים בכמה צבעים. זוכרים איפה כל אחת ובאיזה צבע, ואחר כך מסמנים אותן.' },
      { say: 'הסתכלו איפה המשבצות הצבעוניות. כשזכרתם, לחצו "זכרתי, הלאה".',
        tap: function (b) { return [].filter.call(b.querySelectorAll('button'), function (x) { return /זכרתי/.test(x.textContent); })[0]; },
        wait: function (b) { return !!(b.__tutNext && b.__tutNext()); } },
      { say: 'לחיצה אחת על משבצת = צהוב ◆, שתי לחיצות = כחול ■, עוד לחיצה = ריקה. לחצו על המסומנת עד שהצבע שלה נכון, ובסוף על "בדיקה".',
        tap: function (b) { return b.__tutNext && b.__tutNext(); }, wait: function (b) { return !(b.__tutNext && b.__tutNext()); },
        why: 'נכון! כל משבצת בצבע שלה, ואפשר לסמן בכל סדר שרוצים.' }
    ] },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = ctx.tutorial ? { cols: 3, rows: 3, count: 3, colors: 2 } : LEVELS[level - 1]; // the guided round: 3 squares in 2 colours
      var cols = spec.cols, rows = spec.rows;
      var count = Math.min(spec.count, cols * rows - 1);
      var showMs = 3500 + 500 * count + (spec.colors ? 3000 : 0);
      // colour levels: [class, name of the colour for the cells, symbol for those who see colours poorly]
      var COLS = [['gm-col-y', 'צהובות', '◆'], ['gm-col-b', 'כחולות', '■'], ['gm-col-r', 'אדומות', '▲'], ['gm-col-g', 'ירוקות', '●']];

      var round = 0;
      var score = 0;

      function nextRound() {
        if (round >= ROUNDS) {
          ctx.finish({
            correct: score,
            total: ROUNDS,
            note: 'זכרתם נכון ' + score + ' מתוך ' + ROUNDS + ' לוחות של ' + count + ' משבצות' +
              (spec.colors ? ' ב־' + spec.colors + ' צבעים' : '')
          });
          return;
        }
        round++;
        ctx.setProgress(round, ROUNDS);
        playRound();
      }

      function playRound() {
        root.innerHTML = '';
        if (spec.colors) { playColourRound(); return; }
        var n = cols * rows;
        var all = [];
        for (var i = 0; i < n; i++) all.push(i);
        var targets = {};
        ctx.shuffle(all).slice(0, count).forEach(function (i) { targets[i] = true; });

        var picked = {};
        var pickedCount = 0;
        var accepting = false;

        var tiles = all.map(function (i) {
          var r = Math.floor(i / cols) + 1, c = (i % cols) + 1;
          return el('button', {
            class: 'g-tile', type: 'button', disabled: true, 'data-tut': ctx.tutorial && targets[i] ? 'answer' : null,
            'aria-label': 'שורה ' + r + ', טור ' + c,
            onclick: function () { onTap(i); }
          });
        });
        var grid = el('div', {
          class: 'g-grid gm-grid' + (cols === 3 && rows > 3 ? ' gm-tall' : ''),
          style: { '--cols': cols }
        }, tiles);
        grid.style.setProperty('--cols', String(cols)); // custom props need setProperty
        var countLine = el('p', { class: 'gm-count', 'aria-live': 'polite' }, '');
        var doneResolve = null;
        var readyBtn = el('button', {
          class: 'btn btn-primary btn-lg', type: 'button',
          onclick: function () { if (doneResolve) doneResolve(); }
        }, 'זכרתי, הלאה');
        var actions = el('div', { class: 'g-actions' }, readyBtn);

        root.appendChild(grid);
        root.appendChild(countLine);
        root.appendChild(actions);

        // Memorise phase.
        ctx.setStatus('זכרו את המשבצות הצהובות');
        countLine.textContent = count + ' משבצות דלוקות';
        Object.keys(targets).forEach(function (i) { tiles[i].classList.add('is-lit'); });

        // The player sets the pace; only timer mode hides the squares automatically.
        var early = new Promise(function (resolve) { doneResolve = resolve; });
        ctx.studyTimer(readyBtn, showMs);
        early.then(function () {
          doneResolve = null;
          actions.hidden = true;
          tiles.forEach(function (t) { t.classList.remove('is-lit'); });
          return ctx.wait(400);
        }).then(function () {
          ctx.setStatus('לחצו על המשבצות שזכרתם');
          updateCount();
          tiles.forEach(function (t) { t.disabled = false; });
          accepting = true;
        });

        function updateCount() {
          countLine.textContent = 'בחרתם ' + pickedCount + ' מתוך ' + count;
        }

        function onTap(i) {
          if (!accepting) return;
          ctx.sound('tap');
          if (picked[i]) {
            delete picked[i];
            pickedCount--;
            tiles[i].classList.remove('gm-picked');
          } else {
            picked[i] = true;
            pickedCount++;
            tiles[i].classList.add('gm-picked');
          }
          updateCount();
          if (pickedCount >= count) check();
        }

        function check() {
          accepting = false;
          tiles.forEach(function (t) { t.disabled = true; });
          ctx.wait(400).then(function () {
            var hits = 0, wrong = 0;
            tiles.forEach(function (t, i) {
              t.classList.remove('gm-picked');
              if (picked[i] && targets[i]) { t.classList.add('is-correct'); t.textContent = '✓'; hits++; }
              else if (picked[i]) { t.classList.add('is-wrong'); t.textContent = '✗'; wrong++; }
              else if (targets[i]) { t.classList.add('gm-missed'); t.textContent = '●'; }
            });
            var ok = wrong === 0 && hits === count;
            if (ok) score++;
            countLine.textContent = 'זכרתם ' + hits + ' מתוך ' + count;
            if (!ok) {
              root.appendChild(el('div', { class: 'gm-legend' }, [
                el('span', null, '✓ נכון'),
                el('span', null, '✗ לא היה דלוק'),
                el('span', null, '● היה דלוק')
              ]));
            }
            ctx.setStatus(ok ? 'מצוין!' : 'הנה מה שהיה דלוק');
            return ctx.feedback(ok, ok ? undefined : 'זכרתם ' + hits + ' מתוך ' + count).then(function () { return ok; });
          }).then(function (ok) {
            return ok ? ctx.wait(1200) : ctx.next();
          }).then(nextRound);
        }
      }

      // 31–50: cells light up in 2–3 colours. After they go dark, the player rebuilds the picture: each tap on a square
      // moves it to the next colour (empty → ◆ yellow → ■ blue → ▲ red → empty), in any order; then "בדיקה".
      function playColourRound() {
        var n = cols * rows, K = spec.colors;
        var all = [];
        for (var i = 0; i < n; i++) all.push(i);
        var colourOf = {};
        var lit = ctx.shuffle(all).slice(0, count);
        var order = ctx.shuffle(COLS.slice(0, K).map(function (_, k) { return k; }));
        lit.forEach(function (cell, k) { colourOf[cell] = order[k % K]; });
        var mark = all.map(function () { return -1; }); // the colour the player gave each square (-1 = none)
        var accepting = false;

        var tiles = all.map(function (i) {
          var r = Math.floor(i / cols) + 1, c = (i % cols) + 1;
          return el('button', {
            class: 'g-tile', type: 'button', disabled: true,
            'aria-label': 'שורה ' + r + ', טור ' + c,
            onclick: function () { onTap(i); }
          });
        });
        var grid = el('div', { class: 'g-grid gm-grid gm-colour' + (cols === 3 && rows > 3 ? ' gm-tall' : '') }, tiles);
        grid.style.setProperty('--cols', String(cols));
        var countLine = el('p', { class: 'gm-count', 'aria-live': 'polite' }, '');
        // the order of the colours on a tap, as a small key
        var key = el('p', { class: 'gm-key' }, ['לחיצה: '].concat(COLS.slice(0, K).map(function (c, k) {
          return el('span', { class: 'gm-keyc ' + c[0] }, c[2]);
        }).reduce(function (x, y) { return x.concat([y, ' ← ']); }, [])).concat(['ריקה']));
        key.hidden = true;
        var doneResolve = null;
        var readyBtn = el('button', {
          class: 'btn btn-primary btn-lg', type: 'button',
          onclick: function () { if (doneResolve) doneResolve(); }
        }, 'זכרתי, הלאה');
        var checkBtn = el('button', { class: 'btn btn-primary', type: 'button', disabled: true, onclick: function () { if (accepting) check(); } }, 'בדיקה');
        var clearBtn = el('button', { class: 'btn btn-secondary', type: 'button', disabled: true, onclick: clearAll }, 'נקו הכול');
        var actions = el('div', { class: 'g-actions gm-acts' }, readyBtn);
        root.appendChild(grid);
        root.appendChild(countLine);
        root.appendChild(key);
        root.appendChild(actions);

        function paint(t, k) { unpaint(t); if (k >= 0) { t.classList.add(COLS[k][0]); t.textContent = COLS[k][2]; } }
        function unpaint(t) { COLS.forEach(function (c) { t.classList.remove(c[0]); }); t.textContent = ''; }

        ctx.setStatus('זכרו איפה כל משבצת, ובאיזה צבע');
        countLine.textContent = count + ' משבצות ב־' + K + ' צבעים';
        lit.forEach(function (cell) { paint(tiles[cell], colourOf[cell]); });

        var early = new Promise(function (resolve) { doneResolve = resolve; });
        ctx.studyTimer(readyBtn, showMs);
        early.then(function () {
          doneResolve = null;
          tiles.forEach(unpaint);
          actions.innerHTML = '';
          actions.appendChild(clearBtn); actions.appendChild(checkBtn);
          return ctx.wait(400);
        }).then(function () {
          ctx.setStatus('לחצו על משבצת עד שהצבע נכון');
          key.hidden = false;
          tiles.forEach(function (t) { t.disabled = false; });
          accepting = true;
          updateCount();
        });

        function marked() { return mark.filter(function (k) { return k >= 0; }).length; }
        function updateCount() { // while marking, the count is on the check button (the board needs the room)
          countLine.hidden = accepting;
          checkBtn.textContent = 'בדיקה · ' + marked() + ' מתוך ' + count;
          checkBtn.disabled = !accepting || marked() !== count;
          clearBtn.disabled = !accepting || !marked();
        }
        function onTap(i) {
          if (!accepting) return;
          ctx.sound('tap');
          mark[i] = mark[i] + 1 >= K ? -1 : mark[i] + 1;
          paint(tiles[i], mark[i]);
          updateCount();
        }
        function clearAll() {
          if (!accepting) return;
          mark = mark.map(function () { return -1; });
          tiles.forEach(unpaint);
          updateCount();
        }
        // "לימוד הכללים": the square to tap next (until its colour is right), then "בדיקה"
        root.__tutNext = function () {
          if (!accepting) return null;
          for (var q = 0; q < n; q++) if (mark[q] !== (colourOf[q] === undefined ? -1 : colourOf[q])) return tiles[q];
          return checkBtn;
        };

        function check() {
          accepting = false;
          key.hidden = true;
          updateCount();
          tiles.forEach(function (t) { t.disabled = true; });
          ctx.wait(400).then(function () {
            var hits = 0, wrong = 0;
            tiles.forEach(function (t, i) {
              var want = colourOf[i] === undefined ? -1 : colourOf[i];
              if (mark[i] < 0 && want < 0) return;
              paint(t, want >= 0 ? want : mark[i]);
              if (mark[i] >= 0 && mark[i] === want) { t.classList.add('is-correct'); t.textContent = '✓'; hits++; }
              else if (mark[i] >= 0) { t.classList.add('is-wrong'); t.textContent = '✗'; wrong++; } // the right colour shows under the ✗
              else t.textContent = '●';
            });
            var ok = wrong === 0 && hits === count;
            if (ok) score++;
            countLine.hidden = false;
            countLine.textContent = 'זכרתם ' + hits + ' מתוך ' + count;
            actions.innerHTML = '';
            if (!ok) {
              root.appendChild(el('div', { class: 'gm-legend' }, [
                el('span', null, '✓ נכון'),
                el('span', null, '✗ צבע או מקום לא נכון'),
                el('span', null, '● לא סומנה')
              ]));
            }
            ctx.setStatus(ok ? 'מצוין!' : 'הנה מה שהיה דלוק, בצבעים');
            return ctx.feedback(ok, ok ? undefined : 'זכרתם ' + hits + ' מתוך ' + count).then(function () { return ok; });
          }).then(function (ok) {
            return ok ? ctx.wait(1200) : ctx.next();
          }).then(nextRound);
        }
      }

      nextRound();
    }
  });
})();
