/* כמה קוביות? — count the cubes in a 3D stack, including the hidden ones underneath (perception). Untimed.
   Stacks are built so that every column's top can be seen (back columns are never lower than the
   ones in front), so the count can always be worked out: no cube floats in the air. */
(function () {
  'use strict';

  var ROUNDS = 7;

  /* Per level (1–50): grid w × d, tallest stack, gaps = some places stay empty,
     ask: count (how many cubes), box (how many are missing to fill a w × d × h box), diff (two stacks). */
  var LEVELS = [
    { w: 2, d: 2, h: 1, ask: 'count' }, { w: 2, d: 2, h: 2, ask: 'count' }, { w: 3, d: 2, h: 2, ask: 'count' },
    { w: 3, d: 3, h: 2, ask: 'count' }, { w: 3, d: 3, h: 2, ask: 'count', gaps: true }, { w: 3, d: 3, h: 3, ask: 'count' },
    { w: 4, d: 3, h: 2, ask: 'count' }, { w: 4, d: 3, h: 3, ask: 'count' }, { w: 4, d: 4, h: 2, ask: 'count' },
    { w: 4, d: 4, h: 3, ask: 'count' }, { w: 4, d: 3, h: 3, ask: 'count', gaps: true }, { w: 4, d: 4, h: 3, ask: 'count', gaps: true },
    { w: 4, d: 4, h: 4, ask: 'count' }, { w: 4, d: 4, h: 4, ask: 'count', gaps: true }, { w: 5, d: 4, h: 3, ask: 'count' },
    { w: 5, d: 4, h: 4, ask: 'count' }, { w: 5, d: 4, h: 4, ask: 'count', gaps: true }, { w: 5, d: 5, h: 3, ask: 'count' },
    { w: 5, d: 5, h: 4, ask: 'count' }, { w: 5, d: 5, h: 4, ask: 'count', gaps: true },
    { w: 3, d: 2, h: 2, ask: 'box' }, { w: 3, d: 3, h: 2, ask: 'box' }, { w: 3, d: 3, h: 3, ask: 'box' },
    { w: 4, d: 3, h: 3, ask: 'box' }, { w: 4, d: 4, h: 3, ask: 'box' },
    { w: 3, d: 3, h: 2, ask: 'diff' }, { w: 3, d: 3, h: 3, ask: 'diff' }, { w: 4, d: 3, h: 3, ask: 'diff' },
    { w: 4, d: 3, h: 3, ask: 'diff', gaps: true }, { w: 4, d: 4, h: 3, ask: 'diff' },
    // 31–50: bigger boxes with gaps, "how many can't be seen at all", and from 46 all questions mixed
    { w: 4, d: 4, h: 3, ask: 'box', gaps: true }, { w: 4, d: 4, h: 4, ask: 'box' }, { w: 5, d: 4, h: 3, ask: 'box', gaps: true },
    { w: 3, d: 3, h: 3, ask: 'hidden' }, { w: 4, d: 3, h: 3, ask: 'hidden' }, { w: 4, d: 4, h: 3, ask: 'hidden' },
    { w: 4, d: 4, h: 4, ask: 'diff', gaps: true }, { w: 5, d: 4, h: 3, ask: 'diff', gaps: true }, { w: 5, d: 4, h: 4, ask: 'diff' },
    { w: 4, d: 4, h: 4, ask: 'hidden', gaps: true }, { w: 5, d: 4, h: 4, ask: 'hidden' }, { w: 5, d: 5, h: 4, ask: 'hidden' },
    { w: 5, d: 4, h: 4, ask: 'box', gaps: true }, { w: 5, d: 5, h: 3, ask: 'box', gaps: true }, { w: 5, d: 5, h: 4, ask: 'box' },
    { w: 4, d: 4, h: 4, ask: 'mix', gaps: true }, { w: 5, d: 4, h: 4, ask: 'mix', gaps: true }, { w: 5, d: 5, h: 4, ask: 'mix' },
    { w: 5, d: 5, h: 4, ask: 'mix', gaps: true }, { w: 5, d: 5, h: 5, ask: 'mix', gaps: true }
  ];
  // 51–100: always gaps (hidden cubes), and from 76 a tower 6 high
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ w: 5, d: 5, h: L5 <= 75 ? 5 : 6, ask: 'mix', gaps: true });
  /* Boards with gaps are not tiny (user: "at level 90 suddenly I get 2-3 super easy riddles": the heights fall from
     column to column, and one 5 × 5 × 6 board in ten had 5 cubes): the buildings stay as before, only the smallest
     are left out. minCubes = the least number of cubes; minHid = the least number hidden from sight in a "how many
     are hidden" question. */
  LEVELS.forEach(function (sp, i) {
    var L = i + 1;
    if (!sp.gaps) return;
    sp.minCubes = L <= 30 ? 10 : L <= 50 ? 14 : L <= 75 ? 18 : 21;
    sp.minHid = L <= 50 ? 2 : 4;
  });

  /* heights[y][x]: x to the right, y going back. Back rows and left columns are never lower. */
  function makeStack(spec, rnd) {
    for (var attempt = 0; attempt < 600; attempt++) {
      var H = [];
      for (var y = spec.d - 1; y >= 0; y--) H[y] = [];
      for (var yy = spec.d - 1; yy >= 0; yy--) {
        for (var x = 0; x < spec.w; x++) {
          var cap = spec.h;
          if (yy < spec.d - 1) cap = Math.min(cap, H[yy + 1][x]);   // the row behind is not lower
          if (x > 0) cap = Math.min(cap, H[yy][x - 1]);             // the column to the left is not lower
          var lo = spec.gaps ? 0 : Math.min(1, cap);
          H[yy][x] = rnd.randInt(lo, cap);
        }
      }
      var total = count(H);
      if (total < 2) continue;
      if (spec.minCubes && attempt < 590 && total < spec.minCubes) continue;
      if (spec.h > 1 && !H.some(function (row) { return row.some(function (v) { return v >= 2; }); })) continue;
      return H;
    }
    return [[1]];
  }
  function count(H) { return H.reduce(function (s, row) { return s + row.reduce(function (a, b) { return a + b; }, 0); }, 0); }
  // cubes with at least one face that can be seen (top, front or right side)
  function visible(H) {
    var v = 0, d = H.length, w = H[0].length;
    for (var y = 0; y < d; y++) for (var x = 0; x < w; x++) for (var z = 0; z < H[y][x]; z++) {
      var top = z === H[y][x] - 1;
      var front = y === 0 || H[y - 1][x] <= z;
      var right = x === w - 1 || H[y][x + 1] <= z;
      if (top || front || right) v++;
    }
    return v;
  }

  /* ---------- isometric drawing ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) { var e = document.createElementNS(NS, tag); Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  var C30 = Math.cos(Math.PI / 6), S30 = 0.5;
  // x goes to the front-right (down-right on screen), y goes back (up-right), z up
  function proj(x, y, z) { return [(x + y) * C30, (x - y) * S30 - z]; }
  function drawStack(H, ghostH, numbers) {
    var d = H.length, w = H[0].length;
    var s = svgEl('svg', { class: 'cc-svg', 'aria-hidden': 'true' });
    var polys = [];
    var top = ghostH || 0;
    var maxZ = Math.max(top, H.reduce(function (m, r) { return Math.max(m, Math.max.apply(null, r)); }, 0));
    function face(pts, cls) { polys.push(svgEl('polygon', { points: pts.map(function (p) { return p[0].toFixed(3) + ',' + p[1].toFixed(3); }).join(' '), class: cls })); }
    // draw from the back (large y, small x) to the front
    var cellsOrder = [];
    for (var y = 0; y < d; y++) for (var x = 0; x < w; x++) cellsOrder.push([x, y]);
    // farther columns first: depth grows with y and shrinks with x
    cellsOrder.sort(function (a, b) { return ((b[1] - b[0]) - (a[1] - a[0])) || (a[0] - b[0]); });
    cellsOrder.forEach(function (c) {
      for (var z = 0; z < H[c[1]][c[0]]; z++) {
        var X = c[0], Y = c[1];
        // points of the cube at (X..X+1, Y..Y+1, z..z+1); seen from the front-right
        var p = function (dx, dy, dz) { return proj(X + dx, Y + dy, z + dz); };
        face([p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], 'cc-top');
        face([p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], 'cc-front');
        face([p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], 'cc-side');
      }
    });
    if (ghostH) {
      // outline of the full box to fill
      var b = function (dx, dy, dz) { return proj(dx, dy, dz); };
      var edges = [[b(0, 0, top), b(w, 0, top)], [b(w, 0, top), b(w, d, top)], [b(w, d, top), b(0, d, top)], [b(0, d, top), b(0, 0, top)],
        [b(0, 0, 0), b(0, 0, top)], [b(w, 0, 0), b(w, 0, top)], [b(w, d, 0), b(w, d, top)], [b(0, 0, 0), b(w, 0, 0)], [b(w, 0, 0), b(w, d, 0)]];
      edges.forEach(function (e) { polys.push(svgEl('line', { x1: e[0][0], y1: e[0][1], x2: e[1][0], y2: e[1][1], class: 'cc-box' })); });
    }
    polys.forEach(function (pl) { s.appendChild(pl); });
    // after a mistake: how many cubes stand in each column, written on its top
    if (numbers) {
      for (var ny = 0; ny < d; ny++) for (var nx = 0; nx < w; nx++) {
        if (!H[ny][nx]) continue;
        var c = proj(nx + 0.5, ny + 0.5, H[ny][nx]);
        s.appendChild(svgEl('circle', { cx: c[0], cy: c[1], r: 0.3, class: 'cc-numbg' }));
        var tx = svgEl('text', { x: c[0], y: c[1] + 0.02, class: 'cc-num' });
        tx.textContent = H[ny][nx];
        s.appendChild(tx);
      }
    }
    // view box around everything
    var xs = [], ys = [];
    [[0, 0], [w, 0], [0, d], [w, d]].forEach(function (q) { [0, maxZ].forEach(function (z) { var pp = proj(q[0], q[1], z); xs.push(pp[0]); ys.push(pp[1]); }); });
    var minX = Math.min.apply(null, xs) - 0.2, minY = Math.min.apply(null, ys) - 0.2;
    s.setAttribute('viewBox', minX + ' ' + minY + ' ' + (Math.max.apply(null, xs) - minX + 0.2) + ' ' + (Math.max.apply(null, ys) - minY + 0.2));
    return s;
  }

  function numberChoices(ans, lures, rnd) {
    var out = [ans];
    lures.forEach(function (v) { if (v > 0 && out.indexOf(v) === -1 && out.length < 3) out.push(v); });
    rnd.shuffle([ans - 1, ans + 1, ans - 2, ans + 2, ans + 3]).forEach(function (v) { if (v >= 0 && out.indexOf(v) === -1 && out.length < 4) out.push(v); });
    return out.sort(function (a, b) { return a - b; });
  }

  function makeRound(spec, rnd) {
    if (spec.ask === 'mix') return makeRound(Object.assign({}, spec, { ask: rnd.pick(['count', 'box', 'hidden', 'diff']) }), rnd);
    if (spec.ask === 'diff') {
      var A = makeStack(spec, rnd), B, tries = 0;
      do { B = makeStack(spec, rnd); tries++; } while ((count(B) >= count(A)) && tries < 50);
      if (count(B) > count(A)) { var t = A; A = B; B = t; }
      if (count(B) === count(A)) {
        // take one cube off B's front-right corner (the lowest spot, so no cube is left hanging)
        for (var yy = 0; yy < B.length && count(B) === count(A); yy++) {
          for (var xx = B[0].length - 1; xx >= 0; xx--) if (B[yy][xx] > 0) { B[yy][xx]--; break; }
        }
      }
      var diff = count(A) - count(B);
      return { ask: 'diff', A: A, B: B, answer: diff, options: numberChoices(diff, [visible(A) - visible(B)], rnd),
        explain: 'בבניין א יש ' + count(A) + ' קוביות ובבניין ב ' + count(B) + ', ההפרש ' + diff + '.' };
    }
    var Hs = makeStack(spec, rnd);
    var total = count(Hs);
    if (spec.ask === 'box') {
      var full = spec.w * spec.d * spec.h;
      var miss = full - total;
      if (miss <= 0) return makeRound(spec, rnd);
      return { ask: 'box', H: Hs, full: spec.h, w: spec.w, d: spec.d, answer: miss, options: numberChoices(miss, [full - visible(Hs), total], rnd),
        explain: 'תיבה מלאה: ' + spec.w + '×' + spec.d + '×' + spec.h + ' = ' + full + ' קוביות. יש ' + total + ', אז חסרות ' + miss + '.' };
    }
    if (spec.ask === 'hidden') {
      var hid = total - visible(Hs);
      if (hid < (spec.minHid || 1)) return makeRound(spec, rnd); // too few hidden: build another stack
      return { ask: 'hidden', H: Hs, answer: hid, options: numberChoices(hid, [total, visible(Hs), hid + 2], rnd),
        explain: 'יש ' + total + ' קוביות, ורואים חלק מ-' + visible(Hs) + ' מהן. ' + hid + ' מוסתרות לגמרי.' };
    }
    return { ask: 'count', H: Hs, answer: total, options: numberChoices(total, [visible(Hs)], rnd),
      explain: 'יש ' + total + ' קוביות, כולל אלה שמתחת ומאחור.' };
  }

  var css = [
    '.cc-fig{width:100%;max-width:min(20rem,max(calc(100svh - 22rem), 82vw));display:flex;justify-content:center;}',
    '.cc-fig.is-fit{max-width:36rem;}.cc-two.is-fit{max-width:36rem;}',
    '.cc-two.is-stack{grid-template-columns:1fr;gap:.2rem;}.cc-two.is-stack figure{flex-direction:row;justify-content:center;gap:.6rem;}',
    '.cc-dims{margin:0;padding:.25rem .9rem;border-radius:999px;background:var(--surface-2);border:2px dashed var(--ink-soft);font-weight:800;font-size:1.1rem;white-space:nowrap;}',
    '.cc-two{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;width:100%;max-width:26rem;}',
    '.cc-two figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:.2rem;}',
    '.cc-two figcaption{font-weight:800;font-size:1.15rem;}',
    '.cc-svg{width:100%;height:auto;max-height:var(--cc-h,calc(100svh - 24rem));display:block;}',
    '.cc-top{fill:var(--perception-soft);stroke:var(--ink);stroke-width:.03;stroke-linejoin:round;}',
    '.cc-front{fill:var(--perception);fill-opacity:.55;stroke:var(--ink);stroke-width:.03;stroke-linejoin:round;}',
    '.cc-side{fill:var(--perception);stroke:var(--ink);stroke-width:.03;stroke-linejoin:round;}',
    '.cc-numbg{fill:var(--c-blue);stroke:#fff;stroke-width:.05;}',
    '.cc-num{fill:#fff;font:900 .4px var(--font-body);text-anchor:middle;dominant-baseline:central;}',
    '.cc-box{stroke:var(--ink-soft);stroke-width:.04;stroke-dasharray:.12 .08;}',
    '.cc-choices{grid-template-columns:repeat(4,minmax(0,1fr));max-width:24rem;}',
    '.cc-choices .g-choice{font-size:1.7rem;font-variant-numeric:tabular-nums;}',
    '.cc-explain{margin:0;font-size:1.1rem;font-weight:700;text-align:center;text-wrap:balance;min-height:1.5rem;}'
  ].join('');

  BrainGames.register({
    id: 'cube-count',
    maxLevel: 100,
    name: 'כמה קוביות?',
    skill: 'perception',
    tagline: 'ספרו את הקוביות, גם את אלה שמוסתרות',
    benefit: 'תפיסה מרחבית ודמיון בשלושה ממדים',
    instructions: [
      'יופיע בניין של קוביות. כל קובייה עומדת על הרצפה או על קובייה אחרת, אין קוביות באוויר.',
      'ספרו את כל הקוביות, גם את אלה שמסתתרות מתחת ומאחור.',
      'ברמות הגבוהות שואלים כמה קוביות חסרות כדי למלא תיבה, כמה יותר יש בבניין אחד מבשני, או כמה קוביות מוסתרות לגמרי.',
      'בחרו את המספר. אין שעון.'
    ],
    css: css,
    _makeRound: makeRound,
    _levels: LEVELS,
    _count: count,
    tutorial: BrainGames.answerTutorial('סופרים כמה קוביות יש בבניין, גם קוביות שמוסתרות מאחור או מתחת.',
      'כמה קוביות? המסומנת: לחצו עליה.',
      function (a) { return 'נכון! ' + a + ' קוביות. כל קובייה למעלה עומדת על קובייה מתחתיה.'; }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var round = 0, correct = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: correct, total: ROUNDS, note: 'ספרתם נכון ' + correct + ' מתוך ' + ROUNDS + ' בניינים' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        var R = ctx.noRepeat(function () { return makeRound(spec, ctx); }); // not a riddle played lately
        root.innerHTML = '';
        var showNumbers = function () {};
        if (R.ask === 'diff') {
          ctx.setStatus('כמה קוביות יש בבניין א יותר מבבניין ב?');
          var fa = el('figure'), fb = el('figure');
          fa.appendChild(drawStack(R.A)); fa.appendChild(el('figcaption', null, 'א'));
          fb.appendChild(drawStack(R.B)); fb.appendChild(el('figcaption', null, 'ב'));
          showNumbers = function () {
            fa.replaceChild(drawStack(R.A, 0, true), fa.firstChild);
            fb.replaceChild(drawStack(R.B, 0, true), fb.firstChild);
          };
          var two = el('div', { class: 'cc-two' }, [fa, fb]);
          root.appendChild(two);
        } else {
          // the box's size is told (user: "better give the dimensions of it")
          ctx.setStatus(R.ask === 'box' ? 'כמה קוביות חסרות כדי למלא את התיבה המקווקוות?'
            : R.ask === 'hidden' ? 'כמה קוביות מוסתרות לגמרי (לא רואים מהן כלום)?' : 'כמה קוביות יש בבניין?');
          var fig = el('div', { class: 'cc-fig', role: 'img', 'aria-label': 'בניין קוביות' });
          fig.appendChild(drawStack(R.H, R.ask === 'box' ? R.full : 0));
          showNumbers = function () { fig.replaceChild(drawStack(R.H, R.ask === 'box' ? R.full : 0, true), fig.firstChild); };
          root.appendChild(fig);
          // the box's size, under the drawing (user: "better give the dimensions of it")
          if (R.ask === 'box') root.appendChild(el('p', { class: 'cc-dims' }, 'התיבה: רוחב ' + R.w + ' · עומק ' + R.d + ' · גובה ' + R.full));
        }
        var explain = el('p', { class: 'cc-explain', 'aria-live': 'polite' });
        var answered = false;
        var buttons = R.options.map(function (v) {
          return el('button', { class: 'g-choice', type: 'button', 'data-tut': ctx.tutorial && v === R.answer ? 'answer' : null, onclick: function () { choose(v, this); } }, String(v));
        });
        root.appendChild(el('div', { class: 'g-choices cc-choices' }, buttons));
        root.appendChild(explain);
        /* the drawing takes the free height (user: the picture was way too small). Room is kept for a two-line
           explanation and the continue button after a mistake. Two buildings stand one above the other when that
           makes them bigger. */
        function fitFigures() {
          var box = R.ask === 'diff' ? two : fig;
          if (!box || !box.isConnected) return;
          var svg0 = box.querySelector('svg');
          if (!svg0) return;
          var r0 = svg0.getBoundingClientRect(), h0 = r0.height, ratio = h0 / Math.max(1, r0.width);
          var st = getComputedStyle(root), app = document.querySelector('.app');
          var inner = root.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
          var below = parseFloat(st.paddingBottom) + 2 + (app ? parseFloat(getComputedStyle(app).paddingBottom) : 0) + 30;
          var free = Math.floor(window.innerHeight - (explain.getBoundingClientRect().bottom + window.scrollY) - below);
          if (free <= 0) return;
          var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, maxW = Math.min(inner, 36 * rem);
          if (R.ask !== 'diff') {
            box.classList.add('is-fit');
            box.style.setProperty('--cc-h', Math.floor(Math.min(h0 + free, maxW * ratio)) + 'px');
            return;
          }
          var cap = fa.lastChild.getBoundingClientRect().height;
          var sideW = Math.min(maxW / 2 - 8, (h0 + free) / ratio);
          var stackH = (h0 + cap + free - 4) / 2, stackW = Math.min(maxW - 2 * rem, stackH / ratio); // stacked: the letter stands beside its building
          box.classList.add('is-fit');
          if (stackW > sideW * 1.08) { box.classList.add('is-stack'); box.style.setProperty('--cc-h', Math.floor(stackW * ratio) + 'px'); }
          else box.style.setProperty('--cc-h', Math.floor(sideW * ratio) + 'px');
        }
        setTimeout(fitFigures, 0);
        // the screen changed: from the first size again, grown into the room, then what an explanation needs given back
        ctx.onScreenChange(R.ask === 'diff' ? two : fig, function () {
          [fig, two].forEach(function (b) { if (b) { b.classList.remove('is-fit', 'is-stack'); b.style.removeProperty('--cc-h'); } });
          fitFigures(); giveBack();
        }, 'cc-fig');
        function giveBack() {
          var box = R.ask === 'diff' ? two : fig, over = document.documentElement.scrollHeight - window.innerHeight;
          if (!box || over <= 0) return;
          var svg1 = box.querySelector('svg'), h1 = svg1 ? svg1.getBoundingClientRect().height : 0;
          var per = box.classList.contains('is-stack') ? over / 2 : over;
          if (h1) box.style.setProperty('--cc-h', Math.max(90, Math.floor(h1 - per - 2)) + 'px');
        }
        // after the answer the explanation may take two lines: it gets its room the same way
        var giveBackSoon = function () { setTimeout(giveBack, 0); };
        if (ctx.tutorial) { // "לימוד הכללים": the height of every column on the drawing, added up
          showNumbers();
          var hs = [];
          (R.H || []).forEach(function (row) { row.forEach(function (h) { if (h) hs.push(h); }); });
          var tb = buttons[R.options.indexOf(R.answer)];
          tb.setAttribute('data-tut-say', R.ask === 'count' || !R.ask
            ? 'סופרים לפי עמודים: על כל עמוד כתוב כמה קוביות יש בו, גם אלה שמתחת. מחברים: ⁦' + hs.join(' + ') + ' = ' + R.answer + '⁩. לכן התשובה ' + R.answer + '.'
            : R.explain + ' לכן התשובה ' + R.answer + '.');
          tb.setAttribute('data-tut-why', 'נכון! קובייה למעלה תמיד עומדת על קוביות מתחתיה, גם אם לא רואים אותן.');
        }

        function choose(v, btn) {
          if (answered) return;
          answered = true;
          var ok = v === R.answer;
          if (ok) correct++;
          buttons.forEach(function (b) { b.disabled = true; if (+b.textContent === R.answer) b.classList.add('is-correct'); });
          if (!ok) btn.classList.add('is-wrong');
          explain.textContent = ok ? R.explain : R.explain + ' המספר על כל עמודה: כמה קוביות יש בה.';
          giveBackSoon();
          if (!ok) showNumbers();
          if (!ok) ctx.setStatus('לא בדיוק. בחרתם ' + v + ', והתשובה ' + R.answer);
          // after a mistake the explanation stays until the player taps to go on
          ctx.feedback(ok, ok ? undefined : 'התשובה: ' + R.answer).then(function () {
            if (ok) return null;
            var wait = ctx.next();
            giveBack(); // the continue button takes room from the drawing, so the page stays on the screen
            return wait;
          }).then(nextRound);
        }
      }

      nextRound();
    }
  });
})();
