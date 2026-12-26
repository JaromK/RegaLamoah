/* The interactive book: a button on the home page opens a story in which the reader decides how it goes on (user,
   2026-12-26). This file is the book itself: pages, puzzles, games against the characters, the map (only to look at, with
   a notebook of the clues found), reading aloud, and keeping the reader's place. There are no lives and nobody dies (user).
   The story is js/book/story.js and its pictures js/book/art.js; both load when it opens.
   Kept under its own storage key: { page, items, flags, seen, path, ends, read, clues, match, puz, been }.
     path = the junctions passed, each as it was then (from an ending the reader goes back to one, and on to the one before it);
     been = the places ever visited, ends = the endings ever found (both stay when the book is read again);
     match = a game of best of three in progress { p: page, me, them, lv }; puz = letters written in an unsolved puzzle. */
(function () {
  'use strict';
  var BG = window.BrainGames, U = BG.util;
  var KEY = 'rega-lamoach-book';

  var css = [
    '.on-book .topbar,.on-book .footer{display:none;}',
    '.on-book{background:#1c1838;}',
    '.on-book .app{max-width:none;padding:0;gap:0;}',
    '.bk{--paper:#fbf1da;--pink:#3a2618;--pline:#d9c08c;height:100vh;height:100svh;min-height:30rem;display:flex;flex-direction:column;color:var(--pink);background:radial-gradient(circle at 50% 0,#3b3470,#1c1838 70%);}',
    '.bk-bar{display:flex;align-items:center;gap:.4rem;padding:.35rem .6rem;color:#fff;flex:none;}',
    '.bk-title{flex:1;min-width:0;font-family:var(--font-display);font-weight:800;font-size:1.05rem;line-height:1.15;}.bk-title small{display:block;font-size:.8rem;font-weight:600;color:#d8cff5;}',
    '.bk-tool{min-height:2.7rem;min-width:2.7rem;border-radius:12px;border:2px solid #ffffff40;background:#ffffff1c;color:#fff;font-weight:800;font-size:.95rem;cursor:pointer;padding:.1rem .55rem;display:inline-flex;align-items:center;gap:.3rem;}',
    '.bk-novoice{position:fixed;z-index:5;top:4rem;inset-inline:.6rem;max-width:34rem;margin-inline:auto;background:#1c1838;color:#fff;border:3px solid #f2c34e;border-radius:14px;padding:.7rem .9rem;font-weight:700;font-size:1.08rem;line-height:1.4;display:flex;flex-direction:column;gap:.6rem;align-items:flex-start;}',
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
    '.bk-notes{display:flex;flex-direction:column;gap:.15rem;width:min(100%,34rem);background:#f3e0b4;border-radius:10px;padding:.35rem .7rem;font-weight:700;font-size:1.02rem;line-height:1.35;}.bk-map .bk-choices{margin:0;}',
    '.bk-rule{background:#fff3d0;border:2px solid #e0a73a;border-radius:12px;padding:.4rem .6rem;display:flex;flex-direction:column;gap:.3rem;}.bk-text .bk-rule p{font-weight:800;}',
    '.bk-scores{display:flex;justify-content:center;gap:1.6rem;font-weight:800;font-size:1.05rem;}.bk-row{display:inline-flex;align-items:center;gap:.35rem;}.bk-row i{width:1.15rem;height:1.15rem;border-radius:50%;border:3px solid #b98a45;background:#fff;}.bk-row i.is-won{background:#14803c;border-color:#14803c;}',
    '.bk-choice>span{flex:1;}.bk-choice em{flex:none;font-style:normal;font-size:.86rem;font-weight:800;border-radius:999px;padding:.1rem .55rem;background:#e4efff;color:#123f78;}.bk-choice.is-over{background:#ece3cd;border-color:#b9a888;border-style:dashed;color:#6b5a45;}.bk-choice.is-over em{background:#14803c;color:#fff;}.bk-choice.is-over.is-game small,.bk-choice.is-over::before{color:#6b5a45;}',
    '.bk-choice.is-learn::before{content:"🎓";}',
    '.bk-pic.is-low{flex-basis:4rem;min-height:3.4rem;}.bk-pic.is-low .bk-bag{display:none;}',
    // puzzles
    '.bk-chain{direction:ltr;display:flex;justify-content:center;align-items:center;gap:.3rem;flex-wrap:wrap;}.bk-chain span{min-width:2.35rem;height:2.35rem;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:#1a5fd6;color:#fff;font-weight:800;font-size:1.15rem;}.bk-chain .is-q{background:#c2410c;}',
    '.bk-code{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem 1.1rem;}.bk-word1{display:flex;gap:.25rem;}',
    '.bk-sign{width:2.3rem;border:2px solid #b98a45;border-radius:10px;background:#fffaf0;color:var(--pink);font:inherit;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;overflow:hidden;}.bk-sign i{font-style:normal;font-size:1.35rem;line-height:1.5;background:#5b3a9e;color:#fff;font-family:"Segoe UI Symbol","Noto Sans Symbols","Noto Sans Symbols 2",sans-serif;}.bk-sign b{font-size:1.45rem;line-height:1.45;min-height:1.45em;}',
    '.bk-sign.is-given{opacity:1;}.bk-sign.is-given b{color:#14703a;}.bk-sign.is-on{border-color:#c2410c;box-shadow:0 0 0 3px #f2a65a;}.bk-sign.is-bad b{background:#d3202e;color:#fff;}',
    '.bk-cross{display:grid;gap:3px;align-self:center;}.bk-cross button{width:2.25rem;height:2.25rem;padding:0;border:2px solid #b98a45;border-radius:7px;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:1.3rem;line-height:1;cursor:pointer;}',
    '.bk-cross .is-row{background:#e4efff;border-color:#1a5fd6;}.bk-cross .is-key{background:#ffd75e;border-color:#b7791f;}.bk-cross .is-ok{color:#14703a;}.bk-cross .is-on{box-shadow:0 0 0 3px #1a5fd6;}.bk-cross .is-bad{background:#d3202e;color:#fff;}',
    '.bk-abc{display:grid;gap:.25rem;}.bk-abc.is-8{grid-template-columns:repeat(8,1fr);}.bk-abc.is-6{grid-template-columns:repeat(7,1fr);}.bk-abc button{min-height:2.45rem;border-radius:9px;border:2px solid #b98a45;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:1.2rem;line-height:1;cursor:pointer;padding:0;}.bk-abc button:hover{background:#ffeec4;}.bk-abc .bk-hint{border-color:#8a2fd0;background:#f1e4fb;color:#5b1c91;font-size:1rem;}',
    '.bk-choices.is-end{display:grid;grid-template-columns:1fr 1fr;}.bk-choices.is-end>:not(.is-half){grid-column:1/-1;}',
    '@media (max-width:859px){.bk-cross.is-done button{width:1.55rem;height:1.55rem;font-size:1rem;}.bk-code.is-done .bk-sign{width:1.6rem;}.bk-code.is-done .bk-sign i{font-size:.9rem;}.bk-code.is-done .bk-sign b{font-size:1.1rem;line-height:1.3;}.bk-code.is-done{gap:.3rem .8rem;}.bk-abc button{min-height:2.2rem;}.bk-choice.is-half{justify-content:center;}}',
    // the map
    '.bk-map{flex:1;min-height:0;background:var(--paper);display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:.5rem;animation:bk-turn .35s ease-out;overflow:auto;}',
    '.bk-map>p{margin:0;font-weight:700;text-align:center;font-size:1.08rem;line-height:1.3;}',
    '.bk-mapbox{position:relative;aspect-ratio:600/560;width:min(100%,calc((100svh - 17rem)*600/560));flex:none;}.bk-mapbox svg{width:100%;height:100%;display:block;border-radius:10px;}',
    '.bk-place{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;border:3px solid #c2410c;border-radius:14px;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:.92rem;line-height:1.12;padding:.2rem .45rem;min-width:4.4rem;min-height:3.2rem;box-shadow:0 3px 8px #0004;white-space:nowrap;}',
    '.bk-place i{font-style:normal;font-size:1.3rem;line-height:1.15;}.bk-place small{font-size:.76rem;font-weight:700;color:#7d6038;}',
    '.bk-place:not(.is-been){border-color:#a08a62;background:#efe2c4;}.bk-place.is-here{outline:4px solid #1a5fd6;outline-offset:2px;}',
    '@media (min-width:860px){',
    '.bk{padding-bottom:1.4rem;}.bk-bar{width:min(100%,80rem);margin-inline:auto;padding:.6rem 1.2rem;}.bk-title{font-size:1.4rem;}.bk-title small{font-size:1rem;}',
    '.bk-spread{flex-direction:row;width:min(calc(100% - 2.4rem),78rem);margin-inline:auto;max-height:46rem;border-radius:14px;box-shadow:0 0 0 7px #7a4a22,0 14px 0 -2px #e6d3a4,0 0 0 9px #55310f,0 26px 50px #0009;overflow:hidden;}',
    '.bk-pic{flex:1 1 50%;min-height:0;}.bk-pic::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(to left,transparent 90%,#0006);pointer-events:none;}',
    '.bk-text{flex:1 1 50%;border:0;padding:1.6rem 2rem 1rem;gap:.9rem;overflow:auto;background:linear-gradient(to left,#0000002e,transparent 7%),var(--paper);}',
    '.bk-text p{font-size:1.32rem;line-height:1.55;}.bk-choices{margin-top:auto;gap:.6rem;}.bk-choice{font-size:1.2rem;min-height:3.4rem;}.bk-num{display:block;font-size:1.05rem;}.bk-pagein{display:none;}',
    '.bk-pic.is-low{flex-basis:50%;}.bk-sign{width:3.1rem;}.bk-sign i{font-size:1.8rem;}.bk-sign b{font-size:1.9rem;}.bk-cross button{width:3rem;height:3rem;font-size:1.6rem;}.bk-abc button{min-height:2.9rem;font-size:1.35rem;}.bk-chain span{min-width:3.1rem;height:3.1rem;font-size:1.4rem;}',
    '.bk-dial button{min-height:3rem;}.bk-map{width:min(calc(100% - 2.4rem),78rem);margin-inline:auto;border-radius:14px;}.bk-mapbox{width:min(100%,calc((100svh - 19rem)*600/560));}.bk-place{font-size:1.05rem;}.bk-place small{font-size:.9rem;}',
    '}',
    '@media (max-width:480px){.bk-place{font-size:.8rem;min-width:3.9rem;padding:.12rem .3rem;}.bk-tool .bk-word,.bk-title small{display:none;}.bk-title{font-size:.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.bk-pic{min-height:5rem;}.bk-bar{gap:.3rem;padding:.3rem .5rem;}.bk-tool{padding:.1rem .35rem;min-width:2.45rem;justify-content:center;}}',
    // life in the pictures
    '.bk-tw{animation:bk-tw 4s ease-in-out infinite;}.bk-flick{animation:bk-flick 3.2s ease-in-out infinite;}.bk-wave{animation:bk-wave 5s ease-in-out infinite;}.bk-bob{animation:bk-bob 5s ease-in-out infinite;}.bk-drift{animation:bk-drift 26s ease-in-out infinite alternate;}',
    '.bk-spin{animation:bk-spin 9s linear infinite;}.bk-tail{animation:bk-tail 3.6s ease-in-out infinite;transform-origin:42px -10px;}.bk-swing{animation:bk-swing 4s ease-in-out infinite;}',
    '@keyframes bk-tw{50%{opacity:.25}}@keyframes bk-flick{0%,100%{filter:brightness(1)}40%{filter:brightness(.86)}60%{filter:brightness(1.08)}}@keyframes bk-wave{50%{transform:translateX(12px)}}@keyframes bk-bob{50%{translate:0 5px}}@keyframes bk-drift{to{transform:translateX(34px)}}',
    '@keyframes bk-spin{to{transform:rotate(360deg)}}@keyframes bk-tail{50%{transform:rotate(9deg)}}@keyframes bk-swing{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes bk-turn{from{opacity:0;transform:translateX(-22px)}}',
    '@media (prefers-reduced-motion:reduce){.bk *,.bk{animation:none !important;}}',
    '.bk-reset{display:flex;flex-wrap:wrap;gap:.5rem;}',
    '.bk-btn{border-color:#c2410c;margin-top:.9rem;}.bk-btn .choose-icon{background:var(--accent-soft);}'
  ].join('');

  function fresh(ends, read) { return { page: 0, items: [], flags: {}, seen: {}, path: [], ever: {}, clues: [], match: null, puz: {}, been: {}, ends: ends || {}, read: !!read, v: 2 }; }
  function load() {
    try {
      var d = JSON.parse(window.localStorage.getItem(KEY) || 'null');
      if (d && d.v === 2 && Array.isArray(d.items) && d.flags && d.seen) return Object.assign(fresh(), d);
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
    function read(parts) {
      if (!s.read) return;
      if (!U.canSpeak()) { var mine = readNow; voices(function (ok) { if (ok && s.read && readNow && readNow === mine && document.body.classList.contains('on-book')) readNow(); }); return; } // the voices are still on their way
      U.speak(parts.map(plain).filter(Boolean).join('. ')); }
    var readNow = null, inPage = false; // readNow reads the screen on show; inPage: it is a page of the story

    function placeOf(n) { return story.PLACES.filter(function (p) { return (n >= p.from && n <= p.to) || (p.more && n >= p.more[0] && n <= p.more[1]); })[0]; }
    function endings() { return Object.keys(story.PAGES).filter(function (n) { return story.PAGES[n].end; }).length; }
    function foundEnds() { return Object.keys(story.PAGES).filter(function (n) { var e = story.PAGES[n].end; return e && s.ends[e.id]; }).length; }
    function has(x) { return s.items.indexOf(x) !== -1; }
    function turn(b) {
      s.read = !s.read; save();
      if (inPage) show(s.page); else { b.setAttribute('aria-pressed', String(s.read)); if (s.read && readNow) readNow(); else U.stopSpeaking(); }
    }
    // the browser brings its voices a little late: wait up to two seconds for a Hebrew one
    function voices(then) {
      var n = 0; (function look() { if (U.canSpeak()) then(true); else if (++n > 20) then(false); else setTimeout(look, 100); })();
    }
    function noVoice() {
      var old = document.querySelector('.bk-novoice'); if (old) old.remove();
      var box = el('div', { class: 'bk-novoice', role: 'alert' }, [el('span', null, 'בדפדפן הזה אין קול בעברית. במחשב אפשר לפתוח את האתר בדפדפן Edge, ושם יש הקראה בעברית.'),
        el('button', { class: 'bk-tool', type: 'button', onclick: function () { box.remove(); } }, 'הבנתי')]);
      document.querySelector('.bk-bar').insertAdjacentElement('afterend', box);
    }
    function bar(mapOpen) {
      // always there; without a Hebrew voice it says what to do (user, 2026-12-26: the button was missing)
      var sound = el('button', { class: 'bk-tool', type: 'button', 'aria-pressed': String(!!s.read), 'aria-label': 'הקראה בקול', onclick: function () {
        var b = this;
        if (!s.read && !U.canSpeak()) { b.disabled = true; voices(function (ok) { b.disabled = false; if (!b.isConnected) return; if (ok) turn(b); else noVoice(); }); } else turn(b);
      } }, ['🔊', el('span', { class: 'bk-word' }, 'הקראה')]);
      return el('header', { class: 'bk-bar' }, [
        el('div', { class: 'bk-title' }, [story.title, el('small', null, story.chapter)]),
        sound,
        has('map') && !mapOpen ? el('button', { class: 'bk-tool', type: 'button', 'aria-label': 'המפה והפנקס', onclick: showMap }, ['🗺️', el('span', { class: 'bk-word' }, 'מפה')]) : null,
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
        'כל בחירה מובילה לסיפור אחר, עם סוף אחר. כשמגיעים לסוף, אפשר לחזור אחורה, לבחור אחרת ולגלות עוד סופים. המקום שלכם נשמר.'];
      lines.push('הכפתור 🔊 למעלה מקריא את הספר בקול.');
      screen([bar(), el('div', { class: 'bk-spread bk-cover' }, [el('figure', { class: 'bk-pic', html: art.scene('square') }),
        el('article', { class: 'bk-text' }, [el('p', { class: 'bk-end' }, story.title + ' · ' + story.chapter)].concat(lines.map(function (t) { return el('p', null, t); }),
          el('div', { class: 'bk-choices' }, el('button', { class: 'bk-choice', type: 'button', onclick: function () { show(story.start); } }, 'מתחילים לקרוא'))))])]);
      listenKeys();
      readNow = function () { read([story.title, story.chapter].concat(lines, 'אפשרות 1: מתחילים לקרוא. במקלדת: מקש 1 בוחר באפשרות הראשונה, 2 בשנייה, ו-0 קורא שוב')); };
      readNow();
    }

    /* ---------- moving on ---------- */
    function snap() { return JSON.parse(JSON.stringify({ page: s.page, items: s.items, flags: s.flags, seen: s.seen })); }
    function mark() { s.path = s.path.filter(function (p) { return p.page !== s.page; }).concat(snap()); } // a decision is made here
    function choose(c, junction) { if (junction) mark(); save(); show(c.to); }
    // the endings a page can lead to, and whether all of them were found
    function endsUnder(n) {
      var P = story.PAGES[n];
      if (P.end) return [P.end.id];
      return ways(P).reduce(function (all, t) { return all.concat(endsUnder(t)); }, []);
    }
    function ways(P) { return (P.c || []).map(function (c) { return c.to; }).concat(P.game ? [P.game.win, P.game.lose] : [], P.riddle ? [P.riddle.answer] : []); }
    function done(n) { return endsUnder(n).every(function (id) { return s.ends[id]; }); }
    // the nearest junction of this reading that has a way not finished yet
    function nearestOpen() {
      for (var i = s.path.length - 1; i >= 0; i--) if (!done(s.path[i].page)) return i;
      return -1;
    }
    function toOpenWay() {
      var i = nearestOpen(), j = s.path[i]; if (!j) { restart(); return; }
      s.path = s.path.slice(0, i); s.page = j.page; s.items = j.items; s.flags = j.flags; s.seen = j.seen; s.match = null; save(); show(s.page);
    }
    function restart() { var been = s.been, ever = s.ever; s = fresh(s.ends, s.read); s.been = been; s.ever = ever; save(); show(story.start); }

    function show(n) {
      var P = story.PAGES[n], first = !s.seen[n] || s.page !== n, got = null;
      if (s.page !== n || !s.seen[n]) { // reached now (not reopened)
        if (P.gain && !has(P.gain)) { s.items.push(P.gain); got = story.ITEMS[P.gain]; }
        if (P.end) s.ends[P.end.id] = true;
      }
      var puzzle = P.cipher || P.cross, doneFlag = 'done' + n, solved = !!(puzzle && s.flags[doneFlag]);
      var text = solved ? P.done : typeof P.t === 'function' ? P.t(s) : P.t; // before `seen`: a page may speak of an earlier visit
      s.page = n; s.seen[n] = true; save();
      if (got || P.end) U.playSound('good');

      var place = placeOf(n); s.been[place.id] = true; s.ever[n] = true; save();
      var box = el('div', { class: 'bk-choices' }), say = text.slice(), count = 0;
      var kids = text.map(function (t) { return el('p', null, t); });
      if (result) { kids.unshift(el('p', { class: 'bk-new' }, '🏆 ' + result)); say.unshift(result); result = ''; }
      if (got) { kids.push(el('p', { class: 'bk-new' }, 'קיבלתם: ' + got.icon + ' ' + got.name)); say.push('קיבלתם: ' + got.name); }
      function add(t, sub, fn, cls, off) {
        var b = el('button', { class: 'bk-choice' + (cls || ''), type: 'button', disabled: !!off, onclick: fn }, el('span', null, [t, sub ? el('small', null, sub) : null]));
        box.appendChild(b); if (!off) say.push('אפשרות ' + (++count) + ': ' + t); return b;
      }

      if (P.end) {
        var total = endings(), found = foundEnds();
        kids.unshift(el('p', { class: 'bk-end' }, P.end.icon + ' סוף: ' + P.end.name));
        kids.push(el('p', { class: 'bk-new' }, found >= total ? 'מצאתם את כל ' + total + ' הסופים של הפרק! פרק ב\' עוד ייכתב.' : 'הסיפור שבחרתם נגמר כאן. בחירות אחרות מובילות לסופים אחרים: גיליתם ' + found + ' מתוך ' + total + '.'));
        say.unshift('סוף: ' + P.end.name); say.push(kids[kids.length - 1].textContent);
        var i = nearestOpen(), to = i >= 0 ? s.path[i].page : 0;
        if (to) add('🧭 לדרך שעוד לא גיליתם', 'חוזרים ישר לעמוד ' + to + ', ' + placeOf(to).name, toOpenWay);
        add('מההתחלה', null, restart, ' is-half');
        add('לדף הבית', null, leave, ' is-half');
        box.classList.add('is-end');
      } else {
        if (P.riddle) riddle(P.riddle, kids, say);
        if (puzzle) (P.cipher ? cipher : cross)(puzzle, n, solved, kids, say, function () { s.flags[doneFlag] = true; delete s.puz[n]; if (s.clues.indexOf(P.clue) === -1) s.clues.push(P.clue); save(); U.playSound('fixed'); show(n); });
        if (solved) { kids.push(el('p', { class: 'bk-new' }, '📓 נרשם בפנקס: ' + P.clue)); say.push('נרשם בפנקס: ' + P.clue); }
        if (P.game) {
          var G = P.game, M = s.match && s.match.p === n ? s.match : null;
          add(M ? 'ממשיכים במשחק מול ' + story.RIVALS[G.rival].name : G.t, null, function () { matchScreen(G, n); }, ' is-game' + (done(G.win) && done(G.lose) ? ' is-over' : ''));
          if (!M && (s.ever[G.win] || s.ever[G.lose]) && !done(G.lose)) add('ומה היה קורה אם הייתם מפסידים?', null, function () { mark(); save(); show(G.lose); });
          if (!M && s.ever[G.win] && !done(G.win)) add('ממשיכים מהניצחון שלכם', null, function () { mark(); save(); show(G.win); });
        }
                var roads = puzzle && !solved ? [] : P.c || [], junction = roads.length + (P.game ? 1 : 0) > 1;
        roads.forEach(function (c) {
          var over = done(c.to), b = add(c.t, null, function () { choose(c, junction); }, over ? ' is-over' : '');
          // a way whose endings were all found is marked, so it is not taken again by mistake (user)
          if (over || (s.ever[c.to] && junction)) { b.appendChild(el('em', null, over ? '✓ סיימתם' : 'יש עוד')); say[say.length - 1] += over ? '. את הדרך הזו כבר סיימתם' : '. הייתם כאן, ויש עוד מה לגלות'; }
        });
      }
      var bag = s.items.filter(function (i) { return i !== 'map'; }); // the map has its own button above
      var pic = el('figure', { class: 'bk-pic' + (P.cold ? ' is-frozen' : '') + (puzzle && !solved ? ' is-low' : ''), html: art.scene(P.pic) }, [
        el('span', { class: 'bk-where' }, (place ? place.icon + ' ' + place.name + ' · ' : '') + 'עמוד ' + n),
        bag.length ? el('span', { class: 'bk-bag', role: 'img', 'aria-label': 'בתיק: ' + bag.map(function (i) { return story.ITEMS[i].name; }).join(', ') }, bag.map(function (i) { return el('span', { title: story.ITEMS[i].name }, story.ITEMS[i].icon); })) : null]);
      screen([bar(), el('div', { class: 'bk-spread' }, [pic, el('article', { class: 'bk-text', tabindex: '-1' }, kids.concat(box.children.length ? box : null, el('div', { class: 'bk-num' }, 'עמוד ' + n)))])], null, true);
      if (P.riddle) listenDigits(); else if (puzzle && !solved) document.addEventListener('keydown', onKey = puzzleKey); else listenKeys();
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
          tell(tries === 1 ? 'זה לא העמוד הנכון. נסו שוב, אין מה להפסיד.' : 'גם לא זה. אולי רמז?');
        } else if (num.length < 2) { num += k; read([k]); }
        draw();
      };
      var keys = ['1', '2', '3', '4', '5', 'del', '6', '7', '8', '9', '0', ''].map(function (k) {
        return k === '' ? null : el('button', { type: 'button', 'aria-label': k === 'del' ? 'מחיקה' : k, style: k === 'del' ? { gridRow: '1 / span 2', gridColumn: '6' } : null, onclick: function () { press(k); } }, k === 'del' ? '⌫' : k);
      });
      if (R.chain) kids.push(el('div', { class: 'bk-chain', role: 'img', 'aria-label': 'שרשרת המספרים: ' + R.chain.join(', ') + ', ומה הלאה?' }, R.chain.concat('?').map(function (x) { return el('span', { class: x === '?' ? 'is-q' : '' }, String(x)); })));
      kids.push(el('p', { class: 'bk-ask' }, R.ask), line,
        el('div', { class: 'bk-turnto' }, [el('output', null, ['לעמוד', out]), goBtn, hintBtn]), el('div', { class: 'bk-dial' }, keys));
      if (R.chain) say.push('המספרים: ' + R.chain.join(', ')); say.push(R.ask); if (R.seen) { say.push('בתמונה: ' + R.seen); kids.push(el('p', { class: 'bk-sr' }, 'בתמונה: ' + R.seen)); } // for a screen reader say.push('התשובה היא מספר העמוד. מקישים אותו, ואז לוחצים עוברים');
      draw();
    }

    /* ---------- puzzles of letters: a cipher and a crossword. Both: pick a square, press a letter ---------- */
    var puzzleKey = null; // listens while the puzzle is on show
    var ABC = 'אבגדהוזחטיכלמנסעפצקרשת', FINAL = { 'ם': 'מ', 'ן': 'נ', 'ץ': 'צ', 'ף': 'פ', 'ך': 'כ' };
    function plainWord(w) { return w.replace(/[םןץףך]/g, function (c) { return FINAL[c]; }); }
    // the letter keys, ⌫ and the hint; the computer's keyboard writes too
    function letters(list, cls, put, hint) {
      puzzleKey = function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var k = FINAL[e.key] || e.key;
        if (list.indexOf(k) !== -1) put(k); else if (k === 'Backspace') put(''); else return;
        e.preventDefault();
      };
      return el('div', { class: 'bk-abc ' + cls }, list.map(function (l) { return el('button', { type: 'button', onclick: function () { put(l); } }, l); }).concat(
        el('button', { type: 'button', 'aria-label': 'מחיקה', onclick: function () { put(''); } }, '⌫'),
        el('button', { class: 'bk-hint', type: 'button', onclick: hint }, 'רמז')));
    }
    function teller() {
      var line = el('p', { class: 'bk-new', role: 'status', hidden: true });
      return { el: line, say: function (t) { line.hidden = !t; line.textContent = t; if (t) read([t]); } };
    }

    /* signs of the zodiac stand for letters. A hint: a wrong letter is marked red; else the hints of the page, one after
       another; then one more letter each time. */
    var SIGNS = [['♈', 'טלה'], ['♌', 'אריה'], ['♎', 'מאזניים'], ['♓', 'דגים'], ['♉', 'שור'], ['♐', 'קשת'], ['♋', 'סרטן'], ['♒', 'דלי'], ['♊', 'תאומים'], ['♑', 'גדי'], ['♍', 'בתולה'], ['♏', 'עקרב']];
    function cipher(C, n, solved, kids, say, win) {
      var order = [], words = C.text.split(' '), hintNo = 0, bad = {}, pick = null, note = teller();
      words.join('').split('').forEach(function (l) { if (order.indexOf(l) === -1) order.push(l); });
      var given = C.given.split(''), val = s.puz[n] || {};
      given.forEach(function (l) { val[order.indexOf(l)] = l; });
      var tiles = [], box = el('div', { class: 'bk-code' + (solved ? ' is-done' : '') }, words.map(function (w) {
        return el('span', { class: 'bk-word1' }, w.split('').map(function (l) {
          var i = order.indexOf(l), fixed = given.indexOf(l) !== -1, b = el('b');
          var t = el('button', { class: 'bk-sign', type: 'button', disabled: solved || fixed, onclick: function () { pick = i; note.say(''); draw(); read(['מזל ' + SIGNS[i][1], val[i] ? 'האות ' + val[i] : 'עוד ריק']); } }, [el('i', { 'aria-hidden': 'true' }, SIGNS[i][0] + '\uFE0E'), b]);
          tiles.push({ t: t, b: b, i: i, fixed: fixed }); return t;
        }));
      }));
      function next() { for (var i = 0; i < order.length; i++) if (!val[i]) return i; return null; }
      function draw() {
        tiles.forEach(function (x) {
          var v = solved ? order[x.i] : val[x.i] || '';
          x.b.textContent = v; x.t.className = 'bk-sign' + (x.fixed || solved ? ' is-given' : '') + (x.i === pick && !solved ? ' is-on' : '') + (bad[x.i] ? ' is-bad' : '');
          x.t.setAttribute('aria-label', 'מזל ' + SIGNS[x.i][1] + ': ' + (v || 'ריק'));
        });
      }
      function check() {
        if (next() !== null) return;
        if (order.every(function (l, i) { return val[i] === l; })) win(); else { pick = null; note.say('כל האותיות במקומן, אבל עוד לא יוצא משפט. "רמז" יראה מה לא מתאים.'); draw(); }
      }
      function put(l) {
        if (pick === null) { note.say('קודם לוחצים על מזל.'); return; }
        delete bad[pick];
        if (l) { for (var k in val) if (val[k] === l && +k !== pick) { if (given.indexOf(l) !== -1) { note.say('האות ' + l + ' כבר שייכת למזל אחר.'); return; } delete val[k]; } val[pick] = l; } else delete val[pick];
        s.puz[n] = val; save(); U.playSound('tap'); note.say('');
        if (l) { read([l]); pick = next(); } draw(); check();
      }
      function hint() {
        var wrong = order.map(function (l, i) { return i; }).filter(function (i) { return val[i] && val[i] !== order[i]; });
        if (wrong.length && !wrong.every(function (i) { return bad[i]; })) { wrong.forEach(function (i) { bad[i] = true; }); pick = wrong[0]; draw(); note.say(wrong.length === 1 ? 'האות שבאדום לא במקומה.' : 'האותיות שבאדום לא במקומן.'); return; }
        if (!wrong.length && hintNo < C.hints.length) { note.say('רמז: ' + C.hints[hintNo++]); return; }
        var i = wrong.length ? wrong[0] : pick !== null && !val[pick] ? pick : next();
        for (var k in val) if (val[k] === order[i]) delete val[k];
        val[i] = order[i]; delete bad[i]; s.puz[n] = val; save(); pick = next(); draw(); note.say('מזל ' + SIGNS[i][1] + ' הוא האות ' + order[i] + '.'); check();
      }
      kids.push(box);
      if (solved) { say.push(C.text); draw(); return; }
      pick = next();
      var decoys = ABC.split('').filter(function (l) { return order.indexOf(l) === -1; }).filter(function (l, i) { return i % 3 === 1; });
      var list = order.concat(decoys).slice(0, 12).sort();
      kids.push(note.el, letters(list, 'is-6', put, hint));
      say.push('יש ' + words.length + ' מילים. האותיות הידועות: ' + given.join(', ') + '. הכפתור רמז מגלה עוד ועוד, עד המשפט כולו');
      draw();
    }

    // a small crossword: rows only; the coloured column spells the word
    function cross(X, n, solved, kids, say, win) {
      var rows = X.rows.map(function (R) { return { w: plainWord(R.w), i: R.i, q: R.q }; });
      var before = Math.max.apply(null, rows.map(function (R) { return R.i; })), width = before + 1 + Math.max.apply(null, rows.map(function (R) { return R.w.length - 1 - R.i; }));
      var val = s.puz[n] || {}, row = 0, col = 0, bad = {}, note = teller(), cells = [];
      function key(r, c) { return r + ',' + c; }
      function right(r) { return rows[r].w.split('').every(function (l, c) { return val[key(r, c)] === l; }); }
      function full(r) { return rows[r].w.split('').every(function (l, c) { return val[key(r, c)]; }); }
      function firstEmpty(r) { for (var c = 0; c < rows[r].w.length; c++) if (!val[key(r, c)]) return c; return 0; }
      var grid = el('div', { class: 'bk-cross' + (solved ? ' is-done' : ''), style: { gridTemplateColumns: 'repeat(' + width + ', 1fr)' } });
      rows.forEach(function (R, r) {
        R.w.split('').forEach(function (l, c) {
          var b = el('button', { type: 'button', disabled: solved, style: { gridRow: String(r + 1), gridColumn: String(before - R.i + c + 1) }, onclick: function () { go(r, c); } });
          cells.push({ b: b, r: r, c: c, key: c === R.i }); grid.appendChild(b);
        });
      });
      var clue = el('p', { class: 'bk-ask' });
      function go(r, c) { row = r; col = c; note.say(''); draw(); read(['שורה ' + (r + 1), rows[r].q, rows[r].w.length + ' אותיות']); }
      function draw() {
        cells.forEach(function (x) {
          var v = solved ? rows[x.r].w[x.c] : val[key(x.r, x.c)] || '', ok = solved || right(x.r);
          x.b.textContent = v; x.b.className = (x.key ? 'is-key ' : '') + (ok ? 'is-ok ' : '') + (!solved && x.r === row ? 'is-row ' : '') + (!solved && x.r === row && x.c === col ? 'is-on ' : '') + (bad[key(x.r, x.c)] ? 'is-bad' : '');
          x.b.setAttribute('aria-label', 'שורה ' + (x.r + 1) + ', אות ' + (x.c + 1) + ': ' + (v || 'ריק'));
        });
        clue.textContent = 'שורה ' + (row + 1) + ': ' + rows[row].q + ' (' + rows[row].w.length + ')';
      }
      function after() { // a row was filled
        if (rows.every(function (R, r) { return right(r); })) { win(); return true; }
        if (right(row)) { U.playSound('good'); for (var k = 1; k <= rows.length; k++) { var r = (row + k) % rows.length; if (!right(r)) { go(r, firstEmpty(r)); return true; } } }
        note.say('השורה מלאה, אבל זו לא המילה. אפשר למחוק ולנסות שוב.'); return false;
      }
      function put(l) {
        if (right(row)) return;
        note.say('');
        if (!l) { if (!val[key(row, col)] && col > 0) col--; delete val[key(row, col)]; delete bad[key(row, col)]; }
        else { val[key(row, col)] = l; delete bad[key(row, col)]; read([l]); }
        s.puz[n] = val; save(); U.playSound('tap');
        if (l && full(row)) { if (after()) return; } else if (l && col < rows[row].w.length - 1) col++;
        draw();
      }
      function hint() {
        var w = rows[row].w, wrong = w.split('').map(function (l, c) { return c; }).filter(function (c) { return val[key(row, c)] && val[key(row, c)] !== w[c]; });
        if (wrong.length && !wrong.every(function (c) { return bad[key(row, c)]; })) { wrong.forEach(function (c) { bad[key(row, c)] = true; }); col = wrong[0]; draw(); note.say(wrong.length === 1 ? 'האות שבאדום לא מתאימה.' : 'האותיות שבאדום לא מתאימות.'); return; }
        var c = wrong.length ? wrong[0] : firstEmpty(row);
        val[key(row, c)] = w[c]; delete bad[key(row, c)]; s.puz[n] = val; save(); col = c;
        if (full(row) && after()) return;
        col = full(row) ? c : firstEmpty(row); draw(); note.say('האות ' + (c + 1) + ' בשורה היא ' + w[c] + '.');
      }
      kids.push(grid);
      if (solved) { say.push('המילה בעמודה הצבועה: ' + X.word); draw(); return; }
      while (row < rows.length - 1 && right(row)) row++;
      col = firstEmpty(row);
      kids.push(clue, note.el, letters(ABC.split(''), 'is-8', put, hint));
      say.push('שורה ' + (row + 1), rows[row].q, rows[row].w.length + ' אותיות. כותבים במקלדת');
      draw();
    }

    /* ---------- a game against one of the characters: best of three, harder after each win ---------- */
    function play(G, page, learn) {
      var game = BG.getGame(G.id), R = story.RIVALS[G.rival];
      stopReading();
      api.screen(1, function () { show(page); }); api.loading('רגע, ' + R.name + (R.f ? ' מכינה' : ' מכין') + ' את המשחק…');
      var here = document.querySelector('.loading');
      BG.whenLoaded(G.id, function () {
        if (!here || !here.isConnected) return;
        mark();
        var M = s.match && s.match.p === page ? s.match : s.match = { p: page, me: 0, them: 0, lv: typeof G.level === 'function' ? G.level(s) : G.level };
        save(); tie = false;
        api.startGame(BG.getGame(G.id) || game, {
          level: M.lv, rival: { name: R.name + ' · משחק ' + (M.me + M.them + 1) },
          words: function (t) { if (/^תיקו/.test(t || '')) tie = true; return words(t, R); }, // the games say a draw only in words
          onLeave: function () { show(page); },
          onEnd: function (won) { round(G, page, won); }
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
    var tie = false, result = ''; // result: how a match ended, shown once on the page it led to
    // the match so far, as circles: two filled ones win
    function scores(M, R) {
      function row(name, k) { return el('span', { class: 'bk-row' }, [name, el('i', { class: k > 0 ? 'is-won' : '' }), el('i', { class: k > 1 ? 'is-won' : '' })]); }
      return el('div', { class: 'bk-scores', role: 'img', 'aria-label': 'אתם ' + M.me + ', ' + R.short + ' ' + M.them }, [row('אתם', M.me), row(R.short, M.them)]);
    }
    function standing(M, R) {
      if (M.me && M.them) return 'שוויון, 1:1. מי שינצח במשחק הבא, מנצח!';
      if (M.me) return 'ניצחתם במשחק אחד. עוד ניצחון אחד, וניצחתם את ' + R.short + '.';
      if (M.them) return R.short + (R.f ? ' ניצחה' : ' ניצח') + ' במשחק אחד. כדי לנצח, צריך עכשיו לנצח בשני המשחקים הבאים.';
      return 'כדי לנצח את ' + R.short + ' צריך לנצח ב-2 משחקים.';
    }
    function ended(G, won) { s.match = null; save(); show(won ? G.win : G.lose); }
    // a game of the match ended
    function round(G, page, won) {
      var M = s.match, R = story.RIVALS[G.rival];
      if (won) { M.me++; M.lv = Math.min(100, M.lv + G.step); } else if (!tie) M.them++;
      if (M.me === 2 || M.them === 2) { result = (won ? 'ניצחתם את ' + R.short : R.short + (R.f ? ' ניצחה' : ' ניצח') + ' אתכם') + ', 2 משחקים מול ' + (won ? M.them : M.me) + '.'; ended(G, won); return; }
      save();
      var line = won ? 'ניצחתם במשחק הזה!' : tie ? 'תיקו! המשחק הזה לא נספר.' : R.short + (R.f ? ' ניצחה' : ' ניצח') + ' במשחק הזה.';
      var harder = won ? 'המשחק הבא קצת יותר קשה.' : '';
      matchScreen(G, page, line, harder);
    }
    /* before a match and between its games: what it takes to win, the score, and (as before every game of the site) the guided
       round as the big button with "דלג" beside it, until it was done or skipped once (user) */
    function matchScreen(G, page, line, harder) {
      var R = story.RIVALS[G.rival], game = BG.getGame(G.id), M = s.match && s.match.p === page ? s.match : { me: 0, them: 0 }, begun = M.me + M.them > 0;
      var learnt = begun || !!(BG.state.tutored && BG.state.tutored[G.id]), title = line || game.name + ' מול ' + R.name, rule = standing(M, R), box = el('div', { class: 'bk-choices' }), say = [title, rule, harder || ''], k = 0;
      function way(t, cls, fn) { say.push('אפשרות ' + (++k) + ': ' + t); box.appendChild(el('button', { class: 'bk-choice' + cls, type: 'button', onclick: fn }, el('span', null, t))); }
      if (learnt) way(!begun ? 'מתחילים לשחק' : M.me && M.them ? 'למשחק המכריע' : 'למשחק הבא', ' is-game', function () { play(G, page, false); });
      else {
        way('לימוד הכללים (דקה), ואז משחקים', ' is-game is-learn', function () { play(G, page, true); });
        way('דלג, ישר למשחק', '', function () { BG.state.tutored = BG.state.tutored || {}; BG.state.tutored[G.id] = true; BG.save(); play(G, page, false); });
      }
      if (s.read && !begun) way('חידון בקול, במקום המשחק', '', function () { quiz(G, page); });
      way(begun ? 'הפסקה. חוזרים לסיפור' : 'חוזרים לסיפור', '', function () { show(page); });
      if (learnt && !begun) box.appendChild(el('button', { class: 'bk-learn', type: 'button', onclick: function () { play(G, page, true); } }, '🎓 לימוד הכללים שוב'));
      screen([bar(), el('div', { class: 'bk-spread' }, [el('figure', { class: 'bk-pic', html: art.scene(story.PAGES[page].pic) }, el('span', { class: 'bk-where' }, 'מול ' + R.name)),
        el('article', { class: 'bk-text' }, [el('p', { class: 'bk-end' }, title), el('div', { class: 'bk-rule' }, [el('p', null, '🏆 ' + rule), scores(M, R)]), harder ? el('p', null, harder) : null, box])])], function () { show(page); });
      listenKeys(); readNow = function () { read(say); }; readNow();
    }

    /* a board cannot be played by ear: when the pages are read aloud, the character also offers a spoken quiz instead of
       the game: three questions, two right answers win (user: how will it read the games?) */
    function quiz(G, page) {
      var R = story.RIVALS[G.rival], qs = U.shuffle(R.quiz.slice()).slice(0, 3), at = 0, right = 0;
      mark(); save();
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
    function showMap() { // where the reader is, and what was found; the roads themselves are on the pages
      var here = placeOf(s.page), line = el('p', { role: 'status' }, 'אתם כאן: ' + (here ? here.name : '') + '.');
      var pins = story.PLACES.map(function (p) {
        var been = !!s.been[p.id], known = been;
        return el('div', { class: 'bk-place' + (p === here ? ' is-here' : '') + (been ? ' is-been' : ''), role: 'img', style: { left: p.x + '%', top: p.y + '%' }, 'aria-label': (known ? p.name + ', עמודים ' + p.from + ' עד ' + p.to : 'מקום שעוד לא גיליתם') + (p === here ? '. אתם כאן' : '') },
          [el('i', null, known ? p.icon : '❓'), known ? p.name : 'עוד לא ידוע', el('small', null, p === here ? 'אתם כאן' : 'עמודים ' + p.from + '–' + p.to)]);
      });
      var notes = el('div', { class: 'bk-notes' }, [el('b', null, '📓 הפנקס')].concat(s.clues.length ? s.clues.map(function (c) { return el('span', null, c); }) : el('span', null, 'עוד לא מצאתם רמזים.')).concat(el('span', null, 'סופים שגיליתם: ' + foundEnds() + ' מתוך ' + endings())));
      screen([bar(true), el('div', { class: 'bk-map' }, [line, el('div', { class: 'bk-mapbox', html: art.map() }, pins), notes,
        el('div', { class: 'bk-choices' }, el('button', { class: 'bk-choice', type: 'button', onclick: function () { show(s.page); } }, 'חוזרים לעמוד ' + s.page))])], function () { show(s.page); });
      listenKeys();
      readNow = function () { read([line.textContent, 'בפנקס'].concat(s.clues.length ? s.clues : 'עוד לא מצאתם רמזים', 'אפשרות 1: חוזרים לסיפור')); };
      readNow();
    }

    /* the site's settings: start the book again (user, 2026-12-26: this belongs in the settings). Always there, so it can be found.
       done() = redraw the screen behind the settings */
    function settings(done) {
      var n = Object.keys(s.ends).length;
      var box = el('div', { class: 'bk-reset' }), line = el('p', { class: 'settings-hint', role: 'status' });
      function btn(t, cls, fn) { return el('button', { class: 'btn btn-sm ' + cls, type: 'button', onclick: fn }, t); }
      function set(text, kids) { line.textContent = text; box.innerHTML = ''; kids.forEach(function (k) { box.appendChild(k); }); }
      function reset(all) {
        var been = s.been, ever = s.ever; s = fresh(all ? {} : s.ends, s.read); if (!all) { s.been = been; s.ever = ever; }
        save(); set(all ? 'הספר נמחק, ויתחיל מההתחלה.' : 'הספר יתחיל מההתחלה. הסופים שמצאתם נשמרו.', []); done();
      }
      function first() {
        if (!s.page && !n) { set('עוד לא התחלתם לקרוא. אחרי שתתחילו, אפשר יהיה לחזור מכאן להתחלה.', []); return; }
        set((s.page ? 'אתם בעמוד ' + s.page + '. ' : '') + 'סופים שמצאתם: ' + n + '.', [
          s.page ? btn('להתחיל מההתחלה', 'btn-secondary', function () { reset(false); }) : null,
          btn('למחוק הכול', 'btn-quiet', function () {
            set('למחוק גם את הסופים והמקומות שמצאתם?', [btn('לא', 'btn-secondary', first), btn('כן, למחוק', 'btn-quiet', function () { reset(true); })]);
          })].filter(Boolean));
      }
      first();
      return [line, box];
    }

    return { homeButton: homeButton, open: open, settings: settings };
  }
  BG.Book = { create: create };
})();
