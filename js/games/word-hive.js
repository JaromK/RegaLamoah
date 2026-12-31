/* כוורת מילים — seven letters in a hive: find words made of them. Every word has the middle (yellow) letter; a letter
   may be used again and again. Hives and hints come from the everyday words of מילים בנקודות (its file is loaded first);
   any word of the big dictionary (js/words) counts. A hint builds one word, a letter at a time. Words. Untimed. */
(function () {
  'use strict';

  // target: words to find; long: how many of them need 5 letters or more
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    return { target: Math.round(4 + 14 * (L - 1) / 99), long: L <= 15 ? 0 : Math.round(1 + 5 * (L - 16) / 84) };
  }
  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }, TO_FIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
  function reg(w) { return w.replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }); }
  function shown(w) { var c = w.charAt(w.length - 1); return w.length > 1 && TO_FIN[c] ? w.slice(0, -1) + TO_FIN[c] : w; }

  var words = null; // { w, m: which letters, n: how many different }
  function mask(w) { var m = 0; for (var i = 0; i < w.length; i++) m |= 1 << (w.charCodeAt(i) - 0x5d0); return m; }
  function bits(m) { var n = 0; while (m) { m &= m - 1; n++; } return n; }
  function all() {
    if (words) return words;
    var seen = {}; words = [];
    BrainGames.getGame('word-points')._model.LIST.forEach(function (x) {
      var w = reg(x); if (w.length < 3 || seen[w]) return;
      seen[w] = 1; var m = mask(w); words.push({ w: w, m: m, n: bits(m) });
    });
    return words;
  }
  function wordsOf(letters, mid) {
    var m = mask(letters), c = mask(mid);
    return all().filter(function (x) { return (x.m & ~m) === 0 && (x.m & c); }).map(function (x) { return x.w; });
  }
  // a hive with enough everyday words: a good number more than asked, so the player need not find the very same ones
  function makePuzzle(sp, rnd) {
    var seeds = all().filter(function (x) { return x.n >= 5 && x.n <= 7; }), best = null;
    for (var t = 0; t < 400; t++) {
      var m = 0; for (var g = 0; g < 8 && bits(m) < 7; g++) { var s = rnd.pick(seeds); if (bits(m | s.m) <= 7) m |= s.m; }
      if (bits(m) < 7) continue;
      var ls = ''; for (var k = 0; k < 27; k++) if (m & (1 << k)) ls += String.fromCharCode(0x5d0 + k);
      var order = rnd.shuffle([0, 1, 2, 3, 4, 5, 6]); // any letter may be the middle one, not always the commonest
      for (var o = 0; o < 7; o++) {
        k = order[o];
        var list = wordsOf(ls, ls[k]), long = list.filter(function (w) { return w.length >= 5; }).length;
        var ok = list.length >= sp.target * 1.4 + 2 && long >= sp.long + 2;
        var P = { mid: ls[k], rest: rnd.shuffle((ls.slice(0, k) + ls.slice(k + 1)).split('')), list: list, target: sp.target, long: sp.long };
        if (ok) return P;
        var q = Math.min(1, list.length / (sp.target * 1.4 + 2)) + Math.min(1, long / (sp.long + 2));
        if (!best || q > best.q) best = { q: q, P: P };
      }
    }
    // no hive with that many: ask for what the best one has
    var b = best.P; b.target = Math.min(b.target, b.list.length);
    b.long = Math.min(b.long, b.list.filter(function (w) { return w.length >= 5; }).length); return b;
  }

  // the big dictionary, one file for each first letter (see word-points.js and CREDITS.md)
  var BIG = {};
  function bigHas(w) {
    var l = w.charAt(0);
    if (!BIG[l]) {
      BIG[l] = fetch('js/words/w' + ('000' + l.charCodeAt(0).toString(16)).slice(-4) + '.txt')
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (t) { var set = {}; t.split(' ').forEach(function (x) { if (x) set[x] = true; }); return set; })
        .catch(function (e) { delete BIG[l]; throw e; });
    }
    return BIG[l].then(function (set) { return !!set[w]; });
  }

  var css = [
    '.wh-top{display:flex;flex-direction:column;align-items:center;gap:.35rem;width:100%;}',
    '.wh-count{display:flex;gap:.5rem;justify-content:center;font-weight:800;font-size:1rem;white-space:nowrap;}',
    '.wh-count span{padding:.1rem .7rem;border-radius:999px;border:2px solid var(--line);background:var(--surface);}',
    '.wh-count .is-ok{border-color:var(--c-green);background:var(--c-green-soft);}',
    '.wh-found{display:flex;gap:.3rem;overflow-x:auto;max-width:100%;min-height:2.5rem;align-items:center;scrollbar-width:none;}',
    '.wh-found b{flex:none;padding:.1rem .55rem;border-radius:10px;background:var(--c-green-soft);border:2px solid var(--c-green);font-size:1.05rem;}',
    '.wh-found b.is-old{box-shadow:0 0 0 3px var(--c-red);}.wh-found b.is-all{background:var(--c-yellow-soft);border-color:var(--c-yellow);}',
    '.wh-word{min-height:2.7rem;min-width:min(20rem,100%);display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:900;font-size:1.9rem;letter-spacing:.06em;line-height:1.2;',
    'border-bottom:4px solid var(--c-blue);color:var(--ink);}',
    '.wh-word i{font-style:normal;color:var(--ink-soft);font-size:1.05rem;letter-spacing:0;font-weight:700;font-family:inherit;}.wh-word .m{color:var(--c-red);}',
    '.wh-word.is-no{border-color:var(--c-red);}.wh-word.is-ok{border-color:var(--c-green);color:var(--c-green);}',
    '.wh-hive{--s:5.4rem;position:relative;width:calc(var(--s) * 3.12);height:calc(var(--s) * 2.98);flex:none;}',
    '.wh-hex{position:absolute;width:var(--s);height:calc(var(--s) * 1.155);left:calc(var(--s) * (1.06 + var(--x) * 1.04));top:calc(var(--s) * (.912 + var(--y) * .9));',
    'padding:0;border:0;background:var(--c-blue);color:#fff;font-family:var(--font-display);font-weight:900;font-size:calc(var(--s) * .5);cursor:pointer;',
    'clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);-webkit-tap-highlight-color:transparent;touch-action:manipulation;}',
    '.wh-hex.is-mid{background:var(--c-yellow);color:var(--c-on-yellow);}.wh-hex:active{filter:brightness(.85);}',
    '.wh-hex.is-tip{background:var(--c-purple);color:#fff;}.wh-hex:focus-visible{outline:none;text-decoration:underline;}',
    '[data-theme=dark] .wh-hex:not(.is-mid):not(.is-tip){color:#10203a;}',
    '.wh-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.wh-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.35rem;font-size:.95rem;white-space:nowrap;}',
    '.wh-acts .is-tip{box-shadow:0 0 0 4px var(--c-purple);}'
  ].join('');

  BrainGames.register({
    id: 'word-hive',
    name: 'כוורת מילים',
    skill: 'words',
    isNew: true,
    maxLevel: 100,
    tagline: 'שבע אותיות, והרבה מילים שמסתתרות בהן',
    benefit: 'שליפת מילים, אוצר מילים וגמישות',
    instructions: [
      'בונים מילים מהאותיות שבכוורת. לחצו על האותיות לפי הסדר, ואז על "זו מילה".',
      'בכל מילה חייבת להיות האות הצהובה שבאמצע.',
      'במילה יש לפחות 3 אותיות. מותר להשתמש באותה אות כמה פעמים, וגם מילה עם תוספת בהתחלה, כמו "הבית", נחשבת. אותיות סופיות מסתדרות לבד.',
      'למעלה כתוב כמה מילים צריך למצוא, ובהמשך גם כמה מהן ארוכות (5 אותיות או יותר). מילה עם כל 7 האותיות נחשבת כמו 3 מילים.',
      'יש "רמז", "⌫ מחק" ו"ערבב" שמסדר את האותיות אחרת. אין שעון.'
    ],
    css: css,
    tutorial: BrainGames.followTutorial('בכוורת שבע אותיות. בונים מהן מילים של 3 אותיות או יותר, ובכל מילה חייבת להיות האות הצהובה שבאמצע. למשל, "חלום" לא מתאימה כאן: אין בה ש.',
      'לחצו על האות המסומנת.', 'מצאתם את כל המילים שביקשו. מותר להשתמש באות יותר מפעם אחת, ואפשר למצוא כל מילה שיש במילון, לפי הסדר שתרצו.'),
    _model: { spec: spec, makePuzzle: makePuzzle, wordsOf: wordsOf, all: all, shown: shown },
    start: function (root, ctx) {
      var el = ctx.el, T = !!ctx.tutorial, sp = spec(ctx.level);
      var P = T ? { mid: 'ש', rest: ['ל', 'ו', 'מ', 'ח', 'נ', 'ה'], target: 2, long: 0, list: ['שלומ', 'שמחה'] }
        : ctx.noRepeat(function () { return makePuzzle(sp, ctx); }, function (p) { return p.mid + p.rest.slice().sort().join(''); }, 8);
      var S = { word: '', found: [], points: 0, long: 0, done: false }, hints = 0, busy = false;
      var tip = null; // the word a hint is building, and how many of its letters were said
      root.__wh = S; root.__whP = P;
      ctx.setProgress(1, 1);
      var LETTERS = P.rest.concat([P.mid]).join('');

      var count = el('div', { class: 'wh-count' }), foundEl = el('div', { class: 'wh-found', 'aria-label': 'המילים שמצאתם' });
      var wordEl = el('div', { class: 'wh-word', 'aria-live': 'polite' }), hive = el('div', { class: 'wh-hive' });
      var hexes = [[0, 0], [-.5, -1], [.5, -1], [1, 0], [.5, 1], [-.5, 1], [-1, 0]].map(function (p, k) {
        var b = el('button', { class: 'wh-hex' + (k ? '' : ' is-mid'), type: 'button', style: { '--x': p[0], '--y': p[1] }, onclick: function () { add(b.__l); } });
        hive.appendChild(b); return b;
      });
      var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
      var mixBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { P.rest = ctx.shuffle(P.rest); ctx.sound('tap'); draw(); } }, 'ערבב');
      var backBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: back }, '⌫ מחק');
      var okBtn = el('button', { class: 'btn btn-primary wh-ok', type: 'button', onclick: check }, 'זו מילה');
      root.appendChild(el('div', { class: 'wh-top' }, [count, foundEl, wordEl]));
      root.appendChild(hive);
      root.appendChild(el('div', { class: 'g-actions wh-acts' }, [hintBtn, mixBtn, backBtn, okBtn]));
      document.addEventListener('keydown', key);
      draw(); ctx.setStatus('מצאו מילים עם האות ' + P.mid);
      function fit() { ctx.fitSize(hive, '--s', 'min(7rem, calc((100vw - 2.4rem) / 3.12))', 52); }
      fit(); setTimeout(fit, 0);

      if (T) {
        var plan = ['שלומ', 'שמחה'];
        root.__tutNext = function () {
          if (S.done || S.found.length >= 2) return null;
          var w = plan[S.found.length];
          if (S.word === w) return okBtn;
          return hexes.filter(function (b) { return b.__l === w.charAt(S.word.length); })[0];
        };
        root.__tutSay = function () {
          var w = plan[S.found.length]; if (!w) return null;
          if (S.word === w) return 'יצאה המילה "' + shown(w) + '", ויש בה ש. לחצו "זו מילה".';
          return (S.found.length ? 'עוד מילה עם ש: "שמחה".' : 'נבנה את המילה "שלום". ה-מ תהפוך בסוף ל-ם לבד.') + ' לחצו על ' + w.charAt(S.word.length) + '.';
        };
      }

      function long(w) { return w.length >= 5; }
      function whole(w) { return bits(mask(w)) === 7; }
      function draw() {
        hexes.forEach(function (b, k) {
          b.__l = k ? P.rest[k - 1] : P.mid; b.textContent = b.__l; b.disabled = S.done;
          b.classList.toggle('is-tip', !!tip && !S.done && S.word === tip.w.slice(0, S.word.length) && S.word.length < tip.n && b.__l === tip.w.charAt(S.word.length));
          b.setAttribute('aria-label', b.__l + (k ? '' : ', האות שחייבת להיות בכל מילה'));
        });
        count.innerHTML = '';
        count.appendChild(el('span', { class: S.points >= P.target ? 'is-ok' : '' }, 'מילים: ' + Math.min(S.points, P.target) + ' מתוך ' + P.target));
        if (P.long) count.appendChild(el('span', { class: S.long >= P.long ? 'is-ok' : '' }, 'ארוכות: ' + Math.min(S.long, P.long) + ' מתוך ' + P.long));
        foundEl.innerHTML = '';
        S.found.slice().reverse().forEach(function (w) { foundEl.appendChild(el('b', { class: (w === S.old ? 'is-old' : '') + (whole(w) ? ' is-all' : '') }, shown(w))); });
        drawWord();
        okBtn.disabled = S.done || !S.word || busy; backBtn.disabled = S.done || !S.word; hintBtn.disabled = mixBtn.disabled = S.done;
        okBtn.classList.toggle('is-tip', !!tip && S.word === tip.w);
      }
      function drawWord() {
        wordEl.innerHTML = '';
        if (!S.word) { wordEl.appendChild(el('i', null, 'לחצו על אותיות')); return; }
        // the letters stay plain while a word is built; the last one turns final only when it is checked
        wordEl.appendChild(document.createTextNode(S.word));
      }
      function add(l) {
        if (S.done || busy) return;
        if (S.word.length >= 10) { ctx.setStatus('המילה ארוכה מדי. לחצו "⌫ מחק"'); return; }
        S.word += l; S.old = null; wordEl.className = 'wh-word'; ctx.sound('tap'); draw();
      }
      function back() { if (S.done || busy) return; S.word = S.word.slice(0, -1); wordEl.className = 'wh-word'; ctx.sound('tap'); draw(); }
      function key(e) {
        if (!root.isConnected || !ctx.isActive() || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
        var l = reg(e.key || '');
        if (l.length === 1 && LETTERS.indexOf(l) !== -1) { e.preventDefault(); add(l); }
        else if (e.key === 'Backspace') { e.preventDefault(); back(); }
        else if (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('button'))) { e.preventDefault(); check(); }
      }
      function no(text, keep) {
        wordEl.className = 'wh-word is-no'; ctx.sound('bad'); ctx.setStatus(text);
        if (!keep) S.word = '';
        draw(); if (!keep) wordEl.className = 'wh-word';
      }
      function check() {
        var w = S.word;
        if (S.done || busy || !w) return;
        if (w.length < 3) return no('במילה צריכות להיות לפחות 3 אותיות', true);
        if (w.indexOf(P.mid) === -1) return no('ב"' + shown(w) + '" אין ' + P.mid + '. בכל מילה חייבת להיות האות הצהובה');
        if (S.found.indexOf(w) !== -1) { S.old = w; return no('את "' + shown(w) + '" כבר מצאתם'); }
        if (P.list.indexOf(w) !== -1) return good(w);
        busy = true; okBtn.disabled = true;
        bigHas(w).then(function (yes) { busy = false; if (!ctx.isActive()) return; if (yes) good(w); else no('"' + shown(w) + '" לא נמצאת במילון. נסו מילה אחרת'); },
          function () { busy = false; if (ctx.isActive()) no('אין כרגע חיבור למילון. נסו מילה אחרת', true); });
      }
      function good(w) {
        var all7 = whole(w);
        S.found.push(w); S.points += all7 ? 3 : 1; if (long(w)) S.long++;
        S.word = ''; S.old = null; if (tip && tip.w === w) tip = null;
        ctx.sound('good');
        var left = P.target - S.points, ll = P.long - S.long;
        draw(); foundEl.scrollLeft = 0;
        if (left <= 0 && ll <= 0) {
          S.done = true; draw(); ctx.setStatus('מצאתם את כל המילים שביקשנו!');
          ctx.feedback(true).then(function () { return ctx.next('לסיכום'); }).then(function () { ctx.finish({ correct: 1, total: 1, note: 'מצאתם ' + S.found.length + ' מילים' + (hints ? '' : ', בלי רמזים') }); });
          return;
        }
        ctx.setStatus((all7 ? 'כל הכוורת! "' + shown(w) + '" נחשבת כמו 3 מילים. ' : '"' + shown(w) + '", יפה! ') +
          (left > 0 ? (left === 1 ? 'עוד מילה אחת' : 'עוד ' + left + ' מילים') + (ll > 0 ? ', ומהן ' + (ll === 1 ? 'אחת ארוכה' : ll + ' ארוכות') : '')
            : ll === 1 ? 'חסרה עוד מילה ארוכה, של 5 אותיות או יותר' : 'חסרות עוד ' + ll + ' מילים ארוכות, של 5 אותיות או יותר'));
      }
      /* a hint: the length and the first letter of an everyday word not found yet (a long one when long ones are
         missing); every further press gives its next letter */
      function hint() {
        if (S.done || busy) return;
        hints++;
        var left = P.list.filter(function (w) { return S.found.indexOf(w) === -1; }), need = P.long - S.long;
        if (!tip) {
          var pool = left.filter(function (w) { return need > 0 && (P.target - S.points <= need) ? long(w) : true; });
          if (!pool.length) { ctx.setStatus('מצאתם כבר את כל המילים המוכרות שלנו. נסו להוסיף ה, ת או ים למילה שמצאתם'); return; }
          pool.sort(function (a, b) { return a.length - b.length; });
          tip = { w: need > 0 && P.target - S.points <= need ? pool[0] : pool[Math.min(pool.length - 1, Math.floor(pool.length / 3))], n: 0 };
        }
        tip.n = Math.min(tip.w.length, tip.n + 1);
        S.word = tip.w.slice(0, tip.n - 1); wordEl.className = 'wh-word';
        draw();
        if (tip.n === 1) ctx.setStatus('רמז: יש מילה של ' + tip.w.length + ' אותיות שמתחילה ב-' + tip.w.charAt(0) + ' (סגול). לחצו עליה, ונסו להמשיך לבד');
        else if (tip.n < tip.w.length) ctx.setStatus('רמז: האות הבאה היא ' + tip.w.charAt(tip.n - 1) + ' (סגול). יש במילה ' + tip.w.length + ' אותיות');
        else ctx.setStatus('רמז: האות האחרונה היא ' + tip.w.charAt(tip.n - 1) + ' (סגול). המילה היא "' + shown(tip.w) + '". אחריה לחצו "זו מילה"');
      }
      return function cleanup() { document.removeEventListener('keydown', key); };
    }
  });
})();
