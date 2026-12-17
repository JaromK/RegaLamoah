/* צמדי מילים — remember which two things were shown together (associative memory).
   One pair at a time, each a picture and its word; a little later the game shows one of the two and asks for the
   other, and later again (spaced retrieval: asked back soon, then after a longer gap). There is never a list to
   learn by heart (user, 2026-12-17: "very hard just to remember lots of pairs like that, no one will play it").
   Levels set how many pairs pass, how long until each is asked back, the choices, and from 21 on asking the pair
   from its second word. */
(function () {
  'use strict';

  // picture + word, in six kinds; a pair is always made of two kinds
  var CATS = {
    animal: '🐶 כלב,🐱 חתול,🐴 סוס,🐮 פרה,🐰 ארנב,🦒 ג\'ירפה,🐘 פיל,🦁 אריה,🐓 תרנגול,🐢 צב,🐻 דב,🐒 קוף,🦉 ינשוף,🦓 זברה,🐟 דג,🐸 צפרדע',
    food: '🍎 תפוח,🍌 בננה,🍅 עגבנייה,🥕 גזר,🍞 לחם,🧀 גבינה,🍉 אבטיח,🍓 תות,🍇 ענבים,🌽 תירס,🥒 מלפפון,🎂 עוגה,🍋 לימון,🍐 אגס,🥚 ביצה,🍯 דבש',
    home: '🪑 כיסא,🛏️ מיטה,🕰️ שעון,🪞 מראה,🛋️ ספה,🔑 מפתח,🧺 סל,🔔 פעמון,🚪 דלת,🧹 מטאטא,☂️ מטרייה,🕯️ נר,🧸 דובי,☕ ספל,🍳 מחבת,🪣 דלי',
    wear: '🎩 כובע,👟 נעל,👕 חולצה,🧥 מעיל,🧦 גרב,🧣 צעיף,🧤 כפפה,👓 משקפיים,👔 עניבה,👗 שמלה,👖 מכנסיים,👛 ארנק,💍 טבעת,🎒 תיק',
    nature: '🌳 עץ,🌸 פרח,⛰️ הר,🌊 גל,☁️ ענן,⭐ כוכב,🌙 ירח,☀️ שמש,🍂 עלה,🐚 צדף,🌵 קקטוס,🌈 קשת,❄️ שלג,🔥 אש',
    thing: '🚲 אופניים,🚂 רכבת,✈️ מטוס,⛵ סירה,🚌 אוטובוס,📕 ספר,✏️ עיפרון,✂️ מספריים,🔨 פטיש,🎸 גיטרה,🥁 תוף,⚽ כדור,🎈 בלון,🧳 מזוודה,📞 טלפון,🎁 מתנה'
  };
  var ITEMS = [];
  Object.keys(CATS).forEach(function (c) {
    CATS[c].split(',').forEach(function (s) {
      var i = s.indexOf(' ');
      ITEMS.push({ em: s.slice(0, i), w: s.slice(i + 1), cat: c });
    });
  });

  // two things from different kinds that still belong together too easily: never a pair
  var RELATED = ('סירה גל,קוף בננה,ארנב גזר,פרה גבינה,כלב כדור,שמש משקפיים,שמש כובע,מטוס ענן,ינשוף ירח,ינשוף עץ,' +
    'קוף עץ,מיטה ירח,מעיל ענן,מעיל שלג,כפפה שלג,צעיף שלג,סל ענבים,סל לחם,תרנגול שמש,תרנגול ביצה,מזוודה מטוס,' +
    'מזוודה רכבת,פרח שמלה,כוכב בלון,צב צדף,דג גל,מטרייה ענן,נר אש,מחבת ביצה,ספל עוגה,דבש פרח,דב דבש,מתנה עוגה,' +
    'שעון טבעת,עלה עץ,צפרדע עלה,דלי גל,כובע שמש').split(',');
  var RELATED_SET = {};
  RELATED.forEach(function (p) { var w = p.split(' '); RELATED_SET[w[0] + '|' + w[1]] = RELATED_SET[w[1] + '|' + w[0]] = true; });

  /* Per level: n = pairs that pass; g1 = new pairs between a pair and its first question (0 = asked right away);
     g2 = new pairs before it is asked again (0 = once only); c = choices; d = wrong choices: 0 never seen,
     1 one of them seen, 2 all seen, 3 all seen and one of the same kind as the answer; rev = also ask from the
     second picture; words = the question shows the word only (41+). */
  var LEVELS = [
    { n: 3, g1: 0, g2: 1, c: 2, d: 0 },  // 1
    { n: 4, g1: 1, g2: 0, c: 2, d: 0 },  // 2
    { n: 4, g1: 1, g2: 2, c: 3, d: 0 },  // 3
    { n: 5, g1: 1, g2: 2, c: 3, d: 1 },  // 4
    { n: 5, g1: 1, g2: 3, c: 3, d: 1 },  // 5
    { n: 5, g1: 2, g2: 3, c: 3, d: 1 },  // 6
    { n: 6, g1: 2, g2: 3, c: 4, d: 1 },  // 7
    { n: 6, g1: 2, g2: 4, c: 4, d: 1 },  // 8
    { n: 6, g1: 2, g2: 4, c: 4, d: 2 },  // 9
    { n: 7, g1: 2, g2: 4, c: 4, d: 2 }   // 10
  ];
  // 11–20: a longer wait before the first question; 21–30: also from the second picture; 31–40: look-alike choices;
  // 41–50: the question is the word alone; 51–100: more pairs and longer waits
  for (var L = 11; L <= 100; L++) {
    var s = L <= 20 ? { n: 7, g1: 3, g2: L <= 15 ? 4 : 5, c: 4, d: 2 }
      : L <= 30 ? { n: 8, g1: 3, g2: 5, c: 4, d: 2, rev: true }
      : L <= 40 ? { n: 8, g1: 3, g2: 6, c: 4, d: 3, rev: true }
      : L <= 50 ? { n: 8, g1: 4, g2: 6, c: 4, d: 3, rev: true, words: true }
      : { n: L <= 75 ? 9 : 10, g1: 4, g2: L <= 75 ? 7 : 8, c: 4, d: 3, rev: true, words: true };
    LEVELS.push(s);
  }

  /* The order of screens: show pair i, then any question that is due. A pair shown at step i is asked at step
     i + g1 (after g1 new pairs) and again at i + g2; at the end the questions still due follow one by one. */
  function plan(sp) {
    var ev = [], end = sp.n + Math.max(sp.g1, sp.g2);
    for (var t = 0; t <= end; t++) {
      if (t < sp.n) ev.push({ show: t });
      for (var j = 0; j < sp.n; j++) {
        if (t - j === sp.g1) ev.push({ ask: j, first: true });
        if (sp.g2 > sp.g1 && t - j === sp.g2) ev.push({ ask: j, first: false });
      }
    }
    return ev;
  }

  var css = [
    '.wp-wrap{width:100%;max-width:30rem;display:flex;flex-direction:column;align-items:center;gap:.7rem;}',
    '.wp-count{font-size:1.1rem;font-weight:700;color:var(--ink-soft);text-align:center;margin:0;}',
    '.wp-pair{display:flex;align-items:center;justify-content:center;gap:.5rem;}',
    '.wp-card{display:flex;flex-direction:column;align-items:center;gap:.2rem;min-width:8.5rem;padding:.6rem .5rem;',
    'background:var(--surface);border:3px solid var(--memory);border-radius:var(--radius);}',
    '.wp-em{font-size:clamp(3.4rem,17vw,4.6rem);line-height:1.1;}',
    '.wp-w{font-size:1.6rem;font-weight:900;color:var(--ink);line-height:1.2;}',
    '.wp-plus{font-size:2.2rem;font-weight:900;color:var(--memory);}',
    '.wp-q{min-width:9rem;border-style:solid;}',
    '.wp-q .wp-w{font-size:1.8rem;}',
    '.wp-q.is-words{padding:1rem 1.6rem;}',
    '.wp-q-ask{min-width:8.5rem;border:3px dashed var(--memory);background:var(--memory-soft);}',
    '.wp-q-ask .wp-em{color:var(--memory);font-weight:900;}',
    '.wp-tip{font-size:1.15rem;font-weight:700;color:var(--memory);text-align:center;margin:0;}',
    '.wp-choices{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem;}',
    '.wp-choices .g-choice{display:flex;align-items:center;justify-content:center;gap:.45rem;padding:.55rem .4rem;font-size:1.4rem;}',
    '.wp-choices .wp-cem{font-size:2rem;line-height:1;}',
    /* a short phone: smaller pictures, so the question and its choices stay on one screen */
    '.wp-c1 .wp-em{font-size:3rem;}.wp-c1 .wp-card{padding:.35rem .4rem;}.wp-c1 .wp-wrap{gap:.45rem;}',
    '.wp-c2 .wp-em{font-size:2.4rem;}.wp-c2 .wp-choices .g-choice{padding:.35rem .3rem;}.wp-c2 .wp-tip{display:none;}'
  ].join('');

  function clampLevel(l) { return Math.max(1, Math.min(LEVELS.length, Math.round(Number(l) || 1))); }

  BrainGames.register({
    id: 'word-pairs',
    maxLevel: 100,
    name: 'צמדי מילים',
    skill: 'memory',
    tagline: 'זכרו מה הופיע יחד עם מה',
    benefit: 'זיכרון אסוציאטיבי — קישור בין פרטים',
    instructions: [
      'בכל פעם יופיע צמד אחד: שתי תמונות עם שמן, למשל כלב ומטרייה. לחצו "הבא".',
      'טיפ: דמיינו את שתיהן יחד בתמונה אחת מצחיקה, למשל כלב שמחזיק מטרייה.',
      'מדי פעם תופיע תמונה אחת מצמד שכבר ראיתם: בחרו מה היה איתה.',
      'כל צמד חוזר פעמיים: פעם אחרי זמן קצר, ופעם אחרי זמן ארוך יותר. אין שעון.',
      'ברמות הגבוהות עוברים יותר צמדים עד שהשאלה מגיעה, ושואלים גם מהתמונה השנייה.'
    ],
    css: css,
    tutorial: BrainGames.memoryTutorial(
      'בכל פעם מופיע צמד אחד, ואחר כך שואלים: מה היה עם...?',
      'הנה צמד. דמיינו את שתיהן יחד בתמונה אחת, ולחצו "הבא".',
      'מה היה בצמד עם התמונה הזאת? המסומנת: לחצו עליה.',
      'נכון! כל צמד יחזור עוד פעם, אחרי כמה צמדים חדשים.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = LEVELS[clampLevel(ctx.level) - 1];
      if (ctx.tutorial) sp = { n: 3, g1: 1, g2: 2, c: 2, d: 0 };
      var events = plan(sp);
      var pairs = makePairs();
      var shownSoFar = []; // the items seen until now (wrong choices of d ≥ 1 come from these)
      var step = 0, correct = 0, total = 0, asked = 0;
      var askTotal = events.filter(function (e) { return e.ask !== undefined; }).length;

      function related(a, b) { return a.cat === b.cat || RELATED_SET[a.w + '|' + b.w]; }

      // fresh pictures first (none again until all have been used), two of different kinds in each pair
      function makePairs() {
        var need = sp.n * 2;
        for (var attempt = 0; attempt < 30; attempt++) {
          var list = ctx.freshAll('items', ITEMS, need + 8, function (x) { return x.w; });
          var taken = {}, out = [];
          for (var i = 0; i < list.length && out.length < sp.n; i++) {
            if (taken[i]) continue;
            for (var j = i + 1; j < list.length; j++) {
              if (taken[j] || related(list[i], list[j])) continue;
              taken[i] = taken[j] = true;
              out.push([list[i], list[j]]);
              break;
            }
          }
          if (out.length >= sp.n) return out;
        }
        return out;
      }

      function card(it, cls) {
        return el('div', { class: 'wp-card' + (cls ? ' ' + cls : '') }, [
          el('span', { class: 'wp-em', 'aria-hidden': 'true' }, it.em), el('span', { class: 'wp-w' }, it.w)]);
      }
      function fit() { ctx.fitSteps(root, ['wp-c1', 'wp-c2']); }

      function next() {
        if (step >= events.length) {
          ctx.finish({ correct: correct, total: total, note: 'זכרתם נכון ' + correct + ' מתוך ' + total + ' שאלות' });
          return;
        }
        var e = events[step++];
        ctx.setProgress(Math.min(step, events.length), events.length);
        if (e.show !== undefined) show(e.show); else ask(e);
      }

      function show(i) {
        var p = pairs[i];
        shownSoFar.push(p[0], p[1]);
        root.innerHTML = '';
        root.className = root.className.replace(/\bwp-c\d\b/g, '').trim();
        ctx.setStatus('צמד חדש: ' + p[0].w + ' ו' + p[1].w);
        var go = el('button', { class: 'btn btn-primary btn-lg', type: 'button', 'data-tut': 'go', onclick: function () {
          go.disabled = true; next();
        } }, 'הבא');
        root.appendChild(el('div', { class: 'wp-wrap' }, [
          el('p', { class: 'wp-count' }, 'צמד ' + (i + 1) + ' מתוך ' + sp.n),
          el('div', { class: 'wp-pair' }, [card(p[0]), el('span', { class: 'wp-plus', 'aria-hidden': 'true' }, '+'), card(p[1])]),
          i < 2 || sp.n <= 4 ? el('p', { class: 'wp-tip' }, 'דמיינו ' + p[0].w + ' ו' + p[1].w + ' יחד בתמונה אחת') : null,
          el('div', { class: 'g-actions' }, go)
        ]));
        fit();
      }

      // the wrong choices: never seen (d0), one seen (d1), all seen (d2), all seen with one of the answer's kind (d3)
      function choicesFor(cue, answer) {
        var used = {}; used[cue.w] = used[answer.w] = true;
        var seen = ctx.shuffle(shownSoFar.filter(function (x) { return !used[x.w]; }));
        var unseen = ctx.shuffle(ITEMS.filter(function (x) {
          return !used[x.w] && shownSoFar.indexOf(x) === -1 && x.cat !== answer.cat;
        }));
        var k = sp.c - 1, out = [];
        var want = sp.d === 0 ? 0 : sp.d === 1 ? 1 : k;
        if (sp.d === 3) {
          var same = seen.filter(function (x) { return x.cat === answer.cat; })[0] ||
            ITEMS.filter(function (x) { return !used[x.w] && x.cat === answer.cat; })[0];
          if (same) out.push(same);
        }
        seen.forEach(function (x) { if (out.length < want && out.indexOf(x) === -1) out.push(x); });
        unseen.forEach(function (x) { if (out.length < k && out.indexOf(x) === -1) out.push(x); });
        return ctx.shuffle(out.slice(0, k).concat([answer]));
      }

      function ask(e) {
        var p = pairs[e.ask];
        // from 21 the second question of a pair (or, in 41+, any question) may come from its second picture
        var flip = sp.rev && (!e.first || Math.random() < 0.5);
        var cue = flip ? p[1] : p[0], answer = flip ? p[0] : p[1];
        asked++;
        root.innerHTML = '';
        ctx.setStatus('מה היה בצמד עם ' + cue.w + '?');
        var answered = false;
        var buttons = choicesFor(cue, answer).map(function (it) {
          return el('button', {
            class: 'g-choice', type: 'button', 'data-tut': it === answer ? 'answer' : null,
            onclick: function () { choose(it, this); }
          }, [el('span', { class: 'wp-cem', 'aria-hidden': 'true' }, it.em), el('span', null, it.w)]);
        });
        var cueCard = sp.words
          ? el('div', { class: 'wp-card wp-q is-words' }, el('span', { class: 'wp-w' }, cue.w))
          : card(cue, 'wp-q');
        root.appendChild(el('div', { class: 'wp-wrap' }, [
          el('p', { class: 'wp-count' }, 'שאלה ' + asked + ' מתוך ' + askTotal + (e.first ? '' : ' · שוב')),
          el('div', { class: 'wp-pair' }, [cueCard, el('span', { class: 'wp-plus', 'aria-hidden': 'true' }, '+'),
            el('div', { class: 'wp-card wp-q-ask' }, el('span', { class: 'wp-em' }, '?'))]),
          el('div', { class: 'wp-choices' }, buttons)
        ]));
        fit();

        function choose(it, btn) {
          if (answered) return;
          answered = true;
          var ok = it === answer;
          total++;
          if (ok) correct++;
          buttons.forEach(function (b, k) { b.disabled = true; });
          buttons.forEach(function (b) { if (b.getAttribute('data-tut') === 'answer') b.classList.add('is-correct'); });
          if (!ok) btn.classList.add('is-wrong');
          ctx.feedback(ok, ok ? undefined : 'הצמד היה: ' + p[0].em + ' ' + p[0].w + ' + ' + p[1].em + ' ' + p[1].w +
            '. נסו לדמיין אותם יחד: הוא יחזור עוד מעט.')
            .then(function () { return ok ? ctx.wait(350) : ctx.next(); })
            .then(function () {
              // a pair that was missed comes back once more, two screens later (as spaced retrieval does)
              if (!ok && e.first !== null) events.splice(Math.min(events.length, step + 2), 0, { ask: e.ask, first: null });
              if (!ok) askTotal++;
              next();
            });
        }
      }

      next();
    }
  });
})();
