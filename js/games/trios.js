/* שלישיות — find three cards that match the rule: in every feature (shape, colour, count, fill)
   the three are either all the same or all different (logic, visual reasoning). Untimed. */
(function () {
  'use strict';

  var FEATS = ['shape', 'color', 'count', 'fill'];
  var NAMES = { shape: 'צורה', color: 'צבע', count: 'מספר', fill: 'מילוי' };
  var SHAPES = ['circle', 'square', 'triangle'];
  var SHAPE_WORDS = [['עיגול', 'עיגולים'], ['ריבוע', 'ריבועים'], ['משולש', 'משולשים']];
  // the classic trio colours: red, green, purple (tokens defined in the css below, with dark-mode shades)
  var COLORS = ['--tr-red', '--tr-green', '--tr-purple'];
  var COLOR_WORDS = [['אדום', 'אדומים'], ['ירוק', 'ירוקים'], ['סגול', 'סגולים']];
  var FILL_WORDS = [['מלא', 'מלאים'], ['ריק', 'ריקים'], ['עם פסים', 'עם פסים']];

  /* Per level (1–50): f = features in play (2: shape + colour, 3: + count, 4: + fill), n = cards,
     give = one card of a trio is already chosen, uniq = the board has exactly one trio,
     find = trios to find on one board, exact = the board has exactly that many,
     hard = every trio on the board differs in at least three features (fewer easy "same" clues),
     diff = at least that many trios differ in ALL four features (the hardest kind to see),
     quiet = a wrong pick is not explained (from 49), noRule = the rule line is not shown (50).
     Boards have 6, 9, 12 or (from 33) 15 cards in three columns, so the cards stay big. */
  var LEVELS = [
    { f: 2, n: 6, give: true },                         // 1
    { f: 2, n: 6 },                                     // 2
    { f: 2, n: 9 },                                     // 3
    { f: 3, n: 6, give: true },                         // 4
    { f: 3, n: 6 },                                     // 5
    { f: 3, n: 9, give: true },                         // 6
    { f: 3, n: 9 },                                     // 7
    { f: 3, n: 9, uniq: true },                         // 8
    { f: 3, n: 9, uniq: true, hard: true },             // 9
    { f: 4, n: 6, give: true },                         // 10
    { f: 4, n: 6 },                                     // 11
    { f: 4, n: 9, give: true },                         // 12
    { f: 4, n: 9 },                                     // 13
    { f: 4, n: 9, uniq: true },                         // 14
    { f: 4, n: 12 },                                    // 15
    { f: 4, n: 12, uniq: true },                        // 16
    { f: 4, n: 12, uniq: true, hard: true },            // 17
    { f: 4, n: 12, find: 2 },                           // 18
    { f: 4, n: 12, find: 2, exact: true },              // 19
    { f: 4, n: 12, find: 2, exact: true, hard: true },  // 20
    { f: 4, n: 12, find: 3 },                           // 21
    { f: 4, n: 12, find: 3, exact: true },              // 22
    { f: 4, n: 12, find: 3, exact: true, hard: true },  // 23
    { f: 4, n: 12, find: 4 },                           // 24
    { f: 4, n: 12, find: 4, exact: true },              // 25
    { f: 4, n: 12, find: 4, exact: true, hard: true },  // 26
    { f: 4, n: 12, find: 5 },                           // 27
    { f: 4, n: 12, find: 5, exact: true },              // 28
    { f: 4, n: 12, find: 5, exact: true, hard: true },  // 29
    { f: 4, n: 12, find: 6, exact: true },              // 30
    { f: 4, n: 12, find: 6, exact: true, hard: true, diff: 2 }, // 31
    { f: 4, n: 12, find: 6, exact: true, hard: true, diff: 3 }, // 32
    { f: 4, n: 15, find: 5, exact: true, hard: true },          // 33
    { f: 4, n: 15, find: 6, exact: true, hard: true },          // 34
    { f: 4, n: 15, find: 6, exact: true, hard: true, diff: 2 }, // 35
    { f: 4, n: 15, find: 6, exact: true, hard: true, diff: 3 }, // 36
    { f: 4, n: 15, find: 6, exact: true, hard: true, diff: 4 }, // 37
    { f: 4, n: 15, find: 7, exact: true, hard: true, diff: 2 }, // 38
    { f: 4, n: 15, find: 7, exact: true, hard: true, diff: 3 }, // 39
    { f: 4, n: 15, find: 7, exact: true, hard: true, diff: 4 }, // 40
    { f: 4, n: 15, find: 8, exact: true, hard: true },          // 41
    { f: 4, n: 15, find: 8, exact: true, hard: true, diff: 2 }, // 42
    { f: 4, n: 15, find: 8, exact: true, hard: true, diff: 3 }, // 43
    { f: 4, n: 15, find: 8, exact: true, hard: true, diff: 4 }, // 44
    { f: 4, n: 15, find: 9, exact: true, hard: true },          // 45
    { f: 4, n: 15, find: 9, exact: true, hard: true, diff: 2 }, // 46
    { f: 4, n: 15, find: 9, exact: true, hard: true, diff: 3 }, // 47
    { f: 4, n: 15, find: 9, exact: true, hard: true, diff: 4 }, // 48
    { f: 4, n: 15, find: 9, exact: true, hard: true, diff: 4, quiet: true }, // 49
    { f: 4, n: 15, find: 9, exact: true, hard: true, diff: 4, quiet: true, noRule: true } // 50
  ];
  // 51–100: more trios hidden on the 15 cards (10, then 11), and more of them different in every feature
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ f: 4, n: 15, find: L5 <= 75 ? 10 : 11, exact: true, hard: true, diff: L5 <= 75 ? 5 : 6, quiet: true, noRule: true });
  // Boards per session, so a session stays about the same length.
  var BOARDS = { 1: 7, 2: 5, 3: 4, 4: 3, 5: 3, 6: 2, 7: 2, 8: 2, 9: 2 };

  /* ---------- pure model: a card is [shape, color, count, fill], each 0–2 ---------- */
  function isTrio(a, b, c, f) {
    for (var i = 0; i < f; i++) {
      // values are 0–2: all the same or all different is exactly "the sum divides by 3"
      if ((a[i] + b[i] + c[i]) % 3 !== 0) return false;
    }
    return true;
  }
  function sameCount(a, b, c, f) {
    var k = 0;
    for (var i = 0; i < f; i++) if (a[i] === b[i] && b[i] === c[i]) k++;
    return k;
  }
  function allTrios(cards, f) {
    var out = [];
    for (var i = 0; i < cards.length; i++)
      for (var j = i + 1; j < cards.length; j++)
        for (var k = j + 1; k < cards.length; k++)
          if (isTrio(cards[i], cards[j], cards[k], f)) out.push([i, j, k]);
    return out;
  }
  function keyOf(t) { return t.slice().sort(function (a, b) { return a - b; }).join(','); }

  function deck(f) {
    var out = [[]];
    for (var i = 0; i < 4; i++) {
      var next = [];
      out.forEach(function (c) {
        (i < f ? [0, 1, 2] : [0]).forEach(function (v) { next.push(c.concat([v])); });
      });
      out = next;
    }
    return out;
  }

  /* A board that satisfies the level's rules (falls back to the closest board found: the right number of
     trios with the "hard" rule, then the right number, then "at least `find` trios"). */
  function makeBoard(spec, shuffle) {
    var f = spec.f, need = spec.find || 1;
    var all = deck(f);
    var best = null, bestRank = -1;
    var tries = spec.diff || spec.n > 12 ? 40000 : 6000;
    for (var attempt = 0; attempt < tries; attempt++) {
      var cards = shuffle(all).slice(0, spec.n);
      var trios = allTrios(cards, f);
      if (trios.length < need) continue;
      var exactOk = !(spec.uniq || spec.exact) || trios.length === need;
      var hardOk = exactOk && !(spec.hard && trios.some(function (t) { return sameCount(cards[t[0]], cards[t[1]], cards[t[2]], f) > 1; }));
      var rank = hardOk ? 2 : exactOk ? 1 : 0;
      if (rank > bestRank) { best = { cards: cards, trios: trios }; bestRank = rank; }
      if (!hardOk) continue;
      if (spec.diff && trios.filter(function (t) { return sameCount(cards[t[0]], cards[t[1]], cards[t[2]], f) === 0; }).length < spec.diff) continue;
      return { cards: cards, trios: trios };
    }
    return best;
  }

  /* ---------- drawing ---------- */
  var stripeN = 0; // each striped drawing has its own pattern id
  function shapeSvg(card, f) {
    var shape = SHAPES[card[0]], color = 'var(' + COLORS[f >= 2 ? card[1] : 0] + ')';
    var count = f >= 3 ? card[2] + 1 : 1, fill = f >= 4 ? card[3] : 0;
    // three fillings that cannot be confused: full, empty (outline only), and stripes
    var pid = 'tr-stripe-' + (++stripeN);
    var defs = fill === 2 ? '<defs><pattern id="' + pid + '" patternUnits="userSpaceOnUse" width="6" height="6">' +
      '<rect width="6" height="3" fill="' + color + '"/></pattern></defs>' : '';
    var paint = fill === 0 ? 'fill="' + color + '" stroke="' + color + '" stroke-width="3"'
      : fill === 1 ? 'fill="none" stroke="' + color + '" stroke-width="5"'
        : 'fill="url(#' + pid + ')" stroke="' + color + '" stroke-width="4"';
    var xs = count === 1 ? [50] : count === 2 ? [32, 68] : [17, 50, 83];
    var r = 13;
    var parts = xs.map(function (x) {
      if (shape === 'circle') return '<circle cx="' + x + '" cy="30" r="' + r + '" ' + paint + '/>';
      if (shape === 'square') return '<rect x="' + (x - r + 1) + '" y="' + (31 - r) + '" width="' + (2 * r - 2) + '" height="' + (2 * r - 2) + '" rx="2" ' + paint + '/>';
      return '<polygon points="' + x + ',' + (30 - r - 1) + ' ' + (x + r + 1) + ',' + (30 + r) + ' ' + (x - r - 1) + ',' + (30 + r) + '" stroke-linejoin="round" ' + paint + '/>';
    });
    return '<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">' + defs + parts.join('') + '</svg>';
  }

  function describe(card, f) {
    var count = f >= 3 ? card[2] + 1 : 1, pl = count > 1 ? 1 : 0;
    var s = (count > 1 ? count + ' ' : '') + SHAPE_WORDS[card[0]][pl];
    if (f >= 2) s += ' ' + COLOR_WORDS[card[1]][pl];
    if (f >= 4) s += ' ' + FILL_WORDS[card[3]][pl];
    return s;
  }

  /* Why three cards are not a trio: "צבע: שניים זהים ואחד שונה". */
  function whyNot(a, b, c, f) {
    var bad = [];
    for (var i = 0; i < f; i++) {
      var same = a[i] === b[i] && b[i] === c[i], diff = a[i] !== b[i] && b[i] !== c[i] && a[i] !== c[i];
      if (!same && !diff) bad.push(NAMES[FEATS[i]]);
    }
    return bad.length ? 'ב' + bad.join(' וב') + ': שניים זהים ואחד שונה' : '';
  }

  var css = [
    '.tr-rule{margin:0;font-size:1.1rem;font-weight:700;text-align:center;color:var(--ink-soft);text-wrap:balance;}',
    '.tr-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.55rem;width:100%;max-width:24rem;}',
    '.tr-card{--tr-red:#d42a2f;--tr-green:#16924a;--tr-purple:#6a2c91;}',
    '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .tr-card{--tr-red:#ff6f6a;--tr-green:#5ad283;--tr-purple:#c18df2;}}',
    ':root[data-theme="dark"] .tr-card{--tr-red:#ff6f6a;--tr-green:#5ad283;--tr-purple:#c18df2;}',
    '.tr-card{height:clamp(56px,17vw,5rem);min-width:0;padding:.2rem;border-radius:var(--radius-sm);border:3px solid var(--line);',
    'background:var(--surface);cursor:pointer;display:grid;place-items:center;transition:border-color .15s,background-color .15s;}',
    '.tr-card svg{width:100%;height:100%;display:block;}',
    '.tr-card:hover:not(:disabled){border-color:var(--accent);}',
    '.tr-card:disabled{cursor:default;}',
    '.tr-card.is-picked{border-color:var(--logic);background:var(--logic-soft);box-shadow:0 0 0 2px var(--logic);}',
    '.tr-card.is-given{border-style:dashed;}',
    '.tr-card.is-correct{border-color:var(--good);background:var(--good-soft);}',
    '.tr-card.is-wrong{border-color:var(--bad);background:var(--bad-soft);}',
    '.tr-card.is-shown{border-color:var(--sun);background:var(--sun-soft);}',
    '.tr-count{margin:0;font-size:1.15rem;font-weight:800;text-align:center;font-variant-numeric:tabular-nums;}',
    '.tr-found{display:flex;flex-wrap:wrap;justify-content:center;gap:.3rem .8rem;margin:0;font-size:1rem;color:var(--ink-soft);}'
  ].join('');

  BrainGames.register({
    id: 'trios',
    maxLevel: 100,
    name: 'שלישיות',
    skill: 'logic',
    tagline: 'מצאו שלושה קלפים שמתאימים לפי הכלל',
    benefit: 'חשיבה לוגית, השוואה וקשב לפרטים',
    instructions: [
      'על הלוח יש קלפים עם צורות. לכל קלף צורה, צבע, ובהמשך גם מספר ומילוי (מלא, ריק או עם פסים).',
      'מצאו שלושה קלפים שבכל תכונה הם או כולם זהים, או כולם שונים.',
      'למשל: שלושה עיגולים בשלושה צבעים שונים. שני אדומים ואחד ירוק, לא מתאים.',
      'לחצו על שלושת הקלפים. אין שעון. ברמות הגבוהות מוצאים כמה שלישיות בכל לוח.',
      'ברמות הגבוהות ביותר יש 15 קלפים, ורבות מהשלישיות שונות בכל ארבע התכונות.'
    ],
    css: css,
    _levels: LEVELS,
    _model: { isTrio: isTrio, allTrios: allTrios, makeBoard: makeBoard, sameCount: sameCount },
    tutorial: BrainGames.followTutorial('שלישייה = שלושה קלפים שבכל תכונה (צורה, צבע, מספר, מילוי) הם או כולם שווים, או כולם שונים.', 'לחצו על שלושת הקלפים המסומנים, אחד אחד.', 'שלישייה! בדקו: בכל תכונה, או שלושתם שווים, או שלושתם שונים. ממשיכים כך לבד.'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var f = spec.f, need = spec.find || 1;
      var boards = BOARDS[need] || 3;
      var board = 0, found = 0, total = boards * need;
      var feats = FEATS.slice(0, f).map(function (k) { return NAMES[k]; });
      var ruleText = 'בכל תכונה (' + feats.join(', ') + '): כולם זהים או כולם שונים';

      function nextBoard() {
        if (board >= boards) {
          ctx.finish({
            correct: found, total: total,
            note: 'מצאתם ' + found + ' מתוך ' + total + ' שלישיות' + (need > 1 ? ' (' + need + ' בכל לוח)' : '')
          });
          return;
        }
        board++;
        ctx.setProgress(board, boards);
        play(ctx.noRepeat(function () { return makeBoard(spec, ctx.shuffle); })); // not a board played lately
      }

      function play(B) {
        root.innerHTML = '';
        var picked = [];
        var given = -1;
        var foundKeys = {};
        var foundHere = 0;
        var wrongTries = 0;
        var busy = false;

        var buttons = B.cards.map(function (c, i) {
          return el('button', {
            class: 'tr-card', type: 'button', 'aria-pressed': 'false', 'aria-label': describe(c, f),
            html: shapeSvg(c, f), onclick: function () { tap(i); }
          });
        });
        var countLine = el('p', { class: 'tr-count', 'aria-live': 'polite' });
        if (!spec.noRule) root.appendChild(el('p', { class: 'tr-rule' }, ruleText));
        root.appendChild(el('div', { class: 'tr-board' }, buttons));
        root.appendChild(countLine);

        function remaining() { return B.trios.filter(function (t) { return !foundKeys[keyOf(t)]; }); }

        function startTrio() {
          picked = [];
          wrongTries = 0;
          buttons.forEach(function (b) { b.classList.remove('is-picked', 'is-given', 'is-wrong', 'is-shown'); b.setAttribute('aria-pressed', 'false'); });
          given = -1;
          if (spec.give) {
            given = ctx.pick(remaining())[ctx.randInt(0, 2)];
            picked = [given];
            buttons[given].classList.add('is-picked', 'is-given');
            buttons[given].setAttribute('aria-pressed', 'true');
          }
          countLine.textContent = need > 1 ? 'מצאתם ' + foundHere + ' מתוך ' + need : '';
          ctx.setStatus(spec.give ? 'קלף אחד כבר נבחר. מצאו עוד שניים שמתאימים לו'
            : need > 1 ? 'מצאו ' + need + ' שלישיות שונות בלוח' : 'מצאו שלושה קלפים שמתאימים');
        }

        root.__tutNext = function () { // "לימוד הכללים": one trio, card by card
          if (busy || foundHere >= 1) return null;
          var t = remaining().filter(function (x) { return given < 0 || x.indexOf(given) !== -1; })[0]; // with the card given, if any
          if (!t) return null;
          for (var q = 0; q < picked.length; q++) if (picked[q] !== given && t.indexOf(picked[q]) === -1) return buttons[picked[q]];
          for (var q2 = 0; q2 < 3; q2++) if (t[q2] !== given && picked.indexOf(t[q2]) === -1) return buttons[t[q2]];
          return null;
        };
        root.__tutSay = function () { // why the marked cards make a trio: each feature, all the same or all different
          var t = remaining().filter(function (x) { return given < 0 || x.indexOf(given) !== -1; })[0];
          if (!t || busy) return null;
          var a = B.cards[t[0]], b = B.cards[t[1]], c = B.cards[t[2]];
          var words = { shape: SHAPE_WORDS, color: COLOR_WORDS, fill: FILL_WORDS };
          var parts = FEATS.slice(0, f).map(function (ft, i) {
            if (a[i] === b[i] && b[i] === c[i]) return NAMES[ft] + ': כולם ' + (ft === 'count' ? (a[i] + 1) : words[ft][a[i]][1]);
            return NAMES[ft] + ': כולם שונים';
          });
          return 'לחצו על שלושת הקלפים המסומנים, אחד אחד. הם שלישייה כי ' + parts.join('; ') + '.';
        };
        function tap(i) {
          if (busy || i === given) return;
          ctx.sound('tap');
          var pos = picked.indexOf(i);
          if (pos !== -1) {
            picked.splice(pos, 1);
            buttons[i].classList.remove('is-picked');
            buttons[i].setAttribute('aria-pressed', 'false');
            return;
          }
          picked.push(i);
          buttons[i].classList.add('is-picked');
          buttons[i].setAttribute('aria-pressed', 'true');
          if (picked.length === 3) check();
        }

        function check() {
          busy = true;
          var a = B.cards[picked[0]], b = B.cards[picked[1]], c = B.cards[picked[2]];
          var trio = picked.slice();
          if (isTrio(a, b, c, f)) {
            var k = keyOf(trio);
            if (foundKeys[k]) {
              ctx.feedback(false, 'את השלישייה הזאת כבר מצאתם. חפשו אחרת').then(clearPick);
              return;
            }
            foundKeys[k] = true;
            foundHere++;
            if (wrongTries < 2) found++;
            trio.forEach(function (i) { buttons[i].classList.remove('is-picked'); buttons[i].classList.add('is-correct'); });
            if (ctx.test && foundHere < need) { ctx.sound('tap'); ctx.wait(500).then(afterFound); return; } // the ability test: the answer is all of them
            ctx.setStatus('נכון! השלושה מתאימים לכלל');
            ctx.feedback(true).then(function () { return ctx.wait(600); }).then(afterFound);
            return;
          }
          wrongTries++;
          trio.forEach(function (i) { buttons[i].classList.add('is-wrong'); });
          var why = spec.quiet ? 'השלושה לא מתאימים לכלל' : whyNot(a, b, c, f);
          if (wrongTries >= 2) {
            // show one trio that is still missing, then go on
            var show = remaining()[0];
            ctx.feedback(false, why + '. הנה שלישייה מתאימה').then(function () {
              trio.forEach(function (i) { buttons[i].classList.remove('is-wrong', 'is-picked'); });
              show.forEach(function (i) { buttons[i].classList.add('is-shown'); });
              foundKeys[keyOf(show)] = true;
              foundHere++;
              ctx.setStatus('השלישייה המסומנת בצהוב מתאימה לכלל');
              return ctx.wait(2200);
            }).then(function () {
              show.forEach(function (i) { buttons[i].classList.remove('is-shown'); });
              afterFound();
            });
            return;
          }
          ctx.setStatus(why);
          ctx.feedback(false, why).then(clearPick);
        }

        function clearPick() {
          picked.forEach(function (i) {
            if (i === given) return;
            buttons[i].classList.remove('is-picked', 'is-wrong');
            buttons[i].setAttribute('aria-pressed', 'false');
          });
          picked = given >= 0 ? [given] : [];
          busy = false;
        }

        function afterFound() {
          busy = false;
          if (foundHere >= need || !remaining().length) {
            buttons.forEach(function (bt) { bt.disabled = true; });
            ctx.wait(ctx.SOLVED_MS).then(nextBoard);
            return;
          }
          // found cards stay on the board: a card can be part of more than one trio
          buttons.forEach(function (bt) { bt.classList.remove('is-correct'); });
          startTrio();
        }

        startTrio();
      }

      nextBoard();
    }
  });
})();
