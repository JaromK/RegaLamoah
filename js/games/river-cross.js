/* חציית הנהר — riddles of crossing a river (and one of crossing a bridge at night): bring everyone to the other bank
   without breaking the stage's rule. Five kinds of riddle, one stage after another: the farmer with animals and food
   that must not be left together, a family whose boat carries only so much weight, cats and mice, dogs and their
   owners, and a night bridge with one torch. The fewest crossings (minutes on the bridge) is found with a full search
   and shown all the time. Planning and thinking ahead (executive). Untimed. */
(function () {
  'use strict';

  /* the stages: the kind of riddle and its size for each level (1–50) */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level)), s;
    if (L > 50) return spec2(L);
    if (L <= 3) s = { fam: 'farm', n: [3, 4, 5], cap: [2, 3], lo: 5, hi: 7, guard: [0, 0, 1] };
    else if (L <= 6) s = { fam: 'weight', people: 3, lo: 5, hi: 5 };
    else if (L <= 9) s = { fam: 'cats', v: [[1, 3, 2], [1, 4, 2], [2, 2, 2], [2, 3, 2], [2, 4, 3], [3, 3, 3], [3, 4, 3], [1, 5, 3]] }; // 5–7 crossings
    else if (L <= 12) s = { fam: 'bridge', people: 4 };
    else if (L <= 15) s = { fam: 'weight', people: 4, lo: 7, hi: 7 };
    else if (L <= 18) s = { fam: 'farm', n: [4, 5, 6], cap: [2, 3], lo: 7, hi: 9, guard: [0, 1] };
    // dogs: [pairs, boat, dogs row, people without a dog]
    else if (L <= 21) s = { fam: 'dogs', v: [[2, 2, 1, 0], [2, 2, 0, 0], [3, 3, 1, 0], [3, 3, 0, 0], [2, 2, 1, 1], [2, 3, 0, 1], [3, 3, 1, 1]], lo: 5, hi: 9 };
    else if (L <= 24) s = { fam: 'cats', v: [[1, 5, 2], [1, 6, 2], [2, 4, 2], [2, 5, 2], [3, 3, 2], [3, 4, 2], [4, 4, 3], [4, 6, 3]] }; // 9–11
    else if (L <= 27) s = { fam: 'bridge', people: 5 };
    else if (L <= 30) s = { fam: 'weight', people: 4, lo: 9, hi: 9 };
    else if (L <= 33) s = { fam: 'dogs', v: [[3, 2, 1, 0], [4, 3, 1, 0], [5, 3, 1, 0], [3, 2, 1, 1], [4, 3, 1, 1], [3, 3, 0, 1], [4, 4, 0, 1]], lo: 7, hi: 13 };
    else if (L <= 36) s = { fam: 'cats', v: [[2, 6, 2], [3, 5, 2], [5, 5, 3], [4, 4, 3], [2, 5, 2], [3, 4, 2], [1, 6, 2], [4, 6, 3]] }; // 9–13
    else if (L <= 39) s = { fam: 'farm', n: [5, 6], cap: [2, 3], lo: 7, hi: 11, guard: [0, 1] };
    else if (L <= 42) s = { fam: 'bridge', people: 6 };
    else if (L <= 45) s = { fam: 'dogs', v: [[4, 3, 1, 0], [5, 4, 1, 0], [5, 4, 0, 0], [6, 4, 1, 0], [6, 4, 0, 0], [4, 3, 1, 1], [5, 4, 0, 1], [4, 4, 0, 2]], lo: 7, hi: 13 };
    else if (L <= 48) s = { fam: 'cats', v: [[3, 6, 2], [4, 5, 2], [4, 6, 2], [3, 5, 2], [2, 6, 2], [5, 5, 3]] }; // 11–17
    else s = L === 49 ? { fam: 'weight', people: 5, lo: 11, hi: 11 } : { fam: 'dogs', v: [[5, 3, 1, 0], [5, 3, 1, 1], [4, 3, 1, 2]], lo: 9, hi: 15 };
    s.rounds = L <= 21 || (L >= 37 && L <= 39) ? 2 : 1; // the short riddles (7 crossings or fewer) come two to a level
    s.slack = L <= 12 ? 4 : L <= 30 ? 2 : 0; // extra crossings (minutes) that still count as a success
    return s;
  }

  /* 51–100: new kinds of riddle, not only a shorter way: rowers that are marked, a family with pets, a bridge for
     three, bigger groups; 96–100 mix two different riddles in each level */
  function spec2(L) {
    var s;
    if (L <= 55) s = { fam: 'cats', v: [[3, 3, 2, 1, 1], [3, 3, 2, 2, 1], [3, 4, 2, 1, 1], [3, 5, 2, 1, 1], [2, 5, 2, 1, 1], [2, 6, 2, 1, 2], [5, 5, 3, 1, 1], [2, 5, 2, 2, 1]] }; // 11–13, only the marked row
    else if (L <= 60) s = { fam: 'weight', adults: 2, kids: 1, pets: ['dog', 'cat'], lo: 7, hi: 7 };
    else if (L <= 65) s = { fam: 'bridge', people: 6, cap: 3 };
    else if (L <= 70) s = { fam: 'dogs', v: [[2, 2, 0, 1], [2, 2, 0, 2], [3, 3, 0, 0], [3, 3, 0, 2], [4, 3, 0, 1], [4, 3, 0, 2], [4, 4, 0, 1], [5, 3, 0, 1], [5, 4, 0, 0], [5, 4, 0, 1], [6, 4, 0, 0]], lo: 7, hi: 9 };
    else if (L <= 75) s = { fam: 'weight', adults: 2, kids: 2, pets: ['dog', 'cat', 'fish'], lo: 9, hi: 9 };
    else if (L <= 80) s = { fam: 'bridge', people: 7 };
    else if (L <= 85) s = { fam: 'cats', v: [[3, 6, 2, 1, 1], [4, 5, 2, 2, 1], [4, 6, 2, 1, 1], [5, 5, 3, 1, 1], [3, 5, 2, 2, 1], [4, 5, 2, 1, 2], [2, 6, 2, 2, 1]] }; // 13–17
    else if (L <= 90) s = { fam: 'weight', adults: 2, kids: 2, pets: ['dog', 'cat', 'fish'], lo: 11, hi: 11 };
    else if (L <= 95) s = { fam: 'dogs', v: [[3, 2, 1, 2], [4, 2, 1, 2], [4, 3, 1, 0], [4, 3, 1, 2], [5, 3, 1, 0], [5, 3, 1, 1], [6, 4, 1, 0], [3, 2, 1, 0], [2, 2, 1, 2], [4, 3, 0, 2], [5, 3, 0, 1], [5, 4, 0, 1], [3, 2, 0, 2]], lo: 9, hi: 17 };
    else s = { mix: [53, 58, 63, 68, 73, 78, 83, 88, 93].map(spec2) };
    s.rounds = s.mix || (L > 55 && L <= 65) ? 2 : 1;
    s.slack = 0;
    return s;
  }

  /* ---------- the riddles' characters ---------- */
  var FARMER = { e: '👨‍🌾', n: 'האיכר' };
  var GUARD = { e: '🐶', n: 'כלב השמירה' };
  // f = feminine (for the verb); what each one harms when the farmer is away: hunt / eat / chase
  var ANIMALS = {
    wolf: { e: '🐺', n: 'הזאב' }, fox: { e: '🦊', n: 'השועל' }, goat: { e: '🐐', n: 'הגדי' }, sheep: { e: '🐑', n: 'הכבשה', f: 1 },
    hen: { e: '🐔', n: 'התרנגולת', f: 1 }, cat: { e: '🐈', n: 'החתול' }, mouse: { e: '🐁', n: 'העכבר' }, dog: { e: '🐕', n: 'הכלב' },
    rabbit: { e: '🐇', n: 'הארנב' }, cabbage: { e: '🥬', n: 'הכרוב' }, corn: { e: '🌽', n: 'התירס' }, cheese: { e: '🧀', n: 'הגבינה' },
    fish: { e: '🐟', n: 'הדג' }, carrot: { e: '🥕', n: 'הגזר' },
    bird: { e: '🐦', n: 'הציפור', f: 1 }, worm: { e: '🪱', n: 'התולעת', f: 1 }, bear: { e: '🐻', n: 'הדוב' }, honey: { e: '🍯', n: 'הדבש' },
    snake: { e: '🐍', n: 'הנחש' }, frog: { e: '🐸', n: 'הצפרדע', f: 1 }, fly: { e: '🪰', n: 'הזבוב' }
  };
  var HARMS = {
    wolf: [['goat', 'hunt'], ['sheep', 'hunt'], ['hen', 'hunt'], ['rabbit', 'hunt']], fox: [['hen', 'hunt'], ['rabbit', 'hunt'], ['mouse', 'hunt']],
    goat: [['cabbage', 'eat'], ['carrot', 'eat']], sheep: [['cabbage', 'eat']], hen: [['corn', 'eat'], ['worm', 'eat']], cat: [['mouse', 'hunt'], ['fish', 'eat'], ['bird', 'hunt']],
    mouse: [['cheese', 'eat'], ['corn', 'eat']], dog: [['cat', 'chase']], rabbit: [['carrot', 'eat'], ['cabbage', 'eat']],
    bird: [['worm', 'eat'], ['corn', 'eat'], ['fly', 'eat']], bear: [['honey', 'eat'], ['fish', 'eat']], snake: [['mouse', 'hunt'], ['frog', 'hunt'], ['bird', 'hunt']],
    frog: [['fly', 'eat'], ['worm', 'eat']]
  };
  var VERB = { hunt: ['יטרוף את', 'תטרוף את'], eat: ['יאכל את', 'תאכל את'], chase: ['ירדוף אחרי', 'תרדוף אחרי'] };
  var NOW = { hunt: ['טורף את', 'טורפת את'], eat: ['אוכל את', 'אוכלת את'], chase: ['רודף אחרי', 'רודפת אחרי'] }; // the rule card says it in words
  // the hunters and the hunted of "cats and mice" (the same rule, a different look)
  var CAT_SKINS = [
    { a: '🐈', as: 'חתולים', b: '🐁', bs: 'עכברים', verb: 'ירדפו אחרי' },
    { a: '🦊', as: 'שועלים', b: '🐔', bs: 'תרנגולות', verb: 'יטרפו את' },
    { a: '🐺', as: 'זאבים', b: '🐑', bs: 'כבשים', verb: 'יטרפו את' }
  ];
  var FARM3 = [['wolf', 'goat', 'cabbage'], ['fox', 'hen', 'corn'], ['cat', 'mouse', 'cheese'], ['dog', 'cat', 'fish'], ['fox', 'rabbit', 'carrot']];
  var COLOURS = [['red', 'האדום'], ['blue', 'הכחול'], ['yellow', 'הצהוב'], ['green', 'הירוק'], ['purple', 'הסגול'], ['black', 'השחור']];
  var OWNERS = ['👨', '👩', '🧔', '👵', '👴', '👱'];
  // a family's pets: they do not row, and without a person the dog chases the cat and the cat eats the fish
  var PETS = { dog: { e: '🐕', n: 'הכלב', w: [10, 20] }, cat: { e: '🐈', n: 'החתול', w: [10] }, fish: { e: '🐟', n: 'הדג', w: [10] } };
  var PET_HARMS = [['dog', 'cat', 'chase'], ['cat', 'fish', 'eat']];
  var FAMILY = { adults: [{ e: '👨', n: 'אבא' }, { e: '👩', n: 'אמא' }, { e: '👴', n: 'סבא' }, { e: '👵', n: 'סבתא' }],
    kids: [{ e: '👦', n: 'הילד' }, { e: '👧', n: 'הילדה' }], dog: { e: '🐕', n: 'הכלב' } };
  // the bridge: the faster walkers first (children), the slowest last (grandparents)
  var WALKERS = { 4: [['👦', 'הילד'], ['👩', 'אמא'], ['👨', 'אבא'], ['👴', 'סבא']],
    5: [['👦', 'הילד'], ['👧', 'הילדה'], ['👩', 'אמא'], ['👨', 'אבא'], ['👴', 'סבא']],
    6: [['👦', 'הילד'], ['👧', 'הילדה'], ['👩', 'אמא'], ['👨', 'אבא'], ['👵', 'סבתא'], ['👴', 'סבא']],
    7: [['👦', 'הילד'], ['👧', 'הילדה'], ['🧑', 'הדוד'], ['👩', 'אמא'], ['👨', 'אבא'], ['👵', 'סבתא'], ['👴', 'סבא']] };

  /* ---------- the model: side[i] = 0 (start, the top bank) or 1 (the goal, the bottom bank); b = the boat's bank ---------- */
  // what goes wrong on a bank, or null: { s: bank, who: [items], …details }
  function bad(P, side) {
    for (var s = 0; s < 2; s++) {
      var on = [];
      for (var i = 0; i < P.items.length; i++) if (side[i] === s) on.push(i);
      // pairs that must not be left together with nobody to watch them (the farmer, or any person of the family)
      if (P.eats && P.eats.length && !on.some(function (i) { return P.items[i].watch; })) {
        for (var k = 0; k < P.eats.length; k++) { var a = P.eats[k][0], b = P.eats[k][1]; if (side[a] === s && side[b] === s) return { s: s, who: [a, b], verb: P.eats[k][2] }; }
      }
      if (P.fam === 'cats') {
        var cats = on.filter(function (i) { return P.items[i].role === 'cat'; }), mice = on.filter(function (i) { return P.items[i].role === 'mouse'; });
        if (mice.length && cats.length > mice.length) return { s: s, who: cats.concat(mice), c: cats.length, m: mice.length };
      } else if (P.fam === 'dogs') {
        for (var d = 0; d < on.length; d++) {
          var it = P.items[on[d]];
          if (it.role !== 'dog' || side[it.owner] === s) continue;
          for (var o = 0; o < on.length; o++) if (P.items[on[o]].role === 'owner') return { s: s, who: [on[d], on[o]], dog: on[d], other: on[o] };
        }
      }
    }
    return null;
  }
  // every legal crossing from a position: groups of up to cap from the boat's bank, one of them rows, light enough, safe
  function moves(P, side, b) {
    var here = [], out = [];
    for (var i = 0; i < P.items.length; i++) if (side[i] === b) here.push(i);
    (function pick(from, S, w) {
      if (S.length && S.some(function (x) { return P.items[x].row; })) {
        var ns = side.slice();
        S.forEach(function (x) { ns[x] = 1 - b; });
        if (!bad(P, ns)) out.push({ S: S.slice(), side: ns, b: 1 - b, cost: P.fam === 'bridge' ? Math.max.apply(null, S.map(function (x) { return P.items[x].t; })) : 1 });
      }
      if (S.length >= P.cap) return;
      for (var k = from; k < here.length; k++) {
        var nw = w + (P.items[here[k]].w || 0);
        if (P.maxW && nw > P.maxW) continue;
        S.push(here[k]); pick(k + 1, S, nw); S.pop();
      }
    })(0, [], 0);
    return out;
  }
  function key(side, b) { return side.join('') + b; }
  /* the fewest crossings (on the bridge: the fewest minutes) from a position to everyone across, with the way */
  function solve(P, side0, b0) {
    var k0 = key(side0, b0), dist = {}, prev = {}, open = [{ side: side0, b: b0, d: 0 }];
    dist[k0] = 0; prev[k0] = null;
    while (open.length) {
      var bi = 0;
      for (var q = 1; q < open.length; q++) if (open[q].d < open[bi].d) bi = q; // few positions: a plain search for the nearest is enough
      var cur = open.splice(bi, 1)[0], kc = key(cur.side, cur.b);
      if (cur.d > dist[kc]) continue;
      if (cur.side.every(function (x) { return x === 1; })) {
        var path = [], kk = kc;
        while (prev[kk]) { path.unshift(prev[kk].m); kk = prev[kk].k; }
        return { cost: cur.d, cross: path.length, path: path };
      }
      var ms = moves(P, cur.side, cur.b);
      for (var i = 0; i < ms.length; i++) {
        var kn = key(ms[i].side, ms[i].b), nd = cur.d + ms[i].cost;
        if (dist[kn] === undefined || nd < dist[kn]) { dist[kn] = nd; prev[kn] = { k: kc, m: ms[i] }; open.push({ side: ms[i].side, b: ms[i].b, d: nd }); }
      }
    }
    return null;
  }

  /* ---------- building a riddle ---------- */
  function farmPuzzle(names, rnd) {
    var items = [{ e: FARMER.e, n: FARMER.n, row: true, watch: true, farmer: true }], eats = [];
    names.forEach(function (k) { items.push({ e: ANIMALS[k].e, n: ANIMALS[k].n, f: ANIMALS[k].f, row: false, kind: k }); });
    names.forEach(function (a, i) {
      (HARMS[a] || []).forEach(function (h) { var j = names.indexOf(h[0]); if (j >= 0) eats.push([i + 1, j + 1, h[1]]); });
    });
    return { items: items, eats: eats };
  }
  function one(x, rnd) { return Array.isArray(x) ? rnd.pick(x) : x; }
  /* What makes a riddle itself, whatever the animals look like (user: "the same riddle with different animals is
     not good, we need to renew each time"): the dangers as a pattern, the boat, the counts, weights and times. */
  function perms(a) {
    if (a.length <= 1) return [a];
    var out = [];
    a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); });
    return out;
  }
  function riddleKey(P) {
    var it = P.items;
    if (P.fam === 'farm') { // the danger pattern, the same under any naming of the animals
      var idx = [], best = null;
      for (var i = 1; i < it.length; i++) if (!it[i].guard) idx.push(i);
      perms(idx).forEach(function (p) {
        var e = P.eats.map(function (x) { var a = p.indexOf(x[0]), b = p.indexOf(x[1]); return Math.min(a, b) + '-' + Math.max(a, b); });
        e = e.filter(function (x, k) { return e.indexOf(x) === k; }).sort().join(',');
        if (best === null || e < best) best = e;
      });
      return 'farm|' + P.cap + '|' + idx.length + '|' + best + (it.some(function (x) { return x.guard; }) ? '|guard' : '');
    }
    if (P.fam === 'cats') return 'cats|' + P.cap + '|' + it.map(function (x) { return x.role[0] + (x.row ? 'r' : ''); }).sort().join('');
    if (P.fam === 'dogs') return 'dogs|' + P.cap + '|' + (P.dogsRow ? 'r' : '') + '|' + it.length + '|' + (P.singles || 0);
    if (P.fam === 'bridge') return 'bridge|' + P.cap + '|' + it.map(function (x) { return x.t; }).sort(function (a, b) { return a - b; }).join(',');
    // weight: who weighs what, who rows, and which pets are in danger
    return 'weight|' + P.maxW + '|' + it.map(function (x) { return x.w + (x.row ? 'r' : '') + (x.watch ? 'p' : '') + (x.pet ? x.e : ''); }).sort().join(',');
  }
  function makePuzzle(sp, rnd) {
    var P = null, i;
    if (sp.fam === 'farm') {
      // any animals whose dangers make a riddle of lo–hi crossings (n and the boat may be a list to pick from)
      var all = Object.keys(ANIMALS);
      for (var t = 0; t < 900 && !P; t++) {
        var nn = one(sp.n, rnd), cp = one(sp.cap, rnd);
        var names = rnd.shuffle(all).slice(0, nn), fp = farmPuzzle(names, rnd);
        // everyone is part of a danger, and the rule card stays short (at most 5 pairs)
        if (fp.eats.length > 5 || !fp.items.every(function (it, k) { return !k || fp.eats.some(function (p) { return p[0] === k || p[1] === k; }); })) continue;
        // a guard dog (some riddles): while it is on a bank nobody there is harmed, like the farmer, but it does not row
        if (one(sp.guard || 0, rnd)) fp.items.push({ e: GUARD.e, n: GUARD.n, row: false, watch: true, guard: true });
        if (fp.items.length > 6 && fp.eats.length > 4) continue; // many on the banks: a shorter rule card, so all fit a phone
        var tryP = { fam: 'farm', cap: cp, items: fp.items, eats: fp.eats }, r = solve(tryP, tryP.items.map(function () { return 0; }), 0);
        if (r && r.cross >= (sp.lo || 7) && r.cross <= (sp.hi || 99)) P = tryP;
      }
    } else if (sp.fam === 'cats') {
      var v = sp.v ? rnd.pick(sp.v) : [sp.c, sp.m, sp.cap, sp.rc, sp.rm], sk = rnd.pick(CAT_SKINS);
      P = { fam: 'cats', cap: v[2], items: [], skin: sk };
      P.oars = v[3] !== undefined; // only the marked ones row
      for (i = 0; i < v[0]; i++) P.items.push({ e: sk.a, n: sk.as, role: 'cat', row: !P.oars || i < v[3], oar: P.oars && i < v[3] });
      for (i = 0; i < v[1]; i++) P.items.push({ e: sk.b, n: sk.bs, role: 'mouse', row: !P.oars || i < v[4], oar: P.oars && i < v[4] });
    } else if (sp.fam === 'dogs') {
      // [pairs, boat, dogs row (1/0), people without a dog]
      var dv = sp.v ? rnd.pick(sp.v) : [sp.pairs, sp.cap, sp.dogsRow === false ? 0 : 1, 0];
      P = { fam: 'dogs', cap: dv[1], items: [], dogsRow: !!dv[2], singles: dv[3] || 0 };
      var owners = rnd.shuffle(OWNERS.slice()), cols = rnd.shuffle([0, 1, 2, 3, 4, 5]);
      for (i = 0; i < dv[0]; i++) {
        var ci = cols[i];
        P.items.push({ e: owners[i], n: 'האדם ' + COLOURS[ci][1], role: 'owner', pair: ci, row: true });
        P.items.push({ e: '🐕', n: 'הכלב ' + COLOURS[ci][1], role: 'dog', pair: ci, owner: P.items.length - 1, row: P.dogsRow });
      }
      for (i = 0; i < P.singles; i++) P.items.push({ e: owners[dv[0] + i], n: 'אדם בלי כלב', role: 'owner', row: true });
    } else if (sp.fam === 'weight') {
      for (var tw = 0; tw < 1500 && !P; tw++) {
        if (sp.pets) { P = petFamily(sp, rnd); continue; }
        var nA = sp.people === 3 ? 1 : sp.people === 4 ? rnd.randInt(1, 2) : rnd.randInt(2, 3);
        var nK = Math.min(2, sp.people - nA), dog = sp.people - nA - nK > 0 || (sp.people >= 4 && nA === 1 && rnd.randInt(0, 1) === 1);
        if (nA + nK + (dog ? 1 : 0) !== sp.people) { if (nA + nK + 1 === sp.people) dog = true; else continue; }
        var items = [];
        rnd.shuffle(FAMILY.adults.slice()).slice(0, nA).forEach(function (a) { items.push({ e: a.e, n: a.n, w: rnd.pick([60, 70, 80, 90]), row: true, watch: true }); });
        FAMILY.kids.slice(0, nK).forEach(function (k) { items.push({ e: k.e, n: k.n, w: rnd.pick([20, 30, 40]), row: true, watch: true }); });
        if (dog) items.push({ e: FAMILY.dog.e, n: FAMILY.dog.n, w: rnd.pick([10, 20]), row: false, dog: true });
        var maxW = rnd.pick([80, 90, 100, 110, 120]);
        if (items.some(function (x) { return x.w > maxW; })) continue;
        var tw2 = { fam: 'weight', cap: 9, maxW: maxW, items: items }, rw = solve(tw2, items.map(function () { return 0; }), 0);
        if (rw && rw.cross >= sp.lo && rw.cross <= sp.hi) P = tw2;
      }
    } else if (sp.fam === 'bridge') {
      var pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15], bcap = sp.cap || 2;
      for (var tb = 0; tb < 400 && !P; tb++) {
        var ts = rnd.shuffle(pool).slice(0, sp.people).sort(function (a, b) { return a - b; });
        if (ts[0] > 2) continue;
        var walk = WALKERS[sp.people];
        var tp = { fam: 'bridge', cap: bcap, items: ts.map(function (x, k) { return { e: walk[k][0], n: walk[k][1], t: x, row: true }; }) };
        var rb = solve(tp, tp.items.map(function () { return 0; }), 0);
        // the clever way must beat "the fastest walks everyone across", so there is something to find
        var naive = ts.slice(1).reduce(function (a, x) { return a + x; }, 0) + (sp.people - 2) * ts[0];
        if (rb && (bcap > 2 || rb.cost < naive) && rb.cost <= (sp.people > 6 ? 55 : 45)) P = tp;
      }
    }
    if (!P) return null;
    var r0 = solve(P, P.items.map(function () { return 0; }), 0);
    if (!r0) return null;
    P.opt = P.fam === 'bridge' ? r0.cost : r0.cross;
    if (P.fam === 'dogs' && sp.lo && (P.opt < sp.lo || P.opt > sp.hi)) return null; // a variant out of this stage's range
    return P;
  }
  // a family with pets: people (who row and watch), and pets that must not be left together with no person there
  function petFamily(sp, rnd) {
    var items = [], eats = [], at = {};
    rnd.shuffle(FAMILY.adults.slice()).slice(0, sp.adults).forEach(function (a) { items.push({ e: a.e, n: a.n, w: rnd.pick([60, 70, 80, 90]), row: true, watch: true }); });
    FAMILY.kids.slice(0, sp.kids).forEach(function (k) { items.push({ e: k.e, n: k.n, w: rnd.pick([20, 30, 40]), row: true, watch: true }); });
    sp.pets.forEach(function (k) { at[k] = items.length; items.push({ e: PETS[k].e, n: PETS[k].n, w: rnd.pick(PETS[k].w), row: false, pet: true }); });
    PET_HARMS.forEach(function (h) { if (at[h[0]] !== undefined && at[h[1]] !== undefined) eats.push([at[h[0]], at[h[1]], h[2]]); });
    var maxW = rnd.pick([80, 90, 100, 110, 120]);
    if (items.some(function (x) { return x.w > maxW; })) return null;
    var P = { fam: 'weight', cap: 9, maxW: maxW, items: items, eats: eats }, r = solve(P, items.map(function () { return 0; }), 0);
    return r && r.cross >= sp.lo && r.cross <= sp.hi ? P : null;
  }
  // the guided first riddle: the classic farmer, wolf, goat and cabbage
  function tutorialPuzzle() {
    var f = farmPuzzle(['wolf', 'goat', 'cabbage']);
    var P = { fam: 'farm', cap: 2, items: f.items, eats: f.eats };
    P.opt = 7;
    return P;
  }
  var TUT_WAY = [[2], [], [1], [2], [3], [], [2]]; // goat over, back alone, wolf over, goat back, cabbage over, back alone, goat over
  var TUT_SAY = ['קודם נעביר את 🐐 הגדי: את 🐺 הזאב ואת 🥬 הכרוב מותר להשאיר יחד, כי זאב לא אוכל כרוב.',
    '👨‍🌾 האיכר חוזר לבד. 🐐 הגדי נשאר לבד, ואף אחד לא יפגע בו.', 'עכשיו נעביר את 🐺 הזאב.',
    'אם 👨‍🌾 האיכר ילך, 🐺 הזאב יטרוף את 🐐 הגדי! לכן האיכר מחזיר את 🐐 הגדי איתו.', '🐐 הגדי נשאר, ונעביר את 🥬 הכרוב. 🐺 הזאב לא אוכל כרוב.',
    '👨‍🌾 האיכר חוזר לבד, להביא את 🐐 הגדי.', 'ועכשיו נעביר את 🐐 הגדי, וכולם עברו!'];

  var css = [
    '.rv-wrap{display:flex;flex-direction:column;align-items:center;gap:.45rem;width:100%;max-width:40rem;margin:0 auto;',
    '--th:var(--tk);}',
    '.rv-wrap.rv-badges{--th:calc(var(--tk) * 1.25);}',
    '.rv-rule{width:100%;margin:0;padding:.25rem .5rem;border-radius:var(--radius-sm);background:var(--surface-2);border:2px solid var(--line);',
    'font-weight:700;font-size:.98rem;line-height:1.35;text-align:center;}',
    '.rv-rule b{font-weight:900;}',
    '.rv-pairs{display:block;margin:0;}',
    /* each rule a highlighted sentence inside one flowing paragraph (dense: many rules still leave room for the board) */
    /* the opening on its own line; each rule a whole box that never breaks in the middle (user: "the rules are
       separated and not clear" on a phone) */
    '.rv-lead{display:block;font-weight:900;}',
    '.rv-pair{display:inline-block;margin:.08rem .12rem;padding:0 .35rem;font-size:.93rem;border-radius:.5rem;background:var(--c-red-soft);box-shadow:inset 0 0 0 1.5px var(--c-red);line-height:1.3;}',
    /* the scene, side by side: the start bank on the right, the river (or the bridge) down the middle, the goal on the left */
    '.rv-scene{width:100%;display:flex;border-radius:var(--radius-sm);overflow:hidden;border:2px solid var(--line);}',
    '.rv-bank{flex:1 1 0;min-width:0;display:grid;grid-template-columns:repeat(var(--per),var(--tk));grid-auto-rows:var(--th);gap:.35rem;',
    'justify-content:center;align-content:center;padding:.4rem .3rem;background:var(--c-green-soft);position:relative;',
    'min-height:calc(var(--rows) * var(--th) + (var(--rows) - 1) * .35rem + .8rem);}',
    '.rv-bank.is-goal{background:var(--c-yellow-soft);}',
    '.rv-bank .rv-empty{position:absolute;inset:0;display:grid;place-items:center;padding:.4rem;text-align:center;font-weight:800;color:var(--ink-soft);',
    'font-size:1rem;line-height:1.3;pointer-events:none;}',
    '.rv-river{position:relative;flex:none;width:calc(var(--tk) * 1.6 + 1.6rem);min-height:calc(min(var(--cap), 3) * (var(--th) + .3rem) + 5.4rem);',
    'background:var(--c-blue-soft);background-image:repeating-linear-gradient(100deg,transparent 0 18px,rgba(26,95,214,.13) 18px 21px);}',
    '.rv-bridge .rv-river{background:var(--surface-2);background-image:repeating-linear-gradient(0deg,transparent 0 22px,rgba(120,72,30,.35) 22px 25px);}',
    /* the boat holds its crew one under the other and sails across: from the right bank to the left one */
    /* (more than 3 aboard: a second column) */
    '.rv-boat{position:absolute;top:.4rem;inset-inline-start:.2rem;min-width:calc(var(--tk) + .7rem);min-height:calc(var(--th) * 1.3);display:grid;',
    'grid-auto-flow:column;grid-template-rows:repeat(min(var(--cap), 3),auto);align-content:start;justify-content:center;gap:.3rem;padding:.35rem;',
    'transform:translateX(0);transition:transform .7s ease-in-out;',
    'background:#8b5a2b;border-radius:1.4rem;box-shadow:0 2px 0 rgba(0,0,0,.25);}',
    '.rv-boat.is-b1{transform:translateX(calc(var(--tk) * -.6 - .5rem));}',
    '[dir=ltr] .rv-boat.is-b1{transform:translateX(calc(var(--tk) * .6 + .5rem));}',
    '.rv-bridge .rv-boat{background:transparent;box-shadow:none;border:3px dashed var(--c-yellow);border-radius:var(--radius-sm);}',
    '.rv-torch{position:absolute;bottom:-.9rem;left:50%;transform:translateX(-50%);font-size:1.4rem;line-height:1;}',
    /* the count: under the boat, in the river */
    '.rv-count{position:absolute;bottom:.4rem;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - .3rem);text-align:center;',
    'font-weight:800;color:var(--ink);font-size:.9rem;line-height:1.25;background:var(--surface);border:2px solid var(--line);border-radius:var(--radius-sm);padding:.15rem .35rem;}',
    '.rv-count span{display:block;}.rv-count b{font-size:1.1rem;}.rv-count .rv-opt{color:var(--ink-soft);font-size:.8rem;}',
    '.rv-tok{width:var(--tk);height:var(--th);padding:0;border:3px solid var(--line);border-radius:14px;background:var(--surface);cursor:pointer;',
    'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;line-height:1;color:var(--ink);position:relative;}',
    '.rv-tok .rv-e{font-size:calc(var(--tk) * .6);line-height:1.05;}',
    '.rv-tok .rv-b{font-size:max(.85rem,calc(var(--tk) * .3));font-weight:900;white-space:nowrap;}',
    '.rv-tok .rv-oar{position:absolute;top:-.45rem;inset-inline-end:-.45rem;font-size:1rem;line-height:1;background:var(--surface);border-radius:50%;padding:.1rem;}',
    '.rv-tok.is-farmer{cursor:default;}',
    '.rv-tok.is-bad{box-shadow:0 0 0 4px var(--c-red);background:var(--c-red-soft);}',
    '.rv-tok.is-tip{box-shadow:0 0 0 4px var(--c-purple);}',
    '.rv-acts .btn.is-tip{outline:4px solid var(--c-purple);outline-offset:2px;}',
    '.rv-tok.rv-c-red{border-color:var(--c-red);background:var(--c-red-soft);}.rv-tok.rv-c-blue{border-color:var(--c-blue);background:var(--c-blue-soft);}',
    '.rv-tok.rv-c-yellow{border-color:var(--c-yellow);background:var(--c-yellow-soft);}.rv-tok.rv-c-green{border-color:var(--c-green);background:var(--c-green-soft);}',
    '.rv-tok.rv-c-purple{border-color:var(--c-purple);background:var(--c-purple-soft);}.rv-tok.rv-c-black{border-color:var(--c-black);background:var(--c-black-soft);}',
    '.rv-slot{width:var(--tk);height:var(--th);}',
    '.rv-acts{display:flex;gap:.35rem;width:100%;flex-wrap:nowrap;}',
    '.rv-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;white-space:nowrap;font-size:.95rem;}',
    '.rv-acts .rv-go{flex:1.6 1 auto;font-size:1.1rem;}',
    '.rv-wait{display:flex;justify-content:center;width:100%;}',
    '.rv-done .rv-bank.is-goal{background:var(--good-soft);}'
  ].join('');

  BrainGames.register({
    id: 'river-cross',
    maxLevel: 100,
    name: 'חציית הנהר',
    skill: 'executive',
    isNew: true,
    tagline: 'העבירו את כולם לגדה השנייה, בלי לשבור את הכלל',
    benefit: 'תכנון כמה צעדים קדימה וחשיבה יצירתית',
    instructions: [
      'צריך להעביר את כולם מהגדה הימנית לגדה השמאלית. בכל שלב יש כלל אחר, והוא כתוב למעלה.',
      'לחצו על מי שעולה לסירה (לחיצה נוספת מורידה), ואז על "שוטו". הסירה לא שטה לבד, ומותר גם להחזיר מישהו.',
      'השלבים: איכר עם חיות ואוכל (לפעמים עם כלב שמירה), משפחה וסירה שנושאת משקל מוגבל, חתולים ועכברים (או שועלים ותרנגולות), כלבים ובעליהם, וגשר בלילה עם פנס אחד.',
      'כתוב בכמה שיוטים (על הגשר: בכמה דקות) אפשר לעבור. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: BrainGames.followTutorial('צריך להעביר את כולם לגדה השמאלית. רק 👨‍🌾 האיכר חותר, ובסירה יש מקום לו ועוד אחד.',
      'לחצו על המסומן.', 'כל הכבוד! הטריק: מותר להחזיר מישהו בסירה. בשלבים הבאים יש חידות אחרות, ותמיד כתוב בכמה שיוטים אפשר.', { level: 1, before: [
        { say: 'הכלל: אם 👨‍🌾 האיכר לא איתם, 🐺 הזאב טורף את 🐐 הגדי, ו-🐐 הגדי אוכל את 🥬 הכרוב. לכן אסור להשאיר אותם יחד בלי האיכר.', show: '.rv-rule' }] }),
    _model: { riddleKey: riddleKey, spec: spec, makePuzzle: makePuzzle, solve: solve, moves: moves, bad: bad, tutorialPuzzle: tutorialPuzzle },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;
      var mix = sp.mix ? ctx.shuffle(sp.mix.slice()) : null; // the final levels: a different kind of riddle in each round

      /* the riddles played lately, kept between levels and visits: by what the riddle IS (riddleKey: the dangers'
         pattern, the boat, counts, weights, times), not by the animals it shows */
      var MEM = 'river-cross:riddles';
      function boardMem() { var r = BrainGames.state.recent || (BrainGames.state.recent = {}); return r[MEM] || (r[MEM] = []); }
      function rememberBoard(P) {
        var m = boardMem(), k = riddleKey(P), j = m.indexOf(k);
        if (j >= 0) m.splice(j, 1);
        m.push(k);
        if (m.length > 120) m.splice(0, m.length - 120);
        try { BrainGames.save(); } catch (e) { /* storage may be off */ }
      }

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'פתרתם ' + good + ' מתוך ' + ROUNDS + (ROUNDS === 1 ? ' חידה' : ' חידות') + ' בדרך קצרה' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        var P = ctx.tutorial ? tutorialPuzzle() : null, spare = null, spareAt = 1e9;
        /* a riddle not played lately, in this level or an earlier one (user: "same boards repeating both inside a level
           and between different levels"); when all of this stage's were played, the one played longest ago */
        for (var t = 0; t < 24 && !P; t++) {
          P = makePuzzle(mix ? mix[round - 1] : sp, ctx);
          if (!P) continue;
          var at = boardMem().indexOf(riddleKey(P));
          if (at >= 0) { if (at < spareAt) { spare = P; spareAt = at; } P = null; }
        }
        P = P || spare;
        if (!ctx.tutorial) rememberBoard(P);
        play(P);
      }

      function play(P, retry) { // retry: the same riddle again after mistakes
        root.innerHTML = '';
        root.classList.remove('g-split');
        var N = P.items.length, farm = P.fam === 'farm', bridge = P.fam === 'bridge';
        var side = P.items.map(function () { return 0; }), b = 0, boat = [], hist = [], used = 0;
        var hints = 0, mistakes = 0, done = false, busy = false, tipStep = 0;
        root.__rv = P; // read by the automated tests (with the tokens, in the riddle's order)
        var unit = bridge ? 'דקות' : 'שיוטים';
        var rowers = P.items.filter(function (x) { return x.row; });

        // the rule card: what must not happen, and what the boat takes
        var rule = el('div', { class: 'rv-rule' });
        // who harms whom, in words with the emoji (user: "state in words and emoji that if the man is not there…")
        function harmCard(lead) {
          // one sentence for each one that harms: "🐈 החתול אוכל את 🐟 הדג, וטורף את 🐦 הציפור ואת 🐁 העכבר"
          var groups = [], at = {};
          P.eats.forEach(function (p) {
            if (!(p[0] in at)) { at[p[0]] = groups.length; groups.push({ a: P.items[p[0]], verbs: [], by: {} }); }
            var g = groups[at[p[0]]], v = p[2] || 'eat';
            if (!(v in g.by)) { g.by[v] = []; g.verbs.push(v); }
            g.by[v].push(P.items[p[1]]);
          });
          var parts = [el('span', { class: 'rv-lead' }, lead)];
          groups.forEach(function (g) {
            var said = g.verbs.map(function (v, k) {
              var obj = v === 'chase' ? 'אחרי ' : 'את ';
              var vs = g.by[v].map(function (x, i) { return (i ? (i === g.by[v].length - 1 ? ' ו' + obj : ', ' + obj) : '') + x.e + ' ' + x.n; }).join('');
              return (k ? ', ו' : '') + NOW[v][g.a.f ? 1 : 0] + ' ' + vs;
            }).join('');
            parts.push(' ', el('span', { class: 'rv-pair' }, g.a.e + ' ' + g.a.n + ' ' + said));
          });
          return el('p', { class: 'rv-pairs' }, parts);
        }
        if (farm) {
          var guard = P.items.some(function (x) { return x.guard; });
          rule.appendChild(harmCard(guard ? 'אם ' + FARMER.e + ' או ' + GUARD.e + ' כלב השמירה לא איתם:' : 'אם ' + FARMER.e + ' האיכר לא איתם:'));
          rule.appendChild(el('div', null, 'רק ' + FARMER.e + ' חותר. בסירה: ' + FARMER.e + ' ועוד ' + (P.cap - 1 === 1 ? 'אחד' : P.cap - 1)));
        } else if (P.fam === 'cats') {
          var sk = P.skin;
          rule.appendChild(el('div', null, ['אסור שבגדה יהיו ', el('b', null, 'יותר ' + sk.a + ' ' + sk.as + ' מאשר ' + sk.b + ' ' + sk.bs), ' (אם יש שם ' + sk.b + '), אחרת ה' + sk.as + ' ' + sk.verb + ' ה' + sk.bs]));
          rule.appendChild(el('div', null, 'בסירה עד ' + P.cap + (P.oars ? '. רק מי שמסומן ב-🚣 חותר' : '. כולם חותרים')));
        } else if (P.fam === 'dogs') {
          rule.appendChild(el('div', null, ['🐕 לא נשאר ליד אדם אחר ', el('b', null, 'בלי הבעלים שלו'), ' (באותו צבע)']));
          rule.appendChild(el('div', null, 'בסירה עד ' + P.cap + (P.dogsRow ? '. כולם חותרים' : '. 🐕 לא חותרים')));
        } else if (P.fam === 'weight') {
          var pets = P.eats && P.eats.length, nonRow = P.items.filter(function (x) { return !x.row; }).map(function (x) { return x.e; });
          rule.appendChild(el('div', null, ['בסירה ', el('b', null, 'עד ' + P.maxW + ' ק״ג'),
            pets ? '. חיות לא חותרות' : nonRow.length ? '. ' + nonRow.join(' ') + ' לא חותר' : ' (המספר: משקל)']));
          if (pets) {
            rule.appendChild(harmCard('אם אין איתם אדם:'));
          }
        } else {
          rule.appendChild(el('div', null, ['לילה. על הגשר ', el('b', null, 'עד ' + P.cap), ', ותמיד עם הפנס 🔦']));
          rule.appendChild(el('div', null, 'המספר: דקות לחצות. הולכים יחד בקצב של האיטי'));
        }
        var count = el('div', { class: 'rv-count', 'aria-live': 'polite' });

        // the scene: the start bank on top, the river (or the bridge), the goal bank under it; everyone keeps their own place on a bank
        var per = 2, rows = Math.ceil(N / 2); // columns in each bank (fit() picks them)
        var banks = [0, 1].map(function (s) {
          return el('div', { class: 'rv-bank' + (s ? ' is-goal' : ''), style: { '--per': per, '--rows': rows }, 'aria-label': s ? 'הגדה השמאלית (לכאן)' : 'הגדה הימנית' });
        });
        var boatEl = el('div', { class: 'rv-boat', 'aria-label': bridge ? 'על הגשר' : 'הסירה' });
        var river = el('div', { class: 'rv-river' }, [boatEl, count]);
        var scene = el('div', { class: 'rv-scene' }, [banks[0], river, banks[1]]);
        var tokens = P.items.map(function (it, i) {
          var badge = it.w ? String(it.w) : it.t ? String(it.t) : null;
          var t = el(it.farmer ? 'div' : 'button', { class: 'rv-tok' + (it.farmer ? ' is-farmer' : '') + (it.pair !== undefined ? ' rv-c-' + COLOURS[it.pair][0] : ''),
            type: it.farmer ? null : 'button', 'aria-label': it.n + (it.w ? ', ' + it.w + ' ק״ג' : it.t ? ', ' + it.t + ' דקות' : '') + (it.oar ? ', חותר' : ''),
            onclick: it.farmer ? null : function () { tap(i); } },
            [el('span', { class: 'rv-e', 'aria-hidden': 'true' }, it.e), badge ? el('span', { class: 'rv-b' }, badge) : null,
              it.oar ? el('span', { class: 'rv-oar', 'aria-hidden': 'true' }, '🚣') : null]);
          return t;
        });
        root.__rvT = tokens;
        var goBtn = el('button', { class: 'btn btn-primary rv-go', type: 'button', onclick: sail }, bridge ? '🔦 עברו' : '⛵ שוטו');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var acts = el('div', { class: 'rv-acts' }, [goBtn, undoBtn, resetBtn, hintBtn]);
        var waitRow = el('div', { class: 'rv-wait', hidden: true });
        var wrap = el('div', { class: 'rv-wrap' + (bridge ? ' rv-bridge' : '') + (P.items.some(function (x) { return x.w || x.t; }) ? ' rv-badges' : ''),
          style: { '--cap': seats() } }, [rule, scene, acts, waitRow]);
        root.appendChild(wrap);
        var baseStatus = bridge ? 'בחרו מי עולה על הגשר, ואז "עברו"' : 'בחרו מי עולה לסירה, ואז "שוטו"';
        ctx.setStatus(baseStatus);
        draw();
        /* the characters as big as the screen allows: each bank takes 1, 2 or 3 columns, whichever gives the bigger size
           (the width: two banks and the river side by side; the height: fitSize) */
        function useCols(k) {
          per = k; rows = Math.ceil(N / k);
          banks.forEach(function (bk) { bk.style.setProperty('--per', per); bk.style.setProperty('--rows', rows); });
          var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
          var w = scene.clientWidth - 4 - 2 * (0.6 * rem + (k - 1) * 0.35 * rem) - 1.6 * rem;
          return Math.max(30, Math.min(4.6 * rem, Math.floor(w / (2 * k + 1.6)))) + 'px';
        }
        function fit() {
          var best = null;
          // dogs and owners: an even number of columns, so each dog stands beside its owner
          (P.fam === 'dogs' ? [2, 4] : [1, 2, 3]).filter(function (k) { return k <= N; }).forEach(function (k) {
            var v = ctx.fitSize(wrap, '--tk', useCols(k), 34), ok = document.documentElement.scrollHeight <= window.innerHeight + 1;
            if (!best || (ok && !best.ok) || (ok === best.ok && v > best.v + 1)) best = { k: k, v: v, ok: ok };
          });
          if (best.k !== per) ctx.fitSize(wrap, '--tk', useCols(best.k), 34);
        }
        fit(); setTimeout(fit, 0);
        ctx.onScreenChange(wrap, fit, 'rv-fit');

        // the most that can sit in the boat at once (a weight limit: the lightest ones that fit)
        function seats() {
          if (!P.maxW) return P.cap;
          var ws = P.items.map(function (x) { return x.w; }).sort(function (x, y) { return x - y; }), sum = 0, k = 0;
          while (k < ws.length && sum + ws[k] <= P.maxW) sum += ws[k++];
          return Math.min(P.cap, k);
        }
        function inBoat(i) { return boat.indexOf(i) !== -1 || (farm && i === 0); }
        function draw() {
          [0, 1].forEach(function (s) {
            var bank = banks[s];
            bank.innerHTML = '';
            var any = false;
            P.items.forEach(function (_, i) {
              if (side[i] === s && !inBoat(i)) { bank.appendChild(tokens[i]); any = true; }
              else bank.appendChild(el('span', { class: 'rv-slot', 'aria-hidden': 'true' }));
            });
            if (s === 1 && !any) bank.appendChild(el('span', { class: 'rv-empty' }, 'לכאן מעבירים את כולם'));
          });
          boatEl.innerHTML = '';
          if (farm) boatEl.appendChild(tokens[0]);
          boat.forEach(function (i) { boatEl.appendChild(tokens[i]); });
          if (bridge) boatEl.appendChild(el('span', { class: 'rv-torch', 'aria-hidden': 'true' }, '🔦'));
          boatEl.classList.toggle('is-b1', b === 1);
          tokens.forEach(function (t) { if (t.tagName === 'BUTTON') t.disabled = done || busy; });
          count.innerHTML = '';
          count.appendChild(el('span', null, [unit + ': ', el('b', null, String(used))]));
          count.appendChild(el('span', { class: 'rv-opt' }, 'אפשר ב-' + P.opt));
          goBtn.disabled = hintBtn.disabled = done || busy;
          undoBtn.disabled = resetBtn.disabled = done || busy || !hist.length;
        }
        function clearMarks() { tokens.forEach(function (t) { t.classList.remove('is-bad', 'is-tip'); }); if (typeof undoBtn !== 'undefined') { undoBtn.classList.remove('is-tip'); goBtn.classList.remove('is-tip'); } }

        function tap(i) {
          if (done || busy) return;
          clearMarks();
          var k = boat.indexOf(i);
          if (k !== -1) { boat.splice(k, 1); ctx.sound('tap'); ctx.setStatus(baseStatus); draw(); return; }
          if (side[i] !== b) { ctx.setStatus(bridge ? 'הפנס בצד השני. רק מי שליד הפנס יכול לעלות על הגשר' : 'הסירה בגדה השנייה. רק מי שבגדה של הסירה יכול לעלות'); return; }
          var room = farm ? P.cap - 1 : P.cap;
          if (boat.length >= room) {
            ctx.setStatus(farm ? 'בסירה יש מקום ל-' + FARMER.e + ' ועוד ' + (room === 1 ? 'אחד' : room) + ' בלבד. לחצו על מי שבסירה כדי להוריד'
              : bridge ? 'על הגשר עולים עד ' + P.cap + ' בכל פעם' : 'בסירה יש מקום ל-' + room + ' בלבד. לחצו על מי שבסירה כדי להוריד');
            return;
          }
          if (P.maxW) {
            var w = boat.reduce(function (a, x) { return a + P.items[x].w; }, 0) + P.items[i].w;
            if (w > P.maxW) { ctx.setStatus('הסירה תשקע! היא נושאת עד ' + P.maxW + ' ק״ג, ועם ' + P.items[i].e + ' יהיו בה ' + w + ' ק״ג'); return; }
          }
          boat.push(i); ctx.sound('tap'); ctx.setStatus(baseStatus); draw();
        }
        function crew() { return farm ? [0].concat(boat) : boat.slice(); }
        function sail() {
          if (done || busy) return;
          clearMarks();
          var S = crew();
          if (!S.length) { ctx.setStatus(bridge ? 'מישהו צריך לקחת את הפנס. לחצו על מי שעובר' : 'הסירה לא שטה לבד. לחצו על מי שעולה'); return; }
          if (!S.some(function (i) { return P.items[i].row; })) {
            ctx.setStatus('מישהו צריך לחתור: ' + rowers.map(function (x) { return x.e; }).filter(function (e, k, a) { return a.indexOf(e) === k; }).join(' ') + ' יודעים לחתור');
            return;
          }
          var ns = side.slice();
          S.forEach(function (i) { ns[i] = 1 - b; });
          var wrong = bad(P, ns);
          if (wrong) { mistake(wrong); return; }
          var cost = bridge ? Math.max.apply(null, S.map(function (i) { return P.items[i].t; })) : 1;
          hist.push({ side: side.slice(), b: b, cost: cost });
          busy = true; ctx.sound('tap');
          b = 1 - b; tipStep = 0;
          draw(); // the boat moves across with its crew
          setTimeout(function () {
            if (!root.isConnected) return;
            side = ns; boat = []; used += cost; busy = false;
            ctx.setStatus(baseStatus);
            draw(); check();
          }, 750);
        }
        // what would go wrong, said plainly; the crossing does not happen, and the game waits
        function mistake(w) {
          mistakes++;
          ctx.sound('bad');
          w.who.forEach(function (i) { tokens[i].classList.add('is-bad'); });
          var where = w.s === 0 ? 'בגדה הימנית' : 'בגדה השמאלית', msg;
          if (w.verb) {
            var a = P.items[w.who[0]], v = P.items[w.who[1]];
            msg = 'אם תשוטו עכשיו, ' + where + ' ' + a.e + ' ' + a.n + ' ' + VERB[w.verb][a.f ? 1 : 0] + ' ' + v.e + ' ' + v.n + ', כי ' + (farm ? (P.items.some(function (x) { return x.guard; }) ? 'אין איתם ' + FARMER.e + ' ולא ' + GUARD.e + '.' : FARMER.e + ' האיכר לא איתם.') : 'אין איתם אף אדם.');
          } else if (P.fam === 'cats') {
            msg = 'אם תשוטו עכשיו, ' + where + ' יהיו ' + w.c + ' ' + P.skin.a + ' ורק ' + w.m + ' ' + P.skin.b + ', וה' + P.skin.as + ' ' + P.skin.verb + ' ה' + P.skin.bs + '.';
          } else {
            var d = P.items[w.dog], o = P.items[w.other];
            msg = 'אם תשוטו עכשיו, ' + where + ' ' + d.n + ' יישאר ליד ' + o.e + ' ' + o.n + ' בלי הבעלים שלו.';
          }
          ctx.setStatus(msg);
          acts.hidden = true;
          ctx.next('הבנתי, ננסה אחרת', waitRow).then(function () {
            waitRow.hidden = true; acts.hidden = false; clearMarks(); ctx.setStatus(baseStatus); draw();
          });
        }
        function undo() {
          if (done || busy || !hist.length) return;
          var h = hist.pop(); side = h.side; b = h.b; used -= h.cost; boat = []; tipStep = 0;
          ctx.sound('tap');
          if (undoBtn.classList.contains('is-tip') && !solve(P, side, b)) { draw(); return; } // the hint's "tap ↶ בטל k times" stays
          clearMarks(); ctx.setStatus(baseStatus); draw();
        }
        function reset() {
          if (done || busy || !hist.length) return;
          side = P.items.map(function () { return 0; }); b = 0; used = 0; hist = []; boat = []; tipStep = 0;
          ctx.sound('tap'); clearMarks(); ctx.setStatus(baseStatus); draw();
        }

        function nextMove() { var r = solve(P, side, b); return r && r.path.length ? r.path[0] : null; }
        /* a hint: who crosses now (purple) and the idea behind it; one in the boat who should not go: red; a dead end: how
           many times to tap "↶ בטל" */
        function hint() {
          if (done || busy) return;
          hints++;
          clearMarks(); undoBtn.classList.remove('is-tip'); goBtn.classList.remove('is-tip');
          var say = function (t) { ctx.setStatus('רמז: ' + t); };
          var m = nextMove();
          if (!m) {
            for (var k = 1; k <= hist.length; k++) {
              var h0 = hist[hist.length - k], r0 = solve(P, h0.side, h0.b);
              if (r0) {
                undoBtn.classList.add('is-tip');
                say('מכאן כבר אי אפשר להעביר את כולם' + (bridge ? ' בזמן' : '') + '. לחצו "↶ בטל" ' + (k === 1 ? 'פעם אחת' : k + ' פעמים') + ', ומשם יש דרך.');
                return;
              }
            }
            return;
          }
          var back = b === 1; // the boat is at the goal: someone has to bring it back
          var t;
          if (P.fam === 'farm') {
            t = back && m.S.length > 1 ? 'מותר להחזיר מישהו בסירה: לפעמים רק כך מפרידים בין שניים שאסור להשאיר יחד'
              : 'כך אף גדה לא נשארת בלי ' + FARMER.e + ' עם שניים מהרשימה למעלה';
          } else if (P.fam === 'cats') {
            t = P.oars ? 'כך יש חותר 🚣 בצד של הסירה, ובכל גדה ה' + P.skin.b + ' לא פחות מה' + P.skin.a
              : 'כך בכל גדה אין ' + P.skin.b + ', או שה' + P.skin.b + ' לא פחות מה' + P.skin.a;
          } else if (P.fam === 'dogs') {
            t = 'כך כל 🐕 נשאר עם הבעלים שלו, או בלי אף אדם אחר לידו';
          } else if (P.fam === 'weight') {
            t = back ? 'מישהו קל מחזיר את הסירה, כדי שבדרך הבאה יהיה מקום לכבד' : 'כך בצד השני יחכה מישהו קל שיוכל להחזיר את הסירה';
          } else {
            t = back ? 'מי שמחזיר את הפנס צריך להיות מהיר: כל חזרה מוסיפה את הזמן שלו' : (m.S.length > 1 ? 'כדאי שהאיטיים ילכו יחד, כך שהזמן הארוך נספר רק פעם אחת' : 'כך הפנס מגיע למי שצריך אותו');
          }
          var who = m.S.filter(function (i) { return !(farm && i === 0); });
          var extra = boat.filter(function (i) { return who.indexOf(i) === -1; });
          var nameOf = function (i) { return P.items[i].e + ' ' + P.items[i].n; };
          if (extra.length) {
            extra.forEach(function (i) { tokens[i].classList.add('is-bad'); });
            say(nameOf(extra[0]) + ' לא ' + (bridge ? 'עובר' : 'שט') + ' עכשיו. לחצו ' + (extra.length === 1 ? 'עליו כדי להוריד אותו' : 'על האדומים כדי להוריד אותם') + (bridge ? ' מהגשר.' : ' מהסירה.'));
            return;
          }
          var miss = who.filter(function (i) { return boat.indexOf(i) === -1; });
          who.forEach(function (i) { tokens[i].classList.add('is-tip'); });
          var verb = bridge ? (m.S.length > 1 ? 'עוברים' : 'עובר') : (m.S.length > 1 ? 'שטים' : 'שט');
          var names = (farm ? [FARMER.e] : []).concat(who.map(nameOf));
          var list = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' ו' + names[names.length - 1];
          var rest = solve(P, side, b);
          var after = rest ? rest.path.length - 1 : 0;
          if (!miss.length) goBtn.classList.add('is-tip');
          say('עכשיו ' + list + ' ' + verb + ': ' + t + '.' + (after ? ' אחר כך ' + (after === 1 ? 'עוד חצייה אחת' : 'עוד ' + after + ' חציות') + '.' : '') + ' ' +
            (miss.length ? 'לחצו על ' + (miss.length === 1 ? 'המסומן' : 'המסומנים') + ' בסגול ואז על "' + goBtn.textContent.replace(/^[^א-ת]+/, '') + '".' : 'לחצו על "' + goBtn.textContent.replace(/^[^א-ת]+/, '') + '".'));
        }
        function check() {
          if (!side.every(function (x) { return x === 1; })) return;
          done = true;
          wrap.classList.add('rv-done');
          draw();
          var ok = hints <= 1 && used <= P.opt + sp.slack && !mistakes;
          if (ok && !retry) good++;
          var best = used <= P.opt;
          if (mistakes) {
            // mistakes on the way, but the riddle was finished: said, and on to the next one (user: no need to replay it)
            // said warmly with the happy sound (user: be gentle after a fix), no pop-up (it would cover the button)
            ctx.cheer('כל הכבוד, כולם עברו! 👏 בפעם הבאה ננסה בלי לשבור את הכלל, כדי שייספר');
            acts.hidden = true;
            ctx.next('ממשיכים ←', waitRow).then(nextRound);
            return;
          }
          if (!ok) { // over with hints or a long way: the same warm words
            ctx.cheer('כל הכבוד, כולם עברו! 👏 ' + (hints > 1 ? 'בפעם הבאה ננסה עם רמז אחד לכל היותר' : 'אפשר היה גם ב-' + P.opt + ' ' + unit + '. בפעם הבאה ננסה') + ', כדי שייספר');
            acts.hidden = true;
            ctx.next('ממשיכים ←', waitRow).then(nextRound);
            return;
          }
          ctx.setStatus(ok ? (best ? 'מצוין! כולם עברו, בדרך הכי קצרה' : 'כל הכבוד! כולם עברו ב-' + used + ' ' + unit + '. אפשר גם ב-' + P.opt + '.') : 'כולם עברו' + (hints > 1 ? ', בעזרת רמזים' : '') + '. ' + unit + ': ' + used + ', ואפשר ב-' + P.opt);
          (ok ? ctx.feedback(ok, best ? 'בכמה שפחות ' + unit + '!' : 'אפשר גם ב-' + P.opt + ' ' + unit) : (ctx.sound('bad'), Promise.resolve())).then(function () {
            // a success moves on by itself; "אפשר גם ב-" stays long enough to read
            if (ok) { ctx.wait(best ? ctx.SOLVED_MS : ctx.readMs('כולם עברו ב-' + used + ' ' + unit + '. אפשר גם ב-' + P.opt) + 1500).then(nextRound); return; }
            acts.hidden = true;
            ctx.next('הבנתי, ממשיכים', waitRow).then(nextRound); // after a long way: the numbers stay on screen until the player is ready
          });
        }

        /* "לימוד הכללים": the next thing to tap (a passenger, one to take off, or the sail button) and why */
        function tutMove() {
          var k = hist.length;
          if (k < TUT_WAY.length) {
            var expect = P.items.map(function () { return 0; }), eb = 0;
            for (var j = 0; j < k; j++) { [0].concat(TUT_WAY[j]).forEach(function (x) { expect[x] = 1 - eb; }); eb = 1 - eb; }
            if (key(expect, eb) === key(side, b)) return { S: TUT_WAY[k], say: TUT_SAY[k] };
          }
          var m = nextMove();
          return m ? { S: m.S.filter(function (i) { return i !== 0; }), say: null } : null;
        }
        root.__tutNext = function () {
          if (done) return null;
          if (busy) return boatEl;
          var m = tutMove();
          if (!m) return null;
          var extra = boat.filter(function (i) { return m.S.indexOf(i) === -1; })[0];
          if (extra !== undefined) return tokens[extra];
          var miss = m.S.filter(function (i) { return boat.indexOf(i) === -1; })[0];
          return miss !== undefined ? tokens[miss] : goBtn;
        };
        root.__tutSay = function () {
          if (busy) return 'הסירה שטה…';
          if (done) return null;
          var m = tutMove();
          if (!m) return null;
          var ready = boat.length === m.S.length && m.S.every(function (i) { return boat.indexOf(i) !== -1; });
          return (m.say ? m.say + ' ' : '') + (ready ? 'לחצו "שוטו".' : 'לחצו על המסומן.');
        };
      }

      nextRound();
    }
  });
})();
