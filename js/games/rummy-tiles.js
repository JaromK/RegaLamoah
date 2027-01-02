/* רמי אבנים — the tile rummy known as Rummikub, against the computer. Sets on the table: the same number in different
   colours (3–4), or a run of one colour (3 or more). A turn: lay at least one tile of your own, and everything on the
   table must be whole at its end, whoever laid it; or take a tile. The first to lay all wins. The first lay must be
   worth 30. No levels (user, 2026-12-31): numbers up to 13, 14 tiles each, and a computer that plays its best. Simple moves (lay a set, add a tile, split a run, borrow a spare tile) are found one by
   one: the computer plays chains of them, and a hint tells the first. Planning. Untimed. */
(function () {
  'use strict';
  var COL = ['שחור', 'אדום', 'כחול', 'ירוק'];

  var TOP = 13, HAND = 14, OPEN = 30, LOOKS = 160; // the highest number, tiles at the start, worth of the first lay, how far the computer searches
  function N(t) { return Math.floor(t / 10); }        // a tile = number * 10 + colour * 2 + copy; a joker = 1 or 2
  function K(t) { return Math.floor((t % 10) / 2); }
  function J(t) { return t < 10; }
  function deck(top) { var d = [1, 2]; for (var n = 1; n <= top; n++) for (var c = 0; c < 4; c++) d.push(n * 10 + c * 2, n * 10 + c * 2 + 1); return d; }
  // a whole set in its order, with what every tile stands for: { list, val, run } or null
  function arrange(ts, top) {
    if (ts.length < 3) return null;
    var js = ts.filter(J), real = ts.filter(function (t) { return !J(t); }), i;
    if (!real.length) return null;
    var n = N(real[0]), c = K(real[0]);
    if (ts.length <= 4 && real.every(function (t) { return N(t) === n; })) {
      var cs = real.map(K);
      if (cs.every(function (x, i) { return cs.indexOf(x) === i; })) return { list: real.sort(function (a, b) { return a - b; }).concat(js), val: ts.map(function () { return n; }), run: false };
    }
    if (!real.every(function (t) { return K(t) === c; }) || ts.length > top) return null;
    real.sort(function (a, b) { return a - b; }); js = js.slice();
    var list = [real[0]];
    for (i = 1; i < real.length; i++) {
      var gap = N(real[i]) - N(real[i - 1]) - 1; if (gap < 0) return null;
      while (gap-- > 0) { if (!js.length) return null; list.push(js.pop()); }
      list.push(real[i]);
    }
    var a = N(real[0]), b = a + list.length - 1;
    while (js.length) { if (b < top) { list.push(js.pop()); b++; } else if (a > 1) { list.unshift(js.pop()); a--; } else return null; }
    return { list: list, val: list.map(function (_, i) { return a + i; }), run: true };
  }
  function whole(ts, top) { return !!arrange(ts, top); }
  function worthOf(ts, top) { var a = arrange(ts, top); return a ? a.val.reduce(function (x, y) { return x + y; }, 0) : 0; }
  function minus(a, b) { return a.filter(function (x) { return b.indexOf(x) === -1; }); }

  /* all the simple moves: { kind, use: tiles of the rack, take: tiles of the table, to: a set's place or -1 (a new set),
     st: the state after it }. Every one leaves all the sets whole. */
  function steps(st, top, ways) {
    var out = [], jr = st.rack.filter(J), i, n, c;
    function by(list) { var m = {}; list.forEach(function (t) { if (!J(t)) { var k = N(t) * 10 + K(t); if (m[k] === undefined) m[k] = t; } }); return m; }
    var mine = by(st.rack);
    function lay(kind, use, take) {
      var sets = st.sets.map(function (s) { return minus(s, take); }), set = use.concat(take);
      if (!whole(set, top) || (take.length && !sets.every(function (s) { return whole(s, top); }))) return;
      out.push({ kind: kind, use: use, take: take, to: -1, st: { rack: minus(st.rack, use), sets: sets.concat([arrange(set, top).list]) } });
    }
    // sets of the rack alone (with a joker for one missing tile)
    function groups(pool, kind, need) {
      for (n = 1; n <= top; n++) {
        var have = []; for (c = 0; c < 4; c++) if (pool[n * 10 + c] !== undefined) have.push(pool[n * 10 + c]);
        for (var m = 1; m < 16; m++) { var pick = have.filter(function (_, k) { return m & (1 << k); }); if (m >= (1 << have.length)) break; if (pick.length >= 3) need(kind, pick); else if (pick.length === 2 && jr.length && kind === 'group') need(kind, pick.concat([jr[0]])); }
      }
    }
    function runs(pool, kind, need) {
      for (c = 0; c < 4; c++) for (n = 1; n <= top - 2; n++) {
        var set = [], js = jr.slice(0, kind === 'run' ? 1 : 0);
        for (var x = n; x <= top; x++) {
          if (pool[x * 10 + c] !== undefined) set.push(pool[x * 10 + c]); else if (js.length) set.push(js.pop()); else break;
          if (set.length >= 3 && set.length <= 6 && !J(set[set.length - 1])) need(kind, set.slice());
        }
      }
    }
    groups(mine, 'group', function (k, set) { lay(k, set, []); }); runs(mine, 'run', function (k, set) { lay(k, set, []); });
    if (ways >= 2) {
      st.sets.forEach(function (s, k) {
        Object.keys(mine).forEach(function (q) {
          var t = mine[q];
          if (whole(s.concat([t]), top)) { var sets = st.sets.slice(); sets[k] = arrange(s.concat([t]), top).list; out.push({ kind: 'add', use: [t], take: [], to: k, st: { rack: minus(st.rack, [t]), sets: sets } }); return; }
          // a second copy of a number inside a long run: the run becomes two
          for (i = 2; i < s.length - 2; i++) { var tail = s.slice(i + 1); if (tail.length >= 2 && whole(s.slice(0, i + 1), top) && whole([t].concat(tail), top) && !J(s[i]) && N(s[i]) === N(t) && K(s[i]) === K(t)) { lay('split', [t], tail); break; } }
        });
      });
    }
    if (ways >= 3) {
      // spare tiles: the set they leave stays whole
      var spare = [], own = {};
      st.sets.forEach(function (s) { s.forEach(function (t) { if (!J(t) && whole(minus(s, [t]), top)) spare.push(t); }); });
      var sp = by(spare), both = {}, q; for (q in sp) both[q] = sp[q]; for (q in mine) { both[q] = mine[q]; own[mine[q]] = 1; }
      var need = function (kind, set) { var use = set.filter(function (t) { return own[t]; }), take = minus(set, use); if (use.length && take.length && take.length < 3) lay('borrow', use, take); };
      groups(both, 'borrow', need); runs(both, 'borrow', need);
    }
    return out;
  }
  // the chain of moves that lays the most tiles (a joker is kept unless it is needed), within `cap` looks;
  // must: jokers that have to be laid in this turn come before anything else
  function best(st0, top, ways, cap, must) {
    var top1 = { v: 0, way: [] }, seen = {}, looks = 0;
    (function go(st, way, laid, jokers) {
      var v = laid - jokers * 1.6 + (st.rack.length ? 0 : 50);
      if (must) must.forEach(function (t) { if (st.rack.indexOf(t) === -1) v += 100; });
      if (v > top1.v + 1e-9) top1 = { v: v, way: way };
      if (looks++ > cap || !st.rack.length) return;
      steps(st, top, ways).sort(function (a, b) { return b.use.length - a.use.length || a.take.length - b.take.length; }).forEach(function (m) {
        var k = m.st.rack.join() + '|' + m.st.sets.map(function (s) { return s.slice().sort().join('.'); }).sort().join('/');
        if (seen[k]) return; seen[k] = 1;
        go(m.st, way.concat([m]), laid + m.use.length, jokers + m.use.filter(J).length);
      });
    })(st0, [], 0, 0);
    return top1.way;
  }
  // the first lay: sets of the rack alone worth `need` together
  function opening(rack, top, need) {
    var found = null, looks = 0;
    (function go(st, way, sum) {
      if (way.length && sum >= need) { var u = way.reduce(function (a, m) { return a + m.use.length - 1.6 * m.use.filter(J).length; }, 0); if (!found || u > found.u) found = { u: u, way: way }; }
      if (looks++ > 250) return;
      steps(st, top, 1).forEach(function (m) { go(m.st, way.concat([m]), sum + worthOf(m.use, top)); });
    })({ rack: rack, sets: [] }, [], 0);
    return found ? found.way : [];
  }
  function points(rack) { return rack.reduce(function (a, t) { return a + (J(t) ? 30 : N(t)); }, 0); }
  function name(t) { return J(t) ? "ג'וקר" : N(t) + ' ' + COL[K(t)]; }

  var css = [
    '.ru-info{display:flex;justify-content:center;gap:.5rem;font-weight:800;font-size:.98rem;white-space:nowrap;}.ru-info span{padding:0 .6rem;border-radius:999px;border:2px solid var(--line);background:var(--surface);}.ru-info .is-took{border-color:var(--c-yellow);background:var(--c-yellow-soft);}',
    '.ru-table{--th:14rem;--tw:1.72rem;width:100%;max-width:46rem;height:var(--th);overflow-y:auto;box-sizing:border-box;padding:.4rem;border-radius:14px;background:#2e6b4a;display:flex;flex-wrap:wrap;gap:.4rem;align-content:flex-start;justify-content:center;direction:ltr;}',
    '.ru-table.is-many{--tw:1.5rem;gap:.3rem;}',
    '.ru-set{display:flex;gap:1px;padding:3px;border-radius:9px;border:3px solid transparent;background:rgba(255,255,255,.18);cursor:pointer;max-width:100%;}',
    '.ru-set.is-bad{border-color:#ff8a80;background:rgba(215,38,30,.55);}.ru-set.is-go{border-color:#ffd23a;}.ru-set.is-tip,.ru-new.is-tip{border-color:#c9a0ff !important;box-shadow:0 0 0 3px #c9a0ff;}',
    '.ru-tile{display:grid;place-items:center;padding:0;margin:0;border:1.5px solid #6b6252;border-radius:6px;background:#fffaf0;font-family:var(--font-display);font-weight:900;line-height:1;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;}',
    '.ru-tile.c0{color:#1b1b1b;}.ru-tile.c1{color:#d7261e;}.ru-tile.c2{color:#1a5fd6;}.ru-tile.c3{color:#0f7a32;}.ru-tile.cj{color:#8a2fd0;}',
    '.ru-tile i{width:.32em;height:.32em;border-radius:50%;background:currentColor;margin-top:-.1em;}',
    '.ru-set .ru-tile{width:var(--tw);height:calc(var(--tw) * 1.3);font-size:calc(var(--tw) * .68);}.ru-set .ru-tile small{font-size:.55em;}',
    '.ru-tile.is-fresh{background:#ffe9a3;}.ru-tile.is-mine{background:#d5e6ff;}',
    '.ru-tile.is-sel{background:#ffd23a;box-shadow:0 0 0 3px #b07d00;}.ru-tile.is-tip{box-shadow:0 0 0 3px var(--c-purple);border-color:var(--c-purple);background:#eedff9;}',
    '.ru-new{min-height:2.6rem;padding:.2rem .8rem;border-radius:9px;border:3px dashed #cfe6d8;background:rgba(255,255,255,.12);color:#fff;font:inherit;font-weight:800;cursor:pointer;direction:rtl;}.ru-new.is-go{border:3px solid #ffd23a;background:#ffd23a;color:#1b1b1b;}.ru-new:disabled{opacity:.6;cursor:default;}',
    '.ru-rack{--rw:min(2.5rem,calc((100vw - 3.2rem) / 8 - 4px));display:flex;flex-wrap:wrap;gap:4px;justify-content:center;direction:ltr;width:100%;max-width:46rem;}',
    '.ru-rack .ru-tile{width:var(--rw);height:calc(var(--rw) * 1.22);font-size:calc(var(--rw) * .6);border-width:2px;}.ru-rack .ru-tile.is-sel{transform:translateY(-3px);}',
    '.ru-rack.is-many{--rw:min(2.3rem,calc((100vw - 3.2rem) / 10 - 4px));}',
    '.ru-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:30rem;}.ru-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.2rem;font-size:.95rem;white-space:nowrap;min-height:2.8rem;}.ru-acts .btn.is-tip{box-shadow:0 0 0 4px var(--c-purple);}',
    '@media (max-width:345px){.ru-acts .btn{font-size:.82rem;}}',
    '@media (min-width:700px){.ru-table{--tw:2.3rem;}.ru-table.is-many{--tw:2rem;}.ru-rack,.ru-rack.is-many{--rw:2.8rem;}}',
    '.app:has(.ru-table){max-width:56rem;}'
  ].join('');

  BrainGames.register({
    id: 'rummy-tiles',
    name: 'רמי אבנים',
    skill: 'fun',
    isNew: true,
    noLevels: 'match', // no levels; a game ends with a winner
    tagline: 'משחק המספרים והצבעים של ימי שישי, מול המחשב',
    benefit: 'תכנון, גמישות וזיהוי סדרות',
    instructions: [
      'המטרה: להיפטר ראשונים מכל האבנים שלכם. מניחים על השולחן קבוצות של 3 אבנים או יותר.',
      'סדרה: מספרים עוקבים באותו צבע, למשל 5, 6, 7 אדום. שלישייה: אותו מספר בצבעים שונים, למשל 9 שחור, 9 כחול, 9 ירוק (אפשר גם רביעייה).',
      'לחצו על האבנים שלכם שמתאימות, ואז על "קבוצה חדשה". אפשר גם להוסיף אבן לקבוצה שכבר על השולחן: לחצו על האבן, ואז על הקבוצה.',
      'מותר גם לסדר מחדש את השולחן: לחצו על אבן שעל השולחן, ואז על המקום החדש שלה. בסוף התור כל הקבוצות צריכות להיות שלמות.',
      'סיימתם להניח? "סיים תור". אין מה להניח? "קח אבן", והתור עובר.',
      'הקופה נגמרה ואף אחד לא יכול להניח? מנצח מי שנשארו לו פחות נקודות ביד.',
      "יש לכם האבן שהג'וקר שעל השולחן מחליף? צרפו אותה לקבוצה שלו, והג'וקר עובר אליכם. חייבים להניח אותו שוב באותו תור.",
      "ג'וקר (★) מחליף כל אבן. אם הוא נשאר ביד בסוף, הוא נספר כמו 30 נקודות.",
      'המספרים הם מ-1 עד 13, ולכל אחד 14 אבנים בהתחלה. בהנחה הראשונה שלכם צריך לפחות 30 נקודות (סכום המספרים), ורק מהאבנים שלכם. יש "רמז", "↶ בטל" ו"סדר". אין שעון.'
    ],
    css: css,
    // red 5 6 7 and three 2s, and a blue 9 for the run the computer lays
    tutorial: (function () {
      var t = BrainGames.followTutorial('המטרה: להיפטר ראשונים מכל האבנים. מניחים על השולחן קבוצות של 3 אבנים או יותר: סדרה באותו צבע (5, 6, 7 אדום), או אותו מספר בצבעים שונים (2, 2, 2).',
        'לחצו על המקום המסומן.', 'הנחתם את כל האבנים ראשונים, וניצחתם! במשחק עצמו, ההנחה הראשונה צריכה להיות 30 נקודות לפחות, וכשאין מה להניח לוחצים "קח אבן". ג\'וקר (★) מחליף כל אבן.');
      t.puzzle = { rack: [52, 62, 72, 94, 20, 24, 26], cpu: [104, 114, 124, 30, 82], lay: [104, 114, 124] };
      return t;
    })(),
    _model: { deck: deck, arrange: arrange, steps: steps, best: best, opening: opening, whole: whole, worthOf: worthOf, points: points, minus: minus, name: name },
    start: function (root, ctx) {
      var el = ctx.el, T = ctx.tutorial && ctx.tutorial.puzzle, need = T ? 0 : OPEN, top = TOP;
      var d = ctx.shuffle(deck(top));
      var G = { rack: d.splice(0, HAND), cpu: d.splice(0, HAND), pile: d, sets: [], turn: 0, opened: !need, cpuOpened: !need, over: false, busy: false };
      if (T) { G.rack = T.rack.slice(); G.cpu = T.cpu.slice(); G.pile = minus(deck(13), T.rack.concat(T.cpu)).slice(0, 14); }
      root.__ru = G; // read by the guided round and the automated tests
      var base = null, past = [], sel = [], fresh = [], tip = null, hints = 0, passes = 0, byColour = true, took = 0;
      ctx.setProgress(1, 1);
      var game = 0; // "מהתחלה" starts another game: what the last one was still waiting to do is dropped
      function pause(ms) { var my = game; return new Promise(function (go) { ctx.wait(ms).then(function () { if (my === game) go(); }); }); }
      var info = el('div', { class: 'ru-info' }), table = el('div', { class: 'ru-table', 'aria-label': 'השולחן' }), rackEl = el('div', { class: 'ru-rack', 'aria-label': 'האבנים שלכם' });
      var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
      var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
      var sortBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { byColour = !byColour; sort(); ctx.sound('tap'); draw(); } }, 'סדר');
      var mainBtn = el('button', { class: 'btn btn-primary ru-main', type: 'button', onclick: main });
      var acts = el('div', { class: 'g-actions ru-acts' }, [hintBtn, undoBtn, sortBtn, mainBtn]);
      var newBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: restart }, 'מהתחלה');
      newBtn.addEventListener('click', function () { if (newBtn.textContent === 'מהתחלה' && !G.over) ctx.setStatus('להתחיל משחק חדש? לחצו שוב על "בטוחים?"'); }, true);
      ctx.confirmTap(newBtn, 'בטוחים?');
      if (!T) acts.insertBefore(newBtn, mainBtn);
      root.appendChild(info); root.appendChild(table); root.appendChild(rackEl); root.appendChild(acts);
      sort(); myTurn();

      var fitted = '';
      function fit() { ctx.fitSize(table, '--th', '24rem', 120); }
      setTimeout(fit, 0);
      function sort() { G.rack.sort(function (a, b) { return J(a) || J(b) ? (J(a) ? 1 : 0) - (J(b) ? 1 : 0) : byColour ? K(a) - K(b) || N(a) - N(b) : N(a) - N(b) || K(a) - K(b); }); }
      // jokers freed from the table: they wait on the player's rack and must be laid again in this turn (user, 2027-01-02)
      function freed() { return G.turn === 0 && base ? G.rack.filter(function (t) { return J(t) && base.rack.indexOf(t) === -1; }) : []; }
      // tiles joining a set: a tile that the joker stands for takes its place, and the joker is free
      function join(s, add) {
        var a = arrange(s.slice(), top), free = [];
        if (a && !add.some(J)) add.forEach(function (t) {
          for (var i = 0; i < a.list.length; i++) if (J(a.list[i]) && a.val[i] === N(t) && free.indexOf(a.list[i]) === -1) { free.push(a.list[i]); return; }
        });
        var now = minus(s, free).concat(add);
        return free.length && whole(now, top) ? { set: now, free: free } : { set: s.concat(add), free: [] };
      }
      function joins(s, add) { return whole(join(s, add).set, top); }
      function restart() { // new tiles for both (user, 2027-01-02)
        if (G.over) return;
        game++; d = ctx.shuffle(deck(top));
        G.rack = d.splice(0, HAND); G.cpu = d.splice(0, HAND); G.pile = d; G.sets = []; G.opened = G.cpuOpened = !need; G.got = 0;
        fresh = []; hints = passes = took = 0; ctx.sound('tap'); sort(); myTurn('משחק חדש.');
      }
      function placed() { return base ? base.rack.length - G.rack.length : 0; }
      function firstWorth() { return G.sets.slice(base.sets.length).reduce(function (a, s) { return a + worthOf(s, top); }, 0); }
      function tile(t, extra, fn) {
        return el('button', { class: 'ru-tile ' + (J(t) ? 'cj' : 'c' + K(t)) + (extra || ''), type: 'button', 'data-t': t, onclick: fn, 'aria-label': name(t) }, J(t) ? '★' : String(N(t)));
      }
      function draw() {
        var my = G.turn === 0 && !G.busy && !G.over;
        info.innerHTML = '';
        info.appendChild(el('span', { class: took ? 'is-took' : '' }, '🤖 למחשב: ' + G.cpu.length + (took ? ' (לקח אבן)' : ''))); info.appendChild(el('span', null, 'בקופה: ' + G.pile.length));
        var keep = table.scrollTop; table.innerHTML = '';
        table.classList.toggle('is-many', G.sets.reduce(function (a, s) { return a + s.length; }, 0) > 27);
        G.sets.forEach(function (s, k) {
          var ok = whole(s, top), fits = sel.length && !inSet(k) && joins(s, sel);
          table.appendChild(el('div', { class: 'ru-set' + (ok ? '' : ' is-bad') + (my && fits ? ' is-go' : '') + (tip && tip.to === k ? ' is-tip' : ''), 'data-k': k, onclick: function () { toSet(k); } },
            s.map(function (t) {
              return tile(t, (sel.indexOf(t) !== -1 ? ' is-sel' : '') + (tip && tip.tiles.indexOf(t) !== -1 ? ' is-tip' : '') + (fresh.indexOf(t) !== -1 ? ' is-fresh' : '') + (base && base.rack.indexOf(t) !== -1 ? ' is-mine' : ''),
                function (e) { e.stopPropagation(); onTable(t, k); });
            })));
        });
        var makes = sel.length && whole(sel, top);
        var add = el('button', { class: 'ru-new' + (my && makes ? ' is-go' : '') + (tip && tip.to === -1 ? ' is-tip' : ''), type: 'button', onclick: toNew }, '＋ קבוצה חדשה');
        add.disabled = !my; table.appendChild(add); table.scrollTop = keep;
        var must = freed(); rackEl.innerHTML = ''; rackEl.classList.toggle('is-many', G.rack.length > 16);
        G.rack.forEach(function (t) { var b = tile(t, (sel.indexOf(t) !== -1 ? ' is-sel' : '') + (tip && tip.tiles.indexOf(t) !== -1 ? ' is-tip' : '') + (t === G.got || must.indexOf(t) !== -1 ? ' is-fresh' : ''), function () { pick(t); }); b.disabled = !my; rackEl.appendChild(b); });
        hintBtn.disabled = !my; undoBtn.disabled = !my || !past.length; sortBtn.disabled = G.over;
        mainBtn.disabled = !my; mainBtn.textContent = past.length ? 'סיים תור' : G.pile.length ? 'קח אבן' : 'דלג'; mainBtn.classList.toggle('is-tip', !!(tip && tip.main));
        var f = rackEl.offsetHeight + '|' + acts.offsetHeight; if (f !== fitted) { fitted = f; fit(); }
      }
      function inSet(k) { return sel.some(function (t) { return G.sets[k].indexOf(t) !== -1; }); }
      function myTurn(say) {
        G.turn = 0; G.busy = false; base = { rack: G.rack.slice(), sets: G.sets.map(function (s) { return s.slice(); }) }; past = []; sel = []; tip = null; draw();
        ctx.setStatus((say ? say + ' ' : '') + 'תורכם: ' + (!G.opened ? 'להנחה הראשונה צריך 30 נקודות' : 'לחצו על אבנים שמתאימות זו לזו'));
      }
      function pick(t) {
        if (G.turn || G.busy || G.over) return;
        if (!tip || tip.tiles.indexOf(t) === -1) tip = null; // the marks of a hint stay while it is being followed
        var i = sel.indexOf(t); if (i >= 0) sel.splice(i, 1); else sel.push(t);
        ctx.sound('tap'); draw(); saySel();
      }
      function saySel() {
        if (!sel.length) { ctx.setStatus('לחצו על אבנים שמתאימות זו לזו'); return; }
        var to = G.sets.some(function (s, k) { return !inSet(k) && joins(s, sel); });
        ctx.setStatus(whole(sel, top) ? 'יש לכם קבוצה! לחצו "קבוצה חדשה"' : to && G.opened ? 'אפשר לצרף לקבוצה שעל השולחן, או לבחור עוד אבנים' : sel.length < 3 ? 'בחרו עוד אבנים, עד שיש לפחות 3' : 'האבנים האלה עוד לא קבוצה: אותו צבע ברצף, או אותו מספר בצבעים שונים');
      }
      function onTable(t, k) {
        if (G.turn || G.busy || G.over) return;
        // with tiles chosen, a press on a set they fit (or one that is not whole yet) lays them there; otherwise the tile joins the choice
        var hinted = tip && tip.tiles.indexOf(t) !== -1;
        if (sel.length && !hinted && sel.indexOf(t) === -1 && !inSet(k) && (joins(G.sets[k], sel) || !whole(G.sets[k], top))) return toSet(k);
        var mineNow = base.rack.indexOf(t) !== -1;
        if (!G.opened && !mineNow) { ctx.sound('bad'); ctx.setStatus('את השולחן אפשר לסדר רק אחרי ההנחה הראשונה שלכם'); return; }
        if (J(t) && !hinted && sel.indexOf(t) === -1) { // a joker taken off the table waits on the rack
          past.push({ rack: G.rack.slice(), sets: G.sets.map(function (s) { return s.slice(); }) });
          G.rack.push(t); G.sets[k] = minus(G.sets[k], [t]); if (sel.length) sel.push(t);
          tip = null; fresh = []; sort(); ctx.sound('tap'); draw();
          ctx.setStatus("הג'וקר אצלכם" + (mineNow ? '. ' : ', וצריך להניח אותו בתור הזה. ') + (whole(G.sets[k], top) ? 'לחצו על אבנים שמתאימות לו' : 'הקבוצה באדום צריכה השלמה'));
          return;
        }
        if (!hinted) tip = null;
        var i = sel.indexOf(t); if (i >= 0) sel.splice(i, 1); else sel.push(t);
        ctx.sound('tap'); draw(); ctx.setStatus(sel.length && whole(sel, top) ? 'יש לכם קבוצה! לחצו "קבוצה חדשה"' : sel.length ? 'בחרו עוד אבנים שמתאימות, או לחצו לאן להעביר' : 'לחצו על אבנים שמתאימות זו לזו');
      }
      function put(k) {
        past.push({ rack: G.rack.slice(), sets: G.sets.map(function (s) { return s.slice(); }) });
        var moved = sel.slice(); G.rack = minus(G.rack, moved);
        G.sets = G.sets.map(function (s, i) { return i === k ? s : minus(s, moved); });
        var free = [];
        if (k < 0) G.sets.push(moved); else { var j = join(G.sets[k], moved); G.sets[k] = j.set; free = j.free; }
        if (free.length) { G.rack = G.rack.concat(free); sort(); }
        G.sets = G.sets.map(function (s) { var a = arrange(s, top); return a ? a.list : s; });
        // the sets of before keep their places while the first lay is counted
        if (G.opened) G.sets = G.sets.filter(function (s) { return s.length; });
        else G.sets = G.sets.filter(function (s, i) { return s.length || i < base.sets.length; });
        sel = []; tip = null; fresh = []; G.got = 0; ctx.sound('tap'); draw();
        if (k < 0) table.scrollTop = table.scrollHeight;
        var bad = G.sets.filter(function (s) { return !whole(s, top); }).length;
        if (!G.rack.length && !bad && ready()) return finishTurn();
        if (freed().length && !bad) { ctx.setStatus(free.length ? "שחררתם את הג'וקר! הוא אצלכם (בצהוב), וצריך להניח אותו בתור הזה" : "הג'וקר הצהוב עוד אצלכם. צריך להניח אותו בתור הזה"); return; }
        ctx.setStatus(bad ? 'הקבוצה באדום עוד לא שלמה. השלימו אותה, או לחצו "↶ בטל"' : !G.opened ? 'הנחתם ' + firstWorth() + ' נקודות' + (firstWorth() >= need ? '. אפשר להמשיך, או "סיים תור"' : ' מתוך 30') : 'יפה! אפשר להניח עוד, או ללחוץ "סיים תור"');
      }
      function toSet(k) {
        if (G.turn || G.busy || G.over || !sel.length || inSet(k)) return;
        if (!G.opened && k < base.sets.length) { ctx.sound('bad'); ctx.setStatus('בהנחה הראשונה מניחים רק קבוצות חדשות, מהאבנים שלכם'); return; }
        put(k);
      }
      function toNew() {
        if (G.turn || G.busy || G.over) return;
        if (!sel.length) { ctx.setStatus('קודם לחצו על האבנים שלכם שמתאימות, ואחר כך כאן'); return; }
        put(-1);
      }
      function undo() {
        if (G.turn || G.busy || G.over || !past.length) return;
        var x = past.pop(); G.rack = x.rack; G.sets = x.sets; sel = []; tip = null; ctx.sound('tap'); sort(); draw(); ctx.setStatus('חזרנו צעד אחד אחורה');
      }
      function ready() { return G.opened || firstWorth() >= need; }
      function main() {
        if (G.turn || G.busy || G.over) return;
        tip = null;
        if (!past.length) { // nothing laid: a tile, and the turn goes on
          sel = []; G.got = 0;
          if (G.pile.length) { var t = G.pile.shift(); G.rack.push(t); G.got = t; passes = 0; sort(); ctx.sound('tap'); G.busy = true; draw(); ctx.setStatus('לקחתם ' + name(t) + ' (בצהוב). התור עובר למחשב'); }
          else { passes++; G.busy = true; draw(); ctx.setStatus('דילגתם. התור עובר למחשב'); if (passes >= 2) return end(-1); }
          pause(T ? 700 : 1800).then(computer); return;
        }
        var bad = G.sets.filter(function (s) { return s.length && !whole(s, top); }).length;
        if (bad) { ctx.sound('bad'); draw(); ctx.setStatus((bad === 1 ? 'הקבוצה באדום לא שלמה' : 'הקבוצות באדום לא שלמות') + ': צריך 3 אבנים או יותר, ברצף באותו צבע או אותו מספר. השלימו, או "↶ בטל"'); return; }
        if (freed().length) { ctx.sound('bad'); draw(); ctx.setStatus("את הג'וקר ששחררתם (בצהוב) חייבים להניח בתור הזה. צרפו אותו לקבוצה, או לחצו \"↶ בטל\""); return; }
        if (!placed()) { ctx.sound('bad'); ctx.setStatus('סידרתם את השולחן, אבל צריך גם להניח אבן שלכם. אם אין, לחצו "↶ בטל" ואז "קח אבן"'); return; }
        if (!ready()) { ctx.sound('bad'); ctx.setStatus('בהנחה הראשונה צריך 30 נקודות, והנחתם ' + firstWorth() + '. הניחו עוד, או "↶ בטל" ו"קח אבן"'); return; }
        finishTurn();
      }
      function finishTurn() {
        G.opened = true; passes = 0; sel = []; past = []; base = null; G.got = 0;
        if (!G.rack.length) return end(0);
        G.busy = true; draw(); ctx.setStatus('כל הכבוד! עכשיו תור המחשב'); pause(T ? 500 : 1000).then(computer);
      }
      function computer() {
        G.turn = 1; G.busy = true; fresh = []; took = 0; base = null; draw(); ctx.setStatus('המחשב חושב…');
        pause(T ? 500 : 900).then(function () {
          var way = T ? (G.sets.length === 1 ? steps({ rack: T.lay, sets: G.sets }, top, 1).filter(function (m) { return m.use.length === 3; }).slice(0, 1) : [])
            : !G.cpuOpened ? opening(G.cpu, top, need) : best({ rack: G.cpu, sets: G.sets }, top, 3, LOOKS);
          if (!way.length) {
            if (G.pile.length) { G.cpu.push(G.pile.shift()); took = 1; passes = 0; ctx.sound('tap'); myTurn('המחשב לקח אבן.'); return; }
            passes++; if (passes >= 2) return end(-1); myTurn('המחשב דילג.'); return;
          }
          G.cpuOpened = true; passes = 0;
          var k = 0, n = 0;
          (function step() {
            if (k >= way.length) { if (!G.cpu.length) return end(1); myTurn('המחשב הניח ' + (n === 1 ? 'אבן אחת' : n + ' אבנים') + ' (בצהוב).'); return; }
            var m = way[k++], was = G.sets;
            // the chain was found on whole sets: every step puts its own tiles where they go
            G.sets = m.to >= 0 ? was.map(function (s, i) { return i === m.to ? arrange(s.concat(m.use), top).list : s; })
              : was.map(function (s) { return minus(s, m.take); }).concat([arrange(m.use.concat(m.take), top).list]);
            G.cpu = minus(G.cpu, m.use); n += m.use.length; fresh = fresh.concat(m.use, m.take); ctx.sound('tap'); draw();
            var at = table.children[m.to >= 0 ? m.to : G.sets.length - 1]; if (at) table.scrollTop = at.offsetTop - table.offsetTop - 40;
            pause(T ? 700 : 1300).then(step);
          })();
        });
      }
      /* a hint: a set that is not whole first; then the best chain's first move: what to press and why it fits; when
         nothing is left to lay: end the turn, or take a tile */
      function hint() {
        if (G.turn || G.busy || G.over) return;
        hints++; sel = [];
        var bad = G.sets.filter(function (s) { return s.length && !whole(s, top); });
        if (bad.length) { tip = { tiles: bad[0].slice(), to: -2 }; draw(); ctx.setStatus('רמז: הקבוצה המסומנת לא שלמה. הכי פשוט: לחצו "↶ בטל", ואז שוב "רמז"'); return; }
        var must = freed();
        var way = must.length ? best({ rack: must.concat(minus(G.rack, must)), sets: G.sets }, top, 3, 220, must) : G.opened ? best({ rack: G.rack, sets: G.sets }, top, 3, 220) : opening(G.rack, top, Math.max(1, need - firstWorth())), m = way[0];
        if (must.length && !way.some(function (x) { return x.use.some(J); })) { // no new set for the joker: at the end of one on the table
          var at0 = -1; G.sets.forEach(function (s, i) { if (at0 < 0 && whole(s.concat([must[0]]), top)) at0 = i; });
          tip = at0 < 0 ? null : { tiles: [must[0]], to: at0 }; draw();
          if (tip && table.children[at0]) table.scrollTop = table.children[at0].offsetTop - table.offsetTop - 40;
          ctx.setStatus(tip ? "רמז: הג'וקר יכול להצטרף לקבוצה המסומנת. לחצו עליו, ואז על הקבוצה" : "רמז: אין כרגע מקום לג'וקר. לחצו \"↶ בטל\"");
          return;
        }
        if (!m) {
          tip = { tiles: [], to: -2, main: true }; 
          if (past.length && !ready()) { tip = null; draw(); ctx.setStatus('רמז: אין לכם עוד קבוצה כדי להגיע ל-30 נקודות. לחצו "↶ בטל", ואז "קח אבן"'); return; }
          draw(); ctx.setStatus(past.length ? 'רמז: אין עוד מה להניח. לחצו "סיים תור"' : 'רמז: אין לכם כרגע מה להניח. לחצו "' + (G.pile.length ? 'קח אבן' : 'דלג') + '"'); return;
        }
        var to = m.to, set = arrange(m.use.concat(m.take), top); tip = { tiles: m.use.concat(m.take), to: to }; draw();
        var at = to >= 0 ? table.children[to] : table.lastChild; if (at) table.scrollTop = at.offsetTop - table.offsetTop - 40;
        var jk = m.use.some(J) ? " הג'וקר ממלא את החסר." : '';
        ctx.setStatus('רמז: ' + (m.kind === 'add' && join(G.sets[to], m.use).free.length ? name(m.use[0]) + " יכול להחליף את הג'וקר שבקבוצה המסומנת. לחצו עליו, ואז על הקבוצה, והג'וקר יעבור אליכם" : m.kind === 'add' ? name(m.use[0]) + (arrange(G.sets[to].concat(m.use), top).run ? ' ממשיך את הסדרה המסומנת' : ' משלים את הקבוצה המסומנת לרביעייה') + '. לחצו עליו, ואז על הקבוצה'
          : m.kind === 'split' ? 'יש לכם עוד ' + name(m.use[0]) + ', אז אפשר לחלק את הסדרה לשתיים. לחצו על כל הסגולות, ואז "קבוצה חדשה"'
          : m.kind === 'borrow' ? 'בשולחן יש אבן מיותרת: הקבוצה שלה נשארת שלמה גם בלעדיה. עם ' + (m.use.length === 1 ? 'האבן שלכם' : 'האבנים שלכם') + ' יוצאת קבוצה. לחצו על כל הסגולות, ואז "קבוצה חדשה"'
          : (set.run ? 'יש לכם סדרה: ' + set.val.join(', ') + ' ' + COL[K(m.use.filter(function (t) { return !J(t); })[0])] : 'יש לכם ' + (m.use.length === 4 ? 'ארבע' : 'שלוש') + ' אבנים של ' + set.val[0] + ' בצבעים שונים') + '.' + jk + ' לחצו על כולן, ואז "קבוצה חדשה"'));
      }
      function left(list, whom) { return list.length === 1 ? 'נשארה ' + whom + ' אבן אחת' : 'נשארו ' + whom + ' ' + list.length + ' אבנים'; }
      function end(who) {
        G.over = true; G.busy = false; tip = null; sel = []; base = null; draw();
        var a = points(G.rack), b = points(G.cpu), win = who === 0 || (who < 0 && a < b), tie = who < 0 && a === b;
        ctx.setStatus(who === 0 ? 'הנחתם את כל האבנים. ניצחתם!' : who === 1 ? 'המחשב הניח את כל האבנים שלו. הפעם הוא ניצח' : 'הקופה ריקה, ואין מה להניח. לכם נשארו ' + a + ' נקודות ביד, למחשב ' + b + '. ' + (win ? 'לכם פחות: ניצחתם!' : tie ? 'תיקו!' : 'הפעם המחשב ניצח'));
        if (T) { pause(400).then(function () { ctx.finish({ correct: 1, total: 1 }); }); return; }
        ctx.feedback(win, win ? 'ניצחתם!' : tie ? 'תיקו' : 'הפעם המחשב ניצח').then(function () { acts.innerHTML = ''; return ctx.next('לסיכום', acts); })
          .then(function () { ctx.finish({ correct: win ? 1 : 0, total: 1, note: win ? left(G.cpu, 'למחשב') : left(G.rack, 'לכם') }); });
      }

      if (T) {
        var q = function (t) { return function () { return root.querySelector('.ru-rack .ru-tile[data-t="' + t + '"]'); }; }, slot = function () { return root.querySelector('.ru-new'); };
        var on = function (t) { return function () { return sel.indexOf(t) !== -1 || G.rack.indexOf(t) === -1; }; }, gone = function (t) { return function () { return G.rack.indexOf(t) === -1; }; };
        var S = [[q(52), on(52), 'יש לכם 5, 6, 7 באדום: סדרה. לחצו על 5.'], [q(62), on(62), 'עכשיו על 6.'], [q(72), on(72), 'ועל 7.'],
          [slot, gone(52), 'שלוש אבנים ברצף באותו צבע. לחצו "קבוצה חדשה" כדי להניח אותן.'],
          [function () { return mainBtn; }, function () { return G.sets.length > 1; }, 'סיימתם להניח בתור הזה. לחצו "סיים תור".'],
          [q(94), on(94), 'המחשב הניח 10, 11, 12 כחול. ה-9 הכחול שלכם מתאים לפניהן! לחצו עליו.'],
          [function () { return root.querySelector('.ru-set[data-k="1"]'); }, gone(94), 'ועכשיו לחצו על הקבוצה של המחשב, כדי לצרף אותו.'],
          [q(20), on(20), 'נשארו שלוש אבנים של 2, בצבעים שונים. גם זו קבוצה! לחצו עליהן.'], [q(24), on(24), 'עוד אחת.'], [q(26), on(26), 'והאחרונה.'],
          [slot, gone(20), 'לחצו "קבוצה חדשה".']];
        var now = function () { for (var i = 0; i < S.length; i++) if (!S[i][1]()) return S[i]; return null; };
        root.__tutNext = function () { var x = now(); return !x ? null : G.turn === 0 && !G.busy ? x[0]() : root.querySelector('.ru-info'); };
        root.__tutSay = function () { var x = now(); return !x ? null : G.turn === 0 && !G.busy ? x[2] : 'תור המחשב…'; };
      }
    }
  });
})();
