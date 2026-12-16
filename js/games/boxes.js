/* ארגזים — a storeroom with boxes and marked places. Walk the porter and push every box onto a mark. A box can only
   be pushed, never pulled, so a box pushed into a corner stays there: think before pushing. Tap a floor square to
   walk there; tap a box beside the porter to push it one square away from him. Rooms are made backwards: the boxes
   start on their marks and are pulled away at random; the least number of pushes is then found by a full search,
   and of a few rooms the one that needs most pushes is kept. Undo, start over, a hint that marks the box to push
   next (or the box that got stuck). Planning ahead. Untimed. */
(function () {
  'use strict';

  /* room W × H inside, boxes, walls: share of inner walls, tries: rooms made (the hardest is kept), pulls: random
     pulls when building */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    /* 51–100: no push limit any more (user: success is enough), so the rooms themselves get harder: more rooms are
       made and the hardest kept, and a room needs at least `min` pushes (41–50 need about 12) */
    if (L > 50) return L <= 65 ? { level: L, W: 7, H: 7, boxes: 3, walls: 0.15, tries: 30, pulls: 80, rounds: 1, min: 14 }
      : L <= 80 ? { level: L, W: 8, H: 7, boxes: 3, walls: 0.17, tries: 40, pulls: 100, rounds: 1, min: 16 }
      : { level: L, W: 8, H: 7, boxes: 3, walls: 0.18, tries: 60, pulls: 120, rounds: 1, min: 18 };
    if (L <= 6) return { level: L, W: 5, H: 5, boxes: 1, walls: 0.1, tries: 2 + L, pulls: 12, rounds: 3 };
    if (L <= 15) return { level: L, W: 6, H: 6, boxes: 2, walls: 0.12, tries: 4, pulls: 25, rounds: 2 };
    if (L <= 30) return { level: L, W: 6, H: 6, boxes: 2, walls: 0.15, tries: 10, pulls: 40, rounds: 2 };
    if (L <= 40) return { level: L, W: 7, H: 6, boxes: 3, walls: 0.14, tries: 6, pulls: 50, rounds: 1 };
    return { level: L, W: 7, H: 7, boxes: 3, walls: 0.14, tries: 10, pulls: 60, rounds: 1 };
  }

  var DIRS = null;
  function dirs(C) { return [-C, C, -1, 1]; }

  // squares the porter can reach without going through walls or boxes
  function reach(R, boxSet, from) {
    var seen = {}, q = [from], C = R.C;
    seen[from] = 1;
    for (var k = 0; k < q.length; k++) dirs(C).forEach(function (d) {
      var j = q[k] + d;
      if (!R.wall[j] && !boxSet[j] && !seen[j]) { seen[j] = 1; q.push(j); }
    });
    return seen;
  }
  function setOf(a) { var s = {}; a.forEach(function (x) { s[x] = 1; }); return s; }

  // squares from which a box can still reach some mark (pulled back from the marks)
  function liveSquares(R) {
    var live = {}, q = R.targets.slice(), C = R.C;
    q.forEach(function (t) { live[t] = 1; });
    for (var k = 0; k < q.length; k++) dirs(C).forEach(function (d) {
      var b = q[k], to = b + d, stand = b + 2 * d;
      if (!R.wall[to] && !R.wall[stand] && !live[to]) { live[to] = 1; q.push(to); }
    });
    return live;
  }

  /* the least number of pushes from (boxes, porter): breadth-first over pushes. Returns { n, first: [box, dir], path }
     (path: every push [box, dir] in order) or
     null (no way) or false (gave up). A position is the boxes plus the area the porter can walk in (named by its
     smallest square), so walking is free. */
  function solve(R, boxes, porter, cap) {
    var live = R.live || (R.live = liveSquares(R)), C = R.C, NN = R.wall.length, T = setOf(R.targets);
    var D = dirs(C), seenA = new Int32Array(NN), stamp = 0, q = new Int32Array(NN), occ = new Uint8Array(NN);
    // the porter's area: marks seenA with the stamp, returns its smallest square
    function area(bx, p) {
      stamp++;
      for (var i = 0; i < bx.length; i++) occ[bx[i]] = 1;
      var h = 0, t = 0, m = p; q[t++] = p; seenA[p] = stamp;
      while (h < t) {
        var x = q[h++];
        if (x < m) m = x;
        for (var k = 0; k < 4; k++) { var j = x + D[k]; if (!R.wall[j] && !occ[j] && seenA[j] !== stamp) { seenA[j] = stamp; q[t++] = j; } }
      }
      for (i = 0; i < bx.length; i++) occ[bx[i]] = 0;
      return m;
    }
    function key(bx, m) { return bx.slice().sort(function (a, b) { return a - b; }).join(',') + ':' + m; }
    if (boxes.every(function (b) { return T[b]; })) return { n: 0, first: null };
    var seen = {}; seen[key(boxes, area(boxes, porter))] = 1;
    var fr = [{ bx: boxes.slice(), p: porter, first: null, par: null, push: null }], size = 1;
    function pathOf(n) { var out = []; for (; n && n.push; n = n.par) out.unshift(n.push); return out; }
    for (var depth = 1; fr.length; depth++) {
      var nx = [];
      for (var f = 0; f < fr.length; f++) {
        var S = fr[f];
        area(S.bx, S.p); var mine = stamp; // seenA === mine: the porter can stand there
        var bs = setOf(S.bx);
        for (var i = 0; i < S.bx.length; i++) {
          for (var di = 0; di < 4; di++) {
            var d = D[di], b = S.bx[i], to = b + d;
            if (seenA[b - d] !== mine || R.wall[to] || bs[to] || !live[to]) continue;
            var nb = S.bx.slice(); nb[i] = to;
            var save = stamp, k = key(nb, area(nb, b));
            // area() moved the stamp on: put this position's mark back for the next pushes
            if (stamp !== save) { area(S.bx, S.p); mine = stamp; }
            if (seen[k]) continue;
            seen[k] = 1;
            if (++size > cap) return false;
            var first = S.first || [b, d];
            var node = { bx: nb, p: b, first: first, par: S, push: [b, d] };
            if (nb.every(function (x) { return T[x]; })) return { n: depth, first: first, path: pathOf(node) };
            nx.push(node);
          }
        }
      }
      fr = nx;
    }
    return null;
  }

  function makeRoom(sp, rnd) {
    var C = sp.W + 2, Rr = sp.H + 2, N = C * Rr, wall = [];
    for (var i = 0; i < N; i++) { var r = Math.floor(i / C), c = i % C; wall.push(r === 0 || c === 0 || r === Rr - 1 || c === C - 1); }
    var inner = []; for (i = 0; i < N; i++) if (!wall[i]) inner.push(i);
    rnd.shuffle(inner).slice(0, Math.round(inner.length * sp.walls)).forEach(function (j) { wall[j] = true; });
    var floor = []; for (i = 0; i < N; i++) if (!wall[i]) floor.push(i);
    var R = { C: C, Rr: Rr, wall: wall, targets: [] };
    // the floor in one piece
    if (Object.keys(reach(R, {}, floor[0])).length !== floor.length) return null;
    return R;
  }

  function build(sp, rnd) {
    var R = makeRoom(sp, rnd);
    if (!R) return null;
    var C = R.C, floor = [];
    for (var i = 0; i < R.wall.length; i++) if (!R.wall[i]) floor.push(i);
    var t = rnd.shuffle(floor).slice(0, sp.boxes);
    R.targets = t.slice();
    var bx = t.slice(), p = rnd.pick(floor.filter(function (x) { return t.indexOf(x) === -1; }));
    // pulling backwards: the porter stands beside a box and steps back, the box follows
    for (var s = 0; s < sp.pulls; s++) {
      var bs = setOf(bx), rs = reach(R, bs, p), opts = [];
      bx.forEach(function (b, k) {
        dirs(C).forEach(function (d) {
          var stand = b + d, back = b + 2 * d;
          if (rs[stand] && !R.wall[back] && !bs[back]) opts.push([k, d]);
        });
      });
      if (!opts.length) break;
      var o = rnd.pick(opts), b0 = bx[o[0]];
      bx[o[0]] = b0 + o[1]; p = b0 + 2 * o[1];
    }
    // the porter anywhere he can walk to
    var area = Object.keys(reach(R, setOf(bx), p)).map(Number);
    p = rnd.pick(area);
    var res = solve(R, bx, p, 120000);
    if (!res || !res.n) return null;
    return { C: C, Rr: R.Rr, wall: R.wall, targets: R.targets, boxes: bx, porter: p, need: res.n };
  }

  function makePuzzle(sp, rnd) {
    var best = null;
    // a hard level keeps building (up to twice the rooms) until one needs at least sp.min pushes
    for (var t = 0, got = 0; (got < sp.tries || (sp.min && best && best.need < sp.min && got < sp.tries * 2)) && t < sp.tries * 6; t++) {
      var P = build(sp, rnd);
      if (!P) continue;
      got++;
      if (P.boxes.some(function (b) { return P.targets.indexOf(b) !== -1; }) && sp.boxes > 1 && got < sp.tries) continue; // no box already home
      if (!best || P.need > best.need) best = P;
    }
    return best;
  }

  /* the porter, seen from the side: leaning forward, both arms stretched out, the hands at the square's edge
     (so they touch a box beside him). Faces right; .is-left turns him round */
  // standing upright, arms down: when no box is beside him
  var STAND_SVG = '<svg class="bx-man" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M29 40 L27 59" stroke="#37474f" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path d="M35 40 L37 59" stroke="#455a64" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="27" cy="60" rx="5" ry="3" fill="#3e2723"/><ellipse cx="39" cy="60" rx="5" ry="3" fill="#3e2723"/>' +
    '<path d="M32 28 L32 40" stroke="#1a5fd6" stroke-width="14" stroke-linecap="round"/>' +
    '<path d="M36 28 L38 37" stroke="#1647a8" stroke-width="6" stroke-linecap="round"/><path d="M38 37 L38.5 42" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="38.5" cy="44" r="4" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/>' +
    '<circle cx="33" cy="13" r="8.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/>' +
    '<path d="M25 11 a8.5 8.5 0 0 1 16 -2 q-6 -1 -9 3 q-3 -2 -7 -1z" fill="#5d4037"/>' +
    '<circle cx="37" cy="12" r="1.4" fill="#222"/></svg>';
  // pushing a box above him: seen from behind, both arms stretched up, the hands at the square's top edge
  var UP_SVG = '<svg class="bx-man" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M29 44 L24 59" stroke="#37474f" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path d="M35 44 L40 59" stroke="#455a64" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="23" cy="60" rx="5" ry="3" fill="#3e2723"/><ellipse cx="41" cy="60" rx="5" ry="3" fill="#3e2723"/>' +
    '<path d="M32 30 L32 43" stroke="#1a5fd6" stroke-width="15" stroke-linecap="round"/>' +
    '<path d="M27 27 L24 15" stroke="#1647a8" stroke-width="6" stroke-linecap="round"/><path d="M24 15 L23 7" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M37 27 L40 15" stroke="#1647a8" stroke-width="6" stroke-linecap="round"/><path d="M40 15 L41 7" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="23" cy="5" r="4.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/><circle cx="41" cy="5" r="4.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/>' +
    '<circle cx="32" cy="18" r="8" fill="#5d4037"/>' +
    '<circle cx="23.5" cy="19" r="2" fill="#f2c29b"/><circle cx="40.5" cy="19" r="2" fill="#f2c29b"/></svg>';
  // pushing a box below him: facing us, bent forward, both arms stretched down, the hands at the square's bottom edge
  var DOWN_SVG = '<svg class="bx-man" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M28 40 L25 54" stroke="#37474f" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path d="M36 40 L39 54" stroke="#455a64" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path d="M32 30 L32 40" stroke="#1a5fd6" stroke-width="16" stroke-linecap="round"/>' +
    '<path d="M25 31 L20 46" stroke="#1647a8" stroke-width="6" stroke-linecap="round"/><path d="M20 46 L19 55" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M39 31 L44 46" stroke="#1647a8" stroke-width="6" stroke-linecap="round"/><path d="M44 46 L45 55" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="19" cy="59" r="4.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/><circle cx="45" cy="59" r="4.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/>' +
    '<circle cx="32" cy="22" r="8.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/>' +
    '<path d="M23.5 21 a8.5 8.5 0 0 1 17 0 q-4 -4 -8.5 -4 q-4.5 0 -8.5 4z" fill="#5d4037"/>' +
    '<path d="M28 25 q1.3 1.2 2.6 0 M33.4 25 q1.3 1.2 2.6 0" stroke="#222" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
  // leaning into a push: when a box is beside him, to his right or left
  var MAN_SVG = '<svg class="bx-man" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M27 40 L17 52 L13 60" stroke="#37474f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M29 40 L38 50 L37 60" stroke="#455a64" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<ellipse cx="11" cy="60" rx="5" ry="3" fill="#3e2723"/><ellipse cx="40" cy="60" rx="5" ry="3" fill="#3e2723"/>' +
    '<path d="M27 40 L37 25" stroke="#1a5fd6" stroke-width="14" stroke-linecap="round"/>' +
    '<path d="M37 30 L50 34" stroke="#1a5fd6" stroke-width="6" stroke-linecap="round"/><path d="M50 34 L57 35" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M38 25 L50 26" stroke="#1647a8" stroke-width="6" stroke-linecap="round"/><path d="M50 26 L57 26" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="59" cy="26" r="4.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/><circle cx="59" cy="35" r="4.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/>' +
    '<circle cx="40" cy="14" r="8.5" fill="#f2c29b" stroke="#c98d63" stroke-width="1.5"/>' +
    '<path d="M32 12 a8.5 8.5 0 0 1 16 -2 q-6 -1 -9 3 q-3 -2 -7 -1z" fill="#5d4037"/>' +
    '<circle cx="44" cy="13" r="1.4" fill="#222"/></svg>';

  var css = [
    '.bx-grid{--cell:3.2rem;display:grid;grid-template-columns:repeat(var(--c),var(--cell));gap:0;padding:0;flex:none;',
    'border:6px solid #6d4c41;border-radius:10px;background:#efe4cf;direction:ltr;}',
    '.bx-cell{position:relative;width:var(--cell);height:var(--cell);padding:0;margin:0;border:0;background:transparent;cursor:pointer;',
    'display:grid;place-items:center;font:inherit;font-size:calc(var(--cell) * .66);line-height:1;}',
    '.bx-cell:focus-visible{outline:4px solid var(--focus);outline-offset:-4px;z-index:1;}',
    '.bx-cell.is-wall{background:#8d6e63;background-image:linear-gradient(#7a5c51 2px,transparent 2px),linear-gradient(90deg,#7a5c51 2px,transparent 2px);',
    'background-size:100% 50%,50% 100%;cursor:default;}',
    '.bx-cell.is-goal::before{content:"";position:absolute;inset:8%;border-radius:50%;border:4px dashed var(--c-green);background:rgba(19,137,58,.12);}',
    '.bx-box{position:absolute;inset:7%;border-radius:8px;background:#d08b3a;border:3px solid #8a5418;box-shadow:inset 0 0 0 3px #e9b46f;}',
    '.bx-box::after{content:"";position:absolute;inset:18%;background:linear-gradient(45deg,transparent 45%,#8a5418 45% 55%,transparent 55%),linear-gradient(-45deg,transparent 45%,#8a5418 45% 55%,transparent 55%);}',
    /* a box in its place: still a box (it can be pushed again), painted green, with a small ✓ in the corner */
    '.bx-box.is-home{background:#5dbb76;border-color:#1b6b34;box-shadow:inset 0 0 0 3px #a5e0b5;}',
    '.bx-box.is-home::after{background:linear-gradient(45deg,transparent 45%,#1b6b34 45% 55%,transparent 55%),linear-gradient(-45deg,transparent 45%,#1b6b34 45% 55%,transparent 55%);}',
    '.bx-box.is-home::before{content:"✓";position:absolute;top:-14%;inset-inline-end:-14%;width:42%;height:42%;border-radius:50%;background:#fff;border:2px solid #1b6b34;',
    'color:#1b6b34;display:grid;place-items:center;font-weight:900;font-size:calc(var(--cell) * .24);line-height:1;z-index:1;}',
    '.bx-how2{margin:0;max-width:27rem;font-weight:700;font-size:.95rem;line-height:1.3;color:var(--ink-soft);}',
    '.bx-box.is-stuck{background:#c94b3f;border-color:#7d1d14;}',
    '.bx-cell.is-stand::after{content:"";position:absolute;inset:6%;border:4px solid var(--c-blue);border-radius:10px;background:rgba(26,95,214,.12);}',
    '.bx-stand-arrow{position:absolute;inset:0;display:grid;place-items:center;color:var(--c-blue);font-weight:900;font-size:calc(var(--cell) * .45);z-index:2;pointer-events:none;}',
    '.bx-box.is-tip{outline:5px solid var(--c-purple);outline-offset:2px;}',
    '.bx-man{position:relative;z-index:1;pointer-events:none;width:100%;height:100%;display:block;}.bx-man.is-left{transform:scaleX(-1);}',
    '.bx-how{display:flex;align-items:center;gap:.5rem;max-width:27rem;font-weight:700;font-size:1rem;line-height:1.3;}',
    '.bx-how-pic{direction:ltr;display:flex;align-items:center;flex:none;}.bx-how-pic .bx-man{width:2.3rem;height:2.3rem;}',
    '.bx-how-box{position:relative;display:block;width:2.1rem;height:2.1rem;}.bx-how-box .bx-box{inset:4%;border-width:2px;border-radius:6px;}',
    '.bx-how-keys{display:none;}@media (hover:hover) and (pointer:fine){.bx-how-keys{display:inline;}}', // a mouse: a computer, with arrow keys
    '.bx-how-arrow{font-size:1.4rem;color:var(--c-green);font-weight:900;margin-inline-start:.15rem;}',
    '.bx-cell.is-way{background:rgba(26,95,214,.12);}',
    '.bx-count{flex:none;align-self:center;padding:.3rem .6rem;border-radius:999px;background:var(--c-blue-soft);font-weight:800;font-size:1rem;white-space:nowrap;}',
    '.bx-count.is-over{background:var(--c-red-soft);color:var(--c-red);}',
    '.bx-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.bx-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}'
  ].join('');

  BrainGames.register({
    id: 'boxes',
    name: 'ארגזים',
    skill: 'fun',
    isNew: true,
    maxLevel: 100,
    tagline: 'דחפו כל ארגז למקום המסומן. אפשר רק לדחוף, לא למשוך',
    benefit: 'תכנון קדימה, דמיון מרחבי וסבלנות',
    instructions: [
      'במחסן יש ארגזים 📦 ומקומות מסומנים בעיגול ירוק. הביאו כל ארגז למקום מסומן.',
      'ארגז שהגיע לעיגול נצבע ירוק (עם ✓), אבל עדיין אפשר לדחוף אותו הלאה אם צריך. מותר גם ללכת ולעמוד על עיגול ירוק.',
      'לחצו על משבצת ריקה כדי ללכת אליה. לחצו על ארגז שצמוד אליכם כדי לדחוף אותו משבצת אחת, הרחק מכם.',
      'במחשב אפשר גם עם החצים במקלדת: כל לחיצה על חץ מזיזה משבצת אחת, ואל תוך ארגז היא דוחפת אותו.',
      'אפשר רק לדחוף, לא למשוך! ארגז שנדחף לפינה נשאר תקוע. חשבו לפני שדוחפים.',
      'כתוב בכמה דחיפות אפשר לפתור. יש "רמז", "↶ בטל" ו"מההתחלה". אין שעון.'
    ],
    css: css,
    tutorial: {
      level: 1,
      // a room of 4 × 3: the porter at the top left, a box in the middle row, its mark at the right end
      puzzle: { C: 6, Rr: 5, wall: [true, true, true, true, true, true, true, false, false, false, false, true, true, false, false, false, false, true, true, false, false, false, false, true, true, true, true, true, true, true],
        targets: [16], boxes: [14], porter: 7, need: 2 },
      steps: [
        { say: 'אתם הסבל (בחולצה הכחולה). המטרה: להביא את הארגז 📦 לעיגול הירוק. אפשר רק לדחוף ארגז, לא למשוך אותו.', show: '.bx-grid' },
        { say: 'כדי לדחוף ימינה צריך לעמוד משמאל לארגז. לחצו על המשבצת המסומנת כדי ללכת אליה.',
          tap: function (b) { return b.querySelector('.bx-cell[data-i="13"]'); },
          wait: function (b) { return b.__bx && b.__bx.porter === 13; } },
        { say: 'עכשיו לחצו על הארגז: הוא זז משבצת אחת, הרחק מכם. לחצו עד שהוא מגיע לעיגול.',
          tap: function (b) { return b.querySelector('.bx-box') && b.querySelector('.bx-box').parentNode; },
          wait: function (b) { return b.__bx && b.__bx.boxes[0] === 16; },
          why: 'כל הכבוד! הארגז במקום. בלוחות הבאים יש כמה ארגזים: חשבו מאיזה צד לדחוף, ושלא יתקעו בפינה.' }
      ]
    },
    _model: { spec: spec, build: build, makePuzzle: makePuzzle, solve: solve, liveSquares: liveSquares },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds, round = 0, good = 0;

      function nextRound() {
        round++;
        if (round > ROUNDS && !ctx.endless) { ctx.finish({ correct: good, total: ROUNDS, note: 'סידרתם ' + good + ' מתוך ' + ROUNDS + ' מחסנים בלי עזרה רבה' }); return; }
        ctx.setProgress(round, ROUNDS);
        if (ctx.tutorial) { play(JSON.parse(JSON.stringify(ctx.tutorial.puzzle))); return; }
        if (!sp.min) { play(ctx.noRepeat(function () { return makePuzzle(sp, ctx); })); return; } // not a board played lately
        // a hard room takes a moment to build: say so first (the words show before the work starts)
        root.innerHTML = ''; ctx.setStatus('בונים מחסן…');
        setTimeout(function () { play(ctx.noRepeat(function () { return makePuzzle(sp, ctx); })); }, 40);
      }

      var START = 'לחצו על משבצת כדי ללכת, ועל ארגז צמוד כדי לדחוף';
      function play(P) {
        root.innerHTML = '';
        var C = P.C, Rr = P.Rr, R = { C: C, Rr: Rr, wall: P.wall, targets: P.targets };
        var S = { boxes: P.boxes.slice(), porter: P.porter };
        root.__bx = S; // read by the guided round and the automated tests
        var goal = setOf(P.targets), past = [], stepping = false, face = 1, hface = 1, pushes = 0, done = false, hints = 0, tip = -1, stand = -1, sdir = 0, runLeft = 0, walking = 0, overSaid = false;
        var live = liveSquares(R); // squares from which a box can still reach a mark
        var limit = 0; // no push limit: every warehouse put in order is a success, in any number of pushes (user)
        var cells = {}, list = [];
        // only the inside of the room is drawn; its outer walls are the frame
        for (var r = 1; r < Rr - 1; r++) for (var c = 1; c < C - 1; c++) (function (i) {
          var b = el('button', { class: 'bx-cell' + (P.wall[i] ? ' is-wall' : '') + (goal[i] ? ' is-goal' : ''), type: 'button', 'data-i': i,
            onclick: function () { tap(i); } });
          cells[i] = b; list.push(b);
        })(r * C + c);
        var grid = el('div', { class: 'bx-grid', style: { '--c': C - 2 } }, list);
        var countEl = el('span', { class: 'bx-count' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var undoBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: undo }, '↶ בטל');
        var resetBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: reset }, 'מההתחלה');
        var acts = el('div', { class: 'g-actions bx-acts' }, [countEl, hintBtn, undoBtn, resetBtn]);
        root.classList.add('g-split');
        root.appendChild(grid);
        // a reminder that stays (the elderly forget how a push goes): a small picture and one line
        var how = el('div', { class: 'bx-how' }, [
          el('span', { class: 'bx-how-pic', 'aria-hidden': 'true', html: MAN_SVG + '<span class="bx-how-box"><span class="bx-box"></span></span><span class="bx-how-arrow">➜</span>' }),
          el('span', null, ['איך דוחפים? עמדו צמוד לארגז, בצד שממנו דוחפים, ולחצו עליו.',
            el('span', { class: 'bx-how-keys' }, ' במחשב אפשר גם עם החצים במקלדת.')])]);
        var how2 = el('p', { class: 'bx-how2' }, 'מותר לעמוד על עיגול ירוק. גם ארגז ירוק אפשר לדחוף.');
        root.appendChild(el('div', { class: 'g-side' }, [how, how2, acts]));
        ctx.setStatus(START + '. אפשר ב-' + P.need + ' דחיפות' + (limit && !ctx.endless ? ' (עד ' + limit + ' נחשב)' : ''));
        draw();
        setTimeout(function () { ctx.fitSize(grid, '--cell', 'min(calc((100vw - 1.8rem - 12px) / ' + (C - 2) + '), 5.4rem)', 30); }, 0);

        function stuck(b) {
          // a box off its mark in a corner (two walls at a right angle) can never move again
          if (goal[b]) return false;
          var w = function (j) { return P.wall[j]; };
          return !live[b] || ((w(b - C) || w(b + C)) && (w(b - 1) || w(b + 1)));
        }
        function draw() {
          Object.keys(cells).forEach(function (k) {
            var i = Number(k), b = cells[i];
            b.innerHTML = '';
            var bi = S.boxes.indexOf(i);
            if (bi !== -1) b.appendChild(el('span', { class: 'bx-box' + (goal[i] ? ' is-home' : stuck(i) ? ' is-stuck' : '') + (i === tip ? ' is-tip' : '') }));
            // the hint's square to stand on: blue, with an arrow the way the box goes
            b.classList.toggle('is-stand', tip !== -1 && i === stand);
            if (tip !== -1 && i === stand) b.appendChild(el('span', { class: 'bx-stand-arrow', 'aria-hidden': 'true',
              style: { transform: 'rotate(' + (sdir === 1 ? 0 : sdir === -1 ? 180 : sdir > 0 ? 90 : -90) + 'deg)' } }, '➜'));
            if (i === S.porter) {
              // a box beside him (the way he last went first): he turns to it and leans in, hands on it; else he stands
              var lean = [face, 1, -1, -C, C].filter(function (d) { return S.boxes.indexOf(i + d) !== -1; })[0] || 0;
              if (lean) face = lean;
              if (lean === 1 || lean === -1) hface = lean;
              b.insertAdjacentHTML('beforeend', lean === -C ? UP_SVG : lean === C ? DOWN_SVG : lean ? MAN_SVG : STAND_SVG);
              if ((lean === 0 || lean === 1 || lean === -1) && hface < 0) b.lastChild.classList.add('is-left');
            }
            b.setAttribute('aria-label', P.wall[i] ? 'קיר' : bi !== -1 ? 'ארגז' + (goal[i] ? ' במקום' : '') : i === S.porter ? 'הסבל' : goal[i] ? 'מקום מסומן' : 'רצפה');
            b.disabled = done || P.wall[i];
          });
          var home = S.boxes.filter(function (b) { return goal[b]; }).length;
          countEl.textContent = 'דחיפות ' + pushes + (limit ? '/' + limit : '');
          countEl.classList.toggle('is-over', !!limit && pushes > limit);
          countEl.setAttribute('aria-label', 'במקום ' + home + ' מתוך ' + S.boxes.length + '. דחיפות ' + pushes);
          undoBtn.disabled = done || !past.length;
          resetBtn.disabled = done || !past.length;
          hintBtn.disabled = done;
        }
        function save() { past.push({ boxes: S.boxes.slice(), porter: S.porter, pushes: pushes }); }
        // the shortest walk to a square (through floor only)
        function path(to) {
          var prev = {}, q = [S.porter], bs = setOf(S.boxes);
          prev[S.porter] = -1;
          for (var k = 0; k < q.length; k++) {
            if (q[k] === to) break;
            dirs(C).forEach(function (d) { var j = q[k] + d; if (!P.wall[j] && !bs[j] && prev[j] === undefined) { prev[j] = q[k]; q.push(j); } });
          }
          if (prev[to] === undefined) return null;
          var out = []; for (var x = to; x !== S.porter; x = prev[x]) out.unshift(x);
          return out;
        }
        function tap(i) {
          if (done || P.wall[i] || walking) return;
          stepping = false; // the hint's marks stay while walking to the blue square
          var bi = S.boxes.indexOf(i);
          if (bi !== -1) {
            var d = i - S.porter;
            if (dirs(C).indexOf(d) === -1) { ctx.sound('bad'); ctx.setStatus('כדי לדחוף ארגז צריך לעמוד צמוד אליו, בצד שממנו דוחפים. לכו קודם לשם'); draw(); return; }
            var to = i + d;
            if (P.wall[to] || S.boxes.indexOf(to) !== -1) { ctx.sound('bad'); ctx.setStatus(P.wall[to] ? 'מאחורי הארגז יש קיר, אי אפשר לדחוף אותו לשם' : 'מאחורי הארגז עומד ארגז אחר: אפשר לדחוף רק ארגז אחד בכל פעם'); return; }
            save();
            face = d; // he turns to the box he pushes
            // the hinted box pushed the hinted way: the marks go along while the hint's pushes last
            var onHint = tip === i && d === sdir && --runLeft > 0;
            if (onHint) { tip = to; stand = i; } else tip = -1;
            S.boxes[bi] = to; S.porter = i; pushes++;
            ctx.sound('tap');
            draw();
            if (onHint) ctx.setStatus('יפה! דחפו אותו עוד ' + (runLeft === 1 ? 'פעם אחת' : runLeft + ' פעמים'));
            else if (limit && pushes > limit && !overSaid) { overSaid = true; ctx.setStatus('עברתם את ' + limit + ' הדחיפות. סיימו את המחסן, אבל הפעם הוא לא ייחשב'); }
            else if (stuck(to)) ctx.setStatus('הארגז האדום תקוע: ממנו הוא כבר לא יגיע למקום מסומן. לחצו "↶ בטל"');
            else ctx.setStatus(START);
            if (S.boxes.every(function (b) { return goal[b]; })) solved();
            return;
          }
          if (i === S.porter) return;
          var way = path(i);
          if (!way) { ctx.sound('bad'); ctx.setStatus('אין דרך להגיע לשם: ארגזים או קירות חוסמים'); return; }
          save();
          walking = 1;
          (function stepAlong(k) {
            if (!root.isConnected) return;
            face = way[k] - S.porter; if (face === 1 || face === -1) hface = face;
            S.porter = way[k]; draw();
            if (k + 1 < way.length) setTimeout(function () { stepAlong(k + 1); }, 70); else walking = 0;
          })(0);
        }
        // keyboard: the arrow keys walk and push
        ctx.arrows(function (dx, dy) {
          if (done || walking) return;
          var j = S.porter + dx + dy * C;
          if (P.wall[j]) return;
          if (S.boxes.indexOf(j) !== -1) { tap(j); return; }
          // steps in a row between pushes are one walk: "בטל" takes back the whole walk, not one step
          if (!stepping) save();
          stepping = true; face = dx + dy * C; if (dx) hface = dx; S.porter = j; draw();
        });
        function undo() {
          if (done || !past.length || walking) return;
          stepping = false;
          var s = past.pop(); S.boxes = s.boxes; S.porter = s.porter; pushes = s.pushes; root.__bx = S; tip = -1;
          ctx.sound('tap'); draw(); ctx.setStatus(START);
        }
        function reset() {
          if (done || !past.length || walking) return;
          past = []; stepping = false; S.boxes = P.boxes.slice(); S.porter = P.porter; pushes = 0; tip = -1;
          ctx.sound('tap'); draw(); ctx.setStatus('מתחילים מההתחלה. אפשר לפתור ב-' + P.need + ' דחיפות');
        }
        function solved() {
          done = true; draw();
          var over = limit && pushes > limit, ok = hints <= 2 && !over;
          if (ok) good++;
          var msg = pushes <= P.need ? 'כל הארגזים במקום, ב-' + pushes + ' דחיפות: הכי מעט שאפשר!' : 'כל הארגזים במקום, ב-' + pushes + ' דחיפות. אפשר ' + (ok ? 'גם' : 'היה') + ' ב-' + P.need + '.';
          if (!ok && !over) msg += ' (בעזרת ' + hints + ' רמזים)';
          // not counted, but solved: said warmly with the happy sound (user), and on after a tap
          // free play (after the top level): nothing is counted, so no 'next time'
          if (!ok && ctx.endless) { ctx.cheer('כל הכבוד! 👏 ' + msg); ctx.next('ממשיכים ←', acts).then(nextRound); return; }
          if (!ok) { ctx.cheer('כל הכבוד, כל הארגזים במקום! 👏 ' + (over ? 'אפשר היה גם ב-' + P.need + ' דחיפות. בפעם הבאה ננסה, כדי שייספר' : 'בפעם הבאה ננסה עם פחות רמזים, כדי שייספר')); ctx.next('ממשיכים ←', acts).then(nextRound); return; }
          ctx.setStatus(msg);
          ctx.feedback(true).then(function () {
            // the fewest: on at once; more: 'אפשר גם ב-' long enough to read
            return ctx.wait(pushes <= P.need ? 1500 : ctx.readMs(msg) + 1500);
          }).then(nextRound);
        }
        /* a hint: a stuck box, or no way on from here: how many times to press "בטל"; else the next push on a shortest
           way, all of it: the box (purple), the square to stand on (blue, an arrow the way it goes), and how many times */
        function times(k) { return k === 1 ? 'פעם אחת' : k + ' פעמים'; }
        // the fewest "בטל" presses back to a room that can still be put in order (0: none in reach)
        function undosNeeded() {
          for (var k = 1; k <= Math.min(past.length, 40); k++) {
            var st = past[past.length - k];
            if (st.boxes.some(stuck)) continue;
            var r = solve(R, st.boxes, st.porter, 150000);
            if (r || r === false) return k;
          }
          return 0;
        }
        function hint() {
          if (done || walking) return;
          hints++; tip = -1;
          var bad = S.boxes.filter(stuck), res = bad.length ? null : solve(R, S.boxes, S.porter, 150000);
          if (res === null) {
            var k = undosNeeded();
            var back = k ? 'לחצו "↶ בטל" ' + times(k) + '.' : 'לחצו "מההתחלה".';
            if (bad.length) tip = bad[0];
            draw();
            ctx.setStatus('רמז: ' + (bad.length ? 'הארגז המסומן תקוע ולא יגיע למקום מסומן. ' : 'מכאן כבר אי אפשר לסדר את כל הארגזים: הם חוסמים זה את זה. ') + back);
            return;
          }
          if (!res || !res.first) { draw(); ctx.setStatus('רמז: חשבו איזה ארגז צריך להגיע לאיזה עיגול, ומאיזה צד דוחפים אותו'); return; }
          var b = res.first[0], d = res.first[1], run = 1;
          while (run < res.path.length && res.path[run][1] === d && res.path[run][0] === b + run * d) run++;
          tip = b; sdir = d; stand = b - d; runLeft = run;
          draw();
          var way = d === 1 ? 'ימינה' : d === -1 ? 'שמאלה' : d < 0 ? 'למעלה' : 'למטה';
          ctx.setStatus('רמז: דחפו את הארגז המסומן ' + way + ', ' + (run === 1 ? 'משבצת אחת' : times(run)) + '. ' +
            (S.porter === stand ? 'אתם כבר עומדים במקום: לחצו על הארגז.' : 'עמדו במשבצת הכחולה ולחצו על הארגז.'));
        }
      }

      nextRound();
      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
