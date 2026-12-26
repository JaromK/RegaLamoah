/* The interactive book: a button on the home page opens a story in which the reader decides how it goes on (user,
   2026-12-26). This file is the book itself: pages, the map, lives, riddles with a page number, reading aloud, and
   keeping the reader's place. The story is js/book/story.js and its pictures js/book/art.js; both load when it opens.
   Kept under its own storage key: { page, items, flags, seen, lives, jun, ends, read }.
     jun = the last page where the reader chose, as it was then (after a death the reader may go back to it). */
(function () {
  'use strict';
  var BG = window.BrainGames, U = BG.util;
  var KEY = 'rega-lamoach-book', LIVES = 3, MAX_LIVES = 4;

  var css = [
    '.on-book .topbar,.on-book .footer{display:none;}',
    '.on-book{background:#1c1838;}',
    '.on-book .app{max-width:none;padding:0;gap:0;}',
    '.bk{--paper:#fbf1da;--pink:#3a2618;--pline:#d9c08c;height:100vh;height:100svh;min-height:30rem;display:flex;flex-direction:column;color:var(--pink);background:radial-gradient(circle at 50% 0,#3b3470,#1c1838 70%);}',
    '.bk-bar{display:flex;align-items:center;gap:.4rem;padding:.35rem .6rem;color:#fff;flex:none;}',
    '.bk-title{flex:1;min-width:0;font-family:var(--font-display);font-weight:800;font-size:1.05rem;line-height:1.15;}.bk-title small{display:block;font-size:.8rem;font-weight:600;color:#d8cff5;}',
    '.bk-lives{font-size:1.05rem;letter-spacing:.05em;white-space:nowrap;}.bk-lives .is-off{filter:grayscale(1) brightness(.7);opacity:.6;}.bk-lives.is-hit{animation:bk-hit .7s;}',
    '.bk-tool{min-height:2.7rem;min-width:2.7rem;border-radius:12px;border:2px solid #ffffff40;background:#ffffff1c;color:#fff;font-weight:800;font-size:.95rem;cursor:pointer;padding:.1rem .55rem;display:inline-flex;align-items:center;gap:.3rem;}',
    '.bk-tool[aria-pressed="true"]{background:#f2c34e;color:#2b1a08;border-color:#f2c34e;}.bk-tool:hover{border-color:#fff;}',
    '.bk-spread{flex:1;min-height:0;display:flex;flex-direction:column;background:var(--paper);animation:bk-turn .35s ease-out;overflow:auto;}',
    '.bk-pic{position:relative;flex:1 1 9rem;min-height:6.6rem;margin:0;overflow:hidden;background:#1c1838;}',
    '.bk-pic svg{position:absolute;inset:0;width:100%;height:100%;display:block;}',
    '.bk-pic.is-frozen svg{filter:saturate(.25) brightness(.85) hue-rotate(170deg);}.bk-pic.is-frozen::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 90px 30px #dff1ff;opacity:.75;}',
    '.bk-where{position:absolute;top:.5rem;inset-inline-start:.5rem;background:#1c1838d9;color:#fff;border-radius:999px;padding:.12rem .7rem;font-weight:700;font-size:.92rem;}',
    '.bk-bag{position:absolute;bottom:.4rem;inset-inline-start:.5rem;display:flex;gap:.25rem;}.bk-bag span{background:#fbf1dae6;border-radius:10px;padding:0 .35rem;font-size:1.25rem;line-height:1.7;}',
    '.bk-text{flex:0 0 auto;padding:.55rem .85rem .7rem;display:flex;flex-direction:column;gap:.5rem;border-top:4px solid var(--pline);}',
    '.bk-text p{margin:0;font-size:1.1rem;line-height:1.38;font-weight:600;text-wrap:pretty;}',
    '.bk-text .bk-ask{font-weight:800;background:#f3e0b4;border-radius:10px;padding:.35rem .6rem;}',
    '.bk-text .bk-new{font-weight:800;color:#7a3a10;background:#f8dfa6;border-radius:10px;padding:.2rem .6rem;font-size:1.02rem;}',
    '.bk-num{text-align:center;font-weight:800;font-size:.9rem;color:#7d6038;display:none;}',
    '.bk-choices{display:flex;flex-direction:column;gap:.4rem;}',
    '.bk-choice{min-height:2.9rem;border-radius:14px;border:2px solid #b98a45;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:1.06rem;line-height:1.2;padding:.35rem .8rem;text-align:start;cursor:pointer;display:flex;align-items:center;gap:.5rem;}',
    '.bk-choice::before{content:"◀";color:#c2410c;font-size:.8rem;flex:none;}.bk-choice:hover{background:#ffeec4;border-color:#c2410c;}.bk-choice small{font-weight:700;font-size:.86rem;color:#7d6038;display:block;}',
    '.bk-choice.is-game{background:#c2410c;border-color:#c2410c;color:#fff;}.bk-choice.is-game::before{content:"🎲";font-size:1.15rem;}.bk-choice.is-game:hover{background:#9a3412;}.bk-choice.is-game small{color:#ffe3d3;}',
    '.bk-choice:disabled{opacity:.62;cursor:default;background:#efe2c4;border-style:dashed;color:var(--pink);}.bk-choice:disabled::before{content:"🔒";}',
    '.bk-learn{align-self:center;background:none;border:0;color:#7a3a10;font:inherit;font-weight:800;font-size:1rem;text-decoration:underline;cursor:pointer;min-height:2.2rem;}',
    '.bk-dial{display:grid;grid-template-columns:repeat(6,1fr);gap:.3rem;direction:ltr;}',
    '.bk-dial button{min-height:2.6rem;border-radius:10px;border:2px solid #b98a45;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:1.25rem;line-height:1;cursor:pointer;padding:0;}',
    '.bk-dial button:hover{background:#ffeec4;}.bk-turnto{display:flex;gap:.4rem;align-items:stretch;}',
    '.bk-turnto output{flex:1;display:flex;align-items:center;justify-content:center;gap:.4rem;border:2px dashed #b98a45;border-radius:12px;font-weight:800;font-size:1.1rem;min-height:2.7rem;}.bk-turnto output b{font-size:1.5rem;min-width:2.6rem;text-align:center;}',
    '.bk-turnto .bk-go{border:0;border-radius:12px;background:#c2410c;color:#fff;font:inherit;font-weight:800;padding:0 1rem;cursor:pointer;}.bk-turnto .bk-go:disabled{opacity:.5;}.bk-turnto .bk-hint{border:2px solid #8a2fd0;border-radius:12px;background:#f1e4fb;color:#5b1c91;font:inherit;font-weight:800;padding:0 .8rem;cursor:pointer;}',
    '.bk-text .bk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}',
    '.bk-end{text-align:center;font-family:var(--font-display);font-weight:900;font-size:1.25rem;color:#7a3a10;}',
    // the map
    '.bk-map{flex:1;min-height:0;background:var(--paper);display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:.5rem;animation:bk-turn .35s ease-out;overflow:auto;}',
    '.bk-map>p{margin:0;font-weight:700;text-align:center;font-size:1.08rem;line-height:1.3;}',
    '.bk-mapbox{position:relative;aspect-ratio:600/560;width:min(100%,calc((100svh - 11.5rem)*600/560));flex:none;}.bk-mapbox svg{width:100%;height:100%;display:block;border-radius:10px;}',
    '.bk-place{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;border:3px solid #c2410c;border-radius:14px;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:.92rem;line-height:1.12;padding:.2rem .45rem;min-width:4.4rem;min-height:3.2rem;cursor:pointer;box-shadow:0 3px 8px #0004;white-space:nowrap;}',
    '.bk-place i{font-style:normal;font-size:1.3rem;line-height:1.15;}.bk-place small{font-size:.76rem;font-weight:700;color:#7d6038;}.bk-place:hover:not(:disabled){background:#ffeec4;}',
    '.bk-place:disabled{border-color:#a08a62;background:#efe2c4;cursor:default;box-shadow:none;opacity:.94;}.bk-place.is-here{outline:4px solid #1a5fd6;outline-offset:2px;}',
    '@media (min-width:860px){',
    '.bk{padding-bottom:1.4rem;}.bk-bar{width:min(100%,80rem);margin-inline:auto;padding:.6rem 1.2rem;}.bk-title{font-size:1.4rem;}.bk-title small{font-size:1rem;}.bk-lives{font-size:1.4rem;}',
    '.bk-spread{flex-direction:row;width:min(calc(100% - 2.4rem),78rem);margin-inline:auto;max-height:46rem;border-radius:14px;box-shadow:0 0 0 7px #7a4a22,0 14px 0 -2px #e6d3a4,0 0 0 9px #55310f,0 26px 50px #0009;overflow:hidden;}',
    '.bk-pic{flex:1 1 50%;min-height:0;}.bk-pic::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(to left,transparent 90%,#0006);pointer-events:none;}',
    '.bk-text{flex:1 1 50%;border:0;padding:1.6rem 2rem 1rem;gap:.9rem;overflow:auto;background:linear-gradient(to left,#0000002e,transparent 7%),var(--paper);}',
    '.bk-text p{font-size:1.32rem;line-height:1.55;}.bk-choices{margin-top:auto;gap:.6rem;}.bk-choice{font-size:1.2rem;min-height:3.4rem;}.bk-num{display:block;font-size:1.05rem;}.bk-pagein{display:none;}',
    '.bk-dial button{min-height:3rem;}.bk-map{width:min(calc(100% - 2.4rem),78rem);margin-inline:auto;border-radius:14px;}.bk-mapbox{width:min(100%,calc((100svh - 13.5rem)*600/560));}.bk-place{font-size:1.05rem;}.bk-place small{font-size:.9rem;}',
    '}',
    '@media (max-width:480px){.bk-place{font-size:.8rem;min-width:3.9rem;padding:.12rem .3rem;}.bk-tool .bk-word,.bk-title small{display:none;}.bk-title{font-size:.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.bk-pic{min-height:5rem;}.bk-bar{gap:.3rem;padding:.3rem .5rem;}.bk-tool{padding:.1rem .35rem;min-width:2.45rem;justify-content:center;}.bk-lives{font-size:.95rem;letter-spacing:0;}}',
    // life in the pictures
    '.bk-tw{animation:bk-tw 4s ease-in-out infinite;}.bk-flick{animation:bk-flick 3.2s ease-in-out infinite;}.bk-wave{animation:bk-wave 5s ease-in-out infinite;}.bk-bob{animation:bk-bob 5s ease-in-out infinite;}.bk-drift{animation:bk-drift 26s ease-in-out infinite alternate;}',
    '.bk-spin{animation:bk-spin 9s linear infinite;}.bk-tail{animation:bk-tail 3.6s ease-in-out infinite;transform-origin:42px -10px;}.bk-swing{animation:bk-swing 4s ease-in-out infinite;}',
    '@keyframes bk-tw{50%{opacity:.25}}@keyframes bk-flick{0%,100%{filter:brightness(1)}40%{filter:brightness(.86)}60%{filter:brightness(1.08)}}@keyframes bk-wave{50%{transform:translateX(12px)}}@keyframes bk-bob{50%{translate:0 5px}}@keyframes bk-drift{to{transform:translateX(34px)}}',
    '@keyframes bk-spin{to{transform:rotate(360deg)}}@keyframes bk-tail{50%{transform:rotate(9deg)}}@keyframes bk-swing{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes bk-turn{from{opacity:0;transform:translateX(-22px)}}@keyframes bk-hit{25%{transform:scale(1.35)}60%{transform:scale(.9)}}',
    '@media (prefers-reduced-motion:reduce){.bk *,.bk{animation:none !important;}}',
    '.bk-btn{border-color:#c2410c;margin-top:.9rem;}.bk-btn .choose-icon{background:var(--accent-soft);}'
  ].join('');

  function fresh(ends, read) { return { page: 0, items: [], flags: {}, seen: {}, lives: LIVES, jun: null, ends: ends || {}, read: !!read }; }
  function load() {
    try {
      var d = JSON.parse(window.localStorage.getItem(KEY) || 'null');
      if (d && Array.isArray(d.items) && d.flags && d.seen) return Object.assign(fresh(), d);
    } catch (e) { /* start afresh */ }
    return fresh();
  }

  /* api, from app.js: el, screen(depth, back), home(), loading(text), startGame(game, how, learn) */
  function create(api) {
    var el = api.el, s = load(), story = null, art = null, wanted = false, onKey = null;
    document.head.appendChild(el('style', { text: css }));
    function save() { try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }

    function homeButton() {
      stopReading();
      return el('button', { class: 'btn choose-btn bk-btn', type: 'button', onclick: open }, [
        el('span', { class: 'choose-icon', 'aria-hidden': 'true' }, '📖'),
        el('span', { class: 'hero-go-text' }, [el('span', { class: 'hero-go-main' }, 'השעון של יפו: ספר שבו אתם מחליטים'),
          el('span', { class: 'hero-go-sub' }, s.page ? 'ממשיכים מעמוד ' + s.page : 'סיפור עם בחירות, חידות ומשחקים')])]);
    }

    function open() {
      story = BG.BookStory; art = BG.BookArt;
      if (story && art) { if (s.page && story.PAGES[s.page]) show(s.page); else cover(); return; }
      api.screen(1, leave); api.loading('רגע, הספר נפתח…');
      if (wanted) return;
      wanted = true;
      var left = 2, failed = false;
      ['story', 'art'].forEach(function (f) {
        var tag = document.createElement('script');
        tag.src = 'js/book/' + f + '.js';
        tag.onload = tag.onerror = function (e) {
          if (e.type === 'error') failed = true;
          if (--left) return;
          wanted = false;
          if (!document.body.classList.contains('on-book')) return; // the reader went elsewhere meanwhile
          if (failed) { api.home(); return; }
          open();
        };
        document.body.appendChild(tag);
      });
    }
    function leave() { stopReading(); api.home(); }

    /* ---------- reading aloud: the page, then its choices ---------- */
    function stopReading() { U.stopSpeaking(); if (onKey) { document.removeEventListener('keydown', onKey); onKey = null; } }
    function plain(t) { return String(t).replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]/gu, '').replace(/["…]/g, ' ').replace(/\s+/g, ' ').trim(); }
    function read(parts) { if (s.read) U.speak(parts.map(plain).filter(Boolean).join('. ')); }
    var readNow = null, inPage = false; // readNow reads the screen on show; inPage: it is a page of the story

    function placeOf(n) { return story.PLACES.filter(function (p) { return (n >= p.from && n <= p.to) || (p.more && n >= p.more[0] && n <= p.more[1]); })[0]; }
    function has(x) { return s.items.indexOf(x) !== -1; }
    // the page on show lets the reader travel (it has the choice "to the map"): the map button does the same
    function mapChoice() { return inPage && s.page && (story.PAGES[s.page].c || []).some(function (c) { return c.to === 'map' && (!c.if || c.if(s)); }); }
    function bar(mapOpen) {
      var hearts = [], i;
      for (i = 0; i < Math.max(LIVES, s.lives); i++) hearts.push(el('span', { class: i < s.lives ? '' : 'is-off', 'aria-hidden': 'true' }, '❤️'));
      var sound = U.canSpeak() ? el('button', { class: 'bk-tool', type: 'button', 'aria-pressed': String(!!s.read), 'aria-label': 'הקראה בקול', onclick: function () {
        s.read = !s.read; save();
        if (inPage) show(s.page); else { this.setAttribute('aria-pressed', String(s.read)); if (s.read && readNow) readNow(); else U.stopSpeaking(); }
      } }, ['🔊', el('span', { class: 'bk-word' }, 'הקראה')]) : null;
      return el('header', { class: 'bk-bar' }, [
        el('div', { class: 'bk-title' }, [story.title, el('small', null, story.chapter)]),
        el('span', { class: 'bk-lives', role: 'img', 'aria-label': 'לבבות: ' + s.lives }, hearts), sound,
        has('map') && !mapOpen ? el('button', { class: 'bk-tool', type: 'button', 'aria-label': 'המפה', onclick: function () { if (mapChoice()) choose({ to: 'map' }); else showMap(false); } }, ['🗺️', el('span', { class: 'bk-word' }, 'מפה')]) : null,
        el('button', { class: 'bk-tool', type: 'button', onclick: leave }, 'יציאה')]);
    }
    function screen(kids, back, page) {
      stopReading(); inPage = !!page;
      var root = api.screen(1, back || leave);
      root.appendChild(el('section', { class: 'bk' }, kids));
    }

    // the opening page: what kind of book this is
    function cover() {
      var lines = ['בספר הזה אתם מחליטים מה קורה. בוחרים לאן ללכת, פותרים חידות, ומשחקים מול הדמויות.',
        'יש לכם ' + LIVES + ' לבבות. טעיתם בדרך? מאבדים לב, ואפשר לחזור לצומת הקודם. המקום שלכם בספר נשמר.'];
      if (U.canSpeak()) lines.push('הכפתור 🔊 למעלה מקריא את הספר בקול.');
      screen([bar(), el('div', { class: 'bk-spread bk-cover' }, [el('figure', { class: 'bk-pic', html: art.scene('square') }),
        el('article', { class: 'bk-text' }, [el('p', { class: 'bk-end' }, story.title + ' · ' + story.chapter)].concat(lines.map(function (t) { return el('p', null, t); }),
          el('div', { class: 'bk-choices' }, el('button', { class: 'bk-choice', type: 'button', onclick: function () { show(story.start); } }, 'מתחילים לקרוא'))))])]);
      listenKeys();
      readNow = function () { read([story.title, story.chapter].concat(lines, 'אפשרות 1: מתחילים לקרוא. במקלדת: מקש 1 בוחר באפשרות הראשונה, 2 בשנייה, ו-0 קורא שוב')); };
      readNow();
    }

    /* ---------- moving on ---------- */
    function snap() { return JSON.parse(JSON.stringify({ page: s.page, items: s.items, flags: s.flags, seen: s.seen })); }
    function choose(c) {
      s.jun = snap(); // a decision was made here
      if (c.cost) s.lives -= c.cost;
      save();
      if (c.to === 'map') showMap(true); else show(c.to);
    }
    function backToJunction() { var j = s.jun; if (!j) { restart(); return; } s.page = j.page; s.items = j.items; s.flags = j.flags; s.seen = j.seen; s.jun = null; save(); show(s.page); }
    function restart() { s = fresh(s.ends, s.read); save(); show(story.start); }

    function show(n) {
      var P = story.PAGES[n], first = !s.seen[n] || s.page !== n, got = null, died = false;
      if (s.page !== n || !s.seen[n]) { // reached now (not reopened)
        if (P.gain && !has(P.gain)) { s.items.push(P.gain); got = story.ITEMS[P.gain]; }
        if (P.flag && !s.flags[P.flag]) { s.flags[P.flag] = true; if (P.life) s.lives = Math.min(MAX_LIVES, s.lives + P.life); }
        if (P.dead) { s.lives--; died = true; }
        if (P.end) s.ends[P.end.id] = true;
      }
      var text = typeof P.t === 'function' ? P.t(s) : P.t; // before `seen`: a page may speak of an earlier visit
      s.page = n; s.seen[n] = true; save();
      if (died) U.playSound('bad'); else if (got || P.end) U.playSound('good');

      var place = placeOf(n), box = el('div', { class: 'bk-choices' }), say = text.slice(), count = 0;
      var kids = text.map(function (t) { return el('p', null, t); });
      if (got) { kids.push(el('p', { class: 'bk-new' }, 'קיבלתם: ' + got.icon + ' ' + got.name)); say.push('קיבלתם: ' + got.name); }
      function add(t, sub, fn, cls, off) {
        var b = el('button', { class: 'bk-choice' + (cls || ''), type: 'button', disabled: !!off, onclick: fn }, el('span', null, [t, sub ? el('small', null, sub) : null]));
        box.appendChild(b); if (!off) say.push('אפשרות ' + (++count) + ': ' + t); return b;
      }

      if (P.dead) {
        var none = s.lives <= 0;
        kids.push(el('p', { class: 'bk-new' }, none ? 'נגמרו הלבבות. הפרק מתחיל מחדש, עם ' + LIVES + ' לבבות.' : s.lives === 1 ? 'איבדתם לב. נשאר לכם לב אחד.' : 'איבדתם לב. נשארו לכם ' + s.lives + '.'));
        say.push(kids[kids.length - 1].textContent);
        if (!none) add('חוזרים לצומת הקודם', 'לרגע שלפני ההחלטה', backToJunction);
        add('מתחילים את הפרק מחדש', null, restart);
      } else if (P.end) {
        var found = Object.keys(s.ends).length;
        kids.unshift(el('p', { class: 'bk-end' }, P.end.icon + ' סוף: ' + P.end.name));
        kids.push(el('p', { class: 'bk-new' }, found >= story.ends ? 'מצאתם את כל ' + story.ends + ' הסופים של הפרק! פרק ב\' עוד ייכתב.' : 'מצאתם ' + found + ' מתוך ' + story.ends + ' סופים. פרק ב\' עוד ייכתב.'));
        say.unshift('סוף: ' + P.end.name); say.push(kids[kids.length - 1].textContent);
        if (s.jun) add('חוזרים לצומת הקודם', 'אולי יש סוף אחר', backToJunction);
        add('קוראים שוב מההתחלה', null, restart);
        add('לדף הבית', null, leave);
      } else {
        if (P.riddle) riddle(P.riddle, kids, say);
        if (P.game) {
          var G = P.game, poor = G.cost && s.lives <= G.cost, game = BG.getGame(G.id);
          add(G.t, poor ? G.lock : null, function () { play(G, n, false); }, ' is-game', poor);
          if (!poor && s.read) add('חידון בקול, במקום המשחק', null, function () { quiz(G, n); });
          if (!poor && game) box.appendChild(el('button', { class: 'bk-learn', type: 'button', onclick: function () { play(G, n, true); } }, 'לא מכירים ' + game.name + '? לימוד קצר'));
        }
        (P.c || []).forEach(function (c) {
          if (c.if && !c.if(s)) return;
          var locked = c.need && !has(c.need);
          add(c.t, locked ? c.lock : null, function () { choose(c); }, '', locked);
        });
      }
      var bag = s.items.filter(function (i) { return i !== 'map'; }); // the map has its own button above
      var pic = el('figure', { class: 'bk-pic' + (P.dead ? ' is-frozen' : ''), html: art.scene(P.pic) }, [
        el('span', { class: 'bk-where' }, (place ? place.icon + ' ' + place.name + ' · ' : '') + 'עמוד ' + n),
        bag.length ? el('span', { class: 'bk-bag', role: 'img', 'aria-label': 'בתיק: ' + bag.map(function (i) { return story.ITEMS[i].name; }).join(', ') }, bag.map(function (i) { return el('span', { title: story.ITEMS[i].name }, story.ITEMS[i].icon); })) : null]);
      screen([bar(), el('div', { class: 'bk-spread' }, [pic, el('article', { class: 'bk-text', tabindex: '-1' }, kids.concat(box.children.length ? box : null, el('div', { class: 'bk-num' }, 'עמוד ' + n)))])], null, true);
      if (died) document.querySelector('.bk-lives').classList.add('is-hit');
      if (P.riddle) listenDigits(); else listenKeys();
      readNow = function () { read(['עמוד ' + n].concat(say)); };
      if (first) { try { document.querySelector('.bk-text').focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      readNow();
    }

    // the number keys press the choices, by their order; 0 reads the page again
    function listenKeys() {
      onKey = function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey || !/^\d$/.test(e.key)) return;
        if (e.key === '0') { if (readNow) readNow(); return; }
        var b = [].filter.call(document.querySelectorAll('.bk-choices .bk-choice'), function (x) { return !x.disabled; })[Number(e.key) - 1];
        if (b) { e.preventDefault(); b.click(); }
      };
      document.addEventListener('keydown', onKey);
    }

    /* ---------- a riddle: its answer is the page to turn to ---------- */
    var press = null; // the number pad on show: press(digit | 'del' | 'go')
    function listenDigits() {
      onKey = function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey || !press) return;
        if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter' && !/^BUTTON$/.test((document.activeElement || {}).tagName || '')) press('go'); else return;
        e.preventDefault();
      };
      document.addEventListener('keydown', onKey);
    }
    function riddle(R, kids, say) {
      var num = '', tries = 0, hint = 0;
      var out = el('b', null, ''), goBtn = el('button', { class: 'bk-go', type: 'button', disabled: true, onclick: function () { press('go'); } }, 'עוברים');
      var line = el('p', { class: 'bk-new', role: 'status', hidden: true });
      var hintBtn = el('button', { class: 'bk-hint', type: 'button', onclick: function () {
        if (hint < R.hints.length) { tell('רמז: ' + R.hints[hint++]); if (hint === R.hints.length) hintBtn.textContent = 'פתרון'; }
        else { num = String(R.answer); draw(); tell('התשובה היא ' + R.answer + '. לחצו "עוברים".'); }
      } }, 'רמז');
      function tell(t) { line.hidden = false; line.textContent = t; read([t]); }
      function draw() { out.textContent = num || '__'; goBtn.disabled = !num; }
      press = function (k) {
        if (k === 'del') num = num.slice(0, -1);
        else if (k === 'go') {
          if (!num) return;
          if (Number(num) === R.answer) { U.playSound('good'); choose({ to: R.answer }); return; }
          tries++; U.playSound('bad'); num = '';
          tell(tries === 1 ? 'בעמוד הזה אין לכם מה לחפש. נסו שוב, אין מה להפסיד.' : 'גם לא שם. אולי רמז?');
        } else if (num.length < 2) { num += k; read([k]); }
        draw();
      };
      var keys = ['1', '2', '3', '4', '5', 'del', '6', '7', '8', '9', '0', ''].map(function (k) {
        return k === '' ? null : el('button', { type: 'button', 'aria-label': k === 'del' ? 'מחיקה' : k, style: k === 'del' ? { gridRow: '1 / span 2', gridColumn: '6' } : null, onclick: function () { press(k); } }, k === 'del' ? '⌫' : k);
      });
      kids.push(el('p', { class: 'bk-ask' }, R.ask), line,
        el('div', { class: 'bk-turnto' }, [el('output', null, ['לעמוד', out]), goBtn, hintBtn]), el('div', { class: 'bk-dial' }, keys));
      say.push(R.ask); if (R.seen) { say.push('בתמונה: ' + R.seen); kids.push(el('p', { class: 'bk-sr' }, 'בתמונה: ' + R.seen)); } // for a screen reader say.push('התשובה היא מספר העמוד. מקישים אותו, ואז לוחצים עוברים');
      draw();
    }

    /* ---------- a game against one of the characters ---------- */
    function play(G, page, learn) {
      var game = BG.getGame(G.id), R = story.RIVALS[G.rival];
      stopReading();
      api.screen(1, function () { show(page); }); api.loading('רגע, ' + R.name + (R.f ? ' מכינה' : ' מכין') + ' את המשחק…');
      var here = document.querySelector('.loading');
      BG.whenLoaded(G.id, function () {
        if (!here || !here.isConnected) return;
        s.jun = snap(); save();
        api.startGame(BG.getGame(G.id) || game, {
          level: typeof G.level === 'function' ? G.level(s) : G.level, rival: R,
          words: function (t) { return words(t, R); },
          onLeave: function () { show(page); },
          onEnd: function (won) { ended(G, won); }
        }, learn);
        rename(document.querySelector('.play'), R);
      });
    }
    // the game's own labels ("המחסן של המחשב") get the character's name too, also after the game draws again
    function rename(play, R) {
      if (!play || !window.MutationObserver) return;
      function fix(n) {
        if (n.nodeType === 3) { var t = n.nodeValue; if (/מחשב|🤖/.test(t)) { var w = words(t, R); if (w !== t) n.nodeValue = w; } }
        else [].forEach.call(n.childNodes || [], fix);
      }
      fix(play);
      new MutationObserver(function (list) { list.forEach(function (m) { if (m.type === 'characterData') fix(m.target); else [].forEach.call(m.addedNodes, fix); }); }).observe(play, { childList: true, characterData: true, subtree: true });
    }
    function ended(G, won) { if (G.cost) s.lives -= G.cost; save(); show(won ? G.win : G.lose); }

    /* a board cannot be played by ear: when the pages are read aloud, the character also offers a spoken quiz instead of
       the game: three questions, two right answers win (user: how will it read the games?) */
    function quiz(G, page) {
      var R = story.RIVALS[G.rival], qs = U.shuffle(R.quiz.slice()).slice(0, 3), at = 0, right = 0;
      s.jun = snap(); save();
      function ask(before) {
        var Q = qs[at], opts = U.shuffle(Q.o.slice()), box = el('div', { class: 'bk-choices' });
        var say = [before, 'שאלה ' + (at + 1) + ' מתוך 3', Q.q];
        opts.forEach(function (o, i) {
          say.push('אפשרות ' + (i + 1) + ': ' + o);
          box.appendChild(el('button', { class: 'bk-choice', type: 'button', onclick: function () {
            var ok = o === Q.o[0]; if (ok) right++;
            U.playSound(ok ? 'good' : 'bad'); at++;
            var told = ok ? 'נכון!' : 'לא. התשובה: ' + Q.o[0] + '.';
            if (at < 3) ask(told); else done(told);
          } }, el('span', null, o)));
        });
        draw([before ? el('p', { class: 'bk-new', role: 'status' }, before) : null, el('p', { class: 'bk-ask' }, 'שאלה ' + (at + 1) + ' מתוך 3: ' + Q.q), box], say);
      }
      function done(told) {
        var won = right >= 2, line = told + ' עניתם נכון על ' + right + ' מתוך 3. ' + (won ? 'ניצחתם!' : R.name + (R.f ? ' ניצחה.' : ' ניצח.'));
        draw([el('p', { class: 'bk-new', role: 'status' }, line), el('div', { class: 'bk-choices' }, el('button', { class: 'bk-choice', type: 'button', onclick: function () { ended(G, won); } }, 'בחזרה לסיפור'))], [line, 'אפשרות 1: בחזרה לסיפור']);
      }
      function draw(kids, say) {
        screen([bar(), el('div', { class: 'bk-spread' }, [el('figure', { class: 'bk-pic', html: art.scene(story.PAGES[page].pic) }, el('span', { class: 'bk-where' }, 'חידון מול ' + R.name)), el('article', { class: 'bk-text' }, kids)])], function () { show(page); });
        listenKeys(); readNow = function () { read(say); }; readNow();
      }
      ask('');
    }
    // the character's name instead of "המחשב", with its verbs
    var HER = { 'ניצח': 'ניצחה', 'חושב': 'חושבת', 'משחק': 'משחקת', 'לקח': 'לקחה', 'הניח': 'הניחה', 'חיבר': 'חיברה', 'פתח': 'פתחה', 'מתחיל': 'מתחילה', 'דילג': 'דילגה', 'מושך': 'מושכת' };
    function words(t, R) {
      if (!t || typeof t !== 'string') return t;
      t = t.replace(/🤖/g, R.icon);
      if (R.f) t = t.replace(/המחשב (לא )?([א-ת]+)/g, function (m, no, v) { return 'המחשב ' + (no || '') + (HER[v] || v); }).replace('הוא ניצח', 'היא ניצחה').replace('כשיש לו ', 'כשיש לה ').replace(' שלו.', ' שלה.');
      return t.replace(/([ושלב]?)המחשב/g, '$1' + R.short).replace(/למחשב/g, 'ל' + R.short);
    }

    /* ---------- the map ---------- */
    function showMap(travel) { // travel: the reader stands at a junction and chooses where to go
      var here = placeOf(s.page), line = el('p', { role: 'status' }, travel ? 'לאן הולכים? לחצו על מקום במפה.' : 'אתם כאן: ' + (here ? here.name : '') + '. כל מקום הוא קבוצת עמודים בספר.');
      var names = [];
      var pins = story.PLACES.map(function (p) {
        var known = !!p.known(s), to = p.go(s), can = travel && known && to;
        if (can) names.push(p.name);
        return el('button', { class: 'bk-place' + (p === here ? ' is-here' : ''), type: 'button', disabled: !can, style: { left: p.x + '%', top: p.y + '%' }, 'aria-label': known ? p.name + ', עמודים ' + p.from + ' עד ' + p.to + (travel && !to ? '. ' + p.why : '') : 'מקום שעוד לא גיליתם',
          onclick: function () { s.jun = s.jun || snap(); show(to); } },
        [el('i', { 'aria-hidden': 'true' }, known ? p.icon : '❓'), known ? p.name : 'עוד לא ידוע', el('small', null, known && travel && !to ? '✓ הייתם כאן' : 'עמודים ' + p.from + '–' + p.to)]);
      });
      var box = el('div', { class: 'bk-mapbox', html: art.map() }, pins);
      screen([bar(true), el('div', { class: 'bk-map' }, [line, box, el('button', { class: 'bk-choice', type: 'button', onclick: function () { show(s.page); } }, 'חוזרים לעמוד ' + s.page)])], function () { show(s.page); });
      readNow = function () { read([line.textContent].concat(names)); };
      readNow();
    }

    return { homeButton: homeButton, open: open };
  }
  BG.Book = { create: create };
})();
