/* צפרדעים וארנבים — the classic "toads and frogs" sliding riddle, in stages (logic, planning). Untimed.
   🐸 frogs face one way and 🐇 rabbits the other; each moves only forward: a step into an empty stone next to it,
   or a jump over one animal into an empty stone. The goal: they swap sides. Later: two empty stones, a square pond
   (frogs go right or down, rabbits left or up) and a cross-shaped pond. The fewest moves is found by a full search
   (BFS) and always shown. A move after which the swap can no longer be finished is explained and taken back.
   User picked it 2026-12-10 (from my list of riddles that grow in stages). */
(function () {
  'use strict';

  /* ---------- boards ---------- */
  /* A board: cells [{x,y}], A = frog cells, B = rabbit cells, dirA / dirB = the forward steps [dx,dy].
     line(a, b, holes): a frogs, then `holes` empty stones, then b rabbits. */
  function line(a, b, holes) {
    var cells = [], A = [], B = [], n = a + b + holes;
    for (var i = 0; i < n; i++) { cells.push({ x: i, y: 0 }); if (i < a) A.push(i); else if (i >= a + holes) B.push(i); }
    return { kind: 'line', cells: cells, A: A, B: B, dirA: [[1, 0]], dirB: [[-1, 0]], w: n, h: 1 };
  }
  /* a k×k square pond, the middle empty: frogs fill the top-left half, rabbits the bottom-right half */
  function square(k) {
    var cells = [], A = [], B = [], mid = (k * k - 1) / 2;
    for (var y = 0; y < k; y++) for (var x = 0; x < k; x++) {
      var i = cells.length; cells.push({ x: x, y: y });
      if (i < mid) A.push(i); else if (i > mid) B.push(i);
    }
    return { kind: 'square', cells: cells, A: A, B: B, dirA: [[1, 0], [0, 1]], dirB: [[-1, 0], [0, -1]], w: k, h: k };
  }
  /* a cross: a row and a column of length 2r+1 sharing the empty middle; frogs on the left and top arms */
  function cross(r) {
    var cells = [], A = [], B = [], n = 2 * r + 1;
    for (var i = 0; i < n; i++) cells.push({ x: i, y: r });
    for (i = 0; i < n; i++) if (i !== r) cells.push({ x: r, y: i });
    cells.forEach(function (c, k) {
      if (c.x === r && c.y === r) return;
      if (c.x < r || c.y < r) A.push(k); else B.push(k);
    });
    return { kind: 'cross', cells: cells, A: A, B: B, dirA: [[1, 0], [0, 1]], dirB: [[-1, 0], [0, -1]], w: n, h: n };
  }
  function prep(bd) {
    var at = {};
    bd.cells.forEach(function (c, i) { at[c.x + ',' + c.y] = i; });
    bd.at = function (x, y) { var k = x + ',' + y; return k in at ? at[k] : -1; };
    var s = bd.cells.map(function () { return '.'; });
    bd.A.forEach(function (i) { s[i] = 'A'; });
    bd.B.forEach(function (i) { s[i] = 'B'; });
    bd.start = s.join('');
    // the goal: the start turned half a turn round the middle (so frogs and rabbits change sides)
    var g = bd.cells.map(function (c) { return s[bd.at(bd.w - 1 - c.x, bd.h - 1 - c.y)]; });
    bd.goal = g.join('');
    return bd;
  }

  /* every move from state s: {from, to, jump} */
  function moves(bd, s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === '.') continue;
      var c = bd.cells[i];
      (ch === 'A' ? bd.dirA : bd.dirB).forEach(function (d) {
        var j = bd.at(c.x + d[0], c.y + d[1]);
        if (j < 0) return;
        if (s[j] === '.') { out.push({ from: i, to: j, jump: false }); return; }
        var k = bd.at(c.x + 2 * d[0], c.y + 2 * d[1]);
        if (k >= 0 && s[k] === '.') out.push({ from: i, to: k, jump: true, over: j });
      });
    }
    return out;
  }
  function apply(s, m) { var a = s.split(''); a[m.to] = a[m.from]; a[m.from] = '.'; return a.join(''); }

  /* Fewest moves from s to the goal (BFS), with the first move of one shortest way; null if the goal cannot be
     reached. Positions that can no longer reach the goal are remembered (dead). */
  function solve(bd, s) {
    if (s === bd.goal) return { d: 0, first: null };
    var prev = {}, q = [s], head = 0;
    prev[s] = null;
    while (head < q.length) {
      var cur = q[head++], ms = moves(bd, cur);
      for (var i = 0; i < ms.length; i++) {
        var nx = apply(cur, ms[i]);
        if (nx in prev) continue;
        prev[nx] = { p: cur, m: ms[i] };
        if (nx === bd.goal) {
          var d = 0, k = nx, first = null;
          while (prev[k]) { first = prev[k].m; k = prev[k].p; d++; }
          return { d: d, first: first, seen: q.length };
        }
        q.push(nx);
      }
    }
    return null;
  }

  /* ---------- levels ---------- */
  /* b: a board ['line', frogs, rabbits, empty stones] / ['square', k] / ['cross', arm] (or a list to pick from).
     With one empty stone in a line every finished way has the same length; with more stones (and in the
     square and the cross) there are longer ways too, and "אפשר ב-" really counts. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    var s;
    if (L <= 3) s = { b: ['line', 1, 1, 1] };
    else if (L <= 6) s = { b: [['line', 1, 2, 1], ['line', 2, 1, 1]] };
    else if (L <= 10) s = { b: ['line', 2, 2, 1] };
    else if (L <= 15) s = { b: [['line', 2, 3, 1], ['line', 3, 2, 1]] };
    else if (L <= 22) s = { b: ['line', 3, 3, 1] };
    else if (L <= 28) s = { b: [['line', 3, 4, 1], ['line', 4, 3, 1]] };
    else if (L <= 34) s = { b: ['square', 3] };
    else if (L <= 40) s = { b: ['line', 4, 4, 1] };
    else if (L <= 46) s = { b: ['cross', 2] };
    else if (L <= 50) s = { b: [['line', 2, 2, 2], ['line', 2, 3, 2]] };
    // 51–100: new boards, not only longer ones
    else if (L <= 58) s = { b: [['line', 3, 3, 2], ['line', 3, 4, 2]] };
    else if (L <= 66) s = { b: ['cross', 3] };
    else if (L <= 74) s = { b: ['line', 3, 3, 3] };
    else if (L <= 84) s = { b: ['line', 4, 4, 2] };
    else if (L <= 92) s = { b: [['line', 5, 5, 1], ['line', 4, 5, 2]] };
    else s = { mix: [['line', 4, 4, 1], ['square', 3], ['cross', 3], ['line', 4, 4, 2], ['line', 3, 3, 3]] };
    s.rounds = L <= 15 ? 2 : 1;
    s.slack = L <= 50 ? 2 : 0;
    return s;
  }
  function makeBoard(b) {
    return prep(b[0] === 'line' ? line(b[1], b[2], b[3]) : b[0] === 'square' ? square(b[1]) : cross(b[1]));
  }
  function makePuzzle(sp, rnd, round) {
    var b = sp.mix ? sp.mix[(round || 0) % sp.mix.length] : Array.isArray(sp.b[0]) ? rnd.pick(sp.b) : sp.b;
    var bd = makeBoard(b), r = solve(bd, bd.start);
    if (!r) return null;
    bd.opt = r.d;
    return bd;
  }

  var MODEL = { spec: spec, makePuzzle: makePuzzle, makeBoard: makeBoard, solve: solve, moves: moves, apply: apply };

  // [name, plural, emoji, feminine]: צפרדע is feminine (יכולה, קופצת), ארנב masculine
  var NAME = { A: ['הצפרדע', 'הצפרדעים', '🐸', true], B: ['הארנב', 'הארנבים', '🐇', false] };
  function g(ch, f, m) { return NAME[ch][3] ? f : m; }
  var css = [
    '.fr-wrap{display:flex;flex-direction:column;align-items:center;gap:.5rem;width:100%;--st:3.6rem;}',
    '.fr-rule{width:100%;max-width:30rem;margin:0;padding:.35rem .6rem;border-radius:var(--radius-sm);background:var(--surface-2);border:2px solid var(--line);',
    'font-weight:700;font-size:1.02rem;line-height:1.4;text-align:center;}',
    '.fr-count{font-weight:700;color:var(--ink-soft);font-size:1.05rem;text-align:center;}',
    '.fr-count b{color:var(--ink);}',
    '.fr-pond{position:relative;display:grid;gap:.3rem;padding:.5rem;border-radius:var(--radius);background:var(--c-blue-soft);direction:ltr;',
    'grid-template-columns:repeat(var(--cols),var(--st));grid-auto-rows:var(--st);}',
    '.fr-ribbon{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}',
    '.fr-ribbon polyline{fill:none;stroke:#7fb2e0;stroke-width:calc(var(--st) * .45);stroke-linecap:round;stroke-linejoin:round;}',
    '.fr-pond.is-snake{row-gap:1.2rem;}',
    '.fr-cell{position:relative;z-index:1;width:var(--st);height:var(--st);border-radius:50%;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;',
    'background:radial-gradient(circle at 40% 35%,#d9f2c6,#9fd38a 60%,#6fae5a);border:3px solid #4f8a3c;}',
    '.fr-cell.is-empty{background:radial-gradient(circle at 40% 35%,#eef7e6,#c9e6b8);border-style:dashed;}',
    '.fr-e{font-size:calc(var(--st) * .56);line-height:1;}',
    /* a line: tall oval stones, so a long line stays easy to tap on a phone */
    '.fr-pond.is-line{grid-auto-rows:min(calc(var(--st) * 1.9), 6rem);padding:.6rem .4rem;}',
    '.fr-pond.is-line .fr-cell{height:100%;border-radius:45%/30%;}',
    '.fr-pond.is-line .fr-e{font-size:min(calc(var(--st) * .78), 2.8rem);}',
    '.fr-dir{position:absolute;bottom:-.3rem;font-size:.85rem;font-weight:900;line-height:1;padding:.05rem .25rem;border-radius:999px;color:#fff;}',
    '.fr-cell.is-a .fr-dir{background:var(--c-green);}',
    '.fr-cell.is-b .fr-dir{background:var(--c-purple);}',
    '.fr-cell.is-a{box-shadow:inset 0 0 0 3px var(--c-green);}',
    '.fr-cell.is-b{box-shadow:inset 0 0 0 3px var(--c-purple);}',
    '.fr-cell.is-sel{outline:5px solid var(--sun);outline-offset:1px;}',
    '.fr-cell.is-target{outline:4px dashed var(--c-blue);outline-offset:1px;}',
    '.fr-cell.is-tip{outline:5px solid var(--c-purple);outline-offset:2px;}',
    '.fr-cell.is-bad{outline:5px solid var(--c-red);outline-offset:2px;}',
    '.fr-acts{display:flex;gap:.4rem;justify-content:center;width:100%;max-width:30rem;}',
    '.fr-acts .btn{min-height:3rem;padding-inline:.7rem;font-size:1.05rem;flex:1 1 0;white-space:nowrap;min-width:0;}',
    '.fr-wait{display:flex;justify-content:center;width:100%;}',
    '@media (max-width:899px){.fr-rule{order:-2;}.fr-count{order:-1;}}'
  ].join('');

  BrainGames.register({
    id: 'frogs-swap',
    name: 'צפרדעים וארנבים',
    skill: 'executive',
    isNew: true,
    maxLevel: 100,
    tagline: 'הצפרדעים והארנבים מחליפים צד',
    benefit: 'תכנון כמה צעדים קדימה',
    instructions: [
      '🐸 הצפרדעים ו-🐇 הארנבים צריכים להחליף צד. כל אחד הולך רק קדימה, לכיוון החץ שלו.',
      'צעד: לאבן ריקה שממש לפניו. קפיצה: מעל חיה אחת (מכל סוג) לאבן ריקה שאחריה. לחצו על החיה כדי להזיז אותה.',
      'אם שתי חיות חוסמות זו את זו, אי אפשר להמשיך: הצעד מוסבר ומתבטל. כתוב בכמה צעדים אפשר.',
      'בהמשך: שתי אבנים ריקות, בריכה מרובעת (צפרדעים ימינה או למטה, ארנבים שמאלה או למעלה) ובריכה בצורת פלוס. אין שעון.'
    ],
    css: css,
    _model: MODEL,
    tutorial: BrainGames.followTutorial('🐸 הצפרדע ו-🐇 הארנב צריכים להחליף צד. כל אחד הולך רק קדימה, לכיוון החץ: צעד לאבן ריקה, או קפיצה מעל חיה אחת.',
      'לחצו על המסומן.', 'מצוין! בשלבים הבאים יש יותר חיות. הטריק: לא להעמיד שתי חיות מאותו סוג צמודות מול האבן הריקה.', { level: 1 }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0, cleanup = null;
      var mix = sp.mix ? ctx.shuffle(sp.mix.slice()) : null;

      function nextRound() {
        if (cleanup) { cleanup(); cleanup = null; }
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'החלפתם צד ב-' + good + ' מתוך ' + ROUNDS + (ROUNDS === 1 ? ' בריכה' : ' בריכות') });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        play(makePuzzle(mix ? { mix: mix } : sp, ctx, round - 1));
      }

      function play(bd) {
        root.innerHTML = '';
        var cur = bd.start, hist = [], sel = -1, hints = 0, mistakes = 0, done = false, busy = false, marks = {};
        var line = bd.kind === 'line', snake = false, pos = [];
        root.__fr = bd; // read by the automated tests

        var rule = el('p', { class: 'fr-rule' }, line
          ? 'כל אחד רק קדימה, לכיוון החץ: צעד לאבן ריקה, או קפיצה מעל חיה אחת.'
          : '🐸 ימינה או למטה, 🐇 שמאלה או למעלה: צעד, או קפיצה מעל חיה אחת.');
        var countEl = el('div', { class: 'fr-count', 'aria-live': 'polite' });
        var cells = bd.cells.map(function (c, i) {
          return el('button', { class: 'fr-cell', type: 'button', onclick: function () { tap(i); } });
        });
        var ribbon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        ribbon.setAttribute('class', 'fr-ribbon'); ribbon.setAttribute('aria-hidden', 'true');
        var pond = el('div', { class: 'fr-pond' }, [ribbon].concat(cells));
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטלו');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var acts = el('div', { class: 'fr-acts' }, [undoBtn, resetBtn, hintBtn]);
        var waitRow = el('div', { class: 'fr-wait', hidden: true });
        var wrap = el('div', { class: 'fr-wrap' }, [pond]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [rule, countEl, acts, waitRow]));
        cleanup = function () { root.classList.remove('g-split'); };
        var baseStatus = 'לחצו על חיה כדי להזיז אותה קדימה';
        ctx.setStatus(baseStatus);

        /* A long line on a narrow screen folds into two rows (a U-shaped path, drawn as a ribbon), so the stones
           stay big; each animal's arrow points to its next stone along the path. */
        function layout() {
          var n = bd.cells.length, k = Math.ceil(n / 2);
          snake = line && n > 7 && window.innerWidth < 600;
          pos = bd.cells.map(function (c, i) { return snake ? (i < k ? [i, 0] : [2 * k - 1 - i, 1]) : [c.x, c.y]; });
          pond.style.setProperty('--cols', snake ? k : bd.w);
          pond.classList.toggle('is-line', line && !snake);
          pond.classList.toggle('is-snake', snake);
          pos.forEach(function (p, i) { cells[i].style.gridColumn = String(p[0] + 1); cells[i].style.gridRow = String(p[1] + 1); });
        }
        function drawRibbon() {
          ribbon.innerHTML = '';
          if (!snake) return;
          var pr = pond.getBoundingClientRect();
          ribbon.setAttribute('viewBox', '0 0 ' + pr.width + ' ' + pr.height);
          var pts = cells.map(function (b) { var r = b.getBoundingClientRect(); return (r.left - pr.left + r.width / 2) + ',' + (r.top - pr.top + r.height / 2); });
          var pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
          pl.setAttribute('points', pts.join(' '));
          ribbon.appendChild(pl);
        }
        function arrow(ch, i) {
          if (line) { // toward the next stone of the path (the last one: the way it came)
            var n = pos.length, j = ch === 'A' ? i + 1 : i - 1, a = pos[i], b;
            if (j >= 0 && j < n) b = pos[j]; else { var q = pos[ch === 'A' ? i - 1 : i + 1]; b = [2 * a[0] - q[0], 2 * a[1] - q[1]]; }
            return b[0] > a[0] ? '→' : b[0] < a[0] ? '←' : b[1] > a[1] ? '↓' : '↑';
          }
          return ch === 'A' ? '→↓' : '←↑';
        }
        function draw() {
          var can = {};
          moves(bd, cur).forEach(function (m) { (can[m.from] = can[m.from] || []).push(m); });
          cells.forEach(function (b, i) {
            var ch = cur[i];
            b.className = 'fr-cell' + (ch === 'A' ? ' is-a' : ch === 'B' ? ' is-b' : ' is-empty') + (i === sel ? ' is-sel' : '') + (marks[i] ? ' ' + marks[i] : '');
            b.innerHTML = '';
            if (ch !== '.') {
              b.appendChild(el('span', { class: 'fr-e', 'aria-hidden': 'true' }, NAME[ch][2]));
              b.appendChild(el('span', { class: 'fr-dir', 'aria-hidden': 'true' }, arrow(ch, i)));
            }
            b.setAttribute('aria-label', ch === '.' ? 'אבן ריקה' : NAME[ch][0]);
          });
          if (sel >= 0) (can[sel] || []).forEach(function (m) { cells[m.to].classList.add('is-target'); });
          countEl.innerHTML = '';
          countEl.appendChild(el('span', null, ['צעדים: ', el('b', null, String(hist.length)), ' · אפשר ב-' + bd.opt]));
          undoBtn.disabled = resetBtn.disabled = done || busy || !hist.length;
          hintBtn.disabled = done || busy;
        }

        function tap(i) {
          if (done || busy) return;
          marks = {};
          var ms = moves(bd, cur), ch = cur[i];
          if (sel >= 0) { // a piece is chosen: tapping one of its places moves it
            var m0 = ms.filter(function (m) { return m.from === sel && m.to === i; })[0];
            if (m0) { sel = -1; go(m0); return; }
            sel = -1;
          }
          if (ch === '.') { // an empty stone: the one animal that can come here comes
            var to = ms.filter(function (m) { return m.to === i; });
            if (to.length === 1) { go(to[0]); return; }
            ctx.setStatus(to.length ? 'כמה חיות יכולות להגיע לכאן. לחצו על החיה שתזוז' : 'אף חיה לא יכולה להגיע לאבן הזאת עכשיו');
            draw(); return;
          }
          var mine = ms.filter(function (m) { return m.from === i; });
          if (!mine.length) {
            ctx.setStatus(NAME[ch][0] + g(ch, ' לא יכולה לזוז: היא הולכת רק לכיוון החץ, ולפניה', ' לא יכול לזוז: הוא הולך רק לכיוון החץ, ולפניו') + ' אין אבן ריקה (וקופצים רק מעל חיה אחת).');
            draw(); return;
          }
          if (mine.length === 1) { go(mine[0]); return; }
          sel = i; ctx.sound('tap');
          ctx.setStatus('לאן? לחצו על אחת האבנים המסומנות');
          draw();
        }
        function go(m) {
          hist.push(cur);
          cur = apply(cur, m);
          ctx.sound('tap');
          ctx.setStatus(baseStatus);
          draw();
          if (cur === bd.goal) return win();
          // stuck for good? say why, and take the move back
          if (!solve(bd, cur)) {
            mistakes++; busy = true;
            marks[m.to] = 'is-bad';
            var none = !moves(bd, cur).length;
            ctx.sound('wrong');
            ctx.setStatus(none ? 'אף חיה לא יכולה לזוז, ועוד לא החליפו צד. נבטל את הצעד האחרון.'
              : 'אחרי הצעד הזה כבר אי אפשר להחליף את כולם: חיות מאותו סוג נתקעו זו מול זו. נבטל אותו.');
            draw();
            acts.hidden = true;
            ctx.next('הבנתי, ננסה אחרת', waitRow).then(function () {
              waitRow.hidden = true; acts.hidden = false; busy = false;
              cur = hist.pop(); marks = {}; ctx.setStatus(baseStatus); draw();
            });
          }
        }
        function undo() { if (done || busy || !hist.length) return; cur = hist.pop(); sel = -1; marks = {}; ctx.setStatus(baseStatus); draw(); }
        function reset() { if (done || busy || !hist.length) return; hist = []; cur = bd.start; sel = -1; marks = {}; ctx.setStatus(baseStatus); draw(); }

        function hint() {
          if (done || busy) return;
          hints++; sel = -1; marks = {};
          var r = solve(bd, cur);
          if (hints === 1) {
            ctx.setStatus('רמז: קפיצה מעל חיה מהסוג השני מקדמת את שתיהן. והיזהרו: שתי חיות מאותו סוג צמודות, מול האבן הריקה, חוסמות זו את זו.');
          } else if (r && r.first) {
            marks[r.first.from] = 'is-tip';
            var hc = cur[r.first.from];
            ctx.setStatus('רמז: ' + NAME[hc][0] + g(hc, ' המסומנת ', ' המסומן ') + (r.first.jump ? g(hc, 'קופצת', 'קופץ') : g(hc, 'צועדת', 'צועד')) + ' עכשיו. חשבו למה.');
          }
          draw();
        }
        function win() {
          done = true; draw();
          var ok = hints <= 1 && !mistakes && hist.length <= bd.opt + sp.slack;
          if (ok) good++;
          var best = hist.length <= bd.opt;
          var msg = ok ? (best ? 'מצוין! החלפתם צד בכמה שפחות צעדים' : 'מצוין! החלפתם צד')
            : 'החלפתם צד ב-' + hist.length + ' צעדים' + (hist.length > bd.opt ? ', ואפשר ב-' + bd.opt : '') + (hints > 1 ? ', בעזרת רמזים' : mistakes ? ', אחרי ' + (mistakes === 1 ? 'צעד שנתקע' : mistakes + ' צעדים שנתקעו') : '');
          ctx.setStatus(msg);
          ctx.feedback(ok, ok ? undefined : msg).then(function () {
            if (ok) { ctx.wait(ctx.SOLVED_MS).then(nextRound); return; }
            acts.hidden = true;
            ctx.next('הבנתי, ממשיכים', waitRow).then(nextRound);
          });
        }

        // "לימוד הכללים": the animal of a shortest way (its place too, when it has two)
        root.__tutNext = function () {
          if (done || busy) return null;
          if (sel >= 0) { var r0 = solve(bd, cur); return r0 && r0.first ? cells[r0.first.to] : null; }
          var r = solve(bd, cur);
          return r && r.first ? cells[r.first.from] : null;
        };
        root.__tutSay = function () {
          if (done || busy) return null;
          var r = solve(bd, cur);
          if (!r || !r.first) return null;
          var f = r.first, ch = cur[f.from], who = NAME[ch][0];
          return who + (f.jump ? g(ch, ' קופצת מעל ', ' קופץ מעל ') + NAME[cur[f.over]][0] + ' לאבן הריקה.' : g(ch, ' צועדת', ' צועד') + ' קדימה לאבן הריקה.') + g(ch, ' לחצו עליה.', ' לחצו עליו.');
        };

        layout(); draw();
        function fit() {
          layout(); draw();
          var cols = snake ? Math.ceil(bd.cells.length / 2) : bd.w, rows = snake ? 2 : bd.h;
          ctx.fitSize(wrap, '--st', 'min(5rem, calc((min(100vw, 44rem) - 3rem) / ' + cols + ' - .3rem)' + (line && !snake ? '' : ', calc((100svh - 13rem) / ' + rows + ' - .3rem)') + ')', 22);
          drawRibbon();
        }
        fit(); setTimeout(fit, 0);
        ctx.onScreenChange(wrap, fit, 'fr-fit');
      }

      nextRound();
      return function () { if (cleanup) cleanup(); };
    }
  });
})();
