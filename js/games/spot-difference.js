/*
 * מצאו את ההבדל — two real photos, one above the other; the lower one was changed in a few places (a colour, a thing
 * that disappeared, a part that grew or was turned over). Tap each difference, on either photo.
 * (user, 2026-12-17: "bring more sophisticated photos with differences… let's have it for all levels"; it was two
 * emoji grids with one different square.) The changes are drawn in the browser on img/photos; js/photo-spots.js says
 * where each photo has colour and detail, so a change never lands on a blank wall where it would not show.
 * Drawing only (no reading of pixels), so it works from a file on the computer too.
 */
(function () {
  'use strict';

  /* per level: n = differences in a photo, r = their size (a share of the photo's width), kinds = what may change,
     shift = how far a colour moves round the colour wheel (degrees), rounds = photos */
  function spec(L) {
    L = Math.max(1, Math.min(100, Math.round(Number(L)) || 1));
    if (L <= 3) return { n: 1, r: 0.14, kinds: ['color'], shift: 170, rounds: 4 };
    if (L <= 5) return { n: 2, r: 0.13, kinds: ['color'], shift: 160, rounds: 3 };
    if (L <= 10) return { n: 2, r: 0.12, kinds: ['color', 'erase'], shift: 150, rounds: 3 };
    if (L <= 15) return { n: 3, r: 0.11, kinds: ['color', 'erase', 'grow'], shift: 140, rounds: 3 };
    if (L <= 20) return { n: 3, r: 0.1, kinds: ['color', 'erase', 'grow'], shift: 120, rounds: 3 };
    if (L <= 30) return { n: 3, r: 0.095, kinds: ['color', 'erase', 'grow', 'flip'], shift: 110, rounds: 3 };
    if (L <= 40) return { n: 4, r: 0.09, kinds: ['color', 'erase', 'grow', 'flip'], shift: 95, rounds: 3 };
    if (L <= 50) return { n: 4, r: 0.085, kinds: ['color', 'erase', 'grow', 'flip'], shift: 80, rounds: 3 };
    if (L <= 75) return { n: 5, r: 0.08, kinds: ['color', 'erase', 'grow', 'flip'], shift: 75, rounds: 2 };
    return { n: 5, r: 0.075, kinds: ['color', 'erase', 'flip'], shift: 65, rounds: 2 };
  }

  var C = 8, R = 6; // the grid of js/photo-spots.js
  var SAY = {
    color: 'הצבע כאן השתנה',
    erase: 'משהו כאן נעלם',
    grow: 'משהו כאן גדל',
    flip: 'החלק הזה הפוך, כמו במראה'
  };

  /* Choose where the changes go: cells with detail, apart from each other, not at the very edge.
     Returns [{ kind, x, y, rad, hue, sx, sy }] in the photo's pixels, or null when the photo has too few places. */
  function planDiffs(ps, sp, rnd) {
    var rad = Math.round(ps.w * sp.r);
    var cells = ps.cells.map(function (c, i) { return { i: i, col: i % C, row: Math.floor(i / C), sat: c.sat, edge: c.edge, hue: c.hue }; });
    function center(c) {
      var x = (c.col + 0.5) * ps.w / C, y = (c.row + 0.5) * ps.h / R;
      return { x: Math.round(Math.max(rad + 2, Math.min(ps.w - rad - 2, x))), y: Math.round(Math.max(rad + 2, Math.min(ps.h - rad - 2, y))) };
    }
    function fits(kind, c) {
      if (kind === 'color') return c.sat >= 3 && c.edge >= 2;
      if (kind === 'erase') return c.edge >= 4;
      if (kind === 'grow') return c.edge >= 4;
      return c.edge >= 5; // flip: needs plenty of detail to show
    }
    var chosen = [];
    function far(c) { return chosen.every(function (d) { return Math.max(Math.abs(d.cell.col - c.col), Math.abs(d.cell.row - c.row)) >= 2; }); }
    var inner = rnd.shuffle(cells.filter(function (c) { return c.col > 0 && c.col < C - 1 && c.row > 0 && c.row < R - 1; }));
    var outer = rnd.shuffle(cells.filter(function (c) { return inner.indexOf(c) === -1; }));
    cells.forEach(function (c) { c.score = c.edge + c.sat * 0.5 + Math.random() * 2.5; }); // a little chance: not always the same places
    function byDetail(list) { return list.sort(function (a, b) { return b.score - a.score; }); }
    var order = byDetail(inner).concat(byDetail(outer));
    for (var k = 0; k < sp.n; k++) {
      var kinds = rnd.shuffle(sp.kinds.slice());
      if (k === 0) kinds = ['color'].concat(kinds.filter(function (x) { return x !== 'color'; })); // the first: the clearest kind
      var got = null;
      for (var a = 0; a < kinds.length && !got; a++) {
        for (var b = 0; b < order.length && !got; b++) {
          var c = order[b];
          if (!far(c) || !fits(kinds[a], c)) continue;
          var d = { kind: kinds[a], cell: c, rad: rad };
          var p = center(c); d.x = p.x; d.y = p.y;
          if (d.kind === 'color') d.hue = (c.hue + sp.shift * (rnd.randInt(0, 1) ? 1 : -1) + 360) % 360;
          if (d.kind === 'erase') {
            // paint over it with a quiet patch of the same photo, as near as possible
            var src = cells.filter(function (s) { return s.edge <= 2 && s !== c && Math.max(Math.abs(s.col - c.col), Math.abs(s.row - c.row)) >= 2; })
              .sort(function (s1, s2) { return dist(s1, c) - dist(s2, c); })[0];
            if (!src) continue;
            var q = center(src); d.sx = q.x; d.sy = q.y;
          }
          got = d;
        }
      }
      if (!got) return null;
      chosen.push(got);
    }
    return chosen;
  }
  function dist(a, b) { return Math.abs(a.col - b.col) + Math.abs(a.row - b.row); }

  /* draw one change on the lower photo's canvas: the patch is made apart, then its edge faded, then laid on */
  function drawDiff(g, img, d) {
    var r = d.rad, s = 2 * r;
    var off = document.createElement('canvas'); off.width = off.height = s;
    var o = off.getContext('2d');
    if (d.kind === 'erase') o.drawImage(img, d.sx - r, d.sy - r, s, s, 0, 0, s, s);
    else if (d.kind === 'grow') { var k = r / 1.45; o.drawImage(img, d.x - k, d.y - k, 2 * k, 2 * k, 0, 0, s, s); }
    else if (d.kind === 'flip') { o.translate(s, 0); o.scale(-1, 1); o.drawImage(img, d.x - r, d.y - r, s, s, 0, 0, s, s); o.setTransform(1, 0, 0, 1, 0, 0); }
    else {
      o.drawImage(img, d.x - r, d.y - r, s, s, 0, 0, s, s);
      o.globalCompositeOperation = 'hue';
      o.fillStyle = 'hsl(' + d.hue + ',90%,50%)';
      o.fillRect(0, 0, s, s);
      // a second pass in 'saturation' keeps a pale part pale but makes a coloured part clearly coloured
      o.globalCompositeOperation = 'source-over';
    }
    o.globalCompositeOperation = 'destination-in';
    var grad = o.createRadialGradient(r, r, r * 0.7, r, r, r);
    grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    o.fillStyle = grad; o.fillRect(0, 0, s, s);
    g.drawImage(off, d.x - r, d.y - r);
  }

  var css = [
    '.sd-wrap{display:flex;flex-direction:column;align-items:center;gap:.35rem;width:100%;}',
    '.sd-pics{display:flex;flex-direction:column;align-items:center;gap:.4rem;width:100%;}',
    '@media (min-width:760px){.sd-pics{flex-direction:row;justify-content:center;gap:1rem;}}',
    '.sd-pic{position:relative;width:var(--sd-w,100%);max-width:100%;line-height:0;border-radius:8px;overflow:hidden;',
    'border:3px solid var(--line);touch-action:manipulation;}',
    '.sd-pic canvas{display:block;width:100%;height:auto;cursor:pointer;}',
    '.sd-ring{position:absolute;border-radius:50%;pointer-events:none;box-sizing:border-box;}',
    '.sd-ring.is-found{border:4px solid var(--good);box-shadow:0 0 0 2px #fff;}',
    '.sd-ring.is-miss{border:4px solid var(--bad);box-shadow:0 0 0 2px #fff;animation:sd-fade 1s forwards;}',
    '.sd-ring.is-hint{border:4px dashed var(--c-purple);box-shadow:0 0 0 2px #fff;}',
    '.sd-ring.is-hint2{border:4px solid var(--c-purple);box-shadow:0 0 0 2px #fff;}',
    '@keyframes sd-fade{0%,60%{opacity:1}100%{opacity:0}}',
    '.sd-bar{display:flex;align-items:center;justify-content:center;gap:.6rem;flex-wrap:wrap;}',
    '.sd-count{font-size:1.15rem;font-weight:800;color:var(--ink);}',
    '.sd-label{position:absolute;top:4px;inset-inline-start:4px;background:rgba(255,255,255,.88);color:#1b1b1b;font-weight:800;',
    'font-size:.95rem;line-height:1.3;padding:0 .4rem;border-radius:6px;pointer-events:none;}'
  ].join('');

  BrainGames.register({
    id: 'spot-difference',
    maxLevel: 100,
    name: 'מצאו את ההבדל',
    skill: 'attention',
    tagline: 'שתי תמונות כמעט זהות. מה השתנה?',
    benefit: 'קשב לפרטים וסריקה חזותית מסודרת',
    instructions: [
      'שתי תמונות אמיתיות, כמעט זהות. בתמונה ב שינינו כמה דברים: צבע אחר, משהו שנעלם, משהו שגדל או שהתהפך.',
      'כתוב כמה הבדלים יש. לחצו על כל הבדל, באחת משתי התמונות: הוא יסומן בעיגול ירוק.',
      'משווים חלק אחרי חלק: למעלה, ואז אותו מקום למטה. אין שעון.',
      'תקועים? "רמז" מסמן באיזה אזור יש הבדל, ולחיצה נוספת מראה אותו.'
    ],
    css: css,
    _model: { spec: spec, planDiffs: planDiffs },
    tutorial: { level: 1, free: true, steps: [
      { say: 'שתי תמונות כמעט זהות. בתמונה ב משהו השתנה: מוצאים אותו ולוחצים עליו.' },
      { say: 'הנה ההבדל, בעיגול הסגול: הצבע שם השתנה. לחצו עליו.', tap: '[data-tut="answer"]', why: 'נכון! משווים חלק מול חלק: למעלה, ואז אותו מקום למטה.' }
    ] },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var bank = window.PhotoSpots || {};
      var ids = Object.keys(bank);
      var round = 0, found = 0, total = 0, misses = 0;

      function nextRound() {
        if (round >= sp.rounds) {
          ctx.finish({ correct: found, total: total + Math.min(misses, total), note: 'מצאתם ' + found + ' הבדלים מתוך ' + total + '.' });
          return;
        }
        round++;
        ctx.setProgress(round, sp.rounds);
        var id = null, diffs = null;
        var pick = ctx.freshAll('photo', ids, 3, function (x) { return x; });
        for (var i = 0; i < pick.length && !diffs; i++) { id = pick[i]; diffs = planDiffs(bank[id], sp, ctx); }
        if (!diffs) { id = pick[0]; diffs = planDiffs(bank[id], { n: 1, r: sp.r, kinds: ['color', 'erase', 'grow', 'flip'], shift: sp.shift }, ctx) || []; }
        play(id, diffs);
      }

      function play(id, diffs) {
        var ps = bank[id];
        var left = diffs.length, hints = 0, hintRing = null, done = false;
        root.__sd = { diffs: diffs, ps: ps, id: id }; // for tests
        total += diffs.length;
        root.innerHTML = '';
        ctx.setStatus(diffs.length === 1 ? 'מצאו הבדל אחד: לחצו עליו' : 'מצאו ' + diffs.length + ' הבדלים: לחצו עליהם');
        var img = new Image();
        var cvA = el('canvas', { width: ps.w, height: ps.h, role: 'img', 'aria-label': 'תמונה א' });
        var cvB = el('canvas', { width: ps.w, height: ps.h, role: 'img', 'aria-label': 'תמונה ב' });
        var boxA = el('div', { class: 'sd-pic' }, [cvA, el('span', { class: 'sd-label' }, 'א')]);
        var boxB = el('div', { class: 'sd-pic' }, [cvB, el('span', { class: 'sd-label' }, 'ב')]);
        var count = el('span', { class: 'sd-count', 'aria-live': 'polite' });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        function showCount() { count.textContent = 'נמצאו ' + (diffs.length - left) + ' מתוך ' + diffs.length; }
        showCount();
        var wrap = el('div', { class: 'sd-wrap' }, [el('div', { class: 'sd-pics' }, [boxA, boxB]), el('div', { class: 'sd-bar' }, [count, hintBtn])]);
        root.appendChild(wrap);

        // the guided round: a ring on the first difference, and it is the thing to tap
        var tutMark = null;
        img.onload = function () {
          cvA.getContext('2d').drawImage(img, 0, 0, ps.w, ps.h);
          var g = cvB.getContext('2d');
          g.drawImage(img, 0, 0, ps.w, ps.h);
          diffs.forEach(function (d) { drawDiff(g, img, d); });
          fit();
          if (ctx.tutorial && diffs[0]) {
            tutMark = ring(boxB, diffs[0], 1.15, 'is-hint2');
            tutMark.setAttribute('data-tut', 'answer');
            tutMark.style.pointerEvents = 'auto';
            tutMark.addEventListener('click', function (e) { e.stopPropagation(); hit(diffs[0]); });
          }
        };
        img.src = 'img/photos/' + id + '.jpg';

        /* both photos as big as the screen allows: stacked on a phone (each half the free height), side by side on a computer */
        function fit() {
          if (!wrap.isConnected) return;
          var row = getComputedStyle(wrap.firstChild).flexDirection === 'row';
          var cs = getComputedStyle(root), inner = root.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          function set(w) { [boxA, boxB].forEach(function (b) { b.style.setProperty('--sd-w', w + 'px'); }); }
          function fitsAt(w) { set(w); return document.documentElement.scrollHeight <= window.innerHeight + 1; }
          // the widest that still leaves the whole screen without scrolling (at least 140px)
          var lo = 140, hi = Math.floor(Math.min(row ? (inner - 24) / 2 : inner, 620));
          if (fitsAt(hi)) return;
          while (hi - lo > 3) { var mid = (lo + hi) >> 1; if (fitsAt(mid)) lo = mid; else hi = mid; }
          set(lo);
        }
        ctx.onScreenChange(wrap, fit, 'sd-fit');

        function ring(box, d, scale, cls) {
          var rr = d.rad * scale;
          var e = el('span', { class: 'sd-ring ' + cls, style: {
            left: ((d.x - rr) / ps.w * 100) + '%', top: ((d.y - rr) / ps.h * 100) + '%',
            width: (2 * rr / ps.w * 100) + '%', height: (2 * rr / ps.h * 100) + '%' } });
          box.appendChild(e);
          return e;
        }

        function tapAt(cv, box, ev) {
          if (done) return;
          var rect = cv.getBoundingClientRect();
          var x = (ev.clientX - rect.left) / rect.width * ps.w, y = (ev.clientY - rect.top) / rect.height * ps.h;
          // generous for older fingers: a little outside the changed circle still counts
          var d = diffs.filter(function (q) { return !q.found && Math.hypot(q.x - x, q.y - y) <= q.rad * 1.35 + 8; })[0];
          if (d) { hit(d); return; }
          misses++;
          ctx.sound('tap');
          var m = { x: x, y: y, rad: ps.w * 0.05 };
          ring(box, m, 1, 'is-miss');
          var other = box === boxA ? boxB : boxA; ring(other, m, 1, 'is-miss');
          setTimeout(function () { [].forEach.call(wrap.querySelectorAll('.sd-ring.is-miss'), function (r) { if (r.getAnimations && !r.getAnimations().length) r.remove(); }); }, 1100);
        }
        cvA.addEventListener('click', function (e) { tapAt(cvA, boxA, e); });
        cvB.addEventListener('click', function (e) { tapAt(cvB, boxB, e); });

        function hit(d) {
          if (d.found || done) return;
          d.found = true; left--;
          if (d.hinted) found--; // a difference shown by the hint does not count as found
          found++;
          if (hintRing && hintRing.d === d) { hintRing.forEach(function (r) { r.remove(); }); hintRing = null; }
          if (tutMark) { tutMark.remove(); tutMark = null; }
          ring(boxA, d, 1.1, 'is-found'); ring(boxB, d, 1.1, 'is-found');
          ctx.sound('good');
          showCount();
          ctx.setStatus(SAY[d.kind] + '. ' + (left ? (left === 1 ? 'נשאר עוד הבדל אחד' : 'נשארו עוד ' + left + ' הבדלים') : 'מצאתם את כולם!'));
          setTimeout(fit, 0);
          if (!left) {
            done = true; hintBtn.disabled = true;
            ctx.feedback(true, diffs.length === 1 ? 'מצאתם את ההבדל!' : 'מצאתם את כל ' + diffs.length + ' ההבדלים!')
              .then(function () { return ctx.wait(400); }).then(nextRound);
          }
        }

        /* the hint: first the area (a big dashed purple ring) and what changed; pressed again, the difference itself */
        function hint() {
          if (done) return;
          var d = diffs.filter(function (q) { return !q.found; })[0];
          if (!d) return;
          if (hintRing) hintRing.forEach(function (r) { r.remove(); });
          if (hintRing && hintRing.d === d) {
            d.hinted = true;
            hintRing = [ring(boxA, d, 1.1, 'is-hint2'), ring(boxB, d, 1.1, 'is-hint2')]; hintRing.d = d; hintRing.k = 2;
            ctx.setStatus('הנה ההבדל, בעיגול הסגול: ' + SAY[d.kind] + '. השוו למעלה ולמטה, ולחצו עליו.');
          } else {
            hintRing = [ring(boxA, d, 2.3, 'is-hint'), ring(boxB, d, 2.3, 'is-hint')]; hintRing.d = d;
            ctx.setStatus('בתוך העיגול הסגול המקווקו יש הבדל: ' + SAY[d.kind] + '. השוו אותו בשתי התמונות.');
          }
          hints++;
          setTimeout(fit, 0); // a longer line above: the photos give back the room
        }
      }

      nextRound();
    }
  });
})();
