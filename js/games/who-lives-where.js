/* מי גר איפה? — a small logic-grid puzzle: a street of numbered, coloured houses; read the clues and put every
   person (and at higher levels every pet) in the right house (logic, deduction). The generator checks every
   possible street, so each puzzle has exactly one answer, and clues that add nothing are left out. Untimed. */
(function () {
  'use strict';

  var PEOPLE = [
    { name: 'רינה', f: true, e: '👩' }, { name: 'משה', f: false, e: '👴' }, { name: 'דוד', f: false, e: '👨' },
    { name: 'שרה', f: true, e: '👵' }, { name: 'יוסי', f: false, e: '🧔' }, { name: 'חנה', f: true, e: '👧' },
    { name: 'רות', f: true, e: '👩‍🦰' }, { name: 'אבי', f: false, e: '👦' },
    { name: 'יעל', f: true, e: '👩‍🦱' }, { name: 'דני', f: false, e: '👨‍🦱' }, { name: 'מירי', f: true, e: '👩‍🦳' },
    { name: 'עמוס', f: false, e: '👨‍🦳' }, { name: 'תמר', f: true, e: '👱‍♀️' }, { name: 'גיל', f: false, e: '👱‍♂️' }
  ]; // more people than a street needs, so the next rounds and games bring other names (ctx.fresh)
  var PETS = [
    { name: 'כלב', e: '🐕' }, { name: 'חתול', e: '🐈' }, { name: 'תוכי', e: '🦜' }, { name: 'דג', e: '🐟' }, { name: 'ארנב', e: '🐇' },
    { name: 'סוס', e: '🐎' }, { name: 'צב', e: '🐢' }, { name: 'אוגר', e: '🐹' }, { name: 'כבש', e: '🐑' }, { name: 'עכבר', e: '🐁' }
  ]; // all said with "גר" (masculine nouns)
  var COLORS = [
    { c: 'red', name: 'האדום' }, { c: 'blue', name: 'הכחול' }, { c: 'yellow', name: 'הצהוב' },
    { c: 'green', name: 'הירוק' }, { c: 'purple', name: 'הסגול' }
  ];

  /* Level 1–50: n houses, pets (second thing to place), kinds of clues, colour = clues may name a house by its
     colour, maxAt = most clues that tell a place straight out, maxClues = what fits on the screen. */
  function spec(level) {
    var L = level, n, pets;
    if (L <= 6) { n = 3; pets = false; }
    else if (L <= 14) { n = 4; pets = false; }
    else if (L <= 22) { n = 3; pets = true; }
    else if (L <= 30) { n = 5; pets = false; }
    else if (L <= 38) { n = 4; pets = true; }
    else { n = 5; pets = true; }
    var kinds = ['at', 'not', 'next'];
    if (pets) kinds.push('with');
    if (L >= 4) kinds.push('end', 'notnext');
    if (L >= 9) kinds.push('more');
    if (L >= 17) kinds.push('plus1', 'notend');
    if (pets && L >= 17) kinds.push('notwith');
    // inside every band the clues get fewer straight answers as the level rises
    var band = L <= 6 ? (L - 1) / 5 : L <= 14 ? (L - 7) / 7 : L <= 22 ? (L - 15) / 7 : L <= 30 ? (L - 23) / 7 : L <= 38 ? (L - 31) / 7 : (L - 39) / 11;
    var maxAt = Math.max(0, Math.round((n - 1) * (1 - band) - (L >= 30 ? 1 : 0)));
    if (L <= 3) maxAt = n - 1;
    var maxClues = n === 3 ? (pets ? 7 : 5) : n === 4 ? (pets ? 8 : 6) : (pets ? 8 : 7);
    // 51–100: only clues that need thinking (no "lives in house 2" or "at the end"), and fewer of them from 76;
    // six houses take a phone too long to make with one solution
    if (L > 50) return { n: 5, pets: true, kinds: ['not', 'next', 'with', 'notnext', 'more', 'plus1', 'notend', 'notwith'], colour: true, maxAt: 0, maxClues: L <= 75 ? 8 : 7 };
    return { n: n, pets: pets, kinds: kinds, colour: L >= 10, maxAt: maxAt, maxClues: maxClues };
  }

  function perms(n) {
    var out = [];
    (function rec(a, used) {
      if (a.length === n) { out.push(a.slice()); return; }
      for (var i = 0; i < n; i++) if (!used[i]) { used[i] = true; a.push(i); rec(a, used); a.pop(); used[i] = false; }
    })([], []);
    return out;
  }

  /* Every possible street: pos[0..n-1] = house of each person, pos[n..2n-1] = house of each pet. */
  function allStreets(n, pets) {
    var P = perms(n), out = [];
    P.forEach(function (p) {
      if (!pets) out.push(p);
      else P.forEach(function (q) { out.push(p.concat(q)); });
    });
    return out;
  }

  // entity e: 0..n-1 people, n..2n-1 pets
  function holds(cl, pos, n) {
    var a = pos[cl.x], b = cl.y !== undefined ? pos[cl.y] : 0;
    switch (cl.t) {
      case 'at': return a === cl.h;
      case 'not': return a !== cl.h;
      case 'next': return Math.abs(a - b) === 1;
      case 'notnext': return Math.abs(a - b) > 1;
      case 'with': return a === b;
      case 'notwith': return a !== b;
      case 'more': return a > b;
      case 'plus1': return a === b + 1;
      case 'end': return a === 0 || a === n - 1;
      case 'notend': return a !== 0 && a !== n - 1;
    }
    return false;
  }

  // all true clues about the solution
  function cluePool(sol, sp, rnd) {
    var n = sp.n, E = sp.pets ? 2 * n : n, pool = [], x, y, h;
    function add(c) { if (sp.kinds.indexOf(c.t) !== -1 && holds(c, sol, n)) pool.push(c); }
    for (x = 0; x < E; x++) {
      for (h = 0; h < n; h++) {
        add({ t: 'at', x: x, h: h, col: sp.colour && rnd.randInt(0, 1) === 1 });
        add({ t: 'not', x: x, h: h, col: sp.colour && rnd.randInt(0, 2) === 0 });
      }
      add({ t: 'end', x: x }); add({ t: 'notend', x: x });
      for (y = 0; y < E; y++) {
        if (y === x) continue;
        var cross = (x < n) !== (y < n);
        if (y > x) { add({ t: 'next', x: x, y: y }); if (!cross) add({ t: 'notnext', x: x, y: y }); }
        if (cross && x < n) { add({ t: 'with', x: x, y: y }); add({ t: 'notwith', x: x, y: y }); }
        add({ t: 'more', x: x, y: y }); add({ t: 'plus1', x: x, y: y });
      }
    }
    return pool;
  }

  function makePuzzle(sp, rnd) {
    var n = sp.n, streets = allStreets(n, sp.pets), S = streets.length, best = null, t0 = Date.now();
    for (var attempt = 0; attempt < 40; attempt++) {
      var sol = streets[rnd.randInt(0, S - 1)];
      var pool = rnd.shuffle(cluePool(sol, sp, rnd));
      // truth of each clue on every street, worked out only when the clue is looked at
      var masks = [];
      var maskOf = function (k) {
        if (!masks[k]) {
          var m = new Uint8Array(S), c = pool[k];
          for (var i = 0; i < S; i++) m[i] = holds(c, streets[i], n) ? 1 : 0;
          masks[k] = m;
        }
        return masks[k];
      };
      var alive = new Uint8Array(S).fill(1), count = S, chosen = [], nAt = 0;
      for (var k = 0; k < pool.length && count > 1; k++) {
        var c = pool[k];
        if (c.t === 'at' && nAt >= sp.maxAt) continue;
        var cut = 0, mk = maskOf(k);
        for (var i = 0; i < S; i++) if (alive[i] && !mk[i]) cut++;
        if (!cut) continue;
        // a clue that settles almost everything at once is too easy: skip it while others remain
        if (count - cut === 1 && chosen.length < 2 && k < pool.length - 1) continue;
        for (i = 0; i < S; i++) if (!mk[i]) alive[i] = 0;
        count -= cut; chosen.push(k);
        if (c.t === 'at') nAt++;
      }
      if (count !== 1) continue;
      // drop clues that the others already imply
      var order = rnd.shuffle(chosen.slice());
      order.forEach(function (k) {
        var rest = chosen.filter(function (j) { return j !== k; });
        if (uniqueWith(rest)) chosen = rest;
      });
      if (chosen.length > sp.maxClues) continue;
      var clues = chosen.map(function (k) { return pool[k]; });
      var P = { n: n, pets: sp.pets, sol: sol, clues: rnd.shuffle(clues) };
      if (!best || clues.length < best.clues.length) best = P;
      if (attempt >= 3 || (best && Date.now() - t0 > 500)) break;
    }
    return best;

    function uniqueWith(list) {
      var c = 0;
      for (var i = 0; i < S; i++) {
        var ok = true;
        for (var j = 0; j < list.length && ok; j++) if (!masks[list[j]][i]) ok = false;
        if (ok && ++c > 1) return false;
      }
      return c === 1;
    }
  }

  // how many streets fit the clues (for tests)
  function countSolutions(P) {
    return allStreets(P.n, P.pets).filter(function (s) {
      return P.clues.every(function (c) { return holds(c, s, P.n); });
    }).length;
  }

  /* Puzzle cast: which people and pets (by index into PEOPLE/PETS) play entity 0..n-1 / n..2n-1.
     "אחרי" = a house with a bigger number, "מיד אחרי" = the next house, "ליד" = the house right next to it. */
  function clueText(c, P, cast) {
    var n = P.n;
    function ent(x) { return x < n ? PEOPLE[cast.people[x]] : PETS[cast.pets[x - n]]; }
    function subj(x) { return x < n ? ent(x).name : 'ה' + ent(x).name; }
    function verb(x) { return x < n && ent(x).f ? 'גרה' : 'גר'; }
    function house(h, col) { return col ? 'בבית ' + COLORS[cast.colors[h]].name : 'בבית מספר ' + (h + 1); }
    var X = subj(c.x), V = verb(c.x), Y = c.y !== undefined ? subj(c.y) : '';
    var flip = c.y !== undefined && (c.x + c.y) % 2 === 1; // say it the other way round: "Y לפני X"
    switch (c.t) {
      case 'at': return X + ' ' + V + ' ' + house(c.h, c.col);
      case 'not': return X + ' לא ' + V + ' ' + house(c.h, c.col);
      case 'next': return X + ' ' + V + ' ליד ' + Y;
      case 'notnext': return X + ' לא ' + V + ' ליד ' + Y;
      case 'with': return 'ל' + X + ' יש ' + ent(c.y).name;
      case 'notwith': return 'ל' + X + ' אין ' + ent(c.y).name;
      case 'more': return flip ? Y + ' ' + verb(c.y) + ' לפני ' + X : X + ' ' + V + ' אחרי ' + Y;
      case 'plus1': return flip ? Y + ' ' + verb(c.y) + ' מיד לפני ' + X : X + ' ' + V + ' מיד אחרי ' + Y;
      // "the end of the street" is both ends: say which houses
      case 'end': return X + ' ' + V + ' בקצה: בית 1 או ' + n;
      case 'notend': return X + ' לא ' + V + ' בקצה (בית 1 או ' + n + ')';
    }
    return '';
  }

  /* the words of this puzzle's clues, explained in one line under them */
  function legend(P) {
    var seen = {}, out = [];
    P.clues.forEach(function (c) {
      var flip = c.y !== undefined && (c.x + c.y) % 2 === 1;
      var k = c.t === 'next' || c.t === 'notnext' ? 'next' : c.t === 'more' ? (flip ? 'less' : 'more') : c.t === 'plus1' ? (flip ? 'minus1' : 'plus1') : null;
      if (k && !seen[k]) { seen[k] = true; out.push(k); }
    });
    var T = { next: 'ליד = בבית צמוד', more: 'אחרי = מספר גדול יותר', less: 'לפני = מספר קטן יותר',
      plus1: 'מיד אחרי = הבית הבא', minus1: 'מיד לפני = הבית הקודם' };
    return out.map(function (k) { return T[k]; });
  }

  var css = [
    '.wl-legend span{white-space:nowrap;}',
    '.wl-legend{margin:0;padding-top:.1rem;text-align:center;font-size:.92rem;font-weight:700;color:var(--ink-soft);line-height:1.25;}',
    '.wl-street{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:.35rem;width:100%;max-width:28rem;direction:rtl;}',
    '@media (min-width:900px){.g-split .wl-street{width:min(34rem,50%);max-width:none;flex:none;}.g-split .wl-slot{height:4rem;}',
    '.g-split .wl-slot .e{font-size:1.8rem;}.g-split .wl-slot .nm{font-size:1.2rem;}.play-board.g-split > .wl-side{width:min(28rem,46%);}}',
    '.wl-house{display:flex;flex-direction:column;align-items:stretch;min-width:0;}',
    '.wl-roof{height:1.7rem;clip-path:polygon(50% 0,100% 100%,0 100%);background:var(--hc);display:flex;align-items:flex-end;justify-content:center;',
    'color:#fff;font-weight:900;font-size:1.15rem;line-height:1;padding-bottom:.15rem;}',
    '.wl-house.c-yellow .wl-roof{color:var(--c-on-yellow);}',
    '.wl-body{border:3px solid var(--hc);border-top:0;background:var(--surface);border-radius:0 0 8px 8px;display:flex;flex-direction:column;',
    'gap:.2rem;padding:.2rem .15rem;}',
    '.wl-slot{display:flex;flex-direction:column;align-items:center;justify-content:center;height:3rem;overflow:hidden;width:100%;padding:0;border-radius:6px;line-height:1.05;',
    'border:3px solid transparent;background:var(--surface-2);color:var(--ink);font:inherit;cursor:pointer;}',
    '.wl-slot.is-empty{border:3px dashed var(--ink-soft);}',
    '.wl-ghost{font-size:1.75rem;line-height:1;filter:grayscale(1) brightness(0);opacity:.28;}',
    // several small animals: "an animal lives here", not a clue about which one
    '.wl-ghost.is-pets{font-size:1.3rem;letter-spacing:-.08em;white-space:nowrap;opacity:.34;}',
    '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .wl-ghost{filter:grayscale(1) brightness(0) invert(1);opacity:.35;}}',
    ':root[data-theme="dark"] .wl-ghost{filter:grayscale(1) brightness(0) invert(1);opacity:.35;}',
    '.wl-slot .e{font-size:1.35rem;line-height:1.1;}',
    '.wl-slot .nm{font-size:1.05rem;font-weight:800;white-space:nowrap;}',
    '.wl-slot.is-open{border:3px solid var(--c-blue);background:var(--c-blue-soft);}',
    '.wl-slot.is-wrong{background:var(--c-red-soft);border:3px solid var(--c-red);}',
    '.wl-slot.is-right{background:var(--good-soft);}',
    '.wl-house.c-red{--hc:var(--c-red);} .wl-house.c-blue{--hc:var(--c-blue);} .wl-house.c-yellow{--hc:var(--c-yellow);}',
    '.wl-house.c-green{--hc:var(--c-green);} .wl-house.c-purple{--hc:var(--c-purple);}',
    '.wl-clues{list-style:none;margin:0;padding:0;width:100%;max-width:28rem;display:flex;flex-direction:column;gap:.2rem;}',
    '.wl-clue{display:flex;gap:.45rem;align-items:center;width:100%;text-align:start;padding:.15rem .5rem;border-radius:8px;border:0;background:var(--surface-2);',
    'color:var(--ink);font:inherit;font-size:1.1rem;font-weight:700;line-height:1.25;cursor:pointer;min-height:1.75rem;}',
    '.wl-clue .ck{flex:none;width:1.4rem;height:1.4rem;border:2px solid var(--ink-soft);border-radius:4px;display:grid;place-items:center;font-size:.95rem;}',
    '.wl-clue.is-done{opacity:.55;}',
    '.wl-clues.is-many{gap:.12rem;}.wl-clues.is-many .wl-clue{font-size:1.02rem;min-height:1.7rem;padding-block:.08rem;}',
    '.wl-clues:not(.is-many) .wl-clue{min-height:2.4rem;}.wl-clues.is-lots .wl-clue{min-height:1.55rem;}',
    '.wl-snug .wl-clues.is-tight{gap:0;}.wl-snug .wl-legend{padding-top:0;line-height:1.15;}.wl-snug .wl-body{gap:.1rem;padding-block:.1rem;}.wl-snug .wl-roof{height:1.5rem;}',
    '.wl-clues.is-tight{gap:.08rem;}.wl-clues.is-tight .wl-clue{min-height:1.4rem;font-size:.97rem;padding-block:0;}', // the clue lines are tapped (✓): as tall as the screen allows
    '.wl-clue.is-done .ck{background:var(--good);border-color:var(--good);color:var(--surface);}',
    '.wl-clue.is-tip{opacity:1;background:var(--c-blue-soft);box-shadow:inset 0 0 0 3px #1d4ed8;}',
    '.wl-clue.is-broken{opacity:1;background:var(--c-red-soft);box-shadow:inset 0 0 0 3px var(--c-red);}',
    '.wl-slot.is-tipslot{background:var(--c-purple-soft);border:3px solid var(--c-purple);}',
    '.wl-opt.is-tip{border:3px solid var(--c-purple);background:var(--c-purple-soft);}',
    '.wl-acts .btn.is-tip,.btn.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.wl-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:28rem;}.wl-acts .btn{min-height:3.2rem;padding-inline:.5rem;font-size:.95rem;white-space:nowrap;flex:1 1 auto;min-width:0;}',
    /* the chooser opens over the bottom of the screen */
    '.wl-sheet{position:fixed;inset-inline:0;bottom:0;z-index:15;background:var(--surface);border-top:3px solid var(--c-blue);box-shadow:var(--shadow);',
    'padding:.8rem .8rem 1rem;display:flex;flex-direction:column;gap:.6rem;align-items:center;}',
    '.wl-sheet h3{font-family:var(--font-body);font-size:1.2rem;font-weight:800;}',
    '.wl-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.45rem;width:100%;max-width:26rem;}',
    '.wl-opt{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:4rem;padding:.2rem;border-radius:var(--radius-sm);',
    'border:2px solid var(--line);background:var(--surface-2);color:var(--ink);font:inherit;font-weight:800;font-size:1.1rem;cursor:pointer;line-height:1.15;}',
    '.wl-opt .e{font-size:1.7rem;}',
    '.wl-opt .w{font-size:.95rem;font-weight:700;color:var(--ink-soft);}',
    '.wl-opt.is-here{border-color:var(--c-blue);background:var(--c-blue-soft);}'
  ].join('');

  BrainGames.register({
    id: 'who-lives-where',
    maxLevel: 100,
    name: 'מי גר איפה?',
    skill: 'logic',
    tagline: 'קראו את הרמזים וגלו מי גר בכל בית',
    benefit: 'חשיבה לוגית והסקת מסקנות',
    instructions: [
      'ברחוב יש בתים עם מספרים וצבעים. מתחת לבתים כתובים רמזים. לחצו על משבצת בבית ובחרו מי גר שם.',
      '"ליד" = בבית הצמוד. "אחרי" = בבית עם מספר גדול יותר, ו"מיד אחרי" = בבית הבא. "לפני" = מספר קטן יותר.',
      '"קצות הרחוב" = הבית הראשון והבית האחרון. מתחת לרמזים כתוב מה פירוש המילים שבהם.',
      'כשכולם במקום, לחצו "בדיקה". אפשר לסמן ✓ על רמז שכבר השתמשתם בו. אין שעון.'
    ],
    css: css,
    _model: { spec: spec, makePuzzle: makePuzzle, countSolutions: countSolutions, clueText: clueText, holds: holds, PEOPLE: PEOPLE, PETS: PETS },
    tutorial: BrainGames.followTutorial('בכל בית גר מישהו אחר. קוראים את הרמזים, ומחליטים מי גר איפה. אפשר לסמן ✓ ליד רמז שכבר השתמשתם בו.', 'לחצו על הבית המסומן, ובחרו את מי שגר בו (מסומן). בסוף לחצו "בדיקה".', 'פתרתם! בכל רמז שואלים: מה הוא אומר בוודאות?', { before: [{ say: 'מילים ברמזים: "ליד" = בבית הצמוד. "אחרי" = בבית עם מספר גדול יותר, ו"מיד אחרי" = בבית הבא. "לפני" = מספר קטן יותר. "קצות הרחוב" = הבית הראשון והבית האחרון.', show: '.wl-clues' }] }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = 2, round = 0, solved = 0, sheet = null;

      function nextRound() {
        if (round >= ROUNDS) {
          ctx.finish({ correct: solved, total: ROUNDS, note: 'פתרתם ' + solved + ' מתוך ' + ROUNDS + ' רחובות' });
          return;
        }
        round++;
        ctx.setProgress(round, ROUNDS);
        var P = null;
        for (var t = 0; t < 6 && !P; t++) P = makePuzzle(sp, ctx);
        play(P);
      }

      function play(P) {
        root.innerHTML = '';
        var n = P.n, E = P.pets ? 2 * n : n;
        var cast = {
          // people and animals not used in the last rounds and games, so they do not get mixed up
          people: ctx.fresh('people', PEOPLE.map(function (_, i) { return i; }), n, function (i) { return PEOPLE[i].name; }),
          pets: ctx.fresh('pets', PETS.map(function (_, i) { return i; }), n, function (i) { return PETS[i].name; }),
          colors: ctx.shuffle([0, 1, 2, 3, 4]).slice(0, n)
        };
        function ent(x) { return x < n ? PEOPLE[cast.people[x]] : PETS[cast.pets[x - n]]; }
        function label(x) { return x < n ? ent(x).name : 'ה' + ent(x).name; }
        var at = [];   // at[x] = house of entity x, or -1
        for (var x = 0; x < E; x++) at.push(-1);
        var wrong = 0, hints = 0, done = false, marks = {}, showWrong = false, open = null;
        var past = []; // earlier states of `at`, for "בטל"

        var street = el('div', { class: 'wl-street', style: { '--n': n } });
        street._wl = { sol: P.sol, n: n, clues: P.clues.length }; // read by automated tests only
        var clueList = el('ul', { class: 'wl-clues' + (P.clues.length >= 7 ? ' is-many' : '') + (P.clues.length >= 8 ? ' is-lots' : '') }); // many clues: a little smaller, so all fit
        P.clues.forEach(function (c, i) {
          clueList.appendChild(el('li', null, el('button', { class: 'wl-clue', type: 'button', onclick: function () {
            marks[i] = !marks[i]; ctx.sound('tap'); render();
          } }, [el('span', { class: 'ck', 'aria-hidden': 'true' }), el('span', null, clueText(c, P, cast))])));
        });
        var checkBtn = el('button', { class: 'btn btn-primary', type: 'button', onclick: check }, 'בדיקה');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: function () { hint(); fitClues(); } }, 'רמז');
        var showBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reveal }, 'פתרון');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var clearBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: clearAll }, 'נקה הכול');
        var actions = el('div', { class: 'g-actions wl-acts' }, [checkBtn, hintBtn, undoBtn, clearBtn, showBtn]);
        ctx.lastResort(showBtn, hintBtn); // the solution only after trying (two hints, or checks that were not right)
        var lg = legend(P);
        // inside the list: no extra gap on the page; each explanation stays on one line
        if (lg.length) clueList.appendChild(el('li', { class: 'wl-legend' }, [].concat.apply([], lg.map(function (t, i) { return (i ? [' · '] : []).concat([el('span', null, t)]); }))));
        // on a computer the clues and buttons sit beside the street (shared .g-split layout); on a phone below it
        root.classList.add('g-split');
        root.appendChild(street);
        root.appendChild(el('div', { class: 'g-side wl-side' }, [clueList, actions]));
        // the clue lines are tapped (✓): as tall as the screen allows — start roomy, tighten only while the page is too tall
        // (again after a hint: a long hint in the status line takes room, and the clue lines give it back)
        function fitClues() {
          root.classList.remove('wl-snug');
          var fits = ['wl-clues', 'wl-clues is-many', 'wl-clues is-many is-lots', 'wl-clues is-many is-lots is-tight'].some(function (cls) {
            clueList.className = cls;
            return document.documentElement.scrollHeight <= window.innerHeight + 1;
          });
          if (!fits) root.classList.add('wl-snug'); // last: the gaps go (the houses and the clue lines keep their size)
        }
        setTimeout(fitClues, 0); // once the round is on the screen
        ctx.onScreenChange(clueList, fitClues, 'wl-clues');
        var baseStatus = 'לחצו על בית ובחרו מי גר שם';
        ctx.setStatus(baseStatus);
        render();

        function who(h, pets) {
          for (var x = 0; x < E; x++) if (at[x] === h && (x >= n) === pets) return x;
          return -1;
        }
        function slot(h, pets) {
          var x = who(h, pets);
          var cls = 'wl-slot' + (x < 0 ? ' is-empty' : '');
          if (open && open.h === h && open.pets === pets) cls += ' is-open';
          if (x >= 0 && showWrong && at[x] !== P.sol[x]) cls += ' is-wrong';
          if (hintBad >= 0 && x === hintBad) cls += ' is-wrong';
          if (hintX >= 0 && !done && P.sol[hintX] === h && (hintX >= n) === pets) cls += ' is-tipslot';
          if (x >= 0 && done) cls += ' is-right';
          // an empty place shows a grey figure: a person, or an animal
          var kids = x < 0 ? el('span', { class: 'wl-ghost' + (pets ? ' is-pets' : ''), 'aria-hidden': 'true' }, pets ? '🐈🐕' : '👤') : [el('span', { class: 'e', 'aria-hidden': 'true' }, ent(x).e), el('span', { class: 'nm' }, ent(x).name)];
          return el('button', { class: cls, type: 'button', disabled: done ? 'disabled' : null,
            'aria-label': 'בית ' + (h + 1) + (pets ? ', חיה' : ', אדם') + (x >= 0 ? ': ' + ent(x).name : ''),
            onclick: function () { openSheet(h, pets); } }, kids);
        }
        function render() {
          street.innerHTML = '';
          for (var h = 0; h < n; h++) {
            street.appendChild(el('div', { class: 'wl-house c-' + COLORS[cast.colors[h]].c }, [
              el('span', { class: 'wl-roof' }, String(h + 1)),
              el('div', { class: 'wl-body' }, [slot(h, false), P.pets ? slot(h, true) : null])
            ]));
          }
          [].forEach.call(clueList.querySelectorAll('.wl-clue'), function (b, i) {
            b.classList.toggle('is-done', !!marks[i]);
            b.classList.toggle('is-broken', i === hintBroken);
            b.firstChild.textContent = marks[i] ? '✓' : '';
          });
          checkBtn.disabled = hintBtn.disabled = showBtn.disabled = done;
          undoBtn.disabled = done || !past.length;
          clearBtn.disabled = done || at.every(function (v) { return v < 0; });
        }
        function closeSheet() { if (sheet) sheet.remove(); sheet = null; open = null; }
        function openSheet(h, pets) {
          if (done) return;
          ctx.sound('tap');
          closeSheet();
          open = { h: h, pets: pets }; showWrong = false;
          var opts = [];
          for (var x = (pets ? n : 0); x < (pets ? E : n); x++) (function (x) {
            var here = at[x] === h;
            opts.push(el('button', { class: 'wl-opt' + (here ? ' is-here' : '') + (x === hintX && P.sol[x] === h ? ' is-tip' : ''), type: 'button', onclick: function () { place(x, h); } }, [
              el('span', { class: 'e', 'aria-hidden': 'true' }, ent(x).e), el('span', null, ent(x).name),
              at[x] >= 0 && !here ? el('span', { class: 'w' }, 'בבית ' + (at[x] + 1)) : null
            ]));
          })(x);
          if (who(h, pets) >= 0) opts.push(el('button', { class: 'wl-opt', type: 'button', onclick: function () { place(-1, h); } }, [el('span', { class: 'e', 'aria-hidden': 'true' }, '✕'), 'לרוקן']));
          sheet = el('div', { class: 'wl-sheet', role: 'dialog' }, [
            el('h3', null, (pets ? 'איזו חיה גרה בבית ' : 'מי גר בבית ') + (h + 1) + '?'),
            el('div', { class: 'wl-opts' }, opts),
            el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { closeSheet(); render(); } }, 'סגירה')
          ]);
          root.appendChild(sheet);
          render();
        }
        // "בטל" goes back one step; "נקה הכול" empties every house (and can be undone too)
        function undo() {
          if (done || !past.length) return;
          ctx.sound('tap'); closeSheet();
          at = past.pop(); showWrong = false; hintX = -1; hintBad = -1; hintBroken = -1; showTipClue(-1);
          ctx.setStatus('הצעד האחרון בוטל');
          render();
        }
        function clearAll() {
          if (done || at.every(function (v) { return v < 0; })) return;
          ctx.sound('tap'); closeSheet();
          past.push(at.slice());
          at = at.map(function () { return -1; }); showWrong = false; hintX = -1; hintBad = -1; hintBroken = -1; showTipClue(-1);
          ctx.setStatus('כל הבתים ריקים. אפשר להתחיל מחדש (או "בטל")');
          render();
        }
        function place(x, h) {
          ctx.sound('tap');
          past.push(at.slice());
          if (tipFocus) { tipFocus = null; }
          showTipClue(-1); hintX = -1; hintBad = -1; hintBroken = -1; checkBtn.classList.remove('is-tip');
          var pets = open ? open.pets : x >= n;
          var old = who(h, pets);
          if (x < 0) { if (old >= 0) at[old] = -1; }
          else {
            if (old >= 0 && old !== x) at[old] = at[x]; // swap: whoever lived here moves to x's old house (or out)
            at[x] = h;
          }
          closeSheet();
          var left = at.filter(function (v) { return v < 0; }).length;
          ctx.setStatus(left ? baseStatus : 'כולם במקום? לחצו "בדיקה"');
          render();
        }
        function check() {
          if (done) return;
          closeSheet();
          if (at.some(function (v) { return v < 0; })) { ctx.setStatus('קודם שימו את כולם בבתים'); render(); return; }
          var bad = at.filter(function (v, x) { return v !== P.sol[x]; }).length;
          if (!bad) { win(); return; }
          wrong++; showWrong = true;
          if (showBtn.__lastResort) showBtn.__lastResort(); // a check that was not right counts as trying
          render();
          ctx.setStatus(bad === 1 ? 'אחד לא במקום. בדקו את האדום' : bad + ' לא במקום. בדקו את האדומים');
          ctx.sound('bad');
        }
        var STREETS = null, tipFocus = null; // tipFocus = { clue, x, step }
        function verb(x) { return x < n && ent(x).f ? 'גרה' : 'גר'; }
        // houses entity x can still be in, given the people already in the right place and the clues in `use`
        function housesFor(x, use) {
          STREETS = STREETS || allStreets(n, P.pets);
          var set = {};
          STREETS.forEach(function (s) {
            for (var y = 0; y < E; y++) if (at[y] === P.sol[y] && s[y] !== at[y]) return;
            for (var i = 0; i < use.length; i++) if (!holds(P.clues[use[i]], s, n)) return;
            set[s[x]] = true;
          });
          return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
        }
        function showTipClue(i) {
          [].forEach.call(clueList.querySelectorAll('.wl-clue'), function (b, j) { b.classList.toggle('is-tip', j === i); });
        }
        /* "לימוד הכללים": the next one to place, chosen as a player would: someone a clue about them settles; else someone
           with one house left; else what the clues say together. */
        function tutPick() {
          var todo = [];
          for (var x1 = 0; x1 < E; x1++) if (at[x1] !== P.sol[x1]) todo.push(x1);
          if (!todo.length) return null;
          for (var q = 0; q < todo.length; q++) for (var i = 0; i < P.clues.length; i++) {
            if (clueList.children[i].textContent.indexOf(ent(todo[q]).name) !== -1 && housesFor(todo[q], [i]).length === 1) return { x: todo[q], why: 'clue', clue: i };
          }
          for (var q2 = 0; q2 < todo.length; q2++) if (housesFor(todo[q2], []).length === 1) return { x: todo[q2], why: 'left' };
          return { x: todo[0], why: 'all' };
        }
        root.__tutSay = function () { // why: the clue that puts the next one in this house, or the one house left
          if (done) return null;
          var pk = sheet && open ? null : tutPick();
          if (sheet && open) for (var y = 0; y < E; y++) if ((y >= n) === open.pets && P.sol[y] === open.h) pk = tutLast && tutLast.x === y ? tutLast : { x: y, why: 'all' };
          if (!pk) return 'כולם במקום, וכל הרמזים מתקיימים. לחצו "בדיקה".';
          tutLast = pk;
          var x = pk.x, h = P.sol[x] + 1;
          // a "not" clue settles it only with the houses already taken: say which they are
          var taken = [];
          for (var y2 = 0; y2 < E; y2++) if (y2 !== x && (y2 >= n) === (x >= n) && at[y2] === P.sol[y2]) taken.push(at[y2] + 1);
          taken.sort();
          var clueTxt = pk.why === 'clue' ? clueList.children[pk.clue].textContent.trim() : '';
          var because = pk.why === 'clue' ? 'לפי הרמז "' + clueTxt + '"' +
              (/ לא /.test(' ' + clueTxt + ' ') && taken.length ? ', ו' + (taken.length > 1 ? 'בתים ' + taken.join(' ו־') + ' כבר תפוסים' : 'בית ' + taken[0] + ' כבר תפוס') : '') + ', '
            : pk.why === 'left' ? 'כל השאר כבר במקום, ונשאר רק בית ' + h + '. לכן '
            : (function () {
              var about = [].map.call(clueList.children, function (li) { return li.textContent.trim(); }).filter(function (t) { return t.indexOf(ent(x).name) !== -1; }).slice(0, 3);
              return about.length ? 'כשמחברים את הרמזים ' + about.map(function (t) { return '"' + t + '"'; }).join(' ו-') + ', ' : 'כשמחברים את כל הרמזים, ';
            })();
          var where = label(x) + ' ' + verb(x) + ' בבית ' + h + '.';
          // the clue (or clues) the bubble quotes light up in the list, so they are easy to find
          [].forEach.call(clueList.querySelectorAll('.wl-clue'), function (b, j) {
            b.classList.toggle('is-tip', pk.why === 'clue' ? j === pk.clue : pk.why === 'all' && b.textContent.indexOf(ent(x).name) !== -1);
          });
          return because + where + (sheet && open ? ' בחרו ' + (x < n && ent(x).f ? 'אותה' : 'אותו') + ' ברשימה (מסומן).' : ' לחצו על המקום המסומן בבית ' + h + '.');
        };
        var tutLast = null;
        root.__tutNext = function () { // "לימוד הכללים": the house, then who lives there, then "בדיקה"
          if (done) return null;
          if (sheet && open) {
            for (var x0 = 0; x0 < E; x0++) if ((x0 >= n) === open.pets && P.sol[x0] === open.h) return sheet.querySelectorAll('.wl-opt')[x0 - (open.pets ? n : 0)] || null;
            return null;
          }
          var pk0 = tutPick();
          if (pk0) {
            var house = street.children[P.sol[pk0.x]];
            return house ? house.querySelectorAll('.wl-slot')[pk0.x >= n ? 1 : 0] : null;
          }
          return checkBtn;
        };
        /* a hint (as the guided round explains): one in a wrong house first (red, with the clue it breaks: red too, and the
           right house); else the next one a clue (blue) settles, or the one house left, or what the clues say together
           (purple: the place to tap, and the one to choose); all placed: "בדיקה" */
        var hintX = -1, hintBad = -1, hintBroken = -1;
        function hint() {
          if (done) return;
          closeSheet();
          var todo = [];
          for (var x = 0; x < E; x++) if (at[x] !== P.sol[x]) todo.push(x);
          if (!todo.length) { checkBtn.classList.add('is-tip'); ctx.setStatus('רמז: כולם במקום, וכל הרמזים מתקיימים. לחצו "בדיקה".'); return; }
          hints++;
          hintX = -1; hintBad = -1; hintBroken = -1; tipFocus = null; showTipClue(-1);
          var misplaced = todo.filter(function (y) { return at[y] >= 0; })[0];
          if (misplaced !== undefined) {
            // the clue it breaks: the answer with this one in the wrong house (whoever is there in the answer swaps)
            var w = P.sol.slice(), o = -1;
            for (var y = 0; y < E; y++) if ((y >= n) === (misplaced >= n) && w[y] === at[misplaced]) o = y;
            if (o >= 0) w[o] = w[misplaced];
            w[misplaced] = at[misplaced];
            hintBroken = P.clues.findIndex(function (c) { return !holds(c, w, n); });
            hintBad = misplaced; hintX = misplaced;
            render();
            var cl = hintBroken >= 0 ? clueList.children[hintBroken].textContent.trim() : '';
            ctx.setStatus('רמז: ' + label(misplaced) + ' לא ' + verb(misplaced) + ' בבית ' + (at[misplaced] + 1) + (cl ? ': זה לא מתאים לרמז "' + cl + '" (באדום)' : ': זה לא מתאים לרמזים') +
              '. ' + (misplaced < n && ent(misplaced).f ? 'היא גרה' : misplaced < n ? 'הוא גר' : 'המקום שלו') + ' בבית ' + (P.sol[misplaced] + 1) + ': לחצו על המקום הסגול שם ובחרו ' + (misplaced < n && ent(misplaced).f ? 'אותה' : 'אותו') + '.');
            return;
          }
          var pk = tutPick();
          hintX = pk.x;
          render();
          var t = root.__tutSay(); // (it also marks the clues it quotes)
          ctx.setStatus('רמז: ' + t.replace('לחצו על המקום המסומן בבית', 'לחצו על המקום הסגול בבית'));
        }
        function reveal() {
          if (done) return;
          closeSheet();
          at = P.sol.slice(); hints = 99; done = true; showWrong = false;
          render();
          ctx.setStatus('זה הפתרון');
          ctx.feedback(false, 'הנה הפתרון').then(nextBtn);
        }
        function win() {
          done = true; showWrong = false;
          var ok = hints + wrong <= 2; // one hint read twice still counts
          if (ok) solved++;
          render();
          ctx.setStatus(ok ? 'מצוין! כולם בבית הנכון' : 'כולם בבית הנכון, בעזרת רמזים');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פתרתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(nextRound);
        }
        function nextBtn() {
          actions.innerHTML = '';
          var next = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { next.disabled = true; nextRound(); } },
            round >= ROUNDS ? 'לסיכום' : 'לרחוב הבא');
          actions.appendChild(next);
        }
      }

      nextRound();
      return function cleanup() { if (sheet) sheet.remove(); };
    }
  });
})();
