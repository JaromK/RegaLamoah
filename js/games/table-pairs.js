/* זוגות על השולחן — picture tiles piled on a table, in one to four layers. Take away two tiles with the same picture,
   but only free ones: nothing lies on the tile, and its right or its left side is open. The board is built backwards
   from an empty table, so it can always be cleared; choosing which pair to take first is the thinking. At the low
   levels the tiles that are not free look pale. Undo, start over, a hint that points at a picture whose pair is free.
   Attention and planning. Untimed. */
(function () {
  'use strict';

  // clear pictures that do not look alike (elderly players: no near-identical emoji)
  var PICS = ['🍎', '🍌', '🍇', '🍓', '🍉', '🥕', '🌽', '🐶', '🐱', '🐟', '🐢', '🦋', '🌻', '🌹', '⭐', '🌙', '☀️', '🎈',
    '🎁', '⚽', '🚗', '🚲', '⏰', '🔑', '📚', '☂️', '🎩', '👓', '🏠', '🐔', '🍄', '🔔'];

  /* layers: [cols, rows] of each layer from the table up, each centred on the one below.
     dim: the tiles that are not free look grey and faded (every level: players must see what they may take). quads: how many pictures come on 4 tiles (two pairs). */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    if (L > 50) {
      return L <= 75 ? { level: L, layers: [[6, 5], [4, 3], [2, 1]], dim: true, quads: 99, rounds: 1 }
        : { level: L, layers: [[6, 6], [4, 4], [2, 2]], dim: true, quads: 99, rounds: 1 };
    }
    if (L <= 5) return { level: L, layers: [[4, 3]], dim: true, quads: 0, rounds: 2 };
    if (L <= 12) return { level: L, layers: [[5, 4]], dim: true, quads: 0, rounds: 2 };
    if (L <= 20) return { level: L, layers: [[4, 4], [2, 2]], dim: true, quads: 0, rounds: 2 };
    if (L <= 30) return { level: L, layers: [[6, 4], [4, 2]], dim: true, quads: 2, rounds: 1 };
    if (L <= 40) return { level: L, layers: [[6, 4], [4, 2], [2, 1]], dim: true, quads: 4, rounds: 1 };
    return { level: L, layers: [[6, 5], [4, 3], [2, 1]], dim: true, quads: 8, rounds: 1 };
  }

  function key(c, r, z) { return c + ',' + r + ',' + z; }
  // the index of the tile at each place (for the free test)
  function placeMap(tiles) { var m = {}; tiles.forEach(function (t, i) { m[key(t.c, t.r, t.z)] = i; }); return m; }
  function isFree(tiles, at, alive, i) {
    var t = tiles[i];
    function here(c, r, z) { var j = at[key(c, r, z)]; return j !== undefined && alive[j]; }
    if (here(t.c, t.r, t.z + 1)) return false;
    return !here(t.c - 1, t.r, t.z) || !here(t.c + 1, t.r, t.z);
  }
  function freeList(tiles, at, alive) {
    var out = [];
    for (var i = 0; i < tiles.length; i++) if (alive[i] && isFree(tiles, at, alive, i)) out.push(i);
    return out;
  }

  /* Built backwards: from the full pile, take away two free tiles again and again; each two taken together get the
     same picture. Taking them in the opposite order clears the table, so every board can be solved. */
  function makePuzzle(sp, rnd) {
    var W = sp.layers[0][0], H = sp.layers[0][1], tiles = [];
    sp.layers.forEach(function (ly, z) {
      var c0 = (W - ly[0]) / 2, r0 = (H - ly[1]) / 2;
      for (var r = 0; r < ly[1]; r++) for (var c = 0; c < ly[0]; c++) tiles.push({ c: c0 + c, r: r0 + r, z: z, p: -1 });
    });
    var at = placeMap(tiles), alive = tiles.map(function () { return true; }), pairs = [];
    for (var left = tiles.length; left > 0; left -= 2) {
      var F = freeList(tiles, at, alive);
      if (F.length < 2) return null;
      var a = F.splice(rnd.randInt(0, F.length - 1), 1)[0], b = F[rnd.randInt(0, F.length - 1)];
      alive[a] = alive[b] = false;
      pairs.push([a, b]);
    }
    // pictures: some pictures on two pairs (4 tiles), so the player has to choose which two to take
    var nPairs = pairs.length, quads = Math.min(sp.quads, Math.floor(nPairs / 2));
    var nPics = nPairs - quads;
    var pics = rnd.shuffle(PICS.slice()).slice(0, nPics), ofPair = [];
    for (var k = 0; k < nPics; k++) ofPair.push(k);
    for (k = 0; k < quads; k++) ofPair.push(k);
    ofPair = rnd.shuffle(ofPair);
    pairs.forEach(function (pr, k) { tiles[pr[0]].p = ofPair[k]; tiles[pr[1]].p = ofPair[k]; });
    return { W: W, H: H, Z: sp.layers.length, tiles: tiles, pics: pics, dim: sp.dim };
  }

  /* can the tiles still alive be cleared? (depth-first, remembers dead ends; gives up after `limit` steps → null) */
  function solve(P, alive, limit) {
    var at = placeMap(P.tiles), dead = {}, steps = 0, first = null;
    function go(alv, depth) {
      if (++steps > limit) throw 'limit';
      var k = alv.map(function (x) { return x ? 1 : 0; }).join('');
      if (dead[k]) return false;
      if (alv.indexOf(true) === -1) return true;
      var F = freeList(P.tiles, at, alv), by = {};
      F.forEach(function (i) { (by[P.tiles[i].p] = by[P.tiles[i].p] || []).push(i); });
      var moves = [];
      Object.keys(by).forEach(function (p) {
        var L = by[p];
        for (var x = 0; x < L.length; x++) for (var y = x + 1; y < L.length; y++) moves.push([L[x], L[y]]);
      });
      for (var m = 0; m < moves.length; m++) {
        var nx = alv.slice(); nx[moves[m][0]] = nx[moves[m][1]] = false;
        if (go(nx, depth + 1)) { if (!depth) first = moves[m]; return true; }
      }
      dead[k] = true;
      return false;
    }
    try { return go(alive.slice(), 0) ? (first || []) : false; } catch (e) { return null; }
  }

  var css = [
    '.tp-wrap{--tw:3.4rem;--th:calc(var(--tw) * 1.2);--off:calc(var(--tw) * .2);position:relative;flex:none;direction:ltr;margin-inline:auto;',
    'width:calc(var(--w) * var(--tw) + var(--z) * var(--off));height:calc(var(--h) * var(--th) + var(--z) * var(--off));}',
    '.tp-tile{position:absolute;box-sizing:border-box;width:calc(var(--tw) - 2px);height:calc(var(--th) - 2px);padding:0;margin:0;',
    'border:2px solid #b9a57f;border-radius:10px;background:#fffaf0;cursor:pointer;display:grid;place-items:center;font:inherit;',
    'font-size:calc(var(--tw) * .62);line-height:1;box-shadow:3px 4px 0 #b9a57f, 4px 6px 6px rgba(60,40,10,.25);',
    'transition:transform .12s ease-out, opacity .25s;-webkit-user-select:none;user-select:none;}',
    // each layer up stands higher: a warmer face and a deeper shadow, so the pile reads as a pile
    '.tp-tile.tp-z1{background:#fff1d2;box-shadow:3px 4px 0 #a8916a, 7px 10px 10px rgba(60,40,10,.35);}',
    '.tp-tile.tp-z2{background:#ffe7b5;box-shadow:3px 4px 0 #9a8158, 9px 13px 13px rgba(60,40,10,.4);}',
    '.tp-tile.tp-z3{background:#ffdd9a;box-shadow:3px 4px 0 #8c7350, 11px 16px 16px rgba(60,40,10,.45);}',
    '.tp-tile:focus-visible{outline:4px solid var(--focus);outline-offset:1px;}',
    // a tile that is not free: grey, flat (no lift) and its picture faded, plain at a glance at every level
    '.tp-tile.is-pale{background:#d3cec6;border-color:#a39c91;box-shadow:2px 2px 0 #a39c91;}',
    '.tp-tile.is-pale > span{opacity:.4;filter:grayscale(1);}',
    '.tp-tile.is-sel{background:var(--c-yellow-soft);border-color:var(--c-yellow);border-width:4px;transform:translate(-2px,-4px);}',
    '.tp-acts .btn.is-tip,.g-actions .btn.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.tp-tile.is-tip{border-color:var(--c-purple);border-width:4px;box-shadow:0 0 0 4px var(--c-purple), 4px 6px 6px rgba(60,40,10,.25);}',
    '.tp-tile.is-no{animation:tp-shake .35s;border-color:var(--c-red);}',
    '.tp-tile.is-gone{opacity:0;pointer-events:none;visibility:hidden;}',
    '@keyframes tp-shake{25%{transform:translateX(-5px);}75%{transform:translateX(5px);}}',
    '.tp-count{flex:none;align-self:center;padding:.3rem .6rem;border-radius:999px;background:var(--c-blue-soft);font-weight:800;font-size:1.05rem;white-space:nowrap;}',
    '.tp-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.tp-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '@media (prefers-reduced-motion: reduce){.tp-tile{transition:none;}.tp-tile.is-no{animation:none;}}'
  ].join('');

  BrainGames.register({
    id: 'table-pairs',
    name: 'זוגות על השולחן',
    skill: 'fun',
    isNew: true,
    maxLevel: 100,
    tagline: 'הורידו מהשולחן זוגות של אריחים עם אותה תמונה, רק אריחים פנויים',
    benefit: 'קשב, סריקה מהירה ותכנון קדימה',
    instructions: [
      'על השולחן ערימה של אריחים עם תמונות. לחצו על שני אריחים עם אותה תמונה, והם יורדים מהשולחן.',
      'אפשר לקחת רק אריח פנוי: אין עליו אריח אחר, והצד הימני או השמאלי שלו פתוח.',
      'כשיש כמה אריחים עם אותה תמונה, חשבו איזה זוג לקחת קודם: אריח שמסתיר אחרים כדאי לפנות מוקדם.',
      'אריח שאינו פנוי נראה אפור וחיוור. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // a row of 4 on the table and 2 on top of the middle two: 🍎 on top + 🍎 at the end, 🐟 likewise, ⭐ ⭐ under them
      puzzle: { W: 4, H: 1, Z: 2, dim: true, pics: ['🍎', '🐟', '⭐'],
        tiles: [{ c: 0, r: 0, z: 0, p: 0 }, { c: 1, r: 0, z: 0, p: 2 }, { c: 2, r: 0, z: 0, p: 2 }, { c: 3, r: 0, z: 0, p: 1 },
          { c: 1, r: 0, z: 1, p: 0 }, { c: 2, r: 0, z: 1, p: 1 }] },
      steps: [
        { say: 'מורידים מהשולחן זוגות של אריחים עם אותה תמונה. אבל רק אריח פנוי: אין עליו אריח, והצד הימני או השמאלי שלו פתוח.', show: '.tp-wrap' },
        { say: 'ה-🍎 המסומן מונח למעלה, ואין עליו כלום: הוא פנוי. לחצו עליו.',
          tap: function (b) { return b.querySelectorAll('.tp-tile')[4]; },
          wait: function (b) { return b.querySelectorAll('.tp-tile')[4].classList.contains('is-sel'); } },
        { say: 'ועכשיו ה-🍎 השני, בקצה השורה: אין עליו אריח, והצד שלו פתוח, אז גם הוא פנוי.',
          tap: function (b) { return b.querySelectorAll('.tp-tile')[0]; },
          why: 'נכון! שני ה-🍎 ירדו. ה-⭐ שהיה מתחת ל-🍎 התגלה.' },
        { say: 'עכשיו ה-🐟: לחצו על ה-🐟 שלמעלה…',
          tap: function (b) { return b.querySelectorAll('.tp-tile')[5]; },
          wait: function (b) { return b.querySelectorAll('.tp-tile')[5].classList.contains('is-sel'); } },
        { say: '…ועל ה-🐟 שבקצה השני.',
          tap: function (b) { return b.querySelectorAll('.tp-tile')[3]; },
          why: 'יפה! עכשיו שני ה-⭐ פנויים: אין עליהם כלום, ולכל אחד צד פתוח.' },
        { say: 'לחצו על שני ה-⭐, אחד אחרי השני.',
          tap: function (b) { var t = b.querySelector('.tp-tile:not(.is-gone):not(.is-sel)'); return t; },
          wait: function (b) { return !b.querySelector('.tp-tile:not(.is-gone)'); },
          why: 'כל הכבוד! השולחן ריק. בלוחות הבאים יש כמה שכבות, וחשוב לבחור איזה זוג לקחת קודם.' }
      ]
    },
    _model: { spec: spec, makePuzzle: makePuzzle, solve: solve, freeList: freeList, placeMap: placeMap },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פיניתם ' + good + ' מתוך ' + ROUNDS + ' שולחנות בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? JSON.parse(JSON.stringify(ctx.tutorial.puzzle)) // the guided round's own board
          : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, null, 50); // not a riddle played lately
        play(P);
      }

      var START = 'לחצו על שני אריחים פנויים עם אותה תמונה';
      function play(P) {
        root.innerHTML = '';
        root.__tp = P; // read by the automated tests
        var T = P.tiles, at = placeMap(T), alive = T.map(function () { return true; });
        var sel = -1, tip = -1, past = [], done = false, hints = 0, stuckSaid = false;
        var tiles = T.map(function (t, i) {
          return el('button', { class: 'tp-tile' + (t.z ? ' tp-z' + t.z : ''), type: 'button', 'aria-label': 'אריח', 'data-i': i,
            style: { left: 'calc(' + t.c + ' * var(--tw) + ' + (P.Z - 1 - t.z) + ' * var(--off))', top: 'calc(' + t.r + ' * var(--th) + ' + (P.Z - 1 - t.z) + ' * var(--off))', zIndex: 1 + t.z * 10 },
            onclick: function () { tap(i); } }, el('span', null, P.pics[t.p]));
        });
        var wrap = el('div', { class: 'tp-wrap', style: { '--w': P.W, '--h': P.H, '--z': P.Z - 1 } }, tiles);
        var countEl = el('span', { class: 'tp-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var acts = el('div', { class: 'g-actions tp-acts' }, [countEl, hintBtn, undoBtn, resetBtn]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        root.appendChild(el('div', { class: 'g-side' }, [acts]));
        ctx.setStatus(START);
        draw();
        var across = P.W + (P.Z - 1) * 0.2;
        setTimeout(function () { ctx.fitSize(wrap, '--tw', 'min(calc((100vw - 2rem) / ' + across + '), 6rem)', 34); }, 0);

        function draw() {
          var left = 0;
          tiles.forEach(function (b, i) {
            var free = alive[i] && isFree(T, at, alive, i);
            b.classList.toggle('is-gone', !alive[i]);
            b.classList.toggle('is-pale', !!P.dim && alive[i] && !free);
            b.classList.toggle('is-sel', i === sel);
            b.classList.toggle('is-tip', i === tip || (tip >= 0 && i === tip2));
            b.disabled = done || !alive[i];
            b.setAttribute('aria-label', 'אריח ' + P.pics[T[i].p] + (free ? ', פנוי' : ', חסום'));
            if (alive[i]) left++;
          });
          countEl.textContent = 'נשארו ' + left;
          undoBtn.disabled = done || !past.length;
          resetBtn.disabled = done || !past.length;
          hintBtn.disabled = done;
        }
        function why(i) {
          var t = T[i];
          var onTop = at[key(t.c, t.r, t.z + 1)];
          if (onTop !== undefined && alive[onTop]) return 'על האריח הזה מונח אריח אחר, אז הוא לא פנוי';
          return 'האריח הזה חסום משני הצדדים: גם מימין וגם משמאל יש אריח';
        }
        function tap(i) {
          if (done || !alive[i]) return;
          if (!isFree(T, at, alive, i)) {
            ctx.sound('bad');
            tiles[i].classList.remove('is-no'); void tiles[i].offsetWidth; tiles[i].classList.add('is-no');
            ctx.setStatus(why(i));
            return;
          }
          ctx.sound('tap');
          tip = -1;
          if (sel === i) { sel = -1; draw(); ctx.setStatus(START); return; }
          if (sel < 0) { sel = i; draw(); ctx.setStatus('ועכשיו עוד ' + P.pics[T[i].p] + ' פנוי'); return; }
          if (T[sel].p !== T[i].p) { sel = i; draw(); ctx.setStatus('זו תמונה אחרת. עכשיו נבחר ה-' + P.pics[T[i].p] + ': חפשו עוד אחד פנוי'); return; }
          past.push([sel, i]); undoBtn.classList.remove('is-tip');
          alive[sel] = alive[i] = false; sel = -1;
          ctx.sound('good');
          draw();
          if (alive.indexOf(true) === -1) { solved(); return; }
          var F = freeList(T, at, alive), seen = {}, any = F.some(function (j) { if (seen[T[j].p]) return true; seen[T[j].p] = 1; return false; });
          if (!any) { stuckSaid = true; ctx.setStatus('אין עכשיו זוג פנוי. לחצו "↶ בטל" ונסו לקחת זוג אחר קודם'); }
          else ctx.setStatus(START);
        }
        function undo() {
          if (done || !past.length) return;
          var pr = past.pop(); alive[pr[0]] = alive[pr[1]] = true; sel = -1; tip = -1;
          ctx.sound('tap'); draw();
          if (undoBtn.classList.contains('is-tip') && solve(P, alive, 40000) === false) return; // the hint's "tap ↶ בטל k times" stays
          undoBtn.classList.remove('is-tip'); ctx.setStatus(START);
        }
        function reset() {
          if (done || !past.length) return;
          past = []; alive = T.map(function () { return true; }); sel = -1; tip = -1;
          ctx.sound('tap'); draw(); ctx.setStatus('מתחילים מההתחלה. ' + START);
        }
        function solved() {
          done = true; draw();
          var ok = hints <= 2;
          if (ok) good++;
          ctx.setStatus('השולחן ריק!');
          ctx.feedback(ok || 'fixed', ok ? undefined : 'כל הכבוד, פיניתם! (עם קצת עזרה) 👏').then(function () { return ctx.wait(1200); }).then(nextRound);
        }
        /* a hint: a free pair that keeps the table clearable (purple: both tiles) and why; a dead end: how many times to
           tap "↶ בטל" */
        var tip2 = -1;
        function hint() {
          if (done) return;
          hints++; sel = -1; tip2 = -1;
          var r = solve(P, alive, 40000);
          if (r === false) {
            tip = -1; draw();
            var A = alive.slice(), k = 0;
            for (var q = past.length - 1; q >= 0; q--) { A[past[q][0]] = A[past[q][1]] = true; k++; if (solve(P, A, 40000) !== false) break; }
            undoBtn.classList.add('is-tip');
            ctx.setStatus('רמז: מכאן כבר אי אפשר לפנות את כל השולחן: אריח נשאר מתחת לבן הזוג שלו. לחצו "↶ בטל" ' + (k === 1 ? 'פעם אחת' : k + ' פעמים') + ', ומשם יש דרך.');
            return;
          }
          var pair = r && r.length ? r : null;
          if (!pair) { // the search gave up: any free pair
            var F = freeList(T, at, alive), by = {};
            F.some(function (j) { if (by[T[j].p] !== undefined) { pair = [by[T[j].p], j]; return true; } by[T[j].p] = j; return false; });
          }
          if (!pair) return;
          tip = pair[0]; tip2 = pair[1]; draw();
          var same = freeList(T, at, alive).filter(function (j) { return T[j].p === T[pair[0]].p; }).length;
          ctx.setStatus('רמז: שני האריחים הסגולים (' + P.pics[T[pair[0]].p] + ') הם זוג פנוי: אין עליהם כלום, וצד אחד של כל אחד פתוח' +
            (same > 2 ? '. יש עוד ' + P.pics[T[pair[0]].p] + ' פנוי, אבל הזוג הזה משאיר דרך לפנות את כל השולחן' : '') + '. לחצו על שניהם.');
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
