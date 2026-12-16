/* כתרים — the board is split into coloured areas. Put one crown in every row, every column and every area, and no
   two crowns may touch, not even at a corner. Every puzzle has exactly one solution. Logic. Untimed. */
(function () {
  'use strict';

  // area colours: soft fills (the crowns stay clear on them) with thick borders between areas
  var FILL = ['var(--c-red-soft)', 'var(--c-blue-soft)', 'var(--c-yellow-soft)', 'var(--c-green-soft)', 'var(--c-purple-soft)',
    'var(--c-black-soft)', 'var(--perception-soft)', 'var(--executive-soft)', 'var(--cr-brown)'];
  var AREA = ['האדום', 'הכחול', 'הצהוב', 'הירוק', 'הסגול', 'האפור', 'הוורוד', 'הכתום', 'החום']; // 9 for the 9 × 9 boards

  /* Level 1–50: n = board side (and number of crowns). */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    return { n: L <= 8 ? 5 : L <= 20 ? 6 : L <= 35 ? 7 : L <= 50 ? 8 : 9 }; // 51–100: 9 × 9
  }

  // all ways to put n crowns, one per row and column, none touching, each area once (stop at `limit`)
  function solve(area, n, limit) {
    var out = [], col = [], usedC = {}, usedA = {};
    (function go(r) {
      if (out.length >= limit) return;
      if (r === n) { out.push(col.slice()); return; }
      for (var c = 0; c < n; c++) {
        if (usedC[c] || usedA[area[r][c]]) continue;
        if (r > 0 && Math.abs(col[r - 1] - c) <= 1) continue;
        col[r] = c; usedC[c] = usedA[area[r][c]] = true;
        go(r + 1);
        usedC[c] = usedA[area[r][c]] = false;
      }
    })(0);
    return out;
  }
  function makePuzzle(sp, rnd) {
    var n = sp.n;
    for (var attempt = 0; attempt < 400; attempt++) {
      // crowns: a random placement with no two touching
      var col = null;
      for (var t = 0; t < 50 && !col; t++) {
        var p = rnd.shuffle(Array.apply(null, { length: n }).map(function (_, i) { return i; }));
        if (p.every(function (c, r) { return r === 0 || Math.abs(p[r - 1] - c) > 1; })) col = p;
      }
      if (!col) continue;
      // areas grow from each crown, one square at a time, at uneven speeds (small areas make the puzzle unique)
      var area = Array.apply(null, { length: n }).map(function () { return Array.apply(null, { length: n }).map(function () { return -1; }); });
      var weight = col.map(function () { return rnd.randInt(1, 9); });
      col.forEach(function (c, r) { area[r][c] = r; });
      var left = n * n - n;
      while (left > 0) {
        var a = (function () { var total = weight.reduce(function (s, w) { return s + w; }, 0), x = rnd.randInt(1, total); for (var i = 0; i < n; i++) { x -= weight[i]; if (x <= 0) return i; } return n - 1; })();
        var edge = [];
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (area[r][c] === -1) {
          if ((r > 0 && area[r - 1][c] === a) || (r < n - 1 && area[r + 1][c] === a) || (c > 0 && area[r][c - 1] === a) || (c < n - 1 && area[r][c + 1] === a)) edge.push([r, c]);
        }
        if (!edge.length) { weight[a] = 0; if (weight.every(function (w) { return !w; })) break; continue; }
        var e = rnd.pick(edge); area[e[0]][e[1]] = a; left--;
      }
      if (left > 0) continue;
      // a second answer: move one of its squares into a neighbouring area, until the crowns have one answer only
      for (var fix = 0; fix < 80; fix++) {
        var sols = solve(area, n, 2);
        if (sols.length === 1) break;
        var alt = sols[0].join() === col.join() ? sols[1] : sols[0];
        if (!moveOne(area, n, col, alt, rnd)) break;
      }
      if (solve(area, n, 2).length !== 1) continue;
      var P = { n: n, area: area, sol: col };
      if (hardSteps(P) > (sp.hard === undefined ? 3 : sp.hard)) continue; // the hint's own logic solves it, with few long 'what if'
      return P;
    }
    return null;
  }
  // move a square of the other answer's crowns (not one of the answer's) into a neighbouring area; false when none can
  function moveOne(area, n, col, alt, rnd) {
    var rows = rnd.shuffle(alt.map(function (_, r) { return r; }).filter(function (r) { return alt[r] !== col[r]; }));
    for (var k = 0; k < rows.length; k++) {
      var r = rows[k], c = alt[r], a = area[r][c];
      if (col[r] === c) continue;
      if (col.some(function (cc, rr) { return rr === r && cc === c; })) continue;
      var nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(function (q) { return q[0] >= 0 && q[1] >= 0 && q[0] < n && q[1] < n && area[q[0]][q[1]] !== a; });
      if (!nb.length) continue;
      area[r][c] = -2; // is the old area still in one piece without it?
      var cells = [], seen = {}, start = null;
      for (var rr = 0; rr < n; rr++) for (var cc = 0; cc < n; cc++) if (area[rr][cc] === a) { cells.push(rr * n + cc); if (!start) start = [rr, cc]; }
      var stack = start ? [start] : [], cnt = 0; if (start) seen[start[0] * n + start[1]] = 1;
      while (stack.length) { var q = stack.pop(); cnt++; [[q[0] - 1, q[1]], [q[0] + 1, q[1]], [q[0], q[1] - 1], [q[0], q[1] + 1]].forEach(function (x) {
        if (x[0] >= 0 && x[1] >= 0 && x[0] < n && x[1] < n && area[x[0]][x[1]] === a && !seen[x[0] * n + x[1]]) { seen[x[0] * n + x[1]] = 1; stack.push(x); } }); }
      if (!cells.length || cnt !== cells.length) { area[r][c] = a; continue; }
      var to = rnd.pick(nb); area[r][c] = area[to[0]][to[1]];
      return true;
    }
    return false;
  }
  // how many steps the hint can only give as a long 'what if' (or say), solving from an empty board
  function hardSteps(P) {
    var G = groupsOf(P), K = P.sol.map(function () { return 0; }).concat(Array(P.n * P.n - P.n).fill(0)), hard = 0;
    for (var t = 0; t < 400; t++) {
      if (K.filter(function (v) { return v === 2; }).length === P.n) return hard;
      var st = nextStep(P, K.slice(), G);
      if (!st) { hard += 2; var j = P.sol.map(function (c, r) { return r * P.n + c; }).filter(function (x) { return K[x] !== 2; })[0]; K[j] = 2; continue; }
      if (st.kind === 'deep') hard++;
      K[st.i] = st.v;
    }
    return 99;
  }

  /* the hint's logic. K[i]: 0 open, 1 ✗, 2 crown. Groups: the rows, the columns and the areas */
  function groupsOf(P) {
    var n = P.n, out = [];
    for (var r = 0; r < n; r++) out.push({ kind: 'r', cells: Array.apply(null, { length: n }).map(function (_, c) { return r * n + c; }) });
    for (var c = 0; c < n; c++) out.push({ kind: 'c', cells: Array.apply(null, { length: n }).map(function (_, rr) { return rr * n + c; }) });
    for (var a = 0; a < n; a++) {
      var cs = []; for (var k = 0; k < n * n; k++) if (P.area[Math.floor(k / n)][k % n] === a) cs.push(k);
      out.push({ kind: 'a', a: a, cells: cs });
    }
    return out;
  }
  function clashOf(P, i, j) {
    var n = P.n, ri = Math.floor(i / n), ci = i % n, rj = Math.floor(j / n), cj = j % n;
    return ri === rj || ci === cj || P.area[ri][ci] === P.area[rj][cj] || (Math.abs(ri - rj) <= 1 && Math.abs(ci - cj) <= 1);
  }
  // squares where a crown can still go: open, and no crown rules them out
  function freeOf(P, K, i) {
    if (K[i]) return false;
    for (var j = 0; j < K.length; j++) if (K[j] === 2 && clashOf(P, i, j)) return false;
    return true;
  }
  function openGroups(P, K, G) {
    return G.filter(function (g) { return !g.cells.some(function (i) { return K[i] === 2; }); });
  }
  /* put the crowns that must go (a group with one free square) until none is left; { bad: group } when a group
     has no free square left; steps: the crowns put. K is changed in place */
  function follow(P, K, G) {
    var steps = 0;
    for (;;) {
      var og = openGroups(P, K, G), put = -1;
      for (var k = 0; k < og.length; k++) {
        var fr = og[k].cells.filter(function (i) { return freeOf(P, K, i); });
        if (!fr.length) return { bad: og[k], steps: steps };
        if (fr.length === 1 && put < 0) put = fr[0];
      }
      if (put < 0) return { steps: steps };
      K[put] = 2; steps++;
    }
  }
  /* the next step, as the hint teaches it: { i, v (1 ✗ / 2 crown), kind: 'one' | 'if' | 'deep' | 'said', g (the
     group that decides it) }. Assumes every mark in K is right */
  function nextStep(P, K, G) {
    var og = openGroups(P, K, G);
    for (var k = 0; k < og.length; k++) {
      var fr = og[k].cells.filter(function (i) { return freeOf(P, K, i); });
      if (fr.length === 1) return { i: fr[0], v: 2, kind: 'one', g: og[k] };
    }
    // what if a crown were here: a group would be left with no free square (at once, or after the crowns that must follow)
    var best = null;
    for (var i = 0; i < K.length; i++) if (freeOf(P, K, i)) for (var v = 2; v >= 1; v--) {
      var T = K.slice(); T[i] = v;
      var f = follow(P, T, G);
      if (f.bad === undefined) continue;
      var A = K.slice(); A[i] = 3 - v; // the answer: does a group then have one square left (a plain step next)?
      var opens = openGroups(P, A, G).some(function (g) { return g.cells.filter(function (x) { return freeOf(P, A, x); }).length === 1; }) ? 1 : 0;
      var score = (f.steps ? 0 : 4) + opens * 2 + (v === 2 ? 1 : 0);
      if (!best || score > best.score || (score === best.score && f.steps < best.steps)) best = { i: i, v: 3 - v, kind: f.steps ? 'deep' : 'if', g: f.bad, steps: f.steps, score: score, tried: v };
    }
    if (best) return best;
    return null;
  }

  var css = [
    ':root{--cr-brown:#dcc2a0;}@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--cr-brown:#4a3622;}}:root[data-theme="dark"]{--cr-brown:#4a3622;}',
    /* the square's side (--cell) is set by ctx.fitSize to the room the screen has */
    '.cr-grid{--n:6;--cell:3rem;display:grid;grid-template-columns:repeat(var(--n),var(--cell));grid-auto-rows:var(--cell);direction:ltr;flex:none;',
    'border:3px solid var(--ink);border-radius:8px;overflow:hidden;}',
    '.cr-cell{width:var(--cell);height:var(--cell);min-width:0;border:1px solid rgba(0,0,0,.12);padding:0;cursor:pointer;display:grid;place-items:center;',
    'font-size:calc(var(--cell) * .52);line-height:1;color:var(--ink);}',
    '.cr-cell.bt{border-top:3px solid var(--ink);}.cr-cell.bb{border-bottom:3px solid var(--ink);}.cr-cell.bl{border-left:3px solid var(--ink);}.cr-cell.br{border-right:3px solid var(--ink);}',
    '.cr-cell.is-x{color:var(--ink-soft);font-size:calc(var(--cell) * .4);}',
    '.cr-cell.is-auto{opacity:.85;}',
    '.cr-cell.is-bad{box-shadow:inset 0 0 0 4px var(--c-yellow);}',
    '.cr-cell.is-tip{box-shadow:inset 0 0 0 4px var(--c-purple);}',
    '.cr-cell.is-wrong{box-shadow:inset 0 0 0 4px var(--c-red);}',
    '.cr-cell.is-why{box-shadow:inset 0 0 0 4px var(--c-blue);}',
    '.cr-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;max-width:28rem;line-height:1.35;}',
    /* a phone: the rule in one short line, so the 9 × 9 board and a three-line hint fit */
    '.cr-short{display:none;}@media (max-width:600px){.cr-long{display:none;}.cr-short{display:inline;}}',
    '.cr-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:28rem;}.cr-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'crowns',
    maxLevel: 100,
    name: 'כתרים',
    skill: 'logic',
    tagline: 'כתר אחד בכל שורה, טור ואזור צבע',
    benefit: 'חשיבה לוגית ותכנון',
    instructions: [
      'הלוח מחולק לאזורים צבעוניים. שימו כתר 👑 אחד בכל שורה, בכל טור ובכל אזור.',
      'שני כתרים לא נוגעים זה בזה, גם לא באלכסון.',
      'לחיצה על משבצת: פעם אחת ✗ (אין כאן כתר), פעם שנייה 👑, פעם שלישית ריקה.',
      'כלל שנשבר מסומן בצהוב. יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      puzzle: { n: 4, area: [[0, 0, 1, 1], [0, 0, 1, 1], [2, 3, 3, 1], [3, 3, 3, 3]], sol: [1, 3, 0, 2] },
      steps: [
        { say: 'שמים כתר 👑 אחד בכל שורה, בכל טור ובכל אזור צבע. ושני כתרים לא נוגעים זה בזה, גם לא באלכסון.', show: '.cr-grid' },
        { say: 'המשבצת המסומנת היא אזור שלם לבד. אז הכתר של האזור הזה חייב להיות בה. לחצו עליה פעמיים (פעם אחת = ✗ "אין כתר", פעמיים = כתר).',
          tap: function (b) { return b.querySelectorAll('.cr-cell')[8]; }, wait: function (b) { var c = b.querySelectorAll('.cr-cell')[8]; return !!c && c.textContent.trim() === '👑'; },
          why: 'נכון! לאזור של משבצת אחת אין מקום אחר.' },
        /* the area of 4 squares at the top left: the crown's ✗ (shown by themselves) leave one square */
        { say: 'כשמניחים כתר, מופיע ✗ לבד בכל משבצת שהוא פוסל: באותה שורה, באותו טור, באותו אזור, וכל משבצת שנוגעת בו. ✗ אומר "כאן אין כתר".',
          mark: function (b) { var c = b.querySelectorAll('.cr-cell'); return { dots: [c[8]] }; }, show: '.cr-grid' },
        { say: 'עכשיו האזור המוקף, 4 משבצות. בשלוש מהן כבר יש ✗: שתיים באותו טור כמו הכתר, ואחת נוגעת בו באלכסון. נשארה רק משבצת אחת: הכתר של האזור חייב להיות בה. לחצו עליה פעמיים (פעם = ✗, פעמיים = כתר).',
          mark: function (b) { var c = b.querySelectorAll('.cr-cell'); return { boxes: [[c[0], c[1], c[4], c[5]]] }; },
          tap: function (b) { return b.querySelectorAll('.cr-cell')[1]; }, wait: function (b) { var c = b.querySelectorAll('.cr-cell')[1]; return !!c && c.textContent.trim() === '👑'; },
          why: 'נכון! ככה פותרים: ה-✗ פוסלים את מה שאסור, ורואים איפה נשאר מקום.' },
        { say: 'באזור של המשבצת המסומנת כל השאר כבר מסומנות ✗ (בשורה של כתר, או נוגעות בכתר). נשארה המסומנת: שימו בה כתר.',
          tap: function (b) { return b.querySelectorAll('.cr-cell')[7]; }, wait: function (b) { var c = b.querySelectorAll('.cr-cell')[7]; return !!c && c.textContent.trim() === '👑'; },
          why: 'נכון! כל שורה מקבלת כתר אחד בלבד.' },
        { say: 'הכתר האחרון, בשורה התחתונה: בכל השאר יש ✗. שימו כתר במסומנת.',
          tap: function (b) { return b.querySelectorAll('.cr-cell')[14]; }, wait: function (b) { var c = b.querySelectorAll('.cr-cell')[14]; return !!c && c.textContent.trim() === '👑'; },
          why: 'נכון! ארבעה כתרים: אחד בכל שורה, טור ואזור.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, hardSteps: hardSteps, groupsOf: groupsOf, nextStep: nextStep, follow: follow, freeOf: freeOf },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.n <= 6 ? 3 : 2, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' לוחות' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, sp.n >= 9 ? 40 : 20); // not a riddle played lately
        if (!P) P = makePuzzle({ n: sp.n - 1 }, ctx) || makePuzzle({ n: 5 }, ctx); // very rare: a smaller board
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__cr = P; // read by the automated tests
        var n = P.n, A = P.area;
        var colorOf = ctx.shuffle(FILL.map(function (_, i) { return i; })).slice(0, n); // area → colour
        var m = Array.apply(null, { length: n * n }).map(function () { return 0; }); // 0 empty, 1 ✗, 2 crown
        var done = false, hints = 0, past = [], tip = null;
        var cells = [];
        for (var i = 0; i < n * n; i++) (function (i) {
          var r = Math.floor(i / n), c = i % n, a = A[r][c];
          var cls = 'cr-cell' + (r === 0 || A[r - 1][c] !== a ? ' bt' : '') + (r === n - 1 || A[r + 1][c] !== a ? ' bb' : '') +
            (c === 0 || A[r][c - 1] !== a ? ' bl' : '') + (c === n - 1 || A[r][c + 1] !== a ? ' br' : '');
          cells.push(el('button', { class: cls, type: 'button', style: { background: FILL[colorOf[a]] }, onclick: function () { tap(i); } }));
        })(i);
        var grid = el('div', { class: 'cr-grid', style: { '--n': n } }, cells);
        var rule = el('p', { class: 'cr-rule' }, [el('span', { class: 'cr-long' }, 'כתר 👑 אחד בכל שורה, בכל טור ובכל אזור צבע. כתרים לא נוגעים, גם לא באלכסון.'),
          el('span', { class: 'cr-short' }, 'כתר 👑 אחד בכל שורה, טור ואזור. לא נוגעים.')]);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions cr-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [rule, acts]));
        ctx.setStatus('שימו ' + n + ' כתרים');
        draw();
        // the board as big as the screen allows; again after a hint (a long one takes 3 lines: the squares shrink a little)
        function fit() { setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.6rem - 6px) / ' + n + '), ' + (n <= 6 ? 4.6 : 4) + 'rem)', 28, 30); }, 0); }
        fit();

        function crowns() { var out = []; m.forEach(function (v, i) { if (v === 2) out.push(i); }); return out; }
        function clash(i, j) {
          var ri = Math.floor(i / n), ci = i % n, rj = Math.floor(j / n), cj = j % n;
          return ri === rj || ci === cj || A[ri][ci] === A[rj][cj] || (Math.abs(ri - rj) <= 1 && Math.abs(ci - cj) <= 1);
        }
        /* the squares the crowns rule out (same row, column or area, or touching): they show ✗ by themselves */
        function autoX() {
          var cs = crowns(), out = {};
          m.forEach(function (v, i) { if (v === 0 && cs.some(function (j) { return clash(i, j); })) out[i] = true; });
          return out;
        }
        function draw() {
          var cs = crowns(), bad = {}, ax = autoX();
          cs.forEach(function (i) { cs.forEach(function (j) { if (i !== j && clash(i, j)) bad[i] = bad[j] = true; }); });
          cells.forEach(function (b, i) {
            b.classList.toggle('is-x', m[i] === 1 || !!ax[i]);
            b.classList.toggle('is-auto', !!ax[i]);
            b.classList.toggle('is-bad', !!bad[i]);
            b.classList.toggle('is-tip', !!tip && !tip.wrong && (tip.i === i || (!!tip.cells && tip.cells.indexOf(i) !== -1)));
            b.classList.toggle('is-wrong', !!tip && tip.i === i && !!tip.wrong);
            b.classList.toggle('is-why', !!tip && !!tip.why && tip.why.indexOf(i) !== -1 && tip.i !== i);
            b.textContent = m[i] === 2 ? '👑' : m[i] === 1 || ax[i] ? '✗' : '';
            b.setAttribute('aria-label', 'שורה ' + (Math.floor(i / n) + 1) + ', טור ' + (i % n + 1) + (m[i] === 2 ? ': כתר' : m[i] === 1 ? ': אין כתר' : ''));
            b.disabled = done;
          });
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !m.some(Boolean);
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done) return;
          if (m[i] === 0 && autoX()[i]) { // a crown already rules this square out: say why, change nothing
            var by = crowns().filter(function (j) { return clash(i, j); })[0];
            var ri = Math.floor(i / n), ci = i % n, rj = Math.floor(by / n), cj = by % n;
            ctx.setStatus('כאן לא יכול להיות כתר: ' + (ri === rj ? 'יש כבר כתר בשורה הזו' : ci === cj ? 'יש כבר כתר בטור הזה' :
              A[ri][ci] === A[rj][cj] ? 'יש כבר כתר באזור הזה' : 'המשבצת נוגעת בכתר'));
            return;
          }
          ctx.sound('tap'); past.push(m.slice()); tip = null;
          m[i] = (m[i] + 1) % 3;
          draw(); check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); m = past.pop(); tip = null; draw(); }
        function clearAll() { if (done) return; ctx.sound('tap'); past.push(m.slice()); m = m.map(function () { return 0; }); tip = null; ctx.setStatus('הלוח נוקה (אפשר "בטל")'); draw(); }
        function check() {
          var cs = crowns();
          if (cs.length < n) { ctx.setStatus('שמתם ' + cs.length + ' מתוך ' + n + ' כתרים'); return; }
          if (cs.some(function (i) { return cs.some(function (j) { return i !== j && clash(i, j); }); })) { ctx.setStatus('יש כתרים שנוגעים או חולקים שורה, טור או אזור (מסומנים בצהוב)'); return; }
          if (cs.length > n) return;
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('מצוין! כל הכתרים במקום');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        /* a hint: a wrong mark (red) first; else the next step and why (purple: the square, blue: the row, column
           or area that decides it): a group with one square left, a crown that would leave a group no room ('what if'),
           and only when none helps, the step itself */
        function gname(g) {
          return g.kind === 'r' ? 'בשורה הכחולה' : g.kind === 'c' ? 'בטור הכחול' : 'באזור ' + AREA[colorOf[g.a]] + ' (מוקף בכחול)';
        }
        function hint() { hint0(); fit(); }
        function hint0() {
          if (done) return;
          hints++;
          var right = {};
          P.sol.forEach(function (c, r) { right[r * n + c] = true; });
          for (var i = 0; i < n * n; i++) {
            if (m[i] === 2 && !right[i]) { tip = { i: i, wrong: true }; draw(); ctx.setStatus('רמז: הכתר המסומן באדום לא במקום הנכון. לחצו עליו פעם אחת: הוא יורד'); return; }
            if (m[i] === 1 && right[i]) { tip = { i: i, wrong: true }; draw(); ctx.setStatus('רמז: דווקא במשבצת המסומנת באדום יש כתר. לחצו עליה פעם אחת: יהיה בה כתר'); return; }
          }
          var G = groupsOf(P), st = nextStep(P, m.slice(), G);
          if (!st) { // (no step found: say one crown)
            var j = P.sol.map(function (c, r) { return r * n + c; }).filter(function (x) { return m[x] !== 2; })[0];
            if (j === undefined) return;
            tip = { i: j }; draw(); ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: במשבצת הסגולה יש כתר. לחצו עליה פעמיים'); return;
          }
          var left = st.g.cells.filter(function (x) { return freeOf(P, m, x); });
          var blue = left.filter(function (x) { return x !== st.i; });
          tip = { i: st.i, why: st.kind === 'one' || !blue.length ? st.g.cells : blue }; draw();
          var where = st.g.kind === 'a' ? 'באזור ' + AREA[colorOf[st.g.a]] : st.g.kind === 'r' ? 'בשורה שלהן' : 'בטור שלהן';
          var crown = 'שם הכתר. לחצו עליה פעמיים', noCrown = 'אין בה כתר: סמנו בה ✗ (לחיצה אחת)';
          if (st.kind === 'one' && st.g.cells.length === 1) ctx.setStatus('רמז: המשבצת הסגולה היא אזור שלם לבד, אז הכתר של האזור הזה חייב להיות בה. לחצו עליה פעמיים');
          else if (st.kind === 'one') ctx.setStatus('רמז: ' + gname(st.g) + ' נשארה רק משבצת אחת בלי ✗ (הסגולה): ' + crown);
          else if (st.kind === 'if') ctx.setStatus('רמז: כתר בסגולה יפסול את כל המקומות (בכחול) שנשארו לכתר ' + where + '. סמנו בה ✗');
          else ctx.setStatus('רמז: נסו לחשוב: ' + (st.tried === 2 ? 'אם יהיה כתר במשבצת הסגולה' : 'אם לא יהיה כתר במשבצת הסגולה') +
            ', יבואו עוד כתרים שאין להם מקום אחר, ובסוף לא יישאר מקום לכתר ' + (st.g.kind === 'a' ? where : st.g.kind === 'r' ? 'בשורה של המשבצות הכחולות' : 'בטור של המשבצות הכחולות') + '. לכן ' + (st.v === 2 ? 'יש בה כתר: לחצו עליה פעמיים' : noCrown));
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
