/* מסלול חלוקה — plan a short route that delivers every parcel and returns to the depot (executive, planning). */
(function () {
  'use strict';

  var ROUNDS = 5;

  // Per level (1–50): grid columns × rows (never more than 5 × 5, so cells stay big),
  // houses to deliver to, blocked cells (trees), and how many extra steps beyond the
  // shortest route still count as a good route. From level 16 the maps are picked so that
  // "always go to the nearest house" is NOT the shortest route — real planning is needed.
  var LEVELS = [
    { cols: 4, rows: 4, k: 1, walls: 1, slack: 4 }, // 1
    { cols: 4, rows: 4, k: 2, walls: 2, slack: 4 }, // 2
    { cols: 4, rows: 4, k: 2, walls: 3, slack: 3 }, // 3
    { cols: 5, rows: 4, k: 2, walls: 3, slack: 3 }, // 4
    { cols: 5, rows: 4, k: 3, walls: 3, slack: 3 }, // 5
    { cols: 5, rows: 5, k: 3, walls: 3, slack: 2 }, // 6
    { cols: 5, rows: 5, k: 3, walls: 4, slack: 2 }, // 7
    { cols: 5, rows: 5, k: 3, walls: 5, slack: 2 }, // 8
    { cols: 5, rows: 5, k: 4, walls: 4, slack: 2 }, // 9
    { cols: 5, rows: 5, k: 4, walls: 5, slack: 2 }, // 10
    { cols: 5, rows: 5, k: 4, walls: 6, slack: 1 }, // 11
    { cols: 5, rows: 5, k: 4, walls: 7, slack: 1 }, // 12
    { cols: 5, rows: 5, k: 5, walls: 5, slack: 1 }, // 13
    { cols: 5, rows: 5, k: 5, walls: 6, slack: 1 }, // 14
    { cols: 5, rows: 5, k: 5, walls: 7, slack: 1 }, // 15
    { cols: 5, rows: 5, k: 5, walls: 6, slack: 0, tricky: true }, // 16
    { cols: 5, rows: 5, k: 5, walls: 7, slack: 0, tricky: true }, // 17
    { cols: 5, rows: 5, k: 5, walls: 8, slack: 0, tricky: true }, // 18
    { cols: 5, rows: 5, k: 5, walls: 8, slack: 0, tricky: true }, // 19
    { cols: 5, rows: 5, k: 5, walls: 9, slack: 0, tricky: true }, // 20
    // 21–30: the same 5 × 5 map with more houses on one route
    { cols: 5, rows: 5, k: 6, walls: 6, slack: 1, tricky: true }, // 21
    { cols: 5, rows: 5, k: 6, walls: 7, slack: 0, tricky: true }, // 22
    { cols: 5, rows: 5, k: 6, walls: 8, slack: 0, tricky: true }, // 23
    { cols: 5, rows: 5, k: 6, walls: 9, slack: 0, tricky: true }, // 24
    { cols: 5, rows: 5, k: 6, walls: 10, slack: 0, tricky: true }, // 25
    { cols: 5, rows: 5, k: 7, walls: 7, slack: 1, tricky: true }, // 26
    { cols: 5, rows: 5, k: 7, walls: 8, slack: 0, tricky: true }, // 27
    { cols: 5, rows: 5, k: 7, walls: 9, slack: 0, tricky: true }, // 28
    { cols: 5, rows: 5, k: 7, walls: 10, slack: 0, tricky: true }, // 29
    { cols: 5, rows: 5, k: 7, walls: 11, slack: 0, tricky: true }, // 30
    // 31–50: urgent parcels. House ① must get its parcel first (and ② second); passing another house
    // before that does not count as delivering there. From 46 the shortest length is not shown.
    { cols: 5, rows: 5, k: 6, walls: 8, slack: 1, urgent: 1 },   // 31
    { cols: 5, rows: 5, k: 6, walls: 9, slack: 0, urgent: 1 },   // 32
    { cols: 5, rows: 5, k: 6, walls: 10, slack: 0, urgent: 1 },  // 33
    { cols: 5, rows: 5, k: 6, walls: 11, slack: 0, urgent: 1 },  // 34
    { cols: 5, rows: 5, k: 7, walls: 8, slack: 1, urgent: 1 },   // 35
    { cols: 5, rows: 5, k: 7, walls: 9, slack: 0, urgent: 1 },   // 36
    { cols: 5, rows: 5, k: 7, walls: 10, slack: 0, urgent: 1 },  // 37
    { cols: 5, rows: 5, k: 7, walls: 11, slack: 0, urgent: 1 },  // 38
    { cols: 5, rows: 5, k: 7, walls: 11, slack: 0, urgent: 1 },  // 39
    { cols: 5, rows: 5, k: 7, walls: 12, slack: 0, urgent: 1 },  // 40
    { cols: 5, rows: 5, k: 6, walls: 8, slack: 1, urgent: 2 },   // 41
    { cols: 5, rows: 5, k: 6, walls: 9, slack: 0, urgent: 2 },   // 42
    { cols: 5, rows: 5, k: 6, walls: 10, slack: 0, urgent: 2 },  // 43
    { cols: 5, rows: 5, k: 7, walls: 9, slack: 0, urgent: 2 },   // 44
    { cols: 5, rows: 5, k: 7, walls: 10, slack: 0, urgent: 2 },  // 45
    { cols: 5, rows: 5, k: 6, walls: 10, slack: 0, urgent: 2, hideBest: true }, // 46
    { cols: 5, rows: 5, k: 7, walls: 9, slack: 0, urgent: 2, hideBest: true },  // 47
    { cols: 5, rows: 5, k: 7, walls: 10, slack: 0, urgent: 2, hideBest: true }, // 48
    { cols: 5, rows: 5, k: 7, walls: 11, slack: 0, urgent: 2, hideBest: true }, // 49
    { cols: 5, rows: 5, k: 7, walls: 12, slack: 0, urgent: 2, hideBest: true }  // 50
  ];
  // 51–100: more stops and walls, and three urgent deliveries from 76
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ cols: 5, rows: 5, k: 8, walls: L5 <= 75 ? 12 : 13, slack: 0, urgent: L5 <= 75 ? 2 : 3, hideBest: true });

  /* ---------- map helpers (pure) ---------- */

  function neighbours(i, cols, rows) {
    var r = Math.floor(i / cols), c = i % cols, out = [];
    if (r > 0) out.push(i - cols);
    if (r < rows - 1) out.push(i + cols);
    if (c > 0) out.push(i - 1);
    if (c < cols - 1) out.push(i + 1);
    return out;
  }

  // Shortest distances (and parents for path rebuilding) from `start` over open cells.
  function bfs(start, open, cols, rows) {
    var dist = [], par = [];
    for (var i = 0; i < open.length; i++) { dist.push(-1); par.push(-1); }
    dist[start] = 0;
    var queue = [start];
    for (var h = 0; h < queue.length; h++) {
      var u = queue[h];
      neighbours(u, cols, rows).forEach(function (v) {
        if (open[v] && dist[v] < 0) { dist[v] = dist[u] + 1; par[v] = u; queue.push(v); }
      });
    }
    return { dist: dist, par: par };
  }

  function permutations(arr) {
    if (arr.length <= 1) return [arr.slice()];
    var out = [];
    arr.forEach(function (x, i) {
      var rest = arr.slice(0, i).concat(arr.slice(i + 1));
      permutations(rest).forEach(function (p) { out.push([x].concat(p)); });
    });
    return out;
  }

  // Shortest tour depot → all houses → depot. Returns { steps, order }.
  /* the same map turned or mirrored is the same riddle (user: no repeats, even in another look): the smallest version of
     the walls, the depot and the houses (the urgent ones first, in their order; the others in any order) */
  function riddleKey(map, cols, rows, urgent) {
    var u = urgent || 0, best = null;
    for (var t = 0; t < 8; t++) {
      if (t >= 4 && cols !== rows) break;
      var f = function (i) {
        var r = Math.floor(i / cols), c = i % cols, rr = t & 1 ? rows - 1 - r : r, cc = t & 2 ? cols - 1 - c : c;
        return t & 4 ? cc * cols + rr : rr * cols + cc;
      };
      var open = []; map.open.forEach(function (o, i) { open[f(i)] = o ? 1 : 0; });
      var hs = map.houses.map(f), first = hs.slice(0, u), rest = hs.slice(u).sort(function (a, b) { return a - b; });
      var s = open.join('') + '|' + f(map.depot) + '|' + first.join(',') + '|' + rest.join(',');
      if (best === null || s < best) best = s;
    }
    return cols + 'x' + rows + ':' + best;
  }

  // urgent = how many of the first houses must be visited first, in their order (houses[0], houses[1]).
  function bestTour(depot, houses, open, cols, rows, urgent) {
    var keys = [depot].concat(houses);
    var D = keys.map(function (k) { return bfs(k, open, cols, rows).dist; });
    var best = null;
    var u = urgent || 0;
    var rest = houses.map(function (_, i) { return i + 1; }).slice(u);
    var head = houses.slice(0, u).map(function (_, i) { return i + 1; });
    permutations(rest).forEach(function (tail) {
      var perm = head.concat(tail);
      var at = 0, sum = 0;
      perm.forEach(function (j) { sum += D[at][keys[j]]; at = j; });
      sum += D[at][depot];
      if (!best || sum < best.steps) best = { steps: sum, order: perm.map(function (j) { return keys[j]; }) };
    });
    return best;
  }

  // Steps when always heading to the nearest remaining house (a tempting shortcut).
  function greedyTour(depot, houses, open, cols, rows) {
    var left = houses.slice(), at = depot, sum = 0;
    while (left.length) {
      var d = bfs(at, open, cols, rows).dist;
      left.sort(function (a, b) { return d[a] - d[b]; });
      sum += d[left[0]];
      at = left.shift();
    }
    return sum + bfs(at, open, cols, rows).dist[depot];
  }

  // Cell-by-cell walk for a tour order (depot excluded at start, included at the end).
  function tourPath(depot, order, open, cols, rows) {
    var path = [], at = depot;
    order.concat([depot]).forEach(function (goal) {
      var par = bfs(goal, open, cols, rows).par; // walk from `at` toward `goal` along parents
      var u = at;
      while (u !== goal) { u = par[u]; path.push(u); }
      at = goal;
    });
    return path;
  }

  function makeMap(spec, cols, rows, rand) {
    var n = cols * rows;
    var k = Math.min(spec.k, 7);
    for (var attempt = 0; attempt < 400; attempt++) {
      var open = [];
      for (var i = 0; i < n; i++) open.push(true);
      var cells = rand.shuffle(rangeArr(n));
      var walls = Math.min(spec.walls, n - k - 3);
      cells.slice(0, walls).forEach(function (c) { open[c] = false; });
      var free = cells.slice(walls);
      var depot = free[0];
      var reach = bfs(depot, open, cols, rows).dist;
      // every open cell must be reachable from the depot
      if (!open.every(function (o, c) { return !o || reach[c] >= 0; })) continue;
      // houses: not next to the depot, and not touching each other when possible
      var pool = rand.shuffle(free.slice(1).filter(function (c) { return reach[c] >= 2; }));
      var houses = [];
      pool.forEach(function (c) {
        if (houses.length >= k) return;
        var close = houses.some(function (h) { return neighbours(h, cols, rows).indexOf(c) >= 0; });
        if (!close || attempt > 200) houses.push(c);
      });
      if (houses.length < k) continue;
      var tour = bestTour(depot, houses, open, cols, rows, spec.urgent);
      // skip maps where the route is trivially just "there and back" for multi-house levels
      if (k >= 2 && tour.steps < 2 * k + 2 && attempt < 300) continue;
      if (spec.tricky && attempt < 300 && greedyTour(depot, houses, open, cols, rows) <= tour.steps) continue;
      // urgent levels: the urgent house should not simply be the nearest one
      if (spec.urgent && attempt < 300 && bestTour(depot, houses, open, cols, rows).steps >= tour.steps) continue;
      return { open: open, depot: depot, houses: houses, tour: tour };
    }
    return null;
  }

  function rangeArr(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    return a;
  }

  var css = [
    '.dr-grid{--rows:5;gap:.4rem;max-width:min(22rem,max(calc((100svh - 18rem) * var(--cols) / var(--rows)), 82vw));}',
    '.dr-cell{position:relative;background:var(--surface);font-size:clamp(1.5rem,7vw,2.1rem);line-height:1;}',
    '.dr-cell.dr-wall{background:var(--surface-2);border-color:var(--surface-2);}',
    '.dr-cell.dr-depot{background:var(--executive-soft);border-color:var(--executive);}',
    '.dr-cell.dr-house{background:var(--sun-soft);border-color:var(--sun);}',
    '.dr-cell.dr-done{background:var(--good-soft);border-color:var(--good);}',
    '.dr-cell.dr-next{border:3px dashed var(--accent);background:var(--accent-soft);}',
    '.dr-cell.dr-house.dr-next{background:var(--sun-soft);}',
    '.dr-cell.dr-goal{border:3px solid var(--executive);}',
    '.dr-cell.dr-walked::after{content:"";position:absolute;width:22%;height:22%;border-radius:50%;',
    'background:var(--executive);opacity:.35;bottom:8%;inset-inline-start:8%;}',
    '.dr-cell.dr-path{box-shadow:inset 0 0 0 4px var(--good);}',
    '.dr-badge{position:absolute;top:2px;inset-inline-end:2px;font-size:.55em;line-height:1;}',
    '.dr-badge.dr-urgent{font-size:.75em;font-weight:900;color:var(--c-red);}',
    '.dr-bike{position:absolute;inset:0;display:grid;place-items:center;font-size:1.05em;',
    'background:var(--surface);border-radius:calc(var(--radius-sm) - 2px);box-shadow:inset 0 0 0 3px var(--executive);}',
    '.dr-actions{flex-wrap:nowrap;width:100%;max-width:22rem;}',
    '.dr-actions .btn{flex:1 1 0;min-width:0;padding-inline:.5rem;}'
  ].join('');

  BrainGames.register({
    id: 'delivery-route',
    maxLevel: 100,
    name: 'מסלול חלוקה',
    skill: 'daily',
    tagline: 'תכננו את הדרך הקצרה לחלוקת החבילות',
    benefit: 'תכנון מראש וחשיבה כמה צעדים קדימה',
    instructions: [
      'האופניים יוצאים מהסניף 🏤. כל בית עם 📦 מחכה לחבילה.',
      'לחצו על משבצת שכנה כדי לנסוע אליה. אי אפשר לעבור דרך עצים.',
      'בקרו בכל הבתים וחזרו לסניף בכמה שפחות צעדים.',
      'אפשר לחזור צעד אחורה או להתחיל מחדש בכל רגע.',
      'ברמות הגבוהות יש חבילות דחופות: לבית ① מגיעים ראשון (ואחריו לבית ②, ואז ③), ורק אחר כך לשאר הבתים.'
    ],
    css: css,
    _model: { LEVELS: LEVELS, makeMap: makeMap, bestTour: bestTour, riddleKey: riddleKey },
    tutorial: BrainGames.followTutorial('מובילים את האופניים מהמחסן לכל הבתים המסומנים, ובחזרה, בדרך הכי קצרה. לוחצים על משבצת דרך שליד האופניים. אי אפשר לעבור דרך עצים.', 'לחצו על המשבצת המסומנת, וממשיכים עם המסומנות.', 'כל המשלוחים הגיעו! טיפ: מתכננים את הסדר לפני שיוצאים לדרך.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var cols = spec.cols, rows = spec.rows;
      var slack = spec.slack;
      var rand = { shuffle: ctx.shuffle };

      var round = 0;
      var score = 0;

      function nextRound() {
        if (round >= ROUNDS) {
          ctx.finish({
            correct: score,
            total: ROUNDS,
            note: 'תכננתם מסלול קצר ב-' + score + ' מתוך ' + ROUNDS + ' מפות'
          });
          return;
        }
        round++;
        ctx.setProgress(round, ROUNDS);
        playRound();
      }

      function playRound() {
        root.innerHTML = '';
        var map = ctx.noRepeat(function () { return makeMap(spec, cols, rows, rand); }, function (m) { return riddleKey(m, cols, rows, spec.urgent); }) || // not a map played lately
          makeMap({ k: spec.k, walls: 0, slack: spec.slack, urgent: spec.urgent }, cols, rows, rand);
        var n = cols * rows;
        var open = map.open, depot = map.depot;
        var isHouse = {};
        map.houses.forEach(function (h) { isHouse[h] = true; });
        var best = map.tour.steps;
        var K = map.houses.length;
        var urg = map.houses.slice(0, spec.urgent || 0); // ① (and ②) must be delivered first, in order
        var URG_MARK = ['①', '②', '③'];

        var pos = depot;
        var trail = [depot];     // cells visited, in order
        var delivered = {};
        var accepting = true;

        var cells = rangeArr(n).map(function (i) {
          var r = Math.floor(i / cols) + 1, c = (i % cols) + 1;
          return el('button', {
            class: 'g-tile dr-cell', type: 'button',
            'data-cell': open[i] ? (i === depot ? 'depot' : (isHouse[i] ? 'house' : 'road')) : 'wall',
            'aria-label': 'שורה ' + r + ', טור ' + c,
            onclick: function () { onTap(i); }
          });
        });
        var grid = el('div', { class: 'g-grid dr-grid', style: { '--cols': cols, '--rows': rows } }, cells);
        var undoBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: undo }, 'צעד אחורה');
        var tutPath = null;
        root.__tutSay = function () { // why: the route visits the nearest house next, then home
          if (!tutPath) tutPath = [depot].concat(tourPath(depot, map.tour.order, open, cols, rows));
          for (var q = 0; q < trail.length; q++) if (trail[q] !== tutPath[q]) return 'יצאתם מהדרך הקצרה. לחצו "צעד אחורה".';
          if (trail.length >= tutPath.length) return null;
          return 'הדרך הקצרה עוברת בבתים בסדר הנכון, בלי לחזור על עקבות. האופניים נוסעים משבצת אחת בכל לחיצה: לחצו על המסומנת.';
        };
        root.__tutNext = function () { // "לימוד הכללים": the next square of the best route
          if (!tutPath) tutPath = [depot].concat(tourPath(depot, map.tour.order, open, cols, rows)); // the trail starts at the depot too
          for (var q = 0; q < trail.length; q++) if (trail[q] !== tutPath[q]) return undoBtn;
          return trail.length < tutPath.length ? cells[tutPath[trail.length]] : null;
        };
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'התחלה מחדש');
        var actions = el('div', { class: 'g-actions dr-actions' }, [undoBtn, resetBtn]);

        root.appendChild(grid);
        root.appendChild(actions);

        draw();

        function steps() { return trail.length - 1; }

        function recompute() {
          delivered = {};
          var nextUrg = 0;
          trail.forEach(function (c) {
            if (!isHouse[c] || delivered[c]) return;
            var ui = urg.indexOf(c);
            // an urgent house in its turn, or any house once all urgent ones are done
            if (ui >= 0 ? ui === nextUrg : nextUrg >= urg.length) { delivered[c] = true; if (ui >= 0) nextUrg++; }
          });
          pos = trail[trail.length - 1];
        }

        function remaining() {
          return map.houses.filter(function (h) { return !delivered[h]; }).length;
        }

        function draw() {
          var next = {};
          if (accepting) neighbours(pos, cols, rows).forEach(function (v) { if (open[v]) next[v] = true; });
          var walked = {};
          trail.forEach(function (c) { walked[c] = true; });
          cells.forEach(function (b, i) {
            b.className = 'g-tile dr-cell';
            b.innerHTML = '';
            if (!open[i]) { b.classList.add('dr-wall'); b.textContent = '🌳'; b.disabled = true; return; }
            if (i === depot) { b.classList.add('dr-depot'); b.appendChild(el('span', { 'aria-hidden': 'true' }, '🏤')); }
            else if (isHouse[i]) {
              b.classList.add(delivered[i] ? 'dr-done' : 'dr-house');
              b.appendChild(el('span', { 'aria-hidden': 'true' }, '🏠'));
              b.appendChild(el('span', { class: 'dr-badge' + (urg.indexOf(i) >= 0 && !delivered[i] ? ' dr-urgent' : ''), 'aria-hidden': 'true' },
                delivered[i] ? '✓' : urg.indexOf(i) >= 0 ? URG_MARK[urg.indexOf(i)] : '📦'));
            } else if (walked[i]) b.classList.add('dr-walked');
            if (next[i]) b.classList.add('dr-next');
            if (i === pos) b.appendChild(el('span', { class: 'dr-bike', 'aria-hidden': 'true' }, '🚲'));
            b.disabled = !next[i];
          });
          if (accepting) {
            var left = remaining();
            if (left === 0 && pos !== depot) cells[depot].classList.add('dr-goal');
            var urgLeft = urg.filter(function (h) { return !delivered[h]; }).length;
            ctx.setStatus((left === 0 ? 'חזרו לסניף · ' : urgLeft ? (urgLeft === urg.length ? 'קודם לבית ①' : 'עכשיו לבית ' + URG_MARK[urg.length - urgLeft]) + ' · ' : '') +
              'צעדים: ' + steps() + (spec.hideBest ? '' : ' · אפשר ב-' + best));
          }
          undoBtn.disabled = !accepting || trail.length <= 1;
          resetBtn.disabled = !accepting || trail.length <= 1;
        }

        function onTap(i) {
          if (!accepting || !open[i]) return;
          if (neighbours(pos, cols, rows).indexOf(i) < 0) return;
          var before = remaining();
          trail.push(i);
          recompute();
          var fresh = remaining() < before;
          ctx.sound(fresh ? 'good' : 'tap');
          if (pos === depot && remaining() === 0) { accepting = false; draw(); finishRound(); return; }
          draw();
        }

        function undo() {
          if (!accepting || trail.length <= 1) return;
          trail.pop();
          recompute();
          ctx.sound('tap');
          draw();
        }

        function reset() {
          if (!accepting) return;
          trail = [depot];
          recompute();
          draw();
        }

        function finishRound() {
          var s = steps();
          var ok = s <= best + slack;
          if (ok) score++;
          var msg;
          if (s === best) msg = 'מסלול מושלם! ' + s + ' צעדים';
          else if (ok) msg = 'יפה! ' + s + ' צעדים (אפשר ב-' + best + ')';
          else msg = 'הגעתם ב-' + s + ' צעדים. אפשר היה ב-' + best;
          if (!ok) {
            // Show one shortest route.
            tourPath(depot, map.tour.order, open, cols, rows).forEach(function (c) { cells[c].classList.add('dr-path'); });
            ctx.setStatus('המסגרת הירוקה מראה דרך קצרה');
          } else {
            ctx.setStatus(s === best ? 'מסלול מושלם!' : 'כל החבילות נמסרו!');
          }
          ctx.feedback(ok || 'fixed', ok ? (s === best ? 'מסלול מושלם!' : undefined) : 'כל הכבוד, כל החבילות נמסרו! 👏').then(function () {
            ctx.setStatus(msg);
            // the shortest: on at once; a little longer: 'אפשר ב-' long enough to read; too long: stays until a tap
            return ok ? ctx.wait(s === best ? ctx.SOLVED_MS : ctx.readMs(msg) + 1500) : ctx.next();
          }).then(nextRound);
        }
      }

      nextRound();
    }
  });
})();
