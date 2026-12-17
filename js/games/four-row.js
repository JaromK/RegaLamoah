/* ארבע בשורה — drop discs into a stand of 7 columns, against the computer. Whoever first has four of their discs in a
   line (across, up, or slanted) wins. The computer looks further ahead as the level grows. Planning. Untimed. */
(function () {
  'use strict';

  var C = 7, R = 6, ME = 1, CPU = 2;
  var ORDER = [3, 2, 4, 1, 5, 0, 6]; // the middle first: better moves are tried first

  // every line of four: [start index, step], cells are r * C + c with row 0 at the bottom
  var LINES = [];
  (function () {
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) {
        var r3 = r + 3 * d[0], c3 = c + 3 * d[1];
        if (r3 < 0 || r3 >= R || c3 < 0 || c3 >= C) return;
        LINES.push({ cells: [0, 1, 2, 3].map(function (k) { return (r + k * d[0]) * C + (c + k * d[1]); }), d: d });
      });
    }
  })();

  function height(g, c) { for (var r = 0; r < R; r++) if (!g[r * C + c]) return r; return R; }
  function legal(g) { return ORDER.filter(function (c) { return height(g, c) < R; }); }
  function drop(g, c, who) { var r = height(g, c); if (r >= R) return -1; g[r * C + c] = who; return r * C + c; }
  // the line of four through cell i of "who", or null
  function winLine(g, i, who) {
    for (var k = 0; k < LINES.length; k++) {
      var L = LINES[k];
      if (L.cells.indexOf(i) !== -1 && L.cells.every(function (x) { return g[x] === who; })) return L;
    }
    return null;
  }
  function score(g, who) {
    var other = 3 - who, s = 0;
    for (var r = 0; r < R; r++) { if (g[r * C + 3] === who) s += 3; else if (g[r * C + 3] === other) s -= 3; }
    for (var k = 0; k < LINES.length; k++) {
      var m = 0, o = 0, cells = LINES[k].cells;
      for (var j = 0; j < 4; j++) { var v = g[cells[j]]; if (v === who) m++; else if (v === other) o++; }
      if (o === 0) s += m === 3 ? 6 : m === 2 ? 2 : 0;
      else if (m === 0) s -= o === 3 ? 7 : o === 2 ? 2 : 0;
    }
    return s;
  }
  // the best column for "who", looking "depth" moves ahead (alpha-beta)
  function search(g, who, depth, a, b) {
    var ms = legal(g);
    if (!ms.length) return { v: 0 };
    var best = { v: -1e9, m: ms[0] };
    for (var k = 0; k < ms.length; k++) {
      var i = drop(g, ms[k], who), v;
      if (winLine(g, i, who)) v = 100000 + depth;
      else if (depth <= 1) v = score(g, who);
      else v = -search(g, 3 - who, depth - 1, -b, -a).v;
      g[i] = 0;
      if (v > best.v) best = { v: v, m: ms[k] };
      if (v > a) a = v;
      if (a >= b) break;
    }
    return best;
  }
  // a column where "who" wins at once, or -1
  function winningMove(g, who) {
    var ms = legal(g);
    for (var k = 0; k < ms.length; k++) { var i = drop(g, ms[k], who), w = winLine(g, i, who); g[i] = 0; if (w) return ms[k]; }
    return -1;
  }

  /* Level 1–50: how far the computer looks ahead (0 = anywhere), slip = how often it plays a careless move */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    // 51–100: the computer (full strength) opens the game; from 76 two games, both to be won
    if (L > 50) return { depth: 8, slip: 0, cpuFirst: true, games: L > 75 ? 2 : 1 };
    if (L <= 5) return { depth: 0, slip: 1 };
    if (L <= 12) return { depth: 1, slip: 0.45 };
    if (L <= 20) return { depth: 2, slip: 0.3 };
    if (L <= 28) return { depth: 3, slip: 0.18 };
    if (L <= 36) return { depth: 4, slip: 0.1 };
    if (L <= 44) return { depth: 5, slip: 0.05 };
    return { depth: L <= 47 ? 7 : 8, slip: 0 };
  }
  function computerMove(g, sp, rnd) {
    var ms = legal(g);
    if (sp.depth >= 1) { var w = winningMove(g, CPU); if (w >= 0) return w; }
    if (rnd.randInt(0, 99) < sp.slip * 100) {
      // a careless move: anywhere, the middle a little more often
      return rnd.randInt(0, 2) ? rnd.pick(ms) : ms[0];
    }
    return search(g, CPU, sp.depth, -1e9, 1e9).m;
  }

  function dirName(L) { return L.d[0] === 0 ? 'בשורה שוכבת' : L.d[1] === 0 ? 'בטור עומד' : 'באלכסון'; }

  var css = [
    '.fr-board{--cell:min(calc((100vw - 2.6rem) / 7), calc((100svh - 20rem) / 6), 4.6rem);display:grid;grid-template-columns:repeat(7,var(--cell));',
    'gap:0;padding:5px;background:var(--c-blue);border-radius:18px;direction:ltr;box-shadow:0 4px 0 #1d4f91;}',
    '.fr-col{display:flex;flex-direction:column;padding:0;margin:0;border:0;background:transparent;cursor:pointer;border-radius:12px;font:inherit;}',
    '.fr-col:hover:not(:disabled),.fr-col:focus-visible{background:rgba(255,255,255,.18);}',
    '.fr-col:disabled{cursor:default;}',
    '.fr-col.is-tip{background:rgba(255,255,255,.3);box-shadow:inset 0 0 0 5px var(--c-purple);}',
    '.fr-cell{position:relative;width:var(--cell);height:var(--cell);display:grid;place-items:center;}',
    '.fr-cell::before{content:"";width:82%;height:82%;border-radius:50%;background:var(--bg);box-shadow:inset 0 3px 5px rgba(0,0,0,.3);}',
    '.fr-disc{position:absolute;width:82%;height:82%;border-radius:50%;left:9%;top:9%;box-shadow:inset 0 -4px 0 rgba(0,0,0,.22),inset 0 3px 0 rgba(255,255,255,.35);}',
    '.fr-disc.me{background:var(--c-yellow);}.fr-disc.cpu{background:var(--c-red);}',
    '.fr-disc.is-new{animation:fr-fall .32s cubic-bezier(.45,0,.9,.6);}',
    '@keyframes fr-fall{from{transform:translateY(calc(var(--fall) * -1))}to{transform:none}}',
    '.fr-disc.is-last{outline:4px solid #fff;outline-offset:-2px;}',
    '.fr-disc.is-win{outline:5px solid var(--c-green);outline-offset:1px;animation:fr-pulse 1s ease-in-out infinite;}',
    '.fr-disc.is-tip{outline:5px solid #1d4ed8;outline-offset:1px;}',
    '@keyframes fr-pulse{50%{transform:scale(.86)}}',
    '@media (prefers-reduced-motion: reduce){.fr-disc.is-new,.fr-disc.is-win{animation:none;}}',
    '.fr-who{display:flex;gap:1.2rem;justify-content:center;font-weight:800;font-size:1.05rem;margin:0;}',
    '.fr-who span{display:inline-flex;align-items:center;gap:.35rem;}',
    '.fr-who i{width:1.3rem;height:1.3rem;border-radius:50%;display:inline-block;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2);}',
    '.fr-who i.me{background:var(--c-yellow);}.fr-who i.cpu{background:var(--c-red);}',
    '.fr-acts{gap:.4rem;}'
  ].join('');

  BrainGames.register({
    id: 'four-row',
    name: 'ארבע בשורה',
    skill: 'fun',
    isNew: true,
    maxLevel: 100,
    tagline: 'מפילים דיסקיות ומחברים ארבע, מול המחשב',
    benefit: 'תכנון, חשיבה קדימה ושימת לב ליריב',
    instructions: [
      'אתם הצהובים, המחשב האדום. בתורכם לחצו על טור: הדיסקית שלכם נופלת בו עד למטה.',
      'מי שמחבר ראשון ארבע דיסקיות שלו בשורה מנצח: שוכבת, עומדת או באלכסון.',
      'שימו לב גם למחשב: כשיש לו שלוש בשורה עם מקום פנוי, חסמו אותו.',
      'יש "רמז". אין שעון. ככל שהרמה עולה, המחשב חושב יותר צעדים קדימה.'
    ],
    css: css,
    tutorial: {
      level: 1, free: true,
      // cells r * 7 + c, row 0 at the bottom: yours in columns 1–3 of the bottom row, two of the computer's above them
      puzzle: { me: [1, 2, 3], cpu: [8, 9, 12] },
      steps: [
        { say: 'לוחצים על טור, והדיסקית נופלת בו עד למטה. מי שמחבר ארבע בשורה (שוכבת, עומדת או באלכסון) מנצח.', show: '.fr-board' },
        { say: 'לכם (צהוב) יש שלוש בשורה למטה, וליד הן מקום פנוי. לחצו על הטור המסומן: הדיסקית תיפול למטה ותשלים ארבע!',
          tap: function (b) { return b.querySelectorAll('.fr-col')[4]; },
          why: 'ניצחתם, ארבע בשורה! ובמשחק עצמו: כשלמחשב יש שלוש עם מקום פנוי, חוסמים אותו שם.' }
      ]
    },
    _model: { spec: spec, search: search, winningMove: winningMove, winLine: winLine, drop: drop, legal: legal, computerMove: computerMove },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var g = Array.apply(null, { length: R * C }).map(function () { return 0; });
      var T = ctx.tutorial && ctx.tutorial.puzzle;
      if (T) { T.me.forEach(function (i) { g[i] = ME; }); T.cpu.forEach(function (i) { g[i] = CPU; }); }
      var busy = false, over = false, last = -1, fresh = -1, win = null, tips = [], tipCol = -1, hints = 0;

      var cols = [], cells = [];
      for (var c = 0; c < C; c++) (function (c) {
        var col = el('button', { class: 'fr-col', type: 'button', 'aria-label': 'טור ' + (c + 1), onclick: function () { play(c); } });
        for (var r = R - 1; r >= 0; r--) { var ce = el('span', { class: 'fr-cell' }); cells[r * C + c] = ce; col.appendChild(ce); }
        cols.push(col);
      })(c);
      var board = el('div', { class: 'fr-board' }, cols);
      var who = el('p', { class: 'fr-who' }, [el('span', null, [el('i', { class: 'me' }), 'אתם']), el('span', null, [el('i', { class: 'cpu' }), 'המחשב'])]);
      var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
      var acts = el('div', { class: 'g-actions fr-acts' }, [hintBtn]);
      root.appendChild(who);
      root.appendChild(board);
      root.appendChild(acts);
      var GAMES = T ? 1 : sp.games || 1, gameNo = 1, wins = 0;
      if (T) { ctx.setProgress(1, 1); ctx.setStatus('תורכם: לחצו על טור'); draw(); } else reset();

      /* a new game on an empty stand; at the top levels the computer opens */
      function reset() {
        for (var k = 0; k < g.length; k++) g[k] = 0;
        over = false; win = null; last = -1; fresh = -1; tips = []; tipCol = -1;
        ctx.setProgress(gameNo, GAMES);
        if (!sp.cpuFirst) { ctx.setStatus(GAMES > 1 ? 'משחק ' + gameNo + ' מתוך ' + GAMES + '. תורכם: לחצו על טור' : 'תורכם: לחצו על טור'); draw(); return; }
        busy = true; draw();
        ctx.setStatus((GAMES > 1 ? 'משחק ' + gameNo + ' מתוך ' + GAMES + '. ' : '') + 'המחשב מתחיל…');
        setTimeout(function () {
          if (!root.isConnected) return;
          var m = computerMove(g, sp, ctx), j = drop(g, m, CPU);
          last = j; fresh = j; busy = false;
          ctx.sound('tap', 2);
          draw();
          ctx.setStatus('המחשב פתח. תורכם: לחצו על טור');
        }, 900);
      }

      function draw() {
        for (var i = 0; i < R * C; i++) {
          var ce = cells[i], v = g[i];
          ce.innerHTML = '';
          if (!v) continue;
          var d = el('span', { class: 'fr-disc ' + (v === ME ? 'me' : 'cpu') });
          if (i === last) d.classList.add('is-last');
          if (win && win.cells.indexOf(i) !== -1) d.classList.add('is-win');
          if (tips.indexOf(i) !== -1) d.classList.add('is-tip');
          if (i === fresh) { d.classList.add('is-new'); d.style.setProperty('--fall', 'calc(var(--cell) * ' + (R - Math.floor(i / C)) + ')'); }
          ce.appendChild(d);
        }
        fresh = -1; // the fall is shown once
        cols.forEach(function (col, c) {
          col.disabled = over || busy || height(g, c) >= R;
          col.classList.toggle('is-tip', c === tipCol);
        });
        hintBtn.disabled = over || busy;
      }

      function play(c) {
        if (busy || over || height(g, c) >= R) return;
        tips = []; tipCol = -1;
        var i = drop(g, c, ME);
        last = i; fresh = i;
        ctx.sound('tap');
        var w = winLine(g, i, ME);
        if (w) { win = w; draw(); return end(ME); }
        if (!legal(g).length) { draw(); return end(0); }
        busy = true; draw();
        ctx.setStatus('המחשב חושב…');
        setTimeout(function () {
          if (!root.isConnected) return;
          var m = computerMove(g, sp, ctx), j = drop(g, m, CPU);
          last = j; fresh = j; busy = false;
          ctx.sound('tap', 2);
          var w2 = winLine(g, j, CPU);
          if (w2) { win = w2; draw(); return end(CPU); }
          if (!legal(g).length) { draw(); return end(0); }
          draw();
          ctx.setStatus('תורכם: לחצו על טור');
        }, 650);
      }

      function end(who) {
        over = true; draw();
        var result = { correct: wins + (who === ME ? 1 : 0), total: GAMES,
          note: who === ME ? (GAMES > 1 ? 'ניצחתם את המחשב ' + GAMES + ' פעמים ברצף' : 'ניצחתם את המחשב') + (hints ? ' (עם ' + hints + ' רמזים)' : '')
            : who === CPU ? 'הפעם המחשב ניצח' : 'תיקו: הלוח התמלא' };
        if (who === ME && gameNo < GAMES) {
          // the first of two games: on to the next one
          wins++;
          ctx.setStatus('ניצחתם! ארבע ' + dirName(win) + '. עכשיו המשחק הבא');
          return ctx.feedback(true, 'ניצחתם!').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(function () { gameNo++; reset(); });
        }
        if (who === ME) {
          ctx.setStatus('ניצחתם! ארבע ' + dirName(win));
          return ctx.feedback(true, 'ניצחתם!').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(function () { ctx.finish(result); });
        }
        // a loss or a draw: say what happened, and wait
        ctx.setStatus(who === CPU ? 'המחשב חיבר ארבע ' + dirName(win) + ' (מסומן). כשיש לו שלוש עם מקום פנוי, חוסמים אותו שם' : 'תיקו: הלוח התמלא ואף אחד לא חיבר ארבע');
        return ctx.feedback(false, who === CPU ? 'הפעם המחשב ניצח' : 'תיקו').then(function () { return ctx.next('לסיכום', acts); }).then(function () { ctx.finish(result); });
      }

      /* a hint teaches what to look at; it never plays the move */
      /* a hint: the column to play (purple) and why: a win now (blue: your three), a block (blue: the computer's three),
         else the column a look ahead finds best (not one that gives the computer a win above it; two threats at once) */
      function hint() {
        if (busy || over) return;
        hints++;
        function threeOf(col, who2) { // the three discs that win with a disc in this column
          var k = drop(g, col, who2), L = winLine(g, k, who2); g[k] = 0;
          return L ? L.cells.filter(function (x) { return x !== k; }) : [];
        }
        var tap = ' לחצו על הטור המסומן.';
        var mine = winningMove(g, ME);
        if (mine >= 0) { tips = threeOf(mine, ME); tipCol = mine; draw(); ctx.setStatus('רמז: לשלוש הדיסקיות שלכם המסומנות בכחול חסרה רק אחת: דיסקית בטור המסומן משלימה ארבע, ואתם מנצחים.' + tap); return; }
        var his = winningMove(g, CPU);
        if (his >= 0) { tips = threeOf(his, CPU); tipCol = his; draw(); ctx.setStatus('רמז: למחשב יש שלוש (בכחול). אם לא תחסמו, בתור הבא הוא ישלים ארבע בטור המסומן. חסמו אותו שם.' + tap); return; }
        var risky = legal(g).filter(function (col) {
          var k = drop(g, col, ME), bad = height(g, col) < R && (function () { var k2 = drop(g, col, CPU), w = winLine(g, k2, CPU); g[k2] = 0; return !!w; })();
          g[k] = 0; return bad;
        });
        var best = search(g, ME, 6, -1e9, 1e9).m;
        if (risky.indexOf(best) !== -1) { var safe = legal(g).filter(function (c) { return risky.indexOf(c) === -1; }); if (safe.length) best = safe[0]; }
        // two places to win at once after this disc
        var k0 = drop(g, best, ME), wins = legal(g).filter(function (c) { var k1 = drop(g, c, ME), w = winLine(g, k1, ME); g[k1] = 0; return !!w; }).length; g[k0] = 0;
        tips = []; tipCol = best; draw();
        var why = wins >= 2 ? 'אחריה יהיו לכם שני מקומות להשלים ארבע, והמחשב לא יוכל לחסום את שניהם'
          : risky.length ? 'דיסקית ב' + (risky.length === 1 ? 'טור אחר' : 'טורים אחרים') + ' הייתה נותנת למחשב מקום לנצח מעליה, וכאן לא'
          : height(g, 3) < 3 && best === 3 ? 'הטור האמצעי חזק: ממנו אפשר לבנות ארבע לכל הכיוונים'
          : 'כשמסתכלים כמה תורות קדימה, זה המקום הכי טוב לכם עכשיו';
        ctx.setStatus('רמז: שחקו בטור המסומן: ' + why + '.' + tap);
      }

      return function cleanup() { busy = true; };
    }
  });
})();
