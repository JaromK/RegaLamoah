/* חברו צבעים — pairs of coloured, numbered dots on a board. Join every pair with a line along the squares: lines may
   not cross or touch another line's squares, and together they fill the whole board. Draw by dragging from a dot, or
   tap a dot and then the squares one after another. A line drawn over another cuts it. The board is made by laying
   random winding lines that fill it, so it always has a solution (any filling that joins all pairs is accepted).
   Spatial planning. Untimed. */
(function () {
  'use strict';

  /* n × n board, k: how many lines (fewer lines on the same board = longer, more winding lines = harder) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L > 50) return L <= 75 ? { level: L, n: 8, k: [5, 6], rounds: 1 } : { level: L, n: 9, k: [6, 7], rounds: 1 };
    if (L <= 6) return { level: L, n: 4, k: [3, 4], rounds: 3 };
    if (L <= 15) return { level: L, n: 5, k: [4, 5], rounds: 3 };
    if (L <= 28) return { level: L, n: 6, k: [5, 6], rounds: 2 };
    if (L <= 40) return { level: L, n: 7, k: [6, 7], rounds: 2 };
    return { level: L, n: 8, k: [7, 8], rounds: 1 };
  }

  function nbrs(n, i) {
    var r = Math.floor(i / n), c = i % n, out = [];
    if (r > 0) out.push(i - n); if (r < n - 1) out.push(i + n); if (c > 0) out.push(i - 1); if (c < n - 1) out.push(i + 1);
    return out;
  }
  function adj(n, a, b) { return nbrs(n, a).indexOf(b) !== -1; }

  /* random winding lines over the whole board: each starts at the empty square with the fewest empty neighbours and
     walks to the neighbour with the fewest empty neighbours (so no square is left cut off); a line too short joins
     the end of a neighbouring line */
  function build(sp, rnd) {
    var n = sp.n, N = n * n, own = [], paths = [];
    for (var i = 0; i < N; i++) own.push(-1);
    var free = function (j) { return own[j] < 0; };
    var deg = function (j) { return nbrs(n, j).filter(free).length; };
    var avg = N / ((sp.k[0] + sp.k[1]) / 2);
    for (var left = N; left > 0;) {
      var empt = []; for (i = 0; i < N; i++) if (free(i)) empt.push(i);
      var m = Math.min.apply(null, empt.map(deg));
      var start = rnd.pick(empt.filter(function (j) { return deg(j) === m; }));
      var id = paths.length, path = [start];
      own[start] = id; left--;
      var want = rnd.randInt(Math.max(3, Math.round(avg * 0.6)), Math.round(avg * 1.5));
      while (path.length < want) {
        var end = path[path.length - 1];
        var cand = nbrs(n, end).filter(free).filter(function (j) {
          // do not run beside the line's own earlier squares (keeps lines from folding onto themselves)
          return nbrs(n, j).every(function (x) { return x === end || own[x] !== id; });
        });
        if (!cand.length) break;
        var md = Math.min.apply(null, cand.map(deg));
        var nx = rnd.pick(cand.filter(function (j) { return deg(j) === md; }));
        own[nx] = id; path.push(nx); left--;
      }
      if (path.length < 3) {
        // join a neighbouring line's end
        var joined = false;
        for (var e = 0; e < 2 && !joined; e++) {
          var tipC = e ? path[path.length - 1] : path[0];
          for (var q = 0; q < paths.length && !joined; q++) {
            var P = paths[q];
            if (adj(n, P[P.length - 1], tipC)) { var add = e ? path.slice().reverse() : path; add.forEach(function (x) { own[x] = q; P.push(x); }); joined = true; }
            else if (adj(n, P[0], tipC)) { var add2 = e ? path : path.slice().reverse(); add2.slice().reverse().forEach(function (x) { own[x] = q; P.unshift(x); }); joined = true; }
          }
        }
        if (!joined) return null;
      } else paths.push(path);
    }
    if (paths.length < sp.k[0] || paths.length > sp.k[1]) return null;
    // a line whose two ends touch could be joined straight, leaving squares: not a fair board
    if (paths.some(function (P) { return P.length < 3 || adj(n, P[0], P[P.length - 1]); })) return null;
    return { n: n, sol: rnd.shuffle(paths) };
  }
  /* the board shows only the pairs of dots: the same pairs in other colours, turned or mirrored, are the same riddle
     (user: no repeats, even in another look). The key: the smallest of the turned / mirrored lists of pairs */
  function riddleKey(P) {
    var n = P.n, best = null;
    for (var t = 0; t < 8; t++) {
      var f = function (i) {
        var r = Math.floor(i / n), c = i % n, rr = t & 1 ? n - 1 - r : r, cc = t & 2 ? n - 1 - c : c;
        return t & 4 ? cc * n + rr : rr * n + cc;
      };
      var s = P.sol.map(function (p) { var a = f(p[0]), b = f(p[p.length - 1]); return a < b ? a + '-' + b : b + '-' + a; }).sort().join(',');
      if (best === null || s < best) best = s;
    }
    return n + ':' + best;
  }

  function makePuzzle(sp, rnd) {
    for (var t = 0; t < 4000; t++) { var P = build(sp, rnd); if (P) return P; }
    return null;
  }

  // strong colours, each with its number on the dot (players who do not tell colours apart go by the numbers)
  var COLS = ['#d7261e', '#1a5fd6', '#13893a', '#e0a800', '#8a2fd0', '#e8710a', '#0f8a9d', '#c2185b', '#6d4c41'];
  var SOFT = ['#fbe0de', '#dde8fb', '#d9f1e0', '#fdf1c7', '#eedff9', '#fde3cc', '#d3eff2', '#f8d7e6', '#ecdfd6'];
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, at) { var e = document.createElementNS(SVGNS, tag); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }

  var css = [
    '.cp-wrap{--cell:3.4rem;position:relative;flex:none;direction:ltr;touch-action:none;-webkit-user-select:none;user-select:none;}',
    '.cp-grid{display:grid;grid-template-columns:repeat(var(--n),var(--cell));padding:4px;background:#2b2a27;border-radius:12px;gap:0;}',
    '.cp-cell{width:var(--cell);height:var(--cell);padding:0;margin:0;border:1px solid #4a4843;background:#fbf8f2;cursor:pointer;font:inherit;}',
    '.cp-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;}',
    '.cp-svg{position:absolute;left:4px;top:4px;width:calc(var(--n) * var(--cell));height:calc(var(--n) * var(--cell));pointer-events:none;overflow:visible;}',
    '.cp-svg text{font-family:var(--font-display);font-weight:900;fill:#fff;}',
    '.cp-tip{fill:none;stroke:var(--c-purple);stroke-width:.1;}',
    '.cp-count{flex:none;align-self:center;padding:.3rem .6rem;border-radius:999px;background:var(--c-blue-soft);font-weight:800;font-size:1rem;white-space:nowrap;}',
    '.cp-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.cp-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'color-paths',
    name: 'חברו צבעים',
    skill: 'perception',
    isNew: true,
    maxLevel: 100,
    tagline: 'חברו כל שתי נקודות באותו צבע בקו, כך שהקווים ימלאו את כל הלוח',
    benefit: 'תפיסה מרחבית, תכנון ומבט על התמונה כולה',
    instructions: [
      'על הלוח זוגות של נקודות צבעוניות עם מספר. חברו כל זוג (1 עם 1, 2 עם 2…) בקו שעובר במשבצות.',
      'הקווים לא חוצים זה את זה, ובסוף כל משבצות הלוח מלאות.',
      'לציור: גררו באצבע מנקודה, או לחצו על נקודה ואחר כך על המשבצות אחת אחרי השנייה. לחיצה על קו מקצרת אותו עד שם.',
      'קו שמצויר דרך קו אחר חותך אותו. יש "רמז", "↶ בטלו" ו"נקו". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // 4 × 4: 1 along the top row; 3 a short hook in the middle; 2 the long way round the bottom
      puzzle: { n: 4, sol: [[0, 1, 2, 3], [4, 8, 12, 13, 14, 15, 11], [10, 9, 5, 6, 7]] },
      steps: [
        { say: 'מחברים כל זוג נקודות עם אותו מספר בקו. הקווים לא חוצים זה את זה, ובסוף כל הלוח מלא.', show: '.cp-wrap' },
        { say: 'קו 1: לחצו על המשבצת המסומנת, ואחר כך על כל משבצת שמסומנת אחריה, עד ה-1 השני. (אפשר גם לגרור באצבע.)',
          tap: function (b) { return b.__cpNext && b.__cpNext(0); },
          wait: function (b) { return b.__cpDone && b.__cpDone(0); },
          why: 'יפה! קו 1 מחובר.' },
        { say: 'קו 3: הוא לא יכול ללכת ישר, כי אז יישארו משבצות ריקות שאף קו לא מגיע אליהן. עקבו אחרי הסימון.',
          tap: function (b) { return b.__cpNext && b.__cpNext(2); },
          wait: function (b) { return b.__cpDone && b.__cpDone(2); },
          why: 'נכון! הקו מתעקם ומשאיר מקום בדיוק לקו 2.' },
        { say: 'ואחרון: קו 2, מסביב לכל השאר.',
          tap: function (b) { return b.__cpNext && b.__cpNext(1); },
          wait: function (b) { return b.__cpDone && b.__cpDone(1); },
          why: 'כל הכבוד! כל הזוגות מחוברים וכל הלוח מלא. בלוחות הבאים תחליטו לבד איפה עובר כל קו.' }
      ]
    },
    _model: { spec: spec, build: build, makePuzzle: makePuzzle, riddleKey: riddleKey },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' לוחות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, riddleKey)); // not a board played lately
      }

      var START = 'גררו מנקודה לנקודה עם אותו מספר, או לחצו על נקודה ואז על המשבצות בדרך';
      function play(P) {
        root.innerHTML = '';
        root.__cp = P; // read by the automated tests
        var n = P.n, N = n * n, K = P.sol.length;
        var dotOf = {}; // square → line number
        P.sol.forEach(function (s, k) { dotOf[s[0]] = k; dotOf[s[s.length - 1]] = k; });
        var lines = P.sol.map(function () { return []; }), active = -1, past = [], done = false, hints = 0, tip = -1;
        var cells = [];
        for (var i = 0; i < N; i++) cells.push(el('button', { class: 'cp-cell', type: 'button', 'data-i': i, 'aria-label': dotOf[i] !== undefined ? 'נקודה ' + (dotOf[i] + 1) : 'משבצת' }));
        var grid = el('div', { class: 'cp-grid', style: { '--n': n } }, cells);
        var svg = svgEl('svg', { class: 'cp-svg', viewBox: '0 0 ' + n + ' ' + n, 'aria-hidden': 'true' });
        var wrap = el('div', { class: 'cp-wrap', style: { '--n': n } }, [grid, svg]);
        var countEl = el('span', { class: 'cp-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטלו');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקו');
        var acts = el('div', { class: 'g-actions cp-acts' }, [countEl, hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [acts]));
        ctx.setStatus(START);
        draw();
        setTimeout(function () { ctx.fitSize(wrap, '--cell', 'min(calc((100vw - 1.8rem - 8px) / ' + n + '), ' + (n <= 5 ? 6.5 : 5.6) + 'rem)', 30); }, 0);

        function ownerOf(i) { for (var k = 0; k < K; k++) if (lines[k].indexOf(i) !== -1) return k; return -1; }
        function complete(k) { var L = lines[k]; return L.length >= 2 && dotOf[L[0]] === k && dotOf[L[L.length - 1]] === k && L[0] !== L[L.length - 1]; }
        function center(i) { return [(i % n) + 0.5, Math.floor(i / n) + 0.5]; }
        function draw() {
          svg.innerHTML = '';
          var filled = 0, joined = 0;
          cells.forEach(function (b, i) { var k = ownerOf(i); b.style.background = k >= 0 ? SOFT[k % SOFT.length] : ''; if (k >= 0 || dotOf[i] !== undefined) filled++; b.disabled = done; });
          lines.forEach(function (L, k) {
            if (complete(k)) joined++;
            if (L.length < 2) return;
            svg.appendChild(svgEl('polyline', { points: L.map(function (i) { return center(i).join(','); }).join(' '), fill: 'none', stroke: COLS[k % COLS.length],
              'stroke-width': 0.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
          });
          Object.keys(dotOf).forEach(function (s) {
            var k = dotOf[s], c = center(Number(s));
            svg.appendChild(svgEl('circle', { cx: c[0], cy: c[1], r: 0.36, fill: COLS[k % COLS.length], stroke: k === active ? '#1b1b1b' : 'none', 'stroke-width': 0.06 }));
            var t = svgEl('text', { x: c[0], y: c[1] + 0.15, 'text-anchor': 'middle', 'font-size': 0.42 }); t.textContent = String(k + 1);
            svg.appendChild(t);
          });
          if (tip >= 0) { var tc = center(tip); svg.appendChild(svgEl('rect', { class: 'cp-tip', x: tc[0] - 0.45, y: tc[1] - 0.45, width: 0.9, height: 0.9, rx: 0.15 })); }
          countEl.textContent = 'מחוברים ' + joined + '/' + K;
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !lines.some(function (L) { return L.length; });
          hintBtn.disabled = done;
          return { filled: filled, joined: joined };
        }
        function snap() { past.push(lines.map(function (L) { return L.slice(); })); if (past.length > 300) past.shift(); }
        // a line takes square i: other lines lose it and everything after it
        function cutOthers(k, i) {
          var j = ownerOf(i);
          if (j >= 0 && j !== k) { var at = lines[j].indexOf(i); lines[j] = lines[j].slice(0, at); }
        }
        /* a touch on square i. first = the start of a drag or a tap; otherwise the finger moved onto i */
        function touch(i, first) {
          if (done) return;
          tip = -1;
          var own = ownerOf(i);
          if (first) {
            // the line's own other dot, right beside its end: the tap closes the line
            var A = active >= 0 ? lines[active] : null;
            if (dotOf[i] === active && A && A.length && i !== A[0] && !complete(active) && adj(n, A[A.length - 1], i)) { snap(); grow(i); changed(); return; }
            if (dotOf[i] !== undefined) { snap(); active = dotOf[i]; lines[active] = [i]; changed(); return; }
            if (own >= 0) { snap(); active = own; lines[own] = lines[own].slice(0, lines[own].indexOf(i) + 1); changed(); return; }
            if (active >= 0 && lines[active].length && !complete(active) && adj(n, lines[active][lines[active].length - 1], i)) { snap(); grow(i); changed(); return; }
            ctx.setStatus(active >= 0 && lines[active].length ? 'אפשר להמשיך רק למשבצת שצמודה לסוף הקו' : 'מתחילים מנקודה: לחצו על נקודה צבעונית');
            return;
          }
          if (active < 0) return;
          var L = lines[active];
          if (!L.length) return;
          if (L.length >= 2 && i === L[L.length - 2]) { L.pop(); changed(); return; } // back over its own square
          if (L.indexOf(i) !== -1) { lines[active] = L.slice(0, L.indexOf(i) + 1); changed(); return; }
          if (complete(active) || !adj(n, L[L.length - 1], i)) return;
          grow(i); changed();
        }
        function grow(i) {
          var k = active;
          if (dotOf[i] !== undefined && dotOf[i] !== k) { ctx.setStatus('זו הנקודה של ' + (dotOf[i] + 1) + '. קו לא עובר דרך נקודה של מספר אחר'); return; }
          if (dotOf[i] === k && i === lines[k][0]) return;
          cutOthers(k, i);
          lines[k].push(i);
          ctx.sound('tap');
        }
        function changed() {
          var s = draw();
          if (s.joined === K && s.filled === N) { solved(); return; }
          if (s.joined === K) ctx.setStatus('כל הזוגות מחוברים, אבל נשארו משבצות ריקות. כל הלוח צריך להתמלא: אילו קווים יכולים לעבור שם?');
          else if (active >= 0 && complete(active)) ctx.setStatus('קו ' + (active + 1) + ' מחובר');
          else ctx.setStatus(START);
        }
        function undo() { if (done || !past.length) return; lines = past.pop(); tip = -1; ctx.sound('tap'); draw(); ctx.setStatus(START); }
        function clearAll() { if (done) return; snap(); lines = lines.map(function () { return []; }); active = -1; tip = -1; ctx.sound('tap'); draw(); ctx.setStatus('הלוח נוקה (אפשר "בטלו")'); }
        function solved() {
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('כל הזוגות מחוברים והלוח מלא!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }

        // the next square of line k along the solution (the guided round taps them one by one)
        function solNext(k) {
          var S = P.sol[k], L = lines[k];
          if (complete(k)) return -1;
          if (!L.length) return S[0];
          var dir = L[0] === S[0] ? S : L[0] === S[S.length - 1] ? S.slice().reverse() : null;
          if (!dir) return S[0];
          for (var x = 0; x < L.length; x++) if (L[x] !== dir[x]) return dir[x - 1] !== undefined ? dir[x - 1] : dir[0];
          return dir[L.length];
        }
        root.__cpNext = function (k) { var s = solNext(k); return s >= 0 ? cells[s] : null; };
        root.__cpDone = function (k) { return complete(k); };

        /* a hint: a line forced to go one way (its end has one free square), else the next square of a line on the
           way we know; a line that left that way is pointed at first */
        function hint() {
          if (done) return;
          hints++;
          var k;
          for (k = 0; k < K; k++) {
            var L = lines[k], S = P.sol[k];
            if (L.length > 1 && !complete(k)) {
              var dir = L[0] === S[0] ? S : L[0] === S[S.length - 1] ? S.slice().reverse() : null;
              if (!dir || L.some(function (x, j) { return dir[j] !== x; })) {
                tip = L[L.length - 1]; active = k; draw();
                ctx.setStatus('רמז: קו ' + (k + 1) + ' הולך בדרך אחרת מהפתרון שאנחנו מכירים. אם נתקעתם, קצרו אותו (לחצו עליו קרוב לנקודה) ונסו דרך אחרת');
                return;
              }
            }
          }
          // a dot (or a line's end) with only one way to go
          for (k = 0; k < K; k++) {
            if (complete(k)) continue;
            var ends = lines[k].length ? [lines[k][lines[k].length - 1]] : [P.sol[k][0], P.sol[k][P.sol[k].length - 1]];
            for (var e = 0; e < ends.length; e++) {
              var opts = nbrs(n, ends[e]).filter(function (j) { return ownerOf(j) < 0 && (dotOf[j] === undefined || dotOf[j] === k); });
              if (opts.length === 1) {
                tip = opts[0]; draw();
                ctx.setStatus('רמז: לקו ' + (k + 1) + ' יש רק דרך אחת להמשיך ' + (lines[k].length ? 'מהסוף שלו' : 'מהנקודה שלו') + ': למשבצת המסומנת. משם המשיכו לבד');
                return;
              }
            }
          }
          for (k = 0; k < K; k++) {
            var s = solNext(k);
            if (s >= 0 && lines[k].length) { tip = s; draw(); ctx.setStatus('רמז: קו ' + (k + 1) + ' ממשיך למשבצת המסומנת'); return; }
          }
          for (k = 0; k < K; k++) if (!complete(k)) { tip = P.sol[k][1]; draw(); ctx.setStatus('רמז: התחילו את קו ' + (k + 1) + ': מהנקודה שלו הוא ממשיך למשבצת המסומנת'); return; }
        }

        // drawing with a finger or a mouse
        var drag = false, downAt = 0;
        function cellAt(x, y) { var e = document.elementFromPoint(x, y); e = e && e.closest ? e.closest('.cp-cell') : null; return e && grid.contains(e) ? Number(e.getAttribute('data-i')) : -1; }
        wrap.addEventListener('pointerdown', function (e) {
          var i = cellAt(e.clientX, e.clientY);
          if (i < 0) return;
          e.preventDefault();
          drag = true; downAt = Date.now(); last = i;
          touch(i, true);
        });
        var last = -1;
        wrap.addEventListener('pointermove', function (e) {
          if (!drag) return;
          var i = cellAt(e.clientX, e.clientY);
          if (i < 0 || i === last) return;
          last = i; touch(i, false);
        });
        function up() { drag = false; }
        wrap.addEventListener('pointerup', up);
        wrap.addEventListener('pointercancel', up);
        wrap.addEventListener('pointerleave', up);
        // a click that did not come with a pointer press (the keyboard, the guided round) is a tap
        cells.forEach(function (b, i) { b.addEventListener('click', function () { if (Date.now() - downAt < 600) return; touch(i, true); }); });
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
