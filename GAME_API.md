# רגע למוח — Game API

Plain static site, no build step. Opens straight from `index.html` (also via `file://`),
so game files are **classic scripts** (no ES modules, no imports, no fetch).
Each game lives in `js/games/<id>.js`, wraps itself in an IIFE and calls `BrainGames.register`.
**Adding a game:** add one line at the END of `js/games-list.js`: `['<id>', '<name>', '<skill>']` (the same name and
skill as in register(); add the helper files it needs as a 4th item, e.g. `['photo-bank']`). The home page is drawn
from that list at once and the game files load after it (today's games first), so a game's file must not count on
anything but core.js, the files it lists, and the files above it in the list. The list order picks "today's games":
never reorder it.

## Audience & tone (important)
- Players are adults, often older adults, rebuilding focus and memory. Everything is in **Hebrew** (RTL).
- **No countdown timers, no time pressure.** Never fail a player for being slow.
  When something must be shown and then hidden (memorise phase), show it for a generous time
  (start ≥ 3–4 s, never < 1 s per item) **or** let the player press "זכרתי, הלאה" when ready.
- Instructions: 2–4 short, concrete steps, plain words, address the player in plural ("לחצו", "זכרו").
- Large targets (the shared classes already handle this). Max ~6 choices on screen.
- **One screen, not crowded.** Every phase of a round (memorise, answer, explanation) must fit a
  360×740 phone screen without scrolling at levels 1–15 (16–20 may scroll a little; 21–50 must not take more room than level 20). Fit by showing fewer, bigger things, never by
  shrinking: ≤ 25 tappable items (prefer ≤ 16), tap targets ≥ 56px, text ≥ 1.1rem, 4 choices in a
  2-column grid. When a level table would break this, raise difficulty through similarity or rules
  instead of count. While playing, the app hides the top bar and footer, shrinks oversized `.g-grid`s
  (not below 56px tiles) and scrolls newly shown buttons into view, but treat that as a safety net.
- One session = 6–8 rounds, about 3 minutes.

## Registration
```js
(function () {
  'use strict';
  BrainGames.register({
    id: 'memory-pairs',            // must equal the file name
    name: 'זוגות',                 // short title
    skill: 'memory',               // 'memory' | 'attention' | 'logic' | 'language' | 'perception' | 'executive'
    tagline: 'מצאו את הזוגות של הקלפים', // one line for the cards
    benefit: 'זיכרון עבודה חזותי',  // optional, "מה זה מאמן"
    startLevel: 1,                 // optional, level for new players (default 1)
    maxLevel: 20,                  // optional, the game's top level (default 50, BrainGames.MAX_LEVEL)
    noLevels: true,                // optional, one game with no levels and no end (trios): ctx.endless is true, except in the daily training, where it must finish; noLevels: 'match' = no levels, but every game ends with a winner (mahbusa)
    options: { pref: 'rummyPlayers', def: 4, title, hint, choices: [{ value, label }] }, // optional, a choice shown in the settings; the game reads BrainGames.state.prefs[pref]
    noDrop: true,                  // optional, a level reached is never lowered (a game decided partly by luck: dominoes)
    isNew: true,                   // optional, the game card shows a "חדש" label and comes first in its skill group; the topic tile counts it. Only for games added in the last month (user): remove it from older ones
    levelPicker: true,             // optional, the intro screen shows the level path so the player picks a level there
    instructions: ['...', '...', '...'],
    css: '.mp-card{...}',          // optional, injected once; prefix classes with a game-specific prefix
    start: function (root, ctx) {  // root = empty board element
      // build UI inside root; call ctx.finish(...) at the end
      return function cleanup() {}; // optional
    }
  });
})();
```

## ctx
| member | purpose |
|---|---|
| `ctx.level` | integer 1–50 (or up to the game's `maxLevel`), adaptive (app raises it at ≥85% accuracy, lowers it below 50%). New players start at 1 (or the game's `startLevel`). Levels 1–5 must already be a real game that grows a little each level. Stages: 1–5 צעדים ראשונים, 6–10 מתחממים, 11–15 בכושר, 16–20 אלופים, 21–25 מומחים, 26–30 אגדות, 31–35 כוכבים, 36–40 גאונים, 41–45 מאסטרים, 46–50 שיאנים. Scale *size/complexity* with it in small steps per level, never speed; once the screen is full (usually by level 20), levels 21–50 get harder through rules and similarity, not more items. Clamp defensively. |
| `ctx.timed` | true only when the player switched on "שעון" in the settings dialog (off by default). Never add time pressure when false. |
| `ctx.studyTimer(button, ms)` | for memorise screens: in timer mode shows a countdown bar above the button's row and presses `button` when `ms` runs out; otherwise does nothing. Returns a cancel function. Pair it with a "זכרתי, הלאה" button so pacing stays player-controlled by default. |
| `ctx.el(tag, attrs, children)` | DOM helper. attrs: `class`, `text`, `html`, `style` (object), `onclick` etc., any other attribute. children: node, string, or array. |
| `ctx.shuffle(arr)` / `ctx.randInt(min,max)` / `ctx.pick(arr)` | randomness (inclusive randInt). |
| `ctx.setProgress(cur, total)` | header "שלב cur מתוך total". Call at the start of each round. |
| `ctx.setStatus(text)` | large instruction line above the board ("זכרו את המשבצות הצהובות"). |
| `ctx.feedback(ok, message?)` | plays a sound + shows a toast for 1.5 s; returns a Promise. Default messages are fine; pass one to explain a wrong answer (e.g. `'התשובה הנכונה: 12'`). |
| `ctx.solved(label?)` | after a solved board, or a right answer with an explanation: the board stays and one button waits ("ממשיכים" / "לסיכום") in the room of the game's own buttons; resolves when tapped. Never move on by a timer from something to look at or read: `ctx.feedback(true).then(ctx.solved).then(nextRound)`. |
| `ctx.wait(ms)` | Promise; never resolves if the player left the game, so `await`/`then` chains stop safely. |
| `ctx.lastResort(btn, hintBtn, after?)` | the solution is the last resort: `btn` ("פתרון") stays hidden until `after` (2) presses of `hintBtn` or calls of `btn.__lastResort()` (a check that was not right). A wrong move is explained and the board stays to fix; never push the player to the solution. |
| `ctx.noRepeat(make, keyOf?, tries?)` | no repeating riddles: calls `make()` until it builds a riddle not played lately (300 remembered per game, between levels and visits); when every try was played, the one played longest ago. `keyOf(r)` says what the riddle IS (default: all its data). Wrap every generated board or question with it. Word/content lists use `ctx.freshAll` / `ctx.unseenFirst` + `ctx.markSeen` instead. |
| `ctx.sound(kind, note?)` | `'tap'`, `'good'`, `'bad'`, `'note'` (with frequency in Hz). |
| `ctx.isActive()` | false after the player left. |
| `ctx.finish({ correct, total, note? })` | ends the game and shows results. `note` = optional one-line Hebrew summary. |

Use `ctx.wait` for every delay instead of raw `setTimeout`. If you use `setInterval`/listeners on
`document`, remove them in the returned cleanup.

## Shared CSS classes (css/style.css)
Use these before writing your own. Use CSS custom properties only (no literal colors) so dark mode works:
`--surface --surface-2 --ink --ink-soft --line --accent --accent-soft --accent-ink --sun --sun-soft --good --good-soft --bad --bad-soft`
and skill hues `--memory --attention --logic --language --perception --executive` (+ `-soft`).

- `.g-prompt` question text · `.g-big` huge number/word · `.g-hint` small grey helper text
- `.g-choices` responsive grid of answers; `.g-choice` big answer button
  with states `.is-selected`, `.is-correct`, `.is-wrong`; disable with `disabled`
- `.g-actions` row of buttons; `.btn .btn-primary | .btn-secondary | .btn-quiet`, `.btn-lg`
- `.g-grid` square grid, set columns with `style: { '--cols': 3 }`; `.g-tile` square cell
  with states `.is-lit`, `.is-correct`, `.is-wrong`

The root board is a centred flex column with `gap: 1.25rem`.

## Trophies
Winning (≥85% correct) level 20 earns silver, 30 gold, 40 platinum and 50 diamond (`BrainGames.TROPHIES`); a game that
stops at level 20 gives gold there. The home screen lists the best trophy of each game under "הגביעים שלי".
Stored in `BrainGames.state.trophies[id] = { silver: date, gold: date, platinum: date, diamond: date }`.
