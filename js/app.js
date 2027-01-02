/*
 * רגע למוח — screens: welcome, home, instructions, game, results.
 */
(function () {
  'use strict';

  var BG = window.BrainGames;
  var U = BG.util;
  var el = U.el;
  var app = document.getElementById('app');

  var current = null; // { game, cleanup, active, daily }
  var ability = null; // the ability test (js/ability-test.js)
  var book = null; // the interactive book (js/book.js)

  var PRAISE = ['נכון מאוד!', 'יפה מאוד!', 'מצוין!', 'כל הכבוד!', 'בדיוק!', 'איזה יופי!'];
  var ENCOURAGE = ['לא נורא, ממשיכים', 'כמעט! ננסה את הבא', 'זה בסדר, לומדים מכל ניסיון', 'קורה לכולם, ממשיכים בנחת'];
  // solved after a mistake or with help: a success all the same (user: be gentle and encouraging, with a happy sound)
  var FIXED = ['כל הכבוד, הצלחתם! 👏', 'יפה מאוד, תיקנתם והצלחתם! 👏', 'התמדתם והצלחתם! 💪', 'איזה יופי, הגעתם לזה! 👏'];

  var DAILY_THOUGHTS = [
    'המוח אוהב חידושים. גם הליכה במסלול חדש לשכונה היא אימון.',
    'שינה טובה עוזרת לזיכרון להתקבע. לילה טוב הוא חלק מהאימון.',
    'שתייה של מים לאורך היום עוזרת לריכוז.',
    'שיחה עם חבר או חברה מפעילה את המוח לא פחות ממשחק.',
    'טעויות הן חלק מהלמידה. כל ניסיון מחזק את המוח.',
    'עשר דקות ביום, כל יום, שוות יותר משעה פעם בשבוע.',
    'הליכה קלה של חצי שעה משפרת את זרימת הדם למוח.',
    'נסו היום לזכור רשימת קניות קצרה בלי לכתוב אותה.',
    'קריאה של כמה עמודים לפני השינה היא אימון מצוין לשפה.',
    'שירה של שיר מוכר מפעילה זיכרון, שפה ושמחה בבת אחת.',
    'נסו לכתוב היום כמה מילים ביד שאינה הדומיננטית.',
    'ארוחה עם ירקות, דגים ואגוזים טובה גם למוח.',
    'סקרנות שומרת על מוח צעיר. מה תרצו ללמוד השבוע?',
    'נשימה איטית ועמוקה לפני משחק עוזרת להתרכז.',
    'ספרו לבן משפחה על משהו שלמדתם היום. כך זוכרים טוב יותר.',
    'פאזל, תשבץ או משחק קלפים עם חברים הם אימון נהדר.',
    'אין צורך למהר. הדיוק חשוב יותר מהמהירות.',
    'נסו לזכור את שמות האנשים שפגשתם היום.',
    'צחוק משחרר מתח ועוזר למוח לעבוד טוב יותר.',
    'כל יום שאתם מתאמנים הוא הישג. כל הכבוד שאתם כאן.'
  ];

  var WEEKDAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];


  /* ---------- helpers ---------- */
  var screenNo = 0; // goes up with every new screen: a screen that waits for the games knows it is still on show
  function clear() {
    screenNo++;
    U.stopSpeaking();
    screenGame = null;
    document.body.classList.remove('is-playing', 'on-home', 'on-intro', 'on-games', 'on-result', 'on-book');
    app.innerHTML = '';
    window.scrollTo(0, 0);
  }

  /* The games' files load after the home page (BG.loadGames): a screen that needs a game that has not arrived yet
     shows "loading" until it has. Returns the screen's number. */
  function showLoading(text) {
    app.appendChild(el('section', { class: 'loading', role: 'status' }, [
      el('span', { class: 'loading-spin', 'aria-hidden': 'true' }), el('p', null, text || 'רגע, המשחק נטען…')]));
    return screenNo;
  }

  // id: clamp to that game's own top level (a game may stop before BG.MAX_LEVEL, see GAME_API.md)
  function clampLevel(n, id) { return Math.max(BG.MIN_LEVEL, Math.min(id ? BG.maxLevelOf(id) : BG.MAX_LEVEL, n | 0)); }

  // a game may start new players lower than the usual level (its `startLevel`)
  function startLevel(id) {
    var g = BG.getGame(id);
    return g && g.startLevel ? clampLevel(g.startLevel, id) : BG.START_LEVEL;
  }

  function getLevel(id) {
    var lv = BG.state.levels[id];
    return typeof lv === 'number' ? clampLevel(lv, id) : startLevel(id);
  }

  // the best level reached so far (or the starting level)
  function getBest(id) {
    return Math.max(getLevel(id), BG.state.best[id] || startLevel(id));
  }

  function todayRecord() {
    return BG.state.history[U.dateKey()] || {};
  }

  function streakDays() {
    var count = 0;
    var d = new Date();
    // today counts if done; otherwise start from yesterday so the streak isn't "broken" mid-day
    if (!BG.state.history[U.dateKey(d)]) d.setDate(d.getDate() - 1);
    while (BG.state.history[U.dateKey(d)]) {
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }

  function greeting() {
    var h = new Date().getHours();
    var g = h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : 'ערב טוב';
    return BG.state.name ? g + ', ' + BG.state.name : g;
  }

  function hebrewDate() {
    try {
      return new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
    } catch (e) { return U.dateKey(); }
  }

  // each category and each game has its own picture (emoji), on the category's soft colour
  var SKILL_EMOJI = { memory: '🧠', attention: '🎯', logic: '💡', math: '🧮', language: '💬', perception: '📐', executive: '🧭', fun: '🎲', words: '🔤', grid: '✏️', daily: '🛒', classic: '🧩' };
  var GAME_ICONS = {
    'memory-pairs': '🃏', 'sequence-lights': '🚦', 'grid-memory': '🔲', 'mental-math': '➕', 'number-series': '📈', 'shop-change': '🪙',
    'odd-one-out': '🙃', 'color-word': '🎨', 'whats-new': '✨', 'shopping-list': '📝', 'face-names': '🙂', 'count-items': '🍏',
    'word-scramble': '🔀', 'proverbs': '📜', 'synonyms': '🤝', 'spot-difference': '🔎', 'clock-time': '🕰️', 'route-arrows': '↗️',
    'word-pairs': '🔗', 'symbol-search': '🔣', 'balance-scale': '⚖️', 'word-links': '🧷', 'mirror-image': '🪞', 'rotate-shape': '🔄',
    'ball-tower': '🔴', 'daily-order': '🗓️', 'middle-arrow': '➡️', 'unique-one': '⭐', 'follow-fish': '🐟', 'delivery-route': '🚚',
    'brain-shift': '🔃', 'bigger-sum': '🔼', 'split-evenly': '🍕', 'bumper-path': '🎱', 'fit-piece': '🧱', 'what-is-this': '❓',
    'photo-name': '🖼️', 'photo-pick': '📷', 'trios': '🎴', 'word-points': '💯', 'tangram': '🔷', 'nonogram': '🖌️', 'math-cages': '➗',
    'dot-trail': '✏️', 'story-recall': '📖', 'analogies': '🟰', 'paper-fold': '📄', 'cube-count': '🧊', 'word-search': '🔤',
    'kakuro': '🔢', 'seven-boom': '💥', 'gematria': '🔠', 'secret-message': '🔐', 'eretz-ir': '🌍', 'fractions': '🥧',
    'jigsaw': '🧩', 'pill-box': '💊', 'water-pour': '🫗', 'sliding-puzzle': '🟦', 'hanoi': '🗼', 'lights-out': '💡',
    'crossword': '✍️', 'guess-word': '💭', 'opposites': '☯️', 'who-lives-where': '🏘️', 'maze': '🌀', 'shadow-match': '👤',
    'target-number': '🏹', 'where-is-it': '🔑', 'phone-number': '📞', 'appointments': '📅', 'block-rows': '🟥', 'mystery': '🕵️',
    'code-breaker': '🔓', 'two-colors': '🌓', 'crowns': '👑', 'greater-less': '🪜', 'skyscrapers': '🏙️', 'treasures': '💎', 'ships': '🌊', 'bridges': '🌉', 'hitori': '⬛', 'truth-lies': '🤥',
    'peg-solitaire': '🔵', 'mancala': '🫘', 'stop-go': '✋', 'four-row': '🟡', 'pipes': '🚰', 'untangle': '🪢', 'rectangles': '🔳', 'receipt-check': '🧾', 'emoji-idioms': '😜', 'find-in-picture': '🔎', 'hidden-groups': '🗂️', 'sumplete': '✖️', 'mosaic': '🟩', 'signpost': '↪️', 'dominosa': '🔍', 'tracks': '🚂', 'word-ladder': '🧗', 'dominoes': '🕹️', 'rebus': '🖼️',
    'table-pairs': '🀄', 'ten-pairs': '🔟', 'color-paths': '🌈', 'lamps': '🔦', 'boxes': '📦', 'parking': '🚗', 'rope-follow': '🧶', 'knot-or-not': '➰', 'hangman': '🪧', 'map-colors': '🗺️', 'old-israel': '📻', 'river-cross': '⛵', 'matchsticks': '🔥', 'fake-coin': '🪙', 'frogs-swap': '🐸',
    'one-loop': '⭕', 'word-hive': '🐝', 'hive-quiz': '🍯', 'mahbusa': '🎲', 'rummy-tiles': '🃏'
  };
  // the one "home" button used everywhere: the house and the words "דף הבית" (and the same for settings)
  function homeButton(cls, onclick) {
    return el('button', { class: 'btn ' + cls + ' with-icon', type: 'button', onclick: onclick }, [
      el('span', { class: 'btn-ico', 'aria-hidden': 'true', html: document.querySelector('#btn-home svg').outerHTML }), el('span', null, 'דף הבית')]);
  }
  function skillIcon(skill) {
    return el('span', { class: 'skill-icon skill-' + skill, 'aria-hidden': 'true' }, SKILL_EMOJI[skill] || '');
  }
  function gameIcon(g) {
    return el('span', { class: 'skill-icon skill-' + g.skill, 'aria-hidden': 'true' }, g.icon || GAME_ICONS[g.id] || SKILL_EMOJI[g.skill] || '');
  }

  function skillChip(skill) {
    return el('span', { class: 'chip skill-' + skill }, BG.SKILLS[skill].label);
  }

  function levelPill(level) {
    return el('span', { class: 'level-pill' }, 'רמה ' + level);
  }

  /* ---------- welcome (first visit) ---------- */
  function renderWelcome() {
    endCurrent();
    clear();
    document.body.classList.add('on-home');
    refreshScreen = null;
    var nameInput = el('input', {
      class: 'text-input', id: 'welcome-name', type: 'text', autocomplete: 'given-name',
      maxlength: '24', placeholder: 'לדוגמה: רותי', value: BG.state.name || ''
    });

    function sizeBtn(big, label) {
      var b = el('button', {
        class: 'size-option' + (big ? ' is-big' : '') + (!!BG.state.prefs.bigText === big ? ' is-selected' : ''),
        type: 'button', 'aria-pressed': !!BG.state.prefs.bigText === big ? 'true' : 'false',
        onclick: function () {
          BG.state.prefs.bigText = big; BG.save(); applyPrefs();
          Array.prototype.forEach.call(document.querySelectorAll('.size-option'), function (o) {
            var sel = o === b; o.classList.toggle('is-selected', sel); o.setAttribute('aria-pressed', sel ? 'true' : 'false');
          });
        }
      }, [el('span', { class: 'size-sample', 'aria-hidden': 'true' }, 'אבג'), el('span', null, label)]);
      return b;
    }

    var form = el('form', { class: 'welcome-form', onsubmit: function (e) {
      e.preventDefault();
      BG.state.name = nameInput.value.trim().slice(0, 24);
      BG.state.welcomed = true;
      BG.save();
      renderHome();
    } }, [
      el('label', { class: 'field-label', for: 'welcome-name' }, 'איך לקרוא לכם? (לא חובה)'),
      nameInput,
      el('p', { class: 'field-label' }, 'איזה גודל טקסט נוח לכם?'),
      el('div', { class: 'size-options' }, [sizeBtn(false, 'רגיל'), sizeBtn(true, 'גדול')]),
      el('div', { class: 'intro-actions' }, [
        el('button', { class: 'btn btn-primary btn-lg', type: 'submit' }, 'בואו נתחיל')
      ])
    ]);

    app.appendChild(el('section', { class: 'welcome' }, [
      el('span', { class: 'welcome-mark', 'aria-hidden': 'true' }),
      el('h1', { class: 'hero-title' }, 'שלום וברוכים הבאים!'),
      el('p', { class: 'hero-lead' },
        'כאן מתאמנים כמה דקות בכל יום במשחקים קצרים לזיכרון, לקשב, לחשיבה, לשפה, לתפיסה מרחבית ולתכנון. ' +
        'אין שעון ואין לחץ. כל משחק מתחיל בקלות ונעשה מאתגר יותר ככל שמצליחים.'),
      form
    ]));
    setTimeout(function () { try { nameInput.focus(); } catch (e) {} }, 50);
  }

  /* ---------- settings: one dialog for name, text, sound, clock and levels ---------- */
  var refreshScreen = null; // redraws home/instructions after a settings change; null mid-game
  var screenGame = null;    // the game on screen (intro, play, result): settings opens on its levels

  /* ---------- phone "back" button ----------
     Each screen keeps some extra history entries above the site's own one, so the phone's back button walks
     back inside the site: instructions / results: 1 (back → home); a game: 3 (back → "leave?", back again →
     the instructions, back again → home); the settings dialog adds 1 (back → it closes). Home has none, so
     back there leaves the site as usual.
     The entries are added when the player taps (opening a game, starting it, opening settings): Chrome on
     phones skips entries that a page adds without a tap, which made the second back leave the whole site. */
  var depth = 0;        // our entries in the history right now
  var want = 0;         // entries the screen on show should have
  var dialogEntry = 0;  // 1 while the settings dialog has its own entry
  var skipPop = 0;      // pops we caused ourselves (history.go)
  function setDepth(n) {
    want = n;
    n += dialogEntry;
    if (skipPop) return; // a jump back is under way: the popstate handler finishes the job
    if (depth > n) { var d = depth - n; depth = n; skipPop++; history.go(-d); return; }
    while (depth < n) { try { history.pushState({ rl: depth + 1 }, ''); depth++; } catch (e) { return; } }
  }
  /* Screens below home: home (0) → choose a game (1) → one category (2); a game's instructions are one deeper than
     the screen it was opened from (origin), the game two more. Back walks up the same way. */
  var origin = { depth: 0, back: function () { renderHome(); } }; // where the instructions were opened from
  var screenBack = null; // what back does on the screen on show (outside a game)
  window.addEventListener('popstate', function () {
    if (skipPop) { skipPop--; setDepth(want); return; }
    depth = Math.max(0, depth - 1);
    var dialog = document.querySelector('dialog.settings[open]');
    if (dialog && dialogEntry) { dialogEntry = 0; dialog.__byBack = true; dialog.close(); return; }
    if (current && current.active && current.onBack) { current.onBack(depth); return; }
    if (screenBack) { screenBack(); return; }
    if (!document.body.classList.contains('on-home')) renderHome();
  });

  /* ---------- typing on a real keyboard ----------
     In every game, a letter or number key presses the on-screen button that shows the same letter or number
     (keypads, letter boards, number answers), Backspace presses ⌫, and Enter presses the game's one main button.
     An English keyboard layout types the Hebrew letter on the same key. Numbers of two digits can be typed too.
     Games that read the keyboard themselves (they call preventDefault) and text fields are left alone. */
  var EN_HE = { q: '/', w: "'", e: 'ק', r: 'ר', t: 'א', y: 'ט', u: 'ו', i: 'ן', o: 'ם', p: 'פ', a: 'ש', s: 'ד', d: 'ג', f: 'כ', g: 'ע',
    h: 'י', j: 'ח', k: 'ל', l: 'ך', ';': 'ף', z: 'ז', x: 'ס', c: 'ב', v: 'ה', b: 'נ', n: 'מ', m: 'צ', ',': 'ת', '.': 'ץ' };
  var FINAL_BASE = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var typed = '', typedTimer = null;
  function keyButtons() {
    return [].slice.call(document.querySelectorAll('.play-board button')).filter(function (b) {
      return !b.disabled && b.offsetParent !== null && !b.closest('[hidden]');
    });
  }
  function keyText(b) { return (b.textContent || '').replace(/\s+/g, ' ').trim(); }
  // the best button for a text: keypad-like buttons first, then the last one on the page (keypads are below boards)
  function buttonFor(text, list) {
    var hits = list.filter(function (b) { var t = keyText(b); return t === text || (text.length === 1 && FINAL_BASE[t] === text); });
    if (!hits.length) return null;
    var pads = hits.filter(function (b) { return /choice|key|pad|opt/.test(b.className) || /pad|kb|keys/.test(b.parentNode.className || ''); });
    return (pads.length ? pads : hits)[(pads.length ? pads : hits).length - 1];
  }
  function pressTyped(final) {
    var list = keyButtons(), exact = buttonFor(typed, list);
    var longer = list.some(function (b) { var t = keyText(b); return t.length > typed.length && t.indexOf(typed) === 0 && /^\d+$/.test(t); });
    if (exact && (final || !longer)) { exact.click(); typed = ''; return; }
    if (final || !longer) typed = '';
  }
  window.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !current || !current.active) return;
    if (document.querySelector('dialog[open]')) return;
    var ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable)) return;
    var k = e.key;
    if (k === 'Backspace' || k === 'Delete') {
      var del = keyButtons().filter(function (b) { return /⌫/.test(keyText(b)) || b.getAttribute('aria-label') === 'מחיקה'; }).pop();
      if (del) { e.preventDefault(); del.click(); }
      return;
    }
    if (k === 'Enter') {
      if (ae && ae.tagName === 'BUTTON') return; // the browser presses the focused button itself
      var main = keyButtons().filter(function (b) { return b.classList.contains('btn-primary'); });
      if (main.length === 1) { e.preventDefault(); main[0].click(); }
      return;
    }
    if (k.length !== 1) return;
    var ch = EN_HE[k.toLowerCase()] && !/[א-ת]/.test(k) ? EN_HE[k.toLowerCase()] : k;
    ch = FINAL_BASE[ch] || ch;
    if (/^\d$/.test(ch)) {
      // digits: wait a moment when a longer number could still be meant ("1" then "2" = 12)
      typed += ch; e.preventDefault();
      clearTimeout(typedTimer);
      pressTyped(false);
      if (typed) typedTimer = setTimeout(function () { pressTyped(true); }, 900);
      return;
    }
    if (!/[א-ת]/.test(ch)) return;
    var b = buttonFor(ch, keyButtons());
    if (b) { e.preventDefault(); b.click(); }
  });

  function optionGroup(label, options, value, onChange) {
    var buttons = options.map(function (o) {
      var b = el('button', {
        class: 'seg-option', type: 'button', 'aria-pressed': o.value === value ? 'true' : 'false',
        onclick: function () {
          buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          onChange(o.value);
        }
      }, o.label);
      return b;
    });
    return el('div', { class: 'seg', role: 'group', 'aria-label': label }, buttons);
  }

  function settingsSection(title, children) {
    return el('section', { class: 'settings-section' }, [el('h3', null, title)].concat(children));
  }

  // opts.gameId: open on this game's level picker
  function openSettings(opts) {
    opts = opts || {};
    if (document.querySelector('dialog.settings')) return;
    // the settings list every game: wait for them all (a small note meanwhile), unless the player moves on
    if (!BG.gameLoaded()) {
      if (document.querySelector('.loading-note')) return;
      var note = el('div', { class: 'loading-note', role: 'status' }, [el('span', { class: 'loading-spin', 'aria-hidden': 'true' }), 'רגע, נטען…']);
      document.body.appendChild(note);
      var mine = screenNo;
      BG.whenLoaded(null, function () { note.remove(); if (screenNo === mine) openSettings(opts); });
      return;
    }
    var p = BG.state.prefs;
    var games = BG.all().filter(function (g) { return !g.noLevels; }); // the list is for choosing a level
    var gameId = opts.gameId || (screenGame && screenGame.id);
    if (!games.some(function (g) { return g.id === gameId; })) gameId = games[0] && games[0].id;
    var dirty = false;

    var nameInput = el('input', {
      class: 'text-input', id: 'set-name', type: 'text', autocomplete: 'given-name',
      maxlength: '24', placeholder: 'לדוגמה: רותי', value: BG.state.name || '',
      oninput: function () { BG.state.name = nameInput.value.trim().slice(0, 24); BG.save(); dirty = true; }
    });

    var select = el('select', {
      class: 'select-input', id: 'set-game',
      onchange: function () { gameId = select.value; levelNote.textContent = ''; drawLevels(); }
    }, Object.keys(BG.SKILLS).map(function (skill) {
      var gs = games.filter(function (g) { return g.skill === skill; });
      if (!gs.length) return null;
      return el('optgroup', { label: BG.SKILLS[skill].label }, gs.map(function (g) {
        return el('option', { value: g.id, selected: g.id === gameId }, g.name);
      }));
    }));
    var levelNow = el('p', { class: 'level-now' });
    var pathWrap = el('div', { class: 'path-wrap' });
    var levelNote = el('p', { class: 'pick-note', 'aria-live': 'polite' });

    function drawLevels() {
      var lv = getLevel(gameId);
      levelNow.innerHTML = '';
      levelNow.appendChild(levelPill(lv));
      levelNow.appendChild(el('span', null, BG.stageOf(lv).name));
      pathWrap.innerHTML = '';
      pathWrap.appendChild(levelPath({
        level: lv, best: getBest(gameId), max: BG.maxLevelOf(gameId),
        onPick: function (picked) {
          var best = getBest(gameId);
          var name = BG.getGame(gameId).name;
          BG.state.levels[gameId] = picked;
          BG.save();
          dirty = true;
          levelNote.textContent = picked > best
            ? 'רמה ' + picked + ' נשמרה ל"' + name + '". עוד לא הגעתם אליה, זה יהיה אתגר. בהצלחה!'
            : 'רמה ' + picked + ' נשמרה ל"' + name + '".';
          drawLevels();
          // choosing a level is enough: save it and close the settings
          setTimeout(function () { if (dialog.open) dialog.close(); }, 250);
        }
      }));
      levelNote.hidden = !levelNote.textContent;
    }
    drawLevels();

    var levelSection = settingsSection('רמת משחק', [
      el('label', { class: 'settings-hint', for: 'set-game' }, 'בחרו משחק, ואז לחצו על הרמה שבה תרצו לשחק בו.'),
      select,
      levelNow,
      pathWrap,
      levelNote,
      el('p', { class: 'settings-hint' }, 'העיגול המלא הוא הרמה הנוכחית, והעיגולים המסומנים הם רמות שכבר הגעתם אליהן. הרמה עדיין עולה ויורדת לבד לפי ההצלחה.')
    ]);

    // a game's own choice (its `options`): { pref, def, title, hint, choices }
    var optionParts = {};
    BG.all().forEach(function (g) {
      var o = g.options; if (!o) return;
      optionParts[g.id] = settingsSection(o.title, [
        optionGroup(o.title, o.choices, p[o.pref] === undefined ? o.def : p[o.pref], function (v) { p[o.pref] = v; BG.save(); }),
        o.hint ? el('p', { class: 'settings-hint' }, o.hint) : null
      ]);
    });
    var bookPart = book && book.settings(function () { dirty = true; }); // start the book again
    var dialog = el('dialog', { class: 'settings', 'aria-labelledby': 'settings-title' }, el('div', { class: 'settings-body' }, [
      el('div', { class: 'settings-head' }, [
        el('h2', { class: 'settings-title', id: 'settings-title' }, 'הגדרות'),
        el('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: function () { dialog.close(); } }, 'סגירה')
      ]),
      settingsSection('השם שלי', [
        el('label', { class: 'settings-hint', for: 'set-name' }, 'איך לקרוא לכם? (לא חובה)'),
        nameInput
      ]),
      settingsSection('גודל טקסט', [
        optionGroup('גודל טקסט', [{ value: false, label: 'רגיל' }, { value: true, label: 'גדול' }], !!p.bigText,
          function (v) { p.bigText = v; BG.save(); applyPrefs(); })
      ]),
      settingsSection('צלילים', [
        optionGroup('צלילים', [{ value: true, label: 'פועל' }, { value: false, label: 'כבוי' }], !!p.sound,
          function (v) { p.sound = v; BG.save(); })
      ]),
      settingsSection('שעון', [
        optionGroup('שעון', [{ value: false, label: 'כבוי' }, { value: true, label: 'פועל' }], !!p.timer,
          function (v) { p.timer = v; BG.save(); }),
        // takes effect from the next game started, so a running round never changes mid-way
        el('p', { class: 'settings-hint' }, 'כשהשעון כבוי אין שום לחץ זמן. כשהוא פועל רואים כמה זמן עבר, וזמן הזכירה מוגבל. השינוי חל מהמשחק הבא.')
      ]),
      bookPart ? settingsSection('הספר: השעון של יפו', bookPart) : null
    ].concat(Object.keys(optionParts).map(function (id) { return optionParts[id]; }), [levelSection])));

    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); }); // backdrop
    dialog.addEventListener('close', function () {
      dialog.remove();
      if (dialogEntry && !dialog.__byBack) { dialogEntry = 0; setDepth(want); } // closed by a tap: drop its entry
      if (dirty && refreshScreen) refreshScreen();
    });
    document.body.appendChild(dialog);
    dialog.showModal();
    dialogEntry = 1; setDepth(want); // opened by a tap: back closes it
    var own = optionParts[opts.gameId || (screenGame && screenGame.id)];
    if (own) own.scrollIntoView({ block: 'start' });
    if ((opts.gameId || screenGame) && !(BG.getGame(opts.gameId || screenGame.id) || {}).noLevels) levelSection.scrollIntoView({ block: 'start' });
  }

  /* ---------- home ---------- */
  /* One card in the "all games" list (also used by the search results). */
  /* Games that live in their own app: the card opens that site. */
  var LINKED_GAMES = [
    { skill: 'fun', name: 'סודוקו', url: 'https://jaromk.github.io/Sudoku/',
      tagline: 'מלאו את הלוח במספרים 1 עד 9, בלי לחזור על מספר בשורה, בטור ובריבוע' }
  ];
  function linkCard(g) {
    return el('li', null, el('a', { class: 'game-card is-new is-link', href: g.url }, [
      el('span', { class: 'game-card-name' }, [g.name, el('span', { class: 'card-new' }, 'חדש')]),
      el('span', { class: 'game-card-tag' }, g.tagline),
      el('span', { class: 'card-link-note' }, 'נפתח באתר הסודוקו שלנו ←')
    ]));
  }

  function gameCard(g) {
    var lv = getLevel(g.id);
    return el('li', null, el('button', { class: 'game-card' + (g.isNew ? ' is-new' : ''), type: 'button', onclick: function () { renderIntro(g, false); } }, [
      el('span', { class: 'game-card-head' }, [gameIcon(g), el('span', { class: 'game-card-name' }, [
        g.name,
        g.isNew ? el('span', { class: 'card-new' }, 'חדש') : null,
        trophyKind(g.id) ? el('span', {
          class: 'card-trophy' + trophyClass(trophyKind(g.id)),
          title: 'זכיתם ב' + trophyInfo(trophyKind(g.id)).label, html: rewardSvg(trophyKind(g.id))
        }) : null
      ])]),
      el('span', { class: 'game-card-tag' }, g.tagline),
      g.noLevels ? el('span', { class: 'game-card-level' }, el('span', { class: 'level-pill' }, 'משחק חופשי')) : el('span', { class: 'game-card-level' }, [
        levelPill(lv),
        el('span', { class: 'game-card-stage' }, BG.stageOf(lv).name)
      ]),
      g.noLevels ? null : el('span', { class: 'mini-bar', 'aria-hidden': 'true' },
        el('span', { class: 'mini-bar-fill', style: { width: Math.round(lv / BG.maxLevelOf(g.id) * 100) + '%' } }))
    ]));
  }

  /* ---------- game search ---------- */
  // Forgiving match: no niqqud, final letters = regular letters, no punctuation, any word order.
  // loose = also ignore ו and י (זכרון = זיכרון); used only when the exact spelling finds nothing.
  function searchKey(text, loose) {
    var t = String(text || '').toLowerCase().replace(/[֑-ׇ]/g, '');
    if (loose) t = t.replace(/[וי]/g, '');
    return t
      .replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ')
      .replace(/["'״׳?!.,:;()\-–]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function findGames(query, loose) {
    var words = searchKey(query, loose).split(' ').filter(Boolean);
    if (!words.length) return [];
    var hits = [];
    BG.all().forEach(function (g) {
      var name = searchKey(g.name, loose);
      var all = [name, searchKey(g.tagline, loose), searchKey(BG.SKILLS[g.skill] && BG.SKILLS[g.skill].label, loose),
        searchKey(g.benefit, loose)].join(' ').split(' ');
      // each query word starts a word of the text, maybe after one prefix letter (וחשבון, השעה, לזכור…)
      function has(w) {
        return all.some(function (t) { return t.indexOf(w) === 0 || (t.indexOf(w) === 1 && 'בהולמשכ'.indexOf(t[0]) !== -1); });
      }
      if (!words.every(has)) return;
      // the name first: starts with the query, then contains it, then found elsewhere
      var q = words.join(' ');
      hits.push({ g: g, rank: name.indexOf(q) === 0 ? 0 : name.indexOf(q) !== -1 ? 1 : words.every(function (w) { return name.indexOf(w) !== -1; }) ? 2 : 3 });
    });
    if (!hits.length && !loose) return findGames(query, true); // other spelling (with/without ו, י)
    return hits.sort(function (a, b) { return a.rank - b.rank; }).map(function (h) { return h.g; });
  }
  function searchSection() {
    var results = el('ul', { class: 'game-grid search-results' });
    var note = el('p', { class: 'search-note', 'aria-live': 'polite' });
    var suggest = el('ul', { class: 'search-suggest', id: 'game-suggest', role: 'listbox', hidden: true });
    var input = el('input', {
      class: 'text-input search-input', id: 'game-search', type: 'search', autocomplete: 'off', enterkeyhint: 'search',
      placeholder: 'שם המשחק', role: 'combobox', 'aria-autocomplete': 'list', 'aria-controls': 'game-suggest', 'aria-expanded': 'false',
      oninput: show, onkeydown: keys, onblur: function () { setTimeout(hideSuggest, 150); }
    });
    // the drop-down: up to 8 games whose name fits what is typed so far; a tap opens the game
    var active = -1;
    function hideSuggest() { suggest.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; }
    function fillSuggest(q) {
      suggest.innerHTML = ''; active = -1;
      var key = searchKey(q);
      var list = BG.all().filter(function (g) { return searchKey(g.name).indexOf(key) !== -1; });
      if (!list.length) list = findGames(q);
      list.slice(0, 8).forEach(function (g) {
        suggest.appendChild(el('li', { role: 'option' }, el('button', { type: 'button', tabindex: '-1',
          onmousedown: function (e) { e.preventDefault(); }, onclick: function () { hideSuggest(); renderIntro(g, false); } },
          [gameIcon(g), el('span', null, g.name), el('small', null, BG.SKILLS[g.skill].label)])));
      });
      suggest.hidden = !suggest.children.length;
      input.setAttribute('aria-expanded', String(!suggest.hidden));
    }
    function keys(e) {
      var items = [].slice.call(suggest.querySelectorAll('button'));
      if (suggest.hidden || !items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach(function (b, i) { b.classList.toggle('is-active', i === active); });
        items[active].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); items[active].click(); }
      else if (e.key === 'Escape') hideSuggest();
    }
    function show() {
      var q = input.value.trim();
      results.innerHTML = '';
      if (!q) { note.textContent = ''; hideSuggest(); return; }
      fillSuggest(q);
      var found = findGames(q);
      note.textContent = found.length
        ? (found.length === 1 ? 'נמצא משחק אחד' : 'נמצאו ' + found.length + ' משחקים')
        : 'לא נמצא משחק. נסו מילה אחרת.';
      found.forEach(function (g) { results.appendChild(gameCard(g)); });
    }
    var clearBtn = el('button', { class: 'btn btn-quiet btn-sm search-clear', type: 'button', 'aria-label': 'ניקוי החיפוש',
      onclick: function () { input.value = ''; show(); input.focus(); } }, 'ניקוי');
    var box = el('div', { class: 'search-box' }, [input, suggest]);
    // or pick from a list of every game, by category (the phone's own picker, big and familiar)
    var picker = el('select', { class: 'text-input game-picker', id: 'game-picker', 'aria-label': 'בחירת משחק מהרשימה',
      onchange: function () { var g = BG.getGame(picker.value); if (g) renderIntro(g, false); } },
      [el('option', { value: '' }, 'או בחרו משחק מהרשימה')].concat(Object.keys(BG.SKILLS).map(function (skill) {
        var gs = BG.all().filter(function (g) { return g.skill === skill; }).sort(function (a, b) { return a.name.localeCompare(b.name, 'he'); });
        return el('optgroup', { label: SKILL_EMOJI[skill] + ' ' + BG.SKILLS[skill].label }, gs.map(function (g) {
          return el('option', { value: g.id }, (GAME_ICONS[g.id] ? GAME_ICONS[g.id] + ' ' : '') + g.name);
        }));
      })));
    return el('section', { class: 'section search' }, [
      el('h2', { class: 'section-title' }, el('label', { for: 'game-search' }, 'חיפוש משחק')),
      el('form', { class: 'search-row', role: 'search', onsubmit: function (e) { e.preventDefault(); hideSuggest(); input.blur(); } }, [box, clearBtn]),
      picker,
      note,
      results
    ]);
  }

  function renderHome() {
    endCurrent();
    if (!BG.state.welcomed) { renderWelcome(); return; }
    setDepth(0);
    clear();
    document.body.classList.add('on-home');
    origin = { depth: 0, back: function () { renderHome(); } };
    screenBack = null;
    refreshScreen = renderHome;
    var daily = BG.dailyGames();
    var done = todayRecord();
    var doneCount = daily.filter(function (g) { return done[g.id]; }).length;
    var nextGame = daily.filter(function (g) { return !done[g.id]; })[0];
    var streak = streakDays();
    var totalDays = Object.keys(BG.state.history).length;
    var thoughtRng = U.makeRng(U.hashString('thought:' + U.dateKey()));

    var lead = doneCount === 0
      ? 'כמה דקות של משחק טוב למוח. מתחילים כאן:'
      : nextGame
        ? 'כבר שיחקתם ' + doneCount + ' מתוך ' + daily.length + ' משחקים היום. ממשיכים כאן:'
        : 'השלמתם את האימון של היום. כל הכבוד!';

    var hero = el('section', { class: 'hero' }, [
      el('p', { class: 'eyebrow' }, hebrewDate()),
      el('h1', { class: 'hero-title' }, greeting()),
      el('p', { class: 'hero-lead' }, lead),
      el('div', { class: 'hero-actions' }, [
        nextGame
          ? el('button', { class: 'btn btn-primary btn-lg hero-go', type: 'button', onclick: function () { renderIntro(nextGame, true); } }, [
              el('span', { class: 'hero-go-icon', 'aria-hidden': 'true' }, '▶'),
              el('span', { class: 'hero-go-text' }, [
                el('span', { class: 'hero-go-main' }, doneCount === 0 ? 'לחצו כאן להתחיל את האימון של היום' : 'לחצו כאן להמשיך את האימון'),
                el('span', { class: 'hero-go-sub' }, doneCount === 0
                  ? daily.length + ' משחקים קצרים, אחד אחרי השני'
                  : 'המשחק הבא: ' + nextGame.name + ' (' + (doneCount + 1) + ' מתוך ' + daily.length + ')')
              ])
            ])
          : el('div', { class: 'done-banner' }, 'נתראה מחר עם משחקים חדשים. בינתיים אפשר לבחור עוד משחק למטה.')
      ]),
      el('dl', { class: 'stats' }, [
        el('div', { class: 'stat' }, [el('dt', null, 'ימים ברצף'), el('dd', null, String(streak))]),
        el('div', { class: 'stat' }, [el('dt', null, 'ימי אימון בסך הכול'), el('dd', null, String(totalDays))]),
        el('div', { class: 'stat' }, [el('dt', null, 'הושלמו היום'), el('dd', null, doneCount + '/' + daily.length)])
      ])
    ]);

    // today's games as small pictures under the button (✓ when played); a tap opens that one
    var today = el('ol', { class: 'today-games', 'aria-label': 'המשחקים של היום' }, daily.map(function (g, i) {
      var isDone = !!done[g.id];
      return el('li', null, el('button', { class: 'today-game' + (isDone ? ' is-done' : ''), type: 'button',
        'aria-label': (i + 1) + '. ' + g.name + (isDone ? ' (שיחקתם)' : ''), onclick: function () { renderIntro(g, true); } }, [
        gameIcon(g), el('span', { class: 'today-name' }, g.name), isDone ? el('span', { class: 'today-check', 'aria-hidden': 'true' }, '✓') : null
      ]));
    }));
    hero.insertBefore(today, hero.querySelector('.stats'));
    var statsEl = hero.querySelector('.stats');
    if (statsEl) statsEl.remove();

    // the other way in: choose a game yourself
    var choose = el('section', { class: 'choose' }, [
      el('button', { class: 'btn choose-btn', type: 'button', onclick: function () { renderGames(); } }, [
        el('span', { class: 'choose-icon', 'aria-hidden': 'true' }, '🎮'),
        el('span', { class: 'hero-go-text' }, [
          el('span', { class: 'hero-go-main' }, 'או בחרו משחק בעצמכם'),
          el('span', { class: 'hero-go-sub' }, BG.all().length + ' משחקים לפי נושאים: זיכרון, שפה, חשבון ועוד')
        ])
      ])
    ]);

    if (ability) choose.appendChild(ability.homeButton());
    if (book) choose.appendChild(book.homeButton());
    app.appendChild(hero);
    app.appendChild(choose);
    // a little progress, in one line
    if (totalDays) {
      app.appendChild(el('p', { class: 'home-streak' }, [
        streak > 1 ? '🔥 ' + streak + ' ימים ברצף · ' : '',
        totalDays === 1 ? '🌱 יום אימון אחד' : '🌱 ' + totalDays + ' ימי אימון',
        wonCount('medal') ? ' · 🏅 ' + (wonCount('medal') === 1 ? 'מדליה אחת' : wonCount('medal') + ' מדליות') : '',
        wonCount('trophy') ? ' · 🏆 ' + (wonCount('trophy') === 1 ? 'גביע אחד' : wonCount('trophy') + ' גביעים') : ''
      ]));
    }
    app.appendChild(el('aside', { class: 'thought' }, [
      el('h2', { class: 'thought-title' }, '💭 מחשבה ליום'),
      el('p', { class: 'thought-text' }, U.pick(DAILY_THOUGHTS, thoughtRng))
    ]));
    app.appendChild(el('details', { class: 'section tips' }, [
      el('summary', { class: 'tips-summary' }, '❓ איך זה עובד?'),
      el('ul', { class: 'tips-list' }, [
        el('li', null, [el('strong', null, 'כל יום אימון קצר. '), 'לחצו על הכפתור הגדול למעלה: ' + daily.length + ' משחקים קצרים, אחד אחרי השני. מחר יחכו משחקים אחרים.']),
        el('li', null, [el('strong', null, 'אין שעון. '), 'קחו את הזמן לחשוב. הדיוק חשוב יותר מהמהירות. מי שרוצה אתגר יכול להפעיל את השעון ב"הגדרות" למעלה.']),
        el('li', null, [el('strong', null, BG.MAX_LEVEL + ' רמות בכל משחק. '), 'כשמצליחים עולים רמה, וכשקשה יורדים רמה. אפשר גם לבחור רמה בעצמכם ב"הגדרות".']),
        el('li', null, [el('strong', null, 'מדליות וגביעים. '), 'ניצחון ברמה 10, 20, 30 או 40 מביא מדליה: ארד, כסף, זהב ופלטינה. ברמה 50 ומעלה מקבלים גביעים: כסף, ואחר כך זהב, פלטינה ויהלום.'])
      ]),
      el('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: function () { openSettings(); } },
        'הגדרות: שם, טקסט, צלילים, שעון ורמות')
    ]));
  }
  // how many medals (or trophies) were won, in all the games together
  function wonCount(type) {
    var n = 0;
    BG.all().forEach(function (g) { Object.keys(BG.state.trophies[g.id] || {}).forEach(function (k) { if (trophyInfo(k).type === type && rewardRank(k) >= 0) n++; }); });
    return n;
  }

  /* ---------- choose a game: search, the categories, then the games of one category ---------- */
  function renderGames(skill) {
    endCurrent();
    clear();
    document.body.classList.add('on-games');
    setDepth(skill ? 2 : 1);
    origin = { depth: skill ? 2 : 1, back: function () { renderGames(skill); } };
    screenBack = skill ? function () { renderGames(); } : function () { renderHome(); };
    if (!BG.gameLoaded()) { // the list shows every game: wait for them all
      var mine = showLoading('רגע, המשחקים נטענים…');
      BG.whenLoaded(null, function () { if (screenNo === mine) renderGames(skill); });
      return;
    }
    refreshScreen = function () { renderGames(skill); };
    var backBtn = el('button', { class: 'btn btn-quiet btn-sm games-back', type: 'button', onclick: function () { history.back(); } },
      skill ? '→ לכל הנושאים' : '→ לדף הבית');
    if (!skill) {
      app.appendChild(el('section', { class: 'games-head' }, [el('h1', { class: 'games-title' }, 'בחרו משחק')])); // the top bar has the way home
      app.appendChild(searchSection());
      app.appendChild(el('section', { class: 'section' }, [
        el('h2', { class: 'section-title' }, 'או בחרו נושא'),
        el('ul', { class: 'cat-tiles' }, Object.keys(BG.SKILLS).map(function (sk) {
          var n = BG.all().filter(function (g) { return g.skill === sk; }).length + LINKED_GAMES.filter(function (g) { return g.skill === sk; }).length;
          // a small sign when the topic has new games (isNew: only games added in the last month, user 2026-12-08)
          var fresh = BG.all().filter(function (g) { return g.skill === sk && g.isNew; }).length;
          return el('li', null, el('button', { class: 'cat-tile skill-' + sk, type: 'button', onclick: function () { renderGames(sk); },
            'aria-label': BG.SKILLS[sk].label + ', ' + n + ' משחקים' + (fresh ? ', ' + (fresh === 1 ? 'משחק חדש אחד' : fresh + ' משחקים חדשים') : '') }, [
            fresh ? el('span', { class: 'cat-new', 'aria-hidden': 'true' }, fresh === 1 ? 'חדש' : fresh + ' חדשים') : null,
            el('span', { class: 'cat-emoji', 'aria-hidden': 'true' }, SKILL_EMOJI[sk]),
            el('span', { class: 'cat-name' }, BG.SKILLS[sk].label),
            el('span', { class: 'cat-count' }, n + ' משחקים')
          ]));
        }))
      ]));
      var tr = trophiesSection();
      if (tr) app.appendChild(tr);
      return;
    }
    var games = BG.all().filter(function (g) { return g.skill === skill; });
    games = games.filter(function (g) { return g.isNew; }).concat(games.filter(function (g) { return !g.isNew; }));
    app.appendChild(el('section', { class: 'games-head' }, [backBtn,
      el('h1', { class: 'games-title' }, [skillIcon(skill), BG.SKILLS[skill].label])]));
    app.appendChild(el('ul', { class: 'game-grid' }, LINKED_GAMES.filter(function (g) { return g.skill === skill; }).map(linkCard).concat(games.map(gameCard))));
    window.scrollTo(0, 0);
  }

  function trophiesSection() {
    // Best rewards first; each game shows its best medal or trophy once.
    var won = BG.all().filter(function (g) { return trophyKind(g.id); }).sort(function (a, b) {
      return rewardRank(trophyKind(b.id)) - rewardRank(trophyKind(a.id));
    });
    if (!won.length) return null;
    // how many games gave each medal or trophy (only the ones won at least once)
    var counts = BG.TROPHIES.slice().reverse().map(function (tr) {
      var n = BG.all().filter(function (g) { var t = BG.state.trophies[g.id]; return t && t[tr.kind]; }).length;
      return n ? el('span', null, [el('span', { class: 'trophy-icon' + trophyClass(tr.kind), html: rewardSvg(tr.kind) }), tr.label + ': ' + n]) : null;
    });
    var atTop = won.some(function (g) { return !ENDLESS[g.id] && !g.noLevels && trophyKind(g.id) === trophyForLevel(g.id, BG.maxLevelOf(g.id)); });
    return el('section', { class: 'section trophies' }, [
      el('h2', { class: 'section-title' }, 'המדליות והגביעים שלי'),
      el('p', { class: 'trophy-counts' }, counts),
      el('ul', { class: 'trophy-list' }, won.map(function (g) {
        var k = trophyKind(g.id);
        return el('li', { class: 'trophy-item' + trophyClass(k) }, [
          el('span', { class: 'trophy-icon' + trophyClass(k), html: rewardSvg(k) }),
          el('span', null, g.name),
          el('span', { class: 'trophy-kind' }, trophyInfo(k).label)
        ]);
      })),
      atTop ? el('p', { class: 'trophy-call' }, 'רוצים עוד רמות? התקשרו לירון.') : null
    ]);
  }

  /* ---------- level path ---------- */
  function levelPath(opts) {
    // opts: { level, best, selected, onPick, from }
    var max = opts.max || BG.MAX_LEVEL;
    return el('div', { class: 'path' }, BG.STAGES.filter(function (stage) { return stage.from <= max; }).map(function (stage) {
      var dots = [];
      for (var lv = stage.from; lv <= stage.to; lv++) {
        (function (lv) {
          var reached = lv <= opts.best;
          var cls = 'path-dot' +
            (reached ? ' is-reached' : '') +
            (lv === opts.level ? ' is-current' : '') +
            (opts.selected === lv ? ' is-selected' : '') +
            (opts.from === lv ? ' is-from' : '');
          if (opts.onPick) {
            dots.push(el('button', {
              class: cls, type: 'button', 'aria-pressed': opts.selected === lv ? 'true' : 'false',
              'aria-label': 'רמה ' + lv, onclick: function () { opts.onPick(lv); }
            }, String(lv)));
          } else {
            dots.push(el('span', { class: cls, 'aria-label': 'רמה ' + lv + (reached ? '' : ', עוד לא נפתחה') }, String(lv)));
          }
        })(lv);
      }
      var active = opts.level >= stage.from && opts.level <= stage.to;
      return el('div', { class: 'path-stage' + (active ? ' is-active' : '') }, [
        el('span', { class: 'path-stage-name' }, stage.name),
        el('span', { class: 'path-dots' }, dots)
      ]);
    }));
  }

  /* ---------- instructions ---------- */
  function renderIntro(game, daily) {
    game = BG.getGame(game.id) || game; // the real game once it has loaded, not the home page's stand-in from the list
    screenBack = origin.back;
    endCurrent();
    clear();
    document.body.classList.add('on-intro');
    screenGame = game;
    setDepth(origin.depth + 1);
    refreshScreen = function () { renderIntro(game, daily); };
    if (!BG.gameLoaded(game.id)) { // its file is still on the way (today's games load first, so this is rare)
      var mine = showLoading();
      BG.whenLoaded(game.id, function () { if (screenNo === mine) { if (BG.getGame(game.id)) renderIntro(BG.getGame(game.id), daily); else renderHome(); } });
      return;
    }
    var level = getLevel(game.id);
    var speakText = game.name + '. ' + game.instructions.join(' ');

    var startBtn = el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { startGame(game, daily, level); } },
      game.noLevels ? 'התחל' : 'התחלה ברמה ' + level);
    // a game with "לימוד הכללים": the first time it is the big button, later a small one
    var tutBtn = null;
    if (game.tutorial) {
      var learnt = BG.state.tutored && BG.state.tutored[game.id];
      tutBtn = el('button', { class: 'btn ' + (learnt ? 'btn-quiet btn-sm' : 'btn-primary btn-lg') + ' tut-start', type: 'button',
        onclick: function () { startGame(game, daily, level, true); } }, learnt ? '🎓 לימוד הכללים שוב' : '🎓 לימוד הכללים (דקה)');
      if (!learnt) {
        // skipping counts as seen: next time the tutorial is the small button, not the big one
        startBtn.className = 'btn btn-secondary'; startBtn.textContent = game.noLevels ? 'דלג, התחל' : 'דלג, התחלה ברמה ' + level;
        startBtn.onclick = function () { BG.state.tutored[game.id] = true; BG.save(); startGame(game, daily, level); };
      }
    }
    var speakBtn = el('button', { class: 'btn btn-secondary btn-sm', type: 'button', hidden: true, onclick: function () { U.speak(speakText); } }, 'הקראת ההוראות');
    /* The written rules wait behind one button: the guided round ("לימוד הכללים") is what the player presses first. */
    var rulesBox = el('div', { class: 'intro-rules', hidden: true }, [
      el('div', { class: 'intro-sub-row' }, [el('h2', { class: 'intro-sub' }, 'איך משחקים'), speakBtn]),
      el('ol', { class: 'steps' }, game.instructions.map(function (s) { return el('li', null, s); }))
    ]);
    var rulesBtn = el('button', { class: 'btn btn-secondary rules-btn', type: 'button', 'aria-expanded': 'false',
      onclick: function () {
        rulesBox.hidden = !rulesBox.hidden;
        rulesBtn.setAttribute('aria-expanded', String(!rulesBox.hidden));
        rulesBtn.lastChild.textContent = rulesBox.hidden ? 'ההוראות בכתב' : 'הסתרת ההוראות';
        if (!rulesBox.hidden) rulesBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } }, [el('span', { class: 'rules-ico', 'aria-hidden': 'true' }, '📖'), el('span', null, 'ההוראות בכתב')]);
    function checkVoice() { if (U.canSpeak()) speakBtn.hidden = false; }
    checkVoice();
    if ('speechSynthesis' in window) window.speechSynthesis.addEventListener('voiceschanged', checkVoice, { once: true });

    /* Two parts: the description (intro-main) and the start panel (intro-side). On a wide screen they sit side by
       side, so the instructions and the start button are seen together; on a phone the start button stays pinned
       to the bottom of the screen while the instructions scroll. */
    app.appendChild(el('section', { class: 'intro' }, [
      el('div', { class: 'intro-main' }, [
        el('div', { class: 'intro-head' }, [
          gameIcon(game),
          el('div', null, [
            el('div', { class: 'intro-chips' }, [skillChip(game.skill), el('span', { class: 'level-pill' }, game.noLevels ? 'משחק חופשי' : 'רמה ' + level + ' מתוך ' + BG.maxLevelOf(game.id))]),
            el('h1', { class: 'intro-title' }, game.name),
            el('p', { class: 'intro-tag' }, game.tagline)
          ])
        ]),
        el('div', { class: 'intro-rules-row' }, [rulesBtn]),
        rulesBox,
        game.benefit ? el('p', { class: 'benefit' }, [el('strong', null, 'מה זה מאמן: '), game.benefit]) : null,
        // games with levelPicker show the levels right here: tap one to play it
        game.levelPicker ? el('div', { class: 'intro-levels' }, [
          el('h2', { class: 'intro-levels-title' }, 'בחרו רמה'),
          levelPath({
            level: level, best: getBest(game.id), max: BG.maxLevelOf(game.id),
            onPick: function (picked) { BG.state.levels[game.id] = picked; BG.save(); renderIntro(game, daily); }
          })
        ]) : null
      ]),
      el('div', { class: 'intro-side' }, [
        game.levelPicker || game.noLevels ? null : el('div', { class: 'level-box level-box-compact' }, [
          el('p', { class: 'level-now' }, [
            el('strong', null, 'הרמה שלכם:'),
            el('span', { class: 'level-pill' }, 'רמה ' + level + ' מתוך ' + BG.maxLevelOf(game.id)),
            el('span', null, BG.stageOf(level).name)
          ]),
          !daily && endlessAt(game.id, level) ? el('p', { class: 'level-endless' }, 'משחק חופשי: לוח אחרי לוח, בלי סוף. יוצאים בכפתור "יציאה".') : null,
          el('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: function () { openSettings({ gameId: game.id }); } },
            'שינוי רמה')
        ]),
        el('div', { class: 'intro-actions intro-start' }, tutBtn && !(BG.state.tutored && BG.state.tutored[game.id]) ? [tutBtn, startBtn] : [startBtn].concat(tutBtn ? [tutBtn] : [])),
        el('div', { class: 'intro-back' }, [
          homeButton('btn-quiet', renderHome)
        ])
      ])
    ]));
  }

  /* ---------- game ---------- */
  function stopTimers(session) {
    session.intervals.forEach(function (id) { clearInterval(id); });
    session.intervals = [];
    if (session.unfit) { session.unfit(); session.unfit = null; }
  }

  /* Keep the round on one screen: shrink tile grids that would push the page past the
     viewport (never below 48px tiles), and scroll a newly shown button into view
     instead of leaving the player to look for it. Returns a stop function. */
  function fitToScreen(board) {
    var queued = false;
    var minTile = 56, gap = 10; // older players: keep targets roomy even when shrinking
    function fit() {
      queued = false;
      var grids = Array.prototype.slice.call(board.querySelectorAll('.g-grid'));
      grids.forEach(function (g) { g.style.maxWidth = ''; });
      board.classList.remove('is-tight', 'is-tighter');
      [].forEach.call(board.querySelectorAll('[data-lowered]'), function (b) { b.style.minHeight = ''; b.removeAttribute('data-lowered'); });
      var over = document.documentElement.scrollHeight - window.innerHeight;
      // too tall (a long saying with its explanation, a short screen): first less room between things, then lower
      // buttons; also when that cannot be enough (it used to give up past 160px, and the board then grew)
      if (over > 0) {
        board.classList.add('is-tight');
        if (document.documentElement.scrollHeight > window.innerHeight) {
          board.classList.add('is-tighter');
          // buttons taller than about 2.6rem get that height (a button already lower keeps its own)
          var low = 2.6 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
          [].forEach.call(board.querySelectorAll('.g-choice, .btn'), function (b) {
            if (parseFloat(getComputedStyle(b).minHeight) > low) { b.style.minHeight = low + 'px'; b.setAttribute('data-lowered', '1'); }
          });
        }
        over = document.documentElement.scrollHeight - window.innerHeight;
      }
      if (over > 0) {
        grids.forEach(function (g) {
          var cols = parseInt(window.getComputedStyle(g).getPropertyValue('--cols'), 10) || 4;
          var rows = Math.max(1, Math.ceil(g.children.length / cols));
          var w = g.getBoundingClientRect().width;
          // a tall board (6 rows or more) may go down to 50px squares, still big for older eyes
          var tile = rows >= 6 ? 50 : minTile;
          var target = Math.max(cols * tile + (cols - 1) * gap, w - (over / grids.length) * cols / rows);
          if (target < w) g.style.maxWidth = Math.floor(target) + 'px';
        });
      }
      var buttons = board.querySelectorAll('button:not([disabled])');
      var last = buttons[buttons.length - 1];
      if (last && last.getBoundingClientRect().bottom > window.innerHeight) {
        last.scrollIntoView({ block: 'end', behavior: 'smooth' });
      }
    }
    function queue() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(fit);
    }
    var observer = new MutationObserver(queue);
    // the whole round (the status line too: a long message can push the board down)
    observer.observe(board.parentNode || board, { childList: true, subtree: true, characterData: true });
    window.addEventListener('resize', queue);
    queue();
    return function () { observer.disconnect(); window.removeEventListener('resize', queue); };
  }

  function formatTime(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function endCurrent() {
    if (current) {
      if (current.endless && current.boards > 0) {
        var dk = U.dateKey();
        BG.state.history[dk] = BG.state.history[dk] || {};
        BG.state.history[dk][current.game.id] = { correct: current.boards, total: current.boards, level: current.level };
        BG.save();
      }
      if (current.tutor) current.tutor.stop();
      current.active = false;
      stopTimers(current);
      if (typeof current.cleanup === 'function') { try { current.cleanup(); } catch (e) { console.error(e); } }
      current = null;
    }
  }


  /* ---------- "לימוד הכללים": a guided first round ----------
     A game may carry tutorial: { level, puzzle, steps }. The game plays its puzzle (ctx.tutorial) as one round, and
     this runner walks the player through it: a bubble says what to do, a ring marks where, taps elsewhere are held
     back, and after each move the bubble says why it was right. A step is
       { say, tap: selector | fn(board) → element, why, wait: fn(board) → true when the step is done }   (a move)
       { say, show: selector | fn }                                                                      (a look)
     When the round ends (ctx.finish) the player is told "עכשיו אתם" and the real game starts. */
  function Tutor(game, board, onDone) {
    var T = game.tutorial, steps = T.steps, i = -1, raf = 0, phase = 'say', finished = false, gone = false;
    var missingSince = 0;
    var ring = el('div', { class: 'tut-ring', 'aria-hidden': 'true' });
    var marks = []; // circles around a row / a column, and dots on single squares, that the bubble talks about
    function drawMarks(mk) {
      var want = [];
      if (mk) {
        (mk.boxes || []).forEach(function (els) { els = (els || []).filter(Boolean); if (els.length) want.push({ cls: 'tut-box', els: els }); });
        (mk.dots || []).filter(Boolean).forEach(function (e) { want.push({ cls: 'tut-dot', els: [e] }); });
        (mk.nos || []).filter(Boolean).forEach(function (e) { want.push({ cls: 'tut-no', els: [e] }); }); // "not this one"
      }
      while (marks.length < want.length) { var m0 = el('div', { 'aria-hidden': 'true' }); document.body.appendChild(m0); marks.push(m0); }
      marks.forEach(function (m, k) {
        var w = want[k];
        if (!w) { m.hidden = true; return; }
        var L = 1e9, T = 1e9, R = -1e9, B = -1e9;
        w.els.forEach(function (e) { var r = e.getBoundingClientRect(); L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom); });
        var pad = w.cls === 'tut-box' ? 5 : 2;
        m.className = w.cls; m.hidden = false;
        m.style.left = (L - pad) + 'px'; m.style.top = (T - pad) + 'px'; m.style.width = (R - L + 2 * pad) + 'px'; m.style.height = (B - T + 2 * pad) + 'px';
      });
    }
    var text = el('p', { class: 'tut-text' });
    var count = el('span', { class: 'tut-count' });
    var next = el('button', { class: 'btn btn-primary tut-next', type: 'button', onclick: onNext }, 'המשך ←');
    var skip = el('button', { class: 'tut-skip', type: 'button', onclick: function () { stop(); onDone(true); } }, 'דלג על הלימוד');
    var bubble = el('div', { class: 'tut-bubble', role: 'dialog', 'aria-live': 'polite', 'aria-label': 'לימוד הכללים' }, [
      el('div', { class: 'tut-top' }, [el('span', { class: 'tut-badge' }, '🎓 לימוד הכללים'), count]), text, el('div', { class: 'tut-row' }, [skip, next])]);
    document.body.appendChild(ring);
    document.body.appendChild(bubble);
    document.body.classList.add('in-tutorial');

    function find(sel) { try { return typeof sel === 'function' ? sel(board) : board.querySelector(sel); } catch (e) { return null; } }
    function target() {
      var st = steps[i];
      if (!st || phase !== 'say') return null;
      return find(st.tap || st.show);
    }
    // every frame: the ring follows its element (games redraw their boards), the bubble keeps clear of it
    function place() {
      var t = target();
      if (t) {
        var r = t.getBoundingClientRect();
        ring.hidden = false;
        ring.style.left = (r.left - 6) + 'px'; ring.style.top = (r.top - 6) + 'px';
        ring.style.width = (r.width + 12) + 'px'; ring.style.height = (r.height + 12) + 'px';
        // what the bubble talks about (a quoted clue: root.__tutKeep()) must stay in sight too
        var keep = null; try { keep = board.__tutKeep ? board.__tutKeep() : null; } catch (e) { keep = null; }
        if (keep && keep.isConnected) {
          var kr = keep.getBoundingClientRect();
          r = { top: Math.min(r.top, kr.top), bottom: Math.max(r.bottom, kr.bottom), height: Math.max(r.bottom, kr.bottom) - Math.min(r.top, kr.top) };
        }
        // the bubble stays at the bottom unless it would cover the marked place: going to the top hides what is there
        // (the faces to remember, the board), so it moves only when it must
        var bh = bubble.offsetHeight, H = window.innerHeight;
        var coversBelow = r.bottom + 14 > H - bh - 10, coversAbove = r.top - 14 < bh + 10;
        bubble.classList.toggle('at-top', coversBelow && !coversAbove ? true : coversBelow && coversAbove ? r.top + r.height / 2 > H * 0.55 : false);
      } else ring.hidden = true;
      var stM = steps[i], mkFn = stM && (phase === 'say' ? stM.mark : phase === 'why' ? stM.whyMark : null);
      try { drawMarks(mkFn ? mkFn(board) : null); } catch (e) { drawMarks(null); }
      // a text made from the game (a function) follows it: e.g. it can tell what was shown once the game has shown it
      var st0 = steps[i];
      if (phase === 'say' && st0 && typeof st0.say === 'function') { var m0 = txt(st0.say) || ''; if (text.textContent !== m0) text.textContent = m0; }
      // a move whose place does not show up (the game asked something else): after a while, let the player go on
      var st = steps[i];
      if (phase === 'say' && st && st.tap && !t) {
        if (!missingSince) missingSince = Date.now();
        else if (Date.now() - missingSince > 12000 && next.hidden) { next.hidden = false; next.textContent = 'המשך ←'; }
      } else missingSince = 0;
      raf = requestAnimationFrame(place);
    }
    function txt(v) { try { return typeof v === 'function' ? v(board) : v; } catch (e) { return ''; } }
    function say(msg, button) {
      text.textContent = txt(msg) || '';
      next.hidden = !button;
      if (button) next.textContent = button;
      bubble.classList.remove('shake');
    }
    function go(k) {
      i = k;
      if (i >= steps.length) { phase = 'wait'; if (finished || T.free) end(); else say('יפה! עוד רגע…', null); return; }
      var st = steps[i];
      phase = 'say';
      count.textContent = 'צעד ' + (i + 1) + ' מתוך ' + steps.length;
      say(st.say, st.tap ? null : 'המשך ←');
    }
    function onNext() {
      if (phase === 'end') { stop(); onDone(false); return; }
      go(i + 1);
    }
    // a move was made on the marked place: is the step done? then why it was right
    function moved() {
      var st = steps[i];
      var tries = 0;
      function look() {
        if (gone || steps[i] !== st || phase !== 'say') return;
        // not yet: more taps on the same place are needed, or the game is still moving (checked again for a while)
        var waitFn = st.wait || (st.multi ? function (b) { return !find(st.tap); } : null);
        if (waitFn && !waitFn(board)) { if (++tries < 40) setTimeout(look, 250); return; }
        var why = txt(st.why);
        if (why) { phase = 'why'; say('✓ ' + why, i === steps.length - 1 && !finished && !T.free ? null : 'המשך ←'); if (i === steps.length - 1) lastWhy = true; }
        else go(i + 1);
      }
      setTimeout(look, 120); // after the game has handled the tap
    }
    var lastWhy = false, pressed = null;
    // taps: on the marked place they pass to the game; anywhere else on the board they are held back
    function guardEvt(e) {
      if (bubble.contains(e.target)) return;
      if (e.target.closest && e.target.closest('.play-head, .confirm')) return; // leaving stays possible
      var st = steps[i], t = phase === 'say' && st && st.tap ? find(st.tap) : null;
      if (t && t.contains(e.target)) {
        // several right answers: each one tapped leaves the list, the ring moves to the next
        if (e.type === 'click' && st.multi) { var mk = t.closest('[data-tut]') || t; setTimeout(function () { mk.removeAttribute('data-tut'); }, 0); }
        if (e.type === 'click') moved();
        else if (e.type === 'pointerdown') pressed = { on: e.target, at: Date.now(), st: st };
        return;
      }
      // a game that moves on the press (not the click) has moved the mark on before the click comes: the click of
      // that same press still counts as the tap on the marked place
      if (e.type === 'click' && pressed && pressed.on === e.target && pressed.st === st && phase === 'say' && Date.now() - pressed.at < 1500) {
        pressed = null; moved(); return;
      }
      e.preventDefault(); e.stopPropagation();
      if (e.type === 'click') { bubble.classList.remove('shake'); void bubble.offsetWidth; bubble.classList.add('shake'); }
    }
    function guardKey(e) {
      if (bubble.contains(e.target)) return;
      var st0 = steps[i], t0 = phase === 'say' && st0 && st0.tap ? find(st0.tap) : null;
      if (t0 && t0.contains(e.target)) return; // typing into the marked box (a game's own text field)
      if (e.key === 'Enter' && !next.hidden) { e.preventDefault(); next.click(); }
      e.stopPropagation();
    }
    ['click', 'pointerdown', 'mousedown', 'touchstart'].forEach(function (t) { document.addEventListener(t, guardEvt, true); });
    document.addEventListener('keydown', guardKey, true);
    function end() {
      phase = 'end';
      ring.hidden = true;
      count.textContent = '';
      skip.hidden = true;
      // "רמז" is mentioned only in a game that has one
      var hasHint = [].some.call(board.querySelectorAll('button'), function (x) { return /רמז/.test(x.textContent); });
      say('🎉 כל הכבוד! עכשיו אתם יודעים את הכללים. מכאן ממשיכים לבד' + (hasHint ? ', ויש "רמז" אם נתקעים' : '.'), 'מתחילים לשחק ▶');
    }
    function stop() {
      if (gone) return;
      gone = true;
      cancelAnimationFrame(raf);
      ['click', 'pointerdown', 'mousedown', 'touchstart'].forEach(function (t) { document.removeEventListener(t, guardEvt, true); });
      document.removeEventListener('keydown', guardKey, true);
      ring.remove(); bubble.remove();
      marks.forEach(function (m) { m.remove(); });
      document.body.classList.remove('in-tutorial');
    }
    place();
    go(0);
    return {
      // the game finished its round: the end message (after the last "why" was read)
      finished: function () {
        finished = true;
        if (phase === 'why' && lastWhy) { say(text.textContent, 'המשך ←'); return; }
        // a look step on screen (e.g. a closing remark after the last move) is read first: "המשך" then ends it
        if (phase === 'say' && steps[i] && !steps[i].tap) return;
        if (phase !== 'why') end();
      },
      stop: stop
    };
  }

  /* test (js/ability-test.js): the game opens for ONE question of the ability test. { raw: the game's own level, seconds,
     practice: no clock and the answer is shown, progress: the words beside the clock, onAnswer(ok, ms, late), onPracticed(),
     onLeave() }. The first ctx.feedback is the answer; nothing is kept in the player's levels. */
  /* book (js/book.js): the game is a page of the interactive book. { level, rival: the character it is against, onEnd(won),
     onLeave() }. The player's own levels and medals do not change. */
  function startGame(game, daily, level, tutorial, test, book) {
    tutorial = !!(tutorial && game.tutorial);
    endCurrent();
    clear();
    screenGame = game;
    setDepth(origin.depth + 3); // back → "leave?", back → instructions, back → where the game was chosen
    refreshScreen = null;
    level = clampLevel(book ? book.level : level || getLevel(game.id), game.id);
    var realLevel = level;
    if (tutorial) level = game.tutorial.level || 1; // the guided round has its own small puzzle
    var timed = test ? !test.practice : !!BG.state.prefs.timer && !tutorial && !book;
    var endless = !tutorial && !daily && !test && !book && endlessAt(game.id, realLevel);
    var session = { game: game, active: true, daily: daily, cleanup: null, intervals: [], startedAt: Date.now(),
      endless: endless, level: level, boards: 0 };
    current = session;

    var clock = el('span', { class: 'play-clock', hidden: !timed, 'aria-label': 'זמן שעבר' }, '0:00');
    if (timed && !test) {
      session.intervals.push(setInterval(function () {
        clock.textContent = formatTime(Date.now() - session.startedAt);
      }, 1000));
    }

    var progressText = el('span', { class: 'play-progress' }, '');
    var progressBar = el('span', { class: 'play-bar-fill' });
    var status = el('p', { class: 'play-status' }, '');
    var board = el('div', { class: 'play-board' });
    var toast = el('div', { class: 'toast', role: 'status', hidden: true });

    // both leave the round, so both ask first; "exit" goes back to the instructions, the house to home
    var leaveTo = null;
    function askLeave(target) { leaveTo = target; confirmBox.hidden = false; exitBtn.hidden = true; homeBtn.hidden = true; }
    function keepPlaying() { confirmBox.hidden = true; exitBtn.hidden = false; homeBtn.hidden = false; setDepth(origin.depth + 3); }
    // the phone's back button: first it asks "leave?"; pressed again, it leaves the game for its instructions
    session.onBack = function (left) {
      if (confirmBox.hidden && left > origin.depth + 1) askLeave('intro');
      else if (test) test.onLeave();
      else if (book) book.onLeave();
      else if (left >= origin.depth + 1) renderIntro(game, daily);
      else origin.back();
    };
    // the game's three buttons look alike: a picture and a small word under it
    function toolBtn(svg, word, onclick) {
      return el('button', { class: 'btn btn-quiet btn-sm play-tool', type: 'button', onclick: onclick }, [
        el('span', { class: 'btn-ico', 'aria-hidden': 'true', html: svg }), el('span', { class: 'play-tool-word' }, word)]);
    }
    var EXIT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
    var exitBtn = toolBtn(EXIT_SVG, 'יציאה', function () { askLeave('intro'); });
    var homeBtn = toolBtn(document.querySelector('#btn-home svg').outerHTML, 'דף הבית', function () { askLeave('home'); });
    var confirmBox = el('div', { class: 'confirm', hidden: true, role: 'group', 'aria-label': 'יציאה מהמשחק' }, [
      el('span', null, test ? 'לעצור את המבחן? אפשר להמשיך אותו אחר כך.' : book ? 'לחזור לספר בלי לסיים את המשחק?' : endless ? 'לצאת מהמשחק?' : 'לצאת מהמשחק? הסיבוב הזה לא יישמר.'),
      el('span', { class: 'confirm-actions' }, [
        el('button', { class: 'btn btn-primary btn-sm', type: 'button', onclick: keepPlaying }, 'להמשיך לשחק'),
        el('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: function () { if (test) test.onLeave(); else if (book) book.onLeave(); else if (leaveTo === 'home') renderHome(); else renderIntro(game, daily); } }, test ? 'כן, לעצור' : book ? 'כן, לספר' : 'כן, לצאת')
      ])
    ]);

    // the top bar is hidden while playing, so settings stay reachable from the game header
    var settingsBtn = toolBtn(document.querySelector('#btn-settings svg').outerHTML, 'הגדרות', function () { openSettings({ gameId: game.id }); });
    /* the progress line sits under the game's name, beside the buttons, so the board gets that row's height */
    var progressRow = el('div', { class: 'play-progress-row' }, [
      el('span', { class: 'play-bar', 'aria-hidden': 'true' }, progressBar),
      progressText,
      test ? null : tutorial ? el('span', { class: 'level-pill tut-pill' }, '🎓 לימוד') : book ? el('span', { class: 'level-pill' }, 'מול ' + book.rival.name) : game.noLevels ? null : levelPill(level), // beside the progress, not the name
      clock
    ]);
    var head = el('div', { class: 'play-head' }, [
      el('div', { class: 'play-title' }, [gameIcon(game), el('div', { class: 'play-title-text' }, [el('span', { class: 'play-name' }, game.name), progressRow])]),
      test || book ? null : homeBtn,
      test || book ? null : settingsBtn,
      exitBtn
    ]);

    document.body.classList.add('is-playing');
    app.appendChild(el('section', { class: 'play' + (test ? ' is-test' : '') }, [
      head,
      confirmBox,
      status,
      board,
      toast
    ]));
    session.unfit = fitToScreen(board);
    /* the screen changed height (a phone's address bar shows or hides, the phone turns, a browser bar opens):
       a board sized to the screen is sized again, bigger or smaller, after the change settles */
    (function () {
      var t = 0, lastH = window.innerHeight, lastW = window.innerWidth;
      function onResize() {
        clearTimeout(t);
        t = setTimeout(function () {
          if (!session.active || (window.innerHeight === lastH && window.innerWidth === lastW)) return;
          lastH = window.innerHeight; lastW = window.innerWidth;
          // every sizing the board on show registered (ctx.fitSize, ctx.fitSteps, ctx.onScreenChange), in order
          (session.sizers || []).slice().forEach(function (z) {
            if (!z.el.isConnected) { session.sizers.splice(session.sizers.indexOf(z), 1); return; }
            try { z.fn(); } catch (e) { console.error(e); }
          });
        }, 200);
      }
      window.addEventListener('resize', onResize);
      var unfit = session.unfit;
      session.unfit = function () { clearTimeout(t); window.removeEventListener('resize', onResize); if (unfit) unfit(); };
    })();

    /* the test's clock: the seconds left, and the bar getting shorter. It waits while the game's own studying time runs. */
    var testClock = { left: test ? test.seconds * 1000 : 0, used: 0, paused: false };
    function answered(ok, late) { // the one answer of a test question
      session.active = false;
      stopTimers(session);
      document.querySelector('.play').style.visibility = 'hidden'; // right or wrong is not shown
      setTimeout(function () { test.onAnswer(ok, testClock.used, late); }, 0); // after the game finished its own click
    }
    if (test) {
      progressText.textContent = test.progress;
      if (timed) {
        var lastTick = Date.now();
        var showLeft = function () {
          clock.textContent = '⏱ ' + formatTime(Math.ceil(testClock.left / 1000) * 1000);
          clock.classList.toggle('is-low', testClock.left <= 10000);
          progressBar.style.width = Math.max(0, testClock.left / (test.seconds * 10)) + '%';
        };
        showLeft();
        session.intervals.push(setInterval(function () {
          var now = Date.now(), d = now - lastTick; lastTick = now;
          if (testClock.paused || !session.active) return;
          testClock.left -= d; testClock.used += d;
          if (testClock.left <= 0) { answered(false, true); return; }
          showLeft();
        }, 200));
      }
    }

    function guard(fn) {
      return function () { if (session.active) return fn.apply(null, arguments); };
    }

    var ctx = {
      level: test ? test.raw : tutorial ? level : BG.gameLevel(game.id, level), // the game's own level scale (some skip their easy start)
      timed: timed,
      /* Timer mode only: a countdown bar above `button`'s row that presses it when time runs out.
         With the timer off (the default) it does nothing and the player sets the pace. */
      studyTimer: function (button, ms) {
        if (!timed || !session.active || !button) return function () {};
        var fill = el('span', { class: 'study-timer-fill' });
        var label = el('span', { class: 'study-timer-label' }, '');
        var wrap = el('div', { class: 'study-timer', role: 'timer' }, [el('span', { class: 'study-timer-bar', 'aria-hidden': 'true' }, fill), label]);
        var row = button.parentNode && button.parentNode !== board ? button.parentNode : button;
        if (row.parentNode && !test) row.parentNode.insertBefore(wrap, row); // the ability test shows it in its own clock
        clock.classList.toggle('is-study', !!test);
        var end = Date.now() + ms;
        var id = null;
        function stop() {
          if (id !== null) { clearInterval(id); id = null; }
          wrap.remove();
          testClock.paused = false;
          if (test) { clock.classList.remove('is-study'); showLeft(); }
          button.removeEventListener('click', stop);
        }
        function tick() {
          var left = end - Date.now();
          fill.style.width = Math.max(0, left / ms * 100) + '%';
          label.textContent = 'נותרו ' + Math.max(0, Math.ceil(left / 1000)) + ' שניות';
          if (test) { clock.textContent = '👁 ' + formatTime(Math.max(0, Math.ceil(left / 1000) * 1000)); progressBar.style.width = fill.style.width; }
          if (left <= 0) {
            stop();
            if (session.active && button.isConnected && !button.disabled) button.click();
          }
        }
        button.addEventListener('click', stop);
        testClock.paused = true; // (the ability test) answering time starts after the studying time
        id = setInterval(tick, 200);
        session.intervals.push(id);
        tick();
        return stop;
      },
      el: el,
      shuffle: function (a) { return U.shuffle(a); },
      randInt: function (a, b) { return U.randInt(a, b); },
      pick: function (a) { return U.pick(a); },
      /* n items of pool that this game has not used lately (people's names, animals, stories): the ones used
         longest ago come first, so the same level and the next levels bring different ones and nothing gets
         mixed up with the game before. kind names the list; keyOf gives a short key for an item. */
      fresh: function (kind, pool, n, keyOf) {
        keyOf = keyOf || function (x) { return typeof x === 'object' ? JSON.stringify(x) : String(x); };
        var all = BG.state.recent || (BG.state.recent = {});
        var id = game.id + ':' + kind, mem = all[id] || [];
        var rank = function (x) { return mem.indexOf(keyOf(x)); }; // -1 = not used lately; small = used long ago
        var out = U.shuffle(pool.slice()).sort(function (a, b) { return rank(a) - rank(b); }).slice(0, n);
        out.forEach(function (x) { var k = keyOf(x), j = mem.indexOf(k); if (j >= 0) mem.splice(j, 1); mem.push(k); });
        var cap = Math.max(n, Math.floor(pool.length * 0.8));
        all[id] = mem.slice(Math.max(0, mem.length - cap));
        BG.save();
        return out;
      },
      /* n items of `all` that this game has NOT shown yet (user: no expression may come back): an item comes again only
         after every one was shown. rank(x) = how well x suits this level (0 best); among the unshown, the best ranks
         come first, so a level may borrow an easier or harder item rather than repeat one. The guided round is not
         remembered. */
      freshAll: function (kind, all, n, keyOf, rank) {
        rank = rank || function () { return 0; };
        var rec = BG.state.recent || (BG.state.recent = {});
        var id = game.id + ':all:' + kind, seen = rec[id] || [];
        var unseen = all.filter(function (x) { return seen.indexOf(keyOf(x)) === -1; });
        var best = function (list) { return U.shuffle(list).sort(function (a, b) { return rank(a) - rank(b); }); };
        var out = best(unseen).slice(0, n), more = [];
        if (out.length < n) {
          // the last unshown ones first; then the list starts again (without them) for the rest
          more = best(all.filter(function (x) { return out.indexOf(x) === -1; })).slice(0, n - out.length);
          seen = [];
        }
        if (!tutorial) { rec[id] = seen.concat((more.length ? more : out).map(keyOf)); BG.save(); }
        return U.shuffle(out.concat(more));
      },
      /* For games that build a whole board from a list (and so cannot use freshAll): unseenFirst orders the list with
         the items not shown yet first (each part shuffled; when all were shown the memory starts again), and
         markSeen records the items the board used. */
      unseenFirst: function (kind, list, keyOf) {
        var rec = BG.state.recent || (BG.state.recent = {}), id = game.id + ':all:' + kind, seen = rec[id] || [];
        var un = list.filter(function (x) { return seen.indexOf(keyOf(x)) === -1; });
        if (!un.length) { rec[id] = []; un = list.slice(); }
        return U.shuffle(un).concat(U.shuffle(list.filter(function (x) { return un.indexOf(x) === -1; })));
      },
      // the items of list not shown yet; when fewer than min are left, the memory starts again and all come back
      unseen: function (kind, list, keyOf, min) {
        var rec = BG.state.recent || (BG.state.recent = {}), id = game.id + ':all:' + kind, seen = rec[id] || [];
        var un = list.filter(function (x) { return seen.indexOf(keyOf(x)) === -1; });
        if (un.length < (min || 1)) { rec[id] = []; return list.slice(); }
        return un;
      },
      markSeen: function (kind, items, keyOf) {
        if (tutorial) return;
        var rec = BG.state.recent || (BG.state.recent = {}), id = game.id + ':all:' + kind, seen = rec[id] || [];
        items.forEach(function (x) { var k = keyOf(x); if (seen.indexOf(k) === -1) seen.push(k); });
        rec[id] = seen; BG.save();
      },
      /* No repeating riddles (user 2026-12-10: "check the other games for repeating riddles"): make() builds a
         riddle; one played lately (in any level, kept between visits) is set aside and another is built. When every
         try was played, the one played longest ago is used. keyOf(r) says what the riddle IS (default: all its data). */
      noRepeat: function (make, keyOf, tries) {
        keyOf = keyOf || function (r) {
          var seen = [];
          return JSON.stringify(r, function (k, v) {
            if (typeof v === 'function' || (v && typeof v === 'object' && v.nodeType)) return undefined;
            // the answers to choose from come shuffled: left out, or the same question looks new (seen in חשבון בראש)
            if (k === 'choices' || k === 'options') return undefined;
            if (v && typeof v === 'object') { if (seen.indexOf(v) >= 0) return undefined; seen.push(v); }
            return v;
          });
        };
        var rec = BG.state.recent || (BG.state.recent = {}), id = game.id + ':riddles', mem = rec[id] || (rec[id] = []);
        var best = null, bestAt = Infinity, bestKey = null;
        for (var t = 0; t < (tries || 20); t++) {
          var r = make();
          if (r === null || r === undefined) continue;
          var k = String(keyOf(r)), h = 0;
          for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; // a short fingerprint is enough
          k = h.toString(36);
          var at = mem.indexOf(k);
          if (at < 0) { best = r; bestKey = k; break; }
          if (at < bestAt) { best = r; bestAt = at; bestKey = k; }
        }
        if (best !== null && !tutorial) {
          var j = mem.indexOf(bestKey);
          if (j >= 0) mem.splice(j, 1);
          mem.push(bestKey);
          if (mem.length > 300) mem.splice(0, mem.length - 300);
          BG.save();
        }
        return best;
      },
      /* The solution is the last resort (user: "we don't want to push elders to choose the easy solution"): btn
         ("פתרון") stays hidden until the player tried: after `after` (2) presses of hintBtn, or calls of
         btn.__lastResort() (a check that was not right). */
      lastResort: function (btn, hintBtn, after) {
        if (!btn) return;
        var n = 0;
        after = after || 2;
        btn.hidden = true;
        btn.__lastResort = function () { n++; if (n >= after) btn.hidden = false; };
        if (hintBtn) hintBtn.addEventListener('click', btn.__lastResort);
        ctx.confirmTap(btn);
      },
      /* A solution button asks first: the first tap only says "בטוחים? לחצו שוב", the second shows the solution
         (a finger that slips onto it does not give the answer away). Back to its words after a few seconds. */
      confirmTap: function (btn, ask) {
        if (!btn || btn.__confirm) return;
        btn.__confirm = true;
        var words = null, armed = false, timer = 0;
        btn.addEventListener('click', function (ev) {
          if (armed) { armed = false; clearTimeout(timer); if (words !== null) btn.textContent = words; return; } // the second tap: go on
          ev.stopImmediatePropagation(); ev.preventDefault();
          armed = true; words = btn.textContent;
          btn.textContent = ask || 'בטוחים? לחצו שוב כדי לראות את הפתרון';
          timer = setTimeout(function () { armed = false; btn.textContent = words; }, 4000);
        }, true);
      },
      isActive: function () { return session.active; },
      // how long a solved board stays where no button can wait (see `solved` below)
      SOLVED_MS: 2500,
      /* after a right answer with an explanation on the board: time to read it before the next question
         (3.5 s for a short line, longer for a long one, at most 7 s) */
      readMs: function (text) { return Math.min(7000, Math.max(3500, 1800 + String(text || '').length * 60)); },
      /* the arrow keys of a keyboard: fn(dx, dy) with dx = +1 for right on the screen, dy = +1 for down. Register once
         per game; it stops by itself when the game ends. */
      arrows: function (fn) {
        var h = function (e) {
          if (!session.active) { document.removeEventListener('keydown', h); return; }
          var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
          if (!d || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
          var ae = document.activeElement;
          if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
          e.preventDefault();
          fn(d[0], d[1]);
        };
        document.addEventListener('keydown', h);
      },
      wait: function (ms) {
        return new Promise(function (resolve) {
          setTimeout(function () { if (session.active) resolve(); }, ms);
        });
      },
      /* Short screens (a phone with its browser bars): add the classes one after another to `host` while the page is
         taller than the screen; each class makes the round a little more compact. Starts from none. */
      /* A board as big as the screen allows: sets the CSS length `name` (a square's side) on `target` to the
         largest size, at most `maxExpr` (a CSS length, usually the width limit), and at least minPx, that keeps the
         page on one screen with `reserve` px to spare (room for a hint line). Call it once the round's board and
         buttons are on the page (and again when something is added under it). On a computer a stylesheet rule
         with !important may set the size instead; this then changes nothing. Returns the size in px. */
      /* A game's own sizing of the board on show, run again when the screen changes height (a phone's address bar
         shows or hides, the phone turns): el = the element it sizes (the entry goes when el leaves the page),
         key = one entry per key (a new board replaces the last one's). fitSize and fitSteps register themselves. */
      onScreenChange: function (el, fn, key) {
        if (!el || typeof fn !== 'function') return;
        var list = session.sizers || (session.sizers = []);
        for (var i = list.length - 1; i >= 0; i--) if (!list[i].el.isConnected || (key && list[i].key === key)) list.splice(i, 1);
        list.push({ el: el, fn: fn, key: key || null });
      },
      fitSize: function (target, name, maxExpr, minPx, reserve) {
        if (!target || !target.isConnected) return 0;
        session.refit = function () { ctx.fitSize(target, name, maxExpr, minPx, reserve); };
        ctx.onScreenChange(target, session.refit, 'fitSize ' + name);
        var probe = el('div', { 'aria-hidden': 'true', style: { position: 'absolute', visibility: 'hidden', height: '0', width: 'var(' + name + ')' } });
        target.style.setProperty(name, maxExpr);
        target.appendChild(probe);
        var hi = probe.getBoundingClientRect().width;
        probe.remove();
        // the page is never shorter than the screen, so measure where the board ends (plus the margin under it)
        var pad = parseFloat(getComputedStyle(app).paddingBottom) || 0;
        var room = window.innerHeight - (reserve || 0) - pad;
        function fits(v) {
          target.style.setProperty(name, v + 'px');
          return board.getBoundingClientRect().bottom + window.scrollY <= room && document.documentElement.scrollWidth <= window.innerWidth;
        }
        var lo = Math.min(minPx || 30, hi);
        if (fits(hi)) return hi;
        if (!fits(lo)) return lo;
        for (var k = 0; k < 9 && hi - lo > 0.5; k++) { var mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
        lo = Math.floor(lo);
        target.style.setProperty(name, lo + 'px');
        return lo;
      },
      fitSteps: function (host, classes) {
        if (!host) return;
        ctx.onScreenChange(host, function () { ctx.fitSteps(host, classes); }, 'fitSteps ' + classes.join(' '));
        classes.forEach(function (c) { host.classList.remove(c); });
        classes.some(function (c) {
          if (document.documentElement.scrollHeight <= window.innerHeight + 1) return true;
          host.classList.add(c); return false;
        });
      },
      /* After a mistake: keep the explanation on screen and wait for the player to tap "הבנתי, ממשיכים"
         instead of moving on by itself. Resolves when tapped. place: an element the game emptied (its own button
         row), so the button takes that room instead of adding a row under the board. */
      next: function (label, place) {
        if (book && label === 'לסיכום') label = 'בחזרה לספר';
        return new Promise(function (resolve) {
          if (!session.active) return;
          var b = el('button', { class: 'btn btn-primary btn-lg g-next', type: 'button', onclick: function () {
            b.remove(); if (session.active) resolve();
          } }, label || 'הבנתי, ממשיכים');
          var box = !place && board.querySelector('.is-wrong'); box = box && box.parentNode;
          if (place && place.isConnected) { place.innerHTML = ''; place.hidden = false; place.appendChild(b); }
          else if (box && box !== board && /choices|opts|pad/.test(box.className) && box.children.length >= 3) {
            /* a row of answers: only the chosen and the right one stay (they move together), and the button takes the
               room the others leave, so the page does not grow */
            [].forEach.call(box.children, function (c) {
              if (c !== b && !c.classList.contains('is-correct') && !c.classList.contains('is-wrong')) c.style.display = 'none';
            });
            b.style.gridColumn = '1 / -1'; b.style.justifySelf = 'center';
            box.appendChild(b);
          } else board.appendChild(b);
          setTimeout(function () { try { b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }, 50);
        });
      },
      /* A solved board, or a right answer with an explanation: it stays on the screen until the player goes on (user: a
         timer hurries the elderly, who do not see what happened). The button takes the room of the game's own buttons, so
         nothing moves. In the guided round and in the ability test: a short wait, they have their own way on.
         Resolves when tapped. */
      solved: function (label) {
        if (tutorial || test) return ctx.wait(ctx.SOLVED_MS);
        return new Promise(function (resolve) {
          if (!session.active) return;
          var since = Date.now(), last = !endless && session.cur >= session.total;
          // the row of the game's own buttons: .g-actions, or else the last row that has nothing but buttons
          var rows = [].filter.call(board.querySelectorAll('.g-actions'), function (x) { return x.offsetHeight > 0; });
          if (!rows.length) [].forEach.call(board.querySelectorAll('.btn'), function (x) {
            var p = x.parentNode; if (x.offsetHeight && p !== board && [].every.call(p.children, function (k) { return k.tagName === 'BUTTON'; })) rows.push(p);
          });
          var row = rows[rows.length - 1], kids = row ? [].slice.call(row.children) : [], was = kids.map(function (k) { return k.style.display; });
          if (row) { row.style.minHeight = row.offsetHeight + 'px'; row.style.minWidth = Math.min(board.clientWidth, Math.max(row.offsetWidth, 224)) + 'px'; kids.forEach(function (k) { k.style.display = 'none'; }); }
          var b = el('button', { class: 'btn btn-primary g-next' + (row ? ' g-solved' : ' btn-lg g-float'), type: 'button', onclick: function () {
            b.remove();
            if (row) { row.style.minHeight = row.style.minWidth = ''; kids.forEach(function (k, i) { k.style.display = was[i]; }); }
            session.startedAt += Date.now() - since; // looking at the board is not counted in the time
            if (session.active) resolve();
          } }, label || (last ? (book ? 'בחזרה לספר' : 'לסיכום') : 'ממשיכים'));
          (row || board.querySelector('.g-side') || board).appendChild(b);
          status.classList.add('is-cheer');
          setTimeout(function () {
            try {
              if (row) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
              else { // the floating button covers the last lines: a little scroll brings them above it
                var more = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
                if (more > 0 && more <= 170) window.scrollBy({ top: more, behavior: 'smooth' });
              }
            } catch (e) { /* ignore */ }
          }, 50);
        });
      },
      setProgress: guard(function (cur, total) {
        session.cur = cur; session.total = total;
        if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' }); // each round starts at the top
        if (test) { // the test says which question this is; in a run of cards, also which card
          if (test.cards) progressText.textContent = test.progress + ' · כרטיס ' + cur + '/' + total;
          return;
        }
        progressText.innerHTML = '';
        if (endless) { // board after board: just its number
          session.boards = cur - 1;
          progressBar.parentNode.hidden = true;
          if (game.noLevels) { progressText.appendChild(el('span', null, 'משחק חופשי')); return; } // the game counts by itself
          progressText.setAttribute('aria-label', 'משחק חופשי, לוח ' + cur);
          progressText.appendChild(el('span', { 'aria-hidden': 'true' }, 'משחק חופשי · לוח ' + cur));
          return;
        }
        progressText.setAttribute('aria-label', 'שלב ' + cur + ' מתוך ' + total);
        // a phone shows the short "שלב 2/6" beside the buttons
        progressText.appendChild(el('span', { 'aria-hidden': 'true' }, ['שלב ' + cur, el('span', { class: 'pp-of' }, ' מתוך '),
          el('span', { class: 'pp-sl' }, '/'), String(total)]));
        progressBar.style.width = Math.round(((cur - 1) / total) * 100) + '%';
      }),
      // a long line (a hint, an explanation) is set a little smaller, so it takes two lines instead of three
      setStatus: guard(function (text) {
        if (book) text = book.words(text); // the character's name instead of "המחשב"
        var h = status.offsetHeight;
        status.textContent = text || ''; status.classList.toggle('is-long', String(text || '').length > 45);
        status.classList.remove('is-cheer');
        // a board sized by fitSize follows the status line when it gets taller or shorter (a hint, an explanation)
        if (session.refit && status.offsetHeight !== h) session.refit();
      }),
      sound: function (kind, note) { if (session.active) U.playSound(kind, note); },
      // ok: true, false, or 'fixed' (solved after a mistake or with help: the happy sound and a green pop-up all the same)
      feedback: function (ok, message) {
        if (!session.active) return new Promise(function () {});
        if (book) message = book.words(message);
        if (test && !test.practice) { answered(ok === true, false); return new Promise(function () {}); }
        var fixed = ok === 'fixed';
        U.playSound(fixed ? 'fixed' : ok ? 'good' : 'bad');
        toast.textContent = message || U.pick(fixed ? FIXED : ok ? PRAISE : ENCOURAGE);
        toast.className = 'toast ' + (ok ? 'is-good' : 'is-bad');
        toast.hidden = false;
        if (test) { // the practice question: its answer stays to look at, and one button goes on
          session.active = false;
          setTimeout(function () { toast.hidden = true; }, 1800);
          board.classList.add('ab-done');
          board.parentNode.insertBefore(el('div', { class: 'ab-next' }, el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { test.onPracticed(); } }, 'הבנתי, לשאלות')), board);
          return new Promise(function () {});
        }
        return ctx.wait(1500).then(function () { toast.hidden = true; });
      },
      // solved after a mistake or with help, and a button waits ("ממשיכים"): the happy sound, and the words in green
      // in the status line (no pop-up: it would cover the button). text: what to say; a FIXED praise when left out
      cheer: function (text) {
        if (!session.active) return;
        U.playSound('fixed');
        ctx.setStatus(text || U.pick(FIXED));
        status.classList.add('is-cheer');
      },
      cheerWord: function () { return U.pick(FIXED); },
      tutorial: tutorial ? game.tutorial : null,
      test: !!test && !test.practice, // a question of the ability test: no hints, right and wrong are not shown
      cards: test ? test.cards || 0 : 0, // the ability test: this many cards make one question (games of quick cards)
      endless: endless, // the game goes on to a new board after each one and never calls finish
      daily: !!daily || !!book, // part of the day's workout (a game may then not keep its board for later)
      finish: guard(function (result) {
        if (tutorial) { session.tutor.finished(); return; } // the guided round: the runner says "עכשיו אתם"
        if (book) {
          session.active = false; stopTimers(session);
          if (typeof session.cleanup === 'function') { try { session.cleanup(); } catch (e) { console.error(e); } }
          current = null; book.onEnd(!!result && result.total > 0 && result.correct >= result.total); return;
        }
        if (test) { // a run of cards ended (the ability test): right when at most one card was wrong
          if (!test.practice) { answered(result.correct >= result.total - 1, false); return; }
          session.active = false; stopTimers(session); test.onPracticed(); return;
        }
        session.active = false;
        stopTimers(session);
        if (typeof session.cleanup === 'function') { try { session.cleanup(); } catch (e) { console.error(e); } }
        current = null;
        renderResult(game, daily, level, result || { correct: 0, total: 0 }, timed ? Date.now() - session.startedAt : null);
      })
    };

    if (tutorial) {
      // the runner starts after the game drew its board; it ends with the real game at the player's level
      setTimeout(function () {
        if (!session.active) return;
        session.tutor = Tutor(game, board, function () {
          BG.state.tutored[game.id] = true; BG.save();
          startGame(game, daily, realLevel, false, null, book);
        });
      }, 60);
    }
    try {
      session.cleanup = game.start(board, ctx) || null;
    } catch (e) {
      console.error(e);
      board.appendChild(el('p', { class: 'error' }, 'אירעה תקלה בטעינת המשחק. נסו לחזור לדף הבית ולבחור שוב.'));
    }
  }

  /* ---------- celebration ---------- */
  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var canvas = el('canvas', { class: 'confetti', 'aria-hidden': 'true' });
    document.body.appendChild(canvas);
    var c = canvas.getContext('2d');
    var w = canvas.width = window.innerWidth;
    var h = canvas.height = window.innerHeight;
    var styles = getComputedStyle(document.documentElement);
    var colors = ['--sun', '--accent', '--memory', '--attention', '--logic', '--language'].map(function (v) {
      return styles.getPropertyValue(v).trim() || '#f2b33d';
    });
    var parts = [];
    for (var i = 0; i < 120; i++) {
      parts.push({
        x: Math.random() * w, y: -20 - Math.random() * h * 0.5,
        vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3,
        r: 5 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length]
      });
    }
    var start = performance.now();
    function frame(t) {
      c.clearRect(0, 0, w, h);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
        c.fillStyle = p.color; c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        c.restore();
      });
      if (t - start < 3200) requestAnimationFrame(frame);
      else canvas.remove();
    }
    requestAnimationFrame(frame);
  }

  /* ---------- results ---------- */
  var TROPHY_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tr-cup" d="M18 8h28v14c0 9-6 16-14 16S18 31 18 22z"/>' +
    '<path class="tr-handle" d="M18 12H9v4c0 7 5 11 10 11M46 12h9v4c0 7-5 11-10 11" fill="none" stroke-width="4" stroke-linecap="round"/>' +
    '<rect class="tr-cup" x="29" y="37" width="6" height="10"/>' +
    '<rect class="tr-base" x="20" y="47" width="24" height="8" rx="2"/>' +
    '<path class="tr-star" d="M32 14l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z"/>' +
    '</svg>';

  // a medal: a coin on a ribbon (the coin takes the metal's colour, like the cup of a trophy)
  var MEDAL_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="md-ribbon-a" d="M20 3h10l7 22h-10z"/><path class="md-ribbon-b" d="M44 3H34l-7 22h10z"/>' +
    '<circle class="tr-cup" cx="32" cy="40" r="18"/>' +
    '<circle class="md-rim" cx="32" cy="40" r="13" fill="none" stroke-width="2.5"/>' +
    '<path class="tr-star" d="M32 31.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>' +
    '</svg>';

  // the rewards a game gives: those up to its top level; a game that stops before 50 gives the first trophy at its top
  function rewardsOf(id) {
    var top = BG.maxLevelOf(id);
    var list = BG.TROPHIES.filter(function (r) { return r.level <= top; });
    if (top < 50) {
      var first = BG.TROPHIES.filter(function (r) { return r.type === 'trophy'; })[0];
      list = list.filter(function (r) { return r.level < top; }).concat([Object.assign({}, first, { level: top })]);
    }
    return list;
  }
  function rewardRank(kind) { for (var i = 0; i < BG.TROPHIES.length; i++) if (BG.TROPHIES[i].kind === kind) return i; return -1; }
  function trophyInfo(kind) {
    for (var i = 0; i < BG.TROPHIES.length; i++) if (BG.TROPHIES[i].kind === kind) return BG.TROPHIES[i];
    return BG.TROPHIES[0];
  }
  function trophyClass(kind) { var m = trophyInfo(kind).metal; return m === 'gold' ? '' : ' is-' + m; }
  function rewardSvg(kind) { return trophyInfo(kind).type === 'medal' ? MEDAL_SVG : TROPHY_SVG; }

  // the reward won by winning `level` in a game, or null
  function trophyForLevel(id, level) {
    var r = rewardsOf(id).filter(function (x) { return x.level === level; })[0];
    return r ? r.kind : null;
  }

  /* Games that go on for ever at their top level (user): once its top level was won, playing it again (not in the
     daily training) brings board after board with no end, and no more levels or rewards to ask for. */
  var ENDLESS = { kakuro: true, lamps: true, skyscrapers: true, boxes: true }; // after the top level: 'משחק חופשי'
  function endlessAt(id, level) {
    var none = (BG.getGame(id) || {}).noLevels;
    if (none) return none !== 'match'; // a game with no levels at all: trios goes on for ever; a 'match' (mahbusa) ends with a winner
    var top = BG.maxLevelOf(id);
    return !!ENDLESS[id] && level >= top && !!(BG.state.trophies[id] || {})[trophyForLevel(id, top)];
  }

  // the best reward won in a game (a kind from BG.TROPHIES), or null
  function trophyKind(id) {
    var t = BG.state.trophies[id];
    if (!t) return null;
    var best = null;
    Object.keys(t).forEach(function (k) { if (rewardRank(k) > rewardRank(best)) best = k; });
    return best;
  }

  function trophyCard(game, kind, level) {
    var info = trophyInfo(kind);
    var top = BG.maxLevelOf(game.id);
    var next = rewardsOf(game.id).filter(function (t) { return t.level > level; })[0];
    return el('div', { class: 'trophy-card' + trophyClass(kind) }, [
      el('span', { class: 'trophy-icon' + trophyClass(kind), html: rewardSvg(kind) }),
      el('div', { class: 'trophy-text' }, level >= top ? [
        el('h2', { class: 'trophy-title' }, 'זכיתם ב' + info.label + '!'),
        el('p', null, 'ניצחתם ברמה ' + top + ', הרמה הגבוהה ביותר ב"' + game.name + '". הישג מרשים במיוחד.'),
        ENDLESS[game.id] ? el('p', { class: 'trophy-call' }, 'מעכשיו נפתח לכם "משחק חופשי": ברמה ' + top + ', לוח אחרי לוח, כמה שרוצים.')
          : el('p', { class: 'trophy-call' }, 'רוצים עוד רמות? התקשרו לירון.')
      ] : [
        el('h2', { class: 'trophy-title' }, 'זכיתם ב' + info.label + '!'),
        el('p', null, 'ניצחתם ברמה ' + level + ' ב"' + game.name + '". הישג מרשים!'),
        next ? el('p', null, 'הפרס הבא: ' + next.label + ', ברמה ' + next.level + '.') : null
      ])
    ]);
  }

  function renderResult(game, daily, playedLevel, result, elapsedMs) {
    clear();
    document.body.classList.add('on-result');
    screenGame = game;
    setDepth(Math.max(origin.depth + 1, depth - dialogEntry)); // back → where the game was chosen (nothing is added without a tap)
    screenBack = origin.back;
    refreshScreen = null;
    var correct = Math.max(0, result.correct | 0);
    var total = Math.max(0, result.total | 0);
    var acc = total ? correct / total : 0;
    var newLevel = playedLevel;
    var top = BG.maxLevelOf(game.id);
    if (game.noLevels) newLevel = playedLevel;
    else if (acc >= 0.85) newLevel = Math.min(top, playedLevel + 1);
    else if (acc < 0.5 && !game.noDrop) newLevel = Math.max(BG.MIN_LEVEL, playedLevel - 1); // noDrop: a level reached stays (dominoes, user)

    var oldBest = getBest(game.id);
    var oldStage = BG.stageOf(playedLevel);
    var newStage = BG.stageOf(newLevel);
    // Winning level 10, 20, 30 or 40 earns a medal; 50, 70, 85 or 100 a trophy (BG.TROPHIES)
    // (each once per game; replays still show the card)
    var won = acc >= 0.85 && !game.noLevels;
    var wonTop = playedLevel === top && won;
    var trophyWon = won ? trophyForLevel(game.id, playedLevel) : null;
    if (trophyWon) {
      var tr = BG.state.trophies[game.id] || {};
      if (!tr[trophyWon]) tr[trophyWon] = U.dateKey();
      BG.state.trophies[game.id] = tr;
    }

    BG.state.levels[game.id] = newLevel;
    BG.state.best[game.id] = Math.max(oldBest, newLevel);
    var dk = U.dateKey();
    BG.state.history[dk] = BG.state.history[dk] || {};
    BG.state.history[dk][game.id] = { correct: correct, total: total, level: playedLevel };
    BG.save();
    var leveledUp = newLevel > playedLevel;
    U.playSound(leveledUp || wonTop || (game.noLevels && acc >= 0.85) ? 'win' : 'done'); // a level won: the happy fanfare
    var headline = acc >= 0.85 ? 'מצוין!' : acc >= 0.6 ? 'עבודה טובה!' : 'כל הכבוד על ההתמדה!';
    var levelMsg;
    if (game.noLevels) levelMsg = '';
    else if (wonTop) levelMsg = 'סיימתם בהצלחה את רמה ' + top + '!';
    else if (leveledUp && newStage !== oldStage) levelMsg = 'עליתם לרמה ' + newLevel + ' ונכנסתם לשלב חדש: ' + newStage.name + '!';
    else if (leveledUp && newLevel === top) levelMsg = 'הגעתם לרמה הגבוהה ביותר, ' + top + '. מדהים!';
    else if (leveledUp) levelMsg = 'עליתם לרמה ' + newLevel + '. בפעם הבאה יהיה קצת יותר מאתגר.';
    else if (newLevel < playedLevel) levelMsg = 'בפעם הבאה נשחק ברמה ' + newLevel + ', כדי שיהיה נוח יותר. זה חלק טבעי מהאימון.';
    else levelMsg = 'נשארים ברמה ' + newLevel + '. עוד קצת תרגול ותעלו רמה.';

    var daily4 = BG.dailyGames();
    var done = todayRecord();
    var nextDaily = daily ? daily4.filter(function (g) { return !done[g.id]; })[0] : null;

    var actions = [];
    if (daily && nextDaily) {
      actions.push(el('button', { class: 'btn btn-primary btn-lg', type: 'button', onclick: function () { renderIntro(nextDaily, true); } }, 'למשחק הבא: ' + nextDaily.name));
    } else if (daily) {
      actions.push(el('div', { class: 'done-banner' }, 'סיימתם את כל האימון של היום! נתראה מחר עם משחקים חדשים.'));
    }
    /* One button to go on (elderly players: no − / + here; the level can still be changed in settings).
       It plays the saved level, so a level picked in settings after the round counts. */
    var againBtn = el('button', { class: 'btn ' + (actions.length ? 'btn-secondary' : 'btn-primary btn-lg'), type: 'button',
      onclick: function () { startGame(game, daily, getLevel(game.id)); } });
    function showPick() {
      var lv = getLevel(game.id);
      againBtn.textContent = game.noLevels ? 'לשחק שוב' : lv > playedLevel ? 'להמשיך לרמה ' + lv : !daily && endlessAt(game.id, lv) ? 'למשחק חופשי' : 'לשחק שוב (רמה ' + lv + ')';
    }
    actions.push(againBtn);
    showPick();
    refreshScreen = showPick;
    // home, and beside it the settings of this game (the way to pick another level now that − / + are gone)
    var setBtn = el('button', { class: 'btn btn-quiet with-icon', type: 'button', onclick: function () { openSettings({ gameId: game.id }); } }, [
      el('span', { class: 'btn-ico', 'aria-hidden': 'true', html: document.querySelector('#btn-settings svg').outerHTML }), el('span', null, 'שינוי רמה')]);
    actions.push(el('div', { class: 'result-row' }, [homeButton('btn-quiet', renderHome), game.noLevels ? null : setBtn]));

    app.appendChild(el('section', { class: 'result' }, [
      // which game this was, and at which level
      el('div', { class: 'result-game' }, [gameIcon(game), el('div', null, [
        el('div', { class: 'result-game-name' }, game.name), game.noLevels ? null : el('div', { class: 'result-game-lv' }, 'רמה ' + playedLevel)])]),
      el('h1', { class: 'result-title' }, headline),
      el('p', { class: 'result-score' }, [
        'עניתם נכון על ',
        el('strong', null, String(correct)),
        ' מתוך ',
        el('strong', null, String(total))
      ]),
      el('div', { class: 'meter', role: 'img', 'aria-label': Math.round(acc * 100) + ' אחוז הצלחה' },
        el('span', { class: 'meter-fill', style: { width: Math.round(acc * 100) + '%' } })),
      result.note ? el('p', { class: 'result-note' }, result.note) : null,
      elapsedMs !== null && elapsedMs !== undefined ? el('p', { class: 'result-time' }, 'זמן המשחק: ' + formatTime(elapsedMs)) : null,
      trophyWon ? trophyCard(game, trophyWon, playedLevel) : null,
      levelMsg ? el('p', { class: 'result-level' + (leveledUp || wonTop ? ' is-up' : '') }, levelMsg) : null,
      el('div', { class: 'result-actions' }, actions)
    ]));

    if (leveledUp || wonTop) confetti();
  }

  /* ---------- top bar ---------- */
  function applyPrefs() {
    document.documentElement.classList.toggle('big-text', !!BG.state.prefs.bigText);
  }

  document.getElementById('btn-settings').addEventListener('click', function () { openSettings(); });
  document.getElementById('brand-home').addEventListener('click', renderHome);
  document.getElementById('btn-home').addEventListener('click', renderHome);

  // the ability test (js/ability-test.js) draws its own screens and opens games through startGame's `test`
  ability = BG.AbilityTest ? BG.AbilityTest.create({
    el: el, icon: gameIcon, emoji: function (skill) { return SKILL_EMOJI[skill] || ''; }, home: function () { renderHome(); }, screenNo: function () { return screenNo; },
    screen: function (n, back) {
      endCurrent(); clear();
      origin = { depth: 0, back: function () { ability.open(); } };
      setDepth(n); screenBack = back; refreshScreen = null;
      return app;
    },
    startGame: function (game, test) { startGame(game, false, 1, false, test); }
  }) : null;
  // the interactive book (js/book.js): its own screens, and games against its characters through startGame's `book`
  book = BG.Book ? BG.Book.create({
    el: el, home: function () { renderHome(); },
    screen: function (n, back) {
      endCurrent(); clear();
      document.body.classList.add('on-book');
      origin = { depth: 0, back: function () { book.open(); } };
      setDepth(n); screenBack = back; refreshScreen = null;
      return app;
    },
    loading: function (text) { showLoading(text); },
    startGame: function (game, how, learn) { startGame(game, false, how.level, learn, null, how); }
  }) : null;

  applyPrefs();
  renderHome();
  // then the games' own files: today's games first
  BG.loadGames(BG.dailyGames().map(function (g) { return g.id; }));
})();
