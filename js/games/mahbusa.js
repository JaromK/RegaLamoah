/* מחבוסה (Mahbouseh; Plakoto and Tapa are its relatives) — the backgammon in which nothing is sent back: a lone piece is
   locked under the piece that lands on it, and cannot move until that piece leaves. Against the computer. Everybody
   starts with all the pieces on one point and goes round the board; doubles are played four times; both dice must be
   used when possible; no "mother piece" rule. No levels (user, 2026-12-31): always all 15 pieces, and a computer that
   plays its best from the first game. Planning. Untimed. */
(function () {
  'use strict';

  var MEN = 15; // pieces a side

  /* points 0–23. The player (0) goes down the numbers, from 23 to 0 and out; the computer (1) goes up, from 0 to 23.
     n[who][point] = pieces; pin[point] = who is locked there (0 / 1), or -1 */
  function board(men) {
    var s = { n: [[], []], pin: [], out: [0, 0], men: men };
    for (var i = 0; i < 24; i++) { s.n[0].push(i === 23 ? men : 0); s.n[1].push(i === 0 ? men : 0); s.pin.push(-1); }
    return s;
  }
  function copy(s) { return { n: [s.n[0].slice(), s.n[1].slice()], pin: s.pin.slice(), out: s.out.slice(), men: s.men }; }
  function left(who, p) { return who === 0 ? p + 1 : 24 - p; } // steps to the way out
  function open(s, who, q) { return s.n[1 - who][q] === 0 || (s.n[1 - who][q] === 1 && s.pin[q] !== who); }
  function home(s, who) { for (var i = 0; i < 24; i++) if (s.n[who][i] && left(who, i) > 6) return false; return true; }
  // where a piece from p gets with die d: a point, 24 = out, or -1
  function goal(s, who, p, d) {
    if (!s.n[who][p] || s.pin[p] === who) return -1;
    var l = left(who, p);
    if (l > d) { var q = who === 0 ? p - d : p + d; return open(s, who, q) ? q : -1; }
    if (!home(s, who)) return -1;
    if (l === d) return 24;
    for (var i = 0; i < 24; i++) if (s.n[who][i] && left(who, i) > l) return -1; // a bigger die only takes the farthest piece
    return 24;
  }
  function move(s0, who, p, q) {
    var s = copy(s0);
    s.n[who][p]--;
    if (!s.n[who][p] && s.pin[p] === 1 - who) s.pin[p] = -1; // the locked piece is free
    if (q === 24) { s.out[who]++; return s; }
    if (s.n[1 - who][q] === 1 && s.pin[q] === -1) s.pin[q] = 1 - who;
    s.n[who][q]++;
    return s;
  }
  function key(s) { return s.n[0].join('') + '|' + s.n[1].join('') + '|' + s.pin.join(''); }
  function without(dice, d) { var a = dice.slice(); a.splice(a.indexOf(d), 1); return a; }
  function kinds(dice) { return dice.filter(function (d, i) { return dice.indexOf(d) === i; }); }
  // how many of the dice can be used at most
  function reach(s, who, dice, memo) {
    if (!dice.length) return 0;
    var k = key(s) + dice.join(''); if (memo[k] !== undefined) return memo[k];
    var best = 0;
    kinds(dice).some(function (d) {
      for (var p = 0; p < 24; p++) { var q = goal(s, who, p, d); if (q >= 0) { best = Math.max(best, 1 + reach(move(s, who, p, q), who, without(dice, d), memo)); if (best === dice.length) return true; } }
      return false;
    });
    return (memo[k] = best);
  }
  // the moves allowed now: only those that let the most dice be used; when just one of two can be, the bigger
  function legal(s, who, dice) {
    var memo = {}, most = reach(s, who, dice, memo), out = [];
    if (!most) return out;
    kinds(dice).forEach(function (d) {
      for (var p = 0; p < 24; p++) { var q = goal(s, who, p, d); if (q >= 0 && 1 + reach(move(s, who, p, q), who, without(dice, d), memo) === most) out.push({ p: p, q: q, d: d }); }
    });
    if (most === 1 && dice.length === 2 && dice[0] !== dice[1]) { var top = Math.max.apply(null, out.map(function (m) { return m.d; })); out = out.filter(function (m) { return m.d === top; }); }
    return out;
  }
  // both sides locked for good: no die moves anybody (each holds the other's piece and may not leave the board yet)
  function jammed(s) {
    for (var who = 0; who < 2; who++) for (var d = 1; d <= 6; d++) for (var p = 0; p < 24; p++) if (goal(s, who, p, d) >= 0) return false;
    return true;
  }
  // every way to play the whole roll: [{ s, moves }]
  function plays(s, who, dice) {
    var seen = {}, out = [], cap = 0;
    (function go(s, dice, done) {
      var ms = dice.length ? legal(s, who, dice) : [];
      if (!ms.length) { out.push({ s: s, moves: done }); return; }
      ms.forEach(function (m) {
        var t = move(s, who, m.p, m.q), rest = without(dice, m.d), k = key(t) + rest.join('');
        if (seen[k] || cap++ > 2500) return; seen[k] = 1;
        go(t, rest, done.concat([m]));
      });
    })(s, dice, []);
    return out;
  }
  // how good a board is for `who` after the move
  function worth(s, who) {
    var v = 0, he = 1 - who, i, j;
    for (i = 0; i < 24; i++) {
      v += s.n[he][i] * left(he, i) - s.n[who][i] * left(who, i);
      if (s.pin[i] === he) v += 9 + 1.1 * left(he, i);          // his piece locked: the farther from home, the better
      if (s.pin[i] === who) v -= 9 + 1.1 * left(who, i);
      if (s.n[who][i] > 1 || (s.n[who][i] === 1 && s.pin[i] === he)) { v += 1.6; if (i && s.n[who][i - 1] > 1) v += 1.4; }
      if (s.n[who][i] === 1 && s.pin[i] === -1) {               // a lone piece: who can land on it?
        var shots = 0;
        for (j = 1; j <= 12; j++) { var b = who === 0 ? i - j : i + j; if (b >= 0 && b < 24 && s.n[he][b] && s.pin[b] !== he) shots += j <= 6 ? 12 + j : 3; }
        v -= Math.min(30, shots) / 36 * (9 + 1.1 * left(who, i));
      }
      if (s.n[who][i] > 4) v -= (s.n[who][i] - 4) * 0.5;        // a tall tower is slow
    }
    return v + (s.out[who] - s.out[he]) * 3;
  }
  function choose(s, who, dice) {
    var best = null;
    plays(s, who, dice).forEach(function (x) { var v = worth(x.s, who); if (!best || v > best.v) best = { v: v, moves: x.moves, s: x.s }; });
    return best;
  }

  var DOTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function dieSvg(n) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + DOTS[n].map(function (k) { return '<circle cx="' + (22 + (k % 3) * 28) + '" cy="' + (22 + Math.floor(k / 3) * 28) + '" r="10"/>'; }).join('') + '</svg>'; }

  var css = [
    '.mb-board{position:relative;--h:9rem;--w:min(calc((100vw - 2.2rem) / 12),3.6rem);display:grid;grid-template-columns:repeat(6,var(--w)) 6px repeat(6,var(--w));grid-template-rows:var(--h) auto var(--h);background:#7a4a22;border:5px solid #5d3616;border-radius:12px;flex:none;margin-inline:-.8rem;}',
    '.mb-mid{grid-column:1 / -1;display:flex;align-items:center;justify-content:center;gap:.5rem;min-height:3.1rem;padding:.2rem;}',
    '.mb-bar{background:#5d3616;}',
    '.mb-pt{position:relative;padding:0;border:0;margin:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;min-width:0;}',
    '.mb-pt::before{content:"";position:absolute;inset:0 1px;background:#e8c795;clip-path:polygon(0 0,100% 0,50% 88%);}',
    '.mb-pt.odd::before{background:#b9844c;}.mb-pt.low::before{clip-path:polygon(0 100%,100% 100%,50% 12%);}',
    '.mb-pt:disabled{cursor:default;}.mb-pt:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;z-index:3;}',
    '.mb-man{position:absolute;left:50%;width:var(--w);height:var(--w);max-width:3rem;max-height:3rem;transform:translateX(-50%);border-radius:50%;box-sizing:border-box;border:2px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.5);display:grid;place-items:center;font-weight:900;font-size:1.05rem;color:#fff;line-height:1;}',
    '.mb-man.m0{background:#1a5fd6;}.mb-man.m1{background:#d7261e;}',
    '.mb-pt.is-can .mb-man.is-top{box-shadow:0 0 0 3px #45d16e;}.mb-pt.is-sel .mb-man.is-top{box-shadow:0 0 0 4px #ffd23a;}',
    '.mb-pt.is-go{background:rgba(255,210,58,.85);}.mb-pt.is-tip{background:rgba(192,140,255,.95);}.mb-pt.is-was::before{background:#fff6dc;}',
    // the guided round: the way each side goes round the board
    '.mb-way{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;}.mb-way path{fill:none;stroke-linecap:round;stroke-linejoin:round;}',
    '.mb-die{width:2.6rem;height:2.6rem;background:#fffdf7;border-radius:9px;border:2px solid #3e3a33;color:#2b2722;flex:none;}.mb-die svg{display:block;width:100%;height:100%;fill:currentColor;}',
    '.mb-die.is-used{opacity:.3;}.mb-dice{display:flex;gap:.35rem;direction:ltr;}',
    '.mb-mid .btn{min-height:2.7rem;padding:.2rem .9rem;font-size:1.05rem;}.mb-mid .btn.is-tip{box-shadow:0 0 0 4px #c08cff;}',
    '.mb-who{color:#fff;font-weight:800;font-size:.9rem;line-height:1.2;white-space:nowrap;}',
    '.mb-info{display:flex;justify-content:center;gap:.6rem;font-weight:800;font-size:1rem;white-space:nowrap;}.mb-info span{padding:.05rem .6rem;border-radius:999px;border:2px solid var(--c-blue);}.mb-info span+span{border-color:var(--c-red);}',
    '.mb-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:24rem;}.mb-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;min-height:2.8rem;}'
  ].join('');

  function pt(i) { return function (b) { return b.querySelector('.mb-pt[data-p="' + i + '"]'); }; }
  function off(i) { return function (b) { return b.__mb.sel === i ? b.querySelector('.mb-out') : pt(i)(b); }; } // the piece, then the way out
  function roll(b) { return b.querySelector('.mb-roll'); }

  BrainGames.register({
    id: 'mahbusa',
    name: 'מחבוסה',
    skill: 'fun',
    isNew: true,
    noLevels: 'match', // no levels; a game ends with a winner
    tagline: 'שש־בש שבו לא אוכלים כלים, אלא כולאים אותם',
    benefit: 'תכנון, חשבון קל וקבלת החלטות',
    instructions: [
      'הכלים הכחולים שלכם. הם מתחילים למעלה בצד ימין, הולכים שמאלה, יורדים, וחוזרים ימינה עד הרבע הימני התחתון. המחשב (אדום) הולך בכיוון ההפוך.',
      'הטילו שתי קוביות. כל קובייה היא מהלך: לחצו על כלי, ואז על המקום המסומן בצהוב. דאבל (אותו מספר בשתיהן)? משחקים אותו ארבע פעמים.',
      'נחתתם על כלי אדום בודד? הוא כלוא: הוא לא זז עד שתעזבו את המקום. גם המחשב יכול לכלוא כלי בודד שלכם.',
      '"בית" הוא מקום שהצד השני לא יכול לנחות בו: שני כלים שלכם יחד, או אפילו כלי אחד שלכם שכולא כלי אדום.',
      'כשכל הכלים שלכם ברבע הימני התחתון, מוציאים אותם מהלוח. מי שמוציא ראשון את כולם מנצח. אם הצד השני עוד לא הוציא אף כלי, זה מארס!',
      'חייבים להשתמש בשתי הקוביות אם אפשר. אי אפשר לזוז? התור עובר. יש "רמז" ו"↶ בטל". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1, free: true,
      puzzle: { men: 3, a: { 8: 1, 4: 1, 2: 1 }, b: { 5: 1, 20: 2 }, dice: [[3, 2], [6, 6]], cpu: [[2, 1]] },
      steps: [
        { say: 'הכחולים שלכם. עקבו אחרי החץ הכחול.', show: '.mb-board' },
        { say: 'האדומים של המחשב. הם הולכים הפוך.', show: '.mb-board' },
        { say: 'כאן אנחנו כבר לקראת הסוף. מתחילים בהטלת קוביות. לחצו.', tap: roll, wait: function (b) { return b.__mb.dice.length === 2; } },
        { say: 'יצאו 3 ו-2: שני מהלכים. לחצו על הכלי המסומן.', tap: pt(8), wait: function (b) { return b.__mb.sel === 8; } },
        { say: 'המקומות הצהובים הם לאן שהוא יכול להגיע. שלושה צעדים קדימה עומד כלי אדום בודד. לחצו עליו!', tap: pt(5), wait: function (b) { return b.__mb.s.pin[5] === 1; },
          why: 'כלאתם אותו! הכלי האדום תקוע עד שתעזבו. והכלי שלכם שכולא אותו הוא כבר "בית": המחשב לא יכול לנחות שם.' },
        { say: 'נשארה הקובייה 2. הכלי המסומן לבד, ואפשר לכלוא אותו. לחצו עליו.', tap: pt(4), wait: function (b) { return b.__mb.sel === 4; } },
        { say: 'ועכשיו לחצו לאן להעביר אותו: ליד כלי אחר שלכם.', tap: pt(2), wait: function (b) { return b.__mb.s.n[0][2] === 2; },
          why: 'גם שני כלים יחד הם "בית". עכשיו תור המחשב, ואת הכלי הכלוא הוא לא יכול להזיז.' },
        { say: function (b) { return b.__mb.turn === 0 ? 'שוב תורכם. הטילו קוביות.' : 'המחשב משחק…'; }, tap: function (b) { return b.__mb.turn === 0 ? roll(b) : null; }, wait: function (b) { return b.__mb.dice.length === 4; },
          why: 'דאבל 6! כשיוצא אותו מספר בשתי הקוביות, משחקים אותו ארבע פעמים.' },
        { say: 'כל הכלים שלכם כבר ברבע האחרון, אז אפשר להוציא אותם מהלוח. לחצו על הכלי המסומן.', tap: pt(5), wait: function (b) { return b.__mb.sel === 5; } },
        { say: 'ועכשיו לחצו "הוצא מהלוח".', tap: '.mb-out', wait: function (b) { return b.__mb.s.out[0] >= 1; } },
        { say: 'ועוד אחד: לחצו עליו, ואז "הוצא מהלוח".', tap: off(2), wait: function (b) { return b.__mb.s.out[0] >= 2; } },
        { say: 'והאחרון. קובייה גדולה מוציאה גם כלי שקרוב ליציאה.', tap: off(2), wait: function (b) { return b.__mb.s.out[0] >= 3; },
          why: 'הוצאתם את כל הכלים ראשונים, וניצחתם! המחשב לא הוציא אף כלי: זה מארס. במשחק עצמו יש לכל צד 15 כלים, וכולם מתחילים יחד במקום אחד.' }
      ]
    },
    _model: { board: board, legal: legal, move: move, choose: choose, plays: plays, worth: worth, goal: goal, jammed: jammed, left: left },
    start: function (root, ctx) {
      var el = ctx.el, T = ctx.tutorial && ctx.tutorial.puzzle, i;
      var G = { s: board(T ? T.men : MEN), dice: [], rolled: [], turn: 0, sel: -1, over: false, busy: false };
      if (T) { for (i = 0; i < 24; i++) { G.s.n[0][i] = T.a[i] || 0; G.s.n[1][i] = T.b[i] || 0; } T = { dice: T.dice.slice(), cpu: T.cpu.slice() }; }
      root.__mb = G; // read by the guided round and the automated tests
      var past = [], tip = [], was = [], hints = 0, token = 0;
      ctx.setProgress(1, 1);
      var game = 0; // "מהתחלה" starts another game: what the last one was still waiting to do is dropped
      function pause(ms) { var my = game; return new Promise(function (go) { ctx.wait(ms).then(function () { if (my === game) go(); }); }); }

      var pts = [], mid = el('div', { class: 'mb-mid' }), kids = [];
      function point(p, low, k) {
        return (pts[p] = el('button', { class: 'mb-pt' + (low ? ' low' : '') + ((k + (low ? 1 : 0)) % 2 ? ' odd' : ''), type: 'button', 'data-p': p, onclick: function () { tap(p); } }));
      }
      // from right to left: the upper row 23…12, the lower one 0…11
      for (i = 0; i < 12; i++) { if (i === 6) kids.push(el('span', { class: 'mb-bar' })); kids.push(point(23 - i, false, i)); }
      kids.push(mid);
      for (i = 0; i < 12; i++) { if (i === 6) kids.push(el('span', { class: 'mb-bar' })); kids.push(point(i, true, i)); }
      var boardEl = el('div', { class: 'mb-board' }, kids), info = el('div', { class: 'mb-info' });
      var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
      var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
      var acts = el('div', { class: 'g-actions mb-acts' }, [hintBtn, undoBtn]);
      var newBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: restart }, 'מהתחלה');
      ctx.confirmTap(newBtn, 'בטוחים? לחצו שוב');
      if (!T) acts.appendChild(newBtn);
      root.appendChild(info); root.appendChild(boardEl); root.appendChild(acts);
      if (T) ways();
      startTurn();
      /* two curved arrows, in the guided round until the dice are rolled: blue from the top right round to the bottom right, red the other way */
      function ways() {
        function arrow(c, d, head) { return '<path d="' + d + '" stroke="#fff" stroke-width="13"/><path d="' + head + '" stroke="#fff" stroke-width="13"/><path d="' + d + '" stroke="' + c + '" stroke-width="7"/><path d="' + head + '" stroke="' + c + '" stroke-width="7"/>'; }
        boardEl.appendChild(el('span', { html: '<svg class="mb-way" viewBox="0 0 340 340" preserveAspectRatio="none" aria-hidden="true">' +
          arrow('#1a5fd6', 'M322 62H90Q26 62 26 170Q26 278 90 278H316', 'M300 262L318 278L300 294') +
          arrow('#d7261e', 'M322 236H112Q68 236 68 170Q68 104 112 104H316', 'M300 88L318 104L300 120') + '</svg>' }));
      }
      function fit() { ctx.fitSize(boardEl, '--h', '15rem', 90); draw(); }
      fit(); setTimeout(fit, 0);

      function draw() {
        var mine = G.turn === 0 && G.dice.length && !G.busy && !G.over, can = mine ? legal(G.s, 0, G.dice) : [], go = mine && G.sel >= 0 ? goals(G.sel) : {};
        var hgt = boardEl.firstChild.offsetHeight || 140, size = Math.min(48, (boardEl.firstChild.offsetWidth || 27) - 1);
        pts.forEach(function (b, p) {
          var a = G.s.n[0][p], c = G.s.n[1][p], low = p < 12, men = [];
          var under = G.s.pin[p]; // the locked piece lies at the bottom of its column
          if (under >= 0) men.push({ w: under, pin: true });
          for (var k = 0; k < a - (under === 0 ? 1 : 0); k++) men.push({ w: 0 });
          for (k = 0; k < c - (under === 1 ? 1 : 0); k++) men.push({ w: 1 });
          var stepPx = men.length > 1 ? Math.min(size, (hgt - size - 10) / (men.length - 1)) : 0;
          b.innerHTML = '';
          men.forEach(function (m, k) {
            var top = k === men.length - 1, st = {}; st[low ? 'bottom' : 'top'] = (k * stepPx) + 'px';
            b.appendChild(el('span', { class: 'mb-man m' + m.w + (top ? ' is-top' : ''), style: st }, top && !m.pin && men.length > 3 ? String(men.length - (under >= 0 ? 1 : 0)) : ''));
          });
          var movable = can.some(function (m) { return m.p === p; });
          b.className = b.className.replace(/ is-\w+/g, '') + (movable && G.sel < 0 ? ' is-can' : '') + (G.sel === p ? ' is-sel' : '') + (go[p] ? ' is-go' : '') +
            (tip.indexOf(p) !== -1 ? ' is-tip' : '') + (was.indexOf(p) !== -1 ? ' is-was' : '');
          b.disabled = !mine;
          b.setAttribute('aria-label', 'מקום ' + (p + 1) + ': ' + (a ? a + ' שלכם' : '') + (c ? ' ' + c + ' של המחשב' : '') + (a || c ? '' : 'ריק') + (under >= 0 ? ', כלי כלוא' : ''));
        });
        info.innerHTML = '';
        info.appendChild(el('span', null, 'הוצאתם ' + G.s.out[0] + ' מתוך ' + G.s.men)); info.appendChild(el('span', null, '🤖 המחשב: ' + G.s.out[1]));
        mid.innerHTML = '';
        if (G.turn === 0 && !G.rolled.length && !G.over) mid.appendChild(el('button', { class: 'btn btn-primary mb-roll', type: 'button', onclick: rollMine }, '🎲 הטל קוביות'));
        else if (G.rolled.length) {
          if (G.turn === 1) mid.appendChild(el('span', { class: 'mb-who' }, '🤖 המחשב הטיל:'));
          var leftD = G.dice.slice();
          mid.appendChild(el('div', { class: 'mb-dice', 'aria-label': 'קוביות: ' + G.rolled.join(' ו-') }, G.rolled.map(function (d) {
            var j = leftD.indexOf(d); if (j >= 0) leftD.splice(j, 1);
            return el('span', { class: 'mb-die' + (j < 0 ? ' is-used' : ''), html: dieSvg(d) });
          })));
          if (go[24]) mid.appendChild(el('button', { class: 'btn btn-primary mb-out' + (tip.indexOf(24) !== -1 ? ' is-tip' : ''), type: 'button', onclick: function () { walk(go[24]); } }, 'הוצא מהלוח'));
        }
        hintBtn.disabled = !can.length; // also in the moment when a die is left with no move for it
        undoBtn.disabled = G.turn !== 0 || !past.length || G.over;
      }
      function dice() { var a = ctx.randInt(1, 6), b = ctx.randInt(1, 6); return a === b ? [a, a, a, a] : [a, b]; }
      function four(r) { return r[0] === r[1] ? [r[0], r[0], r[0], r[0]] : r.slice(); }
      function restart() { // a new game from the first place (user, 2027-01-02)
        if (G.over) return;
        game++; token++; G.s = board(MEN); was = []; hints = 0; ctx.sound('tap');
        startTurn(); ctx.setStatus('משחק חדש. תורכם: הטילו קוביות');
      }
      function startTurn() {
        if (jammed(G.s)) return end(2);
        G.turn = 0; G.dice = []; G.rolled = []; G.sel = -1; G.busy = false; past = []; tip = []; draw();
        ctx.setStatus('תורכם: הטילו קוביות');
      }
      function rollMine() {
        if (G.turn !== 0 || G.rolled.length || G.over) return;
        var w = boardEl.querySelector('.mb-way'); if (w) w.parentNode.remove();
        was = []; G.dice = T ? four(T.dice.shift()) : dice(); G.rolled = G.dice.slice(); ctx.sound('tap'); draw();
        if (!legal(G.s, 0, G.dice).length) { G.busy = true; draw(); ctx.setStatus('יצא ' + names() + ', ואין לכם לאן לזוז. התור עובר למחשב'); pause(2600).then(computer); return; }
        ctx.setStatus((G.rolled.length === 4 ? 'דאבל ' + G.rolled[0] + '! ארבעה מהלכים. ' : 'יצא ' + names() + '. ') + 'לחצו על כלי שלכם');
      }
      function names() { return G.rolled.length === 4 ? 'דאבל ' + G.rolled[0] : G.rolled[0] + ' ו-' + G.rolled[1]; }
      // all the places one piece can get to with the dice that are left (one die, or several one after another)
      function goals(p) {
        var out = {};
        (function go(s, p, dice, done) {
          legal(s, 0, dice).filter(function (m) { return m.p === p; }).forEach(function (m) {
            var way = done.concat([m]);
            if (!out[m.q] || out[m.q].length > way.length) out[m.q] = way;
            if (m.q !== 24) go(move(s, 0, m.p, m.q), m.q, without(dice, m.d), way);
          });
        })(G.s, p, G.dice, []);
        return out;
      }
      function tap(p) {
        if (G.turn !== 0 || G.busy || G.over || !G.dice.length) return;
        if (G.sel >= 0 && G.sel !== p) { var g = goals(G.sel); if (g[p]) return walk(g[p]); }
        tip = [];
        if (G.sel === p) { G.sel = -1; draw(); return; }
        if (!G.s.n[0][p]) { G.sel = -1; draw(); ctx.setStatus(G.s.n[1][p] ? 'הכלים האדומים של המחשב. לחצו על כלי כחול' : 'לחצו על כלי כחול שלכם'); return; }
        var to = goals(p), qs = Object.keys(to);
        if (!qs.length) {
          G.sel = -1; ctx.sound('bad'); draw();
          ctx.setStatus(G.s.pin[p] === 0 ? 'הכלי הזה כלוא: כלי אדום עומד עליו' : 'הכלי הזה לא יכול לזוז עם ' + (G.dice.length > 1 ? 'הקוביות האלה' : 'הקובייה הזאת') + '. נסו אחר'); return;
        }
        G.sel = p; ctx.sound('tap'); draw(); ctx.setStatus(!to[24] ? 'לאן? לחצו על ' + (qs.length === 1 ? 'המקום הצהוב' : 'מקום צהוב') : qs.length === 1 ? 'לחצו "הוצא מהלוח"' : 'לחצו "הוצא מהלוח", או על מקום צהוב'); // the player says where, even when there is one place only (user)
      }
      function walk(way) {
        past.push({ s: G.s, dice: G.dice.slice() });
        var before = G.s;
        way.forEach(function (m) { G.s = move(G.s, 0, m.p, m.q); G.dice = without(G.dice, m.d); });
        var q = way[way.length - 1].q;
        G.sel = -1; tip = []; ctx.sound('tap');
        var locked = q !== 24 && G.s.pin[q] === 1 && before.pin[q] !== 1;
        var can = G.s.out[0] < G.s.men && legal(G.s, 0, G.dice).length;
        draw();
        if (G.s.out[0] === G.s.men) return end(0);
        if (can) { ctx.setStatus((locked ? 'כלאתם כלי אדום! ' : '') + 'נשאר: ' + G.dice.join(', ') + '. לחצו על כלי'); return; }
        ctx.setStatus((locked ? 'כלאתם כלי אדום! ' : '') + (G.dice.length ? 'אין מהלך לקובייה שנשארה. ' : '') + 'עכשיו תור המחשב');
        // a moment in which the last move can still be taken back
        var my = ++token; pause(1700).then(function () { if (my === token && !G.over) computer(); });
      }
      function undo() {
        if (G.turn !== 0 || !past.length || G.over) return;
        token++; var x = past.pop(); G.s = x.s; G.dice = x.dice; G.sel = -1; tip = []; ctx.sound('tap'); draw();
        ctx.setStatus('המהלך בוטל. נשאר: ' + G.dice.join(', ') + '. לחצו על כלי');
      }
      function computer() {
        G.turn = 1; G.busy = true; past = []; tip = []; was = []; G.sel = -1;
        G.dice = T ? four(T.cpu.shift()) : dice(); G.rolled = G.dice.slice(); draw();
        ctx.setStatus('המחשב הטיל ' + names());
        var best = choose(G.s, 1, G.dice), ms = best ? best.moves : [];
        if (!ms.length) { ctx.setStatus('המחשב הטיל ' + names() + ', ואין לו לאן לזוז'); pause(2400).then(startTurn); return; }
        var k = 0, caught = 0, trail = [];
        pause(1000).then(function step() {
          if (k >= ms.length) return pause(300).then(function () {
            startTurn(); was = trail; draw();
            ctx.setStatus((caught ? 'המחשב כלא ' + (caught === 1 ? 'כלי שלכם' : caught + ' כלים שלכם') + '. ' : '') + 'תורכם: הטילו קוביות');
          });
          var m = ms[k++], had = m.q === 24 ? 0 : G.s.pin[m.q];
          G.s = move(G.s, 1, m.p, m.q); G.dice = without(G.dice, m.d);
          if (m.q !== 24 && G.s.pin[m.q] === 0 && had !== 0) caught++;
          was = [m.p, m.q]; trail = trail.concat(was); ctx.sound('tap'); draw();
          if (G.s.out[1] === G.s.men) return end(1);
          return pause(900).then(step);
        });
      }
      /* a hint: the first move of the best way to play the roll, and what it is good for */
      function hint() {
        if (G.turn !== 0 || G.busy || G.over || !G.dice.length || !legal(G.s, 0, G.dice).length) return;
        hints++;
        var best = choose(G.s, 0, G.dice), m = best.moves[0], a = G.s.n[0], who = G.s.pin;
        // of the moves of this plan, tell first the one with the clearest reason
        best.moves.some(function (x) {
          if (x.q !== 24 && G.s.n[1][x.q] === 1 && who[x.q] === -1 && legal(G.s, 0, G.dice).some(function (y) { return y.p === x.p && y.q === x.q; })) { m = x; return true; }
          return false;
        });
        G.sel = m.p; tip = [m.p, m.q]; draw();
        var why = m.q === 24 ? 'מוציאים כלי מהלוח.' : G.s.n[1][m.q] === 1 && who[m.q] === -1 ? 'שם עומד כלי אדום בודד, והוא ייכלא!'
          : a[m.q] === 1 ? 'שני כלים יחד הם "בית", והמחשב לא יוכל לכלוא אף אחד מהם.' : a[m.q] > 1 || who[m.q] === 1 ? 'שם כבר יש לכם "בית", וזה מקום בטוח.'
          : a[m.p] === 1 ? 'הכלי הזה לבד. שם פחות סיכוי שיכלאו אותו.' : 'זה מקדם אתכם, ומפזר את הכלים שלכם.';
        ctx.setStatus('רמז: הזיזו ' + (m.d === 1 ? 'צעד אחד' : m.d + ' צעדים') + ', מהמקום הסגול ' + (m.q === 24 ? 'והחוצה. ' : 'למקום הסגול השני. ') + why + (m.q === 24 ? ' לחצו "הוצא מהלוח"' : ' לחצו על היעד'));
      }
      function end(who) {
        G.over = true; token++; draw();
        var o = G.s.out, jam = who === 2, tie = jam && o[0] === o[1], win = who === 0 || (jam && o[0] > o[1]), mars = who < 2 && o[1 - who] === 0;
        ctx.setStatus(jam ? 'שני הצדדים כלואים, ואף אחד לא יכול לזוז. ' + (tie ? 'תיקו!' : win ? 'הוצאתם יותר כלים, וניצחתם!' : 'המחשב הוציא יותר כלים, והפעם הוא ניצח') : (win ? 'הוצאתם את כל הכלים ראשונים. ניצחתם!' : 'המחשב הוציא את כל הכלים שלו. הפעם הוא ניצח') + (mars && win ? ' וזה מארס!' : ''));
        if (T) { pause(400).then(function () { ctx.finish({ correct: 1, total: 1 }); }); return; }
        ctx.feedback(win, win ? (mars ? 'מארס! ניצחתם!' : 'ניצחתם!') : tie ? 'תיקו' : 'הפעם המחשב ניצח').then(function () { acts.innerHTML = ''; return ctx.next('לסיכום', acts); })
          .then(function () { ctx.finish({ correct: win ? 1 : 0, total: 1, note: 'הוצאתם ' + G.s.out[0] + ' כלים, המחשב ' + G.s.out[1] }); });
      }
    }
  });
})();
