/* פיצוחים — after the quiz show of the Israeli Educational Television (1985–1995): a hive of 5 × 4 letters. Pick a
   place, answer a question (the letter the answer begins with is told with it, not written on the hive: that only
   confused, user, 2027-01-02) and the place is yours; a wrong answer passes the question to
   the other side; a place nobody solved in three questions turns black. The player (blue) needs a path from the right
   side to the left, the computer (red) from the top to the bottom. Questions: js/hive-questions.js. Untimed. */
(function () {
  'use strict';
  var R = 4, C = 5, N = 20;

  /* know: how often the computer knows an answer; plan: how often it picks its place well; opts: answers to choose from
     (0 = the answer is built from letters, with `extra` letters that do not belong) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1)), t = (L - 1) / 99, g = Math.pow(t, 0.7); // g: the computer grows faster in the first levels (user, 2027-01-02: it was very weak)
    return { know: 0.62 + 0.3 * g, plan: 0.7 + 0.3 * g, opts: L <= 10 ? 3 : L <= 50 ? 4 : 0, extra: Math.round(1 + 5 * Math.max(0, L - 51) / 49) };
  }

  // the six places around a place (every second row stands half a place to the side)
  var NEAR = [];
  (function () {
    for (var i = 0; i < N; i++) {
      var r = Math.floor(i / C), c = i % C, s = r % 2 ? 0 : -1, out = [];
      [[0, -1], [0, 1], [-1, s], [-1, s + 1], [1, s], [1, s + 1]].forEach(function (d) {
        var y = r + d[0], x = c + d[1]; if (y >= 0 && y < R && x >= 0 && x < C) out.push(y * C + x);
      });
      NEAR.push(out);
    }
  })();
  function starts(who, i) { return who === 1 ? i % C === 0 : i < C; }
  function ends(who, i) { return who === 1 ? i % C === C - 1 : i >= N - C; }
  /* own: 0 open, 1 the player, 2 the computer, 3 black. The shortest way still open for `who`: how many places it
     still needs, and which; null when every way is shut */
  function way(own, who) {
    var D = [], from = [], done = [], i;
    for (i = 0; i < N; i++) { D.push(own[i] === who || own[i] === 0 ? (starts(who, i) ? (own[i] ? 0 : 1) : 99) : 1e9); from.push(-1); }
    for (;;) {
      var b = -1; for (i = 0; i < N; i++) if (!done[i] && D[i] < 99 && (b < 0 || D[i] < D[b])) b = i;
      if (b < 0) break;
      done[b] = 1;
      NEAR[b].forEach(function (j) { if (own[j] !== who && own[j] !== 0) return; var d = D[b] + (own[j] ? 0 : 1); if (d < D[j]) { D[j] = d; from[j] = b; } });
    }
    var e = -1; for (i = 0; i < N; i++) if (ends(who, i) && D[i] < 99 && (e < 0 || D[i] < D[e])) e = i;
    if (e < 0) return null;
    var path = []; for (i = e; i >= 0; i = from[i]) path.unshift(i);
    return { need: D[e], path: path };
  }
  function won(own, who) { var w = way(own, who); return !!w && w.need === 0; }
  // the place that helps `who` most: shortens its own way and lengthens the other's
  function best(own, who, rnd) {
    var top = null, w0 = way(own, who), o0 = way(own, 3 - who);
    rnd.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]).forEach(function (i) {
      if (own[i]) return;
      var t = own.slice(); t[i] = who;
      var a = way(t, who), b = way(t, 3 - who), mine = w0 && a ? w0.need - a.need : 0, block = o0 ? (b ? b.need - o0.need : 9) : 0;
      var mid = 2 - Math.abs(2 - i % C) + (Math.floor(i / C) % 3 ? 1 : 0);
      var v = mine * (w0 && w0.need < 3 ? 14 : 10) + block * (o0 && o0.need < 3 ? 16 : 9) + mid;
      if (!top || v > top.v) top = { i: i, v: v, mine: mine > 0, block: block > 0, win: a && a.need === 0, save: o0 && o0.need === 1 && block > 0 };
    });
    return top;
  }

  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  function bare(w) { return w.replace(/ /g, '').replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }); }
  function bank() { return BrainGames.HIVE_QUESTIONS; }

  var css = [
    '.hq-hive{--s:3.9rem;position:relative;width:calc(var(--s) * 5.5 + 18px);height:calc(var(--s) * 3.775 + 18px);flex:none;border-radius:14px;box-sizing:border-box;',
    'border:9px solid;border-color:var(--c-red) var(--c-blue);background:var(--surface-2);}',
    '.hq-cell{position:absolute;inset-inline-start:calc(var(--s) * (var(--c) + .5 * var(--o)));top:calc(var(--s) * .873 * var(--r));width:var(--s);height:calc(var(--s) * 1.155);padding:0;border:0;background:#a86f00;cursor:pointer;',
    'clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);-webkit-tap-highlight-color:transparent;}',
    '.hq-cell span{position:absolute;inset:3px;display:grid;place-items:center;background:#ffdf80;color:#2b2420;clip-path:inherit;font-family:var(--font-display);font-weight:900;font-size:calc(var(--s) * .52);line-height:1;}',
    '.hq-cell.is-1 span{background:var(--c-blue);color:#fff;}.hq-cell.is-2 span{background:var(--c-red);color:#fff;}.hq-cell.is-3 span{background:#1b1b1b;color:#8a8a8a;}',
    '[data-theme=dark] .hq-cell.is-1 span,[data-theme=dark] .hq-cell.is-2 span{color:#141414;}',
    '.hq-cell.is-now{background:var(--c-purple);}.hq-cell.is-now span{inset:6px;}.hq-cell.is-tip span{background:var(--c-purple);color:#fff;}.hq-cell.is-win{background:#fff;}.hq-cell.is-win span{inset:6px;}',
    '.hq-cell:disabled{cursor:default;}.hq-cell:focus-visible{outline:none;background:var(--focus);}',
    '.hq-panel{width:100%;max-width:27rem;display:flex;flex-direction:column;align-items:center;gap:.45rem;}',
    '.hq-q{margin:0;font-weight:800;font-size:1.2rem;line-height:1.3;text-align:center;}.hq-q b{color:var(--c-purple);}',
    '.hq-opts{display:grid;grid-template-columns:1fr 1fr;gap:.45rem;width:100%;}',
    '.hq-opts .btn{min-height:3rem;padding:.25rem .4rem;font-size:1.15rem;font-weight:800;}',
    '.hq-opts .btn:nth-child(3):last-child{grid-column:1 / -1;justify-self:center;width:calc(50% - .25rem);}',
    '.hq-opts .btn.is-right{background:var(--c-green);border-color:var(--c-green);color:#fff;opacity:1;}.hq-opts .btn.is-bad{background:var(--c-red);border-color:var(--c-red);color:#fff;opacity:1;}',
    '.hq-opts .btn.is-out{visibility:hidden;}',
    '.hq-slots{display:flex;gap:4px;justify-content:center;flex-wrap:nowrap;}.hq-slots i{font-style:normal;width:min(2rem,calc((100vw - 3.4rem) / 12));height:2.2rem;border-bottom:4px solid var(--c-blue);display:grid;place-items:center;font-weight:900;font-size:1.4rem;font-family:var(--font-display);}',
    '.hq-slots i.gap{border:0;width:.5rem;}.hq-slots.is-right i{color:var(--c-green);border-color:var(--c-green);}.hq-slots.is-bad i{color:var(--c-red);border-color:var(--c-red);}',
    '.hq-keys{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;max-width:22rem;}.hq-keys button{width:min(2.65rem,calc((100vw - 3.4rem) / 7 - 5px));height:2.65rem;border-radius:10px;border:2px solid var(--c-blue);background:var(--c-blue-soft);color:var(--ink);font-weight:900;font-size:1.35rem;padding:0;cursor:pointer;font-family:var(--font-display);}',
    '.hq-keys button:disabled{opacity:.25;cursor:default;}.hq-keys button.is-tip{background:var(--c-purple);color:#fff;border-color:var(--c-purple);}',
    '.hq-acts{flex-wrap:nowrap;gap:.3rem;width:100%;}.hq-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '.hq-rule{margin:0;font-weight:700;font-size:1rem;text-align:center;line-height:1.35;}'
  ].join('');

  function cell(i) { return function (b) { return b.querySelectorAll('.hq-cell')[i]; }; }
  function right(b) { return b.querySelector('.hq-opts .btn[data-ok="1"]'); }

  BrainGames.register({
    id: 'hive-quiz',
    name: 'פיצוחים',
    skill: 'language',
    isNew: true,
    maxLevel: 100,
    noDrop: true, // a lost game against the computer keeps the level, as in דומינו
    tagline: 'השעשועון מהטלוויזיה: ענו על שאלות וחצו את הכוורת',
    benefit: 'ידע כללי, שליפת מילים ותכנון',
    instructions: [
      'בחרו משבצת בכוורת, וענו על שאלה. ליד השאלה כתובה האות שבה מתחילה התשובה. עניתם נכון? המשבצת שלכם, והיא נצבעת בכחול.',
      'אתם הכחולים: צריך ליצור דרך של משבצות כחולות שנוגעות זו בזו, מהצד הימני אל הצד השמאלי.',
      'המחשב הוא האדום, והוא מנסה ליצור דרך מלמעלה למטה. משחקים פעם אתם ופעם הוא.',
      'מי שטועה, השאלה עוברת לצד השני. משבצת שאף אחד לא פתר בשלוש שאלות נצבעת בשחור.',
      'מי שמסיים דרך ראשון מנצח. אם כל הדרכים נחסמו, מנצח מי שיש לו יותר משבצות. יש "רמז". אין שעון.',
      'בכל רמה המחשב יודע יותר תשובות, ובוחר משבצות טוב יותר. ברמות הראשונות בוחרים תשובה מרשימה. מרמה 51 בונים אותה מאותיות.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // blue holds the first three places of the second row; the computer picks the last one and does not know
      puzzle: { letters: 'אבדהוזחטיכלמנגשסעפצק', own: [0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 2, 0], asks: { 13: ['גירפה', 'גמל', 'גורילה'], 14: ['שעון', 'שולחן', 'שופר'] }, cpu: 14 },
      steps: [
        { say: 'אתם הכחולים. צריך דרך של משבצות כחולות שנוגעות זו בזו, מהצד הימני אל הצד השמאלי. שלוש כבר שלכם.', show: '.hq-hive' },
        { say: 'המחשב הוא האדום, והוא מנסה לחצות מלמעלה למטה.', show: '.hq-hive' },
        { say: 'כדי לקבל משבצת עונים על שאלה. בחרו את המשבצת המסומנת, שממשיכה את הדרך.', tap: cell(13), wait: function (b) { return !!right(b); } },
        { say: 'ליד השאלה כתובה האות שבה מתחילה התשובה. החיה הגבוהה בעולם היא הגירפה. לחצו עליה.', tap: right, wait: function (b) { return b.__hq.own[13] === 1; },
          why: 'נכון! המשבצת נצבעה בכחול. עכשיו תור המחשב לבחור משבצת.' },
        { say: function (b) { return right(b) && b.__hq.steal ? 'המחשב בחר משבצת כדי לחסום אתכם, וטעה. כשצד אחד טועה, השאלה עוברת לשני: זו ההזדמנות שלכם! לחצו על התשובה.' : 'תור המחשב. הוא בוחר משבצת, וקורא את השאלה…'; },
          tap: function (b) { return b.__hq.steal ? right(b) : null; }, wait: function (b) { return b.__hq.own[14] === 1; },
          why: 'חציתם את הכוורת מצד לצד, וניצחתם! במשחק האמיתי מתחילים מכוורת ריקה, ואתם בוחרים ראשונים.' }
      ]
    },
    _model: { spec: spec, way: way, won: won, best: best, bare: bare },
    start: function (root, ctx) {
      var el = ctx.el, sp = spec(ctx.level), T = ctx.tutorial && ctx.tutorial.puzzle;
      var ABC = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
      var G = { letters: T ? T.letters.split('') : ctx.shuffle(ABC).slice(0, N), own: T ? T.own.slice() : [], fails: [], turn: 1, at: -1, steal: false, over: false };
      for (var i = 0; i < N; i++) { G.own[i] = G.own[i] || 0; G.fails.push(0); }
      root.__hq = G; // read by the guided round and the automated tests
      var cells = [], tip = -1, tries = 0, hints = 0, path = null, used = {};
      ctx.setProgress(1, 1);
      for (i = 0; i < N; i++) (function (i) {
        var r = Math.floor(i / C);
        cells.push(el('button', { class: 'hq-cell', type: 'button', style: { '--r': r, '--c': i % C, '--o': r % 2 }, onclick: function () { choose(i); } }, el('span')));
      })(i);
      var hive = el('div', { class: 'hq-hive' }, cells), panel = el('div', { class: 'hq-panel' });
      root.classList.add('g-split');
      root.appendChild(hive); root.appendChild(el('div', { class: 'g-side' }, panel));
      myTurn();

      function fit() { ctx.fitSize(hive, '--s', 'min(calc((100vw - 3.4rem) / 5.5), 6.2rem)', 28); }
      function draw() {
        cells.forEach(function (b, i) {
          b.className = 'hq-cell is-' + G.own[i] + (G.at === i ? ' is-now' : '') + (tip === i ? ' is-tip' : '') + (path && path.indexOf(i) !== -1 ? ' is-win' : '');
          b.disabled = !(G.turn === 1 && G.at < 0 && !G.over && !G.own[i]);
          b.setAttribute('aria-label', 'משבצת ' + (i + 1) + ': ' + ['פנויה', 'שלכם', 'של המחשב', 'שחורה'][G.own[i]]);
        });
      }
      function fill(kids) { panel.innerHTML = ''; kids.forEach(function (k) { if (k) panel.appendChild(k); }); fit(); }
      function myTurn() {
        G.turn = 1; G.at = -1; G.steal = false; tip = -1; draw();
        ctx.setStatus('תורכם: בחרו משבצת בכוורת');
        fill([el('p', { class: 'hq-rule' }, 'אתם כחולים: מהצד הימני לשמאלי. המחשב אדום: מלמעלה למטה.'),
          el('div', { class: 'g-actions hq-acts' }, el('button', { class: 'btn btn-secondary', type: 'button', onclick: hintPlace }, 'רמז'))]);
        setTimeout(fit, 0);
      }
      function hintPlace() {
        if (G.turn !== 1 || G.at >= 0 || G.over) return;
        hints++;
        var b = best(G.own, 1, ctx); tip = b.i; draw();
        ctx.setStatus('רמז: בחרו את המשבצת הסגולה. ' + (b.win ? 'היא משלימה לכם דרך מצד לצד!' : b.save ? 'למחשב חסרה רק משבצת אחת, וזו חוסמת אותו.'
          : b.mine && b.block ? 'היא מקדמת את הדרך שלכם, וגם מאריכה את הדרך של המחשב.' : b.mine ? 'היא מקדמת את הדרך שלכם מצד לצד.' : b.block ? 'היא חוסמת את הדרך של המחשב.' : 'היא קרובה לאמצע, ומשם אפשר להמשיך לכל כיוון.'));
      }
      // a question for a letter: one not asked before in this game, and as long as possible not in earlier games either
      function question(i) {
        var l = G.letters[i], mine = bank().filter(function (x) { return x.a.charAt(0) === l && !used[x.a]; });
        var x = T ? bank().filter(function (x) { return x.a === T.asks[i][0]; })[0] : ctx.unseenFirst('ask' + l, mine, function (x) { return x.a; })[0];
        used[x.a] = 1; ctx.markSeen('ask' + l, [x], function (x) { return x.a; });
        return x;
      }
      function options(x) {
        if (T) return ctx.shuffle(T.asks[G.at]);
        var all = ctx.shuffle(bank().filter(function (y) { return y.a.charAt(0) === x.a.charAt(0) && y.a !== x.a; }));
        all.sort(function (a, b) { return (a.k === x.k ? 0 : 1) - (b.k === x.k ? 0 : 1); }); // the same kind of answer first
        return ctx.shuffle([x.a].concat(all.slice(0, (sp.opts || 4) - 1).map(function (y) { return y.a; })));
      }
      function ask(x) { return el('p', { class: 'hq-q' }, [el('b', null, G.letters[G.at] + ': '), x.q]); }

      function choose(i) {
        if (G.turn !== 1 || G.at >= 0 || G.over || G.own[i]) return;
        G.at = i; tip = -1; ctx.sound('tap'); draw();
        answer(question(i), false);
      }
      // the player answers: a list to choose from, or letters to build from
      function answer(x, steal) {
        G.steal = steal; G.x = x;
        ctx.setStatus((steal ? 'המחשב לא ידע. השאלה אצלכם: מה' : 'מה') + ' התשובה? היא מתחילה ב-' + G.letters[G.at]);
        if (sp.opts || T) byList(x); else byLetters(x);
      }
      function byList(x) {
        var left = 0, done = false, btns = options(x).map(function (a) {
          return el('button', { class: 'btn btn-quiet', type: 'button', 'data-ok': a === x.a ? '1' : '0', onclick: function (e) {
            if (done) return; done = true;
            var ok = a === x.a, b = e.currentTarget;
            b.classList.add(ok ? 'is-right' : 'is-bad'); btns.forEach(function (y) { y.disabled = true; }); hintB.disabled = true;
            result(x, ok);
          } }, a);
        });
        var hintB = el('button', { class: 'btn btn-secondary', type: 'button', onclick: function () {
          var bad = btns.filter(function (b) { return b.getAttribute('data-ok') === '0' && !b.classList.contains('is-out'); });
          if (!bad.length) return;
          hints++; ctx.pick(bad).classList.add('is-out');
          if (bad.length === 1) hintB.disabled = true;
          ctx.setStatus('רמז: ' + (bad.length === 1 ? 'נשארה רק התשובה הנכונה. לחצו עליה' : 'הורדנו תשובה לא נכונה. נשארו ' + bad.length));
        } }, 'רמז');
        fill([ask(x), el('div', { class: 'hq-opts' }, btns), el('div', { class: 'g-actions hq-acts' }, hintB)]);
      }
      function byLetters(x) {
        var goal = bare(x.a), typed = [], done = false, tipK = -1;
        var keys = goal.split(''); while (keys.length < Math.min(14, goal.length + sp.extra)) keys.push(ctx.pick(ABC));
        keys = ctx.shuffle(keys);
        // the first letter is known: it already stands in its place
        typed.push(keys.indexOf(goal.charAt(0)));
        var slots = el('div', { class: 'hq-slots', 'aria-live': 'polite' }), keyEl = el('div', { class: 'hq-keys' });
        var btns = keys.map(function (l, k) { var b = el('button', { type: 'button', onclick: function () { put(k); } }, l); keyEl.appendChild(b); return b; });
        var backB = el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { if (done || typed.length < 2) return; typed.pop(); tipK = -1; ctx.sound('tap'); show(); } }, '⌫ מחק');
        var passB = el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { if (!done) { done = true; show(); result(x, false, true); } } }, 'לא יודע');
        var hintB = el('button', { class: 'btn btn-secondary', type: 'button', onclick: function () {
          if (done) return; hints++;
          var k = 0; while (k < typed.length && keys[typed[k]] === goal.charAt(k)) k++;
          typed = typed.slice(0, k); // letters that are wrong go first
          for (tipK = 0; tipK < keys.length; tipK++) if (keys[tipK] === goal.charAt(k) && typed.indexOf(tipK) === -1) break;
          show(); ctx.setStatus('רמז: האות הבאה היא ' + goal.charAt(k) + ' (סגול). לחצו עליה');
        } }, 'רמז');
        function put(k) {
          if (done || typed.indexOf(k) !== -1 || typed.length >= goal.length) return;
          typed.push(k); tipK = -1; ctx.sound('tap');
          if (typed.length === goal.length) {
            var ok = typed.map(function (j) { return keys[j]; }).join('') === goal;
            // all the letters of the answer in place decide; a wrong word may still be mended once
            if (ok || tries++) { done = true; show(); slots.classList.add(ok ? 'is-right' : 'is-bad'); result(x, ok); return; }
            show(); slots.classList.add('is-bad'); ctx.sound('bad'); ctx.setStatus('עוד לא. לחצו "⌫ מחק" ותקנו: יש לכם עוד ניסיון אחד'); return;
          }
          show();
        }
        function show() {
          slots.innerHTML = ''; slots.className = 'hq-slots'; var j = 0;
          x.a.split('').forEach(function (ch) {
            if (ch === ' ') { slots.appendChild(el('i', { class: 'gap' })); return; }
            var l = j < typed.length ? keys[typed[j]] : ''; if (l && FIN[ch] === l) l = ch;
            slots.appendChild(el('i', null, l)); j++;
          });
          btns.forEach(function (b, k) { b.disabled = done || typed.indexOf(k) !== -1; b.classList.toggle('is-tip', k === tipK); });
          backB.disabled = done || typed.length < 2; passB.disabled = hintB.disabled = done;
        }
        tries = 0; show();
        fill([ask(x), slots, keyEl, el('div', { class: 'g-actions hq-acts' }, [hintB, backB, passB])]);
      }

      function take(who) { G.own[G.at] = who; draw(); }
      function fail() { G.fails[G.at]++; if (G.fails[G.at] >= 3) { G.own[G.at] = 3; draw(); return true; } return false; }
      // the player answered (their own question, or one the computer missed)
      function result(x, ok, passed) {
        var steal = G.steal;
        if (ok) {
          take(1); ctx.sound('good'); ctx.setStatus('נכון! המשבצת שלכם');
          ctx.wait(T ? 300 : 1300).then(function () { after(steal ? 1 : 2); }); return;
        }
        ctx.sound('bad');
        if (!steal && Math.random() < sp.know) { // the question passes to the computer
          ctx.setStatus(passed ? 'השאלה עוברת למחשב…' : 'לא נכון. השאלה עוברת למחשב…');
          ctx.wait(1500).then(function () { take(2); reveal(x, 'המחשב ענה "' + x.a + '", וזה נכון. המשבצת שלו', 2); }); return;
        }
        var black = fail();
        reveal(x, (passed ? '' : 'לא נכון. ') + (steal ? '' : 'גם המחשב לא ידע. ') + 'התשובה: ' + x.a + (black ? '. שלוש שאלות בלי פתרון, והמשבצת שחורה' : '. המשבצת נשארת פנויה'), steal ? 1 : 2);
      }
      // the answer stays on the screen until the player goes on
      function reveal(x, text, turn) {
        ctx.setStatus(text);
        var box = el('div', { class: 'g-actions hq-acts' });
        fill([ask(x), el('p', { class: 'hq-q' }, [el('b', null, x.a)]), box]);
        ctx.next('הבנתי, ממשיכים', box).then(function () { after(turn); });
        fit();
      }
      function after(turn) {
        G.steal = false; G.at = -1;
        if (won(G.own, 1)) return end(1);
        if (won(G.own, 2)) return end(2);
        var a = way(G.own, 1), b = way(G.own, 2);
        if (!a && !b) return end(0);
        if (T) { if (G.own[T.cpu] === 0) computer(); return; }
        if (turn === 1) myTurn(); else computer();
      }
      function computer() {
        G.turn = 2; G.at = -1; draw();
        ctx.setStatus('המחשב בוחר משבצת…'); fill([el('p', { class: 'hq-rule' }, 'אם המחשב יטעה, השאלה תעבור אליכם.')]);
        ctx.wait(T ? 500 : 1000).then(function () {
          var open = []; G.own.forEach(function (o, i) { if (!o) open.push(i); });
          G.at = T ? T.cpu : Math.random() < sp.plan ? best(G.own, 2, ctx).i : ctx.pick(open);
          var x = question(G.at); draw(); ctx.sound('tap');
          ctx.setStatus('המחשב בחר משבצת (בסגול), והוא חושב…');
          fill([ask(x)]);
          return ctx.wait(T ? 1500 : 3200).then(function () {
            if (!T && Math.random() < sp.know) { take(2); reveal(x, 'המחשב ענה "' + x.a + '", וזה נכון. המשבצת שלו', 1); return; }
            ctx.sound('tap'); answer(x, true);
          });
        });
      }
      function end(who) {
        G.over = true; G.turn = 0;
        var me = 0, its = 0; G.own.forEach(function (o) { if (o === 1) me++; if (o === 2) its++; });
        var win = who === 1 || (who === 0 && me > its), tie = who === 0 && me === its;
        if (who) path = way(G.own, who).path;
        draw();
        ctx.setStatus(who === 1 ? 'חציתם את הכוורת מצד לצד. ניצחתם!' : who === 2 ? 'המחשב הגיע מלמעלה למטה. הפעם הוא ניצח'
          : 'כל הדרכים נחסמו. לכם ' + me + ' משבצות, למחשב ' + its + '. ' + (win ? 'ניצחתם!' : tie ? 'תיקו!' : 'הפעם המחשב ניצח'));
        var box = el('div', { class: 'g-actions hq-acts' }); fill([box]);
        if (T) { ctx.wait(400).then(function () { ctx.finish({ correct: 1, total: 1 }); }); return; }
        ctx.feedback(win, win ? 'ניצחתם!' : tie ? 'תיקו' : 'הפעם המחשב ניצח').then(function () { return ctx.next('לסיכום', box); })
          .then(function () { ctx.finish({ correct: win ? 1 : 0, total: 1, note: 'לכם ' + me + ' משבצות, למחשב ' + its }); });
      }
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
