/* מגדלי האנוי — three pegs and discs of different sizes: move the discs one at a time, never a big disc on a
   small one, until they stand as in the small picture (executive function, planning). The fewest moves is
   found with a full search. Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = discs, mode 'tower' = the classic game (a whole tower moves to another peg),
     'start' = discs start scattered and must become one tower, 'both' = scattered start and a scattered target
     shown in the small picture; lo…hi = fewest moves needed (for the random modes); slack = extra moves that
     still count as success (share of the fewest). */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    var s;
    if (L <= 3) s = { n: 2, mode: 'tower', mix: true };
    else if (L <= 8) s = { n: 3, mode: 'tower', mix: L > 4 }; // 4: the classic tower to learn it
    else if (L <= 12) s = { n: 3, mode: 'start', lo: 4, hi: 7 };
    else if (L <= 16) s = { n: 4, mode: 'tower', mix: true };
    else if (L <= 22) s = { n: 4, mode: 'both', lo: 6, hi: 11 };
    else if (L <= 28) s = { n: 5, mode: 'start', lo: 9, hi: 15 };
    else if (L <= 34) s = { n: 5, mode: 'both', lo: 10, hi: 17 };
    else if (L <= 40) s = { n: 5, mode: L % 2 ? 'both' : 'start', lo: 13, hi: 20 };
    else if (L <= 50) s = { n: 6, mode: 'both', lo: Math.min(22, 12 + (L - 41)), hi: Math.min(28, 18 + (L - 41)) };
    else s = { n: 7, mode: 'both', lo: L <= 75 ? 22 : 28, hi: L <= 75 ? 30 : 38 }; // 51–100: seven discs
    s.slackShare = L <= 8 ? 1 : L <= 16 ? 0.6 : L <= 28 ? 0.4 : L <= 40 ? 0.3 : 0.25;
    return s;
  }
  function slack(sp, opt) { return Math.max(2, Math.ceil(opt * sp.slackShare)); }

  /* A position = array pos[d] = peg (0–2) of disc d (0 = smallest). Any such array is legal: each peg's discs
     sit largest at the bottom. */
  function key(p) { return p.join(''); }
  function tops(p) {
    var t = [-1, -1, -1];
    for (var d = p.length - 1; d >= 0; d--) t[p[d]] = d; // smallest disc on each peg ends up last
    return t;
  }
  function moves(p) {
    var t = tops(p), out = [];
    for (var a = 0; a < 3; a++) {
      if (t[a] < 0) continue;
      for (var b = 0; b < 3; b++) if (b !== a && (t[b] < 0 || t[b] > t[a])) out.push({ from: a, to: b, d: t[a] });
    }
    return out;
  }
  function apply(p, m) { var q = p.slice(); q[m.d] = m.to; return q; }

  /* Breadth-first search; returns fewest moves from p to goal and the path. */
  function solve(p, goal) {
    var g = key(goal);
    if (key(p) === g) return { d: 0, path: [] };
    var prev = {}, q = [p];
    prev[key(p)] = null;
    for (var h = 0; h < q.length; h++) {
      var s = q[h], ms = moves(s);
      for (var i = 0; i < ms.length; i++) {
        var b = apply(s, ms[i]), kb = key(b);
        if (kb in prev) continue;
        prev[kb] = { from: s, m: ms[i] };
        if (kb === g) {
          var path = [], cur = b;
          while (prev[key(cur)]) { path.unshift(prev[key(cur)].m); cur = prev[key(cur)].from; }
          return { d: path.length, path: path };
        }
        q.push(b);
      }
    }
    return null;
  }
  function distances(goal) {
    var dist = {}, q = [goal];
    dist[key(goal)] = 0;
    for (var h = 0; h < q.length; h++) {
      var ms = moves(q[h]);
      for (var i = 0; i < ms.length; i++) {
        var b = apply(q[h], ms[i]), kb = key(b);
        if (dist[kb] === undefined) { dist[kb] = dist[key(q[h])] + 1; q.push(b); }
      }
    }
    return dist;
  }
  function tower(n, peg) { var p = []; for (var d = 0; d < n; d++) p.push(peg); return p; }
  function randomPos(n, rnd) { var p = []; for (var d = 0; d < n; d++) p.push(rnd.randInt(0, 2)); return p; }

  // the same riddle mirrored (left and right pegs swapped) is the same riddle (user: no repeats, even in another look)
  function riddleKey(P) {
    var a = JSON.stringify([P.start, P.goal]);
    var m = function (p) { return 2 - p; }, b = JSON.stringify([P.start.map(m), P.goal.map(m)]);
    return P.n + ':' + (a < b ? a : b);
  }

  function makePuzzle(sp, rnd) {
    var n = sp.n;
    // the whole tower: one riddle only (whichever pegs), so in most rounds the discs start scattered and go to a
    // tower in about as many moves (user: no repeating riddles)
    if (sp.mode === 'tower' && (!sp.mix || rnd.randInt(0, 2) === 0)) {
      var a = rnd.randInt(0, 2), b = (a + rnd.randInt(1, 2)) % 3;
      return { n: n, start: tower(n, a), goal: tower(n, b), opt: (1 << n) - 1 };
    }
    if (sp.mode === 'tower') sp = { n: n, mode: 'start', lo: Math.max(2, 1 << (n - 1)), hi: (1 << n) - 1 };
    for (var relax = 0; relax < 8; relax++) {
      var lo = Math.max(2, sp.lo - relax), hi = sp.hi + relax;
      for (var t = 0; t < 60; t++) {
        var goal = sp.mode === 'start' ? tower(n, rnd.randInt(0, 2)) : randomPos(n, rnd);
        // a scattered target should use at least two pegs, so it really is a new picture
        if (sp.mode === 'both' && goal.every(function (x) { return x === goal[0]; })) continue;
        var dist = distances(goal), cands = [];
        Object.keys(dist).forEach(function (k) {
          if (dist[k] < lo || dist[k] > hi) return;
          var p = k.split('').map(Number);
          if (p.every(function (x) { return x === p[0]; })) return; // start is scattered
          cands.push(p);
        });
        if (!cands.length) continue;
        var start = rnd.pick(cands);
        return { n: n, start: start, goal: goal, opt: dist[key(start)] };
      }
    }
    return null;
  }

  var css = [
    '.hn-wrap{display:flex;flex-direction:column;align-items:center;gap:.6rem;width:100%;}',
    '.hn-top{display:flex;align-items:center;gap:.7rem;justify-content:center;width:100%;}',
    '.hn-top p{margin:0;font-weight:800;font-size:1.1rem;line-height:1.35;}',
    '.hn-top>div:last-child{flex:1;min-width:0;}',
    '.hn-mini{display:flex;gap:4px;align-items:flex-end;padding:.35rem .4rem .3rem;background:var(--surface-2);border:2px solid var(--line);border-radius:var(--radius-sm);direction:ltr;}',
    '.hn-mpeg{position:relative;width:2.5rem;display:flex;flex-direction:column-reverse;align-items:center;border-bottom:3px solid var(--ink-soft);}',
    '.hn-mpeg::before{content:"";position:absolute;bottom:0;left:50%;width:3px;margin-left:-1.5px;height:100%;background:var(--ink-soft);}',
    '.hn-md{position:relative;height:12px;border-radius:3px;margin-top:1px;}',
    '.hn-board{display:flex;width:100%;max-width:26rem;direction:ltr;gap:4px;}',
    '.hn-peg{flex:1;position:relative;display:flex;flex-direction:column-reverse;align-items:center;background:none;border:0;padding:0 0 .5rem;cursor:pointer;',
    'border-radius:var(--radius-sm);min-width:0;}',
    '.hn-peg::before{content:"";position:absolute;bottom:.5rem;left:50%;width:10px;margin-left:-5px;top:calc(var(--lift) + .4rem);background:var(--ink-soft);border-radius:5px 5px 0 0;}',
    '.hn-peg::after{content:"";position:absolute;bottom:0;left:4%;right:4%;height:.5rem;background:var(--ink);border-radius:4px;}',
    '.hn-peg.is-target{background:var(--c-yellow-soft);}',
    '.hn-peg.is-hint{box-shadow:inset 0 0 0 4px var(--c-purple);}',
    '.hn-peg.is-park{box-shadow:inset 0 0 0 4px var(--c-purple);}',
    '.hn-d.is-hintd{outline:4px dashed var(--c-purple);outline-offset:2px;}',
    '.hn-d.is-whyd{outline:4px solid #111;outline-offset:2px;}', // (black: the discs are coloured, blue among them)
    '.hn-d{position:relative;height:var(--dh);border-radius:10px;border:2px solid var(--surface);color:#fff;font-weight:900;font-size:max(1.05rem,calc(var(--dh) * .5));',
    'display:flex;align-items:center;justify-content:center;transition:transform .15s;}',
    '.hn-d.is-up{transform:translateY(calc(-1 * var(--up)));box-shadow:0 0 0 4px var(--sun);}',
    '.hn-c0{background:var(--c-red);}.hn-c1{background:var(--c-blue);}.hn-c2{background:var(--c-yellow);color:var(--c-on-yellow);}',
    '.hn-c3{background:var(--c-green);}.hn-c4{background:var(--c-purple);}.hn-c5{background:var(--c-black);color:var(--surface);}',
    '.hn-c6{background:#b45309;color:#fff;}', // the seventh disc (levels 51–100): a strong orange-brown
    '.hn-count{font-weight:700;color:var(--ink-soft);font-size:1.05rem;}',
    '.hn-c1 .hn-top p{display:none;}.hn-c1 .hn-md{height:5px !important;}.hn-c1 .hn-mpeg{height:auto !important;}.hn-c1 .hn-mini{padding:.2rem .3rem;}',
    '.hn-row{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;width:100%;}',
    '.hn-row .btn{min-height:3.2rem;padding-inline:.7rem;font-size:1.1rem;flex:0 1 auto;white-space:nowrap;}',
    '.hn-actions{flex-wrap:nowrap;gap:.4rem;}',
    '.hn-done .hn-peg::after{background:var(--c-green);}'
  ].join('');

  BrainGames.register({
    id: 'hanoi',
    maxLevel: 100,
    name: 'מגדלי האנוי',
    skill: 'classic',
    tagline: 'העבירו את הדיסקים, אף פעם לא גדול על קטן',
    benefit: 'תכנון, סבלנות וחשיבה כמה צעדים קדימה',
    instructions: [
      'יש שלושה עמודים ועליהם דיסקים בגדלים שונים.',
      'לחצו על עמוד כדי להרים את הדיסק העליון שלו, ואז על עמוד אחר כדי להניח אותו שם.',
      'אסור להניח דיסק גדול על דיסק קטן ממנו.',
      'סדרו את הדיסקים כמו בתמונה הקטנה. כל סידור נכון הוא הצלחה; אם תצליחו בכמה שפחות מהלכים, עוד יותר יפה. אין שעון, ויש "בטל" ו"רמז".'
    ],
    css: css,
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, moves: moves, apply: apply, slack: slack, riddleKey: riddleKey },
    tutorial: BrainGames.followTutorial('מעבירים את הדיסקים לעמוד שבתמונה. בכל פעם מעבירים דיסק אחד, העליון, ואף פעם לא שמים דיסק גדול על קטן.', 'לחצו על העמוד המסומן כדי להרים את הדיסק העליון, ואז על העמוד המסומן שאליו הוא עובר.', 'הצלחתם! טיפ: הדיסק הקטן זז הרבה, והגדול רק כשהדרך פנויה לו.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = sp.n <= 3 ? 3 : 2, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'סידרתם ' + good + ' מתוך ' + ROUNDS });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        var P = null;
        P = ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, riddleKey, 20); // not a riddle played lately
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        var n = P.n, cur = P.start.slice(), hist = [], held = -1, hints = 0, done = false;
        var hintDisc = -1, whyDisc = -1, hintDepth = 0;
        var dh = n <= 3 ? 40 : n === 4 ? 36 : n === 5 ? 32 : 30; // disc height in px
        var up = 16;
        var pegH = n * (dh + 2) + up + dh + 14;
        function width(d) { return (34 + 62 * (n === 1 ? 1 : d / (n - 1))) + '%'; }

        // the small target picture
        var mini = el('div', { class: 'hn-mini', 'aria-label': 'כך זה צריך להיראות' });
        for (var g = 0; g < 3; g++) {
          var mp = el('div', { class: 'hn-mpeg', style: { height: (n * (n >= 6 ? 10 : 13) + 14) + 'px' } });
          for (var d = n - 1; d >= 0; d--) if (P.goal[d] === g) {
            mp.appendChild(el('div', { class: 'hn-md hn-c' + d, style: { width: (30 + 66 * (n === 1 ? 1 : d / (n - 1))) + '%', height: n >= 6 ? '9px' : null } }));
          }
          mini.appendChild(mp);
        }
        var towerGoal = P.goal.every(function (x) { return x === P.goal[0]; });
        var countEl = el('div', { class: 'hn-count' });
        var top = el('div', { class: 'hn-top' }, [mini, el('div', null, [
          el('p', null, towerGoal ? 'כל הדיסקים לעמוד הצהוב' : 'סדרו את הדיסקים כמו בתמונה'), countEl])]);
        var pegs = [];
        for (var p = 0; p < 3; p++) (function (p) {
          pegs.push(el('button', { class: 'hn-peg' + (towerGoal && P.goal[0] === p ? ' is-target' : ''), type: 'button',
            style: { height: pegH + 'px', '--lift': (up + dh) + 'px' }, 'aria-label': 'עמוד ' + (p + 1), onclick: function () { tapPeg(p); } }));
        })(p);
        var board = el('div', { class: 'hn-board' }, pegs);
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, 'בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'התחלה מחדש');
        var hintBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: hint }, 'רמז');
        var actions = el('div', { class: 'hn-row hn-actions' }, [undoBtn, resetBtn, hintBtn]);
        var wrap = el('div', { class: 'hn-wrap' }, [top, board, actions]);
        root.appendChild(wrap);
        var baseStatus = 'לחצו על עמוד כדי להרים דיסק';
        ctx.setStatus(baseStatus);
        draw();
        /* the discs as big as the screen allows: the room left under the board goes to the discs
           (again when the screen changes height: a phone's address bar, the phone turned) */
        function fitDiscs() { try {
          var free = window.innerHeight - wrap.getBoundingClientRect().bottom - 2.4 * parseFloat(getComputedStyle(document.documentElement).fontSize);
          var grow = Math.floor(free / (n + 1));
          if (grow !== 0) { // more room: bigger discs; too little (6–7 discs on a short phone): thinner, not below 20px
            dh = Math.max(20, Math.min(n <= 3 ? 64 : 54, dh + grow));
            pegH = n * (dh + 2) + up + dh + 14;
            pegs.forEach(function (b) { b.style.height = pegH + 'px'; b.style.setProperty('--lift', (up + dh) + 'px'); });
            draw();
          }
          // what is under the board (the buttons) may still not fit: thinner discs while the page is taller than the screen
          for (var k = 0; k < 6 && dh > 20; k++) {
            var over = document.documentElement.scrollHeight - window.innerHeight;
            if (over <= 0) break;
            dh = Math.max(20, dh - Math.ceil(over / (n + 1)));
            pegH = n * (dh + 2) + up + dh + 14;
            pegs.forEach(function (b) { b.style.height = pegH + 'px'; b.style.setProperty('--lift', (up + dh) + 'px'); });
            draw();
          }
          // last: the line above the pegs and the small goal picture get smaller
          root.classList.remove('hn-c1');
          ctx.fitSteps(root, ['hn-c1']);
        } catch (e) { /* keep the first size */ } }
        fitDiscs();
        ctx.onScreenChange(wrap, fitDiscs, 'hn-discs');

        function topOf(peg) { for (var d = 0; d < n; d++) if (cur[d] === peg) return d; return -1; }
        function clearHint() { hintDisc = -1; whyDisc = -1; hintDepth = 0; pegs.forEach(function (b) { b.classList.remove('is-hint', 'is-park'); }); }
        function draw() {
          pegs.forEach(function (b, p) {
            b.innerHTML = '';
            for (var d = n - 1; d >= 0; d--) if (cur[d] === p) {
              b.appendChild(el('div', { class: 'hn-d hn-c' + d + (d === held ? ' is-up' : '') + (d === hintDisc ? ' is-hintd' : '') + (d === whyDisc ? ' is-whyd' : ''),
                style: { width: width(d), '--dh': dh + 'px', '--up': up + 'px' } }, String(d + 1)));
            }
            b.disabled = done;
          });
          countEl.textContent = 'מהלכים: ' + hist.length + ' · אפשר ב-' + P.opt;
          undoBtn.disabled = resetBtn.disabled = done || !hist.length;
          hintBtn.disabled = done;
        }
        function tapPeg(p) {
          if (done) return;
          if (held < 0) {
            var d = topOf(p);
            if (d < 0) { ctx.setStatus('העמוד הזה ריק. לחצו על עמוד שיש בו דיסק'); return; }
            held = d; ctx.sound('tap');
            ctx.setStatus('עכשיו לחצו על העמוד שאליו מעבירים');
            draw(); return;
          }
          var from = cur[held];
          if (from === p) { held = -1; ctx.setStatus(baseStatus); draw(); return; }
          var t = topOf(p);
          if (t >= 0 && t < held) {
            ctx.sound('bad');
            ctx.setStatus('אי אפשר: דיסק גדול לא עולה על דיסק קטן. בחרו עמוד אחר');
            return;
          }
          hist.push(cur);
          cur = apply(cur, { d: held, to: p });
          held = -1;
          clearHint();
          ctx.sound('tap');
          ctx.setStatus(baseStatus);
          draw(); check();
        }
        function undo() { if (done || !hist.length) return; cur = hist.pop(); held = -1; clearHint(); ctx.setStatus(baseStatus); draw(); }
        function reset() { if (done) return; cur = P.start.slice(); hist = []; held = -1; clearHint(); ctx.setStatus(baseStatus); draw(); }
        var tutMemo = { k: null, v: null }; // the next move, worked out once per position
        root.__tutSay = function () { // why the marked move: the plan (the biggest disc out of place, the way cleared for it)
          if (done) return null;
          var steps = plan();
          if (!steps.length) return null;
          var big = steps[0], now = steps[steps.length - 1];
          if (held >= 0) return 'עכשיו הניחו את דיסק ' + (held + 1) + ' על העמוד המסומן.';
          var why = now.d === big.d ? 'לדיסק ' + (big.d + 1) + ' הדרך פנויה, אז הוא עובר למקומו'
            : 'דיסק ' + (big.d + 1) + ' (הגדול שעוד לא במקום) צריך עמוד פנוי, אז קודם מזיזים את הקטנים ממנו הצידה';
          return why + '. הרימו את דיסק ' + (now.d + 1) + ' מהעמוד המסומן.';
        };
        root.__tutNext = function () { // "לימוד הכללים": the peg to tap next (lift, then put down)
          if (done) return null;
          var k = cur.join(',') + '|' + held;
          if (tutMemo.k !== k) {
            var r0 = solve(cur, P.goal), m0 = r0 && r0.path.length ? r0.path[0] : null;
            tutMemo = { k: k, v: !m0 ? null : held < 0 ? pegs[m0.from] : held === m0.d ? pegs[m0.to] : pegs[cur[held]] };
          }
          return tutMemo.v;
        };
        /* a hint: the move to make now (purple: the disc and the peg it goes to) and why: the biggest disc not in its place
           (blue) goes to its peg, so the smaller ones first make way */
        function hint() {
          if (done) return;
          var steps = plan();
          if (!steps.length) return;
          hints++;
          clearHint();
          var big = steps[0], now = steps[steps.length - 1];
          if (held >= 0 && held !== now.d) { held = -1; } // a disc lifted that is not the one to move: put down
          hintDisc = now.d; whyDisc = big.d !== now.d ? big.d : -1;
          draw();
          pegs[now.to].classList.add('is-hint');
          var tap = held === now.d ? 'לחצו על העמוד הסגול.' : 'לחצו על העמוד שלו ואז על הסגול.';
          var why = now.d === big.d ? 'דיסק ' + (big.d + 1) + ' הוא הגדול שעוד לא במקומו, והדרך שלו פנויה'
            : 'דיסק ' + (big.d + 1) + ' (בשחור) הוא הגדול שעוד לא במקומו, אז קודם הקטנים ממנו מפנים לו דרך';
          ctx.setStatus('רמז: ' + why + '. לכן עכשיו דיסק ' + (now.d + 1) + ' (המקווקו) עובר לעמוד הסגול. ' + tap);
          setTimeout(fitDiscs, 0);
        }
        /* the plan, as a person thinks it: the biggest disc out of place goes to its peg, so first all the smaller ones
           gather on the third peg; then the same for the biggest of those that is not yet on that peg, and so on */
        function plan() {
          var want = P.goal.slice(), out = [];
          for (var d = n - 1; d >= 0; d--) {
            if (cur[d] === want[d]) continue;
            var park = 3 - cur[d] - want[d];
            out.push({ d: d, to: want[d], park: park });
            for (var e = 0; e < d; e++) want[e] = park;
          }
          return out;
        }
        function check() {
          if (key(cur) !== key(P.goal)) return;
          done = true;
          var ok = hints <= 1; // sorted is a success, in any number of moves (user); the fewest is said, not demanded
          if (ok) good++;
          wrap.classList.add('hn-done');
          draw();
          var best = hist.length <= P.opt;
          var msg = ok ? (best ? 'מצוין! במספר המהלכים הקטן ביותר' : 'כל הכבוד! סידרתם ב-' + hist.length + ' מהלכים. אפשר גם ב-' + P.opt + '.')
            : 'סידרתם, בעזרת ' + hints + ' רמזים.';
          if (!ok) { // not counted, but sorted: said warmly with the happy sound (user), and on after a tap
            actions.innerHTML = '';
            ctx.cheer('כל הכבוד, סידרתם! 👏 בפעם הבאה ננסה עם רמז אחד לכל היותר, כדי שייספר');
            ctx.next('ממשיכים ←', actions).then(nextRound); return;
          }
          ctx.setStatus(msg);
          ctx.feedback(ok, ok && best ? undefined : msg).then(function () {
            actions.innerHTML = '';
            // the fewest: on at once; more: 'אפשר גם ב-' long enough to read; not counted: explained, and on after a tap
            if (ok) { ctx.wait(best ? ctx.SOLVED_MS : ctx.readMs(msg) + 1500).then(nextRound); return; }
            ctx.next('הבנתי, ממשיכים', actions).then(nextRound); return;
            var next = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { next.disabled = true; nextRound(); } },
              round >= ROUNDS ? 'לסיכום' : 'לסידור הבא');
            actions.appendChild(next);
          });
        }
      }

      nextRound();
    }
  });
})();
