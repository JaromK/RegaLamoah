/* עקבו אחרי הדגים — follow a few marked fish while they all swim (attention, object tracking). */
(function () {
  'use strict';

  var ROUNDS = 3; // user: at most 3 ponds per level

  // Per level (1–50): fish in the pond, how many to follow (k), swim time (ms), speed (share of the pond width per
  // second) and gentle wandering. User: one fish to follow in levels 1–10, two in 11–20 (then 3, 4, and 5 from 46);
  // within each ten the pond fills up and the swims get longer and twistier. From 36 a fish now and then turns right
  // round (uturn = chance per second), from 41 the water clouds over for a second (murk times, fish dimmed to `dim`).
  var LEVELS = [
    { n: 4, k: 1, ms: 4000, speed: 0.14, wander: 0 }, // 1
    { n: 4, k: 1, ms: 4500, speed: 0.15, wander: 0 }, // 2
    { n: 5, k: 1, ms: 4500, speed: 0.15, wander: 0 }, // 3
    { n: 5, k: 1, ms: 5000, speed: 0.16, wander: 0 }, // 4
    { n: 6, k: 1, ms: 5000, speed: 0.16, wander: 0 }, // 5
    { n: 6, k: 1, ms: 5500, speed: 0.17, wander: 0 }, // 6
    { n: 6, k: 1, ms: 6000, speed: 0.17, wander: 0.3 }, // 7
    { n: 7, k: 1, ms: 6000, speed: 0.18, wander: 0.4 }, // 8
    { n: 7, k: 1, ms: 6500, speed: 0.18, wander: 0.5 }, // 9
    { n: 8, k: 1, ms: 7000, speed: 0.19, wander: 0.6 }, // 10
    { n: 5, k: 2, ms: 5000, speed: 0.16, wander: 0 }, // 11
    { n: 6, k: 2, ms: 5500, speed: 0.17, wander: 0.2 }, // 12
    { n: 6, k: 2, ms: 6000, speed: 0.17, wander: 0.3 }, // 13
    { n: 6, k: 2, ms: 6500, speed: 0.18, wander: 0.4 }, // 14
    { n: 7, k: 2, ms: 6500, speed: 0.18, wander: 0.5 }, // 15
    { n: 7, k: 2, ms: 7000, speed: 0.19, wander: 0.6 }, // 16
    { n: 7, k: 2, ms: 7500, speed: 0.19, wander: 0.7 }, // 17
    { n: 8, k: 2, ms: 7500, speed: 0.2, wander: 0.8 }, // 18
    { n: 8, k: 2, ms: 8000, speed: 0.2, wander: 0.9 }, // 19
    { n: 8, k: 2, ms: 8500, speed: 0.21, wander: 1 }, // 20
    { n: 7, k: 3, ms: 7000, speed: 0.2, wander: 0.6 }, // 21
    { n: 7, k: 3, ms: 7500, speed: 0.2, wander: 0.7 }, // 22
    { n: 8, k: 3, ms: 7500, speed: 0.21, wander: 0.8 }, // 23
    { n: 8, k: 3, ms: 8000, speed: 0.21, wander: 0.9 }, // 24
    { n: 8, k: 3, ms: 8500, speed: 0.21, wander: 1 }, // 25
    { n: 8, k: 3, ms: 9000, speed: 0.22, wander: 1.1 }, // 26
    { n: 8, k: 3, ms: 9500, speed: 0.22, wander: 1.1 }, // 27
    { n: 8, k: 3, ms: 10000, speed: 0.22, wander: 1.2 }, // 28
    { n: 8, k: 3, ms: 10500, speed: 0.22, wander: 1.3 }, // 29
    { n: 8, k: 3, ms: 11000, speed: 0.22, wander: 1.3 }, // 30
    { n: 8, k: 4, ms: 9000, speed: 0.22, wander: 1 }, // 31
    { n: 8, k: 4, ms: 9500, speed: 0.22, wander: 1.1 }, // 32
    { n: 8, k: 4, ms: 10000, speed: 0.22, wander: 1.2 }, // 33
    { n: 8, k: 4, ms: 10500, speed: 0.22, wander: 1.3 }, // 34
    { n: 8, k: 4, ms: 11000, speed: 0.22, wander: 1.4 }, // 35
    { n: 8, k: 4, ms: 10000, speed: 0.22, wander: 1.3, uturn: 0.05 }, // 36
    { n: 8, k: 4, ms: 10500, speed: 0.22, wander: 1.4, uturn: 0.06 }, // 37
    { n: 8, k: 4, ms: 11000, speed: 0.22, wander: 1.5, uturn: 0.07 }, // 38
    { n: 8, k: 4, ms: 11500, speed: 0.22, wander: 1.6, uturn: 0.08 }, // 39
    { n: 8, k: 4, ms: 12000, speed: 0.22, wander: 1.7, uturn: 0.08 }, // 40
    { n: 8, k: 4, ms: 11000, speed: 0.22, wander: 1.5, uturn: 0.06, murk: 1, dim: 0.35 }, // 41
    { n: 8, k: 4, ms: 11500, speed: 0.22, wander: 1.6, uturn: 0.07, murk: 1, dim: 0.35 }, // 42
    { n: 8, k: 4, ms: 12000, speed: 0.22, wander: 1.6, uturn: 0.08, murk: 1, dim: 0.3 }, // 43
    { n: 8, k: 4, ms: 12500, speed: 0.22, wander: 1.7, uturn: 0.08, murk: 1, dim: 0.3 }, // 44
    { n: 8, k: 4, ms: 13000, speed: 0.22, wander: 1.8, uturn: 0.08, murk: 1, dim: 0.25 }, // 45
    { n: 8, k: 5, ms: 12000, speed: 0.22, wander: 1.6, uturn: 0.08, murk: 1, dim: 0.3 }, // 46
    { n: 8, k: 5, ms: 12500, speed: 0.22, wander: 1.7, uturn: 0.09, murk: 2, dim: 0.3 }, // 47
    { n: 8, k: 5, ms: 13000, speed: 0.22, wander: 1.8, uturn: 0.09, murk: 2, dim: 0.25 }, // 48
    { n: 8, k: 5, ms: 14000, speed: 0.22, wander: 1.9, uturn: 0.1, murk: 2, dim: 0.2 }, // 49
    { n: 8, k: 5, ms: 15000, speed: 0.22, wander: 2.0, uturn: 0.1, murk: 2, dim: 0.2 } // 50
  ];
  /* 51–100 (user: a bigger aquarium rather than more fish to follow): still 5 to follow, among 9 then 10 fish, in a
     pond that takes all the free room of the screen (big), with longer and darker swims */
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push(L5 <= 75 ? { n: 9, k: 5, ms: 16000, speed: 0.23, wander: 2.0, uturn: 0.11, murk: 3, dim: 0.18, big: true }
    : { n: 10, k: 5, ms: 17000, speed: 0.24, wander: 2.1, uturn: 0.12, murk: 3, dim: 0.15, big: true });

  var STEP_MS = 550; // reduced motion: show a new position only this often

  function reducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  var css = [
    /* --ff-ar (width / height) is set per level: the pond grows taller as fish are added, up to the free screen height */
    '.ff-pond{--ff-ar:4/3;position:relative;width:100%;max-width:30rem;aspect-ratio:var(--ff-ar);',
    'max-height:calc(100svh - 22.5rem);border-radius:var(--radius);',
    'background:var(--attention-soft);border:2px solid var(--line);overflow:hidden;touch-action:manipulation;}',
    '.ff-fish{position:absolute;top:0;left:0;display:grid;place-items:center;padding:0;border-radius:50%;',
    'border:3px solid transparent;background:transparent;cursor:pointer;will-change:transform;',
    'transition:background-color .25s,border-color .25s;}',
    '.ff-fish.ff-settle{transition:transform .45s ease,background-color .25s,border-color .25s;}',
    '.ff-fish:disabled{cursor:default;}',
    '.ff-body{display:block;line-height:1;pointer-events:none;}',
    '.ff-fish.ff-target{background:var(--sun);border-color:var(--sun);}',
    '.ff-fish.ff-picked{background:var(--surface);border-color:var(--attention);}',
    '.ff-fish.is-correct{background:var(--good-soft);border-color:var(--good);}',
    '.ff-fish.is-wrong{background:var(--bad-soft);border-color:var(--bad);}',
    '.ff-fish.ff-missed{background:var(--sun-soft);border:3px dashed var(--sun);}',
    '.ff-mark{position:absolute;top:-.35rem;inset-inline-end:-.35rem;min-width:1.5rem;height:1.5rem;border-radius:999px;',
    'display:grid;place-items:center;font-size:1rem;font-weight:900;background:var(--surface);color:var(--ink);',
    'border:2px solid currentColor;pointer-events:none;}',
    '.ff-fish.is-correct .ff-mark{color:var(--good);}',
    '.ff-fish.is-wrong .ff-mark{color:var(--bad);}',
    '.ff-body{transition:opacity .35s;}',
    '.ff-pond.ff-murky{background:var(--surface-2);}',
    '.ff-pond.ff-murky .ff-body{opacity:var(--ff-dim,.3);}',
    '.ff-count{font-size:1.2rem;font-weight:700;text-align:center;font-variant-numeric:tabular-nums;}'
  ].join('');

  BrainGames.register({
    id: 'follow-fish',
    maxLevel: 100,
    name: 'עקבו אחרי הדגים',
    skill: 'attention',
    startLevel: 1,
    tagline: 'עקבו בעיניים אחרי הדגים המסומנים',
    benefit: 'קשב מתמשך ומעקב אחרי כמה דברים יחד',
    instructions: [
      'דג אחד (וברמות הבאות כמה דגים) יסומן בצהוב. זכרו אותו ולחצו "מוכנים".',
      'כל הדגים ייראו אותו דבר וישחו לאט בבריכה. עקבו בעיניים אחרי הדגים שלכם.',
      'כשהדגים יעצרו, לחצו על הדגים שעקבתם אחריהם.',
      'אין מגבלת זמן לבחירה. קחו את הזמן.',
      'ברמות הגבוהות דג מסתובב לפעמים פתאום, והמים נעשים עכורים לרגע. המשיכו לעקוב בעיניים.'
    ],
    css: css,
    tutorial: BrainGames.memoryTutorial('דג אחד מסומן בצהוב, ואז כל הדגים נראים אותו דבר ושוחים. עוקבים בעיניים אחרי הדג שלכם, ובסוף לוחצים עליו.',
      'הסתכלו איזה דג מסומן, ולחצו "מוכנים". אחר כך עקבו אחריו בעיניים.', 'לחצו על הדג שעקבתם אחריו (הוא מסומן).',
      'נכון! עוקבים בעיניים בלי למצמץ. ברמות הבאות יהיו שני דגים לעקוב אחריהם.', { multi: true }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var N = spec.n, K = spec.k;
      var calm = reducedMotion();

      var round = 0;
      var score = 0;
      var rafId = null;
      var dead = false;

      function stopLoop() {
        if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; }
      }

      function nextRound() {
        if (dead || !ctx.isActive()) return;
        if (round >= ROUNDS) {
          ctx.finish({
            correct: score,
            total: ROUNDS,
            note: 'עקבתם נכון ' + score + ' מתוך ' + ROUNDS + ' פעמים אחרי ' +
              (K === 1 ? 'דג אחד' : K + ' דגים') + ' מתוך ' + N
          });
          return;
        }
        round++;
        ctx.setProgress(round, ROUNDS);
        playRound();
      }

      function playRound() {
        root.innerHTML = '';
        stopLoop();

        // same water per fish at every level: 4 fish get a 4:3 pond, each extra fish adds height
        var pond = el('div', { class: 'ff-pond', role: 'group', 'aria-label': 'בריכה', style: { '--ff-ar': String(Math.min(4 / 3, 12 / (3 * Math.max(4, N)))) } });
        var countLine = el('p', { class: 'ff-count', 'aria-live': 'polite' }, '');
        var readyBtn = el('button', { class: 'btn btn-primary btn-lg', type: 'button' }, 'מוכנים');
        var actions = el('div', { class: 'g-actions' }, readyBtn);
        root.appendChild(pond);
        root.appendChild(countLine);
        root.appendChild(actions);
        // 51–100: the pond grows to fill the screen (wider on a computer, all the free height on a phone)
        if (spec.big && !ctx.tutorial) {
          var h0 = pond.clientHeight;
          pond.style.maxWidth = window.innerWidth >= 900 ? '50rem' : 'none';
          pond.style.maxHeight = 'none'; pond.style.aspectRatio = 'auto'; pond.style.height = h0 + 'px';
          var st = getComputedStyle(root), app = document.querySelector('.app');
          var below = parseFloat(st.paddingBottom) + 2 + (app ? parseFloat(getComputedStyle(app).paddingBottom) : 0) + 30; // (+ a two-line count)
          var free = Math.floor(window.innerHeight - (actions.getBoundingClientRect().bottom + window.scrollY) - below);
          if (free > 0) pond.style.height = (h0 + free) + 'px';
        }

        var W = pond.clientWidth || 300;
        var H = pond.clientHeight || Math.round(W * 0.75);
        // Hit area at least 48px (easy to tap), small next to the pond, so the fish have room to swim among each other
        var size = Math.max(48, Math.min(60, Math.floor(W / 6.2)));
        var r = size / 2;
        var speed = spec.speed * W; // px per second

        var targets = {};
        ctx.shuffle(range(N)).slice(0, K).forEach(function (i) { targets[i] = true; });

        var fish = placeFish(N, W, H, r).map(function (p, i) {
          var a = Math.random() * Math.PI * 2;
          var btn = el('button', {
            class: 'ff-fish', type: 'button', disabled: true, 'aria-label': 'דג', 'data-tut': ctx.tutorial && targets[i] ? 'answer' : null,
            style: { width: size + 'px', height: size + 'px' },
            onclick: function () { onTap(i); }
          }, el('span', { class: 'ff-body', 'aria-hidden': 'true', style: { fontSize: Math.round(size * 0.62) + 'px' } }, '🐟'));
          pond.appendChild(btn);
          return { x: p.x, y: p.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, turn: 0, btn: btn, body: btn.firstChild };
        });
        render();

        // Study phase: the marked fish are shown until the player is ready.
        ctx.setStatus(K === 1 ? 'זכרו את הדג הצהוב' : 'זכרו את ' + K + ' הדגים הצהובים');
        countLine.textContent = K === 1 ? 'עקבו אחרי דג אחד' : 'עקבו אחרי ' + K + ' דגים';
        fish.forEach(function (f, i) { if (targets[i]) f.btn.classList.add('ff-target'); });

        var started = false;
        readyBtn.addEventListener('click', function () {
          if (started) return;
          started = true;
          actions.hidden = true;
          fish.forEach(function (f) { f.btn.classList.remove('ff-target'); });
          ctx.setStatus(K === 1 ? 'עקבו בעיניים אחרי הדג שלכם' : 'עקבו בעיניים אחרי הדגים שלכם');
          countLine.textContent = 'הדגים שוחים…';
          ctx.wait(700).then(swim);
        });
        ctx.studyTimer(readyBtn, 4000 + 1000 * K);

        function render() {
          fish.forEach(function (f) {
            f.btn.style.transform = 'translate(' + (f.x - r).toFixed(1) + 'px,' + (f.y - r).toFixed(1) + 'px)';
            // The emoji faces left; mirror it when swimming right.
            f.body.style.transform = f.vx > 0 ? 'scaleX(-1)' : 'none';
          });
        }

        function physics(dt) { // dt in seconds
          fish.forEach(function (f) {
            if (spec.wander) {
              // a slowly drifting turn rate keeps the path smooth
              f.turn += (Math.random() - 0.5) * 4 * dt;
              f.turn = Math.max(-spec.wander, Math.min(spec.wander, f.turn));
              var c = Math.cos(f.turn * dt), s = Math.sin(f.turn * dt);
              var vx = f.vx * c - f.vy * s;
              f.vy = f.vx * s + f.vy * c;
              f.vx = vx;
            }
            // 36+: now and then a fish turns right round (same speed, new direction)
            if (spec.uturn && Math.random() < spec.uturn * dt) { f.vx = -f.vx; f.vy = -f.vy; f.turn = 0; }
            f.x += f.vx * dt;
            f.y += f.vy * dt;
            if (f.x < r) { f.x = r; f.vx = Math.abs(f.vx); }
            if (f.x > W - r) { f.x = W - r; f.vx = -Math.abs(f.vx); }
            if (f.y < r) { f.y = r; f.vy = Math.abs(f.vy); }
            if (f.y > H - r) { f.y = H - r; f.vy = -Math.abs(f.vy); }
          });
          // The fish do not bounce off each other: they swim past (one in front of the other), so their paths cross
          // and the ones to follow mix with the rest. That crossing is what the game trains.
          fish.forEach(function (f) {
            f.x = Math.max(r, Math.min(W - r, f.x));
            f.y = Math.max(r, Math.min(H - r, f.y));
          });
        }

        // 41+: the water clouds over for a second, once or twice, while the fish keep swimming
        var murk = [];
        for (var mi = 0; mi < (spec.murk || 0); mi++) murk.push(spec.ms * (spec.murk === 1 ? 0.5 : mi === 0 ? 0.35 : 0.7));
        if (spec.dim) pond.style.setProperty('--ff-dim', String(spec.dim));
        var murky = false;
        function setMurky(on) {
          if (on === murky) return;
          murky = on;
          pond.classList.toggle('ff-murky', on);
          countLine.textContent = on ? 'המים עכורים לרגע. המשיכו לעקוב' : 'הדגים שוחים…';
        }

        function swim() {
          var elapsed = 0, last = null, sinceDraw = 0;
          function frame(t) {
            rafId = null;
            if (dead || !ctx.isActive()) return;
            // Hidden tabs pause rAF; clamping dt means no jump and no lost swim time.
            var dtMs = last === null ? 16 : Math.max(0, Math.min(50, t - last));
            last = t;
            elapsed += dtMs;
            var steps = Math.max(1, Math.ceil(dtMs / 17));
            for (var s = 0; s < steps; s++) physics(dtMs / 1000 / steps);
            sinceDraw += dtMs;
            if (!calm || sinceDraw >= STEP_MS) { sinceDraw = 0; render(); }
            if (murk.length) setMurky(murk.some(function (m0) { return elapsed >= m0 && elapsed < m0 + 1000; }));
            if (elapsed >= spec.ms) { setMurky(false); render(); settle(); return; }
            rafId = window.requestAnimationFrame(frame);
          }
          rafId = window.requestAnimationFrame(frame);
        }

        // after the swim: fish that ended on top of each other slide gently apart (a short, visible move)
        function settle() {
          var gap = 2 * r + 4, moved = false;
          for (var it = 0; it < 120; it++) {
            var any = false;
            for (var a = 0; a < fish.length; a++) for (var b = a + 1; b < fish.length; b++) {
              var p = fish[a], q = fish[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
              if (d >= gap) continue;
              if (d < 0.01) { dx = 1; dy = 0; d = 1; }
              var push = (gap - d) / 2, nx = dx / d, ny = dy / d;
              p.x -= nx * push; p.y -= ny * push; q.x += nx * push; q.y += ny * push; any = true;
            }
            fish.forEach(function (f) { f.x = Math.max(r, Math.min(W - r, f.x)); f.y = Math.max(r, Math.min(H - r, f.y)); });
            if (!any) break;
            moved = true;
          }
          if (!moved) { stopSwim(); return; }
          fish.forEach(function (f) { f.btn.classList.add('ff-settle'); });
          render();
          ctx.wait(500).then(function () { fish.forEach(function (f) { f.btn.classList.remove('ff-settle'); }); stopSwim(); });
        }

        var picked = {};
        var pickedCount = 0;
        var accepting = false;

        function stopSwim() {
          ctx.setStatus(K === 1 ? 'לחצו על הדג שעקבתם אחריו' : 'לחצו על ' + K + ' הדגים שעקבתם אחריהם');
          updateCount();
          fish.forEach(function (f) { f.btn.disabled = false; });
          accepting = true;
        }

        function updateCount() {
          countLine.textContent = 'בחרתם ' + pickedCount + ' מתוך ' + K;
        }

        function onTap(i) {
          if (!accepting) return;
          ctx.sound('tap');
          if (picked[i]) {
            delete picked[i];
            pickedCount--;
            fish[i].btn.classList.remove('ff-picked');
          } else {
            picked[i] = true;
            pickedCount++;
            fish[i].btn.classList.add('ff-picked');
          }
          updateCount();
          if (pickedCount >= K) check();
        }

        function check() {
          accepting = false;
          fish.forEach(function (f) { f.btn.disabled = true; });
          ctx.wait(400).then(function () {
            var hits = 0;
            fish.forEach(function (f, i) {
              f.btn.classList.remove('ff-picked');
              var mark = null;
              if (picked[i] && targets[i]) { f.btn.classList.add('is-correct'); mark = '✓'; hits++; }
              else if (picked[i]) { f.btn.classList.add('is-wrong'); mark = '✗'; }
              else if (targets[i]) { f.btn.classList.add('ff-missed'); }
              if (mark) f.btn.appendChild(el('span', { class: 'ff-mark', 'aria-hidden': 'true' }, mark));
            });
            var ok = hits === K;
            if (ok) score++;
            countLine.textContent = 'מצאתם ' + hits + ' מתוך ' + K;
            ctx.setStatus(ok ? 'מצוין!' : (K === 1 ? 'המסגרת המקווקוות: הדג שלכם' : 'המסגרת המקווקוות: הדגים שלכם'));
            return ctx.feedback(ok, ok ? undefined : 'מצאתם ' + hits + ' מתוך ' + K).then(function () { return ok; });
          }).then(function (ok) {
            return ok ? ctx.wait(1300) : ctx.next(null, actions); // the button takes the row of "זכרתי", so the page keeps its height
          }).then(nextRound);
        }
      }

      nextRound();

      return function cleanup() {
        dead = true;
        stopLoop();
      };
    }
  });

  function range(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    return a;
  }

  // Random spots that don't overlap; falls back to an even spread.
  function placeFish(n, W, H, r) {
    for (var attempt = 0; attempt < 60; attempt++) {
      var pts = [];
      for (var tries = 0; tries < 400 && pts.length < n; tries++) {
        var p = { x: r + Math.random() * (W - 2 * r), y: r + Math.random() * (H - 2 * r) };
        var ok = pts.every(function (q) {
          var dx = p.x - q.x, dy = p.y - q.y;
          return dx * dx + dy * dy >= (2 * r + 6) * (2 * r + 6);
        });
        if (ok) pts.push(p);
      }
      if (pts.length === n) return pts;
    }
    var cols = Math.ceil(Math.sqrt(n * W / H)), rows = Math.ceil(n / cols);
    var out = [];
    for (var i = 0; i < n; i++) {
      out.push({
        x: r + (W - 2 * r) * ((i % cols) + 0.5) / cols,
        y: r + (H - 2 * r) * (Math.floor(i / cols) + 0.5) / rows
      });
    }
    return out;
  }
})();
