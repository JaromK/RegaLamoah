/* מה גדול יותר? — compare two arithmetic expressions (logic). Untimed. */
(function () {
  'use strict';

  var TRIALS = 12;
  var EQUAL_RATE = 0.15;
  var TIMES = '✕';   // ✕
  var MINUS = '−';   // −
  var DIV = '÷';     // ÷
  var SP = ' ';      // thin space keeps long expressions on one line

  // Per level (1–50): which expression kinds may appear, the value range and how
  // close the two sides are (maxDiff). Each step adds a little size or a new kind.
  var LEVELS = [
    { kinds: ['num'], min: 2, max: 20, diff: 6, noEqual: true },               // 1
    { kinds: ['num', 'add'], min: 3, max: 12, diff: 4 },                       // 2
    { kinds: ['add'], min: 4, max: 15, diff: 4 },                              // 3
    { kinds: ['num', 'add', 'sub'], min: 3, max: 15, diff: 3 },                // 4
    { kinds: ['add', 'sub'], min: 4, max: 20, diff: 3 },                       // 5
    { kinds: ['add', 'sub'], min: 8, max: 30, diff: 3 },                       // 6
    { kinds: ['add', 'sub'], min: 10, max: 40, diff: 2 },                      // 7
    { kinds: ['num', 'mul'], min: 4, max: 25, diff: 3, mulMax: 5 },            // 8
    { kinds: ['add', 'mul'], min: 6, max: 30, diff: 3, mulMax: 6 },            // 9
    { kinds: ['add', 'sub', 'mul'], min: 6, max: 36, diff: 3, mulMax: 6 },     // 10
    { kinds: ['sub', 'mul'], min: 10, max: 50, diff: 2, mulMax: 8 },           // 11
    { kinds: ['add', 'sub', 'mul'], min: 12, max: 64, diff: 2, mulMax: 9 },    // 12
    { kinds: ['mul', 'mulAdd'], min: 8, max: 40, diff: 3, mulMax: 6, cMax: 6 },          // 13
    { kinds: ['sub', 'mul', 'mulAdd'], min: 10, max: 50, diff: 2, mulMax: 7, cMax: 8 },  // 14
    { kinds: ['add', 'mulAdd', 'mulSub'], min: 10, max: 60, diff: 2, mulMax: 8, cMax: 9 },              // 15
    { kinds: ['mul', 'mulAdd', 'mulSub', 'addSub'], min: 12, max: 70, diff: 2, mulMax: 9, cMax: 10 },   // 16
    { kinds: ['mulAdd', 'mulSub', 'div'], min: 4, max: 60, diff: 2, mulMax: 9, cMax: 10 },              // 17
    { kinds: ['mulAdd', 'mulSub', 'addSub', 'div'], min: 6, max: 70, diff: 2, mulMax: 9, cMax: 12 },    // 18
    { kinds: ['mulAdd', 'mulSub', 'mulMul', 'div'], min: 8, max: 80, diff: 1, mulMax: 9, cMax: 15 },    // 19
    { kinds: ['mulAdd', 'mulSub', 'mulMul', 'addSub', 'div'], min: 10, max: 90, diff: 1, mulMax: 9, cMax: 20 }, // 20
    { kinds: ['mulAdd', 'mulSub', 'mulMul', 'addSub', 'div'], min: 15, max: 100, diff: 1, mulMax: 9, cMax: 25 }, // 21
    { kinds: ['mulAdd', 'mulSub', 'mulPlus', 'div'], min: 20, max: 100, diff: 1, mulMax: 9, cMax: 25 },          // 22
    { kinds: ['mulAdd', 'mulSub', 'mulMul', 'mulPlus'], min: 20, max: 110, diff: 1, mulMax: 10, cMax: 30 },      // 23
    { kinds: ['bigAdd', 'bigSub', 'mulAdd', 'mulPlus'], min: 40, max: 150, diff: 1, mulMax: 10, cMax: 30 },      // 24
    { kinds: ['bigAdd', 'bigSub', 'mulMul', 'mulPlus', 'div'], min: 30, max: 150, diff: 1, mulMax: 11, cMax: 35 }, // 25
    { kinds: ['mulAdd', 'mulSub', 'mulMul', 'mulPlus', 'bigSub'], min: 40, max: 160, diff: 1, mulMax: 12, cMax: 40 }, // 26
    { kinds: ['div2', 'mulPlus', 'mulMul', 'bigAdd'], min: 12, max: 140, diff: 1, mulMax: 12, cMax: 40 },        // 27
    { kinds: ['div2', 'mulAdd', 'mulSub', 'mulMul', 'mulPlus', 'bigSub'], min: 15, max: 160, diff: 1, mulMax: 12, cMax: 40 }, // 28
    { kinds: ['div2', 'mulAdd', 'mulMul', 'mulPlus', 'bigAdd', 'bigSub'], min: 20, max: 180, diff: 1, mulMax: 12, cMax: 45 }, // 29
    { kinds: ['div2', 'mulAdd', 'mulSub', 'mulMul', 'mulPlus', 'bigAdd', 'bigSub'], min: 20, max: 200, diff: 1, mulMax: 12, cMax: 50 }, // 30
    // 31–40: the order of operations matters (7 + 3 ✕ 4 is 19, not 40), brackets, two-digit times one digit,
    // and more pairs of the same kind (same: chance both boards use the same kind of exercise)
    { kinds: ['addMul', 'mulAdd', 'mulSub', 'mulMul', 'mulPlus', 'bigSub'], min: 20, max: 200, diff: 1, mulMax: 12, cMax: 50 },          // 31
    { kinds: ['addMul', 'subMul', 'mulAdd', 'mulPlus', 'bigAdd', 'div2'], min: 20, max: 200, diff: 1, mulMax: 12, cMax: 60 },            // 32
    { kinds: ['addMul', 'subMul', 'twoMul', 'mulMul', 'mulPlus', 'bigSub'], min: 30, max: 200, diff: 1, mulMax: 12, cMax: 60 },          // 33
    { kinds: ['addMul', 'subMul', 'twoMul', 'paren', 'mulPlus', 'div2'], min: 30, max: 200, diff: 1, mulMax: 12, cMax: 60, same: 0.2 }, // 34
    { kinds: ['addMul', 'subMul', 'twoMul', 'paren', 'mulMul', 'mulPlus'], min: 30, max: 220, diff: 1, mulMax: 12, cMax: 70, same: 0.3 }, // 35
    { kinds: ['addMul', 'subMul', 'paren', 'mul3', 'twoMul', 'mulPlus'], min: 30, max: 220, diff: 1, mulMax: 12, cMax: 70, same: 0.35 }, // 36
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'mul3', 'twoMul'], min: 30, max: 240, diff: 1, mulMax: 12, cMax: 80, same: 0.4 }, // 37
    { kinds: ['subMul', 'paren', 'parenSub', 'mul3', 'divAdd', 'twoMul'], min: 20, max: 240, diff: 1, mulMax: 12, cMax: 80, same: 0.45 }, // 38
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'divAdd', 'mulPlus'], min: 20, max: 250, diff: 1, mulMax: 12, cMax: 90, same: 0.5 }, // 39
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'mul3', 'divAdd', 'twoMul'], min: 20, max: 250, diff: 1, mulMax: 12, cMax: 90, same: 0.55 }, // 40
    // 41–50: more "equal" pairs, and more and more pairs where working left to right without the
    // order of operations (or ignoring the brackets) gives the wrong board (trap)
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'mul3', 'divAdd', 'twoMul'], min: 20, max: 260, diff: 1, mulMax: 12, cMax: 90, same: 0.55, eqRate: 0.2, trap: 0.3 }, // 41
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'mul3', 'divAdd', 'twoMul'], min: 20, max: 260, diff: 1, mulMax: 12, cMax: 90, same: 0.6, eqRate: 0.2, trap: 0.4 },  // 42
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'divAdd', 'mulPlus'], min: 20, max: 270, diff: 1, mulMax: 12, cMax: 100, same: 0.6, eqRate: 0.2, trap: 0.5 },       // 43
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'mul3', 'divAdd'], min: 20, max: 280, diff: 1, mulMax: 12, cMax: 100, same: 0.65, eqRate: 0.25, trap: 0.55 },      // 44
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'mul3', 'divAdd'], min: 20, max: 280, diff: 1, mulMax: 12, cMax: 100, same: 0.7, eqRate: 0.25, trap: 0.6 },       // 45
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'divAdd', 'twoMul'], min: 20, max: 290, diff: 1, mulMax: 12, cMax: 110, same: 0.7, eqRate: 0.25, trap: 0.65 },     // 46
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'divAdd'], min: 20, max: 290, diff: 1, mulMax: 12, cMax: 110, same: 0.75, eqRate: 0.25, trap: 0.7 },               // 47
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'divAdd'], min: 20, max: 300, diff: 1, mulMax: 12, cMax: 120, same: 0.8, eqRate: 0.25, trap: 0.75 },               // 48
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'divAdd'], min: 20, max: 300, diff: 1, mulMax: 12, cMax: 120, same: 0.85, eqRate: 0.25, trap: 0.8 },               // 49
    { kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'divAdd'], min: 20, max: 300, diff: 1, mulMax: 12, cMax: 120, same: 0.9, eqRate: 0.25, trap: 0.9 }                 // 50
  ];
  // 51–100: the same hard kinds and two products, with bigger numbers (up to 1000) and multiplications up to 20 ×
  for (var L5 = 51; L5 <= 100; L5++) {
    LEVELS.push({ kinds: ['addMul', 'subMul', 'paren', 'parenSub', 'divAdd', 'mulMul', 'mulPlus'], min: 40, max: 300 + (L5 - 50) * 14, diff: 1,
      mulMax: 12 + Math.floor((L5 - 50) / 6), cMax: 120 + (L5 - 50) * 6, same: 0.9, eqRate: 0.25, trap: 0.9 });
  }

  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pk(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function j() { return Array.prototype.slice.call(arguments).join(SP); }

  // Try to build an expression of `kind` whose value is exactly v. Returns {text, value} or null.
  function build(kind, v, spec, rng) {
    var mm = spec.mulMax || 9, cm = spec.cMax || 10, a, b, c, opts, i, p;
    switch (kind) {
      case 'num':
        return { text: String(v), value: v };
      case 'add':
        if (v < 2) return null;
        a = ri(rng, 1, v - 1);
        return { text: j(a, '+', v - a), value: v };
      case 'sub':
        b = ri(rng, 1, Math.max(2, Math.min(20, Math.round(v * 0.8) + 2)));
        return { text: j(v + b, MINUS, b), value: v };
      case 'mul':
        opts = [];
        for (a = 2; a <= mm; a++) if (v % a === 0 && v / a >= 2 && v / a <= mm) opts.push(a);
        if (!opts.length) return null;
        a = pk(rng, opts);
        return { text: j(a, TIMES, v / a), value: v };
      case 'mulAdd':
      case 'mulSub':
        for (i = 0; i < 30; i++) {
          a = ri(rng, 2, mm); b = ri(rng, 2, mm); p = a * b;
          c = kind === 'mulAdd' ? v - p : p - v;
          if (c >= 1 && c <= cm) {
            return { text: j(a, TIMES, b, kind === 'mulAdd' ? '+' : MINUS, c), value: v };
          }
        }
        return null;
      case 'addSub':
        c = ri(rng, 2, cm);
        if (v + c < 3) return null;
        a = ri(rng, 1, v + c - 1);
        return { text: j(a, '+', v + c - a, MINUS, c), value: v };
      case 'mulMul': // a × b − c × d  (two products)
        for (i = 0; i < 40; i++) {
          a = ri(rng, 2, mm); b = ri(rng, 2, mm);
          c = ri(rng, 2, 5); var d = ri(rng, 2, 5);
          if (a * b - c * d === v) return { text: j(a, TIMES, b, MINUS, c, TIMES, d), value: v };
        }
        return null;
      case 'div':
        b = ri(rng, 2, Math.min(mm, 9));
        if (v > 12) return null;
        return { text: j(v * b, DIV, b), value: v };
      case 'mulPlus': // a × b + c × d  (two products added)
        for (i = 0; i < 60; i++) {
          a = ri(rng, 2, mm); b = ri(rng, 2, mm);
          c = ri(rng, 2, 9); var e = v - a * b;   // the second product is c × (e ÷ c)
          if (e < 0) continue;
          if (e % c === 0 && e / c >= 2 && e / c <= 9) return { text: j(a, TIMES, b, '+', c, TIMES, e / c), value: v };
        }
        return null;
      case 'bigAdd': // two two-digit (or larger) numbers
        if (v < 25) return null;
        a = ri(rng, 11, v - 11);
        return { text: j(a, '+', v - a), value: v };
      case 'bigSub':
        b = ri(rng, 11, 99);
        return { text: j(v + b, MINUS, b), value: v };
      case 'div2': // two-digit result, e.g. 96 ÷ 4
        if (v < 11 || v > 30) return null;
        b = ri(rng, 3, 9);
        return { text: j(v * b, DIV, b), value: v };
      // levels 31+: 'naive' is what you get working left to right / ignoring the brackets (a common slip)
      case 'addMul': // c + a × b  (the multiplication comes first)
        for (i = 0; i < 40; i++) {
          a = ri(rng, 2, mm); b = ri(rng, 2, mm); c = v - a * b;
          if (c >= 2 && c <= cm) return { text: j(c, '+', a, TIMES, b), value: v, naive: (c + a) * b };
        }
        return null;
      case 'subMul': // c − a × b
        for (i = 0; i < 40; i++) {
          a = ri(rng, 2, mm); b = ri(rng, 2, mm); c = v + a * b;
          if (c > a + 1 && c <= 300) return { text: j(c, MINUS, a, TIMES, b), value: v, naive: (c - a) * b };
        }
        return null;
      case 'paren': // (a + b) × c
      case 'parenSub': // (a − b) × c
        opts = [];
        for (c = 2; c <= 9; c++) if (v % c === 0 && v / c >= 3 && v / c <= 40) opts.push(c);
        if (!opts.length) return null;
        c = pk(rng, opts); p = v / c;
        if (kind === 'paren') { a = ri(rng, 1, p - 1); return { text: j('(' + a, '+', (p - a) + ')', TIMES, c), value: v, naive: a + (p - a) * c }; }
        b = ri(rng, 2, Math.min(30, Math.max(2, p))); a = p + b;
        return { text: j('(' + a, MINUS, b + ')', TIMES, c), value: v, naive: a - b * c };
      case 'mul3': // a × b × c
        opts = [];
        for (a = 2; a <= 6; a++) for (b = 2; b <= 9; b++) if (v % (a * b) === 0 && v / (a * b) >= 2 && v / (a * b) <= 9) opts.push([a, b]);
        if (!opts.length) return null;
        p = pk(rng, opts);
        return { text: j(p[0], TIMES, p[1], TIMES, v / (p[0] * p[1])), value: v };
      case 'twoMul': // 23 × 4
        opts = [];
        for (b = 3; b <= 9; b++) if (v % b === 0 && v / b >= 13 && v / b <= 49 && (v / b) % 10 !== 0) opts.push(b);
        if (!opts.length) return null;
        b = pk(rng, opts);
        return { text: j(v / b, TIMES, b), value: v };
      case 'divAdd': // c + a ÷ b  (the division comes first)
        for (i = 0; i < 40; i++) {
          b = ri(rng, 2, 9); a = b * ri(rng, 2, 12); c = v - a / b;
          if (c >= 2 && c <= cm) return { text: j(c, '+', a, DIV, b), value: v, naive: (c + a) / b };
        }
        return null;
    }
    return null;
  }

  function makeTrial(level, rng, wantEqual) {
    var spec = LEVELS[level - 1];
    var wantTrap = !wantEqual && spec.trap && rng() < spec.trap;
    for (var tries = 0; tries < 400; tries++) {
      var kL = pk(rng, spec.kinds), kR = spec.same && rng() < spec.same ? kL : pk(rng, spec.kinds);
      var vL = ri(rng, spec.min, spec.max);
      var eq = wantEqual && !spec.noEqual;
      var vR = eq ? vL : vL + (rng() < 0.5 ? -1 : 1) * ri(rng, 1, spec.diff);
      if (vR < 1 || vR > spec.max + spec.diff) continue;
      var L = build(kL, vL, spec, rng), R = build(kR, vR, spec, rng);
      if (!L || !R || L.text === R.text) continue;
      if (eq && kL === 'num' && kR === 'num') continue;
      if (wantTrap && tries < 350) {
        // a trap pair: the slip (left to right, or ignoring the brackets) points to the other board
        var nL = L.naive === undefined ? L.value : L.naive, nR = R.naive === undefined ? R.value : R.naive;
        if ((nL > nR) === (L.value > R.value) || nL === nR) continue;
      }
      if (rng() < 0.5) { var t = L; L = R; R = t; }
      return { a: L, b: R, answer: L.value > R.value ? 'a' : (L.value < R.value ? 'b' : 'eq') };
    }
    return { a: { text: '7', value: 7 }, b: { text: j(3, '+', 2), value: 5 }, answer: 'a' };
  }

  var css = [
    '.bgs-wrap{width:100%;max-width:30rem;display:flex;flex-direction:column;align-items:center;gap:.9rem;}',
    '.bgs-row{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:.7rem;}',
    '.bgs-board{min-height:7.5rem;padding:.8rem .3rem;border-radius:var(--radius);border:3px solid var(--line);',
    'background:var(--surface-2);color:var(--ink);cursor:pointer;display:flex;flex-direction:column;',
    'align-items:center;justify-content:center;gap:.35rem;font-family:var(--font-display);',
    'transition:background-color .2s,border-color .2s;}',
    '.bgs-board:hover:not(:disabled){border-color:var(--logic);background:var(--logic-soft);}',
    '.bgs-board:disabled{cursor:default;}',
    '.bgs-expr{direction:ltr;unicode-bidi:isolate;white-space:nowrap;font-weight:900;line-height:1.15;',
    'font-variant-numeric:tabular-nums;font-size:2.4rem;}',
    '.bgs-expr.bgs-m{font-size:1.75rem;}',
    '.bgs-expr.bgs-s{font-size:1.4rem;}',
    '.bgs-expr.bgs-xs{font-size:1.15rem;}',
    '.bgs-val{direction:ltr;unicode-bidi:isolate;font-size:1.25rem;font-weight:800;color:var(--ink-soft);min-height:1.5rem;}',
    '.bgs-board.is-correct{border-color:var(--good);background:var(--good-soft);}',
    '.bgs-board.is-correct .bgs-val{color:var(--good);}',
    '.bgs-board.is-wrong{border-color:var(--bad);background:var(--bad-soft);}',
    '.bgs-row.bgs-stack{grid-template-columns:1fr;gap:.6rem;}',
    '.bgs-stack .bgs-board{min-height:4.6rem;flex-direction:row;gap:.8rem;direction:ltr;}',
    '.bgs-stack .bgs-expr,.bgs-stack .bgs-expr.bgs-s,.bgs-stack .bgs-expr.bgs-xs{font-size:1.9rem;}',
    '.bgs-stack .bgs-val:empty{display:none;}',
    '.bgs-eq{min-width:9rem;}',
    '.bgs-explain{font-size:1.2rem;font-weight:700;text-align:center;min-height:1.6rem;}'
  ].join('');

  function sizeClass(text) {
    var n = text.length;
    if (n <= 4) return '';
    if (n <= 7) return ' bgs-m';
    if (n <= 11) return ' bgs-s';
    return ' bgs-xs';
  }

  BrainGames.register({
    id: 'bigger-sum',
    maxLevel: 100,
    name: 'מה גדול יותר?',
    skill: 'math',
    tagline: 'השוו בין שני תרגילים ובחרו את הגדול',
    benefit: 'חשבון בראש, השוואה והחלטה',
    instructions: [
      'יופיעו שני לוחות, ובכל אחד מספר או תרגיל.',
      'חשבו בראש כמה יוצא בכל לוח.',
      'לחצו על הלוח שהתוצאה שלו גדולה יותר.',
      'ברמות הגבוהות שימו לב לסדר הפעולות: כפל וחילוק לפני חיבור וחיסור, ומה שבסוגריים קודם.',
      'אם התוצאות שוות, לחצו "שווים". אין מגבלת זמן.'
    ],
    css: css,
    _makeTrial: makeTrial,
    _levels: LEVELS.length, _model: { makeTrial: makeTrial },
    tutorial: BrainGames.answerTutorial('משווים את שני הצדדים: מה גדול יותר? ואם הם שווים, לוחצים "שווים". ברמות הבאות יש בצדדים תרגילים, ואז מחשבים כל צד לפני שמשווים.',
      'מה גדול יותר? המסומן: לחצו עליו.', // the round puts its own reasoning on the answer
      'נכון!'),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var rng = Math.random;
      // Exactly ~15% equal trials, spread randomly through the session.
      var equalCount = LEVELS[level - 1].noEqual ? 0 : Math.round(TRIALS * (LEVELS[level - 1].eqRate || EQUAL_RATE));
      var plan = [];
      for (var i = 0; i < TRIALS; i++) plan.push(i < equalCount);
      plan = ctx.shuffle(plan);

      var round = 0, score = 0;

      function nextRound() {
        if (round >= TRIALS) {
          ctx.finish({
            correct: score, total: TRIALS,
            note: 'השוויתם נכון ' + score + ' מתוך ' + TRIALS + ' זוגות של תרגילים'
          });
          return;
        }
        round++;
        ctx.setProgress(round, TRIALS);
        playRound(ctx.noRepeat(function () { return makeTrial(level, rng, plan[round - 1]); })); // not a question asked lately
      }

      function playRound(t) {
        root.innerHTML = '';
        ctx.setStatus('מה גדול יותר?');
        var answered = false;

        function board(side, e) {
          var val = el('div', { class: 'bgs-val' }, '');
          var b = el('button', {
            class: 'bgs-board', type: 'button',
            'aria-label': 'תרגיל ' + e.text.replace(/ /g, ' '),
            onclick: function () { choose(side); }
          }, [el('div', { class: 'bgs-expr' + sizeClass(e.text) }, e.text), val]);
          b._val = val;
          return b;
        }
        // Long two-step expressions get full-width boards (one above the other) so the digits stay big.
        var stack = Math.max(t.a.text.length, t.b.text.length) > 9;
        var A = board('a', t.a), B = board('b', t.b);
        var eqBtn = el('button', {
          class: 'g-choice bgs-eq', type: 'button', onclick: function () { choose('eq'); }
        }, 'שווים');
        if (ctx.tutorial) {
          var tutA = t.answer === 'a' ? A : t.answer === 'b' ? B : eqBtn;
          tutA.setAttribute('data-tut', 'answer');
          // "לימוד הכללים": plain numbers are just compared; an exercise is worked out first
          var plain = function (e) { return /^\d+$/.test(e.text); };
          var L1 = function (x) { return '⁦' + x + '⁩'; };
          var big = t.a.value >= t.b.value ? t.a : t.b, small = big === t.a ? t.b : t.a;
          var say = plain(t.a) && plain(t.b)
            ? 'משווים שני מספרים: ' + t.a.text + ' ו־' + t.b.text + '. ' + big.text + ' גדול מ־' + small.text + ', לכן לוחצים עליו.'
            : 'מחשבים כל צד: ' + [t.a, t.b].map(function (e) { return plain(e) ? e.text : L1(e.text + ' = ' + e.value); }).join(', ') + '. ' +
              (t.answer === 'eq' ? 'יוצא אותו דבר, לכן "שווים".' : big.value + ' גדול מ־' + small.value + ', לכן הצד של ' + L1(big.text) + '.');
          tutA.setAttribute('data-tut-say', say);
          tutA.setAttribute('data-tut-why', t.answer === 'eq' ? 'נכון! שני הצדדים יוצאים אותו דבר.' : 'נכון! ' + big.value + ' גדול מ־' + small.value + '.');
        }
        var explain = el('p', { class: 'bgs-explain', 'aria-live': 'polite' }, '');
        var actions = el('div', { class: 'g-actions' });

        root.appendChild(el('div', { class: 'bgs-wrap' }, [
          el('div', { class: 'bgs-row' + (stack ? ' bgs-stack' : '') }, [A, B]), eqBtn, explain, actions
        ]));

        function choose(side) {
          if (answered) return;
          answered = true;
          ctx.sound('tap');
          A.disabled = B.disabled = eqBtn.disabled = true;
          var ok = side === t.answer;
          if (ok) score++;
          A._val.textContent = '= ' + t.a.value;
          B._val.textContent = '= ' + t.b.value;
          var mark = { a: A, b: B, eq: eqBtn };
          mark[t.answer].classList.add('is-correct');
          if (t.answer === 'eq') { A.classList.add('is-correct'); B.classList.add('is-correct'); }
          if (!ok) mark[side].classList.add('is-wrong');

          var big = t.answer === 'a' ? t.a : t.b, small = t.answer === 'a' ? t.b : t.a;
          var msg = t.answer === 'eq'
            ? 'שתי התוצאות שוות: ' + t.a.value
            : big.value + ' גדול מ־' + small.value;
          explain.textContent = msg;
          ctx.setStatus(ok ? 'נכון!' : 'הנה החישוב');

          ctx.feedback(ok, ok ? undefined : msg).then(function () {
            if (ok) return ctx.wait(700).then(nextRound);
            // After a mistake the player decides when to move on.
            var next = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: nextRound }, 'הבנתי, ממשיכים'); // the same words as every game after a mistake
            actions.appendChild(next);
            try { next.focus(); } catch (e) {}
          });
        }
      }

      nextRound();
    }
  });
})();
