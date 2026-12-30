/* The interactive book: a button on the home page opens a story in which the reader decides how it goes on (user,
   2026-12-26). This file is the book itself: pages, puzzles, games against the characters, the map (only to look at, with
   a notebook of the clues found), reading aloud, and keeping the reader's place. There are no lives and nobody dies (user).
   The story is js/book/story.js and its pictures js/book/art.js; both load when it opens.
   Always forward (user, 2026-12-26): no way back to an earlier page; starting again is in the site's settings.
   Kept under its own storage key: { page, items, flags, seen, read, clues, match, puz, been, mem, won }.
     match = a game of best of three in progress { p: page, me, them, lv }; puz = letters written in an unsolved puzzle;
     ends = the page each chapter ended on; mem = what the reader said and did { key: { v, note, ch } }, won = { rival: true | false }: the pages and next chapters use them. */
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
    '.bk-text .bk-memo{font-size:.95rem;font-weight:700;color:#7d6038;line-height:1.25;}',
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
    '@media (max-width:859px){.bk-rule.is-notes span:nth-last-child(n+6){display:none;}}', // a phone has room for five
    '.bk-rule.is-notes{gap:.1rem;font-weight:700;font-size:1.02rem;line-height:1.35;}',
    '.bk-choice.is-talk::before{content:"💬";font-size:1rem;}',
    '.bk-choice.is-learn::before{content:"🎓";}',
    '.bk-pic.is-low{flex-basis:4rem;min-height:3rem;}.bk-again{position:absolute;z-index:2;top:.4rem;inset-inline-end:.4rem;min-height:2.2rem;border-radius:12px;border:2px solid #b98a45;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:.95rem;padding:0 .6rem;cursor:pointer;}.bk-pic.is-low .bk-bag{display:none;}',
    // puzzles
    '.bk-chain{direction:ltr;display:flex;justify-content:center;align-items:center;gap:.3rem;flex-wrap:wrap;}.bk-chain span{min-width:2.35rem;height:2.35rem;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:#1a5fd6;color:#fff;font-weight:800;font-size:1.15rem;}.bk-chain .is-q{background:#c2410c;}',
    '.bk-code{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem 1.1rem;}.bk-word1{display:flex;gap:.25rem;}',
    '.bk-sign{width:2.3rem;border:2px solid #b98a45;border-radius:10px;background:#fffaf0;color:var(--pink);font:inherit;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;overflow:hidden;}.bk-sign i{font-style:normal;font-size:1.35rem;line-height:1.5;background:#5b3a9e;color:#fff;font-family:"Segoe UI Symbol","Noto Sans Symbols","Noto Sans Symbols 2",sans-serif;}.bk-sign b{font-size:1.45rem;line-height:1.45;min-height:1.45em;}',
    '.bk-sign.is-given{opacity:1;}.bk-sign.is-given b{color:#14703a;}.bk-sign.is-on{border-color:#c2410c;box-shadow:0 0 0 3px #f2a65a;}.bk-sign.is-bad b{background:#d3202e;color:#fff;}',
    '.bk-cross{--q:2.1rem;display:grid;gap:3px;align-self:center;}.bk-cross.is-tall{--q:1.85rem;}.bk-cross button{position:relative;width:var(--q);height:var(--q);padding:0;border:2px solid #b98a45;border-radius:6px;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:calc(var(--q) * .6);line-height:1;cursor:pointer;}.bk-cross i{position:absolute;top:0;inset-inline-start:2px;font-style:normal;font-size:.62rem;line-height:1.1;color:#7d6038;}',
    '.bk-cross .is-row{background:#e4efff;border-color:#1a5fd6;}.bk-cross .is-key{background:#ffd75e;border-color:#b7791f;}.bk-cross .is-ok b{color:#14703a;}.bk-cross .is-on{box-shadow:0 0 0 3px #1a5fd6;z-index:1;}.bk-cross .is-bad{background:#d3202e;color:#fff;}',
    '.bk-secret{display:flex;justify-content:center;align-items:center;gap:.25rem;font-size:1.02rem;}.bk-secret span{width:1.75rem;height:1.75rem;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;border:2px solid #b7791f;background:#ffd75e;font-weight:800;font-size:1.15rem;}',
    '.bk-clue{display:flex;gap:.3rem;align-items:stretch;}.bk-clue p{flex:1;display:block;font-weight:700 !important;}.bk-clue button{width:2.5rem;border-radius:10px;border:2px solid #b98a45;background:#fffaf0;color:#c2410c;font-size:1rem;cursor:pointer;padding:0;}',
    '.bk-tunebtns{display:flex;gap:.35rem;}.bk-tunebtns button{flex:1 1 auto;min-height:2.8rem;border-radius:12px;border:2px solid #b98a45;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:1.05rem;cursor:pointer;padding:0 .4rem;}.bk-tunebtns .bk-hint{border-color:#8a2fd0;background:#f1e4fb;color:#5b1c91;}.bk-go.is-wide{flex:1;min-height:2.9rem;font-size:1.1rem;}',
    '.bk-tune{display:flex;justify-content:center;gap:1rem;}.bk-bell{display:flex;flex-direction:column;gap:.2rem;width:4.4rem;border-radius:12px;padding:.2rem;border:3px solid transparent;}.bk-bell button{min-height:2.3rem;border-radius:10px;border:2px solid #b98a45;background:#fffaf0;color:#c2410c;font-size:1.05rem;cursor:pointer;padding:0;}.bk-bell button:disabled{opacity:.35;}.bk-bell.is-bad{border-color:#d3202e;}.bk-bell.is-lit .bk-track{background:#ffe39a;}',
    '.bk-track{display:grid;grid-template-rows:repeat(5,1.3rem);background:#efe2c4;border-radius:10px;padding:.15rem;}.bk-track span{display:flex;align-items:center;justify-content:center;font-size:1rem;line-height:1;border-radius:6px;border-bottom:1px dashed #cdb27c;}.bk-track .is-goal{background:#d9b8f5;outline:2px solid #8a2fd0;}',
    '.bk-abc{display:grid;gap:.25rem;}.bk-abc.is-8{grid-template-columns:repeat(8,1fr);}.bk-abc.is-6{grid-template-columns:repeat(7,1fr);}.bk-abc button{min-height:2.45rem;border-radius:9px;border:2px solid #b98a45;background:#fffaf0;color:var(--pink);font:inherit;font-weight:800;font-size:1.2rem;line-height:1;cursor:pointer;padding:0;}.bk-abc button:hover{background:#ffeec4;}.bk-abc .bk-hint{border-color:#8a2fd0;background:#f1e4fb;color:#5b1c91;font-size:1rem;}',
    '.bk-choices.is-end{display:grid;grid-template-columns:1fr 1fr;}.bk-choices.is-end>:not(.is-half){grid-column:1/-1;}',
    '@media (max-width:859px){.bk-code.is-done .bk-sign{width:1.6rem;}.bk-code.is-done .bk-sign i{font-size:.9rem;}.bk-code.is-done .bk-sign b{font-size:1.1rem;line-height:1.3;}.bk-code.is-done{gap:.3rem .8rem;}.bk-abc button{min-height:2.2rem;}.bk-choice.is-half{justify-content:center;}}',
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
    '.bk-pic.is-low{flex-basis:50%;}.bk-sign{width:3.1rem;}.bk-sign i{font-size:1.8rem;}.bk-sign b{font-size:1.9rem;}.bk-cross,.bk-cross.is-tall{--q:2.7rem;}.bk-cross i{font-size:.8rem;}.bk-track{grid-template-rows:repeat(5,1.8rem);}.bk-bell{width:6rem;}.bk-abc button{min-height:2.9rem;font-size:1.35rem;}.bk-chain span{min-width:3.1rem;height:3.1rem;font-size:1.4rem;}',
    '.bk-dial button{min-height:3rem;}.bk-map{width:min(calc(100% - 2.4rem),78rem);margin-inline:auto;border-radius:14px;}.bk-mapbox{width:min(100%,calc((100svh - 19.6rem)*600/560));}.bk-place{font-size:1.05rem;}.bk-place small{font-size:.9rem;}',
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

  function fresh(read) { return { page: 0, items: [], flags: {}, seen: {}, clues: [], match: null, puz: {}, been: {}, mem: {}, won: {}, wonIn: {}, ends: {}, read: !!read, v: 6 }; }
  function load() {
    try {
      var d = JSON.parse(window.localStorage.getItem(KEY) || 'null');
      // chapter 1 was written anew (2026-12-30): whoever was in it starts it again; later chapters go on from their place
      if (d && d.v === 5) { if (d.page >= 200) { d.v = 6; d.puz = {}; } else return fresh(d.read); }
      if (d && d.v === 6 && Array.isArray(d.items) && d.flags && d.seen) return Object.assign(fresh(), d);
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
      if (story && art && !wanted) { if (s.page && story.PAGES[s.page]) show(s.page); else cover(); return; }
      api.screen(1, leave); api.loading('רגע, הספר נפתח…');
      if (wanted) return;
      wanted = true;
      var files = ['cross', 'story', 'art', 'art2', 'ch2', 'ch3'], left = files.length, failed = false;
      files.forEach(function (f) {
        var tag = document.createElement('script');
        tag.src = 'js/book/' + f + '.js'; tag.async = false; // in this order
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

    function chapterOf(n) { return story.CHAPTERS.filter(function (c) { return n >= c.from && n <= c.to; })[0]; }
    function chapterName(c) { return c.name + ': ' + c.title; }
    function placeOf(n) { return story.PLACES.filter(function (p) { return p.pages.some(function (r) { return n >= r[0] && n <= r[1]; }); })[0]; }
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
        el('div', { class: 'bk-title' }, [story.title, el('small', null, chapterName(chapterOf(s.page || 1)))]),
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
        'הולכים תמיד קדימה, ואי אפשר להיכשל. הספר זוכר מה בחרתם ומה אמרתם, והדמויות יתייחסו אליכם בהתאם. גם המקום שלכם נשמר.'];
      lines.push('הכפתור 🔊 למעלה מקריא את הספר בקול.');
      screen([bar(), el('div', { class: 'bk-spread bk-cover' }, [el('figure', { class: 'bk-pic', html: art.scene('square') }),
        el('article', { class: 'bk-text' }, [el('p', { class: 'bk-end' }, story.title)].concat(lines.map(function (t) { return el('p', null, t); }),
          el('div', { class: 'bk-choices' }, el('button', { class: 'bk-choice', type: 'button', onclick: function () { show(story.start); } }, 'מתחילים לקרוא'))))])]);
      listenKeys();
      readNow = function () { read([story.title].concat(lines, 'אפשרות 1: מתחילים לקרוא. במקלדת: מקש 1 בוחר באפשרות הראשונה, 2 בשנייה, ו-0 קורא שוב')); };
      readNow();
    }

    /* ---------- moving on ---------- */
    /* a choice may bring an item (gain), use one up (drop), or need one (need; without it the choice is shown locked, and `why` says so);
       the next page says at once what was gained and what the book will remember (user: choices must change something) */
    var fresh1 = { got: [], note: '' };
    function take(list) { [].concat(list || []).forEach(function (i) { if (!has(i)) { s.items.push(i); fresh1.got.push(story.ITEMS[i]); } }); }
    function lose(list) { s.items = s.items.filter(function (i) { return [].concat(list || []).indexOf(i) === -1; }); }
    function choose(c) {
      lose(c.drop); take(c.gain); if (c.mem) fresh1.note = c.mem[2];
      if (c.mem) s.mem[c.mem[0]] = { v: c.mem[1], note: c.mem[2], ch: story.CHAPTERS.indexOf(chapterOf(s.page)) };
      save(); show(c.to);
    }
    // the chapter's end: what the next one will remember, the newest first
    function remembered(ch) {
      var notes = Object.keys(s.mem).filter(function (k) { return s.mem[k].ch === ch; }).map(function (k) { return s.mem[k].note; });
      Object.keys(s.wonIn[ch] || {}).forEach(function (k) { var R = story.RIVALS[k]; notes.push(s.won[k] ? 'ניצחתם את ' + R.name : R.name + (R.f ? ' ניצחה' : ' ניצח') + ' אתכם'); });
      return notes;
    }

    // ends = { chapter: the page it ended on }: the next chapter opens by it
    function chapterEnd(n) {
      var C = chapterOf(n), ch = story.CHAPTERS.indexOf(C), N = story.CHAPTERS[ch + 1], E = story.PAGES[n].end, notes = remembered(ch).slice(-7);
      s.ends[ch] = n; save();
      var title = 'סוף ' + C.name + ': ' + E.name, head = N ? '📓 הספר יזכור:' : '📓 הספר לא ישכח:';
      var next = N ? 'הדמויות זוכרות אתכם, והסיפור ממשיך בדיוק מכאן.' : 'סוף הספר, תודה שקראתם! בפעם הבאה אפשר לבחור אחרת.';
      var ways = N ? [['ממשיכים ל' + N.name + ': ' + N.title, function () { s.items = ['map']; s.clues = []; show(N.start); }], ['הפסקה. לדף הבית', leave]]
        : [['לדף הבית', leave], ['קוראים שוב מההתחלה', function () { s = fresh(s.read); save(); show(story.start); }]];
      screen([bar(), el('div', { class: 'bk-spread' }, [el('figure', { class: 'bk-pic', html: art.scene(story.PAGES[n].pic) }), el('article', { class: 'bk-text' }, [
        el('p', { class: 'bk-end' }, E.icon + ' ' + title), el('div', { class: 'bk-rule is-notes' }, [el('p', null, head)].concat(notes.map(function (t) { return el('span', null, '• ' + t); }))), el('p', { class: 'bk-new' }, next),
        el('div', { class: 'bk-choices' }, ways.map(function (w) { return el('button', { class: 'bk-choice', type: 'button', onclick: w[1] }, w[0]); }))])])], function () { show(n); });
      listenKeys(); readNow = function () { read([title, head].concat(notes, next, ways.map(function (w, i) { return 'אפשרות ' + (i + 1) + ': ' + w[0]; }))); }; readNow();
    }

    function show(n) {
      var P = story.PAGES[n], first = !s.seen[n] || s.page !== n;
      if (s.page !== n || !s.seen[n]) { // reached now (not reopened)
        lose(P.drop); take(P.gain);
      }
      var got = fresh1.got, noted = fresh1.note; fresh1 = { got: [], note: '' };
      var puzzle = P.cipher || P.cross, doneFlag = 'done' + n, solved = !!(puzzle && s.flags[doneFlag]);
      // a crossword or a clock to tune has the page to itself, after the story (`goFlag`); the back button returns to the story
      var alone = P.tune || (P.cross && !solved), goFlag = 'go' + n, inside = !!(alone && s.flags[goFlag]);
      var text = inside ? [] : solved ? P.done : typeof P.t === 'function' ? P.t(s) : P.t; // before `seen`: a page may speak of an earlier visit
      s.page = n; s.seen[n] = true; save();
      if (got.length || P.end) U.playSound('good');

      var place = placeOf(n); s.been[place.id] = true; save();
      var box = el('div', { class: 'bk-choices' }), say = text.slice(), count = 0;
      var kids = text.map(function (t) { return el('p', null, t); });
      if (result) { kids.unshift(el('p', { class: 'bk-new' }, '🏆 ' + result)); say.unshift(result); result = ''; }
      if (noted && !P.end) { kids.unshift(el('p', { class: 'bk-memo' }, '📓 ' + noted)); say.unshift('הספר יזכור: ' + noted); }
      if (got.length) { kids.push(el('p', { class: 'bk-new' }, 'קיבלתם: ' + got.map(function (g) { return g.icon + ' ' + g.name; }).join(', '))); say.push('קיבלתם: ' + got.map(function (g) { return g.name; }).join(', ')); }
      function add(t, sub, fn, cls, off) {
        var b = el('button', { class: 'bk-choice' + (cls || ''), type: 'button', disabled: !!off, onclick: fn }, el('span', null, [t, sub ? el('small', null, sub) : null]));
        box.appendChild(b); if (!off) say.push('אפשרות ' + (++count) + ': ' + t); return b;
      }

      if (P.end) {
        add('לסיום הפרק', null, function () { chapterEnd(n); });
      } else {
        if (P.riddle) riddle(P.riddle, kids, say);
        if (alone && !inside) add(P.tune ? '⏰ מכוונים את השעון' : '✏️ פותרים את התשבץ', null, function () { s.flags[goFlag] = true; save(); U.playSound('tap'); show(n); });
        else if (P.tune) tune(P.tune, kids, say);
        else if (puzzle) (P.cipher ? cipher : cross)(puzzle, n, solved, kids, say, function () { s.flags[doneFlag] = true; delete s.puz[n]; if (s.clues.indexOf(P.clue) === -1) s.clues.push(P.clue); save(); U.playSound('fixed'); show(n); });
        if (solved) { kids.push(el('p', { class: 'bk-new' }, '📓 נרשם בפנקס: ' + P.clue)); say.push('נרשם בפנקס: ' + P.clue); }
        if (P.game) {
          var G = P.game, M = s.match && s.match.p === n ? s.match : null;
          add(M ? 'ממשיכים במשחק מול ' + story.RIVALS[G.rival].name : G.t, null, function () { matchScreen(G, n); }, ' is-game');
        }
        (puzzle && !solved ? [] : P.c || []).forEach(function (c) { var off = c.need && !has(c.need); add(c.t, off ? c.why : null, function () { choose(c); }, c.talk ? ' is-talk' : '', off); });
      }
      var bag = s.items.filter(function (i) { return i !== 'map'; }); // the map has its own button above
      var pic = el('figure', { class: 'bk-pic' + (P.cold ? ' is-frozen' : '') + ((alone ? inside : puzzle && !solved) ? ' is-low' : ''), html: art.scene(P.pic) }, [
        el('span', { class: 'bk-where' }, (place ? place.icon + ' ' + place.name + ' · ' : '') + 'עמוד ' + n),
        inside ? el('button', { class: 'bk-again', type: 'button', onclick: function () { delete s.flags[goFlag]; save(); show(n); } }, '📖 לסיפור') : null,
        bag.length ? el('span', { class: 'bk-bag', role: 'img', 'aria-label': 'בתיק: ' + bag.map(function (i) { return story.ITEMS[i].name; }).join(', ') }, bag.map(function (i) { return el('span', { title: story.ITEMS[i].name }, story.ITEMS[i].icon); })) : null]);
      screen([bar(), el('div', { class: 'bk-spread' }, [pic, el('article', { class: 'bk-text', tabindex: '-1' }, kids.concat(box.children.length ? box : null, el('div', { class: 'bk-num' }, 'עמוד ' + n)))])], inside ? function () { delete s.flags[goFlag]; save(); show(n); } : null, true);
      if (P.riddle) listenDigits(); else if (puzzle && !solved && (inside || !alone)) document.addEventListener('keydown', onKey = puzzleKey); else listenKeys();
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

    /* ---------- a riddle: a number to find; solving it opens the way (user, 2026-12-30: no turning to a page number) ---------- */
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
      var out = el('b', null, ''), goBtn = el('button', { class: 'bk-go', type: 'button', disabled: true, onclick: function () { press('go'); } }, 'בדיקה');
      var line = el('p', { class: 'bk-new', role: 'status', hidden: true });
      var hintBtn = el('button', { class: 'bk-hint', type: 'button', onclick: function () {
        if (hint < R.hints.length) { tell('רמז: ' + R.hints[hint++]); if (hint === R.hints.length) hintBtn.textContent = 'פתרון'; }
        else { num = String(R.answer); draw(); tell('התשובה היא ' + R.answer + '. לחצו "בדיקה".'); }
      } }, 'רמז');
      function tell(t) { line.hidden = false; line.textContent = t; read([t]); }
      function draw() { out.textContent = num || '__'; goBtn.disabled = !num; }
      press = function (k) {
        if (k === 'del') num = num.slice(0, -1);
        else if (k === 'go') {
          if (!num) return;
          if (Number(num) === R.answer) { U.playSound('good'); choose({ to: R.to || R.answer }); return; }
          tries++; U.playSound('bad'); num = '';
          tell(tries === 1 ? 'זה לא המספר. נסו שוב, אין מה להפסיד.' : 'גם לא זה. אולי רמז?');
        } else if (num.length < 3) { num += k; read([k]); }
        draw();
      };
      var keys = ['1', '2', '3', '4', '5', 'del', '6', '7', '8', '9', '0', ''].map(function (k) {
        return k === '' ? null : el('button', { type: 'button', 'aria-label': k === 'del' ? 'מחיקה' : k, style: k === 'del' ? { gridRow: '1 / span 2', gridColumn: '6' } : null, onclick: function () { press(k); } }, k === 'del' ? '⌫' : k);
      });
      if (R.chain) kids.push(el('div', { class: 'bk-chain', role: 'img', 'aria-label': 'שרשרת המספרים: ' + R.chain.join(', ') + ', ומה הלאה?' }, R.chain.concat('?').map(function (x) { return el('span', { class: x === '?' ? 'is-q' : '' }, String(x)); })));
      kids.push(el('p', { class: 'bk-ask' }, R.ask), line,
        el('div', { class: 'bk-turnto' }, [el('output', null, ['התשובה:', out]), goBtn, hintBtn]), el('div', { class: 'bk-dial' }, keys));
      if (R.chain) say.push('המספרים: ' + R.chain.join(', ')); say.push(R.ask); if (R.seen) { say.push('בתמונה: ' + R.seen); kids.push(el('p', { class: 'bk-sr' }, 'בתמונה: ' + R.seen)); } // for a screen reader
      say.push('מקישים את המספר, ואז לוחצים בדיקה');
      draw();
    }

    /* ---------- tuning a clock: three little bells, each at one of five heights, must ring like the tune that is remembered.
       It is played by ear; the first hint also shows the tune as a drawing, for whoever does not hear well ---------- */
    var TONES = [330, 392, 494, 587, 740], PLACE = ['הראשון', 'האמצעי', 'האחרון'], audio = null;
    function ring(f, at) {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
        [1, 2.76].forEach(function (k, i) { // a small bell: the note, and a short high overtone
          var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
          o.frequency.value = f * k; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(i ? 0.06 : 0.3, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + (i ? 0.25 : 0.75));
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.8);
        });
      } catch (e) { /* no sound here: the drawing still helps */ }
    }
    function tune(R, kids, say) {
      var now = (typeof R.start === 'function' ? R.start(s) : R.start).slice(), eye = false, red = -1, busy = 0, note = teller();
      var cols = now.map(function (_, i) {
        var up = el('button', { type: 'button', onclick: function () { turnBell(i, 1); } }, '▲'), down = el('button', { type: 'button', onclick: function () { turnBell(i, -1); } }, '▼');
        var track = el('div', { class: 'bk-track' }, [4, 3, 2, 1, 0].map(function () { return el('span'); }));
        return { up: up, down: down, track: track, el: el('div', { class: 'bk-bell' }, [up, track, down]) };
      });
      function draw(lit) {
        cols.forEach(function (c, i) {
          c.el.className = 'bk-bell' + (i === red ? ' is-bad' : '') + (i === lit ? ' is-lit' : '');
          [].forEach.call(c.track.children, function (x, k) { var h = 4 - k; x.textContent = h === now[i] ? '🔔' : ''; x.className = eye && h === R.notes[i] ? 'is-goal' : ''; });
          c.up.disabled = now[i] === 4; c.down.disabled = now[i] === 0;
          c.up.setAttribute('aria-label', 'הפעמון ' + PLACE[i] + ', גובה ' + (now[i] + 1) + ' מתוך 5. להגביה'); c.down.setAttribute('aria-label', 'הפעמון ' + PLACE[i] + ', גובה ' + (now[i] + 1) + ' מתוך 5. להנמיך');
        });
      }
      function turnBell(i, d) { now[i] = Math.max(0, Math.min(4, now[i] + d)); red = -1; note.say(''); ring(TONES[now[i]], 0); draw(i); }
      function play(list, show) {
        var my = ++busy; U.stopSpeaking();
        list.forEach(function (h, i) { ring(TONES[h], i * 0.6); if (show) setTimeout(function () { if (busy === my) draw(i); }, i * 600); });
        setTimeout(function () { if (busy === my) draw(); }, 1900);
      }
      function wrong() { return now.map(function (h, i) { return h === R.notes[i] ? -1 : i; }).filter(function (i) { return i >= 0; }); }
      function check() {
        var w = wrong(), here = s.page; play(now, true);
        if (w.length) { note.say(w.length === 1 ? 'כמעט! פעמון אחד עוד לא נשמע נכון.' : 'עוד לא. הקשיבו שוב לשתי המנגינות, והשוו.'); return; }
        note.say(R.right); setTimeout(function () { if (s.page === here && note.el.isConnected) { U.playSound('fixed'); choose({ to: R.to }); } }, 1900);
      }
      function hint() {
        var w = wrong();
        if (!eye) { eye = true; draw(); note.say('רמז: הריבוע הסגול מראה לאיזה גובה כל פעמון צריך להגיע.'); return; }
        if (!w.length) { note.say('כל הפעמונים במקום. לחצו "' + R.go + '".'); return; }
        if (red === w[0]) { now[red] = R.notes[red]; note.say('הפעמון ' + PLACE[red] + ' במקום.'); red = -1; draw(); return; }
        red = w[0]; draw(); note.say('הפעמון ' + PLACE[red] + ' ' + (now[red] < R.notes[red] ? 'נמוך מדי. לחצו ▲' : 'גבוה מדי. לחצו ▼'));
      }
      kids.push(el('p', { class: 'bk-ask' }, R.ask), el('div', { class: 'bk-tunebtns' }, [
        el('button', { type: 'button', onclick: function () { play(R.notes); note.say('כך שרה ' + R.from + '.'); } }, R.icon + ' ' + R.from), el('button', { type: 'button', onclick: function () { play(now, true); note.say(''); } }, '⏰ השעון'),
        el('button', { class: 'bk-hint', type: 'button', onclick: hint }, 'רמז')]),
        el('div', { class: 'bk-tune' }, cols.map(function (c) { return c.el; })), note.el, el('div', { class: 'bk-turnto' }, el('button', { class: 'bk-go is-wide', type: 'button', onclick: check }, R.go)));
      say.push(R.ask, 'הכפתור ' + R.from + ' משמיע את המנגינה הנכונה, והכפתור השעון משמיע מה כיוונתם');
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

    /* a small real crossword, clues across and down (js/book/cross.js); the coloured squares, row by row, spell the secret word */
    function cross(C, n, solved, kids, say, win) {
      var X = BG.BookCross[C.word], val = s.puz[n] || {}, bad = {}, note = teller(), at = 0, pos = 0, starts = [], ran = 0, ranAt = '';
      function secret(give) { return el('div', { class: 'bk-secret', role: 'img', 'aria-label': 'המילה הסודית' }, [el('b', null, 'המילה הסודית:')].concat(X.key.map(function (k, i) { return el('span', null, give ? C.word[i] : val[k[0] + ',' + k[1]] || ''); }))); }
      if (solved) { kids.push(secret(true)); say.push('המילה הסודית: ' + C.word); return; }
      X.words.forEach(function (w) { var k = w[1] + ',' + w[2]; if (starts.indexOf(k) === -1) starts.push(k); }); // they are in reading order
      var words = X.words.map(function (w) {
        return { w: plainWord(w[0]), q: w[4], down: !!w[3], no: starts.indexOf(w[1] + ',' + w[2]) + 1, k: w[0].split('').map(function (l, i) { return w[3] ? (w[1] + i) + ',' + w[2] : w[1] + ',' + (w[2] + i); }) };
      }).sort(function (a, b) { return a.down - b.down || a.no - b.no; });
      var cells = {}, keys = X.key.map(function (k) { return k[0] + ',' + k[1]; });
      function right(x) { return x.k.every(function (k, i) { return val[k] === x.w[i]; }); }
      function full(x) { return x.k.every(function (k) { return val[k]; }); }
      function locked(k) { return words.some(function (x) { return x.k.indexOf(k) !== -1 && right(x); }); }
      function gap(x) { for (var i = 0; i < x.k.length; i++) if (!val[x.k[i]]) return i; for (i = 0; i < x.k.length; i++) if (!locked(x.k[i])) return i; return 0; }
      function dir(x) { return x.down ? 'מאונך' : 'מאוזן'; }
      var grid = el('div', { class: 'bk-cross' + (X.rows > 5 ? ' is-tall' : ''), style: { gridTemplateColumns: 'repeat(' + X.cols + ', auto)' } }), box = el('div');
      words.forEach(function (x) { x.k.forEach(function (k) {
        if (cells[k]) return; var rc = k.split(',');
        var no = starts.indexOf(k), b = el('b'), t = el('button', { type: 'button', style: { gridRow: String(+rc[0] + 1), gridColumn: String(+rc[1] + 1) }, onclick: function () { press1(k); } }, [no >= 0 ? el('i', { 'aria-hidden': 'true' }, String(no + 1)) : null, b]);
        cells[k] = { t: t, b: b }; grid.appendChild(t);
      }); });
      var clue = el('p', { class: 'bk-ask' });
      function step(d) { return function () { go((at + d + words.length) % words.length); }; }
      var line = el('div', { class: 'bk-clue' }, [el('button', { type: 'button', 'aria-label': 'ההגדרה הקודמת', onclick: step(-1) }, '▶'), clue, el('button', { type: 'button', 'aria-label': 'ההגדרה הבאה', onclick: step(1) }, '◀')]);
      function told() { var x = words[at]; return [dir(x) + ' ' + x.no, x.q, x.w.length + ' אותיות']; }
      function go(i, p) { at = i; pos = p === undefined ? gap(words[i]) : p; note.say(''); draw(); read(told()); }
      // a square of two words: a second press turns from across to down
      function press1(k) {
        var mine = words.map(function (x, i) { return i; }).filter(function (i) { return words[i].k.indexOf(k) !== -1; });
        var i = words[at].k[pos] === k && mine.length > 1 ? mine.filter(function (x) { return x !== at; })[0] : mine.indexOf(at) !== -1 ? at : mine.filter(function (x) { return !right(words[x]); })[0];
        if (i === undefined) i = mine[0]; go(i, words[i].k.indexOf(k));
      }
      function draw() {
        var x = words[at];
        Object.keys(cells).forEach(function (k) {
          var c = cells[k], v = val[k] || '';
          c.b.textContent = v; c.t.className = (keys.indexOf(k) !== -1 ? 'is-key ' : '') + (locked(k) ? 'is-ok ' : '') + (x.k.indexOf(k) !== -1 ? 'is-row ' : '') + (x.k[pos] === k ? 'is-on ' : '') + (bad[k] ? 'is-bad' : '');
          var rc = k.split(','); c.t.setAttribute('aria-label', 'שורה ' + (+rc[0] + 1) + ', משבצת ' + (+rc[1] + 1) + ': ' + (v || 'ריק'));
        });
        clue.innerHTML = ''; clue.appendChild(el('b', null, dir(x) + (x.down ? ' ↓ ' : ' ← ') + x.no + ': ')); clue.appendChild(document.createTextNode(x.q + ' (' + x.w.length + ')'));
        box.innerHTML = ''; box.appendChild(secret());
      }
      function after() { // a word was filled
        if (words.every(right)) { win(); return true; }
        if (right(words[at])) { U.playSound('good'); for (var k = 1; k < words.length; k++) { var i = (at + k) % words.length; if (!right(words[i])) { go(i); return true; } } }
        note.say('המילה מלאה, אבל היא לא מתאימה להגדרה. אפשר למחוק ולנסות שוב.'); return false;
      }
      function put(l) {
        var x = words[at], k = x.k[pos], i; note.say('');
        if (right(x)) return;
        if (!l) {
          if (!val[k] || locked(k)) for (i = pos - 1; i >= 0; i--) if (!locked(x.k[i])) { pos = i; break; }
          k = x.k[pos]; if (!locked(k)) { delete val[k]; delete bad[k]; }
        } else {
          // the cursor skips letters that a crossing word has already filled; whoever types the whole word types them too: let them pass
          if (ranAt !== at + ',' + pos) { ranAt = at + ',' + pos; for (ran = pos; ran > 0 && locked(x.k[ran - 1]); ran--); }
          if (ran < pos && l !== x.w[pos] && l === val[x.k[ran]]) { ran++; read([l]); return; }
          if (locked(k)) { for (i = pos + 1; i < x.k.length && locked(x.k[i]); i++); if (i >= x.k.length) i = gap(x); pos = i; k = x.k[i]; } // that letter is already right
          val[k] = l; delete bad[k]; read([l]);
        }
        s.puz[n] = val; save(); U.playSound('tap');
        if (l) { if (full(x)) { if (after()) return; } else { for (i = pos + 1; i < x.k.length && val[x.k[i]]; i++); pos = i < x.k.length ? i : gap(x); } }
        draw();
      }
      function hint() {
        var x = words[at], wrong = x.k.filter(function (k, i) { return val[k] && val[k] !== x.w[i]; });
        if (wrong.length && !wrong.every(function (k) { return bad[k]; })) { wrong.forEach(function (k) { bad[k] = true; }); pos = x.k.indexOf(wrong[0]); draw(); note.say(wrong.length === 1 ? 'האות שבאדום לא מתאימה.' : 'האותיות שבאדום לא מתאימות.'); return; }
        if (right(x)) { after(); return; }
        var i = wrong.length ? x.k.indexOf(wrong[0]) : gap(x); val[x.k[i]] = x.w[i]; delete bad[x.k[i]]; s.puz[n] = val; save(); pos = i;
        if (full(x) && after()) return;
        if (!full(x)) pos = gap(x); draw(); note.say('האות ' + (i + 1) + ' היא ' + x.w[i] + '.');
      }
      for (at = 0; at < words.length - 1 && right(words[at]); at++); pos = gap(words[at]);
      kids.push(grid, box, line, note.el, letters(ABC.split(''), 'is-8', put, hint));
      say.push.apply(say, told().concat('כותבים במקלדת. הכפתור ההגדרה הבאה עובר למילה אחרת'));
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
    function ended(G, won) { s.match = null; s.won[G.rival] = won; var ch = story.CHAPTERS.indexOf(chapterOf(s.page)); s.wonIn[ch] = s.wonIn[ch] || {}; s.wonIn[ch][G.rival] = true; save(); show(won ? G.win : G.lose); }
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
      save();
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
      var C = chapterOf(s.page), pins = story.PLACES.filter(function (p) { return story.CHAPTERS[p.ch] === C; }).map(function (p) {
        var been = !!s.been[p.id], known = been;
        return el('div', { class: 'bk-place' + (p === here ? ' is-here' : '') + (been ? ' is-been' : ''), role: 'img', style: { left: p.x + '%', top: p.y + '%' }, 'aria-label': (known ? p.name + ', הייתם כאן' : 'מקום שעוד לא גיליתם') + (p === here ? '. אתם כאן' : '') },
          [el('i', null, known ? p.icon : '❓'), known ? p.name : 'עוד לא ידוע', el('small', null, p === here ? 'אתם כאן' : been ? '✓ הייתם' : 'מחכה לכם')]);
      });
      var notes = el('div', { class: 'bk-notes' }, [el('b', null, '📓 הפנקס')].concat(s.clues.length ? s.clues.map(function (c) { return el('span', null, c); }) : el('span', null, 'עוד לא מצאתם רמזים.')));
      screen([bar(true), el('div', { class: 'bk-map' }, [line, el('div', { class: 'bk-mapbox', html: art.maps[C.map]() }, pins), notes,
        el('div', { class: 'bk-choices' }, el('button', { class: 'bk-choice', type: 'button', onclick: function () { show(s.page); } }, 'חוזרים לעמוד ' + s.page))])], function () { show(s.page); });
      listenKeys();
      readNow = function () { read([line.textContent, 'בפנקס'].concat(s.clues.length ? s.clues : 'עוד לא מצאתם רמזים', 'אפשרות 1: חוזרים לסיפור')); };
      readNow();
    }

    /* the site's settings: start the book again (user, 2026-12-26: this belongs in the settings). Always there, so it can be found.
       done() = redraw the screen behind the settings */
    function settings(done) {
      var box = el('div', { class: 'bk-reset' }), line = el('p', { class: 'settings-hint', role: 'status' });
      function btn(t, cls, fn) { return el('button', { class: 'btn btn-sm ' + cls, type: 'button', onclick: fn }, t); }
      function set(text, kids) { line.textContent = text; box.innerHTML = ''; kids.forEach(function (k) { box.appendChild(k); }); }
      function first() {
        if (!s.page) { set('עוד לא התחלתם לקרוא. אחרי שתתחילו, אפשר יהיה לחזור מכאן להתחלה.', []); return; }
        set('אתם בעמוד ' + s.page + '.', [btn('להתחיל מההתחלה', 'btn-secondary', function () {
          set('להתחיל את הספר מההתחלה? הספר ישכח מה בחרתם.', [btn('לא', 'btn-secondary', first), btn('כן, מההתחלה', 'btn-quiet', function () {
            s = fresh(s.read); save(); set('הספר יתחיל מההתחלה.', []); done();
          })]);
        })]);
      }
      first();
      return [line, box];
    }

    return { homeButton: homeButton, open: open, settings: settings };
  }
  BG.Book = { create: create };
})();
