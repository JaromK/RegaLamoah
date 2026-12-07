# רגע למוח

אימון מוח יומי בעברית למבוגרים: 64 משחקי זיכרון, קשב, חשיבה, שפה, תפיסה מרחבית ותכנון, עד 50 רמות בכל משחק, גביע כסף ברמה 20, זהב ברמה 30, פלטינה ברמה 40 ויהלום ברמה 50, בלי שעון ובלי לחץ. משחקים חדשים מסומנים בתווית "חדש" בתוך הקטגוריה שלהם. כל ההגדרות (שם, גודל טקסט, צלילים, שעון ורמות) נמצאות בכפתור "הגדרות" אחד.

Daily Hebrew brain-training games for adults. Plain static site (HTML/CSS/JS), no build step.

**Live site:** https://jaromk.github.io/RegaLamoah/

## Run locally
Open `index.html` in a browser. That's it.

## Publish with GitHub Pages
1. Push this folder to the `master` branch of `JaromK/RegaLamoah`.
2. On GitHub: **Settings → Pages → Build and deployment**
   - Source: **Deploy from a branch**
   - Branch: **master**, folder: **/ (root)** → Save
3. After a minute or two the site is live at the address above. Every push to `master` redeploys it.

`.nojekyll` tells Pages to serve the files as-is (no Jekyll processing). `404.html` is the friendly "page not found" page.

## Structure
- `index.html` – page shell
- `css/style.css` – design tokens (light + dark) and shared game styles
- `js/core.js` – registry, daily rotation, levels, storage, sound, speech
- `js/app.js` – screens: welcome, home, instructions, game, results
- `js/games-list.js` – every game (id, name, topic) in its fixed order: the home page shows at once, and the game files load after it, today's games first
- `js/games/*.js` – one file per game; see `GAME_API.md` to add a game
- `js/photo-bank.js` + `img/photos/` – real photos for the photo games and the jigsaw; sources and licences in `img/photos/CREDITS.md`
- `js/eretz-ir-words.js` – big word lists that "ארץ עיר" accepts (built from Wikidata and public answer tables)

## Data & privacy
Progress is kept only in the visitor's browser (`localStorage`, key `rega-lamoach-v1`). No cookies, no server, nothing is sent anywhere.
