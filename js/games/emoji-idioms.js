/* ביטויים באימוג'י — a row of emoji tells a well-known Hebrew expression; pick which one it is (and, from level 41,
   sometimes the other way round: which emoji row tells the expression). After the answer: what it means.
   100 levels: more choices, rarer expressions, and wrong choices that share words or pictures. Language. Untimed. */
(function () {
  'use strict';

  /* "expression|emoji|tier|meaning" — tier 1 = everyday, 2 = well known, 3 = less common. The emoji are shown right to
     left, like Hebrew words, and in the order of the words (user: זיכרון של פיל = 🧠 then 🐘); an arrow onward is ⬅️. */
  var BANK = [
    'פיל בחנות חרסינה|🐘🏪🍽️|1|מי שמתנהג בגסות ובלי זהירות במקום עדין',
    'לשבור את הקרח|🔨🧊|1|לפתוח שיחה ולהפיג את המבוכה של ההתחלה',
    'דמעות תנין|😢🐊|1|בכי מזויף, בלי צער אמיתי',
    'הכבשה השחורה|🐑⬛|1|מי ששונה מכל שאר המשפחה או הקבוצה',
    'לשחק באש|🤹🔥|1|לעשות דבר מסוכן שעלול להזיק',
    'טיפה בים|💧🌊|1|כמות קטנה מאוד לעומת מה שצריך',
    'לבנות מגדלים באוויר|🏰☁️|1|לחלום חלומות שאין להם בסיס',
    'אין עשן בלי אש|❌💨❌🔥|1|כשיש שמועה, כנראה יש בה משהו נכון',
    'כסף לא גדל על העצים|💰❌🌳|1|כסף צריך להרוויח בעבודה, ולשמור עליו',
    'שתי ציפורים במכה אחת|🐦🐦👊|1|להשיג שני דברים בפעולה אחת',
    'מחט בערימת שחת|🪡🌾🔍|1|דבר קטן שקשה מאוד למצוא',
    'כמו דג במים|🐟💧😊|1|מרגישים בנוח ובטבעיות',
    'ישן כמו תינוק|😴👶|1|ישן שינה עמוקה ושקטה',
    'חזק כמו שור|💪🐂|1|חזק מאוד',
    'עם הראש בעננים|🙂☁️☁️|1|חולם ומפוזר, לא מרוכז במה שקורה',
    'לב של זהב|❤️🥇|1|אדם טוב ונדיב מאוד',
    'לב שבור|💔😢|1|עצב גדול, בדרך כלל מאהבה',
    'הזמן טס|⏰✈️|1|הזמן עובר מהר מאוד',
    'להרים ידיים|🙌🏳️|1|לוותר ולהפסיק לנסות',
    'לשבת על קוצים|🪑🌵|1|לחכות במתח רב',
    'כוכב נולד|⭐👶|1|מישהו חדש שמצליח ומתפרסם בבת אחת',
    'הדובדבן שבקצפת|🍒🍰|1|הדבר הכי טוב, שמשלים את הכול',
    'עין הרע|👁️😈|1|קנאה שלפי האמונה מביאה מזל רע',
    'אוזן קשבת|👂💬|1|מי שיודע להקשיב באמת',
    'ללכת על ביצים|🚶🥚🥚|1|להיזהר מאוד, כדי לא לפגוע או להרגיז',
    'להוריד את הכובע|⬇️🎩👏|1|להביע הערכה גדולה למישהו',
    'לשבור את הראש|🔨🧠|1|לחשוב הרבה על בעיה קשה',
    'סוף טוב הכול טוב|🔚👍|1|אם הסוף טוב, הקשיים בדרך כבר לא חשובים',
    'חצי הכוס המלאה|½🥛😊|1|לראות את הצד הטוב שבמצב',
    'תולעת ספרים|🐛📚|1|מי שאוהב מאוד לקרוא',
    'התפוח לא נופל רחוק מהעץ|🍎❌⬇️🌳|1|ילדים דומים להורים שלהם',
    'קם על רגל שמאל|🛏️🦵⬅️|1|במצב רוח רע מתחילת היום',
    'יד רוחצת יד|✋🧼🤚|1|עוזרים זה לזה, ושני הצדדים מרוויחים',
    'זיכרון של פיל|🧠🐘|1|זוכר הכול, גם דברים מלפני שנים',
    'עבודת נמלים|🐜🐜🐜|2|עבודה איטית וסבלנית, פרט אחרי פרט',
    'לקנות חתול בשק|🛍️🐈|2|לקנות דבר בלי לבדוק אותו קודם',
    'האור בקצה המנהרה|💡🚇|2|סימן שהתקופה הקשה עומדת להיגמר',
    'על קצה המזלג|🤏🍴|2|בקצרה, רק מעט',
    'הקש ששבר את גב הגמל|🌾💥🐫|2|דבר קטן שבא אחרי הרבה דברים, וגורם להתפוצצות',
    'להוציא את הערמונים מהאש|✋🌰🔥|2|לעשות את העבודה הקשה והמסוכנת בשביל מישהו אחר',
    'נמר של נייר|🐅📄|2|מי שנראה מאיים, אבל בעצם חלש',
    'שוחה בכסף|🏊💰|2|עשיר מאוד',
    'לא כל הנוצץ זהב|❌✨🥇|2|דבר שנראה יפה לא תמיד שווה הרבה',
    'הדשא של השכן ירוק יותר|🌱🏡👀|2|תמיד נדמה שלאחרים יש יותר טוב',
    'מה קודם: הביצה או התרנגולת|❓🥚🐔|2|שאלה שאין לה תשובה ברורה מה גרם למה',
    'לא לשים את כל הביצים בסל אחד|❌🥚🥚🥚🧺|2|לא לסמוך על דבר אחד בלבד',
    'למכור את עור הדוב|💰🐻|2|לשמוח ברווח לפני שהוא באמת הגיע',
    'ראש בקיר|🤕🧱|2|להתעקש על משהו שלא יכול להצליח',
    'ההר הוליד עכבר|⛰️⬅️🐭|2|מתוך ציפיות גדולות יצאה תוצאה קטנה',
    'לשבת על הגדר|🪑🚧|2|לא להחליט לאיזה צד להצטרף',
    'לשים מקל בגלגלים|🥢🚲|2|להפריע למישהו להתקדם',
    'המקל והגזר|🥢🥕|2|לשכנע גם בעונש וגם בפרס',
    'לשפוך שמן על המדורה|🛢️🔥|2|להחמיר ריב או מצב קשה',
    'סערה בכוס מים|🌪️🥛|2|ויכוח גדול על דבר קטן',
    'פה גדול|👄⬆️|2|מי שמדבר ומתרברב הרבה',
    'רגליים קרות|🦶❄️|2|פחד ברגע האחרון לפני החלטה',
    'בדם קר|🩸❄️|2|בלי רגש, בשקט ובחישוב',
    'עין תחת עין|👁️↔️👁️|2|עונש שווה בדיוק למעשה',
    'תפוח אדמה לוהט|🥔🔥|2|נושא רגיש שאף אחד לא רוצה לטפל בו',
    'לשלוף שפן מהכובע|🐇🎩|2|למצוא פתאום פתרון מפתיע',
    'כמו מגדל קלפים|🗼🃏|2|דבר רעוע שעלול להתמוטט בקלות',
    'מרוב עצים לא רואים את היער|🌳🌳🌳❌👀🏞️|2|מתמקדים בפרטים ומפספסים את התמונה הכללית',
    'לעשות מלימון לימונדה|🍋⬅️🍹|2|להפוך מצב רע להזדמנות',
    'להתפרץ לדלת פתוחה|🏃🚪|2|להתאמץ לשכנע במשהו שכולם כבר מסכימים עליו',
    'מלח הארץ|🧂🌍|2|אנשים טובים ופשוטים, עמוד התווך של החברה',
    'שן הזמן|🦷⏰|2|השחיקה שהזמן עושה לדברים',
    'לשים את הקלפים על השולחן|👐🃏🃏|2|לגלות בגלוי את כל מה שיודעים או רוצים',
    'ארץ זבת חלב ודבש|🌍🥛🍯|2|ארץ טובה ועשירה',
    'הכדור במגרש שלך|⚽👉😊|2|עכשיו תורך להחליט או לפעול',
    'להטמין את הראש בחול|🙈🏖️|2|להתעלם מבעיה ולקוות שתיעלם',
    'העולם הוא כפר קטן|🌍🏘️|2|פוגשים מכרים גם במקומות רחוקים',
    'השקט שלפני הסערה|🤫⛈️|2|רגיעה מטעה, רגע לפני שמתחיל בלגן',
    'לגלגל עיניים|🔄🙄|2|להביע זלזול או חוסר סבלנות',
    'ציפור קטנה לחשה לי|🐦🤫👂|3|שמעתי בסוד, ולא אגלה ממי',
    'מים שקטים חודרים עמוק|💧🤫⬇️|3|אדם שקט עשוי להיות עמוק ומשפיע',
    'ציפור אחת ביד עדיפה על שתיים על העץ|🐦✋🆚🐦🐦🌳|3|עדיף דבר בטוח מהבטחה גדולה',
    'לזרוק את התינוק עם המים|🗑️👶🛁|3|לוותר על דבר טוב יחד עם הרע',
    'התרנגולת שמטילה ביצי זהב|🐔🥚🥇|3|מקור רווח קבוע שכדאי לשמור עליו',
    'נר לרגליי|🕯️🦶|3|דבר שמנחה אותי בדרך',
    'להסיר את הכפפות|❌🧤🥊|3|להפסיק להתנהג בעדינות ולהילחם באמת',
    'זאב בודד|🐺☝️|3|מי שמעדיף לפעול לבד',
    'ראש קטן|🙂🤏|3|עושה רק את המינימום ולא לוקח אחריות',
    'ראש גדול|🙂⬆️💪|3|לוקח אחריות ויוזמה, ועושה יותר ממה שצריך',
    'בור ללא תחתית|🕳️❌⬇️|3|דבר שבולע כסף או מאמץ בלי סוף',
    'כעלה נידף|🍃🌬️|3|חסר יציבות, נגרר לכל כיוון',
    'גלגל חוזר בעולם|🎡🔄🌍|3|מי שלמעלה היום עלול להיות למטה מחר, ולהפך',
    'עיניים בגב|👀🔙|3|רואה ושם לב לכל מה שקורה, גם מאחור',
    'על הגל|🏄🌊|3|מצליח עכשיו, בשיא',
    'לרקוד על שתי החתונות|💃💒💒|3|לנסות להיות בשני הצדדים בבת אחת',
    'העלה חרס בידו|🏺✋😞|3|ניסה, ולא השיג כלום',
    'אור ירוק|💡🟢|3|אישור להתחיל',
    'קו אדום|➖🔴|3|גבול שאסור לעבור',
    'לקפוץ למים העמוקים|🏊⬇️🌊|3|להתחיל דבר חדש וקשה בלי הכנה',
    'בן בית|👦🏠❤️|3|מי שמרגיש ומתנהג כמו חלק מהמשפחה',
    'יד שנייה|✋2️⃣|3|דבר משומש, שהיה כבר של מישהו אחר'
  ];

  function byX(x) { return ITEMS.filter(function (o) { return o.x === x; })[0]; }
  var ITEMS = BANK.map(function (line, i) {
    var p = line.split('|');
    return { id: i, x: p[0], e: p[1], tier: Number(p[2]), m: p[3] };
  });

  /* Level 1–100 → how many choices, which expressions, how alike the wrong choices are, how many rounds go the
     other way (the expression is given, the emoji row is the answer). */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    return {
      L: L,
      opts: L <= 10 ? 3 : L <= 75 ? 4 : 5,
      tiers: L <= 15 ? [1] : L <= 35 ? [1, 2] : L <= 60 ? [1, 2, 3] : L <= 80 ? [2, 3] : [3, 2, 3],
      alike: L <= 20 ? 0 : L <= 50 ? 1 : L <= 75 ? 2 : 4, // how many wrong choices share a word or a picture
      rev: L <= 40 ? 0 : L <= 70 ? 2 : 3
    };
  }

  function words(s) { return s.replace(/[:,]/g, '').split(' ').filter(function (w) { return w.length >= 3; }); }
  function glyphs(e) { return Array.from ? Array.from(e.replace(/[️⃣]/g, '')) : e.split(''); }
  // how alike two expressions are: shared words, and shared pictures
  function likeness(a, b) {
    var wa = words(a.x), wb = words(b.x), ga = glyphs(a.e), gb = glyphs(b.e), n = 0;
    wa.forEach(function (w) { if (wb.indexOf(w) !== -1) n += 2; });
    ga.forEach(function (g) { if (/\p{Extended_Pictographic}/u.test(g) && gb.indexOf(g) !== -1) n++; });
    return n;
  }

  /* the wrong choices for one item: `alike` of them as alike as possible, the rest at random */
  function wrongFor(item, sp, rnd) {
    var others = ITEMS.filter(function (o) { return o !== item; });
    var near = rnd.shuffle(others).map(function (o) { return { o: o, k: likeness(item, o) }; })
      .filter(function (z) { return z.k > 0; }).sort(function (a, b) { return b.k - a.k; }).map(function (z) { return z.o; });
    var out = near.slice(0, Math.min(sp.alike, sp.opts - 1));
    rnd.shuffle(others).forEach(function (o) { if (out.length < sp.opts - 1 && out.indexOf(o) === -1) out.push(o); });
    return out;
  }

  // the pictures of a row, one by one (a picture may be several code points: ⬅️, 2️⃣)
  function pics(e) {
    if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter('he', { granularity: 'grapheme' }).segment(e), function (x) { return x.segment; });
    return [e];
  }
  /* a numbered row: 1 under the first picture on the right, so the reading order is clear (user request) */
  function rowEl(el, e, big) {
    var P = pics(e), n = Math.max(3, P.length);
    // a long row gets smaller pictures, so it always fits the width of a phone
    var size = big ? 'min(3.4rem, calc((100vw - 6rem) / ' + (n * 1.65) + '))' : 'min(1.8rem, calc((100vw - 7rem) / ' + (n * 1.6) + '))';
    return el('span', { class: 'emj-row', style: { fontSize: size } }, P.map(function (g, i, a) {
      return el('span', { class: 'emj-g' }, [el('span', { class: 'emj-e' }, g), a.length > 1 ? el('small', { class: 'emj-n' }, String(i + 1)) : null]);
    }));
  }

  var css = [
    '.emj-card{margin:0;padding:.7rem 1rem;border-radius:var(--radius);background:var(--surface-2);border:2px solid var(--line);text-align:center;',
    'font-size:clamp(2.6rem,12vw,3.6rem);line-height:1.15;letter-spacing:.12em;direction:rtl;max-width:100%;overflow-wrap:anywhere;}',
    '.emj-row{display:inline-flex;direction:rtl;gap:.35em;align-items:flex-start;}',
    '.emj-g{display:inline-flex;flex-direction:column;align-items:center;letter-spacing:0;}',
    '.emj-n{font-family:var(--font-body);font-size:.95rem;font-weight:800;color:var(--ink-soft);line-height:1;margin-top:.15rem;',
    'min-width:1.4rem;padding:.1rem .3rem;border-radius:999px;background:var(--surface);}',
    '.emj-way{margin:.2rem 0 0;font-size:1rem;font-weight:700;color:var(--ink-soft);letter-spacing:0;line-height:1.2;}',
    '.emj-choices.is-rev .emj-row{font-size:min(1.6rem, calc((50vw - 3rem) / 5)) !important;}',
    '.emj-choice .emj-n{font-size:.72rem;margin-top:.05rem;padding-block:0;}',
    '.emj-card.is-text{font-size:1.5rem;font-weight:800;letter-spacing:0;direction:rtl;line-height:1.3;}',
    '.emj-choices{display:grid;grid-template-columns:1fr;gap:.5rem;width:100%;max-width:28rem;}',
    '.emj-choice{min-height:3.2rem;font-size:1.2rem;font-weight:700;line-height:1.25;padding:.45rem .8rem;}',
    '.emj-choice.is-emoji{min-height:0;padding-block:.3rem;font-size:1.8rem;letter-spacing:.1em;direction:rtl;font-weight:400;}',
    '.emj-choices.is-rev{grid-template-columns:repeat(2,minmax(0,1fr));}.emj-choices.is-rev .emj-choice:last-child:nth-child(odd){grid-column:1 / -1;}',
    '.emj-choice.is-out{opacity:.35;text-decoration:line-through;}',
    '.emj-explain{margin:0;max-width:28rem;padding:.6rem .9rem;border-radius:12px;font-size:1.1rem;line-height:1.4;text-align:center;}',
    '.emj-explain.is-good{background:var(--good-soft);}.emj-explain.is-bad{background:var(--bad-soft);}',
    '.emj-acts{gap:.5rem;}',
    '.emj-c1 .emj-card{padding:.4rem .8rem;}.emj-c1 .emj-card:not(.is-text){font-size:2.6rem;}.emj-c1 .emj-choice{min-height:2.8rem;font-size:1.1rem;}.emj-c1 .emj-choice.is-emoji{font-size:1.7rem;}',
    '.emj-c2 .emj-explain{font-size:1rem;padding:.4rem .7rem;}.emj-c2 .emj-choices{gap:.35rem;}.emj-c2 .emj-choice:not(.is-emoji){min-height:2.6rem;padding-block:.3rem;}',
    '.emj-c3 .emj-card:not(.is-text) .emj-row{font-size:2.2rem !important;}.emj-c3 .emj-card:not(.is-text){padding-block:.25rem;}.emj-c3 .emj-way{font-size:.9rem;}.emj-c3 .emj-choice.is-emoji{font-size:1.5rem;}',
    '.emj-c3 .emj-card.is-text{font-size:1.3rem;padding-block:.3rem;}'
  ].join('');

  BrainGames.register({
    id: 'emoji-idioms',
    name: 'ביטויים באימוג׳י',
    skill: 'language',
    isNew: true,
    maxLevel: 100,
    tagline: 'שורת אימוג׳י מספרת ביטוי מוכר. איזה?',
    benefit: 'אוצר מילים, ביטויים ודמיון',
    instructions: [
      'מופיעה שורה של אימוג׳י (ציורים קטנים). יחד הם מספרים ביטוי מוכר בעברית.',
      'קוראים את הציורים כמו מילים בעברית: מימין לשמאל. מתחת לכל ציור יש מספר: 1 הוא הראשון, מימין.',
      'בחרו את הביטוי הנכון מבין האפשרויות.',
      'אחרי כל תשובה רואים מה הביטוי אומר.',
      'בהמשך יש יותר אפשרויות, ביטויים פחות מוכרים, ולפעמים זה הפוך: רואים ביטוי ובוחרים את שורת האימוג׳י שלו.',
      'תקועים? "רמז" מוחק תשובה אחת לא נכונה. אין שעון.'
    ],
    css: css,
    _model: { ITEMS: ITEMS, spec: spec, likeness: likeness, wrongFor: wrongFor, rowEl: rowEl },
    tutorial: BrainGames.answerTutorial('כל אימוג׳י הוא חלק מהביטוי. קוראים אותם כמו מילים: מימין לשמאל.',
      'קוראים מימין לשמאל: 1, 2, 3. איזה ביטוי מספרים האימוג׳י? המסומן: לחצו עליו.',
      'נכון! פיל 🐘, חנות 🏪 וכלים עדינים 🍽️: "פיל בחנות חרסינה". כך פותרים: כל ציור הוא מילה.',
      { level: 1 }),
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : 5; // few per level (user), and none comes back before all were shown (freshAll)
      var tierRank = function (o) { return sp.tiers.indexOf(o.tier) !== -1 ? 0 : Math.min.apply(null, sp.tiers.map(function (t) { return Math.abs(t - o.tier); })); };
      var list = ctx.tutorial ? [byX('פיל בחנות חרסינה')] : ctx.freshAll('x', ITEMS, ROUNDS, function (o) { return o.x; }, tierRank);
      var kinds = [];
      for (var k = 0; k < ROUNDS; k++) kinds.push(k > 0 && k <= sp.rev ? 'rev' : 'pick');
      kinds = [kinds[0]].concat(ctx.shuffle(kinds.slice(1)));
      var round = 0, good = 0;

      function next() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'זיהיתם ' + good + ' מתוך ' + ROUNDS + ' ביטויים' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(list[round - 1], kinds[round - 1]);
      }

      function play(item, kind) {
        root.innerHTML = '';
        var rev = kind === 'rev';
        var wrong = ctx.tutorial ? [byX('ישן כמו תינוק'), byX('זיכרון של פיל')] : wrongFor(item, sp, ctx);
        var all = ctx.shuffle([item].concat(wrong));
        var card = el('div', { class: 'emj-card' + (rev ? ' is-text' : ''), 'aria-label': rev ? item.x : 'אימוג׳י: ' + item.e },
          rev ? '"' + item.x + '"' : [rowEl(el, item.e, true), el('p', { class: 'emj-way' }, '⬅ קוראים מימין לשמאל')]);
        // emoji rows of up to four pictures fit two in a line; a longer one keeps them one under the other
        var two = rev && all.every(function (o) { return pics(o.e).length <= 4; });
        var box = el('div', { class: 'emj-choices' + (two ? ' is-rev' : '') });
        var answered = false, hints = 0, btns = [];
        all.forEach(function (o) {
          var b = el('button', { class: 'g-choice emj-choice' + (rev ? ' is-emoji' : ''), type: 'button',
            'data-tut': ctx.tutorial && o === item ? 'answer' : null,
            'data-tut-say': ctx.tutorial && o === item ? 'מימין לשמאל: 1 פיל 🐘, 2 חנות 🏪, 3 צלחות 🍽️. איזה ביטוי מדבר על פיל בחנות? "פיל בחנות חרסינה". לחצו עליו.' : null,
            onclick: function () { answer(o, b); } }, rev ? rowEl(el, o.e) : o.x);
          b._o = o; btns.push(b); box.appendChild(b);
        });
        var explain = el('p', { class: 'emj-explain', hidden: true });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var acts = el('div', { class: 'g-actions emj-acts' }, [hintBtn]);
        [card, box, explain, acts].forEach(function (x) { root.appendChild(x); });
        root.__tutKeep = function () { return card; }; // "לימוד הכללים": the bubble never covers the emoji row
        ctx.setStatus(rev ? 'איזו שורת אימוג׳י מספרת את הביטוי?' : 'איזה ביטוי מספרים האימוג׳י?');
        setTimeout(function () { ctx.fitSteps(root, ['emj-c1', 'emj-c2', 'emj-c3']); }, 0);

        // a hint takes out one wrong choice (at most all but two)
        function hint() {
          if (answered) return;
          var left = btns.filter(function (b) { return b._o !== item && !b.disabled; });
          if (left.length <= 1) return;
          hints++;
          var b = ctx.pick(left);
          b.disabled = true; b.classList.add('is-out');
          if (left.length <= 2) hintBtn.disabled = true;
          ctx.setStatus('רמז: תשובה אחת פחות. ' + (rev ? 'חפשו ציור לכל מילה בביטוי' : 'נסו לומר במילים מה כל ציור'));
        }

        function answer(o, b) {
          if (answered) return;
          answered = true;
          var ok = o === item;
          if (ok && hints < 2) good++;
          btns.forEach(function (x) {
            x.disabled = true;
            if (x._o === item) x.classList.add('is-correct');
            else if (x !== b) x.style.display = 'none'; // only the chosen and the right one stay: room for the meaning
          });
          if (!ok) b.classList.add('is-wrong');
          hintBtn.remove();
          if (rev) { card.innerHTML = ''; card.appendChild(document.createTextNode('"' + item.x + '"')); }
          explain.className = 'emj-explain ' + (ok ? 'is-good' : 'is-bad');
          explain.textContent = (ok ? 'נכון! ' : 'הביטוי: "' + item.x + '". ') + 'פירושו: ' + item.m + '.';
          explain.hidden = false;
          ctx.fitSteps(root, ['emj-c1', 'emj-c2', 'emj-c3']);
          ctx.feedback(ok, ok ? undefined : 'התשובה הנכונה מסומנת בירוק').then(function () {
            if (ok) return ctx.wait(ctx.readMs(explain.textContent)).then(next); // right: on by itself
            var go = ctx.next(round >= ROUNDS ? 'לסיכום' : 'הבנתי, ממשיכים', acts);
            ctx.fitSteps(root, ['emj-c1', 'emj-c2', 'emj-c3']); // the button is in: fit once more
            return go.then(next);
          });
        }
      }

      next();
    }
  });
})();
