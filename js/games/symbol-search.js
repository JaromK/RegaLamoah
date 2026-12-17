/* חיפוש סמלים — find every copy of a target symbol in a grid, no clock (attention / visual scanning). */
(function () {
  'use strict';

  var ROUNDS = 6;

  // Inline SVG shapes (viewBox 0 0 100 100) drawn in currentColor, so they follow var(--ink).
  var RING = '<circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="8"/>';
  var BOX = '<rect x="12" y="12" width="76" height="76" rx="8" fill="none" stroke="currentColor" stroke-width="8"/>';
  var SHAPES = {
    circle: '<circle cx="50" cy="50" r="38"/>',
    square: '<rect x="14" y="14" width="72" height="72" rx="6"/>',
    ring: '<circle cx="50" cy="50" r="32" fill="none" stroke="currentColor" stroke-width="12"/>',
    star: '<polygon points="50,6 62,38 95,38 68,58 78,92 50,72 22,92 32,58 5,38 38,38"/>',
    plus: '<path d="M38 10h24v28h28v24H62v28H38V62H10V38h28z"/>',
    diamond: '<polygon points="50,6 92,50 50,94 8,50"/>',
    heart: '<path d="M50 90 L13 54 A21 21 0 0 1 50 24 A21 21 0 0 1 87 54 Z"/>',
    // half-filled circles
    hl: RING + '<path d="M50 12 A38 38 0 0 0 50 88 Z"/>',
    hr: RING + '<path d="M50 12 A38 38 0 0 1 50 88 Z"/>',
    ht: RING + '<path d="M12 50 A38 38 0 0 1 88 50 Z"/>',
    hb: RING + '<path d="M12 50 A38 38 0 0 0 88 50 Z"/>',
    // triangles
    tu: '<polygon points="50,10 92,86 8,86"/>',
    td: '<polygon points="50,90 92,14 8,14"/>',
    tl: '<polygon points="10,50 86,8 86,92"/>',
    tr: '<polygon points="90,50 14,8 14,92"/>',
    // outlined square with a dot in one corner
    c1: BOX + '<circle cx="33" cy="33" r="12"/>',
    c2: BOX + '<circle cx="67" cy="33" r="12"/>',
    c3: BOX + '<circle cx="33" cy="67" r="12"/>',
    c4: BOX + '<circle cx="67" cy="67" r="12"/>',
    // levels 31–50: a quarter of the circle filled, and an outlined square with dots in two corners
    q1: RING + '<path d="M50 50 L50 12 A38 38 0 0 1 88 50 Z"/>',
    q2: RING + '<path d="M50 50 L88 50 A38 38 0 0 1 50 88 Z"/>',
    q3: RING + '<path d="M50 50 L50 88 A38 38 0 0 1 12 50 Z"/>',
    q4: RING + '<path d="M50 50 L12 50 A38 38 0 0 1 50 12 Z"/>',
    e1: BOX + '<circle cx="33" cy="33" r="12"/><circle cx="67" cy="33" r="12"/>',
    e2: BOX + '<circle cx="33" cy="67" r="12"/><circle cx="67" cy="67" r="12"/>',
    e3: BOX + '<circle cx="33" cy="33" r="12"/><circle cx="33" cy="67" r="12"/>',
    e4: BOX + '<circle cx="67" cy="33" r="12"/><circle cx="67" cy="67" r="12"/>',
    e5: BOX + '<circle cx="33" cy="33" r="12"/><circle cx="67" cy="67" r="12"/>',
    e6: BOX + '<circle cx="67" cy="33" r="12"/><circle cx="33" cy="67" r="12"/>'
  };

  var EASY = ['circle', 'square', 'ring', 'star', 'plus', 'diamond', 'heart'];
  var SHAPE_FAMILIES = [['hl', 'hr', 'ht', 'hb'], ['tu', 'td', 'tl', 'tr'], ['c1', 'c2', 'c3', 'c4']];
  var LETTER_FAMILIES = [['ב', 'כ', 'פ'], ['ה', 'ח', 'ת'], ['ד', 'ר', 'ך'], ['ו', 'ז', 'ן'], ['ס', 'ם', 'ט']];
  var LETTER_TWINS = [['ה', 'ח'], ['ד', 'ר'], ['ב', 'כ'], ['ו', 'ז'], ['ם', 'ס'], ['ח', 'ת']];
  // Levels 31–50: finer look-alike families. Each fine shape family comes with a related family whose
  // members also look close (quarters next to halves, two dots next to one dot).
  var FINE_FAMILIES = [
    { fam: ['q1', 'q2', 'q3', 'q4'], near: ['hl', 'hr', 'ht', 'hb'] },
    { fam: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'], near: ['c1', 'c2', 'c3', 'c4'] }
  ];
  var BIG_LETTERS = [['ה', 'ח', 'ת', 'ק', 'ד'], ['ב', 'כ', 'פ', 'נ', 'ג'], ['ו', 'ז', 'ן', 'י', 'ך'],
    ['ס', 'ם', 'ט', 'מ', 'ש'], ['ד', 'ר', 'ך', 'ו', 'ן']];

  // Per level: grid, number of targets, distractor similarity.
  //  sim0: plain shapes, all different · sim1: shape family target, few look-alikes · sim2: half look-alikes
  //  sim3: look-alikes only · sim4: similar Hebrew letters · sim5: the single closest letter twin
  // At most 4 columns × 5 rows (20 tiles): on a 360px phone that keeps tiles ≥ 56px with roomy gaps
  // and the whole board on one screen. Past level 7 difficulty rises through targets and look-alikes.
  var LEVELS = [
    { cols: 4, rows: 3, t: 2, sim: 0 }, // 1
    { cols: 4, rows: 3, t: 3, sim: 0 }, // 2
    { cols: 4, rows: 3, t: 3, sim: 1 }, // 3
    { cols: 4, rows: 4, t: 3, sim: 1 }, // 4
    { cols: 4, rows: 4, t: 4, sim: 1 }, // 5
    { cols: 4, rows: 4, t: 4, sim: 2 }, // 6
    { cols: 4, rows: 5, t: 4, sim: 2 }, // 7
    { cols: 4, rows: 5, t: 5, sim: 2 }, // 8
    { cols: 4, rows: 5, t: 5, sim: 3 }, // 9
    { cols: 4, rows: 5, t: 6, sim: 3 }, // 10
    { cols: 4, rows: 5, t: 6, sim: 3 }, // 11
    { cols: 4, rows: 5, t: 6, sim: 4 }, // 12
    { cols: 4, rows: 5, t: 7, sim: 4 }, // 13
    { cols: 4, rows: 5, t: 5, sim: 5 }, // 14
    { cols: 4, rows: 5, t: 6, sim: 5 }, // 15
    { cols: 4, rows: 5, t: 7, sim: 3 }, // 16
    { cols: 4, rows: 5, t: 7, sim: 4 }, // 17
    { cols: 4, rows: 5, t: 6, sim: 5 }, // 18
    { cols: 4, rows: 5, t: 7, sim: 5 }, // 19
    { cols: 4, rows: 5, t: 8, sim: 5 }, // 20
    // 21–30: still 4 × 5. The number of targets changes from board to board (t = [min, max]), and from 22
    // there are TWO symbols to find at once (sim 6: two shapes, 7: two letters, 8: two look-alike
    // letters, 9: two look-alike shapes), with their look-alikes in between.
    { cols: 4, rows: 5, t: [6, 9], sim: 5 }, // 21
    { cols: 4, rows: 5, t: [6, 8], sim: 6 }, // 22
    { cols: 4, rows: 5, t: [7, 9], sim: 6 }, // 23
    { cols: 4, rows: 5, t: [6, 8], sim: 7 }, // 24
    { cols: 4, rows: 5, t: [7, 9], sim: 7 }, // 25
    { cols: 4, rows: 5, t: [6, 8], sim: 8 }, // 26
    { cols: 4, rows: 5, t: [7, 9], sim: 8 }, // 27
    { cols: 4, rows: 5, t: [6, 8], sim: 9 }, // 28
    { cols: 4, rows: 5, t: [7, 9], sim: 9 }, // 29
    { cols: 4, rows: 5, t: [7, 10], sim: 8 }, // 30
    // 31–50: still 4 × 5. Finer look-alikes and up to THREE symbols to find at once:
    // sim 10: three letters from three look-alike families · 11: two shapes from a fine family (quarters /
    // two dots), with the related family as extra look-alikes · 12: two letters from a family of five
    // look-alike letters · 13: three shapes from one fine family · 14: three letters from a family of five
    // · 15: three symbols from three different look-alike families (a fine shape, a shape, a letter).
    { cols: 4, rows: 5, t: [7, 10], sim: 9 },  // 31
    { cols: 4, rows: 5, t: [6, 9], sim: 10 },  // 32
    { cols: 4, rows: 5, t: [7, 10], sim: 10 }, // 33
    { cols: 4, rows: 5, t: [6, 9], sim: 11 },  // 34
    { cols: 4, rows: 5, t: [7, 10], sim: 11 }, // 35
    { cols: 4, rows: 5, t: [6, 9], sim: 12 },  // 36
    { cols: 4, rows: 5, t: [7, 10], sim: 12 }, // 37
    { cols: 4, rows: 5, t: [6, 9], sim: 13 },  // 38
    { cols: 4, rows: 5, t: [7, 10], sim: 13 }, // 39
    { cols: 4, rows: 5, t: [7, 11], sim: 13 }, // 40
    { cols: 4, rows: 5, t: [6, 9], sim: 14 },  // 41
    { cols: 4, rows: 5, t: [7, 10], sim: 14 }, // 42
    { cols: 4, rows: 5, t: [7, 11], sim: 14 }, // 43
    { cols: 4, rows: 5, t: [6, 9], sim: 15 },  // 44
    { cols: 4, rows: 5, t: [7, 10], sim: 15 }, // 45
    { cols: 4, rows: 5, t: [7, 11], sim: 15 }, // 46
    { cols: 4, rows: 5, t: [8, 11], sim: 14 }, // 47
    { cols: 4, rows: 5, t: [8, 11], sim: 15 }, // 48
    { cols: 4, rows: 5, t: [8, 12], sim: 14 }, // 49
    { cols: 4, rows: 5, t: [8, 12], sim: 15 }  // 50
  ];
  // 51–100: a fifth column (25 symbols) and more of them to find
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ cols: 5, rows: 5, t: L5 <= 75 ? [9, 13] : [10, 14], sim: 15 });

  var css = [
    '.ss-top{display:flex;align-items:center;justify-content:center;gap:1rem;}',
    // the symbol to look for: a plain thick black frame; what the player marks is blue; red is kept for mistakes only
    // (user: both were red, which was confusing)
    '.ss-target{flex:none;width:4.2rem;height:4.2rem;display:grid;place-items:center;color:var(--ink);background:var(--surface);',
    'border:4px solid var(--c-black);border-radius:var(--radius);}',
    '.ss-target .ss-svg{width:66%;}',
    '.ss-target .ss-letter{font-size:2.8rem;}',
    '.ss-targets{display:flex;gap:.5rem;flex:none;}',
    '.ss-targets.is-three{gap:.35rem;}',
    '.ss-targets.is-three .ss-target{width:3.5rem;height:3.5rem;}',
    '.ss-top:has(.is-three){gap:.6rem;}',
    '.ss-top:has(.is-three) .ss-count{white-space:pre;}',
    '.ss-targets.is-three .ss-letter{font-size:2.4rem;}',
    // a short phone (the board's .is-tighter): the three samples a little lower, so the 4 × 5 board fits (level 45–50)
    '.play-board.is-tighter .ss-targets.is-three .ss-target{width:3rem;height:3rem;}.play-board.is-tighter .ss-targets.is-three .ss-letter{font-size:2rem;}',
    '.ss-svg{display:block;width:60%;height:auto;fill:currentColor;}',
    '.ss-letter{font-family:var(--font-body);font-weight:800;line-height:1;font-size:clamp(1.5rem,7vw,2.3rem);}',
    '.ss-grid{max-width:15.5rem;}',
    '.ss-grid .g-tile{color:var(--ink);background:var(--surface);position:relative;}',
    '.ss-grid .g-tile.ss-picked{background:var(--c-blue-soft);border-color:var(--c-blue);border-width:4px;color:var(--c-blue);}',
    '.ss-grid .g-tile.is-correct{background:var(--good-soft);border-color:var(--good);border-width:3px;}',
    '.ss-grid .g-tile.is-wrong{background:var(--bad-soft);border-color:var(--bad);border-width:3px;}',
    '.ss-grid .g-tile.ss-missed{background:var(--sun-soft);border:3px dashed var(--sun);}',
    '.ss-mark{position:absolute;top:2px;inset-inline-start:4px;font-size:.85rem;font-weight:900;line-height:1;}',
    '.g-tile.is-correct .ss-mark{color:var(--good);}',
    '.g-tile.is-wrong .ss-mark{color:var(--bad);}',
    '.g-tile.ss-missed .ss-mark{color:var(--ink);}',
    '.ss-count{font-size:1.15rem;font-weight:700;margin:0;white-space:pre-line;font-variant-numeric:tabular-nums;}',
    '.ss-side{display:flex;flex-direction:column;gap:.15rem;min-width:0}',
    '.ss-side .g-hint{margin:0;font-size:1.1rem}'
  ].join('');

  function glyph(el, sym) {
    if (!SHAPES.hasOwnProperty(sym)) return el('span', { class: 'ss-letter', 'aria-hidden': 'true' }, sym);
    return el('span', {
      'aria-hidden': 'true', style: { display: 'contents' },
      html: '<svg class="ss-svg" viewBox="0 0 100 100" focusable="false">' + SHAPES[sym] + '</svg>'
    });
  }

  BrainGames.register({
    id: 'symbol-search',
    maxLevel: 100,
    name: 'חיפוש סמלים',
    skill: 'attention',
    tagline: 'מצאו את כל הסמלים הזהים',
    benefit: 'סריקה חזותית וקשב לפרטים',
    instructions: [
      'למעלה מופיע סמל אחד. בלוח שמתחת יש כמה סמלים זהים לו.',
      'מצאו וסמנו את כל הסמלים הזהים: לחצו על כל אחד מהם. לחיצה נוספת מבטלת סימון.',
      'שימו לב לסמלים שדומים אבל לא זהים, ואל תסמנו אותם.',
      'ברמות הגבוהות מחפשים שניים או שלושה סמלים בבת אחת.',
      'כשתסיימו לחצו "סיימתי". אין שעון — קחו את הזמן.'
    ],
    css: css,
    _levels: LEVELS,
    tutorial: { level: 1, free: true, steps: [
      { say: 'למעלה מופיע סמל. מוצאים בלוח את כל הסמלים שזהים לו, ולוחצים עליהם.' },
      { say: 'לחצו על כל הסמלים הזהים (המסומנים).', tap: '[data-tut="answer"]', multi: true },
      { say: 'מצאתם את כולם? לחצו "סיימתי".', tap: function (b) { return [].filter.call(b.querySelectorAll('button'), function (x) { return !x.disabled && x.textContent.trim() === 'סיימתי'; })[0]; },
        why: 'נכון! סורקים את הלוח שורה אחרי שורה, כדי לא לפספס.' }
    ] },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var cols = spec.cols, rows = spec.rows;
      var tRange = Array.isArray(spec.t) ? spec.t : [spec.t, spec.t];
      var count = Math.min(tRange[1], cols * rows - 2);

      var round = 0;
      var score = 0;
      var totalHits = 0;
      var totalTargets = 0;

      // Returns the target plus where distractors come from: `pool`, and `siblings` (look-alikes) with probability `share`.
      function makeSet() {
        var sim = spec.sim;
        var target, siblings, easy;
        if (sim >= 10) return makeFine(sim);
        if (sim >= 6) {
          // two targets: from two different families (6, 7) or from the same family (8, 9)
          var fams = sim === 6 || sim === 9 ? SHAPE_FAMILIES : LETTER_FAMILIES;
          var tg, sib;
          if (sim === 6 || sim === 7) {
            var two = ctx.shuffle(fams.slice()).slice(0, 2);
            tg = two.map(function (f) { return ctx.pick(f); });
            sib = two[0].concat(two[1]).filter(function (s) { return tg.indexOf(s) === -1; });
          } else {
            var f2 = ctx.shuffle(ctx.pick(fams).slice());
            tg = f2.slice(0, 2);
            sib = f2.slice(2);
          }
          return { target: tg[0], targets: tg, pool: sib, siblings: sib, share: 1 };
        }
        if (sim === 0) {
          target = ctx.pick(EASY);
          easy = EASY.filter(function (s) { return s !== target; });
          return { target: target, pool: easy, siblings: [], share: 0 };
        }
        if (sim <= 3) {
          var fam = ctx.pick(SHAPE_FAMILIES);
          target = ctx.pick(fam);
          siblings = fam.filter(function (s) { return s !== target; });
          return { target: target, pool: EASY, siblings: siblings, share: [0, 0.2, 0.5, 1][sim] };
        }
        var lf = sim === 4 ? ctx.pick(LETTER_FAMILIES) : ctx.shuffle(ctx.pick(LETTER_TWINS).slice());
        target = sim === 4 ? ctx.pick(lf) : lf[0];
        siblings = lf.filter(function (s) { return s !== target; });
        return { target: target, pool: siblings, siblings: siblings, share: 1 };
      }

      // Levels 31–50 (sim 10–15): two or three symbols to find, all with close look-alikes around them.
      function makeFine(sim) {
        function without(list, tg) { return list.filter(function (s) { return tg.indexOf(s) === -1; }); }
        var tg, sib;
        if (sim === 10) {
          var three = ctx.shuffle(LETTER_FAMILIES.slice()).slice(0, 3);
          tg = three.map(function (f) { return ctx.pick(f); });
          sib = without(three[0].concat(three[1], three[2]), tg);
        } else if (sim === 11 || sim === 13) {
          var ff = ctx.pick(FINE_FAMILIES);
          tg = ctx.shuffle(ff.fam.slice()).slice(0, sim === 11 ? 2 : 3);
          sib = without(ff.fam, tg).concat(ff.near);
        } else if (sim === 12 || sim === 14) {
          var big = ctx.pick(BIG_LETTERS);
          tg = ctx.shuffle(big.slice()).slice(0, sim === 12 ? 2 : 3);
          sib = without(big, tg);
        } else {
          var f1 = ctx.pick(FINE_FAMILIES), f2 = ctx.pick(SHAPE_FAMILIES), f3 = ctx.pick(LETTER_FAMILIES);
          tg = [ctx.pick(f1.fam), ctx.pick(f2), ctx.pick(f3)];
          sib = without(f1.fam.concat(f2, f3), tg);
        }
        return { target: tg[0], targets: tg, pool: sib, siblings: sib, share: 1 };
      }

      function nextRound() {
        if (round >= ROUNDS) {
          ctx.finish({
            correct: score,
            total: ROUNDS,
            note: 'לוחות מושלמים: ' + score + ' מתוך ' + ROUNDS + ' · מצאתם ' + totalHits + ' מתוך ' + totalTargets + ' סמלים'
          });
          return;
        }
        round++;
        ctx.setProgress(round, ROUNDS);
        playRound();
      }

      function playRound() {
        root.innerHTML = '';
        var n = cols * rows;
        var set = makeSet();
        var targets = set.targets || [set.target];
        count = Math.min(ctx.randInt(tRange[0], tRange[1]), cols * rows - 2);
        var cells = [];
        var i;
        for (i = 0; i < count; i++) cells.push(targets[i % targets.length]);
        var others = [];
        for (i = 0; i < n - count; i++) {
          var useSib = set.siblings.length && Math.random() < set.share;
          others.push(ctx.pick(useSib ? set.siblings : set.pool));
        }
        // Make sure at least one look-alike shows up whenever the level calls for them.
        if (set.siblings.length && set.siblings.every(function (s) { return others.indexOf(s) === -1; })) {
          others[0] = ctx.pick(set.siblings);
        }
        cells = ctx.shuffle(cells.concat(others));

        var picked = {};
        var pickedCount = 0;
        var accepting = true;

        var tiles = cells.map(function (sym, idx) {
          var r = Math.floor(idx / cols) + 1, c = (idx % cols) + 1;
          return el('button', {
            class: 'g-tile', type: 'button', 'data-tut': ctx.tutorial && targets.indexOf(sym) !== -1 ? 'answer' : null,
            'aria-label': 'שורה ' + r + ', טור ' + c,
            'aria-pressed': 'false',
            onclick: function () { onTap(idx); }
          }, glyph(el, sym));
        });
        var grid = el('div', {
          class: 'g-grid ss-grid',
          style: { '--cols': String(cols) }
        }, tiles);

        var countLine = el('p', { class: 'ss-count', 'aria-live': 'polite' }, '');
        var doneBtn = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: check }, 'סיימתי');
        var actions = el('div', { class: 'g-actions' }, doneBtn);

        ctx.setStatus(targets.length > 2 ? 'מצאו וסמנו את כל הסמלים משלושת הסוגים'
          : targets.length > 1 ? 'מצאו וסמנו את כל הסמלים משני הסוגים' : 'מצאו וסמנו את כל הסמלים הזהים');
        // The target, the running count and (early levels) the hint share one compact row above the board.
        root.appendChild(el('div', { class: 'ss-top' }, [
          el('div', { class: 'ss-targets' + (targets.length > 2 ? ' is-three' : '') }, targets.map(function (t) {
            return el('div', { class: 'ss-target', role: 'img', 'aria-label': 'סמל לחיפוש' }, glyph(el, t));
          })),
          el('div', { class: 'ss-side' }, [
            level <= 5 ? el('p', { class: 'g-hint' }, 'יש ' + count + ' כאלה בלוח') : null,
            countLine
          ])
        ]));
        root.appendChild(grid);
        root.appendChild(actions);
        updateCount();

        function updateCount() {
          countLine.textContent = 'סימנתם ' + pickedCount;
        }

        function onTap(idx) {
          if (!accepting) return;
          ctx.sound('tap');
          if (picked[idx]) {
            delete picked[idx];
            pickedCount--;
            tiles[idx].classList.remove('ss-picked');
            tiles[idx].setAttribute('aria-pressed', 'false');
          } else {
            picked[idx] = true;
            pickedCount++;
            tiles[idx].classList.add('ss-picked');
            tiles[idx].setAttribute('aria-pressed', 'true');
          }
          updateCount();
        }

        function mark(t, cls, sign) {
          t.classList.add(cls);
          t.appendChild(el('span', { class: 'ss-mark', 'aria-hidden': 'true' }, sign));
        }

        function check() {
          if (!accepting) return;
          accepting = false;
          actions.hidden = true;
          var hits = 0, wrong = 0, missed = 0;
          tiles.forEach(function (t, idx) {
            t.disabled = true;
            t.classList.remove('ss-picked');
            var isTarget = targets.indexOf(cells[idx]) !== -1;
            if (picked[idx] && isTarget) { mark(t, 'is-correct', '✓'); hits++; }
            else if (picked[idx]) { mark(t, 'is-wrong', '✗'); wrong++; }
            else if (isTarget) { mark(t, 'ss-missed', '●'); missed++; }
          });
          totalHits += hits;
          totalTargets += count;
          var ok = hits === count && wrong === 0;
          if (ok) score++;

          var parts = ['מצאתם ' + hits + ' מתוך ' + count];
          if (missed) parts.push('● פספסתם ' + missed);
          if (wrong) parts.push('✗ שגויות: ' + wrong);
          // three symbols leave a narrow column beside them: a short two-line summary (the marks match the tiles)
          countLine.textContent = targets.length > 2
            ? hits + ' מתוך ' + count + (missed || wrong ? String.fromCharCode(10) + '‏' + [missed ? '● ' + missed : '', wrong ? '✗ ' + wrong : ''].join('  ').trim() : '')
            : parts.join(String.fromCharCode(10));
          ctx.setStatus(ok ? 'מצוין! מצאתם את כולם' : 'הנה התוצאה');
          ctx.feedback(ok, ok ? undefined : parts.join(' · ')).then(function () {
            if (ok) return ctx.wait(ctx.SOLVED_MS).then(nextRound);
            var nextBtn = el('button', {
              class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { nextBtn.disabled = true; nextRound(); }
            }, round >= ROUNDS ? 'לסיכום' : 'ללוח הבא');
            root.appendChild(el('div', { class: 'g-actions' }, nextBtn));
          });
        }
      }

      nextRound();
    }
  });
})();
