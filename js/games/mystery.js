/* תעלומה בשכונה — a small mystery in the neighbourhood (the cake vanished, the bicycle was taken…). Each suspect was
   in a different place and, from level 21, held a different thing. The clues tell who was where and with what; one
   fact about the one who did it is known. Work out who it was, which thing, or where. A detective's notebook
   (✗ / ✓) helps. Logic, deduction. Every case has exactly one answer. Untimed. */
(function () {
  'use strict';

  var PEOPLE = [
    { name: 'דוד', f: false, e: '👨' }, { name: 'רינה', f: true, e: '👩' }, { name: 'משה', f: false, e: '👴' },
    { name: 'שרה', f: true, e: '👵' }, { name: 'יוסי', f: false, e: '🧔' }, { name: 'חנה', f: true, e: '👧' },
    { name: 'אבי', f: false, e: '👦' }, { name: 'רות', f: true, e: '👩‍🦰' }, { name: 'עמוס', f: false, e: '👨‍🦳' },
    { name: 'מירי', f: true, e: '👩‍🦳' }, { name: 'דני', f: false, e: '👨‍🦱' }, { name: 'יעל', f: true, e: '👩‍🦱' },
    { name: 'גיל', f: false, e: '👱‍♂️' }, { name: 'תמר', f: true, e: '👱‍♀️' }
  ];
  // in = how the place is said after "היה" ("בגינה")
  var PLACES = [
    { name: 'גינה', in: 'בגינה', e: '🌳' }, { name: 'מכולת', in: 'במכולת', e: '🏪' }, { name: 'בית קפה', in: 'בבית הקפה', e: '☕' },
    { name: 'דואר', in: 'בדואר', e: '📮' }, { name: 'תחנה', in: 'בתחנה', e: '🚏' }, { name: 'מרפאה', in: 'במרפאה', e: '🏥' },
    { name: 'בריכה', in: 'בבריכה', e: '🏊' }, { name: 'שוק', in: 'בשוק', e: '🍉' }
  ];
  var ITEMS = [
    { name: 'מפתח', e: '🔑' }, { name: 'סולם', e: '🪜' }, { name: 'מטרייה', e: '☂️' }, { name: 'פנס', e: '🔦' },
    { name: 'כפפות', e: '🧤' }, { name: 'סל', e: '🧺' }, { name: 'תיק', e: '🎒' }, { name: 'צעיף', e: '🧣' }
  ];
  // who = the one who did it, said in a few words (one line on a phone together with the known fact)
  var CASES = [
    { e: '🎂', what: 'העוגה של סבתא נעלמה!', who: 'מי שלקח אותה' }, { e: '🪴', what: 'העציץ של השכנה נשבר!', who: 'מי ששבר אותו' },
    { e: '📰', what: 'העיתון של סבא נעלם!', who: 'מי שלקח אותו' }, { e: '🚲', what: 'האופניים של הנכד נעלמו!', who: 'מי שלקח אותם' },
    { e: '🍪', what: 'העוגיות נעלמו מהצנצנת!', who: 'מי שלקח אותן' }, { e: '🎈', what: 'הבלונים של המסיבה נעלמו!', who: 'מי שלקח אותם' },
    { e: '🐈', what: 'השער נפתח והחתול ברח!', who: 'מי שפתח אותו' }, { e: '🌷', what: 'הפרחים בגינה נקטפו!', who: 'מי שקטף אותם' }
  ];

  /* Level 1–100: n = suspects (and places, and things), items = things too, types = kinds of clue,
     noDirect = no clue that names the answer straight away. 51–100: gender (two men and two women, clues like "בגינה
     הייתה אישה"); minHard = how many times at least the player must put several clues together (no one clue, with
     the cards known so far, settles any empty card): 2 at 51–75, 3 at 76–100. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    // the clues always settle everything (who was where, with what): the player fills in every suspect's card
    var s = spec0(L); s.full = true; return s;
  }
  function spec0(L) {
    if (L > 50) return { n: 4, items: true, types: ['spN', 'siN', 'spOr', 'piY', 'piN', 'gpY', 'giY'], noDirect: true, gender: true, minHard: L > 75 ? 3 : 2 };
    if (L <= 5) return { n: 3, items: false, types: ['spY', 'spN'], noDirect: false };
    if (L <= 10) return { n: 3, items: false, types: ['spY', 'spN', 'spOr'], noDirect: true };
    if (L <= 15) return { n: 4, items: false, types: ['spY', 'spN', 'spOr'], noDirect: true };
    if (L <= 20) return { n: 4, items: false, types: ['spN', 'spOr'], noDirect: true };
    if (L <= 25) return { n: 3, items: true, types: ['spY', 'spN', 'siY', 'siN', 'piY'], noDirect: true };
    if (L <= 30) return { n: 3, items: true, types: ['spN', 'siN', 'spOr', 'piY', 'piN'], noDirect: true };
    if (L <= 40) return { n: 4, items: true, types: ['spY', 'spN', 'siY', 'siN', 'spOr', 'piY', 'piN'], noDirect: true };
    return { n: 4, items: true, types: ['spN', 'siN', 'spOr', 'piY', 'piN'], noDirect: true };
  }

  function perms(n) {
    var out = [];
    (function go(a, rest) {
      if (!rest.length) { out.push(a); return; }
      rest.forEach(function (x, i) { go(a.concat([x]), rest.slice(0, i).concat(rest.slice(i + 1))); });
    })([], Array.apply(null, { length: n }).map(function (_, i) { return i; }));
    return out;
  }

  // does a world { pl, it } meet a clue?
  function holds(c, w) {
    switch (c.t) {
      case 'spY': return w.pl[c.s] === c.p;
      case 'spN': return w.pl[c.s] !== c.p;
      case 'spOr': return w.pl[c.s] === c.p || w.pl[c.s] === c.p2;
      case 'siY': return w.it[c.s] === c.i;
      case 'siN': return w.it[c.s] !== c.i;
      case 'piY': return w.it[w.pl.indexOf(c.p)] === c.i;
      case 'piN': return w.it[w.pl.indexOf(c.p)] !== c.i;
      case 'gpY': return c.g[w.pl.indexOf(c.p)] === c.f; // "בגינה הייתה אישה"
      case 'giY': return c.g[w.it.indexOf(c.i)] === c.f; // "את הפנס החזיק גבר"
    }
    return true;
  }
  // the answer in a world: q = 'who' | 'item' | 'place'; fact = { t: 'place' | 'item', v }
  function culpritIn(w, fact) { return fact.t === 'place' ? w.pl.indexOf(fact.v) : w.it.indexOf(fact.v); }
  function answerIn(w, q, fact) {
    var s = culpritIn(w, fact);
    return q === 'who' ? s : q === 'item' ? w.it[s] : w.pl[s];
  }

  function makeCase(sp, rnd) {
    var n = sp.n, P = perms(n);
    var worlds = [];
    P.forEach(function (pl) { (sp.items ? P : [null]).forEach(function (it) { worlds.push({ pl: pl, it: it || pl }); }); });
    var sol = rnd.pick(worlds);
    var c = rnd.randInt(0, n - 1);
    var q = 'who'; // the question is always who did it (the clearest one)
    var fact = q === 'place' ? { t: 'item', v: sol.it[c] } : q === 'item' ? { t: 'place', v: sol.pl[c] } : rnd.pick([{ t: 'place', v: sol.pl[c] }].concat(sp.items ? [{ t: 'item', v: sol.it[c] }] : []));
    var ans = answerIn(sol, q, fact);
    // 51–100: who is a woman (true) and who a man; half and half, so a clue about it always helps
    var g = null;
    if (sp.gender) { g = []; for (var gi = 0; gi < n; gi++) g.push(gi < Math.floor(n / 2)); g = rnd.shuffle(g); }
    // every true clue of the allowed kinds
    var pool = [];
    for (var s = 0; s < n; s++) for (var j = 0; j < n; j++) {
      if (sp.types.indexOf('spY') >= 0 && sol.pl[s] === j) pool.push({ t: 'spY', s: s, p: j });
      if (sp.types.indexOf('spN') >= 0 && sol.pl[s] !== j) pool.push({ t: 'spN', s: s, p: j });
      if (sp.items && sp.types.indexOf('siY') >= 0 && sol.it[s] === j) pool.push({ t: 'siY', s: s, i: j });
      if (sp.items && sp.types.indexOf('siN') >= 0 && sol.it[s] !== j) pool.push({ t: 'siN', s: s, i: j });
      if (sp.types.indexOf('spOr') >= 0 && sol.pl[s] !== j) pool.push({ t: 'spOr', s: s, p: Math.min(j, sol.pl[s]), p2: Math.max(j, sol.pl[s]) });
    }
    for (var p = 0; p < n; p++) for (var i = 0; i < n; i++) {
      var holder = sol.pl.indexOf(p);
      if (sp.items && sp.types.indexOf('piY') >= 0 && sol.it[holder] === i) pool.push({ t: 'piY', p: p, i: i });
      if (sp.items && sp.types.indexOf('piN') >= 0 && sol.it[holder] !== i) pool.push({ t: 'piN', p: p, i: i });
    }
    if (g) for (var x = 0; x < n; x++) {
      if (sp.types.indexOf('gpY') >= 0) pool.push({ t: 'gpY', p: x, f: g[sol.pl.indexOf(x)], g: g });
      if (sp.items && sp.types.indexOf('giY') >= 0) pool.push({ t: 'giY', i: x, f: g[sol.it.indexOf(x)], g: g });
    }
    // no clue that gives the answer away in one step
    if (sp.noDirect) pool = pool.filter(function (cl) {
      if (q === 'who' && fact.t === 'place' && cl.t === 'spY' && cl.p === fact.v) return false;
      if (q === 'who' && fact.t === 'item' && cl.t === 'siY' && cl.i === fact.v) return false;
      if (q === 'item' && cl.t === 'piY' && cl.p === fact.v) return false;
      return true;
    });
    function unique(clues) {
      if (sp.full) { // exactly one world fits
        var count = 0;
        for (var k0 = 0; k0 < worlds.length && count < 2; k0++) if (clues.every(function (cl) { return holds(cl, worlds[k0]); })) count++;
        return count === 1;
      }
      var seen = null;
      for (var k = 0; k < worlds.length; k++) {
        var w = worlds[k];
        if (!clues.every(function (cl) { return holds(cl, w); })) continue;
        var a = answerIn(w, q, fact);
        if (seen === null) seen = a; else if (seen !== a) return false;
      }
      return true;
    }
    var clues = [];
    rnd.shuffle(pool).forEach(function (cl) { if (!unique(clues)) clues.push(cl); });
    if (!unique(clues)) return null;
    // drop the clues that are not needed
    rnd.shuffle(clues.slice()).forEach(function (cl) {
      var rest = clues.filter(function (x) { return x !== cl; });
      if (unique(rest)) clues = rest;
    });
    if (clues.length < 2 || clues.length > (n === 3 ? 6 : 7)) return null; // 7 clues at most: they must fit a phone
    return { n: n, items: sp.items, sol: sol, culprit: c, q: q, fact: fact, answer: ans, clues: rnd.shuffle(clues), worlds: worlds, g: g };
  }

  /* Solve as a player (and the hint) would: a card that one clue settles, with the cards known so far, or the only
     one left, is an easy step; when there is none, all the clues together settle one: a hard step. Returns how many
     hard steps the case takes. */
  function hardSteps(C) {
    var n = C.n, pl = [], it = [], hard = 0, q;
    for (q = 0; q < n; q++) { pl.push(-1); it.push(-1); }
    function fit(cl) {
      return C.worlds.filter(function (w) {
        for (var k = 0; k < n; k++) { if (pl[k] >= 0 && w.pl[k] !== pl[k]) return false; if (C.items && it[k] >= 0 && w.it[k] !== it[k]) return false; }
        return cl.every(function (c) { return holds(c, w); });
      });
    }
    function settle(ws) {
      if (!ws.length) return false;
      for (var k = 0; k < n; k++) {
        if (pl[k] < 0 && ws.every(function (w) { return w.pl[k] === ws[0].pl[k]; })) { pl[k] = ws[0].pl[k]; return true; }
        if (C.items && it[k] < 0 && ws.every(function (w) { return w.it[k] === ws[0].it[k]; })) { it[k] = ws[0].it[k]; return true; }
      }
      return false;
    }
    for (var guard = 0; guard < 2 * n + 2; guard++) {
      if (pl.every(function (x) { return x >= 0; }) && (!C.items || it.every(function (x) { return x >= 0; }))) break;
      if (C.clues.some(function (c) { return settle(fit([c])); }) || settle(fit([]))) continue;
      if (settle(fit(C.clues))) hard++; else break;
    }
    return hard;
  }

  var css = [
    /* the story: what happened, the big clue, the goal */
    '.my-story{width:100%;max-width:32rem;background:var(--c-yellow-soft);border-radius:14px;padding:.35rem .6rem;display:flex;gap:.5rem;align-items:center;}',
    '.my-story .e{font-size:2rem;line-height:1;flex:none;}',
    '.my-story p{margin:0;font-weight:800;font-size:.95rem;line-height:1.22;}',
    '.my-story .big{display:block;color:var(--c-red);}',
    /* suspects: a card each, with the places (and things) to fill in */
    /* one row per suspect: who, where, (what) */
    '.my-cards{display:flex;flex-direction:column;gap:.22rem;width:100%;max-width:32rem;}',
    '.my-card{background:var(--surface-2);border-radius:12px;padding:.1rem .3rem;display:grid;grid-template-columns:5.2rem repeat(var(--k),minmax(0,1fr));gap:.3rem;align-items:center;border:3px solid transparent;}',
    '.my-card.is-bad{border-color:var(--c-red);}.my-card.is-ok{border-color:var(--c-green);}.my-card.is-tip{border-color:var(--c-purple);}',
    '.my-card.is-culprit{background:var(--c-yellow-soft);border-color:var(--c-yellow);}',
    '.my-who{display:flex;align-items:center;gap:.3rem;font-weight:900;font-size:1rem;min-width:0;}',
    '.my-who .e{font-size:1.5rem;line-height:1;}',
    '.my-snug2 .my-slot{min-height:0;height:1.95rem;padding-block:0;line-height:1;}.my-snug2 .my-slot .e{font-size:1rem;}.my-snug2 .my-who .e{font-size:1.2rem;}.my-snug2 .my-clues.is-tight .my-clue{min-height:1.1rem;font-size:.92rem;line-height:1.15;}.my-snug2 .my-story .big{font-size:.95rem;}',
    '.my-snug .my-clues.is-tight{gap:0;}.my-snug .my-cards{gap:.1rem;}.my-snug .my-card{padding-block:0;}.my-snug .my-story{padding-block:.15rem;}.my-snug .my-main{gap:.3rem;}',
    '.my-slot{display:flex;align-items:center;justify-content:center;gap:.25rem;min-height:2.55rem;border-radius:10px;border:2px dashed var(--ink-soft);background:var(--surface);',
    'color:var(--ink);font:inherit;font-weight:800;font-size:.95rem;padding:.05rem .3rem;cursor:pointer;white-space:nowrap;overflow:hidden;min-width:0;min-height:2.05rem;}',
    '.my-slot.is-set{border-style:solid;border-color:var(--c-blue);background:var(--c-blue-soft);}',
    '.my-slot .e{font-size:1.25rem;}',
    '.my-slot:disabled{cursor:default;}',
    '.my-clues{list-style:none;margin:0;padding:0;width:100%;max-width:32rem;display:flex;flex-direction:column;gap:.15rem;}',
    '.my-clues .my-clue{min-height:2.3rem;}.my-clues.is-mid .my-clue{min-height:1.75rem;}.my-clues.is-many .my-clue{min-height:1.3rem;}.my-clues.is-tight{gap:.1rem;}.my-clues.is-tight .my-clue{min-height:1.2rem;padding-block:0;font-size:.97rem;}', // tapped (✓): as tall as the screen allows
    '.my-clue{display:flex;gap:.4rem;align-items:center;width:100%;text-align:start;padding:.05rem .45rem;border-radius:8px;border:0;background:var(--surface-2);',
    'color:var(--ink);font:inherit;font-size:.92rem;font-weight:700;line-height:1.25;cursor:pointer;}',
    '.my-clue .ck{flex:none;width:1.25rem;height:1.25rem;border:2px solid var(--ink-soft);border-radius:4px;display:grid;place-items:center;font-size:.85rem;}',
    '.my-clue.is-done{opacity:.55;}.my-clue.is-done .ck{background:var(--good);border-color:var(--good);color:#fff;}',
    '.my-clue.is-tip{background:var(--c-blue-soft);box-shadow:inset 0 0 0 3px #1d4ed8;opacity:1;}',
    '.my-slot.is-tipslot{border:3px solid var(--c-purple);background:var(--c-purple-soft);}',
    '.my-slot.is-badslot{border:3px solid var(--c-red);background:var(--c-red-soft);}',
    '.my-opt.is-tip{border:3px solid var(--c-purple);background:var(--c-purple-soft);}',
    '.my-acts .btn.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.my-clue.is-broken{background:var(--c-red-soft);box-shadow:inset 0 0 0 3px var(--c-red);opacity:1;}',
    '.my-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:32rem;}.my-acts .btn{flex:1 1 auto;min-width:0;padding:.3rem .4rem;min-height:2.7rem;font-size:.95rem;white-space:nowrap;}',
    /* the chooser at the bottom of the screen */
    '.my-sheet{position:fixed;inset-inline:0;bottom:0;z-index:15;background:var(--surface);border-top:3px solid var(--c-blue);box-shadow:var(--shadow);',
    'padding:.8rem .8rem 1rem;display:flex;flex-direction:column;gap:.6rem;align-items:center;}',
    '.my-sheet h3{font-family:var(--font-body);font-size:1.2rem;font-weight:800;margin:0;}',
    '.my-about{list-style:none;margin:0;padding:0;width:100%;max-width:26rem;display:flex;flex-direction:column;gap:.2rem;}',
    '.my-about li{background:var(--surface-2);border-radius:8px;padding:.15rem .5rem;font-weight:700;font-size:1rem;line-height:1.3;}',
    '.my-about li.is-tip{background:var(--c-purple-soft);box-shadow:inset 0 0 0 3px var(--c-purple);}',
    '.my-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem;width:100%;max-width:26rem;}',
    '.my-opt{display:flex;align-items:center;justify-content:center;gap:.4rem;min-height:3.4rem;border-radius:var(--radius-sm);border:2px solid var(--line);',
    'background:var(--surface-2);color:var(--ink);font:inherit;font-weight:800;font-size:1.1rem;cursor:pointer;}',
    '.my-opt .e{font-size:1.6rem;}.my-opt small{font-size:.8rem;color:var(--ink-soft);font-weight:700;}',
    '.my-opt.is-here{border-color:var(--c-blue);background:var(--c-blue-soft);}',
    // the last step on a short phone (after the rules above, as specific or more)
    '.play-board.my-snug3 .my-slot{height:1.7rem;}.play-board.my-snug3 .my-card{padding-block:0;border-width:2px;}.play-board.my-snug3 .my-cards{gap:2px;}',
    '.play-board.my-snug3 .my-clues.is-tight .my-clue{min-height:0;font-size:.88rem;line-height:1.1;padding-block:1px;}.play-board.my-snug3 .my-clues.is-tight{gap:1px;}',
    '.play-board.my-snug3 .my-story{padding-block:0;}.play-board.my-snug3 .my-acts .btn{min-height:2.35rem;padding-block:.1rem;}.play-board.my-snug3{gap:.25rem;row-gap:3px;}',
    '.play-board.my-snug3 .my-clue .ck{width:1rem;height:1rem;font-size:.7rem;}.play-board.my-snug3 .my-main,.play-board.my-snug3 .my-side{gap:3px;}',
    '@media (min-width:900px){.my-main,.my-side{max-width:32rem;width:100%;display:flex;flex-direction:column;gap:.6rem;align-items:center;}}'
  ].join('');

  BrainGames.register({
    id: 'mystery',
    name: 'תעלומה בשכונה',
    skill: 'logic',
    maxLevel: 100,
    tagline: 'קראו את הרמזים וגלו מי עשה את זה',
    benefit: 'חשיבה לוגית והסקת מסקנות',
    instructions: [
      'משהו קרה בשכונה, ויש כמה חשודים. כל חשוד היה במקום אחר (ובהמשך גם החזיק חפץ אחר).',
      'הרמז הגדול אומר איפה היה מי שעשה את זה. הרמזים הקטנים מספרים על החשודים.',
      'לחצו על "איפה?" בכרטיס של כל חשוד ובחרו מקום. כשכולם במקום, לחצו "בדיקה".',
      'מי שנמצא במקום של הרמז הגדול, הוא עשה את זה! ברמות הגבוהות יש גם רמזים כמו "בגינה הייתה אישה". יש "רמז", "↶ בטל" ו"נקה". אין שעון.'
    ],
    css: css,
    _model: { spec: spec, makeCase: makeCase, holds: holds, answerIn: answerIn, hardSteps: hardSteps },
    tutorial: BrainGames.followTutorial('כל חשוד היה במקום אחר. מהרמזים הקטנים מגלים איפה היה כל אחד, ומהרמז הגדול מגלים מי עשה את זה.', 'לחצו על "איפה?" המסומן, ובחרו את המקום המסומן. בסוף לחצו "בדיקה".', 'פתרתם את התעלומה! טיפ: מסמנים ✓ ליד רמז שכבר השתמשתם בו.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = level <= 20 ? 3 : 2, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + ' תעלומות' }); return; }
        ctx.setProgress(round, ROUNDS);
        // 51–100: a case that takes enough hard steps (else the hardest one found)
        var C = null, best = null, bestH = -1;
        for (var t = 0; t < 120 && !C; t++) {
          var c0 = makeCase(sp, ctx);
          if (!c0) continue;
          var h = sp.minHard ? hardSteps(c0) : 0;
          if (h >= (sp.minHard || 0)) C = c0; else if (h > bestH) { best = c0; bestH = h; }
        }
        C = C || best;
        play(C);
      }

      function play(C) {
        root.innerHTML = '';
        root.__my = C; // read by the automated tests
        var n = C.n;
        // people, places, things and the story: not the ones of the last rounds and games
        var ppl = ctx.fresh('people', PEOPLE, n, function (x) { return x.name; });
        if (C.g) { // 51–100: grown-ups, the women and the men where the case put them
          var grown = PEOPLE.filter(function (x) { return x.e !== '👧' && x.e !== '👦'; });
          var wom = ctx.fresh('people-f', grown.filter(function (x) { return x.f; }), n, function (x) { return x.name; });
          var men = ctx.fresh('people-m', grown.filter(function (x) { return !x.f; }), n, function (x) { return x.name; });
          ppl = C.g.map(function (f) { return f ? wom.shift() : men.shift(); });
        }
        var plc = ctx.fresh('places', PLACES, n, function (x) { return x.name; });
        var its = ctx.fresh('items', ITEMS, n, function (x) { return x.name; });
        var cs = ctx.fresh('case', CASES, 1, function (x) { return x.e; })[0];
        function S(s) { return ppl[s].name; }
        function was(s) { return ppl[s].f ? 'הייתה' : 'היה'; }
        function held(s) { return ppl[s].f ? 'החזיקה' : 'החזיק'; }
        function IT(i) { return 'ה' + its[i].name; }
        function clueText(c) {
          switch (c.t) {
            case 'spY': return S(c.s) + ' ' + was(c.s) + ' ' + plc[c.p].in;
            case 'spN': return S(c.s) + ' לא ' + was(c.s) + ' ' + plc[c.p].in;
            case 'spOr': return S(c.s) + ' ' + was(c.s) + ' ' + plc[c.p].in + ' או ' + plc[c.p2].in;
            case 'siY': return S(c.s) + ' ' + held(c.s) + ' את ' + IT(c.i);
            case 'siN': return S(c.s) + ' לא ' + held(c.s) + ' את ' + IT(c.i);
            case 'piY': return 'מי שהיה ' + plc[c.p].in + ' החזיק את ' + IT(c.i);
            case 'piN': return 'מי שהיה ' + plc[c.p].in + ' לא החזיק את ' + IT(c.i);
            case 'gpY': return plc[c.p].in + ' ' + (c.f ? 'הייתה אישה' : 'היה גבר');
            case 'giY': return 'את ' + IT(c.i) + ' ' + (c.f ? 'החזיקה אישה' : 'החזיק גבר');
          }
          return '';
        }
        var bigClue = C.fact.t === 'place' ? cs.who + ' היה ' + plc[C.fact.v].in : cs.who + ' החזיק את ' + IT(C.fact.v);

        // what the player wrote on each card: pl[s] = place index or -1, it[s] = thing index or -1
        var pl = ppl.map(function () { return -1; }), it = ppl.map(function () { return -1; });
        var marks = {}, done = false, hints = 0, checks = 0, past = [], tipS = -1, tipClue = -1, bad = {}, broken = -1, sheet = null;

        var story = el('div', { class: 'my-story' }, [
          el('p', null, [el('span', { class: 'big' }, '🔍 הרמז הגדול: ' + bigClue + '.')])]);
        var cardsEl = el('div', { class: 'my-cards', style: { '--k': C.items ? 2 : 1 } });
        var clueEls = C.clues.map(function (c, i) {
          return el('li', null, el('button', { class: 'my-clue', type: 'button', onclick: function () { marks[i] = !marks[i]; ctx.sound('tap'); draw(); } },
            [el('span', { class: 'ck', 'aria-hidden': 'true' }), el('span', null, clueText(c))]));
        });
        var clueList = el('ul', { class: 'my-clues' + (C.clues.length >= 6 ? ' is-many' : '') }, clueEls);
        var checkBtn = el('button', { class: 'btn btn-primary', type: 'button', onclick: check }, 'בדיקה');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: function () { hint(); fitClues(); } }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה');
        var acts = el('div', { class: 'g-actions my-acts' }, [checkBtn, hintBtn, undoBtn, clearBtn]);
        root.classList.add('g-split');
        root.appendChild(el('div', { class: 'my-main' }, [story, cardsEl]));
        root.appendChild(el('div', { class: 'g-side my-side' }, [clueList, acts]));
        // the clue lines are tapped (✓): as tall as the screen allows — start roomy, tighten only while the page is too tall
        // (again after a hint: a long hint in the status line takes room, and the clue lines give it back)
        function fitClues() {
          root.classList.remove('my-snug', 'my-snug2', 'my-snug3');
          var fits = ['my-clues', 'my-clues is-mid', 'my-clues is-many', 'my-clues is-many is-tight'].some(function (cls) {
            clueList.className = cls;
            return document.documentElement.scrollHeight <= window.innerHeight + 1;
          });
          if (!fits) root.classList.add('my-snug'); // then: the cards and the story lose their padding (not their size)
          if (!fits && document.documentElement.scrollHeight > window.innerHeight + 1) root.classList.add('my-snug2'); // then: lower places to tap, smaller clue lines
          if (!fits && document.documentElement.scrollHeight > window.innerHeight + 1) root.classList.add('my-snug3'); // last (4 people, 7 clues): all a little lower still
        }
        setTimeout(fitClues, 0); // once the round is on the screen
        ctx.onScreenChange(clueList, fitClues, 'my-clues');
        // what happened is the line above the board; the yellow box keeps the big clue
        ctx.setStatus(cs.e + ' ' + (cs.what || ''));
        draw();

        function draw() {
          cardsEl.innerHTML = '';
          ppl.forEach(function (p, s) {
            var kids = [el('span', { class: 'my-who' }, [el('span', { class: 'e', 'aria-hidden': 'true' }, p.e), p.name])];
            kids.push(el('button', { class: 'my-slot' + (pl[s] >= 0 ? ' is-set' : ''), type: 'button', disabled: done, onclick: function () { open(s, 'place'); } },
              pl[s] >= 0 ? [el('span', { class: 'e', 'aria-hidden': 'true' }, plc[pl[s]].e), plc[pl[s]].name] : '📍 איפה?'));
            if (C.items) kids.push(el('button', { class: 'my-slot' + (it[s] >= 0 ? ' is-set' : ''), type: 'button', disabled: done, onclick: function () { open(s, 'item'); } },
              it[s] >= 0 ? [el('span', { class: 'e', 'aria-hidden': 'true' }, its[it[s]].e), its[it[s]].name] : '🧰 מה?'));
            var culprit = done && s === C.culprit;
            cardsEl.appendChild(el('div', { class: 'my-card' + (bad[s] ? ' is-bad' : '') + (s === tipS ? ' is-tip' : '') + (culprit ? ' is-culprit' : done ? ' is-ok' : '') }, kids));
          });
          clueEls.forEach(function (li, i) {
            var b = li.firstChild;
            b.classList.toggle('is-done', !!marks[i]); b.firstChild.textContent = marks[i] ? '✓' : '';
            b.classList.toggle('is-tip', i === tipClue); b.classList.toggle('is-broken', i === broken);
          });
          var full = pl.every(function (v) { return v >= 0; }) && (!C.items || it.every(function (v) { return v >= 0; }));
          checkBtn.disabled = done || !full;
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || !(pl.some(function (v) { return v >= 0; }) || it.some(function (v) { return v >= 0; }));
          hintBtn.disabled = done;
        }
        function closeSheet() { if (sheet) sheet.remove(); sheet = null; }
        var tutOpen = null;
        /* "לימוד הכללים": the next card to fill, chosen as a player would: one that a clue about that person settles; else
           the only place (or thing) left; else what the clues say together. */
        function tutFit(clues) { return C.worlds.filter(function (w) {
          for (var q = 0; q < n; q++) { if (pl[q] === C.sol.pl[q] && w.pl[q] !== pl[q]) return false; if (C.items && it[q] === C.sol.it[q] && w.it[q] !== it[q]) return false; }
          return clues.every(function (c) { return holds(c, w); }); }); }
        function tutSettles(ws, s, kind) { return ws.length && ws.every(function (w) { return kind === 'place' ? w.pl[s] === C.sol.pl[s] : w.it[s] === C.sol.it[s]; }); }
        function tutPick() {
          var todo = [];
          for (var s2 = 0; s2 < pl.length; s2++) {
            if (pl[s2] !== C.sol.pl[s2]) todo.push({ s: s2, kind: 'place' });
            if (C.items && it[s2] !== C.sol.it[s2]) todo.push({ s: s2, kind: 'item' });
          }
          if (!todo.length) return null;
          for (var q = 0; q < todo.length; q++) for (var k = 0; k < C.clues.length; k++) {
            if (clueEls[k].textContent.indexOf(S(todo[q].s)) !== -1 && tutSettles(tutFit([C.clues[k]]), todo[q].s, todo[q].kind)) { todo[q].why = 'clue'; todo[q].clue = k; return todo[q]; }
          }
          for (var q2 = 0; q2 < todo.length; q2++) if (tutSettles(tutFit([]), todo[q2].s, todo[q2].kind)) { todo[q2].why = 'left'; return todo[q2]; }
          todo[0].why = 'all'; return todo[0];
        }
        var tutLast = null;
        root.__tutSay = function () { // why: the clue that settles the next card, or the only one left
          if (done) return null;
          var pk = sheet && tutOpen && tutLast && tutLast.s === tutOpen.s && tutLast.kind === tutOpen.kind ? tutLast : tutPick();
          if (!pk) return 'כל הכרטיסים מלאים לפי הרמזים. לחצו "בדיקה".';
          tutLast = pk;
          var s = pk.s, want = pk.kind === 'place' ? plc[C.sol.pl[s]].in : its[C.sol.it[s]].name;
          // a "לא" clue settles a card only with what is already taken: say what that is
          var taken = [];
          if (pk.why === 'clue' && / לא /.test(' ' + clueEls[pk.clue].textContent + ' ')) for (var q = 0; q < ppl.length; q++) {
            if (q === s) continue;
            var said = clueEls[pk.clue].textContent; // a place the clue itself rules out needs no word
            if (pk.kind === 'place' && pl[q] >= 0 && pl[q] === C.sol.pl[q] && said.indexOf(plc[pl[q]].in) === -1) taken.push(S(q) + ' כבר ' + was(q) + ' ' + plc[pl[q]].in);
            if (pk.kind === 'item' && it[q] >= 0 && it[q] === C.sol.it[q] && said.indexOf(its[it[q]].name) === -1) taken.push(S(q) + ' כבר ' + held(q) + ' ' + its[it[q]].name);
          }
          var because = pk.why === 'clue' ? 'לפי הרמז "' + clueEls[pk.clue].textContent.trim() + '"' +
              (taken.length ? ', ו' + taken.join(' ו') + '. לכן ' : ', ')
            : pk.why === 'left' ? 'זה ' + (pk.kind === 'place' ? 'המקום היחיד' : 'הדבר היחיד') + ' שנשאר. לכן '
            : (function () {
              var about = clueEls.map(function (li) { return li.textContent.trim(); }).filter(function (t) { return t.indexOf(S(s)) !== -1; }).slice(0, 3);
              // the clues about them are blue in the list: named there, not quoted (a quote made the hint 3 lines on a phone)
              return about.length ? 'כשמחברים את הרמזים הכחולים, ' : 'כשמחברים את כל הרמזים, ';
            })();
          var fact = pk.kind === 'place' ? S(s) + ' ' + was(s) + ' ' + want : S(s) + ' ' + held(s) + ' ' + want;
          // the clue (or clues) the bubble quotes light up in the list, so they are easy to find
          clueEls.forEach(function (li, j) {
            li.firstChild.classList.toggle('is-tip', pk.why === 'clue' ? j === pk.clue : pk.why === 'all' && li.textContent.indexOf(S(s)) !== -1);
          });
          return because + fact + '. ' + (sheet && tutOpen ? 'בחרו ברשימה (מסומן).' : 'לחצו על המקום המסומן בכרטיס של ' + S(s) + '.');
        };
        // the clue the bubble quotes stays in sight (the bubble moves to the top rather than cover it)
        root.__tutKeep = function () { return sheet ? null : clueList.querySelector('.my-clue.is-tip'); };
        root.__tutNext = function () { // "לימוד הכללים": the slot, then the right choice, then "בדיקה"
          if (done) return null;
          if (sheet && tutOpen) { var want = tutOpen.kind === 'place' ? C.sol.pl[tutOpen.s] : C.sol.it[tutOpen.s]; return sheet.querySelectorAll('.my-opt')[want] || null; }
          var pk0 = tutPick();
          if (pk0) { var card = cardsEl.children[pk0.s]; return card ? card.querySelectorAll('.my-slot')[pk0.kind === 'place' ? 0 : 1] : null; }
          return checkBtn;
        };
        function open(s, kind) {
          if (done) return;
          tutOpen = { s: s, kind: kind };
          ctx.sound('tap'); closeSheet();
          var list = kind === 'place' ? plc : its, cur = kind === 'place' ? pl : it;
          // the chooser covers the clue list: the clues about this suspect come along (the one the tutorial quotes marked)
          var about = clueEls.map(function (li) { return li.firstChild; }).filter(function (b) { return b.textContent.indexOf(S(s)) !== -1; });
          sheet = el('div', { class: 'my-sheet', role: 'dialog' }, [
            el('h3', null, kind === 'place' ? 'איפה ' + was(s) + ' ' + S(s) + '?' : 'מה ' + held(s) + ' ' + S(s) + '?'),
            about.length ? el('ul', { class: 'my-about' }, about.map(function (b) {
              return el('li', { class: b.classList.contains('is-tip') ? 'is-tip' : null }, '🔎 ' + b.lastChild.textContent);
            })) : null,
            el('div', { class: 'my-opts' }, list.map(function (x, j) {
              var who = cur.indexOf(j);
              var tipHere = hintPick && hintPick.s === s && hintPick.kind === kind && j === (kind === 'place' ? C.sol.pl[s] : C.sol.it[s]);
              return el('button', { class: 'my-opt' + (cur[s] === j ? ' is-here' : '') + (tipHere ? ' is-tip' : ''), type: 'button', onclick: function () { set(s, kind, j); } },
                [el('span', { class: 'e', 'aria-hidden': 'true' }, x.e), el('span', null, [x.name, who >= 0 && who !== s ? el('small', null, ' (' + S(who) + ')') : null])]);
            }).concat(cur[s] >= 0 ? [el('button', { class: 'my-opt', type: 'button', onclick: function () { set(s, kind, -1); } }, 'עוד לא יודעים')] : [])),
            el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { closeSheet(); } }, 'סגירה')
          ]);
          root.appendChild(sheet);
        }
        function snapshot() { past.push(JSON.stringify({ pl: pl, it: it })); }
        // one place (and one thing) per suspect: choosing a taken one swaps it with that suspect
        function set(s, kind, j) {
          ctx.sound('tap'); snapshot(); closeSheet();
          var cur = kind === 'place' ? pl : it;
          var other = j >= 0 ? cur.indexOf(j) : -1;
          if (other >= 0 && other !== s) cur[other] = cur[s];
          cur[s] = j;
          bad = {}; broken = -1; tipS = -1; tipClue = -1; hintPick = null; checkBtn.classList.remove('is-tip');
          ctx.setStatus(cur.every(function (v) { return v >= 0; }) && (!C.items || (pl.concat(it)).every(function (v) { return v >= 0; })) ? 'כולם במקום? לחצו "בדיקה"' : 'איפה היה כל חשוד? לחצו על "איפה?"');
          draw();
        }
        function undo() { if (done || !past.length) return; ctx.sound('tap'); var p = JSON.parse(past.pop()); pl = p.pl; it = p.it; bad = {}; broken = -1; draw(); }
        function clearAll() { if (done) return; ctx.sound('tap'); snapshot(); pl = pl.map(function () { return -1; }); it = it.map(function () { return -1; }); bad = {}; broken = -1; ctx.setStatus('הכרטיסים נוקו (אפשר "בטל")'); draw(); }
        function world() { return { pl: pl.slice(), it: C.items ? it.slice() : pl.slice() }; }
        function check() {
          if (done) return;
          checks++;
          var w = world();
          var wrong = {}, any = false;
          ppl.forEach(function (_, s) { if (pl[s] !== C.sol.pl[s] || (C.items && it[s] !== C.sol.it[s])) { wrong[s] = true; any = true; } });
          if (any) {
            // a clue the cards break, if there is one: that is where to look
            broken = C.clues.findIndex(function (c) { return !holds(c, w); });
            bad = wrong;
            ctx.sound('bad');
            ctx.setStatus('משהו לא מתאים. תקנו את הכרטיסים האדומים'); // the clue they break is marked in red too
            draw(); return;
          }
          done = true; closeSheet();
          var c = C.culprit, ok = checks <= 2 && hints <= 2;
          if (ok) good++;
          draw();
          var why = C.fact.t === 'place' ? S(c) + ' ' + was(c) + ' ' + plc[C.fact.v].in : S(c) + ' ' + held(c) + ' את ' + IT(C.fact.v);
          ctx.setStatus('פתרתם! ' + why + ', אז ' + S(c) + ' ' + (ppl[c].f ? 'עשתה' : 'עשה') + ' את זה 🕵️');
          acts.hidden = true;
          ctx.feedback(ok || 'fixed', ok ? 'פתרתם את התעלומה!' : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(2600); }).then(nextRound);
        }
        /* a hint (as the guided round explains): a wrong card first (red, with the clue it breaks: red too, and the right
           value); else the card a clue settles (purple: the place to tap; blue: the clue), or the only one left, or what
           the clues say together; all full: "בדיקה" */
        var hintPick = null;
        function hint() {
          if (done) return;
          hints++; closeSheet(); bad = {}; broken = -1; tipS = -1; tipClue = -1; hintPick = null;
          for (var s = 0; s < n; s++) {
            var kinds = C.items ? ['place', 'item'] : ['place'];
            for (var q = 0; q < kinds.length; q++) {
              var kind = kinds[q], mine = kind === 'place' ? pl : it, sol = kind === 'place' ? C.sol.pl : C.sol.it;
              if (mine[s] < 0 || mine[s] === sol[s]) continue;
              // the clue it breaks: the answer with this card as written (the one who has it there in the answer swaps)
              var w = { pl: C.sol.pl.slice(), it: (C.items ? C.sol.it : C.sol.pl).slice() }, arr = kind === 'place' ? w.pl : w.it;
              var o = arr.indexOf(mine[s]); if (o >= 0) arr[o] = arr[s]; arr[s] = mine[s];
              if (!C.items) w.it = w.pl;
              broken = C.clues.findIndex(function (c) { return !holds(c, w); });
              bad[s] = true; hintPick = { s: s, kind: kind };
              var name = kind === 'place' ? plc[mine[s]].name : its[mine[s]].name, right = kind === 'place' ? plc[sol[s]].name : its[sol[s]].name;
              draw(); markSlot(s, kind, 'is-badslot');
              ctx.setStatus('רמז: בכרטיס של ' + S(s) + ' כתוב ' + name + (broken >= 0 ? ', אבל זה לא מתאים לרמז "' + clueText(C.clues[broken]) + '" (באדום)' : ', אבל זה לא מתאים לרמזים') +
                '. הנכון: ' + right + '. לחצו על המקום האדום בכרטיס ובחרו ' + right + '.');
              fitClues();
              return;
            }
          }
          var pk = tutPick();
          if (!pk) { draw(); checkBtn.classList.add('is-tip'); ctx.setStatus('רמז: כל הכרטיסים מלאים לפי הרמזים. לחצו "בדיקה".'); return; }
          hintPick = { s: pk.s, kind: pk.kind };
          tipS = pk.s; tipClue = pk.why === 'clue' ? pk.clue : -1;
          draw();
          var t = root.__tutSay(); // (it also marks the clues it quotes)
          markSlot(pk.s, pk.kind, 'is-tipslot');
          ctx.setStatus('רמז: ' + t.replace('לחצו על המקום המסומן בכרטיס של', 'לחצו על המקום הסגול בכרטיס של'));
          fitClues();
        }
        function markSlot(s, kind, cls) { var card = cardsEl.children[s]; var b = card ? card.querySelectorAll('.my-slot')[kind === 'place' ? 0 : 1] : null; if (b) b.classList.add(cls); }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
