/* איזה חבל מגיע לאן? — animals at the top, numbered boxes at the bottom, and tangled ropes between them, all of one
   colour. Follow one animal's rope with the eyes, down through the crossings, and tap the box it reaches. The ropes
   change places a few times on the way down (more ropes and more crossings with the level; from level 31 they also
   swing sideways). A hint paints the first part of the rope. Attention and visual tracking. Untimed. */
(function () {
  'use strict';

  var ANIMALS = ['🐶', '🐱', '🐰', '🐻', '🐸', '🐵', '🐷', '🐮', '🦊', '🐔'];

  /* N ropes, K stretches where neighbours change places, swing: sideways bends */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L > 50) return L <= 75 ? { level: L, N: 6, K: 6, swing: 0.3 } : { level: L, N: 7, K: 7, swing: 0.3 };
    // 1–18 grow every few levels (user: levels 1–5 must not all be the same board)
    if (L <= 2) return { level: L, N: 3, K: 1, swing: 0 };
    if (L <= 5) return { level: L, N: 3, K: 2, swing: 0 };
    if (L <= 10) return { level: L, N: 4, K: 2, swing: 0 };
    if (L <= 18) return { level: L, N: 4, K: 3, swing: 0 };
    if (L <= 30) return { level: L, N: 5, K: 3, swing: 0 };
    if (L <= 40) return { level: L, N: 5, K: 4, swing: 0.25 };
    return { level: L, N: 6, K: 5, swing: 0.25 };
  }

  /* slot[k][r] = where rope r stands at height k (0 = the animals, K + 1 = the boxes). On each stretch neighbours
     trade places (two rounds of swaps, so a rope moves one or two places): every crossing is a clear X */
  // the order the ropes are drawn in only changes which one lies on top: the same board (user: no repeats in another look)
  function riddleKey(B) { return JSON.stringify([B.N, B.K, B.slot, B.bend, B.ask]); }

  function makeBoard(sp, rnd) {
    var N = sp.N, K = sp.K, slot = [], at = []; // at[s] = the rope standing at place s
    for (var r = 0; r < N; r++) at.push(r);
    function slots() { var o = []; at.forEach(function (rope, s) { o[rope] = s; }); return o; }
    slot.push(slots());
    for (var k = 0; k <= K; k++) {
      if (k < K) {
        for (var t = 0; t < 20; t++) {
          var before = at.join();
          for (var pass = 0; pass < 2; pass++) {
            for (var i = rnd.randInt(0, 1); i + 1 < N; i += 2) if (rnd.randInt(0, 9) < 7) { var x = at[i]; at[i] = at[i + 1]; at[i + 1] = x; }
          }
          if (at.join() !== before) break;
        }
      }
      slot.push(slots());
    }
    var bend = [];
    for (k = 0; k <= K; k++) { var row = []; for (r = 0; r < N; r++) row.push(sp.swing ? (rnd.randInt(0, 1) ? 1 : -1) * sp.swing * (0.5 + Math.random() * 0.5) : 0); bend.push(row); }
    // ask about a rope that does not end right under where it starts
    var ask = [];
    for (r = 0; r < N; r++) if (slot[K + 1][r] !== r) ask.push(r);
    var who = ask.length ? ask[rnd.randInt(0, ask.length - 1)] : rnd.randInt(0, N - 1);
    return { N: N, K: K, slot: slot, bend: bend, ask: who, end: slot[K + 1][who], order: rnd.shuffle(slot[0].slice()) };
  }

  // the SVG path of rope r (x in slot units of 100, y from 0 to 1000); halves: how many half-stretches to draw (all
  // when left out)
  function ropePath(B, r, halves) {
    var K = B.K, stepY = 1000 / (K + 1), left = halves === undefined ? 1e9 : halves;
    var X = function (s) { return s * 100 + 50; };
    var d = 'M' + X(B.slot[0][r]) + ',0';
    for (var k = 0; k <= K && left > 0; k++) {
      var x1 = X(B.slot[k][r]), x2 = X(B.slot[k + 1][r]), y1 = k * stepY, y2 = (k + 1) * stepY, ym = (y1 + y2) / 2;
      // a sideways swing stays inside the drawing (the outer ropes would bend out past its edge)
      var xm = Math.max(22, Math.min(B.N * 100 - 22, (x1 + x2) / 2 + B.bend[k][r] * 100));
      d += ' C' + x1 + ',' + (y1 + stepY * 0.3) + ' ' + xm + ',' + (ym - stepY * 0.2) + ' ' + xm + ',' + ym;
      if (--left <= 0) break;
      d += ' C' + xm + ',' + (ym + stepY * 0.2) + ' ' + x2 + ',' + (y2 - stepY * 0.3) + ' ' + x2 + ',' + y2;
      left--;
    }
    return d;
  }

  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, at) { var e = document.createElementNS(SVGNS, tag); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }

  var css = [
    // minmax(0,1fr): the columns share the width and never grow past it (7 animals on a phone)
    '.rf-wrap{--rf-h:20rem;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));width:min(100%, calc(var(--n) * 5.2rem));margin-inline:auto;direction:ltr;}',
    '.rf-top{display:grid;place-items:center;font-size:min(2rem, calc((100vw - 3rem) / var(--n) * .58));line-height:1;height:2.8rem;}',
    '.rf-top span{display:grid;place-items:center;box-sizing:border-box;width:min(2.6rem, calc(100% - 2px));aspect-ratio:1;border-radius:50%;background:var(--surface-2);border:2px solid #cbbfae;}',
    '.rf-top.is-ask span{background:var(--c-yellow-soft);border:3px solid var(--c-yellow);}',
    '.rf-svg{grid-column:1 / -1;width:100%;height:var(--rf-h);display:block;}',
    '.rf-svg path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:round;}',
    '.rf-halo{stroke:var(--surface);stroke-width:16;}',
    '.rf-out{stroke:#5a3612;stroke-width:10;}',
    '.rf-in{stroke:#c98a4b;stroke-width:5;}',
    '.g-choice.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.rf-show{stroke-width:6;}',
    '.rf-choices{grid-column:1 / -1;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px;}',
    '.rf-choices .g-choice{min-height:3rem;padding:0;font-size:1.5rem;font-weight:900;min-width:0;}'
  ].join('');

  BrainGames.register({
    id: 'rope-follow',
    name: 'לאן מגיע החבל?',
    skill: 'attention',
    isNew: true,
    maxLevel: 100,
    tagline: 'עקבו בעיניים אחרי החבל של החיה, ומצאו לאיזו קופסה הוא מגיע',
    benefit: 'קשב ממושך, מעקב בעיניים וריכוז',
    instructions: [
      'למעלה חיות, למטה קופסאות עם מספרים, ובאמצע חבלים מסובכים, כולם באותו צבע.',
      'עקבו בעיניים (אפשר גם באצבע) אחרי החבל של החיה המסומנת, דרך כל ההצלבות, עד הקופסה שלו. לחצו על הקופסה.',
      'בהצלבה החבל ממשיך באותו כיוון: הוא לא מסתובב. רמז צובע את תחילת החבל.',
      'כל רמה: 5 לוחות. אין שעון.'
    ],
    css: css,
    tutorial: BrainGames.answerTutorial('עוקבים אחרי חבל אחד מהחיה שלמעלה, דרך ההצלבות, עד הקופסה שלמטה. בהצלבה החבל ממשיך ישר באותו כיוון.',
      'לאן מגיע החבל של החיה המסומנת? צבענו אותו בשבילכם: לחצו על הקופסה שבסופו.',
      function (a) { return 'נכון! החבל מגיע לקופסה ' + a + '. בלוחות הבאים החבל לא צבוע: עקבו לבד.'; }),
    _model: { spec: spec, makeBoard: makeBoard, riddleKey: riddleKey },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : 5, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'מצאתם ' + good + ' מתוך ' + ROUNDS + ' חבלים' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(ctx.noRepeat(function () { return makeBoard(ctx.tutorial ? { N: 3, K: 1, swing: 0 } : sp, ctx); }, riddleKey)); // not a board played lately
      }

      function play(B) {
        root.innerHTML = '';
        root.__rf = B; // read by the automated tests
        var N = B.N, animal = ctx.shuffle(ANIMALS.slice()).slice(0, N), hints = 0, done = false;
        var tops = [];
        for (var s = 0; s < N; s++) tops.push(el('div', { class: 'rf-top' + (s === B.slot[0][B.ask] ? ' is-ask' : '') }, el('span', null, animal[s])));
        var svg = svgEl('svg', { class: 'rf-svg', viewBox: '0 0 ' + N * 100 + ' 1000', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
        // the ropes one after another in a random order: each one's halo cuts the ropes drawn before it (over and under)
        B.order.forEach(function (r) {
          var d = ropePath(B, r);
          ['rf-halo', 'rf-out', 'rf-in'].forEach(function (c) { svg.appendChild(svgEl('path', { class: c, d: d })); });
        });
        var shown = svgEl('g', {}); svg.appendChild(shown);
        var buttons = [];
        for (s = 0; s < N; s++) (function (s) {
          var b = el('button', { class: 'g-choice', type: 'button', 'aria-label': 'קופסה ' + (s + 1), onclick: function () { answer(s, b); } }, String(s + 1));
          if (ctx.tutorial && s === B.end) b.setAttribute('data-tut', 'answer');
          buttons.push(b);
        })(s);
        var row = el('div', { class: 'rf-choices' }, buttons);
        var wrap = el('div', { class: 'rf-wrap', style: { '--n': N } }, tops.concat([svg, row]));
        root.appendChild(wrap);
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var acts = el('div', { class: 'g-actions' }, [hintBtn]);
        root.appendChild(acts);
        var who = animal[B.slot[0][B.ask]];
        ctx.setStatus('לאן מגיע החבל של ' + who + '?');
        if (ctx.tutorial) paint(undefined, 'var(--c-purple)');
        setTimeout(function () { ctx.fitSize(wrap, '--rf-h', '28rem', 150); }, 0);

        function paint(halves, color) {
          shown.innerHTML = '';
          shown.appendChild(svgEl('path', { class: 'rf-show', d: ropePath(B, B.ask, halves), stroke: color }));
        }
        /* a hint: the rope painted all the way (purple), and the box it reaches (purple); the why is how to follow it */
        function hint() {
          if (done) return;
          hints++;
          paint(undefined, 'var(--c-purple)');
          buttons.forEach(function (x, i) { x.classList.toggle('is-tip', i === B.end); });
          ctx.setStatus('רמז: החבל של ' + who + ' צבוע בסגול: בכל הצלבה הוא ממשיך ישר באותו כיוון, ולא פונה לחבל השני. הוא מגיע לקופסה ' + (B.end + 1) + ': לחצו עליה.');
          hintBtn.disabled = true;
        }
        function answer(s, b) {
          if (done) return;
          done = true; hintBtn.disabled = true;
          var ok = s === B.end;
          buttons.forEach(function (x) { x.disabled = true; x.classList.remove('is-tip'); });
          b.classList.add(ok ? 'is-correct' : 'is-wrong');
          if (!ok) buttons[B.end].classList.add('is-correct');
          paint(undefined, ok ? 'var(--c-green)' : 'var(--c-red)');
          if (ok && hints <= 1) good++;
          ctx.setStatus(ok ? 'נכון! החבל של ' + who + ' מגיע לקופסה ' + (B.end + 1) : 'החבל של ' + who + ' (צבוע באדום) מגיע לקופסה ' + (B.end + 1) + ', לא ל-' + (s + 1));
          ctx.feedback(ok).then(function () { return ok ? ctx.wait(700) : ctx.next('הבנתי, ממשיכים', acts); }).then(nextRound);
        }
      }

      nextRound();
    }
  });
})();
