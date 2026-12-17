/* צפרדעים וארנבים — the classic "toads and frogs" riddle, made plain (logic, planning). Untimed.
   Rebuilt 2026-12-10 (user: "this entire frog game is not working well", chose "classic & clear"):
   - always the classic start: 🐸 frogs on one side, the empty stones in the middle, 🐇 rabbits on the other side;
     the goal is plain, swap sides (no goal picture needed);
   - one straight line: top to bottom on a phone (wide stones, big to tap), left to right on a computer;
   - every move is seen: a step slides, a jump hops over the other animal;
   - each animal only goes forward: a step to the empty stone in front of it, or a jump over one animal to an empty
     stone; any move is allowed, and when nothing can move the game marks who is not in place yet (↶ undo);
   - riddles differ by the number of frogs, rabbits and empty stones; the fewest moves (full search) is shown. */
(function () {
  'use strict';

  /* ---------- the riddle ----------
     A line of stones: frogs (A) go up the line, rabbits (B) down. The start: all frogs before all rabbits, the empty
     stones anywhere (between the frogs, between the rabbits, in the middle or at the ends: user 2026-12-10, "I see the
     same boards over and over"). The goal: every rabbit before every frog (they swapped sides), whatever the stones. */
  function moves(s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === '.') continue;
      var d = c === 'A' ? 1 : -1, j = i + d, k = i + 2 * d;
      if (j < 0 || j >= s.length) continue;
      if (s[j] === '.') out.push({ from: i, to: j, jump: false });
      else if (k >= 0 && k < s.length && s[k] === '.') out.push({ from: i, to: k, jump: true, over: j });
    }
    return out;
  }
  function apply(s, m) { var a = s.split(''); a[m.to] = a[m.from]; a[m.from] = '.'; return a.join(''); }
  function isGoal(s) { return s.lastIndexOf('B') < s.indexOf('A'); }
  /* fewest moves from s to a goal (BFS) and the first move of one shortest way; null when it cannot be done */
  function solve(s) {
    if (isGoal(s)) return { d: 0, first: null };
    var prev = {}, q = [s], head = 0;
    prev[s] = null;
    while (head < q.length) {
      var cur = q[head++], ms = moves(cur);
      for (var i = 0; i < ms.length; i++) {
        var nx = apply(cur, ms[i]);
        if (nx in prev) continue;
        prev[nx] = { p: cur, m: ms[i] };
        if (isGoal(nx)) {
          var d = 0, k = nx, first = null;
          while (prev[k]) { first = prev[k].m; k = prev[k].p; d++; }
          return { d: d, first: first };
        }
        q.push(nx);
      }
    }
    return null;
  }

  /* 50 levels (user: "if we don't have too many options, let's create less levels"): stages by the fewest moves
     lo–hi, nLo–n stones, at least `min` frogs and `min` rabbits. Every stage has 40–200 different riddles. */
  function spec(level) {
    var L = Math.max(1, Math.min(50, level));
    var s;
    if (L <= 5) s = { lo: 3, hi: 6, nLo: 4, n: 7, min: 1 };
    else if (L <= 12) s = { lo: 7, hi: 10, nLo: 5, n: 8, min: 2 };
    else if (L <= 20) s = { lo: 10, hi: 13, nLo: 6, n: 9, min: 2 };
    else if (L <= 30) s = { lo: 13, hi: 16, nLo: 7, n: 9, min: 2 };
    else if (L <= 40) s = { lo: 16, hi: 19, nLo: 8, n: 9, min: 2 };
    else s = { lo: 19, hi: 30, nLo: 9, n: 10, min: 2 };
    s.rounds = L <= 2 ? 2 : 1;
    s.slack = L <= 5 ? 2 : 0; // extra moves that still count
    return s;
  }
  function makePuzzle(sp, rnd) {
    for (var t = 0; t < 600; t++) {
      var n = rnd.randInt(sp.nLo, sp.n), a = rnd.randInt(sp.min, n - sp.min - 1), b = rnd.randInt(sp.min, n - a - 1), h = n - a - b;
      if (b < sp.min || h < 1 || h > 4) continue;
      var dots = rnd.shuffle(Array.apply(null, Array(n)).map(function (_, i) { return i; })).slice(0, h), arr = [], left = a;
      for (var i = 0; i < n; i++) { if (dots.indexOf(i) >= 0) arr.push('.'); else if (left > 0) { arr.push('A'); left--; } else arr.push('B'); }
      var start = arr.join(''), r = solve(start);
      if (!r || r.d < sp.lo || r.d > sp.hi) continue;
      return { a: a, b: b, h: h, start: start, opt: r.d };
    }
    return null;
  }
  // what a riddle IS: the start, the same as its mirror image (turned round, frogs and rabbits swapped)
  function mirror(s) { return s.split('').reverse().map(function (c) { return c === 'A' ? 'B' : c === 'B' ? 'A' : '.'; }).join(''); }
  function riddleKey(P) { var m = mirror(P.start); return P.start < m ? P.start : m; }

  var MODEL = { spec: spec, makePuzzle: makePuzzle, riddleKey: riddleKey, solve: solve, moves: moves, apply: apply, isGoal: isGoal, mirror: mirror };

  // [name, plural, emoji, feminine]: צפרדע is feminine (יכולה, קופצת), ארנב masculine
  var NAME = { A: ['הצפרדע', 'הצפרדעים', '🐸', true], B: ['הארנב', 'הארנבים', '🐇', false] };
  function g(ch, f, m) { return NAME[ch][3] ? f : m; }

  var css = [
    '.fr-wrap{display:flex;flex-direction:column;align-items:center;gap:.5rem;width:100%;--st:3.6rem;}',
    '.fr-rule{width:100%;max-width:30rem;margin:0;padding:.35rem .6rem;border-radius:var(--radius-sm);background:var(--surface-2);border:2px solid var(--line);',
    'font-weight:700;font-size:1.02rem;line-height:1.4;text-align:center;}',
    '.fr-snug .fr-wrap{gap:.25rem;}.fr-snug .fr-pond{gap:.2rem;padding:.3rem;}',
    '.fr-count{font-weight:700;color:var(--ink-soft);font-size:1.05rem;text-align:center;}',
    '.fr-count b{color:var(--ink);}',
    /* the pond: a straight line of stones; the animals sit on top and move with a slide or a hop */
    '.fr-pond{position:relative;display:flex;gap:.3rem;padding:.45rem;border-radius:var(--radius);background:var(--c-blue-soft);direction:ltr;}',
    '.fr-pond.is-col{flex-direction:column;width:min(100%,19rem);}',
    '.fr-stone{flex:none;padding:0;cursor:pointer;border:3px solid #4f8a3c;background:radial-gradient(circle at 40% 35%,#d9f2c6,#9fd38a 60%,#6fae5a);}',
    '.fr-pond.is-row .fr-stone{width:var(--st);height:calc(var(--st) * 1.25);border-radius:45%;}',
    '.fr-pond.is-col .fr-stone{width:100%;height:var(--st);border-radius:999px;}',
    '.fr-stone.is-empty{background:radial-gradient(circle at 40% 35%,#eef7e6,#c9e6b8);border-style:dashed;}',
    '.fr-animal{position:absolute;display:flex;align-items:center;justify-content:center;pointer-events:none;',
    'width:calc(var(--st) * 1.12);height:calc(var(--st) * 1.12);border-radius:50%;background:var(--surface);z-index:1;',
    'transition:left .38s ease,top .38s ease;}',
    '.fr-pond.no-anim .fr-animal{transition:none;}',
    '.fr-animal.is-a{box-shadow:0 0 0 3px var(--c-green);}',
    '.fr-animal.is-b{box-shadow:0 0 0 3px var(--c-purple);}',
    '.fr-animal .fr-e{font-size:calc(var(--st) * .78);line-height:1;}',
    '.fr-animal .fr-dir{position:absolute;bottom:-.35rem;right:-.35rem;font-size:.85rem;font-weight:900;line-height:1;padding:.08rem .25rem;border-radius:999px;color:#fff;}',
    '.fr-animal.is-a .fr-dir{background:var(--c-green);}',
    '.fr-animal.is-b .fr-dir{background:var(--c-purple);}',
    '.fr-animal.is-hop{animation:frHop .38s ease;}',
    '@keyframes frHop{0%{transform:scale(1)}50%{transform:scale(1.45)}100%{transform:scale(1)}}',
    '.btn.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.fr-animal.is-tip{box-shadow:0 0 0 5px var(--c-purple),0 0 0 8px var(--surface);}',
    '.fr-animal.is-bad{box-shadow:0 0 0 5px var(--c-red),0 0 0 8px var(--surface);}',
    '.fr-stone.is-tipto{outline:4px dashed var(--c-purple);outline-offset:2px;}',
    '.fr-acts{display:flex;gap:.4rem;justify-content:center;width:100%;max-width:30rem;}',
    '.fr-acts .btn{min-height:3rem;padding-inline:.7rem;font-size:1.05rem;flex:1 1 0;white-space:nowrap;min-width:0;}',
    '.fr-wait{display:flex;justify-content:center;width:100%;}',
    '@media (max-width:899px){.fr-rule{order:-2;}.fr-count{order:-1;}}'
  ].join('');

  BrainGames.register({
    id: 'frogs-swap',
    name: 'צפרדעים וארנבים',
    skill: 'executive',
    isNew: true,
    maxLevel: 50,
    tagline: 'הצפרדעים והארנבים מחליפים צד',
    benefit: 'תכנון כמה צעדים קדימה',
    instructions: [
      '🐸 הצפרדעים בצד אחד, 🐇 הארנבים בצד השני, ויש אבנים ריקות. המטרה: שיחליפו צד, כלומר שכל הארנבים יעברו את כל הצפרדעים.',
      'כל חיה הולכת רק קדימה, לכיוון החץ שלה: צעד לאבן ריקה שממש לפניה, או קפיצה מעל חיה אחת לאבן ריקה שאחריה. לחצו על החיה כדי להזיז אותה.',
      'אם שתי חיות מאותו סוג נתקעות זו מול זו, אי אפשר להמשיך: "↶ בטל" מחזיר צעדים אחורה. כתוב בכמה צעדים אפשר.',
      'בכל לוח האבנים הריקות במקום אחר: באמצע, בין החיות או בקצוות. ככל שהרמה עולה יש יותר חיות. אין שעון.'
    ],
    css: css,
    _model: MODEL,
    /* the guided round: 2 frogs, an empty stone, 2 rabbits (8 moves): the trap first, then at each step the move that
       would get stuck now */
    tutorial: BrainGames.followTutorial('🐸 הצפרדעים ו-🐇 הארנבים צריכים להחליף צד. כל חיה הולכת רק קדימה, לכיוון החץ: צעד לאבן ריקה, או קפיצה מעל חיה אחת.',
      'לחצו על המסומן.', 'מצוין! החלפתם צד בלי להיתקע. הטריק: לא להעמיד שתי חיות מאותו סוג צמודות מול האבן הריקה, ולקפוץ כשאפשר.', { level: 1, before: [
        { say: 'המכשול: אם שתי חיות מאותו סוג עומדות צמודות זו מול זו, הן חוסמות זו את זו ואי אפשר להמשיך. בכל צעד נראה גם איזה צעד היה תוקע אותנו.', show: '.fr-pond' }] }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(50, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0, cleanup = null;

      function nextRound() {
        if (cleanup) { cleanup(); cleanup = null; }
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'החלפתם צד ב-' + good + ' מתוך ' + ROUNDS + (ROUNDS === 1 ? ' בריכה' : ' בריכות') });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? { a: 2, b: 2, h: 1, start: 'AA.BB', opt: solve('AA.BB').d }
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, riddleKey); // not a riddle played lately
        play(P);
      }

      function play(P, retry) { // retry: the same riddle again after it got stuck (it no longer counts)
        root.innerHTML = '';
        var n = P.start.length, cur = P.start, hist = [], hints = 0, mistakes = 0, done = false, busy = false;
        var tip = null, bad = {};
        var col = false; // a column (phone) or a row (computer)
        root.__fr = P; // read by the automated tests (with the position now)
        root.__frNow = function () { return cur; };

        var rule = el('p', { class: 'fr-rule' });
        var countEl = el('div', { class: 'fr-count', 'aria-live': 'polite' });
        var stones = [];
        for (var i = 0; i < n; i++) (function (i) {
          stones.push(el('button', { class: 'fr-stone', type: 'button', onclick: function () { tap(i); } }));
        })(i);
        var pond = el('div', { class: 'fr-pond no-anim' }, stones);
        // the animals: each keeps its own element, so a move can slide or hop
        var animals = [];
        for (i = 0; i < n; i++) if (P.start[i] !== '.') {
          var ch = P.start[i];
          var a = { ch: ch, at: i, el: el('div', { class: 'fr-animal is-' + ch.toLowerCase(), 'aria-hidden': 'true' },
            [el('span', { class: 'fr-e' }, NAME[ch][2]), el('span', { class: 'fr-dir' }, '')]) };
          animals.push(a); pond.appendChild(a.el);
        }
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var acts = el('div', { class: 'fr-acts' }, [undoBtn, resetBtn, hintBtn]);
        var waitRow = el('div', { class: 'fr-wait', hidden: true });
        var wrap = el('div', { class: 'fr-wrap' }, [pond]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [rule, countEl, acts, waitRow]));
        cleanup = function () { root.classList.remove('g-split'); };
        var baseStatus = 'לחצו על חיה כדי להזיז אותה'; // on a phone: the rule itself (set by layout)

        function animalAt(i) { for (var k = 0; k < animals.length; k++) if (animals[k].at === i) return animals[k]; return null; }
        function layout() {
          col = window.innerWidth < 640;
          pond.classList.toggle('is-col', col);
          pond.classList.toggle('is-row', !col);
          rule.textContent = '🐸 הולכות רק ימינה, 🐇 רק שמאלה: צעד לאבן ריקה, או קפיצה מעל חיה אחת. המטרה: כל הארנבים משמאל לכל הצפרדעים.';
          // a phone: no rule card (the line of stones needs the height); the line on top says the rule
          rule.hidden = col;
          baseStatus = col ? '🐸 רק למטה, 🐇 רק למעלה, עד שכל 🐇 מעל כל 🐸' : 'לחצו על חיה כדי להזיז אותה';
          animals.forEach(function (a) { a.el.querySelector('.fr-dir').textContent = a.ch === 'A' ? (col ? '↓' : '→') : (col ? '↑' : '←'); });
        }
        // put every animal over its stone (the stones' places come from the layout)
        function place() {
          animals.forEach(function (a) {
            var s = stones[a.at], w = a.el.offsetWidth || 40, h = a.el.offsetHeight || 40;
            a.el.style.left = (s.offsetLeft + (s.offsetWidth - w) / 2) + 'px';
            a.el.style.top = (s.offsetTop + (s.offsetHeight - h) / 2) + 'px';
          });
        }
        function draw() {
          stones.forEach(function (s, i) {
            s.className = 'fr-stone' + (cur[i] === '.' ? ' is-empty' : '') + (tip && tip.to === i ? ' is-tipto' : '');
            s.setAttribute('aria-label', cur[i] === '.' ? 'אבן ריקה' : NAME[cur[i]][0]);
          });
          animals.forEach(function (a) {
            a.el.classList.toggle('is-tip', !!(tip && tip.from === a.at));
            a.el.classList.toggle('is-bad', !!bad[a.at]);
          });
          countEl.innerHTML = '';
          countEl.appendChild(el('span', null, ['צעדים: ', el('b', null, String(hist.length)), ' · אפשר ב-' + P.opt]));
          undoBtn.disabled = resetBtn.disabled = done || busy || !hist.length;
          hintBtn.disabled = done || busy;
        }

        function tap(i) {
          if (done || busy) return;
          var ms = moves(cur), m = null;
          if (cur[i] !== '.') {
            m = ms.filter(function (x) { return x.from === i; })[0];
            if (!m) {
              var ch = cur[i];
              ctx.setStatus(NAME[ch][0] + g(ch, ' לא יכולה לזוז: לפניה', ' לא יכול לזוז: לפניו') + ' אין אבן ריקה, ואי אפשר לקפוץ מעל יותר מחיה אחת.');
              return;
            }
          } else { // an empty stone: the one animal that can come here comes
            var to = ms.filter(function (x) { return x.to === i; });
            if (to.length !== 1) { ctx.setStatus(to.length ? 'שתי חיות יכולות להגיע לכאן: לחצו על החיה שתזוז.' : 'אף חיה לא יכולה להגיע לאבן הזאת עכשיו.'); return; }
            m = to[0];
          }
          go(m);
        }
        function go(m) {
          hist.push({ s: cur, m: m });
          var a = animalAt(m.from);
          cur = apply(cur, m);
          a.at = m.to;
          tip = null; bad = {}; undoBtn.classList.remove('is-tip');
          if (m.jump) { a.el.classList.remove('is-hop'); void a.el.offsetWidth; a.el.classList.add('is-hop'); }
          place();
          ctx.sound('tap');
          ctx.setStatus(baseStatus);
          draw();
          if (isGoal(cur)) { busy = true; ctx.wait(450).then(win); return; } // after the last move is seen
          /* any move is allowed: only when nothing can move does the game say who is not in place yet */
          if (!moves(cur).length) {
            mistakes++;
            var wrongA = 0, wrongB = 0;
            // not past each other yet: a frog with a rabbit after it, a rabbit with a frog before it
            var lastB = cur.lastIndexOf('B'), firstA = cur.indexOf('A');
            for (var i = 0; i < n; i++) {
              if (cur[i] === 'A' && i < lastB) { bad[i] = true; wrongA++; }
              if (cur[i] === 'B' && i > firstA) { bad[i] = true; wrongB++; }
            }
            var parts = [];
            if (wrongA) parts.push(wrongA === 1 ? 'צפרדע אחת' : wrongA + ' צפרדעים');
            if (wrongB) parts.push(wrongB === 1 ? 'ארנב אחד' : wrongB + ' ארנבים');
            var who = parts.reduce(function (acc, x, k) { return k ? acc + (/^[0-9]/.test(x) ? ' ו-' : ' ו') + x : x; }, '');
            ctx.sound('bad');
            ctx.setStatus('נתקעתם: אף חיה לא יכולה לזוז. ' + who + ' (באדום) עוד לא ' + (wrongA + wrongB === 1 ? 'בצד שלה' : 'בצד שלהם') + '. לחצו "↶ בטל" כדי לחזור צעדים אחורה.');
            draw();
          }
        }
        function undo() {
          if (done || busy || !hist.length) return;
          var last = hist.pop();
          var a = animalAt(last.m.to); // the animal that moved goes back
          if (a) a.at = last.m.from;
          cur = last.s; tip = null; bad = {};
          // after the hint's "tap ↶ בטל k times": the hint stays until there is a way again
          if (!undoBtn.classList.contains('is-tip') || solve(cur)) { undoBtn.classList.remove('is-tip'); ctx.setStatus(baseStatus); }
          place(); draw();
        }
        function reset() {
          if (done || busy || !hist.length) return;
          while (hist.length) { var last = hist.pop(), a = animalAt(last.m.to); if (a) a.at = last.m.from; }
          cur = P.start; tip = null; bad = {}; undoBtn.classList.remove('is-tip');
          place(); ctx.setStatus(baseStatus); draw();
        }

        /* a hint: the move to make (purple: the animal, dashed: its stone) and why; when no way is left, how many times to
           tap "↶ בטל" (purple) to get back to where there is one */
        function hint() {
          if (done || busy) return;
          hints++; tip = null; bad = {};
          var r = solve(cur);
          if (!r) {
            var k = 1;
            while (k < hist.length && !solve(hist[hist.length - k].s)) k++;
            undoBtn.classList.add('is-tip');
            ctx.setStatus('רמז: מכאן כבר אי אפשר להחליף צד: בכל המשך, חיות ייתקעו זו מול זו. ' +
              (k === 1 ? 'לחצו "↶ בטל" פעם אחת' : 'לחצו "↶ בטל" ' + k + ' פעמים') + ', ומשם יש דרך.');
            draw();
            return;
          }
          tip = r.first;
          var hc = cur[r.first.from];
          var others = moves(cur).filter(function (m) { return !(m.from === r.first.from && m.to === r.first.to); });
          var okOthers = others.filter(function (m) { return !!solve(apply(cur, m)); }).length;
          var who = NAME[hc][0] + g(hc, ' המסומנת ', ' המסומן ') + (r.first.jump ? g(hc, 'קופצת', 'קופץ') : g(hc, 'צועדת', 'צועד')) + ' לאבן המקווקוות';
          var why = !others.length ? 'זה הצעד היחיד שאפשר עכשיו'
            : !okOthers ? (others.length === 1 ? 'הצעד האחר שאפשר עכשיו' : 'כל צעד אחר שאפשר עכשיו') + ' מוביל למצב שבו חיות נתקעות זו מול זו'
            : 'אחרי הצעד הזה עוד אפשר להחליף צד ב-' + (r.d - 1 === 1 ? 'צעד אחד' : (r.d - 1) + ' צעדים');
          ctx.setStatus('רמז: ' + who + ': ' + why + '. לחצו ' + g(hc, 'עליה', 'עליו') + '.');
          draw(); setTimeout(function () { fitW = 0; fit(); }, 0);
        }

        function win() {
          done = true; busy = false; draw();
          var ok = hints <= 1 && !mistakes; // done is a success, in any number of moves (user); the fewest is said, not demanded
          if (ok && !retry) good++; // the level's score counts the first try only
          var best = hist.length <= P.opt;
          var msg = ok ? (best ? 'מצוין! החלפתם צד בכמה שפחות צעדים' : 'כל הכבוד! החלפתם צד ב-' + hist.length + ' צעדים. אפשר גם ב-' + P.opt + '.') + (retry ? ' (בניסיון השני)' : '')
            : mistakes ? 'הצלחתם להחליף צד! באמצע החיות נתקעו, ותיקנתם. בפעם הבאה נסו בלי להיתקע.'
            : hints > 1 ? 'הצלחתם להחליף צד, בעזרת ' + hints + ' רמזים. בפעם הבאה נסו עם רמז אחד לכל היותר.'
            : 'הצלחתם להחליף צד ב-' + hist.length + ' צעדים. אפשר היה ב-' + P.opt + '.';
          if (!ok) { // done, but not counted: said warmly with the happy sound (user), no pop-up (it would cover the button)
            ctx.cheer('כל הכבוד, החלפתם צד! 👏 ' + (mistakes ? 'בפעם הבאה ננסה בלי להיתקע' : 'בפעם הבאה ננסה עם רמז אחד לכל היותר') + ', כדי שייספר');
            acts.hidden = true;
            ctx.next('ממשיכים ←', waitRow).then(nextRound);
            return;
          }
          ctx.setStatus(msg);
          // a success: praise and on by itself ("אפשר גם ב-" long enough to read); not counted: no pop-up, the reason
          // stays in the status line until the button
          (ok ? ctx.feedback(true, best ? undefined : msg) : (ctx.sound('bad'), Promise.resolve())).then(function () {
            if (ok) { ctx.wait(best ? ctx.SOLVED_MS : ctx.readMs(msg) + 1500).then(nextRound); return; }
            acts.hidden = true;
            ctx.next('הבנתי, ממשיכים', waitRow).then(nextRound);
          });
        }

        /* "לימוד הכללים": the animal of a shortest way, and the move that would get stuck now */
        root.__tutNext = function () {
          if (done || busy) return null;
          var r = solve(cur);
          return r && r.first ? stones[r.first.from] : null;
        };
        root.__tutSay = function () {
          if (done || busy) return null;
          var r = solve(cur);
          if (!r || !r.first) return null;
          var f = r.first, ch = cur[f.from];
          var said = NAME[ch][0] + (f.jump ? g(ch, ' קופצת מעל ', ' קופץ מעל ') + NAME[cur[f.over]][0] + ' לאבן הריקה.' : g(ch, ' צועדת', ' צועד') + ' קדימה לאבן הריקה.');
          var trap = moves(cur).filter(function (m) { return (m.from !== f.from || m.to !== f.to) && !solve(apply(cur, m)); })[0];
          if (trap) {
            var tc = cur[trap.from], other = tc === ch ? NAME[tc][0] + ' ' + g(tc, 'האחרת', 'האחר') : NAME[tc][0].slice(1);
            said += ' (אם ' + other + (trap.jump ? g(tc, ' הייתה קופצת', ' היה קופץ') : g(tc, ' הייתה צועדת', ' היה צועד')) + ', החיות היו נתקעות.)';
          }
          return said + g(ch, ' לחצו עליה.', ' לחצו עליו.');
        };

        /* the stones as big as the screen allows; only a real change of screen re-fits (not the phone's address bar) */
        var fitW = 0, fitH = 0;
        function fit() {
          if (fitW && window.innerWidth === fitW && Math.abs(window.innerHeight - fitH) < 120) return;
          fitW = window.innerWidth; fitH = window.innerHeight;
          layout();
          ctx.fitSize(wrap, '--st', col ? 'min(4.6rem, calc((100svh - 16rem) / ' + n + ' - .3rem))'
            : 'min(5.4rem, calc((min(100vw, 46rem) - 4rem) / ' + n + ' - .3rem))', col ? 24 : 28, 6);
          ctx.fitSteps(root, ['fr-snug']); // last: tighter gaps (a long hint on a short phone)
          pond.classList.add('no-anim'); place(); void pond.offsetWidth; pond.classList.remove('no-anim');
        }
        layout(); draw();
        ctx.setStatus(baseStatus);
        fit();
        setTimeout(function () { fitW = 0; fit(); }, 0);
        ctx.onScreenChange(wrap, fit, 'fr-fit');
      }

      nextRound();
      return function () { if (cleanup) cleanup(); };
    }
  });
})();
