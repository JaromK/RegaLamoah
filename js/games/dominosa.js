/* דומינו נסתר (Dominosa) — a full set of dominoes (every pair of numbers from 0 to n once: 0|0, 0|1 … n|n) was laid on
   a board, and only the numbers are left. Find where every domino lies: tap a square and then the square beside it.
   Every board has one answer (full search). The list under the board shows which pairs are placed. A hint teaches
   the next step (a pair with one place left, a square with one partner left, or 'what if'). Logic. Untimed. */
(function () {
  'use strict';

  /* n: the highest number (the set has (n+1)(n+2)/2 dominoes on an (n+1) × (n+2) board); deep: boards that need a
     'what if' are preferred */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L <= 10) return { n: 2, rounds: 3 };
    if (L <= 30) return { n: 3, rounds: 2 };
    if (L <= 55) return { n: 4, rounds: 2 };
    if (L <= 80) return { n: 5, rounds: 1, deep: L > 68 };
    return { n: 6, rounds: 1, deep: true };
  }

  function pid(a, b) { return a <= b ? a * 10 + b : b * 10 + a; }
  function nbs(R, C, i) {
    var r = Math.floor(i / C), c = i % C, out = [];
    if (c < C - 1) out.push(i + 1); if (r < R - 1) out.push(i + C); if (c > 0) out.push(i - 1); if (r > 0) out.push(i - C);
    return out;
  }

  // a random way to cover the board with dominoes: the square with the fewest free neighbours first
  function tiling(R, C, rnd) {
    var N = R * C;
    for (var t = 0; t < 200; t++) {
      var mate = []; for (var i = 0; i < N; i++) mate.push(-1);
      var ok = true;
      for (var k = 0; k < N / 2 && ok; k++) {
        var best = -1, bestFree = 9, ties = [];
        for (i = 0; i < N; i++) if (mate[i] < 0) {
          var f = nbs(R, C, i).filter(function (j) { return mate[j] < 0; }).length;
          if (f < bestFree) { bestFree = f; ties = [i]; } else if (f === bestFree) ties.push(i);
        }
        if (!bestFree) { ok = false; break; }
        best = rnd.pick(ties);
        var opts = nbs(R, C, best).filter(function (j) { return mate[j] < 0; });
        var j = rnd.pick(opts);
        mate[best] = j; mate[j] = best;
      }
      if (ok) return mate;
    }
    return null;
  }

  /* the ways to lay the set on the board (up to limit); fixed: { cell: mate } already laid. Each answer: mate array */
  function solve(P, limit, fixed) {
    var R = P.R, C = P.C, N = R * C, g = P.g;
    var mate = []; for (var i = 0; i < N; i++) mate.push(-1);
    var used = {}, found = [];
    if (fixed) for (var k in fixed) { var a = Number(k), b = fixed[k]; mate[a] = b; mate[b] = a; used[pid(g[a], g[b])] = 1; }
    var NB = []; for (i = 0; i < N; i++) NB.push(nbs(R, C, i));
    (function go() {
      if (found.length >= limit) return;
      // the square with the fewest ways to be covered
      var pick = -1, pickOpts = null;
      for (var i = 0; i < N; i++) {
        if (mate[i] >= 0) continue;
        var opts = NB[i].filter(function (j) { return mate[j] < 0 && !used[pid(g[i], g[j])]; });
        if (!opts.length) return;
        if (!pickOpts || opts.length < pickOpts.length) { pick = i; pickOpts = opts; if (opts.length === 1) break; }
      }
      if (pick < 0) { found.push(mate.slice()); return; }
      for (var o = 0; o < pickOpts.length && found.length < limit; o++) {
        var j = pickOpts[o], p = pid(g[pick], g[j]);
        mate[pick] = j; mate[j] = pick; used[p] = 1;
        go();
        mate[pick] = -1; mate[j] = -1; used[p] = 0;
      }
    })();
    return found;
  }

  /* the two plain rules, again and again: a pair with one place left goes there; a square with one partner left
     joins it. K: mate array (-1 open), changed in place. Returns { bad: { kind: 'cell'|'pair', at } } or { steps } */
  function deduce(P, K, maxN, ban) { // ban: { 'i,j': 1 } places ruled out (i < j)
    var R = P.R, C = P.C, N = R * C, g = P.g, steps = 0;
    for (;;) {
      var used = {};
      for (var i = 0; i < N; i++) if (K[i] > i) used[pid(g[i], g[K[i]])] = 1;
      var places = {}, moved = false;
      for (i = 0; i < N && !moved; i++) {
        if (K[i] >= 0) continue;
        var opts = nbs(R, C, i).filter(function (j) { return K[j] < 0 && !used[pid(g[i], g[j])] && !(ban && ban[Math.min(i, j) + ',' + Math.max(i, j)]); });
        if (!opts.length) return { bad: { kind: 'cell', at: i }, steps: steps };
        if (opts.length === 1) { K[i] = opts[0]; K[opts[0]] = i; moved = true; steps++; break; }
        opts.forEach(function (j) { if (j > i) { var p = pid(g[i], g[j]); (places[p] = places[p] || []).push([i, j]); } });
      }
      if (moved) continue;
      for (var a = 0; a <= maxN && !moved; a++) for (var b = a; b <= maxN && !moved; b++) {
        var p = pid(a, b);
        if (used[p]) continue;
        var pl = places[p] || [];
        if (!pl.length) return { bad: { kind: 'pair', at: [a, b] }, steps: steps };
        if (pl.length === 1) { K[pl[0][0]] = pl[0][1]; K[pl[0][1]] = pl[0][0]; moved = true; steps++; }
      }
      if (!moved) return { steps: steps };
    }
  }

  function makePuzzle(sp, rnd) {
    var n = sp.n, R = n + 1, C = n + 2, N = R * C, best = null;
    var pairs = []; for (var a = 0; a <= n; a++) for (var b = a; b <= n; b++) pairs.push([a, b]);
    for (var attempt = 0; attempt < 400; attempt++) {
      var mate = tiling(R, C, rnd);
      if (!mate) continue;
      var g = []; for (var i = 0; i < N; i++) g.push(-1);
      var ps = rnd.shuffle(pairs.slice()), k = 0;
      for (i = 0; i < N; i++) if (mate[i] > i) {
        var pr = ps[k++], flip = rnd.randInt(0, 1);
        g[i] = pr[flip]; g[mate[i]] = pr[1 - flip];
      }
      var P = { n: n, R: R, C: C, g: g, mate: mate };
      if (solve(P, 2).length !== 1) continue;
      var K = mate.map(function () { return -1; });
      var plain = deduce(P, K, n).bad === undefined && K.every(function (x) { return x >= 0; });
      // up to the deep levels the two plain rules solve it; deep levels keep looking for one that needs a 'what if'
      if (!sp.deep) { if (plain) return P; continue; }
      if (!plain) return P;
      if (!best) best = P;
      if (attempt > 120) return best;
    }
    return best;
  }

  var css = [
    '.dm-grid{--cell:3.4rem;position:relative;display:grid;grid-template-columns:repeat(var(--c),var(--cell));grid-auto-rows:var(--cell);gap:var(--gap,6px);direction:ltr;flex:none;}',
    '.dm-cell{position:relative;z-index:1;width:var(--cell);height:var(--cell);padding:0;margin:0;border-radius:10px;border:2px solid var(--line);',
    'background:var(--surface);cursor:pointer;display:grid;place-items:center;font-family:var(--font-display);font-weight:900;',
    'font-size:calc(var(--cell) * .55);line-height:1;color:var(--ink);}',
    '.dm-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;}',
    '.dm-cell.is-in{background:transparent;border-color:transparent;}',
    '.dm-cell.is-sel{box-shadow:0 0 0 4px var(--c-yellow);background:var(--c-yellow-soft);}',
    '.dm-cell.is-near{background:var(--c-yellow-soft);}',
    /* a domino: one tile over its two squares, a line between the halves */
    '.dm-grid{touch-action:none;}',
    '.dm-tile{position:relative;z-index:0;margin:-2px;border-radius:12px;background:#f4e3c3;border:3px solid #6d4c41;pointer-events:none;}',
    '.dm-tile::after{content:"";position:absolute;background:#6d4c41;}',
    '.dm-tile.is-h::after{top:12%;bottom:12%;left:calc(50% - 1.5px);width:3px;}',
    '.dm-tile.is-v::after{left:12%;right:12%;top:calc(50% - 1.5px);height:3px;}',
    '.dm-tile.is-twice{background:var(--c-red-soft);border-color:var(--c-red);}.dm-tile.is-twice::after{background:var(--c-red);}',
    '.dm-tile.is-tip{border-color:var(--c-purple);box-shadow:0 0 0 3px var(--c-purple);}',
    '.dm-tile.is-wrong{border-color:var(--c-red);box-shadow:0 0 0 3px var(--c-red);}',
    '.dm-tile.is-ghost{z-index:2;background:transparent;border:4px dashed var(--c-purple);}.dm-tile.is-ghost::after{content:none;}',
    /* a place a 'what if' ruled out: red dashes and a ✕ */
    '.dm-tile.is-ghost.is-no{border-color:var(--c-red);}',
    '.dm-tile.is-ghost.is-no::after{content:"";position:absolute;left:50%;top:50%;width:1.05rem;height:1.05rem;transform:translate(-50%,-50%);border-radius:50%;z-index:2;',
    'background:linear-gradient(45deg,transparent 42%,var(--c-red) 42% 58%,transparent 58%) center/72% 72% no-repeat,linear-gradient(-45deg,transparent 42%,var(--c-red) 42% 58%,transparent 58%) center/72% 72% no-repeat,#fff;box-shadow:0 0 0 2px var(--c-red);}',
    '.dm-cell.is-why{box-shadow:0 0 0 4px var(--c-blue);}',
    '.dm-grid.is-solved .dm-tile{background:var(--c-green-soft);border-color:var(--c-green);}.dm-grid.is-solved .dm-tile::after{background:var(--c-green);}',
    '.dm-set{display:flex;flex-wrap:wrap;justify-content:center;gap:.2rem;max-width:27rem;direction:ltr;}',
    '.dm-pair{min-width:2.3rem;padding:.05rem .25rem;border-radius:7px;border:2px solid var(--line);background:var(--surface);font-weight:800;font-size:.95rem;text-align:center;line-height:1.15;}',
    /* a phone: the 28 pairs of the biggest set in 3 short rows */
    '@media (max-width:600px){.dm-set.is-big{gap:.15rem;}.dm-set.is-big .dm-pair{min-width:0;flex:0 0 calc(10% - .15rem);padding:0;font-size:.85rem;line-height:1.2;border-width:1.5px;}}',
    '.dm-pair.is-done{background:var(--c-green-soft);border-color:var(--c-green);color:var(--c-green);}',
    '.dm-pair.is-twice{background:var(--c-red-soft);border-color:var(--c-red);color:var(--c-red);}',
    '.dm-pair.is-why{box-shadow:0 0 0 3px var(--c-blue);}',
    '.dm-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.dm-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'dominosa',
    name: 'דומינו נסתר',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'מצאו איפה מונח כל אבן דומינו, לפי המספרים',
    benefit: 'הסקת מסקנות, סריקה וזיכרון עבודה',
    instructions: [
      'על הלוח הונחה ערכה שלמה של אבני דומינו, וכל זוג מספרים מופיע בה פעם אחת בדיוק (0|0, 0|1, 0|2…). נשארו רק המספרים.',
      'מצאו איפה מונחת כל אבן: לחצו על משבצת ואז על המשבצת שלידה (מימין, משמאל, מעל או מתחת).',
      'הרשימה מתחת ללוח מראה אילו זוגות כבר הונחו (ירוק). זוג שהונח פעמיים נצבע אדום. לחיצה על אבן מרימה אותה.',
      'יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      //  0 0 1      the set 0|0, 0|1, 1|1; 1|1 (bottom left) is laid already
      //  1 1 0
      puzzle: { n: 1, R: 2, C: 3, g: [0, 0, 1, 1, 1, 0], mate: [1, 0, 5, 4, 3, 2], start: [-1, -1, -1, 4, 3, -1] },
      steps: [
        { say: 'על הלוח מונחת ערכה של 3 אבני דומינו: 0|0, 0|1 ו-1|1 (הרשימה). כל זוג מופיע פעם אחת. אבן 1|1 כבר במקום. מצאו את השתיים האחרות.', show: '.dm-grid' },
        { say: 'אבן 0|0: יש רק מקום אחד שבו 0 נמצא ליד 0. לחצו על ה-0 המסומן…',
          tap: function (b) { return b.querySelectorAll('.dm-cell')[0]; },
          wait: function (b) { return b.querySelectorAll('.dm-cell')[0].classList.contains('is-sel'); } },
        { say: '…ועכשיו על ה-0 שלידו.',
          tap: function (b) { return b.querySelectorAll('.dm-cell')[1]; },
          wait: function (b) { return b.__dm && b.__dm.S.mate[0] === 1; },
          why: 'יפה! אבן 0|0 במקום, והיא ירוקה ברשימה.' },
        { say: 'ל-1 המסומן נשאר רק שכן פנוי אחד: ה-0 שמתחתיו. זו אבן 0|1. לחצו על ה-1…',
          tap: function (b) { return b.querySelectorAll('.dm-cell')[2]; },
          wait: function (b) { return b.querySelectorAll('.dm-cell')[2].classList.contains('is-sel'); } },
        { say: '…ועל ה-0 שמתחתיו.',
          tap: function (b) { return b.querySelectorAll('.dm-cell')[5]; },
          why: 'כל הכבוד! כל האבנים במקום. כך פותרים: מחפשים זוג שיש לו רק מקום אחד, או משבצת שיש לה רק שכן אחד שמתאים.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, deduce: deduce, tiling: tiling, pid: pid },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' לוחות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        if (ctx.tutorial) { play(JSON.parse(JSON.stringify(ctx.tutorial.puzzle))); return; } // the guided round's own board
        root.innerHTML = ''; ctx.setStatus('מניחים את הדומינו…');
        setTimeout(function () { play(ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 10)); }, 40); // not a board played lately
      }

      var START = 'לחצו על משבצת ואז על המשבצת שלידה כדי להניח אבן';
      function play(P) {
        if (!ctx.isActive()) return;
        root.innerHTML = '';
        var R = P.R, C = P.C, N = R * C, g = P.g, n = P.n;
        var S = { mate: P.start ? P.start.slice() : g.map(function () { return -1; }) };
        root.__dm = { P: P, S: S }; // read by the guided round and the automated tests
        var past = [], done = false, hints = 0, sel = -1, tip = null; // tip: { cells (purple), why: [cells blue], pair: pid blue, wrong, ghost, no }
        var ruled = { key: '', out: {} }; // places a 'what if' hint ruled out (so the next hint goes on from there)
        var cells = [];
        for (var i = 0; i < N; i++) (function (i) {
          cells.push(el('button', { class: 'dm-cell', type: 'button', 'data-i': i, style: { gridRow: Math.floor(i / C) + 1, gridColumn: i % C + 1 }, onclick: function () { tap(i); } }, String(g[i])));
        })(i);
        var tiles = el('div', { style: { display: 'contents' } });
        var grid = el('div', { class: 'dm-grid', style: { '--c': C } }, cells.concat([tiles]));
        var pairs = [], setEl = el('div', { class: 'dm-set' + (n >= 5 ? ' is-big' : ''), 'aria-label': 'הערכה' });
        for (var a = 0; a <= n; a++) for (var b = a; b <= n; b++) { var chip = el('span', { class: 'dm-pair' }, a + '|' + b); pairs.push({ a: a, b: b, el: chip }); setEl.appendChild(chip); }
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions dm-acts' }, [hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        root.appendChild(el('div', { class: 'g-side' }, [setEl, acts]));
        ctx.setStatus(START);
        draw();
        setTimeout(function () { var gap = n >= 5 && window.innerWidth <= 600 ? 4 : 6; grid.style.setProperty('--gap', gap + 'px'); // a big board on a phone: thinner gaps, bigger squares
          ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.8rem - ' + (C - 1) * gap + 'px) / ' + C + '), ' + (C <= 5 ? 5.5 : 4.8) + 'rem)', 28, 34); }, 0); // 34: room for a longer hint

        function counts() { var k = {}; for (var i = 0; i < N; i++) if (S.mate[i] > i) { var p = pid(g[i], g[S.mate[i]]); k[p] = (k[p] || 0) + 1; } return k; }
        function tileEl(x, y, cls) {
          var a = Math.min(x, y), b = Math.max(x, y), h = b === a + 1;
          return el('div', { class: 'dm-tile ' + (h ? 'is-h' : 'is-v') + (cls || ''), style: { gridRow: Math.floor(a / C) + 1 + (h ? '' : ' / span 2'), gridColumn: a % C + 1 + (h ? ' / span 2' : '') } });
        }
        function draw() {
          var k = counts(), near = sel >= 0 ? nbs(R, C, sel).filter(function (j) { return S.mate[j] < 0; }) : [];
          tiles.innerHTML = '';
          for (var i = 0; i < N; i++) if (S.mate[i] > i) {
            var twice = k[pid(g[i], g[S.mate[i]])] > 1, mark = tip && tip.cells && tip.cells.indexOf(i) !== -1 && tip.cells.indexOf(S.mate[i]) !== -1;
            tiles.appendChild(tileEl(i, S.mate[i], (twice ? ' is-twice' : '') + (mark ? (tip.wrong ? ' is-wrong' : ' is-tip') : '')));
          }
          if (tip && tip.ghost) tiles.appendChild(tileEl(tip.cells[0], tip.cells[1], ' is-ghost' + (tip.no ? ' is-no' : '')));
          cells.forEach(function (c, i) {
            c.className = 'dm-cell' + (S.mate[i] >= 0 ? ' is-in' : '') + (i === sel ? ' is-sel' : near.indexOf(i) !== -1 ? ' is-near' : '') +
              (tip && tip.why && tip.why.indexOf(i) !== -1 ? ' is-why' : '');
            c.setAttribute('aria-label', g[i] + (S.mate[i] >= 0 ? ', באבן' : ''));
            c.disabled = done;
          });
          pairs.forEach(function (p) {
            var q = k[pid(p.a, p.b)] || 0;
            p.el.className = 'dm-pair' + (q > 1 ? ' is-twice' : q ? ' is-done' : '') + (tip && tip.pair === pid(p.a, p.b) ? ' is-why' : '');
          });
          grid.classList.toggle('is-solved', done);
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !S.mate.some(function (x) { return x >= 0; });
          hintBtn.disabled = done;
        }
        /* a domino can also be dragged: press on a square and slide to the one beside it (user); a tap works as before */
        var drag = -1, eatClick = false;
        function cellAt(x, y) { var e = document.elementFromPoint(x, y); e = e && e.closest ? e.closest('.dm-cell') : null; return e && grid.contains(e) ? Number(e.getAttribute('data-i')) : -1; }
        grid.addEventListener('pointerdown', function (e) {
          eatClick = false;
          var c = e.target.closest ? e.target.closest('.dm-cell') : null;
          drag = !done && c ? Number(c.getAttribute('data-i')) : -1;
          if (drag >= 0 && S.mate[drag] >= 0) drag = -1; // on a domino: a tap lifts it
        });
        grid.addEventListener('pointermove', function (e) {
          if (drag < 0) return;
          var j = cellAt(e.clientX, e.clientY);
          if (j < 0 || j === drag) return;
          var a = drag; drag = -1;
          if (nbs(R, C, a).indexOf(j) === -1 || S.mate[j] >= 0) return; // not beside it, or taken: nothing
          sel = a; tap(j); eatClick = true; // the click that ends this press is not another tap
        });
        ['pointerup', 'pointercancel'].forEach(function (t) { grid.addEventListener(t, function () { drag = -1; }); });
        grid.addEventListener('click', function (e) { if (eatClick) { eatClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
        function tap(i) {
          if (done) return;
          if (S.mate[i] >= 0) { // lift a domino
            past.push(S.mate.slice()); var j = S.mate[i]; S.mate[i] = -1; S.mate[j] = -1; sel = -1; tip = null;
            ctx.sound('tap'); draw(); ctx.setStatus('האבן הורמה'); return;
          }
          if (sel < 0 || sel === i) { sel = sel === i ? -1 : i; ctx.sound('tap'); draw(); ctx.setStatus(sel < 0 ? START : 'עכשיו לחצו על המשבצת שלידה (הצהובות)'); return; }
          if (nbs(R, C, sel).indexOf(i) === -1) { sel = i; ctx.sound('tap'); draw(); ctx.setStatus('עכשיו לחצו על המשבצת שלידה (הצהובות)'); return; }
          past.push(S.mate.slice());
          S.mate[sel] = i; S.mate[i] = sel;
          var p = pid(g[sel], g[i]), twice = (counts()[p] || 0) > 1;
          sel = -1; tip = null;
          ctx.sound('tap'); draw();
          ctx.setStatus(twice ? 'הזוג ' + Math.min(g[i], g[S.mate[i]]) + '|' + Math.max(g[i], g[S.mate[i]]) + ' כבר הונח: כל זוג מופיע רק פעם אחת. הרימו אחת מהאבנים האדומות' : START);
          check();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); S.mate = past.pop(); root.__dm.S = S; sel = -1; tip = null; draw(); ctx.setStatus(START); }
        function clearAll() { if (done || !S.mate.some(function (x) { return x >= 0; })) return; ctx.sound('tap'); past.push(S.mate.slice()); S.mate = S.mate.map(function () { return -1; }); sel = -1; tip = null; draw(); ctx.setStatus('הלוח נוקה (אפשר "בטל")'); }
        function check() {
          if (S.mate.some(function (x) { return x < 0; })) return;
          var k = counts();
          for (var p in k) if (k[p] > 1) return;
          done = true; sel = -1; tip = null; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('כל אבני הדומינו במקום!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }

        /* a hint: a domino in the wrong place first; else a pair with one place left, or a square with one partner
           left (the other neighbours are taken, or their pair is already used); else 'what if'; else it is said.
           The place is shown dashed (purple); the hint never lays the domino itself. */
        function name(a, b) { return '\u2066' + Math.min(a, b) + '|' + Math.max(a, b) + '\u2069'; } // kept left to right inside Hebrew
        function show(x, y, why, pair, msg) { sel = -1; tip = { cells: [x, y], ghost: true, why: why || [], pair: pair }; draw(); ctx.setStatus('רמז: ' + msg); }
        function hint() {
          if (done) return;
          hints++;
          for (var i = 0; i < N; i++) if (S.mate[i] > i && P.mate[i] !== S.mate[i]) {
            sel = -1; tip = { cells: [i, S.mate[i]], wrong: true }; draw();
            ctx.setStatus('רמז: האבן המסומנת באדום לא במקום הנכון. לחצו עליה כדי להרים אותה');
            return;
          }
          var used = {}; for (i = 0; i < N; i++) if (S.mate[i] > i) used[pid(g[i], g[S.mate[i]])] = 1;
          var key = S.mate.join(','); if (ruled.key !== key) ruled = { key: key, out: {} };
          var ban = ruled.out, free = function (x, y) { return S.mate[y] < 0 && !used[pid(g[x], g[y])] && !ban[Math.min(x, y) + ',' + Math.max(x, y)]; };
          // a square with one partner left
          for (i = 0; i < N; i++) {
            if (S.mate[i] >= 0) continue;
            var nb = nbs(R, C, i), opts = nb.filter(function (j) { return free(i, j); });
            if (opts.length === 1) {
              var j = opts[0], blocked = nb.filter(function (x) { return x !== j && S.mate[x] < 0; });
              var why = blocked.some(function (x) { return ban[Math.min(i, x) + ',' + Math.max(i, x)]; }) ? ' (את האחרים כבר שללנו)'
                : blocked.length ? ' (עם השכנים האחרים יוצאים זוגות שכבר הונחו)' : ' (השכנים האחרים כבר תפוסים)';
              show(i, j, [i], undefined, 'למשבצת הכחולה נשאר רק שכן אחד שאפשר להתחבר אליו' + why + ': שם אבן ' + name(g[i], g[j]) + '. הניחו אותה.');
              return;
            }
          }
          // a pair with one place left
          var places = {};
          for (i = 0; i < N; i++) if (S.mate[i] < 0) nbs(R, C, i).forEach(function (j) { if (j > i && free(i, j)) { var p = pid(g[i], g[j]); (places[p] = places[p] || []).push([i, j]); } });
          for (var a = 0; a <= n; a++) for (var b = a; b <= n; b++) {
            var pl = places[pid(a, b)];
            if (!used[pid(a, b)] && pl && pl.length === 1) { show(pl[0][0], pl[0][1], [], pid(a, b), 'את הזוג ' + name(a, b) + ' (כחול ברשימה) אפשר להניח רק במקום אחד: ' + a + ' ליד ' + b + ' בקו המקווקו. הניחו אותו שם.'); return; }
          }
          // what if: lay a domino here, follow the two rules, and something breaks
          var pick = null;
          for (i = 0; i < N; i++) if (S.mate[i] < 0) nbs(R, C, i).forEach(function (j) {
            if (j < i || !free(i, j) || P.mate[i] === j) return;
            var K = S.mate.slice(); K[i] = j; K[j] = i;
            var f = deduce(P, K, n, ban);
            if (!f.bad) return;
            // better: one whose ✕ at once leaves a square with one partner or a pair with one place (a domino to lay)
            var ban2 = {}; for (var q in ban) ban2[q] = 1; ban2[i + ',' + j] = 1;
            var opens = deduce(P, S.mate.slice(), n, ban2).steps > 0 ? 1 : 0;
            if (!pick || opens > pick.opens || (opens === pick.opens && f.steps < pick.f.steps)) pick = { i: i, j: j, f: f, opens: opens };
          });
          if (pick) {
            var f = pick.f;
            ban[pick.i + ',' + pick.j] = 1;
            sel = -1; tip = { cells: [pick.i, pick.j], ghost: true, no: true, why: f.bad.kind === 'cell' ? [f.bad.at] : [], pair: f.bad.kind === 'pair' ? pid(f.bad.at[0], f.bad.at[1]) : undefined };
            draw();
            ctx.setStatus('רמז: נסו לחשוב: אם תהיה אבן ' + name(g[pick.i], g[pick.j]) + ' ב-✕, ' + (f.steps ? 'יבואו עוד אבנים, ובסוף ' : '') +
              (f.bad.kind === 'cell' ? 'למשבצת הכחולה לא יישאר שכן' : 'לזוג ' + name(f.bad.at[0], f.bad.at[1]) + ' (כחול ברשימה) לא יישאר מקום') +
              '. לכן אין שם אבן.');
            return;
          }
          for (i = 0; i < N; i++) if (S.mate[i] < 0) { show(i, P.mate[i], [], undefined, 'זה צעד קשה, אז הנה הוא: אבן ' + name(g[i], g[P.mate[i]]) + ' בקו המקווקו.'); return; }
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
