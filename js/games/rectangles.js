/* חלוקה למלבנים — divide the board into rectangles. Each rectangle holds exactly one number, and the number says how
   many squares the rectangle has. Every puzzle has exactly one solution. Draw a rectangle by tapping two opposite
   corners (or by dragging from corner to corner). Logic. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = board side, maxA = biggest rectangle */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    // 51–100: bigger rectangles (fewer numbers, more ways to place each), then a 9×9 board
    if (L > 50) return L <= 65 ? { n: 8, maxA: 15, big: 5, rounds: 2 } : L <= 80 ? { n: 8, maxA: 18, big: 6, rounds: 2 } : { n: 9, maxA: L <= 90 ? 18 : 20, big: 6, rounds: 2 };
    if (L <= 5) return { n: 4, maxA: 4, rounds: 3 };
    if (L <= 12) return { n: 5, maxA: 6, rounds: 3 };
    if (L <= 22) return { n: 6, maxA: 8, rounds: 2 };
    if (L <= 34) return { n: 7, maxA: 9, rounds: 2 };
    if (L <= 44) return { n: 8, maxA: 10, rounds: 2 };
    return { n: 8, maxA: 12, rounds: 2 };
  }

  // every rectangle of area a that holds cell i and no other number: { r, c, h, w }
  function candidates(n, clues, i, a) {
    var out = [], r0 = Math.floor(i / n), c0 = i % n;
    for (var h = 1; h <= a; h++) {
      if (a % h) continue;
      var w = a / h;
      if (h > n || w > n) continue;
      for (var r = r0 - h + 1; r <= r0; r++) for (var c = c0 - w + 1; c <= c0; c++) {
        if (r < 0 || c < 0 || r + h > n || c + w > n) continue;
        var ok = true;
        for (var rr = r; rr < r + h && ok; rr++) for (var cc = c; cc < c + w && ok; cc++) {
          var j = rr * n + cc;
          if (j !== i && clues[j]) ok = false;
        }
        if (ok) out.push({ r: r, c: c, h: h, w: w });
      }
    }
    return out;
  }
  function cellsOf(n, q) { var out = []; for (var r = q.r; r < q.r + q.h; r++) for (var c = q.c; c < q.c + q.w; c++) out.push(r * n + c); return out; }

  // the number of ways to divide the board (stops at limit)
  function solve(n, clues, limit) {
    var keys = Object.keys(clues).map(Number), cand = {}, used = [], found = 0, first = null, pick = {};
    keys.forEach(function (i) { cand[i] = candidates(n, clues, i, clues[i]).map(function (q) { return { q: q, cells: cellsOf(n, q) }; }); });
    for (var k = 0; k < n * n; k++) used.push(false);
    (function go(left) {
      if (found >= limit) return;
      if (!left.length) { found++; if (!first) first = JSON.parse(JSON.stringify(pick)); return; }
      // the number with the fewest rectangles that still fit
      var best = -1, bestList = null;
      for (var t = 0; t < left.length; t++) {
        var list = cand[left[t]].filter(function (x) { return x.cells.every(function (j) { return !used[j]; }); });
        if (!bestList || list.length < bestList.length) { best = t; bestList = list; if (!list.length) break; }
      }
      if (!bestList.length) return;
      var key = left[best], rest = left.slice(0, best).concat(left.slice(best + 1));
      for (var m = 0; m < bestList.length && found < limit; m++) {
        var x = bestList[m];
        x.cells.forEach(function (j) { used[j] = true; });
        pick[key] = x.q;
        go(rest);
        x.cells.forEach(function (j) { used[j] = false; });
        delete pick[key];
      }
    })(keys);
    return { count: found, sol: first };
  }

  /* ---------- the hint's logic. used: cells already in a rectangle (that is right) ---------- */
  function domainsOf(P, used, keys) {
    var D = {};
    keys.forEach(function (i) { D[i] = candidates(P.n, P.clues, i, P.clues[i]).filter(function (q) { return cellsOf(P.n, q).every(function (j) { return !used[j]; }); }); });
    return D;
  }
  // { kind:'one', i, q } (only one way left), { kind:'cell', i, q, x } (square x can only be in this one), or a { bad }
  function plainStep(P, used, keys) {
    var D = domainsOf(P, used, keys), N = P.n * P.n;
    for (var t = 0; t < keys.length; t++) if (!D[keys[t]].length) return { bad: { kind: 'room', i: keys[t] } };
    var by = []; for (var x = 0; x < N; x++) by.push([]);
    keys.forEach(function (i) { D[i].forEach(function (q) { cellsOf(P.n, q).forEach(function (j) { by[j].push({ i: i, q: q }); }); }); });
    for (x = 0; x < N; x++) if (!used[x] && !by[x].length) return { bad: { kind: 'cell', x: x } };
    for (t = 0; t < keys.length; t++) if (D[keys[t]].length === 1) return { kind: 'one', i: keys[t], q: D[keys[t]][0] };
    for (x = 0; x < N; x++) if (!used[x] && by[x].length === 1) return { kind: 'cell', i: by[x][0].i, q: by[x][0].q, x: x };
    return null;
  }
  function place(P, used, keys, i, q) {
    var u = Object.assign({}, used); cellsOf(P.n, q).forEach(function (j) { u[j] = true; });
    return { used: u, keys: keys.filter(function (k) { return k !== i; }) };
  }
  function follow(P, used, keys) {
    for (var n = 0; n < 100; n++) {
      if (!keys.length) return { steps: n };
      var st = plainStep(P, used, keys);
      if (!st) return { steps: n };
      if (st.bad) return { bad: st.bad, steps: n };
      var S = place(P, used, keys, st.i, st.q); used = S.used; keys = S.keys;
    }
    return { steps: n };
  }
  function sameQ(a, b) { return a.r === b.r && a.c === b.c && a.h === b.h && a.w === b.w; }
  /* the next hint: a plain step; else a number whose other ways all lead to trouble ('if': alt = the one other way,
     when there is just one) */
  function nextStep(P, used, keys) {
    var st = plainStep(P, used, keys);
    if (st && !st.bad) return st;
    var D = domainsOf(P, used, keys), best = null;
    keys.slice().sort(function (a, b) { return D[a].length - D[b].length; }).forEach(function (i) {
      if (best && best.ways <= D[i].length) return;
      var right = P.sol[i], worst = 0, alt = null, bad = null;
      for (var m = 0; m < D[i].length; m++) {
        var q = D[i][m]; if (sameQ(q, right)) continue;
        var S = place(P, used, keys, i, q), f = follow(P, S.used, S.keys);
        if (!f.bad) return;
        worst = Math.max(worst, f.steps); alt = q; bad = f.bad;
      }
      best = { kind: 'if', i: i, q: right, ways: D[i].length, alt: D[i].length === 2 ? alt : null, bad: bad, steps: worst };
    });
    return best;
  }
  function hintSolves(P, cap) {
    var used = {}, keys = Object.keys(P.clues).map(Number), ifs = 0;
    while (keys.length) {
      var st = nextStep(P, used, keys);
      if (!st || (st.kind === 'if' && ++ifs > cap)) return false;
      var S = place(P, used, keys, st.i, st.q); used = S.used; keys = S.keys;
    }
    return true;
  }

  function makePuzzle(sp, rnd) {
    var n = sp.n;
    for (var tries = 0; tries < 300; tries++) {
      var own = [], rects = [];
      for (var i = 0; i < n * n; i++) own.push(-1);
      var ok = true;
      for (i = 0; i < n * n && ok; i++) {
        if (own[i] >= 0) continue;
        var r0 = Math.floor(i / n), c0 = i % n, opts = [];
        for (var h = 1; h <= n - r0; h++) for (var w = 1; w <= n - c0; w++) {
          var a = h * w;
          if (a < 2 || a > sp.maxA) continue;
          var free = true;
          for (var rr = r0; rr < r0 + h && free; rr++) for (var cc = c0; cc < c0 + w && free; cc++) if (own[rr * n + cc] >= 0) free = false;
          if (free) opts.push({ r: r0, c: c0, h: h, w: w });
        }
        if (!opts.length) { ok = false; break; }
        // bigger rectangles a little more often, so the board is not all twos
        var pool = opts.filter(function (o) { return o.h * o.w >= 3; }).concat(opts);
        if (sp.big) { var bigs = opts.filter(function (o) { return o.h * o.w >= sp.big; }); pool = pool.concat(bigs, bigs, bigs); } // 51–100: mostly big ones
        var q = rnd.pick(pool);
        var id = rects.length;
        rects.push(q);
        cellsOf(n, q).forEach(function (j) { own[j] = id; });
      }
      if (!ok) continue;
      var clues = {};
      rects.forEach(function (q) { var cs = cellsOf(n, q); clues[rnd.pick(cs)] = q.h * q.w; });
      var S = solve(n, clues, 2);
      if (S.count === 1 && hintSolves({ n: n, clues: clues, sol: S.sol }, sp.ifs || 3)) return { n: n, clues: clues, sol: S.sol };
    }
    return null;
  }

  // (no purple: it is the hint's colour; teal instead, mixed with the page so it suits the dark mode too)
  var COLS = ['var(--c-blue-soft)', 'var(--c-green-soft)', 'var(--c-yellow-soft)', 'color-mix(in srgb, #0f8b8d 22%, var(--surface))'];
  var EDGE = ['var(--c-blue)', 'var(--c-green)', '#b98a00', '#0f8b8d'];

  var css = [
    '.rc-wrap{position:relative;flex:none;direction:ltr;}',
    // the line above the board always has room for two lines: what is said while drawing ('סימנתם 6 משבצות...') must not
    // change its height, or the board is sized again and moves under the finger (user: level 54 on a phone)
    'body.is-playing:has(.rc-grid) .play-status{min-height:2.65rem;}',
    '.rc-grid{--n:5;--cell:min(calc((100vw - 2.2rem - 14px) / var(--n)), calc((100svh - 19rem) / var(--n)), 4.4rem);display:grid;',
    'grid-template-columns:repeat(var(--n),var(--cell));gap:0;padding:4px;background:var(--surface);border:3px solid var(--ink-soft);border-radius:12px;touch-action:none;',
    '-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;}',
    '.rc-cell{position:relative;z-index:2;width:var(--cell);height:var(--cell);padding:0;margin:0;border:1px dashed #cbbfae;background:transparent;cursor:pointer;',
    'display:grid;place-items:center;font-family:var(--font-display);font-weight:900;font-size:calc(var(--cell) * .5);line-height:1;color:var(--ink);}',
    '.rc-cell.is-pend{box-shadow:inset 0 0 0 4px var(--c-blue);background:var(--c-blue-soft);}',
    '.rc-cell.is-tip{box-shadow:inset 0 0 0 4px var(--c-purple);border-radius:50%;}',
    '.rc-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;}',
    '.rc-box{position:absolute;z-index:1;border-radius:7px;border:3px solid;pointer-events:none;box-sizing:border-box;}',
    '.rc-box.is-bad{border-style:dashed;border-color:var(--c-red) !important;background:repeating-linear-gradient(45deg,var(--c-red-soft) 0 8px,transparent 8px 14px) !important;}',
    '.rc-box.is-wrong{box-shadow:0 0 0 4px var(--c-red);}',
    /* the hint: the rectangle to draw (purple), the other way in a 'what if' (dashed blue), the squares that decide (blue) */
    '.rc-box.is-hint{border:4px solid var(--c-purple);background:rgba(124,58,237,.13);}',
    '.rc-box.is-alt{border:4px dashed var(--c-blue);background:rgba(37,99,235,.08);}',
    '.rc-cell.is-why{box-shadow:inset 0 0 0 4px var(--c-blue);border-radius:50%;}',
    '.rc-box.is-prev{border-style:dashed;border-color:var(--c-blue);background:rgba(37,99,235,.12);}',
    /* while marking: how many squares so far, big in the middle (green when it is the number inside) */
    '.rc-count{position:absolute;top:-.85rem;left:-.6rem;z-index:2;font-size:1.15rem;font-weight:900;color:#fff;background:var(--c-blue);border:2px solid #fff;',
    'border-radius:999px;min-width:1.9rem;text-align:center;padding:0 .35rem;line-height:1.45;box-shadow:0 1px 4px rgba(0,0,0,.3);}',
    '.rc-count.is-fit{background:var(--good);}',
    '.rc-box .rc-a{position:absolute;bottom:1px;right:4px;font-size:.8rem;font-weight:800;color:var(--ink-soft);}',
    '.rc-done .rc-cell{cursor:default;}',
    '.rc-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.rc-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'rectangles',
    name: 'חלוקה למלבנים',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'חלקו את הלוח למלבנים: בכל מלבן מספר אחד, וזה הגודל שלו',
    benefit: 'הסקת מסקנות, תכנון ותפיסה מרחבית',
    instructions: [
      'חלקו את כל הלוח למלבנים (גם ריבוע הוא מלבן). בכל מלבן יש בדיוק מספר אחד.',
      'המספר אומר מכמה משבצות המלבן בנוי: 4 יכול להיות שורה של 4, טור של 4, או ריבוע 2 על 2.',
      'לציור מלבן: גררו באצבע (או בעכבר) מפינה לפינה, או לחצו על פינה אחת ואחר כך על הפינה שמולה. לחיצה על מלבן מוחקת אותו.',
      'מלבן שלא מתאים מסומן בפסים אדומים. יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // 3×3: a 3 in the top row, a 2 at the bottom left, a 4 in the right middle
      puzzle: { n: 3, clues: { 1: 3, 6: 2, 5: 4 }, sol: { 1: { r: 0, c: 0, h: 1, w: 3 }, 6: { r: 1, c: 0, h: 2, w: 1 }, 5: { r: 1, c: 1, h: 2, w: 2 } } },
      steps: [
        { say: 'מחלקים את הלוח למלבנים. בכל מלבן יש מספר אחד, והוא אומר מכמה משבצות המלבן בנוי.', show: '.rc-grid' },
        { say: 'ה-3 למעלה: מלבן של 3 משבצות. מציירים אותו בשתי לחיצות: לחצו קודם על הפינה המסומנת.', tap: function (b) { return b.querySelectorAll('.rc-cell')[0]; },
          wait: function (b) { return b.querySelectorAll('.rc-cell')[0].classList.contains('is-pend'); } },
        { say: 'ועכשיו על הפינה השנייה, בקצה השני של השורה.', tap: function (b) { return b.querySelectorAll('.rc-cell')[2]; },
          why: 'יפה! מלבן של 3 משבצות, ובו ה-3. אפשר גם לגרור באצבע מפינה לפינה, בתנועה אחת.' },
        { say: 'ה-4: ריבוע של 2 על 2. לחצו על הפינה המסומנת…', tap: function (b) { return b.querySelectorAll('.rc-cell')[4]; },
          wait: function (b) { return b.querySelectorAll('.rc-cell')[4].classList.contains('is-pend'); } },
        { say: '…ועל הפינה שמולה, למטה.', tap: function (b) { return b.querySelectorAll('.rc-cell')[8]; },
          why: 'נכון! נשארו שתי משבצות ל-2.' },
        { say: 'ואחרון: ה-2. לחצו על המשבצת המסומנת…', tap: function (b) { return b.querySelectorAll('.rc-cell')[3]; },
          wait: function (b) { return b.querySelectorAll('.rc-cell')[3].classList.contains('is-pend'); } },
        { say: '…ועל המשבצת עם ה-2.', tap: function (b) { return b.querySelectorAll('.rc-cell')[6]; },
          why: 'כל הכבוד! כל הלוח מחולק, ובכל מלבן מספר אחד בגודל הנכון.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, candidates: candidates, nextStep: nextStep, place: place, hintSolves: hintSolves },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1)); // (was capped at 50: 51–100 never got their boards)
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'חילקתם ' + good + ' מתוך ' + ROUNDS + ' לוחות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 30); // not a riddle played lately
        play(P);
      }

      // dragging comes first in the words: it is the quicker way, and players did not know it was there
      var START = 'גררו מפינה לפינה, או לחצו על שתי פינות של המלבן';
      function play(P) {
        root.innerHTML = '';
        root.__rc = P; // read by the automated tests
        var n = P.n, N = n * n;
        var rects = [], past = [], pend = -1, tip = null, done = false, hints = 0, nextId = 0;
        var cells = [];
        for (var i = 0; i < N; i++) (function (i) {
          cells.push(el('button', { class: 'rc-cell', type: 'button', 'data-i': i, 'aria-label': P.clues[i] ? 'המספר ' + P.clues[i] : 'משבצת' }, P.clues[i] ? String(P.clues[i]) : ''));
        })(i);
        var grid = el('div', { class: 'rc-grid', style: { '--n': n } }, cells);
        var layer = el('div', { 'aria-hidden': 'true' });
        var wrap = el('div', { class: 'rc-wrap' }, [grid, layer]);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions rc-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [acts]));
        ctx.setStatus(START);
        draw();
        // the board as big as the screen allows; the rectangles are drawn again whenever the squares change size
        var cellMax = 'min(calc((100vw - 1.7rem - 14px) / ' + n + '), ' + (n <= 5 ? 6.5 : 6) + 'rem)';
        if (window.ResizeObserver) new ResizeObserver(function () { if (grid.isConnected) draw(); }).observe(grid);
        // (9 × 9, levels 81–100: the squares may be a little smaller, so the board and a two-line hint fit on a phone)
        function fit() { ctx.fitSize(grid, '--cell', cellMax, n >= 9 ? 28 : 34); draw(); }
        setTimeout(fit, 0);

        function rectOf(a, b) {
          var r1 = Math.floor(a / n), c1 = a % n, r2 = Math.floor(b / n), c2 = b % n;
          return { r: Math.min(r1, r2), c: Math.min(c1, c2), h: Math.abs(r1 - r2) + 1, w: Math.abs(c1 - c2) + 1 };
        }
        function owner(i) { for (var k = 0; k < rects.length; k++) if (cellsOf(n, rects[k]).indexOf(i) !== -1) return k; return -1; }
        function valid(q) {
          var cs = cellsOf(n, q).filter(function (j) { return P.clues[j]; });
          return cs.length === 1 && P.clues[cs[0]] === q.h * q.w;
        }
        function box(q, cls, col) {
          var c0 = cells[q.r * n + q.c], c1 = cells[(q.r + q.h - 1) * n + q.c + q.w - 1];
          var L = c0.offsetLeft, T = c0.offsetTop, W = c1.offsetLeft + c1.offsetWidth - L, H = c1.offsetTop + c1.offsetHeight - T;
          var b = el('div', { class: 'rc-box ' + cls, style: { left: (L + 2) + 'px', top: (T + 2) + 'px', width: (W - 4) + 'px', height: (H - 4) + 'px' } });
          if (col != null) { b.style.background = COLS[col % COLS.length]; b.style.borderColor = EDGE[col % EDGE.length]; }
          return b;
        }
        var preview = null;
        function draw() {
          layer.innerHTML = '';
          rects.forEach(function (q) {
            var b = box(q, valid(q) ? '' : 'is-bad', q.id);
            if (tip && tip.rect === q) b.classList.add('is-wrong');
            layer.appendChild(b);
          });
          if (tip && tip.alt) layer.appendChild(box(tip.alt, 'is-alt'));
          if (tip && tip.box) layer.appendChild(box(tip.box, 'is-hint'));
          if (preview) {
            // while marking (user: "tell me how many cells comparing to what I need, as I mark them")
            var pv = box(preview, 'is-prev'), cnt = preview.h * preview.w;
            var nums = cellsOf(n, preview).filter(function (j) { return P.clues[j]; });
            var fit = nums.length === 1 && P.clues[nums[0]] === cnt;
            pv.appendChild(el('span', { class: 'rc-count' + (fit ? ' is-fit' : '') }, String(cnt)));
            layer.appendChild(pv);
            ctx.setStatus('סימנתם ' + (cnt === 1 ? 'משבצת אחת' : cnt + ' משבצות') + (nums.length === 1 ? (fit ? ', בדיוק כמו המספר ' + P.clues[nums[0]] + '. אפשר לשחרר' : ', והמספר בפנים הוא ' + P.clues[nums[0]])
              : nums.length ? ', אבל יש בהן ' + nums.length + ' מספרים (צריך אחד)' : '. עוד אין בהן מספר'));
          }
          cells.forEach(function (b, i) {
            b.classList.toggle('is-pend', i === pend);
            b.classList.toggle('is-why', !!tip && !!tip.why && tip.why.indexOf(i) !== -1);
            b.disabled = done;
          });
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !rects.length;
          hintBtn.disabled = done;
        }
        function snapshot() { past.push(rects.map(function (q) { return { r: q.r, c: q.c, h: q.h, w: q.w, id: q.id }; })); }
        function addRect(q) {
          snapshot();
          var mine = cellsOf(n, q);
          rects = rects.filter(function (o) { return !cellsOf(n, o).some(function (j) { return mine.indexOf(j) !== -1; }); });
          q.id = nextId++;
          rects.push(q);
          tip = null; pend = -1;
          ctx.sound('tap');
          draw();
          var cs = mine.filter(function (j) { return P.clues[j]; });
          if (!cs.length) ctx.setStatus('במלבן הזה אין מספר. בכל מלבן צריך להיות מספר אחד');
          else if (cs.length > 1) ctx.setStatus('במלבן הזה יש ' + cs.length + ' מספרים. בכל מלבן מספר אחד בלבד');
          else if (P.clues[cs[0]] !== q.h * q.w) ctx.setStatus('המלבן בנוי מ-' + q.h * q.w + ' משבצות, אבל המספר בו הוא ' + P.clues[cs[0]]);
          else ctx.setStatus(START);
          check();
        }
        function check() {
          var covered = 0;
          for (var k = 0; k < rects.length; k++) { if (!valid(rects[k])) return; covered += rects[k].h * rects[k].w; }
          if (covered !== N) return;
          done = true; draw();
          grid.classList.add('rc-done');
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('כל הלוח מחולק נכון!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        // a tap: first corner, then the other one; a tap on a rectangle (with no corner chosen) takes it away
        function tap(i) {
          if (done) return;
          if (pend >= 0) { var a = pend; pend = -1; if (a === i) { draw(); ctx.setStatus(START); return; } addRect(rectOf(a, i)); return; }
          var k = owner(i);
          if (k >= 0) {
            snapshot(); rects.splice(k, 1); tip = null; ctx.sound('tap'); draw();
            ctx.setStatus('המלבן נמחק (אפשר "בטל")');
            return;
          }
          pend = i; tip = null; ctx.sound('tap'); draw();
          ctx.setStatus('ועכשיו לחצו על הפינה שמולה');
        }
        // dragging from corner to corner
        var drag = null, dragEnd = 0;
        function cellAt(x, y) { var e = document.elementFromPoint(x, y); e = e && e.closest ? e.closest('.rc-cell') : null; return e && grid.contains(e) ? Number(e.getAttribute('data-i')) : -1; }
        grid.addEventListener('pointerdown', function (e) {
          if (done) return;
          var i = cellAt(e.clientX, e.clientY);
          if (i < 0) return;
          drag = { a: i, b: i }; // (no pointer capture: the tap's click has to reach its square)
        });
        grid.addEventListener('pointermove', function (e) {
          if (!drag) return;
          var i = cellAt(e.clientX, e.clientY);
          if (i < 0 || i === drag.b) return;
          drag.b = i; pend = -1;
          preview = rectOf(drag.a, drag.b); draw();
        });
        function endDrag() {
          if (!drag) return;
          var D = drag; drag = null; preview = null;
          if (D.a !== D.b) { dragEnd = Date.now(); addRect(rectOf(D.a, D.b)); } else draw();
        }
        grid.addEventListener('pointerup', endDrag);
        grid.addEventListener('pointercancel', function () { drag = null; preview = null; draw(); });
        cells.forEach(function (b, i) { b.addEventListener('click', function () { if (Date.now() - dragEnd < 400) return; tap(i); }); });

        function undo() { if (done || !past.length) return; rects = past.pop(); pend = -1; tip = null; ctx.sound('tap'); draw(); }
        function clearAll() { if (done || !rects.length) return; snapshot(); rects = []; pend = -1; tip = null; ctx.sound('tap'); draw(); ctx.setStatus('הלוח נוקה (אפשר "בטל")'); }
        function same(a, b) { return a.r === b.r && a.c === b.c && a.h === b.h && a.w === b.w; }
        /* a hint: a wrong rectangle first (red, and why); else the next rectangle and why (purple: the rectangle, blue:
           its number and the square that decides): a number with only one way left; a square that only one rectangle
           can cover; 'what if' (the other way dashed in blue, when there is just one); only then the rectangle itself */
        function hint() {
          if (done) return;
          hints++; pend = -1;
          for (var k = 0; k < rects.length; k++) {
            var q0 = rects[k];
            if (Object.keys(P.sol).some(function (key) { return same(P.sol[key], q0); })) continue;
            var nums = cellsOf(n, q0).filter(function (j) { return P.clues[j]; }), a0 = q0.h * q0.w;
            tip = { rect: q0 }; draw();
            ctx.setStatus('רמז: ' + (!nums.length ? 'במלבן האדום אין מספר' : nums.length > 1 ? 'במלבן האדום יש ' + nums.length + ' מספרים' :
              P.clues[nums[0]] !== a0 ? 'המלבן האדום בנוי מ-' + a0 + ' משבצות, אבל המספר בו הוא ' + P.clues[nums[0]] : 'המלבן האדום בגודל הנכון, אבל לא במקום הנכון') +
              '. לחצו עליו כדי למחוק אותו');
            return;
          }
          var used = {};
          rects.forEach(function (q) { cellsOf(n, q).forEach(function (j) { used[j] = true; }); });
          var keys = Object.keys(P.clues).map(Number).filter(function (i) { return owner(i) < 0; });
          if (!keys.length) return;
          var st = nextStep(P, used, keys), DRAW = 'גררו מפינה לפינה שלו';
          if (!st) {
            var i0 = keys[0]; tip = { box: P.sol[i0], why: [] }; draw();
            ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: המלבן של ה-' + P.clues[i0] + ' הוא הסגול. ' + DRAW);
            return;
          }
          var nm = 'ה-' + P.clues[st.i], toNm = 'ל-' + P.clues[st.i], text, why = [st.i];
          if (st.kind === 'one') text = toNm + ' הכחול נשאר רק מלבן אחד: הסגול (כל מלבן אחר של ' + P.clues[st.i] + ' משבצות סביבו יוצא מהלוח או עובר על מספר או על מלבן אחר). ' + DRAW + '.';
          else if (st.kind === 'cell') { why.push(st.x); text = 'את המשבצת הכחולה הריקה יכול לכסות רק מלבן אחד: של ' + nm + ' הכחול, במקום הסגול. ' + DRAW + '.'; }
          else {
            var b = st.bad, badTxt = b.kind === 'cell' ? 'המשבצת הכחולה הריקה תישאר בלי מלבן' : 'ל-' + P.clues[b.i] + ' הכחול לא יישאר מקום';
            why.push(b.kind === 'cell' ? b.x : b.i);
            if (st.alt) text = 'נסו לחשוב: ' + toNm + ' הכחול יש רק שתי דרכים. אם הוא יהיה במלבן המקווקו, ' + (st.steps ? 'אחרי מה שזה מכריח, ' : '') + badTxt + '. אז המלבן שלו הוא הסגול: ' + DRAW + '.';
            else text = 'נסו לחשוב: ' + toNm + ' הכחול יש ' + st.ways + ' דרכים. בכל אחת מהן חוץ מהסגולה, משבצת תישאר בלי מלבן או שלמספר אחר לא יישאר מקום. אז המלבן שלו הוא הסגול: ' + DRAW + '.';
          }
          tip = { box: st.q, alt: st.alt, why: why }; draw();
          ctx.setStatus('רמז: ' + text);
          setTimeout(fit, 0);
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
