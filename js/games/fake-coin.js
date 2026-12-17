/* מטבע מזויף — find the fake coin with a balance scale, in the fewest weighings (logic, planning). Untimed.
   One coin is fake: lighter, heavier, or (later) either, and then the player also says which. The fake is not fixed
   in advance: after each weighing the game keeps every coin that still fits all the results, and the scale answers
   the way that leaves the most doubt (a way the player cannot finish in the weighings left, when there is one). So
   luck never wins, only a good plan, and the answer is always true to every weighing. "אפשר ב-W" is the fewest
   weighings that always do it. Up to level 50 coins already proven real get ✓ (and ⬆ / ⬇ for "maybe heavier /
   lighter"); from 51 the player keeps track alone. User picked it 2026-12-10 (from my list of riddles with stages). */
(function () {
  'use strict';

  /* type: 'L' lighter, 'H' heavier, 'HL' one of them, 'U' unknown (say which too); n = coin counts to pick from;
     ref = real coins given (a list to pick from); clue = how often one weighing was already done (shown in the list)
     before the player starts; W = the fewest weighings needed from there (always exactly W);
     marks = ✓ ⬆ ⬇ shown after each weighing. Every round is a new riddle (user: no repeating riddles): the coins,
     the real coins and the weighing already done change, and riddles played lately are skipped (riddleKey). */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    var s;
    if (L <= 3) s = { type: 'HL', n: [2, 3, 4, 5, 6, 7, 8, 9], W: 1, clue: 0.7 };
    else if (L <= 6) s = { type: 'HL', n: [4, 5, 6, 7, 8, 9, 10, 12, 14, 18], W: 2, clue: 0.5, cap: [0, 0, 2, 3] };
    else if (L <= 10) s = { type: 'HL', n: [6, 7, 8, 9, 12, 15, 18, 20, 22], W: 2, clue: 0.6, cap: [0, 0, 2, 3, 4] };
    else if (L <= 15) s = { type: 'HL', n: [10, 11, 12, 13, 14, 15, 16, 18, 20, 22], W: 3, clue: 0.4, cap: [0, 0, 2, 3, 4, 5] };
    else if (L <= 20) s = { type: 'HL', n: [14, 15, 16, 17, 18, 19, 20, 21, 22], W: 3, clue: 0.4, cap: [0, 0, 3, 4, 5, 6] };
    else if (L <= 25) s = { type: 'HL', n: [17, 18, 19, 20, 21, 22], W: 3, clue: 0.4, cap: [0, 0, 4, 5, 6, 7] }; // at most 22: one letter a coin, three rows on a phone
    else if (L <= 30) s = { type: 'U', n: [3, 4, 5, 6, 7], ref: [0, 1], W: 2, clue: 0.5, cap: [0, 0, 1, 2] };
    else if (L <= 35) s = { type: 'U', n: [4, 5, 6, 7, 8, 9], ref: [0, 1, 2], W: 2, clue: 0.7, cap: [0, 0, 2, 3] };
    else if (L <= 40) s = { type: 'U', n: [5, 6, 7, 8], ref: [0, 1], W: 3, clue: 0.4, cap: [0, 0, 2, 3] };
    else if (L <= 45) s = { type: 'U', n: [7, 8, 9, 10, 12, 14], ref: [0, 1, 2], W: 3, clue: 0.4, cap: [0, 0, 2, 3, 4] };
    else if (L <= 50) s = { type: 'U', n: [9, 10, 11, 12, 14, 16], ref: [0, 1], W: 3, clue: 0.4, cap: [0, 0, 3, 4] };
    else if (L <= 60) s = { type: 'U', n: [10, 11, 12, 13, 14, 16, 18], ref: [0, 1, 2], W: 3, clue: 0.5, cap: [0, 0, 3, 4, 5] };
    else if (L <= 75) s = { type: 'U', n: [12, 13, 14, 16, 18, 20], ref: [0, 1], W: 3, clue: 0.5, cap: [0, 0, 3, 4, 5] };
    else if (L <= 85) s = { type: 'U', n: [12, 13, 14, 15, 16], ref: [0, 1, 2], W: 3, clue: 0.8, cap: [0, 0, 3, 4, 5] };
    else s = { mix: [spec(9), spec(14), spec(18), spec(24), spec(40), spec(55), spec(70), spec(80)] };
    // the game marks what the weighings proved only while learning (1–3); after that the player keeps notes (✏️ סימון)
    // (user, 2026-12-17: "after I do a measurement you practically show me the answer")
    var marks = L <= 3;
    if (s.mix) s.mix.forEach(function (m) { m.marks = false; });
    s.marks = marks;
    s.rounds = L <= 10 ? 3 : L <= 30 ? 2 : 1;
    // from 4, one more round at the end: a detective riddle (the weighings were made already; who is the fake?)
    s.detective = L >= 4;
    if (s.detective) s.rounds++;
    return s;
  }

  /* A riddle: coins, real coins, maybe a weighing already done; kept when the fewest weighings from there is W. */
  function makePuzzle(sp, rnd) {
    for (var t = 0; t < 300; t++) {
      var n = rnd.pick(sp.n), type = sp.type === 'HL' ? rnd.pick(['H', 'L']) : sp.type, ref = sp.ref ? rnd.pick(sp.ref) : 0;
      var cap = sp.cap ? rnd.pick(sp.cap) : 0;
      var P = { n: n, ref: ref, type: type, marks: sp.marks, cand: [], clue: null, cap: cap };
      CAP = cap;
      for (var c = 0; c < n; c++) {
        if (type !== 'H') P.cand.push({ c: c, t: 'L' });
        if (type !== 'L') P.cand.push({ c: c, t: 'H' });
      }
      if (Math.random() < (sp.clue || 0) && n >= 4 && n + ref <= 16) { // (three rows of coins and a longer list would not fit a phone)
        // one weighing already done: k coins against k, chosen anywhere; the result is any one that can happen
        var k = rnd.randInt(1, Math.min(Math.floor(n / 2), cap || 99)), pick = rnd.shuffle(Array.apply(null, Array(n)).map(function (_, i) { return i; }));
        var R = pick.slice(0, k).sort(function (a, b) { return a - b; }), Lp = pick.slice(k, 2 * k).sort(function (a, b) { return a - b; });
        var by = { R: [], L: [], '=': [] };
        P.cand.forEach(function (x) {
          var o = R.indexOf(x.c) >= 0 ? (x.t === 'H' ? 'R' : 'L') : Lp.indexOf(x.c) >= 0 ? (x.t === 'H' ? 'L' : 'R') : '=';
          by[o].push(x);
        });
        var os = ['R', 'L', '='].filter(function (o) { return by[o].length; });
        var o = rnd.pick(os);
        P.cand = by[o];
        P.clue = { R: R, L: Lp, o: o };
      }
      var kd = kinds(P, P.cand);
      if (P.cand.length < 2) continue; // the weighing already done must not give the answer away
      var w = 1;
      while (w < 6 && !solvable(kd.u, kd.h, kd.l, kd.g, w)) w++;
      if (w !== sp.W) continue;
      P.W = w;
      return P;
    }
    return null;
  }
  /* A detective riddle: 2–3 weighings already made (each one teaches something), after which exactly one coin (and,
     when unknown, whether lighter or heavier) fits them all. The player only reads them and names the fake. */
  function makeDetective(sp, rnd) {
    var base = sp.mix ? sp.mix[rnd.randInt(0, sp.mix.length - 1)] : sp;
    for (var t = 0; t < 800; t++) {
      var n = Math.min(12, Math.max(4, rnd.pick(base.n))), type = base.type === 'HL' ? rnd.pick(['H', 'L']) : base.type;
      var cand = [];
      for (var c = 0; c < n; c++) { if (type !== 'H') cand.push({ c: c, t: 'L' }); if (type !== 'L') cand.push({ c: c, t: 'H' }); }
      var fake = rnd.pick(cand), hist = [];
      for (var k = 0; k < 3 && cand.length > 1; k++) {
        var m = rnd.randInt(1, Math.floor(n / 2)), pick = rnd.shuffle(Array.apply(null, Array(n)).map(function (_, i) { return i; }));
        var R = pick.slice(0, m).sort(function (a, b) { return a - b; }), Lp = pick.slice(m, 2 * m).sort(function (a, b) { return a - b; });
        var outcome = function (x) { return R.indexOf(x.c) >= 0 ? (x.t === 'H' ? 'R' : 'L') : Lp.indexOf(x.c) >= 0 ? (x.t === 'H' ? 'L' : 'R') : '='; };
        var o = outcome(fake), next = cand.filter(function (x) { return outcome(x) === o; });
        if (next.length === cand.length) { k--; if (Math.random() < 0.1) break; continue; } // a weighing that teaches nothing: another
        cand = next; hist.push({ R: R, L: Lp, o: o });
      }
      if (cand.length !== 1 || hist.length < (n <= 5 ? 1 : 2)) continue;
      return { n: n, ref: 0, type: type, marks: false, W: hist.length, clue: null, cand: cand, cap: 0, detective: hist };
    }
    return null;
  }

  /* What a riddle IS, whatever the coins are called: the kind of fake (lighter and heavier count as one), the coins,
     the real ones, and the weighing already done (how many against how many, balanced or not). */
  function riddleKey(P) {
    var c = P.clue;
    return (P.type === 'U' ? 'U' : 'K') + '|' + P.n + '|' + P.ref + '|' + (P.cap || 0) + '|' + (c ? c.R.length + (c.o === '=' ? '=' : 't') : '-');
  }

  /* Can doubt (u: heavy or light, h: maybe heavy, l: maybe light, g: real coins at hand) always be settled in k
     weighings? Counts are enough: coins of the same kind are alike. */
  var memo = {};
  var CAP = 0; // the riddle being worked on: the most coins a pan holds (0 = no limit)
  function solvable(u, h, l, g, k) {
    var cands = 2 * u + h + l;
    if (cands <= 1) return true;
    if (k <= 0 || cands > Math.pow(3, k)) return false;
    g = Math.min(g, 30);
    var key = u + ',' + h + ',' + l + ',' + g + ',' + k + ',' + CAP;
    if (key in memo) return memo[key];
    memo[key] = false;
    var w = bestWeighing(u, h, l, g, k);
    memo[key] = !!w;
    return memo[key];
  }
  /* A weighing (counts of each kind on each pan, real coins to even them out) that settles it in k: null if none. */
  function bestWeighing(u, h, l, g, k) {
    for (var u1 = 0; u1 <= u; u1++) for (var u2 = 0; u2 <= Math.min(u1, u - u1); u2++)
      for (var h1 = 0; h1 <= h; h1++) for (var h2 = 0; h2 <= h - h1; h2++)
        for (var l1 = 0; l1 <= l; l1++) for (var l2 = 0; l2 <= l - l1; l2++) {
          var n1 = u1 + h1 + l1, n2 = u2 + h2 + l2;
          if (!n1 && !n2) continue;
          var d = Math.abs(n1 - n2);
          if (d > g || (CAP && Math.max(n1, n2) > CAP)) continue; // real coins even out the lighter pan
          var rest = g + n1 + n2;
          if (!solvable(u - u1 - u2, h - h1 - h2, l - l1 - l2, rest, k - 1)) continue;
          if (!solvable(0, u1 + h1, u2 + l2, rest, k - 1)) continue; // pan 1 goes down
          if (!solvable(0, u2 + h2, u1 + l1, rest, k - 1)) continue; // pan 2 goes down
          return { u1: u1, u2: u2, h1: h1, h2: h2, l1: l1, l2: l2, g1: n1 < n2 ? d : 0, g2: n2 < n1 ? d : 0 };
        }
    return null;
  }
  /* the hint's weighing: one that settles it in k and keeps the coins already on the pans (lo: the counts of each kind
     already on each pan); null if none */
  function weighingFrom(u, h, l, g, k, lo) {
    for (var u1 = lo.u1; u1 <= u - lo.u2; u1++) for (var u2 = lo.u2; u2 <= u - u1; u2++)
      for (var h1 = lo.h1; h1 <= h - lo.h2; h1++) for (var h2 = lo.h2; h2 <= h - h1; h2++)
        for (var l1 = lo.l1; l1 <= l - lo.l2; l1++) for (var l2 = lo.l2; l2 <= l - l1; l2++) {
          var n1 = u1 + h1 + l1, n2 = u2 + h2 + l2;
          // real coins: at least those on the pans, and enough to even the pans
          var g1 = lo.g1, g2 = lo.g2;
          if (n1 + g1 < n2 + g2) g1 = n2 + g2 - n1; else g2 = n1 + g1 - n2;
          if (!n1 && !n2) continue;
          if (g1 + g2 > g || (CAP && n1 + g1 > CAP)) continue;
          var rest = g + n1 + n2;
          if (!solvable(u - u1 - u2, h - h1 - h2, l - l1 - l2, rest, k - 1)) continue;
          if (!solvable(0, u1 + h1, u2 + l2, rest, k - 1)) continue;
          if (!solvable(0, u2 + h2, u1 + l1, rest, k - 1)) continue;
          return { u1: u1, u2: u2, h1: h1, h2: h2, l1: l1, l2: l2, g1: g1, g2: g2 };
        }
    return null;
  }
  // the kinds of doubt in a candidate list
  function kinds(P, cand) {
    var by = {};
    cand.forEach(function (x) { by[x.c] = (by[x.c] || '') + x.t; });
    var u = 0, h = 0, l = 0, real = 0;
    for (var c = 0; c < P.n + P.ref; c++) {
      var s = by[c] || '';
      if (s.length === 2) u++; else if (s === 'H') h++; else if (s === 'L') l++; else real++;
    }
    return { u: u, h: h, l: l, g: real, by: by };
  }
  /* The scale's answer for coins on pan R and pan L: 'R' (R goes down), 'L', or '='. It keeps the most doubt:
     first a result that cannot be finished in the weighings left, then the one with the most coins left. */
  function weigh(P, R, Lp, left, rnd) {
    var out = { R: [], L: [], '=': [] };
    P.cand.forEach(function (x) {
      var o = R.indexOf(x.c) >= 0 ? (x.t === 'H' ? 'R' : 'L') : Lp.indexOf(x.c) >= 0 ? (x.t === 'H' ? 'L' : 'R') : '=';
      out[o].push(x);
    });
    var opts = ['R', 'L', '='].filter(function (o) { return out[o].length; }).map(function (o) {
      var kd = kinds(P, out[o]);
      return { o: o, cand: out[o], hard: left >= 0 && !solvable(kd.u, kd.h, kd.l, kd.g, left), size: out[o].length, r: rnd.randInt(0, 99) };
    });
    opts.sort(function (a, b) { return (b.hard - a.hard) || (b.size - a.size) || (a.r - b.r); });
    return opts[0];
  }

  /* ---------- the game ---------- */
  var css = [
    '.fc-wrap{display:flex;flex-direction:column;align-items:center;gap:.4rem;width:100%;--cs:3rem;}',
    '.fc-rule{width:100%;max-width:30rem;margin:0;padding:.35rem .6rem;border-radius:var(--radius-sm);background:var(--surface-2);border:2px solid var(--line);',
    'font-weight:700;font-size:1.05rem;line-height:1.35;text-align:center;}',
    '.fc-rule b{font-weight:900;color:var(--accent);}',
    '.fc-count{font-weight:700;color:var(--ink-soft);font-size:1.05rem;text-align:center;}',
    '.fc-count b{color:var(--ink);}',
    /* the scale: a post, a beam that tilts, two pans that go up and down */
    '.fc-scale{position:relative;width:min(100%,30rem);height:calc(var(--cs) * 1.75 + 2.6rem);flex:none;}',
    '.fc-post{position:absolute;left:50%;top:.9rem;bottom:0;width:.6rem;margin-left:-.3rem;background:#8a5a1c;border-radius:.3rem;}',
    '.fc-base{position:absolute;left:50%;bottom:0;width:5rem;height:.6rem;margin-left:-2.5rem;background:#8a5a1c;border-radius:.3rem;}',
    '.fc-beam{position:absolute;left:22%;right:22%;top:.9rem;height:.5rem;background:#a8742c;border-radius:.25rem;transform:rotate(var(--ang,0deg));transition:transform .7s ease;}',
    '.fc-pan{position:absolute;top:calc(1.25rem + var(--dy,0rem));width:46%;transition:top .7s ease;display:flex;flex-direction:column;align-items:center;cursor:pointer;',
    'background:none;border:0;padding:0;font:inherit;color:inherit;}',
    '.fc-pan.is-r{right:0;}.fc-pan.is-l{left:0;}',
    '.fc-strings{width:60%;height:.6rem;border:2px solid #8a5a1c;border-bottom:0;border-radius:.4rem .4rem 0 0;}',
    '.fc-bowl{width:100%;min-height:calc(var(--cs) * 1.55 + .4rem);display:flex;flex-wrap:wrap-reverse;justify-content:center;align-content:flex-start;gap:.15rem;',
    'padding:.25rem;border:3px solid #8a5a1c;border-top-width:5px;border-radius:0 0 45% 45% / 0 0 35% 35%;background:var(--surface-2);}',
    '.fc-pan.is-active .fc-bowl{background:var(--c-yellow-soft);border-color:var(--sun);box-shadow:0 0 0 3px var(--sun);}',
    '.fc-pan.is-over .fc-bowl{background:var(--c-green-soft);border-color:var(--good);box-shadow:0 0 0 3px var(--good);}',
    '.fc-coin{touch-action:none;}', // a finger on a coin drags it (it does not scroll the page)
    '.fc-pan .fc-coin{width:calc(var(--cs) * .82);height:calc(var(--cs) * .82);font-size:calc(var(--cs) * .34);}',
    '.fc-tag{position:absolute;top:-1.15rem;font-size:.85rem;font-weight:800;color:var(--ink-soft);white-space:nowrap;}',
    '.fc-pan.is-active .fc-tag{color:var(--ink);}',
    /* coins */
    '.fc-tray{display:flex;flex-wrap:wrap;justify-content:center;gap:.3rem;width:100%;max-width:32rem;}',
    '.fc-coin,.fc-slot{width:var(--cs);height:var(--cs);border-radius:50%;flex:none;}',
    '.fc-slot{border:2px dashed var(--line);}',
    '.fc-coin{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0;cursor:pointer;font-weight:900;font-size:calc(var(--cs) * .4);',
    'color:#5a3b00;background:radial-gradient(circle at 35% 30%,#fff3c4,#f2c94c 45%,#c99a1e);border:3px solid #a8790f;}',
    '.fc-coin.is-real{filter:grayscale(1);opacity:.7;}',
    '.fc-coin i{position:absolute;bottom:-.3rem;left:-.3rem;font-style:normal;font-size:.68rem;font-weight:900;line-height:1;background:var(--surface);color:var(--ink);border:1.5px solid var(--line);border-radius:999px;padding:.08rem .16rem;}',
    '.fc-coin.is-ref{filter:none;opacity:1;background:radial-gradient(circle at 35% 30%,#fff,#cfd6dd 45%,#8f9aa5);border-color:#6b7580;color:#333;}',
    '.fc-coin.is-tip{box-shadow:0 0 0 4px var(--c-purple);}',
    '.fc-coin.is-bad{box-shadow:0 0 0 4px var(--c-red);}',
    '.fc-acts .btn.is-tip,.fc-ask .btn.is-tip,.btn.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.fc-pan.is-tip{outline:4px solid var(--c-purple);outline-offset:3px;border-radius:14px;}',
    '.fc-coin.is-good{box-shadow:0 0 0 4px var(--c-green);}',
    '.fc-wrap.is-picking .fc-tray .fc-coin:not(.is-real){box-shadow:0 0 0 3px var(--c-blue);}',
    '.fc-notebtn.is-on{background:var(--c-purple-soft);border-color:var(--c-purple);color:var(--c-purple);}',
    '.fc-wrap.is-noting .fc-tray .fc-coin:not(.is-ref){outline:3px dashed var(--c-purple);outline-offset:2px;}',
    '.fc-logbox{width:100%;max-width:30rem;display:flex;flex-direction:column;gap:.1rem;padding:.15rem .3rem;border-radius:var(--radius-sm);background:var(--surface-2);}',
    '.fc-logbox .fc-count{font-size:.98rem;}',
    '.fc-log{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.05rem;}',
    '.fc-log li{font-size:.88rem;font-weight:700;line-height:1.25;text-align:center;}',
    '.fc-acts{display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap;width:100%;max-width:30rem;}',
    '.fc-acts .btn{min-height:2.9rem;padding-inline:.7rem;font-size:1.05rem;flex:1 1 0;white-space:nowrap;min-width:0;}',
    '.fc-acts .btn-primary{flex:1.4 1 0;}',
    '.fc-wait{display:flex;justify-content:center;width:100%;}',
    '.fc-countrow{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.1rem .3rem;}',
    '.fc-countrow .fc-count{font-size:1rem;}',
    '.fc-again{background:none;border:0;padding:.1rem .15rem;margin:-.1rem 0;white-space:nowrap;font:inherit;font-size:.95rem;font-weight:700;color:var(--ink-soft);text-decoration:underline;cursor:pointer;}',
    '@media (max-width:899px){.fc-rule{order:-3;}}'
  ].join('');

  /* the coins are marked with letters, not numbers (user: "marking coins with 1 and 2 is confusing, people may think
     this is their weight"); at most 22 coins, one letter each */
  var LET = 'אבגדהוזחטיכלמנסעפצקרשת';
  function label(c) { return LET.charAt(c); }

  var MSG = { R: 'הכף הימנית ירדה: היא כבדה יותר', L: 'הכף השמאלית ירדה: היא כבדה יותר', '=': 'המאזניים מאוזנות' };

  BrainGames.register({
    id: 'fake-coin',
    name: 'המטבע המזויף',
    skill: 'logic',
    isNew: true,
    maxLevel: 100,
    tagline: 'מצאו את המטבע המזויף בכמה שפחות שקילות',
    benefit: 'חשיבה לוגית ותכנון כמה צעדים קדימה',
    instructions: [
      'אחד המטבעות מזויף: הוא קל יותר, או כבד יותר, מכל האחרים. כל המטבעות האמיתיים שוקלים אותו דבר.',
      'לחצו על מטבעות (או גררו אותם) כדי לשים אותם בכף המסומנת בצהוב. לחיצה על הכף השנייה מעבירה את הסימון אליה. לחיצה על מטבע שבכף מחזירה אותו.',
      'בכל כף צריך אותו מספר מטבעות. "⚖️ שקול" מראה איזו כף כבדה יותר. כשאתם בטוחים, לחצו "מצאתי" ואז על המטבע.',
      'כתוב בכמה שקילות אפשר. ברמות הגבוהות לא יודעים אם המזויף קל או כבד, וצריך לגלות גם את זה. אין שעון.',
      'מרמה 4 אתם עוקבים בעצמכם: "✏️ סימון" ואז לחיצה על מטבע מסמנת ✓ אמיתי (ובלי לדעת קל או כבד: ⬆ אולי כבד, ⬇ אולי קל).',
      'בסוף כל רמה, מרמה 4: חידת בלש. השקילות כבר נעשו, ורק קוראים אותן ולוחצים על המזויף.'
    ],
    css: css,
    _model: { makeDetective: makeDetective, riddleKey: riddleKey, spec: spec, makePuzzle: makePuzzle, solvable: solvable, bestWeighing: bestWeighing, kinds: kinds, weigh: weigh },
    tutorial: BrainGames.followTutorial('אחד משלושת המטבעות מזויף, והוא קל יותר. במאזניים אפשר לגלות איזה, בשקילה אחת. בכל כף שמים אותו מספר מטבעות.',
      'לחצו על המסומן.', 'מצוין! הטריק: גם מה שלא על המאזניים מלמד. בשלבים הבאים יש יותר מטבעות, ותמיד כתוב בכמה שקילות אפשר.', { level: 1 }),
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0, cleanup = null;
      var mix = sp.mix ? ctx.shuffle(sp.mix.slice()) : null;

      // riddles played lately (riddleKey), between levels and visits
      var MEM = 'fake-coin:riddles';
      function boardMem() { var r = BrainGames.state.recent || (BrainGames.state.recent = {}); return r[MEM] || (r[MEM] = []); }
      function rememberBoard(P) {
        var m = boardMem(), k = riddleKey(P), j = m.indexOf(k);
        if (j >= 0) m.splice(j, 1);
        m.push(k);
        if (m.length > 200) m.splice(0, m.length - 200);
        try { BrainGames.save(); } catch (e) { /* storage may be off */ }
      }

      function nextRound() {
        if (cleanup) { cleanup(); cleanup = null; }
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'מצאתם ' + good + ' מתוך ' + ROUNDS + ' מטבעות מזויפים בכמה שפחות שקילות' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        if (ctx.tutorial) { // the guided round: always 3 coins, one lighter, nothing weighed yet
          play({ n: 3, ref: 0, type: 'L', marks: true, W: 1, clue: null, cand: [{ c: 0, t: 'L' }, { c: 1, t: 'L' }, { c: 2, t: 'L' }] });
          return;
        }
        if (sp.detective && (round === ROUNDS || window.__fcDetFirst)) { var D = makeDetective(sp, ctx); if (D) { play(D); return; } }
        // a riddle not played lately, in this level or an earlier one; when all were, the one played longest ago
        var P = null, spare = null, spareAt = 1e9;
        for (var t = 0; t < 30 && !P; t++) {
          P = makePuzzle(mix ? mix[(round - 1) % mix.length] : sp, ctx);
          if (!P) continue;
          var at = boardMem().indexOf(riddleKey(P));
          if (at >= 0) { if (at < spareAt) { spare = P; spareAt = at; } P = null; }
        }
        P = P || spare;
        rememberBoard(P);
        play(P);
      }

      function play(P, retry) { // retry: the same riddle again after mistakes (every coin in doubt again)
        root.innerHTML = '';
        if (!P.cand0) P.cand0 = P.cand.slice();
        P.cand = P.cand0.slice();
        var N = P.n + P.ref, unknown = P.type === 'U';
        var where = []; // per coin: 0 tray, 'R' / 'L' pan
        for (var c = 0; c < N; c++) where.push(0);
        var active = 'R', used = 0, hints = 0, mistakes = 0, done = false, busy = false, picking = false, pickCoin = -1;
        var log = [];
        P.hist = [];
        root.__fc = P; // read by the automated tests
        if (P.clue) { // a weighing already done: first in the list, and in the explanations
          P.hist.push({ R: P.clue.R, L: P.clue.L, o: P.clue.o, clue: true });
          log.push('כבר נשקל: ' + said(P.clue.R, P.clue.L, P.clue.o));
        }
        var det = !!P.detective, note = [], noteMode = false, detStep = 0;
        if (det) P.detective.forEach(function (w, k) { P.hist.push(w); log.push((k + 1) + '. ' + said(w.R, w.L, w.o)); });

        var what = P.type === 'L' ? ['מטבע אחד מזויף, ', el('b', null, 'קל יותר'), '. מצאו אותו.']
          : P.type === 'H' ? ['מטבע אחד מזויף, ', el('b', null, 'כבד יותר'), '. מצאו אותו.']
          : ['מטבע אחד מזויף, ', el('b', null, 'קל או כבד'), '. מצאו אותו ואיזה הוא.'];
        if (P.ref) what = what.concat([P.ref > 1 ? ' האפורים אמיתיים.' : ' האפור אמיתי.']);
        if (det) what = [el('b', null, '🕵️ חידת בלש: '), 'כבר שקלו בשבילכם. מטבע אחד מזויף, ', el('b', null, P.type === 'L' ? 'קל יותר' : P.type === 'H' ? 'כבד יותר' : 'קל או כבד'),
          '. לפי השקילות, מי הוא' + (P.type === 'U' ? ', ואיזה?' : '?')];
        if (P.cap) what = what.concat([' בכל כף ', el('b', null, 'עד ' + P.cap), ' ' + (P.cap === 1 ? 'מטבע.' : 'מטבעות.')]);
        CAP = P.cap || 0; // the scale and the hints count with this riddle's pans
        var rule = el('p', { class: 'fc-rule' }, what);
        var countEl = el('div', { class: 'fc-count', 'aria-live': 'polite' });

        var coins = [];
        for (c = 0; c < N; c++) (function (c) {
          var isRef = c >= P.n;
          coins.push(el('button', { class: 'fc-coin' + (isRef ? ' is-ref is-real' : ''), type: 'button', 'aria-label': 'מטבע ' + label(c) + (isRef ? ', אמיתי' : ''), onclick: function () { tapCoin(c); } }, label(c)));
        })(c);
        function pan(side) {
          var bowl = el('div', { class: 'fc-bowl' }), tag = el('div', { class: 'fc-tag' });
          var p = el('div', { class: 'fc-pan is-' + side.toLowerCase(), role: 'button', tabindex: '0', 'aria-label': side === 'R' ? 'הכף הימנית' : 'הכף השמאלית',
            onclick: function (ev) { if (ev.target.closest('.fc-coin')) return; tapPan(side); } }, [tag, el('div', { class: 'fc-strings' }), bowl]);
          p.__bowl = bowl; p.__tag = tag;
          return p;
        }
        var pans = { R: pan('R'), L: pan('L') };
        var beam = el('div', { class: 'fc-beam' });
        var scale = el('div', { class: 'fc-scale' }, [el('div', { class: 'fc-post' }), el('div', { class: 'fc-base' }), beam, pans.R, pans.L]);
        var tray = el('div', { class: 'fc-tray', 'aria-label': 'המטבעות' });
        var logEl = el('ol', { class: 'fc-log' });
        var weighBtn = el('button', { class: 'btn btn-primary', type: 'button', onclick: doWeigh }, '⚖️ שקול');
        var foundBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: startPick }, '🔍 מצאתי');
        var backBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: allBack }, 'החזר');
        var hintBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: hint }, 'רמז');
        // the player's own notes (from level 4): in this mode a tap marks a coin ✓ real, ⬆ maybe heavier, ⬇ maybe lighter
        var noteBtn = el('button', { class: 'btn btn-quiet fc-notebtn', type: 'button', 'aria-pressed': 'false', onclick: toggleNotes }, '✏️ סימון');
        var acts = el('div', { class: 'fc-acts' }, P.marks ? [weighBtn, foundBtn, backBtn, hintBtn] : [weighBtn, foundBtn, noteBtn, backBtn, hintBtn]);
        var heavyBtn = el('button', { class: 'btn btn-primary', type: 'button', onclick: function () { answer(pickCoin, 'H'); } }, 'הוא כבד יותר');
        var lightBtn = el('button', { class: 'btn btn-primary', type: 'button', onclick: function () { answer(pickCoin, 'L'); } }, 'הוא קל יותר');
        var cancelBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: stopPick }, 'ביטול');
        var askRow = el('div', { class: 'fc-acts', hidden: true }, [lightBtn, heavyBtn, cancelBtn]);
        var waitRow = el('div', { class: 'fc-wait', hidden: true });
        var wrap = el('div', { class: 'fc-wrap' }, [scale, tray]);
        root.classList.add('g-split');
        root.appendChild(wrap);
        // the count heads the list of weighings, in one compact box under the coins
        // start the board over (user: "I am missing a way to start over the board"): the weighings are forgotten
        // (on the count's line: an extra line would push the board off a phone)
        var againBtn = el('button', { class: 'fc-again', type: 'button', hidden: true, 'aria-label': 'להתחיל את הלוח מחדש', onclick: startOver }, '↺ מחדש');
        ctx.confirmTap(againBtn, 'בטוחים? לחצו שוב');
        var countRow = el('div', { class: 'fc-countrow' }, [countEl, againBtn]);
        root.appendChild(el('div', { class: 'g-side' }, [rule, el('div', { class: 'fc-logbox' }, [countRow, logEl]), acts, askRow, waitRow]));
        /* dragging (user: "can we allow drag as well?"): a coin goes to the pan it is dropped on, or back to the row
           below; a short tap still works as before */
        var drag = null, dragEnd = 0;
        coins.forEach(function (b, i) {
          b.addEventListener('pointerdown', function (ev) { if (done || busy || picking || noteMode) return; drag = { i: i, x: ev.clientX, y: ev.clientY, ghost: null }; });
        });
        function dropTarget(x, y) {
          var t = document.elementFromPoint(x, y);
          if (!t || !t.closest) return null;
          if (t.closest('.fc-pan')) return t.closest('.fc-pan') === pans.R ? 'R' : 'L';
          if (t.closest('.fc-tray') || t.closest('.fc-wrap')) return 0;
          return null;
        }
        function onDragMove(ev) {
          if (!drag) return;
          if (!drag.ghost) {
            if (Math.abs(ev.clientX - drag.x) + Math.abs(ev.clientY - drag.y) < 10) return;
            var src = coins[drag.i], r = src.getBoundingClientRect();
            drag.ghost = src.cloneNode(true);
            drag.ghost.style.cssText = 'position:fixed;z-index:80;pointer-events:none;margin:0;width:' + r.width + 'px;height:' + r.height + 'px;transform:scale(1.15);box-shadow:0 4px 12px rgba(0,0,0,.35);';
            document.body.appendChild(drag.ghost);
            src.style.opacity = '.35';
          }
          var gw = drag.ghost.offsetWidth;
          drag.ghost.style.left = (ev.clientX - gw / 2) + 'px';
          drag.ghost.style.top = (ev.clientY - gw / 2) + 'px';
          var over = dropTarget(ev.clientX, ev.clientY);
          pans.R.classList.toggle('is-over', over === 'R');
          pans.L.classList.toggle('is-over', over === 'L');
          ev.preventDefault();
        }
        function onDragEnd(ev) {
          if (!drag) return;
          var D = drag; drag = null;
          pans.R.classList.remove('is-over'); pans.L.classList.remove('is-over');
          if (!D.ghost) return; // a tap: the click handles it
          D.ghost.remove(); coins[D.i].style.opacity = '';
          dragEnd = Date.now();
          var side = ev && ev.type !== 'pointercancel' ? dropTarget(ev.clientX, ev.clientY) : null;
          if (side === null || done || busy) { draw(); return; }
          if (side && side !== where[D.i] && P.cap && onPan(side).length >= P.cap) {
            ctx.setStatus('בכל כף יש מקום רק ל' + (P.cap === 1 ? 'מטבע אחד' : '-' + P.cap + ' מטבעות'));
            draw(); return;
          }
          unweigh();
          where[D.i] = side;
          if (side) active = side;
          ctx.sound('tap'); clearMarks(); ctx.setStatus(baseStatus); draw();
        }
        document.addEventListener('pointermove', onDragMove, { passive: false });
        document.addEventListener('pointerup', onDragEnd);
        document.addEventListener('pointercancel', onDragEnd);
        cleanup = function () {
          root.classList.remove('g-split');
          document.removeEventListener('pointermove', onDragMove);
          document.removeEventListener('pointerup', onDragEnd);
          document.removeEventListener('pointercancel', onDragEnd);
        };
        var baseStatus = 'לחצו על מטבעות כדי לשים אותם בכף הצהובה';
        ctx.setStatus(baseStatus);

        var weighed = false; // the coins on the pans are the ones just weighed (the scale shows the result)
        function unweigh() { if (!weighed) return; weighed = false; tilt('='); }
        function onPan(s) { var out = []; for (var i = 0; i < N; i++) if (where[i] === s) out.push(i); return out; }
        function draw() {
          var kd = kinds(P, P.cand);
          tray.innerHTML = '';
          ['R', 'L'].forEach(function (s) { pans[s].__bowl.innerHTML = ''; });
          for (var i = 0; i < N; i++) {
            var b = coins[i], real = i >= P.n || (P.marks ? !kd.by[i] : note[i] === 1);
            b.classList.toggle('is-real', real);
            var mark = b.querySelector('i'); if (mark) mark.remove();
            if (P.marks && i < P.n && !real && unknown && kd.by[i].length === 1) b.appendChild(el('i', { 'aria-hidden': 'true' }, kd.by[i] === 'H' ? '⬆' : '⬇'));
            if (!P.marks && (note[i] === 2 || note[i] === 3)) b.appendChild(el('i', { 'aria-hidden': 'true' }, note[i] === 2 ? '⬆' : '⬇'));
            if (real && i < P.n) b.appendChild(el('i', { 'aria-hidden': 'true' }, '✓'));
            if (where[i]) { pans[where[i]].__bowl.appendChild(b); if (N <= 13) tray.appendChild(el('span', { class: 'fc-slot', 'aria-hidden': 'true' })); } // many coins: no empty places (they would take rows)
            else tray.appendChild(b);
          }
          ['R', 'L'].forEach(function (s) {
            pans[s].classList.toggle('is-active', s === active && !done && !picking);
            pans[s].__tag.textContent = (s === active && !done && !picking ? '⬇ לכאן' : '') + (P.cap ? (s === active && !done && !picking ? ' · ' : '') + 'עד ' + P.cap : '');
          });
          wrap.classList.toggle('is-picking', picking);
          wrap.classList.toggle('is-noting', noteMode);
          noteBtn.classList.toggle('is-on', noteMode); noteBtn.setAttribute('aria-pressed', String(noteMode));
          noteBtn.textContent = noteMode ? '✏️ סיום סימון' : '✏️ סימון';
          noteBtn.disabled = done || busy || picking;
          countEl.innerHTML = '';
          countEl.appendChild(el('span', null, det ? [el('b', null, P.detective.length === 1 ? 'שקילה אחת' : P.detective.length + ' שקילות'), ' כבר נעשו:']
            : ['שקילות: ', el('b', null, String(used)), ' · אפשר ב-' + P.W + (P.clue ? ' מעכשיו' : '')]));
          logEl.innerHTML = '';
          log.slice(det ? 0 : -4).forEach(function (x) { logEl.appendChild(el('li', null, x)); });
          var r = onPan('R').length, l = onPan('L').length;
          weighBtn.disabled = done || busy || picking || !r || !l || weighed; // the same coins again: nothing new to learn
          againBtn.hidden = done || picking || !used;
          foundBtn.disabled = backBtn.disabled = hintBtn.disabled = done || busy || picking;
          if (det) hintBtn.disabled = done || busy; // a detective riddle is all picking: the hint stays
          backBtn.disabled = backBtn.disabled || (!r && !l);
        }
        function tapCoin(i) {
          if (done || busy || Date.now() - dragEnd < 350) return; // (the click that ends a drag is not a tap)
          if (picking) { pickAt(i); return; }
          if (noteMode) { // the player's own note on this coin
            if (i >= P.n) { ctx.setStatus('המטבע האפור אמיתי בכל מקרה'); return; }
            note[i] = unknown ? (note[i] + 1) % 4 : note[i] ? 0 : 1;
            ctx.sound('tap');
            ctx.setStatus('מטבע ' + label(i) + ': ' + ['בלי סימון', '✓ אמיתי', '⬆ אולי כבד יותר', '⬇ אולי קל יותר'][note[i]] + (unknown ? '. לחיצה נוספת מחליפה' : ''));
            draw(); return;
          }
          if (!where[i] && P.cap && onPan(active).length >= P.cap) { // the pan is full
            ctx.setStatus('בכל כף יש מקום רק ל' + (P.cap === 1 ? 'מטבע אחד' : '-' + P.cap + ' מטבעות') + '. לחצו על מטבע בכף כדי להחזיר אותו');
            return;
          }
          ctx.sound('tap');
          unweigh();
          where[i] = where[i] ? 0 : active;
          clearMarks();
          ctx.setStatus(baseStatus);
          draw();
        }
        function tapPan(s) {
          if (done || busy || picking) return;
          active = s; ctx.sound('tap'); unweigh(); clearMarks();
          ctx.setStatus('עכשיו המטבעות שתלחצו עליהם יעלו ל' + (s === 'R' ? 'כף הימנית' : 'כף השמאלית'));
          draw();
        }
        function toggleNotes() {
          if (done || busy || picking) return;
          noteMode = !noteMode; ctx.sound('tap'); clearMarks();
          ctx.setStatus(noteMode ? (unknown ? 'סימון: לחצו על מטבע. פעם אחת ✓ אמיתי, שוב ⬆ אולי כבד, שוב ⬇ אולי קל, ושוב בלי סימון.'
            : 'סימון: לחצו על מטבע שהשקילות הראו שהוא אמיתי, והוא יסומן ✓. לחיצה נוספת מוחקת.') : baseStatus);
          draw(); fit();
        }
        function startOver() {
          if (done || busy || picking) return;
          note = []; noteMode = false;
          unweigh();
          for (var i = 0; i < N; i++) where[i] = 0;
          P.cand = P.cand0.slice();
          P.hist = P.hist.filter(function (h) { return h.clue; }); // a weighing given at the start stays
          log = log.slice(0, P.clue ? 1 : 0);
          used = 0; active = 'R';
          clearMarks();
          ctx.sound('tap');
          ctx.setStatus('מתחילים מחדש: כל המטבעות במקום, והשקילות נמחקו');
          draw(); fit();
        }
        function allBack() { if (done || busy) return; unweigh(); for (var i = 0; i < N; i++) where[i] = 0; active = 'R'; clearMarks(); ctx.setStatus(baseStatus); draw(); }
        function clearMarks() { coins.forEach(function (b) { b.classList.remove('is-tip', 'is-bad', 'is-good'); }); if (tipEls) clearTip(); }
        function tilt(o) {
          beam.style.setProperty('--ang', o === 'R' ? '9deg' : o === 'L' ? '-9deg' : '0deg');
          pans.R.style.setProperty('--dy', o === 'R' ? '1.1rem' : o === 'L' ? '-1.1rem' : '0rem');
          pans.L.style.setProperty('--dy', o === 'L' ? '1.1rem' : o === 'R' ? '-1.1rem' : '0rem');
        }
        /* a weighing in words, by the coins themselves (user: "which one is the right one?"): "א–ג כבדים יותר מ-ד–ו"
           or "ז ו-ח שוקלים אותו דבר" */
        function said(R, Lp, o) {
          if (o === '=') return names(R) + ' ו-' + names(Lp) + ' שוקלים אותו דבר';
          var heavy = o === 'R' ? R : Lp, light = o === 'R' ? Lp : R;
          return names(heavy) + (heavy.length === 1 ? ' כבד' : ' כבדים') + ' יותר מ-' + names(light);
        }
        // "א–ט" for a run of coins in a row, so a long weighing stays one line
        function names(list) {
          var out = [], a = 0;
          list = list.slice().sort(function (x, y) { return x - y; });
          for (var i = 1; i <= list.length; i++) {
            if (i < list.length && list[i] === list[i - 1] + 1) continue;
            out.push(i - a >= 3 ? label(list[a]) + '–' + label(list[i - 1]) : list.slice(a, i).map(label).join(','));
            a = i;
          }
          return out.join(',');
        }

        function doWeigh() {
          if (done || busy || picking) return;
          var R = onPan('R'), Lp = onPan('L');
          if (!R.length || !Lp.length) { ctx.setStatus('שימו מטבעות בשתי הכפות'); return; }
          if (R.length !== Lp.length) {
            ctx.setStatus('בכל כף צריך אותו מספר מטבעות (עכשיו ' + R.length + ' מול ' + Lp.length + '). אחרת הכף עם יותר מטבעות תרד תמיד, ולא נלמד כלום.');
            return;
          }
          busy = true; clearMarks();
          var res = weigh(P, R, Lp, P.W - used - 1, ctx);
          P.cand = res.cand; used++;
          P.hist.push({ R: R, L: Lp, o: res.o }); // for the explanations after a wrong answer
          tilt(res.o);
          ctx.sound('tap');
          log.push(used + '. ' + said(R, Lp, res.o));
          ctx.setStatus('שקילה ' + used + ': ' + said(R, Lp, res.o));
          draw();
          /* the scale stays as it weighed, coins and all, so the player can look and think (user: "why don't you keep
             the weigh ... what is the hurry"); it levels when something changes (unweigh) */
          ctx.wait(800).then(function () {
            busy = false; weighed = true;
            ctx.setStatus('שקילה ' + used + ': ' + said(R, Lp, res.o)); // the result in the coins' own letters
            draw(); fit(); // the list of weighings grew
          });
        }

        function startPick() {
          if (done || busy) return;
          noteMode = false;
          unweigh();
          for (var i = 0; i < N; i++) where[i] = 0;
          picking = true; clearMarks();
          acts.hidden = true; askRow.hidden = false;
          lightBtn.hidden = heavyBtn.hidden = true;
          ctx.setStatus('לחצו על המטבע המזויף');
          draw();
        }
        function stopPick() { picking = false; pickCoin = -1; askRow.hidden = true; acts.hidden = false; clearMarks(); ctx.setStatus(baseStatus); draw(); }
        function pickAt(i) {
          if (i >= P.n) { ctx.setStatus('המטבע האפור אמיתי. לחצו על המטבע המזויף'); return; }
          clearMarks();
          pickCoin = i; coins[i].classList.add('is-tip');
          if (!unknown) { answer(i, P.type); return; }
          lightBtn.hidden = heavyBtn.hidden = false;
          ctx.setStatus('מטבע ' + label(i) + ': הוא קל יותר או כבד יותר?');
        }

        // why (coin c, kind t) cannot be the fake: the first weighing it does not fit
        function whyNot(c, t) {
          for (var k = 0; k < P.hist.length; k++) {
            var w = P.hist[k], onR = w.R.indexOf(c) >= 0, onL = w.L.indexOf(c) >= 0;
            var at = w.clue ? 'בשקילה שכבר נעשתה' : 'בשקילה ' + (k + (P.clue ? 0 : 1));
            if (w.o === '=' && (onR || onL)) return at + ' מטבע ' + label(c) + ' היה על המאזניים, והן היו מאוזנות. אז הוא אמיתי.';
            if (w.o !== '=' && !onR && !onL) return at + ' המאזניים נטו, ומטבע ' + label(c) + ' לא היה עליהן. אז הוא אמיתי.';
            if (w.o !== '=') {
              var down = (onR && w.o === 'R') || (onL && w.o === 'L');
              if (down && t === 'L') return at + ' מטבע ' + label(c) + ' היה בכף שירדה. אז הוא לא יכול להיות קל יותר.';
              if (!down && t === 'H') return at + ' מטבע ' + label(c) + ' היה בכף שעלתה. אז הוא לא יכול להיות כבד יותר.';
            }
          }
          return 'מטבע ' + label(c) + ' לא מתאים לשקילות.';
        }

        function answer(c, t) {
          if (done || c < 0) return;
          var fits = P.cand.some(function (x) { return x.c === c && x.t === t; });
          if (fits && P.cand.length === 1) return win(c);
          mistakes++; busy = true;
          coins[c].classList.remove('is-tip'); coins[c].classList.add('is-bad');
          var msg;
          if (!fits) msg = whyNot(c, t);
          else {
            var other = P.cand.filter(function (x) { return !(x.c === c && x.t === t); })[0];
            msg = 'אולי, אבל עוד לא בטוח: ' + (other.c === c ? 'מטבע ' + label(c) + ' יכול להיות גם ' + (other.t === 'H' ? 'כבד' : 'קל') + ' יותר.' : 'גם מטבע ' + label(other.c) + ' יכול להיות המזויף.') + ' צריך עוד שקילה.';
          }
          ctx.sound('wrong');
          ctx.setStatus(msg);
          askRow.hidden = true;
          ctx.next('הבנתי, ממשיכים', waitRow).then(function () {
            waitRow.hidden = true; busy = false; pickCoin = -1;
            if (det) { picking = true; askRow.hidden = false; lightBtn.hidden = heavyBtn.hidden = true; clearMarks(); ctx.setStatus('לחצו על המטבע המזויף'); draw(); return; }
            picking = false; acts.hidden = false;
            clearMarks(); ctx.setStatus(baseStatus); draw();
          });
        }
        function win(c) {
          done = true; picking = false; askRow.hidden = true;
          clearMarks(); coins[c].classList.add('is-good');
          draw();
          var ok = used <= P.W && hints <= 1 && !mistakes;
          if (ok && !retry) good++;
          var kind = unknown ? (P.cand[0].t === 'H' ? ' והוא כבד יותר' : ' והוא קל יותר') : '';
          var msg = ok ? 'מצוין! מטבע ' + label(c) + ' מזויף' + kind + (used <= P.W ? ', ב-' + used + (used === 1 ? ' שקילה' : ' שקילות') : '')
            : 'מטבע ' + label(c) + ' מזויף' + kind + '. ' + (mistakes ? 'אבל בדרך ' + (mistakes === 1 ? 'הייתה תשובה אחת לא נכונה' : 'היו ' + mistakes + ' תשובות לא נכונות') + '. בפעם הבאה נסו בלי טעויות.'
              : used > P.W ? 'שקלתם ' + used + ' פעמים, ואפשר היה ב-' + P.W + '.' : 'בעזרת ' + hints + ' רמזים. בפעם הבאה נסו עם רמז אחד לכל היותר.');
          if (!ok) { // found, but not counted: said warmly with the happy sound (user), no pop-up (it would cover the button)
            ctx.cheer('כל הכבוד, מצאתם! מטבע ' + label(c) + ' מזויף' + kind + ' 👏 ' + (mistakes ? 'בפעם הבאה ננסה בלי טעויות' : used > P.W ? 'אפשר היה גם ב-' + P.W + ' שקילות. בפעם הבאה ננסה' : 'בפעם הבאה ננסה עם רמז אחד לכל היותר') + ', כדי שייספר');
            acts.hidden = true;
            ctx.next('ממשיכים ←', waitRow).then(nextRound);
            return;
          }
          ctx.setStatus(msg);
          ctx.feedback(true).then(function () {
            ctx.wait(ctx.SOLVED_MS).then(nextRound);
          });
        }

        // the first press: the idea; the next presses: how many coins of each kind on each pan
        /* a hint: a weighing that finds the fake in the weighings left, worked out from the coins already on the pans, one
           tap at a time (purple: the coin or pan to tap; the whole plan said first); a coin on a pan that no such weighing
           can keep: red (tap it to take it back); the coin found: "מצאתי" and then it */
        var tipEls = [];
        function clearTip() { tipEls.forEach(function (e) { e.classList.remove('is-tip', 'is-bad'); }); tipEls = []; }
        function mark(e, cls) { if (e) { e.classList.add(cls); tipEls.push(e); } }
        function kindOf(kd, c) { var s0 = kd.by[c] || ''; return s0.length === 2 ? 'u' : s0 === 'H' ? 'h' : s0 === 'L' ? 'l' : 'g'; }
        function hint() {
          if (done || busy) return;
          hints++;
          clearMarks(); clearTip();
          var say = function (t) { ctx.setStatus('רמז: ' + t); setTimeout(fit, 0); };
          if (det && detStep < P.detective.length) { // one weighing at a time: what it proves (purple: the coins it leaves)
            var w = P.detective[detStep], at = 'שקילה ' + (detStep + 1) + ': ';
            detStep++;
            if (w.o === '=') { say(at + 'המאזניים מאוזנות, אז ' + names(w.R.concat(w.L)) + ' אמיתיים. המזויף בין המטבעות שלא היו עליהן.'); return; }
            var down = w.o === 'R' ? w.R : w.L, up = w.o === 'R' ? w.L : w.R;
            var off = []; for (var q0 = 0; q0 < P.n; q0++) if (w.R.indexOf(q0) < 0 && w.L.indexOf(q0) < 0) off.push(q0);
            var offTxt = off.length ? names(off) + ' לא היו על המאזניים, אז הם אמיתיים. ' : '';
            if (P.type === 'L') { up.forEach(function (c) { mark(coins[c], 'is-tip'); }); say(at + offTxt + 'המזויף קל, אז הוא בכף שעלתה: ' + names(up) + ' (בסגול).'); return; }
            if (P.type === 'H') { down.forEach(function (c) { mark(coins[c], 'is-tip'); }); say(at + offTxt + 'המזויף כבד, אז הוא בכף שירדה: ' + names(down) + ' (בסגול).'); return; }
            say(at + offTxt + 'המזויף על המאזניים: או כבד בכף שירדה (' + names(down) + '), או קל בכף שעלתה (' + names(up) + ').'); return;
          }
          if (!P.marks && !det) { // a ✓ on a coin that may still be the fake: red first
            var kdN = kinds(P, P.cand);
            for (var qn = 0; qn < P.n; qn++) if (note[qn] === 1 && kdN.by[qn]) {
              mark(coins[qn], 'is-bad');
              say('סימנתם ✓ על מטבע ' + label(qn) + ' (באדום), אבל השקילות עוד לא הראו שהוא אמיתי: הוא עדיין יכול להיות המזויף. לחצו "✏️ סימון" ואז עליו כדי לשנות.');
              return;
            }
          }
          var kd = kinds(P, P.cand), left = Math.max(1, P.W - used);
          if (P.cand.length === 1 || (kd.u === 0 && kd.h + kd.l === 1)) {
            var c0 = P.cand[0].c, t0 = P.cand[0].t;
            var why = 'כל שאר המטבעות אמיתיים לפי השקילות, אז מטבע ' + label(c0) + ' הוא המזויף' + (unknown ? ', והוא ' + (t0 === 'H' ? 'כבד' : 'קל') + ' יותר' : '') + '.';
            if (!picking) { mark(foundBtn, 'is-tip'); mark(coins[c0], 'is-tip'); say(why + ' לחצו "מצאתי" ואז על מטבע ' + label(c0) + ' (הסגול).'); return; }
            if (pickCoin !== c0) { mark(coins[c0], 'is-tip'); say(why + ' לחצו על מטבע ' + label(c0) + ' (הסגול).'); return; }
            mark(t0 === 'H' ? heavyBtn : lightBtn, 'is-tip'); say(why + ' לחצו "' + (t0 === 'H' ? 'הוא כבד יותר' : 'הוא קל יותר') + '".'); return;
          }
          if (picking) { mark(cancelBtn, 'is-tip'); say('עוד יותר ממטבע אחד יכול להיות המזויף, אז צריך עוד שקילה. לחצו "ביטול".'); return; }
          if (weighed) { mark(backBtn, 'is-tip'); say('המאזניים כבר אמרו מה שהן יכולות על המטבעות האלה. לחצו "החזר" כדי להוריד אותם, ואז נכין שקילה חדשה.'); return; }
          var R = onPan('R'), Lp = onPan('L');
          var count = function (list) { var o = { u: 0, h: 0, l: 0, g: 0 }; list.forEach(function (c) { o[kindOf(kd, c)]++; }); return o; };
          var lo = function (a, b2) { return { u1: a.u, u2: b2.u, h1: a.h, h2: b2.h, l1: a.l, l2: b2.l, g1: a.g, g2: b2.g }; };
          var find = function (R1, L1) {
            var cr = count(R1), cl = count(L1);
            for (var k = left; k < left + 3; k++) { var w0 = weighingFrom(kd.u, kd.h, kd.l, kd.g, k, lo(cr, cl)); if (w0) return { w: w0, k: k }; }
            return null;
          };
          var f = find(R, Lp);
          if (!f) {
            // the coin on a pan that has to come down
            var on = R.concat(Lp), drop = -1;
            for (var q = 0; q < on.length && drop < 0; q++) {
              var c1 = on[q];
              if (find(R.filter(function (x) { return x !== c1; }), Lp.filter(function (x) { return x !== c1; }))) drop = c1;
            }
            if (drop < 0) { mark(backBtn, 'is-tip'); say('עם המטבעות שעל המאזניים, השקילה לא תספיק כדי למצוא את המזויף בשקילות שנשארו. לחצו "החזר" ונתחיל אותה מחדש.'); return; }
            mark(coins[drop], 'is-bad');
            say('עם מטבע ' + label(drop) + ' (האדום) על המאזניים, בחלק מהתוצאות יישארו יותר מדי מטבעות חשודים. לחצו עליו כדי להחזיר אותו.');
            return;
          }
          // the coins of the plan: those already on the pans, then the first free coins of each kind
          var w = f.w, free = [];
          for (var c = 0; c < N; c++) if (!where[c]) free.push(c);
          var need = { R: { u: w.u1, h: w.h1, l: w.l1, g: w.g1 }, L: { u: w.u2, h: w.h2, l: w.l2, g: w.g2 } };
          var plan = { R: R.slice(), L: Lp.slice() };
          [['R', R], ['L', Lp]].forEach(function (x) { x[1].forEach(function (c2) { need[x[0]][kindOf(kd, c2)]--; }); });
          ['R', 'L'].forEach(function (s0) {
            ['u', 'h', 'l', 'g'].forEach(function (t) {
              for (var i = 0; i < free.length && need[s0][t] > 0; i++) {
                if (kindOf(kd, free[i]) === t && plan.R.indexOf(free[i]) < 0 && plan.L.indexOf(free[i]) < 0) { plan[s0].push(free[i]); need[s0][t]--; }
              }
            });
          });
          var names2 = function (list) { return list.slice().sort(function (x, y) { return x - y; }).map(label).join(', ') || 'כלום'; };
          var whole = 'שקילה טובה: בימין ' + names2(plan.R) + '; בשמאל ' + names2(plan.L) + '; השאר בצד. ' +
            (f.k - 1 <= 0 ? 'אחריה יהיה ברור מי המזויף' : 'בכל תוצאה שלה, ' + (f.k - 1 === 1 ? 'עוד שקילה אחת תספיק' : 'עוד ' + (f.k - 1) + ' שקילות יספיקו')) + '. ';
          var next = null;
          ['R', 'L'].forEach(function (s0) { plan[s0].forEach(function (c2) { if (!next && where[c2] !== s0) next = { c: c2, s: s0 }; }); });
          if (!next) { mark(weighBtn, 'is-tip'); say(whole + 'לחצו "שקול".'); return; }
          if (active !== next.s) { mark(pans[next.s], 'is-tip'); say(whole + 'לחצו על הכף ה' + (next.s === 'R' ? 'ימנית' : 'שמאלית') + ' (הסגולה), ואז על מטבע ' + label(next.c) + '.'); return; }
          mark(coins[next.c], 'is-tip');
          say(whole + 'לחצו על מטבע ' + label(next.c) + ' (הסגול).');
          setTimeout(fit, 0);
        }

        /* "לימוד הכללים": coin 1 on the right pan, coin 2 on the left, weigh, then say which */
        root.__tutNext = function () {
          if (done) return null;
          if (busy) return scale; // the scale is moving: the guided round waits for it
          if (!used) {
            if (where[0] !== 'R') return active === 'R' ? coins[0] : pans.R;
            if (where[1] !== 'L') return active === 'L' ? coins[1] : pans.L;
            return weighBtn;
          }
          if (!picking) return foundBtn;
          return coins[P.cand[0].c];
        };
        root.__tutSay = function () {
          if (done) return null;
          if (busy) return 'שוקלים…';
          if (!used) {
            if (where[0] !== 'R') return 'לחצו על מטבע א: הוא יעלה לכף הימנית (הצהובה).';
            if (where[1] !== 'L') return active === 'L' ? 'עכשיו לחצו על מטבע ב, והוא יעלה לכף השמאלית.' : 'לחצו על הכף השמאלית: מטבעות שתלחצו עליהם יעלו אליה.';
            return 'מטבע ג נשאר בצד. לחצו "שקול".';
          }
          var c = P.cand[0].c;
          if (!picking) return (c === 2 ? 'המאזניים מאוזנות, אז א ו-ב אמיתיים, ו-ג הוא הקל.' : 'הכף עם מטבע ' + label(c) + ' עלתה: הוא הקל.') + ' לחצו "מצאתי".';
          return 'לחצו על מטבע ' + label(c) + '.';
        };

        if (det) { // a detective riddle: no scale to use; straight to "who is the fake?"
          scale.hidden = true; acts.hidden = true;
          picking = true; askRow.hidden = false; lightBtn.hidden = heavyBtn.hidden = true; cancelBtn.hidden = true;
          askRow.appendChild(hintBtn);
          baseStatus = 'קראו את השקילות, ולחצו על המטבע המזויף';
          ctx.setStatus(baseStatus);
        }
        draw();
        fit(); setTimeout(fit, 0);
        function fit() { ctx.fitSize(wrap, '--cs', 'min(3.6rem, calc((100vw - 3rem) / ' + Math.min(7, Math.max(4, Math.ceil(N / 2))) + ' - .3rem))', 26); }
        ctx.onScreenChange(wrap, fit, 'fc-fit');
      }

      nextRound();
      return function () { if (cleanup) cleanup(); };
    }
  });
})();
