/* כבו את האורות — a grid of lamps; pressing a lamp switches it and its neighbours. Turn all the lamps off
   (later: neighbours on the diagonals). Logic, planning. Every board is made by pressing lamps of a
   solved board, so it can always be solved; the fewest presses is found by solving the equations over GF(2).
   Untimed. */
(function () {
  'use strict';

  /* Level 1–50: R × C lamps, lo…hi = fewest presses needed, shape 'plus' (up, down, right, left) or 'x'
     (the four diagonals), on = the goal is all lamps on (no longer used: always off), slack = extra presses still counted as success. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    var s;
    if (L <= 4) s = { R: 3, C: 3, lo: 1, hi: 2 };
    else if (L <= 8) s = { R: 3, C: 3, lo: 2, hi: 4 };
    else if (L <= 14) s = { R: 4, C: 4, lo: 2, hi: 4 };
    else if (L <= 20) s = { R: 4, C: 4, lo: 4, hi: 6 };
    else if (L <= 26) s = { R: 5, C: 5, lo: 3, hi: 5 };
    else if (L <= 32) s = { R: 5, C: 5, lo: 5, hi: 7 };
    else if (L <= 40) s = { R: 5, C: 5, lo: 5, hi: 8 };
    else if (L <= 44) s = { R: 4, C: 4, lo: 3, hi: 6 };
    else if (L <= 50) s = { R: 5, C: 5, lo: 4, hi: 8 };
    else s = { R: 5, C: 5, lo: L <= 75 ? 6 : 8, hi: L <= 75 ? 10 : 12 }; // 51–100: more presses to find (6 × 6 does not fit a phone)
    s.shape = L >= 41 && (L <= 50 || L % 2) ? 'x' : 'plus';
    s.on = false; // the goal is always the same: all lamps off
    s.slack = L <= 10 ? 3 : 2;
    return s;
  }

  /* Cells switched by pressing cell i. */
  function effect(R, C, shape, i) {
    var r = Math.floor(i / C), c = i % C, out = [i];
    var d = shape === 'x' ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1]];
    d.forEach(function (v) {
      var rr = r + v[0], cc = c + v[1];
      if (rr >= 0 && rr < R && cc >= 0 && cc < C) out.push(rr * C + cc);
    });
    return out;
  }
  function press(R, C, shape, state, i) {
    var s = state.slice();
    effect(R, C, shape, i).forEach(function (k) { s[k] = s[k] ? 0 : 1; });
    return s;
  }

  /* Fewest presses that turn state into goal (all = goalVal): Gaussian elimination over GF(2), then every
     choice of the free presses is tried. Returns the list of cells to press, or null. */
  function solve(R, C, shape, state, goalVal) {
    var N = R * C, rows = [], i, j;
    for (i = 0; i < N; i++) {
      // row i: which presses switch cell i (pressing is symmetric), bit N = must switch
      var row = 0;
      effect(R, C, shape, i).forEach(function (k) { row |= 1 << k; });
      if ((state[i] ? 1 : 0) !== goalVal) row |= 1 << N;
      rows.push(row);
    }
    var pivots = [], r = 0;
    for (var col = 0; col < N && r < N; col++) {
      var p = -1;
      for (i = r; i < N; i++) if (rows[i] & (1 << col)) { p = i; break; }
      if (p < 0) continue;
      var t = rows[p]; rows[p] = rows[r]; rows[r] = t;
      for (i = 0; i < N; i++) if (i !== r && (rows[i] & (1 << col))) rows[i] ^= rows[r];
      pivots.push(col); r++;
    }
    for (i = r; i < N; i++) if (rows[i] & (1 << N)) return null; // no solution
    var isPivot = {};
    pivots.forEach(function (c) { isPivot[c] = true; });
    var free = [];
    for (j = 0; j < N; j++) if (!isPivot[j]) free.push(j);
    var best = null, bestW = 1e9;
    for (var m = 0; m < (1 << free.length); m++) {
      var x = 0;
      free.forEach(function (f, b) { if (m & (1 << b)) x |= 1 << f; });
      for (i = 0; i < pivots.length; i++) {
        var rhs = (rows[i] >> N) & 1;
        var rest = rows[i] & x & ~(1 << pivots[i]);
        var par = 0; while (rest) { par ^= 1; rest &= rest - 1; }
        if (rhs ^ par) x |= 1 << pivots[i];
      }
      var w = 0, y = x; while (y) { w++; y &= y - 1; }
      if (w < bestW) { bestW = w; best = x; }
    }
    var out = [];
    for (j = 0; j < N; j++) if (best & (1 << j)) out.push(j);
    return out;
  }

  /* the same board turned or mirrored is the same riddle (user: no repeats, even in another look): the key is the
     smallest of the board's turned / mirrored versions (turns only on a square board) */
  function riddleKey(P) {
    var R = P.R, C = P.C, best = null;
    for (var t = 0; t < 8; t++) {
      if (t >= 4 && R !== C) break;
      var out = [];
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var rr = t & 1 ? R - 1 - r : r, cc = t & 2 ? C - 1 - c : c;
        if (t & 4) { var x = rr; rr = cc; cc = x; }
        out[rr * C + cc] = P.start[r * C + c];
      }
      var s = out.join('');
      if (best === null || s < best) best = s;
    }
    return P.shape + R + 'x' + C + ':' + P.goal + ':' + best;
  }

  function makePuzzle(sp, rnd) {
    var N = sp.R * sp.C, goalVal = sp.on ? 1 : 0;
    for (var relax = 0; relax < 6; relax++) {
      var lo = Math.max(1, sp.lo - relax);
      for (var t = 0; t < 80; t++) {
        var k = rnd.randInt(sp.lo, sp.hi), cells = [];
        for (var i = 0; i < N; i++) cells.push(i);
        var picks = rnd.shuffle(cells).slice(0, k);
        var state = cells.map(function () { return goalVal; });
        picks.forEach(function (p) { state = press(sp.R, sp.C, sp.shape, state, p); });
        var sol = solve(sp.R, sp.C, sp.shape, state, goalVal);
        if (!sol || sol.length < lo || sol.length > sp.hi) continue;
        return { R: sp.R, C: sp.C, shape: sp.shape, goal: goalVal, start: state, opt: sol.length };
      }
    }
    return null;
  }

  var css = [
    '.lo-wrap{display:flex;flex-direction:column;align-items:center;gap:.65rem;width:100%;}',
    '.lo-rule{display:flex;align-items:center;gap:.7rem;background:var(--surface-2);border-radius:var(--radius);padding:.45rem .7rem;width:100%;max-width:26rem;}',
    '.lo-rule p{margin:0;font-weight:700;font-size:1.05rem;line-height:1.35;}',
    '.lo-rule b{font-weight:900;}',
    '.lo-mini{display:grid;grid-template-columns:repeat(3,1rem);gap:2px;flex:none;}',
    '.lo-mini span{width:1rem;height:1rem;border-radius:3px;background:var(--line);}',
    '.lo-mini span.on{background:var(--c-yellow);}',
    '.lo-mini span.me{background:var(--c-yellow);box-shadow:0 0 0 2px var(--ink);}',
    '.lo-grid{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:.4rem;width:var(--lw,min(100%,max(calc((100svh - 24.5rem) * var(--c) / var(--r)), min(82vw, 18rem)),24rem));direction:ltr;}',
    '.lo-lamp{aspect-ratio:1;min-width:0;border-radius:50%;border:3px solid var(--line);background:var(--surface-2);cursor:pointer;padding:0;transition:background .15s,box-shadow .15s;}',
    '.lo-lamp.is-on{background:var(--c-yellow);border-color:var(--c-yellow);box-shadow:0 0 14px var(--c-yellow);}',
    '.lo-lamp.is-hint{outline:5px solid #1d4ed8;outline-offset:2px;}',
    '.lo-lamp.is-focus{outline:6px dashed var(--c-purple);outline-offset:3px;}',
    '.lo-count{font-weight:700;color:var(--ink-soft);font-size:1.05rem;}',
    '.lo-row{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;width:100%;}',
    '.lo-row .btn{min-height:3.2rem;padding-inline:.7rem;font-size:1.1rem;flex:0 1 auto;white-space:nowrap;}',
    '.lo-actions{flex-wrap:nowrap;gap:.4rem;}'
  ].join('');

  BrainGames.register({
    id: 'lights-out',
    maxLevel: 100,
    name: 'כבו את האורות',
    skill: 'classic',
    tagline: 'כל לחיצה מחליפה מנורה ואת השכנות שלה',
    benefit: 'חשיבה לוגית ותכנון',
    instructions: [
      'לחיצה על מנורה מדליקה או מכבה אותה, וגם את המנורות שצמודות אליה: למעלה, למטה, ימין ושמאל.',
      'המטרה: לכבות את כל האורות. כל פתרון הוא הצלחה; בכמה שפחות לחיצות, עוד יותר יפה.',
      'בהמשך יש לוחות שבהם השכנות הן באלכסון. הכלל כתוב תמיד מעל הלוח.',
      'אין שעון. יש "בטל", "התחלה מחדש" ו"רמז".'
    ],
    css: css,
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, press: press, effect: effect, riddleKey: riddleKey },
    tutorial: BrainGames.followTutorial('לחיצה על מנורה מחליפה אותה, וגם את השכנות שלה (למעלה, למטה, ימין ושמאל): דולקת נכבית, וכבויה נדלקת. המטרה: לכבות את כולן.', 'לחצו על המנורה המסומנת, וראו מה קורה לשכנות. אחר כך עוד אחת, עד שהכול כבוי.', 'כל האורות כבויים! ככה זה עובד: כל לחיצה משנה גם את השכנות.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = 3, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' לוחות במספר לחיצות טוב' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        var P = null;
        P = ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, riddleKey, 20); // not a riddle played lately
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        var R = P.R, C = P.C, N = R * C, cur = P.start.slice(), hist = [], hints = 0, done = false;
        var mini = el('div', { class: 'lo-mini', 'aria-hidden': 'true' });
        var pat = effect(3, 3, P.shape, 4);
        for (var i = 0; i < 9; i++) mini.appendChild(el('span', { class: i === 4 ? 'me' : pat.indexOf(i) >= 0 ? 'on' : '' }));
        var rule = el('div', { class: 'lo-rule' }, [mini, el('p', null,
          P.shape === 'x' ? ['כל לחיצה מחליפה את המנורה ואת השכנות שלה ', el('b', null, 'באלכסון'), ' (צורת X)']
            : 'כל לחיצה מחליפה את המנורה ואת השכנות שלה: למעלה, למטה, ימין ושמאל')]);
        var countEl = el('div', { class: 'lo-count' });
        var lamps = [];
        for (i = 0; i < N; i++) (function (i) {
          lamps.push(el('button', { class: 'lo-lamp', type: 'button', 'aria-label': 'מנורה ' + (i + 1), onclick: function () { tap(i); } }));
        })(i);
        var grid = el('div', { class: 'lo-grid', style: { '--c': C, '--r': R } }, lamps);
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, 'בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'התחלה מחדש');
        var hintBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: hint }, 'רמז');
        var actions = el('div', { class: 'lo-row lo-actions' }, [undoBtn, resetBtn, hintBtn]);
        root.appendChild(el('div', { class: 'lo-wrap' }, [rule, countEl, grid, actions]));
        // the board as big as the screen allows (it follows the status line when a hint is long)
        function fitGrid() { ctx.fitSize(grid, '--lw', 'min(calc(100vw - 2.4rem), 24rem)', 150); }
        setTimeout(fitGrid, 0);
        var baseStatus = P.goal ? 'הפעם הפוך: הדליקו את כל המנורות' : 'כבו את כל המנורות';
        ctx.setStatus(baseStatus);
        draw();

        var hintTurn = 0;
        function clearHint() { lamps.forEach(function (b) { b.classList.remove('is-hint', 'is-focus'); }); }
        function draw() {
          lamps.forEach(function (b, i) {
            b.classList.toggle('is-on', !!cur[i]);
            b.setAttribute('aria-pressed', cur[i] ? 'true' : 'false');
            b.disabled = done;
          });
          countEl.textContent = 'לחיצות: ' + hist.length + ' · אפשר ב-' + P.opt;
          undoBtn.disabled = resetBtn.disabled = done || !hist.length;
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done) return;
          ctx.sound('tap');
          hist.push(cur);
          cur = press(R, C, P.shape, cur, i);
          clearHint();
          ctx.setStatus(baseStatus);
          draw(); check();
        }
        function undo() { if (done || !hist.length) return; cur = hist.pop(); clearHint(); ctx.setStatus(baseStatus); draw(); }
        function reset() { if (done) return; cur = P.start.slice(); hist = []; clearHint(); ctx.setStatus(baseStatus); draw(); }
        var tutMemo = { k: null, v: null }; // the next move, worked out once per position
        root.__tutSay = function () { // why the marked lamp: what pressing it does to it and its neighbours
          var t = root.__tutNext(), i = t ? lamps.indexOf(t) : -1;
          if (i < 0) return null;
          var off = 0, on = 0;
          effect(R, C, P.shape, i).forEach(function (k) { if (cur[k] !== P.goal) off++; else on++; });
          return 'לחיצה על המסומנת מחליפה אותה ואת השכנות שלה: ' + (off === 1 ? 'דולקת אחת תיכבה' : off + ' דולקות ייכבו') +
            (on ? (on === 1 ? ', ואחת כבויה תידלק' : ', ו-' + on + ' כבויות יידלקו') + ' (נטפל בה אחר כך).' : '. לחצו עליה.');
        };
        root.__tutNext = function () { // "לימוד הכללים": a lamp of the solution from here
          if (done) return null;
          var k = cur.join('');
          if (tutMemo.k !== k) { var s0 = solve(R, C, P.shape, cur, P.goal); tutMemo = { k: k, v: s0 && s0.length ? lamps[s0[0]] : null }; }
          return tutMemo.v;
        };
        /* a hint: the press to make (purple) and what it does (blue: the lamps it changes): of the presses in the shortest
           way from here, the one that puts the most lamps right */
        function hint() {
          if (done) return;
          var sol = solve(R, C, P.shape, cur, P.goal);
          if (!sol || !sol.length) return;
          hints++;
          clearHint();
          var best = null;
          sol.forEach(function (i) {
            var c = effect(R, C, P.shape, i), fix = c.filter(function (x) { return cur[x] !== P.goal; }).length, spoil = c.length - fix;
            if (!best || fix - spoil > best.fix - best.spoil) best = { i: i, c: c, fix: fix, spoil: spoil };
          });
          best.c.forEach(function (x) { if (x !== best.i) lamps[x].classList.add('is-hint'); });
          lamps[best.i].classList.add('is-focus');
          var n = function (k, one, many) { return k === 1 ? one : k + ' ' + many; };
          var what = 'הסגולה משנה את עצמה ואת השכנות (בכחול): ' +
            (best.fix ? n(best.fix, 'אחת שלא במקומה תסתדר', 'שלא במקומן יסתדרו') : '') +
            (best.fix && best.spoil ? ', ו' : '') + (best.spoil ? n(best.spoil, 'אחת שבמקומה תשתנה', 'שבמקומן ישתנו') : '') + '. ';
          var rest = sol.length - 1;
          setTimeout(fitGrid, 0);
          ctx.setStatus('רמז: ' + what + (rest ? 'זו לחיצה מהדרך הקצרה ביותר (אחריה עוד ' + rest + ').' : 'וזו הלחיצה האחרונה.') + ' לחצו עליה.');
        }
        function check() {
          for (var i = 0; i < N; i++) if (cur[i] !== P.goal) return;
          done = true;
          var ok = hints <= 1; // solved is a success, in any number of presses (user); the fewest is said, not demanded
          if (ok) good++;
          draw();
          // the message says the real reason: too many presses, or too many hints (never "could be done in N" when it was)
          var best = hist.length <= P.opt;
          var msg = ok ? (best ? 'מצוין! במספר הלחיצות הקטן ביותר' : 'כל הכבוד! פתרתם ב-' + hist.length + ' לחיצות. אפשר גם ב-' + P.opt + '.')
            : 'פתרתם ב-' + hist.length + ' לחיצות, אבל בעזרת ' + hints + ' רמזים';
          if (!ok) { // not counted, but solved: said warmly with the happy sound (user), and on after a tap
            actions.innerHTML = '';
            ctx.cheer('כל הכבוד, פתרתם! 👏 ' + 'בפעם הבאה ננסה עם רמז אחד לכל היותר, כדי שייספר');
            ctx.next('ממשיכים ←', actions).then(nextRound); return;
          }
          ctx.setStatus(msg);
          ctx.feedback(ok, ok && best ? undefined : msg).then(function () {
            actions.innerHTML = '';
            // the fewest: on at once; more: 'אפשר גם ב-' long enough to read; not counted: explained, and on after a tap
            if (ok) { ctx.wait(best ? ctx.SOLVED_MS : ctx.readMs(msg) + 1500).then(nextRound); return; }
            ctx.next('הבנתי, ממשיכים', actions).then(nextRound); return;
            var next = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { next.disabled = true; nextRound(); } },
              round >= ROUNDS ? 'לסיכום' : 'ללוח הבא');
            actions.appendChild(next);
          });
        }
      }

      nextRound();
    }
  });
})();
