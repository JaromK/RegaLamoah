/* תרתי משמע — a small drawing (emoji and simple shapes) that shows a Hebrew expression word for word: a huge head on
   a little shirt is "ראש גדול", a face between two suns is "בין השמשות". Pick the expression; then see what it means.
   The first hint says what to look at, the second takes out a wrong choice. 100 levels: more choices, less obvious
   drawings, wrong choices that share words with the right one. Language. Untimed. */
(function () {
  'use strict';

  /* Drawing parts. Places are in % of the drawing (x across, y down; the drawing is 4:3); sizes in % of its width.
     E: an emoji  { r: turn (deg), f: mirror, o: see-through, clip: half hidden ('l' / 'r' = that half hidden), tint }
     L: a line from (x1,y1) to (x2,y2), w = thickness (% of width)   B: a box   C: a ring (r = radius, % of width)   T: text */
  function E(e, x, y, s, o) { return Object.assign({ k: 'e', e: e, x: x, y: y, s: s }, o || {}); }
  function L(x1, y1, x2, y2, w, c, o) { return Object.assign({ k: 'l', x1: x1, y1: y1, x2: x2, y2: y2, w: w, c: c }, o || {}); }
  function B(x, y, w, h, c, o) { return Object.assign({ k: 'b', x: x, y: y, w: w, h: h, c: c }, o || {}); }
  function C(x, y, r, c, o) { return Object.assign({ k: 'c', x: x, y: y, r: r, c: c }, o || {}); }
  function T(t, x, y, s, c) { return { k: 't', t: t, x: x, y: y, s: s, c: c }; }
  var WOOD = '#a0703f', ROAD = '#8a8f96', SEA = '#8fcaf2', WALL = '#d8c3a5', RED = '#c0392b', INK = '#333';

  /* x: the expression, t: tier (1 = plain to see … 3 = needs thought), h: what to look at, m: what it means, d: the drawing */
  var SCENES = [
    { x: 'ראש גדול', t: 1, h: 'שימו לב לגודל: הראש ענק לעומת הגוף', m: 'לוקח אחריות ויוזמה, עושה יותר ממה שצריך',
      d: [E('👕', 50, 80, 22), E('😀', 50, 40, 38)] },
    { x: 'ראש קטן', t: 1, h: 'שימו לב לגודל: הראש זעיר לעומת הגוף', m: 'עושה רק את המינימום ולא לוקח אחריות',
      d: [E('👕', 50, 64, 44), E('😀', 50, 22, 9)] },
    { x: 'עולם הפוך', t: 1, h: 'הכול כאן עומד הפוך', m: 'מצב שבו הכול מתנהל בניגוד למה שמקובל',
      d: [E('🌍', 50, 58, 34, { r: 180 }), E('🏠', 18, 24, 20, { r: 180 }), E('🌳', 82, 24, 20, { r: 180 })] },
    { x: 'עין תחת עין', t: 1, h: 'שתי עיניים, אחת מתחת לשנייה', m: 'עונש שווה בדיוק למעשה',
      d: [E('👁️', 50, 28, 20), E('👁️', 50, 72, 20)] },
    { x: 'ראש בראש', t: 2, h: 'שני ראשים נוגעים זה בזה', m: 'תחרות צמודה, אף אחד לא מקדים', d: [E('😠', 37, 50, 28), E('😠', 63, 50, 28, { f: 1 })] },
    { x: 'יד ביד', t: 1, h: 'שני אנשים, והידיים מחוברות', m: 'יחד, בשיתוף פעולה', d: [E('🧍', 22, 55, 30), E('🤝', 50, 52, 18), E('🧍', 78, 55, 30)] },
    { x: 'פנים אל פנים', t: 1, h: 'שני פרצופים פונים זה אל זה', m: 'במפגש ישיר, לא דרך אחרים', d: [E('🗣️', 30, 50, 30), E('🗣️', 70, 50, 30, { f: 1 })] },
    { x: 'גב אל גב', t: 2, h: 'שני אנשים פונים לצדדים הפוכים, הגב נוגע בגב', m: 'צמודים זה לזה ושומרים זה על זה; או: מתרחקים', d: [E('🚶', 38, 55, 38, { f: 1 }), E('🚶', 62, 55, 38)] },
    { x: 'עבודה מעל הראש', t: 1, h: 'מה יש מעל הראש של האיש?', m: 'יש הרבה מאוד עבודה',
      d: [E('😩', 50, 82, 20), E('📚', 50, 58, 15), E('📚', 50, 38, 15), E('📚', 50, 18, 15)] },
    { x: 'מתחת לאף', t: 1, h: 'איפה נמצא המפתח? מתחת למה?', m: 'קרוב מאוד, ממש מול העיניים, ולא רואים',
      d: [E('👃', 50, 28, 30), E('⬇️', 50, 55, 8), E('🔑', 50, 78, 16)] },
    { x: 'על קצה הלשון', t: 2, h: 'מה יש בקצה של הלשון?', m: 'כמעט נזכרים במילה, והיא לא יוצאת',
      d: [E('😛', 50, 45, 42), E('💭', 70, 80, 12)] },
    { x: 'על כף המאזניים', t: 2, h: 'מי עומד על המאזניים?', m: 'מצב שבו דבר חשוב תלוי בהחלטה, עוד לא ברור איך ייגמר',
      d: [E('⚖️', 50, 58, 54), E('😟', 31, 36, 11)] },
    { x: 'חי בבועה', t: 2, h: 'האיש בתוך עיגול סגור', m: 'מנותק מהעולם שבחוץ, לא רואה מה קורה סביבו',
      d: [C(50, 50, 22, '#5b9bff', { fill: 'rgba(91,155,255,.15)' }), E('😊', 50, 50, 22), E('🏙️', 14, 84, 12), E('🏙️', 86, 84, 12)] },
    { x: 'מחוץ לקופסה', t: 1, h: 'הנורה (הרעיון) לא בתוך הקופסה', m: 'חשיבה מקורית, בדרך לא רגילה',
      d: [E('📦', 38, 62, 34), E('💡', 74, 24, 20)] },
    { x: 'עד הצוואר', t: 1, h: 'עד איפה מגיעים המים?', m: 'שקוע מאוד, למשל בחובות או בעבודה',
      d: [E('😟', 50, 46, 22), B(0, 56, 100, 44, SEA, { fill: 1 }), E('🌊', 18, 72, 12), E('🌊', 82, 72, 12)] },
    { x: 'בין השמשות', t: 2, h: 'מה יש מימין ומשמאל לאיש?', m: 'השעה שבין שקיעה לחשכה; וגם: בשעה לא ברורה, בלי שמישהו ישים לב',
      d: [E('☀️', 16, 45, 22), E('🧍', 50, 55, 30), E('☀️', 84, 45, 22)] },
    { x: 'נופל בין הכיסאות', t: 2, h: 'איפה האיש? בין שני דברים', m: 'נשכח, ואף אחד לא מטפל בו כי כל אחד חושב שזה תפקיד של השני',
      d: [E('🪑', 22, 55, 28), E('😵', 50, 80, 16), E('🪑', 78, 55, 28, { f: 1 })] },
    { x: 'לקרוא בין השורות', t: 2, h: 'העיניים לא על השורות, אלא ביניהן', m: 'להבין גם את מה שלא נאמר במפורש',
      d: [L(8, 22, 92, 22, 1.5, INK), L(8, 45, 92, 45, 1.5, INK), L(8, 68, 92, 68, 1.5, INK), E('👀', 50, 34, 12), E('👓', 50, 57, 10)] },
    { x: 'לעבור בין הטיפות', t: 2, h: 'יורד גשם, והאיש עובר בלי שטיפה נוגעת בו', m: 'לחמוק מצרות בחוכמה, בלי להיפגע',
      d: [E('💧', 15, 20, 8), E('💧', 30, 45, 8), E('💧', 70, 30, 8), E('💧', 85, 55, 8), E('💧', 25, 75, 8), E('💧', 78, 82, 8), E('💧', 50, 15, 8), E('🚶', 52, 60, 22)] },
    { x: 'להכריז על הגגות', t: 2, h: 'איפה עומד האיש עם הרמקול?', m: 'לספר משהו לכולם, בגלוי וברעש',
      d: [E('🏠', 50, 70, 42), E('🧍', 44, 24, 18), E('📣', 60, 20, 13)] },
    { x: 'על הקרשים', t: 3, h: 'על מה עומד האיש?', m: 'על הבמה (בתיאטרון); וגם: בלי כסף בכלל',
      d: [E('🧍', 50, 50, 30), B(14, 76, 72, 6, WOOD, { fill: 1 }), B(14, 84, 72, 6, WOOD, { fill: 1 })] },
    { x: 'ירד מהפסים', t: 1, h: 'מה קרה לרכבת?', m: 'יצא משליטה, התחיל להתנהג בצורה לא רגילה',
      d: [L(5, 74, 95, 74, 1.4, ROAD), L(5, 84, 95, 84, 1.4, ROAD), E('🚂', 66, 40, 26, { r: -22 })] },
    { x: 'על הפנים', t: 2, h: 'מה יש על הפנים?', m: 'גרוע מאוד (בשפה מדוברת)', d: [E('🙂', 50, 52, 46), E('🍳', 50, 46, 18)] },
    { x: 'כמו חור בראש', t: 2, h: 'מה יש בראש של האיש?', m: 'דבר שממש לא צריך ("צריך את זה כמו חור בראש")', d: [E('😐', 50, 55, 42), E('🕳️', 50, 26, 13)] },
    { x: 'שבר כלי', t: 2, h: 'מה קרה לכד?', m: 'אדם שבור, שאיבד את כוחו (ובמילים עצמן: כלי שבור)', d: [E('🏺', 50, 55, 40), E('💥', 62, 44, 18)] },
    { x: 'יצא מהכלים', t: 2, h: 'מאיפה קופץ האיש הכועס?', m: 'כעס מאוד, איבד שליטה', d: [E('🍲', 50, 76, 32), E('😡', 50, 34, 22), E('💨', 30, 50, 10)] },
    { x: 'באמצע הדרך', t: 1, h: 'איפה האיש בדרך מהבית לדגל?', m: 'התחיל משהו ועוד לא סיים',
      d: [L(6, 72, 94, 72, 3, ROAD), E('🏠', 8, 58, 12), E('🚶', 50, 58, 16), E('🏁', 92, 58, 12)] },
    { x: 'מאחורי הקלעים', t: 2, h: 'מי מציץ מאחורי הווילון?', m: 'מה שקורה בסתר, בלי שהקהל רואה',
      d: [B(0, 0, 44, 100, RED, { fill: 1 }), B(56, 0, 44, 100, RED, { fill: 1 }), E('👀', 50, 40, 15)] },
    { x: 'מאחורי סורג ובריח', t: 1, h: 'מה יש לפני הפנים של האיש?', m: 'בכלא',
      d: [E('😟', 50, 50, 34), L(30, 10, 30, 90, 1.6, INK), L(43, 10, 43, 90, 1.6, INK), L(57, 10, 57, 90, 1.6, INK), L(70, 10, 70, 90, 1.6, INK), E('🔒', 85, 66, 12)] },
    { x: 'מתחת לשולחן', t: 2, h: 'איפה עובר הכסף?', m: 'בסתר, שלא כחוק (כמו שוחד)',
      d: [B(12, 30, 76, 6, WOOD, { fill: 1 }), L(18, 36, 18, 90, 2, WOOD), L(82, 36, 82, 90, 2, WOOD), E('🤲', 36, 72, 12), E('💵', 52, 70, 12), E('🤲', 66, 72, 12)] },
    { x: 'מתחת לרדאר', t: 3, h: 'המטוס טס נמוך, מתחת לקווים', m: 'בלי שאף אחד ישים לב',
      d: [E('📡', 14, 26, 18), L(22, 24, 95, 10, 0.8, '#5b9bff', { dash: 1 }), L(22, 30, 95, 40, 0.8, '#5b9bff', { dash: 1 }), E('✈️', 60, 80, 15)] },
    { x: 'מעבר לפינה', t: 2, h: 'מה מחכה מעבר לקיר?', m: 'קרוב מאוד, יגיע בקרוב',
      d: [B(0, 0, 56, 100, WALL, { fill: 1 }), E('🚶', 30, 62, 20), E('🎁', 78, 66, 16)] },
    { x: 'על גג העולם', t: 1, h: 'איפה עומד האיש?', m: 'מאושר מאוד, מרגיש בשיא', d: [E('🌍', 50, 68, 50), E('🙌', 50, 20, 15)] },
    { x: 'מכה מתחת לחגורה', t: 2, h: 'איפה האגרוף, ביחס לחגורה?', m: 'פגיעה לא הוגנת',
      d: [E('👖', 50, 55, 44), B(26, 38, 48, 5, '#5b3a1a', { fill: 1 }), E('👊', 78, 72, 18)] },
    { x: 'יד על הלב', t: 1, h: 'איפה היד?', m: 'בכנות, באמת', d: [E('❤️', 50, 52, 36), E('✋', 56, 46, 22)] },
    { x: 'לקירות יש אוזניים', t: 2, h: 'מה יש על הקיר?', m: 'אולי מישהו שומע, כדאי להיזהר במה שאומרים',
      d: [B(5, 5, 90, 90, WALL, { fill: 1 }), E('👂', 34, 38, 14), E('👂', 66, 60, 14)] },
    { x: 'צעד אחר צעד', t: 1, h: 'עקבות, אחת אחרי השנייה', m: 'לאט, בהדרגה', d: [E('👣', 82, 80, 13), E('👣', 60, 58, 13), E('👣', 38, 38, 13), E('👣', 16, 18, 13)] },
    { x: 'שתי ידיים שמאליות', t: 2, h: 'הסתכלו טוב על שתי הידיים: אילו ידיים הן?', m: 'מגושם, לא מוצלח בעבודת ידיים',
      d: [E('🤚', 32, 48, 30), E('🤚', 68, 48, 30), E('🔨', 50, 84, 15)] },
    { x: 'על ראש הגנב בוער הכובע', t: 2, h: 'מי האיש, ומה קורה לכובע שלו?', m: 'מי שאשם, מסגיר את עצמו בהתנהגות שלו',
      d: [E('🦹', 50, 64, 34), E('🎩', 50, 28, 16), E('🔥', 50, 12, 13)] },
    { x: 'רגל פה, רגל שם', t: 3, h: 'רגל אחת ליד בית אחד, השנייה ליד בית אחר', m: 'לא שייך באמת לשום מקום, כל הזמן בין שני מקומות',
      d: [E('🏠', 16, 50, 26), E('🦶', 36, 76, 15), E('🦶', 64, 76, 15, { f: 1 }), E('🏢', 84, 50, 26)] },
    { x: 'רואה שחורות', t: 2, h: 'מה העיניים רואות סביבן?', m: 'פסימי, מצפה לרע', d: [E('👀', 50, 42, 22), E('⚫', 20, 72, 11), E('⚫', 50, 80, 11), E('⚫', 80, 72, 11), E('⚫', 18, 24, 9), E('⚫', 82, 24, 9)] },
    { x: 'משקפיים ורודים', t: 2, h: 'באיזה צבע המשקפיים, ואיך העולם נראה?', m: 'רואה הכול יפה יותר ממה שהוא באמת',
      d: [E('👓', 50, 34, 32, { tint: 'pink' }), E('🌍', 50, 76, 20, { tint: 'pink' })] },
    { x: 'ירוק בעיניים', t: 2, h: 'באיזה צבע העיניים, ובמה הן מסתכלות?', m: 'מקנא', d: [E('👀', 46, 34, 28, { tint: 'green' }), E('🚗', 72, 76, 18)] },
    { x: 'להפוך שמיים וארץ', t: 2, h: 'מה למעלה ומה למטה?', m: 'לעשות כל מאמץ אפשרי',
      d: [B(0, 0, 100, 40, '#b58a5a', { fill: 1 }), B(0, 40, 100, 60, '#cfe8ff', { fill: 1 }), E('🌳', 30, 30, 18, { r: 180 }), E('☁️', 64, 70, 20), E('☀️', 30, 82, 12)] },
    { x: 'חצי חצי', t: 1, h: 'מה קרה לתפוז?', m: 'שווה בשווה בין שניים', d: [E('🍊', 34, 50, 34, { clip: 'r' }), E('🍊', 66, 50, 34, { clip: 'l' })] },
    { x: 'אחד מאלף', t: 1, h: 'מה שונה בין כל העיגולים?', m: 'מיוחד מאוד, יוצא דופן',
      d: [].concat.apply([], [15, 32, 49, 66, 83].map(function (x) { return [22, 50, 78].map(function (y) { return x === 66 && y === 50 ? E('⭐', x, y, 11) : E('⚪', x, y, 9); }); })) },
    { x: 'בכל פה', t: 2, h: 'כמה פיות יש כאן?', m: 'כולם אומרים את זה, פה אחד',
      d: [E('👄', 15, 22, 12), E('👄', 40, 18, 12), E('👄', 70, 24, 12), E('👄', 88, 52, 12), E('👄', 62, 56, 12), E('👄', 30, 58, 12), E('👄', 12, 84, 12), E('👄', 50, 86, 12), E('👄', 82, 86, 12)] },
    { x: 'בחצי אוזן', t: 2, h: 'מה חסר באוזן?', m: 'שומע בלי להקשיב באמת', d: [E('👂', 50, 50, 46, { clip: 'l' })] },
    { x: 'בחצי פה', t: 2, h: 'מה חסר בפה?', m: 'אומר בלי חשק, בלי להתכוון באמת', d: [E('👄', 50, 50, 46, { clip: 'l' })] },
    { x: 'בעיניים עצומות', t: 2, h: 'איך נראות העיניים, והחץ פוגע?', m: 'בקלות, בלי להתאמץ; או: בלי לבדוק', d: [E('😌', 34, 46, 30), E('🎯', 76, 64, 20)] },
    { x: 'נופל על הרגליים', t: 2, h: 'איך החתול נוחת?', m: 'מצליח לצאת בשלום גם ממצב קשה', d: [E('⬇️', 50, 14, 9), E('🐈', 50, 52, 30), L(12, 86, 88, 86, 1.5, ROAD)] },
    { x: 'שקוע בספר', t: 1, h: 'איפה האיש?', m: 'קורא בריכוז רב, לא שם לב למה שקורה סביבו', d: [E('😊', 50, 40, 22), E('📖', 50, 66, 48)] },
    { x: 'על קצות האצבעות', t: 2, h: 'על מה עומד האיש?', m: 'בשקט ובזהירות רבה', d: [E('🧍', 50, 32, 24), E('✋', 50, 76, 28)] },
    { x: 'בעין הסערה', t: 2, h: 'איפה נמצא האיש?', m: 'בדיוק במרכז של מצב סוער', d: [E('🌀', 50, 50, 64), E('😐', 50, 50, 11)] },
    { x: 'לרדת מהעץ', t: 2, h: 'מה עושה המטפס?', m: 'לוותר על עמדה עקשנית', d: [E('🌳', 42, 46, 58), E('🧗', 68, 66, 24), E('⬇️', 88, 78, 9)] },
    { x: 'לטפס על הקירות', t: 2, h: 'על מה מטפס האיש?', m: 'משתגע (משעמום, ממתח)', d: [B(15, 0, 70, 100, WALL, { fill: 1 }), E('🧗', 50, 42, 26)] },
    { x: 'הכסף שורף בכיס', t: 2, h: 'מה קורה לכסף שבכיס?', m: 'ממהר לבזבז את כל הכסף', d: [E('👖', 50, 55, 46), E('💵', 58, 40, 12), E('🔥', 60, 28, 12)] },
    { x: 'תחת כנפיו', t: 2, h: 'איפה האפרוחים?', m: 'בחסותו, תחת השמירה שלו', d: [E('🐔', 50, 42, 40), E('🐥', 38, 82, 12), E('🐥', 62, 82, 12)] },
    { x: 'בעננים', t: 1, h: 'על מה יושב האיש?', m: 'מאושר מאוד', d: [E('☁️', 50, 64, 44), E('😊', 50, 40, 18)] },
    { x: 'בארבע עיניים', t: 2, h: 'כמה עיניים יש כאן?', m: 'שיחה בין שניים בלבד, בפרטיות', d: [E('👀', 34, 50, 22), E('👀', 66, 50, 22, { f: 1 })] },
    { x: 'קשר של שתיקה', t: 3, h: 'מה יש על הפה, ומה מסביב?', m: 'הסכמה שקטה לא לספר', d: [E('🤐', 50, 48, 36), E('🪢', 50, 84, 16)] },
    { x: 'עולה על גדותיו', t: 2, h: 'מה קורה למים באמבטיה?', m: 'מלא יותר מדי, יוצא מכל גבול', d: [E('🛁', 50, 62, 46), E('💦', 22, 38, 12), E('💦', 78, 38, 12, { f: 1 })] },
    { x: 'כחוט השני', t: 3, h: 'מה עובר דרך כל הדברים?', m: 'רעיון שחוזר לאורך כל הדבר',
      d: [L(5, 50, 95, 50, 1.4, RED), E('📕', 22, 50, 16), E('📗', 50, 50, 16), E('📘', 78, 50, 16)] },
    { x: 'חוזר כמו בומרנג', t: 2, h: 'מה עושה הבומרנג?', m: 'מה שעושים לאחרים חוזר אלינו', d: [E('🪃', 30, 40, 22), E('🔄', 66, 56, 22)] },
    { x: 'מעגל קסמים', t: 3, h: 'איך מסודרים הכוכבים הקטנים?', m: 'מצב שחוזר על עצמו ואי אפשר לצאת ממנו',
      d: [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return E('✨', 50 + 26 * Math.cos(a * Math.PI / 180), 50 + 34 * Math.sin(a * Math.PI / 180), 9); }).concat([E('🔄', 50, 50, 14)]) },
    { x: 'ראש בקיר', t: 2, h: 'במה נתקל הראש?', m: 'להתעקש על משהו שלא יכול להצליח', d: [B(62, 0, 38, 100, WALL, { fill: 1 }), E('🤕', 46, 50, 28)] },
    { x: 'גשם של ברכה', t: 3, h: 'מה יורד מהענן, ואיך מגיבים?', m: 'דבר טוב שמגיע בזמן הנכון', d: [E('🌧️', 50, 26, 30), E('🙏', 30, 78, 14), E('🌱', 66, 80, 14)] }
  ];

  function words(s) { return s.replace(/[,]/g, '').split(' ').filter(function (w) { return w.length >= 2 && ['על', 'את', 'של'].indexOf(w) === -1; }); }
  function likeness(a, b) { var wa = words(a.x), wb = words(b.x), n = 0; wa.forEach(function (w) { if (wb.indexOf(w) !== -1) n++; }); return n; }

  function spec(level) {
    var L = Math.max(1, Math.min(100, Math.round(Number(level)) || 1));
    return {
      L: L,
      opts: L <= 15 ? 3 : L <= 70 ? 4 : 5,
      tiers: L <= 20 ? [1] : L <= 45 ? [1, 2] : L <= 75 ? [1, 2, 3] : [2, 3],
      alike: L <= 25 ? 0 : L <= 60 ? 1 : 3, // wrong choices that share a word with the right one
      rounds: 5 // few per level (user), and none comes back before all were shown (freshAll)
    };
  }
  function wrongFor(sc, sp, rnd) {
    var others = SCENES.filter(function (o) { return o !== sc; });
    var near = rnd.shuffle(others).filter(function (o) { return likeness(sc, o) > 0; });
    var out = near.slice(0, Math.min(sp.alike, sp.opts - 1));
    rnd.shuffle(others).forEach(function (o) { if (out.length < sp.opts - 1 && out.indexOf(o) === -1) out.push(o); });
    return out;
  }

  var TINT = { pink: 'sepia(1) saturate(5) hue-rotate(290deg) brightness(1.05)', green: 'sepia(1) saturate(6) hue-rotate(60deg)' };
  /* the drawing: a 4:3 box; everything is in % of it, so it can be any size (--sw = its width) */
  function draw(el, d) {
    var stage = el('div', { class: 'rb-stage', role: 'img', 'aria-label': 'ציור' });
    d.forEach(function (p) {
      var n;
      if (p.k === 'e') {
        var tr = 'translate(-50%,-50%)' + (p.r ? ' rotate(' + p.r + 'deg)' : '') + (p.f ? ' scaleX(-1)' : '');
        n = el('span', { class: 'rb-e', style: { left: p.x + '%', top: p.y + '%', fontSize: 'calc(var(--sw) * ' + (p.s / 100) + ')', transform: tr,
          opacity: p.o != null ? String(p.o) : null, filter: p.tint ? TINT[p.tint] : null,
          clipPath: p.clip === 'l' ? 'inset(0 0 0 50%)' : p.clip === 'r' ? 'inset(0 50% 0 0)' : null } }, p.e);
      } else if (p.k === 'l') {
        var dx = p.x2 - p.x1, dy = (p.y2 - p.y1) * 0.75, len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
        n = el('span', { class: 'rb-l', style: { left: p.x1 + '%', top: p.y1 + '%', width: len + '%', height: 'calc(var(--sw) * ' + (p.w / 100) + ')',
          background: p.dash ? 'repeating-linear-gradient(90deg,' + p.c + ' 0 8px,transparent 8px 14px)' : p.c, transform: 'translateY(-50%) rotate(' + ang + 'deg)' } });
      } else if (p.k === 'b') {
        n = el('span', { class: 'rb-b', style: { left: p.x + '%', top: p.y + '%', width: p.w + '%', height: p.h + '%', background: p.fill ? p.c : 'transparent', borderColor: p.c } });
      } else if (p.k === 'c') {
        n = el('span', { class: 'rb-c', style: { left: (p.x - p.r) + '%', top: 'calc(' + p.y + '% - var(--sw) * ' + (p.r / 100) + ')', width: (2 * p.r) + '%',
          height: 'calc(var(--sw) * ' + (2 * p.r / 100) + ')', borderColor: p.c, background: p.fill || 'transparent' } });
      } else {
        n = el('span', { class: 'rb-e', style: { left: p.x + '%', top: p.y + '%', fontSize: 'calc(var(--sw) * ' + (p.s / 100) + ')', transform: 'translate(-50%,-50%)', color: p.c, fontWeight: '900' } }, p.t);
      }
      stage.appendChild(n);
    });
    return stage;
  }

  var css = [
    '.rb-stage{--sw:min(calc(100vw - 2.6rem), 26rem);position:relative;width:var(--sw);aspect-ratio:4/3;border-radius:var(--radius);background:#fffdf7;border:2px solid var(--line);',
    'overflow:hidden;flex:none;box-shadow:inset 0 0 0 6px #fff;}',
    '.rb-e{position:absolute;line-height:1;white-space:nowrap;font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif;}',
    '.rb-l{position:absolute;transform-origin:0 50%;border-radius:4px;}',
    '.rb-b{position:absolute;border:2px solid;border-radius:4px;}',
    '.rb-c{position:absolute;border:3px solid;border-radius:50%;}',
    '.rb-choices{display:grid;grid-template-columns:1fr;gap:.45rem;width:100%;max-width:28rem;}',
    '.rb-choice{min-height:3rem;font-size:1.2rem;font-weight:700;line-height:1.25;padding:.4rem .8rem;}',
    '.rb-choice.is-out{opacity:.35;text-decoration:line-through;}',
    '.rb-explain{margin:0;max-width:28rem;padding:.55rem .9rem;border-radius:12px;font-size:1.08rem;line-height:1.4;text-align:center;}',
    '.rb-explain.is-good{background:var(--good-soft);}.rb-explain.is-bad{background:var(--bad-soft);}',
    '.rb-c1 .rb-choice{min-height:2.6rem;font-size:1.08rem;padding-block:.25rem;}.rb-c1 .rb-choices{gap:.3rem;}',
    '.rb-c2 .rb-choice{min-height:2.35rem;font-size:1.02rem;}.rb-c2 .rb-explain{font-size:1rem;padding:.35rem .7rem;}',
    '@media (min-width:900px){.g-split .rb-stage{--sw:min(34rem, calc((100svh - 12rem) * 4 / 3));}.g-split .g-side{width:min(26rem,40%);}}'
  ].join('');

  BrainGames.register({
    id: 'rebus',
    name: 'תרתי משמע',
    skill: 'language',
    isNew: true,
    maxLevel: 100,
    tagline: 'ציור שמסתתר בו ביטוי. מה הוא?',
    benefit: 'ביטויים, דמיון וחשיבה גמישה',
    instructions: [
      'בכל שלב יש ציור קטן. הציור מראה ביטוי מוכר בעברית, מילה במילה.',
      'שימו לב לפרטים: מה גדול ומה קטן, מה מעל ומה מתחת, מה הפוך, מה חסר.',
      'בחרו את הביטוי מבין האפשרויות. אחרי התשובה תראו מה הביטוי אומר.',
      'רמז ראשון אומר במה להסתכל; רמז שני מוחק תשובה לא נכונה. אין שעון.'
    ],
    css: css,
    _model: { SCENES: SCENES, spec: spec, wrongFor: wrongFor, likeness: likeness, draw: draw },
    tutorial: BrainGames.answerTutorial('בציור מסתתר ביטוי. מסתכלים מה הציור מראה, ואומרים את זה במילים.',
      'הראש ענק לעומת החולצה. איזה ביטוי זה? המסומן: לחצו עליו.',
      'נכון! ראש גדול מאוד: "ראש גדול". כך פותרים: אומרים במילים מה רואים, ומחפשים ביטוי כזה.',
      { level: 1 }),
    start: function (root, ctx) {
      var el = ctx.el;
      var sp = spec(ctx.level);
      var ROUNDS = ctx.tutorial ? 1 : sp.rounds;
      var tierRank = function (o) { return sp.tiers.indexOf(o.t) !== -1 ? 0 : Math.min.apply(null, sp.tiers.map(function (t) { return Math.abs(t - o.t); })); };
      var list = ctx.tutorial ? [SCENES[0]] : ctx.freshAll('x', SCENES, ROUNDS, function (o) { return o.x; }, tierRank);
      var round = 0, good = 0;
      var wide = window.matchMedia('(min-width: 900px)');

      function next() {
        round++;
        if (round > ROUNDS) { ctx.finish({ correct: good, total: ROUNDS, note: 'פענחתם ' + good + ' מתוך ' + ROUNDS + ' ציורים' }); return; }
        ctx.setProgress(round, ROUNDS);
        play(list[round - 1]);
      }

      function play(sc) {
        root.innerHTML = '';
        root.classList.add('g-split');
        var wrong = ctx.tutorial ? [SCENES[1], SCENES[3]] : wrongFor(sc, sp, ctx);
        var stage = draw(el, sc.d);
        var box = el('div', { class: 'rb-choices' });
        var answered = false, hints = 0, btns = [];
        ctx.shuffle([sc].concat(wrong)).forEach(function (o) {
          var b = el('button', { class: 'g-choice rb-choice', type: 'button', 'data-tut': ctx.tutorial && o === sc ? 'answer' : null,
            onclick: function () { answer(o, b); } }, o.x);
          b._o = o; btns.push(b); box.appendChild(b);
        });
        var explain = el('p', { class: 'rb-explain', hidden: true });
        var hintBtn = el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var acts = el('div', { class: 'g-actions' }, [hintBtn]);
        root.appendChild(stage);
        root.__tutKeep = function () { return stage; }; // "לימוד הכללים": the bubble never covers the drawing
        root.appendChild(el('div', { class: 'g-side' }, [box, explain, acts]));
        ctx.setStatus('איזה ביטוי מסתתר בציור?');
        setTimeout(fit, 0);

        // the drawing as big as the room allows (on a phone the answers come under it)
        function fit() {
          if (!stage.isConnected || wide.matches) return;
          root.classList.remove('rb-c1', 'rb-c2');
          var max = 'min(calc(100vw - 2.6rem), 26rem)';
          if (ctx.fitSize(stage, '--sw', max, 210) > 240) return;
          root.classList.add('rb-c1');
          if (ctx.fitSize(stage, '--sw', max, 190) > 200) return;
          root.classList.add('rb-c2'); ctx.fitSize(stage, '--sw', max, 160); // five choices on a short phone
        }
        // the first hint says what to look at; the next ones take out a wrong choice (never the last one)
        function hint() {
          if (answered) return;
          hints++;
          if (hints === 1) { ctx.setStatus('רמז: ' + sc.h); return; }
          var left = btns.filter(function (b) { return b._o !== sc && !b.disabled; });
          if (left.length <= 1) return;
          var b = ctx.pick(left); b.disabled = true; b.classList.add('is-out');
          if (left.length <= 2) hintBtn.disabled = true;
          ctx.setStatus('רמז: תשובה אחת פחות. ' + sc.h);
        }
        function answer(o, b) {
          if (answered) return;
          answered = true;
          var ok = o === sc;
          if (ok && hints < 2) good++;
          btns.forEach(function (x) {
            x.disabled = true;
            if (x._o === sc) x.classList.add('is-correct'); else if (x !== b) x.style.display = 'none';
          });
          if (!ok) b.classList.add('is-wrong');
          hintBtn.remove();
          explain.className = 'rb-explain ' + (ok ? 'is-good' : 'is-bad');
          explain.textContent = (ok ? 'נכון! ' : 'הביטוי: "' + sc.x + '". ' + sc.h + '. ') + 'פירושו: ' + sc.m + '.';
          explain.hidden = false;
          fit();
          ctx.feedback(ok, ok ? undefined : 'התשובה הנכונה מסומנת בירוק').then(function () {
            if (ok) return ctx.wait(ctx.readMs(explain.textContent)).then(next);
            var go = ctx.next(round >= ROUNDS ? 'לסיכום' : 'הבנתי, ממשיכים', acts);
            fit();
            return go.then(next);
          });
        }
      }

      next();
    }
  });
})();
