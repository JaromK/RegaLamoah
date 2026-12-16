/* שרשרת חצים (Signpost) — the numbers 1 to N go into the squares in a chain: the arrow in each square points the way
   to the next number, near or far (any distance, also diagonally). 1 and N, and a few more, are given. The chain grows
   from 1: tap a square the arrow of the last number points to, and the next number goes there; numbers already on the
   board join by themselves. Tap a number of the chain to go back to it. Every board has one answer (full search).
   A hint teaches the next step (purple: where, blue: why). Logic, planning. Untimed. */
(function () {
  'use strict';

  /* R × C; extra: share of the numbers given beyond what makes the answer unique (more = easier) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L <= 6) return { R: 3, C: 3, extra: 0.3, rounds: 3 };
    if (L <= 15) return { R: 3, C: 4, extra: 0.25, rounds: 3 };
    if (L <= 30) return { R: 4, C: 4, extra: 0.2, rounds: 2 };
    if (L <= 50) return { R: 4, C: 5, extra: 0.1, rounds: 2 };
    if (L <= 75) return { R: 5, C: 5, extra: 0.05, rounds: 1 };
    return { R: 5, C: 6, extra: 0, rounds: 1 };
  }

  var DIRS = [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]];
  // one arrow drawn the same way in every direction (text arrows came out in two colours and sizes): up, turned by 45° steps
  var ARROW_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V4M12 3 5 10M12 3l7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var WORDS = ['למעלה', 'באלכסון למעלה', 'ימינה', 'באלכסון למטה', 'למטה', 'באלכסון למטה', 'שמאלה', 'באלכסון למעלה'];
  // the squares an arrow points to, in order from near to far
  function ray(R, C, i, d) {
    var out = [], r = Math.floor(i / C) + DIRS[d][0], c = i % C + DIRS[d][1];
    while (r >= 0 && c >= 0 && r < R && c < C) { out.push(r * C + c); r += DIRS[d][0]; c += DIRS[d][1]; }
    return out;
  }
  function dirOf(C, a, b) {
    var dr = Math.sign(Math.floor(b / C) - Math.floor(a / C)), dc = Math.sign(b % C - a % C);
    for (var d = 0; d < 8; d++) if (DIRS[d][0] === dr && DIRS[d][1] === dc) return d;
    return -1;
  }

  // a chain through every square, each step along one of the eight ways (Warnsdorff: the square with fewest ways on first)
  function makePath(R, C, rnd) {
    var N = R * C;
    for (var t = 0; t < 50; t++) {
      var path = [rnd.randInt(0, N - 1)], used = {}; used[path[0]] = 1;
      while (path.length < N) {
        var cur = path[path.length - 1], opts = [];
        for (var d = 0; d < 8; d++) ray(R, C, cur, d).forEach(function (j) { if (!used[j]) opts.push(j); });
        if (!opts.length) break;
        rnd.shuffle(opts);
        var deg = function (j) { var k = 0; for (var d = 0; d < 8; d++) ray(R, C, j, d).forEach(function (x) { if (!used[x] && x !== j) k++; }); return k; };
        opts.sort(function (a, b) { return deg(a) - deg(b); });
        var next = opts[rnd.randInt(1, 100) <= 75 ? 0 : Math.min(opts.length - 1, 1)];
        path.push(next); used[next] = 1;
      }
      if (path.length === N) return path;
    }
    return null;
  }

  /* answers that fit the arrows and the given numbers (up to limit); each a list of squares in number order */
  function solve(P, limit) {
    var R = P.R, C = P.C, N = R * C, rays = [], pred = [];
    for (var i = 0; i < N; i++) { pred.push([]); }
    for (i = 0; i < N; i++) { rays.push(P.dir[i] < 0 ? [] : ray(R, C, i, P.dir[i])); rays[i].forEach(function (j) { pred[j].push(i); }); }
    var at = {}; // number → square (given)
    for (i = 0; i < N; i++) if (P.given[i]) at[P.given[i]] = i;
    var used = new Uint8Array(N), path = [], found = [];
    function orphan(cur) {
      // every square not yet in the chain needs a square that can point to it
      for (var y = 0; y < N; y++) {
        if (used[y]) continue;
        var ok = false;
        for (var k = 0; k < pred[y].length && !ok; k++) { var x = pred[y][k]; if (!used[x] || x === cur) ok = true; }
        if (!ok) return true;
      }
      return false;
    }
    var go = (function go(k, cur) { // k: the number at cur
      if (found.length >= limit) return;
      if (k === N) { found.push(path.slice()); return; }
      if (orphan(cur)) return;
      var nexts = at[k + 1] !== undefined ? [at[k + 1]] : rays[cur];
      for (var a = 0; a < nexts.length; a++) {
        var c = nexts[a];
        if (used[c] || rays[cur].indexOf(c) === -1) continue;
        if (P.given[c] && P.given[c] !== k + 1) continue;
        used[c] = 1; path.push(c);
        go(k + 1, c);
        used[c] = 0; path.pop();
      }
    });
    used[at[1]] = 1; path.push(at[1]);
    go(1, at[1]);
    return found;
  }

  function whatIfM(P, rays, at, used0, w, n) {
    var N = P.R * P.C;
    var used = {}; for (var q in used0) used[q] = 1;
    used[w] = 1;
    var cur = w, k = n, steps = 0;
    for (var guard = 0; guard < N; guard++) {
      if (k === N) return null;
      for (var y = 0; y < N; y++) {
        if (used[y]) continue;
        var can = false;
        for (var x = 0; x < N && !can; x++) if ((!used[x] || x === cur) && x !== y && rays[x].indexOf(y) !== -1) can = true;
        if (!can) return { kind: 'lonely', at: y, k: k, steps: steps };
      }
      var nx;
      if (at[k + 1] !== undefined) {
        if (rays[cur].indexOf(at[k + 1]) === -1) return { kind: 'given', at: at[k + 1], k: k, steps: steps };
        nx = at[k + 1];
      } else {
        var c2 = rays[cur].filter(function (j) { return !used[j] && !P.given[j] && (P.dir[j] >= 0 || k + 1 === N); });
        if (!c2.length) return { kind: 'stuck', at: cur, k: k, steps: steps };
        var only = c2.filter(function (j) { for (var x = 0; x < N; x++) if (x !== cur && !used[x] && rays[x].indexOf(j) !== -1) return false; return true; });
        if (only.length > 1) return { kind: 'lonely', at: only[1], k: k, steps: steps };
        nx = only.length ? only[0] : c2.length === 1 ? c2[0] : -1;
        if (nx < 0) return null;
      }
      used[nx] = 1; cur = nx; k++; steps++;
    }
    return null;
  }

  /* the hint's own way to solve: from 1, the next number goes where only one square is left in the arrow's way, where
     only this arrow reaches, or where every other square is ruled out by a 'what if'. Given numbers join by
     themselves. Returns { ok } or { at: the number whose place it could not find } */
  function logicSolve(P) {
    var R = P.R, C = P.C, N = R * C, at = {}, rays = [];
    for (var i = 0; i < N; i++) { if (P.given[i]) at[P.given[i]] = i; rays.push(P.dir[i] < 0 ? [] : ray(R, C, i, P.dir[i])); }
    var chain = [at[1]], used = {}; used[at[1]] = 1;
    for (var guard = 0; guard < N; guard++) {
      while (chain.length < N && at[chain.length + 1] !== undefined && rays[chain[chain.length - 1]].indexOf(at[chain.length + 1]) !== -1 && !used[at[chain.length + 1]]) {
        var g = at[chain.length + 1]; chain.push(g); used[g] = 1;
      }
      if (chain.length === N) return { ok: true };
      var L = chain[chain.length - 1], n = chain.length + 1;
      var cand = rays[L].filter(function (j) { return !used[j] && (!P.given[j] || P.given[j] === n) && (P.dir[j] >= 0 || n === N); });
      var nx = -1;
      if (cand.length === 1) nx = cand[0];
      else {
        for (var a = 0; a < cand.length && nx < 0; a++) {
          var others = 0;
          for (var x = 0; x < N; x++) if (x !== L && !used[x] && rays[x].indexOf(cand[a]) !== -1) others++;
          if (!others) nx = cand[a];
        }
        if (nx < 0) {
          var live = cand.filter(function (w) { return !whatIfM(P, rays, at, used, w, n); });
          if (live.length === 1) nx = live[0];
        }
      }
      if (nx < 0) return { at: n };
      chain.push(nx); used[nx] = 1;
    }
    return { at: chain.length + 1 };
  }

  function makePuzzle(sp, rnd) {
    var R = sp.R, C = sp.C, N = R * C;
    for (var attempt = 0; attempt < 20; attempt++) {
      var path = makePath(R, C, rnd);
      if (!path) continue;
      var dir = [], given = [], num = [];
      for (var i = 0; i < N; i++) { dir.push(-1); given.push(0); num.push(0); }
      path.forEach(function (x, k) { num[x] = k + 1; if (k < N - 1) dir[x] = dirOf(C, x, path[k + 1]); });
      given[path[0]] = 1; given[path[N - 1]] = N;
      var P = { R: R, C: C, dir: dir, given: given, num: num };
      // give the number where two answers differ, until there is one answer
      for (var guard = 0; guard < N; guard++) {
        var s = solve(P, 2);
        if (s.length === 1) break;
        var a = s[0], b = s[1], k = 0;
        while (a[k] === b[k]) k++;
        var cell = rnd.randInt(0, 1) ? a[k] : b[k];
        given[cell] = num[cell];
      }
      if (solve(P, 2).length !== 1) continue;
      // the hint must be able to explain every step: where its logic gets stuck, give that number
      for (guard = 0; guard < N; guard++) {
        var ls = logicSolve(P);
        if (ls.ok) break;
        var c3 = path[ls.at - 1]; given[c3] = num[c3];
      }
      // take away givens that are not needed, then add a few back on the easier levels
      rnd.shuffle(path.slice(1, N - 1)).forEach(function (x) {
        if (!given[x]) return;
        given[x] = 0;
        if (solve(P, 2).length !== 1 || !logicSolve(P).ok) given[x] = num[x];
      });
      var free = path.slice(1, N - 1).filter(function (x) { return !given[x]; });
      rnd.shuffle(free).slice(0, Math.round(free.length * sp.extra)).forEach(function (x) { given[x] = num[x]; });
      return P;
    }
    return null;
  }

  var css = [
    '.sn-grid{--cell:4rem;display:grid;grid-template-columns:repeat(var(--c),var(--cell));gap:4px;direction:ltr;flex:none;}',
    '.sn-cell{position:relative;width:var(--cell);height:var(--cell);padding:0;margin:0;border-radius:10px;border:2px solid var(--line);',
    'background:var(--surface);cursor:pointer;font:inherit;line-height:1;color:var(--ink);}',
    '.sn-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;}',
    '.sn-arrow{position:absolute;top:5%;left:calc(50% - var(--cell) * .18);width:calc(var(--cell) * .36);height:calc(var(--cell) * .36);color:#5c574e;}',
    '.sn-arrow svg{display:block;width:100%;height:100%;}',
    '.sn-star{transform:none;text-align:center;line-height:1;font-size:calc(var(--cell) * .34);}',
    '.sn-num{position:absolute;bottom:6%;inset-inline:0;text-align:center;font-family:var(--font-display);font-weight:900;font-size:calc(var(--cell) * .42);}',
    '.sn-cell.is-given .sn-num{color:var(--ink);}',
    '.sn-cell.is-chain{background:var(--c-blue-soft);border-color:var(--c-blue);}',
    '.sn-cell.is-chain .sn-num{color:var(--c-blue);}',
    '.sn-cell.is-given.is-chain .sn-num{color:var(--ink);}',
    '.sn-cell.is-end-cell .sn-arrow{color:var(--c-yellow);}',
    '.sn-cell.is-last{box-shadow:0 0 0 4px var(--c-yellow);z-index:1;}',
    '.sn-cell.is-ray{background:var(--c-yellow-soft);}',
    '.sn-cell.is-tip{box-shadow:0 0 0 4px var(--c-purple);z-index:2;}',
    '.sn-cell.is-why{box-shadow:0 0 0 4px var(--c-blue);z-index:2;}',
    '.sn-cell.is-wrong{box-shadow:0 0 0 4px var(--c-red);z-index:2;}',
    '.sn-grid.is-solved .sn-cell{background:var(--c-green-soft);border-color:var(--c-green);}',
    '.sn-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.sn-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '.sn-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;max-width:26rem;line-height:1.35;}'
  ].join('');

  BrainGames.register({
    id: 'signpost',
    name: 'שרשרת חצים',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'סדרו את המספרים בשרשרת: כל חץ מצביע לכיוון המספר הבא',
    benefit: 'תכנון קדימה, הסקת מסקנות וקשב',
    instructions: [
      'המספרים מ-1 ועד הסוף (★) יוצרים שרשרת שעוברת בכל המשבצות.',
      'החץ בכל משבצת מצביע לכיוון שבו נמצא המספר הבא: קרוב או רחוק, גם באלכסון.',
      'השרשרת נבנית מה-1: לחצו על משבצת בכיוון החץ של המספר האחרון, והמספר הבא נכתב בה. מספרים שכבר על הלוח מצטרפים לבד.',
      'לחיצה על מספר בשרשרת חוזרת אליו. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // 1 ↘ 2 ↑ 3 → 4 ↓ 5 ← 6 ↓ 7 → 8 → 9;  6–9 given
      //  [1↘][3→][4↓]
      //  [6↓][2↑][5←]
      //  [7→][8→][9★]
      puzzle: { R: 3, C: 3, dir: [3, 2, 4, 4, 0, 6, 2, 2, -1], given: [1, 0, 0, 6, 0, 0, 7, 8, 9], num: [1, 3, 4, 6, 2, 5, 7, 8, 9] },
      steps: [
        { say: 'מסדרים את המספרים 1 עד 9 בשרשרת. החץ בכל משבצת מצביע לכיוון של המספר הבא: קרוב או רחוק.', show: '.sn-grid' },
        { say: 'החץ של ה-1 מצביע באלכסון: לאמצע או לפינה. בפינה יש ★: שם הסוף, ה-9. לכן ה-2 באמצע: לחצו עליה.',
          tap: function (b) { return b.querySelectorAll('.sn-cell')[4]; },
          wait: function (b) { return b.__sn && b.__sn.chain.length >= 2; } },
        { say: 'החץ של ה-2 מצביע למעלה, ושם יש רק משבצת אחת. לחצו עליה: שם ה-3.',
          tap: function (b) { return b.querySelectorAll('.sn-cell')[1]; },
          wait: function (b) { return b.__sn && b.__sn.chain.length >= 3; } },
        { say: 'ה-3 מצביע ימינה: משבצת אחת. לחצו עליה: ה-4.',
          tap: function (b) { return b.querySelectorAll('.sn-cell')[2]; },
          wait: function (b) { return b.__sn && b.__sn.chain.length >= 4; } },
        { say: 'ה-4 מצביע למטה: לאמצעית או ל-★. ה-★ הוא הסוף, אז ה-5 באמצעית. משם השרשרת ממשיכה לבד דרך המספרים שכבר על הלוח.',
          tap: function (b) { return b.querySelectorAll('.sn-cell')[5]; },
          why: 'כל הכבוד! השרשרת שלמה: 1 עד 9. כך פותרים: מכל מספר הולכים בכיוון החץ, ובודקים איזו משבצת מתאימה.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, ray: ray, logicSolve: logicSolve },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' שרשראות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 10)); // not a board played lately
      }

      function play(P) {
        root.innerHTML = '';
        var R = P.R, C = P.C, N = R * C;
        var at = {}; for (var i = 0; i < N; i++) if (P.given[i]) at[P.given[i]] = i;
        var S = { chain: [at[1]] }; // squares in number order, from 1
        root.__sn = S; root.__snP = P; // read by the guided round and the automated tests
        var past = [], done = false, hints = 0, tip = null; // tip: { i (purple), why (blue), wrong }
        var ruled = { key: '', out: {} }; // squares a hint already ruled out for the next number (so it moves on)
        var rays = []; for (i = 0; i < N; i++) rays.push(P.dir[i] < 0 ? [] : ray(R, C, i, P.dir[i]));
        var cells = [];
        for (i = 0; i < N; i++) (function (i) {
          cells.push(el('button', { class: 'sn-cell' + (P.given[i] ? ' is-given' : '') + (P.dir[i] < 0 ? ' is-end-cell' : ''), type: 'button', onclick: function () { tap(i); } }, [
            P.dir[i] < 0 ? el('span', { class: 'sn-arrow sn-star', 'aria-hidden': 'true' }, '★')
              : el('span', { class: 'sn-arrow', 'aria-hidden': 'true', html: ARROW_SVG, style: { transform: 'rotate(' + P.dir[i] * 45 + 'deg)' } }),
            el('span', { class: 'sn-num' })]));
        })(i);
        var grid = el('div', { class: 'sn-grid', style: { '--c': C } }, cells);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var acts = el('div', { class: 'g-actions sn-acts' }, [hintBtn, undoBtn, resetBtn]);
        var rule = el('p', { class: 'sn-rule' }, 'החץ מצביע לכיוון המספר הבא (קרוב או רחוק). הסוף: ★ = ' + N + '.');
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [rule, acts]));
        follow();
        say0();
        draw();
        setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.8rem - ' + (C - 1) * 4 + 'px) / ' + C + '), ' + (C <= 4 ? 6 : 5) + 'rem)', 34); }, 0);

        function last() { return S.chain[S.chain.length - 1]; }
        function k() { return S.chain.length; } // the number at the end of the chain
        // numbers already on the board join the chain by themselves
        function follow() {
          while (k() < N && at[k() + 1] !== undefined && rays[last()].indexOf(at[k() + 1]) !== -1 && S.chain.indexOf(at[k() + 1]) === -1) S.chain.push(at[k() + 1]);
        }
        function say0() {
          if (k() >= N) return;
          if (at[k() + 1] !== undefined && rays[last()].indexOf(at[k() + 1]) === -1) ctx.setStatus('ה-' + (k() + 1) + ' כבר על הלוח, אבל החץ של ה-' + k() + ' לא מצביע אליו: משהו בשרשרת לא נכון. חזרו אחורה (↶ בטל)');
          else ctx.setStatus('איפה ה-' + (k() + 1) + '? לחצו על משבצת בכיוון החץ של ה-' + k() + ' (המסומן בצהוב)');
        }
        function draw() {
          var L = last(), free = rays[L].filter(function (j) { return S.chain.indexOf(j) === -1; });
          cells.forEach(function (b, i) {
            var pos = S.chain.indexOf(i), n = pos >= 0 ? pos + 1 : P.given[i];
            b.lastChild.textContent = n ? String(n) : '';
            b.classList.toggle('is-chain', pos >= 0);
            b.classList.toggle('is-last', !done && i === L);
            b.classList.toggle('is-ray', !done && free.indexOf(i) !== -1);
            b.classList.toggle('is-tip', !!tip && tip.i === i && !tip.wrong);
            b.classList.toggle('is-wrong', !!tip && tip.i === i && !!tip.wrong);
            b.classList.toggle('is-why', !!tip && tip.why === i && tip.i !== i);
            b.setAttribute('aria-label', (n ? n + ', ' : '') + (P.dir[i] < 0 ? 'הסוף' : 'חץ ' + WORDS[P.dir[i]]));
            b.disabled = done;
          });
          grid.classList.toggle('is-solved', done);
          undoBtn.disabled = done || !past.length;
          resetBtn.disabled = done || S.chain.length <= 1 && !past.length;
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done) return;
          tip = null;
          var pos = S.chain.indexOf(i);
          if (pos >= 0) { // back to a number of the chain
            if (pos === S.chain.length - 1) return;
            past.push(S.chain.slice()); S.chain = S.chain.slice(0, pos + 1); ctx.sound('tap'); draw(); say0(); return;
          }
          var L = last();
          if (rays[L].indexOf(i) === -1) { ctx.sound('bad'); ctx.setStatus('המשבצת הזאת לא בכיוון החץ של ה-' + k() + '. המשבצות בכיוון החץ צבועות בצהוב'); draw(); return; }
          if (P.given[i] && P.given[i] !== k() + 1) { ctx.sound('bad'); ctx.setStatus('במשבצת הזאת כבר יש ' + P.given[i] + ', אז ה-' + (k() + 1) + ' לא שם'); draw(); return; }
          if (P.dir[i] < 0 && k() + 1 !== N) { ctx.sound('bad'); ctx.setStatus('זו משבצת הסוף (★): שם רק ה-' + N + ', המספר האחרון'); draw(); return; }
          past.push(S.chain.slice());
          S.chain.push(i); follow();
          ctx.sound('tap');
          draw();
          if (k() === N) { solved(); return; }
          // a dead end: no free square the arrow points to
          if (!rays[last()].some(function (j) { return S.chain.indexOf(j) === -1 && (!P.given[j] || P.given[j] === k() + 1); }))
            ctx.setStatus('ה-' + k() + ' תקוע: בכיוון החץ שלו אין משבצת פנויה. חזרו אחורה (↶ בטל)');
          else say0();
        }
        function undo() { if (done || !past.length) return; S.chain = past.pop(); tip = null; ctx.sound('tap'); draw(); say0(); }
        function reset() { if (done || (S.chain.length <= 1 && !past.length)) return; past.push(S.chain.slice()); S.chain = [at[1]]; follow(); tip = null; ctx.sound('tap'); draw(); say0(); }
        function solved() {
          done = true; tip = null; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('השרשרת שלמה: 1 עד ' + N + '!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }

        /* a hint: a number in the wrong place first (how far back to go); else where the next number goes and why:
           the only square the arrow leaves, a square only this arrow can reach, or 'what if' it went to another
           square (the chain gets stuck, or a square is left that no arrow can reach); else it is said */
        /* put number n at square w (the chain so far: used), then follow what must come: the next number is
           forced when it is on the board, when one square is left in the arrow's way, or when a square only this
           arrow reaches. Returns the first thing that breaks { kind: stuck | lonely | given, at, k, steps } or null */
        function whatIf(used0, w, n) { return whatIfM(P, rays, at, used0, w, n); }
        function hint() {
          if (done) return;
          hints++;
          for (var p = 1; p < S.chain.length; p++) if (P.num[S.chain[p]] !== p + 1) {
            tip = { i: S.chain[p], wrong: true, why: S.chain[p - 1] }; draw();
            var back = S.chain.length - p;
            ctx.setStatus('רמז: ה-' + (p + 1) + ' המסומן באדום לא במקום הנכון. לחצו על ה-' + p + ' (כחול) כדי לחזור אליו' + (back > 1 ? ' (או "↶ בטל")' : ''));
            return;
          }
          var L = last(), n = k() + 1, right = P.num.indexOf(n);
          function say(msg, why) { tip = { i: right, why: why === undefined ? L : why }; draw(); ctx.setStatus('רמז: ' + msg); }
          var used = {}; S.chain.forEach(function (x) { used[x] = 1; });
          var key = S.chain.join(',');
          if (ruled.key !== key) ruled = { key: key, out: {} };
          var cand = rays[L].filter(function (j) { return !used[j] && (!P.given[j] || P.given[j] === n) && (P.dir[j] >= 0 || n === N); });
          var live = cand.filter(function (j) { return !ruled.out[j]; });
          if (live.length === 1) { say('בכיוון החץ של ה-' + (n - 1) + ' (כחול) נשארה רק משבצת אחת שמתאימה' + (live.length < cand.length ? ' (את האחרות כבר שללנו)' : '') + ': שם ה-' + n + '. לחצו עליה.'); return; }
          // a square only the arrow of the last number can reach: the next number is there
          for (var a = 0; a < cand.length; a++) {
            var y = cand[a], others = 0;
            for (var x = 0; x < N; x++) if (x !== L && !used[x] && rays[x].indexOf(y) !== -1) others++;
            if (!others && y === right) { say('לכל משבצת צריך להגיע חץ. למשבצת הסגולה מצביע רק החץ של ה-' + (n - 1) + ' (כחול), אז ה-' + n + ' שם. לחצו עליה.'); return; }
          }
          // what if it went to another square: follow the moves that must come until something breaks
          var wrongs = live.filter(function (j) { return j !== right; }), pick = null;
          for (a = 0; a < wrongs.length; a++) {
            var f = whatIf(used, wrongs[a], n);
            if (f && (!pick || f.steps < pick.f.steps)) pick = { w: wrongs[a], f: f };
          }
          if (pick) {
            ruled.out[pick.w] = 1;
            tip = { i: pick.w, why: pick.f.at }; draw();
            var f2 = pick.f, then = f2.steps ? 'זה יחייב עוד צעדים, ובסוף ' : '';
            ctx.setStatus('רמז: נסו לחשוב: אם ה-' + n + ' יהיה במשבצת הסגולה, ' + then +
              (f2.kind === 'stuck' && f2.at === pick.w ? 'משם אי אפשר להמשיך: בכיוון החץ שלה אין משבצת פנויה'
                : f2.kind === 'stuck' ? 'ה-' + f2.k + ' (כחול) ייתקע: בכיוון החץ שלו לא תהיה משבצת פנויה'
                : f2.kind === 'given' ? 'ה-' + (f2.k + 1) + ' (כחול) כבר על הלוח, אבל החץ של ה-' + f2.k + ' לא יצביע אליו'
                : 'לא יישאר אף חץ שמצביע למשבצת הכחולה, ואי אפשר יהיה להגיע אליה') +
              '. לכן ה-' + n + ' לא שם: ' + (live.length - 1 === 1 ? 'הוא במשבצת האחרת בכיוון החץ.' : 'נסו משבצת אחרת בכיוון החץ.'));
            return;
          }
          say('זה צעד קשה, אז הנה הוא: ה-' + n + ' במשבצת הסגולה. לחצו עליה.');
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
