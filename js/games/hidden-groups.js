/* מה הקשר? — a board of words that hide in groups: find the words that share something ("fruits", "things that fly",
   "בית ___"), select them and press "בדיקה". A group found moves up with its name. 1–5: three groups of three plain
   categories; then three of four; from 13 four of four; from 21 groups by a feature ("round things") and then words
   that go with a word ("בית ___"), and tempting words that seem to fit two groups. Every board has exactly one way to
   split it (checked by a solver before it is shown). A wrong try is explained (how many of the words do go together);
   "רמז" names a group, then marks its words one by one; the last group falls in place by itself; the answer only on
   asking after two tries or clues. No board repeats (ctx.noRepeat) and the groups take turns (ctx.unseenFirst).
   Language. Untimed. */
(function () {
  'use strict';

  /* name|tier|words. Tier 1: plain categories; 2: narrower ones; 3: a feature or an occasion; 4: words that go with
     a word. A word may be in more than one list (that is how a word can tempt towards another group). */
  var GROUPS = [
    'פירות|1|תפוח בננה תפוז אגס ענבים אבטיח לימון שזיף אפרסק דובדבן תות מנגו',
    'ירקות|1|גזר מלפפון עגבנייה חסה בצל שום פלפל חציל תירס כרוב דלעת צנון',
    'חיות בחווה|1|פרה כבשה עז סוס חמור תרנגולת ברווז חזיר',
    'חיות בר|1|אריה נמר פיל ג׳ירפה זברה קוף דוב זאב שועל קרנף',
    'צבעים|1|אדום כחול ירוק צהוב סגול כתום ורוד שחור לבן חום אפור',
    'רהיטים|1|כיסא שולחן מיטה ספה ארון שידה כורסה מדף',
    'בגדים|1|חולצה מכנסיים שמלה חצאית מעיל סוודר גרביים כובע צעיף',
    'חלקי הגוף|1|יד רגל ראש אף אוזן עין פה בטן גב כתף ברך',
    'כלי תחבורה|1|מכונית אוטובוס רכבת מטוס אופניים אונייה משאית מונית אופנוע',
    'בני משפחה|1|אמא אבא סבא סבתא דוד דודה אח אחות נכד נכדה',
    'כלי אוכל|1|מזלג כף סכין צלחת כוס קערה כפית ספל',
    'מזג האוויר|1|גשם שלג רוח ענן ברק רעם ערפל ברד סערה',
    'ימי השבוע|1|ראשון שני שלישי רביעי חמישי שישי שבת',
    'מספרים|1|אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע עשר',
    'ציפורים|2|יונה עורב דרור נשר ינשוף תוכי חסידה טווס שחף סנונית',
    'חרקים|2|נמלה דבורה זבוב יתוש פרפר חיפושית ג׳וק צרצר חרגול',
    'חיות ים|2|דג כריש לוויתן דולפין תמנון מדוזה סרטן חסילון',
    'מקצועות|2|רופא מורה נגר טבח שוטר טייס צייר גנן אופה חשמלאי דוור נהג',
    'כלי נגינה|2|פסנתר גיטרה כינור חליל תוף חצוצרה עוגב נבל מפוחית סקסופון',
    'ענפי ספורט|2|כדורגל כדורסל טניס שחייה ריצה גולף סקי אגרוף כדורעף',
    'ערים בישראל|2|חיפה ירושלים אילת טבריה צפת עכו נתניה אשדוד רחובות חולון הרצליה נצרת',
    'ארצות|2|צרפת איטליה ספרד יוון מצרים סין הודו יפן קנדה ברזיל',
    'כלי עבודה|2|פטיש מסור מברג צבת מקדחה מגרפה מעדר',
    'פרחים|2|ורד חמנייה כלנית רקפת נרקיס צבעוני סחלב חרצית יסמין',
    'עצים|2|אלון אורן ברוש זית תאנה דקל ערבה אקליפטוס שקד',
    'משקאות|2|מים חלב מיץ תה קפה יין בירה לימונדה סודה קקאו',
    'ממתקים|2|עוגה עוגייה סופגנייה גלידה שוקולד ופל סוכרייה מרשמלו',
    'תבלינים|2|מלח כמון כורכום פפריקה קינמון זעתר אורגנו בזיליקום נענע פלפל',
    'חגים|2|פסח שבועות סוכות חנוכה פורים כיפור',
    'חודשים עבריים|2|תשרי חשוון כסלו טבת שבט אדר ניסן אייר סיוון תמוז אב אלול',
    'רגשות|2|שמחה עצב כעס פחד אהבה קנאה גאווה בושה געגוע',
    'צורות|2|עיגול ריבוע משולש מלבן כוכב מעוין אליפסה לב',
    'כלי כתיבה|2|עיפרון עט מחק סרגל מחברת מחדד טוש גיר קלמר',
    'מקומות בבית|2|מטבח סלון מרפסת מקלחת מרתף מחסן פרוזדור חצר',
    'מכשירי חשמל|2|מקרר תנור מזגן מיקרוגל טוסטר מאוורר מייבש מדיח קומקום',
    'תכשיטים|2|שרשרת טבעת עגיל צמיד סיכה תליון',
    'דמויות מהתנ״ך|2|אברהם יצחק יעקב שרה רבקה רחל לאה משה אהרון מרים דוד שלמה',
    'מאכלים ישראליים|2|פלאפל חומוס שקשוקה שניצל בורקס סביח מלאווח ג׳חנון טחינה פתיתים',
    'דברים עגולים|3|כדור גלגל מטבע טבעת צלחת פיתה שעון עיגול תפוז ירח',
    'דברים שעפים|3|מטוס ציפור פרפר עפיפון בלון מסוק דבורה טיל זבוב יונה נשר',
    'דברים עם מקשים|3|פסנתר מחשב טלפון מחשבון שלט אקורדיון מקלדת',
    'דברים עם רגליים, שאינם חיים|3|שולחן כיסא מיטה כורסה שרפרף חצובה',
    'דברים שיש להם שיניים|3|מסרק מסור מזלג רוכסן שום כריש',
    'דברים שיש להם ראש|3|מסמר סיכה כרוב גפרור חסה פטיש שום',
    'דברים חמים|3|שמש תנור אש מרק תה קפה מדבר קומקום',
    'דברים קרים|3|שלג קרח גלידה מקרר מזגן קרחון ברד',
    'דברים אדומים|3|עגבנייה תות דובדבן דם כבאית רימון ורד שפתון',
    'דברים צהובים|3|בננה לימון שמש חמנייה מונית אפרוח גבינה חלמון תירס',
    'דברים ירוקים|3|דשא מלפפון זית צפרדע קיווי עלה חסה ברוקולי',
    'דברים בשמיים|3|ירח כוכב ענן שמש קשת מטוס',
    'דברים שמצלצלים|3|פעמון טלפון שעון אזעקה',
    'דברים עם כנפיים|3|ציפור פרפר מטוס דבורה מלאך יתוש זבוב תרנגולת',
    'דברים עם דפים|3|ספר עיתון מחברת יומן מילון אלבום סידור',
    'דברים עם חורים|3|גבינה מסננת כפתור ספוג חליל רשת מחט',
    'דברים עם קליפה|3|תפוז בננה ביצה אגוז אבטיח בצל לימון רימון',
    'דברים שמדליקים|3|נר מנורה אש גפרור טלוויזיה תנור מזגן פנס',
    'בחנוכה|3|חנוכייה סביבון לביבה סופגנייה נר שמן מכבים',
    'בליל הסדר|3|מצה מרור חרוסת הגדה כרפס אפיקומן',
    'בפורים|3|מגילה רעשן תחפושת משלוח המן אסתר מרדכי',
    'בשבת|3|נרות חלה קידוש יין חמין הבדלה',
    'בחוף הים|3|חול גל צדף מגבת מציל שמשייה מטקות דלי',
    'שמות של אנשים שהם גם חיות|3|זאב צבי יעל אריה יונה דבורה',
    'שמות של אנשים שהם גם מילים|3|ורד טל שחר גל אור ירדן שקד חן',
    'בית ___|4|ספר חולים קפה מרקחת משפט כנסת קברות מלון',
    '___ שלג|4|כדור איש פתית סופת',
    'עוגת ___|4|גבינה שוקולד שמרים גזר דבש תפוחים',
    'ראש ___|4|ממשלה חודש עיר השנה גדול קטן',
    'יום ___|4|הולדת עצמאות נישואין זיכרון כיף כיפור שישי',
    '___ ים|4|כוכב סוס אריה שפת חוף',
    'שעון ___|4|יד קיר מעורר חול שמש עצר',
    'גן ___|4|ילדים חיות עדן שעשועים לאומי',
    'אבן ___|4|חן דרך פינה ריחיים שואבת',
    'כף ___|4|יד רגל מאזניים זכות',
    'תפוח ___|4|אדמה עץ זהב אדם',
    'כלי ___|4|נגינה עבודה תחבורה כתיבה נשק',
    '___ חולים|4|בית קופת ביטוח אחות',
    'ספר ___|4|תורה טלפונים בישול תהילים זיכרונות'
  ].map(function (l, i) {
    var p = l.split('|');
    return { id: i, name: p[0], tier: Number(p[1]), words: p[2].split(' ') };
  });

  /* Level 1–100 → k groups of m words; the highest tier; how many groups of tier 3–4 at least; how many words on
     the board should fit two groups (tempting ones); mistakes that still count; boards a session. */
  function spec(L) {
    if (L <= 5) return { k: 3, m: 3, tier: 1, high: 0, over: 0, miss: 1, rounds: 3 };
    if (L <= 12) return { k: 3, m: 4, tier: 2, high: 0, over: 0, miss: 1, rounds: 3 };
    if (L <= 20) return { k: 4, m: 4, tier: 2, high: 0, over: 0, miss: 1, rounds: 2 };
    if (L <= 35) return { k: 4, m: 4, tier: 3, high: 1, over: 1, miss: 2, rounds: 2 };
    if (L <= 50) return { k: 4, m: 4, tier: 4, high: 2, over: 2, miss: 2, rounds: 2 };
    if (L <= 75) return { k: 4, m: 4, tier: 4, high: 2, over: 3, miss: 2, rounds: 2 };
    return { k: 4, m: 4, tier: 4, high: 3, over: 3, miss: 2, rounds: 2 };
  }

  /* How many ways the board splits into the chosen groups (stops at 2): each word to a group whose list has it,
     m words a group. */
  function splits(words, groups, m) {
    var count = 0, fill = groups.map(function () { return 0; });
    (function go(i) {
      if (count > 1) return;
      if (i === words.length) { count++; return; }
      for (var g = 0; g < groups.length; g++) {
        if (fill[g] < m && groups[g].words.indexOf(words[i]) !== -1) { fill[g]++; go(i + 1); fill[g]--; }
      }
    })(0);
    return count;
  }

  /* A board: k groups, m words each, exactly one way to split it, as close as can be to sp.over tempting words.
     order: the groups, the ones not used lately first. */
  function makeBoard(sp, order, R) {
    var allowed = order.filter(function (g) { return g.tier <= sp.tier; });
    var best = null;
    for (var t = 0; t < 400; t++) {
      var high = allowed.filter(function (g) { return g.tier >= 3; }), low = allowed.filter(function (g) { return g.tier < 3; });
      // mostly from the front of the list (not used lately), a little at random so boards differ
      var shared = function (g, out) { // words g has in common with the groups already chosen
        return g.words.filter(function (w) { return out.some(function (o) { return o.words.indexOf(w) !== -1; }); }).length;
      };
      var take = function (list, n, out) {
        for (var q = 0; q < n; q++) {
          var pool = list.filter(function (g) { return out.indexOf(g) === -1; });
          // tempting words wanted: half the time a group that shares words with the ones chosen
          var near = sp.over && out.length && Math.random() < 0.6 ? pool.filter(function (g) { return shared(g, out) > 0; }) : [];
          var from = near.length ? near : pool.slice(0, Math.max(n + 3, 8));
          if (!from.length) return;
          out.push(R.shuffle(from)[0]);
        }
      };
      var chosen = [];
      take(high, sp.high, chosen);
      take(sp.high ? allowed : low.length >= sp.k ? low : allowed, sp.k - chosen.length, chosen);
      if (chosen.length < sp.k) continue;
      var board = [], groups = [], fail = false;
      for (var i = 0; i < chosen.length && !fail; i++) {
        var g = chosen[i];
        var others = chosen.filter(function (o) { return o !== g; });
        var tempting = function (w) { return others.some(function (o) { return o.words.indexOf(w) !== -1; }); };
        var cand = R.shuffle(g.words.filter(function (w) {
          if (board.indexOf(w) !== -1) return false;
          // no tempting words when the level has none: a word may not fit another group on the board
          return sp.over || !tempting(w);
        }));
        // when tempting words are wanted, sometimes put one of them first
        if (sp.over && Math.random() < 0.5) cand.sort(function (a, b) { return tempting(b) - tempting(a); });
        if (cand.length < sp.m) { fail = true; break; }
        var mine = cand.slice(0, sp.m);
        mine.forEach(function (w) { board.push(w); });
        groups.push({ g: g, words: mine });
      }
      if (fail) continue;
      if (splits(board, chosen, sp.m) !== 1) continue;
      var over = board.filter(function (w) { return chosen.filter(function (o) { return o.words.indexOf(w) !== -1; }).length > 1; }).length;
      var score = Math.abs(over - sp.over);
      if (!best || score < best.score) best = { score: score, groups: groups, words: R.shuffle(board.slice()) };
      if (!score) break;
    }
    return best && { groups: best.groups, words: best.words };
  }

  var COLORS = ['blue', 'green', 'purple', 'red'];

  var css = [
    '.hg-wrap{width:100%;max-width:34rem;display:flex;flex-direction:column;align-items:stretch;gap:.45rem;}',
    '.hg-found{display:flex;flex-direction:column;gap:.35rem;}',
    '.hg-band{border-radius:var(--radius-sm);border:3px solid;padding:.2rem .5rem;text-align:center;line-height:1.3;font-size:1.05rem;}',
    '.hg-band b{font-size:1.1rem;}',
    '.hg-band span{font-weight:600;}',
    '.hg-c1 .hg-w{min-height:3rem;}.hg-c1 .hg-wrap{gap:.35rem;}',
    '.hg-c2 .hg-w{min-height:2.6rem;}.hg-c2 .hg-band{font-size:.95rem;padding:.1rem .4rem;}.hg-c2 .hg-band b{font-size:1rem;}.hg-c2 .hg-grid{gap:.3rem;}',
    '.hg-band.c-blue{background:var(--c-blue-soft);border-color:var(--c-blue);}',
    '.hg-band.c-green{background:var(--c-green-soft);border-color:var(--c-green);}',
    '.hg-band.c-purple{background:var(--c-purple-soft);border-color:var(--c-purple);}',
    '.hg-band.c-red{background:var(--c-red-soft);border-color:var(--c-red);}',
    '.hg-grid{display:grid;grid-template-columns:repeat(var(--m,4),minmax(0,1fr));gap:.4rem;}',
    '.hg-w{min-height:3.5rem;padding:.2rem .15rem;border-radius:var(--radius-sm);border:2px solid var(--line);background:var(--surface);',
    'box-shadow:var(--shadow);font-family:var(--font-display);font-weight:800;font-size:clamp(1.05rem,4.7vw,1.45rem);color:var(--ink);',
    'cursor:pointer;line-height:1.1;white-space:nowrap;overflow:hidden;}',
    '.hg-w.is-long{font-size:clamp(.92rem,4vw,1.3rem);}',
    '.hg-w.is-xlong{font-size:clamp(.8rem,3.5vw,1.15rem);}',
    '.hg-w.is-sel{background:var(--c-yellow-soft);border-color:var(--c-yellow);box-shadow:0 0 0 3px var(--c-yellow);}',
    '.hg-w.is-tip{box-shadow:0 0 0 4px var(--c-purple);}',
    '.hg-w.is-bad{animation:hg-shake .45s ease-in-out;}',
    '@keyframes hg-shake{0%,100%{translate:0 0;}25%{translate:-4px 0;}75%{translate:4px 0;}}',
    '.hg-count{text-align:center;font-weight:700;color:var(--ink-soft);font-size:1rem;}',
    '.hg-sol{background:none;border:0;padding:.2rem .4rem;margin-top:.3rem;font:inherit;font-size:.95rem;font-weight:700;color:var(--ink-soft);',
    'text-decoration:underline;cursor:pointer;align-self:center;}'
  ].join('');

  BrainGames.register({
    id: 'hidden-groups',
    name: 'מה הקשר?',
    skill: 'language',
    isNew: true,
    maxLevel: 100,
    tagline: 'המילים מסתתרות בקבוצות: מצאו מה מחבר ביניהן',
    benefit: 'מיון לקבוצות, אוצר מילים וגמישות מחשבתית',
    instructions: [
      'על הלוח יש מילים, והן מתחלקות לקבוצות נסתרות. לכל קבוצה יש משהו משותף, למשל "פירות" או "דברים שעפים".',
      'בחרו את המילים של קבוצה אחת (לחיצה נוספת מבטלת), ולחצו "בדיקה". קבוצה שמצאתם עולה למעלה עם השם שלה.',
      'טעיתם? תראו כמה מהמילים שבחרתם כן שייכות יחד, ותנסו שוב: הטעות נספרת, אבל הלוח נשאר ומתקנים.',
      'בהתחלה 3 קבוצות של 3 מילים, ואחר כך 4 קבוצות של 4. בהמשך יש קבוצות כמו "בית ___" (בית ספר, בית קפה…), ומילים שנראות שייכות לשתי קבוצות: רק דרך אחת מחלקת את כל הלוח.',
      'תקועים? "רמז" אומר שם של קבוצה, ואחר כך מסמן מילים שלה. אין שעון.'
    ],
    css: css,
    _model: { GROUPS: GROUPS, spec: spec, splits: splits, makeBoard: makeBoard },
    /* "לימוד הכללים": the rules, then a mistake on purpose (user: "the mistake part is not explained well"): what
       the message says, that it counts but the board stays, and how to fix it; then the rest of the board. */
    tutorial: { level: 1, free: true, steps: [
      { say: 'על הלוח יש מילים שמתחלקות לקבוצות נסתרות. בכל קבוצה יש מילים עם משהו משותף, למשל שלושה פירות. בוחרים את המילים של קבוצה אחת ולוחצים "בדיקה".' },
      { say: function (b) { return b.__tutMistakeSay ? b.__tutMistakeSay() : ''; },
        tap: function (b) { return b.__tutMistake && b.__tutMistake(); },
        wait: function (b) { return !(b.__tutMistake && b.__tutMistake()); },
        why: function (b) { return b.__tutMistakeWhy ? b.__tutMistakeWhy() : ''; } },
      { say: function (b) { return b.__tutFixSay ? b.__tutFixSay() : ''; },
        tap: function (b) { return b.__tutFix && b.__tutFix(); },
        wait: function (b) { return !(b.__tutFix && b.__tutFix()); },
        why: 'נכון! תיקנתם בלי להתחיל מחדש. קבוצה שמצאתם עולה למעלה עם השם שלה.' },
      { say: function (b) { return (b.__tutSay && b.__tutSay()) || 'לחצו על המילים המסומנות, ואז על "בדיקה".'; },
        tap: function (b) { return b.__tutNext && b.__tutNext(); },
        wait: function (b) { return !(b.__tutNext && b.__tutNext()); },
        why: 'יפה! מצאתם את כל הקבוצות. כך משחקים: בוחרים, בודקים, ואם טעיתם, קוראים כמה מתאימות ומתקנים. תקועים? "רמז".' }
    ] },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level) || 1)));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' לוחות מתוך ' + ROUNDS }); return; }
        ctx.setProgress(round, ROUNDS);
        var order = ctx.unseenFirst('group', GROUPS, function (g) { return g.name; });
        var B = ctx.noRepeat(function () { return makeBoard(sp, order, ctx); },
          function (b) { return b.words.slice().sort().join(' '); });
        ctx.markSeen('group', B.groups.map(function (x) { return x.g; }), function (g) { return g.name; });
        play(B);
      }

      function play(B) {
        root.innerHTML = '';
        var m = sp.m, sel = [], solved = [], wrongs = 0, hints = 0, done = false, tries = {};
        var tipGroup = null, tipMarks = 0;
        var found = el('div', { class: 'hg-found' });
        var grid = el('div', { class: 'hg-grid', style: { '--m': m } });
        var countEl = el('p', { class: 'hg-count' });
        var checkBtn = el('button', { class: 'btn btn-primary', type: 'button', onclick: check }, 'בדיקה');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { sel = []; draw(); } }, 'ביטול בחירה');
        var acts = el('div', { class: 'g-actions' }, [checkBtn, hintBtn, clearBtn]);
        var solLink = el('button', { class: 'hg-sol', type: 'button', onclick: function () { if (!done) showAll(); } }, 'לא מצליחים? הראה לי את הקבוצות');
        ctx.lastResort(solLink, hintBtn);
        var waitRow = el('div', { class: 'g-actions', hidden: true });
        root.appendChild(el('div', { class: 'hg-wrap' }, [found, grid, countEl, acts, solLink, waitRow]));
        var btns = {};
        B.words.forEach(function (w) {
          var b = el('button', { class: 'hg-w' + (w.length >= 8 ? ' is-xlong' : w.length >= 6 ? ' is-long' : ''), type: 'button',
            onclick: function () { tap(w); } }, w);
          btns[w] = b;
          grid.appendChild(b);
        });
        ctx.setStatus('מצאו ' + B.groups.length + ' קבוצות של ' + m + ' מילים עם משהו משותף');
        draw();

        /* every word on one line (user: "long words like תפוחים and שוקולד don't enter in one line"): a word that does
           not fit its button gets smaller letters, only as much as needed */
        function fitWords() {
          B.words.forEach(function (w) {
            var b = btns[w];
            if (!b.isConnected || !b.clientWidth) return;
            b.style.fontSize = '';
            var fs = parseFloat(getComputedStyle(b).fontSize);
            while (b.scrollWidth > b.clientWidth && fs > 11) { fs -= 0.5; b.style.fontSize = fs + 'px'; }
          });
        }
        ctx.onScreenChange(grid, fitWords, 'hg-words');
        function groupOf(w) { for (var i = 0; i < B.groups.length; i++) if (B.groups[i].words.indexOf(w) !== -1) return B.groups[i]; return null; }
        function left() { return B.groups.filter(function (x) { return solved.indexOf(x) === -1; }); }
        function draw() {
          B.words.forEach(function (w) {
            var b = btns[w];
            b.classList.toggle('is-sel', sel.indexOf(w) !== -1);
            b.disabled = done;
          });
          checkBtn.disabled = done || sel.length !== m;
          clearBtn.disabled = done || !sel.length;
          hintBtn.disabled = done;
          setTimeout(function () { ctx.fitSteps(root, ['hg-c1', 'hg-c2']); fitWords(); }, 0); // a band is added, a row of words goes
          countEl.textContent = 'נבחרו ' + sel.length + ' מתוך ' + m + ' · נמצאו ' + solved.length + ' מתוך ' + B.groups.length + ' קבוצות' + (wrongs ? ' · טעויות: ' + wrongs : '');
        }
        function tap(w) {
          if (done) return;
          var i = sel.indexOf(w);
          if (i !== -1) { sel.splice(i, 1); ctx.sound('tap'); draw(); return; }
          if (sel.length >= m) { ctx.setStatus('אפשר לבחור ' + m + ' מילים. לחצו על מילה צהובה כדי לבטל אותה'); return; }
          sel.push(w); ctx.sound('tap'); draw();
          if (sel.length === m) ctx.setStatus('לחצו "בדיקה"');
        }
        function bandOf(x, i) {
          return el('div', { class: 'hg-band c-' + COLORS[i % COLORS.length] }, [el('b', null, x.g.name + ': '), el('span', null, x.words.join(', '))]);
        }
        function solve(x, quiet) {
          solved.push(x);
          found.appendChild(bandOf(x, solved.length - 1));
          x.words.forEach(function (w) { btns[w].remove(); });
          sel = sel.filter(function (w) { return x.words.indexOf(w) === -1; });
          if (tipGroup === x) { tipGroup = null; tipMarks = 0; }
          B.words.forEach(function (w) { if (btns[w]) btns[w].classList.remove('is-tip'); });
          if (!quiet) ctx.sound('good');
          draw();
        }
        function check() {
          if (done || sel.length !== m) return;
          var key = sel.slice().sort().join(' ');
          if (tries[key]) { ctx.setStatus('כבר ניסיתם בדיוק את המילים האלה. החליפו לפחות מילה אחת'); return; }
          var x = groupOf(sel[0]);
          if (x && sel.every(function (w) { return x.words.indexOf(w) !== -1; })) {
            solve(x);
            var rest = left();
            if (!rest.length) return end(false);
            // the last group too is the player's to choose (user: "allow them to choose the members of the last group")
            ctx.setStatus('נכון: ' + x.g.name + '! ' + (rest.length === 1 ? 'נשארה קבוצה אחת: בחרו את המילים שלה ולחצו "בדיקה"'
              : rest.length === 2 ? 'עוד שתי קבוצות' : 'עוד ' + rest.length + ' קבוצות'));
            return;
          }
          tries[key] = true;
          wrongs++;
          ctx.sound('bad');
          sel.forEach(function (w) { var b = btns[w]; b.classList.remove('is-bad'); void b.offsetWidth; b.classList.add('is-bad'); });
          // why it is not a group: how many do go together, or a group they all fit but one of them is needed elsewhere
          var most = 0;
          left().forEach(function (g) { var c = sel.filter(function (w) { return g.words.indexOf(w) !== -1; }).length; if (c > most) most = c; });
          var fits = left().map(function (g) { return g.g; }).filter(function (g) { return sel.every(function (w) { return g.words.indexOf(w) !== -1; }); })[0];
          ctx.setStatus(fits
            ? 'כל המילים האלה באמת מתאימות ל"' + fits.name + '", אבל אחת מהן שייכת לקבוצה אחרת על הלוח. איזו?'
            : most === m - 1 ? 'כמעט! ' + (m - 1) + ' מהמילים שבחרתם שייכות לאותה קבוצה, ואחת לא. החליפו אותה'
              : most >= 2 ? 'לא קבוצה: רק ' + most + ' מהמילים שבחרתם שייכות יחד. חפשו קשר אחר'
                : 'לא קבוצה: כל מילה שבחרתם שייכת לקבוצה אחרת. חפשו קשר אחר');
          if (solLink.__lastResort) solLink.__lastResort();
          draw();
        }
        /* a clue: first the name of a group (the plainest one left), then its words, one by one */
        function hint() { hintNow(); setTimeout(function () { ctx.fitSteps(root, ['hg-c1', 'hg-c2']); fitWords(); }, 0); } // a longer line above the board
        function hintNow() {
          if (done) return;
          hints++;
          if (!tipGroup) {
            tipGroup = left().slice().sort(function (a, b) { return a.g.tier - b.g.tier; })[0];
            tipMarks = 0;
          }
          var w = tipGroup.words.filter(function (x) { return !btns[x].classList.contains('is-tip'); })[0];
          if (w && tipMarks < m - 1) {
            tipMarks++;
            btns[w].classList.add('is-tip');
            ctx.setStatus('רמז: "' + w + '" (בסגול) שייכת לקבוצה "' + tipGroup.g.name + '". לחצו ' + (tipMarks > 1 ? 'על הסגולות' : 'עליה') + '.');
          } else ctx.setStatus('רמז: הסגולות שייכות לקבוצה "' + tipGroup.g.name + '", וחסרה לה עוד מילה אחת.');
        }
        function showAll() { // asked for (two taps): the groups are shown, the board does not count
          left().forEach(function (x) { solve(x, true); });
          end(true);
        }
        function end(asked) {
          done = true;
          draw();
          acts.hidden = true; solLink.hidden = true; grid.hidden = true;
          var ok = !asked && wrongs <= sp.miss && hints <= 1;
          if (ok) good++;
          if (ok) {
            ctx.setStatus('מצאתם את כל הקבוצות!' + (wrongs ? ' (עם ' + (wrongs === 1 ? 'טעות אחת' : wrongs + ' טעויות') + ')' : ''));
            ctx.feedback(true).then(function () { return ctx.wait(ctx.SOLVED_MS + 1200); }).then(nextRound);
            return;
          }
          if (asked) ctx.setStatus('אלה הקבוצות. בפעם הבאה נסו קודם את הרמזים');
          // solved after mistakes or with hints: a success all the same (user: gentle, a happy sound)
          else ctx.cheer('כל הכבוד, מצאתם את כל הקבוצות! 👏 בפעם הבאה ננסה ' + (wrongs > sp.miss ? 'לחשוב על כל הלוח לפני הבדיקה' : 'עם פחות רמזים') + ', כדי שייספר');
          ctx.next(round >= ROUNDS ? 'לסיכום' : asked ? 'הבנתי, ממשיכים' : 'ממשיכים ←', waitRow).then(nextRound);
        }

        // the tutorial's mistake on purpose: two words of the first group and one of the second, then the fix
        var TA = B.groups[0], TB = B.groups[1], mistake = [TA.words[0], TA.words[1], TB.words[0]];
        var q = function (w) { return '"' + w + '"'; };
        root.__tutMistakeSay = function () {
          return 'קודם נראה מה קורה כשטועים. לחצו על ' + q(mistake[0]) + ', ' + q(mistake[1]) + ' ו' + q(mistake[2]) + ' (המסומנות), ואז על "בדיקה".';
        };
        root.__tutMistake = function () {
          if (wrongs || done) return null;
          for (var i = 0; i < mistake.length; i++) if (sel.indexOf(mistake[i]) === -1) return btns[mistake[i]];
          return checkBtn;
        };
        root.__tutMistakeWhy = function () {
          return 'זו טעות, וכתוב למעלה למה: "כמעט! ' + (m - 1) + ' מהמילים שבחרתם שייכות לאותה קבוצה, ואחת לא". ' + q(mistake[0]) + ' ו' + q(mistake[1]) + ' הן ' + TA.g.name +
            ', אבל ' + q(mistake[2]) + ' לא. הטעות נספרת (למטה: "טעויות: 1"), אבל הלוח נשאר ולא מתחילים מחדש: מתקנים.';
        };
        root.__tutFix = function () {
          if (done || solved.indexOf(TA) !== -1) return null;
          if (sel.indexOf(mistake[2]) !== -1) return btns[mistake[2]];
          for (var i = 0; i < TA.words.length; i++) if (sel.indexOf(TA.words[i]) === -1) return btns[TA.words[i]];
          return checkBtn;
        };
        root.__tutFixSay = function () {
          if (sel.indexOf(mistake[2]) !== -1) return 'לחצו על ' + q(mistake[2]) + ' כדי לבטל אותה: היא לא שייכת ל' + TA.g.name + '. לחיצה על מילה צהובה מבטלת אותה.';
          var miss = TA.words.filter(function (w) { return sel.indexOf(w) === -1; })[0];
          return miss ? 'עכשיו בחרו את ' + q(miss) + ': גם היא שייכת ל' + TA.g.name + '.' : 'עכשיו לחצו "בדיקה".';
        };
        root.__tutNext = function () { // "לימוד הכללים": the words of the first group left, then "בדיקה"
          if (done) return null;
          var x = left()[0];
          if (!x) return null;
          for (var i = 0; i < x.words.length; i++) if (sel.indexOf(x.words[i]) === -1) { if (sel.length >= m) return null; return btns[x.words[i]]; }
          return checkBtn;
        };
        root.__tutSay = function () {
          if (done) return null;
          var x = left()[0];
          return x ? 'המילים ' + x.words.slice(0, -1).join(', ') + ' ו' + x.words[x.words.length - 1] + ' שייכות לקבוצה "' + x.g.name + '". לחצו עליהן, ואז "בדיקה".' : null;
        };
      }

      nextRound();
    }
  });
})();
