/* צבע המילה — a calm Stroop task: name the ink colour (or, at higher levels, the written word). */
(function () {
  'use strict';

  var BASE_ROUNDS = 10;

  var COLORS = [
    { id: 'red', name: 'אדום' },
    { id: 'blue', name: 'כחול' },
    { id: 'green', name: 'ירוק' },
    { id: 'yellow', name: 'צהוב' },
    { id: 'purple', name: 'סגול' },
    { id: 'orange', name: 'כתום' }
  ];

  /* Ink colours are the one documented exception to "variables only":
     they are defined here as game tokens, with separate light and dark values. */
  var INK_LIGHT = '--cw-red:#c62828;--cw-blue:#1f57c9;--cw-green:#1d7f36;--cw-yellow:#c99a00;' +
    '--cw-purple:#7a3db5;--cw-orange:#e0640d;--cw-outline:rgba(23,40,43,.55);';
  var INK_DARK = '--cw-red:#ff7070;--cw-blue:#6fa8ff;--cw-green:#62d37f;--cw-yellow:#ffd84d;' +
    '--cw-purple:#c9a0ff;--cw-orange:#ff9d42;--cw-outline:rgba(0,0,0,.6);';

  var CSS = [
    ':root{' + INK_LIGHT + '}',
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){' + INK_DARK + '}}',
    ':root[data-theme="dark"]{' + INK_DARK + '}',
    '.cw-wrap{width:100%;display:flex;flex-direction:column;align-items:center;gap:1.1rem}',
    '.cw-rule{display:inline-block;padding:.35rem 1.1rem;border-radius:999px;font-weight:800;font-size:1.1rem;',
    'border:2px solid transparent;text-align:center}',
    '.cw-rule-ink{background:var(--attention-soft);color:var(--attention);border-color:var(--attention)}',
    '.cw-rule-word{background:var(--logic-soft);color:var(--logic);border-color:var(--logic)}',
    '.cw-rule-match{background:var(--language-soft);color:var(--language);border-color:var(--language)}',
    '.cw-rule.is-changed{box-shadow:0 0 0 4px var(--sun)}',
    '.cw-rule-frame{background:var(--perception-soft);color:var(--perception);border-color:var(--perception)}',
    '.cw-word.cw-framed{border:.55rem solid var(--cw-frame);border-radius:var(--radius)}',
    '.cw-word{font-family:var(--font-display);font-weight:900;font-size:clamp(3.2rem,16vw,5.2rem);line-height:1.15;',
    'text-align:center;padding:.4rem 1.2rem;min-height:1.3em}',
    '.cw-ink-yellow{text-shadow:0 0 1px var(--cw-outline),0 0 2px var(--cw-outline)}',
    '.cw-choices{max-width:30rem;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr))}',
    '.cw-choice{display:flex;align-items:center;justify-content:center;gap:.6rem;color:var(--ink)}',
    '.cw-label-ink{font-weight:900}',
    '.cw-label-ink.cw-ink-yellow{text-shadow:0 0 1px var(--cw-outline),0 0 2px var(--cw-outline)}',
    '.g-choice.is-correct .cw-label-ink,.g-choice.is-wrong .cw-label-ink{color:inherit!important;text-shadow:none}',
    '.cw-swatch{width:1.1rem;height:1.1rem;border-radius:50%;flex:none;border:1px solid var(--line)}'
  ].join('');

  function inkVar(id) { return 'var(--cw-' + id + ')'; }

  /* Difficulty by level (index = level - 1).
     Levels 1-15 spread the original 10-level curve in small steps; 16-20 switch rules more often
     and, from 18, add a third rule: "is the ink the same as the word? yes / no".
     21-30 switch even more often and take away the colour hints on the buttons. */
  var N_CHOICES = [3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6];
  var P_CONGRUENT = [0.8, 0.7, 0.7, 0.6, 0.5, 0.5, 0.4, 0.4, 0.3, 0.3, 0.25, 0.2, 0.15, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1,
    0.1, 0.08, 0.08, 0.06, 0.06, 0.05, 0.05, 0.05, 0.05, 0.05];
  // Levels 1-15: chance of the "word" rule in a round. Levels 16-20: chance that the rule changes.
  var P_WORD = [0, 0, 0, 0, 0, 0, 0, 0.2, 0.25, 0.25, 0.3, 0.35, 0.4, 0.4, 0.45];
  var P_SWITCH = { 16: 0.45, 17: 0.55, 18: 0.55, 19: 0.6, 20: 0.65,
    21: 0.68, 22: 0.7, 23: 0.7, 24: 0.72, 25: 0.75, 26: 0.75, 27: 0.78, 28: 0.8, 29: 0.82, 30: 0.85 };
  for (var lv = 31; lv <= 50; lv++) P_SWITCH[lv] = Math.min(0.92, 0.82 + (lv - 30) * 0.005);
  var P_MATCH = { 18: 0.25, 19: 0.3, 20: 0.35, // share of rule changes that go to the yes/no rule
    21: 0.35, 22: 0.38, 23: 0.38, 24: 0.4, 25: 0.4, 26: 0.42, 27: 0.42, 28: 0.45, 29: 0.45, 30: 0.5 };
  for (lv = 31; lv <= 50; lv++) P_MATCH[lv] = 0.3;
  // 51–100: the rule changes almost every time, the yes/no rule a little more often, and more questions in a row
  for (lv = 51; lv <= 100; lv++) { P_SWITCH[lv] = Math.min(0.97, 0.92 + (lv - 50) * 0.001); P_MATCH[lv] = 0.35; }
  // Levels 31-50: the word sits in a coloured frame, and a fourth rule asks for the frame's colour.
  // From 41 a rule change is no longer announced; from 46 the rule is shown in one short word.
  var FRAME_FROM = 31, QUIET_FROM = 41, SHORT_FROM = 46;
  // Levels 21-30: from 23 the answer buttons lose their colour dot (only the name is left), and from 26
  // each name on a button is itself printed in a different colour, one more thing to ignore.
  var NO_SWATCH_FROM = 23;
  var INKED_FROM = 26;

  // "לימוד הכללים": the bubble reads what the game wrote on the marked answer
  function cwSay(b) { var a = b.querySelector('[data-tut="answer"]:not(:disabled)'); return a ? a.getAttribute('data-tut-say') : 'קראו את השאלה…'; }
  function cwWhy(b) { var a = b.querySelector('[data-tut="answer"]'); return (a && a.getAttribute('data-tut-why')) || 'נכון!'; }

  var RULES = {
    ink: { cls: 'cw-rule-ink', q: 'באיזה צבע כתובה המילה?', pill: 'בחרו את צבע הכתב' },
    word: { cls: 'cw-rule-word', q: 'מה כתוב במילה?', pill: 'בחרו את מה שכתוב' },
    match: { cls: 'cw-rule-match', q: 'האם צבע הכתב זהה למה שכתוב?', pill: 'ענו כן או לא: הצבע זהה למילה?' },
    frame: { cls: 'cw-rule-frame', q: 'באיזה צבע המסגרת?', pill: 'בחרו את צבע המסגרת' }
  };
  var SHORT = { ink: 'צבע הכתב', word: 'המילה', match: 'כן או לא', frame: 'המסגרת' };
  var YES = { id: 'yes', name: 'כן' };
  var NO = { id: 'no', name: 'לא' };

  BrainGames.register({
    id: 'color-word',
    maxLevel: 100,
    name: 'צבע המילה',
    skill: 'attention',
    tagline: 'שימו לב לצבע, לא למה שכתוב',
    benefit: 'קשב סלקטיבי ועיכוב תגובה אוטומטית',
    instructions: [
      'על המסך תופיע מילה של צבע, כתובה בצבע כלשהו.',
      'בחרו את הצבע שבו המילה כתובה, ולא את מה שכתוב בה.',
      'בשלבים מתקדמים הכלל מתחלף לפעמים, ובהמשך יש גם מסגרת צבעונית. קראו את הכלל בכל שלב.',
      'אין שעון. קחו את הזמן.'
    ],
    css: CSS,
    /* the guided round: two questions where the word and its colour differ — first "the colour of the letters",
       then "what is written" — and the bubble spells out the difference each time */
    tutorial: { level: 1, free: true, steps: [
      { say: 'שם של צבע כתוב בצבע אחר. קראו טוב מה שואלים: את הצבע של האותיות, או את המילה שכתובה.' },
      { say: cwSay, tap: '[data-tut="answer"]:not(:disabled)', why: cwWhy },
      { say: cwSay, tap: '[data-tut="answer"]:not(:disabled)', why: cwWhy }
    ] },
    start: function (root, ctx) {
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level) || 1)));
      var ROUNDS = ctx.tutorial ? BASE_ROUNDS : level > 75 ? 14 : level > 50 ? 12 : BASE_ROUNDS;
      var nChoices = N_CHOICES[Math.min(30, level) - 1];
      var pCongruent = P_CONGRUENT[Math.min(30, level) - 1];
      var pWordRule = level <= 15 ? P_WORD[level - 1] : 0;
      var pSwitch = P_SWITCH[level] || 0;
      var pMatch = P_MATCH[level] || 0;
      var round = 0;
      var correct = 0;
      var conflictTotal = 0;
      var conflictCorrect = 0;
      var prevRule = 'ink';
      var usedMatch = false;

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          var note = conflictTotal > 0
            ? 'במילים שצבען שונה ממה שכתוב: ' + conflictCorrect + ' מתוך ' + conflictTotal + ' נכונות.'
            : 'עניתם נכון על ' + correct + ' מתוך ' + ROUNDS + '.';
          ctx.finish({ correct: correct, total: ROUNDS, note: note });
          return;
        }
        ctx.setProgress(round, ROUNDS);

        var rule;
        if (round === 1) {
          rule = 'ink';
        } else if (ctx.tutorial) {
          rule = 'word'; // the guided round: the second question asks for the word
        } else if (level <= 15) {
          rule = Math.random() < pWordRule ? 'word' : 'ink';
        } else if (pMatch && !usedMatch && round >= 5 && prevRule !== 'match') {
          rule = 'match'; // make sure the third rule shows up at least once at levels 18-20
        } else if (level >= FRAME_FROM && Math.random() < pSwitch) {
          // four rules: change to any other one
          var others = ['ink', 'word', 'frame', 'match'].filter(function (r) { return r !== prevRule; });
          rule = Math.random() < pMatch && prevRule !== 'match' ? 'match' : ctx.pick(others.filter(function (r) { return r !== 'match'; }));
        } else if (Math.random() < pSwitch) {
          if (prevRule !== 'match' && Math.random() < pMatch) rule = 'match';
          else if (prevRule === 'match') rule = ctx.pick(['ink', 'word']);
          else rule = prevRule === 'ink' ? 'word' : 'ink';
        } else {
          rule = prevRule;
        }
        var changed = rule !== prevRule;
        prevRule = rule;
        if (rule === 'match') usedMatch = true;

        var word = ctx.pick(COLORS);
        // The yes/no rule uses an even mix so both answers are equally likely.
        var congruent = !ctx.tutorial && Math.random() < (rule === 'match' ? 0.5 : pCongruent); // the guided round: always different
        var ink = congruent ? word : ctx.pick(COLORS.filter(function (c) { return c.id !== word.id; }));
        if (!congruent && rule !== 'match') conflictTotal++;
        // the frame: a third colour, different from the ink and the word
        var frame = level >= FRAME_FROM ? ctx.pick(COLORS.filter(function (c) { return c.id !== ink.id && c.id !== word.id; })) : null;
        var target = rule === 'ink' ? ink : rule === 'word' ? word : rule === 'frame' ? frame : (congruent ? YES : NO);

        var opts;
        if (rule === 'match') {
          opts = [YES, NO];
        } else {
          // Options always include both the written word and the ink colour.
          opts = [word];
          if (ink.id !== word.id) opts.push(ink);
          if (frame) opts.push(frame);
          ctx.shuffle(COLORS).forEach(function (c) {
            if (opts.length < nChoices && opts.indexOf(c) === -1) opts.push(c);
          });
          opts = ctx.shuffle(opts);
        }
        // From INKED_FROM, button labels wear the other options' inks (never their own colour)
        var labelInk = {};
        if (level >= INKED_FROM && rule !== 'match') {
          var inks = opts.map(function (c) { return c.id; });
          for (var tries = 0; tries < 30; tries++) {
            var perm = ctx.shuffle(inks);
            if (perm.every(function (id, k) { return id !== opts[k].id; })) {
              opts.forEach(function (c, k) { labelInk[c.id] = perm[k]; });
              break;
            }
          }
        }

        var quiet = level >= QUIET_FROM; // the player has to notice a change alone
        ctx.setStatus(level >= SHORT_FROM ? 'מה הכלל עכשיו?' : (changed && rule === 'match' && !quiet ? 'שאלה חדשה: ' : '') + RULES[rule].q);

        var pill = ctx.el('span', {
          class: 'cw-rule ' + RULES[rule].cls + (changed && !quiet ? ' is-changed' : ''),
          text: level >= SHORT_FROM ? 'הכלל: ' + SHORT[rule] : (changed && !quiet ? 'שימו לב, הכלל השתנה: ' : 'הכלל: ') + RULES[rule].pill
        });

        var wordEl = ctx.el('div', {
          class: 'cw-word cw-ink-' + ink.id + (frame ? ' cw-framed' : ''),
          style: { color: inkVar(ink.id), '--cw-frame': frame ? inkVar(frame.id) : null },
          'aria-label': 'המילה ' + word.name + ' כתובה בצבע ' + ink.name
        }, word.name);

        var answered = false;
        var buttons = [];
        var choices = ctx.el('div', { class: 'g-choices cw-choices' });
        opts.forEach(function (c) {
          var b = ctx.el('button', {
            class: 'g-choice cw-choice',
            type: 'button', 'data-tut': ctx.tutorial && c === target ? 'answer' : null,
            'data-tut-say': ctx.tutorial && c === target ? 'כתוב "' + word.name + '", אבל האותיות צבועות ב' + ink.name + '. ' +
              (rule === 'ink' ? 'השאלה: באיזה צבע כתובה המילה? כלומר הצבע של האותיות, לא מה שכתוב. לכן לוחצים על "' + ink.name + '".'
                : 'הפעם השאלה: מה כתוב? כלומר המילה עצמה, לא הצבע שלה. לכן לוחצים על "' + word.name + '".') + ' (מסומן)' : null,
            'data-tut-why': ctx.tutorial && c === target ? (rule === 'ink' ? 'נכון! המוח רוצה לקרוא "' + word.name + '", אבל שאלו על הצבע, ' + ink.name + '.'
              : 'נכון! הפעם שאלו על המילה, אז הצבע לא משנה. תמיד קוראים קודם מה שואלים.') : null,
            onclick: function () { answer(c, b); }
          }, [
            rule === 'match' || level >= NO_SWATCH_FROM ? null
              : ctx.el('span', { class: 'cw-swatch', 'aria-hidden': 'true', style: { background: inkVar(c.id) } }),
            ctx.el('span', labelInk[c.id] ? { class: 'cw-label-ink cw-ink-' + labelInk[c.id], style: { color: inkVar(labelInk[c.id]) } } : null, c.name)
          ]);
          buttons.push({ color: c, btn: b });
          choices.appendChild(b);
        });

        root.innerHTML = '';
        root.appendChild(ctx.el('div', { class: 'cw-wrap' }, [pill, wordEl, choices]));

        function answer(c, btn) {
          if (answered) return;
          answered = true;
          buttons.forEach(function (o) {
            o.btn.disabled = true;
            if (o.color === target) o.btn.classList.add('is-correct');
          });
          var ok = c === target;
          if (ok) {
            correct++;
            if (!congruent) conflictCorrect++;
          } else {
            btn.classList.add('is-wrong');
          }
          var msg = ok ? null : (rule === 'ink'
            ? 'המילה כתובה בצבע ' + ink.name
            : rule === 'word'
              ? 'כתוב במילה: "' + word.name + '"'
              : rule === 'frame'
              ? 'המסגרת בצבע ' + frame.name
              : 'כתוב "' + word.name + '" בצבע ' + ink.name + ', לכן התשובה: ' + target.name);
          ctx.feedback(ok, msg)
            .then(function () { return ok ? ctx.wait(400) : ctx.next(); })
            .then(nextRound);
        }
      }

      nextRound();
      return function cleanup() { root.innerHTML = ''; };
    }
  });
})();
