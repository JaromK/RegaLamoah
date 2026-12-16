/* צביעת מפה — a map of regions (a grid of squares split into areas with thick borders). Colour every region so that
   no two neighbours (regions with a common border) share a colour. Pick a colour, then tap regions to paint them
   (tapping a region in the same colour clears it). Every colour also has a shape (● ■ ▲ ◆), so colour is never the
   only sign. Levels 1–10: 4 colours, any good colouring wins. From 11: 3 colours and a few regions painted in advance
   (striped); the map then has one solution, reached by one kind of step: "this region touches two colours, so it
   gets the third". Levels add regions and take away the painted ones. Logic. Untimed. */
(function () {
  'use strict';

  var NAMES = ['אדום', 'כחול', 'צהוב', 'ירוק'];
  var SYMS = ['●', '■', '▲', '◆'];
  var FILL = ['var(--c-red)', 'var(--c-blue)', 'var(--c-yellow)', 'var(--c-green)'];
  // the shapes drawn (not letters: a font draws ● much smaller than ■)
  var SHAPE = ['<circle cx="12" cy="12" r="8.5"/>', '<rect x="4" y="4" width="16" height="16"/>', '<path d="M12 2.5 22 20.5H2z"/>', '<path d="M12 1.5 22.5 12 12 22.5 1.5 12z"/>'];
  function shape(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + SHAPE[k] + '</svg>'; }
  var LINE = '#2b2a27';

  /* w × h squares, R regions, K colours, extra = painted regions on top of the fewest that make the map solvable */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L <= 5) return { L: L, w: 5, h: 5, R: 6, K: 4, rounds: 3 };
    if (L <= 10) return { L: L, w: 6, h: 6, R: 8, K: 4, rounds: 3 };
    if (L <= 18) return { L: L, w: 6, h: 6, R: 8, K: 3, extra: 2, rounds: 3 };
    if (L <= 30) return { L: L, w: 6, h: 7, R: 10, K: 3, extra: 1, rounds: 2 };
    if (L <= 50) return { L: L, w: 7, h: 7, R: 12, K: 3, extra: 1, rounds: 2 };
    if (L <= 75) return { L: L, w: 7, h: 8, R: 14, K: 3, extra: 0, rounds: 2 };
    return { L: L, w: 8, h: 9, R: 17, K: 3, extra: 0, rounds: 2 };
  }

  function nb4(w, h, i) {
    var r = Math.floor(i / w), c = i % w, out = [];
    if (r > 0) out.push(i - w); if (r < h - 1) out.push(i + w); if (c > 0) out.push(i - 1); if (c < w - 1) out.push(i + 1);
    return out;
  }

  /* regions grown from R seeds, the smallest region first, preferring squares that touch it most (round shapes) */
  function growMap(w, h, R, rnd) {
    var N = w * h, reg = [], size = [], i;
    for (i = 0; i < N; i++) reg.push(-1);
    var order = rnd.shuffle(Array.apply(null, { length: N }).map(function (x, k) { return k; }));
    var seeds = [];
    for (var gap = 3; gap >= 1 && seeds.length < R; gap--) {
      order.forEach(function (k) {
        if (seeds.length >= R || seeds.indexOf(k) !== -1) return;
        var r = Math.floor(k / w), c = k % w;
        if (seeds.every(function (s) { return Math.abs(Math.floor(s / w) - r) + Math.abs(s % w - c) >= gap; })) seeds.push(k);
      });
    }
    seeds.forEach(function (s, k) { reg[s] = k; size.push(1); });
    for (var left = N - R; left > 0;) {
      var regs = rnd.shuffle(size.map(function (x, k) { return k; })).sort(function (a, b) { return size[a] - size[b]; });
      var done = false;
      for (var q = 0; q < regs.length && !done; q++) {
        var g = regs[q], best = [], bestN = 0;
        for (i = 0; i < N; i++) {
          if (reg[i] !== -1) continue;
          var touch = nb4(w, h, i).filter(function (j) { return reg[j] === g; }).length;
          if (!touch) continue;
          if (touch > bestN) { bestN = touch; best = [i]; } else if (touch === bestN) best.push(i);
        }
        if (best.length) { var pick = rnd.pick(best); reg[pick] = g; size[g]++; left--; done = true; }
      }
      if (!done) return null;
    }
    return reg;
  }

  /* a map is fair when every region has 2+ squares and regions never meet at a corner only (no 2 × 2 block where the
     two squares on a diagonal both differ from the other two) */
  function fair(w, h, reg, R) {
    var size = []; for (var k = 0; k < R; k++) size.push(0);
    reg.forEach(function (g) { size[g]++; });
    if (size.some(function (s) { return s < 2; })) return false;
    for (var r = 0; r < h - 1; r++) for (var c = 0; c < w - 1; c++) {
      var a = reg[r * w + c], b = reg[r * w + c + 1], d = reg[(r + 1) * w + c], e = reg[(r + 1) * w + c + 1];
      if (a !== b && a !== d && e !== b && e !== d) return false;
      if (b !== a && b !== e && d !== a && d !== e) return false;
    }
    return true;
  }

  // whether region g stays in one piece (and has 2+ squares) when square skip leaves it
  function whole(w, h, reg, g, skip) {
    var all = [], i;
    for (i = 0; i < reg.length; i++) if (reg[i] === g && i !== skip) all.push(i);
    if (all.length < 2) return false;
    var seen = {}, stack = [all[0]], n = 0;
    seen[all[0]] = 1;
    while (stack.length) {
      var x = stack.pop(); n++;
      nb4(w, h, x).forEach(function (j) { if (!seen[j] && j !== skip && reg[j] === g) { seen[j] = 1; stack.push(j); } });
    }
    return n === all.length;
  }
  /* mend corners where regions meet at a point only: a square of the block joins a neighbour in the block,
     when its own region stays whole */
  function mend(w, h, reg, rnd) {
    for (var t = 0; t < 60; t++) {
      var bad = [];
      for (var r = 0; r < h - 1; r++) for (var c = 0; c < w - 1; c++) {
        var q = [r * w + c, r * w + c + 1, (r + 1) * w + c, (r + 1) * w + c + 1], v = q.map(function (i) { return reg[i]; });
        if ((v[0] !== v[1] && v[0] !== v[2] && v[3] !== v[1] && v[3] !== v[2]) || (v[1] !== v[0] && v[1] !== v[3] && v[2] !== v[0] && v[2] !== v[3])) bad.push(q);
      }
      if (!bad.length) return true;
      var q2 = rnd.pick(bad), moved = false;
      // each square of the block may take the region of the square beside it in the block
      var pairs = rnd.shuffle([[0, 1], [0, 2], [1, 0], [1, 3], [2, 0], [2, 3], [3, 1], [3, 2]]);
      for (var k = 0; k < pairs.length && !moved; k++) {
        var a = q2[pairs[k][0]], b = q2[pairs[k][1]];
        if (reg[a] === reg[b] || !whole(w, h, reg, reg[a], a)) continue;
        reg[a] = reg[b]; moved = true;
      }
      if (!moved) return false;
    }
    return false;
  }

  function adjacency(w, h, reg, R) {
    var adj = []; for (var k = 0; k < R; k++) adj.push([]);
    for (var i = 0; i < w * h; i++) nb4(w, h, i).forEach(function (j) {
      var a = reg[i], b = reg[j];
      if (a !== b && adj[a].indexOf(b) === -1) { adj[a].push(b); adj[b].push(a); }
    });
    return adj;
  }

  /* one good colouring with K colours (random), or null */
  function colourIn(adj, K, rnd, fixed) {
    var R = adj.length, col = [], steps = 0;
    for (var k = 0; k < R; k++) col.push(fixed && fixed[k] != null ? fixed[k] : -1);
    function go() {
      if (++steps > 20000) return false;
      // the uncoloured region with the fewest colours left
      var best = -1, bestOpts = null;
      for (var r = 0; r < R; r++) {
        if (col[r] !== -1) continue;
        var opts = [];
        for (var c = 0; c < K; c++) if (adj[r].every(function (n) { return col[n] !== c; })) opts.push(c);
        if (!opts.length) return false;
        if (!bestOpts || opts.length < bestOpts.length) { best = r; bestOpts = opts; }
      }
      if (best < 0) return true;
      var tryOrder = rnd ? rnd.shuffle(bestOpts) : bestOpts;
      for (var t = 0; t < tryOrder.length; t++) { col[best] = tryOrder[t]; if (go()) return true; }
      col[best] = -1;
      return false;
    }
    return go() ? col : null;
  }

  /* the one step the player needs: a region whose neighbours already show K − 1 colours gets the last one.
     Returns the regions in the order they are settled, or null when it gets stuck. */
  function settle(adj, K, given) {
    var R = adj.length, col = [], order = [];
    for (var k = 0; k < R; k++) col.push(given[k] != null ? given[k] : -1);
    for (var again = true; again;) {
      again = false;
      for (var r = 0; r < R; r++) {
        if (col[r] !== -1) continue;
        var seen = {};
        adj[r].forEach(function (n) { if (col[n] !== -1) seen[col[n]] = 1; });
        var free = []; for (var c = 0; c < K; c++) if (!seen[c]) free.push(c);
        if (free.length === 1) { col[r] = free[0]; order.push(r); again = true; }
        if (!free.length) return null;
      }
    }
    return col.indexOf(-1) === -1 ? { col: col, order: order } : null;
  }

  function makeMap(sp, rnd) {
    var best = null; // when no map is good enough, the one with the fewest painted regions
    for (var t = 0; t < 400; t++) {
      var reg = growMap(sp.w, sp.h, sp.R, rnd);
      if (!reg || !mend(sp.w, sp.h, reg, rnd) || !fair(sp.w, sp.h, reg, sp.R)) continue;
      var adj = adjacency(sp.w, sp.h, reg, sp.R);
      var sol = colourIn(adj, sp.K, rnd);
      if (!sol) continue;
      var given = {};
      if (sp.K === 3) {
        // paint regions in advance until the step above solves the map, then take away every one that is not needed
        var rs = rnd.shuffle(sol.map(function (x, k) { return k; }));
        for (var q = 0; q < rs.length && !settle(adj, 3, given); q++) {
          var s0 = settle0(adj, given);
          if (s0[rs[q]] === -1) given[rs[q]] = sol[rs[q]];
        }
        if (!settle(adj, 3, given)) continue;
        rnd.shuffle(Object.keys(given)).forEach(function (k) {
          var save = given[k]; delete given[k];
          if (!settle(adj, 3, given)) given[k] = save;
        });
        var cnt = Object.keys(given).length;
        if (cnt > Math.ceil(sp.R / 3) + 1) { // too many painted: a dull map
          if (!best || cnt < Object.keys(best.given).length) best = { w: sp.w, h: sp.h, R: sp.R, K: sp.K, reg: reg, adj: adj, sol: settle(adj, 3, given).col, given: given };
          continue;
        }
        // easier levels: a few more painted regions
        rnd.shuffle(sol.map(function (x, k) { return k; })).forEach(function (k) {
          if (given[k] == null && Object.keys(given).length < cnt + (sp.extra || 0)) given[k] = sol[k];
        });
        sol = settle(adj, 3, given).col;
      }
      return { w: sp.w, h: sp.h, R: sp.R, K: sp.K, reg: reg, adj: adj, sol: sol, given: given };
    }
    return best;
  }
  // what the step settles so far (−1 = still open)
  function settle0(adj, given) {
    var R = adj.length, col = [];
    for (var k = 0; k < R; k++) col.push(given[k] != null ? given[k] : -1);
    for (var again = true; again;) {
      again = false;
      for (var r = 0; r < R; r++) {
        if (col[r] !== -1) continue;
        var seen = {};
        adj[r].forEach(function (n) { if (col[n] !== -1) seen[col[n]] = 1; });
        var free = []; for (var c = 0; c < 3; c++) if (!seen[c]) free.push(c);
        if (free.length === 1) { col[r] = free[0]; again = true; }
      }
    }
    return col;
  }

  var css = [
    '.mapc-grid{--cell:3.4rem;display:grid;grid-template-columns:repeat(var(--w),var(--cell));flex:none;direction:ltr;',
    'border-radius:10px;overflow:hidden;box-shadow:0 2px 0 rgba(0,0,0,.15);}',
    '.mapc-cell{width:var(--cell);height:var(--cell);padding:0;margin:0;border:0 solid ' + LINE + ';background:#fbf8f2;cursor:pointer;',
    'display:grid;place-items:center;font:inherit;line-height:1;box-sizing:border-box;}',
    '.mapc-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;}',
    '.mapc-cell.is-given{cursor:default;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.42) 0 5px,transparent 5px 12px);}',
    '.mapc-sym{display:grid;place-items:center;width:calc(var(--cell) * .7);height:calc(var(--cell) * .7);border-radius:50%;font-size:calc(var(--cell) * .5);font-weight:900;color:#fff;}',
    '.mapc-sym svg{width:calc(var(--cell) * .5);height:calc(var(--cell) * .5);display:block;}',
    '.mapc-col svg{width:2.1rem;height:2.1rem;display:block;}.mapc-c1 .mapc-col svg{width:1.8rem;height:1.8rem;}',
    '.mapc-sym.is-on-yellow{color:#1f1e1b;}',
    '.mapc-sym.is-clash{background:#fff;color:var(--c-red);border:3px solid var(--c-red);box-sizing:border-box;}',
    '.mapc-sym.is-tip{box-shadow:0 0 0 4px var(--c-purple),0 0 0 7px #fff;}',
    /* the hint: the region to paint (purple), a wrong one (red), the neighbours that decide (black: blue is a map colour) */
    '.mapc-sym.is-wrong{box-shadow:0 0 0 4px var(--c-red),0 0 0 7px #fff;}',
    '.mapc-sym.is-why{box-shadow:0 0 0 4px #1f1e1b,0 0 0 7px #fff;}',
    '.mapc-pal{display:flex;justify-content:center;gap:.7rem;}',
    '.mapc-col{width:3.6rem;height:3.6rem;border-radius:50%;border:3px solid ' + LINE + ';padding:0;cursor:pointer;',
    'color:#fff;display:grid;place-items:center;box-shadow:0 3px 0 rgba(0,0,0,.25);}',
    '.mapc-col.is-on-yellow{color:#1f1e1b;}',
    '.mapc-col.is-on{transform:translateY(-3px);box-shadow:0 0 0 4px var(--surface),0 0 0 8px var(--ink);}',
    '.mapc-col:focus-visible{outline:4px solid var(--focus);outline-offset:4px;}',
    '.mapc-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:24rem;}.mapc-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '.mapc-side{display:flex;flex-direction:column;align-items:center;gap:.8rem;}',
    '.mapc-c1 .mapc-col{width:3.1rem;height:3.1rem;}.mapc-c1 .mapc-side{gap:.5rem;}',
    /* still too tall (the 8 × 9 map with a two-line hint on a phone): smaller colours and buttons */
    '.mapc-c2 .mapc-col{width:2.75rem;height:2.75rem;}.mapc-c2 .mapc-col svg{width:1.5rem;height:1.5rem;}.mapc-c2 .mapc-side{gap:.35rem;}',
    '.mapc-c2 .mapc-acts .btn{min-height:2.6rem;padding-block:.2rem;}.play-board:has(.mapc-c2){gap:.35rem;}'
  ].join('');

  // the guided round: 4 × 4, a middle region and four around it; the middle is red and one is blue
  var TUT = { w: 4, h: 4, R: 5, K: 3,
    reg: [0, 0, 1, 1, 0, 2, 2, 1, 3, 2, 2, 4, 3, 3, 4, 4], given: { 2: 0, 0: 1 } };

  BrainGames.register({
    id: 'map-colors',
    name: 'צביעת מפה',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'צבעו את המפה כך ששני שטחים שכנים לא יהיו באותו צבע',
    benefit: 'הסקת מסקנות, תכנון וריכוז',
    instructions: [
      'צבעו כל שטח במפה. שני שטחים שיש להם גבול משותף לא יכולים להיות באותו צבע.',
      'בחרו צבע למטה, ואז לחצו על השטחים שרוצים לצבוע בו. לחיצה נוספת על שטח באותו צבע מוחקת אותו.',
      'לכל צבע יש גם צורה: ● אדום, ■ כחול, ▲ צהוב, ◆ ירוק. סימן ! אומר ששני שכנים צבועים באותו צבע.',
      'משלב 11 יש רק 3 צבעים, ושטחים עם פסים נצבעו מראש. שטח שנוגע בשני צבעים מקבל את השלישי. יש "רמז". אין שעון.'
    ],
    css: css,
    tutorial: BrainGames.followTutorial(
      'צובעים כל שטח, ושני שטחים עם גבול משותף לא באותו צבע. יש 3 צבעים, ושני שטחים (עם פסים) כבר צבועים.',
      'בחרו את הצבע המסומן, ואז לחצו על השטח המסומן.',
      'כל הכבוד! כל המפה צבועה, ואין שני שכנים באותו צבע. כך פותרים: מחפשים שטח שנוגע בשני צבעים, והוא מקבל את השלישי.',
      { level: 11 }),
    _model: { spec: spec, makeMap: makeMap, mend: mend, settle: settle, fair: fair, growMap: growMap, adjacency: adjacency, colourIn: colourIn, TUT: TUT },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'צבעתם ' + good + ' מתוך ' + ROUNDS + ' מפות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        var M;
        if (ctx.tutorial) {
          M = JSON.parse(JSON.stringify(TUT));
          M.adj = adjacency(M.w, M.h, M.reg, M.R);
          M.sol = settle(M.adj, 3, M.given).col;
        } else M = ctx.noRepeat(function () { return makeMap(sp, ctx); }); // not a map played lately
        play(M);
      }

      function play(M) {
        root.innerHTML = '';
        root.__mapc = M; // read by the automated tests
        var w = M.w, h = M.h, N = w * h, K = M.K, reg = M.reg, adj = M.adj, R = M.R;
        var col = []; for (var k = 0; k < R; k++) col.push(M.given[k] != null ? M.given[k] : -1);
        var brush = 0, past = [], done = false, hints = 0, tip = null;
        var START = 'בחרו צבע, ואז לחצו על שטח';

        // the square nearest the middle of each region carries its shape
        var mid = [];
        for (k = 0; k < R; k++) {
          var cs = [], sr = 0, sc = 0;
          for (var i = 0; i < N; i++) if (reg[i] === k) { cs.push(i); sr += Math.floor(i / w); sc += i % w; }
          sr /= cs.length; sc /= cs.length;
          mid.push(cs.sort(function (a, b) {
            var da = Math.pow(Math.floor(a / w) - sr, 2) + Math.pow(a % w - sc, 2), db = Math.pow(Math.floor(b / w) - sr, 2) + Math.pow(b % w - sc, 2);
            return da - db;
          })[0]);
        }
        var cells = [], syms = [];
        for (i = 0; i < N; i++) (function (i) {
          var s = el('span', { class: 'mapc-sym' });
          syms.push(s);
          cells.push(el('button', { class: 'mapc-cell' + (M.given[reg[i]] != null ? ' is-given' : ''), type: 'button', 'data-r': reg[i],
            onclick: function () { tap(reg[i]); } }, mid[reg[i]] === i ? s : null));
        })(i);
        var grid = el('div', { class: 'mapc-grid', style: { '--w': w } }, cells);
        var pal = el('div', { class: 'mapc-pal', role: 'radiogroup', 'aria-label': 'צבע' });
        var colBtns = [];
        for (k = 0; k < K; k++) (function (k) {
          var b = el('button', { class: 'mapc-col' + (k === 2 ? ' is-on-yellow' : ''), type: 'button', 'data-c': k, role: 'radio', 'aria-label': NAMES[k],
            style: { background: FILL[k] }, onclick: function () { brush = k; tip = null; ctx.sound('tap'); draw(); } });
          b.innerHTML = shape(k);
          colBtns.push(b); pal.appendChild(b);
        })(k);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions mapc-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side mapc-side' }, [pal, acts]));
        ctx.setStatus(START);

        function clashSet() {
          var c = {};
          for (var r = 0; r < R; r++) if (col[r] !== -1) adj[r].forEach(function (n) { if (col[n] === col[r]) { c[r] = 1; c[n] = 1; } });
          return c;
        }
        function draw() {
          var C = clashSet();
          cells.forEach(function (b, i) {
            var g = reg[i], r = Math.floor(i / w), c = i % w;
            b.style.backgroundColor = col[g] === -1 ? '' : FILL[col[g]]; // backgroundColor: the stripes stay
            b.disabled = done;
            // thick borders between regions (red where two neighbours share a colour), none inside a region
            var side = function (j, edge) {
              if (j < 0) return [edge, LINE];
              if (reg[j] === g) return [0, LINE];
              return [2, C[g] && C[reg[j]] && col[g] === col[reg[j]] ? 'var(--c-red)' : LINE];
            };
            var t = side(r > 0 ? i - w : -1, 3), rt = side(c < w - 1 ? i + 1 : -1, 3), bt = side(r < h - 1 ? i + w : -1, 3), lf = side(c > 0 ? i - 1 : -1, 3);
            b.style.borderWidth = t[0] + 'px ' + rt[0] + 'px ' + bt[0] + 'px ' + lf[0] + 'px';
            b.style.borderColor = t[1] + ' ' + rt[1] + ' ' + bt[1] + ' ' + lf[1];
            b.setAttribute('aria-label', 'שטח ' + (g + 1) + ': ' + (col[g] === -1 ? 'לא צבוע' : NAMES[col[g]]) + (M.given[g] != null ? ', צבוע מראש' : '') + (C[g] ? ', שכן באותו צבע' : ''));
            if (mid[g] !== i) return;
            var s = syms[i];
            s.className = 'mapc-sym' + (C[g] ? ' is-clash' : '') + (col[g] === 2 && !C[g] ? ' is-on-yellow' : '') + (tip && tip.g === g ? (tip.wrong ? ' is-wrong' : ' is-tip') : tip && tip.why && tip.why.indexOf(g) !== -1 ? ' is-why' : '');
            var want = C[g] ? 'c' : String(col[g]);
            if (s.__k !== want) { s.__k = want; if (C[g]) s.textContent = '!'; else s.innerHTML = col[g] === -1 ? '' : shape(col[g]); }
          });
          colBtns.forEach(function (b, k) { b.classList.toggle('is-on', k === brush); b.setAttribute('aria-checked', k === brush ? 'true' : 'false'); b.disabled = done; });
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !col.some(function (c, r) { return c !== -1 && M.given[r] == null; });
          hintBtn.disabled = done;
          return { left: col.filter(function (c) { return c === -1; }).length, clash: Object.keys(C).length };
        }
        function tap(g) {
          if (done) return;
          if (M.given[g] != null) { ctx.setStatus('השטח עם הפסים נצבע מראש, ואי אפשר לשנות אותו'); return; }
          past.push(col.slice()); tip = null;
          col[g] = col[g] === brush ? -1 : brush;
          ctx.sound('tap');
          var s = draw();
          if (s.clash) ctx.setStatus('שני שטחים שכנים צבועים באותו צבע (סימן !). שנו אחד מהם');
          else if (s.left) ctx.setStatus(START);
          if (!s.left && !s.clash) win();
        }
        function win() {
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('כל המפה צבועה, ואין שני שכנים באותו צבע!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, צבעתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        function undo() { if (done || !past.length) return; col = past.pop(); tip = null; ctx.sound('tap'); draw(); ctx.setStatus(START); }
        function clearAll() {
          if (done) return;
          past.push(col.slice());
          col = col.map(function (c, r) { return M.given[r] != null ? c : -1; });
          tip = null; ctx.sound('tap'); draw(); ctx.setStatus('המפה נוקתה (אפשר "בטל")');
        }
        function around(g) {
          var seen = {};
          adj[g].forEach(function (n) { if (col[n] !== -1) seen[col[n]] = 1; });
          return Object.keys(seen).map(Number).sort();
        }
        function list(cs) { return cs.map(function (c) { return NAMES[c] + ' ' + SYMS[c]; }).join(' וב') ; }

        // a colouring of the whole map that keeps the regions in `fixed` (null if there is none); 4 colours, small maps
        function complete(fixed) {
          var c = fixed.slice(), order = [];
          for (var r = 0; r < R; r++) if (c[r] === -1) order.push(r);
          order.sort(function (a, b) { return adj[b].length - adj[a].length; });
          return (function go(t) {
            if (t === order.length) return c.slice();
            var r = order[t];
            for (var k = 0; k < K; k++) {
              if (adj[r].some(function (n) { return c[n] === k; })) continue;
              c[r] = k; var got = go(t + 1); if (got) return got;
            }
            c[r] = -1; return null;
          })(0);
        }
        /* a hint: a wrong colour first (red, and what to do); else a region that touches every colour but one (purple;
           its neighbours in black) gets the last one; on the 4-colour maps, where any good colouring wins, else a
           colour that still lets the whole map be coloured. It says how to paint. */
        function hint() {
          if (done) return;
          hints++;
          var pick = function (k) { return brush === k ? 'לחצו עליו' : 'בחרו ' + NAMES[k] + ' ' + SYMS[k] + ' ולחצו עליו'; };
          var show = function (t, msg) { tip = t; draw(); ctx.setStatus('רמז: ' + msg); setTimeout(fit, 0); }; // (a long hint: the map fits again)
          var C = clashSet(), r, good = null;
          if (K === 3) good = M.sol;
          else {
            good = complete(col);
            if (!good) { // a dead end: the painted region (not one painted in advance) to change
              for (r = 0; r < R && !good; r++) if (col[r] !== -1 && M.given[r] == null) {
                var c2 = col.slice(); c2[r] = -1; var g2 = complete(c2);
                if (g2) { good = g2; if (g2[r] === col[r]) good = null; }
              }
            }
          }
          for (r = 0; r < R; r++) if (col[r] !== -1 && M.given[r] == null && (C[r] || (good && col[r] !== good[r]))) {
            var right = good ? good[r] : -1;
            if (C[r] && !good) { show({ g: r, wrong: true }, 'לשטח המסומן באדום יש שכן באותו צבע. לחצו עליו עם ' + NAMES[col[r]] + ' כדי למחוק את הצבע'); return; }
            if (C[r] && K === 4 && col[r] === good[r]) continue; // the neighbour is the one to change
            show({ g: r, wrong: true }, (C[r] ? 'לשטח המסומן באדום יש שכן באותו צבע. ' : K === 3 ? 'הצבע של השטח המסומן באדום לא יתאים בהמשך. ' : 'עם הצבע של השטח המסומן באדום אי אפשר לצבוע את כל המפה. ') +
              'הוא צריך להיות ' + NAMES[right] + ' ' + SYMS[right] + ': ' + pick(right));
            return;
          }
          // a region that touches every colour but one
          for (r = 0; r < R; r++) if (col[r] === -1 && around(r).length === K - 1) {
            var seen = around(r), last = 0; while (seen.indexOf(last) !== -1) last++;
            var why = adj[r].filter(function (n) { return col[n] !== -1; });
            show({ g: r, why: why }, 'השטח הסגול נוגע ב' + list(seen) + ' (השכנים המסומנים בשחור), אז נשאר לו רק ' + NAMES[last] + ' ' + SYMS[last] + '. ' + pick(last));
            return;
          }
          if (!good) return;
          // 4 colours: the free region with the most painted neighbours (else the most neighbours), in a colour that works
          var best = -1, score = -1;
          for (r = 0; r < R; r++) if (col[r] === -1) { var sc = around(r).length * 10 + adj[r].length; if (sc > score) { best = r; score = sc; } }
          if (best < 0) return;
          var k0 = good[best], nbs = around(best);
          show({ g: best, why: adj[best].filter(function (n) { return col[n] !== -1; }) }, (nbs.length ? 'השטח הסגול נוגע ב' + list(nbs) + ' (בשחור), ' : 'השטח הסגול עוד לא נוגע באף צבע, ') +
            'ואפשר לצבוע אותו ' + NAMES[k0] + ' ' + SYMS[k0] + ': זה משאיר מקום לצבוע את כל השאר. ' + pick(k0));
        }

        // "לימוד הכללים": the next move is a region that touches two colours: first its colour, then the region
        function nextMove() {
          for (var r = 0; r < R; r++) if (col[r] === -1 && around(r).length === K - 1) return r;
          return -1;
        }
        root.__tutNext = function () {
          if (done) return null;
          var r = nextMove(); if (r < 0) return null;
          return brush === M.sol[r] ? cells[mid[r]] : colBtns[M.sol[r]];
        };
        root.__tutSay = function () {
          var r = nextMove(); if (r < 0) return null;
          var a = list(around(r));
          return brush === M.sol[r] ? 'עכשיו לחצו על השטח המסומן, והוא ייצבע ' + NAMES[M.sol[r]] + '.'
            : 'השטח המסומן נוגע ב' + a + ', אז נשאר לו רק ' + NAMES[M.sol[r]] + '. בחרו ' + NAMES[M.sol[r]] + ' ' + SYMS[M.sol[r]] + '.';
        };
        root.__tutKeep = function () { return grid; };

        draw();
        var maxCell = 'min(calc((100vw - 1.8rem - 6px) / ' + w + '), ' + (w <= 5 ? 5.2 : 4.4) + 'rem)';
        function fit() {
          if (!grid.isConnected) return;
          root.classList.remove('mapc-c1', 'mapc-c2');
          var keep = ctx.tutorial ? 135 : 0; // "לימוד הכללים": the colours stay above the bubble
          if (ctx.fitSize(grid, '--cell', maxCell, 30, keep) >= 40) return;
          root.classList.add('mapc-c1'); ctx.fitSize(grid, '--cell', maxCell, 28, keep);
          if (!ctx.tutorial) ctx.fitSteps(root, ['mapc-c2']);
        }
        fit(); setTimeout(fit, 0);
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split', 'mapc-c1', 'mapc-c2'); };
    }
  });
})();
