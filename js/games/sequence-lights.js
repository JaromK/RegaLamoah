/* רצף אורות — Simon-style light sequence (memory). */
(function () {
  'use strict';

  /* Like Simon: each stage starts with one light; every time the player repeats it right, the same sequence comes
     again with one more light at its end, up to the level's length. A mistake ends the stage. */
  function stagesFor(len) { return len <= 4 ? 4 : len <= 7 ? 3 : 2; } // long sequences take long to grow: fewer stages
  var ON_MS = 1200;  // the new light stays on long: slow enough to follow easily
  var GAP_MS = 650;  // pause between lights: a light that repeats clearly goes off and on again
  var ON_SEEN = 900, GAP_SEEN = 450; // the lights already seen in this stage go a little faster

  var PADS = [
    // hue = a colour from the shared strong palette (style.css --c-*)
    { hue: 'red',    label: '1', shape: '●', name: 'עיגול',  freq: 330 },
    { hue: 'blue',   label: '2', shape: '▲', name: 'משולש', freq: 392 },
    { hue: 'yellow', label: '3', shape: '■', name: 'ריבוע',  freq: 494 },
    { hue: 'green',  label: '4', shape: '◆', name: 'מעוין',  freq: 587 },
    { hue: 'purple', label: '5', shape: '★', name: 'כוכב',   freq: 659 },
    { hue: 'black',  label: '6', shape: '♥', name: 'לב',     freq: 784 }
  ];

  // Per level (1–50): sequence length + number of pads.
  // Each length is played on 4, then 5, then 6 pads, so every level-up is a small step.
  var LEVELS = [
    { len: 3, pads: 4 }, { len: 3, pads: 5 }, { len: 3, pads: 6 },   // 1–3
    { len: 4, pads: 4 }, { len: 4, pads: 5 }, { len: 4, pads: 6 },   // 4–6
    { len: 5, pads: 4 }, { len: 5, pads: 5 }, { len: 5, pads: 6 },   // 7–9
    { len: 6, pads: 4 }, { len: 6, pads: 5 }, { len: 6, pads: 6 },   // 10–12
    { len: 7, pads: 4 }, { len: 7, pads: 5 }, { len: 7, pads: 6 },   // 13–15
    { len: 8, pads: 4 }, { len: 8, pads: 5 }, { len: 8, pads: 6 },   // 16–18
    { len: 9, pads: 5 }, { len: 9, pads: 6 },                        // 19–20
    // 21–25: longer sequences; 26–30: repeat the sequence backwards, from the last light to the first
    { len: 10, pads: 5 }, { len: 10, pads: 6 }, { len: 11, pads: 5 }, // 21–23
    { len: 11, pads: 6 }, { len: 12, pads: 6 },                      // 24–25
    { len: 7, pads: 6, rev: true }, { len: 8, pads: 5, rev: true }, { len: 8, pads: 6, rev: true }, // 26–28
    { len: 9, pads: 5, rev: true }, { len: 9, pads: 6, rev: true },  // 29–30
    // 31–40: longer backwards sequences, and 'mix': the order (same / backwards) is told only after the lights
    { len: 10, pads: 5, rev: true }, { len: 10, pads: 6, rev: true }, { len: 10, pads: 6, mix: 2 }, // 31–33
    { len: 11, pads: 5, rev: true }, { len: 11, pads: 6, rev: true }, { len: 11, pads: 6, mix: 2 }, // 34–36
    { len: 12, pads: 5, rev: true }, { len: 12, pads: 6, rev: true },                               // 37–38
    { len: 12, pads: 5, mix: 2 }, { len: 12, pads: 6, mix: 2 },                                      // 39–40
    // 41–50: a third order joins the mix: by the numbers, smallest first; from 46 also biggest first
    { len: 10, pads: 6, mix: 3 }, { len: 11, pads: 5, mix: 3 }, { len: 11, pads: 6, mix: 3 },       // 41–43
    { len: 12, pads: 5, mix: 3 }, { len: 12, pads: 6, mix: 3 }, { len: 12, pads: 6, mix: 4 },       // 44–46
    { len: 13, pads: 5, mix: 4 }, { len: 13, pads: 6, mix: 4 }, { len: 14, pads: 5, mix: 4 },       // 47–49
    { len: 14, pads: 6, mix: 4 }                                                                     // 50
  ];
  // 51–100: longer tunes to repeat (15 → 18 lights)
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ len: 15 + Math.floor((L5 - 51) / 13), pads: 6, mix: 4 });

  /* Orders the player may be asked for. 'fwd' = as shown, 'rev' = last light first,
     'up' = by the numbers from the smallest (every light, repeats too), 'down' = from the biggest. */
  var ORDERS = ['fwd', 'rev', 'up', 'down'];
  var ORDER_STATUS = { fwd: 'עכשיו תורכם: באותו סדר', rev: 'עכשיו תורכם: מהסוף להתחלה',
    up: 'עכשיו תורכם: לפי המספרים, מהקטן לגדול', down: 'עכשיו תורכם: לפי המספרים, מהגדול לקטן' };
  var ORDER_HINT = { fwd: 'לחצו על הכפתורים באותו סדר שנדלקו', rev: 'לחצו בסדר הפוך: קודם האחרון שנדלק',
    up: 'כל אור שנדלק, לפי המספר: קודם כל ה־1, אחר כך כל ה־2...', down: 'כל אור שנדלק, לפי המספר: קודם המספר הגדול ביותר' };
  var ORDER_NOTE = { fwd: 'באותו סדר: ', rev: 'מהסוף להתחלה: ', up: 'מהקטן לגדול: ', down: 'מהגדול לקטן: ' };
  function expectedFor(seq, order) {
    if (order === 'rev') return seq.slice().reverse();
    if (order === 'up') return seq.slice().sort(function (a, b) { return a - b; });
    if (order === 'down') return seq.slice().sort(function (a, b) { return b - a; });
    return seq.slice();
  }

  var css = [
    '.sl-pads{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem;width:100%;max-width:22rem;}',
    '.sl-pads.sl-six{grid-template-columns:repeat(6,minmax(0,1fr));max-width:26rem;}',
    '.sl-six .sl-pad{grid-column:span 2;}',
    '.sl-six.sl-five .sl-pad:nth-child(4){grid-column:2 / span 2;}',
    '.sl-pad{aspect-ratio:1;min-width:0;width:100%;border-radius:var(--radius);border:3px solid var(--line);cursor:pointer;padding:.4rem;',
    'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.1rem;font-weight:900;line-height:1;',
    'transition:background-color .15s,transform .15s,box-shadow .15s;}',
    '.sl-pad:disabled{cursor:default;}',
    '.sl-num{font-size:clamp(1.8rem,9vw,2.6rem);font-family:var(--font-display);}',
    '.sl-shape{font-size:clamp(1.3rem,6vw,1.8rem);}',
    // each pad: pale fill + strong border; lit = the full strong colour
    ['red', 'blue', 'yellow', 'green', 'purple', 'black'].map(function (h) {
      return '.sl-' + h + '{--sl-c:var(--c-' + h + ');background:var(--c-' + h + '-soft);border-color:var(--sl-c);color:var(--sl-c);}' +
        '.sl-' + h + '.is-on{background:var(--sl-c);}';
    }).join(''),
    '.sl-pad{border-width:4px;}',
    '.sl-yellow{color:var(--ink);}',
    '.sl-pad.is-on{color:var(--surface);transform:scale(1.05);box-shadow:0 0 0 5px var(--sun);}',
    '.sl-yellow.is-on{color:var(--c-on-yellow);box-shadow:0 0 0 5px var(--ink);}',
    '.sl-dots{display:flex;gap:.45rem;justify-content:center;flex-wrap:wrap;min-height:1rem;}',
    '.sl-dot{width:.9rem;height:.9rem;border-radius:50%;border:2px solid var(--ink-soft);}',
    '.sl-dot.is-done{background:var(--accent);border-color:var(--accent);}',
    '@media (prefers-reduced-motion: reduce){.sl-pad.is-on{transform:none;}}'
  ].join('');

  BrainGames.register({
    id: 'sequence-lights',
    maxLevel: 100,
    name: 'רצף אורות',
    skill: 'memory',
    tagline: 'צפו ברצף האורות וחזרו עליו',
    benefit: 'זיכרון עבודה וזיכרון רצפים',
    instructions: [
      'צפו: כפתור אחד נדלק. כשכתוב "עכשיו תורכם", לחצו עליו.',
      'אז אותו רצף חוזר, ונוסף לו עוד אור אחד בסוף. לחצו על כולם באותו סדר. כך הרצף גדל, אור אחד בכל פעם, עד האורך של הרמה.',
      'לכל כפתור יש מספר וצורה משלו. טעות מסיימת את השלב, ומתחילים שלב חדש מאור אחד.',
      'שכחתם? לחצו "הראו לי שוב" פעם אחת בכל שלב. ברמות הגבוהות חוזרים על הרצף מהסוף להתחלה.',
      'ברמות הגבוהות ביותר רק אחרי הרצף כתוב באיזה סדר ללחוץ: באותו סדר, מהסוף להתחלה, או לפי המספרים (מהקטן לגדול או מהגדול לקטן).'
    ],
    css: css,
    _model: { LEVELS: LEVELS, expectedFor: expectedFor, ORDERS: ORDERS },
    tutorial: { level: 1, free: true, steps: [
      { say: 'כפתורים נדלקים, ואתם לוחצים עליהם באותו סדר. מתחילים מאור אחד, ובכל פעם הרצף חוזר ונוסף לו עוד אור.' },
      { say: function (b) { // once the lights have played, the bubble says their order, in case it was missed
          var o = b.__slOrder ? b.__slOrder() : null, n = b.__slLen ? b.__slLen() : 0;
          if (o) return (n === 1 ? 'נדלק: ' + o + '. לחצו עליו (מסומן).' : 'הם נדלקו בסדר הזה: ' + o + '. לחצו עליהם באותו סדר (המסומן הוא הבא).');
          return n > 1 ? 'יפה! עכשיו אותו רצף חוזר, ונוסף לו עוד אור אחד בסוף. הסתכלו…' : 'הסתכלו טוב: אור אחד נדלק.';
        },
        tap: function (b) { var k = b.__slNext ? b.__slNext() : -1; return k >= 0 ? b.querySelectorAll('.sl-pad')[k] : null; },
        wait: function (b) { return b.__slDone && b.__slDone(); },
        why: 'נכון! ככה זה עובד: בכל פעם הרצף חוזר ונוסף לו אור אחד. טיפ: אומרים לעצמכם את הסדר בשקט, למשל "אדום, כחול".' }
    ] },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var length = LEVELS[level - 1].len;
      var padCount = Math.max(2, Math.min(PADS.length, LEVELS[level - 1].pads));
      var STAGES = ctx.tutorial ? 1 : stagesFor(length);
      var backwards = !!LEVELS[level - 1].rev;
      var mix = LEVELS[level - 1].mix || 0;       // how many orders are mixed (told after the lights)
      var orderPlan = [];
      if (mix) {
        for (var k = 0; k < STAGES; k++) orderPlan.push(ORDERS[k % mix]);
        orderPlan = ctx.shuffle(orderPlan);
      }
      var order = backwards ? 'rev' : 'fwd';
      var expected = [];  // the order to tap: the sequence, or (backwards) the sequence reversed
      var pads = PADS.slice(0, padCount);

      var round = 0;
      var score = 0;
      var seq = [];
      var full = [];      // the whole sequence of this stage; seq = the part shown now (it grows by one)
      var pos = 0;
      var stagesDone = 0;
      var accepting = false;
      root.__slNext = function () { return accepting && pos < expected.length ? expected[pos] : -1; }; // for "לימוד הכללים"
      var HUE_NAME = { red: 'אדום', blue: 'כחול', yellow: 'צהוב', green: 'ירוק', purple: 'סגול', black: 'שחור' };
      root.__slLen = function () { return seq.length; };
      root.__slDone = function () { return stagesDone > 0; };
      root.__slOrder = function () { // the order to tap, in words, once it can be tapped
        return accepting ? expected.map(function (k) { return HUE_NAME[pads[k].hue] + ' ' + pads[k].shape; }).join(', ואז ') : null;
      };
      var replayUsed = false;

      var padEls = pads.map(function (p, i) {
        return el('button', {
          class: 'sl-pad sl-' + p.hue, type: 'button', disabled: true,
          'aria-label': p.label + ' ' + p.name,
          onclick: function () { onTap(i); }
        }, [
          el('span', { class: 'sl-num', 'aria-hidden': 'true' }, p.label),
          el('span', { class: 'sl-shape', 'aria-hidden': 'true' }, p.shape)
        ]);
      });
      var padsWrap = el('div', {
        class: 'sl-pads' + (padCount > 4 ? ' sl-six' : '') + (padCount === 5 ? ' sl-five' : '')
      }, padEls);
      var dots = el('div', { class: 'sl-dots', 'aria-hidden': 'true' });
      var hint = el('p', { class: 'g-hint' }, '');
      var replayBtn = el('button', {
        class: 'btn btn-secondary', type: 'button', disabled: true, onclick: replay
      }, 'הראו לי שוב');

      root.appendChild(padsWrap);
      root.appendChild(dots);
      root.appendChild(hint);
      root.appendChild(el('div', { class: 'g-actions' }, replayBtn));

      function setPads(enabled) {
        padEls.forEach(function (b) { b.disabled = !enabled; });
      }

      function renderDots() {
        dots.innerHTML = '';
        for (var i = 0; i < seq.length; i++) {
          dots.appendChild(el('span', { class: 'sl-dot' + (i < pos ? ' is-done' : '') }));
        }
      }

      function makeSequence() {
        var s = [];
        for (var i = 0; i < length; i++) {
          var n;
          do { n = ctx.randInt(0, padCount - 1); }
          while (i >= 2 && n === s[i - 1] && n === s[i - 2]); // no triple repeats
          s.push(n);
        }
        return s;
      }

      function playSequence() {
        accepting = false;
        setPads(false);
        replayBtn.disabled = true;
        pos = 0;
        renderDots();
        ctx.setStatus(round === 1 && !replayUsed && padCount > 4
          ? 'שימו לב: הפעם יש ' + padCount + ' כפתורים. צפו ברצף…'
          : 'צפו ברצף…');
        hint.textContent = (seq.length === 1 ? 'אור אחד' : seq.length + ' אורות') + ' מתוך ' + length + (mix ? '. הסדר ייכתב אחרי הרצף' : '');
        var chain = ctx.wait(seq.length === 1 ? 1000 : 700);
        seq.forEach(function (idx, j) {
          var isNew = j === seq.length - 1 || replayUsed;
          chain = chain.then(function () {
            padEls[idx].classList.add('is-on');
            ctx.sound('note', pads[idx].freq);
            return ctx.wait(isNew ? ON_MS : ON_SEEN);
          }).then(function () {
            padEls[idx].classList.remove('is-on');
            return ctx.wait(isNew ? GAP_MS : GAP_SEEN);
          });
        });
        return chain.then(function () {
          if (mix) {
            ctx.setStatus(ORDER_STATUS[order]);
            hint.textContent = ORDER_HINT[order];
          } else {
            ctx.setStatus(backwards ? 'עכשיו תורכם: מהסוף להתחלה' : 'עכשיו תורכם');
            hint.textContent = backwards ? 'לחצו בסדר הפוך: קודם האחרון שנדלק' : 'לחצו על הכפתורים באותו סדר';
          }
          setPads(true);
          replayBtn.disabled = replayUsed;
          accepting = true;
        });
      }

      function replay() {
        if (!accepting || replayUsed) return;
        replayUsed = true;
        playSequence();
      }

      function flash(idx) {
        var b = padEls[idx];
        b.classList.add('is-on');
        ctx.wait(300).then(function () { b.classList.remove('is-on'); });
      }

      function onTap(idx) {
        if (!accepting) return;
        flash(idx);
        ctx.sound('note', pads[idx].freq);

        if (idx !== expected[pos]) {
          endRound(false);
          return;
        }
        pos++;
        renderDots();
        if (pos < seq.length) return;
        if (seq.length < length) { // right: the same sequence again, with one more light
          accepting = false;
          setPads(false);
          replayBtn.disabled = true;
          ctx.sound('good');
          ctx.setStatus('יפה! עכשיו אותו רצף, ועוד אור אחד בסוף');
          ctx.wait(1100).then(step);
          return;
        }
        endRound(true);
      }
      function step() {
        seq = full.slice(0, seq.length + 1);
        expected = expectedFor(seq, order);
        playSequence();
      }

      function endRound(ok) {
        accepting = false;
        setPads(false);
        replayBtn.disabled = true;
        if (ok) { score++; stagesDone++; }
        var msg = ok ? null : (mix ? ORDER_NOTE[order] : backwards ? 'מהסוף להתחלה: ' : 'הרצף היה: ') + expected.map(function (i) { return pads[i].label; }).join(' ← ');
        ctx.wait(400).then(function () {
          return ctx.feedback(ok, msg || undefined);
        }).then(function () {
          return ok ? ctx.wait(500) : ctx.next();
        }).then(nextRound);
      }

      function nextRound() {
        if (round >= STAGES) {
          ctx.finish({
            correct: score,
            total: STAGES,
            note: 'הגעתם עד הסוף ב-' + score + ' מתוך ' + STAGES + ' שלבים, רצף של ' + length + ' אורות' + (backwards ? ' (בסדר הפוך)' : mix ? ' (בסדרים מתחלפים)' : '')
          });
          return;
        }
        round++;
        ctx.setProgress(round, STAGES);
        replayUsed = false;
        full = makeSequence();
        if (mix) order = orderPlan[round - 1];
        seq = [];
        step(); // the stage starts from one light
      }

      nextRound();
    }
  });
})();
