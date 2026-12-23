/* דומינו — the draw game against the computer, with a full 0–6 set. Each side gets 7 dominoes, the rest lie in the
   pile. In turn, lay a domino that matches one end of the line; none fits? take from the pile until one does (the pile
   is empty: pass). Whoever lays all their dominoes first wins; when nobody can go on, fewer points in hand wins.
   The computer gets a little better every few levels (spec). A hint names a domino, the end, and why. Fun, planning. Untimed. */
(function () {
  'use strict';

  /* weak / smart: how often the computer plays its worst or its best domino (else a random one); cpuFirst: how often it
     lays the first domino; show: the dominoes that fit are marked; mine / theirs: dominoes dealt */
  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    /* a little harder every few levels (user, 2026-12-23: "if it is not gradually harder, why do we have levels?"):
       weak = how often the computer plays its worst move, smart = how often it plays its best move
       (keeps numbers it holds, blocks numbers the player lacks); the rest of its moves are random */
    var weak = L <= 20 ? 0.8 * (20 - L) / 19 : 0;           // .8 → 0
    var smart = L <= 10 ? 0 : L <= 60 ? (L - 10) / 50 : 1;  // 0 → 1
    return {
      weak: weak, smart: smart,
      cpuFirst: L <= 45 ? 0 : L <= 70 ? 0.5 : 1, // how often the computer lays the first domino
      show: L <= 30,                             // the dominoes that fit are marked
      mine: L <= 70 ? 7 : 8, theirs: L <= 85 ? 7 : 6 // dominoes dealt: from 71 one more to the player, from 86 one less to the computer
    };
  }

  function fullSet() { var s = []; for (var a = 0; a <= 6; a++) for (var b = a; b <= 6; b++) s.push([a, b]); return s; }
  function pips(t) { return t[0] + t[1]; }
  function nm(t) { return '\u2066' + t[0] + '|' + t[1] + '\u2069'; } // a domino in a Hebrew sentence, kept left to right
  function sum(hand) { return hand.reduce(function (s, t) { return s + pips(t); }, 0); }
  // where a domino can go: 'L', 'R' (both, one, or none); an empty line takes anything
  function fits(chain, t) {
    if (!chain.length) return ['R'];
    var L = chain[0][0], R = chain[chain.length - 1][1], out = [];
    if (t[0] === L || t[1] === L) out.push('L');
    if ((t[0] === R || t[1] === R) && !(L === R && out.length)) out.push('R');
    return out;
  }
  function lay(chain, t, side) {
    if (!chain.length) { chain.push(t.slice()); return; }
    if (side === 'L') { var L = chain[0][0]; chain.unshift(t[1] === L ? [t[0], t[1]] : [t[1], t[0]]); }
    else { var R = chain[chain.length - 1][1]; chain.push(t[0] === R ? [t[0], t[1]] : [t[1], t[0]]); }
  }
  // the number left open at that end after laying t there
  function opens(chain, t, side) {
    if (!chain.length) return t[1];
    var e = side === 'L' ? chain[0][0] : chain[chain.length - 1][1];
    return t[0] === e ? t[1] : t[0];
  }
  function moves(chain, hand) {
    var out = [];
    hand.forEach(function (t, i) { fits(chain, t).forEach(function (side) { out.push({ i: i, side: side }); }); });
    return out;
  }
  /* how good a move is for the one holding hand: lacks = numbers the other side could not play on. Returns { score,
     why: block | double | keep | heavy, n } */
  function rate(chain, hand, m, lacks) {
    var t = hand[m.i], k = opens(chain, t, m.side), other = chain.length ? (m.side === 'L' ? chain[chain.length - 1][1] : chain[0][0]) : k;
    var keep = hand.filter(function (x, j) { return j !== m.i && (x[0] === k || x[1] === k); }).length;
    var block = lacks[k] && (other === k || lacks[other]);
    var score = pips(t) * 0.5 + keep * 3 + (t[0] === t[1] ? 4 : 0) + (lacks[k] ? 5 : 0) + (block ? 4 : 0);
    var why = lacks[k] ? 'block' : t[0] === t[1] ? 'double' : keep >= 1 ? 'keep' : 'heavy';
    return { score: score, why: why, n: k, keep: keep };
  }
  function cpuChoose(chain, hand, sp, rnd, lacks) {
    var ms = moves(chain, hand);
    if (!ms.length) return null;
    if (sp.heavy) { ms.sort(function (a, b) { return pips(hand[b.i]) - pips(hand[a.i]); }); return ms[0]; } // the guided round
    var x = Math.random(), sign = x < sp.smart ? 1 : x < sp.smart + sp.weak ? -1 : 0;
    if (!sign) return rnd.pick(ms);
    var best = null, bs = -1e9;
    ms.forEach(function (m) { var r = sign * rate(chain, hand, m, lacks).score; if (r > bs) { bs = r; best = m; } });
    return best;
  }

  // a half of a domino: the dots of 0–6 on a 3 × 3 grid
  var DOTS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function halfSvg(n) {
    var c = DOTS[n].map(function (k) { return '<circle cx="' + (22 + (k % 3) * 28) + '" cy="' + (22 + Math.floor(k / 3) * 28) + '" r="9.5"/>'; }).join('');
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + c + '</svg>';
  }

  var css = [
    '.dn-wrap{display:flex;flex-direction:column;align-items:center;gap:.45rem;width:100%;}',
    '.dn-info{display:flex;justify-content:center;gap:.8rem;flex-wrap:wrap;font-weight:800;font-size:1rem;color:var(--ink-soft);}',
    '.dn-info b{color:var(--ink);}',
    '.dn-took{background:var(--c-purple-soft);border:2px solid var(--c-purple);color:var(--ink);border-radius:999px;padding:0 .6rem;}',
    '.dn-tile{display:inline-flex;background:#fffdf7;border:2px solid #3e3a33;border-radius:8px;padding:0;margin:0;color:#2b2722;flex:none;}',
    '.dn-tile svg{display:block;width:100%;height:100%;fill:currentColor;}',
    '.dn-tile .h{display:block;}',
    '.dn-tile.is-h{flex-direction:row;}.dn-tile.is-h .h+.h{border-inline-start:2px solid #3e3a33;}',
    '.dn-tile.is-v{flex-direction:column;}.dn-tile.is-v .h+.h{border-top:2px solid #3e3a33;}',
    '.dn-chain{--t:1.35rem;display:flex;flex-wrap:wrap;justify-content:center;gap:3px;direction:ltr;max-width:27rem;min-height:calc(var(--t) + 4px);}',
    '.dn-chain .h{width:var(--t);height:var(--t);}',
    '.dn-chain .dn-tile.is-new{box-shadow:0 0 0 3px var(--c-yellow);}',
    '.dn-ends{display:flex;justify-content:space-between;align-items:center;gap:.5rem;width:100%;max-width:24rem;direction:ltr;}',
    '.dn-end{display:flex;align-items:center;gap:.35rem;padding:.25rem .5rem;border-radius:12px;border:3px solid var(--line);background:var(--surface);cursor:pointer;',
    'font-weight:800;font-size:1rem;color:var(--ink);}',
    '.dn-end .h{width:2.6rem;height:2.6rem;}',
    '.dn-end .dn-tile{border-radius:8px;}',
    '.dn-end:disabled{cursor:default;}',
    '.dn-end.is-go{border-color:var(--c-yellow);background:var(--c-yellow-soft);}',
    '.dn-end.is-why{box-shadow:0 0 0 4px var(--c-blue);}',
    '.dn-mid{direction:rtl;font-size:.95rem;font-weight:700;color:var(--ink-soft);text-align:center;}',
    '.dn-hand{--h:2.5rem;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;direction:ltr;max-width:27rem;}',
    '.dn-hand .dn-tile{cursor:pointer;touch-action:none;}.dn-hand .dn-tile.is-lifted{opacity:.35;}',
    '.dn-ghost{position:fixed;z-index:90;pointer-events:none;direction:ltr;box-shadow:0 6px 16px rgba(0,0,0,.3);}.dn-ghost .h{width:2.6rem;height:2.6rem;}',
    '.dn-end.is-over{border-color:var(--c-green);background:var(--c-green-soft);box-shadow:0 0 0 4px var(--c-green);}.dn-end.is-no{border-color:var(--c-red);background:var(--c-red-soft);}',
    '.dn-hand .h{width:var(--h);height:var(--h);}',
    '.dn-hand .dn-tile.is-fit{border-color:var(--c-green);box-shadow:0 0 0 3px var(--c-green-soft);}',
    '.dn-hand .dn-tile.is-sel{box-shadow:0 0 0 4px var(--c-yellow);border-color:var(--c-yellow);transform:translateY(-4px);}',
    '.dn-hand .dn-tile.is-tip{box-shadow:0 0 0 4px var(--c-purple);border-color:var(--c-purple);}',
    '.dn-hand .dn-tile.is-gotten{background:var(--c-blue-soft);}',
    '.dn-hand .dn-tile:disabled{cursor:default;}',
    '.dn-label{margin:0;font-weight:800;font-size:.95rem;color:var(--ink-soft);}',
    '.dn-acts{flex-wrap:nowrap;gap:.3rem;width:100%;max-width:27rem;}.dn-acts .btn{flex:1 1 auto;min-width:0;padding-inline:.4rem;font-size:.95rem;white-space:nowrap;}',
    '.dn-acts .btn.is-tip{box-shadow:0 0 0 4px var(--c-purple);}'
  ].join('');

  BrainGames.register({
    id: 'dominoes',
    name: 'דומינו',
    skill: 'fun',
    isNew: true,
    maxLevel: 100,
    tagline: 'משחק הדומינו הקלאסי, מול המחשב',
    benefit: 'תכנון, זיכרון של מה ששוחק ומחשבה על היריב',
    noDrop: true, // a level reached is kept: a lost game (luck plays a part) never takes it down (user, 2026-12-23)
    instructions: [
      'לכל אחד 7 אבני דומינו (ברמות הגבוהות לכם יותר), והשאר בקופה. בתורכם מניחים אבן שאחד הצדדים שלה שווה למספר שבקצה של השורה (שמאל או ימין).',
      'גררו אבן שלכם אל הקצה שהיא מתאימה לו (◀ משמאל או ▶ מימין): היא מסתובבת לבד כך שהמספר המתאים פונה לשורה. אפשר גם רק ללחוץ עליה: אם היא מתאימה לשני הקצוות, לחצו אחר כך על הקצה הרצוי.',
      'אין אבן שמתאימה? לחצו "קח מהקופה" עד שתהיה. הקופה ריקה? לחצו "דלג".',
      'מי שמניח ראשון את כל האבנים שלו מנצח. אם אף אחד לא יכול להמשיך, מנצח מי שיש לו פחות נקודות ביד. יש "רמז". אין שעון.',
      'בכל כמה רמות המחשב משחק קצת יותר טוב. ניצחון מעלה רמה, והפסד לא מוריד: רמה שהגעתם אליה נשארת. עד רמה 30 האבנים שלכם שמתאימות מסומנות.'
    ],
    css: css,
    tutorial: {
      level: 1, free: true,
      // the computer laid 3|5; yours: 5|1, 6|6, 4|2; the computer's: 1|1, 3|3, 2|2; the pile starts with 1|4
      puzzle: { chain: [[3, 5]], hand: [[5, 1], [6, 6], [4, 2]], cpu: [[1, 1], [3, 3], [2, 2]], pile: [[1, 4]] },
      steps: [
        { say: 'בשורה יש אבן אחת: 3|5. בקצה השמאלי 3, בקצה הימני 5. מניחים אבן שאחד הצדדים שלה מתאים לאחד הקצוות.', show: '.dn-ends' },
        { say: 'לאבן 5|1 שלכם יש 5, כמו בקצה הימני. לחצו עליה.',
          tap: function (b) { return b.querySelector('.dn-hand .dn-tile[data-t="51"]'); },
          wait: function (b) { return b.__dn && b.__dn.turn === 'me' && b.__dn.chain.length >= 3; },
          why: 'האבן נכנסה בצד הימני, ועכשיו בקצה 1. המחשב הניח 3|3 בצד השמאלי. שוב תורכם.' },
        { say: 'הקצוות עכשיו 3 ו-1, ואין לכם אבן עם 3 או עם 1. לחצו "קח מהקופה".',
          tap: function (b) { return b.querySelector('.dn-draw'); },
          wait: function (b) { return b.__dn && b.__dn.hand.length >= 3; },
          why: 'לקחתם מהקופה את 1|4 (בכחול), והיא מתאימה ל-1 שבקצה הימני.' },
        { say: 'לחצו על 1|4 כדי להניח אותה.',
          tap: function (b) { return b.querySelector('.dn-hand .dn-tile[data-t="14"]'); },
          wait: function (b) { return b.__dn && b.__dn.chain.length >= 4; },
          why: 'יפה! ככה משחקים. עכשיו המשיכו לבד: מי שמניח ראשון את כל האבנים שלו מנצח.' }
      ]
    },
    _model: { spec: spec, fits: fits, lay: lay, moves: moves, rate: rate, cpuChoose: cpuChoose, fullSet: fullSet },
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var T = ctx.tutorial && ctx.tutorial.puzzle;
      if (T) sp.heavy = 1; // the guided round: the computer's moves are known
      var G = { chain: [], hand: [], cpu: [], pile: [], turn: 'me', over: false };
      root.__dn = G; // read by the guided round and the automated tests
      if (T) {
        G.chain = T.chain.map(function (t) { return t.slice(); }); G.hand = T.hand.map(function (t) { return t.slice(); });
        G.cpu = T.cpu.map(function (t) { return t.slice(); }); G.pile = T.pile.map(function (t) { return t.slice(); });
        var used = {}; [G.chain, G.hand, G.cpu, G.pile].forEach(function (l) { l.forEach(function (t) { used[t[0] * 10 + t[1]] = 1; used[t[1] * 10 + t[0]] = 1; }); });
        fullSet().forEach(function (t) { if (!used[t[0] * 10 + t[1]]) G.pile.push(t); }); // the rest of the pile, in order
      } else {
        var set = ctx.shuffle(fullSet());
        G.hand = set.slice(0, sp.mine); G.cpu = set.slice(sp.mine, sp.mine + sp.theirs); G.pile = set.slice(sp.mine + sp.theirs);
        if (Math.random() < sp.cpuFirst) G.turn = 'cpu';
      }
      var lacks = { me: {}, cpu: {} }; // numbers each side could not play on (the other one can block them)
      var hints = 0, sel = -1, tip = null, gotten = -1, lastLaid = -1, busy = false; // tip: { i, side, draw }
      ctx.setProgress(1, 1);

      var chainEl = el('div', { class: 'dn-chain', 'aria-label': 'השורה' });
      var endL = el('button', { class: 'dn-end', type: 'button', onclick: function () { toEnd('L'); } });
      var endR = el('button', { class: 'dn-end', type: 'button', onclick: function () { toEnd('R'); } });
      var mid = el('span', { class: 'dn-mid' });
      var ends = el('div', { class: 'dn-ends' }, [endL, mid, endR]);
      var info = el('div', { class: 'dn-info' });
      var handEl = el('div', { class: 'dn-hand', 'aria-label': 'האבנים שלכם' });
      var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
      var drawBtn = el('button', { class: 'btn btn-primary dn-draw', type: 'button', onclick: draw1 }, 'קח מהקופה');
      var acts = el('div', { class: 'g-actions dn-acts' }, [hintBtn, drawBtn]);
      root.classList.add('g-split');
      root.appendChild(el('div', { class: 'dn-wrap' }, [info, chainEl, ends]));
      root.appendChild(el('div', { class: 'g-side' }, [el('p', { class: 'dn-label' }, 'האבנים שלכם'), handEl, acts]));
      var handSize = 0;
      render();
      if (G.turn === 'cpu') { ctx.setStatus('המחשב מתחיל…'); busy = true; setTimeout(cpuTurn, 900); }
      else ctx.setStatus(G.chain.length ? say() : 'אתם מתחילים: לחצו על אבן כלשהי שלכם');

      function tileEl(t, vertical, extra) {
        return el('span', { class: 'dn-tile ' + (vertical ? 'is-v' : 'is-h') + (extra || ''), html: '<span class="h">' + halfSvg(t[0]) + '</span><span class="h">' + halfSvg(t[1]) + '</span>' });
      }
      function endNum(side) { return side === 'L' ? G.chain[0][0] : G.chain[G.chain.length - 1][1]; }
      function say() {
        if (!G.chain.length) return 'לחצו על אבן כלשהי שלכם';
        var ms = moves(G.chain, G.hand);
        if (ms.length) return 'תורכם: הקצוות ' + endNum('L') + ' ו-' + endNum('R') + '. גררו אבן שמתאימה לקצה שלה, או לחצו עליה';
        return G.pile.length ? 'אין לכם אבן עם ' + endNum('L') + ' או עם ' + endNum('R') + '. לחצו "קח מהקופה"' : 'אין לכם אבן שמתאימה, והקופה ריקה. לחצו "דלג"';
      }
      function render() {
        chainEl.innerHTML = '';
        G.chain.forEach(function (t, k) { chainEl.appendChild(tileEl(t, false, k === lastLaid ? ' is-new' : '')); });
        var myTurn = G.turn === 'me' && !G.over && !busy;
        var go = sel >= 0 ? fits(G.chain, G.hand[sel]) : [];
        [['L', endL], ['R', endR]].forEach(function (x) {
          var side = x[0], b = x[1];
          b.innerHTML = '';
          if (!G.chain.length) { b.hidden = true; return; }
          b.hidden = false;
          var n = endNum(side), half = el('span', { class: 'dn-tile is-h', html: '<span class="h">' + halfSvg(n) + '</span>' });
          var word = el('span', {}, side === 'L' ? '◀ ' + n : n + ' ▶');
          if (side === 'L') { b.appendChild(word); b.appendChild(half); } else { b.appendChild(half); b.appendChild(word); }
          b.className = 'dn-end' + (go.indexOf(side) !== -1 ? ' is-go' : '') + (tip && tip.side === side && !tip.draw ? ' is-why' : '');
          b.setAttribute('aria-label', (side === 'L' ? 'הקצה השמאלי: ' : 'הקצה הימני: ') + n);
          b.disabled = !(myTurn && go.indexOf(side) !== -1);
        });
        mid.textContent = G.chain.length ? G.chain.length + ' אבנים בשורה' : 'השורה ריקה';
        info.innerHTML = '';
        info.appendChild(el('span', {}, ['🤖 למחשב: ', el('b', {}, String(G.cpu.length)), ' אבנים']));
        info.appendChild(el('span', {}, ['בקופה: ', el('b', {}, String(G.pile.length))]));
        if (cpuTook && !G.over) info.appendChild(el('span', { class: 'dn-took' }, '🤖 לקח ' + (cpuTook === 1 ? 'אבן אחת' : cpuTook + ' אבנים') + ' מהקופה'));
        handEl.innerHTML = '';
        G.hand.forEach(function (t, i) {
          var ok = fits(G.chain, t).length > 0;
          var b = el('button', { class: 'dn-tile is-v' + (sp.show && myTurn && ok ? ' is-fit' : '') + (i === sel ? ' is-sel' : '') +
            (tip && tip.i === i ? ' is-tip' : '') + (i === gotten ? ' is-gotten' : ''), type: 'button', 'data-t': '' + t[0] + t[1],
            'aria-label': t[0] + ' ו-' + t[1], onclick: function () { if (eatClick) { eatClick = false; return; } pick(i); },
            onpointerdown: function (e) { press(e, i); },
            html: '<span class="h">' + halfSvg(t[0]) + '</span><span class="h">' + halfSvg(t[1]) + '</span>' });
          b.disabled = !myTurn;
          handEl.appendChild(b);
        });
        if (G.hand.length !== handSize) { handSize = G.hand.length; setTimeout(function () { ctx.fitSize(handEl, '--h', 'min(2.9rem, calc((100vw - 3rem) / 9))', 28); }, 0); }
        var none = myTurn && G.chain.length && !moves(G.chain, G.hand).length;
        drawBtn.textContent = none && !G.pile.length ? 'דלג' : 'קח מהקופה';
        drawBtn.disabled = !none;
        drawBtn.classList.toggle('is-tip', !!(tip && tip.draw));
        hintBtn.disabled = !myTurn;
        acts.hidden = G.over;
      }
      function pick(i) {
        if (G.turn !== 'me' || G.over || busy) return;
        var f = fits(G.chain, G.hand[i]);
        if (!f.length) {
          ctx.sound('bad'); sel = -1; render();
          ctx.setStatus('לאבן ' + nm(G.hand[i]) + ' אין ' + endNum('L') + ' וגם לא ' + endNum('R') + '. בחרו אבן אחרת');
          return;
        }
        if (f.length === 1) { place(i, f[0]); return; }
        sel = sel === i ? -1 : i; ctx.sound('tap'); render();
        ctx.setStatus(sel < 0 ? say() : 'האבן מתאימה לשני הקצוות. לחצו על הקצה הרצוי (בצהוב)');
      }
      /* a stone can also be dragged to an end (user): it follows the finger, turns by itself so that its matching number
         faces that end, the end turns green (fits) or red (does not), and letting go there lays it. A tap works as before. */
      var dragI = -1, dragFrom = null, ghost = null, overSide = null, eatClick = false;
      function press(e, i) {
        if (G.turn !== 'me' || G.over || busy || e.button > 0) return;
        dragI = i; dragFrom = { x: e.clientX, y: e.clientY }; overSide = null; eatClick = false;
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', release);
        document.addEventListener('pointercancel', cancelDrag);
      }
      function sideAt(x, y) {
        var t = document.elementFromPoint(x, y);
        if (!t || !t.closest) return null;
        if (!G.chain.length) return t.closest('.dn-wrap') ? 'R' : null; // the first stone: anywhere above the hand
        var e = t.closest('.dn-end');
        if (e === endL) return 'L';
        if (e === endR) return 'R';
        if (t.closest('.dn-chain') || t.closest('.dn-ends')) { // over the row: its nearer end
          var r = chainEl.getBoundingClientRect();
          return x < r.left + r.width / 2 ? 'L' : 'R';
        }
        return null;
      }
      function ghostTile(t, side) { // turned the way it would lie at that end (the row reads left to right)
        var n = side && G.chain.length ? endNum(side) : -1, a = t[0], b = t[1];
        if (side === 'L' && (a === n) && b !== n) { a = t[1]; b = t[0]; } // the matching number on the right, touching the row
        if (side === 'R' && (b === n) && a !== n) { a = t[1]; b = t[0]; } // the matching number on the left
        var g = tileEl([a, b], false, ' dn-ghost');
        return g;
      }
      function move(e) {
        if (dragI < 0) return;
        if (!ghost) {
          if (Math.abs(e.clientX - dragFrom.x) + Math.abs(e.clientY - dragFrom.y) < 10) return; // a tap, not a drag (yet)
          sel = -1; tip = null; render();
          handEl.children[dragI].classList.add('is-lifted');
        }
        var side = sideAt(e.clientX, e.clientY);
        if (!ghost || side !== overSide) {
          if (ghost) ghost.remove();
          ghost = ghostTile(G.hand[dragI], side); document.body.appendChild(ghost);
          overSide = side;
          var ok = side && fits(G.chain, G.hand[dragI]).indexOf(side) !== -1;
          [['L', endL], ['R', endR]].forEach(function (x) { x[1].classList.toggle('is-over', x[0] === side && ok); x[1].classList.toggle('is-no', x[0] === side && !ok); });
        }
        var r = ghost.getBoundingClientRect();
        ghost.style.left = (e.clientX - r.width / 2) + 'px'; ghost.style.top = (e.clientY - r.height - 12) + 'px'; // above the finger, so it is seen
        e.preventDefault();
      }
      function stopDrag() {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', release);
        document.removeEventListener('pointercancel', cancelDrag);
        if (ghost) { ghost.remove(); ghost = null; }
        endL.classList.remove('is-over', 'is-no'); endR.classList.remove('is-over', 'is-no');
      }
      function cancelDrag() { stopDrag(); dragI = -1; render(); }
      function release(e) {
        var i = dragI, dragged = !!ghost;
        var side = dragged ? sideAt(e.clientX, e.clientY) : null;
        stopDrag(); dragI = -1;
        if (!dragged) return; // a tap: the click does it
        eatClick = true; setTimeout(function () { eatClick = false; }, 0); // the click that ends the drag is not a tap
        if (G.turn !== 'me' || G.over || busy) { render(); return; }
        var f = fits(G.chain, G.hand[i]);
        if (side && f.indexOf(side) !== -1) { place(i, side); return; }
        ctx.sound('bad'); render();
        if (!side) { ctx.setStatus(G.chain.length ? 'גררו את האבן אל אחד הקצוות (◀ משמאל או ▶ מימין), או לחצו עליה' : 'גררו את האבן למעלה, אל השורה, או לחצו עליה'); return; }
        ctx.setStatus(!f.length ? 'לאבן ' + nm(G.hand[i]) + ' אין ' + endNum('L') + ' וגם לא ' + endNum('R') + '. בחרו אבן אחרת'
          : 'בקצה ' + (side === 'L' ? 'השמאלי' : 'הימני') + ' יש ' + endNum(side) + ', ובאבן ' + nm(G.hand[i]) + ' אין ' + endNum(side) + '. גררו אותה לקצה ' + (side === 'L' ? 'הימני' : 'השמאלי'));
      }
      function toEnd(side) { if (sel >= 0 && fits(G.chain, G.hand[sel]).indexOf(side) !== -1) place(sel, side); }
      function place(i, side) {
        var t = G.hand.splice(i, 1)[0];
        lay(G.chain, t, side);
        lastLaid = side === 'L' ? 0 : G.chain.length - 1;
        sel = -1; tip = null; gotten = -1;
        ctx.sound('tap');
        if (!G.hand.length) { render(); return end('me'); }
        G.turn = 'cpu'; busy = true; cpuTook = 0; render();
        ctx.setStatus('המחשב חושב…');
        setTimeout(cpuTurn, 900);
      }
      function draw1() {
        if (G.turn !== 'me' || G.over || busy || moves(G.chain, G.hand).length) return;
        tip = null;
        lacks.me = {}; lacks.me[endNum('L')] = 1; lacks.me[endNum('R')] = 1;
        if (!G.pile.length) { // pass
          ctx.sound('tap');
          if (!moves(G.chain, G.cpu).length) return end('stuck');
          G.turn = 'cpu'; busy = true; cpuTook = 0; render(); ctx.setStatus('דילגתם. המחשב משחק…'); setTimeout(cpuTurn, 900); return;
        }
        var t = G.pile.shift(); G.hand.push(t); gotten = G.hand.length - 1;
        ctx.sound('tap'); render();
        ctx.setStatus('לקחתם ' + nm(t) + ' (בכחול). ' + (fits(G.chain, t).length ? 'היא מתאימה! לחצו עליה' : G.pile.length ? 'היא לא מתאימה. קחו עוד אחת' : 'היא לא מתאימה, והקופה ריקה. לחצו "דלג"'));
      }
      /* the computer's turn. Dominoes taken from the pile are taken one at a time, slowly, with the counts going down
         and the line saying so (user: one does not notice the computer taking, it is too fast); the number taken stays
         as a tag above the line during the player's turn */
      var cpuTook = 0;
      function cpuTurn() {
        if (!ctx.isActive() || G.over) return;
        cpuTook = 0;
        takeStep(0);
      }
      function takeStep(took) {
        if (!ctx.isActive() || G.over) return;
        var m = cpuChoose(G.chain, G.cpu, sp, ctx, lacks.me);
        if (!m && G.pile.length) {
          if (G.chain.length && !took) { lacks.cpu = {}; lacks.cpu[endNum('L')] = 1; lacks.cpu[endNum('R')] = 1; }
          G.cpu.push(G.pile.shift()); took++; cpuTook = took;
          render(); ctx.setStatus('🤖 אין למחשב אבן שמתאימה, אז הוא לוקח מהקופה… ' + took);
          setTimeout(function () { takeStep(took); }, 750);
          return;
        }
        cpuPlay(m, took);
      }
      function cpuPlay(m, took) {
        var tookTxt = took ? 'המחשב לקח ' + (took === 1 ? 'אבן אחת' : took + ' אבנים') + ' מהקופה' : '';
        busy = false;
        if (!m) {
          if (G.chain.length) { if (!took) lacks.cpu = {}; lacks.cpu[endNum('L')] = 1; lacks.cpu[endNum('R')] = 1; }
          G.turn = 'me'; lastLaid = -1;
          if (!moves(G.chain, G.hand).length && !G.pile.length) return end('stuck');
          render(); ctx.setStatus((tookTxt ? tookTxt + ', ו' : 'המחשב ') + 'דילג: אין לו אבן שמתאימה. ' + say());
          return;
        }
        var t = G.cpu.splice(m.i, 1)[0];
        lay(G.chain, t, m.side);
        lastLaid = m.side === 'L' ? 0 : G.chain.length - 1;
        if (!G.cpu.length) { render(); return end('cpu'); }
        G.turn = 'me'; render();
        ctx.setStatus((tookTxt ? tookTxt + ', ו' : 'המחשב ') + 'הניח ' + nm(t) + ' (בצהוב). ' + say());
      }
      function end(who) {
        G.over = true; busy = false; sel = -1; tip = null; render();
        var mine = sum(G.hand), its = sum(G.cpu);
        var won = who === 'me' || (who === 'stuck' && mine < its), tie = who === 'stuck' && mine === its;
        var msg = who === 'me' ? 'הנחתם את כל האבנים. ניצחתם!' : who === 'cpu' ? 'המחשב הניח את כל האבנים שלו. הפעם הוא ניצח'
          : 'אף אחד לא יכול להמשיך. לכם ' + mine + ' נקודות ביד, למחשב ' + its + '. ' + (won ? 'לכם פחות: ניצחתם!' : tie ? 'תיקו!' : 'למחשב פחות: הפעם הוא ניצח');
        ctx.setStatus(msg);
        var result = { correct: won ? 1 : 0, total: 1, note: won ? 'ניצחתם את המחשב' : tie ? 'תיקו' : 'המחשב ניצח הפעם' };
        if (won) { ctx.sound('good'); return ctx.feedback(true, 'ניצחתם!').then(function () { return ctx.next('לסיכום'); }).then(function () { ctx.finish(result); }); } // the board stays until the player taps (user: too fast to the next game)
        return ctx.feedback(false, tie ? 'תיקו' : 'הפעם המחשב ניצח').then(function () { return ctx.next('לסיכום'); }).then(function () { ctx.finish(result); });
      }

      /* a hint: nothing fits → the pile (or pass); else the best domino and its end, and why: block a number the
         computer could not play on, get rid of a double, keep a number you hold more of, or get rid of points */
      function hint() {
        if (G.turn !== 'me' || G.over || busy) return;
        hints++;
        var ms = moves(G.chain, G.hand);
        if (!ms.length) {
          tip = { draw: true }; sel = -1; render();
          ctx.setStatus('רמז: אין לכם אבן עם ' + endNum('L') + ' או עם ' + endNum('R') + '. ' + (G.pile.length ? 'לחצו "קח מהקופה" (מסומן)' : 'הקופה ריקה: לחצו "דלג" (מסומן)'));
          return;
        }
        var best = null, br = null;
        ms.forEach(function (m) { var r = rate(G.chain, G.hand, m, lacks.cpu); if (!br || r.score > br.score) { br = r; best = m; } });
        var t = G.hand[best.i], name = nm(t);
        function heaviest(t, ms) { return ms.every(function (m) { return pips(G.hand[m.i]) <= pips(t); }); }
        var both = fits(G.chain, t).length > 1;
        sel = -1;
        tip = { i: best.i, side: G.chain.length ? best.side : null };
        render();
        var where = !G.chain.length ? '' : ' בקצה ה' + (best.side === 'L' ? 'שמאלי' : 'ימני') + ' (כחול)';
        var why = ms.length === 1 ? 'רק היא מתאימה.'
          : br.why === 'block' ? 'אחריה בקצה יהיה ' + br.n + ', וקודם המחשב לא הצליח לשחק על ' + br.n + '. אולי שוב לא יהיה לו.'
          : br.why === 'double' ? 'זו כפולה, וקשה למצוא לה מקום. כדאי להיפטר ממנה כשאפשר.'
          : br.why === 'keep' ? 'אחריה בקצה יהיה ' + br.n + ', ויש לכם עוד ' + (br.keep === 1 ? 'אבן אחת' : br.keep + ' אבנים') + ' עם ' + br.n + ': יהיה לכם מה לשים.'
          : heaviest(t, ms) ? 'יש בה הכי הרבה נקודות מבין האבנים שמתאימות. אם המשחק ייתקע, הנקודות שנשארו ביד נספרות נגדכם.'
          : 'אחריה בקצה יהיה ' + br.n + '. לאבנים האחרות שמתאימות אין יתרון עליה.';
        ctx.setStatus('רמז: הניחו את ' + name + ' (מסומנת)' + where + '. ' + why + (both ? ' לחצו עליה ואז על הקצה.' : ''));
      }

      return function cleanup() { root.classList.remove('g-split'); };
    }
  });
})();
