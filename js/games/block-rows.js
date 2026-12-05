/* מלאו שורות — place coloured blocks (each with a symbol) on a board, with no clock and nothing falling. A full row or
   column is cleared. The goal names which lines count: any full line, a line of one colour, a line of one symbol, or a
   line that is one colour AND one symbol. New blocks keep coming until the goal is reached or no block fits any more
   (then "בטלו" can try another way). Planning, flexible thinking. */
(function () {
  'use strict';

  var COLORS = ['red', 'blue', 'yellow', 'purple'];
  var CNAME = { red: 'אדום', blue: 'כחול', yellow: 'צהוב', purple: 'סגול' };
  var SYMS = ['★', '●', '▲', '♥'];
  var SNAME = { '★': 'כוכב', '●': 'עיגול', '▲': 'משולש', '♥': 'לב' };

  /* shapes as [row, col] cells; every block may be turned */
  var SHAPES = {
    1: [[[0, 0]]],
    2: [[[0, 0], [0, 1]]],
    3: [[[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1]]],
    4: [[[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]]]
  };

  /* Level 1–50: n = board side, k = colours, free = colour and symbol vary separately (otherwise each colour has its
     own symbol), goals = [{ t: 'any' | 'color' | 'symbol' | 'both', n }], big = largest block. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    // 51–100: more goals that need colour and symbol together (an 8 × 8 board makes the squares too small on a phone)
    if (L > 50) return { n: 7, k: 3, free: true, goals: [{ t: 'both', n: 2 }, { t: 'color', n: 1 }], big: 4 };
    if (L <= 6) return { n: 6, k: 3, free: false, goals: [{ t: 'any', n: 2 }], big: 3 };
    if (L <= 12) return { n: 6, k: 3, free: false, goals: [{ t: 'any', n: 3 }], big: 4 };
    if (L <= 18) return { n: 6, k: 2, free: false, goals: [{ t: 'color', n: 2 }], big: 4 };
    if (L <= 24) return { n: 6, k: 3, free: false, goals: [{ t: 'color', n: 2 }], big: 4 };
    if (L <= 30) return { n: 6, k: 3, free: false, goals: [{ t: 'color', n: 3 }], big: 4 };
    if (L <= 35) return { n: 6, k: 3, free: true, goals: [{ t: 'symbol', n: 2 }], big: 4 };
    if (L <= 40) return { n: 6, k: 3, free: true, goals: [{ t: 'color', n: 1 }, { t: 'symbol', n: 1 }], big: 4 };
    if (L <= 45) return { n: 7, k: 3, free: true, goals: [{ t: 'color', n: 2 }, { t: 'symbol', n: 1 }], big: 4 };
    return { n: 7, k: 3, free: true, goals: [{ t: 'both', n: 1 }, { t: 'color', n: 1 }, { t: 'symbol', n: 1 }], big: 4 };
  }

  function turn(cells) { // a quarter turn, moved back to the top-left corner
    var t = cells.map(function (x) { return [x[1], -x[0]]; });
    var r0 = Math.min.apply(null, t.map(function (x) { return x[0]; })), c0 = Math.min.apply(null, t.map(function (x) { return x[1]; }));
    return t.map(function (x) { return [x[0] - r0, x[1] - c0]; });
  }
  function dims(cells) {
    return { h: 1 + Math.max.apply(null, cells.map(function (x) { return x[0]; })), w: 1 + Math.max.apply(null, cells.map(function (x) { return x[1]; })) };
  }

  /* which goals a full line meets */
  function lineKind(cells) {
    var c0 = cells[0].c, s0 = cells[0].s;
    var oneC = cells.every(function (x) { return x.c === c0; }), oneS = cells.every(function (x) { return x.s === s0; });
    return { color: oneC, symbol: oneS, c: c0, s: s0 };
  }
  function meets(t, kind, goal) {
    if (t === 'any') return true;
    if (t === 'color') return kind.color;
    if (t === 'symbol') return kind.symbol;
    return kind.color && kind.symbol && (!goal || (kind.c === goal.c && kind.s === goal.s));
  }
  // the full sentence (status line, messages) and the short label on the goal chip
  function goalText(g, free) {
    var many = g.n > 1 ? g.n + ' ' : '';
    if (g.t === 'any') return g.n > 1 ? g.n + ' שורות מלאות' : 'שורה מלאה';
    // several lines: each one is one colour (or one symbol), and they may differ from one another
    // user: "one symbol" was not clear: say that the whole line shares it, and that the other feature does not matter
    if (g.t === 'color') return (g.n > 1 ? g.n + ' שורות, ובכל אחת' : 'שורה שבה') + ' כל המשבצות באותו צבע' + (free ? ' (הסימן לא משנה)' : '');
    if (g.t === 'symbol') return (g.n > 1 ? g.n + ' שורות, ובכל אחת' : 'שורה שבה') + ' כל המשבצות עם אותו סימן' + (free ? ' (הצבע לא משנה)' : '');
    return many + (g.n > 1 ? 'שורות' : 'שורה') + ' של ' + g.s + ' ' + CNAME[g.c] + ' בלבד';
  }
  function goalShort(g) {
    return g.t === 'any' ? 'שורה מלאה' : g.t === 'color' ? 'אותו צבע' : g.t === 'symbol' ? 'אותו סימן' : 'בלבד'; // after a swatch that shows the colour and the symbol
  }

  var css = [
    '.br-goals{display:flex;flex-wrap:wrap;justify-content:center;gap:.3rem;width:100%;max-width:30rem;}',
    '.br-goal{display:flex;align-items:center;gap:.3rem;background:var(--surface-2);border:2px solid var(--line);border-radius:999px;padding:.15rem .55rem;',
    'font-weight:800;font-size:1rem;line-height:1.25;white-space:nowrap;}',
    '.br-goal b{font-variant-numeric:tabular-nums;background:var(--surface);border-radius:999px;padding:0 .45rem;}',
    '.br-goal.is-met{border-color:var(--good);background:var(--good-soft);}',
    '.br-goal .sw{display:inline-grid;place-items:center;width:1.5rem;height:1.5rem;border-radius:5px;font-size:.95rem;color:#fff;}',
    '.br-goals.is-many .br-goal{font-size:.93rem;padding:.12rem .4rem;gap:.22rem;}.br-goals.is-many{gap:.25rem;}',
    '.br-ex{display:inline-flex;gap:.35rem;}.br-ex-line{display:inline-flex;gap:1px;}',
    '.br-ex-line span{width:1.05rem;height:1.05rem;border-radius:3px;display:grid;place-items:center;color:#fff;font-size:.72rem;line-height:1;}',
    '.br-ex-line span.br-yellow{color:var(--c-on-yellow);}',
    '.br-left{font-weight:700;color:var(--ink-soft);font-size:1rem;text-align:center;line-height:1.15;}',
    '.br-board{--n:6;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:3px;padding:4px;background:var(--line);border-radius:var(--radius-sm);',
    'width:min(100%,calc(100svh - 26rem),30rem);min-width:min(100%,17rem);direction:ltr;touch-action:none;}',
    '.br-cell{aspect-ratio:1;min-width:0;border:0;padding:0;border-radius:6px;background:var(--surface);display:grid;place-items:center;cursor:pointer;',
    'font-size:calc(min(100vw - 3rem,30rem) / var(--n) * .5);line-height:1;color:#fff;position:relative;}',
    '.br-cell.is-ghost{opacity:.55;box-shadow:inset 0 0 0 3px var(--ink);}',
    '.br-cell.is-ghost.is-block{opacity:1;box-shadow:inset 0 0 0 4px var(--bad);}',
    '.br-cell.is-ghost-bad{box-shadow:inset 0 0 0 3px var(--bad);}',
    '.br-cell.is-clear{animation:br-flash .7s ease-in-out;}',
    '.br-cell.is-clear.is-count::after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;background:rgba(19,137,58,.55);border-radius:6px;font-size:1.1em;}',
    '@keyframes br-flash{0%,100%{transform:scale(1);}50%{transform:scale(.82);}}',
    '.br-red{background:var(--c-red);}.br-blue{background:var(--c-blue);}.br-yellow{background:var(--c-yellow);color:var(--c-on-yellow);}.br-purple{background:var(--c-purple);}',
    '.br-tray{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;width:100%;max-width:30rem;}',
    '.br-slot{min-height:4.8rem;border:3px solid var(--line);border-radius:var(--radius-sm);background:var(--surface);display:grid;place-items:center;cursor:pointer;padding:.3rem;touch-action:none;}',
    '.br-slot.is-sel{border-color:var(--ink);box-shadow:0 0 0 3px var(--ink);}',
    '.br-slot:disabled{opacity:.35;cursor:default;}',
    '.br-slot.is-stuck{opacity:1;border-color:var(--bad);background:var(--bad-soft);}',
    '.br-mini{display:grid;gap:2px;direction:ltr;pointer-events:none;}',
    '.br-mini span{width:1.2rem;height:1.2rem;border-radius:4px;display:grid;place-items:center;font-size:.85rem;color:#fff;line-height:1;}',
    '.br-mini span.e{background:transparent;}',
    '.br-mini span.br-yellow,.br-goal .sw.br-yellow{color:var(--c-on-yellow);}',
    '.br-acts{flex-wrap:nowrap;gap:.6rem;align-items:center;width:100%;max-width:30rem;justify-content:space-between;}.br-acts .btn{white-space:nowrap;padding:.3rem .8rem;min-height:2.7rem;}',
    '.br-drag{position:fixed;z-index:60;pointer-events:none;opacity:.85;}',
    /* a computer screen: the board on one side, the goals and blocks on the other, so the board can be big */
    '@media (min-width:900px){',
    '.br-playing .app{max-width:72rem;}',
    '.play-board.br-wide{display:grid;grid-template-columns:auto minmax(20rem,26rem);grid-template-areas:"board goals" "board tray" "board acts";',
    'justify-content:center;align-content:center;align-items:center;column-gap:2.5rem;row-gap:1rem;}',
    '.br-wide .br-board{grid-area:board;width:min(calc(100svh - 12.5rem),40rem);}',
    '.br-wide .br-cell{font-size:calc(min(100svh - 12.5rem,40rem) / var(--n) * .5);}',
    '.br-wide .br-goals{grid-area:goals;}.br-wide .br-tray{grid-area:tray;}.br-wide .br-acts{grid-area:acts;}',
    '.br-wide .br-slot{min-height:7rem;}.br-wide .br-mini span{width:1.7rem;height:1.7rem;font-size:1.05rem;}',
    '}'
  ].join('');

  BrainGames.register({
    id: 'block-rows',
    maxLevel: 100,
    name: 'מלאו שורות',
    skill: 'executive',
    isNew: true,
    tagline: 'הניחו חלקים צבעוניים ומלאו שורות לפי המטרה',
    benefit: 'תכנון, גמישות מחשבתית וראייה מרחבית',
    instructions: [
      'בחרו חלק למטה ולחצו על הלוח: יופיע צל של החלק. לחיצה נוספת על הצל מניחה אותו. אפשר גם לגרור.',
      'שורה או טור שמתמלאים נמחקים, ומפנים מקום. אין שעון, שום דבר לא נופל, והחלקים לא נגמרים: ממשיכים עד שמשיגים את המטרה, או עד שאין מקום לאף חלק.',
      'המטרה כתובה למעלה: למשל "שורה בצבע אחד" או "שורה עם סימן אחד". רק שורות כאלה נספרות.',
      '"סובבו" מסובב את החלק, ו"בטלו" מחזיר את הצעד האחרון.'
    ],
    css: css,
    _model: { spec: spec, SHAPES: SHAPES, turn: turn, meets: meets },
    tutorial: BrainGames.followTutorial('מניחים חלקים על הלוח. שורה (או טור) שמתמלאת לגמרי מתנקה ונותנת נקודות. המטרה כתובה למעלה.', 'לחצו על החלק המסומן למטה, ואז על המשבצת המסומנת. הצל מראה איפה הוא ינחת; לחצו שוב כדי להניח.', 'החלק על הלוח! עכשיו ממלאים שורות לפי המטרה. ממשיכים כך לבד.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = 2, round = 0, good = 0;
      var dragCleanup = null;
      root.classList.add('br-wide');
      document.body.classList.add('br-playing');

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'השגתם את המטרה ב-' + good + ' מתוך ' + ROUNDS + ' לוחות' }); return; }
        ctx.setProgress(round, ROUNDS);
        play();
      }

      function play() {
        root.innerHTML = '';
        var n = sp.n;
        var colors = ctx.shuffle(COLORS).slice(0, sp.k), syms = ctx.shuffle(SYMS).slice(0, sp.k);
        var symOf = {};
        colors.forEach(function (c, i) { symOf[c] = syms[i]; });
        var goals = sp.goals.map(function (g) {
          var x = { t: g.t, n: g.n, got: 0 };
          if (g.t === 'both') { x.c = ctx.pick(colors); x.s = ctx.pick(syms); }
          return x;
        });
        var bothGoal = goals.filter(function (g) { return g.t === 'both'; })[0];
        var grid = [];
        for (var i = 0; i < n * n; i++) grid.push(null);
        var used = 0, stuck = false; // blocks placed; stuck = none of the three blocks fits anywhere
        var tray = [null, null, null], sel = -1, ghost = null, done = false, history = [];

        function newBlock() {
          var size = ctx.pick([1, 2, 2, 3, 3, 3, 4, 4].filter(function (s) { return s <= sp.big; }));
          var cells = ctx.pick(SHAPES[size]);
          for (var t = ctx.randInt(0, 3); t > 0; t--) cells = turn(cells);
          var c = ctx.pick(colors), s = sp.free ? ctx.pick(syms) : symOf[c];
          if (bothGoal && ctx.randInt(1, 100) <= 35) { c = bothGoal.c; s = bothGoal.s; } // the wanted kind comes more often
          return { cells: cells, c: c, s: s };
        }
        function fill() { for (var j = 0; j < 3; j++) if (!tray[j]) tray[j] = newBlock(); } // blocks never run out
        function fits(b, r0, c0) {
          return b.cells.every(function (x) {
            var r = r0 + x[0], c = c0 + x[1];
            return r >= 0 && c >= 0 && r < n && c < n && !grid[r * n + c];
          });
        }
        function fitsAnywhere(b) {
          for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (fits(b, r, c)) return true;
          return false;
        }

        // ---- screen ----
        var goalRow = el('div', { class: 'br-goals' + (sp.goals.length > 1 ? ' is-many' : '') });
        var leftEl = el('div', { class: 'br-left' });
        var cellEls = [];
        for (i = 0; i < n * n; i++) (function (i) {
          cellEls.push(el('button', { class: 'br-cell', type: 'button', onclick: function () { tapCell(i); } }));
        })(i);
        var board = el('div', { class: 'br-board', style: { '--n': n } }, cellEls);
        var slots = [0, 1, 2].map(function (j) {
          var b = el('button', { class: 'br-slot', type: 'button', onclick: function () { if (justDragged) return; pickSlot(j); } });
          b.addEventListener('pointerdown', function (e) { startDrag(e, j); });
          return b;
        });
        var trayEl = el('div', { class: 'br-tray' }, slots);
        var turnBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: rotate }, 'סובבו ↻');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטלו');
        var stuckBtn = el('button', { class: 'btn btn-primary', type: 'button', hidden: true, onclick: giveUp }, round >= ROUNDS ? 'לסיכום' : 'ללוח הבא');
        var acts = el('div', { class: 'g-actions br-acts' }, [turnBtn, stuckBtn, leftEl, undoBtn]);
        root.appendChild(goalRow); root.appendChild(board); root.appendChild(trayEl); root.appendChild(acts);
        fill();
        ctx.setStatus(goals.length > 1 ? 'מלאו שורות לפי המטרות שלמעלה' : 'המטרה: ' + goalText(goals[0], sp.free));
        draw();
        function fitBoard() { // a two-line goal (or two rows of goals): the board gives up that room, so the tray stays on screen
          if (!board.isConnected) return;
          board.style.width = ''; board.style.minWidth = ''; // measured again from the full size (the screen may have changed)
          if (window.innerWidth >= 900) return; // a computer: the board stands beside the goals
          var over = document.documentElement.scrollHeight - window.innerHeight;
          if (over > 0) { board.style.minWidth = '0'; board.style.width = Math.max(220, Math.floor(board.getBoundingClientRect().width - over - 2)) + 'px'; }
        }
        setTimeout(fitBoard, 0); setTimeout(fitBoard, 300);
        ctx.onScreenChange(board, fitBoard, 'br-board');

        function swatch(c, s) { return el('span', { class: 'sw br-' + c }, s); }
        function example(t) {
          // a line of blocks: one symbol in different colours (or one colour with different symbols), so it shows
          // what has to match and what may differ
          var line = function (j) {
            return el('span', { class: 'br-ex-line' }, (goals.length > 1 ? [0, 1] : [0, 1, 2]).map(function (k) { // shorter when chips share a row
              if (!sp.free) return el('span', { class: 'br-' + colors[j] }, syms[j]); // each colour has its own symbol
              return t === 'color' ? el('span', { class: 'br-' + colors[j] }, syms[(j + k) % syms.length])
                : el('span', { class: 'br-' + colors[(j + k) % colors.length] }, syms[j]);
            }));
          };
          return el('span', { class: 'br-ex', 'aria-hidden': 'true' }, [line(0), line(1)]);
        }
        function draw() {
          goalRow.innerHTML = '';
          goals.forEach(function (g) {
            var kids = [];
            if (g.t === 'both') kids.push(swatch(g.c, g.s));
            // several lines of one colour / symbol: a small example of two lines that differ, so it is clear
            // that every line may have its own colour (or symbol)
            if (g.t === 'color' || g.t === 'symbol') kids.push(example(g.t));
            // with two or three goals the chips need the short words to share one line
            kids.push(el('span', null, goals.length > 1 ? goalShort(g) : g.t === 'color' ? 'שורה באותו צבע' : g.t === 'symbol' ? 'שורה עם אותו סימן'
              : goalText({ t: g.t, n: 1, c: g.c, s: g.s })));
            // a goal of several lines shows how many are done; a goal of one line just gets a ✓
            if (g.n > 1 || g.got >= g.n) kids.push(el('b', null, g.got >= g.n ? '✓' : g.got + '/' + g.n));
            goalRow.appendChild(el('div', { class: 'br-goal' + (g.got >= g.n ? ' is-met' : '') }, kids));
          });
          var ghostCells = {}, ghostOk = ghost && fits(tray[sel], ghost.r, ghost.c);
          if (ghost && sel >= 0) tray[sel].cells.forEach(function (x) {
            var r = ghost.r + x[0], c = ghost.c + x[1];
            if (r < n && c < n) ghostCells[r * n + c] = true;
          });
          cellEls.forEach(function (b, k) {
            var v = grid[k], g = ghostCells[k];
            b.className = 'br-cell' + (v ? ' is-block br-' + v.c : g ? ' br-' + tray[sel].c : '') + (g ? ' is-ghost' : '') + (g && !ghostOk && !v ? ' is-ghost-bad' : '');
            b.textContent = v ? v.s : g ? tray[sel].s : '';
            b.disabled = done;
          });
          slots.forEach(function (b, j) {
            b.innerHTML = '';
            b.classList.toggle('is-sel', j === sel && !done);
            b.classList.toggle('is-stuck', stuck);
            b.disabled = done || stuck || !tray[j];
            if (!tray[j]) return;
            var d = dims(tray[j].cells), on = {};
            tray[j].cells.forEach(function (x) { on[x[0] + ',' + x[1]] = true; });
            var mini = el('div', { class: 'br-mini', style: { gridTemplateColumns: 'repeat(' + d.w + ',auto)' } });
            for (var r = 0; r < d.h; r++) for (var c = 0; c < d.w; c++) {
              mini.appendChild(on[r + ',' + c] ? el('span', { class: 'br-' + tray[j].c }, tray[j].s) : el('span', { class: 'e' }));
            }
            b.appendChild(mini);
            b.setAttribute('aria-label', 'חלק ' + CNAME[tray[j].c] + ' של ' + tray[j].cells.length + ' משבצות');
          });
          leftEl.textContent = 'הנחתם ' + used + ' חלקים';
          leftEl.setAttribute('aria-live', 'polite');
          turnBtn.disabled = done || sel < 0;
          turnBtn.hidden = stuck; stuckBtn.hidden = !stuck;
          undoBtn.disabled = done || !history.length;
        }

        function pickSlot(j) {
          if (done || !tray[j]) return;
          ctx.sound('tap');
          sel = sel === j ? -1 : j;
          ghost = null;
          ctx.setStatus(sel < 0 ? 'בחרו חלק למטה' : 'לחצו על הלוח במקום שבו תרצו להניח את החלק');
          draw();
        }
        function rotate() {
          if (done || sel < 0) return;
          ctx.sound('tap');
          tray[sel] = { cells: turn(tray[sel].cells), c: tray[sel].c, s: tray[sel].s };
          if (ghost) aim(ghost.at);
          draw();
        }
        // the shadow of the block, around the square that was tapped and always inside the board
        function aim(k) {
          if (sel < 0) return;
          var d = dims(tray[sel].cells), r = Math.floor(k / n), c = k % n;
          ghost = { at: k, r: Math.max(0, Math.min(n - d.h, r - Math.floor((d.h - 1) / 2))), c: Math.max(0, Math.min(n - d.w, c - Math.floor((d.w - 1) / 2))) };
          draw();
        }
        root.__tutSay = function () { // why: what each tap does
          if (done || used >= 1) return null;
          if (sel < 0) return 'קודם בוחרים חלק מהמגש למטה. לחצו על החלק המסומן.';
          if (ghost && fits(tray[sel], ghost.r, ghost.c)) return 'הצל מראה איפה החלק ינחת, והוא נכנס שם. לחצו שוב על המסומנת כדי להניח אותו.';
          return 'עכשיו בוחרים איפה לשים אותו: לחצו על המשבצת המסומנת, ויופיע צל של החלק.';
        };
        root.__tutNext = function () { // "לימוד הכללים": one block: pick it, aim, put it down
          if (done || used >= 1) return null;
          if (sel < 0) { for (var j0 = 0; j0 < tray.length; j0++) if (tray[j0]) return trayEl.children[j0]; return null; }
          if (ghost && fits(tray[sel], ghost.r, ghost.c)) { var x0 = tray[sel].cells[0]; return cellEls[(ghost.r + x0[0]) * n + ghost.c + x0[1]]; }
          for (var k0 = 0; k0 < n * n; k0++) if (fits(tray[sel], Math.floor(k0 / n), k0 % n)) return cellEls[k0];
          return null;
        };
        function tapCell(k) {
          if (done) return;
          if (sel < 0) { ctx.setStatus('קודם בחרו חלק למטה'); return; }
          var inGhost = ghost && tray[sel].cells.some(function (x) { return (ghost.r + x[0]) * n + ghost.c + x[1] === k; });
          if (inGhost && fits(tray[sel], ghost.r, ghost.c)) { place(); return; }
          ctx.sound('tap');
          aim(k);
          ctx.setStatus(fits(tray[sel], ghost.r, ghost.c) ? 'לחצו שוב על הצל כדי להניח כאן' : 'החלק לא נכנס כאן. נסו מקום אחר, או סובבו אותו');
        }

        function place() {
          var b = tray[sel];
          history.push({ grid: grid.slice(), tray: tray.slice(), used: used, got: goals.map(function (g) { return g.got; }) });
          b.cells.forEach(function (x) { grid[(ghost.r + x[0]) * n + ghost.c + x[1]] = { c: b.c, s: b.s }; });
          tray[sel] = null; used++;
          sel = -1; ghost = null;
          ctx.sound('tap');
          // full rows and columns
          var lines = [];
          for (var r = 0; r < n; r++) {
            var row = []; for (var c = 0; c < n; c++) row.push(r * n + c);
            if (row.every(function (k) { return grid[k]; })) lines.push(row);
          }
          for (var c2 = 0; c2 < n; c2++) {
            var col = []; for (var r2 = 0; r2 < n; r2++) col.push(r2 * n + c2);
            if (col.every(function (k) { return grid[k]; })) lines.push(col);
          }
          var msgs = [];
          lines.forEach(function (ln) {
            var kind = lineKind(ln.map(function (k) { return grid[k]; }));
            // the most demanding goal still open that this line meets
            var order = ['both', 'color', 'symbol', 'any'], hit = null;
            order.forEach(function (t) {
              if (hit) return;
              goals.forEach(function (g) { if (!hit && g.t === t && g.got < g.n && meets(t, kind, g)) hit = g; });
            });
            if (hit) { hit.got++; msgs.push('נספרה: ' + goalText({ t: hit.t, n: 1, c: hit.c, s: hit.s }) + ' ✓'); }
            else if (goals.some(function (g) { return g.got < g.n; })) msgs.push(whyNot(kind));
            ln.hit = !!hit;
          });
          var won = goals.every(function (g) { return g.got >= g.n; });
          if (lines.length) {
            done = true; // a short pause while the full lines flash
            draw();
            lines.forEach(function (ln) { ln.forEach(function (k) { cellEls[k].classList.add('is-clear'); if (ln.hit) cellEls[k].classList.add('is-count'); }); });
            ctx.sound(lines.some(function (ln) { return ln.hit; }) ? 'good' : 'tap');
            ctx.setStatus(msgs.join(' · ') || 'השורה נמחקה');
            ctx.wait(900).then(function () {
              lines.forEach(function (ln) { ln.forEach(function (k) { grid[k] = null; }); });
              done = false;
              after(won);
            });
          } else {
            ctx.setStatus('בחרו את החלק הבא');
            after(won);
          }
        }
        function whyNot(kind) {
          var open = goals.filter(function (g) { return g.got < g.n && g.t !== 'any'; })[0];
          if (!open) return 'השורה נמחקה';
          if (open.t === 'color') return 'השורה התמלאה, אבל לא בצבע אחד, אז היא לא נספרת';
          if (open.t === 'symbol') return 'השורה התמלאה, אבל לא עם סימן אחד, אז היא לא נספרת';
          return 'השורה התמלאה, אבל לא כולה ' + open.s + ' ' + CNAME[open.c] + ', אז היא לא נספרת';
        }
        function after(won) {
          if (won) { finishBoard(); return; }
          fill();
          // blocked: no block fits anywhere. Say so plainly, and let the player undo or go on
          if (!tray.some(function (b) { return fitsAnywhere(b); })) {
            stuck = true; ctx.sound('bad');
            ctx.setStatus('הלוח נחסם: אין מקום לאף חלק'); // the red blocks show it; "בטלו" tries another way
          }
          draw();
        }
        function giveUp() {
          if (done || !stuck) return;
          done = true; draw();
          ctx.feedback(false, 'הלוח נחסם').then(nextRound);
        }
        function undo() {
          if (done || !history.length) return;
          ctx.sound('tap');
          var h = history.pop();
          grid = h.grid; tray = h.tray; used = h.used; stuck = false;
          goals.forEach(function (g, j) { g.got = h.got[j]; });
          sel = -1; ghost = null;
          ctx.setStatus('הצעד האחרון בוטל');
          draw();
        }

        // drag a block from the tray onto the board
        var dragging = false, justDragged = false;
        function startDrag(e, j) {
          if (done || !tray[j] || e.button > 0) return;
          var x0 = e.clientX, y0 = e.clientY, fly = null;
          function move(ev) {
            if (!fly) {
              if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 12) return;
              sel = j; dragging = true; draw();
              fly = slots[j].querySelector('.br-mini').cloneNode(true);
              fly.classList.add('br-drag');
              document.body.appendChild(fly);
            }
            ev.preventDefault();
            fly.style.left = (ev.clientX - fly.offsetWidth / 2) + 'px';
            fly.style.top = (ev.clientY - fly.offsetHeight - 30) + 'px';
            // the board square under the block (a little above the finger, so the finger does not hide it)
            var under = document.elementFromPoint(ev.clientX, ev.clientY - 30);
            var k = cellEls.indexOf(under);
            if (k >= 0 && (!ghost || ghost.at !== k)) aim(k);
          }
          function up() {
            document.removeEventListener('pointermove', move);
            document.removeEventListener('pointerup', up);
            document.removeEventListener('pointercancel', up);
            dragCleanup = null;
            if (!fly) return;
            fly.remove(); dragging = false;
            justDragged = true; ctx.wait(350).then(function () { justDragged = false; });
            if (ghost && sel >= 0 && fits(tray[sel], ghost.r, ghost.c)) place();
            else { ghost = null; draw(); ctx.setStatus('החלק לא נכנס שם. נסו שוב'); }
          }
          document.addEventListener('pointermove', move, { passive: false });
          document.addEventListener('pointerup', up);
          document.addEventListener('pointercancel', up);
          dragCleanup = function () { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); if (fly) fly.remove(); };
        }

        function finishBoard() { // the goal is reached
          done = true; sel = -1; ghost = null;
          draw();
          good++;
          ctx.setStatus('כל הכבוד! השגתם את המטרה, עם ' + used + ' חלקים');
          ctx.feedback(true, 'השגתם את המטרה!').then(function () { ctx.wait(ctx.SOLVED_MS).then(nextRound); });
        }
      }

      nextRound();
      return function cleanup() { if (dragCleanup) dragCleanup(); root.classList.remove('br-wide'); document.body.classList.remove('br-playing'); };
    }
  });
})();
