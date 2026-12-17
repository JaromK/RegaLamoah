/* סולם מילים (word ladder) — get from the word at the top to the word at the bottom by changing one letter at a time;
   every step must be a real word. Tap the letter to change, then the new letter on the keyboard. The ladder shows how
   many steps it can be done in; going a longer way is allowed (the ladder grows). The ladder's own words and the hints
   come from a list of everyday 3-letter words; a word the player writes also counts when it is in the big dictionary
   (js/words). A hint first marks the letter to change and why, then says the letter. Language. Untimed. */
(function () {
  'use strict';

  // everyday 3-letter words, final letters written as regular ones (shown as final letters at the end of a word)
  var LIST = (
    'אבא אמא אגם אגס אור איש אכל אלפ ארז ארצ אתר אבנ אמנ אספ אהב אפה ' +
    'בגד בוצ בור בית בנק בצל בקר ברז ברד ברכ בשר בכה בנה ברח בדק בחר בטנ ' +
    'גדי גדר גופ גור גזר גיל גיר גמל גנב גשמ גשר גבר גבה גלש גרב גרמ גזע ' +
    'דבש דגל דוד דוב דור דלת דרכ דשא דלי דפק ' +
    'הלכ הגה ורד ' +
    'זהב זית זנב זקנ זמנ זרע זכר זוג זבל זרמ ' +
    'חבל חול חומ חופ חור חוט חלב חלה חסה חצר חרב חתנ חדש חזק חכמ חשב חלמ חלק חבר חרק חיה חלל חמש חנה ' +
    'טוב טור טיל טעמ טבע טבח טלה טרפ ' +
    'יומ יינ ילד יער ירח ירק ישנ ישב ירד יצא יפה ירה ' +
    'כבש כוס כיס כלב כלה כנפ כסא כספ כפר כרמ כתפ כתר כתב כבד כהה כבה ' +
    'לחמ לוח לבנ למד לקח לבש לחש לחצ ' +
    'מימ מזל מחט מטה מלח מלכ מפה מקל מרק מלא מסר מכר מגנ מצא מחר מעט ' +
    'נהר נופ נחש נמל נמר נעל נשר נתנ נפל נסע נקי נגר נחל נגנ נשק נדר ' +
    'סוס סופ סיר סבא סלע ספר סרט סגר סבל סכר סדר סלט ' +
    'עגל עופ עור עינ עיר עלה ענב ענק עצמ ערב עשב עבד עמד עקב ערכ עשר עני ' +
    'פול פיל פנס פסל פרח פרי פרה פרס פתח פחד פגש פרק פרצ ' +
    'צבע צמר ציר צחק צומ צוק צלמ צפה צבא צער ' +
    'קול קור קיר קיצ קנה קפה קרח קרנ קרש קשת קרא קפצ קטנ קשר קבר קצר קנס קמח קבל ' +
    'ראש רגל רוח ריח רכב רעמ רקד רחב ריק רחצ רכש רגש רעב רדפ רשת ' +
    'שבת שדה שומ שוק שור שיר שיש שמנ שמש שנה שעה שער שקד שקט שתה שכב שמע שמר שלח שטפ שחה שבר שחק שקר שבע שלמ שלג שחר שכר ' +
    'תופ תות תיק תמר תפר תור תרמ'
  ).split(' ');
  var ABC = 'אבגדהוזחטיכלמנסעפצקרשת';
  var FINAL = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }, TO_BASE = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  function show(w) { var l = w.charAt(w.length - 1); return w.slice(0, -1) + (FINAL[l] || l); }
  function letterAt(w, p) { var c = w.charAt(p); return p === w.length - 1 && FINAL[c] ? FINAL[c] : c; }
  var IN = {}; LIST.forEach(function (w) { IN[w] = true; });
  function diff(a, b) { var d = 0; for (var i = 0; i < a.length; i++) if (a.charAt(i) !== b.charAt(i)) d++; return d; }
  var NB = {}; LIST.forEach(function (a) { NB[a] = LIST.filter(function (b) { return diff(a, b) === 1; }); });
  function near(w) { return NB[w] || LIST.filter(function (b) { return diff(w, b) === 1; }); }
  // steps from every word to goal (over the everyday list)
  // skip: { word: 1 } words that may not be used again (the ladder so far); from: the word the player is at (may be
  // outside the list)
  function distTo(goal, skip, from) {
    var d = {}, q = [goal]; d[goal] = 0;
    while (q.length) {
      var x = q.shift();
      if (from && diff(x, from) === 1 && d[from] === undefined) d[from] = d[x] + 1;
      near(x).forEach(function (y) { if (d[y] === undefined && !(skip && skip[y])) { d[y] = d[x] + 1; q.push(y); } });
    }
    return d;
  }

  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L <= 15) return { steps: 2, rounds: 3 };
    if (L <= 35) return { steps: 3, rounds: 3 };
    if (L <= 60) return { steps: 4, rounds: 2 };
    if (L <= 85) return { steps: 5, rounds: 2 };
    return { steps: 6, rounds: 2 };
  }
  function makePuzzle(sp, rnd) {
    for (var t = 0; t < 400; t++) {
      var goal = rnd.pick(LIST), d = distTo(goal);
      var starts = LIST.filter(function (w) { return d[w] === sp.steps; });
      if (starts.length) return { start: rnd.pick(starts), goal: goal, steps: sp.steps };
    }
    return null;
  }

  // the big dictionary: words seen in everyday speech (see word-points.js), fetched once per first letter
  var BIG = {};
  function bigHas(w) {
    var l = w.charAt(0);
    if (!BIG[l]) BIG[l] = fetch('js/words/w' + ('000' + l.charCodeAt(0).toString(16)).slice(-4) + '.txt')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { var set = {}; t.split(' ').forEach(function (x) { if (x) set[x] = true; }); return set; })
      .catch(function (e) { delete BIG[l]; throw e; });
    return BIG[l].then(function (set) { return !!set[w]; });
  }

  var css = [
    '.ld-ladder{--rc:2.7rem;display:flex;flex-direction:column;align-items:center;gap:5px;padding:.4rem .9rem;position:relative;',
    'border-inline:6px solid #a1887f;border-radius:4px;}',
    '.ld-rung{display:flex;gap:4px;direction:rtl;align-items:center;}',
    '.ld-box{width:var(--rc);height:var(--rc);display:grid;place-items:center;border-radius:9px;border:2px solid var(--line);background:var(--surface);',
    'font-family:var(--font-display);font-weight:900;font-size:calc(var(--rc) * .62);line-height:1;color:var(--ink);padding:0;margin:0;}',
    '.ld-rung.is-start .ld-box{background:var(--c-blue-soft);border-color:var(--c-blue);}',
    '.ld-rung.is-goal .ld-box{background:var(--c-green-soft);border-color:var(--c-green);}',
    '.ld-rung.is-past .ld-box{background:var(--surface-2);border-color:#8b8578;}',
    '.ld-gap{display:flex;gap:5px;direction:rtl;}.ld-gap span{width:calc(var(--rc) * .42);height:calc(var(--rc) * .42);border:2px dashed #b9b2a5;border-radius:5px;}',
    '.ld-rung.is-cur .ld-box{cursor:pointer;background:var(--surface-2);border-color:#8b8578;}',
    '.ld-rung.is-cur .ld-box.is-sel{background:var(--c-yellow-soft);box-shadow:0 0 0 4px var(--c-yellow);border-color:var(--c-yellow);}',
    '.ld-box.is-new{color:var(--c-purple);}',
    '.ld-box.is-tip{box-shadow:0 0 0 4px var(--c-purple) !important;}',
    '.ld-box.is-why{box-shadow:0 0 0 4px var(--c-blue);}',
    '.ld-rung.is-bad .ld-box{background:var(--c-red-soft);border-color:var(--c-red);}',
    '.ld-more{height:calc(var(--rc) * .5);display:grid;place-items:center;font-weight:900;font-size:calc(var(--rc) * .5);line-height:1;color:var(--ink-soft);}',
    '.ld-kbd{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;width:100%;max-width:27rem;direction:rtl;}',
    '.ld-key{min-height:2.4rem;line-height:1;padding:0;border:2px solid var(--line);border-radius:10px;background:var(--surface-2);color:var(--ink);',
    'font-size:1.45rem;font-weight:800;cursor:pointer;touch-action:manipulation;}',
    '.ld-key:disabled{opacity:.45;cursor:default;}',
    '.ld-key.is-tip{box-shadow:0 0 0 4px var(--c-purple);border-color:var(--c-purple);}',
    '.ld-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.ld-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'word-ladder',
    name: 'סולם מילים',
    skill: 'language',
    isNew: true,
    maxLevel: 100,
    tagline: 'מגיעים ממילה למילה, אות אחת בכל פעם',
    benefit: 'שליפת מילים, גמישות מחשבתית ואיות',
    instructions: [
      'מתחילים במילה למעלה (כחול) ומגיעים למילה למטה (ירוק). בכל שלב מחליפים אות אחת בלבד, וצריכה לצאת מילה אמיתית.',
      'לחצו על האות שרוצים להחליף (בשורה האחרונה), ואז על האות החדשה במקלדת.',
      'הסולם מראה בכמה שלבים אפשר להגיע. מותר גם בדרך ארוכה יותר.',
      'כשהמילה שלכם שונה מהמילה למטה באות אחת בלבד, הסולם מושלם לבד, ובסוף מוצגות כל המילים שלו.',
      'יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      puzzle: { start: 'סוס', goal: 'כיס', steps: 2 },
      steps: [
        { say: 'צריך להגיע מ"סוס" (למעלה) ל"כיס" (למטה), ובכל שלב מחליפים אות אחת. הסולם מראה: אפשר בשני שלבים.', show: '.ld-ladder' },
        { say: 'ב"כיס" האות הראשונה היא כ. לחצו על ה-ס הראשונה כדי להחליף אותה…',
          tap: function (b) { return b.querySelector('.ld-rung.is-cur .ld-box[data-p="0"]'); },
          wait: function (b) { var x = b.querySelector('.ld-rung.is-cur .ld-box[data-p="0"]'); return x && x.classList.contains('is-sel'); } },
        { say: '…ועכשיו על כ במקלדת.',
          tap: function (b) { return b.querySelector('.ld-key[data-l="כ"]'); },
          why: 'כל הכבוד! יצא "כוס", מילה אמיתית. ו"כוס" שונה מ"כיס" באות אחת בלבד, אז הסולם הושלם לבד: סוס ← כוס ← כיס. כך משחקים: בכל שלב אות אחת, ובכל שלב מילה אמיתית.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, distTo: distTo, LIST: LIST, near: near },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' סולמות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 10));
      }

      function play(P) {
        if (!ctx.isActive()) return;
        root.innerHTML = '';
        var S = { words: [P.start] };
        root.__ld = S; // read by the guided round and the automated tests
        // steps from the word the player is at, not going through a word already in the ladder
        function distFrom(words) { var skip = {}; words.forEach(function (w) { skip[w] = 1; }); return distTo(P.goal, skip, words[words.length - 1]); }
        var D = distFrom(S.words);
        var lastRungs = 0, past = [], done = false, hints = 0, sel = -1, tip = null, busy = false; // tip: { p, letter (said), why: [p] }
        var ladder = el('div', { class: 'ld-ladder', 'aria-live': 'polite' });
        var keys = ABC.split('').map(function (l) {
          return el('button', { class: 'ld-key', type: 'button', 'data-l': l, onclick: function () { press(l); } }, l);
        });
        var kbd = el('div', { class: 'ld-kbd', 'aria-label': 'מקלדת' }, keys);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        root.classList.add('g-split');
        root.appendChild(ladder);
        root.appendChild(el('div', { class: 'g-side' }, [kbd, el('div', { class: 'g-actions ld-acts' }, [hintBtn, undoBtn, resetBtn])]));
        var START = 'לחצו על האות שרוצים להחליף, ואז על האות החדשה במקלדת. אפשר להגיע ב-' + P.steps + ' שלבים';
        ctx.setStatus(START);
        draw();

        function cur() { return S.words[S.words.length - 1]; }
        function stepsLeft() { var d = D[cur()]; return d === undefined ? -1 : d; }
        function setWords(ws) { S.words = ws; root.__ld = S; D = distFrom(ws); }
        function rung(w, cls, editable, bad) {
          var boxes = [];
          for (var p = 0; p < 3; p++) (function (p) {
            var c = 'ld-box' + (editable && p === sel ? ' is-sel' : '') + (editable && tip && tip.p === p ? ' is-tip' : '') +
              (cls === 'is-goal' && tip && tip.why && tip.why.indexOf(p) !== -1 ? ' is-why' : '');
            boxes.push(editable
              ? el('button', { class: c, type: 'button', 'data-p': p, 'aria-label': 'האות ' + letterAt(w, p), onclick: function () { pick(p); } }, letterAt(w, p))
              : el('span', { class: c }, w ? letterAt(w, p) : ''));
          })(p);
          return el('div', { class: 'ld-rung ' + cls + (bad ? ' is-bad' : '') }, boxes);
        }
        function draw(badWord) {
          ladder.innerHTML = '';
          // the first word, and '⋮' for the words between it and the row being changed (the last word)
          var ws = S.words;
          if (done) { // solved: every word of the ladder, top to bottom (user: show them all)
            ws.forEach(function (w, k) { ladder.appendChild(rung(w, k === 0 ? 'is-start' : k === ws.length - 1 ? 'is-goal' : 'is-past')); });
          }
          if (!done && ws.length > 1) ladder.appendChild(rung(ws[0], 'is-start'));
          if (!done && ws.length > 2) ladder.appendChild(el('div', { class: 'ld-more', 'aria-label': 'ועוד ' + (ws.length - 2) + ' מילים' }, '⋮'));
          if (!done) {
            ladder.appendChild(rung(badWord || cur(), ws.length === 1 ? 'is-start is-cur' : 'is-cur', !badWord, !!badWord));
            var s = stepsLeft();
            // the words still to find: one small dashed square each, in one row
            if (s > 1) { var dots = []; for (var k = 1; k < s; k++) dots.push(el('span')); ladder.appendChild(el('div', { class: 'ld-gap', 'aria-label': 'עוד ' + (s - 1) + ' מילים בדרך' }, dots)); }
            if (s !== 0) ladder.appendChild(rung(P.goal, 'is-goal'));
          }
          kbd.hidden = done; // solved: no more letters to type, and the whole ladder gets the room
          var rungs = ladder.children.length;
          if (rungs !== lastRungs) { lastRungs = rungs; setTimeout(function () { ctx.fitSize(ladder, '--rc', 'min(3rem, calc((100vw - 4rem) / 3.4))', 24); }, 0); }
          keys.forEach(function (b) { b.disabled = done || sel < 0; b.classList.toggle('is-tip', !!(tip && tip.letter && b.dataset.l === tip.letter)); });
          undoBtn.disabled = done || S.words.length < 2;
          resetBtn.disabled = done || S.words.length < 2;
          hintBtn.disabled = done;
        }
        function pick(p) {
          if (done || busy) return;
          sel = sel === p ? -1 : p;
          ctx.sound('tap'); draw();
          ctx.setStatus(sel < 0 ? 'לחצו על האות שרוצים להחליף' : 'עכשיו לחצו על האות החדשה במקלדת');
        }
        function press(l) {
          if (done || busy || sel < 0) return;
          var w0 = cur(), w = w0.slice(0, sel) + l + w0.slice(sel + 1);
          if (w === w0) { ctx.setStatus('זו אותה אות. בחרו אות אחרת'); return; }
          if (S.words.indexOf(w) !== -1) { ctx.sound('bad'); ctx.setStatus('המילה "' + show(w) + '" כבר הייתה בסולם. נסו אות אחרת'); return; }
          if (IN[w]) { accept(w); return; }
          busy = true;
          bigHas(w).then(function (ok) { busy = false; if (!ctx.isActive() || done) return; if (ok) accept(w); else refuse(w); },
            function () { busy = false; refuse(w); });
        }
        function refuse(w) {
          ctx.sound('bad');
          var keep = sel; sel = -1; draw(w);
          ctx.setStatus('"' + show(w) + '" היא לא מילה שאנחנו מכירים. נסו אות אחרת');
          setTimeout(function () { if (!done && ctx.isActive()) { sel = keep; draw(); } }, 1100);
        }
        function accept(w) {
          past.push(S.words.slice());
          setWords(S.words.concat([w])); sel = -1; tip = null;
          ctx.sound('tap');
          if (w === P.goal) { win(); return; }
          if (oneOff(w, P.goal)) { setWords(S.words.concat([P.goal])); win(w); return; } // the last step is only that letter (user)
          draw();
          var s = stepsLeft();
          ctx.setStatus(s < 0 ? 'מ"' + show(w) + '" קשה להמשיך אל "' + show(P.goal) + '". אפשר "↶ בטל" ולנסות אחרת'
            : 'יפה, "' + show(w) + '"! ' + (s === 1 ? 'עוד שלב אחד.' : 'עוד ' + s + ' שלבים.'));
        }
        function oneOff(a, b) { var d = 0; for (var p = 0; p < a.length; p++) if (a.charAt(p) !== b.charAt(p)) d++; return d === 1 && a.length === b.length; }
        function win(last) {
          done = true; draw();
          var n = S.words.length - 1, ok = hints <= 2;
          if (ok) good++;
          // the words are all on the ladder now: the line says only how it ended
          ctx.setStatus((last ? 'הגעתם! מ"' + show(last) + '" ל"' + show(P.goal) + '" חסרה רק אות אחת, אז הסולם הושלם.' : 'הגעתם ב-' + n + ' שלבים!') +
            (n > P.steps ? ' (אפשר גם ב-' + P.steps + ' שלבים)' : ''));
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, הגעתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        function undo() { if (done || busy || S.words.length < 2) return; setWords(past.pop()); sel = -1; tip = null; ctx.sound('tap'); draw(); ctx.setStatus(START); }
        function reset() { if (done || busy || S.words.length < 2) return; past.push(S.words.slice()); setWords([P.start]); sel = -1; tip = null; ctx.sound('tap'); draw(); ctx.setStatus(START); }

        /* a hint: from a word that leads nowhere, go back; else the next word on a shortest way. First press: the letter
           to change (purple) and, when the new letter is the goal's, the goal's letter (blue); the next press says it */
        function hint() {
          if (done || busy) return;
          hints++;
          var w = cur(), s = stepsLeft();
          if (s < 0) {
            var back = 1; while (back < S.words.length - 1 && distFrom(S.words.slice(0, S.words.length - back))[S.words[S.words.length - 1 - back]] === undefined) back++;
            tip = null; sel = -1; draw();
            ctx.setStatus('רמז: מ"' + show(w) + '" אי אפשר להגיע ל"' + show(P.goal) + '" בלי לחזור על מילה שכבר הייתה. לחצו "↶ בטל"' + (back > 1 ? ' ' + back + ' פעמים' : ''));
            return;
          }
          // the next words on a shortest way; prefer one that takes a letter of the goal
          var opts = near(w).filter(function (x) { return D[x] === s - 1 && S.words.indexOf(x) === -1; });
          var p0 = function (x) { for (var p = 0; p < 3; p++) if (x.charAt(p) !== w.charAt(p)) return p; return -1; };
          opts.sort(function (a, b) { var pa = p0(a), pb = p0(b); return (b.charAt(pb) === P.goal.charAt(pb)) - (a.charAt(pa) === P.goal.charAt(pa)); });
          var nx = opts[0], p = p0(nx), l = nx.charAt(p), fromGoal = P.goal.charAt(p) === l;
          var again = tip && tip.p === p && tip.word === nx;
          sel = p;
          tip = { p: p, word: nx, letter: again ? l : null, why: fromGoal ? [p] : [] };
          draw();
          if (!again) {
            ctx.setStatus('רמז: החליפו את האות המסומנת (' + letterAt(w, p) + ')' + (fromGoal ? ': במילה "' + show(P.goal) + '" יש במקום הזה ' + letterAt(P.goal, p) + ' (כחול). ' : '. ') +
              (fromGoal ? 'לחצו עליה במקלדת.' : 'לחיצה נוספת על "רמז" תגלה באיזו אות.'));
          } else {
            ctx.setStatus('רמז: החליפו את ה-' + letterAt(w, p) + ' ב-' + l + ' (מסומנת במקלדת): יוצא "' + show(nx) + '". לחצו עליה.');
          }
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
