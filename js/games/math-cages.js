/* כלובי חשבון — fill the grid: every number once in each row and column, and every cage reaches its
   target with its operation (logic, arithmetic). Untimed. Each puzzle has exactly one solution. */
(function () {
  'use strict';

  var PLUS = '+', MINUS = '−', TIMES = '×', DIV = '÷';

  /* Per level (1–50): n × n grid (at most 5 × 5 so cells stay big), operations, largest cage,
     given = cells filled in at the start, single = cages of one cell allowed (they are free hints),
     big = mostly cages of 3 or more cells, hide = share of cages whose sign is hidden ("12?": any of the
     four operations may be meant, and the solver checks the puzzle still has one solution that way). */
  var LEVELS = [
    { n: 3, ops: '+', max: 2, given: 3, single: true },    // 1
    { n: 3, ops: '+', max: 2, given: 2, single: true },    // 2
    { n: 3, ops: '+', max: 3, given: 1, single: true },    // 3
    { n: 3, ops: '+', max: 3, given: 0, single: true },    // 4
    { n: 4, ops: '+', max: 2, given: 4, single: true },    // 5
    { n: 4, ops: '+', max: 2, given: 2, single: true },    // 6
    { n: 4, ops: '+', max: 3, given: 1, single: true },    // 7
    { n: 4, ops: '+', max: 3, given: 0, single: true },    // 8
    { n: 4, ops: '+-', max: 2, given: 2, single: true },   // 9
    { n: 4, ops: '+-', max: 3, given: 0, single: true },   // 10
    { n: 4, ops: '+-', max: 3, given: 0 },                 // 11
    { n: 5, ops: '+', max: 2, given: 5, single: true },    // 12
    { n: 5, ops: '+', max: 3, given: 3, single: true },    // 13
    { n: 5, ops: '+-', max: 3, given: 3, single: true },   // 14
    { n: 4, ops: '+-x', max: 3, given: 1, single: true },  // 15
    { n: 4, ops: '+-x', max: 3, given: 0 },                // 16
    { n: 5, ops: '+-x', max: 3, given: 3, single: true },  // 17
    { n: 5, ops: '+-x', max: 3, given: 2, single: true },  // 18
    { n: 5, ops: '+-x', max: 3, given: 1, single: true },  // 19
    { n: 5, ops: '+-x', max: 3, given: 0, single: true },  // 20
    { n: 4, ops: '+-x/', max: 3, given: 0 },               // 21
    { n: 5, ops: '+-x/', max: 3, given: 2, single: true }, // 22
    { n: 5, ops: '+-x/', max: 3, given: 1, single: true }, // 23
    { n: 5, ops: '+-x/', max: 3, given: 0, single: true }, // 24
    { n: 5, ops: '+-x/', max: 3, given: 0 },               // 25
    { n: 5, ops: '+-x/', max: 4, given: 1 },               // 26
    { n: 5, ops: '+-x/', max: 4, given: 0, single: true }, // 27
    { n: 5, ops: '+-x/', max: 4, given: 0 },               // 28
    { n: 5, ops: '-x/', max: 4, given: 0 },                // 29: no plain sums when another op fits
    { n: 5, ops: '-x/', max: 4, given: 0, big: true },     // 30: mostly 3–4 cell cages
    // 31–50: cages of up to 5 cells, then more and more cages with a hidden sign (all of them at 50)
    { n: 5, ops: '-x/', max: 5, given: 0, big: true }, // 31
    { n: 5, ops: '-x/', max: 5, given: 0, big: true }, // 32
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.15 }, // 33
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.2 }, // 34
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.25 }, // 35
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.3 }, // 36
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.35 }, // 37
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.4 }, // 38
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.45 }, // 39
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.5 }, // 40
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.55 }, // 41
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.6 }, // 42
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.65 }, // 43
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.7 }, // 44
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.75 }, // 45
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.8 }, // 46
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.85 }, // 47
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.9 }, // 48
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 0.95 }, // 49
    { n: 5, ops: '-x/', max: 5, given: 0, big: true, hide: 1 } // 50
  ];
  /* 51–100: a 6 × 6 board, numbers 1 to 6; the hidden signs come back slowly (none at 51, 60% at 100). Bigger
     cages or more hidden signs on 6 × 6 take a phone too long to make with one solution. */
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ n: 6, ops: '-x/', max: 4, given: 0, big: true, hide: Math.round((L5 - 51) * 60 / 49) / 100 });

  /* ---------- pure model ---------- */
  function latin(n, rnd) {
    var base = [];
    for (var i = 0; i < n; i++) base.push(i + 1);
    var rows = [];
    var shift = rnd.shuffle(base.map(function (_, i) { return i; }));
    for (var r = 0; r < n; r++) rows.push(base.map(function (_, c) { return base[(c + shift[r]) % n]; }));
    // shuffle rows, columns and symbols
    rows = rnd.shuffle(rows);
    var colOrder = rnd.shuffle(base.map(function (_, i) { return i; }));
    var sym = rnd.shuffle(base.slice());
    return rows.map(function (row) { return colOrder.map(function (c) { return sym[row[c] - 1]; }); });
  }

  function makeCages(sol, spec, rnd) {
    var n = spec.n, owner = [], cages = [];
    for (var i = 0; i < n * n; i++) owner.push(-1);
    var order = rnd.shuffle(owner.map(function (_, i) { return i; }));
    order.forEach(function (start) {
      if (owner[start] !== -1) return;
      // one-cell cages give their number away, so they stay rare (and none at all without spec.single)
      var want = spec.big ? rnd.randInt(3, spec.max)
        : spec.single && rnd.randInt(1, 100) <= 15 ? 1 : rnd.randInt(2, spec.max);
      var cells = [start];
      owner[start] = cages.length;
      while (cells.length < want) {
        var nb = [];
        cells.forEach(function (k) {
          var r = Math.floor(k / n), c = k % n;
          [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) {
            if (p[0] >= 0 && p[0] < n && p[1] >= 0 && p[1] < n && owner[p[0] * n + p[1]] === -1) nb.push(p[0] * n + p[1]);
          });
        });
        if (!nb.length) break;
        var k2 = rnd.pick(nb);
        owner[k2] = cages.length;
        cells.push(k2);
      }
      cages.push({ cells: cells });
    });
    // a lone cell that could not grow: merge it into a neighbour when singles are not allowed
    if (!spec.single) {
      cages.forEach(function (cg, ci) {
        if (cg.cells.length !== 1 || !cg.cells.length) return;
        var k = cg.cells[0], r = Math.floor(k / n), c = k % n;
        var nbs = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(function (p) { return p[0] >= 0 && p[0] < n && p[1] >= 0 && p[1] < n; })
          .map(function (p) { return owner[p[0] * n + p[1]]; }).filter(function (o) { return o !== ci && cages[o].cells.length; });
        if (!nbs.length) return;
        var to = rnd.pick(nbs);
        cages[to].cells.push(k); owner[k] = to; cg.cells = [];
      });
      cages = cages.filter(function (cg) { return cg.cells.length; });
      owner = owner.map(function () { return -1; });
      cages.forEach(function (cg, ci) { cg.cells.forEach(function (k) { owner[k] = ci; }); });
    }
    cages.forEach(function (cg) {
      var vals = cg.cells.map(function (k) { return sol[Math.floor(k / n)][k % n]; });
      cg.op = chooseOp(vals, spec.ops, rnd);
      cg.target = calc(vals, cg.op);
      if (spec.hide && cg.op && rnd.randInt(1, 100) <= spec.hide * 100) cg.hidden = true;
    });
    return { cages: cages, owner: owner };
  }

  function chooseOp(vals, ops, rnd) {
    if (vals.length === 1) return '';
    var opts = [];
    if (vals.length === 2) {
      var a = Math.max(vals[0], vals[1]), b = Math.min(vals[0], vals[1]);
      if (ops.indexOf('/') !== -1 && a % b === 0 && b > 1) opts.push(DIV, DIV);
      if (ops.indexOf('-') !== -1) opts.push(MINUS, MINUS);
    }
    if (ops.indexOf('x') !== -1) opts.push(TIMES);
    if (ops.indexOf('+') !== -1 || !opts.length) opts.push(PLUS);
    return rnd.pick(opts);
  }

  function calc(vals, op) {
    if (op === '') return vals[0];
    if (op === PLUS) return vals.reduce(function (s, v) { return s + v; }, 0);
    if (op === TIMES) return vals.reduce(function (s, v) { return s * v; }, 1);
    var a = Math.max(vals[0], vals[1]), b = Math.min(vals[0], vals[1]);
    return op === MINUS ? a - b : a / b;
  }

  // the operations a hidden-sign cage of k cells may mean
  function hiddenOps(k) { return k === 2 ? [PLUS, MINUS, TIMES, DIV] : [PLUS, TIMES]; }
  function reaches(vals, op, target) {
    if (op === DIV) { var a = Math.max(vals[0], vals[1]), b = Math.min(vals[0], vals[1]); if (a % b) return false; }
    return calc(vals, op) === target;
  }

  // can the cage still reach its target, given the values placed so far (0 = empty)?
  function cageOk(cg, vals) {
    if (cg.hidden) {
      var ops = hiddenOps(vals.length);
      if (vals.every(function (v) { return v; })) return ops.some(function (op) { return reaches(vals, op, cg.target); });
      if (vals.length === 2) return true;
      return cageOk({ op: PLUS, target: cg.target }, vals) || cageOk({ op: TIMES, target: cg.target }, vals);
    }
    var full = vals.every(function (v) { return v; });
    if (full) return calc(vals, cg.op) === cg.target;
    var known = vals.filter(function (v) { return v; });
    if (cg.op === PLUS) return known.reduce(function (s, v) { return s + v; }, 0) < cg.target;
    if (cg.op === TIMES) { var p = known.reduce(function (s, v) { return s * v; }, 1); return cg.target % p === 0; }
    return true;
  }

  // number of solutions (stops at 2)
  function countSolutions(n, cages, owner, fixed) {
    var g = fixed.map(function (row) { return row.slice(); });
    var count = 0;
    function ok(r, c, v) {
      for (var i = 0; i < n; i++) if (g[r][i] === v || g[i][c] === v) return false;
      g[r][c] = v;
      var cg = cages[owner[r * n + c]];
      var good = cageOk(cg, cg.cells.map(function (k) { return g[Math.floor(k / n)][k % n]; }));
      g[r][c] = 0;
      return good;
    }
    (function rec(k) {
      if (count > 1) return;
      while (k < n * n && g[Math.floor(k / n)][k % n]) k++;
      if (k === n * n) { count++; return; }
      var r = Math.floor(k / n), c = k % n;
      for (var v = 1; v <= n; v++) {
        if (ok(r, c, v)) { g[r][c] = v; rec(k + 1); g[r][c] = 0; if (count > 1) return; }
      }
    })(0);
    return count;
  }

  /* ---------- the hint's logic. K: n × n of known numbers (0 = empty) ---------- */
  function lineCands(P, K, k) {
    var n = P.n, r = Math.floor(k / n), c = k % n, out = [];
    for (var d = 1; d <= n; d++) {
      var used = false;
      for (var i = 0; i < n; i++) if ((i !== c && K[r][i] === d) || (i !== r && K[i][c] === d)) used = true;
      if (!used) out.push(d);
    }
    return out;
  }
  /* per empty square: line = what its row and column leave, cage = what its cage's sum/product allows (with the other
     squares of the cage taking numbers their own rows and columns leave), both = the two together */
  function candsOf(P, K, withCage) { // (withCage: also the cage alone, for the hint's words only)
    var n = P.n, line = [], cage = [], both = [];
    for (var k = 0; k < n * n; k++) line.push(K[Math.floor(k / n)][k % n] ? [] : lineCands(P, K, k));
    P.cages.forEach(function (cg) {
      var cs = cg.cells, opts = cs.map(function (x) { var v = K[Math.floor(x / n)][x % n]; return v ? [v] : line[x]; });
      var all = cs.map(function (x) { var v = K[Math.floor(x / n)][x % n]; return v ? [v] : [1, 2, 3, 4, 5, 6].slice(0, n); });
      (withCage ? [[opts, both], [all, cage]] : [[opts, both]]).forEach(function (pair) {
        var o = pair[0], seen = cs.map(function () { return {}; }), cur = [];
        (function walk(i) {
          if (i === cs.length) { if (cageOk(cg, cur)) cur.forEach(function (v, j) { seen[j][v] = 1; }); return; }
          o[i].forEach(function (d) {
            for (var j = 0; j < i; j++) if (cur[j] === d && (Math.floor(cs[j] / n) === Math.floor(cs[i] / n) || cs[j] % n === cs[i] % n)) return;
            cur[i] = d;
            if (i < cs.length - 1 && !cageOk(cg, cur.slice(0, i + 1).concat(cs.slice(i + 1).map(function () { return 0; })))) return;
            walk(i + 1);
          });
          cur.length = i;
        })(0);
        cs.forEach(function (x, j) { if (!K[Math.floor(x / n)][x % n]) pair[1][x] = Object.keys(seen[j]).map(Number).sort(function (a, b) { return a - b; }); });
      });
    });
    return { line: line, cage: cage, both: both };
  }
  /* a step: { kind 'single' (one number left for square k) | 'place' (number v has one square in a line), k, v, ... }
     or { bad: { kind 'none' (square k has no number) | 'line' (number v has no square in line L) } } */
  function plainStep(P, K, withCage) {
    var n = P.n, C = candsOf(P, K, withCage), k, L, v;
    for (k = 0; k < n * n; k++) if (!K[Math.floor(k / n)][k % n] && !C.both[k].length) return { bad: { kind: 'none', k: k } };
    for (L = 0; L < 2 * n; L++) for (v = 1; v <= n; v++) {
      var cells = []; for (var j = 0; j < n; j++) cells.push(L < n ? L * n + j : j * n + (L - n));
      if (cells.some(function (x) { return K[Math.floor(x / n)][x % n] === v; })) continue;
      var at = cells.filter(function (x) { return !K[Math.floor(x / n)][x % n] && C.both[x].indexOf(v) !== -1; });
      if (!at.length) return { bad: { kind: 'line', L: L, v: v } };
    }
    for (k = 0; k < n * n; k++) if (!K[Math.floor(k / n)][k % n] && C.both[k].length === 1)
      return { kind: 'single', k: k, v: C.both[k][0], line: C.line[k], cage: C.cage[k] };
    for (L = 0; L < 2 * n; L++) for (v = 1; v <= n; v++) {
      cells = []; for (j = 0; j < n; j++) cells.push(L < n ? L * n + j : j * n + (L - n));
      if (cells.some(function (x) { return K[Math.floor(x / n)][x % n] === v; })) continue;
      at = cells.filter(function (x) { return !K[Math.floor(x / n)][x % n] && C.both[x].indexOf(v) !== -1; });
      if (at.length === 1) return { kind: 'place', k: at[0], v: v, L: L, others: cells.filter(function (x) { return x !== at[0] && !K[Math.floor(x / n)][x % n]; }) };
    }
    return null;
  }
  function setK(K, n, k, v) { var T = K.map(function (row) { return row.slice(); }); T[Math.floor(k / n)][k % n] = v; return T; }
  function follow(P, K) {
    for (var t = 0; t < 60; t++) {
      var st = plainStep(P, K);
      if (!st) return { steps: t };
      if (st.bad) return { bad: st.bad, steps: t };
      K = setK(K, P.n, st.k, st.v);
    }
    return { steps: t };
  }
  // the next hint (K holds only right numbers): a plain step, else 'what if' on a square with two numbers left
  function nextStep(P, K, words) {
    var st = plainStep(P, K, words);
    if (st && !st.bad) return st;
    var n = P.n, C = candsOf(P, K), order = [];
    for (var k = 0; k < n * n; k++) if (!K[Math.floor(k / n)][k % n]) order.push(k);
    order.sort(function (a, b) { return C.both[a].length - C.both[b].length; });
    for (var q = 0; q < order.length; q++) {
      k = order[q]; if (C.both[k].length > 2) break;
      var right = P.sol[Math.floor(k / n)][k % n], wrong = C.both[k].filter(function (d) { return d !== right; })[0];
      var f = follow(P, setK(K, n, k, wrong));
      if (f.bad) return { kind: 'if', k: k, v: right, wrong: wrong, bad: f.bad, steps: f.steps };
    }
    return null;
  }
  // the hint's own logic solves the board: where it gets stuck, or after 4 'what if', that square is given
  function settle(P) {
    var n = P.n;
    for (var pass = 0; pass < 6; pass++) {
      var K = P.fixed.map(function (row) { return row.slice(); }), ifs = 0, added = false;
      for (var t = 0; t < n * n; t++) {
        var open = -1; for (var k = 0; k < n * n && open < 0; k++) if (!K[Math.floor(k / n)][k % n]) open = k;
        if (open < 0) break;
        var st = nextStep(P, K);
        if (st && st.kind === 'if') ifs++;
        if (!st || (st.kind === 'if' && ifs > 4)) { var j = st ? st.k : open, r = Math.floor(j / n), c = j % n; P.fixed[r][c] = K[r][c] = P.sol[r][c]; added = true; continue; }
        K = setK(K, n, st.k, st.v);
      }
      if (!added) break;
    }
    return P;
  }

  /* for "לימוד הכללים": one step = tap the square, then the number (the ring moves to the number once the square is picked) */
  function fillStep(cellCls, padSel, i, v, say, why) {
    function shown(c) { var lab = c.querySelector('.mc-lab'); var t = c.textContent; return (lab ? t.slice(lab.textContent.length) : t).trim(); }
    return {
      say: say, why: why,
      tap: function (b) { var c = b.querySelectorAll(cellCls)[i]; return c && c.classList.contains('is-sel') ? b.querySelectorAll(padSel)[v - 1] : c; },
      wait: function (b) { var c = b.querySelectorAll(cellCls)[i]; return !!c && shown(c) === String(v); }
    };
  }

  function makePuzzle(spec, rnd) {
    var n = spec.n;
    for (var attempt = 0; attempt < 60; attempt++) {
      var sol = latin(n, rnd);
      var cg = makeCages(sol, spec, rnd);
      var fixed = sol.map(function (row) { return row.map(function () { return 0; }); });
      var cells = rnd.shuffle(fixedCells(n));
      var g = 0;
      // the level's given cells, then more only if needed for a single solution
      for (; g < spec.given; g++) { var k = cells[g]; fixed[Math.floor(k / n)][k % n] = sol[Math.floor(k / n)][k % n]; }
      while (countSolutions(n, cg.cages, cg.owner, fixed) > 1 && g < cells.length) {
        var k2 = cells[g++]; fixed[Math.floor(k2 / n)][k2 % n] = sol[Math.floor(k2 / n)][k2 % n];
      }
      // needed too many extra givens: try other cages (the last try is kept whatever it needed)
      if (g > spec.given + (n >= 5 ? 2 : 1) && attempt < 59) continue;
      return settle({ n: n, sol: sol, cages: cg.cages, owner: cg.owner, fixed: fixed });
    }
    return null;
  }
  function fixedCells(n) { var a = []; for (var i = 0; i < n * n; i++) a.push(i); return a; }

  var css = [
    '.mc-grid{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));grid-template-rows:repeat(var(--n),minmax(0,1fr));width:var(--mcw,min(100%,calc(var(--n) * 4.6rem),max(calc(100svh - 20rem), min(82vw, 22rem))));',
    'aspect-ratio:1;direction:rtl;border:3px solid var(--ink);border-radius:var(--radius-sm);overflow:hidden;background:var(--ink);gap:0;}',
    '.mc-cell{position:relative;min-height:0;min-width:0;padding:0;border:0;background:var(--surface);color:var(--ink);font-family:var(--font-display);',
    'font-weight:900;font-size:min(clamp(1.5rem,7vw,2.1rem),calc(var(--mcw,100vw) / var(--n) * .5));cursor:pointer;display:grid;place-items:center;',
    'box-shadow:inset 0 0 0 1px var(--line);}',
    '.mc-cell.bt{border-top:3px solid var(--ink);}',
    '.mc-cell.bb{border-bottom:3px solid var(--ink);}',
    '.mc-cell.br{border-right:3px solid var(--ink);}',
    '.mc-cell.bl{border-left:3px solid var(--ink);}',
    '.mc-cell{padding-top:calc(min(4.6rem,var(--mcw,100vw) / var(--n)) * .16);}', // the number sits a little low: the cage label is above it
    '.mc-cell.is-fixed{color:var(--ink-soft);cursor:default;background:var(--surface-2);}',
    /* a cage reached exactly (as in קאקורו): full, its calculation gives the number, no digit clashes - its squares go
       green and its label gets a green mark */
    '.mc-cell.is-cageok{background:var(--c-green-soft);}',
    '.mc-lab.is-ok{background:var(--c-green);color:#fff;border-radius:.25em;padding:0 .15em;}',
    '.mc-cell.is-sel{background:var(--sun-soft);box-shadow:inset 0 0 0 3px var(--sun);}',
    '.mc-cell.is-focus{box-shadow:inset 0 0 0 4px var(--c-purple);}',
    '.mc-cell.is-bad{box-shadow:inset 0 0 0 4px var(--c-red);}',
    '.mc-cell.is-why{box-shadow:inset 0 0 0 4px var(--c-blue);}',
    '.mc-tip{margin:0;max-width:30rem;font-size:1.05rem;font-weight:700;line-height:1.35;text-align:center;background:var(--c-purple-soft);',
    'border:2px solid var(--c-purple);border-radius:var(--radius-sm);padding:.4rem .7rem;}',
    '.mc-cell.is-clash{color:var(--bad);}',
    '.mc-lab{position:absolute;top:2px;right:4px;font-family:var(--font-body);font-size:min(clamp(1.05rem,5vw,1.35rem),calc(var(--mcw,100vw) / var(--n) * .34));font-weight:900;',
    'color:var(--logic);line-height:1;direction:ltr;}',
    '.mc-done .mc-cell{background:var(--good-soft);}',
    '.mc-pad{display:grid;grid-template-columns:repeat(var(--k),minmax(0,1fr));gap:.45rem;width:100%;max-width:24rem;}',
    '.mc-pad .g-choice{min-height:3.5rem;font-size:1.6rem;padding:.2rem;}',
    /* a phone: the board is sized to the room left (squares of 40px at least); when that is not enough, the number pad
       and the buttons get lower */
    '.mc-c1 .mc-pad .g-choice{min-height:2.9rem;font-size:1.45rem;}.mc-c1 .mc-pad{gap:.35rem;}.play-board:has(.mc-c1){gap:.4rem;}',
    '.mc-c2 .mc-actions .btn{min-height:2.6rem;padding-block:.2rem;}',
    '.mc-actions{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:26rem;}.mc-actions .btn{flex:1 1 auto;min-width:0;padding-inline:.45rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'math-cages',
    maxLevel: 100,
    name: 'כלובי חשבון',
    skill: 'math',
    tagline: 'מלאו את הלוח לפי החשבון בכל כלוב',
    benefit: 'חשבון, חשיבה לוגית והסקת מסקנות',
    instructions: [
      'מלאו מספרים בלוח: בכל שורה ובכל טור כל מספר מופיע פעם אחת בלבד.',
      'הלוח מחולק לכלובים בקו עבה. המספר בפינה והסימן אומרים מה התוצאה: "5+" פירושו שסכום המספרים בכלוב הוא 5.',
      'לחצו על משבצת ואז על מספר. ב"−" וב"÷" מחסרים או מחלקים את הגדול בקטן.',
      'כשהלוח מלא ונכון, הוא נצבע בירוק. אין שעון.',
      'ברמות הגבוהות יש כלובים עם סימן שאלה, למשל "6?": הסימן מוסתר, ואחת מארבע הפעולות נותנת את התוצאה.'
    ],
    css: css,
    tutorial: {
      level: 1,
      puzzle: { n: 3, sol: [[1, 2, 3], [2, 3, 1], [3, 1, 2]], fixed: [[1, 0, 0], [0, 3, 1], [3, 1, 2]],
        cages: [{ cells: [0, 3], op: '+', target: 3 }, { cells: [1, 2], op: '×', target: 6 }, { cells: [4, 5, 8], op: '+', target: 6 }, { cells: [6, 7], op: '+', target: 4 }],
        owner: [0, 1, 1, 0, 2, 2, 3, 3, 2] },
      steps: [
        { say: 'בכל שורה ובכל טור כל מספר מ-1 עד 3 פעם אחת. קו עבה מקיף "כלוב", ובפינה שלו כתוב מה יוצא מהמספרים בו: 3+ = בחיבור יוצא 3, 6× = בכפל יוצא 6.', show: '.mc-grid' },
        fillStep('.mc-cell', '.mc-pad .g-choice', 3, 2, 'בכלוב של המשבצת המסומנת כתוב 3+, ויש בו כבר 1. 1 ועוד כמה הם 3? לחצו על המשבצת, ואז על המספר.', 'נכון! 1+2=3.'),
        fillStep('.mc-cell', '.mc-pad .g-choice', 1, 2, 'בכלוב העליון כתוב 6×: כפל. בשורה כבר יש 1, אז חסרים 2 ו-3. בטור של המשבצת המסומנת כבר יש 3, אז כאן 2.', 'נכון! בטור כבר היה 3.'),
        fillStep('.mc-cell', '.mc-pad .g-choice', 2, 3, '2 כפול כמה הם 6?', 'נכון! 2×3=6, ובשורה 1, 2, 3. ובכלוב עם − או ÷ מחסרים או מחלקים את הגדול בקטן.')
      ]
    },
    _model: { nextStep: nextStep, setK: setK, makePuzzle: makePuzzle, countSolutions: countSolutions, calc: calc, cageOk: cageOk, LEVELS: LEVELS },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var ROUNDS = ctx.tutorial ? 1 : spec.n <= 3 ? 4 : 3;
      var move = null; // the arrow keys, for the board on show
      ctx.arrows(function (dx, dy) { if (move) move(dx, dy); });
      var round = 0, solved = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: solved, total: ROUNDS, note: 'פתרתם ' + solved + ' מתוך ' + ROUNDS + ' לוחות' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        var pz = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(spec, ctx); }, null, 20); // not a riddle played lately
        play(pz);
      }

      function play(pz) {
        root.innerHTML = '';
        var n = pz.n;
        var g = pz.fixed.map(function (row) { return row.slice(); });
        var sel = -1, done = false, hints = 0, focus = null; // focus = the hinted cell { k, step, bad }
        root.__mc = pz; // (for tests)

        var labelAt = {};
        pz.cages.forEach(function (cg) {
          // label in the cage's top-right cell (rtl: the smallest row, then the smallest column = rightmost)
          var first = cg.cells.slice().sort(function (a, b) { return Math.floor(a / n) - Math.floor(b / n) || (a % n) - (b % n); })[0];
          labelAt[first] = cg.hidden ? cg.target + '?' : cg.op ? cg.target + cg.op : String(cg.target);
        });
        var cells = [];
        for (var k = 0; k < n * n; k++) {
          (function (k) {
            var r = Math.floor(k / n), c = k % n, o = pz.owner[k];
            var same = function (rr, cc) { return rr >= 0 && rr < n && cc >= 0 && cc < n && pz.owner[rr * n + cc] === o; };
            // grid is rtl: column c-1 is to the right, c+1 to the left
            var cls = 'mc-cell' + (same(r - 1, c) ? '' : ' bt') + (same(r + 1, c) ? '' : ' bb') +
              (same(r, c - 1) ? '' : ' br') + (same(r, c + 1) ? '' : ' bl') + (pz.fixed[r][c] ? ' is-fixed' : '');
            var b = el('button', { class: cls, type: 'button', 'aria-label': 'שורה ' + (r + 1) + ', משבצת ' + (c + 1) + (labelAt[k] ? ', כלוב ' + labelAt[k] : ''),
              onclick: function () { select(k); } });
            cells.push(b);
          })(k);
        }
        var grid = el('div', { class: 'mc-grid', style: { '--n': n } }, cells);
        var pad = el('div', { class: 'mc-pad', style: { '--k': n + 1 } });
        for (var v = 1; v <= n; v++) {
          (function (v) { pad.appendChild(el('button', { class: 'g-choice', type: 'button', onclick: function () { put(v); } }, String(v))); })(v);
        }
        pad.appendChild(el('button', { class: 'g-choice', type: 'button', 'aria-label': 'מחיקה', onclick: function () { put(0); } }, '⌫'));
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var showBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reveal }, 'פתרון');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה הכול');
        var actions = el('div', { class: 'g-actions mc-actions' }, [hintBtn, undoBtn, clearBtn, showBtn]);
        ctx.lastResort(showBtn, hintBtn); // the solution only after trying (two hints)
        var past = []; // earlier boards, for "בטל"
        var tip = el('p', { class: 'mc-tip', 'aria-live': 'polite', hidden: true });
        root.appendChild(grid);
        root.appendChild(tip);
        root.appendChild(pad);
        root.appendChild(actions);
        ctx.setStatus('לחצו על משבצת ריקה, ואז על מספר');
        sel = -1; // the player picks where to start
        render();

        function clash(r, c) {
          var v = g[r][c];
          if (!v) return false;
          for (var i = 0; i < n; i++) if ((i !== c && g[r][i] === v) || (i !== r && g[i][c] === v)) return true;
          return false;
        }

        function render() {
          var okCell = {};
          pz.cages.forEach(function (cg) {
            var vals = cg.cells.map(function (k) { return g[Math.floor(k / n)][k % n]; });
            if (vals.every(function (v) { return v; }) && cageOk(cg, vals) &&
                !cg.cells.some(function (k) { return clash(Math.floor(k / n), k % n); })) cg.cells.forEach(function (k) { okCell[k] = true; });
          });
          cells.forEach(function (b, k) {
            var r = Math.floor(k / n), c = k % n;
            b.innerHTML = '';
            if (labelAt[k]) b.appendChild(el('span', { class: 'mc-lab' + (okCell[k] && !done ? ' is-ok' : '') }, labelAt[k]));
            b.classList.toggle('is-cageok', !!okCell[k] && !done);
            if (g[r][c]) b.appendChild(document.createTextNode(String(g[r][c])));
            b.classList.toggle('is-sel', k === sel && !done);
            b.classList.toggle('is-clash', clash(r, c));
            b.classList.toggle('is-focus', !!focus && focus.k === k && !done);
            b.classList.toggle('is-bad', !!focus && !!focus.bad && focus.k === k && !done);
            b.classList.toggle('is-why', !!focus && !!focus.why && focus.why.indexOf(k) !== -1 && focus.k !== k && !done);
            b.disabled = done;
          });
          [].forEach.call(pad.children, function (b) { b.disabled = done || sel < 0; });
          hintBtn.disabled = showBtn.disabled = done;
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !anyPlayed();
        }
        function anyPlayed() {
          for (var k = 0; k < n * n; k++) if (g[Math.floor(k / n)][k % n] && !pz.fixed[Math.floor(k / n)][k % n]) return true;
          return false;
        }
        function snapshot() { past.push(g.map(function (row) { return row.slice(); })); }
        function undo() {
          if (done || !past.length) return;
          ctx.sound('tap');
          g = past.pop();
          if (focus && !focus.bad && val(focus.k)) { focus = null; tip.hidden = true; }
          ctx.setStatus('הצעד האחרון בוטל');
          render();
        }
        // every number the player wrote goes; the numbers given at the start stay
        function clearAll() {
          if (done || !anyPlayed()) return;
          ctx.sound('tap');
          snapshot();
          g = g.map(function (row, r) { return row.map(function (v, c) { return pz.fixed[r][c] ? v : 0; }); });
          focus = null; tip.hidden = true;
          ctx.setStatus('הלוח נוקה. אפשר להתחיל מחדש (או "בטל")');
          render();
        }

        // the arrow keys move the picked square (skipping squares that cannot be picked)
        function stepTo(r0, c0, dr, dc, R, Cn, ok) {
          var r = r0, c = c0;
          for (var k = 0; k < Math.max(R, Cn); k++) { r += dr; c += dc; if (r < 0 || c < 0 || r >= R || c >= Cn) return -1; if (ok(r, c)) return r * Cn + c; }
          return -1;
        }
        move = function (dx, dy) {
          if (done) return;
          var free = function (r, c) { return !pz.fixed[r][c]; };
          if (sel < 0) { for (var q = 0; q < n * n; q++) if (free(Math.floor(q / n), q % n)) { sel = q; break; } render(); return; }
          var to = stepTo(Math.floor(sel / n), sel % n, dy, -dx, n, n, free); // the board reads right to left
          if (to >= 0) { sel = to; render(); }
        };
        function select(k) {
          if (done || pz.fixed[Math.floor(k / n)][k % n]) return;
          ctx.sound('tap');
          sel = k;
          render();
        }

        function put(v) {
          if (done || sel < 0) return;
          ctx.sound('tap');
          if (focus && focus.k === sel) { focus = null; tip.hidden = true; }
          if (g[Math.floor(sel / n)][sel % n] === v) return;
          snapshot();
          g[Math.floor(sel / n)][sel % n] = v;
          // the same cell stays picked: the player chooses where to go next
          render();
          checkDone();
        }

        /* ---------- hints that teach: point at one cell and explain how to work it out, never fill it in ---------- */
        function val(k) { return g[Math.floor(k / n)][k % n]; }
        function right(k) { return val(k) && val(k) === pz.sol[Math.floor(k / n)][k % n]; }
        // numbers still missing from k's row and column (only correct numbers count)
        function lineOpts(k) {
          var r = Math.floor(k / n), c = k % n, out = [];
          for (var d = 1; d <= n; d++) {
            var used = false;
            for (var i = 0; i < n; i++) if ((i !== c && right(r * n + i) && val(r * n + i) === d) || (i !== r && right(i * n + c) && val(i * n + c) === d)) used = true;
            if (!used) out.push(d);
          }
          return out;
        }
        // numbers k can take so that its cage can still reach its target
        function cageOpts(k) {
          var cg = pz.cages[pz.owner[k]], cs = cg.cells, out = {};
          var opts = cs.map(function (x) { return x === k ? lineOpts(x) : right(x) ? [val(x)] : lineOpts(x); });
          var cur = [];
          (function walk(i) {
            if (i === cs.length) { if (cageOk(cg, cur)) out[cur[cs.indexOf(k)]] = true; return; }
            opts[i].forEach(function (d) {
              // no number twice in a row or column inside the cage
              for (var j = 0; j < i; j++) if (cur[j] === d && (Math.floor(cs[j] / n) === Math.floor(cs[i] / n) || cs[j] % n === cs[i] % n)) return;
              cur[i] = d; walk(i + 1);
            });
          })(0);
          return Object.keys(out).map(Number).sort(function (a, b) { return a - b; });
        }
        function cageLabel(k) {
          var cg = pz.cages[pz.owner[k]];
          return cg.hidden ? cg.target + '?' : cg.op ? cg.target + cg.op : String(cg.target);
        }
        function listOrAsk(name, list) { return list.length === 1 ? name + ' מתאים רק מספר אחד. איזה?' : name + ' אפשר: ' + list.join(', '); }
        /* a hint: a wrong number first (red, and the right one); else the next number and why (purple: the square,
           blue: the squares that decide): one number left by the row and column, by the cage, or by both together; a
           number with one place left in a row or column; 'what if' (a square with two numbers left); only then the
           number itself. Each says how to write it. */
        function hint() {
          if (done) return;
          hints++;
          var lst = function (a) { return a.length === 1 ? String(a[0]) : a.slice(0, -1).join(', ') + ' או ' + a[a.length - 1]; };
          var and = function (a) { return a.length === 1 ? String(a[0]) : a.slice(0, -1).join(', ') + ' ו-' + a[a.length - 1]; };
          var write = function (v) { return 'לחצו עליה ואז על ' + v; };
          var rowOf = function (k) { var r = Math.floor(k / n), o = []; for (var i = 0; i < n; i++) o.push(r * n + i); return o; };
          var colOf = function (k) { var c = k % n, o = []; for (var i = 0; i < n; i++) o.push(i * n + c); return o; };
          for (var b = 0; b < n * n; b++) if (val(b) && !right(b)) {
            var br = Math.floor(b / n), bc = b % n, rv = pz.sol[br][bc];
            focus = { k: b, bad: true }; sel = b;
            showTip('המספר ' + val(b) + ' במשבצת המסומנת באדום לא נכון' + (clash(br, bc) ? ': הוא כבר מופיע בשורה או בטור שלה' : '') + '. שם צריך ' + rv + ': ' + write(rv) + '.');
            render(); return;
          }
          var K = g.map(function (row, r) { return row.map(function (v, c) { return v && v === pz.sol[r][c] ? v : 0; }); });
          var st = nextStep(pz, K, true);
          if (!st) {
            for (var k0 = 0; k0 < n * n && val(k0); k0++);
            if (k0 >= n * n) return;
            var v0 = pz.sol[Math.floor(k0 / n)][k0 % n];
            focus = { k: k0, why: [] }; sel = k0;
            showTip('זה צעד קשה, אז הנה הוא: במשבצת הסגולה ' + v0 + '. ' + write(v0) + '.');
            render(); return;
          }
          var k = st.k, v = st.v, text, why = [];
          var filled = function (cs) { return cs.filter(function (x) { return x !== k && right(x); }); };
          var cg = pz.cages[pz.owner[k]], lab = '\u200e' + cageLabel(k) + '\u200e'; // (left-to-right marks around it keep the sign on the right, as on the board: 72?)
          if (st.kind === 'single') {
            var rowLeft = lineCands(pz, K.map(function (row, r) { return r === Math.floor(k / n) ? row : row.map(function () { return 0; }); }), k);
            var colLeft = lineCands(pz, K.map(function (row) { return row.map(function (x, c) { return c === k % n ? x : 0; }); }), k);
            if (rowLeft.length === 1) { why = filled(rowOf(k)); text = 'בשורה הכחולה חסר רק ' + v + '. ' + write(v) + '.'; }
            else if (colLeft.length === 1) { why = filled(colOf(k)); text = 'בטור הכחול חסר רק ' + v + '. ' + write(v) + '.'; }
            else if (st.line.length === 1) {
              why = filled(rowOf(k).concat(colOf(k)));
              var seen = []; why.forEach(function (x) { if (seen.indexOf(val(x)) === -1) seen.push(val(x)); }); seen.sort();
              text = 'בשורה ובטור של המשבצת הסגולה כבר יש ' + and(seen) + ' (בכחול). חסר רק ' + v + '. ' + write(v) + '.';
            } else if (st.cage.length === 1) {
              why = filled(cg.cells);
              text = 'בכלוב ' + lab + (why.length ? ' כבר יש ' + and(why.map(val)) + ' (בכחול)' : '') + '. רק ' + v + ' במשבצת הסגולה משלים את החשבון. ' + write(v) + '.';
            } else {
              var common = st.line.filter(function (d) { return st.cage.indexOf(d) !== -1; });
              if (common.length === 1) {
                why = filled(cg.cells);
                text = 'לפי השורה והטור, במשבצת הסגולה אפשר ' + lst(st.line) + '. לפי הכלוב ' + lab + (why.length ? ' (עם מה שבכחול)' : '') + ' אפשר ' + lst(st.cage) +
                  '. רק ' + v + ' מתאים לשניהם: ' + write(v) + '.';
              } else { // the cage's other squares cannot take what their own rows and columns have
                why = cg.cells.filter(function (x) { return x !== k; });
                text = 'בכלוב ' + lab + ' (הסגולה והכחולות): בכל דרך לקבל ' + cg.target + ' בלי מספר שכבר יש בשורה או בטור, בסגולה יוצא ' + v + '. ' + write(v) + '.';
              }
            }
          } else if (st.kind === 'place') {
            var isRow = st.L < n; why = st.others;
            text = (isRow ? 'בשורה' : 'בטור') + ' של המשבצת הסגולה חסר עוד ' + v + '. במשבצות הריקות האחרות (בכחול) הוא לא יכול להיות: לפי ' + (isRow ? 'הטור' : 'השורה') + ' או לפי הכלוב שלהן. אז הוא בסגולה: ' + write(v) + '.';
          } else {
            var bd = st.bad;
            why = bd.kind === 'none' ? [bd.k] : [];
            var badTxt = bd.kind === 'none' ? 'למשבצת הכחולה לא יישאר שום מספר' : (bd.L < n ? 'בשורה ' + (bd.L + 1) : 'בטור ' + (bd.L - n + 1)) + ' לא יהיה מקום ל-' + bd.v;
            if (bd.kind === 'line') for (var j = 0; j < n; j++) why.push(bd.L < n ? bd.L * n + j : j * n + (bd.L - n));
            text = 'נסו לחשוב: במשבצת הסגולה אפשר רק ' + lst([st.wrong, v].sort()) + '. אם יהיה בה ' + st.wrong + ', ' + (st.steps ? 'אחרי מה שזה מכריח, ' : '') +
              badTxt + (bd.kind === 'line' ? ' (בכחול)' : '') + '. אז ' + v + ': ' + write(v) + '.';
          }
          focus = { k: k, why: why }; sel = k;
          showTip(text);
          render();
        }
        // the hint is said in the line above the board (as in the other games), and the board fits again
        function showTip(t) { tip.hidden = true; ctx.setStatus('רמז: ' + t); setTimeout(fit, 0); }
        var gridMax = 'min(100%, calc(' + n + ' * 4.6rem))';
        function fit() {
          if (!grid.isConnected) return;
          root.classList.remove('mc-c1', 'mc-c2');
          if (ctx.fitSize(grid, '--mcw', gridMax, n * 40 + 6) > n * 40 + 6.5) return;
          ctx.fitSteps(root, ['mc-c1', 'mc-c2']);
          ctx.fitSize(grid, '--mcw', gridMax, n * 36 + 6); // (36px squares only when a long hint needs the room)
        }
        setTimeout(fit, 0);

        function reveal() {
          if (done) return;
          g = pz.sol.map(function (row) { return row.slice(); });
          hints = 99; focus = null; tip.hidden = true;
          checkDone();
        }

        function checkDone() {
          for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (g[r][c] !== pz.sol[r][c]) {
            var full = g.every(function (row) { return row.every(function (v) { return v; }); });
            if (full) ctx.setStatus('הלוח מלא, אבל משהו לא מסתדר. בדקו שורות, טורים וכלובים');
            return;
          }
          done = true;
          var ok = hints <= 2; // one cell explained twice still counts as solved alone
          focus = null; tip.hidden = true;
          if (ok) solved++;
          grid.classList.add('mc-done');
          render();
          ctx.setStatus(hints === 99 ? 'זה הפתרון' : ok ? 'מצוין! הלוח פתור' : 'הלוח פתור, בעזרת רמזים');
          ctx.feedback(hints === 99 ? false : ok || 'fixed', hints === 99 ? 'הנה הפתרון' : ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () {
            actions.innerHTML = '';
            if (hints !== 99) { ctx.wait(ctx.SOLVED_MS).then(nextRound); return; } // a correct answer moves on by itself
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
