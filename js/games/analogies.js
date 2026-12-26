/* זה כמו זה — word analogies: "כלב זה לגור כמו פרה זה ל...?" (language, reasoning). Untimed. */
(function () {
  'use strict';

  var ROUNDS = 8;

  /* Relations: every pair a:b in one relation works the same way, and each a has one clear b.
     tier 1 = everyday, 2 = needs a little thought, 3 = less common words. */
  var RELATIONS = [
    { id: 'young', tier: 1, why: 'הוא הגור של', pairs: 'כלב:גור|חתול:חתלתול|פרה:עגל|סוס:סייח|כבשה:טלה|תרנגולת:אפרוח|ברווז:ברווזון|עז:גדי|צפרדע:ראשן' },
    { id: 'opp', tier: 1, sym: true, why: 'הוא ההפך של', pairs: 'חם:קר|גדול:קטן|גבוה:נמוך|יום:לילה|מהיר:איטי|שמח:עצוב|פתוח:סגור|רטוב:יבש|כבד:קל|ארוך:קצר|עשיר:עני|חזק:חלש|מלא:ריק' },
    { id: 'female', tier: 1, why: 'היא הנקבה של', pairs: 'מלך:מלכה|אבא:אמא|סבא:סבתא|חתן:כלה|אח:אחות|דוד:דודה|בן:בת|נכד:נכדה' },
    { id: 'home', tier: 2, why: 'הוא הבית של', pairs: 'דבורה:כוורת|ציפור:קן|כלב:מלונה|סוס:אורווה|פרה:רפת|תרנגולת:לול|אריה:מאורה' },
    { id: 'work', tier: 2, why: 'הוא מקום העבודה של', pairs: 'מורה:כיתה|טבח:מטבח|טייס:מטוס|מלצר:מסעדה|ספרן:ספרייה|חקלאי:שדה|שחקן:במה|כורה:מכרה' },
    { id: 'tool', tier: 2, noBack: true, why: 'זה מה שעושים עם', pairs: 'מספריים:לגזור|עט:לכתוב|מטאטא:לטאטא|סכין:לחתוך|מסור:לנסר|מגהץ:לגהץ|מפתח:לפתוח' },
    { id: 'sense', tier: 2, noBack: true, why: 'זה מה שעושים עם', pairs: 'עין:לראות|אוזן:לשמוע|אף:להריח|לשון:לטעום|רגל:ללכת|שיניים:ללעוס' },
    { id: 'sound', tier: 3, why: 'הוא הקול של', pairs: 'כלב:נביחה|חתול:יללה|פרה:געייה|סוס:צהלה|אריה:שאגה|חמור:נעירה|נחש:לחישה' },
    { id: 'lang', tier: 3, why: 'היא השפה של', pairs: 'צרפת:צרפתית|ספרד:ספרדית|איטליה:איטלקית|יוון:יוונית|רוסיה:רוסית|גרמניה:גרמנית|סין:סינית|ישראל:עברית' },
    { id: 'part', tier: 3, noBack: true, why: 'הוא חלק מ', pairs: 'אות:מילה|מילה:משפט|דקה:שעה|קומה:בניין|עמוד:ספר|שחקן:קבוצה|חייל:צבא' },
    { id: 'more', tier: 3, fam: 'near', why: 'הוא הרבה יותר מ', pairs: 'גדול:ענק|קטן:זעיר|קר:קפוא|חם:לוהט|טוב:מצוין|עייף:מותש' },
    // tier 4 (levels 36+): relations whose words also appear in other relations, so the look-alike answers are close
    { id: 'capital', tier: 4, why: 'היא עיר הבירה של', pairs: 'צרפת:פריז|איטליה:רומא|ספרד:מדריד|יוון:אתונה|רוסיה:מוסקבה|גרמניה:ברלין|סין:בייג\'ינג|מצרים:קהיר' },
    { id: 'syn', tier: 4, fam: 'near', sym: true, why: 'פירושו כמעט כמו', pairs: 'שמח:עליז|חכם:נבון|יפה:נאה|מהיר:זריז|מתנה:שי|חזק:איתן' },
    { id: 'measure', tier: 4, why: 'הוא מה שמודד', pairs: 'חום:מדחום|זמן:שעון|אורך:סרגל|משקל:מאזניים|מהירות:מד מהירות' },
    { id: 'maker', tier: 4, why: 'הוא בעל המקצוע שמכין', pairs: 'לחם:אופה|נעל:סנדלר|שמלה:תופרת|רהיט:נגר|עוגה:קונדיטור|תכשיט:צורף' },
    // tier 5 (levels 51–100): new relations; many start with words from other relations (countries, holidays,
    // professions, measures), so the wrong answers are what the same word leads to elsewhere (פסח → מצה or הגדה?)
    { id: 'group', tier: 5, why: 'זה השם לקבוצה של', pairs: 'כבשים:עדר|דבורים:נחיל|דגים:להקה|עצים:יער|פרחים:זר|ענבים:אשכול|נגנים:תזמורת|מפתחות:צרור' },
    { id: 'material', tier: 5, why: 'זה ממה שעושים', pairs: 'גבינה:חלב|יין:ענבים|לחם:קמח|נייר:עץ|זכוכית:חול|פופקורן:תירס|טחינה:שומשום|קטשופ:עגבניות|חמאה:שמנת' },
    { id: 'cure', tier: 5, why: 'זה מה שעוזר נגד', pairs: 'רעב:אוכל|צמא:מים|עייפות:שינה|חושך:אור|מחלה:תרופה|לכלוך:סבון|בדידות:חברים' },
    { id: 'cover', tier: 5, why: 'זה מה שמכסה', pairs: 'דג:קשקשים|ציפור:נוצות|כבשה:צמר|צב:שריון|קיפוד:קוצים|עץ:קליפה|ספר:כריכה|מכתב:מעטפה' },
    { id: 'does', tier: 5, why: 'זה מה שעושה', pairs: 'זמר:שר|רקדן:רוקד|צייר:מצייר|סופר:כותב|שחיין:שוחה|טבח:מבשל|נהג:נוהג|צלם:מצלם' },
    { id: 'opp2', tier: 5, sym: true, why: 'הוא ההפך של', pairs: 'אויב:ידיד|הצלחה:כישלון|נדיב:קמצן|אמיץ:פחדן|שקט:רועש|זול:יקר|אמת:שקר|שלום:מלחמה|ראשון:אחרון' },
    { id: 'unit', tier: 5, why: 'זו יחידת מידה של', pairs: 'אורך:מטר|משקל:קילוגרם|נפח:ליטר|חום:מעלות|זמן:שניות|שטח:דונם' },
    { id: 'money', tier: 5, why: 'הוא המטבע של', pairs: 'ישראל:שקל|אמריקה:דולר|יפן:ין|אנגליה:לירה שטרלינג|רוסיה:רובל|הודו:רופי|שווייץ:פרנק' },
    { id: 'food', tier: 5, why: 'זה המאכל המסורתי של', pairs: 'חנוכה:סופגנייה|פורים:אוזני המן|פסח:מצה|ראש השנה:תפוח בדבש|שבועות:עוגת גבינה|ט"ו בשבט:פירות יבשים' },
    { id: 'symbol', tier: 5, why: 'זה הסמל של', pairs: 'חנוכה:חנוכייה|סוכות:סוכה|פורים:רעשן|פסח:הגדה|ראש השנה:שופר' },
    { id: 'gear', tier: 5, why: 'זה הכלי של', pairs: 'צייר:מכחול|דייג:חכה|תופרת:מחט|צלם:מצלמה|חקלאי:מחרשה|נגר:מסור|רופא:סטטוסקופ' }
  ];
  RELATIONS.forEach(function (r) { r.list = r.pairs.split('|').map(function (p) { return p.split(':'); }); });

  /* Per level (1–50): tiers to use, how the wrong answers are chosen (easy: other kinds of words,
     mid: one from the same kind, hard: all from the same kind, e.g. other baby animals), and rev =
     rounds that ask "which pair works the same way?" (hardRev: wrong pairs are reversed or mixed up). */
  var LEVELS = [
    { tiers: [1], d: 'easy' }, { tiers: [1], d: 'easy' }, { tiers: [1], d: 'easy' }, { tiers: [1], d: 'mid' }, { tiers: [1], d: 'mid' },       // 1–5
    { tiers: [1, 2], d: 'easy' }, { tiers: [1, 2], d: 'mid' }, { tiers: [1, 2], d: 'mid' }, { tiers: [2], d: 'mid' }, { tiers: [2], d: 'mid' }, // 6–10
    { tiers: [1, 2], d: 'hard' }, { tiers: [2], d: 'hard' }, { tiers: [2], d: 'hard' }, { tiers: [2, 3], d: 'mid' }, { tiers: [2, 3], d: 'mid' }, // 11–15
    { tiers: [2, 3], d: 'hard' }, { tiers: [3], d: 'mid' }, { tiers: [3], d: 'hard' }, { tiers: [2, 3], d: 'hard' }, { tiers: [3], d: 'hard' },   // 16–20
    { tiers: [2, 3], d: 'hard', rev: 2 }, { tiers: [3], d: 'hard', rev: 2 }, { tiers: [2, 3], d: 'hard', rev: 3 },                                  // 21–23
    { tiers: [3], d: 'hard', rev: 3 }, { tiers: [1, 2, 3], d: 'hard', rev: 4 },                                                                   // 24–25
    { tiers: [2, 3], d: 'hard', rev: 3, hardRev: true }, { tiers: [3], d: 'hard', rev: 3, hardRev: true },                                         // 26–27
    { tiers: [2, 3], d: 'hard', rev: 4, hardRev: true }, { tiers: [3], d: 'hard', rev: 4, hardRev: true }, { tiers: [1, 2, 3], d: 'hard', rev: 5, hardRev: true }, // 28–30
    // 31–35: cross = the wrong words are what the same word means in ANOTHER relation (פרה → רפת, געייה when the answer is עגל)
    { tiers: [1, 2, 3], d: 'cross', rev: 4, hardRev: true }, { tiers: [2, 3], d: 'cross', rev: 4, hardRev: true },
    { tiers: [1, 2, 3], d: 'cross', rev: 5, hardRev: true }, { tiers: [2, 3], d: 'cross', rev: 5, hardRev: true },
    { tiers: [3], d: 'cross', rev: 5, hardRev: true },                                                                                            // 31–35
    // 36–40: tier 4 relations join (capitals, near-synonyms, measuring tools, makers)
    { tiers: [3, 4], d: 'cross', rev: 4, hardRev: true }, { tiers: [2, 3, 4], d: 'cross', rev: 4, hardRev: true },
    { tiers: [4], d: 'cross', rev: 4, hardRev: true }, { tiers: [3, 4], d: 'cross', rev: 5, hardRev: true },
    { tiers: [1, 2, 3, 4], d: 'cross', rev: 5, hardRev: true },                                                                                   // 36–40
    // 41–45: some rounds show the pair the other way round ("גור : כלב") and ask for the first word
    { tiers: [2, 3, 4], d: 'cross', rev: 3, back: 2, hardRev: true }, { tiers: [3, 4], d: 'cross', rev: 3, back: 2, hardRev: true },
    { tiers: [1, 2, 3, 4], d: 'cross', rev: 3, back: 3, hardRev: true }, { tiers: [3, 4], d: 'cross', rev: 3, back: 3, hardRev: true },
    { tiers: [4], d: 'cross', rev: 3, back: 3, hardRev: true },                                                                                   // 41–45
    // 46–50: all three kinds of question mixed, fewer plain ones
    { tiers: [2, 3, 4], d: 'cross', rev: 3, back: 3, hardRev: true }, { tiers: [3, 4], d: 'cross', rev: 3, back: 3, hardRev: true },
    { tiers: [1, 2, 3, 4], d: 'cross', rev: 3, back: 4, hardRev: true }, { tiers: [3, 4], d: 'cross', rev: 3, back: 4, hardRev: true },
    { tiers: [3, 4], d: 'cross', rev: 4, back: 4, hardRev: true }                                                                                 // 46–50
  ];
  // 51–100: the tier 5 relations (mixed with tier 4 on some levels), more rounds that are backwards or ask for a pair
  for (var L5 = 51; L5 <= 100; L5++) {
    LEVELS.push({ tiers: L5 <= 60 ? [4, 5] : L5 % 3 === 0 ? [3, 4, 5] : [5], d: 'cross',
      rev: L5 <= 75 ? 3 : 4, back: L5 <= 60 ? 3 : 4, hardRev: true });
  }

  // what the same word means in other relations (different meaning), e.g. פרה → רפת, געייה; backwards: which other words lead to it
  function crossWords(rel, word, back, top) {
    var out = [];
    RELATIONS.forEach(function (r) {
      if (family(r) === family(rel) || r.tier > (top || 4)) return;
      r.list.forEach(function (p) {
        if (!back && p[0] === word) out.push(p[1]);
        if (back && p[1] === word) out.push(p[0]);
      });
    });
    return out;
  }

  function family(r) { return r.fam || r.why; }

  function makeRound(spec, kind, rnd, usedRel) {
    // noBack: read backwards these have more than one fitting word (a book has pages and words), so no 'back' rounds
    var rels = RELATIONS.filter(function (r) { return spec.tiers.indexOf(r.tier) !== -1 && !(kind === 'back' && r.noBack); });
    var fresh = rels.filter(function (r) { return !usedRel[r.id]; });
    var rel = rnd.pick(fresh.length ? fresh : rels);
    usedRel[rel.id] = true;
    // two pairs not shown before (in any session, until all were shown), when the game passes its ctx
    var two = rnd.freshAll ? rnd.freshAll('pair', rel.list, 2, function (p) { return p[0] + ':' + p[1]; }) : rnd.shuffle(rel.list.slice()).slice(0, 2);
    var A = two[0], C = two[1];
    // relations that mean the same thing (tool → use, body part → use) count as one family;
    // tier 4 words only show up as wrong answers on the levels that use tier 4
    var top = Math.max(3, Math.max.apply(null, spec.tiers)); // the highest tier this level reaches
    var others = RELATIONS.filter(function (r) { return family(r) !== family(rel) && r.tier <= top; });
    if (kind === 'rev') {
      // which pair works like A:B?
      var right = C[0] + ' : ' + C[1];
      var wrong = [];
      if (spec.hardRev) {
        if (!rel.sym) wrong.push(C[1] + ' : ' + C[0]);                                  // backwards (not for opposites: they work both ways)
        if (spec.d === 'cross') {                                                       // same first word, another relation
          var cw = rnd.shuffle(crossWords(rel, C[0], false, top).filter(function (w) { return w !== C[1]; }));
          if (cw.length) wrong.push(C[0] + ' : ' + cw[0]);
        }
        var third = rnd.pick(rel.list.filter(function (p) { return p !== A && p !== C; }));
        if (wrong.length < 3) wrong.push(C[0] + ' : ' + third[1]);                      // mixed up
      }
      rnd.shuffle(others).forEach(function (r) {
        if (wrong.length < 3) { var p = rnd.pick(r.list); var s = p[0] + ' : ' + p[1]; if (s !== right && wrong.indexOf(s) === -1) wrong.push(s); }
      });
      return { kind: 'rev', rel: rel, A: A, C: C, answer: right, options: rnd.shuffle([right].concat(wrong.slice(0, 3))) };
    }
    if (kind === 'back') {
      // both pairs are shown the other way round: "גור : כלב כמו עגל : ?" → פרה
      var ans = C[0], bp = [];
      var badd = function (w) { if (w && w !== ans && w !== C[1] && bp.indexOf(w) === -1 && bp.length < 3) bp.push(w); };
      badd(A[0]);                                                                       // the first pair's word: a common slip
      rnd.shuffle(crossWords(rel, C[1], false, top).concat(crossWords(rel, C[1], true, top))).slice(0, 1).forEach(badd);
      rnd.shuffle(rel.list.filter(function (p) { return p !== C && p[1] !== C[1]; }).map(function (p) { return p[0]; })).forEach(badd);
      return { kind: 'back', rel: rel, A: A, C: C, answer: ans, options: rnd.shuffle([ans].concat(bp)) };
    }
    var answer = C[1];
    var same = rel.list.filter(function (p) { return p !== C && p[1] !== answer; }).map(function (p) { return p[1]; });
    var other = [];
    rnd.shuffle(others).forEach(function (r) { other.push(rnd.pick(r.list)[1]); });
    var lure = A[1];                       // the answer of the first pair: a common slip
    var picks = [];
    function add(w) { if (w && w !== answer && w !== C[0] && picks.indexOf(w) === -1 && picks.length < 3) picks.push(w); }
    if (spec.d === 'cross') {
      add(lure);
      rnd.shuffle(crossWords(rel, C[0], false, top).concat(crossWords(rel, C[0], true, top))).slice(0, 2).forEach(add);
      rnd.shuffle(same).forEach(add);
    }
    else if (spec.d === 'hard') { add(lure); rnd.shuffle(same).forEach(add); }
    else if (spec.d === 'mid') { add(rnd.pick(same)); }
    rnd.shuffle(other).forEach(add);
    return { kind: 'fwd', rel: rel, A: A, C: C, answer: answer, options: rnd.shuffle([answer].concat(picks)) };
  }

  var css = [
    '.an-card{display:flex;flex-direction:column;align-items:center;gap:.35rem;width:100%;max-width:26rem;padding:.8rem 1rem;',
    'border-radius:var(--radius);background:var(--language-soft);border:2px solid var(--language);}',
    '.an-pair{font-family:var(--font-display);font-weight:900;font-size:clamp(1.6rem,7vw,2.1rem);line-height:1.2;}',
    '.an-pair .an-colon{color:var(--language);margin:0 .4rem;}',
    '.an-q{color:var(--language);}',
    '.an-mid{font-size:1.1rem;font-weight:700;color:var(--ink-soft);}',
    '.an-choices{max-width:28rem;}',
    '.an-choices .g-choice{font-size:1.35rem;}',
    '.an-why{margin:0;font-size:1.15rem;font-weight:700;text-align:center;text-wrap:balance;min-height:1.6rem;}'
  ].join('');

  BrainGames.register({
    id: 'analogies',
    maxLevel: 100,
    name: 'זה כמו זה',
    skill: 'language',
    tagline: 'מצאו את המילה שמשלימה את ההשוואה',
    benefit: 'חשיבה מילולית ומציאת קשרים',
    instructions: [
      'למעלה יש זוג מילים, למשל "כלב : גור". חשבו מה הקשר ביניהן.',
      'מתחת יש מילה אחת וסימן שאלה. בחרו את המילה שיוצרת איתה אותו קשר בדיוק.',
      'למשל: כלב זה לגור כמו פרה זה ל... עגל.',
      'ברמות הגבוהות לפעמים בוחרים זוג שלם שעובד באותה דרך, ולפעמים הזוגות מוצגים הפוכים. אין שעון.'
    ],
    css: css,
    _makeRound: makeRound,
    _levels: LEVELS,
    _relations: RELATIONS,
    tutorial: BrainGames.answerTutorial('זה כמו זה: מוצאים מה הקשר בין שתי המילים הראשונות, ומשלימים זוג שני עם אותו קשר.',
      'איזו מילה משלימה? המסומנת: לחצו עליה.',
      function (a) { return 'נכון! "' + a + '": אותו קשר כמו בזוג הראשון.'; }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var kinds = [];
      for (var k = 0; k < ROUNDS - 1; k++) kinds.push(k < (spec.rev || 0) ? 'rev' : k < (spec.rev || 0) + (spec.back || 0) ? 'back' : 'fwd');
      kinds = ['fwd'].concat(ctx.shuffle(kinds));
      var harder = kinds.filter(function (x) { return x !== 'fwd'; });
      if (ctx.test && harder.length) kinds[0] = ctx.pick(harder); // the ability test asks one question: the level's harder kind
      var round = 0, correct = 0, usedRel = {};

      function pair(a, b) {
        return el('div', { class: 'an-pair' }, [el('span', null, a), el('span', { class: 'an-colon' }, ':'), el('span', { class: b === '?' ? 'an-q' : '' }, b)]);
      }

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: correct, total: ROUNDS, note: 'השלמתם נכון ' + correct + ' מתוך ' + ROUNDS + ' השוואות' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        if (Object.keys(usedRel).length >= RELATIONS.filter(function (r) { return spec.tiers.indexOf(r.tier) !== -1; }).length) usedRel = {};
        var R = makeRound(spec, kinds[round - 1], ctx, usedRel);
        root.innerHTML = '';
        var card;
        if (R.kind === 'rev') {
          ctx.setStatus('שימו לב, שאלה אחרת: איזה זוג עובד באותה דרך?');
          card = el('div', { class: 'an-card' }, [pair(R.A[0], R.A[1]), el('span', { class: 'an-mid' }, 'כמו איזה זוג?')]);
        } else if (R.kind === 'back') {
          ctx.setStatus('שימו לב: הזוגות הפוכים. איזו מילה חסרה?');
          card = el('div', { class: 'an-card' }, [pair(R.A[1], R.A[0]), el('span', { class: 'an-mid' }, 'כמו'), pair(R.C[1], '?')]);
        } else {
          ctx.setStatus('איזו מילה משלימה את ההשוואה?');
          card = el('div', { class: 'an-card' }, [pair(R.A[0], R.A[1]), el('span', { class: 'an-mid' }, 'כמו'), pair(R.C[0], '?')]);
        }
        var why = el('p', { class: 'an-why', 'aria-live': 'polite' });
        var answered = false;
        var buttons = R.options.map(function (o) {
          return el('button', { class: 'g-choice', type: 'button', 'data-tut': ctx.tutorial && o === R.answer ? 'answer' : null,
            // "לימוד הכללים": the relation in the first pair, and the same relation in the second
            'data-tut-say': ctx.tutorial && o === R.answer ? 'מוצאים את הקשר בזוג הראשון: ' + R.A[1] + ' ' + R.rel.why + ' ' + R.A[0] + '. אותו קשר בזוג השני: ' +
              R.C[1] + ' ' + R.rel.why + ' ' + R.C[0] + '. לכן התשובה "' + R.answer + '".' : null,
            onclick: function () { choose(o, this); } }, o);
        });
        root.appendChild(card);
        root.appendChild(el('div', { class: 'g-choices an-choices' }, buttons));
        root.appendChild(why);

        function choose(o, btn) {
          if (answered) return;
          answered = true;
          var ok = o === R.answer;
          if (ok) correct++;
          buttons.forEach(function (b) { b.disabled = true; if (b.textContent === R.answer) b.classList.add('is-correct'); });
          if (!ok) btn.classList.add('is-wrong');
          // the relation in words: "גור הוא הגור של כלב, ועגל הוא הגור של פרה"
          why.textContent = R.A[1] + ' ' + R.rel.why + ' ' + R.A[0] + ', ו' + R.C[1] + ' ' + R.rel.why + ' ' + R.C[0] + '.';
          ctx.feedback(ok, ok ? undefined : 'התשובה: ' + R.answer).then(function () { return ok ? ctx.wait(900) : ctx.next(); }).then(nextRound);
        }
      }

      nextRound();
    }
  });
})();
