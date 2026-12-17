/* התירו את הקשר — dots joined by lines, and the lines cross each other. Move the dots (drag them, or tap a dot and then
   the place) until no two lines cross. Lines that cross are red, free ones green, so every move shows what it did.
   More dots and more lines as the level grows. Spatial planning. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n dots, deg = most lines at one dot, extra = how many lines beyond a simple chain (share of n) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    // 5 → 16 dots up to level 50; 51–100: 17 → 24 dots, more lines, one board
    if (L > 50) return { level: L, n: 16 + Math.round((L - 50) * 8 / 50), deg: 4, extra: 0.7, rounds: 1 };
    var n = 5 + Math.round((L - 1) * 11 / 49); // 5 → 16
    return { level: L, n: n, deg: L <= 12 ? 3 : 4, extra: L <= 12 ? 0.25 : L <= 30 ? 0.45 : 0.6, rounds: n <= 8 ? 3 : 2 };
  }

  function cross(a, b, c, d) {
    function o(p, q, r) { var v = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1; }
    var o1 = o(a, b, c), o2 = o(a, b, d), o3 = o(c, d, a), o4 = o(c, d, b);
    return o1 * o2 < 0 && o3 * o4 < 0;
  }
  function segDist(p, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
    var t = L2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2)) : 0;
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  }

  /* A planar graph: dots on a loose grid, lines between near dots that cross nothing yet (the solution is the start
     layout), then the dots are put round a circle in a mixed order. Positions are fractions of the board. */
  function makePuzzle(sp, rnd) {
    for (var tries = 0; tries < 200; tries++) {
      var n = sp.n, cols = Math.ceil(Math.sqrt(n * 1.2)), rows = Math.ceil(n / cols);
      var slots = [];
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) slots.push({ x: (c + 0.5) / cols, y: (r + 0.5) / rows });
      slots = rnd.shuffle(slots).slice(0, n).map(function (p) {
        return { x: p.x + (rnd.randInt(-100, 100) / 100) * 0.22 / cols, y: p.y + (rnd.randInt(-100, 100) / 100) * 0.22 / rows };
      });
      var pairs = [];
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) pairs.push([i, j, Math.hypot(slots[i].x - slots[j].x, slots[i].y - slots[j].y)]);
      pairs.sort(function (a, b) { return a[2] - b[2]; });
      var edges = [], deg = slots.map(function () { return 0; }), want = Math.round(n - 1 + n * sp.extra);
      var near = 1.9 / Math.max(cols, rows) * 1.6;
      pairs.forEach(function (p) {
        if (edges.length >= want || p[2] > near) return;
        if (deg[p[0]] >= sp.deg || deg[p[1]] >= sp.deg) return;
        var A = slots[p[0]], B = slots[p[1]];
        if (edges.some(function (e) { return e[0] !== p[0] && e[0] !== p[1] && e[1] !== p[0] && e[1] !== p[1] && cross(A, B, slots[e[0]], slots[e[1]]); })) return;
        // no line passes right by another dot
        for (var k = 0; k < n; k++) if (k !== p[0] && k !== p[1] && segDist(slots[k], A, B) < 0.06) return;
        edges.push([p[0], p[1]]); deg[p[0]]++; deg[p[1]]++;
      });
      // joined all together, every dot with at least 2 lines
      if (deg.some(function (d) { return d < 2; })) continue;
      var seen = { 0: true }, q = [0];
      while (q.length) { var v = q.pop(); edges.forEach(function (e) { var w = e[0] === v ? e[1] : e[1] === v ? e[0] : -1; if (w >= 0 && !seen[w]) { seen[w] = true; q.push(w); } }); }
      if (Object.keys(seen).length < n) continue;
      // the start: the dots round a circle in a mixed order, with enough crossings
      for (var t = 0; t < 30; t++) {
        var order = rnd.shuffle(slots.map(function (_, k) { return k; })), pos = [];
        var a0 = rnd.randInt(0, 359) * Math.PI / 180;
        order.forEach(function (k, m) { var a = a0 + m * 2 * Math.PI / n; pos[k] = { x: 0.5 + 0.43 * Math.cos(a), y: 0.5 + 0.43 * Math.sin(a) }; });
        var cnt = crossings(pos, edges).count;
        if (cnt >= Math.max(2, Math.round(n * 0.6))) return { n: n, edges: edges, start: pos, sol: slots };
      }
    }
    return null;
  }

  // which lines cross (or pass over a dot), in board units (the board is W×H, positions are fractions)
  function crossings(pos, edges, W, H, rDot) {
    W = W || 1; H = H || 1;
    var P = pos.map(function (p) { return { x: p.x * W, y: p.y * H }; });
    var bad = edges.map(function () { return false; }), count = 0;
    for (var i = 0; i < edges.length; i++) for (var j = i + 1; j < edges.length; j++) {
      var e = edges[i], f = edges[j];
      if (e[0] === f[0] || e[0] === f[1] || e[1] === f[0] || e[1] === f[1]) continue;
      if (cross(P[e[0]], P[e[1]], P[f[0]], P[f[1]])) { bad[i] = bad[j] = true; count++; }
    }
    var onDot = 0;
    if (rDot) edges.forEach(function (e, i) {
      for (var k = 0; k < P.length; k++) if (k !== e[0] && k !== e[1] && segDist(P[k], P[e[0]], P[e[1]]) < rDot * 0.8) { bad[i] = true; onDot++; }
    });
    return { bad: bad, count: count, onDot: onDot };
  }

  /* the hint's move: for each dot, places on a fine grid (and between the dots it is joined to); the move that leaves
     the fewest red lines, kept clear of the other dots. ties: the dot on more red lines, then the shorter move.
     W, H, r in board units (as crossings) */
  function bestMove(pos, edges, W, H, r, avoid) {
    var C0 = crossings(pos, edges, W, H, r), bad0 = C0.bad.filter(Boolean).length;
    var onRed = pos.map(function () { return 0; });
    edges.forEach(function (e, i) { if (C0.bad[i]) { onRed[e[0]]++; onRed[e[1]]++; } });
    var mx = r / W + 0.02, my = r / H + 0.02, G = 16, best = null;
    for (var i = 0; i < pos.length; i++) {
      if (avoid && avoid[i]) continue;
      var nb = []; edges.forEach(function (e) { if (e[0] === i) nb.push(e[1]); else if (e[1] === i) nb.push(e[0]); });
      var spots = [];
      for (var gx = 0; gx <= G; gx++) for (var gy = 0; gy <= G; gy++) spots.push({ x: mx + (1 - 2 * mx) * gx / G, y: my + (1 - 2 * my) * gy / G });
      if (nb.length) spots.push({ x: nb.reduce(function (s, k) { return s + pos[k].x; }, 0) / nb.length, y: nb.reduce(function (s, k) { return s + pos[k].y; }, 0) / nb.length });
      for (var q = 0; q < spots.length; q++) {
        var to = spots[q], clear = true;
        for (var k = 0; k < pos.length && clear; k++) if (k !== i && Math.hypot((pos[k].x - to.x) * W, (pos[k].y - to.y) * H) < r * 3.4) clear = false;
        if (!clear) continue;
        var P2 = pos.slice(); P2[i] = to;
        var bad = crossings(P2, edges, W, H, r).bad.filter(Boolean).length;
        var d = Math.hypot((to.x - pos[i].x) * W, (to.y - pos[i].y) * H);
        if (!best || bad < best.after || (bad === best.after && (onRed[i] > best.onRed || (onRed[i] === best.onRed && d < best.d))))
          best = { i: i, to: to, after: bad, before: bad0, onRed: onRed[i], d: d };
      }
    }
    return best && best.after < bad0 ? best : null;
  }

  // the last resort: a dot to its place in the answer (sol), the one that leaves the fewest red lines; dots already in
  // their place are not moved again by the hints, so the hints always end
  function solMove(pos, sol, edges, W, H, r) {
    var best = null;
    for (var i = 0; i < pos.length; i++) {
      if (atSol(pos, sol, i)) continue;
      var to = sol[i], clear = true;
      for (var k = 0; k < pos.length && clear; k++) if (k !== i && Math.hypot((pos[k].x - to.x) * W, (pos[k].y - to.y) * H) < r * 3.4) clear = false;
      var P2 = pos.slice(); P2[i] = to;
      var bad = crossings(P2, edges, W, H, r).bad.filter(Boolean).length + (clear ? 0 : 1000);
      if (!best || bad < best.after) best = { i: i, to: { x: to.x, y: to.y }, after: bad };
    }
    return best;
  }
  function atSol(pos, sol, i) { return Math.abs(pos[i].x - sol[i].x) < 1e-6 && Math.abs(pos[i].y - sol[i].y) < 1e-6; }

  var css = [
    '.ut-board{position:relative;width:100%;max-width:44rem;height:24rem;border-radius:var(--radius);border:2px solid var(--line);',
    'background:var(--surface-2);touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;}',
    '.ut-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}',
    '.ut-ln{stroke:var(--c-green);stroke-width:2.5;stroke-linecap:round;}',
    '.ut-ln.is-bad{stroke:var(--c-red);stroke-dasharray:8 5;}',
    '.ut-ln.is-tip{stroke-width:4.5;}',
    /* the button is the finger's target (2.7rem); the dot you see is half of it, drawn in the middle */
    '.ut-dot{--d:2.7rem;position:absolute;width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);border-radius:50%;',
    'border:0;background:transparent;padding:0;cursor:grab;touch-action:none;}',
    '.ut-dot::before{content:"";position:absolute;inset:25%;border-radius:50%;border:3px solid var(--ink);background:var(--c-yellow);',
    'box-shadow:0 1px 3px rgba(0,0,0,.25);}',
    '.ut-dot.is-small{--d:2.3rem;}.ut-dot.is-small::before{border-width:2px;}',
    '.ut-dot.is-sel::before{background:var(--c-blue);border-color:var(--c-blue);box-shadow:0 0 0 4px var(--c-blue-soft);}',
    '.ut-dot.is-drag{cursor:grabbing;transform:scale(1.15);}',
    '.ut-dot.is-tip::before{box-shadow:0 0 0 4px var(--c-purple);}',
    '.ut-spot{position:absolute;width:3.2rem;height:3.2rem;margin:-1.6rem 0 0 -1.6rem;border-radius:50%;border:4px dashed var(--c-blue);pointer-events:auto;}',
    '.ut-tipspot{border-color:#1d4ed8;background:rgba(29,78,216,.1);}',
    '.ut-done .ut-dot{cursor:default;}',
    '.ut-acts{gap:.35rem;flex-wrap:nowrap;width:100%;max-width:30rem;}.ut-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.5rem;white-space:nowrap;}',
    '.ut-count{flex:none;align-self:center;padding:.3rem .7rem;border-radius:999px;font-weight:800;font-size:1rem;white-space:nowrap;background:var(--c-red-soft);}',
    '.ut-count.is-zero{background:var(--c-green-soft);}'
  ].join('');

  BrainGames.register({
    id: 'untangle',
    name: 'התירו את הקשר',
    skill: 'perception',
    isNew: true,
    maxLevel: 100,
    tagline: 'הזיזו נקודות עד שלא נשאר קו אדום',
    benefit: 'תפיסה מרחבית ותכנון',
    instructions: [
      'הנקודות מחוברות בקווים, וחלק מהקווים חוצים זה את זה (הם אדומים).',
      'הזיזו נקודות עד שאף קו לא חוצה קו אחר וכל הקווים ירוקים. הקווים נשארים מחוברים לנקודות שלהם.',
      'אפשר לגרור נקודה באצבע, או ללחוץ על נקודה ואז על המקום שאליו היא תעבור.',
      'יש "רמז" ו"↶ בטל". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // four dots in a ring 0-1-2-3; dot 3 stands on the wrong side, so two lines cross
      puzzle: { n: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0]], start: [{ x: 0.25, y: 0.25 }, { x: 0.75, y: 0.25 }, { x: 0.25, y: 0.75 }, { x: 0.75, y: 0.75 }],
        sol: [{ x: 0.25, y: 0.25 }, { x: 0.75, y: 0.25 }, { x: 0.25, y: 0.75 }, { x: 0.1, y: 0.5 }] },
      steps: [
        { say: 'הקווים האדומים חוצים זה את זה. המטרה: להזיז נקודות עד שאף קו לא חוצה קו אחר, וכולם ירוקים.', show: '.ut-board' },
        { say: 'לחצו על הנקודה המסומנת כדי לבחור אותה (אפשר גם לגרור אותה באצבע).', tap: '.ut-dot[data-i="3"]',
          wait: function (b) { var d = b.querySelector('.ut-dot[data-i="3"]'); return !!d && d.classList.contains('is-sel'); } },
        { say: 'עכשיו לחצו על העיגול המקווקו: הנקודה תעבור לשם, והקווים שלה יבואו איתה.', tap: '.ut-spot',
          why: 'יפה! אף קו לא חוצה קו אחר, הכול ירוק.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, crossings: crossings, bestMove: bestMove, solMove: solMove, atSol: atSol },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      if (window.innerWidth < 600 && !ctx.tutorial) sp.n = Math.min(sp.n, 20); // a phone: at most 20 dots, so fingers can tell them apart
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'התרתם ' + good + ' מתוך ' + ROUNDS + ' קשרים בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 20); // not a riddle played lately
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        root.__ut = P; // read by the automated tests
        var pos = P.start.map(function (p) { return { x: p.x, y: p.y }; });
        var done = false, hints = 0, past = [], sel = -1, tipDot = -1;
        var board = el('div', { class: 'ut-board' });
        var SVGNS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(SVGNS, 'svg');
        svg.setAttribute('class', 'ut-svg'); svg.setAttribute('aria-hidden', 'true');
        board.appendChild(svg);
        var lines = P.edges.map(function () { var l = document.createElementNS(SVGNS, 'line'); l.setAttribute('class', 'ut-ln'); svg.appendChild(l); return l; });
        var dots = pos.map(function (p, i) {
          var d = el('button', { class: 'ut-dot' + (P.n > 10 ? ' is-small' : ''), type: 'button', 'data-i': i, 'aria-label': 'נקודה ' + (i + 1) });
          board.appendChild(d);
          return d;
        });
        var spot = null;
        if (ctx.tutorial) { spot = el('div', { class: 'ut-spot', style: { left: '10%', top: '50%' } }); board.insertBefore(spot, dots[0]); }
        var countEl = el('span', { class: 'ut-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var acts = el('div', { class: 'g-actions ut-acts' }, [countEl, hintBtn, undoBtn]);
        root.appendChild(board);
        root.appendChild(acts);
        // the board takes the free height of the screen (again when it changes: the dots stand in fractions of the board)
        function fitBoard() {
          try {
            var st = getComputedStyle(root), app = document.querySelector('.app');
            // (+ room for a hint that takes two lines)
            var below = parseFloat(st.paddingBottom) + 2 + (app ? parseFloat(getComputedStyle(app).paddingBottom) : 0) + 38;
            var free = Math.floor(window.innerHeight - (acts.getBoundingClientRect().bottom + window.scrollY) - below);
            var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            board.style.height = Math.max(240, Math.min(40 * rem, board.clientHeight + free)) + 'px';
          } catch (e) { /* keep the size from the style */ }
        }
        fitBoard();
        ctx.onScreenChange(board, function () { fitBoard(); draw(); }, 'ut-board');
        ctx.setStatus('הזיזו נקודות עד שלא נשאר קו אדום');
        draw();

        // r = the radius of the dot you see (half of its button)
        function size() { return { W: board.clientWidth || 300, H: board.clientHeight || 300, r: (dots[0].offsetWidth || 40) / 4 }; }
        function draw() {
          var S = size();
          svg.setAttribute('viewBox', '0 0 ' + S.W + ' ' + S.H);
          var C = crossings(pos, P.edges, S.W, S.H, S.r);
          var tipLines = tipDot >= 0 ? P.edges.map(function (e) { return e[0] === tipDot || e[1] === tipDot; }) : [];
          P.edges.forEach(function (e, i) {
            var l = lines[i];
            l.setAttribute('x1', pos[e[0]].x * S.W); l.setAttribute('y1', pos[e[0]].y * S.H);
            l.setAttribute('x2', pos[e[1]].x * S.W); l.setAttribute('y2', pos[e[1]].y * S.H);
            l.setAttribute('class', 'ut-ln' + (C.bad[i] ? ' is-bad' : '') + (tipLines[i] ? ' is-tip' : ''));
          });
          dots.forEach(function (d, i) {
            d.style.left = (pos[i].x * 100) + '%'; d.style.top = (pos[i].y * 100) + '%';
            d.classList.toggle('is-sel', i === sel);
            d.classList.toggle('is-tip', i === tipDot);
            d.disabled = done;
          });
          var bad = C.bad.filter(Boolean).length;
          countEl.textContent = bad ? bad + ' קווים אדומים' : 'הכול ירוק ✓';
          countEl.classList.toggle('is-zero', !bad);
          undoBtn.disabled = done || !past.length;
          hintBtn.disabled = done;
          return { bad: bad, C: C };
        }
        // two dots on top of each other hide a crossing: they push apart
        function apart(i) {
          var S = size(), minD = S.r * 3.2; // the fingers' targets may touch, but not cover each other
          for (var k = 0; k < pos.length; k++) {
            if (k === i) continue;
            var dx = (pos[i].x - pos[k].x) * S.W, dy = (pos[i].y - pos[k].y) * S.H, d = Math.hypot(dx, dy);
            if (d < minD) {
              var ux = d ? dx / d : 1, uy = d ? dy / d : 0;
              pos[i].x = clampX(pos[k].x + ux * minD / S.W); pos[i].y = clampY(pos[k].y + uy * minD / S.H);
            }
          }
        }
        function clampX(x) { var S = size(), m = S.r / S.W + 0.01; return Math.max(m, Math.min(1 - m, x)); }
        function clampY(y) { var S = size(), m = S.r / S.H + 0.01; return Math.max(m, Math.min(1 - m, y)); }
        function moved() {
          tipDot = -1; clearSpot();
          var R0 = draw();
          if (!R0.bad) {
            done = true; sel = -1; draw();
            board.classList.add('ut-done');
            var ok = hints <= 2;
            if (ok) good++;
            ctx.setStatus('התרתם את הקשר!');
            ctx.sound('good');
            ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, התרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
          } else ctx.setStatus(sel >= 0 ? 'לחצו על המקום שאליו הנקודה תעבור' : 'הזיזו נקודות עד שלא נשאר קו אדום');
        }
        function pointAt(e) {
          var b = board.getBoundingClientRect();
          return { x: clampX((e.clientX - b.left) / b.width), y: clampY((e.clientY - b.top) / b.height) };
        }

        // dragging a dot, or tapping it to choose it
        var drag = null, dragEnd = 0;
        dots.forEach(function (d, i) {
          d.addEventListener('pointerdown', function (e) {
            if (done) return;
            e.preventDefault();
            drag = { i: i, x: e.clientX, y: e.clientY, moved: false, from: { x: pos[i].x, y: pos[i].y } };
            try { d.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
          });
          d.addEventListener('pointermove', function (e) {
            if (!drag || drag.i !== i) return;
            if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
            if (!drag.moved) { drag.moved = true; d.classList.add('is-drag'); sel = -1; }
            pos[i] = pointAt(e);
            draw();
          });
          function up() {
            if (!drag || drag.i !== i) return;
            var D = drag; drag = null;
            d.classList.remove('is-drag');
            if (D.moved) {
              dragEnd = Date.now();
              past.push(pos.map(function (p, k) { return k === i ? D.from : { x: p.x, y: p.y }; }));
              apart(i); ctx.sound('tap'); moved();
            }
          }
          // a tap (or Enter) chooses the dot; the click that ends a drag does not
          d.addEventListener('click', function () {
            if (done || Date.now() - dragEnd < 400) return;
            sel = sel === i ? -1 : i; ctx.sound('tap'); draw();
            ctx.setStatus(sel >= 0 ? 'לחצו על המקום שאליו הנקודה תעבור' : 'הזיזו נקודות עד שלא נשאר קו אדום');
          });
          d.addEventListener('pointerup', up);
          d.addEventListener('pointercancel', function () { if (drag && drag.i === i) { pos[i] = drag.from; drag = null; d.classList.remove('is-drag'); draw(); } });
        });
        // a tap on the board moves the chosen dot there
        board.addEventListener('click', function (e) {
          if (done || sel < 0 || e.target.closest('.ut-dot')) return;
          past.push(pos.map(function (p) { return { x: p.x, y: p.y }; }));
          var i = sel;
          pos[i] = pointAt(e); sel = -1;
          if (spot && e.target === spot) { pos[i] = { x: 0.1, y: 0.5 }; spot.remove(); spot = null; }
          if (tipSpot && e.target === tipSpot) pos[i] = { x: tipTo.x, y: tipTo.y };
          apart(i); ctx.sound('tap'); moved();
        });

        function undo() {
          if (done || !past.length) return;
          pos = past.pop(); sel = -1; tipDot = -1; clearSpot(); ctx.sound('tap'); draw();
          ctx.setStatus('הזיזו נקודות עד שלא נשאר קו אדום');
        }
        /* a hint: the dot to move (purple) and where (a dashed blue circle), with how many red lines the move takes away;
           when no one move takes any away, a dot to its place in a layout with no crossing (said so) */
        function hint() {
          if (done) return;
          hints++;
          var S = size(), avoid = pos.map(function (_, i) { return atSol(pos, P.sol, i); });
          var m = bestMove(pos, P.edges, S.W, S.H, S.r, avoid), said = false;
          if (!m) { m = solMove(pos, P.sol, P.edges, S.W, S.H, S.r); said = true; }
          if (!m) return;
          var C = crossings(pos, P.edges, S.W, S.H, S.r), before = C.bad.filter(Boolean).length;
          var onRed = P.edges.filter(function (e, i) { return C.bad[i] && (e[0] === m.i || e[1] === m.i); }).length;
          tipDot = m.i; sel = -1; showSpot(m.to); draw();
          var act = 'לחצו עליה ואז על העיגול.';
          if (said) ctx.setStatus('רמז: זה צעד קשה, אז הנה הוא: אין הזזה אחת שמורידה קו אדום. העבירו את הנקודה הסגולה לעיגול הכחול המקווקו: שם היא עומדת בסידור בלי קווים חוצים. ' + act);
          else ctx.setStatus('רמז: הנקודה הסגולה נמצאת על ' + (onRed === 1 ? 'קו אדום אחד' : onRed + ' קווים אדומים') + '. אם תעבירו אותה לעיגול הכחול המקווקו, ' +
            (m.after ? 'יהיו ' + (before - m.after === 1 ? 'קו אדום אחד' : (before - m.after) + ' קווים אדומים') + ' פחות' : 'כל הקווים יהיו ירוקים') + '. ' + act);
          setTimeout(function () { fitBoard(); draw(); }, 0);
        }
        // the hint's place: a dashed blue circle; a tap on it moves the chosen dot exactly there
        var tipSpot = null, tipTo = null;
        function showSpot(to) {
          clearSpot();
          tipTo = to;
          tipSpot = el('div', { class: 'ut-spot ut-tipspot', style: { left: (to.x * 100) + '%', top: (to.y * 100) + '%' } });
          board.insertBefore(tipSpot, dots[0]);
        }
        function clearSpot() { if (tipSpot) tipSpot.remove(); tipSpot = null; tipTo = null; }
      }

      nextRound();
      return function cleanup() {};
    }
  });
})();
