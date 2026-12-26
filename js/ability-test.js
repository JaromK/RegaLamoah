/* מבחן היכולות — a test of its own that opens the site's games for one timed question at a time (user, 2026-12-26: "a test
   similar to GMAT, where the computer gives an increasing level of questions in each domain, at first gross and
   afterwards fine tuning, with a timer, separate from the games"). It never changes the player's levels, medals or
   daily training. Kept under its own storage key, so an older core.js in the browser's cache cannot drop it.

   How the level is found: every task of an ability stands on one scale, 1–100 (LADDERS). After each answer the chance of
   every possible level is worked out again (engine), and the next task is the one nearest to the likeliest level: big
   jumps at first, small ones later. One lucky guess or slip moves the result only a little.
   The places on the scale are a FIRST ESTIMATE of how hard each task is. They are to be corrected from real answers
   (each run keeps them all: ability, game, task, right or not, time). */
(function () {
  'use strict';
  var BG = window.BrainGames;
  var KEY = 'rega-lamoach-ability';
  var QUESTIONS = 10;                            // per ability
  var ORDER = [0, 0, 1, 1, 0, 0, 1, 1, 0, 1];    // which of the two games asks: in pairs, so the rules do not change every time

  /* tasks: [place on the scale, the game's own level, seconds and chance to guess where they differ from the game's]. Only
     levels whose first question is one clear, short task, in order of difficulty (a game's own levels mix kinds: in
     מספר טלפון ten digits come before four digits backwards).
     guess = the chance to be right without knowing; time(place) = seconds to answer (studying time is apart).
     cards: a game of quick cards, where one card says little: a question is a run of so many, right when at most one is
     wrong. There the shorter time is part of the difficulty. practice: the level of the practice question (else the first).
     min = about how many minutes the ability takes. */
  var LADDERS = [
    { skill: 'memory', min: 5, games: [
      { id: 'grid-memory', guess: 0.02, how: 'משבצות נדלקות לכמה שניות. זוכרים איפה הן, ואז לוחצים עליהן.', time: function () { return 60; },
        tasks: [[5, 1], [14, 4], [24, 6], [36, 9], [48, 12], [58, 16], [67, 17], [75, 19], [82, 20], [88, 21], [93, 24], [97, 28]] },
      { id: 'phone-number', guess: 0.01, how: 'מספר מופיע לכמה שניות. זוכרים אותו, ואז מקלידים. לפעמים מבקשים להקליד מהסוף להתחלה.', time: function () { return 60; },
        tasks: [[5, 1], [12, 3], [22, 5], [35, 7], [45, 9], [55, 15], [66, 17], [77, 19], [87, 45], [95, 49]] }] },
    { skill: 'attention', min: 5, games: [
      { id: 'middle-arrow', guess: 0.02, cards: 8, practice: 5, how: '8 כרטיסים ברצף, מהר ובלי לטעות. לוחצים לאן שמצביע החץ האמצעי. כתוב כלל אחר מעל החיצים? עונים לפיו.', time: function () { return 30; },
        tasks: [[5, 1, 35], [14, 5, 32], [24, 8, 28], [34, 12, 25], [43, 18, 22], [52, 23, 30], [60, 30, 27], [68, 35, 27], [76, 40, 23], [84, 45, 25], [91, 50, 21], [97, 90, 18]] },
      { id: 'unique-one', guess: 0.08, how: 'לכל ציור יש זוג זהה, חוץ מאחד (לפעמים שניים). מוצאים אותו.', time: function (p) { return 30 + p * 0.6; },
        tasks: [[5, 1], [12, 4], [20, 6], [28, 9], [38, 13], [48, 16], [56, 20], [64, 24], [72, 29], [80, 36], [87, 42], [93, 50], [98, 80]] }] },
    { skill: 'math', min: 5, games: [
      { id: 'mental-math', guess: 0.25, how: 'פותרים תרגיל בראש ובוחרים את התוצאה.', time: function (p) { return 30 + p * 0.4; },
        tasks: [[3, 1], [12, 6], [22, 10], [30, 15], [38, 20], [48, 25], [56, 30], [62, 35], [70, 40], [76, 45], [80, 50], [86, 60], [94, 80], [98, 100]] },
      { id: 'number-series', guess: 0.25, how: 'בסדרה יש חוק. מוצאים אותו ובוחרים את המספר החסר.', time: function (p) { return 45 + p * 0.6; },
        tasks: [[5, 1], [20, 6], [30, 10], [42, 15], [50, 20], [60, 25], [65, 30], [70, 35], [76, 40], [84, 50], [92, 70], [98, 100]] }] },
    { skill: 'language', min: 4, games: [
      { id: 'synonyms', guess: 0.25, how: 'בוחרים את המילה שדומה במשמעות למילה הגדולה.', time: function (p) { return 25 + p * 0.25; },
        tasks: [[5, 1], [14, 5], [24, 8], [38, 14], [50, 17], [58, 22], [66, 30], [74, 36, 45, 0.17], [84, 45, 45, 0.17]] },
      { id: 'analogies', guess: 0.25, how: 'מוצאים את הקשר בין שתי מילים, ובוחרים מילה או זוג מילים עם אותו קשר.', time: function (p) { return 30 + p * 0.4; },
        tasks: [[4, 1], [10, 5], [18, 9], [26, 13], [34, 16], [42, 20], [52, 27], [60, 35], [67, 39], [74, 45], [80, 60], [86, 65]] }] },
    { skill: 'perception', min: 6, games: [
      { id: 'rotate-shape', guess: 0.27, how: 'בוחרים את אותה צורה, רק מסובבת. צורה הפוכה כמו במראה לא נחשבת.', time: function (p) { return 40 + p * 0.5; },
        tasks: [[5, 1], [12, 3], [22, 6], [32, 9], [42, 12], [50, 16], [58, 20], [64, 23], [72, 27], [80, 31], [88, 36], [95, 40]] },
      { id: 'cube-count', guess: 0.25, how: 'סופרים כמה קוביות יש בבניין, גם אלה שמסתתרות. בשאלות הקשות סופרים רק את המוסתרות.', time: function (p) { return 40 + p * 0.7; },
        tasks: [[3, 1], [8, 2], [14, 3], [22, 4], [32, 6], [42, 8], [50, 10], [60, 13], [68, 16], [76, 19], [84, 20], [90, 36], [97, 42]] }] },
    { skill: 'logic', min: 10, games: [
      { id: 'trios', guess: 0.03, how: 'בוחרים 3 קלפים. בצורה, בצבע, במספר ובמילוי הם כולם זהים או כולם שונים. הקלף השלישי מסיים.', time: function (p) { return 40 + p * 1.3; },
        tasks: [[5, 1, 45, 0.1], [12, 2], [20, 4, 65, 0.1], [27, 5], [34, 7], [42, 9], [50, 11], [58, 14], [66, 17], [76, 20], [86, 23], [95, 26]] },
      { id: 'truth-lies', guess: 0.07, how: 'כל אחד תמיד אומר אמת, או תמיד משקר. מגלים מי אמת ומי שקר, ולוחצים "בדיקה".', time: function (p) { return 60 + p * 1.2; },
        tasks: [[14, 1, 75, 0.33], [34, 5, 100, 0.14], [54, 13, 125, 0.14], [62, 21], [74, 28], [80, 36, 155, 0.03], [88, 43, 165, 0.03], [94, 60, 175, 0.03], [98, 90, 180, 0.03]] }] },
    { skill: 'executive', min: 8, games: [
      { id: 'brain-shift', guess: 0.04, cards: 8, practice: 11, how: '8 כרטיסים ברצף, מהר ובלי לטעות. השלט, או השורה של הכרטיס, אומר מה קובע: צבע, צורה או מספר.', time: function () { return 30; },
        tasks: [[5, 1, 38], [14, 5, 34], [24, 10, 30], [34, 13, 34], [44, 18, 30], [52, 22, 28], [60, 27, 28], [68, 32, 25], [76, 38, 27], [84, 44, 25], [91, 52, 21], [97, 95, 18]] },
      { id: 'delivery-route', guess: 0.02, how: 'נוסעים לכל הבתים ובחזרה לסניף 🏤 בכמה שפחות צעדים. החזרה לסניף מסיימת.', time: function (p) { return 45 + p * 1.2; },
        tasks: [[6, 1], [14, 3], [22, 5], [30, 7], [38, 10], [46, 13], [54, 16], [62, 20], [70, 25], [78, 30], [85, 38], [91, 45], [96, 49], [99, 80]] }] }
  ];

  /* ---------- the engine: how likely each level 1–100 is, after the answers so far ---------- */
  var SLOPE = 8, SLIP = 0.07; // how sharply success falls around the level; an unlucky slip on an easy task
  function chance(level, place, guess) { return guess + (1 - guess - SLIP) / (1 + Math.exp((place - level) / SLOPE)); }
  function posterior(answers) { // answers: [{ p: place, g: guess, ok }]
    var w = [], sum = 0;
    for (var L = 1; L <= 100; L++) {
      var v = Math.exp(-Math.pow((L - 45) / 38, 2) / 2); // before any answer: most people around the middle, wide
      answers.forEach(function (a) { var c = chance(L, a.p, a.g); v *= a.ok ? c : 1 - c; });
      w.push(v); sum += v;
    }
    return w.map(function (x) { return x / sum; });
  }
  function at(w, share) { var s = 0; for (var i = 0; i < 100; i++) { s += w[i]; if (s >= share) return i + 1; } return 100; }
  function estimate(answers) { var w = posterior(answers); return { level: at(w, 0.5), lo: at(w, 0.1), hi: at(w, 0.9) }; }
  /* the place to ask at: 20 first; then big steps (16, 16, …) until the direction turns; after that the likeliest level */
  function target(answers) {
    if (!answers.length) return 20;
    var last = answers[answers.length - 1];
    var turned = answers.some(function (a) { return a.ok !== answers[0].ok; });
    if (!turned) return Math.max(1, Math.min(100, last.p + (last.ok ? 16 : -12)));
    return estimate(answers).level;
  }
  function nextTask(ladder, answers) {
    var gi = ORDER[answers.length % ORDER.length], g = ladder.games[gi], t = target(answers);
    // the same task is not asked three times in a row when a neighbour is about as near
    var best = g.tasks.slice().sort(function (a, b) { return Math.abs(a[0] - t) - Math.abs(b[0] - t); })[0];
    return { gi: gi, game: g, place: best[0], raw: best[1], seconds: best[2] || Math.round(g.time(best[0]) / 5) * 5, guess: best[3] || g.guess };
  }

  /* ---------- storage: { cur: a test in progress, runs: finished ones } ---------- */
  function load() {
    try {
      var d = JSON.parse(window.localStorage.getItem(KEY) || '{}'), runs = Array.isArray(d.runs) ? d.runs : [];
      runs.concat(d.cur || []).forEach(function (r) { // the first version kept the answers by place: זיכרון, חשבון, תפיסה מרחבית
        if (Array.isArray(r.ans)) r.ans = { memory: r.ans[0] || [], math: r.ans[1] || [], perception: r.ans[2] || [] };
      });
      return { cur: d.cur || null, runs: runs };
    }
    catch (e) { return { cur: null, runs: [] }; }
  }

  var css = [
    '.ab{display:flex;flex-direction:column;gap:.8rem;align-items:center;text-align:center;max-width:34rem;margin-inline:auto;width:100%;}',
    '.ab h1{font-size:1.7rem;line-height:1.15;margin:0;}.ab p{margin:0;font-size:1.1rem;line-height:1.4;}',
    '.ab .btn-lg{width:100%;max-width:22rem;}',
    '.ab-list{list-style:none;margin:0;padding:0;width:100%;display:flex;flex-direction:column;gap:.5rem;text-align:start;}',
    '.ab-list li{display:flex;gap:.7rem;align-items:center;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:.55rem .8rem;font-size:1.08rem;line-height:1.35;}',
    '.ab-how li{font-size:1.02rem;line-height:1.3;padding-block:.45rem;}',
    '.ab-list .ab-em{font-size:1.6rem;flex:none;}',
    '.ab-small{color:var(--ink-soft);font-size:.98rem !important;}',
    '.ab-flash{min-height:42vh;display:flex;flex-direction:column;gap:.8rem;align-items:center;justify-content:center;text-align:center;}',
    '.ab-flash .ab-em{font-size:3rem;line-height:1;}.ab-flash p{margin:0;font-size:1.35rem;font-weight:800;}',
    '.ab-res{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:.8rem 1rem;width:100%;text-align:start;display:flex;flex-direction:column;gap:.4rem;}',
    '.ab-res h2{margin:0;font-size:1.2rem;display:flex;justify-content:space-between;gap:.5rem;align-items:baseline;}.ab-res h2 b{font-size:1.7rem;color:var(--c-blue);}',
    '.ab-scale{position:relative;height:1.1rem;border-radius:999px;background:var(--surface-2);border:1px solid var(--line);}',
    '.ab-scale i{position:absolute;top:0;bottom:0;border-radius:999px;background:var(--c-blue-soft);border:2px solid var(--c-blue);}',
    '.ab-scale u{position:absolute;top:-.25rem;bottom:-.25rem;width:.5rem;margin-inline-start:-.25rem;border-radius:4px;background:var(--c-blue);}',
    '.ab-btn{border-color:var(--c-purple);margin-top:.9rem;}.ab-btn .choose-icon{background:var(--c-purple-soft);}',
    /* the question on show: the time is the thing to see; after a practice answer the game's own buttons go */
    '.is-test .play-clock{font-size:1.15rem;background:var(--c-blue);color:#fff;}.is-test .play-clock.is-low{background:var(--c-red);}.is-test .play-clock.is-study{background:var(--c-purple);}',
    '.is-test .play-bar-fill{background:var(--c-blue);}',
    '.ab-done .btn{display:none !important;}',
    '.ab-next{display:flex;justify-content:center;padding:.3rem 0;}'
  ].join('');

  /* api, from app.js: el, screen(depth, back), screenNo(), startGame(game, test), home(), icon(game), emoji(skill) */
  function create(api) {
    var el = api.el, data = load(), live = null; // live = the question on show
    document.head.appendChild(el('style', { text: css }));
    function save() { try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ } }
    function label(skill) { return BG.SKILLS[skill].label; }
    function btn(text, fn, quiet) { return el('button', { class: 'btn btn-lg ' + (quiet ? 'btn-quiet' : 'btn-primary'), type: 'button', onclick: fn }, text); }
    function page(depth, back, kids, cls) { live = null; var root = api.screen(depth, back); root.appendChild(el('section', { class: cls || 'ab' }, kids)); }

    function answers(lad) { return data.cur.ans[lad.skill] || (data.cur.ans[lad.skill] = []); }
    function unfinished() { return LADDERS.filter(function (l) { return answers(l).length < QUESTIONS; }); } // the first of them is the one now
    var minutes = LADDERS.reduce(function (s, l) { return s + l.min; }, 0);
    function homeButton() {
      var left = data.cur ? unfinished().length : 0;
      return el('button', { class: 'btn choose-btn ab-btn', type: 'button', onclick: intro }, [
        el('span', { class: 'choose-icon', 'aria-hidden': 'true' }, '🎓'),
        el('span', { class: 'hero-go-text' }, [el('span', { class: 'hero-go-main' }, 'מבחן היכולות'),
          el('span', { class: 'hero-go-sub' }, data.cur ? 'התחלתם מבחן. ' + (left === 1 ? 'נשאר נושא אחד' : 'נשארו ' + left + ' נושאים')
            : 'שאלות עם שעון, שמוצאות את הרמה שלכם')])]);
    }

    function intro() {
      var ready = false, mark = 0; // a question needs its game's file
      BG.whenLoaded(null, function () { ready = true; if (mark && api.screenNo() === mark) intro(); });
      if (!ready) { page(1, api.home, [el('p', null, 'רגע, המבחן נטען…')]); mark = api.screenNo(); return; }
      var cur = data.cur, last = data.runs[data.runs.length - 1];
      page(1, api.home, [
        el('h1', null, '🎓 מבחן היכולות'),
        el('p', null, 'המחשב מחפש את הרמה שלכם: תשובה נכונה מביאה שאלה קשה יותר, וטעות מביאה שאלה קלה יותר.'),
        btn(cur ? 'ממשיכים את המבחן' : 'מתחילים', function () {
          if (!data.cur) { data.cur = { d: Date.now(), ans: {}, practised: {} }; save(); }
          ability();
        }),
        el('ul', { class: 'ab-list' }, [
          el('li', null, [el('span', { class: 'ab-em' }, '🧩'), LADDERS.length + ' נושאים: ' + LADDERS.map(function (l) { return label(l.skill); }).join(', ') + '. בכל נושא ' + QUESTIONS + ' שאלות.']),
          el('li', null, [el('span', { class: 'ab-em' }, '⏱️'), 'לכל שאלה יש זמן. נגמר הזמן? ממשיכים לשאלה הבאה. בסך הכול כ-' + minutes + ' דקות.']),
          el('li', null, [el('span', { class: 'ab-em' }, '🙂'), 'כמעט כולם טועים בערך בשליש מהשאלות. ככה המבחן בנוי.']),
          el('li', null, [el('span', { class: 'ab-em' }, '☕'), 'כדאי לחלק לכמה פעמים: אפשר לעצור ולהמשיך גם ביום אחר. הרמות והמדליות במשחקים לא משתנות.'])
        ]),
        cur ? btn('להתחיל מבחן חדש', function () { data.cur = null; save(); intro(); }, true) : null,
        last ? btn('התוצאה האחרונה', function () { results(last); }, true) : null
      ]);
    }

    // before each ability: what is coming
    function ability() {
      var todo = unfinished(), lad = todo[0];
      if (!lad) { finished(); return; }
      var begun = answers(lad).length;
      page(1, api.home, [
        el('p', { class: 'ab-small' }, 'נושא ' + (LADDERS.length - todo.length + 1) + ' מתוך ' + LADDERS.length + ' · כ-' + lad.min + ' דקות'),
        el('h1', null, api.emoji(lad.skill) + ' ' + label(lad.skill)),
        el('ul', { class: 'ab-list ab-how' }, lad.games.map(function (g) {
          return el('li', null, [api.icon(BG.getGame(g.id)), el('span', null, [el('strong', null, BG.getGame(g.id).name + '. '), g.how])]);
        })),
        btn('קדימה', ask),
        el('p', { class: 'ab-small' }, begun ? 'ממשיכים משאלה ' + (begun + 1) + '.' : 'לפני כל משחק: שאלת ניסיון אחת, בלי שעון.'),
        btn('הפסקה, אמשיך אחר כך', api.home, true)
      ]);
    }

    function ask() {
      var cur = data.cur, lad = unfinished()[0];
      if (!lad) { finished(); return; }
      var ans = answers(lad);
      var t = nextTask(lad, ans), game = BG.getGame(t.game.id), practice = !cur.practised[t.game.id];
      var me = live = { practice: practice };
      api.startGame(game, {
        practice: practice, raw: practice ? t.game.practice || t.game.tasks[0][1] : t.raw, cards: t.game.cards ? (practice ? 4 : t.game.cards) : 0, seconds: t.seconds,
        progress: practice ? 'שאלת ניסיון' : 'שאלה ' + (ans.length + 1) + '/' + QUESTIONS,
        onLeave: stopped,
        onPracticed: function () { cur.practised[t.game.id] = true; save(); live = null; flash('⏱️', 'ועכשיו השאלות, עם שעון', 1400, ask); },
        onAnswer: function (ok, ms, late) {
          if (live !== me) return;
          live = null;
          ans.push({ p: t.place, g: t.guess, ok: !!ok, id: t.game.id, raw: t.raw, ms: Math.round(ms), s: t.seconds });
          save();
          var next = ans.length < QUESTIONS ? lad.games[ORDER[ans.length]] : null;
          var change = next && next !== t.game;
          flash(late ? '⏰' : '✔️', (late ? 'נגמר הזמן, ממשיכים' : 'התשובה נשמרה') + (change ? '. עכשיו: ' + BG.getGame(next.id).name : ''), change || late ? 1500 : 900, next ? ask : function () { abilityDone(lad); });
        }
      });
    }
    // a short quiet screen between questions (right or wrong is not told, as in such tests)
    function flash(em, text, ms, then) {
      page(3, stopped, [el('span', { class: 'ab-em', 'aria-hidden': 'true' }, em), el('p', { role: 'status' }, text)], 'ab-flash');
      var mark = api.screenNo();
      setTimeout(function () { if (api.screenNo() === mark) then(); }, ms);
    }
    function stopped() {
      page(1, api.home, [el('h1', null, '☕ המבחן נעצר'), el('p', null, 'כל התשובות נשמרו. במקום השאלה שנעצרה תבוא שאלה אחרת.'),
        btn('ממשיכים', function () { if (answers(unfinished()[0] || LADDERS[0]).length % QUESTIONS) ask(); else ability(); }), btn('לדף הבית, אמשיך אחר כך', api.home, true)]);
    }
    // the phone rang, another tab: the question on show does not count, and another comes in its place
    document.addEventListener('visibilitychange', function () { if (document.hidden && live && !live.practice) stopped(); });

    function finished() {
      var run = { d: Date.now(), res: {}, ans: data.cur.ans };
      LADDERS.forEach(function (l) { run.res[l.skill] = estimate(answers(l)); });
      data.runs.push(run); if (data.runs.length > 30) data.runs.shift();
      data.cur = null; save(); results(run);
    }
    function abilityDone(lad) {
      var todo = unfinished(), left = todo.length;
      if (!left) { finished(); return; }
      page(1, api.home, [el('h1', null, '👏 סיימתם את הנושא ' + label(lad.skill)),
        el('p', null, left === 1 ? 'נשאר נושא אחד: ' + label(todo[0].skill) + '.' : 'נשארו ' + left + ' נושאים. הבא: ' + label(todo[0].skill) + '.'),
        el('p', null, 'רוצים לשתות משהו? השעון לא רץ עכשיו.'),
        btn('לנושא הבא', ability), btn('הפסקה, אמשיך אחר כך', api.home, true)]);
    }

    // the player's level (1–100, as shown in the game) whose own level is nearest to raw
    function shownLevel(id, raw) {
      var best = 1;
      for (var L = 1; L <= 100; L++) if (Math.abs(BG.gameLevel(id, L) - raw) < Math.abs(BG.gameLevel(id, best) - raw)) best = L;
      return best;
    }
    function results(run) {
      var i = data.runs.indexOf(run), prev = i > 0 ? data.runs[i - 1] : null;
      var skills = LADDERS.filter(function (l) { return run.res[l.skill]; });
      var sorted = skills.slice().sort(function (a, b) { return run.res[b.skill].level - run.res[a.skill].level; });
      var top = run.res[sorted[0].skill], second = run.res[sorted[1].skill];
      page(1, api.home, [
        el('h1', null, '🎓 התוצאה שלכם'),
        el('p', null, top.level - second.level >= 10 ? 'הנושא החזק שלכם: ' + label(sorted[0].skill) + '.' : 'הנושאים החזקים שלכם קרובים זה לזה: ' + label(sorted[0].skill) + ' ו' + label(sorted[1].skill) + '.')
      ].concat(skills.map(function (l) {
        var r = run.res[l.skill], p = prev && prev.res[l.skill], a = run.ans[l.skill] || [];
        var right = a.filter(function (x) { return x.ok; }).length, d = p ? r.level - p.level : 0;
        return el('div', { class: 'ab-res' }, [
          el('h2', null, [api.emoji(l.skill) + ' ' + label(l.skill), el('b', null, String(r.level))]),
          el('div', { class: 'ab-scale', role: 'img', 'aria-label': 'רמה ' + r.level + ' מתוך 100, בין ' + r.lo + ' ל-' + r.hi }, [
            el('i', { style: { insetInlineStart: r.lo + '%', width: Math.max(2, r.hi - r.lo) + '%' } }), el('u', { style: { insetInlineStart: r.level + '%' } })]),
          el('p', null, 'כנראה בין ' + r.lo + ' ל-' + r.hi + ' מתוך 100. עניתם נכון על ' + right + ' מתוך ' + a.length + '.'),
          p ? el('p', null, Math.abs(d) < 12 ? 'בערך כמו במבחן הקודם (' + p.level + ').' : d > 0 ? '⬆️ גבוה מהמבחן הקודם (' + p.level + ').' : 'במבחן הקודם: ' + p.level + '. זה משתנה מיום ליום.') : null,
          el('p', { class: 'ab-small' }, 'להתאמן: ' + l.games.map(function (g) {
            var near = g.tasks.slice().sort(function (x, y) { return Math.abs(x[0] - r.level) - Math.abs(y[0] - r.level); })[0];
            return BG.getGame(g.id).name + ' ברמה ' + shownLevel(g.id, near[1]);
          }).join(', ') + '.')
        ]);
      })).concat([
        el('p', { class: 'ab-small' }, 'הציון הוא בסולם של האתר בלבד, והוא עדיין ראשוני. זה לא מבחן IQ ולא בדיקה רפואית. עייפות, רעש או טלפון קטן משפיעים עליו.'),
        btn('לדף הבית', api.home)
      ]));
    }
    return { homeButton: homeButton, open: intro };
  }

  BG.AbilityTest = { create: create, _model: { LADDERS: LADDERS, QUESTIONS: QUESTIONS, chance: chance, estimate: estimate, nextTask: nextTask } };
})();
