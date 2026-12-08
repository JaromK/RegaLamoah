/* איש תלוי — the classic word game, with well-known Hebrew sayings and expressions: guess the hidden saying letter by
   letter on a big Hebrew keyboard. Every letter that is not in it adds a line to the gallows drawing; when the
   drawing is complete, the round is lost and the saying is shown. At the low levels the first letter of each word is
   given and the gallows is mostly empty (10 mistakes allowed); higher up, longer sayings, no letters given and fewer
   mistakes. After each saying its meaning is shown. "💡 רמז": first the meaning, then a letter. No saying comes back
   before all were played (ctx.freshAll). Language. Untimed. */
(function () {
  'use strict';

  var ABC = 'אבגדהוזחטיכלמנסעפצקרשת';
  var TO_BASE = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  function base(ch) { return TO_BASE[ch] || ch; }

  // "saying|what it means"
  var BANK = [
    'סוף טוב הכול טוב|כשדבר נגמר טוב, שוכחים את הקשיים שבדרך',
    'כל ההתחלות קשות|בהתחלה של כל דבר חדש קשה, ואחר כך נהיה קל יותר',
    'אין עשן בלי אש|אם יש שמועה או סימן, כנראה יש לזה סיבה',
    'יד רוחצת יד|אנשים עוזרים זה לזה ומרוויחים שניהם',
    'עין תחת עין|מי שפוגע, נענש באותה מידה',
    'גם זו לטובה|גם ממה שנראה רע עשוי לצאת דבר טוב',
    'לב זהב|אדם טוב ונדיב',
    'דמעות תנין|בכי מזויף, בלי צער אמיתי',
    'זיכרון של פיל|זיכרון מצוין, שלא שוכח כלום',
    'עור של פיל|אדם שלא נפגע מביקורת או מעלבונות',
    'לשבור את הקרח|לפתוח שיחה ולהפיג את המבוכה של ההתחלה',
    'אור בקצה המנהרה|סימן ראשון שהמצב הקשה עומד להסתיים',
    'על קצה המזלג|בקצרה, רק מעט ממה שיש לספר',
    'בין הפטיש לסדן|במצב קשה, לחוץ משני הצדדים',
    'שקט לפני הסערה|רגע רגוע שבא לפני צרה גדולה',
    'עד מאה ועשרים|ברכה לאריכות ימים',
    'בשעה טובה|ברכה לאירוע שמח שקורה או שיקרה',
    'ביום בהיר|פתאום, בלי שום סימן מראש',
    'כאן קבור הכלב|זו הסיבה האמיתית, העיקר שמסתתר',
    'נפל דבר|קרה דבר חשוב ששינה את המצב',
    'יש דברים בגו|יש בדבר יותר ממה שנראה, יש בו אמת',
    'לא עלינו|שלא יקרה לנו כך',
    'המבין יבין|מי שמבין את הרמז, לא צריך הסבר',
    'עוד חזון למועד|זה עוד יקרה, אבל לא עכשיו',
    'פנים חדשות|אנשים חדשים שהגיעו, או מצב שהשתנה',
    'אין ברירה|אין דרך אחרת, חייבים',
    'אחרי החגים|לא עכשיו: נדחה את זה לאחר כך',
    'רעב כמו זאב|רעב מאוד',
    'עובד כמו חמור|עובד קשה מאוד',
    'הזמן הוא כסף|כדאי לא לבזבז זמן, כי הוא יקר כמו כסף',
    'לרדת מהעץ|לוותר על עמדה קשוחה ולמצוא דרך לצאת בכבוד',
    'שן תחת שן|מי שפוגע, נענש באותה מידה',
    'לא ראי זה כראי זה|שני הדברים שונים זה מזה',
    'אין חדש תחת השמש|הכול כבר קרה פעם, אין באמת דבר חדש',
    'הבל הבלים הכול הבל|הכול חולף ואין טעם לרדוף אחרי דברים',
    'דבר בעתו מה טוב|מילה טובה שנאמרת ברגע הנכון היא הכי טובה',
    'יגעת ומצאת תאמין|מי שמתאמץ, מצליח',
    'אם אין אני לי מי לי|אם לא תדאג לעצמך, אף אחד לא ידאג בשבילך',
    'כל המוסיף גורע|יותר מדי מקלקל, לפעמים פחות זה יותר',
    'תפסת מרובה לא תפסת|מי שרוצה הכול בבת אחת, לא מקבל כלום',
    'מים גנובים ימתקו|מה שאסור נראה מתוק יותר',
    'יצא שכרו בהפסדו|מה שהרוויח התברר כהפסד',
    'חוט המשולש לא במהרה ינתק|קשר של שלושה חזק מאוד',
    'טוב שכן קרוב מאח רחוק|שכן שגר לידך יעזור יותר מקרוב משפחה רחוק',
    'לא הביישן למד|מי שמתבייש לשאול, לא לומד',
    'שלח לחמך על פני המים|עשה טוב, והטוב יחזור אליך',
    'אין דבר העומד בפני הרצון|מי שרוצה באמת, מצליח',
    'מה ששנוא עליך אל תעשה לחברך|אל תעשה לאחרים מה שלא היית רוצה שיעשו לך',
    'ואהבת לרעך כמוך|אהוב את האחרים כמו את עצמך',
    'כבד את אביך ואת אמך|שמור על כבוד ההורים',
    'כל ישראל ערבים זה לזה|כל אחד אחראי גם לאחרים',
    'איזהו עשיר השמח בחלקו|עשיר באמת הוא מי ששמח במה שיש לו',
    'החכם עיניו בראשו|החכם רואה את הנולד ומתכנן מראש',
    'תן לחכם ויחכם עוד|מי שחכם, לומד עוד מכל עצה',
    'אין חכם כבעל ניסיון|מי שעבר דברים בעצמו יודע יותר מכולם',
    'מכל מלמדיי השכלתי|למדתי מכל מי שלימד אותי',
    'דע מאין באת ולאן אתה הולך|זכור מאיפה באת ולאן אתה רוצה להגיע',
    'אין קמח אין תורה|בלי פרנסה אי אפשר ללמוד ולהתפתח',
    'לא המדרש עיקר אלא המעשה|מה שחשוב הוא מה שעושים, לא מה שאומרים',
    'אל תדין את חברך עד שתגיע למקומו|אל תשפוט אדם לפני שהיית במצב שלו',
    'המוציא מחברו עליו הראיה|מי שדורש משהו מאחר, צריך להוכיח',
    'כל דאלים גבר|החזק מנצח',
    'עולם כמנהגו נוהג|החיים ממשיכים כרגיל',
    'החיים והמוות ביד הלשון|מילים יכולות להרוס או להציל',
    'טוב מראה עיניים מהלך נפש|טוב ליהנות ממה שיש מאשר לחלום על מה שאין',
    'אל תפתח פה לשטן|אל תדבר על צרות, שלא יקרו',
    'שמור לי ואשמור לך|עזור לי ואעזור לך',
    'לא דובים ולא יער|כל הסיפור לא נכון, אין בו כלום',
    'סוף מעשה במחשבה תחילה|לפני שעושים, חושבים איך זה ייגמר',
    'בעל המאה הוא בעל הדעה|מי שמשלם, מחליט',
    'הכלב נובח והשיירה עוברת|ממשיכים בדרך ולא שמים לב למבקרים',
    'התפוח לא נופל רחוק מהעץ|ילדים דומים להורים שלהם',
    'מרוב עצים לא רואים את היער|מרוב פרטים קטנים לא רואים את התמונה הגדולה',
    'ציפור אחת ביד עדיפה על שתיים על העץ|עדיף דבר קטן ובטוח מדבר גדול שאולי לא יגיע',
    'אל תסתכל בקנקן אלא במה שיש בו|אל תשפוט לפי המראה, אלא לפי התוכן',
    'אחד בפה ואחד בלב|אומר דבר אחד וחושב דבר אחר',
    'טוב מאוחר מאשר לעולם לא|עדיף לעשות באיחור מאשר לא לעשות בכלל',
    'אל תדחה למחר את מה שאפשר לעשות היום|עשה עכשיו, אל תדחה',
    'לא הכול זהב מה שנוצץ|לא כל מה שנראה יפה הוא באמת טוב',
    'לא שמים את כל הביצים בסל אחד|לא כדאי לסמוך על דבר אחד בלבד',
    'למכור את העור לפני שצדו את הדוב|לשמוח על רווח לפני שהוא באמת הגיע',
    'לחפש מחט בערימת שחת|לחפש דבר קטן שקשה מאוד למצוא',
    'כשהחתול איננו העכברים חוגגים|כשאין מי שישגיח, כולם עושים מה שהם רוצים',
    'מים שקטים חודרים עמוק|אדם שקט יכול להיות עמוק ומשפיע',
    'עם האוכל בא התיאבון|ככל שמתחילים, רוצים עוד',
    'דג מסריח מהראש|כשיש בעיה, היא מתחילה אצל מי שעומד בראש',
    'הדרך לגיהינום רצופה כוונות טובות|כוונות טובות לא מספיקות, חשוב מה שעושים',
    'על טעם ועל ריח אין להתווכח|לכל אחד יש טעם משלו',
    'הרגל נעשה טבע שני|מה שעושים הרבה פעמים נהיה חלק מאיתנו',
    'כל הדרכים מובילות לרומא|יש הרבה דרכים להגיע לאותה מטרה',
    'מה שלא הורג מחזק|קושי שעוברים בשלום, עושה אותנו חזקים יותר',
    'לשפוך את התינוק עם המים|לזרוק את הטוב יחד עם הרע',
    'לתפוס את השור בקרניו|להתמודד עם הבעיה ישירות ובאומץ',
    'לעשות מזבוב פיל|להגזים ולעשות מדבר קטן עניין גדול',
    'מוסיף חטא על פשע|מחמיר את המצב בטעות נוספת',
    'נאה דורש נאה מקיים|מי שמבקש מאחרים, עושה זאת גם בעצמו',
    'אוהב שלום ורודף שלום|אדם שאוהב שקט ועושה הכול כדי שיהיה שלום',
    'לא בשמיים היא|זה לא רחוק ולא בלתי אפשרי, זה בהישג יד'
  ].map(function (line) { var p = line.split('|'); return { s: p[0], m: p[1] }; });

  function letterCount(s) { return s.replace(/ /g, '').length; }

  /* allowed: wrong letters until the drawing is complete (11 lines; the rest are drawn at the start); first: the
     first letter of each word given (2), of the first word only (1), none (0); len: the sayings' letters */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L > 50) return L <= 75 ? { level: L, allowed: 6, first: 0, len: [16, 40] } : { level: L, allowed: 5, first: 0, len: [20, 40] };
    if (L <= 10) return { level: L, allowed: 10, first: 2, len: [6, 13] };
    if (L <= 20) return { level: L, allowed: 9, first: 2, len: [9, 17] };
    if (L <= 30) return { level: L, allowed: 9, first: 1, len: [12, 20] };
    if (L <= 40) return { level: L, allowed: 8, first: 1, len: [14, 24] };
    return { level: L, allowed: 7, first: 0, len: [16, 30] };
  }
  // how well a saying fits a level: 0 inside its length range, more the further out
  function rankFor(sp) {
    return function (e) { var n = letterCount(e.s); return n < sp.len[0] ? sp.len[0] - n : n > sp.len[1] ? n - sp.len[1] : 0; };
  }
  function needed(s) {
    var o = {};
    s.split('').forEach(function (ch) { if (ch !== ' ') o[base(ch)] = 1; });
    return Object.keys(o);
  }

  // the gallows: 11 lines, in the order they are drawn
  var PARTS = [
    ['line', { x1: 8, y1: 112, x2: 72, y2: 112 }], ['line', { x1: 24, y1: 112, x2: 24, y2: 8 }], ['line', { x1: 22, y1: 8, x2: 72, y2: 8 }],
    ['line', { x1: 24, y1: 28, x2: 44, y2: 8 }], ['line', { x1: 70, y1: 8, x2: 70, y2: 24 }], ['circle', { cx: 70, cy: 33, r: 9 }],
    ['line', { x1: 70, y1: 42, x2: 70, y2: 74 }], ['line', { x1: 70, y1: 51, x2: 57, y2: 64 }], ['line', { x1: 70, y1: 51, x2: 83, y2: 64 }],
    ['line', { x1: 70, y1: 74, x2: 59, y2: 94 }], ['line', { x1: 70, y1: 74, x2: 81, y2: 94 }]
  ];
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, at) { var e = document.createElementNS(SVGNS, tag); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }

  var css = [
    '.hm-main{display:flex;flex-direction:column;align-items:center;gap:.6rem;width:100%;max-width:34rem;}',
    '.hm-top{display:flex;align-items:center;justify-content:center;gap:.9rem;width:100%;}',
    '.hm-draw{--hm-d:7.5rem;width:var(--hm-d);height:calc(var(--hm-d) * 1.2);flex:none;background:var(--surface-2);border-radius:14px;}',
    '.hm-draw *{fill:none;stroke:var(--ink);stroke-width:4;stroke-linecap:round;}',
    '.hm-draw .is-off{stroke:var(--line);stroke-width:2;stroke-dasharray:3 5;}',
    '.hm-draw .is-new{stroke:var(--c-red);}',
    '.hm-info{display:flex;flex-direction:column;gap:.4rem;align-items:center;min-width:0;}',
    '.hm-left{margin:0;font-size:1.2rem;font-weight:800;text-align:center;}',
    '.hm-left b{color:var(--c-red);}',
    '.hm-mean{margin:0;padding:.4rem .8rem;border-radius:12px;background:var(--sun-soft, #fdf2d0);font-size:1.1rem;font-weight:700;text-align:center;text-wrap:balance;}',
    '.hm-mean::before{content:"💡 ";}',
    '.hm-phrase{display:flex;flex-wrap:wrap;justify-content:center;gap:.45rem .9rem;direction:rtl;max-width:100%;}',
    '.hm-word{display:flex;gap:4px;flex-wrap:nowrap;}',
    '.hm-slot{width:var(--s);height:calc(var(--s) * 1.2);border-bottom:4px solid var(--ink);display:grid;place-items:center;',
    'font-family:var(--font-display);font-weight:900;font-size:calc(var(--s) * .78);line-height:1;color:var(--ink);background:var(--surface-2);border-radius:6px 6px 0 0;}',
    '.hm-slot.is-new{background:var(--c-green-soft);}',
    '.hm-slot.is-given{color:var(--c-blue);background:var(--sun-soft, #fdf2d0);}',
    '.hm-slot.is-shown{color:var(--c-red);}',
    '.hm-kbd{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;width:100%;max-width:30rem;direction:rtl;}',
    '.hm-key{min-height:3rem;line-height:1;padding:0;border:2px solid var(--line);border-radius:10px;background:var(--surface-2);color:var(--ink);',
    'font-size:1.5rem;font-weight:800;cursor:pointer;touch-action:manipulation;}',
    '.hm-key.is-good{background:var(--c-green);border-color:var(--c-green);color:#fff;}',
    '.hm-key.is-bad{background:var(--c-red-soft);border-color:var(--c-red);color:var(--c-red);text-decoration:line-through;}',
    '.hm-key:disabled{cursor:default;}',
    '.hm-acts{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;}.hm-acts:empty{display:none;}',
    '.hm-hint{min-height:2.8rem;padding:.2rem 1.1rem;font-size:1.1rem;}',
    // short screens: step by step smaller
    '.hm-c1 .hm-main{gap:.4rem;}.hm-c1 .hm-mean{font-size:1rem;padding:.3rem .6rem;}',
    '.hm-c2 .hm-key{min-height:2.6rem;font-size:1.35rem;}.hm-c2 .hm-kbd{gap:4px;}',
    '.hm-c3 .hm-draw{--hm-d:6rem;}.hm-c3 .hm-hint{min-height:2.5rem;}',
    '.hm-c4 .hm-key{min-height:2.3rem;}.hm-c4 .hm-draw{--hm-d:5rem;}.hm-c4 .hm-left{font-size:1.05rem;}',
    '.hm-c5 .hm-mean{font-size:.95rem;line-height:1.25;padding:.2rem .5rem;}.hm-c5 .hm-info{gap:.25rem;}.hm-c5 .hm-hint{min-height:2.3rem;}'
  ].join('');

  BrainGames.register({
    id: 'hangman',
    name: 'איש תלוי',
    skill: 'language',
    isNew: true,
    maxLevel: 100,
    tagline: 'גלו את הפתגם הנסתר, אות אחרי אות, לפני שהציור נגמר',
    benefit: 'אוצר מילים, איות, זיכרון של פתגמים והסקת מסקנות',
    instructions: [
      'מסתתר כאן פתגם או ביטוי מוכר. כל קו הוא אות, והרווחים מפרידים בין המילים.',
      'לחצו על אותיות במקלדת. אות שנמצאת בפתגם מופיעה בכל המקומות שלה.',
      'אות שלא נמצאת בפתגם מוסיפה קו לציור של האיש התלוי. כשהציור שלם, הסיבוב נגמר ורואים את הפתגם.',
      'ברמות הראשונות האות הראשונה של כל מילה כבר כתובה. "💡 רמז": קודם הפירוש, אחר כך אות. אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      puzzle: { s: 'סוף טוב הכול טוב', m: 'כשדבר נגמר טוב, שוכחים את הקשיים שבדרך' },
      steps: [
        { say: 'מסתתר כאן פתגם: כל קו הוא אות. האות הראשונה של כל מילה כבר כתובה. כל אות שאינה בפתגם מוסיפה קו לציור.', show: '.hm-phrase' },
        { say: 'נסו את האות ו: היא נפוצה מאוד. לחצו עליה במקלדת.',
          tap: function (b) { return b.querySelector('.hm-key[data-l="ו"]'); },
          why: 'יפה! ה-ו מופיעה בכמה מקומות, והיא נכנסה לכולם.' },
        { say: 'ועכשיו האות ש, שאינה בפתגם. לחצו עליה ותראו מה קורה.',
          tap: function (b) { return b.querySelector('.hm-key[data-l="ש"]'); },
          why: 'ש לא בפתגם. ראו מה קרה בציור: לחצו "המשך".' },
        // a look at the drawing, so the bubble moves down off it (while a key is the target it sits at the top)
        { say: 'נוסף קו אדום לציור, והמונה מראה טעות אחת. כשהציור שלם, הסיבוב נגמר: לכן כדאי לחשוב לפני שלוחצים.', show: '.hm-top' },
        { say: '"סוף טוב, הכול…": השלימו את הפתגם. לחצו על האותיות המסומנות.',
          tap: function (b) { return b.__hmNext ? b.__hmNext() : null; },
          wait: function (b) { return !!b.__hmDone; },
          why: 'כל הכבוד! "סוף טוב הכול טוב": כשדבר נגמר טוב, שוכחים את הקשיים שבדרך.' }
      ]
    },
    _model: { spec: spec, BANK: BANK, rankFor: rankFor, needed: needed, letterCount: letterCount },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : 5, round = 0, good = 0;
      var list = ctx.tutorial ? [ctx.tutorial.puzzle] : ctx.freshAll('s', BANK, ROUNDS, function (e) { return e.s; }, rankFor(sp));

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'גיליתם ' + good + ' מתוך ' + ROUNDS + ' פתגמים' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(list[round - 1]);
      }

      function play(item) {
        root.innerHTML = '';
        root.__hm = item; root.__hmDone = false; // read by the guided round and the automated tests
        var s = item.s, need = needed(s), got = {}, wrong = 0, done = false, hints = 0, letterHints = 0, meant = false;
        var startAt = 11 - sp.allowed; // lines drawn before the first mistake
        var words = s.split(' '), longest = Math.max.apply(null, words.map(function (w) { return w.length; }));
        var slots = [], slotCh = [];
        var phrase = el('div', { class: 'hm-phrase', 'aria-label': 'הפתגם', style: { '--s': 'min(2.5rem, calc((min(100vw, 34rem) - 2.6rem) / ' + longest + ' - 4px))' } },
          words.map(function (w, wi) {
            return el('div', { class: 'hm-word' }, w.split('').map(function (ch, ci) {
              var b = el('div', { class: 'hm-slot' });
              slots.push(b); slotCh.push(ch);
              var give = sp.first === 2 || ctx.tutorial ? ci === 0 : sp.first === 1 ? ci === 0 && wi === 0 : false;
              if (give) { b.textContent = ch; b.classList.add('is-given'); b.__given = true; }
              return b;
            }));
          }));
        // letters given at the start count as found only when all their places are shown
        need.forEach(function (l) { if (slots.every(function (b, i) { return base(slotCh[i]) !== l || b.__given; })) got[l] = 1; });

        var draw = svgEl('svg', { class: 'hm-draw', viewBox: '0 0 90 120', role: 'img' });
        var parts = PARTS.map(function (p) { var e = svgEl(p[0], p[1]); draw.appendChild(e); return e; });
        var leftEl = el('p', { class: 'hm-left' });
        var meanEl = el('p', { class: 'hm-mean', hidden: true }, item.m);
        var keys = {};
        var kbd = el('div', { class: 'hm-kbd' }, ABC.split('').map(function (l) {
          keys[l] = el('button', { class: 'hm-key', type: 'button', 'data-l': l, onclick: function () { guess(l); } }, l);
          if (got[l]) { keys[l].disabled = true; keys[l].classList.add('is-good'); }
          return keys[l];
        }));
        // the hint sits beside the drawing (a row of buttons under the keyboard took too much of a phone screen);
        // the row under the keyboard is only for "לפתגם הבא" after a round
        var hintBtn = el('button', { class: 'btn btn-secondary hm-hint', type: 'button', onclick: hint }, '💡 רמז');
        var acts = el('div', { class: 'g-actions hm-acts' });
        var main = el('div', { class: 'hm-main' }, [el('div', { class: 'hm-top' }, [draw, el('div', { class: 'hm-info' }, [leftEl, hintBtn, meanEl])]), phrase, kbd, acts]);
        root.appendChild(main);
        root.__hmNext = function () { // the guided round: a letter still missing
          if (done) return null;
          for (var q = 0; q < need.length; q++) if (!got[need[q]]) return keys[need[q]];
          return null;
        };
        ctx.setStatus('לחצו על אותיות כדי לגלות את הפתגם (' + words.length + ' מילים)');
        paint(-1);
        setTimeout(fit, 0);

        /* the letter boxes as big as they can be with the saying on at most 3 rows; then the rest made more compact
           while the page is taller than the screen */
        function sizePhrase() {
          var rows = function () { var tops = {}; [].forEach.call(phrase.children, function (w) { tops[w.offsetTop] = 1; }); return Object.keys(tops).length; };
          // 3 rows at most; a 4th row rather than letters smaller than 30px (a long saying on a phone)
          for (var px = 42; px >= 18; px -= 2) {
            phrase.style.setProperty('--s', 'min(' + px + 'px, calc((min(100vw, 34rem) - 2.6rem) / ' + longest + ' - 4px))');
            var n = rows();
            if (n <= 3 || (n <= 4 && px <= 30)) break;
          }
        }
        function fit() {
          if (!root.isConnected) return;
          root.classList.remove('hm-c1', 'hm-c2', 'hm-c3', 'hm-c4', 'hm-c5');
          sizePhrase();
          ctx.fitSteps(root, ['hm-c1', 'hm-c2', 'hm-c3', 'hm-c4', 'hm-c5']);
        }
        ctx.onScreenChange(main, fit, 'hangman');
        function paint(newest) {
          parts.forEach(function (p, i) {
            var on = i < startAt + wrong;
            p.setAttribute('class', on ? (i === newest ? 'is-new' : '') : 'is-off');
          });
          var left = sp.allowed - wrong;
          leftEl.innerHTML = '';
          leftEl.appendChild(document.createTextNode('טעויות: '));
          leftEl.appendChild(el('b', null, String(wrong)));
          leftEl.appendChild(document.createTextNode(' · נשארו ' + Math.max(0, left)));
          draw.setAttribute('aria-label', 'הציור: ' + (startAt + wrong) + ' קווים מתוך 11');
        }
        function reveal(l, cls) {
          slotCh.forEach(function (ch, i) { if (base(ch) === l && !slots[i].textContent) { slots[i].textContent = ch; slots[i].classList.add(cls); } });
        }
        function guess(l) {
          if (done || got[l]) return;
          got[l] = 1;
          keys[l].disabled = true;
          if (need.indexOf(l) >= 0) {
            keys[l].classList.add('is-good');
            ctx.sound('good');
            reveal(l, 'is-new');
            var n = slotCh.filter(function (ch) { return base(ch) === l; }).length;
            ctx.setStatus('יפה! האות ' + l + (n > 1 ? ' מופיעה ' + n + ' פעמים' : ' בפתגם'));
            if (need.every(function (x) { return got[x]; })) end(true, false);
          } else {
            keys[l].classList.add('is-bad');
            ctx.sound('bad');
            wrong++;
            paint(startAt + wrong - 1);
            if (wrong >= sp.allowed) { end(false, true); return; }
            ctx.setStatus('האות ' + l + ' לא בפתגם' + (sp.allowed - wrong <= 2 ? '. זהירות: נשארו רק ' + (sp.allowed - wrong) : ''));
          }
        }
        /* a hint: first what the saying means; then a letter (the one that shows in most places), at most a few */
        function hint() {
          if (done) return;
          hints++;
          if (!meant) { meant = true; meanEl.hidden = false; ctx.setStatus('רמז: הפירוש של הפתגם כתוב למעלה. איזה פתגם אומר את זה?'); setTimeout(fit, 0); return; }
          var miss = need.filter(function (x) { return !got[x]; });
          if (miss.length < 2) { ctx.setStatus('רמז: נשארה אות אחת. איזו אות משלימה את הפתגם?'); return; }
          var cnt = function (l) { return slotCh.filter(function (ch) { return base(ch) === l; }).length; };
          var l = miss.sort(function (a, b) { return cnt(b) - cnt(a); })[0];
          letterHints++;
          got[l] = 1; keys[l].disabled = true; keys[l].classList.add('is-good');
          reveal(l, 'is-given');
          ctx.setStatus('רמז: האות ' + l + ' נוספה');
          if (letterHints >= Math.max(1, Math.floor(need.length / 4))) hintBtn.disabled = true;
          if (need.every(function (x) { return got[x]; })) end(true, false);
        }
        function end(won, showAll) {
          if (done) return;
          done = true; root.__hmDone = true;
          if (showAll) slotCh.forEach(function (ch, i) { if (!slots[i].textContent) { slots[i].textContent = ch; slots[i].classList.add('is-shown'); } });
          Object.keys(keys).forEach(function (k) { keys[k].disabled = true; });
          var ok = won && letterHints <= 1;
          if (ok) good++;
          meanEl.hidden = false;
          kbd.remove();
          hintBtn.remove();
          ctx.setStatus(won ? 'נכון! "' + s + '"' : wrong >= sp.allowed ? 'הציור שלם. הפתגם הוא: "' + s + '"' : 'הפתגם הוא: "' + s + '"');
          setTimeout(fit, 0);
          ctx.feedback(won, won ? undefined : 'הפתגם: ' + s).then(function () {
            return won ? ctx.wait(ctx.readMs(item.m)) : ctx.next(round >= ROUNDS ? 'לסיכום' : 'לפתגם הבא', acts);
          }).then(nextRound);
        }
      }

      nextRound();
    }
  });
})();
