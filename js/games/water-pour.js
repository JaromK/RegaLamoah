/* מזיגת מים — jugs of different sizes, a tap and a sink: reach exactly the target amount of water
   (executive function, planning). Every puzzle is built with a full search, so the fewest moves is known.
   Untimed. */
(function () {
  'use strict';

  /* Level 1–50: n = jugs, capMax = biggest jug, lo…hi = fewest moves needed, tap = a tap and a sink exist
     (otherwise the water is already in the jugs and may only be poured), named = the target must be in one
     given jug, slack = extra moves still counted as success. */
  function spec(level) {
    var L = Math.max(1, Math.min(50, level));
    var s;
    if (L <= 4) s = { n: 2, capMax: 6, lo: 2, hi: 4, any: true };   // any target in the range: more different riddles
    else if (L <= 9) s = { n: 2, capMax: 8, lo: 3, hi: 4, any: true };
    else if (L <= 14) s = { n: 2, capMax: 9, lo: 4, hi: 6 };
    else if (L <= 20) s = { n: 2, capMax: 11, lo: 5, hi: 8 };
    else if (L <= 26) s = { n: 3, capMax: 8, lo: 4, hi: 6 };
    else if (L <= 32) s = { n: 3, capMax: 10, lo: 5, hi: 7 };
    else if (L <= 40) s = { n: 3, capMax: 12, lo: 6, hi: 9 };
    else if (L <= 50) s = { n: 3, capMax: 12, lo: 8, hi: 12 };
    else s = { n: 3, capMax: L <= 75 ? 13 : 15, lo: 9, hi: L <= 75 ? 13 : 15 }; // 51–100: bigger jugs, longer plans
    s.tap = !(L >= 36 && L % 2 === 0);      // from 36, every other level: no tap, only pouring
    s.named = (L >= 17 && L <= 20) || (L >= 29 && L % 3 !== 0) || L >= 41;
    s.slack = L <= 8 ? 4 : L <= 18 ? 3 : L <= 30 ? 2 : 1;
    return s;
  }

  function key(a) { return a.join(','); }

  /* All moves from state a: fill i, empty i, pour i→j (until i is empty or j is full). */
  function moves(caps, a, tap) {
    var out = [];
    for (var i = 0; i < a.length; i++) {
      if (tap && a[i] < caps[i]) out.push({ t: 'fill', i: i });
      if (tap && a[i] > 0) out.push({ t: 'empty', i: i });
      for (var j = 0; j < a.length; j++) if (i !== j && a[i] > 0 && a[j] < caps[j]) out.push({ t: 'pour', i: i, j: j });
    }
    return out;
  }
  function apply(caps, a, m) {
    var b = a.slice();
    if (m.t === 'fill') b[m.i] = caps[m.i];
    else if (m.t === 'empty') b[m.i] = 0;
    else { var x = Math.min(b[m.i], caps[m.j] - b[m.j]); b[m.i] -= x; b[m.j] += x; }
    return b;
  }
  function isGoal(a, target) {
    if (target.jug >= 0) return a[target.jug] === target.T;
    return a.indexOf(target.T) >= 0;
  }

  /* Breadth-first search from a; returns the fewest moves to the goal and that path (or null). */
  function solve(caps, a, tap, target) {
    if (isGoal(a, target)) return { d: 0, path: [] };
    var seen = {}, q = [a], prev = {};
    seen[key(a)] = true;
    for (var h = 0; h < q.length; h++) {
      var s = q[h], ms = moves(caps, s, tap);
      for (var k = 0; k < ms.length; k++) {
        var b = apply(caps, s, ms[k]), kb = key(b);
        if (seen[kb]) continue;
        seen[kb] = true; prev[kb] = { from: s, m: ms[k] };
        if (isGoal(b, target)) {
          var path = [], cur = b;
          while (key(cur) !== key(a)) { var p = prev[key(cur)]; path.unshift(p.m); cur = p.from; }
          return { d: path.length, path: path };
        }
        q.push(b);
      }
    }
    return null;
  }

  /* Distances from the start to every reachable state. */
  function distances(caps, a, tap) {
    var dist = {}, q = [a];
    dist[key(a)] = 0;
    for (var h = 0; h < q.length; h++) {
      var s = q[h], ms = moves(caps, s, tap);
      for (var k = 0; k < ms.length; k++) {
        var b = apply(caps, s, ms[k]), kb = key(b);
        if (dist[kb] === undefined) { dist[kb] = dist[key(s)] + 1; q.push(b); }
      }
    }
    return { dist: dist, states: q };
  }

  function makePuzzle(sp, rnd) {
    for (var relax = 0; relax < 6; relax++) {
      var lo = Math.max(2, sp.lo - relax), hi = sp.hi + relax;
      for (var tries = 0; tries < 120; tries++) {
        var pool = [];
        for (var c = 2; c <= sp.capMax; c++) pool.push(c);
        var caps = rnd.shuffle(pool).slice(0, sp.n).sort(function (x, y) { return x - y; });
        if (caps[caps.length - 1] < sp.capMax - 2) continue; // keep the big jug big
        var start = caps.map(function () { return 0; });
        if (!sp.tap) {
          // the biggest jug starts full, sometimes another jug holds some water too
          start[sp.n - 1] = caps[sp.n - 1];
          if (sp.n > 2 && rnd.randInt(0, 1)) start[0] = rnd.randInt(1, caps[0]);
        }
        var D = distances(caps, start, sp.tap), cands = [];
        var best = {}; // "T" or "T@k" → fewest moves
        D.states.forEach(function (s) {
          var d = D.dist[key(s)];
          s.forEach(function (v, k) {
            if (v <= 0) return;
            if (!sp.named) { if (best[v] === undefined || d < best[v]) best[v] = d; }
            else if (v < caps[k] && v !== start[k]) { var kk = v + '@' + k; if (best[kk] === undefined || d < best[kk]) best[kk] = d; }
          });
        });
        Object.keys(best).forEach(function (t) {
          var d = best[t];
          if (d < lo || d > hi) return;
          var parts = t.split('@');
          var target = { T: Number(parts[0]), jug: parts.length > 1 ? Number(parts[1]) : -1 };
          if (target.jug < 0 && start.indexOf(target.T) >= 0) return;
          cands.push({ target: target, d: d });
        });
        if (!cands.length) continue;
        // prefer the harder ones of the range
        cands.sort(function (x, y) { return y.d - x.d; });
        var top = sp.any ? cands : cands.filter(function (x) { return x.d >= cands[0].d - 1; });
        var pick = rnd.pick(top);
        return { caps: caps, start: start, tap: sp.tap, target: pick.target, opt: pick.d };
      }
    }
    return null;
  }

  var css = [
    '.wtp-wrap{display:flex;flex-direction:column;align-items:center;gap:.7rem;width:100%;}',
    '.wtp-goal{background:var(--c-blue-soft);border-radius:var(--radius);padding:.35rem .7rem;text-align:center;font-weight:800;font-size:1.2rem;line-height:1.35;width:100%;}',
    '.wtp-goal b{font-family:var(--font-display);font-size:1.6rem;color:var(--c-blue);}',
    '.wtp-count{font-weight:700;color:var(--ink-soft);font-size:1.05rem;}',
    '.wtp-jugs{display:flex;justify-content:center;align-items:flex-end;gap:.9rem;width:100%;direction:rtl;}',
    '.wtp-jugbtn{display:flex;flex-direction:column;align-items:center;gap:.25rem;background:none;border:0;padding:.35rem .3rem;border-radius:var(--radius);cursor:pointer;color:var(--ink);font:inherit;min-width:5.6rem;touch-action:none;}',
    '.wtp-jug{position:relative;width:5rem;border:4px solid var(--ink);border-top:0;border-radius:0 0 14px 14px;background:var(--surface);overflow:hidden;',
    'background-image:repeating-linear-gradient(to top,transparent 0,transparent calc(var(--u) - 2px),var(--line) calc(var(--u) - 2px),var(--line) var(--u));}',
    '.wtp-water{position:absolute;left:0;right:0;bottom:0;background:var(--c-blue);transition:height .35s;',
    'background-image:repeating-linear-gradient(to top,transparent 0,transparent calc(var(--u) - 2px),var(--c-blue-soft) calc(var(--u) - 2px),var(--c-blue-soft) var(--u));opacity:.9;}',
    '.wtp-amt{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-family:var(--font-display);font-weight:900;font-size:2rem;color:var(--ink);',
    'text-shadow:0 0 4px var(--surface),0 0 4px var(--surface);}',
    '.wtp-cap{font-weight:800;font-size:1.1rem;}',
    '.wtp-jugbtn.is-sel{background:var(--sun-soft);box-shadow:0 0 0 4px var(--sun);}',
    '.wtp-jugbtn.is-sel .wtp-jug{transform:translateY(-6px);}',
    '.wtp-jugbtn.is-hint{box-shadow:0 0 0 4px var(--c-purple);}',
    '.wtp-jugbtn.is-goal .wtp-cap{background:var(--c-yellow);color:var(--c-on-yellow);border-radius:999px;padding:0 .55rem;}',
    '.wtp-jugbtn.is-done .wtp-jug{border-color:var(--c-green);}',
    '.wtp-jugbtn.is-lifted{opacity:.35;}',
    '.wtp-jugbtn.is-over,.wtp-row .btn.is-over{background:var(--sun-soft);box-shadow:0 0 0 4px var(--sun);}',
    '.wtp-ghost{position:fixed;z-index:60;pointer-events:none;opacity:.9;margin:0;}',
    '.wtp-row{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;width:100%;}',
    '.wtp-row .btn{min-height:3.2rem;padding-inline:.7rem;font-size:1.1rem;flex:0 1 auto;white-space:nowrap;}',
    '.wtp-actions{flex-wrap:nowrap;gap:.4rem;}',
    '.wtp-c1 .wtp-wrap{gap:.35rem;}.wtp-c1 .wtp-goal{padding-block:.15rem;line-height:1.25;}.wtp-c1 .wtp-jugbtn{padding-block:.15rem;}',
    '.wtp-c1 .wtp-row .btn{min-height:2.5rem;padding-block:.15rem;}',
    '.wtp-row .btn.is-hint{box-shadow:0 0 0 4px var(--c-purple);}'
  ].join('');

  BrainGames.register({
    id: 'water-pour',
    maxLevel: 100,
    name: 'מזיגת מים',
    skill: 'executive',
    tagline: 'מזגו בין הכדים עד שתגיעו בדיוק לכמות הנכונה',
    benefit: 'תכנון כמה צעדים קדימה וגמישות מחשבתית',
    instructions: [
      'יש כדים בגדלים שונים. המטרה: להגיע בדיוק לכמות המים שכתובה למעלה.',
      'גררו כד אל כד אחר כדי למזוג אליו, או לחצו על כד ואז על כד אחר. מוזגים עד שהכד הראשון מתרוקן או שהשני מתמלא.',
      'אפשר גם למלא כד מהברז או לרוקן אותו לכיור, בכפתורים שמתחת לכדים (או לגרור כד אל "רוקנו לכיור").',
      'אין שעון. יש "בטל", "התחלה מחדש" ו"רמז".'
    ],
    css: css,
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, moves: moves, apply: apply, isGoal: isGoal },
    tutorial: BrainGames.followTutorial('יש כדים בגדלים שונים. מוזגים מכד לכד עד שהכד מתמלא או שהראשון מתרוקן. המטרה: בדיוק כמות המים שכתובה למעלה. אפשר גם למלא כד מהברז או לרוקן אותו לכיור, בכפתורים שמתחת לכדים.', 'לחצו על הכד המסומן, ואז על הכד המסומן שאליו מוזגים.', 'הצלחתם! טיפ: כד קטן ומלא עוזר למדוד כמויות.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = 3, round = 0, good = 0;
      var seenRiddle = {}, seenJugs = {};

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' חידות במספר מהלכים טוב' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        // never the same riddle twice in one game: same jugs, same start and same goal count as the same
        var P = null, fallback = null;
        for (var t = 0; t < 30 && !P; t++) {
          var Q = ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, function (q) { return q.caps.join(',') + '|' + q.start.join(',') + '|' + q.target.T + '@' + q.target.jug; }, 6); // not played lately
          if (!Q) continue;
          fallback = fallback || Q;
          var k = Q.caps.join(',') + '|' + Q.start.join(',') + '|' + Q.target.T + '@' + Q.target.jug;
          var jugs = Q.caps.join(',');
          if (seenRiddle[k] || (t < 20 && seenJugs[jugs])) continue; // a different set of jugs when possible
          seenRiddle[k] = true; seenJugs[jugs] = true; P = Q;
        }
        play(P || fallback);
      }

      function play(P) {
        root.innerHTML = '';
        var caps = P.caps, n = caps.length, cur = P.start.slice(), hist = [], sel = -1, hints = 0, done = false;
        var big = caps[n - 1];
        var unit = Math.max(14, Math.min(40, Math.floor(190 / big)));
        var T = P.target.T;
        var goalText = P.target.jug >= 0
          ? ['המטרה: בדיוק ', el('b', null, String(T)), ' ליטר בכד של ' + caps[P.target.jug] + ' ליטר']
          : ['המטרה: בדיוק ', el('b', null, String(T)), ' ליטר בכד כלשהו'];
        var countEl = el('div', { class: 'wtp-count' });
        var goal = el('div', { class: 'wtp-goal' }, [el('div', null, goalText), countEl]);
        var jugBtns = [], waters = [], amts = [], jugEls = [];
        var dragged = false; // a drag just ended: ignore the click that follows it
        for (var i = 0; i < n; i++) (function (i) {
          waters[i] = el('div', { class: 'wtp-water', style: { '--u': unit + 'px' } });
          amts[i] = el('div', { class: 'wtp-amt' });
          var jug = el('div', { class: 'wtp-jug', style: { height: caps[i] * unit + 'px', '--u': unit + 'px' } }, [waters[i], amts[i]]);
          jugEls[i] = jug;
          jugBtns[i] = el('button', { class: 'wtp-jugbtn' + (P.target.jug === i ? ' is-goal' : ''), type: 'button',
            onclick: function () { if (dragged) { dragged = false; return; } tapJug(i); } },
            [jug, el('div', { class: 'wtp-cap' }, 'כד ' + caps[i] + ' ל׳')]);
          jugBtns[i].addEventListener('pointerdown', function (e) { startDrag(e, i); });
        })(i);
        var jugs = el('div', { class: 'wtp-jugs' }, jugBtns);
        var fillBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: function () { tapTap('fill'); } }, 'מלאו מהברז');
        var emptyBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: function () { tapTap('empty'); } }, 'רוקנו לכיור');
        var tapRow = P.tap ? el('div', { class: 'wtp-row' }, [fillBtn, emptyBtn]) : null;
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, 'בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'התחלה מחדש');
        var hintBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: hint }, 'רמז');
        var actions = el('div', { class: 'wtp-row wtp-actions' }, [undoBtn, resetBtn, hintBtn]);
        var wrap = el('div', { class: 'wtp-wrap' }, [goal, jugs, tapRow, actions]);
        root.appendChild(wrap);
        var baseStatus = P.tap ? 'גררו כד אל כד אחר, או בחרו כד ואז לאן למזוג' : 'אין ברז: רק מוזגים מכד לכד (גררו או בחרו)';
        ctx.setStatus(baseStatus);
        draw();
        // a short phone: the jugs get lower (by just as much as the page is too tall), never below 14px a litre
        function setUnit(u2) {
          jugEls.forEach(function (j, k) { j.style.height = caps[k] * u2 + 'px'; j.style.setProperty('--u', u2 + 'px'); });
          waters.forEach(function (w) { w.style.setProperty('--u', u2 + 'px'); });
        }
        function fitJugs() {
          if (!wrap.isConnected) return;
          root.classList.remove('wtp-c1');
          setUnit(unit); // from the full height again (the screen may have changed)
          var u2 = unit;
          for (var k = 0; k < 4; k++) { // smaller jugs while the page is taller than the screen (not below 11px a litre)
            var over = document.documentElement.scrollHeight - window.innerHeight;
            if (over <= 0 || u2 <= 11) break;
            u2 = Math.max(11, u2 - Math.ceil(over / big)); setUnit(u2);
          }
          if (document.documentElement.scrollHeight > window.innerHeight + 1) root.classList.add('wtp-c1'); // last: tighter gaps, lower buttons
        }
        setTimeout(fitJugs, 0);
        ctx.onScreenChange(wrap, fitJugs, 'wtp-jugs');

        function clearHint() { wrap.querySelectorAll('.is-hint').forEach(function (b) { b.classList.remove('is-hint'); }); }
        function draw() {
          for (var i = 0; i < n; i++) {
            waters[i].style.height = (cur[i] / caps[i] * 100) + '%';
            amts[i].textContent = String(cur[i]);
            jugBtns[i].classList.toggle('is-sel', i === sel && !done);
            jugBtns[i].disabled = done;
          }
          countEl.textContent = 'מהלכים: ' + hist.length + ' · אפשר ב-' + P.opt;
          fillBtn.disabled = done || sel < 0 || cur[sel] === caps[sel];
          emptyBtn.disabled = done || sel < 0 || cur[sel] === 0;
          undoBtn.disabled = resetBtn.disabled = done || !hist.length;
          hintBtn.disabled = done;
        }
        function doMove(m) {
          hist.push(cur);
          cur = apply(caps, cur, m);
          sel = -1;
          clearHint();
          ctx.sound('tap');
          ctx.setStatus(baseStatus);
          draw();
          check();
        }
        function tapJug(i) {
          if (done) return;
          if (sel < 0) {
            if (!P.tap && cur[i] === 0) { ctx.setStatus('הכד הזה ריק. בחרו כד שיש בו מים'); return; }
            sel = i; ctx.sound('tap');
            ctx.setStatus(P.tap ? 'לחצו על כד אחר, או מלאו / רוקנו' : 'לחצו על הכד שאליו מוזגים');
            draw(); return;
          }
          if (sel === i) { sel = -1; ctx.setStatus(baseStatus); draw(); return; }
          if (cur[sel] === 0) { ctx.setStatus('הכד שבחרתם ריק, אין מה למזוג'); sel = i; draw(); return; }
          if (cur[i] === caps[i]) { ctx.setStatus('הכד הזה כבר מלא'); return; }
          doMove({ t: 'pour', i: sel, j: i });
        }
        /* Drag a jug onto another jug to pour into it, or onto the sink button to empty it (tapping still works). */
        function startDrag(e, from) {
          if (done || e.button > 0 || cur[from] === 0) return; // an empty jug: a tap (it says why)
          var x0 = e.clientX, y0 = e.clientY, ghost = null, src = jugBtns[from], over = null;
          var r = src.getBoundingClientRect();
          function targetAt(x, y) {
            var under = document.elementFromPoint(x, y);
            if (!under) return null;
            var b = under.closest('.wtp-jugbtn');
            if (b && b !== src && jugBtns.indexOf(b) >= 0) return b;
            if (P.tap && (under === emptyBtn || emptyBtn.contains(under))) return emptyBtn;
            return null;
          }
          function setOver(t) {
            if (over === t) return;
            if (over) over.classList.remove('is-over');
            over = t;
            if (over) over.classList.add('is-over');
          }
          function move(ev) {
            if (!ghost) {
              if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 10) return;
              ghost = src.cloneNode(true);
              ghost.className = 'wtp-jugbtn wtp-ghost';
              ghost.style.width = r.width + 'px';
              document.body.appendChild(ghost);
              src.classList.add('is-lifted');
              sel = -1; clearHint(); draw();
            }
            ev.preventDefault();
            ghost.style.left = (ev.clientX - r.width / 2) + 'px';
            ghost.style.top = (ev.clientY - r.height / 2) + 'px';
            setOver(targetAt(ev.clientX, ev.clientY));
          }
          function up(ev) {
            document.removeEventListener('pointermove', move);
            document.removeEventListener('pointerup', up);
            document.removeEventListener('pointercancel', up);
            if (!ghost) return; // it was a tap: the click handler takes it
            ghost.remove();
            src.classList.remove('is-lifted');
            setOver(null);
            dragged = true;
            setTimeout(function () { dragged = false; }, 400);
            if (done || ev.type === 'pointercancel') return;
            var t = targetAt(ev.clientX, ev.clientY);
            if (!t) return;
            if (t === emptyBtn) { doMove({ t: 'empty', i: from }); return; }
            var to = jugBtns.indexOf(t);
            if (cur[to] === caps[to]) { ctx.setStatus('הכד הזה כבר מלא'); return; }
            doMove({ t: 'pour', i: from, j: to });
          }
          document.addEventListener('pointermove', move, { passive: false });
          document.addEventListener('pointerup', up);
          document.addEventListener('pointercancel', up);
        }
        function tapTap(t) {
          if (done || sel < 0) return;
          doMove({ t: t, i: sel });
        }
        function undo() { if (done || !hist.length) return; cur = hist.pop(); sel = -1; clearHint(); ctx.setStatus(baseStatus); draw(); }
        function reset() { if (done) return; cur = P.start.slice(); hist = []; sel = -1; clearHint(); ctx.setStatus(baseStatus); draw(); }
        var tutMemo = { k: null, v: null }; // the next move, worked out once per position
        root.__tutSay = function () { // why: the move in words, and the sum that reaches the target
          if (done) return null;
          var r0 = solve(caps, cur, P.tap, P.target), m0 = r0 && r0.path.length ? r0.path[0] : null;
          if (!m0) return null;
          var what = m0.t === 'pour' ? 'מוזגים מכד ' + caps[m0.i] + ' לכד ' + caps[m0.j] : m0.t === 'fill' ? 'ממלאים את כד ' + caps[m0.i] + ' מהברז' : 'מרוקנים את כד ' + caps[m0.i];
          var how = sel !== m0.i ? 'בחרו את כד ' + caps[m0.i] + ' (מסומן)' : m0.t === 'pour' ? 'עכשיו לחצו על כד ' + caps[m0.j] : 'עכשיו לחצו על הכפתור המסומן';
          return what + '. ' + idea() + ' ' + how + '.';
        };
        root.__tutNext = function () { // "לימוד הכללים": the jug or button to tap next
          if (done) return null;
          var k = cur.join(',') + '|' + sel;
          if (tutMemo.k !== k) {
            var r0 = solve(caps, cur, P.tap, P.target), m0 = r0 && r0.path.length ? r0.path[0] : null, v = null;
            if (m0) v = sel !== m0.i ? (sel >= 0 ? jugBtns[sel] : jugBtns[m0.i]) : m0.t === 'pour' ? jugBtns[m0.j] : m0.t === 'fill' ? fillBtn : emptyBtn;
            tutMemo = { k: k, v: v };
          }
          return tutMemo.v;
        };
        /* a hint: the next pour (or fill, or empty) of the shortest way (purple: the jugs, and the button), why (the sum
           behind the target, on the first hint), and how to tap */
        function hint() {
          if (done) return;
          var res = solve(caps, cur, P.tap, P.target);
          if (!res || !res.path.length) return;
          hints++;
          clearHint();
          var m = res.path[0], J = function (i) { return 'כד ' + caps[i]; };
          var after = apply(caps, cur, m), left = res.path.length - 1;
          var what = m.t === 'pour' ? 'מזגו מ' + J(m.i) + ' ל' + J(m.j) + ' (עד ש' + (after[m.i] === 0 ? J(m.i) + ' מתרוקן' : J(m.j) + ' מתמלא') + ')'
            : m.t === 'fill' ? 'מלאו את ' + J(m.i) + ' מהברז' : 'רוקנו את ' + J(m.i) + ' לכיור';
          var tap = m.t === 'pour' ? (sel === m.i ? 'לחצו על ' + J(m.j) + '.' : 'לחצו על ' + J(m.i) + ' ואז על ' + J(m.j) + '.')
            : (sel === m.i ? '' : 'לחצו על ' + J(m.i) + ' ואז ') + 'על "' + (m.t === 'fill' ? fillBtn : emptyBtn).textContent + '".';
          if (sel !== m.i) sel = -1;
          draw();
          jugBtns[m.i].classList.add('is-hint');
          if (m.t === 'pour') jugBtns[m.j].classList.add('is-hint');
          else (m.t === 'fill' ? fillBtn : emptyBtn).classList.add('is-hint');
          var why = !left ? 'אחרי זה יהיו בדיוק ' + T + ' ליטר'
            : (hints === 1 && idea() ? idea() + ' ' : '') + 'בדרך הקצרה ביותר, אחריו עוד ' + (left === 1 ? 'מהלך אחד' : left + ' מהלכים') + '.';
          ctx.setStatus('רמז: ' + what + '. ' + why + (/\.$/.test(why) ? ' ' : '. ') + tap.replace(/^על/, 'לחצו על'));
          setTimeout(fitJugs, 0);
        }
        var LRI = '\u2066', PDI = '\u2069'; // a sum reads left to right inside the Hebrew sentence
        function idea() {
          if (!P.tap) {
            var S = cur.reduce(function (x, y) { return x + y; }, 0);
            return 'יש תמיד ' + S + ' ליטר בסך הכול: כשבכד אחד ' + T + ', בשאר ' + (S - T) + '.';
          }
          /* the shortest sum of whole jugs that makes the target, only in a way that can really be poured:
             T = a × X − b × Y left in jug X (fill X, pour it into Y, empty Y when full, fill X when empty), or
             T = a × X + b × Y gathered in a third, big enough jug Z */
          var best = null;
          for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (i !== j) for (var a = 1; a <= 7; a++) for (var b = 0; b <= 7; b++) {
            var cost = a + b;
            if (best && cost >= best.cost) continue;
            if (b > 0 && a * caps[i] - b * caps[j] === T && T <= caps[i]) { best = { cost: cost, i: i, j: j, a: a, b: b, minus: true }; continue; }
            if (a * caps[i] + b * caps[j] !== T || (b === 0 && a === 1)) continue;
            for (var z = 0; z < n; z++) if (z !== i && (b === 0 || z !== j) && caps[z] >= T) { best = { cost: cost, i: i, j: j, a: a, b: b, z: z }; break; }
          }
          if (!best) return ''; // no short sum: the step and the moves left say enough
          function rep(v, k, sign) { var out = []; for (var q = 0; q < k; q++) out.push(v); return out.join(' ' + sign + ' '); }
          var expr = rep(caps[best.i], best.a, '+') + (best.b ? (best.minus ? ' − ' : ' + ') + rep(caps[best.j], best.b, best.minus ? '−' : '+') : '');
          var how = best.minus
            ? 'ממלאים את כד ' + caps[best.i] + ' ומוזגים ממנו לכד ' + caps[best.j] + '. כשכד ' + caps[best.j] + ' מלא מרוקנים אותו.'
            : 'אוספים בכד ' + caps[best.z] + ': מוזגים לתוכו כדים מלאים.';
          return 'חשבון: ' + LRI + expr + ' = ' + T + PDI + '. ' + how;
        }
        function check() {
          if (!isGoal(cur, P.target)) return;
          done = true;
          var ok = hints <= 1; // reached is a success, in any number of moves (user); the fewest is said, not demanded
          if (ok) good++;
          for (var i = 0; i < n; i++) if (cur[i] === T && (P.target.jug < 0 || P.target.jug === i)) jugBtns[i].classList.add('is-done');
          draw();
          var best = hist.length <= P.opt;
          var msg = ok ? (best ? 'מצוין! בדיוק ' + T + ' ליטר, במספר המהלכים הקטן ביותר' : 'כל הכבוד! ' + T + ' ליטר ב-' + hist.length + ' מהלכים. אפשר גם ב-' + P.opt + '.')
            : hints > 1 ? 'הגעתם ל-' + T + ' ליטר, בעזרת ' + hints + ' רמזים. בפעם הבאה נסו עם רמז אחד לכל היותר.' : 'הגעתם ל-' + T + ' ליטר ב-' + hist.length + ' מהלכים. אפשר היה ב-' + P.opt + '.';
          if (!ok) { // not counted, but reached: said warmly with the happy sound (user), and on after a tap
            actions.innerHTML = ''; if (tapRow) tapRow.remove();
            ctx.cheer('כל הכבוד, הגעתם ל-' + T + ' ליטר! 👏 ' + 'בפעם הבאה ננסה עם רמז אחד לכל היותר, כדי שייספר');
            ctx.next('ממשיכים ←', actions).then(nextRound); return;
          }
          ctx.setStatus(msg);
          ctx.feedback(ok, ok && best ? undefined : msg).then(function () {
            actions.innerHTML = '';
            if (tapRow) tapRow.remove();
            // the fewest: on at once; more: 'אפשר גם ב-' long enough to read; not counted: explained, and on after a tap
            if (ok) { ctx.wait(best ? 2500 : ctx.readMs(msg) + 1500).then(nextRound); return; }
            ctx.next('הבנתי, ממשיכים', actions).then(nextRound); return;
            var next = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { next.disabled = true; nextRound(); } },
              round >= ROUNDS ? 'לסיכום' : 'לחידה הבאה');
            actions.appendChild(next);
          });
        }
      }

      nextRound();
    }
  });
})();
