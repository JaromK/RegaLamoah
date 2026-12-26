/*
 * רגע למוח — core runtime.
 * Games register with BrainGames.register({...}) and receive a `ctx` helper
 * object when started. See GAME_API.md for the full contract.
 */
(function () {
  'use strict';

  var registry = [];
  var injectedCss = {};

  var SKILLS = {
    memory:    { label: 'זיכרון', hue: 'memory' },
    attention: { label: 'קשב וריכוז', hue: 'attention' },
    logic:     { label: 'חשיבה והיגיון', hue: 'logic' },
    math:      { label: 'חשבון', hue: 'math' }, // split from "חשיבה וחשבון" (user: too many games in one group)
    words:     { label: 'מילים', hue: 'words' }, // split from "שפה" (user, 2026-12-17: at most 10 games in a group)
    language:  { label: 'שפה וידע', hue: 'language' },
    perception: { label: 'תפיסה מרחבית', hue: 'perception' },
    executive: { label: 'תכנון וגמישות', hue: 'executive' },
    grid:      { label: 'תשבצי היגיון', hue: 'grid' }, // split from "חשיבה והיגיון" (at most 10 a group)
    daily:     { label: 'בחיי היום־יום', hue: 'daily' }, // money, time, plans and ways from math, planning and logic
    fun:       { label: 'משחקים לכיף', hue: 'fun' }, // the well-known classic games (user request)
    classic:   { label: 'פאזלים קלאסיים', hue: 'classic' } // split from "משחקים לכיף" and "תפיסה מרחבית"
  };

  /* Games with "לימוד הכללים" (a guided first round) skip their very easy first levels (user request): the player's
     level 1 is the game's old level k, and 1–50 spread over k–50. gameLevel() turns the player's level into the level
     the game's own tables use; saved levels moved once (state.moved['learn-1']). */
  var LEARN_SHIFT = {
    'bridges': 4, 'peg-solitaire': 4, 'greater-less': 2, 'math-cages': 5, 'truth-lies': 5, 'crowns': 6, 'hitori': 6, 'ships': 6,
    'two-colors': 7, 'skyscrapers': 7, 'treasures': 7, 'kakuro': 7, 'mancala': 9,
    'mental-math': 6, 'number-series': 5, 'bigger-sum': 5, 'clock-time': 4, 'fractions': 4, 'gematria': 3, 'split-evenly': 5,
    'balance-scale': 4,
    'odd-one-out': 4, 'synonyms': 4, 'proverbs': 4, 'analogies': 4, 'color-word': 4, 'middle-arrow': 4, 'mirror-image': 4, 'rotate-shape': 4, 'cube-count': 4,
    'photo-pick': 4, 'unique-one': 4, 'count-items': 4, 'fit-piece': 4, 'shop-change': 4,
    'face-names': 4, 'story-recall': 3, 'whats-new': 4, 'shopping-list': 4, 'grid-memory': 4, 'memory-pairs': 4, 'sequence-lights': 4, 'phone-number': 4,
    'what-is-this': 4, 'photo-name': 4, 'word-scramble': 4, 'guess-word': 4, 'opposites': 4, 'symbol-search': 4, 'seven-boom': 3,
    'lights-out': 4, 'hanoi': 3, 'sliding-puzzle': 3, 'water-pour': 4,
    'dot-trail': 4, 'nonogram': 4, 'who-lives-where': 4, 'mystery': 4,
    'code-breaker': 4,
    'secret-message': 3, 'word-search': 4,
    'crossword': 3, 'jigsaw': 3, 'maze': 4,
    'bumper-path': 4, 'route-arrows': 4, 'brain-shift': 4,
    'trios': 4, 'daily-order': 4, 'delivery-route': 4,
    'pill-box': 3, 'appointments': 4, 'target-number': 4,
    'word-points': 4, 'eretz-ir': 3, 'block-rows': 3, 'tangram': 3
  };
  var FIRST_BATCH = ['bridges', 'peg-solitaire', 'greater-less', 'math-cages', 'truth-lies', 'crowns', 'hitori', 'ships',
    'two-colors', 'skyscrapers', 'treasures', 'kakuro', 'mancala']; // moved together under the old flag 'learn-1'
  function gameLevel(id, L) {
    var k = LEARN_SHIFT[id];
    if (!k || L > 50) return L; // 51–100 are the game's own new levels, the same on both scales
    return Math.max(1, Math.min(50, Math.round(k + (L - 1) * (50 - k) / 49)));
  }
  function fromOldLevel(id, old) {
    var k = LEARN_SHIFT[id];
    return Math.max(1, Math.min(50, Math.round(1 + (old - k) * 49 / (50 - k))));
  }

  /* "לימוד הכללים" for a question game: the rules, then the right answer marked on the board. The game, in a guided
     round (ctx.tutorial), puts data-tut="answer" on the right choice, and may put data-tut-say (the question in words)
     and data-tut-why (why it is right) on its board or on the answer. The guided round ends with these steps. */
  function answerTutorial(rules, ask, why, opts) {
    opts = opts || {};
    function attr(b, name) {
      var a = b.querySelector('[data-tut="answer"]');
      return (a && a.getAttribute(name)) || b.getAttribute(name) || '';
    }
    var steps = [];
    if (rules) steps.push({ say: rules, show: opts.show || null });
    steps.push({
      say: function (b) { return attr(b, 'data-tut-say') || ask; },
      tap: '[data-tut="answer"]',
      why: function (b) {
        var a = b.querySelector('[data-tut="answer"]');
        return attr(b, 'data-tut-why') || (typeof why === 'function' ? why(a ? a.textContent.trim() : '', b) : why) || 'נכון!';
      }
    });
    return { level: opts.level || 1, free: true, steps: (opts.before || []).concat(steps).concat(opts.after || []) };
  }

  /* "לימוד הכללים" for a memory game: the rules; look and remember, then the "זכרתי" button (data-tut="go", maybe
     several, like "הבא"); then the right answer(s) (data-tut="answer"; several with opts.multi). */
  function memoryTutorial(rules, look, ask, why, opts) {
    opts = opts || {};
    var steps = (opts.before || []).concat([
      { say: rules },
      { say: look, tap: function (b) {
          return b.querySelector('[data-tut="go"]') || [].filter.call(b.querySelectorAll('button'), function (x) {
            return !x.disabled && /זכרתי|^הבא$|^לשאלות$|^התחלה$|^מוכנים$/.test(x.textContent.trim());
          })[0];
        }, wait: function (b) { return !!b.querySelector('[data-tut="answer"]'); } },
      { say: ask, tap: '[data-tut="answer"]', multi: !!opts.multi, why: why }
    ]).concat(opts.after || []);
    return { level: opts.level || 1, free: true, steps: steps };
  }

  /* "לימוד הכללים" for a puzzle with a solver: the rules, then the player makes the moves the game marks
     (root.__tutNext() = the element to tap next, or null when there is nothing left), with a word on each. */
  function followTutorial(rules, say, why, opts) {
    opts = opts || {};
    function next(b) { return b.__tutNext ? b.__tutNext() : null; }
    // the game may say why the marked move is right (root.__tutSay()); the bubble follows each move
    function sayNow(b) { var t = null; try { t = b.__tutSay ? b.__tutSay() : null; } catch (e) { t = null; } return t || say; }
    return { level: opts.level || 1, free: opts.free !== false, steps: [{ say: rules }].concat(opts.before || []).concat([
      { say: sayNow, tap: next, wait: function (b) { return !next(b); }, why: why }
    ]) };
  }

  var MIN_LEVEL = 1;
  var MAX_LEVEL = 50;      // the usual top level
  var MAX_GAME_LEVEL = 100; // a game may set maxLevel up to this (games get levels 51–100 one by one: maxLevel: 100)
  var START_LEVEL = 1; // new players start at level 1 (user, 2026-12-17: was 3)
  var SILVER_LEVEL = 20; // winning this level earns the silver trophy
  /* Rewards, lowest first: winning the level earns it (user 2026-12-03: medals in the early stages, trophies later).
     metal = its colour. A game that stops before level 50 gives the first trophy when its top level is won. */
  var TROPHIES = [
    { kind: 'm10',  level: 10,  type: 'medal',  metal: 'bronze',   label: 'מדליית ארד' },
    { kind: 'm20',  level: 20,  type: 'medal',  metal: 'silver',   label: 'מדליית כסף' },
    { kind: 'm30',  level: 30,  type: 'medal',  metal: 'gold',     label: 'מדליית זהב' },
    { kind: 'm40',  level: 40,  type: 'medal',  metal: 'platinum', label: 'מדליית פלטינה' },
    { kind: 't50',  level: 50,  type: 'trophy', metal: 'silver',   label: 'גביע כסף' },
    { kind: 't70',  level: 70,  type: 'trophy', metal: 'gold',     label: 'גביע זהב' },
    { kind: 't85',  level: 85,  type: 'trophy', metal: 'platinum', label: 'גביע פלטינה' },
    { kind: 't100', level: 100, type: 'trophy', metal: 'diamond',  label: 'גביע יהלום' }
  ];
  var SHORT_GAMES = ['ball-tower', 'word-links']; // stop at level 20 (user decision)

  /* Levels are grouped into named stages shown on the level path. */
  var STAGES = [
    { from: 1,  to: 5,  name: 'צעדים ראשונים' },
    { from: 6,  to: 10, name: 'מתחממים' },
    { from: 11, to: 15, name: 'בכושר' },
    { from: 16, to: 20, name: 'אלופים' },
    { from: 21, to: 25, name: 'מומחים' },
    { from: 26, to: 30, name: 'אגדות' },
    // only games with more than 30 levels reach these
    { from: 31, to: 35, name: 'כוכבים' },
    { from: 36, to: 40, name: 'גאונים' },
    { from: 41, to: 45, name: 'מאסטרים' },
    { from: 46, to: 50, name: 'שיאנים' },
    // levels 51–100 (games get them one by one)
    { from: 51, to: 55, name: 'פורצי דרך' },
    { from: 56, to: 60, name: 'חדי מחשבה' },
    { from: 61, to: 65, name: 'מבריקים' },
    { from: 66, to: 70, name: 'חכמי חכמים' },
    { from: 71, to: 75, name: 'וירטואוזים' },
    { from: 76, to: 80, name: 'אלופי על' },
    { from: 81, to: 85, name: 'בלתי נעצרים' },
    { from: 86, to: 90, name: 'אגדות חיות' },
    { from: 91, to: 95, name: 'פסגת ההר' },
    { from: 96, to: 100, name: 'גדולי הדור' }
  ];

  function stageOf(level) {
    for (var i = 0; i < STAGES.length; i++) if (level <= STAGES[i].to) return STAGES[i];
    return STAGES[STAGES.length - 1];
  }

  /* ---------- storage (always fail-safe) ---------- */
  var STORE_KEY = 'rega-lamoach-v1';
  var STATE_VERSION = 3;
  var memoryFallback = null;

  function loadState() {
    var base = {
      version: STATE_VERSION, name: '', welcomed: false,
      levels: {}, best: {}, trophies: {}, history: {}, prefs: { sound: true, bigText: false, timer: false },
      recent: {}, // names, animals and stories each game used lately (ctx.fresh), so the next rounds bring others
      saved: {}, // a game in progress, by game id, to come back to (בניינים)
      moved: { 'shadow-match-10': true, 'learn-1': true, fresh: true, rewards: true }, // a new player has nothing to move // level renumberings already applied (a new player needs none)
      tutored: {} // games whose "לימוד הכללים" (guided first round) the player has done
    };
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        base.name = parsed.name || '';
        base.welcomed = !!parsed.welcomed;
        base.levels = parsed.levels || {};
        base.best = parsed.best || {};
        base.trophies = parsed.trophies || {};
        base.history = parsed.history || {};
        base.recent = parsed.recent && typeof parsed.recent === 'object' ? parsed.recent : {};
        base.saved = parsed.saved && typeof parsed.saved === 'object' ? parsed.saved : {};
        base.tutored = parsed.tutored && typeof parsed.tutored === 'object' ? parsed.tutored : {};
        // one-time moves of saved levels when a game's levels were renumbered
        base.moved = parsed.moved && typeof parsed.moved === 'object' ? parsed.moved : {};
        if (!base.moved['shadow-match-10']) { // "איזה צל?": old level 11 is the new level 1
          if (base.levels['shadow-match']) base.levels['shadow-match'] = Math.max(1, base.levels['shadow-match'] - 10);
          if (base.best['shadow-match']) base.best['shadow-match'] = Math.max(1, base.best['shadow-match'] - 10);
          base.moved['shadow-match-10'] = true;
        }
        // the games that got "לימוד הכללים": their easy first levels are gone; each game's saved level moves once
        Object.keys(LEARN_SHIFT).forEach(function (id) {
          if (base.moved.fresh || base.moved['learn:' + id] || (base.moved['learn-1'] && FIRST_BATCH.indexOf(id) !== -1)) return;
          if (base.levels[id]) base.levels[id] = fromOldLevel(id, base.levels[id]);
          if (base.best[id]) base.best[id] = fromOldLevel(id, base.best[id]);
          base.moved['learn:' + id] = true;
        });
        base.prefs = Object.assign(base.prefs, parsed.prefs || {});
        if ((parsed.version || 1) < 2) {
          // v1 used levels 1–10; the same difficulty now sits on a 1–20 scale
          Object.keys(base.levels).forEach(function (id) {
            base.levels[id] = Math.round(1 + (base.levels[id] - 1) * 14 / 9);
          });
          base.welcomed = Object.keys(base.history).length > 0;
        }
        Object.keys(base.levels).forEach(function (id) {
          base.best[id] = Math.max(base.best[id] || 1, base.levels[id]);
        });
        // Trophies: { silver: date, gold: date }. Before 30 levels a trophy was a date string
        // earned at level 20, which is now the silver trophy.
        Object.keys(base.trophies).forEach(function (id) {
          var t = base.trophies[id];
          if (typeof t === 'string') base.trophies[id] = { silver: t };
          else if (!t || typeof t !== 'object') delete base.trophies[id];
        });
        if ((parsed.version || 1) < 3) {
          // the photo games gave gold at level 50, which is now the diamond trophy
          ['photo-name', 'photo-pick'].forEach(function (id) {
            var t = base.trophies[id];
            if (t && t.gold && !t.diamond) t.diamond = t.gold;
          });
        }
        // medals and trophies (2026-12-03): the old trophies of levels 20 / 30 / 40 are the medals of those levels,
        // the diamond of level 50 is the silver trophy of 50; a game that stops at 20 gave gold there: its trophy
        if (!base.moved.rewards) {
          var OLD = { silver: 'm20', gold: 'm30', platinum: 'm40', diamond: 't50' };
          Object.keys(base.trophies).forEach(function (id) {
            var t = base.trophies[id], n = {};
            Object.keys(t).forEach(function (k) {
              var nk = OLD[k] ? (SHORT_GAMES.indexOf(id) !== -1 && k === 'gold' ? 't50' : OLD[k]) : k;
              n[nk] = t[k];
            });
            base.trophies[id] = n;
          });
          base.moved.rewards = true;
        }
      }
    } catch (e) {
      if (memoryFallback) return memoryFallback;
    }
    return base;
  }

  function saveState(state) {
    memoryFallback = state;
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  /* ---------- dates & seeded randomness ---------- */
  function dateKey(d) {
    d = d || new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    rng = rng || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function randInt(min, max, rng) {
    rng = rng || Math.random;
    return min + Math.floor(rng() * (max - min + 1));
  }

  function pick(arr, rng) {
    rng = rng || Math.random;
    return arr[Math.floor(rng() * arr.length)];
  }

  /* ---------- DOM helper ---------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'style' && typeof v === 'object') {
          Object.keys(v).forEach(function (p) {
            // custom properties (--cols) are only settable through setProperty
            if (p.slice(0, 2) === '--') node.style.setProperty(p, v[p]);
            else node.style[p] = v[p];
          });
        }
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else if (v === true) node.setAttribute(k, '');
        else node.setAttribute(k, v);
      });
    }
    if (children !== undefined && children !== null) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c === null || c === undefined || c === false) return;
        node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
      });
    }
    return node;
  }

  /* ---------- sound (gentle tones) ---------- */
  var audioCtx = null;
  function tone(freq, duration, delay, type, vol) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var t0 = audioCtx.currentTime + (delay || 0);
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t0); osc.stop(t0 + duration + 0.05);
    } catch (e) { /* audio unavailable */ }
  }

  var soundEnabled = function () { return BrainGames.state.prefs.sound; };

  function playSound(kind, note) {
    if (!soundEnabled()) return;
    if (kind === 'good') { tone(660, 0.18); tone(880, 0.28, 0.12); }
    else if (kind === 'fixed') { tone(523, 0.16, 0, 'sine', 0.16); tone(659, 0.16, 0.11, 'sine', 0.16); tone(880, 0.34, 0.22, 'sine', 0.17); } // solved after a fix: warm, rising
    else if (kind === 'bad') { tone(300, 0.3, 0, 'triangle'); }
    else if (kind === 'done') { tone(523, 0.2); tone(659, 0.2, 0.15); tone(784, 0.4, 0.3); }
    else if (kind === 'win') { // a level won: a quick happy run up, a little skip, and a bright major chord ("ta-da!")
      [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.27]].forEach(function (n) { tone(n[0], 0.16, n[1], 'triangle', 0.2); });
      tone(784, 0.1, 0.45, 'triangle', 0.18); tone(1047, 0.1, 0.56, 'triangle', 0.2);
      [1047, 1319, 1568].forEach(function (f) { tone(f, 0.9, 0.7, 'triangle', 0.11); });
      tone(523, 0.9, 0.7, 'sine', 0.12);
    }
    else if (kind === 'tap') { tone(520, 0.08); }
    else if (kind === 'note') { tone(note || 440, 0.45); }
  }

  /* ---------- speech (Hebrew voice when available) ---------- */
  function hebrewVoice() {
    if (!('speechSynthesis' in window)) return null;
    var voices = (window.speechSynthesis.getVoices() || []).filter(function (v) { return /^(he|iw)/i.test(v.lang); });
    return voices.filter(isMan)[0] || voices[0] || null; // a man's voice where there is one (user, 2026-12-26)
  }
  // the known men among the Hebrew voices: Avri (Edge) and Asaf (Windows)
  function isMan(v) { return /avri|asaf|אברי|אסף|\bmale\b/i.test(v.name); }

  function canSpeak() { return !!hebrewVoice(); }

  function speak(text) {
    var v = hebrewVoice();
    if (!v) return false;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 0.85; if (!isMan(v)) u.pitch = 0.7; // only a woman's voice on this device: at least a lower one
    window.speechSynthesis.speak(u);
    return true;
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  /* ---------- registry ---------- */
  function register(game) {
    var required = ['id', 'name', 'skill', 'tagline', 'instructions', 'start'];
    for (var i = 0; i < required.length; i++) {
      if (!game[required[i]]) { console.error('Game is missing "' + required[i] + '"', game); return; }
    }
    if (!SKILLS[game.skill]) { console.error('Unknown skill "' + game.skill + '" for', game.id); return; }
    if (game.css && !injectedCss[game.id]) {
      injectedCss[game.id] = true;
      document.head.appendChild(el('style', { 'data-game': game.id, text: game.css }));
    }
    // the game's place in the list (js/games-list.js) was kept for it: today's games stay the same before and after
    for (var k = 0; k < registry.length; k++) if (registry[k].id === game.id) break;
    if (k < registry.length) {
      var was = registry[k];
      if (!was.listed) { console.error('Game registered twice', game.id); return; }
      if (was.name !== game.name || was.skill !== game.skill) console.error('games-list.js does not match the game', game.id, was.name, game.name);
      registry[k] = game;
    } else {
      if (listed) console.error('Game missing from games-list.js', game.id);
      registry.push(game);
    }
    gamesChanged();
  }

  /* ---------- the games' files load after the home page ----------
     js/games-list.js lists every game (id, name, topic), so the home page is drawn at once; each listed game is a
     stand-in ({listed: true}) until its own file runs and register() puts the real game in its place. loadGames()
     then fetches the files: today's games first (and the files they need), and when those are in, all the rest. */
  var listed = null, waiters = [], allLoaded = false, depsOf = {};
  function listGames(list) {
    listed = list;
    list.forEach(function (x) {
      if (x.length < 2) return;
      depsOf[x[0]] = x[3] || [];
      registry.push({ id: x[0], name: x[1], skill: x[2], listed: true });
    });
  }
  function fileOf(x) { return x.length < 2 ? x[0] : 'games/' + x[0]; }
  // is this game offered? (a game turned off - its line taken out of games-list.js - is not, even if its file loads
  // because another game uses its code)
  function isListed(id) { return !listed || listed.some(function (x) { return x.length > 1 && x[0] === id; }); }
  // has this game's own code arrived? (no id: all the games)
  function gameLoaded(id) {
    if (!listed) return true; // no list: every game came in with the page
    if (!id) return allLoaded;
    var g = getGame(id);
    return allLoaded || !!(g && !g.listed);
  }
  // fn() once the game (or, with no id, every game) has loaded; at once when it has
  function whenLoaded(id, fn) {
    if (gameLoaded(id)) { fn(); return; }
    waiters.push({ id: id, fn: fn });
  }
  function gamesChanged() {
    var ready = waiters.filter(function (w) { return gameLoaded(w.id); });
    waiters = waiters.filter(function (w) { return ready.indexOf(w) === -1; });
    ready.forEach(function (w) { try { w.fn(); } catch (e) { console.error(e); } });
  }
  function loadGames(firstIds) {
    if (!listed || loadGames.started) return;
    loadGames.started = true;
    var order = [], seen = {};
    function want(f) { if (!seen[f]) { seen[f] = true; order.push(f); } }
    // first: the small helper files and today's games, each after the files it needs
    listed.forEach(function (x) { if (x.length < 2 && x[0] === 'photo-bank') want(x[0]); });
    (firstIds || []).forEach(function (id) { if (depsOf[id]) { depsOf[id].forEach(want); want('games/' + id); } });
    var first = order.length;
    listed.forEach(function (x) { (x[3] || []).forEach(want); want(fileOf(x)); }); // each game after the files it needs
    add(order.slice(0, first), function () {
      add(order.slice(first), function () {
        // a file that could not load: its game is taken off the list (opening it would fail)
        for (var k = registry.length - 1; k >= 0; k--) if (registry[k].listed) { console.error('Game did not load', registry[k].id); registry.splice(k, 1); }
        allLoaded = true;
        gamesChanged();
      });
    });
    // the files of one batch download together and run in their order (async = false)
    function add(files, done) {
      var left = files.length;
      if (!left) { done(); return; }
      files.forEach(function (f) {
        var tag = document.createElement('script');
        tag.src = 'js/' + f + '.js';
        tag.async = false;
        tag.onload = tag.onerror = function (e) {
          if (e.type === 'error') console.error('Could not load', tag.src);
          if (--left === 0) done();
        };
        document.body.appendChild(tag);
      });
    }
  }

  function getGame(id) {
    for (var i = 0; i < registry.length; i++) if (registry[i].id === id) return registry[i];
    return null;
  }

  /* A game's top level: its own maxLevel (stop early, e.g. at 20, or go on up to MAX_GAME_LEVEL) or MAX_LEVEL. */
  function maxLevelOf(id) {
    var g = typeof id === 'string' ? getGame(id) : id;
    return g && g.maxLevel ? Math.max(MIN_LEVEL, Math.min(MAX_GAME_LEVEL, g.maxLevel)) : MAX_LEVEL;
  }

  /* Today's workout: 4 games, seeded by the date, covering as many skills as possible. */
  function dailyGames(dKey, count) {
    count = count || 4;
    var rng = makeRng(hashString('daily:' + (dKey || dateKey())));
    var pool = shuffle(registry, rng);
    var chosen = [];
    var usedSkills = {};
    pool.forEach(function (g) {
      if (chosen.length < count && !usedSkills[g.skill]) { chosen.push(g); usedSkills[g.skill] = true; }
    });
    pool.forEach(function (g) {
      if (chosen.length < count && chosen.indexOf(g) === -1) chosen.push(g);
    });
    return chosen;
  }

  window.BrainGames = {
    SKILLS: SKILLS,
    gameLevel: gameLevel,
    answerTutorial: answerTutorial,
    memoryTutorial: memoryTutorial,
    followTutorial: followTutorial,
    MIN_LEVEL: MIN_LEVEL,
    MAX_LEVEL: MAX_LEVEL,
    START_LEVEL: START_LEVEL,
    SILVER_LEVEL: SILVER_LEVEL,
    TROPHIES: TROPHIES,
    STAGES: STAGES,
    stageOf: stageOf,
    register: register,
    listGames: listGames,
    loadGames: loadGames,
    gameLoaded: gameLoaded,
    isListed: isListed,
    whenLoaded: whenLoaded,
    getGame: getGame,
    maxLevelOf: maxLevelOf,
    all: function () { return registry.slice(); },
    dailyGames: dailyGames,
    state: loadState(),
    save: function () { saveState(this.state); },
    util: {
      el: el, shuffle: shuffle, randInt: randInt, pick: pick,
      makeRng: makeRng, hashString: hashString, dateKey: dateKey,
      playSound: playSound, speak: speak, canSpeak: canSpeak, stopSpeaking: stopSpeaking
    }
  };
})();
