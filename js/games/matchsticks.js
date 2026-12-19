/* גפרורים — classic matchstick riddles (logic, spatial planning). Untimed.
   A board of matchsticks on a lattice of squares or of triangles. Three kinds of riddle:
   - move:   "move N matches so there are K squares" (every match must be a side of a square),
   - remove: "take away N matches so K squares are left" (same rule),
   - copy:   "move N matches to make the shape in the picture" (anywhere on the board).
   Counting is of the small shapes, and from level 51 of all sizes (4 small squares make one big one too).
   Every riddle is checked: all the arrangements that keep the rule are listed, so N is truly the fewest moves.
   User request 2026-12-10: "change matchsticks to create a different shape". */
(function () {
  'use strict';

  /* ---------- lattices ---------- */
  var S3 = Math.sqrt(3) / 2;

  /* A lattice: pts [{x,y}] (board units), edges [{a,b}] (point indices), cells (unit shapes) and shapes (all sizes),
     each {e:[edge ids], k:size, c:[x,y] middle}, and shift(edge, d) = the edge moved by a lattice step d (or -1). */
  function squareLattice(W, H) {
    var pid = {}, pts = [], edges = [], eid = {};
    function P(x, y) { var k = x + ',' + y; if (!(k in pid)) { pid[k] = pts.length; pts.push({ x: x, y: y, i: x, j: y }); } return pid[k]; }
    function E(x1, y1, x2, y2) { var k = x1 + ',' + y1 + ',' + x2 + ',' + y2; return k in eid ? eid[k] : -1; }
    var x, y;
    for (y = 0; y <= H; y++) for (x = 0; x <= W; x++) P(x, y);
    for (y = 0; y <= H; y++) for (x = 0; x < W; x++) { eid[x + ',' + y + ',' + (x + 1) + ',' + y] = edges.length; edges.push({ a: P(x, y), b: P(x + 1, y), d: 'h', i: x, j: y }); }
    for (y = 0; y < H; y++) for (x = 0; x <= W; x++) { eid[x + ',' + y + ',' + x + ',' + (y + 1)] = edges.length; edges.push({ a: P(x, y), b: P(x, y + 1), d: 'v', i: x, j: y }); }
    var shapes = [];
    for (var k = 1; k <= Math.min(W, H); k++) for (y = 0; y + k <= H; y++) for (x = 0; x + k <= W; x++) {
      var e = [];
      for (var t = 0; t < k; t++) {
        e.push(E(x + t, y, x + t + 1, y), E(x + t, y + k, x + t + 1, y + k), E(x, y + t, x, y + t + 1), E(x + k, y + t, x + k, y + t + 1));
      }
      shapes.push({ e: e, k: k, c: [x + k / 2, y + k / 2] });
    }
    return {
      kind: 'sq', W: W, H: H, w: W, h: H, pts: pts, edges: edges, shapes: shapes,
      cells: shapes.filter(function (s) { return s.k === 1; }),
      shift: function (ei, d) {
        var g = edges[ei], i = g.i + d[0], j = g.j + d[1];
        return g.d === 'h' ? E(i, j, i + 1, j) : E(i, j, i, j + 1);
      },
      steps: function () { var out = []; for (var a = -W; a <= W; a++) for (var b = -H; b <= H; b++) out.push([a, b]); return out; }
    };
  }

  /* Triangles: lattice points (i, j) at x = i + j/2, y = (n - j)·√3/2 (j = 0 at the bottom). The region is a big
     triangle of side n (i + j ≤ n). Unit edges go (1,0), (0,1) and (-1,1). */
  function triLattice(n) {
    var pid = {}, pts = [], edges = [], eid = {};
    function inR(i, j) { return i >= 0 && j >= 0 && i + j <= n; }
    function P(i, j) { var k = i + ',' + j; if (!(k in pid)) { pid[k] = pts.length; pts.push({ x: i + j / 2, y: (n - j) * S3, i: i, j: j }); } return pid[k]; }
    function key(i1, j1, i2, j2) { return (i1 < i2 || (i1 === i2 && j1 < j2)) ? i1 + ',' + j1 + ',' + i2 + ',' + j2 : i2 + ',' + j2 + ',' + i1 + ',' + j1; }
    function E(i1, j1, i2, j2) { var k = key(i1, j1, i2, j2); return k in eid ? eid[k] : -1; }
    var i, j, D = [[1, 0], [0, 1], [-1, 1]];
    for (j = 0; j <= n; j++) for (i = 0; i + j <= n; i++) P(i, j);
    for (j = 0; j <= n; j++) for (i = 0; i + j <= n; i++) D.forEach(function (d, di) {
      var i2 = i + d[0], j2 = j + d[1];
      if (!inR(i2, j2)) return;
      eid[key(i, j, i2, j2)] = edges.length;
      edges.push({ a: P(i, j), b: P(i2, j2), d: di, i: i, j: j });
    });
    var shapes = [];
    function side(i0, j0, d, k, out) { for (var t = 0; t < k; t++) out.push(E(i0 + d[0] * t, j0 + d[1] * t, i0 + d[0] * (t + 1), j0 + d[1] * (t + 1))); }
    for (var k = 1; k <= n; k++) for (j = 0; j <= n; j++) for (i = 0; i + j <= n; i++) {
      if (inR(i + k, j) && inR(i, j + k)) { // pointing up: (i,j) (i+k,j) (i,j+k)
        var e = []; side(i, j, [1, 0], k, e); side(i, j, [0, 1], k, e); side(i + k, j, [-1, 1], k, e);
        shapes.push({ e: e, k: k, up: true, c: [i + k / 3 + j / 2 + k / 6, (n - j - k / 3) * S3] });
      }
      if (inR(i + k, j + k)) { // pointing down: (i+k,j) (i,j+k) (i+k,j+k)
        var f = []; side(i, j + k, [1, 0], k, f); side(i + k, j, [0, 1], k, f); side(i + k, j, [-1, 1], k, f);
        shapes.push({ e: f, k: k, up: false, c: [i + 2 * k / 3 + j / 2 + k / 3, (n - j - 2 * k / 3) * S3] });
      }
    }
    return {
      kind: 'tri', n: n, w: n, h: n * S3, pts: pts, edges: edges, shapes: shapes,
      cells: shapes.filter(function (s) { return s.k === 1; }),
      shift: function (ei, d) {
        var g = edges[ei], dd = D[g.d];
        return E(g.i + d[0], g.j + d[1], g.i + d[0] + dd[0], g.j + d[1] + dd[1]);
      },
      steps: function () { var out = []; for (var a = -n; a <= n; a++) for (var b = -n; b <= n; b++) out.push([a, b]); return out; }
    };
  }

  /* ---------- edge sets as two 30-bit numbers ---------- */
  function mk() { return [0, 0]; }
  function has(m, e) { return e < 30 ? (m[0] >>> e) & 1 : (m[1] >>> (e - 30)) & 1; }
  function add(m, e) { if (e < 30) m[0] |= 1 << e; else m[1] |= 1 << (e - 30); }
  function pc(x) { x = x - ((x >>> 1) & 0x55555555); x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24; }
  function size(m) { return pc(m[0]) + pc(m[1]); }
  function common(a, b) { return pc(a[0] & b[0]) + pc(a[1] & b[1]); }
  function sub(a, b) { return (a[0] & b[0]) === a[0] && (a[1] & b[1]) === a[1]; } // a ⊆ b
  function keyOf(m) { return m[0] + ':' + m[1]; }
  function fromList(list) { var m = mk(); list.forEach(function (e) { add(m, e); }); return m; }
  function toList(m, E) { var out = []; for (var e = 0; e < E; e++) if (has(m, e)) out.push(e); return out; }

  /* The shapes (of the counted kind) whose every side is in m. */
  function complete(lat, m, all) {
    return (all ? lat.shapes : lat.cells).filter(function (s) { return s.e.every(function (e) { return has(m, e); }); });
  }
  function count(lat, m, all) { return complete(lat, m, all).length; }
  /* matches that are not a side of any counted shape */
  function loose(lat, m, all) {
    var used = mk();
    complete(lat, m, all).forEach(function (s) { s.e.forEach(function (e) { add(used, e); }); });
    return toList(m, lat.edges.length).filter(function (e) { return !has(used, e); });
  }
  function connected(lat, m) {
    var list = toList(m, lat.edges.length);
    if (!list.length) return false;
    var seen = {}, stack = [list[0]], at = {};
    list.forEach(function (e) { [lat.edges[e].a, lat.edges[e].b].forEach(function (p) { (at[p] = at[p] || []).push(e); }); });
    seen[list[0]] = 1;
    var n = 1;
    while (stack.length) {
      var e = stack.pop();
      [lat.edges[e].a, lat.edges[e].b].forEach(function (p) {
        at[p].forEach(function (f) { if (!seen[f]) { seen[f] = 1; n++; stack.push(f); } });
      });
    }
    return n === list.length;
  }

  /* Every arrangement that keeps the rule (each match a side of a counted shape): small = unions of unit shapes
     that form no extra unit shape; all = unions of shapes of any size. {m, n: matches, k: shapes, key}. */
  var cache = {};
  function arrangements(lat, all) {
    var ck = lat.kind + (lat.W || lat.n) + 'x' + (lat.H || '') + (all ? 'A' : 'S');
    if (cache[ck]) return cache[ck];
    var base = all ? lat.shapes : lat.cells, B = base.length, seen = {}, out = [];
    var masks = base.map(function (s) { return fromList(s.e); });
    for (var sub0 = 1; sub0 < (1 << B); sub0++) {
      var m = mk();
      for (var b = 0; b < B; b++) if (sub0 & (1 << b)) { m[0] |= masks[b][0]; m[1] |= masks[b][1]; }
      var key = keyOf(m);
      if (seen[key]) continue;
      if (!all) { // closed: no unit shape outside the subset is complete
        var k = 0, ok = true;
        for (b = 0; b < B; b++) {
          var full = sub(masks[b], m);
          if (full) { k++; if (!(sub0 & (1 << b))) { ok = false; break; } }
        }
        if (!ok) continue;
        seen[key] = 1;
        out.push({ m: m, n: size(m), k: k });
      } else {
        seen[key] = 1;
        out.push({ m: m, n: size(m), k: count(lat, m, true) });
      }
    }
    cache[ck] = out;
    return out;
  }

  /* The same picture anywhere on the board: a key for a set up to moving it (the smallest lattice step that
     brings it to the corner). */
  function shapeKey(lat, m) {
    var list = toList(m, lat.edges.length), mi = Infinity, mj = Infinity;
    list.forEach(function (e) { var g = lat.edges[e]; mi = Math.min(mi, g.i); mj = Math.min(mj, g.j); });
    return list.map(function (e) { var g = lat.edges[e]; return g.d + '.' + (g.i - mi) + '.' + (g.j - mj); }).sort().join('|');
  }
  /* every place the picture m can be put on the board */
  function placements(lat, m) {
    var list = toList(m, lat.edges.length), out = [];
    lat.steps().forEach(function (d) {
      var t = mk();
      for (var i = 0; i < list.length; i++) { var s = lat.shift(list[i], d); if (s < 0) return; add(t, s); }
      out.push(t);
    });
    return out;
  }

  /* ---------- levels ---------- */
  /* lat: 'sq' W×H or 'tri' n; type move / remove / copy; N = matches to move or take away (always the fewest);
     all = count shapes of every size. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    var s;
    if (L <= 4) s = { lat: ['sq', 3, 2], type: 'move', N: 1 };
    // 4 × 3 boards from level 5: a 3 × 3 board has too few different riddles (user: no repeating riddles)
    else if (L <= 8) s = { lat: ['sq', 4, 3], type: 'remove', N: L <= 6 ? 1 : 2 };
    else if (L <= 12) s = { lat: ['sq', 4, 3], type: 'copy', N: L <= 10 ? 1 : 2 };
    else if (L <= 18) s = { lat: ['sq', 4, 3], type: 'move', N: 2 };
    else if (L <= 24) s = { lat: ['tri', 3], type: 'move', N: 1 };
    else if (L <= 30) s = { lat: ['tri', 4], type: 'remove', N: 2 };
    else if (L <= 36) s = { lat: ['sq', 4, 3], type: 'move', N: 3 };
    else if (L <= 42) s = { lat: ['tri', 4], type: 'move', N: 2 };
    else if (L <= 46) s = { lat: ['tri', 4], type: 'copy', N: 2 };
    else if (L <= 50) s = { lat: ['sq', 4, 4], type: 'remove', N: L <= 48 ? 3 : 4 };
    else if (L <= 60) s = { lat: ['sq', 3, 3], type: 'remove', N: L <= 55 ? 2 : 3, all: true };
    else if (L <= 70) s = { lat: ['sq', 3, 3], type: 'move', N: L <= 65 ? 1 : 2, all: true };
    else if (L <= 78) s = { lat: ['tri', 3], type: L % 2 ? 'move' : 'remove', N: 2, all: true };
    else if (L <= 86) s = { lat: ['sq', 4, 4], type: L % 2 ? 'move' : 'copy', N: 3 };
    else if (L <= 94) s = { lat: ['tri', 4], type: 'move', N: 3 };
    else s = { mix: [18, 30, 36, 46, 58, 68, 74, 82, 90].map(spec) }; // 95–100: a different kind each round
    s.rounds = L <= 20 ? 3 : 2;
    return s;
  }
  var lats = {};
  function latticeOf(sp) {
    var k = sp.lat.join(',');
    if (!lats[k]) lats[k] = sp.lat[0] === 'sq' ? squareLattice(sp.lat[1], sp.lat[2]) : triLattice(sp.lat[1]);
    return lats[k];
  }

  /* A riddle for the spec: {lat, type, N, all, start (mask), K (shapes wanted) or target (picture mask),
     goal: one arrangement that solves it, k0: shapes at the start}. */
  function makePuzzle(sp, rnd) {
    var lat = latticeOf(sp), all = !!sp.all, arr = arrangements(lat, all), E = lat.edges.length;
    var byN = {};
    arr.forEach(function (a) { (byN[a.n] = byN[a.n] || []).push(a); });
    // starts: a neat connected figure, at least 2 shapes, not filling the whole board
    var starts = arr.filter(function (a) { return a.k >= 2 && a.n <= E - 3 && a.n >= 5; });
    for (var t = 0; t < 300; t++) {
      var S = rnd.pick(starts);
      if (!connected(lat, S.m)) continue;
      var out = null;
      if (sp.type === 'move') {
        var best = {};
        byN[S.n].forEach(function (T) {
          if (T.k === S.k) return;
          var d = S.n - common(S.m, T.m);
          if (!best[T.k] || d < best[T.k].d) best[T.k] = { d: d, T: T };
        });
        var ks = Object.keys(best).filter(function (k) { return best[k].d === sp.N; });
        if (!ks.length) continue;
        var K = +rnd.pick(ks);
        out = { K: K, goal: best[K].T.m };
      } else if (sp.type === 'remove') {
        var left = byN[S.n - sp.N] || [], got = {};
        left.forEach(function (T) { if (sub(T.m, S.m) && T.k !== S.k) (got[T.k] = got[T.k] || []).push(T); });
        var kk = Object.keys(got);
        if (!kk.length) continue;
        var K2 = +rnd.pick(kk);
        out = { K: K2, goal: rnd.pick(got[K2]).m };
      } else { // copy: another connected figure of the same matches, the fewest moves to it anywhere is N
        var sk = shapeKey(lat, S.m), groups = {};
        byN[S.n].forEach(function (T) {
          if (!connected(lat, T.m)) return;
          var k2 = shapeKey(lat, T.m);
          if (k2 === sk) return;
          var d = S.n - common(S.m, T.m);
          if (!groups[k2] || d < groups[k2].d) groups[k2] = { d: d, T: T };
        });
        var keys = Object.keys(groups).filter(function (k) { return groups[k].d === sp.N; });
        if (!keys.length) continue;
        var g = groups[rnd.pick(keys)];
        out = { target: g.T.m, tkey: shapeKey(lat, g.T.m), goal: g.T.m, K: g.T.k };
      }
      out.lat = lat; out.type = sp.type; out.N = sp.N; out.all = all; out.start = S.m; out.k0 = S.k; out.n = S.n;
      return out;
    }
    return sp.type === 'move' ? knocked(sp, rnd, lat, all, arr, byN) : null;
  }
  /* "move" riddles that no neat start gives (one match away, small boards): a solution with N matches knocked out
     of place, each next to the figure; kept when N is still the fewest moves to K shapes. */
  function knocked(sp, rnd, lat, all, arr, byN) {
    var E = lat.edges.length;
    var goals = arr.filter(function (a) { return a.k >= 2 && a.n <= E - sp.N - 1 && a.n >= 5 && connected(lat, a.m); });
    for (var t = 0; t < 400 && goals.length; t++) {
      var T = rnd.pick(goals), m = [T.m[0], T.m[1]];
      var mine = rnd.shuffle(toList(m, E)).slice(0, sp.N);
      mine.forEach(function (e) { if (e < 30) m[0] &= ~(1 << e); else m[1] &= ~(1 << (e - 30)); });
      for (var k = 0; k < sp.N; k++) {
        var pts = {};
        toList(m, E).forEach(function (e) { pts[lat.edges[e].a] = 1; pts[lat.edges[e].b] = 1; });
        var free = [];
        for (var e = 0; e < E; e++) if (!has(m, e) && !has(T.m, e) && (pts[lat.edges[e].a] || pts[lat.edges[e].b])) free.push(e);
        if (!free.length) break;
        add(m, rnd.pick(free));
      }
      if (size(m) !== T.n || !connected(lat, m)) continue;
      var P = { lat: lat, type: 'move', N: sp.N, all: all, start: m, n: T.n, K: T.k, goal: T.m, k0: count(lat, m, all) };
      if (solved(P, m)) continue;
      var best = 1e9;
      byN[T.n].forEach(function (a) { if (a.k === T.k) best = Math.min(best, T.n - common(m, a.m)); });
      if (best !== sp.N) continue;
      return P;
    }
    return null;
  }

  /* Does the arrangement m solve riddle P? (m has P.n matches for move/copy, P.n - N for remove) */
  function solved(P, m) {
    if (P.type === 'copy') return shapeKey(P.lat, m) === P.tkey;
    return !loose(P.lat, m, P.all).length && count(P.lat, m, P.all) === P.K;
  }
  /* The closest solution to m (for the hint and the guided round): fewest matches to change. */
  function nearestGoal(P, m) {
    var lat = P.lat, best = null, bd = 1e9, have = size(m);
    var list = P.type === 'copy' ? placements(lat, P.target)
      : arrangements(lat, P.all).filter(function (a) {
        return a.k === P.K && (P.type === 'remove' ? a.n === P.n - P.N && sub(a.m, P.start) : a.n === P.n);
      }).map(function (a) { return a.m; });
    list.forEach(function (T) { var d = have + size(T) - 2 * common(T, m); if (d < bd) { bd = d; best = T; } });
    return best;
  }
  function del(m, e) { if (e < 30) m[0] &= ~(1 << e); else m[1] &= ~(1 << (e - 30)); }

  /* What a riddle IS, for "no repeats" (user: renew each time): the starting figure whatever its place, turn or
     mirror image, and the kind of board. Two riddles with the same figure count as the same, even with another goal. */
  function riddleKey(P) {
    var lat = P.lat, list = toList(P.start, lat.edges.length), turns = lat.kind === 'tri' ? 6 : 4, best = null;
    for (var r = 0; r < turns; r++) for (var f = 0; f < 2; f++) {
      var a = r * 2 * Math.PI / turns, ca = Math.cos(a), sa = Math.sin(a), segs = [], mx = 1e9, my = 1e9;
      list.forEach(function (e) {
        var g = lat.edges[e], ps = [lat.pts[g.a], lat.pts[g.b]].map(function (p) {
          var x = f ? -p.x : p.x, y = p.y;
          return [x * ca - y * sa, x * sa + y * ca];
        });
        ps.forEach(function (q) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); });
        segs.push(ps);
      });
      var k = segs.map(function (ps) {
        var t = ps.map(function (q) { return Math.round((q[0] - mx) * 100) + ':' + Math.round((q[1] - my) * 100); }).sort();
        return t.join('/');
      }).sort().join(' ');
      if (best === null || k < best) best = k;
    }
    return P.type + '|' + lat.kind + (P.all ? 'A' : '') + '|' + best;
  }

  var MODEL = { riddleKey: riddleKey, knocked: knocked, spec: spec, makePuzzle: makePuzzle, solved: solved, nearestGoal: nearestGoal, squareLattice: squareLattice, triLattice: triLattice,
    arrangements: arrangements, count: count, loose: loose, connected: connected, shapeKey: shapeKey, placements: placements,
    mk: mk, has: has, add: add, size: size, common: common, toList: toList, fromList: fromList, latticeOf: latticeOf };

  /* ---------- drawing ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function P2(p) { return p.x + ',' + p.y; }
  /* one match on edge g: a wooden stick with a red head */
  function stick(lat, g, cls) {
    var a = lat.pts[g.a], b = lat.pts[g.b], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), o = 0.07 / l;
    var x1 = a.x + dx * o, y1 = a.y + dy * o, x2 = b.x - dx * o, y2 = b.y - dy * o;
    var grp = svgEl('g', { class: 'mt-stick' + (cls ? ' ' + cls : '') });
    grp.appendChild(svgEl('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: 'mt-halo' }));
    grp.appendChild(svgEl('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: 'mt-wood-o' }));
    grp.appendChild(svgEl('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: 'mt-wood' }));
    grp.appendChild(svgEl('circle', { cx: x2 - dx / l * 0.06, cy: y2 - dy / l * 0.06, r: 0.1, class: 'mt-head' }));
    return grp;
  }
  /* the picture to build (copy riddles): the shape alone, small */
  function picture(lat, m) {
    var list = toList(m, lat.edges.length), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach(function (e) { [lat.edges[e].a, lat.edges[e].b].forEach(function (p) { var q = lat.pts[p]; x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }); });
    var pad = 0.3, svg = svgEl('svg', { viewBox: (x0 - pad) + ' ' + (y0 - pad) + ' ' + (x1 - x0 + 2 * pad) + ' ' + (y1 - y0 + 2 * pad), class: 'mt-pic', role: 'img', 'aria-label': 'הצורה לבנות' });
    svg.style.setProperty('--ar', (x1 - x0 + 2 * pad) / (y1 - y0 + 2 * pad));
    list.forEach(function (e) { svg.appendChild(stick(lat, lat.edges[e])); });
    return svg;
  }

  var css = [
    '.mt-wrap{display:flex;flex-direction:column;align-items:center;gap:.5rem;width:100%;}',
    '.mt-rule{width:100%;max-width:30rem;margin:0;padding:.35rem .6rem;border-radius:var(--radius-sm);background:var(--surface-2);border:2px solid var(--line);',
    'display:flex;align-items:center;justify-content:center;gap:.6rem;text-align:center;}',
    '.mt-rule p{margin:0;font-weight:700;font-size:1.08rem;line-height:1.35;}',
    '.mt-rule b{font-weight:900;color:var(--accent);font-size:1.15em;}',
    '.mt-rule small{display:block;font-size:.92rem;font-weight:700;color:var(--ink-soft);}',
    '.mt-pic{height:5.2rem;width:auto;max-width:9rem;flex:none;background:var(--surface);border:2px solid var(--line);border-radius:var(--radius-sm);}',
    '.mt-count{font-weight:700;color:var(--ink-soft);font-size:1.05rem;text-align:center;}',
    '.mt-count b{color:var(--ink);}',
    '.mt-board{display:block;width:var(--mw,20rem);height:auto;touch-action:manipulation;background:var(--surface);border:2px solid var(--line);border-radius:var(--radius);}',
    '.mt-slot{stroke:var(--line);stroke-width:.045;stroke-dasharray:.11 .09;stroke-linecap:round;}',
    '.mt-board.is-lifting .mt-slot{stroke:var(--c-blue);stroke-width:.06;}',
    '.mt-slot.is-tipslot,.mt-board.is-lifting .mt-slot.is-tipslot{stroke:var(--c-purple);stroke-width:.12;}',
    '.mt-stick.is-ghost.is-tip{opacity:.6;}',
    '.btn.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.mt-cell{fill:var(--c-green-soft);}',
    '.mt-halo{stroke:transparent;stroke-width:.34;stroke-linecap:round;}',
    '.mt-wood-o{stroke:#7a4b12;stroke-width:.2;stroke-linecap:round;}',
    '.mt-wood{stroke:#efc274;stroke-width:.13;stroke-linecap:round;}',
    '.mt-head{fill:var(--c-red);stroke:#5a1010;stroke-width:.025;}',
    '.mt-stick.is-up .mt-halo{stroke:var(--sun);}',
    '.mt-stick.is-up{transform:translate(-.04px,-.06px);}',
    '.mt-stick.is-bad .mt-halo{stroke:var(--c-red);}',
    '.mt-stick.is-tip .mt-halo{stroke:var(--c-purple);}',
    '.mt-stick.is-new .mt-halo{stroke:var(--c-green);}',
    '.mt-stick.is-ghost{opacity:.28;}',
    '.mt-hit{fill:transparent;cursor:pointer;}',
    '.mt-done .mt-hit{cursor:default;}',
    '.mt-acts{display:flex;gap:.4rem;justify-content:center;flex-wrap:nowrap;width:100%;max-width:30rem;}',
    '.mt-acts .btn{min-height:3rem;padding-inline:.7rem;font-size:1.05rem;flex:1 1 0;white-space:nowrap;min-width:0;}',
    '.mt-wait{display:flex;justify-content:center;width:100%;}',
    '.mt-sol{background:none;border:0;padding:.2rem .4rem;margin-top:.5rem;font:inherit;font-size:.95rem;font-weight:700;color:var(--ink-soft);text-decoration:underline;cursor:pointer;}',
    '@media (max-width:899px){.mt-rule{order:-2;}.mt-count{order:-1;}}',
    '@media (min-width:900px){.mt-pic{height:9rem;max-width:14rem;}.mt-rule{flex-direction:column;}}'
  ].join('');

  var WORD = { sq: ['ריבוע', 'ריבועים'], tri: ['משולש', 'משולשים'] };

  BrainGames.register({
    id: 'matchsticks',
    name: 'גפרורים',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'הזיזו גפרורים ובנו צורה אחרת',
    benefit: 'חשיבה מרחבית, גמישות ותכנון',
    instructions: [
      'על הלוח יש צורה מגפרורים. למעלה כתוב מה לעשות: להזיז כמה גפרורים כך שיהיו מספר ריבועים (או משולשים), להוריד גפרורים, או לבנות את הצורה שבתמונה.',
      'להזזה: לחצו על גפרור, ואז על מקום ריק (קו מקווקו). להורדה: לחצו על הגפרור. לחיצה על מקום ריק שבו היה גפרור מחזירה אותו.',
      'כל גפרור צריך להיות צלע של ריבוע (או משולש). מספר הגפרורים להזיז הוא תמיד הכי קטן שאפשר. טעיתם? רואים את הפתרון, וממשיכים ללוח חדש.',
      'מרמה 51 סופרים צורות בכל הגדלים: ארבעה ריבועים קטנים יוצרים גם ריבוע גדול. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    _model: MODEL,
    tutorial: BrainGames.followTutorial('כל גפרור צריך להיות צלע של ריבוע. כדי להזיז גפרור: לוחצים עליו, ואז על מקום ריק (קו מקווקו).',
      'לחצו על המסומן.', 'מצוין! הזזתם בדיוק כמה שצריך. בשלבים הבאים יש גם משולשים, הורדת גפרורים וצורות לבנות.', { level: 1 }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;
      var mix = sp.mix ? ctx.shuffle(sp.mix.slice()) : null; // 95–100: a different kind of riddle in each round
      var cleanup = null;

      // the riddles played lately (by riddleKey: the figure, whatever its place, turn or mirror), between levels and visits
      var MEM = 'matchsticks:riddles';
      function boardMem() { var r = BrainGames.state.recent || (BrainGames.state.recent = {}); return r[MEM] || (r[MEM] = []); }
      function rememberBoard(P) {
        var m = boardMem(), k = riddleKey(P), j = m.indexOf(k);
        if (j >= 0) m.splice(j, 1);
        m.push(k);
        if (m.length > 200) m.splice(0, m.length - 200);
        try { BrainGames.save(); } catch (e) { /* storage may be off */ }
      }

      function nextRound() {
        if (cleanup) { cleanup(); cleanup = null; }
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' חידות גפרורים' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        // a riddle not played lately, in this level or an earlier one; when all were, the one played longest ago
        var P = null, spare = null, spareAt = 1e9;
        for (var t = 0; t < 30 && !P; t++) {
          P = makePuzzle(mix ? mix[round - 1] : sp, ctx);
          if (!P) continue;
          var at = boardMem().indexOf(riddleKey(P));
          if (at >= 0) { if (at < spareAt) { spare = P; spareAt = at; } P = null; }
        }
        P = P || spare;
        if (!ctx.tutorial) rememberBoard(P);
        play(P);
      }

      function play(P, retry) { // retry: the same riddle again after mistakes
        root.innerHTML = '';
        var lat = P.lat, E = lat.edges.length, W1 = WORD[lat.kind];
        function many(k) { return k === 1 ? W1[0] + ' אחד' : k + ' ' + W1[1]; } // "ריבוע אחד", "3 ריבועים"
        var cur = [P.start[0], P.start[1]], lifted = -1, hist = [], hints = 0, mistakes = 0, done = false, busy = false;
        var marks = {}; // edge → 'is-bad' / 'is-tip' / 'is-new'
        var showSol = false; // the solution is on show (after a mistake)
        root.__mt = P; // read by the automated tests
        var remove = P.type === 'remove', copy = P.type === 'copy';

        // what to do, in words (and the picture to build)
        var nTxt = P.N === 1 ? 'גפרור אחד' : P.N + ' גפרורים';
        var main = remove ? ['הורידו ', el('b', null, nTxt), ' כך שיישארו ', el('b', null, many(P.K))]
          : copy ? ['הזיזו ', el('b', null, nTxt), ' ובנו את הצורה שבתמונה']
          : ['הזיזו ', el('b', null, nTxt), ' כך שיהיו ', el('b', null, many(P.K))];
        var sub0 = copy ? 'בכל מקום בלוח' : 'כל גפרור צריך להיות צלע של ' + W1[0] + (P.all ? '. סופרים ' + W1[1] + ' בכל הגדלים' : '');
        var rule = el('div', { class: 'mt-rule' }, [el('p', null, main.concat([el('small', null, sub0)])), copy ? picture(lat, P.target) : null]);
        var countEl = el('div', { class: 'mt-count', 'aria-live': 'polite' });

        // the board: help cells, empty places, matches, and a big tap area around every place
        var pad = 0.42, vw = lat.w + 2 * pad, vh = lat.h + 2 * pad;
        var svg = svgEl('svg', { viewBox: (-pad) + ' ' + (-pad) + ' ' + vw + ' ' + vh, class: 'mt-board', role: 'img', 'aria-label': 'לוח הגפרורים' });
        var gCells = svgEl('g'), gSlots = svgEl('g'), gSticks = svgEl('g'), gHits = svgEl('g');
        [gCells, gSlots, gSticks, gHits].forEach(function (g) { svg.appendChild(g); });
        var near = lat.edges.map(function () { return []; });
        lat.cells.forEach(function (c) { c.e.forEach(function (e) { near[e].push(c.c); }); });
        var hits = lat.edges.map(function (g, e) {
          var a = lat.pts[g.a], b = lat.pts[g.b], cs = near[e].slice();
          if (cs.length === 1) cs.push([a.x + b.x - cs[0][0], a.y + b.y - cs[0][1]]); // the other side of a border edge
          var h = svgEl('polygon', { points: [P2(a), cs[0].join(','), P2(b), cs[1].join(',')].join(' '), class: 'mt-hit', 'data-e': e });
          gHits.appendChild(h);
          return h;
        });
        svg.addEventListener('click', function (ev) {
          var t = ev.target, e = t && t.getAttribute ? t.getAttribute('data-e') : null;
          if (e !== null) tap(+e);
        });

        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var acts = el('div', { class: 'mt-acts' }, [undoBtn, resetBtn, hintBtn]);
        // the last resort, small and only after two tries that did not work (user: "show the solution is the last
        // resort and we don't want to push elders to choose the easy solution")
        var solBtn = el('button', { class: 'mt-sol', type: 'button', onclick: showSolution }, 'לא מצליחים? הראה לי את הפתרון');
        var solRow = el('div', { class: 'mt-wait', hidden: true }, [solBtn]);
        ctx.confirmTap(solBtn); // two taps: a slip of the finger does not give the answer away
        var waitRow = el('div', { class: 'mt-wait', hidden: true });
        var wrap = el('div', { class: 'mt-wrap' }, [svg]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [rule, countEl, acts, solRow, waitRow]));
        cleanup = function () { root.classList.remove('g-split'); };

        var baseStatus = remove ? 'לחצו על גפרור כדי להוריד אותו' : 'לחצו על גפרור, ואז על מקום ריק';
        ctx.setStatus(baseStatus);
        function moved() { return remove ? P.n - size(cur) : P.n - common(P.start, cur); }

        function draw() {
          [gCells, gSlots, gSticks].forEach(function (g) { while (g.firstChild) g.removeChild(g.firstChild); });
          complete(lat, cur, false).forEach(function (c) {
            var pts = [];
            c.e.forEach(function (e) { [lat.edges[e].a, lat.edges[e].b].forEach(function (p) { if (pts.indexOf(p) < 0) pts.push(p); }); });
            // corners in order around the middle
            pts.sort(function (p, q) { var A = lat.pts[p], B = lat.pts[q]; return Math.atan2(A.y - c.c[1], A.x - c.c[0]) - Math.atan2(B.y - c.c[1], B.x - c.c[0]); });
            gCells.appendChild(svgEl('polygon', { points: pts.map(function (p) { return P2(lat.pts[p]); }).join(' '), class: 'mt-cell' }));
          });
          for (var e = 0; e < E; e++) {
            var g = lat.edges[e];
            if (!has(cur, e) || e === lifted) gSlots.appendChild(svgEl('line', { x1: lat.pts[g.a].x, y1: lat.pts[g.a].y, x2: lat.pts[g.b].x, y2: lat.pts[g.b].y, class: 'mt-slot' + (e === slotTip ? ' is-tipslot' : ''), 'data-e': e }));
            if (has(cur, e)) { var stEl = stick(lat, g, (e === lifted ? 'is-up' : '') + (marks[e] ? ' ' + marks[e] : '')); stEl.setAttribute('data-e', e); gSticks.appendChild(stEl); }
            else if ((remove || showSol) && has(P.start, e)) { var gEl = stick(lat, g, 'is-ghost' + (marks[e] ? ' ' + marks[e] : '')); gEl.setAttribute('data-e', e); gSticks.appendChild(gEl); } // a removed (or, in the shown solution, moved) match, faint
            hits[e].setAttribute('aria-label', has(cur, e) ? 'גפרור' : 'מקום ריק');
          }
          svg.classList.toggle('is-lifting', lifted >= 0);
          var k = count(lat, cur, P.all);
          countEl.innerHTML = '';
          countEl.appendChild(el('span', null, [(remove ? 'הורדתם: ' : 'הזזתם: '), el('b', null, String(moved())), ' מתוך ' + P.N]));
          // "עכשיו יש: 5 משולשים" (user: a full sentence reads better than "משולשים עכשיו: 5")
          if (!copy) countEl.appendChild(el('span', null, [' · עכשיו יש: ', el('b', null, k === 1 ? W1[0] + ' אחד' : k + ' ' + W1[1])]));
          undoBtn.disabled = resetBtn.disabled = done || busy || (!hist.length && lifted < 0);
          hintBtn.disabled = done || busy;
        }

        function tap(e) {
          if (done || busy) return;
          marks = {}; undoBtn.classList.remove('is-tip');
          if (remove) {
            if (has(cur, e)) {
              hist.push([cur[0], cur[1]]); del(cur, e); ctx.sound('tap');
            } else if (has(P.start, e)) {
              hist.push([cur[0], cur[1]]); add(cur, e); ctx.sound('tap'); // put a removed match back
            } else { ctx.setStatus('כאן לא היה גפרור. לחצו על גפרור כדי להוריד אותו'); draw(); return; }
            ctx.setStatus(baseStatus);
            draw(); check();
            return;
          }
          if (has(cur, e)) {
            if (e === lifted) { lifted = -1; ctx.setStatus(baseStatus); ctx.sound('tap'); draw(); return; } // put it down again
            // lifting a match still in its first place moves one more: not past the number allowed
            if (has(P.start, e) && moved() >= P.N) {
              ctx.setStatus('כבר הזזתם ' + nTxt + '. אפשר להזיז שוב גפרור שכבר הזזתם, או ללחוץ "בטל"');
              lifted = -1; draw(); return;
            }
            lifted = e; ctx.sound('tap');
            ctx.setStatus('עכשיו לחצו על מקום ריק (קו מקווקו)');
            draw(); return;
          }
          if (lifted < 0) { ctx.setStatus('קודם לחצו על גפרור, ואז על המקום הריק'); return; }
          hist.push([cur[0], cur[1]]);
          del(cur, lifted); add(cur, e); lifted = -1; slotTip = -1;
          ctx.sound('tap');
          ctx.setStatus(baseStatus);
          draw(); check();
        }
        function undo() {
          if (done || busy) return;
          if (lifted >= 0) { lifted = -1; }
          else if (hist.length) cur = hist.pop();
          marks = {}; slotTip = -1; undoBtn.classList.remove('is-tip'); ctx.setStatus(baseStatus); draw();
        }
        function reset() {
          if (done || busy) return;
          if (hist.length) hist.push([cur[0], cur[1]]);
          cur = [P.start[0], P.start[1]]; lifted = -1; marks = {}; slotTip = -1; undoBtn.classList.remove('is-tip');
          ctx.setStatus(baseStatus); draw();
        }

        // the first press: how to think about this kind of riddle; the next presses: mark a match to move or remove
        /* a hint: the match to move (purple) and the empty place it goes to (purple dashes), or the match to take off / put
           back, with why: after the moves of the nearest answer there are exactly K figures (or the picture's shape) */
        var slotTip = -1;
        function hint() {
          if (done || busy) return;
          hints++;
          marks = {}; slotTip = -1;
          var G = nearestGoal(P, cur), bad = toList(cur, E).filter(function (e) { return !has(G, e); });
          var miss = toList(G, E).filter(function (e) { return !has(cur, e); });
          var goalTxt = copy ? 'הצורה תהיה כמו בתמונה' : 'יהיו בדיוק ' + many(P.K) + (P.all ? ' (עם הגדולים)' : '') + ', וכל גפרור יהיה צלע של ' + W1[0];
          if (remove) {
            if (miss.length) {
              marks[miss[0]] = 'is-tip'; lifted = -1; draw();
              ctx.setStatus('רמז: את הגפרור הסגול (החיוור) צריך להחזיר: בלעדיו אי אפשר לקבל ' + many(P.K) + ' בעוד ' + (P.N - moved() + 1 === 1 ? 'הורדה אחת' : (P.N - moved() + 1) + ' הורדות') + '. לחצו עליו כדי להחזיר אותו.');
              return;
            }
            var e0 = bad[0]; marks[e0] = 'is-tip'; draw();
            ctx.setStatus('רמז: את הגפרור הסגול צריך להוריד: ' + (bad.length === 1 ? 'בלעדיו ' : 'בלעדיו ובלי עוד ' + (bad.length - 1 === 1 ? 'גפרור אחד' : (bad.length - 1) + ' גפרורים') + ', ') + goalTxt + '. לחצו עליו.');
            return;
          }
          // a match to move: one that is out of place (and may still be lifted), to a place the answer needs
          var canLift = function (e) { return !has(P.start, e) || moved() < P.N || !has(cur, e); };
          var from = lifted >= 0 && bad.indexOf(lifted) >= 0 ? lifted : bad.filter(canLift)[0];
          if (from === undefined) {
            undoBtn.classList.add('is-tip'); lifted = -1; draw();
            ctx.setStatus('רמז: הזזתם כבר ' + nTxt + ', ומהמקום הזה אי אפשר להגיע לפתרון בלי להזיז עוד. לחצו "↶ בטל".');
            return;
          }
          var to = miss[0];
          marks[from] = 'is-tip'; slotTip = to;
          if (lifted >= 0 && lifted !== from) lifted = -1;
          draw();
          setTimeout(fit, 0);
          var left = bad.length; // the moves still to make
          ctx.setStatus('רמז: העבירו את הגפרור הסגול למקום הסגול המקווקו: ' + (left === 1 ? 'אחרי המהלך הזה ' : 'אחרי המהלך הזה ועוד ' + (left - 1 === 1 ? 'מהלך אחד' : (left - 1) + ' מהלכים') + ', ') + goalTxt + '. ' +
            (lifted === from ? 'לחצו על המקום הסגול.' : 'לחצו על הגפרור ואז על המקום.'));
        }

        function check() {
          if (moved() < P.N) return;
          if (solved(P, cur)) return win();
          // a mistake: what is wrong, and why
          mistakes++;
          var lo = copy ? [] : loose(lat, cur, P.all), k = count(lat, cur, P.all), msg;
          lo.forEach(function (e) { marks[e] = 'is-bad'; });
          if (copy) msg = 'הצורה עוד לא כמו בתמונה. השוו ביניהן שוב.';
          else if (lo.length) msg = (lo.length === 1 ? 'הגפרור באדום לא שייך' : 'הגפרורים באדום לא שייכים') + ' לאף ' + W1[0] + (k !== P.K ? ', ויש ' + many(k) + ' במקום ' + P.K : '') + '.';
          else msg = 'יש עכשיו ' + many(k) + ', וצריך ' + P.K + '.';
          /* a wrong move is explained and the board stays in play: undo, move a moved match again, or a hint
             (user: "tell me this is a wrong move and explain why and afterwards allow me to undo, or try again") */
          ctx.sound('bad');
          ctx.setStatus(msg + (remove ? ' לחצו "↶ בטל" כדי להחזיר את הגפרור האחרון שהורדתם, ונסו גפרור אחר.'
            : ' לחצו "↶ בטל" כדי להחזיר את הגפרור האחרון, או הזיזו שוב גפרור שכבר הזזתם.'));
          draw();
          if (mistakes >= 2) solRow.hidden = false;
        }
        // the solution (moved matches in green, pale lines where they came from), then a new board
        function showSolution() {
          if (done) return;
          var G = nearestGoal(P, P.start);
          showSol = true; done = true; svg.classList.add('mt-done');
          cur = [G[0], G[1]]; lifted = -1; marks = {};
          toList(G, E).forEach(function (e) { if (!has(P.start, e)) marks[e] = 'is-new'; });
          ctx.setStatus(remove ? 'כך פותרים: מורידים את הגפרורים החיוורים, ונשארים ' + many(P.K) + '.'
            : 'כך פותרים: הגפרורים בירוק עברו למקום חדש (הקווים החיוורים: מאיפה הם באו). ' + (copy ? 'זו הצורה שבתמונה.' : 'יש ' + many(P.K) + '.'));
          acts.hidden = true; solRow.hidden = true;
          draw();
          ctx.next('הבנתי, ממשיכים', waitRow).then(nextRound);
        }
        function win() {
          done = true;
          svg.classList.add('mt-done');
          draw();
          var ok = hints <= 1 && !mistakes;
          if (ok && !retry) good++;
          var msg = ok ? (copy ? 'מצוין! זו הצורה' : 'מצוין! יש ' + many(P.K)) + (retry ? ' (בניסיון השני)' : '')
            : mistakes ? 'פתרתם! אבל בדרך ' + (mistakes === 1 ? 'הייתה טעות אחת' : 'היו ' + mistakes + ' טעויות') + ', ותיקנתם. בפעם הבאה נסו בלי טעויות.'
            : 'פתרתם, בעזרת ' + hints + ' רמזים. בפעם הבאה נסו עם רמז אחד לכל היותר.';
          if (!ok) { // solved, but not counted: said warmly with the happy sound (user), no pop-up (it would cover the button)
            ctx.cheer('כל הכבוד, פתרתם! 👏 בפעם הבאה ננסה ' + (mistakes ? 'בלי טעויות' : 'עם רמז אחד לכל היותר') + ', כדי שייספר');
            acts.hidden = true;
            ctx.next('ממשיכים ←', waitRow).then(nextRound);
            return;
          }
          ctx.setStatus(msg);
          (ok ? ctx.feedback(true) : (ctx.sound('bad'), Promise.resolve())).then(function () {
            if (ok) { acts.hidden = true; ctx.next('ממשיכים ←', waitRow).then(nextRound); return; } // the player moves on when ready (user: a button to acknowledge)
            acts.hidden = true;
            // mistakes on the way: the same riddle again until it is done without (user); the score counts the first try only
            ctx.next('הבנתי, ממשיכים', waitRow).then(nextRound);
          });
        }

        /* "לימוד הכללים": the match to lift, then the place for it, toward one fixed solution */
        var tutGoal = ctx.tutorial ? nearestGoal(P, P.start) : null;
        root.__mtSolve = function () { tutGoal = nearestGoal(P, cur); }; // automated tests: let __tutNext solve a normal round
        function tutEdge() {
          if (done || busy || !tutGoal) return -1;
          var want = lifted < 0 ? toList(cur, E).filter(function (e) { return !has(tutGoal, e); })
            : toList(tutGoal, E).filter(function (e) { return !has(cur, e); });
          return want.length ? want[0] : -1;
        }
        root.__tutNext = function () { var e = tutEdge(); return e < 0 ? null : hits[e]; };
        root.__tutSay = function () {
          var e = tutEdge();
          if (e < 0) return null;
          if (lifted < 0) {
            var lo = loose(lat, cur, P.all).indexOf(e) >= 0;
            return (lo ? 'הגפרור המסומן לא שייך לאף ' + W1[0] + '. ' : 'את הגפרור המסומן מזיזים. ') + 'לחצו עליו כדי להרים אותו.';
          }
          return 'עכשיו לחצו על המקום המסומן: שם הגפרור סוגר ' + W1[0] + ', ויהיו ' + many(P.K) + '.';
        };
        root.__mtHits = hits;

        draw();
        function fit() { ctx.fitSize(wrap, '--mw', 'min(calc(100vw - 2.4rem), ' + (32 * vw / Math.max(vw, vh)) + 'rem, calc((100svh - 6rem) * ' + (vw / vh) + '))', 170); }
        fit(); setTimeout(fit, 0);
        ctx.onScreenChange(wrap, fit, 'mt-fit');
      }

      nextRound();
      return function () { if (cleanup) cleanup(); };
    }
  });
})();
