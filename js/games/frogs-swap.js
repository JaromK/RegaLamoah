/* צפרדעים וארנבים — the classic "toads and frogs" sliding riddle, in stages (logic, planning). Untimed.
   🐸 frogs face one way and 🐇 rabbits the other; each moves only forward: a step into an empty stone next to it,
   or a jump over one animal into an empty stone. The goal: they swap sides. Later: two empty stones, a square pond
   (frogs go right or down, rabbits left or up) and a cross-shaped pond. The fewest moves is found by a full search
   (BFS) and always shown. A move after which the swap can no longer be finished is explained and taken back.
   User picked it 2026-12-10 (from my list of riddles that grow in stages). */
(function () {
  'use strict';

  /* ---------- ponds ---------- */
  /* A pond: cells [{x,y}], dirA / dirB = the forward steps [dx,dy] of frogs (A) and rabbits (B).
     line n; rect w×h; cross with arms of r. In 2D frogs go right or down, rabbits left or up. */
  function pond(kind, a, b) {
    var cells = [], i;
    if (kind === 'line') for (i = 0; i < a; i++) cells.push({ x: i, y: 0 });
    else if (kind === 'rect') for (var y = 0; y < b; y++) for (var x = 0; x < a; x++) cells.push({ x: x, y: y });
    else { var n = 2 * a + 1; for (i = 0; i < n; i++) cells.push({ x: i, y: a }); for (i = 0; i < n; i++) if (i !== a) cells.push({ x: a, y: i }); }
    var w = 0, h = 0;
    cells.forEach(function (c) { w = Math.max(w, c.x + 1); h = Math.max(h, c.y + 1); });
    var bd = { kind: kind, cells: cells, w: w, h: h, dirA: kind === 'line' ? [[1, 0]] : [[1, 0], [0, 1]], dirB: kind === 'line' ? [[-1, 0]] : [[-1, 0], [0, -1]] };
    var at = {};
    cells.forEach(function (c, k) { at[c.x + ',' + c.y] = k; });
    bd.at = function (x, y) { var k = x + ',' + y; return k in at ? at[k] : -1; };
    return bd;
  }
  /* the goal: the start turned half a turn round the middle (so frogs and rabbits change sides) */
  function goalOf(bd, s) { return bd.cells.map(function (c) { return s[bd.at(bd.w - 1 - c.x, bd.h - 1 - c.y)]; }).join(''); }
  /* A start: frogs toward the top-left, rabbits toward the bottom-right, the empty stones between; `mix` shuffles
     the order near the middle, so the animals may start a little mixed and the empty stones anywhere there. */
  function arrange(bd, holes, mix, rnd) {
    var n = bd.cells.length, rest = n - holes, a = Math.floor(rest / 2) + rnd.randInt(-1, 1), b;
    if (rest % 2 && rnd.randInt(0, 1)) a++;
    a = Math.max(1, Math.min(rest - 1, a)); b = rest - a; // sometimes one more frog or one more rabbit
    var order = bd.cells.map(function (c, i) { return { i: i, v: c.x + c.y + (Math.random() * 2 - 1) * mix + i * 1e-6 }; });
    order.sort(function (p, q) { return p.v - q.v; });
    var s = bd.cells.map(function () { return '.'; });
    order.forEach(function (o, k) { if (k < a) s[o.i] = 'A'; else if (k >= n - b) s[o.i] = 'B'; });
    return s.join('');
  }
  function prep(bd, start) { bd.start = start; bd.goal = goalOf(bd, start); return bd; }
  /* every move from state s: {from, to, jump} */
  function moves(bd, s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === '.') continue;
      var c = bd.cells[i];
      (ch === 'A' ? bd.dirA : bd.dirB).forEach(function (d) {
        var j = bd.at(c.x + d[0], c.y + d[1]);
        if (j < 0) return;
        if (s[j] === '.') { out.push({ from: i, to: j, jump: false }); return; }
        var k = bd.at(c.x + 2 * d[0], c.y + 2 * d[1]);
        if (k >= 0 && s[k] === '.') out.push({ from: i, to: k, jump: true, over: j });
      });
    }
    return out;
  }
  function apply(s, m) { var a = s.split(''); a[m.to] = a[m.from]; a[m.from] = '.'; return a.join(''); }

  /* Fewest moves from s to the goal (BFS), with the first move of one shortest way; null if the goal cannot be
     reached. Positions that can no longer reach the goal are remembered (dead). */
  function solve(bd, s) {
    if (s === bd.goal) return { d: 0, first: null };
    var prev = {}, q = [s], head = 0;
    prev[s] = null;
    while (head < q.length) {
      var cur = q[head++], ms = moves(bd, cur);
      for (var i = 0; i < ms.length; i++) {
        var nx = apply(cur, ms[i]);
        if (nx in prev) continue;
        prev[nx] = { p: cur, m: ms[i] };
        if (nx === bd.goal) {
          var d = 0, k = nx, first = null;
          while (prev[k]) { first = prev[k].m; k = prev[k].p; d++; }
          return { d: d, first: first, seen: q.length };
        }
        q.push(nx);
      }
    }
    return null;
  }

  /* ---------- levels ---------- */
  /* p: ponds to pick from ['line', n] / ['rect', w, h] / ['cross', r]; holes: empty stones to pick from; mix: how
     much the start may be mixed; lo–hi: the fewest moves wanted. Every round is a new riddle (user: no repeating
     riddles): the start differs, and riddles already played are skipped (riddleKey, with their mirror images). */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    var s;
    if (L <= 3) s = { p: [['line', 3], ['line', 4], ['line', 5]], holes: [1, 2], lo: 2, hi: 5 };
    else if (L <= 6) s = { p: [['line', 4], ['line', 5], ['line', 6]], holes: [1, 2], lo: 4, hi: 8 };
    else if (L <= 10) s = { p: [['line', 5], ['line', 6], ['line', 7]], holes: [1, 2], lo: 6, hi: 11 };
    else if (L <= 15) s = { p: [['line', 6], ['line', 7], ['line', 8]], holes: [1, 2], lo: 9, hi: 14 };
    else if (L <= 22) s = { p: [['line', 7], ['line', 8], ['line', 9]], holes: [1, 2, 3], lo: 12, hi: 18 };
    else if (L <= 28) s = { p: [['line', 8], ['line', 9], ['line', 10]], holes: [1, 2, 3], lo: 15, hi: 22 };
    else if (L <= 34) s = { p: [['rect', 3, 3], ['rect', 4, 2], ['rect', 5, 2]], holes: [1, 2], lo: 8, hi: 16 };
    else if (L <= 40) s = { p: [['line', 9], ['line', 10], ['line', 11]], holes: [1, 2, 3], lo: 19, hi: 28 };
    else if (L <= 46) s = { p: [['cross', 2], ['rect', 4, 3]], holes: [1, 2], lo: 12, hi: 22 };
    else if (L <= 50) s = { p: [['line', 8], ['line', 9]], holes: [2, 3], lo: 14, hi: 22 };
    // 51–100: harder: more stones, more mixed starts, bigger ponds
    else if (L <= 58) s = { p: [['line', 9], ['line', 10]], holes: [2, 3], lo: 18, hi: 28 };
    else if (L <= 66) s = { p: [['cross', 3], ['rect', 4, 3]], holes: [1, 2], lo: 18, hi: 32 };
    else if (L <= 74) s = { p: [['line', 10], ['line', 11]], holes: [2, 3], lo: 22, hi: 32 };
    else if (L <= 84) s = { p: [['rect', 4, 3], ['cross', 3], ['rect', 6, 2]], holes: [1, 2], lo: 22, hi: 36 };
    else if (L <= 92) s = { p: [['line', 11]], holes: [1, 2, 3], lo: 26, hi: 40 };
    else s = { mix: [18, 31, 44, 55, 62, 70, 80, 88].map(spec) };
    s.mixing = L <= 3 ? 1 : L <= 50 ? 1.5 : 2; // how mixed the start may be
    s.rounds = L <= 15 ? 2 : 1;
    s.slack = L <= 50 ? 2 : 0;
    return s;
  }
  /* A riddle for the spec: a start whose fewest moves is in lo–hi. */
  function makePuzzle(sp, rnd, round) {
    if (sp.mix) sp = sp.mix[(round || 0) % sp.mix.length];
    for (var t = 0; t < 120; t++) {
      var p = rnd.pick(sp.p), bd = pond(p[0], p[1], p[2]);
      var start = arrange(bd, rnd.pick(sp.holes), sp.mixing, rnd);
      prep(bd, start);
      if (bd.start === bd.goal) continue;
      var r = solve(bd, bd.start);
      if (!r || r.d < sp.lo || r.d > sp.hi) continue;
      bd.opt = r.d;
      return bd;
    }
    return null;
  }
  /* What a riddle IS: the pond and the start, the same under its mirror images (turned half round with frogs and
     rabbits swapped, and in a square-ish pond also turned on its diagonal). */
  function riddleKey(bd) {
    var maps = [function (c) { return [c.x, c.y, false]; }, function (c) { return [bd.w - 1 - c.x, bd.h - 1 - c.y, true]; }];
    if (bd.kind !== 'line' && bd.w === bd.h) maps.push(function (c) { return [c.y, c.x, false]; }, function (c) { return [bd.h - 1 - c.y, bd.w - 1 - c.x, true]; });
    var best = null;
    maps.forEach(function (f) {
      var out = bd.cells.map(function () { return '.'; }), ok = true;
      bd.cells.forEach(function (c, i) {
        var q = f(c), j = bd.at(q[0], q[1]);
        if (j < 0) { ok = false; return; }
        var ch = bd.start[i];
        out[j] = q[2] ? (ch === 'A' ? 'B' : ch === 'B' ? 'A' : '.') : ch;
      });
      if (!ok) return;
      var k = out.join('');
      if (best === null || k < best) best = k;
    });
    return bd.kind + bd.w + 'x' + bd.h + '|' + best;
  }

  var MODEL = { spec: spec, makePuzzle: makePuzzle, pond: pond, arrange: arrange, prep: prep, riddleKey: riddleKey, solve: solve, moves: moves, apply: apply };

  // [name, plural, emoji, feminine]: צפרדע is feminine (יכולה, קופצת), ארנב masculine
  var NAME = { A: ['הצפרדע', 'הצפרדעים', '🐸', true], B: ['הארנב', 'הארנבים', '🐇', false] };
  function g(ch, f, m) { return NAME[ch][3] ? f : m; }
  var css = [
    '.fr-wrap{display:flex;flex-direction:column;align-items:center;gap:.5rem;width:100%;--st:3.6rem;}',
    '.fr-rule{width:100%;max-width:30rem;margin:0;padding:.35rem .6rem;border-radius:var(--radius-sm);background:var(--surface-2);border:2px solid var(--line);',
    'font-weight:700;font-size:1.02rem;line-height:1.4;text-align:center;}',
    '.fr-count{font-weight:700;color:var(--ink-soft);font-size:1.05rem;text-align:center;}',
    '.fr-pond.is-goalview{outline:4px dashed var(--c-blue);outline-offset:3px;}',
    '.fr-pond.is-goalview .fr-cell{opacity:.75;}',
    '.fr-goal{display:flex;align-items:center;justify-content:center;gap:.5rem;width:100%;max-width:30rem;}',
    '.fr-goal-l{font-weight:800;color:var(--ink-soft);}',
    '.fr-mini{--d:min(1.45rem, calc((100vw - 8rem) / var(--cols)));display:grid;grid-template-columns:repeat(var(--cols),var(--d));grid-auto-rows:var(--d);gap:.15rem;direction:ltr;padding:.2rem;border-radius:var(--radius-sm);background:var(--c-blue-soft);}',
    '.fr-dot{display:flex;align-items:center;justify-content:center;border-radius:50%;font-size:calc(var(--d) * .66);line-height:1;background:#c9e6b8;border:1.5px dashed #4f8a3c;}',
    '.fr-dot.is-a{border:2px solid var(--c-green);}.fr-dot.is-b{border:2px solid var(--c-purple);}',
    '.fr-count b{color:var(--ink);}',
    '.fr-pond{position:relative;display:grid;gap:.3rem;padding:.5rem;border-radius:var(--radius);background:var(--c-blue-soft);direction:ltr;',
    'grid-template-columns:repeat(var(--cols),var(--st));grid-auto-rows:var(--st);}',
    '.fr-ribbon{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}',
    '.fr-ribbon polyline{fill:none;stroke:#7fb2e0;stroke-width:calc(var(--st) * .45);stroke-linecap:round;stroke-linejoin:round;}',
    '.fr-pond.is-snake{row-gap:1.2rem;}',
    '.fr-cell{position:relative;z-index:1;width:var(--st);height:var(--st);border-radius:50%;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;',
    'background:radial-gradient(circle at 40% 35%,#d9f2c6,#9fd38a 60%,#6fae5a);border:3px solid #4f8a3c;}',
    '.fr-cell.is-empty{background:radial-gradient(circle at 40% 35%,#eef7e6,#c9e6b8);border-style:dashed;}',
    '.fr-e{font-size:calc(var(--st) * .56);line-height:1;}',
    /* a line: tall oval stones, so a long line stays easy to tap on a phone */
    '.fr-pond.is-line{grid-auto-rows:min(calc(var(--st) * 1.9), 6rem);padding:.6rem .4rem;}',
    '.fr-pond.is-line .fr-cell{height:100%;border-radius:45%/30%;}',
    '.fr-pond.is-line .fr-e{font-size:min(calc(var(--st) * .78), 2.8rem);}',
    '.fr-dir{position:absolute;bottom:-.3rem;font-size:.85rem;font-weight:900;line-height:1;padding:.05rem .25rem;border-radius:999px;color:#fff;}',
    '.fr-cell.is-a .fr-dir{background:var(--c-green);}',
    '.fr-cell.is-b .fr-dir{background:var(--c-purple);}',
    '.fr-cell.is-a{box-shadow:inset 0 0 0 3px var(--c-green);}',
    '.fr-cell.is-b{box-shadow:inset 0 0 0 3px var(--c-purple);}',
    '.fr-cell.is-sel{outline:5px solid var(--sun);outline-offset:1px;}',
    '.fr-cell.is-target{outline:4px dashed var(--c-blue);outline-offset:1px;}',
    '.fr-cell.is-tip{outline:5px solid var(--c-purple);outline-offset:2px;}',
    '.fr-cell.is-bad{outline:5px solid var(--c-red);outline-offset:2px;}',
    '.fr-acts{display:flex;gap:.4rem;justify-content:center;width:100%;max-width:30rem;}',
    '.fr-acts .btn{min-height:3rem;padding-inline:.7rem;font-size:1.05rem;flex:1 1 0;white-space:nowrap;min-width:0;}',
    '.fr-wait{display:flex;justify-content:center;width:100%;}',
    '@media (max-width:899px){.fr-rule{order:-3;}.fr-goal{order:-2;}.fr-count{order:-1;}}'
  ].join('');

  BrainGames.register({
    id: 'frogs-swap',
    name: 'צפרדעים וארנבים',
    skill: 'executive',
    isNew: true,
    maxLevel: 100,
    tagline: 'הצפרדעים והארנבים מחליפים צד',
    benefit: 'תכנון כמה צעדים קדימה',
    instructions: [
      '🐸 הצפרדעים ו-🐇 הארנבים צריכים להחליף צד, עד שכולם עומדים כמו בתמונה הקטנה "המטרה". כל אחד הולך רק קדימה, לכיוון החץ שלו.',
      'צעד: לאבן ריקה שממש לפניו. קפיצה: מעל חיה אחת (מכל סוג) לאבן ריקה שאחריה. לחצו על החיה כדי להזיז אותה.',
      'אם החיות נתקעות, המשחק מסמן באדום מי לא במקום שלו במטרה, ו"↶ בטלו" מחזיר צעדים אחורה. כתוב בכמה צעדים אפשר.',
      'כל פעם חידה אחרת: החיות מתחילות במקומות שונים, ויש עד שלוש אבנים ריקות. בהמשך יש בריכות מלבניות ובצורת פלוס (צפרדעים ימינה או למטה, ארנבים שמאלה או למעלה). אין שעון.'
    ],
    css: css,
    _model: MODEL,
    /* the guided round: 2 frogs and 2 rabbits (8 moves), with the trap explained first and, at each step, the move
       that would get stuck now (user: "tutorial very basic without obstacle to pass and understand the game") */
    tutorial: BrainGames.followTutorial('🐸 הצפרדעים ו-🐇 הארנבים צריכים להחליף צד. כל אחד הולך רק קדימה, לכיוון החץ: צעד לאבן ריקה, או קפיצה מעל חיה אחת.',
      'לחצו על המסומן.', 'מצוין! החלפתם צד ב-8 צעדים בלי להיתקע. הטריק: לא להעמיד שתי חיות מאותו סוג צמודות מול האבן הריקה, ולקפוץ כשאפשר.', { level: 1, before: [
        { say: 'המכשול: אם שתי חיות מאותו סוג עומדות צמודות, והאבן הריקה מאחוריהן, הן חוסמות זו את זו ואי אפשר להמשיך. בכל צעד נראה גם איזה צעד היה תוקע אותנו.', show: '.fr-pond' }] }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0, cleanup = null;
      var mix = sp.mix ? ctx.shuffle(sp.mix.slice()) : null;

      // riddles played lately (riddleKey: the pond and the start, with its mirror images), between levels and visits
      var MEM = 'frogs-swap:riddles';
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
          ctx.finish({ correct: good, total: ROUNDS, note: 'החלפתם צד ב-' + good + ' מתוך ' + ROUNDS + (ROUNDS === 1 ? ' בריכה' : ' בריכות') });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        if (ctx.tutorial) { // the guided round: always 2 frogs, an empty stone, 2 rabbits
          var T = prep(pond('line', 5), 'AA.BB');
          T.opt = solve(T, T.start).d;
          play(T);
          return;
        }
        // a riddle not played lately, in this level or an earlier one; when all were, the one played longest ago
        var P = null, spare = null, spareAt = 1e9;
        for (var t = 0; t < 20 && !P; t++) {
          P = makePuzzle(mix ? { mix: mix } : sp, ctx, round - 1);
          if (!P) continue;
          var at = boardMem().indexOf(riddleKey(P));
          if (at >= 0) { if (at < spareAt) { spare = P; spareAt = at; } P = null; }
        }
        P = P || spare;
        if (!ctx.tutorial) rememberBoard(P);
        play(P);
      }

      function play(bd, retry) { // retry: the same board again after it was not solved cleanly (it no longer counts)
        root.innerHTML = '';
        var cur = bd.start, hist = [], sel = -1, hints = 0, mistakes = 0, done = false, busy = false, marks = {};
        var line = bd.kind === 'line', snake = false, pos = [];
        root.__fr = bd; // read by the automated tests

        var rule = el('p', { class: 'fr-rule' }, line
          ? 'כל אחד רק קדימה, לכיוון החץ: צעד לאבן ריקה, או קפיצה מעל חיה אחת.'
          : '🐸 ימינה או למטה, 🐇 שמאלה או למעלה: צעד, או קפיצה מעל אחד.');
        var countEl = el('div', { class: 'fr-count', 'aria-live': 'polite' });
        // the goal, small: where everyone must end (the start turned half round)
        var mini = el('div', { class: 'fr-mini', style: { '--cols': bd.w }, 'aria-label': 'המטרה' });
        var dots = bd.cells.map(function (c, i) {
          var ch = bd.goal[i];
          return mini.appendChild(el('span', { class: 'fr-dot' + (ch === 'A' ? ' is-a' : ch === 'B' ? ' is-b' : '') }, ch === '.' ? '' : NAME[ch][2]));
        });
        var goalEl = el('div', { class: 'fr-goal' }, [el('span', { class: 'fr-goal-l' }, 'המטרה:'), mini]);
        var cells = bd.cells.map(function (c, i) {
          return el('button', { class: 'fr-cell', type: 'button', onclick: function () { tap(i); } });
        });
        var ribbon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        ribbon.setAttribute('class', 'fr-ribbon'); ribbon.setAttribute('aria-hidden', 'true');
        var pond = el('div', { class: 'fr-pond' }, [ribbon].concat(cells));
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטלו');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        // a square or cross pond: the goal is shown on the pond itself by a button (a small picture would not fit a phone)
        var showGoal = false;
        var goalBtn = line ? null : el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { if (done || busy) return; showGoal = !showGoal; sel = -1; marks = {}; ctx.setStatus(showGoal ? 'כך כולם צריכים לעמוד בסוף. לחצו שוב כדי לחזור' : baseStatus); draw(); } }, '👁 המטרה');
        var acts = el('div', { class: 'fr-acts' }, [undoBtn, resetBtn, hintBtn, goalBtn]);
        var waitRow = el('div', { class: 'fr-wait', hidden: true });
        var wrap = el('div', { class: 'fr-wrap' }, [pond]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [rule, line ? goalEl : null, countEl, acts, waitRow]));
        cleanup = function () { root.classList.remove('g-split'); };
        var baseStatus = 'לחצו על חיה כדי להזיז אותה קדימה';
        ctx.setStatus(baseStatus);

        /* A long line on a narrow screen folds into two rows (a U-shaped path, drawn as a ribbon), so the stones
           stay big; each animal's arrow points to its next stone along the path. */
        function layout() {
          var n = bd.cells.length, k = Math.ceil(n / 2);
          snake = line && n > 5 && window.innerWidth < 600; // from 6 stones: two rows, so the stones are twice as big
          pos = bd.cells.map(function (c, i) { return snake ? (i < k ? [i, 0] : [2 * k - 1 - i, 1]) : [c.x, c.y]; });
          pond.style.setProperty('--cols', snake ? k : bd.w);
          pond.classList.toggle('is-line', line && !snake);
          pond.classList.toggle('is-snake', snake);
          pos.forEach(function (p, i) {
            cells[i].style.gridColumn = dots[i].style.gridColumn = String(p[0] + 1);
            cells[i].style.gridRow = dots[i].style.gridRow = String(p[1] + 1);
          });
          mini.style.setProperty('--cols', snake ? k : bd.w); // the goal picture folds like the pond
        }
        function drawRibbon() {
          ribbon.innerHTML = '';
          if (!snake) return;
          var pr = pond.getBoundingClientRect();
          ribbon.setAttribute('viewBox', '0 0 ' + pr.width + ' ' + pr.height);
          var pts = cells.map(function (b) { var r = b.getBoundingClientRect(); return (r.left - pr.left + r.width / 2) + ',' + (r.top - pr.top + r.height / 2); });
          var pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
          pl.setAttribute('points', pts.join(' '));
          ribbon.appendChild(pl);
        }
        function arrow(ch, i) {
          if (line) { // toward the next stone of the path (the last one: the way it came)
            var n = pos.length, j = ch === 'A' ? i + 1 : i - 1, a = pos[i], b;
            if (j >= 0 && j < n) b = pos[j]; else { var q = pos[ch === 'A' ? i - 1 : i + 1]; b = [2 * a[0] - q[0], 2 * a[1] - q[1]]; }
            return b[0] > a[0] ? '→' : b[0] < a[0] ? '←' : b[1] > a[1] ? '↓' : '↑';
          }
          return ch === 'A' ? '→↓' : '←↑';
        }
        function draw() {
          var can = {};
          moves(bd, cur).forEach(function (m) { (can[m.from] = can[m.from] || []).push(m); });
          var view = showGoal ? bd.goal : cur;
          pond.classList.toggle('is-goalview', showGoal);
          if (goalBtn) { goalBtn.textContent = showGoal ? '↩ חזרה' : '👁 המטרה'; goalBtn.disabled = done || busy; }
          cells.forEach(function (b, i) {
            var ch = view[i];
            b.className = 'fr-cell' + (ch === 'A' ? ' is-a' : ch === 'B' ? ' is-b' : ' is-empty') + (i === sel ? ' is-sel' : '') + (marks[i] ? ' ' + marks[i] : '');
            b.innerHTML = '';
            if (ch !== '.') {
              b.appendChild(el('span', { class: 'fr-e', 'aria-hidden': 'true' }, NAME[ch][2]));
              b.appendChild(el('span', { class: 'fr-dir', 'aria-hidden': 'true' }, arrow(ch, i)));
            }
            b.setAttribute('aria-label', ch === '.' ? 'אבן ריקה' : NAME[ch][0]);
          });
          if (sel >= 0) (can[sel] || []).forEach(function (m) { cells[m.to].classList.add('is-target'); });
          countEl.innerHTML = '';
          countEl.appendChild(el('span', null, ['צעדים: ', el('b', null, String(hist.length)), ' · אפשר ב-' + bd.opt]));
          undoBtn.disabled = resetBtn.disabled = done || busy || !hist.length;
          hintBtn.disabled = done || busy;
        }

        function tap(i) {
          if (done || busy) return;
          if (showGoal) { showGoal = false; ctx.setStatus(baseStatus); draw(); return; } // a tap on the goal view goes back
          marks = {};
          var ms = moves(bd, cur), ch = cur[i];
          if (sel >= 0) { // a piece is chosen: tapping one of its places moves it
            var m0 = ms.filter(function (m) { return m.from === sel && m.to === i; })[0];
            if (m0) { sel = -1; go(m0); return; }
            sel = -1;
          }
          if (ch === '.') { // an empty stone: the one animal that can come here comes
            var to = ms.filter(function (m) { return m.to === i; });
            if (to.length === 1) { go(to[0]); return; }
            ctx.setStatus(to.length ? 'כמה חיות יכולות להגיע לכאן. לחצו על החיה שתזוז' : 'אף חיה לא יכולה להגיע לאבן הזאת עכשיו');
            draw(); return;
          }
          var mine = ms.filter(function (m) { return m.from === i; });
          if (!mine.length) {
            ctx.setStatus(NAME[ch][0] + g(ch, ' לא יכולה לזוז: היא הולכת רק לכיוון החץ, ולפניה', ' לא יכול לזוז: הוא הולך רק לכיוון החץ, ולפניו') + ' אין אבן ריקה (וקופצים רק מעל חיה אחת).');
            draw(); return;
          }
          if (mine.length === 1) { go(mine[0]); return; }
          sel = i; ctx.sound('tap');
          ctx.setStatus('לאן? לחצו על אחת האבנים המסומנות');
          draw();
        }
        function go(m) {
          hist.push(cur);
          cur = apply(cur, m);
          ctx.sound('tap');
          ctx.setStatus(baseStatus);
          draw();
          if (cur === bd.goal) return win();
          /* Any move is allowed, also one that leads nowhere (user: "let the user do mistakes and say what doesn't
             fit the target"): only when no animal can move does the game say what is not like the goal, and marks
             it; ↶ בטלו and מההתחלה go back. */
          if (!moves(bd, cur).length) {
            mistakes++;
            var wrongA = 0, wrongB = 0;
            for (var i = 0; i < cur.length; i++) if (cur[i] !== '.' && cur[i] !== bd.goal[i]) { marks[i] = 'is-bad'; if (cur[i] === 'A') wrongA++; else wrongB++; }
            var parts = [];
            if (wrongA) parts.push(wrongA === 1 ? 'צפרדע אחת' : wrongA + ' צפרדעים');
            if (wrongB) parts.push(wrongB === 1 ? 'ארנב אחד' : wrongB + ' ארנבים');
            ctx.sound('wrong');
            var who = parts.reduce(function (acc, x, k) { return k ? acc + (/^[0-9]/.test(x) ? ' ו-' : ' ו') + x : x; }, '');
            ctx.setStatus('אף חיה לא יכולה לזוז. ' + who + ' (באדום) עוד לא ' + (wrongA + wrongB === 1 ? 'במקום שלה' : 'במקום שלהם') + ' במטרה. לחצו "↶ בטלו" כדי לחזור צעדים אחורה, או "מההתחלה".');
            draw();
          }
        }
        function undo() { if (done || busy || !hist.length) return; cur = hist.pop(); sel = -1; marks = {}; ctx.setStatus(baseStatus); draw(); }
        function reset() { if (done || busy || !hist.length) return; hist = []; cur = bd.start; sel = -1; marks = {}; ctx.setStatus(baseStatus); draw(); }

        function hint() {
          if (done || busy) return;
          hints++; sel = -1; marks = {};
          var r = solve(bd, cur);
          if (hints === 1) {
            ctx.setStatus('רמז: קפיצה מעל חיה מהסוג השני מקדמת את שתיהן. והיזהרו: שתי חיות מאותו סוג צמודות, מול האבן הריקה, חוסמות זו את זו.');
          } else if (!r) { // a way that can no longer reach the goal: say so, and how to get back
            ctx.setStatus('רמז: מהמצב הזה כבר אי אפשר להגיע למטרה, כי חיות נתקעו זו מול זו. לחצו "↶ בטלו" כמה צעדים אחורה ונסו צעד אחר.');
          } else if (r && r.first) {
            marks[r.first.from] = 'is-tip';
            var hc = cur[r.first.from];
            ctx.setStatus('רמז: ' + NAME[hc][0] + g(hc, ' המסומנת ', ' המסומן ') + (r.first.jump ? g(hc, 'קופצת', 'קופץ') : g(hc, 'צועדת', 'צועד')) + ' עכשיו. חשבו למה.');
          }
          draw();
        }
        function win() {
          done = true; draw();
          var ok = hints <= 1 && !mistakes && hist.length <= bd.opt + sp.slack;
          if (ok && !retry) good++; // the level's score counts the first try only
          var best = hist.length <= bd.opt;
          var msg = ok ? (best ? 'מצוין! החלפתם צד בכמה שפחות צעדים' : 'כל הכבוד! החלפתם צד ב-' + hist.length + ' צעדים. אפשר גם ב-' + bd.opt + '.') + (retry ? ' (בניסיון השני)' : '')
            // why it does not count, in plain words (user: "after a step that stuck - very not clear")
            : mistakes ? 'הצלחתם להחליף צד! אבל באמצע החיות נתקעו' + (mistakes === 1 ? '' : ' ' + mistakes + ' פעמים') + '. ננסה שוב את אותו לוח, בלי להיתקע.'
            : hints > 1 ? 'הצלחתם להחליף צד, בעזרת ' + hints + ' רמזים. בפעם הבאה נסו עם רמז אחד לכל היותר.'
            : 'הצלחתם להחליף צד ב-' + hist.length + ' צעדים. אפשר היה ב-' + bd.opt + '.';
          ctx.setStatus(msg);
          // not counted: no pop-up (it flashed before the button, user); the reason stays in the status line
          (ok ? ctx.feedback(ok, best ? undefined : msg) : (ctx.sound('bad'), Promise.resolve())).then(function () {
            // a success moves on by itself; "אפשר גם ב-" stays long enough to read (user: "without enough time to read it")
            if (ok) { ctx.wait(best ? ctx.SOLVED_MS : ctx.readMs(msg) + 1500).then(nextRound); return; }
            // not clean: the same board again until it is (user: "if it is something wrong, you allow me to the next board, why?")
            acts.hidden = true;
            if (mistakes) { ctx.next('🔄 ננסה שוב את הלוח הזה', waitRow).then(function () { play(bd, true); }); return; }
            ctx.next('הבנתי, ממשיכים', waitRow).then(nextRound); // hints or extra moves: explained, then the next board
          });
        }

        // "לימוד הכללים": the animal of a shortest way (its place too, when it has two)
        root.__tutNext = function () {
          if (done || busy) return null;
          if (sel >= 0) { var r0 = solve(bd, cur); return r0 && r0.first ? cells[r0.first.to] : null; }
          var r = solve(bd, cur);
          return r && r.first ? cells[r.first.from] : null;
        };
        root.__tutSay = function () {
          if (done || busy) return null;
          var r = solve(bd, cur);
          if (!r || !r.first) return null;
          var f = r.first, ch = cur[f.from], who = NAME[ch][0];
          var said = who + (f.jump ? g(ch, ' קופצת מעל ', ' קופץ מעל ') + NAME[cur[f.over]][0] + ' לאבן הריקה.' : g(ch, ' צועדת', ' צועד') + ' קדימה לאבן הריקה.');
          // the trap of this moment: another move that would leave no way to finish
          var trap = moves(bd, cur).filter(function (m) { return (m.from !== f.from || m.to !== f.to) && !solve(bd, apply(cur, m)); })[0];
          if (trap) {
            // the same animal: "הצפרדע"; another of its kind: "הצפרדע האחרת"; the other kind: "ארנב"
            var tc = cur[trap.from], other = trap.from === f.from ? NAME[tc][0] : tc === ch ? NAME[tc][0] + ' ' + g(tc, 'האחרת', 'האחר') : NAME[tc][0].slice(1);
            said += ' (אם ' + other + (trap.jump ? g(tc, ' הייתה קופצת', ' היה קופץ') : g(tc, ' הייתה צועדת', ' היה צועד')) + ', החיות היו נתקעות.)';
          }
          return said + g(ch, ' לחצו עליה.', ' לחצו עליו.');
        };

        layout(); draw();
        /* Only a real change of screen resizes the board: the phone's address bar hiding or showing (a small change of
           height) does not (user: "a jump in board resolution once you jump"). */
        var fitW = 0, fitH = 0;
        function fit() {
          if (fitW && window.innerWidth === fitW && Math.abs(window.innerHeight - fitH) < 120) return;
          fitW = window.innerWidth; fitH = window.innerHeight;
          layout(); draw();
          var cols = snake ? Math.ceil(bd.cells.length / 2) : bd.w, rows = snake ? 2 : bd.h;
          ctx.fitSize(wrap, '--st', 'min(5.6rem, calc((min(100vw, 44rem) - 3rem) / ' + cols + ' - .3rem)' + (line && !snake ? '' : ', calc((100svh - 13rem) / ' + rows + ' - .3rem)') + ')', 22);
          drawRibbon();
        }
        fit(); setTimeout(function () { fitW = 0; fit(); }, 0);
        ctx.onScreenChange(wrap, fit, 'fr-fit');
      }

      nextRound();
      return function () { if (cleanup) cleanup(); };
    }
  });
})();
