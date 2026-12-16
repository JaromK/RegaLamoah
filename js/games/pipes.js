/* צינורות — a board of pipe pieces and a water tap. Turn the pieces (a tap turns one a quarter round) until the water
   reaches every house and no pipe is left open. Water shows in blue as soon as a piece is joined, so every turn shows
   what it did. The board grows with the level. Spatial planning. Untimed. */
(function () {
  'use strict';

  var UP = 1, RIGHT = 2, DOWN = 4, LEFT = 8;
  var DIRS = [{ b: UP, dr: -1, dc: 0, o: DOWN }, { b: RIGHT, dr: 0, dc: 1, o: LEFT }, { b: DOWN, dr: 1, dc: 0, o: UP }, { b: LEFT, dr: 0, dc: -1, o: RIGHT }];
  function rot(m, k) { k = ((k % 4) + 4) % 4; for (var i = 0; i < k; i++) m = ((m << 1) | (m >> 3)) & 15; return m; }
  function bits(m) { var n = 0; for (var i = 0; i < 4; i++) if (m & (1 << i)) n++; return n; }

  /* Level 1–50: n = board side */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    /* 51–100: no turn limit any more (user: success is enough). The biggest board (8 × 8, as big as a phone allows with
       big squares) and almost every piece starts turned wrong, so no piece already in place gives the way away:
       wrong = the share of the pieces that start wrong (80% at 51–75, 92% at 76–100; about 70% on lower levels) */
    if (L > 50) return { level: L, n: 8, rounds: 2, wrong: L <= 75 ? 0.8 : 0.92 };
    var n = L <= 4 ? 3 : L <= 10 ? 4 : L <= 18 ? 5 : L <= 28 ? 6 : L <= 38 ? 7 : 8;
    return { level: L, n: n, rounds: n <= 4 ? 3 : 2 };
  }

  /* A random tree of pipes over the whole board, from the tap in the middle (each piece has at most 3 ends, the tap 4).
     Returns { n, src, sol: [mask], turn: [quarter turns the player has to undo] }. */
  function makePuzzle(n, rnd, wrongShare) {
    var N = n * n, src = Math.floor(n / 2) * n + Math.floor(n / 2);
    var m = Array.apply(null, { length: N }).map(function () { return 0; }), inTree = {}, front = [];
    function add(i) {
      inTree[i] = true;
      var r = Math.floor(i / n), c = i % n;
      DIRS.forEach(function (d) {
        var rr = r + d.dr, cc = c + d.dc;
        if (rr >= 0 && rr < n && cc >= 0 && cc < n && !inTree[rr * n + cc]) front.push([i, rr * n + cc, d]);
      });
    }
    add(src);
    var guard = 0;
    while (Object.keys(inTree).length < N && guard++ < 10000) {
      var k = rnd.randInt(0, front.length - 1), e = front[k];
      front.splice(k, 1);
      if (inTree[e[1]]) continue;
      if (e[0] !== src && bits(m[e[0]]) >= 3 && front.some(function (f) { return !inTree[f[1]] && (f[0] === src || bits(m[f[0]]) < 3); })) { front.push(e); continue; }
      m[e[0]] |= e[2].b; m[e[1]] |= e[2].o;
      add(e[1]);
    }
    var turn = m.map(function (x) {
      if (x === 15) return 0;
      var k = rnd.randInt(0, 3);
      return x === 5 || x === 10 ? k % 2 : k; // a straight pipe looks the same after half a round
    });
    // most of the board starts wrong
    var wrong = turn.filter(Boolean).length;
    if (wrong < N * 0.6) return makePuzzle(n, rnd, wrongShare);
    // a hard level: turn pieces that happen to be right until enough start wrong (never a cross: it looks the same)
    var right = []; turn.forEach(function (t, i) { if (!t && m[i] !== 15) right.push(i); });
    while (wrongShare && wrong < N * wrongShare && right.length) {
      var i = right.splice(rnd.randInt(0, right.length - 1), 1)[0];
      turn[i] = m[i] === 5 || m[i] === 10 ? 1 : rnd.randInt(1, 3); wrong++;
    }
    return { n: n, src: src, sol: m, turn: turn };
  }

  // the masks as they stand, the squares that get water from the tap, and the open ends
  function flow(P, cur) {
    var n = P.n, N = n * n, wet = {}, q = [P.src], loose = 0;
    wet[P.src] = true;
    while (q.length) {
      var i = q.shift(), r = Math.floor(i / n), c = i % n;
      DIRS.forEach(function (d) {
        if (!(cur[i] & d.b)) return;
        var rr = r + d.dr, cc = c + d.dc;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) return;
        var j = rr * n + cc;
        if (!(cur[j] & d.o) || wet[j]) return;
        wet[j] = true; q.push(j);
      });
    }
    for (var i = 0; i < N; i++) {
      var r = Math.floor(i / n), c = i % n;
      DIRS.forEach(function (d) {
        if (!(cur[i] & d.b)) return;
        var rr = r + d.dr, cc = c + d.dc;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n || !(cur[rr * n + cc] & d.o)) loose++;
      });
    }
    return { wet: wet, all: Object.keys(wet).length === N, loose: loose };
  }

  /* ---------- the hint's logic: which way each piece must stand, from the edge of the board and its neighbours ---------- */
  function orients(m) { var out = []; for (var k = 0; k < 4; k++) { var x = rot(m, k); if (out.indexOf(x) === -1) out.push(x); } return out; }
  /* narrow the ways each piece can stand (D[i]: masks) until nothing changes: an end may not point off the board, and
     the shared side of two neighbours is open in both or in neither. done[i] = the step a piece got its one way, with
     why: { wall: an end would point off the board, nbs: neighbours that had one way then } */
  function narrow(P, D, done, order) {
    var n = P.n, N = n * n;
    for (var again = true; again;) {
      again = false;
      for (var i = 0; i < N; i++) {
        if (D[i].length <= 1) { if (!D[i].length) return { bad: i }; continue; }
        var r = Math.floor(i / n), c = i % n, wall = false, nbs = [];
        var keep = D[i].filter(function (x) {
          return DIRS.every(function (d) {
            var rr = r + d.dr, cc = c + d.dc, open = !!(x & d.b);
            if (rr < 0 || rr >= n || cc < 0 || cc >= n) return !open;
            var j = rr * n + cc;
            return D[j].some(function (y) { return !!(y & d.o) === open; });
          });
        });
        if (keep.length === D[i].length) continue;
        // why: the sides that ruled something out
        D[i].forEach(function (x) {
          if (keep.indexOf(x) !== -1) return;
          DIRS.forEach(function (d) {
            var rr = r + d.dr, cc = c + d.dc, open = !!(x & d.b);
            if (rr < 0 || rr >= n || cc < 0 || cc >= n) { if (open) wall = true; return; }
            var j = rr * n + cc;
            if (!D[j].some(function (y) { return !!(y & d.o) === open; }) && nbs.indexOf(j) === -1) nbs.push(j);
          });
        });
        D[i] = keep; again = true;
        if (!keep.length) return { bad: i };
        if (keep.length === 1 && done[i] == null) { done[i] = order.length; order.push({ i: i, v: keep[0], kind: 'plain', wall: wall, nbs: nbs.filter(function (j) { return D[j].length === 1; }) }); }
      }
    }
    return {};
  }
  /* the pieces whose way is known: do they close a loop, or close a group off from the rest (every end joined inside
     it)? The pipes of an answer are one tree, so either is wrong. Returns { kind: 'loop' | 'cut', at: [pieces] } */
  function closedBad(P, D) {
    var n = P.n, N = n * n, par = [], i;
    for (i = 0; i < N; i++) par.push(i);
    function f(x) { while (par[x] !== x) x = par[x] = par[par[x]]; return x; }
    for (i = 0; i < N; i++) {
      if (D[i].length !== 1) continue;
      var r = Math.floor(i / n), c = i % n;
      for (var q = 1; q <= 2; q++) { // right and down: each side once
        var d = DIRS[q], rr = r + d.dr, cc = c + d.dc;
        if (rr >= n || cc >= n) continue;
        var j = rr * n + cc;
        if (D[j].length !== 1 || !(D[i][0] & d.b) || !(D[j][0] & d.o)) continue;
        var a = f(i), b = f(j);
        if (a === b) return { kind: 'loop', at: [i, j] };
        par[a] = b;
      }
    }
    var groups = {};
    for (i = 0; i < N; i++) if (D[i].length === 1) (groups[f(i)] = groups[f(i)] || []).push(i);
    for (var g in groups) {
      var mem = groups[g];
      if (mem.length === N) continue;
      var shut = mem.every(function (x) {
        var r2 = Math.floor(x / n), c2 = x % n;
        return DIRS.every(function (d) {
          if (!(D[x][0] & d.b)) return true;
          var rr = r2 + d.dr, cc = c2 + d.dc;
          return rr >= 0 && rr < n && cc >= 0 && cc < n && D[rr * n + cc].length === 1 && f(rr * n + cc) === f(x);
        });
      });
      if (shut) return { kind: 'cut', at: mem };
    }
    return null;
  }
  /* the whole way the hint goes, from the start: plain steps; when none, a piece whose other ways all lead to a piece
     with no way left ('if'); when none, the answer's way ('said'). The same for every hint of a board. */
  function plan(P) {
    var N = P.n * P.n, D = [], done = {}, order = [];
    for (var i = 0; i < N; i++) { D.push(orients(P.sol[i])); if (D[i].length === 1) done[i] = -1; }
    narrow(P, D, done, order);
    for (var guard = 0; guard < N; guard++) {
      var open = []; for (i = 0; i < N; i++) if (D[i].length > 1) open.push(i);
      if (!open.length) break;
      open.sort(function (a, b) { return D[a].length - D[b].length; });
      var found = null;
      for (var q = 0; q < open.length && !found; q++) {
        var k = open[q], ok = [], bad = null;
        D[k].forEach(function (x) {
          var T = D.map(function (a) { return a.slice(); }); T[k] = [x];
          var res = narrow(P, T, Object.assign({}, done), []), cb = res.bad == null ? closedBad(P, T) : null;
          if (res.bad == null && !cb) ok.push(x);
          else if (bad == null) bad = cb ? { v: x, kind: cb.kind, at: cb.at } : { v: x, kind: 'none', at: [res.bad] };
        });
        if (ok.length === 1) found = { i: k, v: ok[0], kind: 'if', bad: bad };
      }
      if (!found) found = { i: open[0], v: P.sol[open[0]], kind: 'said' };
      D[found.i] = [found.v]; done[found.i] = order.length; order.push(found);
      narrow(P, D, done, order);
    }
    return order;
  }
  // a board the hint can always explain: no 'said' step, at most 4 'what if' (boards are cheap: a few tries)
  function makeBoard(n, rnd, wrongShare) {
    var P;
    for (var t = 0; t < 30; t++) {
      P = makePuzzle(n, rnd, wrongShare);
      var pl = plan(P), ifs = pl.filter(function (x) { return x.kind === 'if'; }).length;
      if (!pl.some(function (x) { return x.kind === 'said'; }) && ifs <= 4) return P;
    }
    return P;
  }
  function tapsTo(from, to) { for (var t = 0; t < 4; t++) if (rot(from, t) === to) return t; return 0; }

  var SVGNS = 'http://www.w3.org/2000/svg';
  function pipeSvg(mask) {
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', 'pip-svg'); svg.setAttribute('aria-hidden', 'true');
    var ends = { 1: [50, 0], 2: [100, 50], 4: [50, 100], 8: [0, 50] };
    [1, 2, 4, 8].forEach(function (b) {
      if (!(mask & b)) return;
      var ln = document.createElementNS(SVGNS, 'line');
      ln.setAttribute('x1', 50); ln.setAttribute('y1', 50); ln.setAttribute('x2', ends[b][0]); ln.setAttribute('y2', ends[b][1]);
      ln.setAttribute('class', 'pip-pipe');
      svg.appendChild(ln);
    });
    var hub = document.createElementNS(SVGNS, 'circle');
    hub.setAttribute('cx', 50); hub.setAttribute('cy', 50); hub.setAttribute('r', bits(mask) === 1 ? 0 : 11); hub.setAttribute('class', 'pip-hub');
    svg.appendChild(hub);
    return svg;
  }

  var css = [
    '.pip-grid{--n:4;--cell:min(calc((100vw - 2.2rem - 14px) / var(--n)), calc((100svh - 17.5rem) / var(--n)), 5.4rem);display:grid;',
    'grid-template-columns:repeat(var(--n),var(--cell));gap:0;padding:4px;flex:none;width:max-content;max-width:none;box-sizing:content-box;background:#e8dcc8;border:3px solid #c9b48f;border-radius:16px;direction:ltr;}',
    '.pip-cell{position:relative;width:var(--cell);height:var(--cell);padding:0;margin:0;border:1px dashed #d2c2a4;background:#f6efe2;cursor:pointer;display:grid;place-items:center;font:inherit;}',
    '.pip-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;z-index:1;}',
    '.pip-spin{position:absolute;inset:0;transition:transform .18s ease-out;}',
    '.pip-svg{width:100%;height:100%;display:block;}',
    '.pip-pipe{stroke:#8d9196;stroke-width:22;stroke-linecap:butt;}',
    '.pip-hub{fill:#8d9196;}',
    '.pip-cell.is-wet .pip-pipe{stroke:var(--c-blue);}.pip-cell.is-wet .pip-hub{fill:var(--c-blue);}',
    '.pip-ico{position:relative;z-index:1;font-size:calc(var(--cell) * .5);line-height:1;filter:grayscale(1) opacity(.55);pointer-events:none;}',
    '.pip-cell.is-wet .pip-ico{filter:none;}',
    '.pip-cell.is-src .pip-ico{filter:none;}',
    '.pip-cell.is-src{background:var(--c-blue-soft);}',
    '.pip-cell.is-tip{box-shadow:inset 0 0 0 4px var(--c-purple);z-index:1;}',
    '.pip-cell.is-why{box-shadow:inset 0 0 0 4px #1d4ed8;z-index:1;}', // (a deeper blue than the water)
    '.pip-done .pip-cell{cursor:default;}',
    '.pip-count{flex:none;align-self:center;padding:.3rem .6rem;border-radius:999px;background:var(--c-blue-soft);font-weight:800;font-size:1.05rem;white-space:nowrap;direction:ltr;}',
    '.pip-count.is-over{background:var(--c-red-soft);color:var(--c-red);}',
    '.pip-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:26rem;}.pip-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '@media (prefers-reduced-motion: reduce){.pip-spin{transition:none;}}'
  ].join('');

  BrainGames.register({
    id: 'pipes',
    name: 'צינורות',
    skill: 'perception',
    isNew: true,
    maxLevel: 100,
    tagline: 'סובבו את הצינורות כדי שהמים יגיעו לכל הבתים',
    benefit: 'תפיסה מרחבית, תכנון וסבלנות',
    instructions: [
      'באמצע הלוח יש ברז מים 💧. לחיצה על משבצת מסובבת את הצינור שבה רבע סיבוב.',
      'סובבו את הצינורות כך שהמים יגיעו לכל הבתים 🏠. צינור שהמים מגיעים אליו נצבע כחול.',
      'הלוח פתור כשכל הצינורות כחולים ואין אף צינור פתוח שמוביל לשום מקום.',
      'טיפ: צינור בקצה הלוח לא יכול לפנות החוצה. יש "רמז" ו"↶ בטל". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // 3×3, the tap in the middle; two pieces start turned the wrong way
      puzzle: { n: 3, src: 4, sol: [2, 14, 8, 2, 15, 8, 2, 11, 8], turn: [0, 1, 0, 0, 0, 0, 2, 0, 0] },
      steps: [
        { say: 'באמצע יש ברז 💧. המים זורמים בצינורות, וכל צינור שהמים מגיעים אליו נצבע כחול. המטרה: מים לכל הבתים 🏠.', show: '.pip-grid' },
        { say: 'הצינור במשבצת המסומנת פונה לכיוון הלא נכון. לחצו עליה כדי לסובב אותה, עד שהיא מתחברת לצינור הכחול.',
          tap: function (b) { return b.querySelectorAll('.pip-cell')[1]; },
          wait: function (b) { return b.querySelectorAll('.pip-cell')[1].classList.contains('is-right'); },
          why: 'נכון! הצינור מתחבר, והמים זורמים הלאה.' },
        { say: 'ועוד אחת: סובבו את המשבצת המסומנת עד שגם היא כחולה.',
          tap: function (b) { return b.querySelectorAll('.pip-cell')[6]; },
          wait: function (b) { return b.querySelectorAll('.pip-cell')[6].classList.contains('is-right'); },
          why: 'כל הכבוד! המים הגיעו לכל הבתים, ואין צינור פתוח.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, flow: flow, rot: rot, plan: plan, tapsTo: tapsTo },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'חיברתם את המים ב-' + good + ' מתוך ' + ROUNDS + ' לוחות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P;
        if (ctx.tutorial) {
          P = JSON.parse(JSON.stringify(ctx.tutorial.puzzle)); // two pieces to turn: one needs one tap, the other two
        } else P = ctx.noRepeat(function () { return makeBoard(sp.n, ctx, sp.wrong); }); // not a board played lately
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__pp = P; // read by the automated tests
        var n = P.n, N = n * n;
        // r[i] = quarter turns away from the right place (0 = right); the piece shows sol turned back by r
        var r = P.turn.slice(), ang = r.map(function (k) { return -k * 90; }); // ang: how the piece stands on the screen
        var done = false, hints = 0, past = [], tip = -1, tipWhy = [], PLAN = null;
        // the fewest taps that solve the board (said, not demanded)
        var need = P.turn.reduce(function (a, k, i) { return a + (P.sol[i] === 5 || P.sol[i] === 10 ? k % 2 : P.sol[i] === 15 ? 0 : k); }, 0);
        var limit = 0, taps = 0, overSaid = false; // no turn limit: every board with water in all the houses is a success (user)
        function cur(i) { return rot(P.sol[i], -r[i]); }
        var cells = [], spins = [];
        for (var i = 0; i < N; i++) (function (i) {
          var s = el('span', { class: 'pip-spin' });
          s.appendChild(pipeSvg(P.sol[i]));
          spins.push(s);
          var leaf = bits(P.sol[i]) === 1;
          var kids = [s];
          if (i === P.src) kids.push(el('span', { class: 'pip-ico' }, '💧'));
          else if (leaf) kids.push(el('span', { class: 'pip-ico' }, '🏠'));
          cells.push(el('button', { class: 'pip-cell' + (i === P.src ? ' is-src' : ''), type: 'button', 'aria-label': i === P.src ? 'ברז' : leaf ? 'בית' : 'צינור', onclick: function () { turn(i); } }, kids));
        })(i);
        var grid = el('div', { class: 'pip-grid', style: { '--n': n } }, cells);
        var countEl = el('span', { class: 'pip-count' }); // beside the buttons, so the board keeps the height
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var acts = el('div', { class: 'g-actions pip-acts' }, [countEl, hintBtn, undoBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [acts]));
        var houses = P.sol.filter(function (x, i) { return i !== P.src && bits(x) === 1; }).length;
        ctx.setStatus('סובבו את הצינורות: מים לכל ' + houses + ' הבתים' + (limit ? ', בעד ' + limit + ' סיבובים' : ''));
        draw();
        // the board as big as the screen allows (phone: the width; computer: the height)
        function fit() { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.7rem - 14px) / ' + n + '), ' + (n <= 4 ? 9 : 7.5) + 'rem)', 34); }
        setTimeout(fit, 0);

        function draw() {
          var cm = P.sol.map(function (x, i) { return cur(i); });
          var F = flow(P, cm);
          var wetHouses = 0;
          cells.forEach(function (b, i) {
            spins[i].style.transform = 'rotate(' + ang[i] + 'deg)';
            b.classList.toggle('is-wet', !!F.wet[i]);
            b.classList.toggle('is-tip', i === tip);
            b.classList.toggle('is-why', tipWhy.indexOf(i) !== -1 && i !== tip);
            b.classList.toggle('is-right', !r[i]);
            if (F.wet[i] && i !== P.src && bits(P.sol[i]) === 1) wetHouses++;
            b.disabled = done;
          });
          countEl.textContent = '🏠 ' + wetHouses + '/' + houses + (limit ? ' · 🔄 ' + taps + '/' + limit : '');
          countEl.classList.toggle('is-over', !!limit && taps > limit);
          countEl.setAttribute('aria-label', 'בתים עם מים: ' + wetHouses + ' מתוך ' + houses + (limit ? '. סיבובים: ' + taps + ' מתוך ' + limit : ''));
          undoBtn.disabled = done || !past.length;
          hintBtn.disabled = done;
          return F;
        }
        function turn(i) {
          if (done || P.sol[i] === 15) return;
          ctx.sound('tap');
          past.push(i); tip = -1; tipWhy = []; taps++; // "בטל" does not give a turn back
          ang[i] += 90; // the piece turns clockwise on the screen
          r[i] = (r[i] + 3) % 4; // …which brings it a quarter turn nearer (or further) to its place
          if ((P.sol[i] === 5 || P.sol[i] === 10) && r[i] >= 2) r[i] -= 2;
          var F = draw();
          if (limit && taps > limit && !overSaid) { overSaid = true; ctx.setStatus('עברתם את ' + limit + ' הסיבובים. סיימו את הלוח, אבל הפעם הוא לא ייחשב'); }
          if (F.all && !F.loose) solved();
        }
        function undo() {
          if (done || !past.length) return;
          var i = past.pop();
          ctx.sound('tap');
          ang[i] -= 90; r[i] = (r[i] + 1) % 4;
          if ((P.sol[i] === 5 || P.sol[i] === 10) && r[i] >= 2) r[i] -= 2;
          tip = -1; tipWhy = []; draw();
        }
        function solved() {
          done = true; draw();
          grid.classList.add('pip-done');
          var over = limit && taps > limit;
          var ok = hints <= 2 && !over;
          if (ok) good++;
          // too many turns: said warmly with the happy sound (user), and on after a tap
          if (over) { ctx.cheer('כל הכבוד, המים הגיעו לכל הבתים! 👏 אפשר היה גם ב-' + need + ' סיבובים. בפעם הבאה ננסה, כדי שייספר'); ctx.next('ממשיכים ←', acts).then(nextRound); return; }
          ctx.setStatus('המים הגיעו לכל הבתים!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        /* a hint: the next piece the logic decides that does not stand right yet (purple), with why (blue: the pieces
           already in place that decide it) and how many taps: its other ways point off the board or do not join the
           pieces around; 'what if' (a piece with no way left, a closed loop, a group cut off from the water); only then
           the piece itself. The logic works from the board alone, so it holds for every answer. */
        function hint() {
          if (done) return;
          hints++;
          if (!PLAN) PLAN = plan(P);
          var st = null;
          for (var q = 0; q < PLAN.length && !st; q++) if (cur(PLAN[q].i) !== PLAN[q].v) st = PLAN[q];
          if (!st) return;
          var t = tapsTo(cur(st.i), st.v), act = t === 1 ? 'לחצו עליו פעם אחת' : t === 2 ? 'לחצו עליו פעמיים' : 'לחצו עליו 3 פעמים';
          var text, why = [], r0 = Math.floor(st.i / n), c0 = st.i % n;
          var around = DIRS.map(function (d) { var rr = r0 + d.dr, cc = c0 + d.dc; return rr >= 0 && rr < n && cc >= 0 && cc < n ? rr * n + cc : -1; }).filter(function (j) { return j >= 0; });
          if (st.kind === 'plain') {
            why = st.nbs.slice();
            text = st.wall && why.length ? 'בכל כיוון אחר, הצינור הסגול פונה אל מחוץ ללוח או לא מתחבר לצינורות הכחולים'
              : st.wall ? 'בכל כיוון אחר, הצינור הסגול פונה אל מחוץ ללוח' : why.length ? 'בכל כיוון אחר, הצינור הסגול לא מתחבר לצינורות הכחולים'
              : 'בכל כיוון אחר, השכנים (בכחול) לא יוכלו להתחבר לצינור הסגול';
            if (!st.wall && !why.length) why = around;
            text += '. ' + act + '.';
          } else if (st.kind === 'if') {
            var b = st.bad; why = b.at.filter(function (j) { return j !== st.i; });
            var badTxt = b.kind === 'loop' ? 'הצינורות ייסגרו במעגל (בכחול)' : b.kind === 'cut' ? 'קבוצת צינורות (בכחול) תיסגר לבד, בלי מים' : 'לצינור במשבצת הכחולה לא תהיה דרך להתחבר';
            text = 'נסו לחשוב: אם הצינור הסגול יעמוד אחרת, אחרי מה שזה מכריח, ' + badTxt + '. אז ' + act + '.';
          } else text = 'זה צעד קשה, אז הנה הוא: ' + act + '.';
          tip = st.i; tipWhy = why; draw();
          ctx.setStatus('רמז: ' + text);
          setTimeout(fit, 0); // (a longer line: the board fits again)
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
