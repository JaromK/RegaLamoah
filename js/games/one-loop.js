/* לולאה אחת (Slitherlink / Loopy) — draw one closed line along the dots. A number says how many of its four sides have
   line. Tap a side: line, again: ✗ (no line here), again: empty. Every board is solved by the hint's own steps, so a
   hint never has to guess and the answer is the only one. Logic. Untimed. */
(function () {
  'use strict';

  /* n: board side; keep: share of the numbers that stay at least (fewer = harder); deep: the board may need 'what if' */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    function r(a, b, x, y) { return x + (y - x) * (L - a) / (b - a); }
    if (L <= 10) return { n: 4, keep: r(1, 10, 0.95, 0.75), deep: 0, rounds: 3 };
    if (L <= 30) return { n: 5, keep: r(11, 30, 0.85, 0.6), deep: L > 20 ? 1 : 0, rounds: 2 };
    if (L <= 60) return { n: 6, keep: r(31, 60, 0.75, 0.5), deep: L > 40 ? 2 : 1, rounds: 2 };
    return { n: 7, keep: r(61, 100, 0.68, 0.42), deep: L > 80 ? 5 : 3, rounds: 1 };
  }

  // the board's sides and corners: sides lying first (row by row), then standing
  var GEO = {};
  function geo(n) {
    if (GEO[n]) return GEO[n];
    var g = { n: n, H: (n + 1) * n, E: 2 * n * (n + 1), cell: [], ends: [], corner: [], cellsOf: [] }, r, c;
    for (var v = 0; v < (n + 1) * (n + 1); v++) g.corner.push([]);
    function add(e, a, b) { g.ends[e] = [a, b]; g.corner[a].push(e); g.corner[b].push(e); g.cellsOf[e] = []; }
    for (r = 0; r <= n; r++) for (c = 0; c < n; c++) add(r * n + c, r * (n + 1) + c, r * (n + 1) + c + 1);
    for (r = 0; r < n; r++) for (c = 0; c <= n; c++) add(g.H + r * (n + 1) + c, r * (n + 1) + c, (r + 1) * (n + 1) + c);
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
      var es = [r * n + c, g.H + r * (n + 1) + c + 1, (r + 1) * n + c, g.H + r * (n + 1) + c];
      g.cell.push(es); es.forEach(function (e) { g.cellsOf[e].push(r * n + c); });
    }
    return (GEO[n] = g);
  }

  // where every path of line ends: far[corner] = the other end (for the ends of a path), or the closed loop found
  function paths(g, E) {
    var par = []; for (var v = 0; v < g.corner.length; v++) par.push(v);
    function root(x) { while (par[x] !== x) x = par[x] = par[par[x]]; return x; }
    var loop = false, on = 0;
    for (var e = 0; e < g.E; e++) if (E[e] === 1) { on++; var a = root(g.ends[e][0]), b = root(g.ends[e][1]); if (a === b) loop = true; else par[a] = b; }
    return { root: root, loop: loop, on: on };
  }
  // sides: 1 line, -1 no line, 0 not known. The next sure step from what is known, easiest reasons first, or
  // { bad } when the board cannot be finished
  function count(E, es) { var on = 0, un = 0; for (var k = 0; k < es.length; k++) { if (E[es[k]] === 1) on++; else if (!E[es[k]]) un++; } return { on: on, un: un }; }
  function free(E, es) { return es.filter(function (e) { return !E[e]; }); }
  function next(g, nums, E) {
    var i, k, found = null;
    for (i = 0; i < nums.length; i++) if (nums[i] >= 0) {
      k = count(E, g.cell[i]);
      if (k.on > nums[i]) return { bad: 'over', cell: i };
      if (k.on + k.un < nums[i]) return { bad: 'few', cell: i };
      if (k.un && (!found || found.v < 0)) { // a step that draws line comes before one that marks ✕
        if (k.on === nums[i]) found = found || { es: free(E, g.cell[i]), v: -1, why: 'full', cell: i };
        else if (k.on + k.un === nums[i]) found = { es: free(E, g.cell[i]), v: 1, why: 'need', cell: i };
      }
    }
    for (i = 0; i < g.corner.length; i++) {
      k = count(E, g.corner[i]);
      if (k.on > 2) return { bad: 'cross', corner: i };
      if (k.on === 1 && !k.un) return { bad: 'dead', corner: i };
      if (k.un && (!found || found.v < 0)) {
        if (k.on === 2) found = found || { es: free(E, g.corner[i]), v: -1, why: 'passed', corner: i };
        else if (k.on === 1 && k.un === 1) found = { es: free(E, g.corner[i]), v: 1, why: 'goon', corner: i };
        else if (!k.on && k.un === 1) found = found || { es: free(E, g.corner[i]), v: -1, why: 'alone', corner: i };
      }
    }
    var p = paths(g, E);
    if (p.loop) {
      var whole = nums.every(function (x, i) { return x < 0 || count(E, g.cell[i]).on === x; }) && one(g, E);
      return whole ? { done: true } : { bad: 'small' };
    }
    if (found) return found;
    for (var e = 0; e < g.E; e++) if (!E[e] && p.root(g.ends[e][0]) === p.root(g.ends[e][1])) { // this side would close a loop
      E[e] = 1;
      var good = one(g, E) && nums.every(function (x, i) { return x < 0 || count(E, g.cell[i]).on === x; });
      E[e] = 0;
      if (!good) return { es: [e], v: -1, why: 'close' };
    }
    return null;
  }
  // is all the line one closed loop?
  function one(g, E) {
    var p = paths(g, E), r = -1;
    if (!p.on) return false;
    for (var v = 0; v < g.corner.length; v++) { var k = count(E, g.corner[v]).on; if (k && k !== 2) return false; if (k) { if (r < 0) r = p.root(v); else if (p.root(v) !== r) return false; } }
    return true;
  }
  // everything that follows; returns the last word: null (stuck), { done } or { bad }; steps = how many were needed
  function follow(g, nums, E) {
    for (var steps = 0; ; steps++) {
      var s = next(g, nums, E);
      if (!s || s.bad || s.done) return s ? { bad: s.bad, done: s.done, cell: s.cell, corner: s.corner, steps: steps } : null;
      s.es.forEach(function (e) { E[e] = s.v; });
    }
  }
  // 'what if': a side that cannot be line (or cannot be empty), with the shortest way to see it
  function whatIf(g, nums, E, quick) {
    var best = null;
    for (var e = 0; e < g.E; e++) if (!E[e]) {
      // only sides beside something known: that is where a person looks
      var near = g.ends[e].some(function (v) { return count(E, g.corner[v]).on; }) || g.cellsOf[e].some(function (i) { return nums[i] >= 0; });
      if (!near) continue;
      for (var v = 1; v >= -1; v -= 2) {
        var T = E.slice(); T[e] = v;
        var f = follow(g, nums, T);
        if (f && f.bad && (!best || f.steps < best.f.steps)) { best = { e: e, v: -v, f: f }; if (quick || f.steps < 2) return best; }
      }
    }
    return best;
  }
  // solved by the hint's own steps, with at most `deep` times 'what if'? returns the sides or null
  function solve(g, nums, deep) {
    var E = []; for (var i = 0; i < g.E; i++) E.push(0);
    for (var used = 0; ;) {
      var f = follow(g, nums, E);
      if (f && f.bad) return null;
      if (f && f.done) return E.map(function (x) { return x === 1 ? 1 : -1; });
      if (used++ >= deep) return null;
      var w = whatIf(g, nums, E, true);
      if (!w) return null;
      E[w.e] = w.v;
    }
  }

  // a blob of squares without holes; the loop is its edge
  function blob(n, rnd) {
    var In = {}, start = rnd.randInt(0, n * n - 1), size = 1; In[start] = 1;
    function at(r, c) { return r >= 0 && c >= 0 && r < n && c < n && In[r * n + c] ? 1 : 0; }
    var want = Math.round(n * n * (0.5 + rnd.randInt(0, 12) / 100));
    for (var guard = 0; size < want && guard < 900; guard++) {
      var i = rnd.randInt(0, n * n - 1), r = Math.floor(i / n), c = i % n;
      if (In[i]) continue;
      var ring = [at(r - 1, c), at(r - 1, c + 1), at(r, c + 1), at(r + 1, c + 1), at(r + 1, c), at(r + 1, c - 1), at(r, c - 1), at(r - 1, c - 1)], turns = 0;
      for (var k = 0; k < 8; k++) if (ring[k] !== ring[(k + 1) % 8]) turns++;
      var sides = ring[0] + ring[2] + ring[4] + ring[6];
      if (turns !== 2 || !sides || (sides > 1 && guard < 600)) continue; // thin arms first: a longer line
      In[i] = 1; size++;
    }
    return In;
  }
  function makePuzzle(sp, rnd) {
    var g = geo(sp.n), best = null;
    for (var t = 0; t < 12; t++) {
      var In = blob(sp.n, rnd), sol = [];
      for (var e = 0; e < g.E; e++) { var k = 0; g.cellsOf[e].forEach(function (i) { if (In[i]) k++; }); sol.push(k === 1 ? 1 : -1); }
      var nums = g.cell.map(function (es) { return count(sol, es).on; });
      if (!solve(g, nums, sp.deep)) continue;
      var left = nums.length, min = Math.round(nums.length * sp.keep);
      rnd.shuffle(nums.map(function (_, i) { return i; })).forEach(function (i) {
        if (left <= min) return;
        var was = nums[i]; nums[i] = -1;
        if (solve(g, nums, sp.deep)) left--; else nums[i] = was;
      });
      var P = { n: sp.n, nums: nums, sol: sol };
      if (left <= min + 1) return P;
      if (!best || left < best.left) best = { P: P, left: left };
    }
    return best ? best.P : makePuzzle({ n: sp.n, keep: 1, deep: 5 }, rnd);
  }

  var css = [
    '.lp-grid{--cell:3.6rem;position:relative;width:calc(var(--cell) * (var(--n) + .5));height:calc(var(--cell) * (var(--n) + .5));direction:ltr;flex:none;touch-action:manipulation;}',
    '.lp-num{position:absolute;width:var(--cell);height:var(--cell);left:calc(var(--cell) * (var(--c) + .25));top:calc(var(--cell) * (var(--r) + .25));display:grid;place-items:center;',
    'font-family:var(--font-display);font-weight:900;font-size:calc(var(--cell) * .5);color:var(--ink);}',
    '.lp-num b{display:grid;place-items:center;width:1.45em;height:1.45em;border-radius:50%;font-weight:900;}',
    '.lp-num.is-ok b{color:var(--c-green);}.lp-num.is-over b{color:#fff;background:var(--c-red);}.lp-num.is-why b{box-shadow:0 0 0 4px var(--c-blue);}',
    '.lp-side{position:absolute;width:var(--cell);height:var(--cell);padding:0;margin:0;border:0;background:none;cursor:pointer;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);-webkit-tap-highlight-color:transparent;}',
    '.lp-side.h{left:calc(var(--cell) * (var(--c) + .25));top:calc(var(--cell) * (var(--r) - .25));}',
    '.lp-side.v{left:calc(var(--cell) * (var(--c) - .25));top:calc(var(--cell) * (var(--r) + .25));}',
    '.lp-side i{position:absolute;left:6%;right:6%;top:calc(50% - 2px);height:4px;border-radius:4px;background:var(--line);}',
    '.lp-side.v i{left:calc(50% - 2px);right:auto;width:4px;top:6%;bottom:6%;height:auto;}',
    '.lp-side.is-on i{background:var(--c-blue);left:0;right:0;top:calc(50% - 5px);height:10px;}',
    '.lp-side.v.is-on i{left:calc(50% - 5px);right:auto;width:10px;top:0;bottom:0;height:auto;}',
    '.lp-side.is-no i{background:none;}',
    '.lp-side.is-no::after{content:"✕";position:absolute;inset:0;display:grid;place-items:center;font-weight:900;font-size:calc(var(--cell) * .32);color:var(--ink-soft);}',
    '.lp-side.is-tip::before,.lp-side.is-wrong::before{content:"";position:absolute;left:12%;right:12%;top:36%;bottom:36%;border-radius:999px;border:4px solid var(--c-purple);background:var(--c-purple-soft);}',
    '.lp-side.v.is-tip::before,.lp-side.v.is-wrong::before{left:36%;right:36%;top:12%;bottom:12%;}',
    '.lp-side.is-wrong::before{border-color:var(--c-red);background:var(--c-red-soft);}',
    '.lp-side:focus-visible{outline:none;}.lp-side:focus-visible i{box-shadow:0 0 0 4px var(--focus);}',
    '.lp-dot{position:absolute;width:12px;height:12px;border-radius:50%;background:var(--ink);left:calc(var(--cell) * (var(--c) + .25) - 6px);top:calc(var(--cell) * (var(--r) + .25) - 6px);pointer-events:none;}',
    '.lp-dot.is-why{box-shadow:0 0 0 5px var(--c-blue);}',
    '.lp-grid.is-solved .lp-side.is-on i{background:var(--c-green);}.lp-grid.is-solved .lp-side.is-no::after{content:"";}',
    '.lp-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.lp-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '.lp-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;max-width:26rem;line-height:1.35;}'
  ].join('');

  function side(k) { return function (b) { return b.querySelectorAll('.lp-side')[k]; }; }
  function isOn(k) { return function (b) { return b.__lp && b.__lp.E[k] === 1; }; }

  BrainGames.register({
    id: 'one-loop',
    name: 'לולאה אחת',
    skill: 'classic',
    isNew: true,
    maxLevel: 100,
    tagline: 'ציירו קו סגור אחד סביב המספרים',
    benefit: 'הסקת מסקנות, סבלנות וראייה מרחבית',
    instructions: [
      'מציירים קו מנקודה לנקודה, עד שמתקבלת לולאה אחת סגורה. הקו לא מתפצל, לא חוצה את עצמו ואין לו קצוות.',
      'מספר אומר בכמה מארבעת הצדדים שלו עובר הקו: 0 זה אף צד, 3 זה שלושה צדדים. משבצת בלי מספר: לא ידוע. מספר שהסתדר נהיה ירוק.',
      'לחיצה בין שתי נקודות מציירת קו. לחיצה שנייה מסמנת ✕ (כאן אין קו, סימן שעוזר לזכור). לחיצה שלישית מוחקת.',
      'צריך לולאה אחת בלבד: שתי לולאות נפרדות זה לא פתרון. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // 2 × 2. The loop goes round three squares: all but the bottom right one
      //  2 3
      //  3 2
      puzzle: { n: 2, nums: [2, 3, 3, 2], sol: [1, 1, -1, 1, 1, -1, 1, -1, 1, 1, 1, -1], E: [1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0] },
      steps: [
        { say: 'מציירים קו מנקודה לנקודה, עד שמתקבלת לולאה אחת סגורה, כמו גדר. חלק מהקו כבר מצויר בכחול.', show: '.lp-grid' },
        { say: 'המספר אומר בכמה מארבעת הצדדים שלו עובר הקו. ל-2 הזה כבר יש שני צדדים עם קו, ולכן הוא ירוק.', show: function (b) { return b.querySelectorAll('.lp-num')[0]; } },
        { say: 'ל-2 יש כבר כל הקו שלו, אז בשני הצדדים האחרים שלו אין קו. לחצו פעמיים על הצד המסומן: פעם אחת לקו, ופעם שנייה ל-✕.', tap: side(2), wait: function (b) { return b.__lp && b.__lp.E[2] === -1; } },
        { say: 'ל-3 הזה חסר צד אחד: ✕ למעלה, אז הקו עובר בשלושת האחרים. לחצו על הצד המסומן.',
          mark: function (b) { return { boxes: [[b.querySelectorAll('.lp-num')[2]]] }; }, tap: side(10), wait: isOn(10),
          why: 'עכשיו ל-3 יש שלושה צדדים, והוא ירוק.' },
        { say: 'לקו אסור להיגמר באמצע, הוא תמיד ממשיך. מהפינה העליונה ממשיכים ימינה. לחצו.', tap: side(1), wait: isOn(1) },
        { say: 'ויורדים בצד ימין.', tap: side(8), wait: isOn(8) },
        { say: 'נשארו שני הקצוות של הקו. לחצו כאן, והלולאה תיסגר.', tap: side(3), wait: isOn(3),
          why: 'כל הכבוד! קו אחד סגור, בלי קצוות, וכל המספרים ירוקים.' }
      ]
    },
    _model: { spec: spec, geo: geo, makePuzzle: makePuzzle, solve: solve, next: next, follow: follow, whatIf: whatIf, count: count, one: one },
    start: function (root, ctx) {
      var el = ctx.el, sp = spec(ctx.level), ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'סגרתם ' + ROUNDS + (ROUNDS === 1 ? ' לולאה' : ' לולאות') }); return; }
        ctx.setProgress(round, ROUNDS);
        if (ctx.tutorial) { play(JSON.parse(JSON.stringify(ctx.tutorial.puzzle))); return; }
        root.innerHTML = ''; ctx.setStatus('מכינים לוח…');
        setTimeout(function () { if (ctx.isActive()) play(ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 6)); }, 40);
      }

      function play(P) {
        root.innerHTML = '';
        var n = P.n, g = geo(n), S = { E: P.E ? P.E.slice() : g.ends.map(function () { return 0; }) }, first = S.E.slice();
        root.__lp = S; root.__lpP = P; // read by the guided round and the automated tests
        var past = [], done = false, tip = null, kids = [], nums = [], sides = [], dots = [], v;
        P.nums.forEach(function (x, i) {
          var b = el('span', { class: 'lp-num', style: { '--r': Math.floor(i / n), '--c': i % n } }, el('b', null, x < 0 ? '' : String(x)));
          nums.push(b); kids.push(b);
        });
        for (var e = 0; e < g.E; e++) (function (e) {
          var h = e < g.H, r = h ? Math.floor(e / n) : Math.floor((e - g.H) / (n + 1)), c = h ? e % n : (e - g.H) % (n + 1);
          var b = el('button', { class: 'lp-side', type: 'button', 'data-e': e, style: { '--r': r, '--c': c }, onclick: function () { tap(e); } }, el('i'));
          b.__name = (h ? 'קו שוכב, שורה ' : 'קו עומד, שורה ') + (r + 1) + ', טור ' + (c + 1); b.__cls = 'lp-side ' + (h ? 'h' : 'v');
          sides.push(b); kids.push(b);
        })(e);
        for (v = 0; v < g.corner.length; v++) { var d = el('span', { class: 'lp-dot', style: { '--r': Math.floor(v / (n + 1)), '--c': v % (n + 1) } }); dots.push(d); kids.push(d); }
        var grid = el('div', { class: 'lp-grid', style: { '--n': n } }, kids);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [el('p', { class: 'lp-rule' }, 'מספר = בכמה מהצדדים שלו עובר הקו. לחיצה: קו, שוב: ✕, שוב: ריק.'),
          el('div', { class: 'g-actions lp-acts' }, [hintBtn, undoBtn, resetBtn])]));
        say(); draw();
        function fit() { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.8rem) / ' + (n + 0.5) + '), ' + (n <= 4 ? 5 : 4.6) + 'rem)', 34); }
        fit(); setTimeout(fit, 0);

        function say() { ctx.setStatus(S.E.some(function (x) { return x === 1; }) ? 'המשיכו את הקו עד שייסגר ללולאה אחת' : 'לחצו בין שתי נקודות כדי לצייר קו'); }
        function draw() {
          sides.forEach(function (b, e) {
            var x = S.E[e];
            b.className = b.__cls + (x === 1 ? ' is-on' : x === -1 ? ' is-no' : '') + (tip && tip.es.indexOf(e) !== -1 ? (tip.wrong ? ' is-wrong' : ' is-tip') : '');
            b.setAttribute('aria-label', b.__name + ': ' + (x === 1 ? 'יש קו' : x === -1 ? 'מסומן שאין קו' : 'ריק')); b.disabled = done;
          });
          nums.forEach(function (b, i) {
            var on = count(S.E, g.cell[i]).on;
            b.className = 'lp-num' + (P.nums[i] < 0 ? '' : on === P.nums[i] ? ' is-ok' : on > P.nums[i] ? ' is-over' : '') + (tip && tip.cell === i ? ' is-why' : '');
          });
          dots.forEach(function (d, v) { d.classList.toggle('is-why', !!tip && tip.corner === v); });
          grid.classList.toggle('is-solved', done);
          undoBtn.disabled = done || !past.length; resetBtn.disabled = done || !past.length; hintBtn.disabled = done;
        }
        function tap(e) {
          if (done) return;
          past.push(S.E.slice()); tip = null;
          S.E[e] = S.E[e] === 0 ? 1 : S.E[e] === 1 ? -1 : 0;
          ctx.sound('tap'); draw();
          if (one(g, S.E)) {
            if (P.nums.every(function (x, i) { return x < 0 || count(S.E, g.cell[i]).on === x; })) return win();
            ctx.setStatus('הלולאה סגורה, אבל לא כל המספרים ירוקים. מחקו חלק מהקו והמשיכו'); return;
          }
          if (S.E[e] === 1) {
            if (paths(g, S.E).loop) { ctx.setStatus('נסגרה לולאה קטנה, ויש עוד קו מחוץ לה. צריך לולאה אחת בלבד'); return; }
            var over = g.cellsOf[e].filter(function (i) { return P.nums[i] >= 0 && count(S.E, g.cell[i]).on > P.nums[i]; })[0];
            if (over !== undefined) { ctx.setStatus('יש יותר מדי קו סביב המספר ' + P.nums[over] + ' (האדום)'); return; }
            if (g.ends[e].some(function (v) { return count(S.E, g.corner[v]).on > 2; })) { ctx.setStatus('הקו לא יכול להתפצל: מכל נקודה יוצאים רק שני קווים'); return; }
          }
          say();
        }
        function win() {
          done = true; good++; draw();
          ctx.setStatus('הלולאה נסגרה, וכל המספרים מסתדרים!');
          ctx.feedback(true).then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        function undo() { if (done || !past.length) return; S.E = past.pop(); tip = null; ctx.sound('tap'); draw(); say(); }
        function reset() { if (done) return; past.push(S.E.slice()); S.E = first.slice(); tip = null; ctx.sound('tap'); draw(); say(); }

        /* a hint: a wrong line (or ✕) first; else the next sure step, with its reason in blue; else 'what if' */
        function hint() {
          if (done) return;
          for (var e = 0; e < g.E; e++) if (S.E[e] && S.E[e] !== P.sol[e]) {
            tip = { es: [e], wrong: true }; draw();
            ctx.setStatus(S.E[e] === 1 ? 'רמז: במקום המסומן באדום אין קו. לחצו עליו פעם אחת, והוא יהפוך ל-✕' : 'רמז: ה-✕ המסומן באדום לא נכון: דווקא עובר שם קו. לחצו עליו פעמיים'); return;
          }
          var s = next(g, P.nums, S.E.slice()), num = s && s.cell !== undefined ? P.nums[s.cell] : 0;
          var many = s && s.es && s.es.length > 1, taps = many ? ' לחצו על כל אחד מהם' : ' לחצו עליו', x2 = many ? ' לחצו פעמיים על כל אחד מהם (✕)' : ' לחצו עליו פעמיים (✕)';
          if (s && s.es) {
            tip = { es: s.es, cell: s.cell, corner: s.corner }; draw();
            ctx.setStatus('רמז: ' + (
              s.why === 'full' ? (num === 0 ? 'סביב 0 אין קו בכלל.' : 'ל-' + num + ' הכחול כבר יש כל הקו שלו.') + (many ? ' בצדדים הסגולים אין קו.' : ' בצד הסגול אין קו.') + x2
              : s.why === 'need' ? 'ל-' + num + ' הכחול נשארו בדיוק מספיק צדדים, אז הקו עובר ' + (many ? 'בכל הסגולים.' : 'בסגול.') + taps
              : s.why === 'passed' ? 'בנקודה הכחולה הקו כבר עובר, והוא לא מתפצל. ' + (many ? 'בסגולים אין קו.' : 'בסגול אין קו.') + x2
              : s.why === 'goon' ? 'הקו הגיע לנקודה הכחולה וחייב להמשיך. נשארה לו רק דרך אחת, הסגולה.' + taps
              : s.why === 'alone' ? 'לנקודה הכחולה נשארה רק דרך אחת. קו שייכנס אליה לא יוכל לצאת, אז בסגול אין קו.' + x2
              : 'קו בסגול היה סוגר לולאה לפני שכל המספרים והקווים בפנים. לכן אין שם קו.' + x2));
            return;
          }
          var w = whatIf(g, P.nums, S.E), f = w && w.f;
          if (w) {
            tip = { es: [w.e], cell: f.cell, corner: f.corner }; draw();
            ctx.setStatus('רמז: נסו לחשוב: אם ' + (w.v === 1 ? 'לא יהיה קו בסגול' : 'יהיה קו בסגול') + ', ' + (f.steps ? 'זה יחייב עוד צעדים, ובסוף ' : '') + (
              f.bad === 'over' ? 'סביב המספר הכחול יהיה יותר מדי קו' : f.bad === 'few' ? 'למספר הכחול לא יישאר מספיק קו'
              : f.bad === 'cross' ? 'הקו יתפצל בנקודה הכחולה' : f.bad === 'dead' ? 'הקו ייתקע בנקודה הכחולה' : 'תיסגר לולאה קטנה מדי') +
              '. לכן ' + (w.v === 1 ? 'יש שם קו. לחצו עליו' : 'אין שם קו. לחצו עליו פעמיים (✕)'));
            return;
          }
          for (e = 0; e < g.E; e++) if (!S.E[e] && P.sol[e] === 1) break;
          tip = { es: [e] }; draw(); ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: הקו עובר בסגול. לחצו עליו');
        }
      }
      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
