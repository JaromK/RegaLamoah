/* מה זה? — see a picture (an animal, a tool, a vehicle…) and build its name from letter tiles.
   Practises recalling the names of everyday things (memory / word retrieval).
   The rules live in wordPictureGame(cfg), which the photo version (photo-name.js, "מה בתמונה?") reuses
   with real photos and 50 levels. */
(function () {
  'use strict';

  var ROUNDS = 6;

  /* Picture bank: 'emoji name' pairs by category and tier
     (1 = everyday and short, 2 = common, 3 = less frequent or longer).
     One-word names only, no geresh, standard ktiv male. */
  var BANK = [
    { label: 'בעל חיים', tiers: [
      '🐶 כלב,🐱 חתול,🐟 דג,🐴 סוס,🐄 פרה,🐑 כבשה,🐘 פיל,🐭 עכבר,🐢 צב,🦁 אריה,🐻 דוב,🐒 קוף,🐍 נחש,🐰 ארנב,🦆 ברווז,🐝 דבורה,🐦 ציפור,🐐 עז',
      '🦓 זברה,🐪 גמל,🐊 תנין,🦋 פרפר,🐌 חילזון,🦉 ינשוף,🐬 דולפין,🐋 לוויתן,🦀 סרטן,🐜 נמלה,🦊 שועל,🐺 זאב,🦅 נשר,🦜 תוכי,🦚 טווס,🦘 קנגורו,🐸 צפרדע,🐓 תרנגול,🦈 כריש,🦢 ברבור,🐛 זחל,🐆 נמר,🦏 קרנף,🐙 תמנון,🐧 פינגווין',
      '🦔 קיפוד,🦇 עטלף,🦎 לטאה,🦂 עקרב,🦟 יתוש,🦦 לוטרה,🦥 עצלן,🦗 צרצר,🦛 היפופוטם,🦩 פלמינגו,🦌 אייל,🐂 שור'
    ] },
    { label: 'פרי', tiers: [
      '🍎 תפוח,🍌 בננה,🍇 ענבים,🍓 תות,🍉 אבטיח,🍋 לימון,🍐 אגס,🍊 תפוז',
      '🍑 אפרסק,🍒 דובדבן,🍍 אננס,🥝 קיווי,🥥 קוקוס,🥑 אבוקדו',
      '🌰 ערמון'
    ] },
    { label: 'ירק', tiers: [
      '🥕 גזר,🌽 תירס,🍅 עגבנייה,🥒 מלפפון',
      '🍆 חציל,🧅 בצל,🧄 שום,🌶️ פלפל,🥦 ברוקולי,🍄 פטרייה,🥜 בוטנים',
      ''
    ] },
    { label: 'אוכל ושתייה', tiers: [
      '🍞 לחם,🧀 גבינה,🥚 ביצה,🍕 פיצה,🎂 עוגה,🍦 גלידה,☕ קפה,🍵 תה,🥛 חלב,🍯 דבש',
      '🍔 המבורגר,🌭 נקניקייה,🍪 עוגייה,🍫 שוקולד,🍬 סוכרייה,🧂 מלח,🍷 יין,🍾 בקבוק',
      '🥨 בייגלה,🥐 קרואסון'
    ] },
    { label: 'בבית', tiers: [
      '🚪 דלת,🛏️ מיטה,🛋️ ספה,🪑 כיסא,⏰ שעון,📺 טלוויזיה,☎️ טלפון,💡 נורה,🔑 מפתח,📖 ספר,🎁 מתנה,🎈 בלון,🕯️ נר,☂️ מטרייה,👓 משקפיים',
      '🛁 אמבטיה,🚿 מקלחת,🧸 דובי,💻 מחשב,📷 מצלמה,🔔 פעמון,✉️ מעטפה,🧳 מזוודה,🎒 ילקוט,👜 תיק,💍 טבעת,👑 כתר,🧹 מטאטא,🧽 ספוג,🔒 מנעול,📻 רדיו,🔋 סוללה,🖨️ מדפסת,⌨️ מקלדת,🧺 סל',
      '🧯 מטפה,🧷 סיכה,📌 נעץ,🧵 חוט,🧶 צמר,🛒 עגלה'
    ] },
    { label: 'כלי עבודה', tiers: [
      '🔨 פטיש,✂️ מספריים,🔪 סכין,🥄 כף,🍳 מחבת,✏️ עיפרון,🖊️ עט',
      '🔦 פנס,📏 סרגל,🔩 בורג,🧲 מגנט,🪓 גרזן,⚖️ מאזניים,📎 מהדק',
      '🖌️ מכחול,🧭 מצפן,🔭 טלסקופ,🔬 מיקרוסקופ,🧪 מבחנה,⛏️ מכוש,⚓ עוגן'
    ] },
    { label: 'כלי תחבורה', tiers: [
      '🚗 מכונית,🚌 אוטובוס,🚲 אופניים,✈️ מטוס,🚂 רכבת,🚢 ספינה,🚕 מונית,🚚 משאית',
      '🚁 מסוק,🚀 טיל,🛵 קטנוע,🏍️ אופנוע,🚑 אמבולנס,🚜 טרקטור,🚤 סירה,🛴 קורקינט',
      '⛵ מפרשית,🚠 רכבל,🚒 כבאית,🚓 ניידת'
    ] },
    { label: 'בטבע', tiers: [
      '☀️ שמש,🌙 ירח,⭐ כוכב,☁️ ענן,🔥 אש,🌳 עץ,🌹 ורד,🌈 קשת',
      '⚡ ברק,💧 טיפה,🌊 גל,🌵 קקטוס,🌴 דקל,🍁 עלה,⛰️ הר,🏝️ אי',
      '🌻 חמנייה,🌷 צבעוני,🍀 תלתן,🌲 אורן'
    ] },
    { label: 'בגד', tiers: [
      '👕 חולצה,👗 שמלה,🧦 גרביים,🧥 מעיל,🧢 כובע,👖 מכנסיים,👟 נעל',
      '🧣 צעיף,🧤 כפפות,👢 מגף',
      ''
    ] },
    { label: 'חלק בגוף', tiers: [
      '👁️ עין,👂 אוזן,👃 אף,✋ יד,🦵 רגל,❤️ לב,🦷 שן,👅 לשון',
      '🧠 מוח',
      ''
    ] },
    { label: 'בניין ומקום', tiers: [
      '🏠 בית',
      '⛺ אוהל,🏰 טירה,🌉 גשר',
      '💎 יהלום,🚦 רמזור,⛲ מזרקה,🗼 מגדל,🏭 מפעל'
    ] },
    { label: 'מוזיקה ומשחק', tiers: [
      '🥁 תוף,⚽ כדור',
      '🎸 גיטרה,🎹 פסנתר,🎻 כינור,🎺 חצוצרה,🏆 גביע,🎲 קובייה,🧩 פאזל',
      '🎷 סקסופון'
    ] }
  ];

  var TO_REG = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var TO_FIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
  var DECOYS = 'אבגדהוזחטילמנסעפצקרשת'.split('');
  // Letters that look or sound alike, for the hardest extra tiles.
  var LOOK = {
    'ה': ['ח', 'ת'], 'ח': ['ה', 'ת'], 'ת': ['ח', 'ט'], 'ט': ['ת'], 'ב': ['כ', 'פ'], 'כ': ['ב', 'ק'], 'ק': ['כ'],
    'פ': ['ב'], 'ס': ['ש', 'ם'], 'ש': ['ס'], 'ד': ['ר'], 'ר': ['ד'], 'א': ['ע'], 'ע': ['א'], 'ו': ['ז', 'י'],
    'ז': ['ו'], 'י': ['ו'], 'מ': ['ס'], 'נ': ['ג'], 'ג': ['נ'], 'צ': ['ע']
  };

  function normLetters(w) { return w.split('').map(function (c) { return TO_REG[c] || c; }); }
  function withFinal(letters) {
    var a = letters.slice();
    var last = a.length - 1;
    if (last >= 0 && TO_FIN[a[last]]) a[last] = TO_FIN[a[last]];
    return a.join('');
  }

  var ITEMS = [];
  BANK.forEach(function (c) {
    c.tiers.forEach(function (list, t) {
      list.split(',').forEach(function (pair) {
        pair = pair.trim();
        if (!pair) return;
        var sp = pair.indexOf(' ');
        var e = pair.slice(0, sp), w = pair.slice(sp + 1);
        var n = normLetters(w);
        ITEMS.push({ e: e, w: w, n: n, len: n.length, tier: t + 1, label: c.label });
      });
    });
  });

  /* Per level (1–50): word tiers, word length, extra letter tiles (dec), how many of those look like
     letters of the word (look), the category hint (cat, up to level 8) and the first letter given (first).
     31–50: dup = how many of the extra tiles are a second copy of a letter that IS in the word, so a letter
     cannot be ruled out just because it belongs to the word.
     Up to level 15 at most 8 tiles, later at most 12, so the picture, the word and the tiles fit one screen. */
  var LEVELS = [
    { t: [1], len: [2, 3], dec: 0, cat: true, first: true }, // 1
    { t: [1], len: [2, 4], dec: 0, cat: true, first: true }, // 2
    { t: [1], len: [3, 4], dec: 0, cat: true },              // 3
    { t: [1], len: [3, 4], dec: 0, cat: true },              // 4
    { t: [1], len: [3, 5], dec: 0, cat: true },              // 5
    { t: [1, 2], len: [3, 5], dec: 0, cat: true },           // 6
    { t: [1, 2], len: [3, 5], dec: 1, cat: true },           // 7
    { t: [1, 2], len: [4, 5], dec: 1, cat: true },           // 8
    { t: [2], len: [3, 5], dec: 1 },                         // 9
    { t: [2], len: [4, 5], dec: 1 },                         // 10
    { t: [2], len: [4, 6], dec: 1 },                         // 11
    { t: [2], len: [4, 6], dec: 2 },                         // 12
    { t: [1, 2], len: [5, 6], dec: 2 },                      // 13
    { t: [2], len: [5, 6], dec: 2 },                         // 14
    { t: [2, 3], len: [4, 6], dec: 2 },                      // 15
    { t: [2, 3], len: [5, 7], dec: 2 },                      // 16
    { t: [3], len: [4, 6], dec: 2 },                         // 17
    { t: [2, 3], len: [5, 7], dec: 3 },                      // 18
    { t: [3], len: [4, 7], dec: 3 },                         // 19
    { t: [3], len: [5, 7], dec: 3 },                         // 20
    { t: [3], len: [5, 8], dec: 3 },                         // 21
    { t: [3], len: [4, 7], dec: 3, look: 1 },                // 22
    { t: [2, 3], len: [6, 8], dec: 3, look: 1 },             // 23
    { t: [3], len: [5, 8], dec: 3, look: 2 },                // 24
    { t: [3], len: [5, 8], dec: 4, look: 2 },                // 25
    { t: [3], len: [6, 8], dec: 4, look: 2 },                // 26
    { t: [3], len: [5, 8], dec: 4, look: 3 },                // 27
    { t: [2, 3], len: [6, 9], dec: 3, look: 3 },             // 28
    { t: [2, 3], len: [6, 9], dec: 4, look: 3 },             // 29
    { t: [2, 3], len: [7, 9], dec: 4, look: 4 },             // 30
    { t: [3], len: [5, 8], dec: 4, look: 4 },                // 31
    { t: [2, 3], len: [6, 9], dec: 4, look: 4, dup: 1 },     // 32
    { t: [3], len: [5, 8], dec: 5, look: 4 },                // 33
    { t: [3], len: [5, 8], dec: 5, look: 4, dup: 1 },        // 34
    { t: [2, 3], len: [5, 7], dec: 5, look: 5, dup: 1 },     // 35
    { t: [3], len: [5, 7], dec: 5, look: 5, dup: 1 },        // 36
    { t: [3], len: [5, 7], dec: 6, look: 5, dup: 1 },        // 37
    { t: [2, 3], len: [5, 7], dec: 6, look: 6, dup: 1 },     // 38
    { t: [3], len: [5, 7], dec: 6, look: 6, dup: 1 },        // 39
    { t: [3], len: [5, 7], dec: 6, look: 6, dup: 2 },        // 40
    { t: [3], len: [4, 6], dec: 7, look: 6, dup: 2 },        // 41
    { t: [2, 3], len: [5, 6], dec: 7, look: 6, dup: 2 },     // 42
    { t: [3], len: [5, 6], dec: 7, look: 7, dup: 2 },        // 43
    { t: [3], len: [5, 7], dec: 7, look: 7, dup: 2 },        // 44
    { t: [3], len: [4, 6], dec: 8, look: 7, dup: 2 },        // 45
    { t: [2, 3], len: [4, 6], dec: 8, look: 8, dup: 3 },     // 46
    { t: [3], len: [4, 7], dec: 8, look: 8, dup: 3 },        // 47
    { t: [3], len: [5, 7], dec: 8, look: 8, dup: 3 },        // 48
    { t: [2, 3], len: [5, 8], dec: 8, look: 8, dup: 3 },     // 49
    { t: [3], len: [5, 8], dec: 8, look: 8, dup: 3 }         // 50
  ];
  // 51–100: longer names (6 to 9 letters) with all the extra and look-alike letters
  for (var L5 = 51; L5 <= 100; L5++) LEVELS.push({ t: L5 <= 75 ? [2, 3] : [3], len: [6, 9], dec: 8, look: 8, dup: 3 });

  /* Tiles: the word's letters plus extra letters that are not in the word; never in the right order. */
  function makeTiles(letters, nDecoy, nLook, shuffle, pick, nDup) {
    var tiles = letters.slice();
    var extra = [];
    // second copies of letters from the word (levels 31–50), different letters where possible
    var dupFrom = shuffle(letters.filter(function (l, i) { return letters.indexOf(l) === i; }));
    nDup = Math.min(nDup || 0, nDecoy, dupFrom.length);
    for (var u = 0; u < nDup; u++) extra.push(dupFrom[u]);
    for (var d = nDup; d < nDecoy; d++) {
      var near = [];
      if (d < nLook) {
        letters.forEach(function (l) {
          (LOOK[l] || []).forEach(function (x) {
            if (tiles.indexOf(x) === -1 && extra.indexOf(x) === -1 && near.indexOf(x) === -1 && !TO_REG[x]) near.push(x);
          });
        });
      }
      var free = near.length ? near : DECOYS.filter(function (l) { return tiles.indexOf(l) === -1 && extra.indexOf(l) === -1; });
      extra.push(pick(free));
    }
    tiles = tiles.concat(extra);
    var target = letters.join('');
    for (var tries = 0; tries < 100; tries++) {
      var order = shuffle(tiles.map(function (_, i) { return i; }));
      var seq = order.filter(function (i) { return i < letters.length; }).map(function (i) { return tiles[i]; }).join('');
      if (seq !== target || letters.length < 2) return order.map(function (i) { return tiles[i]; });
    }
    return tiles.slice().reverse();
  }

  var CSS = [
    '.wt-wrap{width:100%;display:flex;flex-direction:column;align-items:center;gap:.6rem}',
    /* the picture on top, as big as the screen allows (--p is set after the layout); under it one row: hint, the
       letter count, clear */
    '.wt-pic{--p:6.25rem;width:var(--p);height:var(--p);display:grid;place-items:center;border-radius:var(--radius);',
    'background:var(--memory-soft);border:3px solid var(--memory);font-size:calc(var(--p) * .7);line-height:1}',
    '.wt-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.5rem;width:100%;max-width:22rem}',
    '.wt-row .btn{min-width:0;min-height:3rem;padding:.3rem .6rem}',
    '.wt-cat{display:inline-block;padding:.25rem 1rem;border-radius:999px;background:var(--memory-soft);color:var(--memory);font-weight:800;font-size:1.1rem}',
    /* at most 5 slots per line; longer names wrap instead of shrinking the slots */
    '.wt-slots{--n:4;display:grid;grid-template-columns:repeat(var(--n),minmax(2.9rem,3.4rem));gap:.5rem;justify-content:center;width:100%;direction:rtl}',
    '.wt-slot{min-width:0;height:3.2rem;padding:0;border-radius:var(--radius-sm);border:2px dashed var(--line);background:var(--surface-2);',
    'color:var(--ink);font-family:var(--font-display);font-weight:900;font-size:1.8rem;cursor:pointer;line-height:1}',
    '.wt-slot.is-filled{border-style:solid;border-color:var(--accent);background:var(--accent-soft)}',
    '.wt-slot.is-hint{border-style:solid;border-color:var(--sun);background:var(--sun-soft);cursor:default}',
    '.wt-slot.is-correct{border-style:solid;border-color:var(--good);background:var(--good-soft);color:var(--good)}',
    '.wt-slot.is-wrong{border-style:solid;border-color:var(--bad);background:var(--bad-soft);color:var(--bad)}',
    '.wt-slot:disabled{cursor:default}',
    /* 5 letters to a row (fewer rows leave the height to the picture), each still a big target */
    '.wt-tiles{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem;width:100%;max-width:18.5rem;direction:rtl}',
    '.wt-tile{width:calc((100% - 2rem) / 5);max-width:3.3rem;aspect-ratio:1;height:auto;padding:0;border-radius:var(--radius-sm);border:2px solid var(--line);background:var(--surface);',
    'box-shadow:var(--shadow);color:var(--ink);font-family:var(--font-display);font-weight:900;font-size:1.9rem;line-height:1;cursor:pointer;',
    'transition:background-color .2s,border-color .2s}',
    '.wt-tile:hover:not(:disabled){border-color:var(--accent);background:var(--accent-soft)}',
    '.wt-tile.is-used{background:transparent;border-style:dashed;box-shadow:none;color:transparent}',
    '.wt-tile:disabled{cursor:default}',
    /* photo mode: a big photo on top, the whole name on one line, hint / clear under the tiles */
    '.wt-photo{--p:8rem;position:relative;width:100%;max-width:20rem;height:var(--p);border-radius:var(--radius);overflow:hidden;',
    'background:var(--surface);border:3px solid var(--memory)}',
    '.wt-photo img{width:100%;height:100%;display:block;object-fit:contain;transform-origin:var(--wt-ox,50%) var(--wt-oy,50%)}',
    '.wt-photo.is-zoom img{object-fit:cover;transform:scale(var(--wt-z,1))}',

    '.wt-slots.wt-one{grid-template-columns:repeat(var(--n),minmax(0,3.4rem));gap:min(.5rem,calc(8vw / var(--n)))}',
    '.wt-one .wt-slot{height:min(3.2rem,calc(110vw / var(--n)));font-size:min(1.8rem,calc(55vw / var(--n)))}',
    '.wt-wrap:has(.wt-photo){gap:.5rem}'
  ].join('');

  /* cfg: id, name, skill, tagline, benefit, instructions, items ({ w, n, len, tier, label } + e (emoji) or src (photo)),
     levels, maxLevel, rounds, photo (true = photo layout). A photo level may add zoom: show a zoomed-in part. */
  function wordPictureGame(cfg) {
    var ITEMS = cfg.items, LEVELS = cfg.levels, ROUNDS = cfg.rounds || 6;
    return {
    id: cfg.id,
    name: cfg.name,
    skill: cfg.skill,
    tagline: cfg.tagline,
    benefit: cfg.benefit,
    instructions: cfg.instructions,
    maxLevel: cfg.maxLevel,
    css: CSS, // each game brings the rules (the word game "מה זה?" is turned off, and the photo game needs them)
    tutorial: { level: 1, free: true, steps: [
      // the bubble names what is in the picture, so the rule is clear from the first moment
      { say: function (b) { var w = b.__tutWord;
          return w ? 'בתמונה רואים ' + w + '. כותבים את השם "' + w + '", אות אחרי אות, מהאותיות שלמטה.'
            : (cfg.photo ? 'מה רואים בתמונה?' : 'מה זה?') + ' כותבים את השם, אות אחרי אות, מהאותיות שלמטה.'; } },
      { say: function (b) { return 'לחצו על האותיות של "' + (b.__tutWord || 'המילה') + '" לפי הסדר. האות המסומנת היא הבאה.'; },
        tap: function (b) { return b.__tutNext && b.__tutNext(); },
        wait: function (b) { return !(b.__tutNext && b.__tutNext()); }, why: 'נכון! טיפ: אם נתקעים, "רמז" מגלה את האות הבאה.' }
    ] },
    _items: ITEMS,
    _levels: LEVELS,
    start: function (root, ctx) {
      var level = Math.max(1, Math.min(LEVELS.length, Math.round(Number(ctx.level)) || 1));
      var spec = LEVELS[level - 1];
      var maxTiles = level <= 15 ? 8 : 12;
      var round = 0;
      var correct = 0;
      var hintRounds = 0;
      var usedWords = {};
      var usedLabels = [];

      function pickItem() {
        function fits(o, anyTier) {
          return !usedWords[o.w] && o.len >= spec.len[0] && o.len <= spec.len[1] && (anyTier || spec.t.indexOf(o.tier) !== -1);
        }
        var pool = ITEMS.filter(function (o) { return fits(o, false); });
        if (pool.length < 2) pool = ITEMS.filter(function (o) { return fits(o, true); });
        if (!pool.length) pool = ITEMS.filter(function (o) { return !usedWords[o.w]; });
        var fresh = pool.filter(function (o) { return usedLabels.indexOf(o.label) === -1; });
        var it = ctx.freshAll('w', fresh.length ? fresh : pool, 1, function (o) { return o.w; })[0]; // not shown before (any session)
        usedWords[it.w] = true;
        usedLabels.push(it.label);
        return it;
      }

      function finish() {
        var note = 'זיהיתם ' + correct + ' מתוך ' + ROUNDS + ' תמונות.';
        if (hintRounds > 0) note += ' ב-' + hintRounds + ' מהן נעזרתם ברמז.';
        else if (correct === ROUNDS) note += ' בלי אף רמז!';
        ctx.finish({ correct: correct, total: ROUNDS, note: note });
      }

      function nextRound() {
        round++;
        if (round > ROUNDS) { finish(); return; }
        ctx.setProgress(round, ROUNDS);

        var item = pickItem();
        var target = item.n;
        root.__tutWord = item.w || item.n; // for "לימוד הכללים"
        var n = target.length;
        var nDecoy = Math.max(0, Math.min(spec.dec, maxTiles - n));
        var tiles = makeTiles(target, nDecoy, Math.min(spec.look || 0, nDecoy), ctx.shuffle, ctx.pick, spec.dup);
        var tileUsed = tiles.map(function () { return false; });
        var slots = [];
        for (var i = 0; i < n; i++) slots.push(null);
        var hints = 0;
        var attempts = 0;
        var busy = false;
        var answered = false;
        // "לימוד הכללים": the tile with the next letter of the word
        root.__tutNext = function () {
          var j = firstEmpty(), FB = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
          if (j < 0 || answered) return null;
          for (var t = 0; t < tiles.length; t++) if (!tileUsed[t] && (tiles[t] === target[j] || tiles[t] === FB[target[j]])) return tileBtns[t];
          return null;
        };

        // the whole name on one line (smaller slots for long names), so the picture keeps the height
        var slotsEl = ctx.el('div', { class: 'wt-slots wt-one', style: { '--n': n }, 'aria-label': 'השם שכתבתם' });
        var tilesEl = ctx.el('div', { class: 'wt-tiles', 'aria-label': 'אותיות' });
        // messages go to the status line above the board, so the board never grows mid-round
        var ask = spec.zoom ? 'מה רואים מקרוב?' : 'מה זה?';
        var baseStatus = spec.first ? ask + ' האות הראשונה כבר במקום'
          : nDecoy ? ask + ' ' + (nDecoy === 1 ? 'יש אות אחת מיותרת' : 'יש ' + nDecoy + ' אותיות מיותרות')
            : ask + ' כתבו את השם בעזרת האותיות';
        function say(text) { ctx.setStatus(text || baseStatus); }
        var clearBtn = ctx.el('button', { class: 'btn btn-quiet', type: 'button', onclick: onClear }, 'ניקוי');
        // backspace: the last letter placed goes back (a letter given by "רמז" stays)
        var backBtn = ctx.el('button', { class: 'btn btn-secondary', type: 'button', 'aria-label': 'מחקו את האות האחרונה', onclick: onBack }, '⌫ מחקו');
        var hintBtn = ctx.el('button', { class: 'btn btn-secondary', type: 'button', 'aria-label': 'רמז: גלו את האות הבאה', onclick: onHint }, 'רמז');
        var slotBtns = [];
        var tileBtns = [];

        for (var s = 0; s < n; s++) {
          (function (j) {
            var b = ctx.el('button', { class: 'wt-slot', type: 'button', onclick: function () { onSlot(j); } });
            slotBtns.push(b);
            slotsEl.appendChild(b);
          })(s);
        }
        tiles.forEach(function (l, ti) {
          var b = ctx.el('button', { class: 'wt-tile', type: 'button', text: l, onclick: function () { onTile(ti); } });
          tileBtns.push(b);
          tilesEl.appendChild(b);
        });

        if (spec.first) placeLocked(0);

        say();

        root.innerHTML = '';
        // the empty squares already show how many letters: the pill only names the kind of thing, when the level gives it
        var catPill = spec.cat ? ctx.el('span', { class: 'wt-cat', text: item.label }) : null;
        var pic, wtRow = ctx.el('div', { class: 'wt-row' }, [hintBtn, catPill, backBtn]); // (⌫ in place of "ניקוי": three fit the row)
        if (cfg.photo) {
          pic = ctx.el('div', { class: 'wt-photo' + (spec.zoom ? ' is-zoom' : ''), role: 'img', 'aria-label': 'תמונה לזיהוי' }, [
            ctx.el('img', { src: item.src, alt: '', draggable: 'false' })
          ]);
          if (spec.zoom) {
            // a zoomed-in part near the middle, where the subject usually is
            pic.style.setProperty('--wt-z', String(spec.zoom));
            pic.style.setProperty('--wt-ox', (35 + Math.random() * 30).toFixed(0) + '%');
            pic.style.setProperty('--wt-oy', (35 + Math.random() * 30).toFixed(0) + '%');
          }
        } else {
          pic = ctx.el('div', { class: 'wt-pic', role: 'img', 'aria-label': 'תמונה לזיהוי' }, ctx.el('span', { 'aria-hidden': 'true' }, item.e));
        }
        root.appendChild(ctx.el('div', { class: 'wt-wrap' }, [
          pic, wtRow, slotsEl, tilesEl
        ]));
        /* the picture grows into the height that is left on this screen (phone or computer), up to a cap */
        function fitPic() {
          if (!pic.isConnected) return;
          var app = document.querySelector('.app');
          var below = parseFloat(getComputedStyle(root).paddingBottom) + 2 + (app ? parseFloat(getComputedStyle(app).paddingBottom) : 0);
          var bottom = tilesEl.getBoundingClientRect().bottom + window.scrollY + below;
          var h = pic.getBoundingClientRect().height + Math.floor(window.innerHeight - bottom);
          var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
          var cap = cfg.photo ? 17 * rem : Math.min(15 * rem, pic.parentNode.getBoundingClientRect().width);
          pic.style.setProperty('--p', Math.round(Math.max(5.5 * rem, Math.min(cap, h))) + 'px');
        }
        setTimeout(fitPic, 0);
        ctx.onScreenChange(pic, fitPic, 'wt-pic');
        render();

        function letterAt(j) { return slots[j] ? tiles[slots[j].ti] : ''; }

        function render() {
          for (var j = 0; j < n; j++) {
            var b = slotBtns[j];
            var l = letterAt(j);
            if (l && j === n - 1 && TO_FIN[l]) l = TO_FIN[l];
            b.textContent = l;
            b.className = 'wt-slot' + (slots[j] ? (slots[j].locked ? ' is-hint' : ' is-filled') : '');
            b.setAttribute('aria-label', slots[j] ? 'אות ' + l + (slots[j].locked ? ' (רמז)' : ', לחצו כדי להחזיר') : 'משבצת ריקה');
          }
          tileBtns.forEach(function (b, ti) {
            b.classList.toggle('is-used', tileUsed[ti]);
            b.disabled = answered || tileUsed[ti];
          });
          hintBtn.disabled = answered;
          clearBtn.disabled = answered || !slots.some(function (o) { return o && !o.locked; });
          backBtn.disabled = clearBtn.disabled;
        }

        function firstEmpty() {
          for (var j = 0; j < n; j++) if (!slots[j]) return j;
          return -1;
        }

        function onTile(ti) {
          if (answered || busy || tileUsed[ti]) return;
          var j = firstEmpty();
          if (j === -1) return;
          ctx.sound('tap');
          slots[j] = { ti: ti, locked: false };
          tileUsed[ti] = true;
          say();
          render();
          if (firstEmpty() === -1) check();
        }

        function onSlot(j) {
          if (answered || busy || !slots[j] || slots[j].locked) return;
          tileUsed[slots[j].ti] = false;
          slots[j] = null;
          render();
        }

        function onBack() {
          if (answered || busy) return;
          for (var j = n - 1; j >= 0; j--) {
            if (slots[j] && !slots[j].locked) { ctx.sound('tap'); tileUsed[slots[j].ti] = false; slots[j] = null; say(); render(); return; }
          }
        }
        function onClear() {
          if (answered || busy) return;
          for (var j = 0; j < n; j++) {
            if (slots[j] && !slots[j].locked) { tileUsed[slots[j].ti] = false; slots[j] = null; }
          }
          say();
          render();
        }

        /* Puts the correct letter into slot j and locks it. */
        function placeLocked(j) {
          if (slots[j]) { tileUsed[slots[j].ti] = false; slots[j] = null; }
          var need = target[j];
          var ti = -1;
          for (var t = 0; t < tiles.length; t++) if (!tileUsed[t] && tiles[t] === need) { ti = t; break; }
          if (ti === -1) {
            for (var k = 0; k < n; k++) {
              if (slots[k] && !slots[k].locked && tiles[slots[k].ti] === need) { ti = slots[k].ti; slots[k] = null; break; }
            }
          }
          if (ti === -1) return;
          slots[j] = { ti: ti, locked: true };
          tileUsed[ti] = true;
        }

        function onHint() {
          if (answered || busy) return;
          var j = -1;
          for (var k = 0; k < n; k++) {
            if (!slots[k] || tiles[slots[k].ti] !== target[k]) { j = k; break; }
          }
          if (j === -1) return;
          hints++;
          ctx.sound('tap');
          placeLocked(j);
          say('האות במקום ' + (j + 1) + ' היא ' + (j === n - 1 && TO_FIN[target[j]] ? TO_FIN[target[j]] : target[j]) + '.');
          render();
          if (firstEmpty() === -1) check();
        }

        function setSlotState(cls) {
          slotBtns.forEach(function (b) { b.classList.remove('is-filled', 'is-hint'); b.classList.add(cls); });
        }

        function check() {
          var built = [];
          for (var j = 0; j < n; j++) built.push(tiles[slots[j].ti]);
          var ok = built.join('') === target.join('');
          if (ok) {
            answered = true;
            correct++;
            if (hints > 0) hintRounds++;
            render();
            setSlotState('is-correct');
            slotBtns.forEach(function (b) { b.disabled = true; });
            say('נכון! זה ' + item.w + (hints > 0 ? ' (בעזרת ' + (hints === 1 ? 'רמז אחד' : hints + ' רמזים') + ')' : '') + '.');
            ctx.feedback(true).then(function () { return ctx.wait(800); }).then(nextRound);
            return;
          }
          attempts++;
          if (attempts < 2) {
            busy = true;
            setSlotState('is-wrong');
            say('"' + withFinal(built) + '" לא נכון. נסו שוב');
            ctx.feedback(false, 'עוד לא, נסו שוב').then(function () { busy = false; render(); });
            return;
          }
          // Second wrong attempt: show the name.
          answered = true;
          for (var r = 0; r < n; r++) { if (slots[r]) tileUsed[slots[r].ti] = false; slots[r] = null; }
          for (var q = 0; q < n; q++) placeLocked(q);
          render();
          setSlotState('is-correct');
          slotBtns.forEach(function (b) { b.disabled = true; });
          say('זה ' + item.w + ' (' + item.label + ').');
          ctx.feedback(false, 'זה ' + item.w).then(function () {
            var go = ctx.next(null, wtRow); // the button takes the hint row
            var over = document.documentElement.scrollHeight - window.innerHeight; // and the picture gives up what is still missing
            if (over > 0) pic.style.setProperty('--p', Math.max(90, Math.floor(pic.getBoundingClientRect().height - over - 2)) + 'px');
            return go;
          }).then(nextRound);
        }
      }

      nextRound();
      return function cleanup() { root.innerHTML = ''; };
    }
    };
  }

  // turned off (2026-12-11, user: too close to "מה בתמונה?", which has real photos); the file stays, that game uses it
  if (BrainGames.isListed('what-is-this')) BrainGames.register(wordPictureGame({
    id: 'what-is-this',
    name: 'מה זה?',
    skill: 'memory',
    tagline: 'הסתכלו בתמונה וכתבו איך קוראים לה',
    benefit: 'שליפת שמות של דברים מהזיכרון',
    instructions: [
      'תופיע תמונה: בעל חיים, כלי, כלי תחבורה ועוד.',
      'לחצו על האותיות לפי הסדר כדי לכתוב את השם שלה, מימין לשמאל.',
      'ברמות מתקדמות יש גם אותיות מיותרות, ובהמשך גם אות שמופיעה פעמיים. לחיצה על אות שהנחתם מחזירה אותה.',
      'לא נזכרים? לחצו "רמז" ותקבלו את האות הבאה. אין שעון.'
    ],
    items: ITEMS,
    levels: LEVELS,
    maxLevel: 100,
    rounds: ROUNDS
  }));

  // the photo game ("מה בתמונה?") uses the same rules
  BrainGames.wordPictureGame = wordPictureGame;
  BrainGames.wordPictureGame.normLetters = normLetters;
  BrainGames.wordPictureGame.LEVELS = LEVELS;
})();
