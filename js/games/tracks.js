/* פסי רכבת (Tracks) — lay a railway from the entrance (left edge) to the exit (bottom edge). The number beside every row
   and over every column says how many of its squares have track. Some pieces are given. The track grows from the
   entrance: tap a square beside its end to lay track there; tap a square of the track to go back to it; a given piece
   is followed by itself. Every board has one answer (full search). A hint teaches the next step (purple: where, blue:
   why). Logic, planning. Untimed. */
(function () {
  'use strict';

  /* n: board side; extra: share of the track given beyond what makes the answer unique (more = easier) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L <= 10) return { n: 4, extra: 0.25, rounds: 3 };
    if (L <= 30) return { n: 5, extra: 0.15, rounds: 2 };
    if (L <= 55) return { n: 6, extra: 0.08, rounds: 2 };
    if (L <= 80) return { n: 7, extra: 0.04, rounds: 1 };
    return { n: 8, extra: 0, rounds: 1 };
  }

  // directions: 0 up, 1 right, 2 down, 3 left
  function step(n, i, d) {
    var r = Math.floor(i / n), c = i % n;
    if (d === 0) return r > 0 ? i - n : -1;
    if (d === 1) return c < n - 1 ? i + 1 : -1;
    if (d === 2) return r < n - 1 ? i + n : -1;
    return c > 0 ? i - 1 : -1;
  }
  function dirTo(n, a, b) { for (var d = 0; d < 4; d++) if (step(n, a, d) === b) return d; return -1; }
  // the two ends of every piece of a path (S enters from the left, E leaves downwards): { cell: mask }
  function pieces(n, path) {
    var out = {};
    path.forEach(function (x, k) {
      var a = k ? dirTo(n, x, path[k - 1]) : 3, b = k < path.length - 1 ? dirTo(n, x, path[k + 1]) : 2;
      out[x] = (1 << a) | (1 << b);
    });
    return out;
  }

  function randomPath(n, S, E, rnd, minL, maxL) {
    for (var t = 0; t < 60; t++) {
      var path = [S], used = {}; used[S] = 1; var budget = 4000, got = null;
      (function go(cur) {
        if (got || --budget < 0) return;
        if (cur === E) { if (path.length >= minL) got = path.slice(); return; }
        if (path.length >= maxL) return;
        var ds = rnd.shuffle([0, 1, 2, 3]);
        for (var k = 0; k < 4 && !got; k++) {
          var j = step(n, cur, ds[k]);
          if (j < 0 || used[j]) continue;
          used[j] = 1; path.push(j);
          go(j);
          used[j] = 0; path.pop();
        }
      })(S);
      if (got) return got;
    }
    return null;
  }

  /* answers that fit the numbers and the given pieces (up to limit): each a path S..E */
  function solve(P, limit) {
    var n = P.n, N = n * n, rows = P.rows, cols = P.cols, given = P.given;
    var rc = [], cc = [], freeR = [], freeC = [], found = [], used = new Uint8Array(N), path = [];
    for (var k = 0; k < n; k++) { rc.push(0); cc.push(0); freeR.push(n); freeC.push(n); }
    var nGiven = 0; for (var i = 0; i < N; i++) if (given[i]) nGiven++;
    function put(x, v) {
      var r = Math.floor(x / n), c = x % n;
      used[x] = v; rc[r] += v ? 1 : -1; cc[c] += v ? 1 : -1; freeR[r] += v ? -1 : 1; freeC[c] += v ? -1 : 1;
    }
    function ok(x) {
      var r = Math.floor(x / n), c = x % n;
      return rc[r] <= rows[r] && cc[c] <= cols[c];
    }
    var total = 0; for (var k = 0; k < n; k++) total += rows[k];
    var er = Math.floor(P.E / n), ec = P.E % n, seen = new Int32Array(N), stamp = 0, queue = new Int32Array(N), needR = [], needC = [];
    for (k = 0; k < n; k++) { needR.push(0); needC.push(0); }
    function feasible(cur) {
      for (var k = 0; k < n; k++) if (rows[k] - rc[k] > freeR[k] || cols[k] - cc[k] > freeC[k]) return false;
      // the cells still to lay: enough to walk to the exit, and of the same parity
      var left = total - path.length, md = Math.abs(Math.floor(cur / n) - er) + Math.abs(cur % n - ec);
      if (left < md || ((left - md) & 1)) return false;
      if (!left) return cur === P.E;
      // the squares that can still take track, reached from the end: the exit, and what every row and column needs
      stamp++; var h = 0, t = 0; queue[t++] = cur; seen[cur] = stamp;
      for (k = 0; k < n; k++) { needR[k] = 0; needC[k] = 0; }
      var exitSeen = false;
      while (h < t) {
        var x = queue[h++];
        for (var d = 0; d < 4; d++) {
          var j = step(n, x, d);
          if (j < 0 || seen[j] === stamp || used[j]) continue;
          var r = Math.floor(j / n), c = j % n;
          if (rc[r] >= rows[r] || cc[c] >= cols[c]) continue;
          seen[j] = stamp; queue[t++] = j; needR[r]++; needC[c]++;
          if (j === P.E) exitSeen = true;
        }
      }
      if (!exitSeen) return false;
      for (k = 0; k < n; k++) if (rows[k] - rc[k] > needR[k] || cols[k] - cc[k] > needC[k]) return false;
      return true;
    }
    (function go(cur, inDir, gotGiven) {
      if (found.length >= limit) return;
      var gm = given[cur];
      if (cur === P.E) {
        // the exit leaves downwards
        if (gm && gm !== ((1 << inDir) | 4)) return;
        if (inDir === 2) return;
        for (var k = 0; k < n; k++) if (rc[k] !== rows[k] || cc[k] !== cols[k]) return;
        if (gotGiven + (gm ? 1 : 0) !== nGiven) return;
        found.push(path.slice()); return;
      }
      for (var d = 0; d < 4; d++) {
        if (d === inDir) continue;
        if (gm && gm !== ((1 << inDir) | (1 << d))) continue;
        var j = step(n, cur, d);
        if (j < 0 || used[j]) continue;
        var back = (d + 2) % 4;
        if (given[j] && !(given[j] & (1 << back))) continue;
        put(j, 1); path.push(j);
        if (ok(j) && feasible(j)) go(j, back, gotGiven + (gm ? 1 : 0));
        put(j, 0); path.pop();
      }
    })((put(P.S, 1), path.push(P.S), P.S), 3, 0);
    return found;
  }

  /* lay track on w (next to the end), then follow what must come: a given piece leads on; one square left beside
     the end. Returns the first thing that breaks { kind: stuck | exit | line | given, at, line, steps } or null */
  function whatIf(P, base, w) {
    var n = P.n, N = n * n;
    var path = base.concat([w]), used = {}; path.forEach(function (x) { used[x] = 1; });
    var rr = [], cc = []; for (var k = 0; k < n; k++) { rr.push(0); cc.push(0); }
    path.forEach(function (x) { rr[Math.floor(x / n)]++; cc[x % n]++; });
    for (var steps = 0; steps <= N; steps++) {
      // a row or column that needs more than it has room for
      for (k = 0; k < n; k++) {
        var fr = 0, fc = 0;
        for (var t = 0; t < n; t++) { if (!used[k * n + t]) fr++; if (!used[t * n + k]) fc++; }
        if (rr[k] > P.rows[k] || P.rows[k] - rr[k] > fr) return { kind: 'line', line: 'r' + k, steps: steps };
        if (cc[k] > P.cols[k] || P.cols[k] - cc[k] > fc) return { kind: 'line', line: 'c' + k, steps: steps };
      }
      for (var g = 0; g < N; g++) if (P.given[g] && !used[g]) {
        var open = 0; for (var d = 0; d < 4; d++) if (P.given[g] & (1 << d)) { var j = step(n, g, d); if (j >= 0 && (!used[j] || j === path[path.length - 1])) open++; }
        if (open < 2 && g !== P.E) return { kind: 'given', at: g, steps: steps };
      }
      var e = path[path.length - 1];
      if (e === P.E) {
        var fine = P.given.every(function (gm, i) { return !gm || used[i]; });
        for (k = 0; k < n; k++) if (rr[k] !== P.rows[k] || cc[k] !== P.cols[k]) fine = false;
        return fine ? null : { kind: 'exit', at: e, steps: steps };
      }
      // how much track is left, and what the end can still reach (squares not used, in rows and columns with room)
      var left = 0; for (k = 0; k < n; k++) left += P.rows[k] - rr[k];
      var md = Math.abs(Math.floor(e / n) - Math.floor(P.E / n)) + Math.abs(e % n - P.E % n);
      if (left < md) return { kind: 'short', at: e, steps: steps };
      var seen = {}, q = [e], nr = [], nc = []; seen[e] = 1; for (k = 0; k < n; k++) { nr.push(0); nc.push(0); }
      while (q.length) {
        var x = q.shift();
        for (d = 0; d < 4; d++) {
          var y = step(n, x, d); if (y < 0 || seen[y] || used[y]) continue;
          var yr = Math.floor(y / n), yc = y % n;
          if (rr[yr] >= P.rows[yr] || cc[yc] >= P.cols[yc]) continue;
          seen[y] = 1; q.push(y); nr[yr]++; nc[yc]++;
        }
      }
      if (!seen[P.E]) return { kind: 'noexit', at: P.E, steps: steps };
      for (k = 0; k < n; k++) {
        if (P.rows[k] - rr[k] > nr[k]) return { kind: 'cut', line: 'r' + k, steps: steps };
        if (P.cols[k] - cc[k] > nc[k]) return { kind: 'cut', line: 'c' + k, steps: steps };
      }
      var inD = dirTo(n, e, path[path.length - 2]), gm = P.given[e], opts = [];
      for (d = 0; d < 4; d++) {
        if (d === inD || (gm && !(gm & (1 << d)))) continue;
        j = step(n, e, d);
        if (j < 0 || used[j]) continue;
        var r = Math.floor(j / n), c = j % n;
        if (rr[r] >= P.rows[r] || cc[c] >= P.cols[c]) continue;
        if (P.given[j] && !(P.given[j] & (1 << ((d + 2) % 4)))) continue;
        opts.push(j);
      }
      if (!opts.length) return { kind: 'stuck', at: e, steps: steps };
      if (opts.length > 1) return null;
      used[opts[0]] = 1; path.push(opts[0]); rr[Math.floor(opts[0] / n)]++; cc[opts[0] % n]++;
    }
    return null;
  }

  // the end of a track (path) leads on by itself through given pieces
  function followGiven(P, path) {
    var n = P.n;
    for (var guard = 0; guard < n * n; guard++) {
      var e = path[path.length - 1], gm = P.given[e];
      if (!gm || e === P.E) return path;
      var inD = path.length > 1 ? dirTo(n, e, path[path.length - 2]) : 3, out = -1;
      for (var d = 0; d < 4; d++) if ((gm & (1 << d)) && d !== inD) out = d;
      var j = out >= 0 ? step(n, e, out) : -1;
      if (j < 0 || path.indexOf(j) !== -1 || (P.given[j] && !(P.given[j] & (1 << ((out + 2) % 4))))) return path;
      path.push(j);
    }
    return path;
  }
  // the squares the track can go to next: beside the end, free, its row and column not full, a given piece turned that way
  function nextCells(P, path) {
    var n = P.n, e = path[path.length - 1]; if (e === P.E) return [];
    var inD = path.length > 1 ? dirTo(n, e, path[path.length - 2]) : 3, gm = P.given[e], rr = [], cc = [], out = [];
    for (var k = 0; k < n; k++) { rr.push(0); cc.push(0); }
    path.forEach(function (x) { rr[Math.floor(x / n)]++; cc[x % n]++; });
    for (var d = 0; d < 4; d++) {
      if (d === inD || (gm && !(gm & (1 << d)))) continue;
      var j = step(n, e, d);
      if (j < 0 || path.indexOf(j) !== -1) continue;
      if (rr[Math.floor(j / n)] >= P.rows[Math.floor(j / n)] || cc[j % n] >= P.cols[j % n]) continue;
      if (P.given[j] && !(P.given[j] & (1 << ((d + 2) % 4)))) continue;
      out.push(j);
    }
    return out;
  }
  /* the hint's own way to solve: from the entrance, the next square is the only one left beside the end, or the only one
     a 'what if' does not rule out. Returns { ok } or { at: the length of the track where it got stuck } */
  function logicSolve(P) {
    var path = followGiven(P, [P.S]);
    for (var guard = 0; guard < P.n * P.n; guard++) {
      if (path[path.length - 1] === P.E) return { ok: true };
      var live = nextCells(P, path).filter(function (w) { return !whatIf(P, path, w); });
      if (live.length !== 1) return { at: path.length };
      path.push(live[0]); followGiven(P, path);
    }
    return { at: path.length };
  }

  function makePuzzle(sp, rnd) {
    var n = sp.n, N = n * n;
    for (var attempt = 0; attempt < 40; attempt++) {
      var S = rnd.randInt(0, n - 1) * n, E = (n - 1) * n + rnd.randInt(0, n - 1);
      var path = randomPath(n, S, E, rnd, Math.round(N * 0.4), Math.round(N * 0.65));
      if (!path) continue;
      var pc = pieces(n, path), rows = [], cols = [];
      for (var k = 0; k < n; k++) { rows.push(0); cols.push(0); }
      path.forEach(function (x) { rows[Math.floor(x / n)]++; cols[x % n]++; });
      var given = []; for (var i = 0; i < N; i++) given.push(0);
      var P = { n: n, S: S, E: E, rows: rows, cols: cols, given: given, path: path };
      // give a piece where two answers differ, until there is one answer
      for (var guard = 0; guard < N; guard++) {
        var s = solve(P, 2);
        if (s.length === 1) break;
        var a = s[0], b = s[1], diff = a.filter(function (x) { return pc[x] && pieces(n, b)[x] !== pc[x]; });
        if (!diff.length) diff = path.filter(function (x) { return b.indexOf(x) === -1; });
        var cell = rnd.pick(diff.length ? diff : path);
        given[cell] = pc[cell];
      }
      if (solve(P, 2).length !== 1) continue;
      // the hint must be able to explain every step: where its logic gets stuck, give the piece at the end of the track
      for (guard = 0; guard < N; guard++) {
        var ls = logicSolve(P);
        if (ls.ok) break;
        var x0 = path[ls.at - 1]; given[x0] = pc[x0];
      }
      // take away pieces not needed, then add a few back on the easier levels
      rnd.shuffle(path.slice()).forEach(function (x) {
        if (!given[x]) return;
        given[x] = 0;
        if (solve(P, 2).length !== 1 || !logicSolve(P).ok) given[x] = pc[x];
      });
      var free = path.filter(function (x) { return !given[x] && x !== S && x !== E; });
      rnd.shuffle(free).slice(0, Math.round(free.length * sp.extra)).forEach(function (x) { given[x] = pc[x]; });
      return P;
    }
    return null;
  }

  // a piece drawn from the centre to each of its sides: a brown bed with light sleepers
  function pieceSvg(mask) {
    var ends = [[50, 0], [100, 50], [50, 100], [0, 50]], pts = [];
    for (var k = 0; k < 4; k++) if (mask & (1 << k)) pts.push(ends[k]);
    var d = pts.length < 2 ? 'M50 50L' + pts[0][0] + ' ' + pts[0][1]
      : 'M' + pts[0][0] + ' ' + pts[0][1] + ((pts[0][0] === pts[1][0] || pts[0][1] === pts[1][1]) ? 'L' : 'Q50 50 ') + pts[1][0] + ' ' + pts[1][1];
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + d + '" stroke="#6d4c41" stroke-width="40" fill="none"/>' +
      '<path d="' + d + '" stroke="#f1dfbf" stroke-width="30" stroke-dasharray="8 8" fill="none"/></svg>';
  }

  var css = [
    '.tr-grid{--cell:3.4rem;display:grid;grid-template-columns:calc(var(--cell) * .55) repeat(var(--m),var(--cell)) calc(var(--cell) * .7);',
    'grid-template-rows:calc(var(--cell) * .7) repeat(var(--m),var(--cell)) calc(var(--cell) * .55);gap:3px;direction:ltr;flex:none;}',
    '.tr-train{position:absolute;inset:0;display:grid;place-items:center;font-size:calc(var(--cell) * .66);line-height:1;z-index:2;pointer-events:none;}',
    '.tr-cell{position:relative;width:var(--cell);height:var(--cell);padding:0;margin:0;border-radius:6px;border:2px solid var(--line);',
    'background:#eef3e6;cursor:pointer;overflow:visible;}',
    '.tr-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;}',
    '.tr-cell svg{position:absolute;inset:-3.5px;width:calc(100% + 7px);height:calc(100% + 7px);pointer-events:none;z-index:1;}',
    '.tr-cell.is-given{background:#dfe7d2;}',
    '.tr-cell.is-given::after{content:"";position:absolute;inset:2px;border-radius:4px;border:2px dashed #8b8578;pointer-events:none;}',
    '.tr-cell.is-on{background:#f7ecd6;}',
    '.tr-cell.is-end{box-shadow:0 0 0 4px var(--c-yellow);z-index:1;}',
    '.tr-cell.is-next{background:var(--c-yellow-soft);}',
    '.tr-cell.is-tip{box-shadow:0 0 0 4px var(--c-purple);z-index:2;}',
    '.tr-cell.is-wrong{box-shadow:0 0 0 4px var(--c-red);z-index:2;}',
    '.tr-num{display:grid;place-items:center;width:100%;height:100%;font-family:var(--font-display);font-weight:900;',
    'font-size:calc(var(--cell) * .5);color:var(--ink);border-radius:8px;}',
    '.tr-num.is-ok{color:var(--c-green);}.tr-num.is-over{color:#fff;background:var(--c-red);}',
    '.tr-num.is-why{box-shadow:0 0 0 4px var(--c-blue);}',
    '.tr-cell.is-why{box-shadow:0 0 0 4px var(--c-blue);z-index:2;}',
    '.tr-door{display:grid;place-items:center;font-size:calc(var(--cell) * .55);line-height:1;color:var(--c-green);font-weight:900;overflow:hidden;}',
    '.tr-grid.is-solved .tr-cell.is-on{background:var(--c-green-soft);}',
    '.tr-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.tr-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '.tr-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;max-width:26rem;line-height:1.35;}'
  ].join('');

  BrainGames.register({
    id: 'tracks',
    name: 'פסי רכבת',
    skill: 'grid',
    isNew: true,
    maxLevel: 100,
    tagline: 'הניחו מסילה מהכניסה ליציאה, לפי המספרים שבצד',
    benefit: 'תכנון קדימה, הסקת מסקנות וספירה',
    instructions: [
      'מניחים מסילת רכבת אחת, מהכניסה (החץ הירוק בצד שמאל) עד היציאה (החץ הירוק למטה). במשבצת של הכניסה כבר יש מסילה.',
      'המספר ליד כל שורה ומעל כל טור אומר בכמה משבצות שלו יש מסילה (0: אין בה מסילה בכלל). מספר שהסתדר נהיה ירוק.',
      'המסילה נבנית צעד אחר צעד מהקצה שלה: המשבצות הצהובות הן המקומות שאפשר להמשיך אליהם. לחצו על אחת מהן.',
      'חלק מסילה במסגרת מקווקוות כבר על הלוח: המסילה חייבת לעבור דרכו בדיוק כמו שהוא מצויר (ישר או בפנייה). לוחצים עליו כמו על כל משבצת, והמסילה ממשיכה דרכו לבד למשבצת שהוא פונה אליה.',
      'טעיתם? לחיצה על משבצת שכבר במסילה מחזירה אותה עד לשם. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // 4 × 4, like the game: in from the left on the second row, out at the bottom of the third column, a given curve,
      // a row and a column with 0. Rows 0 3 1 1, columns 1 1 3 0
      //  [         ]
      //  [→ ─ ┐    ]   (┐ given, dashed)
      //  [    │    ]
      //  [    ↓    ]
      puzzle: { n: 4, S: 4, E: 14, rows: [0, 3, 1, 1], cols: [1, 1, 3, 0], given: [0, 0, 0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0], path: [4, 5, 6, 10, 14] },
      steps: [
        { say: 'מניחים מסילה מהכניסה (החץ הירוק משמאל) עד היציאה (החץ הירוק למטה). במשבצת של הכניסה כבר יש מסילה.', show: '.tr-grid' },
        { say: 'המספר ליד כל שורה ומעל כל טור אומר בכמה משבצות שלו יש מסילה. בשורה העליונה ובטור הימני כתוב 0: שם אין מסילה בכלל.', show: '.tr-grid' },
        { say: 'החלק במסגרת המקווקוות כבר על הלוח: המסילה חייבת לעבור דרכו, בדיוק כמו שהוא מצויר. כאן הוא מגיע משמאל ופונה למטה.',
          show: function (b) { return b.querySelector('.tr-cell[data-i="6"]'); } },
        { say: 'המשבצות הצהובות הן המקומות שאפשר להמשיך אליהם. ממשיכים ימינה, לכיוון החלק המקווקו: לחצו על המשבצת המסומנת.',
          tap: function (b) { return b.querySelector('.tr-cell[data-i="5"]'); },
          wait: function (b) { return b.__tr && b.__tr.path.length >= 2; } },
        { say: 'עכשיו לחצו על החלק המקווקו עצמו. המסילה תעבור דרכו, ותמשיך לבד למשבצת שמתחתיו, כי לשם הוא פונה.',
          tap: function (b) { return b.querySelector('.tr-cell[data-i="6"]'); },
          wait: function (b) { return b.__tr && b.__tr.path.indexOf(10) !== -1; } },
        { say: 'ועוד משבצת אחת למטה: שם היציאה.',
          tap: function (b) { return b.querySelector('.tr-cell[data-i="14"]'); },
          why: 'כל הכבוד! המסילה מגיעה ליציאה, וכל המספרים ירוקים. כך פותרים: סופרים כמה מסילה עוד חסרה בכל שורה ובכל טור. טעיתם? לחיצה על משבצת שכבר במסילה מחזירה אותה עד לשם.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, pieces: pieces, logicSolve: logicSolve },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' מסילות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        if (ctx.tutorial) { play(JSON.parse(JSON.stringify(ctx.tutorial.puzzle))); return; } // the guided round's own board
        root.innerHTML = ''; ctx.setStatus('בונים מסילה…');
        setTimeout(function () { play(ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 10)); }, 40); // not a board played lately
      }

      function play(P) {
        if (!ctx.isActive()) return;
        root.innerHTML = '';
        var n = P.n, N = n * n, sol = pieces(n, P.path);
        var S = { path: [P.S] };
        root.__tr = S; root.__trP = P; // read by the guided round and the automated tests
        var past = [], done = false, hints = 0, tip = null; // tip: { i (purple), why: [cells], whyNum: 'r3'|'c2', wrong }
        var ruled = { key: '', out: {} }; // squares a 'what if' hint ruled out for the next step
        // layout: a row of column numbers on top, the row numbers on the right; the entrance ➡ at the left of row S,
        // the exit ⬇ under column E
        var cells = [], rowNums = [], colNums = [], kids = [];
        kids.push(el('span'));
        for (var c = 0; c < n; c++) { var cn = el('span', { class: 'tr-num' }, String(P.cols[c])); colNums.push(cn); kids.push(cn); }
        kids.push(el('span'));
        for (var r = 0; r < n; r++) {
          kids.push(r * n === P.S ? el('span', { class: 'tr-door', 'aria-label': 'כניסה' }, '➡') : el('span'));
          for (c = 0; c < n; c++) (function (i) {
            var b = el('button', { class: 'tr-cell', type: 'button', 'data-i': i, onclick: function () { tap(i); } });
            cells.push(b); kids.push(b);
          })(r * n + c);
          var rn = el('span', { class: 'tr-num' }, String(P.rows[r])); rowNums.push(rn); kids.push(rn);
        }
        kids.push(el('span'));
        for (c = 0; c < n; c++) kids.push((n - 1) * n + c === P.E ? el('span', { class: 'tr-door', 'aria-label': 'יציאה' }, '⬇') : el('span'));
        kids.push(el('span'));
        var grid = el('div', { class: 'tr-grid', style: { '--m': n } }, kids);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var acts = el('div', { class: 'g-actions tr-acts' }, [hintBtn, undoBtn, resetBtn]);
        var rule = el('p', { class: 'tr-rule' }, 'מספר = בכמה משבצות בשורה (או בטור) יש מסילה.');
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [rule, acts]));
        follow(); say0(); draw();
        setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.8rem - ' + (n + 1) * 3 + 'px) / ' + (n + 1.25) + '), ' + (n <= 5 ? 5 : 4.4) + 'rem)', 28); }, 0);

        function end() { return S.path[S.path.length - 1]; }
        function inDir() { var p = S.path; return p.length > 1 ? dirTo(n, end(), p[p.length - 2]) : 3; }
        function counts() {
          var rr = [], cc = []; for (var k = 0; k < n; k++) { rr.push(0); cc.push(0); }
          S.path.forEach(function (x) { rr[Math.floor(x / n)]++; cc[x % n]++; });
          return { r: rr, c: cc };
        }
        // a given piece at the end of the track leads on by itself
        function follow() {
          for (var guard = 0; guard < N; guard++) {
            var e = end(), gm = P.given[e];
            if (!gm || e === P.E) return;
            var out = -1; for (var d = 0; d < 4; d++) if ((gm & (1 << d)) && d !== inDir()) out = d;
            var j = out >= 0 ? step(n, e, out) : -1;
            if (j < 0 || S.path.indexOf(j) !== -1 || (P.given[j] && !(P.given[j] & (1 << ((out + 2) % 4))))) return;
            S.path.push(j);
          }
        }
        function nexts() {
          var e = end(); if (e === P.E) return [];
          var gm = P.given[e], out = [];
          for (var d = 0; d < 4; d++) {
            if (d === inDir() || (gm && !(gm & (1 << d)))) continue;
            var j = step(n, e, d);
            if (j >= 0 && S.path.indexOf(j) === -1) out.push(j);
          }
          return out;
        }
        function say0() {
          if (end() === P.E) return;
          ctx.setStatus(nexts().length ? 'לחצו על משבצת שצמודה לקצה המסילה (המסומן בצהוב)' : 'המסילה תקועה: אין לאן להמשיך. חזרו אחורה (↶ בטל)');
        }
        function draw() {
          var k = counts(), nx = done ? [] : nexts();
          cells.forEach(function (b, i) {
            var pos = S.path.indexOf(i), mask = 0;
            if (pos >= 0) {
              var p = S.path;
              mask = (1 << (pos ? dirTo(n, i, p[pos - 1]) : 3));
              if (pos < p.length - 1) mask |= 1 << dirTo(n, i, p[pos + 1]); else if (i === P.E) mask |= 4;
            } else if (P.given[i]) mask = P.given[i];
            b.innerHTML = mask ? pieceSvg(mask) : '';
            b.className = 'tr-cell' + (P.given[i] ? ' is-given' : '') + (pos >= 0 ? ' is-on' : '') + (!done && i === end() ? ' is-end' : '') + (nx.indexOf(i) !== -1 ? ' is-next' : '') +
              (tip && tip.i === i ? (tip.wrong ? ' is-wrong' : ' is-tip') : '') + (tip && tip.why && tip.why.indexOf(i) !== -1 ? ' is-why' : '');
            b.setAttribute('aria-label', pos >= 0 ? 'מסילה' : P.given[i] ? 'חלק מסילה נתון' : 'ריקה');
            b.disabled = done;
          });
          rowNums.forEach(function (e, r) { e.className = 'tr-num' + (k.r[r] === P.rows[r] ? ' is-ok' : k.r[r] > P.rows[r] ? ' is-over' : '') + (tip && tip.whyNum === 'r' + r ? ' is-why' : ''); });
          colNums.forEach(function (e, c) { e.className = 'tr-num' + (k.c[c] === P.cols[c] ? ' is-ok' : k.c[c] > P.cols[c] ? ' is-over' : '') + (tip && tip.whyNum === 'c' + c ? ' is-why' : ''); });
          grid.classList.toggle('is-solved', done);
          undoBtn.disabled = done || !past.length;
          resetBtn.disabled = done || S.path.length <= 1;
          hintBtn.disabled = done;
        }
        function tap(i) {
          if (done) return;
          tip = null;
          var pos = S.path.indexOf(i);
          if (pos >= 0) {
            if (pos === S.path.length - 1) return;
            past.push(S.path.slice()); S.path = S.path.slice(0, pos + 1); ctx.sound('tap'); draw(); say0(); return;
          }
          if (nexts().indexOf(i) === -1) {
            ctx.sound('bad');
            ctx.setStatus(end() === P.E ? 'המסילה כבר הגיעה ליציאה. כדי לשנות, לחצו על משבצת במסילה כדי לחזור אליה'
              : dirTo(n, end(), i) < 0 ? 'אפשר להניח מסילה רק במשבצת שצמודה לקצה המסילה (הצהובות)'
              : 'חלק המסילה שבקצה לא פונה לשם');
            draw(); return;
          }
          if (P.given[i] && !(P.given[i] & (1 << dirTo(n, i, end())))) { ctx.sound('bad'); ctx.setStatus('חלק המסילה הנתון במשבצת הזאת לא פונה לכיוון הזה'); draw(); return; }
          past.push(S.path.slice());
          S.path.push(i); follow();
          ctx.sound('tap'); draw();
          if (end() === P.E) { check(); return; }
          var k = counts(), r = Math.floor(i / n), c = i % n;
          if (k.r[r] > P.rows[r] || k.c[c] > P.cols[c]) ctx.setStatus('יותר מדי מסילה ב' + (k.r[r] > P.rows[r] ? 'שורה' : 'טור') + ' (המספר האדום). חזרו אחורה (↶ בטל)');
          else say0();
        }
        function check() {
          var k = counts();
          var okN = P.rows.every(function (v, r) { return k.r[r] === v; }) && P.cols.every(function (v, c) { return k.c[c] === v; });
          var missed = P.given.some(function (gm, i) { return gm && S.path.indexOf(i) === -1; });
          if (!okN || missed) { ctx.setStatus('המסילה הגיעה ליציאה, אבל ' + (missed ? 'לא עברה בכל החלקים הנתונים' : 'לא כל המספרים מתאימים') + '. חזרו אחורה ונסו דרך אחרת'); return; }
          done = true; tip = null; draw();
          var ok = hints <= 2;
          if (ok) good++;
          // the end is shown, not rushed (user): a train goes along the whole track, then it is said why this is right,
          // and the board stays until the player goes on
          ctx.setStatus('המסילה שלמה! הרכבת יוצאת לדרך 🚂');
          ride().then(function () {
            rule.textContent = 'הרכבת הגיעה ליציאה, ובכל שורה ובכל טור יש מסילה בדיוק לפי המספר.';
            return ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏');
          }).then(function () {
            if (ctx.tutorial) return null; // the guided round has its own button
            ctx.setStatus('פתרתם את הלוח! 🎉');
            return ctx.next(round >= ROUNDS ? 'לסיכום' : 'ללוח הבא', acts);
          }).then(nextRound);
        }
        function ride() {
          var train = el('span', { class: 'tr-train', 'aria-hidden': 'true' }, '🚂'), k = 0, p = S.path;
          var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (still) k = p.length - 1;
          var ms = Math.max(90, Math.min(260, 3200 / p.length));
          return (function go() { cells[p[k]].appendChild(train); return ctx.wait(ms).then(function () { return ++k < p.length ? go() : null; }); })();
        }
        function undo() { if (done || !past.length) return; S.path = past.pop(); tip = null; ctx.sound('tap'); draw(); say0(); }
        function reset() { if (done || S.path.length <= 1) return; past.push(S.path.slice()); S.path = [P.S]; follow(); tip = null; ctx.sound('tap'); draw(); say0(); }

        /* a hint: a square of the track that is wrong first (go back to the one before); else where the track goes
           next and why: the only square left (the others are in a full row or column, or turn the wrong way); or
           'what if' it went to another square (followed until it gets stuck, a row or column can no longer be met,
           or the exit comes too soon); else it is said */
        function hint() {
          if (done) return;
          hints++;
          for (var p = 1; p < S.path.length; p++) if (P.path[p] !== S.path[p]) {
            tip = { i: S.path[p], wrong: true, why: [S.path[p - 1]] }; draw();
            ctx.setStatus('רמז: המסילה לא צריכה לעבור במשבצת המסומנת באדום. לחצו על המשבצת הכחולה (שלפניה) כדי לחזור אליה');
            return;
          }
          var key = S.path.join(','); if (ruled.key !== key) ruled = { key: key, out: {} };
          var right = P.path[S.path.length], k = counts();
          var cand = nexts().filter(function (j) { return !ruled.out[j]; });
          // the squares whose row or column is already full
          var full = function (j) { var r = Math.floor(j / n), c = j % n; return k.r[r] >= P.rows[r] ? 'r' + r : k.c[c] >= P.cols[c] ? 'c' + c : ''; };
          var live = cand.filter(function (j) { return !full(j) && (!P.given[j] || (P.given[j] & (1 << dirTo(n, j, end())))); });
          if (live.length === 1 && live[0] === right) {
            var shut = cand.filter(function (j) { return j !== right && full(j); })[0];
            var turned = shut === undefined ? cand.filter(function (j) { return j !== right && !full(j); })[0] : undefined; // a given piece that faces away
            tip = { i: right, why: turned !== undefined ? [end(), turned] : [end()], whyNum: shut !== undefined ? full(shut) : undefined }; draw();
            ctx.setStatus('רמז: ליד קצה המסילה (כחול) נשארה רק משבצת אחת שמתאימה' +
              (shut !== undefined ? ' (' + (full(shut)[0] === 'r' ? 'השורה של האחרת כבר מלאה' : 'הטור של האחרת כבר מלא') + ': המספר הכחול)'
                : turned !== undefined ? ' (חלק המסילה הנתון במשבצת הכחולה השנייה לא פונה לכאן)'
                : Object.keys(ruled.out).length ? ' (את האחרות כבר שללנו)' : '') +
              ': המסילה ממשיכה למשבצת הסגולה. לחצו עליה.');
            return;
          }
          // what if: lay track on a wrong square and follow what must come
          var pick = null;
          live.filter(function (j) { return j !== right; }).forEach(function (w) {
            var f = whatIf(P, S.path, w);
            if (f && (!pick || f.steps < pick.f.steps)) pick = { w: w, f: f };
          });
          if (pick) {
            ruled.out[pick.w] = 1;
            var f = pick.f, then = f.steps ? 'זה יחייב עוד מסילה, ובסוף ' : '';
            tip = { i: pick.w, why: f.at !== undefined ? [f.at] : [], whyNum: f.line }; draw();
            ctx.setStatus('רמז: נסו לחשוב: אם המסילה תעבור במשבצת הסגולה, ' + then +
              (f.kind === 'stuck' ? 'היא תיתקע במשבצת הכחולה: לא יהיה לאן להמשיך'
                : f.kind === 'exit' ? 'היא תגיע ליציאה לפני שכל המספרים יתמלאו'
                : f.kind === 'given' ? 'היא לא תוכל לעבור בחלק הנתון הכחול'
                : f.kind === 'noexit' ? 'היא לא תוכל להגיע ליציאה (הכחולה): הדרך אליה תהיה חסומה'
                : f.kind === 'short' ? 'מהמשבצת הכחולה לא יישאר מספיק מסילה (לפי המספרים) כדי להגיע ליציאה'
                : f.kind === 'cut' ? (f.line[0] === 'r' ? 'השורה של המספר הכחול עוד צריכה' : 'הטור של המספר הכחול עוד צריך') + ' מסילה, אבל המסילה כבר לא תוכל להגיע לשם'
                : (f.line[0] === 'r' ? 'בשורה' : 'בטור') + ' של המספר הכחול לא יהיה מספיק מקום למסילה שהוא צריך') +
              '. לכן המסילה לא עוברת שם: ' + (live.length - 1 === 1 ? 'היא ממשיכה למשבצת האחרת.' : 'נסו משבצת אחרת.'));
            return;
          }
          tip = { i: right, why: [] }; draw();
          ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: המסילה ממשיכה למשבצת הסגולה. לחצו עליה.');
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
