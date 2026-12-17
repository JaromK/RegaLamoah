/* מצאו בתמונה — a picture full of things; find all of one kind ("all the animals"), tap each one. How many there are
   is told, a found one gets a green ring. 100 levels: more things, smaller and turned, close kinds mixed in (fruit
   among vegetables), then kinds by a feature ("things that fly", "yellow things", "animals that live in water"),
   and at the top things partly on top of each other. Attention. Untimed. */
(function () {
  'use strict';

  /* emoji|name|kind|features (a feature with ? = not sure: such a thing never shows in a picture that asks for it) */
  var DATA = [
    '🐶|כלב|animal|?farm', '🐱|חתול|animal|?farm', '🐭|עכבר|animal|', '🐰|ארנב|animal|?farm', '🦊|שועל|animal|', '🐻|דוב|animal|',
    '🐼|פנדה|animal|', '🐨|קואלה|animal|', '🐯|נמר|animal|?yellow', '🦁|אריה|animal|?yellow', '🐮|פרה|animal|farm,?eat', '🐷|חזיר|animal|farm,?red',
    '🐸|צפרדע|animal|?water,?green', '🐵|קוף|animal|', '🐔|תרנגולת|animal|farm,?fly,?eat', '🐧|פינגווין|animal|?water', '🐦|ציפור|animal|fly,?red',
    '🦆|ברווז|animal|fly,?water,?farm,?eat', '🦉|ינשוף|animal|fly', '🐴|סוס|animal|farm', '🐝|דבורה|animal|fly,?yellow', '🦋|פרפר|animal|fly',
    '🐌|חילזון|animal|', '🐞|פרת משה רבנו|animal|fly,red', '🐢|צב|animal|?water,?green', '🐍|נחש|animal|?green', '🐙|תמנון|animal|water,?eat',
    '🦀|סרטן|animal|water,red,?eat', '🐟|דג|animal|water,?eat', '🐬|דולפין|animal|water', '🐳|לוויתן|animal|water', '🦈|כריש|animal|water',
    '🐊|תנין|animal|?water,?green', '🐘|פיל|animal|', '🦒|ג׳ירפה|animal|?yellow', '🦓|זברה|animal|', '🐪|גמל|animal|', '🐑|כבשה|animal|farm,?eat',
    '🐐|עז|animal|farm,?eat', '🦔|קיפוד|animal|', '🦜|תוכי|animal|fly,?red,?green', '🦩|פלמינגו|animal|fly,?red', '🕊️|יונה|animal|fly', '🦅|נשר|animal|fly',
    '🐥|אפרוח|animal|yellow,farm',
    '🍎|תפוח אדום|fruit|eat,red', '🍏|תפוח ירוק|fruit|eat,green', '🍐|אגס|fruit|eat,green', '🍊|תפוז|fruit|eat', '🍋|לימון|fruit|eat,yellow',
    '🍌|בננה|fruit|eat,yellow', '🍉|אבטיח|fruit|eat,?red,?green', '🍇|ענבים|fruit|eat', '🍓|תות|fruit|eat,red', '🍒|דובדבנים|fruit|eat,red',
    '🍑|אפרסק|fruit|eat,?red', '🥭|מנגו|fruit|eat,?yellow', '🍍|אננס|fruit|eat,?yellow', '🥝|קיווי|fruit|eat,green', '🥥|קוקוס|fruit|eat',
    '🍅|עגבנייה|veg|eat,red', '🥕|גזר|veg|eat', '🌽|תירס|veg|eat,yellow', '🥦|ברוקולי|veg|eat,green', '🥒|מלפפון|veg|eat,green', '🍆|חציל|veg|eat',
    '🥔|תפוח אדמה|veg|eat', '🧅|בצל|veg|eat', '🧄|שום|veg|eat', '🌶️|פלפל חריף|veg|eat,red', '🫑|פלפל ירוק|veg|eat,green', '🥬|חסה|veg|eat,green',
    '🍞|לחם|food|eat', '🧀|גבינה|food|eat,yellow', '🍕|פיצה|food|eat', '🍔|המבורגר|food|eat', '🍰|עוגה|food|eat', '🍪|עוגייה|food|eat',
    '🍩|סופגנייה|food|eat', '🍦|גלידה|food|eat', '🥚|ביצה|food|eat', '🍯|דבש|food|eat,?yellow', '🥨|בייגלה|food|eat', '🍫|שוקולד|food|eat',
    '🚗|מכונית|vehicle|red', '🚕|מונית|vehicle|yellow', '🚌|אוטובוס|vehicle|', '🚑|אמבולנס|vehicle|', '🚒|כבאית|vehicle|red', '🚓|ניידת|vehicle|',
    '🚜|טרקטור|vehicle|', '🚲|אופניים|vehicle|', '🛵|קטנוע|vehicle|', '✈️|מטוס|vehicle|fly', '🚁|מסוק|vehicle|fly', '🚀|טיל|vehicle|fly',
    '⛵|מפרשית|vehicle|water', '🚤|סירה|vehicle|water', '🚢|אונייה|vehicle|water', '🚂|רכבת|vehicle|', '🛶|קאנו|vehicle|water',
    '👕|חולצה|clothes|', '👖|מכנסיים|clothes|', '👗|שמלה|clothes|', '🧥|מעיל|clothes|', '🧣|צעיף|clothes|?red', '🧤|כפפות|clothes|?green',
    '🧦|גרביים|clothes|?red', '👟|נעל ספורט|clothes|', '👠|נעל עקב|clothes|red', '👢|מגף|clothes|', '🎩|כובע צילינדר|clothes|', '🧢|כובע מצחייה|clothes|',
    '👔|עניבה וחולצה|clothes|',
    '🔨|פטיש|tool|', '🔧|מפתח ברגים|tool|', '✂️|מספריים|tool|', '📏|סרגל|tool|?yellow', '✏️|עיפרון|tool|?yellow', '🔑|מפתח|tool|?yellow',
    '🧹|מטאטא|tool|', '💡|נורה|tool|?yellow', '⏰|שעון מעורר|tool|?red', '☎️|טלפון|tool|?red', '🪑|כיסא|tool|', '📚|ספרים|tool|',
    '⚽|כדורגל|toy|', '🏀|כדורסל|toy|', '🎈|בלון|toy|fly,red', '🧸|דובי|toy|', '🎲|קובייה|toy|', '🎸|גיטרה|toy|', '🥁|תוף|toy|',
    '🎺|חצוצרה|toy|?yellow', '🎻|כינור|toy|',
    '🌻|חמנייה|plant|yellow', '🌹|ורד|plant|red', '🌷|צבעוני|plant|?red', '🌵|קקטוס|plant|green', '🌲|עץ אורן|plant|green', '🌳|עץ|plant|green',
    '🍄|פטרייה|plant|?red,?eat', '🍀|תלתן|plant|green', '⭐|כוכב|sky|yellow', '🌙|ירח|sky|yellow', '☀️|שמש|sky|yellow', '☁️|ענן|sky|?fly', '❄️|פתית שלג|sky|'
  ];
  var ITEMS = DATA.map(function (line) {
    var p = line.split('|'), f = p[3] ? p[3].split(',') : [];
    return { e: p[0], name: p[1], kind: p[2], yes: f.filter(function (x) { return x[0] !== '?'; }), maybe: f.filter(function (x) { return x[0] === '?'; }).map(function (x) { return x.slice(1); }) };
  });

  /* the questions: a kind, or a feature (with an optional kind). near = kinds that look close, mixed in from level 31 */
  var KINDS = {
    animal: { ask: 'בעלי החיים', one: 'בעל חיים', near: ['toy'] },
    fruit: { ask: 'הפירות', one: 'פרי', near: ['veg', 'food'] },
    veg: { ask: 'הירקות', one: 'ירק', near: ['fruit', 'food'] },
    vehicle: { ask: 'כלי התחבורה', one: 'כלי תחבורה', near: ['toy', 'tool'] },
    clothes: { ask: 'הבגדים', one: 'בגד', near: ['tool', 'toy'] },
    food: { ask: 'המאפים והמתוקים', one: 'מאכל', near: ['fruit', 'veg'] }
  };
  var FEATURES = [
    { f: 'fly', ask: 'כל מה שעף', no: 'לא עף' },
    { f: 'yellow', ask: 'כל הדברים הצהובים', no: 'לא צהוב' },
    { f: 'red', ask: 'כל הדברים האדומים', no: 'לא אדום' },
    { f: 'green', ask: 'כל הדברים הירוקים', no: 'לא ירוק' },
    { f: 'eat', ask: 'כל מה שאוכלים', no: 'לא אוכלים אותו' },
    { f: 'water', kind: 'animal', ask: 'בעלי החיים שחיים במים', no: 'לא חי במים' },
    { f: 'farm', kind: 'animal', ask: 'בעלי החיים של החווה', no: 'לא חי בחווה' },
    { f: 'water', kind: 'vehicle', ask: 'כלי התחבורה שבמים', no: 'לא שט במים' },
    { f: 'fly', kind: 'animal', ask: 'בעלי החיים שעפים', no: 'לא עף' }
  ];

  /* Level 1–100: how many things, how many to find, the kind of question, turning, closeness and overlap */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    // user 2026-12-03: the first 30 levels were too easy; it starts fuller and each step comes sooner
    return {
      L: L,
      n: Math.round(14 + (L - 1) * 30 / 99),         // 14 → 44 things
      t: Math.round(4 + (L - 1) * 6 / 99),           // 4 → 10 to find
      feature: L <= 20 ? 0 : L <= 40 ? 0.3 : L <= 70 ? 0.5 : 0.8, // share of feature questions ("all that fly")
      near: L <= 10 ? 0.3 : L <= 40 ? 0.5 : 0.6,      // share of the others from close kinds (fruit among vegetables)
      turn: L <= 10 ? 0 : L <= 40 ? 25 : 40,          // degrees
      vary: L <= 10 ? 0.12 : L <= 40 ? 0.2 : 0.3,     // size difference
      overlap: L > 45,                                // things may lie partly on each other
      hideCount: L > 70,                              // how many there are is not told: "סיימתי" when sure
      miss: L <= 15 ? 2 : 1,                          // wrong taps a round may have and still count
      rounds: L <= 50 ? 3 : 2
    };
  }

  /* One question: the targets and the others. Never a "not sure" thing; the targets are different things. */
  // the same things to find among the same others is the same riddle, wherever they stand in the picture
  function riddleKey(Q) {
    var names = function (a) { return a.map(function (it) { return it.name; }).sort().join(','); };
    return Q.ask + ':' + names(Q.targets) + '|' + names(Q.others);
  }

  function makeQuestion(sp, rnd) {
    for (var tries = 0; tries < 40; tries++) {
      var q;
      if (rnd.randInt(0, 99) < sp.feature * 100) {
        var F = rnd.pick(FEATURES);
        q = { ask: F.ask, no: F.no, isT: function (it) { return it.yes.indexOf(F.f) !== -1 && (!F.kind || it.kind === F.kind); },
          ok: function (it) { return it.maybe.indexOf(F.f) === -1 && !(F.kind && it.kind === F.kind && it.maybe.length && it.maybe.indexOf(F.f) !== -1); } };
      } else {
        var k = rnd.pick(Object.keys(KINDS)), K = KINDS[k];
        q = { ask: 'כל ' + K.ask, kindName: K.one, isT: function (it) { return it.kind === k; }, ok: function () { return true; }, near: K.near };
      }
      var pool = ITEMS.filter(q.ok);
      var tgt = rnd.shuffle(pool.filter(q.isT));
      if (tgt.length < Math.min(sp.t, 4)) continue;
      var T = tgt.slice(0, sp.t);
      var rest = pool.filter(function (it) { return !q.isT(it); });
      var nearP = q.near ? rest.filter(function (it) { return q.near.indexOf(it.kind) !== -1; }) : [];
      var others = [], need = sp.n - T.length;
      rnd.shuffle(nearP).slice(0, Math.round(need * sp.near)).forEach(function (it) { others.push(it); });
      rnd.shuffle(rest).forEach(function (it) { if (others.length < need && others.indexOf(it) === -1) others.push(it); });
      // a big picture may show a thing twice (not a target)
      while (others.length < need) others.push(rnd.pick(rest));
      q.targets = T; q.others = others;
      return q;
    }
    return null;
  }

  /* places for n things of size s in a W×H picture: apart (or, with overlap, a little on each other) */
  function place(n, W, H, s, overlap, rnd) {
    var out = [], minD = overlap ? s * 0.72 : s * 1.02;
    for (var d = minD; out.length < n && d > s * 0.4; d *= 0.92) {
      out = [];
      for (var t = 0; t < n * 300 && out.length < n; t++) {
        var p = { x: s / 2 + Math.random() * (W - s), y: s / 2 + Math.random() * (H - s) };
        if (out.every(function (o) { return Math.hypot(o.x - p.x, o.y - p.y) >= d; })) out.push(p);
      }
    }
    while (out.length < n) out.push({ x: s / 2 + Math.random() * (W - s), y: s / 2 + Math.random() * (H - s) });
    return out;
  }

  var SCENES = [
    'linear-gradient(180deg,#cfe8ff 0%,#e8f5ff 45%,#cdeccf 46%,#b5dfb6 100%)', // sky and grass
    'linear-gradient(180deg,#fff1d6 0%,#ffe6b8 100%)',                         // a sunny room
    'linear-gradient(180deg,#d9f0f7 0%,#bfe3ee 55%,#f3e2bf 56%,#ead3a5 100%)', // sea and sand
    'linear-gradient(135deg,#f3e8ff 0%,#e6f0ff 100%)'
  ];

  var css = [
    '.fip-board{position:relative;width:100%;max-width:56rem;height:22rem;border-radius:var(--radius);border:2px solid var(--line);overflow:hidden;',
    'touch-action:manipulation;-webkit-user-select:none;user-select:none;}',
    '.fip-item{position:absolute;display:grid;place-items:center;padding:0;margin:0;border:0;background:transparent;cursor:pointer;line-height:1;',
    'border-radius:50%;font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif;}',
    /* a found thing: a ring inside its own edge, no background, and it goes behind its neighbours, so in a crowded
       picture it hides nothing around it (user: "the circle hides other things around it") */
    '.fip-item.is-found{box-shadow:inset 0 0 0 3px var(--c-green),0 0 0 1.5px #fff;z-index:0 !important;}',
    '.fip-item.is-miss{animation:fip-miss .5s ease-in-out;box-shadow:0 0 0 4px var(--c-red);}',
    '.fip-item.is-shown{box-shadow:inset 0 0 0 3px var(--c-yellow),0 0 0 1.5px rgba(0,0,0,.5);z-index:0 !important;}',
    '@keyframes fip-miss{0%,100%{translate:0 0;}25%{translate:-4px 0;}75%{translate:4px 0;}}',
    '.fip-zone{position:absolute;border-radius:50%;border:4px dashed var(--c-purple);background:rgba(160,110,255,.12);pointer-events:none;}',
    '.fip-acts{gap:.5rem;flex-wrap:nowrap;width:100%;max-width:30rem;}',
    '.fip-count{flex:none;align-self:center;padding:.35rem .8rem;border-radius:999px;background:var(--c-green-soft);font-weight:800;font-size:1.05rem;white-space:nowrap;}',
    '.fip-acts .btn{flex:1 1 auto;min-width:0;}'
  ].join('');

  BrainGames.register({
    id: 'find-in-picture',
    name: 'מצאו בתמונה',
    skill: 'attention',
    isNew: true,
    maxLevel: 100,
    tagline: 'תמונה מלאה בדברים: מצאו את כל מה שמבקשים',
    benefit: 'סריקה חזותית, קשב ומיון לקבוצות',
    instructions: [
      'בתמונה יש הרבה דברים. למעלה כתוב מה לחפש, למשל "כל בעלי החיים", וכמה יש.',
      'לחצו על כל אחד שמצאתם: הוא יקבל עיגול ירוק. לחיצה נוספת עליו מורידה את הסימון.',
      'לחיצה על משהו אחר נספרת כטעות, ותראו למה הוא לא מתאים.',
      'בהמשך יש יותר דברים, קטנים ומסובבים, ושאלות כמו "כל מה שעף" או "כל הדברים הצהובים".',
      'ברמות הגבוהות לא כתוב כמה יש: מחפשים עד שבטוחים, ולוחצים "סיימתי".',
      'תקועים? "רמז" מסמן אזור שיש בו עוד אחד. אין שעון.'
    ],
    css: css,
    _model: { ITEMS: ITEMS, spec: spec, makeQuestion: makeQuestion, place: place, riddleKey: riddleKey },
    tutorial: BrainGames.followTutorial('בתמונה יש הרבה דברים. מחפשים רק את מה שכתוב למעלה, ולוחצים על כל אחד.',
      'מחפשים בעלי חיים. לחצו על המסומן.',
      'יפה! כל מה שמצאתם מקבל עיגול ירוק. כשמוצאים את כולם, עוברים לתמונה הבאה.',
      { level: 1 }),
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;
      var scenes = ctx.shuffle(SCENES.slice());

      function next() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'מצאתם הכול ב-' + good + ' מתוך ' + ROUNDS + ' תמונות' }); return; }
        ctx.setProgress(round, ROUNDS);
        var Q = null;
        if (ctx.tutorial) {
          var pickE = function (e) { return ITEMS.filter(function (it) { return it.e === e; })[0]; };
          Q = { ask: 'כל בעלי החיים', kindName: 'בעל חיים', isT: function (it) { return it.kind === 'animal'; },
            targets: [pickE('🐶'), pickE('🐮')], others: ['🍎', '🚗', '👕', '🌻'].map(pickE) };
        }
        Q = Q || ctx.noRepeat(function () { return makeQuestion(sp, ctx); }, riddleKey); // not a question asked lately
        play(Q);
      }

      function play(Q) {
        root.innerHTML = '';
        var things = ctx.shuffle(Q.targets.map(function (it) { return { it: it, t: true }; }).concat(Q.others.map(function (it) { return { it: it, t: false }; })));
        var total = Q.targets.length, found = 0, misses = 0, hints = 0, done = false, zone = null;
        var board = el('div', { class: 'fip-board', role: 'group', 'aria-label': 'התמונה', style: { background: scenes[(round - 1) % scenes.length] } });
        var hide = sp.hideCount && !ctx.tutorial;
        var countEl = el('span', { class: 'fip-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var doneBtn = hide ? el('button', { class: 'btn btn-primary', type: 'button', onclick: function () { end(true); } }, 'סיימתי') : null;
        var acts = el('div', { class: 'g-actions fip-acts' }, [countEl, hintBtn, doneBtn]);
        root.appendChild(board); root.appendChild(acts);
        ctx.setStatus(hide ? 'מצאו את ' + Q.ask + '. כמה יש? כשמצאתם את כולם, לחצו "סיימתי"' : 'מצאו את ' + Q.ask + ' (' + (total === 1 ? 'יש אחד' : 'יש ' + total) + ')');
        updateCount();

        // the picture takes the free height; the things get a size from the room per thing
        var st = getComputedStyle(root), app = document.querySelector('.app');
        // (+ room for a message of two lines in the status line)
        var below = parseFloat(st.paddingBottom) + 2 + (app ? parseFloat(getComputedStyle(app).paddingBottom) : 0) + 34;
        var free = Math.floor(window.innerHeight - (acts.getBoundingClientRect().bottom + window.scrollY) - below);
        var H = Math.max(260, Math.min(620, board.clientHeight + free)), W = board.clientWidth;
        board.style.height = H + 'px';
        var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        var s = Math.max(2.3 * rem, Math.min(4.4 * rem, Math.sqrt(W * H / things.length) * (sp.overlap ? 0.72 : 0.6)));
        var spots = place(things.length, W, H, s, sp.overlap, ctx);
        // the screen changed height (a phone's address bar): the picture follows, the things keep their places in it
        ctx.onScreenChange(board, function () {
          var f2 = Math.floor(window.innerHeight - (acts.getBoundingClientRect().bottom + window.scrollY) - below);
          var H2 = Math.max(260, Math.min(620, board.clientHeight + f2)), H1 = board.clientHeight;
          if (Math.abs(H2 - H1) < 2) return;
          board.style.height = H2 + 'px';
          [].forEach.call(board.querySelectorAll('.fip-item, .fip-zone'), function (b) {
            var hh = parseFloat(b.style.height) || 0, cy = parseFloat(b.style.top) + hh / 2;
            b.style.top = (cy * H2 / H1 - hh / 2) + 'px';
          });
        }, 'fip-board');
        var btns = things.map(function (th, i) {
          var size = s * (1 + (Math.random() * 2 - 1) * sp.vary), turn = sp.turn ? Math.round((Math.random() * 2 - 1) * sp.turn) : 0;
          var b = el('button', { class: 'fip-item', type: 'button', 'aria-label': th.it.name, style: {
            left: (spots[i].x - size / 2) + 'px', top: (spots[i].y - size / 2) + 'px', width: size + 'px', height: size + 'px',
            fontSize: (size * 0.78) + 'px', transform: turn ? 'rotate(' + turn + 'deg)' : null, zIndex: String(1 + i) } }, th.it.e);
          b._th = th;
          b.addEventListener('click', function () { tap(b); });
          board.appendChild(b);
          return b;
        });
        root.__tutNext = function () { // "לימוד הכללים": the next thing to find
          if (done) return null;
          for (var k = 0; k < btns.length; k++) if (btns[k]._th.t && !btns[k].classList.contains('is-found')) return btns[k];
          return null;
        };

        function updateCount() { countEl.textContent = hide ? 'נמצאו ' + found : 'נמצאו ' + found + ' מתוך ' + total; }
        function tap(b) {
          if (done) return;
          if (zone) { zone.remove(); zone = null; }
          if (b.classList.contains('is-found')) { // tapped again: the mark comes off (user: "not possible to uncheck")
            b.classList.remove('is-found'); found--; ctx.sound('tap'); updateCount();
            ctx.setStatus('הסימון הוסר מ' + b._th.it.name + '. אם התכוונתם לדבר שלידו, לחצו עליו');
            return;
          }
          if (b._th.t) {
            b.classList.add('is-found'); found++; ctx.sound('good'); updateCount();
            if (hide) { ctx.setStatus('יפה, ' + b._th.it.name + '! יש עוד? כשסיימתם, לחצו "סיימתי"'); return; }
            ctx.setStatus(found < total ? 'יפה, ' + b._th.it.name + '! עוד ' + (total - found === 1 ? 'אחד' : (total - found)) : 'מצאתם את כולם!');
            if (found === total) end();
            return;
          }
          misses++; ctx.sound('bad');
          b.classList.remove('is-miss'); void b.offsetWidth; b.classList.add('is-miss');
          setTimeout(function () { b.classList.remove('is-miss'); }, 600);
          ctx.setStatus(b._th.it.e + ' ' + b._th.it.name + (Q.no ? ': ' + Q.no : ' זה לא ' + Q.kindName) + '. ממשיכים לחפש');
        }
        // a hint marks an area with one more to find (it does not point at it)
        /* a hint: an area with one more in it; pressed again (the same one still not found), a small ring right on it */
        var tipB = null;
        function hint() {
          if (done) return;
          var left = btns.filter(function (b) { return b._th.t && !b.classList.contains('is-found'); });
          if (!left.length) return;
          hints++;
          var close = zone && tipB && left.indexOf(tipB) !== -1;
          var b = close ? tipB : ctx.pick(left);
          tipB = b;
          var bx = parseFloat(b.style.left) + parseFloat(b.style.width) / 2, by = parseFloat(b.style.top) + parseFloat(b.style.height) / 2;
          var r = close ? Math.max(parseFloat(b.style.width), parseFloat(b.style.height)) * 0.75 : s * 1.8;
          var cx = close ? bx : bx + (Math.random() - 0.5) * s, cy = close ? by : by + (Math.random() - 0.5) * s;
          if (zone) zone.remove();
          zone = el('div', { class: 'fip-zone', style: { left: (cx - r) + 'px', top: (cy - r) + 'px', width: 2 * r + 'px', height: 2 * r + 'px', zIndex: '999' } });
          board.appendChild(zone);
          ctx.setStatus(close ? 'רמז: הנה הוא: ' + b._th.it.name + ', בתוך העיגול הסגול הקטן. לחצו עליו.'
            : 'רמז: בעיגול הסגול יש עוד אחד. לחצו עליו (לחיצה נוספת על "רמז" תקטין את העיגול).');
        }
        function end(pressed) {
          done = true;
          btns.forEach(function (b) { b.disabled = true; });
          // "סיימתי" with some still hidden: they are shown (yellow ring), and the round does not count
          var missed = btns.filter(function (b) { return b._th.t && !b.classList.contains('is-found'); });
          missed.forEach(function (b) { b.classList.add('is-shown'); });
          var ok = !missed.length && misses <= sp.miss && hints <= 1;
          if (ok) good++;
          hintBtn.remove(); if (doneBtn) doneBtn.remove();
          if (pressed && missed.length) {
            ctx.setStatus('היו ' + total + '. ' + (missed.length === 1 ? 'אחד לא נמצא' : missed.length + ' לא נמצאו') + ' (מסומנים בצהוב): ' + missed.map(function (b) { return b._th.it.name; }).join(', '));
            ctx.feedback(false, 'כמעט! חסרו ' + missed.length).then(function () { return ctx.next(round >= ROUNDS ? 'לסיכום' : 'הבנתי, ממשיכים', acts); }).then(next);
            return;
          }
          if (ok) { ctx.feedback(true).then(function () { return ctx.wait(ctx.SOLVED_MS); }).then(next); return; }
          // all found, after mistakes or with hints: a success all the same (user: gentle, a happy sound); on after a tap
          ctx.cheer('כל הכבוד, מצאתם את כולם! 👏 בפעם הבאה ' + (misses > sp.miss ? 'בודקים כל אחד לפני הלחיצה' : 'ננסה עם פחות רמזים') + ', כדי שייספר');
          ctx.next(round >= ROUNDS ? 'לסיכום' : 'ממשיכים ←', acts).then(next);
        }
      }

      next();
    }
  });
})();
