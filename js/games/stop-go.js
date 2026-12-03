/* עצור! — pictures come one after another in the middle of the screen. Tap every picture, but not the forbidden one:
   that one you let pass. Trains holding back an automatic response (go / no-go, response inhibition). The forbidden
   thing is a picture (levels 1–10), a colour (11–20), a colour and a shape together while the others share one of them
   (21–30), and two forbidden things (31–50). Each picture stays a little shorter as the level grows. */
(function () {
  'use strict';

  var ROUNDS = 2;
  var SETS = [
    ['🍎', '🍌', '🍇', '🍊', '🍐', '🍓', '🍒', '🍑', '🍍', '🥝', '🍋', '🍉'],
    ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐮', '🐷', '🐸', '🐵', '🐔'],
    ['🚗', '🚌', '🚲', '🚂', '✈️', '🚀', '🚑', '🚒', '🚜', '⛵', '🛵', '🚁']
  ];
  // look-alikes: from level 6 the forbidden picture comes with pictures like it
  var ALIKE = [['🍎', '🍅', '🍒', '🍓'], ['🐱', '🐯', '🦁', '🐹'], ['🚗', '🚕', '🚙', '🚓'], ['🍋', '🍌', '🌽', '🧀'], ['🐶', '🐺', '🦊', '🐕']];
  var COLORS = [{ k: 'red', name: 'אדום', fem: 'אדומה', v: 'var(--c-red)' }, { k: 'blue', name: 'כחול', fem: 'כחולה', v: 'var(--c-blue)' },
    { k: 'green', name: 'ירוק', fem: 'ירוקה', v: 'var(--c-green)' }, { k: 'yellow', name: 'צהוב', fem: 'צהובה', v: 'var(--c-yellow)' }];
  var SHAPES = [{ k: 'circle', name: 'עיגול', m: true }, { k: 'square', name: 'ריבוע', m: true }, { k: 'tri', name: 'משולש', m: true }, { k: 'star', name: 'כוכב', m: true }];

  /* Level 1–50: kind of the forbidden thing, n pictures in a round, ms each picture stays, gap between pictures */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    /* 51–100: two forbidden shapes and every other shape looks like one of them (51–75), then three forbidden
       shapes (76–100); a picture stays 1.3 s → 1 s */
    if (L > 50) return {
      level: L, kind: L <= 75 ? 'two' : 'three', alike: false, near: true,
      n: 22 + Math.round((L - 50) * 8 / 50),
      ms: Math.round(1300 - (L - 50) * 300 / 50),
      gap: Math.round(450 - (L - 50) * 50 / 50),
      nogo: 0.35
    };
    return {
      level: L,
      kind: L <= 10 ? 'pic' : L <= 20 ? 'color' : L <= 30 ? 'both' : 'two',
      alike: L >= 6 && L <= 10,
      n: 14 + Math.round((L - 1) * 8 / 49),
      ms: Math.round(3000 - (L - 1) * 1700 / 49),
      gap: Math.round(700 - (L - 1) * 250 / 49),
      nogo: L <= 20 ? 0.25 : 0.3
    };
  }

  function shapeName(o) { var c = COLORS.filter(function (x) { return x.k === o.c; })[0], s = SHAPES.filter(function (x) { return x.k === o.s; })[0]; return s.name + ' ' + c.name; }
  function theName(o) { var c = COLORS.filter(function (x) { return x.k === o.c; })[0], s = SHAPES.filter(function (x) { return x.k === o.s; })[0]; return 'ה' + s.name + ' ה' + c.name; }
  function itemName(o) { return o.e ? o.e : shapeName(o); }
  function same(a, b) { return a.e ? a.e === b.e : a.c === b.c && a.s === b.s; }

  /* The forbidden things, the test of a picture, and a picture maker for one round */
  function makeRule(sp, rnd) {
    if (sp.kind === 'pic') {
      var set, bad, pool;
      if (sp.alike) { var g = rnd.pick(ALIKE); bad = g[0]; set = rnd.pick(SETS).filter(function (x) { return g.indexOf(x) === -1; }); pool = g.slice(1).concat(set.slice(0, 5)); }
      else { set = rnd.pick(SETS); bad = rnd.pick(set); pool = set.filter(function (x) { return x !== bad; }); }
      return { bad: [{ e: bad }], isBad: function (o) { return o.e === bad; }, go: function () { return { e: rnd.pick(pool) }; },
        say: 'לוחצים על כל תמונה, חוץ מ' + bad };
    }
    if (sp.kind === 'color') {
      var col = rnd.pick(COLORS);
      return { bad: [{ c: col.k, s: 'circle' }, { c: col.k, s: 'square' }], isBad: function (o) { return o.c === col.k; },
        go: function () { return { c: rnd.pick(COLORS.filter(function (x) { return x !== col; })).k, s: rnd.pick(SHAPES).k }; },
        badOne: function () { return { c: col.k, s: rnd.pick(SHAPES).k }; },
        say: 'לוחצים על כל צורה, חוץ מצורה בצבע ' + col.name, colorOnly: col };
    }
    var bads = [];
    var c1 = rnd.pick(COLORS), s1 = rnd.pick(SHAPES);
    bads.push({ c: c1.k, s: s1.k });
    if (sp.kind === 'two' || sp.kind === 'three') {
      var c2 = rnd.pick(COLORS.filter(function (x) { return x !== c1; })), s2 = rnd.pick(SHAPES.filter(function (x) { return x !== s1; }));
      bads.push({ c: c2.k, s: s2.k });
      if (sp.kind === 'three') {
        var c3 = rnd.pick(COLORS.filter(function (x) { return x !== c1 && x !== c2; })), s3 = rnd.pick(SHAPES.filter(function (x) { return x !== s1 && x !== s2; }));
        bads.push({ c: c3.k, s: s3.k });
      }
    }
    function isBad(o) { return bads.some(function (b) { return same(b, o); }); }
    return { bad: bads, isBad: isBad,
      go: function () {
        // half of the others share a colour or a shape with a forbidden one: they have to be looked at closely
        for (var t = 0; t < 50; t++) {
          var o = { c: rnd.pick(COLORS).k, s: rnd.pick(SHAPES).k };
          if (isBad(o)) continue;
          var near = bads.some(function (b) { return b.c === o.c || b.s === o.s; });
          if (near || (!sp.near && rnd.randInt(0, 1))) return o;
        }
        return o;
      },
      say: 'לוחצים על כל צורה, חוץ מ' + (bads.length > 2 ? bads.slice(0, -1).map(shapeName).join(', מ') + ' ומ' + shapeName(bads[bads.length - 1]) : bads.map(shapeName).join(' ומ')) };
  }

  // the order of one round: true = forbidden. Never at the start, never two in a row.
  function plan(sp, rnd) {
    var n = sp.n, k = Math.round(n * sp.nogo), out;
    for (var t = 0; t < 200; t++) {
      out = Array.apply(null, { length: n }).map(function (_, i) { return i < k; });
      out = rnd.shuffle(out);
      var ok = !out[0] && !out[1];
      for (var i = 1; i < n && ok; i++) if (out[i] && out[i - 1]) ok = false;
      if (ok) return out;
    }
    return out;
  }

  var SVGNS = 'http://www.w3.org/2000/svg';
  function drawItem(o, cls) {
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', cls || 'sg-shape'); svg.setAttribute('aria-hidden', 'true');
    var col = COLORS.filter(function (x) { return x.k === o.c; })[0].v, e;
    if (o.s === 'circle') { e = document.createElementNS(SVGNS, 'circle'); e.setAttribute('cx', 50); e.setAttribute('cy', 50); e.setAttribute('r', 42); }
    else if (o.s === 'square') { e = document.createElementNS(SVGNS, 'rect'); e.setAttribute('x', 10); e.setAttribute('y', 10); e.setAttribute('width', 80); e.setAttribute('height', 80); e.setAttribute('rx', 8); }
    else if (o.s === 'tri') { e = document.createElementNS(SVGNS, 'polygon'); e.setAttribute('points', '50,6 95,90 5,90'); }
    else {
      var p = [];
      for (var i = 0; i < 10; i++) { var a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 19 : 46; p.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (53 + r * Math.sin(a)).toFixed(1)); }
      e = document.createElementNS(SVGNS, 'polygon'); e.setAttribute('points', p.join(' '));
    }
    e.setAttribute('style', 'fill:' + col + ';stroke:rgba(0,0,0,.35);stroke-width:3;stroke-linejoin:round;');
    svg.appendChild(e);
    return svg;
  }

  var css = [
    '.sg-rule{display:flex;flex-direction:column;align-items:center;gap:.5rem;width:100%;max-width:26rem;padding:.8rem 1rem;border-radius:var(--radius);',
    'background:var(--c-red-soft);border:3px solid var(--c-red);text-align:center;}',
    '.sg-rule p{margin:0;font-weight:800;font-size:1.2rem;line-height:1.35;color:var(--ink);}',
    '.sg-bads{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;}',
    '.sg-bad{position:relative;display:grid;place-items:center;width:4.4rem;height:4.4rem;font-size:3.2rem;line-height:1;}',
    '.sg-bad .sg-shape{width:3.6rem;height:3.6rem;}',
    '.sg-bad::after{content:"";position:absolute;inset:0;border-radius:50%;border:5px solid var(--c-red);',
    'background:linear-gradient(45deg,transparent calc(50% - 3px),var(--c-red) calc(50% - 3px),var(--c-red) calc(50% + 3px),transparent calc(50% + 3px));}',
    '.sg-rule.is-small{flex-direction:row;padding:.3rem .8rem;gap:.6rem;}.sg-rule.is-small p{font-size:1.05rem;}',
    '.sg-rule.is-small .sg-bad{width:2.8rem;height:2.8rem;font-size:2rem;}.sg-rule.is-small .sg-bad .sg-shape{width:2.2rem;height:2.2rem;}',
    '.sg-rule.is-small .sg-bad::after{border-width:3px;}',
    '.sg-rule.is-small .sg-bads{flex-wrap:nowrap;gap:.5rem;}.sg-rule.is-small p{white-space:nowrap;}',
    '.sg-stage{position:relative;width:min(100%,24rem,calc(100svh - 22.5rem));aspect-ratio:1;border-radius:var(--radius);border:3px solid var(--line);',
    'background:var(--surface-2);display:grid;place-items:center;padding:0;cursor:pointer;touch-action:manipulation;font:inherit;color:inherit;}',
    '.sg-item{font-size:min(9rem,30vw);line-height:1;display:grid;place-items:center;animation:sg-in .15s ease-out;}',
    '.sg-item .sg-shape{width:min(10rem,34vw);height:min(10rem,34vw);}',
    '.sg-stage.is-hit{border-color:var(--c-green);box-shadow:0 0 0 5px var(--c-green-soft);}',
    '.sg-stage.is-wrong{border-color:var(--c-red);box-shadow:0 0 0 6px var(--c-red-soft);}',
    '.sg-stage.is-held{border-color:var(--c-green);}',
    '@keyframes sg-in{from{transform:scale(.6);opacity:.2}to{transform:none;opacity:1}}',
    '@media (prefers-reduced-motion: reduce){.sg-item{animation:none;}}',
    '.sg-count{margin:0;font-weight:800;font-size:1.05rem;color:var(--ink-soft);}',
    '.sg-dots{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:24rem;}',
    '.sg-dots i{width:.85rem;height:.85rem;border-radius:50%;background:var(--line);}',
    '.sg-dots i.ok{background:var(--c-green);}.sg-dots i.no{background:var(--c-red);}.sg-dots i.miss{background:var(--c-yellow);}'
  ].join('');

  BrainGames.register({
    id: 'stop-go',
    name: 'עצור!',
    skill: 'attention',
    isNew: true,
    maxLevel: 100,
    tagline: 'לוחצים על כל תמונה, ועוצרים מול האסורה',
    benefit: 'שליטה בתגובה, קשב ומהירות',
    instructions: [
      'תמונות מופיעות אחת אחרי השנייה באמצע המסך. לחצו על כל תמונה שמופיעה.',
      'רק על התמונה האסורה (מסומנת בעיגול אדום למעלה) לא לוחצים: נותנים לה לעבור.',
      'בשלבים הבאים האסור הוא צבע, אחר כך צבע וצורה יחד, ובסוף שני דברים אסורים. כל תמונה נשארת קצת פחות זמן.',
      'לחיצה על האסורה עוצרת את המשחק עם הסבר. לא הספקתם ללחוץ? זה בסדר, ממשיכים.'
    ],
    css: css,
    tutorial: {
      level: 1, free: true,
      steps: [
        { say: 'לוחצים על כל תמונה שמופיעה, חוץ מהתמונה האסורה (בעיגול האדום). עליה לא לוחצים: נותנים לה לעבור.', show: '.sg-rule' },
        { say: 'לחצו על "מתחילים".', tap: '.sg-start', wait: function (b) { return !!b.querySelector('.sg-stage'); } },
        { say: 'הופיעה תמונה שאינה אסורה, אז לוחצים עליה. לחצו על התמונה.', tap: '.sg-stage.has-go',
          why: 'נכון! על כל תמונה אחרת לוחצים.' },
        { say: 'עכשיו תופיע התמונה האסורה. לא לוחצים עליה! מחכים שתיעלם, ואז לוחצים "המשך".' },
        { say: 'ושוב תמונה רגילה: לחצו עליה.', tap: '.sg-stage.has-go',
          why: 'יפה! ככה ממשיכים: לוחצים על הכול, ועוצרים רק מול האסורה.' }
      ]
    },
    _model: { spec: spec, makeRule: makeRule, plan: plan },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var round = 0, good = 0, total = 0, stops = 0, stopsAll = 0, falseTaps = 0;
      var timers = [];
      function later(fn, ms) { var id = setTimeout(function () { if (root.isConnected) fn(); }, ms); timers.push(id); return id; }
      function clearAll() { timers.forEach(clearTimeout); timers = []; }

      function pic(o, cls) {
        if (o.e) return el('span', { class: cls || '' }, o.e);
        var w = el('span', { class: cls || '' });
        w.appendChild(drawItem(o));
        return w;
      }
      function badsEl(rule) {
        return el('div', { class: 'sg-bads' }, rule.bad.slice(0, 3).map(function (o) {
          var b = pic(o, 'sg-bad');
          b.setAttribute('aria-label', 'אסור: ' + itemName(o));
          return b;
        }));
      }

      function nextRound() {
        clearAll();
        round++;
        var rounds = ctx.tutorial ? 1 : ROUNDS;
        if (round > rounds) {
          ctx.finish({ correct: good, total: total,
            note: 'עצרתם מול האסורה ' + stops + ' מתוך ' + stopsAll + ' פעמים' + (falseTaps ? '' : ' · בלי אף לחיצה על אסורה!') });
          return;
        }
        ctx.setProgress(round, rounds);
        intro();
      }

      function intro() {
        root.innerHTML = '';
        var rule = makeRule(sp, ctx);
        if (ctx.tutorial) {
          var set = SETS[0];
          rule = { bad: [{ e: '🍌' }], isBad: function (o) { return o.e === '🍌'; }, go: function () { return { e: ctx.pick(set.filter(function (x) { return x !== '🍌'; })) }; }, say: 'לוחצים על כל תמונה, חוץ מ🍌' };
        }
        var words = rule.colorOnly ? 'לוחצים על כל צורה, חוץ מצורה ' + rule.colorOnly.fem + ' (בצבע ' + rule.colorOnly.name + ')' : rule.say;
        var box = el('div', { class: 'sg-rule' }, [el('p', null, words), badsEl(rule)]);
        root.appendChild(box);
        root.appendChild(el('div', { class: 'g-actions' }, el('button', { class: 'btn btn-primary btn-lg sg-start', type: 'button', onclick: function () { play(rule); } }, 'מתחילים ▶')));
        ctx.setStatus(rule.colorOnly ? 'כל צורה ' + rule.colorOnly.fem + ' אסורה, כל צורה אחרת לוחצים' : rule.bad.length > 2 ? 'שלושה דברים אסורים: על כל השאר לוחצים' : rule.bad.length > 1 ? 'שני דברים אסורים: על כל השאר לוחצים' : 'זכרו מה אסור, ולחצו "מתחילים"');
      }

      function play(rule) {
        root.innerHTML = '';
        var order = ctx.tutorial ? [false, true, false] : plan(sp, ctx);
        var small = el('div', { class: 'sg-rule is-small' }, [el('p', null, rule.colorOnly ? 'לא לוחצים על שום צורה ' + rule.colorOnly.fem + ':' : 'לא לוחצים על:'), badsEl(rule)]);
        var stage = el('button', { class: 'sg-stage', type: 'button', 'aria-label': 'לחצו כאן על התמונה', onclick: tap });
        var dots = el('div', { class: 'sg-dots', 'aria-hidden': 'true' }, order.map(function () { return el('i'); }));
        var under = el('div', { class: 'g-actions' }, dots); // the row of dots gives its place to "הבנתי, ממשיכים"
        root.appendChild(small);
        root.appendChild(stage);
        root.appendChild(under);
        var k = -1, cur = null, open = false, misses = 0, wrongs = 0, paused = false, endTimer = null;
        ctx.setStatus('לחצו על כל תמונה שמופיעה');
        later(show, 500);

        function show() {
          if (paused) return;
          k++;
          stage.className = 'sg-stage'; stage.innerHTML = '';
          if (k >= order.length) { return finishRound(); }
          var bad = order[k], o;
          if (bad) o = rule.badOne ? rule.badOne() : rule.bad[Math.floor(Math.random() * rule.bad.length)];
          else o = rule.go();
          cur = { o: o, bad: bad };
          stage.appendChild(pic(o, 'sg-item'));
          stage.classList.add(bad ? 'has-bad' : 'has-go');
          open = true;
          // the guided round: a picture to tap waits for the tap; the forbidden one passes by itself
          if (ctx.tutorial && !bad) return;
          endTimer = later(timeUp, ctx.tutorial ? 2600 : sp.ms);
        }
        function mark(cls) { var d = dots.children[k]; if (d) d.className = cls; }
        function gapThen() { later(show, sp.gap); }
        function timeUp() {
          if (!open) return;
          open = false; total++;
          if (cur.bad) {
            stops++; stopsAll++; good++; mark('ok');
            stage.classList.add('is-held');
            ctx.setStatus('יפה, עצרתם!');
          } else {
            misses++; mark('miss');
            ctx.setStatus('לא הספקתם, זה בסדר. ממשיכים');
          }
          stage.innerHTML = '';
          gapThen();
        }
        function tap() {
          if (!open) return;
          open = false; clearTimeout(endTimer); total++;
          if (!cur.bad) {
            good++; mark('ok'); ctx.sound('tap');
            stage.classList.add('is-hit');
            ctx.setStatus('לחצו על כל תמונה שמופיעה');
            later(function () { stage.innerHTML = ''; stage.classList.remove('is-hit'); gapThen(); }, 180);
            return;
          }
          // a tap on the forbidden picture: stop, say why, and wait (user rule: after a mistake, explain and wait)
          wrongs++; falseTaps++; stopsAll++; mark('no');
          stage.classList.add('is-wrong');
          ctx.sound('bad');
          paused = true;
          ctx.setStatus('זה ' + (cur.o.e ? cur.o.e : theName(cur.o)) + ', האסור. עליו לא לוחצים: נותנים לו לעבור');
          ctx.next('הבנתי, ממשיכים', under).then(function () {
            under.innerHTML = ''; under.appendChild(dots);
            paused = false; stage.innerHTML = ''; stage.className = 'sg-stage';
            ctx.setStatus('לחצו על כל תמונה שמופיעה');
            later(show, 600);
          });
        }
        function finishRound() {
          stage.disabled = true;
          var ok = !wrongs && misses <= 2;
          ctx.setStatus(ok ? 'כל הכבוד! סיבוב בלי טעויות' : 'הסיבוב נגמר' + (wrongs ? ' · לחיצות על האסורה: ' + wrongs : '') + (misses ? ' · לא הספקתם: ' + misses : ''));
          ctx.feedback(ok, ok ? undefined : 'הסיבוב נגמר').then(function () { return ctx.wait(1200); }).then(nextRound);
        }
      }

      nextRound();
      return function cleanup() { clearAll(); };
    }
  });
})();
