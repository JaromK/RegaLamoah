/* בדקו את הקבלה — a supermarket receipt with one mistake: a line that does not add up (2 × 4.90 is not 10.80), a
   total that is not the sum of the lines, an item charged twice or more times than it is in the cart, a deal that was
   not given. Tap the wrong line. From level 41 a receipt may also be right. Everyday arithmetic and care. Untimed. */
(function () {
  'use strict';

  /* name, picture, price (a whole one; the level adds agorot), sold by weight */
  var ITEMS = [
    ['חלב', '🥛', 6], ['לחם', '🍞', 8], ['ביצים', '🥚', 12], ['גבינה צהובה', '🧀', 14], ['יוגורט', '🥣', 4],
    ['עגבניות', '🍅', 7, 1], ['מלפפונים', '🥒', 6, 1], ['תפוחים', '🍎', 9, 1], ['בננות', '🍌', 8, 1], ['תפוחי אדמה', '🥔', 5, 1],
    ['גזר', '🥕', 4, 1], ['קפה', '☕', 22], ['אורז', '🍚', 10], ['פסטה', '🍝', 6], ['שמן זית', '🫒', 29],
    ['סוכר', '🧂', 5], ['עוף', '🍗', 30, 1], ['טונה', '🐟', 7], ['שוקולד', '🍫', 6], ['עוגיות', '🍪', 11],
    ['מיץ', '🧃', 9], ['מים', '💧', 14], ['חומוס', '🥙', 7], ['תה', '🍵', 12], ['דבש', '🍯', 25], ['במבה', '🥜', 4]
  ];

  /* Level 1–50: lines on the receipt, most of one item, cents = agorot in the prices (0 none, 1 = .50, 2 = .90 and so on),
     the kinds of mistake, cart = the cart is shown, ok = some receipts have no mistake */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    /* 51–100: any agorot, up to 5 of an item, and the mistakes are small (10 or 50 agorot, a shekel, two digits
       swapped); from 76 also deals of "3 ב-X" */
    if (L > 50) return { L: L, lines: 5, maxQ: 5, cents: 3, cart: true, weight: true, promo: true, ok: true, subtle: true, deal3: L > 75,
      kinds: ['line', 'line', 'total', 'twice', 'qty', 'promo', 'none'], rounds: 4 };
    if (L <= 8) return { L: L, lines: 3, maxQ: 2, cents: 0, kinds: ['line', 'total'], rounds: 5 };
    if (L <= 16) return { L: L, lines: 4, maxQ: 3, cents: 1, kinds: ['line', 'line', 'total'], rounds: 5 };
    if (L <= 24) return { L: L, lines: 5, maxQ: 4, cents: 2, kinds: ['line', 'line', 'total'], rounds: 5 };
    if (L <= 32) return { L: L, lines: 5, maxQ: 4, cents: 2, cart: true, kinds: ['line', 'total', 'twice', 'qty'], rounds: 4 };
    if (L <= 40) return { L: L, lines: 5, maxQ: 4, cents: 2, cart: true, weight: true, promo: true, kinds: ['line', 'total', 'twice', 'qty', 'promo'], rounds: 4 };
    return { L: L, lines: 5, maxQ: 4, cents: 2, cart: true, weight: true, promo: true, ok: true, kinds: ['line', 'total', 'twice', 'qty', 'promo', 'none'], rounds: 4 };
  }

  function money(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function r2(x) { return Math.round(x * 100) / 100; }

  /* One receipt: lines [{ name, pic, q, kg, price, deal, total, shown }], the cart, the total shown, and where the mistake is */
  function makeReceipt(sp, rnd) {
    var kind = rnd.pick(sp.kinds);
    var pool = rnd.shuffle(ITEMS.slice()).filter(function (it) { return sp.weight || !it[3]; });
    var lines = [];
    var count = kind === 'twice' ? sp.lines - 1 : sp.lines; // the line charged twice makes one more
    for (var k = 0; k < count && k < pool.length; k++) {
      var it = pool[k], price = it[2];
      if (sp.cents === 1) price += rnd.pick([0, 0.5]);
      if (sp.cents === 2) price = rnd.pick([price - 0.1, price + 0.5, price - 0.1, price]);
      if (sp.cents >= 3) price = Math.max(0.9, price + rnd.pick([-0.1, 0.35, 0.45, -0.15, 0.9, 0.25]));
      var line = { name: it[0], pic: it[1], price: r2(price), kg: !!it[3] };
      line.q = line.kg ? rnd.pick([0.5, 1, 1.5, 2, 2.5]) : rnd.randInt(1, sp.maxQ);
      lines.push(line);
    }
    // a deal "2 ב-X" on one item (bought 2 or 3 of it)
    var dealLine = null;
    if (sp.promo && (kind === 'promo' || rnd.randInt(0, 2) === 0)) {
      dealLine = lines.filter(function (l) { return !l.kg; })[0];
      if (dealLine) {
        dealLine.per = sp.deal3 && rnd.randInt(0, 1) ? 3 : 2; // "2 ב-X" or (76+) "3 ב-X"
        dealLine.q = dealLine.per === 3 ? rnd.pick([3, 4, 5]) : rnd.pick([2, 3]);
        dealLine.deal = Math.max(1, Math.round(dealLine.price * dealLine.per * 0.8));
      }
    }
    if (kind === 'promo' && !dealLine) kind = 'line';
    function right(l) { var k = l.per || 2; return l.deal ? r2(Math.floor(l.q / k) * l.deal + (l.q % k) * l.price) : r2(l.q * l.price); }
    lines.forEach(function (l) { l.total = right(l); l.shown = l.total; });
    var cart = lines.map(function (l) { return { name: l.name, pic: l.pic, q: l.q, kg: l.kg }; });
    var bad = null, why = '';

    function wrongNumber(x) {
      var opts = sp.subtle ? [x + 0.1, x - 0.1, x + 0.5, x - 0.5, x + 1, x - 1] : [x + 1, x + 2, x + 10, x - 1, x + 0.9, x + 0.1];
      var s = money(x), sw = s.length >= 4 ? s.slice(0, s.length - 4) + s[s.length - 3] + s[s.length - 4] + s.slice(s.length - 2) : s; // 9.80 → 8.90 (digit swap)
      if (sw !== s && Number(sw) > 0) opts.push(Number(sw.replace(/^0+(?=\d)/, '')));
      opts = opts.filter(function (v) { return v > 0 && Math.abs(v - x) > 0.001; });
      return r2(rnd.pick(opts));
    }

    if (kind === 'line') {
      var l = rnd.pick(lines.filter(function (x) { return !x.deal; }));
      l.shown = wrongNumber(l.total);
      bad = lines.indexOf(l);
      why = l.name + ': ' + qtyText(l) + ' × ' + money(l.price) + ' = ' + money(l.total) + ', ולא ' + money(l.shown);
    } else if (kind === 'promo') {
      dealLine.shown = r2(dealLine.q * dealLine.price); // the deal was not given
      bad = lines.indexOf(dealLine);
      why = 'במבצע ' + (dealLine.per || 2) + ' ב-' + dealLine.deal + ', ' + dealLine.q + ' ' + dealLine.name + ' עולים ' + money(dealLine.total) + ', ולא ' + money(dealLine.shown);
    } else if (kind === 'twice') {
      var l2 = rnd.pick(lines.filter(function (x) { return !x.deal; }));
      var copy = JSON.parse(JSON.stringify(l2));
      var at = lines.indexOf(l2) + 1 + rnd.randInt(0, lines.length - lines.indexOf(l2) - 1);
      lines.splice(at, 0, copy);
      bad = at;
      why = l2.name + ' מופיע בקבלה פעמיים, אבל בעגלה הוא רק פעם אחת';
    } else if (kind === 'qty') {
      var l3 = rnd.pick(lines.filter(function (x) { return !x.deal; }));
      var c3 = cart[lines.indexOf(l3)];
      l3.q = l3.kg ? r2(l3.q + 0.5) : l3.q + 1;
      l3.total = right(l3); l3.shown = l3.total;
      bad = lines.indexOf(l3);
      why = 'בעגלה יש ' + qtyText(c3) + ' ' + l3.name + ', אבל בקבלה חייבו ' + qtyText(l3);
    }
    var sum = r2(lines.reduce(function (a, l) { return a + l.shown; }, 0));
    var total = sum;
    if (kind === 'total') {
      total = wrongNumber(sum);
      bad = 'total';
      why = 'סכום השורות הוא ' + money(sum) + ', ולא ' + money(total);
    }
    if (kind === 'none') { bad = 'none'; why = 'כל השורות נכונות, וגם הסכום: ' + money(sum); }
    return { lines: lines, cart: cart, total: total, sum: sum, bad: bad, kind: kind, why: why };
  }
  function qtyText(l) { return l.kg ? String(l.q).replace(/\.0$/, '') + ' ק״ג' : String(l.q); }
  // why a line that was tapped is right
  function rightText(l) {
    return l.name + ': ' + qtyText(l) + ' × ' + money(l.price) + (l.deal ? ' במבצע ' + (l.per || 2) + ' ב-' + l.deal : '') + ' = ' + money(l.total) + '. השורה נכונה';
  }

  var css = [
    '.rk-cart{width:100%;max-width:26rem;display:flex;flex-wrap:wrap;gap:.3rem .5rem;align-items:center;justify-content:center;margin:0;',
    'padding:.35rem .6rem;border-radius:var(--radius-sm);background:var(--c-green-soft);font-weight:800;font-size:1rem;}',
    '.rk-cart b{font-weight:900;}.rk-cart span{white-space:nowrap;}',
    '.rk-paper{width:100%;max-width:26rem;background:#fffdf7;border:2px solid #d9d1c3;border-radius:6px;padding:.4rem .5rem .5rem;',
    'box-shadow:0 3px 8px rgba(0,0,0,.08);font-variant-numeric:tabular-nums;display:flex;flex-direction:column;gap:.2rem;',
    'background-image:radial-gradient(circle at 8px -2px,var(--bg) 6px,transparent 7px);background-size:16px 10px;background-repeat:repeat-x;padding-top:.7rem;}',
    '.rk-head{margin:0 0 .1rem;text-align:center;font-weight:900;font-size:1.05rem;color:var(--ink-soft);border-bottom:2px dashed #d9d1c3;padding-bottom:.2rem;}',
    '.rk-line{display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:.5rem;width:100%;min-height:2.45rem;padding:.1rem .45rem;',
    'border:2px solid transparent;border-radius:8px;background:transparent;font:inherit;color:var(--ink);text-align:start;cursor:pointer;}',
    '.rk-line:hover:not(:disabled){background:var(--surface-2);border-color:var(--line);}',
    '.rk-line .nm{font-weight:800;font-size:1.1rem;line-height:1.15;}',
    '.rk-line .nm small{display:block;font-size:.8rem;font-weight:800;color:var(--c-purple);}.rk-line .nm small.kg{color:var(--ink-soft);}',
    '.rk-line .calc{direction:ltr;font-size:1.05rem;color:var(--ink-soft);font-weight:700;white-space:nowrap;}',
    '.rk-line .sum{direction:ltr;font-weight:900;font-size:1.15rem;min-width:3.6rem;text-align:left;}',
    '.rk-total{border-top:2px dashed #d9d1c3;margin-top:.15rem;padding-top:.35rem;grid-template-columns:1fr auto;}',
    '.rk-total .nm{font-size:1.15rem;}.rk-total .sum{font-size:1.3rem;}',
    '.rk-line.is-correct{background:var(--good-soft);border-color:var(--good);}',
    '.rk-line.is-wrong{background:var(--bad-soft);border-color:var(--bad);}',
    '.rk-line:disabled{cursor:default;opacity:1;}',
    '.rk-ok{min-height:3rem;}',
    '.rk-ok.is-correct{background:var(--good-soft);border-color:var(--good);}.rk-ok.is-wrong{background:var(--bad-soft);border-color:var(--bad);}',
    '.rk-explain{margin:0;width:100%;max-width:26rem;padding:.5rem .8rem;border-radius:var(--radius);background:var(--sun-soft);font-weight:800;font-size:1.1rem;text-align:center;line-height:1.35;}',
    '.rk-explain:empty{display:none;}',
    '.rk-tight .rk-line{min-height:2.1rem;padding-block:0;}.rk-tight .rk-paper{gap:0;}.rk-tight .rk-head{display:none;}.rk-tight .rk-paper{padding-top:.55rem;}',
    '.rk-line .nm1{white-space:nowrap;}.rk-tight3 .rk-cw{display:none;}.rk-tight3 .rk-line .nm small.kg{display:none;}',
    '.rk-tight3 .rk-cart{font-size:.92rem;padding-block:.2rem;gap:.1rem .35rem;}.rk-tight3 .rk-line{min-height:1.75rem;}.rk-tight3 .rk-line .nm small{display:inline;margin-inline-start:.3rem;}',
    '.rk-tight3 .rk-total{padding-top:.15rem;}.rk-tight3 .rk-paper{padding:.45rem .4rem .3rem;}',
    '.rk-tight2 .rk-line{min-height:1.9rem;}.rk-tight2 .rk-line .nm{font-size:1rem;}.rk-tight2 .rk-line .calc{font-size:.95rem;}.rk-tight2 .rk-line .sum{font-size:1.05rem;}.rk-tight2 .rk-ok{min-height:2.6rem;}'
  ].join('');

  BrainGames.register({
    id: 'receipt-check',
    name: 'בדקו את הקבלה',
    skill: 'daily',
    isNew: true,
    maxLevel: 100,
    tagline: 'בקבלה מהסופר יש טעות. מצאו אותה',
    benefit: 'חשבון של יום יום, ריכוז ובדיקה',
    instructions: [
      'לפניכם קבלה מהסופר. בכל שורה: כמה קניתם × המחיר = הסכום של השורה. למטה: הסכום לתשלום.',
      'בקבלה יש טעות אחת. לחצו על השורה הלא נכונה (או על הסכום, אם הוא הטעות).',
      'בשלבים הבאים מופיעה גם העגלה: בדקו שחייבו רק על מה שקניתם. ויש מבצעים, כמו "2 ב-10": בדקו שקיבלתם אותם.',
      'בשלבים הגבוהים יש גם קבלות בלי טעות: אז לחצו "הקבלה נכונה". אין שעון.'
    ],
    css: css,
    tutorial: BrainGames.answerTutorial('בכל שורה בקבלה: כמה קניתם × המחיר = הסכום של השורה. ולמטה, סכום כל השורות. יש כאן טעות אחת.',
      'בדקו כל שורה: האם הכמות כפול המחיר שווה לסכום? לחצו על השורה הלא נכונה (המסומנת).', null, { show: '.rk-paper' }),
    _model: { spec: spec, makeReceipt: makeReceipt, money: money },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(50, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'מצאתם את הטעות ב-' + good + ' מתוך ' + ROUNDS + ' קבלות' }); return; }
        ctx.setProgress(round, ROUNDS);
        var Q = null;
        if (ctx.tutorial) {
          // a short receipt with a plain mistake in the second line
          Q = { lines: [{ name: 'חלב', pic: '🥛', q: 2, price: 6, total: 12, shown: 12 }, { name: 'לחם', pic: '🍞', q: 3, price: 8, total: 24, shown: 21 },
            { name: 'ביצים', pic: '🥚', q: 1, price: 12, total: 12, shown: 12 }], cart: [], total: 45, sum: 45, bad: 1, kind: 'line', why: 'לחם: 3 × 8.00 = 24.00, ולא 21.00' };
        } else {
          Q = ctx.noRepeat(function () { return (function (q) { return round === 1 && q.kind === 'none' ? null : q; })(makeReceipt(sp, ctx)); }, null, 30); // not a receipt played lately
        }
        ask(Q);
      }

      function ask(Q) {
        root.innerHTML = '';
        root.classList.remove('rk-tight', 'rk-tight2', 'rk-tight3');
        var answered = false;
        var cartEl = null;
        if (sp.cart && !ctx.tutorial) {
          root.appendChild(cartEl = el('p', { class: 'rk-cart' }, [el('b', { 'aria-label': 'בעגלה' }, ['🛒', el('span', { class: 'rk-cw' }, ' בעגלה:')])].concat(Q.cart.map(function (c) {
            return el('span', { 'aria-label': c.name + ' ' + qtyText(c) }, c.pic + (c.kg ? qtyText(c) : '×' + c.q));
          }))));
        }
        var paper = el('div', { class: 'rk-paper' });
        paper.appendChild(el('p', { class: 'rk-head' }, '🧾 סופר השכונה'));
        var buttons = [];
        Q.lines.forEach(function (l, i) {
          var nm = el('span', { class: 'nm' }, [el('span', { class: 'nm1' }, l.pic + ' ' + l.name), l.deal ? el('small', null, 'מבצע: ' + (l.per || 2) + ' ב-' + l.deal + ' ₪') : l.kg ? el('small', { class: 'kg' }, 'לפי ק״ג') : null]);
          var b = el('button', { class: 'rk-line', type: 'button', 'aria-label': l.name + ' ' + qtyText(l) + ' כפול ' + money(l.price) + ' שווה ' + money(l.shown),
            'data-tut': ctx.tutorial && i === Q.bad ? 'answer' : null, 'data-tut-why': ctx.tutorial && i === Q.bad ? 'נכון! ' + Q.why + '. ככה בודקים כל שורה, ובסוף גם את הסכום.' : null, onclick: function () { pick(i, b); } },
            [nm, el('span', { class: 'calc' }, String(l.q) + ' × ' + money(l.price)), el('span', { class: 'sum' }, money(l.shown))]);
          buttons.push(b);
          paper.appendChild(b);
        });
        var totalBtn = el('button', { class: 'rk-line rk-total', type: 'button', 'aria-label': 'סך הכול ' + money(Q.total), onclick: function () { pick('total', totalBtn); } },
          [el('span', { class: 'nm' }, 'סה״כ לתשלום'), el('span', { class: 'sum' }, money(Q.total) + ' ₪')]);
        paper.appendChild(totalBtn);
        root.appendChild(paper);
        var okBtn = null;
        var acts = el('div', { class: 'g-actions' });
        if (sp.ok && !ctx.tutorial) {
          okBtn = el('button', { class: 'btn btn-secondary rk-ok', type: 'button', onclick: function () { pick('none', okBtn); } }, '✓ הקבלה נכונה, אין טעות');
          acts.appendChild(okBtn);
        }
        root.appendChild(acts);
        ctx.setStatus(sp.ok && !ctx.tutorial ? 'מצאו את הטעות. אין? "הקבלה נכונה"' : 'יש בקבלה טעות אחת. לחצו על השורה הלא נכונה');
        // room is kept for a two-line explanation and the continue button
        ctx.fitSteps(root, ['rk-tight', 'rk-tight2', 'rk-tight3']);

        function placeOf(key) { return key === 'total' ? totalBtn : key === 'none' ? okBtn : buttons[key]; }
        function pick(key, b) {
          if (answered) return;
          answered = true;
          buttons.concat([totalBtn, okBtn]).forEach(function (x) { if (x) x.disabled = true; });
          var right = key === Q.bad;
          var place = placeOf(Q.bad);
          if (place) place.classList.add('is-correct');
          if (!right) b.classList.add('is-wrong');
          var say = right ? 'נכון! ' + Q.why : (typeof key === 'number' ? 'השורה שבחרתם נכונה. ' : key === 'total' ? 'הסכום נכון. ' : 'יש טעות. ') + 'הטעות: ' + Q.why;
          ctx.setStatus(say); // the explanation stands where the question was
          ctx.fitSteps(root, ['rk-tight', 'rk-tight2', 'rk-tight3']);
          if (right) good++;
          ctx.feedback(right).then(function () {
            if (right) return ctx.wait(ctx.readMs(say)).then(nextRound);
            // the button takes the place of the cart (the explanation already says what was in it), else of the button row
            if (cartEl) acts.hidden = true;
            var go = ctx.next(round >= ROUNDS ? 'לסיכום' : 'הבנתי, ממשיכים', cartEl || acts).then(nextRound);
            ctx.fitSteps(root, ['rk-tight', 'rk-tight2', 'rk-tight3']); // the explanation and the button get their room
            return go;
          });
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('rk-tight', 'rk-tight2', 'rk-tight3'); };
    }
  });
})();
