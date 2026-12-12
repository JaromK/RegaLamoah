/* נחשו את המילה — a hidden everyday word with its subject (and a real photo at the low levels). Tap letters on a
   big Hebrew keyboard: right letters appear in all their places, wrong letters are marked. "💡 רמז" gives one clue
   at a time: first the photo (at the levels that hide it, when the word has one), then at random a letter or a
   short description.
   Words are not repeated until most of the level's words were played (ctx.fresh). Language. Untimed. */
(function () {
  'use strict';

  var ABC = 'אבגדהוזחטיכלמנסעפצקרשת';
  var TO_BASE = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  function base(ch) { return TO_BASE[ch] || ch; }

  /* subject → lines "word|tier|description" (tier 1 everyday … 3 less common). A word that has a photo in
     js/photo-bank.js (same spelling) gets it. The description never uses the word itself. */
  var BANK = {
    'פירות': [
      'תפוח|1|פרי עגול, אדום או ירוק, שנוגסים בו', 'בננה|1|פרי ארוך וצהוב שמקלפים לפני שאוכלים', 'ענבים|1|פירות קטנים באשכול; עושים מהם יין',
      'תות|1|פרי אדום וקטן עם גרעינים קטנים מבחוץ', 'אבטיח|1|פרי ענק של הקיץ, ירוק מבחוץ ואדום מבפנים', 'לימון|1|פרי צהוב וחמוץ מאוד',
      'אגס|1|פרי ירקרק, רחב למטה וצר למעלה', 'תפוז|1|פרי כתום שסוחטים ממנו מיץ', 'אפרסק|2|פרי קיץ רך ועסיסי עם קליפה קטיפתית',
      'דובדבן|2|פרי אדום קטן על גבעול ארוך', 'אננס|2|פרי צהוב עם קליפה קשה וכתר של עלים', 'קיווי|3|פרי חום ושעיר מבחוץ, ירוק מבפנים',
      'רימון|2|פרי מלא גרגרים אדומים, אוכלים אותו בראש השנה', 'תאנה|3|פרי רך ומתוק, אחד משבעת המינים', 'אבוקדו|3|פרי ירוק שמורחים על לחם, עם גלעין גדול',
      'שזיף|3|פרי קטן וסגול עם גלעין; מייבשים אותו לפרונים', 'מנגו|3|פרי טרופי כתום ומתוק עם גלעין שטוח', 'מלון|2|פרי עגול וגדול עם בשר כתום ומתוק',
      'זית|3|פרי קטן ומר; סוחטים ממנו שמן', 'קוקוס|3|אגוז גדול וקשה עם מים לבנים בפנים', 'משמש|3|פרי כתום וקטן של תחילת הקיץ',
      'אפרסמון|3|פרי כתום של החורף שנראה כמו עגבנייה', 'קלמנטינה|3|פרי הדר קטן שקל מאוד לקלף', 'תמרים|3|פירות חומים ומתוקים מאוד של עץ הדקל'],
    'ירקות': [
      'גזר|1|ירק כתום וארוך שגדל באדמה; ארנבים אוהבים אותו', 'תירס|1|קלח צהוב מלא גרגרים, אוכלים אותו מבושל', 'עגבנייה|1|ירק אדום ועסיסי, הבסיס של הסלט',
      'מלפפון|1|ירק ירוק וארוך שחותכים לסלט', 'חציל|2|ירק סגול כהה; עושים ממנו סלט על האש', 'בצל|1|ירק שגורם לנו לדמוע כשחותכים אותו',
      'שום|2|ראש לבן עם שיניים וריח חזק', 'פלפל|1|ירק חלול, אדום, צהוב או ירוק', 'ברוקולי|2|ירק ירוק שנראה כמו עץ קטן',
      'חסה|3|עלים ירוקים ורכים לסלט', 'כרוב|3|ראש עגול של עלים צפופים; עושים ממנו כבוש', 'כרובית|3|ראש לבן של פרחים צפופים, טעימה מטוגנת',
      'דלעת|2|ירק כתום וגדול מאוד; עושים ממנו מרק', 'צנון|3|ירק שורש קטן, אדום מבחוץ ולבן וחריף מבפנים', 'קישוא|3|ירק ירוק בהיר; ממלאים אותו באורז',
      'פטרייה|3|גדלה ביער אחרי הגשם, יש לה כובע ורגל', 'סלק|3|ירק שורש סגול-אדום שצובע את הידיים', 'סלרי|3|גבעולים ירוקים וארוכים, טובים למרק',
      'אפונה|3|כדורים ירוקים קטנים בתוך תרמיל', 'בטטה|3|ירק שורש כתום ומתוק, טוב אפוי בתנור', 'שעועית|3|תרמילים ירוקים וארוכים, או גרגרים לבנים לחמין'],
    'בעלי חיים': [
      'כלב|1|החבר הכי טוב של האדם, נובח ומכשכש בזנב', 'חתול|1|חיית בית שמגרגרת ורודפת אחרי עכברים', 'סוס|1|בעל חיים גדול ומהיר שרוכבים עליו',
      'פרה|1|נותנת לנו חלב ואומרת "מוו"', 'כבשה|1|בעלת חיים עם צמר לבן ומתולתל', 'חמור|2|בעל חיים עם אוזניים ארוכות שסוחב משאות',
      'תרנגולת|1|מטילה ביצים בלול', 'ברווז|1|עוף מים עם מקור שטוח שאומר "גע גע"', 'ארנב|1|קופץ, יש לו אוזניים ארוכות והוא אוהב גזר',
      'פיל|1|בעל החיים הגדול ביבשה, עם חדק ארוך', 'אריה|1|מלך החיות, עם רעמה', 'זברה|2|דומה לסוס, עם פסים שחורים ולבנים',
      'גמל|2|ספינת המדבר, עם דבשת על הגב', 'דוב|1|גדול ושעיר, אוהב דבש וישן כל החורף', 'ינשוף|3|עוף של הלילה עם עיניים גדולות ועגולות',
      'פרפר|2|חרק עם כנפיים צבעוניות שהיה פעם זחל', 'דבורה|2|חרק שעושה דבש ויכול לעקוץ', 'חילזון|3|זוחל לאט מאוד ונושא את הבית על הגב',
      'צפרדע|3|קופצת ליד המים ואומרת "קווה קווה"', 'תוכי|2|ציפור צבעונית שיודעת לחקות דיבור', 'טווס|3|ציפור שפורשת זנב ענק וצבעוני כמו מניפה',
      'פינגווין|2|ציפור שלא עפה וחיה בקור, כאילו לבושה בחליפה', 'דולפין|2|חי בים, חכם ושמח, קופץ מעל הגלים', 'שועל|2|כתום עם זנב עבות, ידוע כערמומי',
      'תנין|3|זוחל ענק עם שיניים חדות, חי בנהר', 'קיפוד|3|בעל חיים קטן עם קוצים על הגב', 'פלמינגו|3|ציפור ורודה שעומדת על רגל אחת',
      'קנגורו|3|קופץ באוסטרליה ונושא את הגור בכיס', 'יען|3|הציפור הגדולה בעולם: לא עפה, אבל רצה מהר', 'צבי|3|בעל חיים זריז ויפה עם קרניים, סמל ארץ ישראל',
      'סנאי|3|מכרסם קטן עם זנב עבות שאוסף אגוזים', 'עכבר|2|מכרסם קטן שחתולים רודפים אחריו', 'ברבור|2|ציפור מים לבנה עם צוואר ארוך ומעוקל',
      'חסידה|3|ציפור לבנה עם רגליים ומקור ארוכים שנודדת', 'נמר|2|חתול גדול ופראי עם כתמים', 'קוף|2|מטפס על עצים, אוהב בננות ומחקה אותנו',
      'נמלה|2|חרק קטן וחרוץ שחי בקן עם המון חברים', 'יונה|2|ציפור אפורה, סמל השלום', 'זאב|2|חי בלהקה ומיילל אל הירח',
      'עכביש|3|טווה קורים ויש לו שמונה רגליים', 'תמנון|3|חי בים ויש לו שמונה זרועות', 'לוויתן|3|היונק הגדול ביותר, חי בים ומתיז מים',
      'עטלף|3|עף בלילה וישן ביום תלוי הפוך', 'נחש|2|זוחל ארוך בלי רגליים', 'תרנגול|2|קורא "קוקוריקו" בבוקר'],
    'אוכל ושתייה': [
      'לחם|1|אופים אותו בתנור, פורסים ומורחים עליו', 'גבינה|1|עשויה מחלב: לבנה, צהובה או מלוחה', 'ביצה|1|התרנגולת מטילה אותה; עושים ממנה חביתה',
      'פיצה|1|מאפה עגול עם רוטב עגבניות וגבינה, חותכים למשולשים', 'עוגה|1|מאפה מתוק ליום הולדת, עם נרות', 'גלידה|1|קינוח קר ומתוק בגביע, של הקיץ',
      'קפה|1|משקה חם וחום שמעורר בבוקר', 'חלב|1|משקה לבן שמקבלים מהפרה', 'דבש|1|מתוק וזהוב, הדבורים עושות אותו',
      'פלאפל|2|כדורים מטוגנים בתוך פיתה', 'חומוס|2|ממרח מגרגרים, אוכלים אותו עם פיתה', 'פיתה|2|לחם עגול ושטוח עם כיס',
      'חלה|3|לחם קלוע לשבת', 'אורז|2|גרגרים לבנים קטנים שמבשלים במים', 'מרק|2|אוכל חם ונוזלי בקערה, טוב לחורף',
      'כריך|2|שתי פרוסות לחם וביניהן מילוי', 'עוגייה|2|מאפה קטן ופריך, טובלים אותו בחלב', 'שוקולד|2|ממתק חום ומתוק עשוי מקקאו',
      'פסטה|2|אוכל איטלקי: ספגטי, מקרונים', 'סלט|2|ירקות חתוכים עם שמן ולימון', 'ריבה|3|פירות מבושלים בסוכר, מורחים על לחם',
      'פופקורן|3|גרגרי תירס שמתפוצצים בחום, אוכלים בקולנוע', 'בורקס|3|מאפה בצק עלים ממולא בגבינה או בתפוחי אדמה', 'שניצל|3|חזה עוף בפירורי לחם, מטוגן',
      'שקשוקה|3|ביצים ברוטב עגבניות במחבת', 'פנקייק|3|עוגה שטוחה מהמחבת, עם סירופ מתוק', 'חביתה|2|ביצה טרופה שמטגנים במחבת',
      'לביבה|3|מטגנים אותה בשמן ואוכלים בחנוכה', 'סופגנייה|3|מאפה מטוגן עם ריבה בפנים, של חנוכה', 'קציצה|3|כדור בשר טחון ברוטב'],
    'דברים בבית': [
      'דלת|1|נכנסים דרכה לבית; פותחים וסוגרים אותה', 'מיטה|1|ישנים עליה בלילה', 'ספה|2|מושב רך וארוך בסלון לכמה אנשים',
      'כיסא|1|יושבים עליו ליד השולחן', 'שולחן|1|אוכלים עליו; יש לו ארבע רגליים', 'שעון|1|מראה מה השעה, עם מחוגים',
      'טלוויזיה|2|מסך בסלון שרואים בו חדשות וסרטים', 'טלפון|1|מתקשרים בו למשפחה ולחברים', 'נורה|2|מאירה כשמדליקים את האור',
      'מפתח|1|פותחים בו את הדלת הנעולה', 'ספר|1|קוראים בו סיפור, דף אחרי דף', 'מטרייה|1|פותחים אותה מעל הראש כשיורד גשם',
      'משקפיים|1|שמים על האף כדי לראות טוב יותר', 'מראה|2|רואים בה את עצמנו', 'כרית|2|שמים מתחת לראש בשינה',
      'מגבת|2|מתנגבים בה אחרי המקלחת', 'מטאטא|3|מנקים איתו את הרצפה', 'קומקום|3|מרתיחים בו מים לתה',
      'מקרר|2|שומר על האוכל קר', 'צלחת|1|שמים עליה את האוכל', 'ספל|1|כוס עם ידית לשתייה חמה',
      'מזלג|1|אוכלים בו; יש לו שיניים', 'סכין|1|חותכים בה לחם וירקות', 'מחבת|2|מטגנים בה חביתה',
      'סיר|2|מבשלים בו מרק על הכיריים', 'מספריים|1|גוזרים בהם נייר ובד', 'מסרק|3|מסדרים בו את השיער',
      'ארנק|3|שומרים בו כסף וכרטיסים', 'חלון|2|מסתכלים דרכו החוצה ונכנס ממנו אור', 'מנורה|2|מדליקים אותה כשחשוך',
      'מאוורר|3|מסתובב ומקרר את החדר בקיץ', 'מגהץ|3|מיישרים איתו קמטים בבגדים', 'דלי|3|כלי עם ידית לנשיאת מים',
      'אגרטל|3|שמים בו פרחים עם מים', 'רדיו|3|שומעים בו חדשות ושירים', 'מצלמה|3|מצלמים בה תמונות למזכרת',
      'מזוודה|3|אורזים בה בגדים לנסיעה', 'אמבטיה|3|ממלאים אותה במים חמים ושוכבים בה', 'שטיח|3|פרוש על הרצפה, רך מתחת לרגליים',
      'כיור|3|שוטפים בו כלים או ידיים, יש מעליו ברז', 'מעטפה|3|שמים בה מכתב ושולחים בדואר', 'פעמון|3|מצלצל "דינג דונג" כשמגיעים אורחים',
      'בלון|2|ממלאים אותו באוויר ליום הולדת', 'מחשב|2|מכשיר עם מסך ומקלדת, גולשים בו באינטרנט', 'קנקן|3|כלי עם פייה שמוזגים ממנו תה',
      'בקבוק|1|שותים ממנו מים; יש לו פקק', 'כוס|1|שותים ממנה מים', 'סבון|2|רוחצים בו ידיים והוא עושה קצף', 'וילון|3|תולים אותו על החלון'],
    'כלים': [
      'פטיש|1|דופקים בו מסמרים', 'מברג|3|מסובבים בו ברגים', 'מסור|3|חותכים בו עצים וקרשים', 'צבת|3|תופסים ומכופפים בה חוטי ברזל',
      'מקדחה|3|עושים בה חורים בקיר', 'גרזן|3|מבקעים בו בולי עץ', 'עיפרון|1|כותבים בו, ואפשר למחוק', 'סרגל|3|מותחים בו קווים ישרים',
      'מסמר|3|דופקים אותו בפטיש לתוך הקיר', 'בורג|3|מסובבים אותו במברג', 'מכחול|3|צובעים בו ציור', 'פנס|3|מאיר בחושך ועובד על סוללות',
      'מאזניים|3|שוקלים בהם', 'מצפן|3|המחט שלו מראה איפה הצפון', 'עוגן|3|מטילים אותו למים כדי שהספינה לא תזוז', 'מגרפה|3|אוספים בה עלים בגינה',
      'מריצה|3|עגלה עם גלגל אחד, לגינה ולבנייה', 'מנעול|3|נועלים בו דלת או אופניים', 'חבל|3|קושרים בו, ומשחקים בו במשיכה'],
    'כלי תחבורה': [
      'מכונית|1|נוסעים בה בכביש; יש לה ארבעה גלגלים', 'אוטובוס|1|רכב גדול עם הרבה נוסעים ותחנות', 'אופניים|1|רוכבים עליהם ודוושים ברגליים',
      'מטוס|1|טס בשמיים ולוקח אותנו לחו"ל', 'רכבת|1|נוסעת על פסים עם הרבה קרונות', 'ספינה|1|שטה בים, גדולה מאוד', 'משאית|1|רכב גדול שמוביל סחורה',
      'מסוק|3|טס בעזרת להבים שמסתובבים מעליו', 'אופנוע|3|רכב על שני גלגלים עם מנוע רועש', 'טרקטור|3|רכב חזק שעובד בשדה',
      'אמבולנס|3|ממהר עם סירנה לבית החולים', 'כבאית|3|רכב אדום שבא לכבות שריפות', 'סירה|2|כלי שיט קטן; חותרים בו במשוטים',
      'קטנוע|3|רכב קטן על שני גלגלים לנסיעה בעיר', 'מונית|1|משלמים לנהג שייקח אותנו לאן שרוצים', 'מפרשית|3|שטה בעזרת הרוח',
      'חשמלית|3|רכבת קלה שנוסעת ברחובות העיר', 'צוללת|3|שטה מתחת למים', 'קורקינט|3|עומדים עליו ודוחפים ברגל'],
    'בטבע': [
      'שמש|1|מאירה ומחממת ביום', 'ירח|1|מאיר בלילה, לפעמים עגול ולפעמים חצי', 'ענן|1|לבן או אפור בשמיים; ממנו יורד גשם',
      'קשת|1|צבעונית בשמיים אחרי גשם', 'ורד|1|פרח אדום עם קוצים, נותנים אותו באהבה', 'חמנייה|3|פרח צהוב גדול שפונה אל השמש',
      'צבעוני|3|פרח אביבי בצורת כוס, יש הרבה בהולנד', 'קקטוס|3|צמח מדבר עם קוצים שכמעט לא צריך מים', 'מפל|3|מים שנופלים מגובה',
      'ברק|3|אור חזק בשמיים בסערה, אחריו רעם', 'מדבר|3|מקום חם ויבש עם הרבה חול', 'כלנית|3|פרח אדום שפורח בדרום בחורף',
      'רקפת|3|פרח ורוד שגדל בין הסלעים', 'שלג|2|לבן וקר, יורד בחורף על החרמון', 'עלה|2|ירוק על הענף ונושר בסתיו',
      'חוף|2|חול ליד הים, משתזפים בו', 'נהר|2|מים שזורמים כל הזמן אל הים, כמו הירדן', 'יער|2|הרבה מאוד עצים ביחד',
      'צדף|3|מוצאים אותו על החוף; פעם גרה בו חיה', 'נוצה|3|הציפורים מכוסות בהן', 'אצטרובל|3|פרי חום וקשה של עץ האורן',
      'אגם|3|הרבה מים מתוקים מוקפים ביבשה, כמו הכנרת', 'מערה|3|חלל גדול בתוך הר או סלע', 'כוכב|2|נוצץ בשמיים בלילה', 'גשם|1|טיפות מים שיורדות מהענן'],
    'בגדים ותכשיטים': [
      'חולצה|1|לובשים אותה על הגוף; יש לה שרוולים', 'שמלה|1|בגד של אישה, חולצה וחצאית ביחד', 'גרביים|1|לובשים על כפות הרגליים לפני הנעליים',
      'מעיל|1|בגד חם לחורף שלובשים מעל הכול', 'כובע|1|שמים על הראש נגד השמש', 'מכנסיים|1|בגד עם שתי רגליים', 'נעל|1|הולכים בה ברחוב; קושרים לה שרוכים',
      'צעיף|3|כורכים אותו סביב הצוואר בקור', 'כפפה|3|לובשים אותה על היד בחורף', 'מגף|3|נעל גבוהה לגשם ולבוץ', 'עניבה|3|קושרים אותה סביב הצוואר עם חליפה',
      'חגורה|3|מחזיקה את המכנסיים במותניים', 'סנדלים|3|נעליים פתוחות לקיץ', 'חצאית|3|בגד של אישה מהמותניים ומטה', 'סוודר|3|בגד צמר חם עם שרוולים',
      'סינר|3|לובשים אותו במטבח כדי לא להתלכלך', 'טבעת|3|עונדים אותה על האצבע, למשל בחתונה', 'שרשרת|3|עונדים אותה סביב הצוואר לקישוט', 'עגיל|3|עונדים אותו על האוזן'],
    'כלי נגינה': [
      'גיטרה|1|כלי עם שישה מיתרים שפורטים עליו', 'פסנתר|1|כלי עם קלידים שחורים ולבנים', 'כינור|3|מנגנים בו בקשת, והוא מונח על הכתף',
      'תוף|1|מכים בו במקלות: בום, בום', 'חצוצרה|3|כלי נשיפה מנחושת נוצצת', 'חליל|3|כלי נשיפה דק עם חורים', 'נבל|3|כלי עם הרבה מיתרים; דוד המלך ניגן בו',
      'אקורדיון|3|כלי שמותחים ולוחצים, עם קלידים בצד', 'סקסופון|3|כלי נשיפה מעוקל ונוצץ של ג\'אז'],
    'מקצועות': [
      'רופא|1|מטפל בחולים ובודק אותם', 'מורה|1|מלמד תלמידים בכיתה', 'טבח|2|מבשל במסעדה', 'שוטר|2|שומר על החוק ועל הסדר', 'טייס|2|מטיס מטוסים',
      'זמר|2|שר על הבמה', 'צייר|2|יוצר תמונות בצבעים ובמכחול', 'נגר|3|בונה רהיטים מעץ', 'דוור|3|מביא מכתבים וחבילות', 'אופה|2|מכין לחם ועוגות במאפייה',
      'חקלאי|3|מגדל ירקות ופירות בשדה', 'כבאי|3|מכבה שריפות', 'שחקן|3|משחק בתיאטרון ובסרטים', 'ספרן|3|עובד בספרייה ומשאיל ספרים',
      'צלם|3|עובד עם מצלמה בחתונות ובאירועים', 'מדען|3|חוקר ומגלה דברים במעבדה', 'חשמלאי|3|מתקן חוטים ושקעים'],
    'הגוף שלנו': [
      'ראש|1|נמצא על הכתפיים, ובו המוח', 'אוזן|1|שומעים בה', 'רגל|1|הולכים עליה', 'עין|1|רואים בה', 'אצבע|2|יש חמש בכל יד',
      'בטן|2|האוכל מגיע אליה', 'שיער|2|גדל על הראש, ומסתפרים כשהוא ארוך', 'כתף|2|מחברת את היד לגוף', 'ברך|2|מתכופפת באמצע הרגל',
      'מרפק|3|מתכופף באמצע היד', 'לשון|2|טועמים בה', 'שפתיים|3|מנשקים בהן', 'צוואר|3|מחבר את הראש לגוף', 'סנטר|3|בתחתית הפנים',
      'לחי|3|בצד הפנים, מסמיקה כשמתביישים', 'גבה|3|שערות קטנות מעל העין', 'ריסים|3|שערות קטנות בקצה העפעף', 'ציפורן|3|קשה, בקצה האצבע, וגוזרים אותה',
      'עקב|3|החלק האחורי של כף הרגל', 'קרסול|3|מחבר את כף הרגל לרגל'],
    'ערים בארץ': [
      'ירושלים|2|בירת ישראל, עם הכותל המערבי', 'חיפה|2|עיר על הכרמל עם נמל והגנים הבהאיים', 'אילת|2|העיר הדרומית, על ים סוף',
      'טבריה|2|עיר על חוף הכנרת', 'עכו|2|עיר עתיקה עם חומה על הים בצפון', 'צפת|2|עיר המקובלים והאמנים בגליל', 'נתניה|2|עיר חוף בין תל אביב לחדרה',
      'חולון|3|עיר ליד תל אביב, עם מוזיאון הילדים', 'רמלה|3|עיר עתיקה עם המגדל הלבן', 'אשדוד|3|עיר נמל גדולה בדרום', 'אשקלון|3|עיר חוף בדרום עם גן לאומי עתיק',
      'רחובות|3|עיר מכון ויצמן', 'נהריה|3|עיר החוף הצפונית ביותר', 'כרמיאל|3|עיר בגליל עם פסטיבל מחולות', 'עפולה|3|עיר בעמק יזרעאל',
      'חדרה|3|עיר בשרון עם תחנת כוח גדולה ליד החוף', 'הרצליה|3|עיר על שם חוזה המדינה', 'דימונה|3|עיר בנגב'],
    'חגים ומועדים': [
      'פסח|1|חג המצות והיציאה ממצרים', 'שבת|1|יום המנוחה בכל שבוע', 'חנוכה|1|חג האורות והסופגניות', 'פורים|1|חג התחפושות ומשלוחי המנות',
      'סוכות|2|חג שיושבים בו בסוכה', 'שבועות|2|חג מתן תורה ומאכלי החלב', 'מצה|2|לחם דק ופריך של פסח', 'סביבון|2|מסתובב בחנוכה: נס גדול היה פה',
      'חנוכייה|2|מדליקים בה נרות שמונה ימים', 'מגילה|3|קוראים אותה בפורים', 'לולב|3|מנענעים אותו בסוכות', 'אתרוג|3|פרי צהוב וריחני של סוכות',
      'שופר|3|תוקעים בו בראש השנה', 'כיפור|3|יום הצום והסליחה', 'מימונה|3|חג במוצאי פסח, עם מופלטה'],
    'צבעים': [
      'אדום|1|הצבע של העגבנייה והדם', 'כחול|1|הצבע של השמיים והים', 'ירוק|1|הצבע של הדשא והעלים', 'צהוב|1|הצבע של הלימון והשמש',
      'סגול|2|הצבע של החציל', 'כתום|2|הצבע של התפוז והגזר', 'לבן|2|הצבע של השלג והחלב', 'שחור|2|הצבע של הלילה והפחם',
      'ורוד|3|הצבע של הפלמינגו', 'חום|3|הצבע של השוקולד', 'אפור|3|הצבע של העכבר ושל ענן לפני גשם', 'תכלת|3|כחול בהיר, כמו בדגל ישראל',
      'זהב|3|מתכת יקרה וצהובה', 'כסף|3|מתכת לבנה ונוצצת, וגם משלמים בו'],
    'משחקים וספורט': [
      'כדור|1|עגול; בועטים בו או זורקים אותו', 'בובה|1|צעצוע בצורת תינוק', 'שחמט|2|משחק עם מלך, מלכה ופרשים', 'קלפים|2|משחקים בהם רמי ופוקר',
      'שחייה|2|עושים אותה בבריכה או בים', 'ריצה|2|ספורט של רגליים מהירות', 'קובייה|2|זורקים אותה במשחק; יש לה שש פאות', 'טניס|3|חובטים בכדור צהוב מעל רשת',
      'כדורסל|3|זורקים כדור לתוך סל', 'כדורגל|3|בועטים בכדור לשער', 'באולינג|3|מגלגלים כדור כבד כדי להפיל פינים', 'דמקה|3|משחק לוח עם אבנים שקופצות זו מעל זו',
      'פאזל|3|מרכיבים תמונה מחלקים קטנים', 'שבשבת|3|מסתובבת ברוח']
  };

  /* two- and three-word phrases, for the top levels */
  var PHRASES = [
    'בית ספר|הולכים אליו ללמוד בבוקר', 'ראש השנה|החג שאוכלים בו תפוח בדבש', 'יום הולדת|חוגגים אותו פעם בשנה עם עוגה ונרות',
    'גן ילדים|הקטנים הולכים אליו לפני בית הספר', 'תפוח אדמה|ירק שגדל באדמה; עושים ממנו צ\'יפס', 'בית חולים|מקום שמטפלים בו בחולים',
    'ים המלח|המקום הנמוך בעולם, צפים בו על המים', 'ליל הסדר|הערב שקוראים בו את ההגדה', 'שמן זית|נוזל ירוק-זהוב שסוחטים מפרי קטן',
    'חוף הים|חול, גלים ושמשייה', 'כוס תה|משקה חם עם נענע או לימון', 'ארוחת ערב|הארוחה האחרונה של היום', 'שעון יד|עונדים אותו על פרק היד',
    'חדר שינה|החדר בבית שבו המיטה', 'בית כנסת|מתפללים בו', 'דג זהב|דג כתום קטן באקווריום', 'לוח שנה|תולים אותו על הקיר; מראה ימים וחודשים',
    'עוגת גבינה|עוגה לבנה של חג שבועות', 'מרק עוף|מבשלים אותו לשבת ולמי שחולה', 'כוכב נופל|רואים אותו בשמיים ומבקשים משאלה',
    'נר שבת|מדליקים אותו ביום שישי לפני השקיעה', 'בית קפה|יושבים בו עם חברים ושותים הפוך', 'ספר תורה|נמצא בארון הקודש בבית הכנסת',
    'מיץ ענבים|משקה סגול ומתוק לקידוש', 'חג שמח|מאחלים את זה בכל חג', 'שנה טובה|מאחלים את זה בראש השנה', 'מזל טוב|אומרים את זה ביום הולדת ובחתונה',
    'לילה טוב|אומרים את זה לפני השינה', 'בוקר טוב|אומרים את זה כשמתעוררים', 'עץ זית|עץ עתיק עם עלים כסופים', 'יין אדום|משקה של ענבים בכוס הקידוש',
    'חופש גדול|חודשי הקיץ שאין בהם לימודים', 'מברשת שיניים|מצחצחים בה בבוקר ובערב', 'מכונת כביסה|מכניסים לתוכה בגדים מלוכלכים',
    'כדור פורח|טס בעזרת אוויר חם, עם סל קשור מתחתיו', 'הר געש|הר שמתפרצת ממנו אש ולבה', 'פרת משה רבנו|חיפושית אדומה וקטנה עם נקודות שחורות'
  ];

  var PHOTO = {};
  ((window.PhotoBank && window.PhotoBank.items) || []).forEach(function (o) { PHOTO[o.w] = o.src; });

  var WORDS = (function () {
    var out = [], seen = {};
    Object.keys(BANK).forEach(function (cat) {
      BANK[cat].forEach(function (line) {
        var p = line.split('|'), w = p[0];
        if (seen[w] || w.length < 3) return;
        seen[w] = 1;
        out.push({ w: w, cat: cat, tier: Number(p[1]), desc: p[2], photo: PHOTO[w] || '' });
      });
    });
    PHRASES.forEach(function (line) {
      var p = line.split('|');
      if (!seen[p[0]]) { seen[p[0]] = 1; out.push({ w: p[0], cat: 'צירוף', tier: 3, desc: p[1], photo: PHOTO[p[0]] || '', phrase: true }); }
    });
    return out;
  })();

  /* Level 1–50 → which words, what is shown, how many wrong guesses still count as success.
     1–20: the photo is shown (words that have one). 21–40: only the subject; the photo may come as a clue.
     41–50: no subject, and some two-word phrases. */
  function spec(level) {
    var L = Math.max(1, Math.min(100, level));
    // 51–100: no subject shown, longer words and more phrases, and fewer wrong letters allowed from 76
    if (L > 50) return { allowed: L <= 75 ? 4 : 3, photo: false, cat: false, phrases: L <= 75 ? 3 : 4, tiers: [2, 3], len: [6, 9] };
    var s = { allowed: Math.max(4, 7 - Math.floor((L - 1) / 12)), photo: L <= 20, cat: L <= 40, phrases: 0 };
    if (L <= 5) { s.tiers = [1]; s.len = [3, 5]; }
    else if (L <= 10) { s.tiers = [1, 2]; s.len = [3, 6]; }
    else if (L <= 20) { s.tiers = [1, 2, 3]; s.len = [4, 7]; }
    else if (L <= 30) { s.tiers = [1, 2, 3]; s.len = [4, 7]; }
    else if (L <= 40) { s.tiers = [2, 3]; s.len = [5, 9]; }
    else { s.tiers = [2, 3]; s.len = [5, 9]; s.phrases = L <= 45 ? 2 : 3; }
    return s;
  }

  function pool(sp) {
    return WORDS.filter(function (e) {
      return !e.phrase && sp.tiers.indexOf(e.tier) >= 0 && e.w.length >= sp.len[0] && e.w.length <= sp.len[1] && (!sp.photo || e.photo);
    });
  }

  /* The words for one session: none repeated, and the ones played longest ago (or never) come first, so the
     same words do not come back session after session (pick = ctx.fresh). */
  function pickWords(sp, n, pick, shuffle) {
    var out = pick('w', pool(sp), n - sp.phrases, function (e) { return e.w; });
    if (sp.phrases) out = out.concat(pick('p', WORDS.filter(function (e) { return e.phrase; }), sp.phrases, function (e) { return e.w; }));
    return shuffle(out);
  }

  // the base letters a word still needs
  function needed(word) {
    var s = {};
    word.split('').forEach(function (ch) { if (ch !== ' ') s[base(ch)] = 1; });
    return Object.keys(s);
  }

  var css = [
    '.gw-pic{margin:0;width:var(--pic,12rem);height:var(--pic,12rem);border-radius:18px;overflow:hidden;background:var(--surface-2);flex:none;',
    'box-shadow:0 2px 10px rgba(0,0,0,.12);}',
    '.gw-pic img{width:100%;height:100%;object-fit:contain;display:block;}', // the whole photo, never cut (user)
    '.gw-pic.is-clue{outline:4px solid var(--c-yellow, #eab308);outline-offset:2px;}',
    '.gw-main{display:flex;flex-direction:column;align-items:center;gap:.7rem;width:100%;max-width:32rem;}',
    '.gw-top{display:flex;align-items:center;justify-content:center;gap:.8rem;width:100%;}',
    '.gw-info{display:flex;flex-direction:column;align-items:center;gap:.45rem;min-width:0;flex:0 1 auto;}',
    '.gw-cat{margin:0;font-size:1.3rem;font-weight:800;color:var(--language);text-align:center;}',
    '.gw-clue{margin:0;padding:.45rem .9rem;border-radius:12px;background:var(--sun-soft, #fdf2d0);font-size:1.2rem;font-weight:700;',
    'text-align:center;color:var(--ink);text-wrap:balance;}',
    '.gw-clue::before{content:"💡 ";}',
    '.gw-slots{display:flex;gap:5px;justify-content:center;direction:rtl;flex-wrap:nowrap;max-width:100%;}',
    '.gw-slot{--s:min(3.4rem, calc((min(100vw, 32rem) - 3.5rem) / var(--n) - 5px));width:var(--s);height:calc(var(--s) * 1.2);border-bottom:4px solid var(--ink);',
    'display:grid;place-items:center;font-family:var(--font-display);font-weight:900;font-size:calc(var(--s) * .8);line-height:1;color:var(--ink);background:var(--surface-2);border-radius:6px 6px 0 0;}',
    '.gw-slot.is-gap{background:transparent;border-color:transparent;width:calc(var(--s) * .45);}',
    '.gw-slot.is-new{background:var(--c-green-soft);}',
    '.gw-slot.is-given{background:var(--sun-soft, #fdf2d0);color:var(--c-blue);}',
    '.gw-slot.is-shown{color:var(--c-red);}',
    '.gw-count{margin:0;font-size:1.15rem;font-weight:700;text-align:center;color:var(--ink-soft);}',
    '.gw-count b{color:var(--ink);}',
    '.gw-kbd{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;width:100%;max-width:30rem;direction:rtl;}',
    '.gw-key{min-height:3rem;line-height:1;padding:0;border:2px solid var(--line);border-radius:10px;background:var(--surface-2);color:var(--ink);',
    'font-size:1.5rem;font-weight:800;cursor:pointer;touch-action:manipulation;}',
    '.gw-key.is-good{background:var(--c-green);border-color:var(--c-green);color:#fff;}',
    '.gw-key.is-bad{background:var(--c-red-soft);border-color:var(--c-red);color:var(--c-red);text-decoration:line-through;}',
    '.gw-key:disabled{cursor:default;}',
    '.gw-acts{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;}',
    '.gw-hint{font-size:1.2rem;}',
    /* computer: the photo beside the word and keyboard, as big as the screen allows */
    '@media (min-width:900px){.g-split .gw-main{max-width:34rem;}.g-split .g-side.gw-side{width:auto;}}',
    /* short screens: the slots and the keys get smaller step by step, so all stays on one screen */
    '.gw-c1 .gw-main{gap:.45rem;}.gw-c1 .gw-cat{font-size:1.15rem;}.gw-c1 .gw-clue{font-size:1.05rem;padding:.3rem .7rem;}',
    '.gw-c2 .gw-key{min-height:2.6rem;font-size:1.35rem;}.gw-c2 .gw-kbd{gap:4px;}.gw-c2 .gw-slot{--s:min(2.8rem, calc((100vw - 3.5rem) / var(--n) - 5px));}',
    '.gw-c3 .gw-count{font-size:1rem;}.gw-c3 .gw-acts .btn{min-height:2.6rem;padding-block:.2rem;}',
    '.gw-c4 .gw-key{min-height:2.35rem;}.gw-c4 .gw-slot{--s:min(2.4rem, calc((100vw - 3.5rem) / var(--n) - 5px));}',
    '.gw-c5 .gw-main{gap:.3rem;}.gw-c5 .gw-key{min-height:2.2rem;}.gw-c5 .gw-count{font-size:.95rem;}'
  ].join('');

  BrainGames.register({
    id: 'guess-word',
    maxLevel: 100,
    name: 'נחשו את המילה',
    skill: 'language',
    tagline: 'נחשו מילה נסתרת, אות אחרי אות',
    benefit: 'אוצר מילים, איות והסקת מסקנות',
    instructions: [
      'מסתתרת כאן מילה. ברמות הראשונות רואים תמונה שלה, ומעליה כתוב מאיזה נושא היא.',
      'לחצו על אותיות במקלדת. אות נכונה תופיע בכל המקומות שלה במילה.',
      'אות שאינה במילה תסומן באדום. נסו לגלות את המילה עם מעט טעויות.',
      'תקועים? לחצו "💡 רמז". כשלא רואים תמונה, הרמז הראשון מראה אותה. אחר כך תקבלו אות או הסבר קצר על המילה.',
      'אין שעון. אין צורך ללחוץ על אותיות סופיות: ם, ן, ץ, ף, ך מתגלות לבד.'
    ],
    css: css,
    _model: { spec: spec, pool: pool, pickWords: pickWords, words: WORDS, needed: needed, base: base },
    tutorial: { level: 1, free: true, steps: [
      { say: 'מנחשים מילה אות אחרי אות. אות שנמצאת במילה נכנסת למקום שלה; אות שלא, נספרת כטעות.' },
      { say: 'לחצו על האות המסומנת: היא במילה.', tap: function (b) { return b.__tutNext && b.__tutNext(); },
        wait: function (b) { return !(b.__tutNext && b.__tutNext()) || b.querySelectorAll('.gw-slot.is-new').length > 0; },
        why: 'נכון! האות נכנסה לכל המקומות שלה. טיפ: מתחילים באותיות נפוצות, כמו ה, ו, י, מ.' },
      { say: 'לא יודעים איך להמשיך? לחצו על "💡 רמז".', tap: '.gw-hint', wait: function (b) { return b.__gwClues > 0; },
        why: 'כל לחיצה נותנת רמז אחר: אות, הסבר קצר על המילה, או תמונה. הרמז לא נחשב לטעות.' }
    ] },
    start: function (root, ctx) {
      var el = ctx.el;
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level)) || 1));
      var sp = spec(level);
      var ROUNDS = ctx.tutorial ? 1 : 6;
      var list = pickWords(sp, ROUNDS, ctx.freshAll, ctx.shuffle); // no word comes back before all of the level's were shown
      var round = 0, good = 0;
      var wide = window.matchMedia('(min-width: 900px)');

      function next() {
        round++;
        if (round > ROUNDS) {
          ctx.finish({ correct: good, total: ROUNDS, note: 'ניחשתם ' + good + ' מתוך ' + ROUNDS + ' מילים עם עד ' + sp.allowed + ' טעויות' });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        play(list[round - 1]);
      }

      function play(item) {
        root.innerHTML = '';
        root.classList.remove('g-split');
        root.__gw = item; // read by the automated tests
        root.__gwClues = 0;
        var word = item.w, need = needed(word), got = {}, given = {}, wrong = 0, done = false;
        var letters = word.split('');
        var clueDesc = false, cluePic = false;

        var main = el('div', { class: 'gw-main' });
        var side = el('div', { class: 'g-side gw-side' });
        var pic = null;
        function addPic(asClue) {
          pic = el('div', { class: 'gw-pic' + (asClue ? ' is-clue' : ''), role: 'img', 'aria-label': 'תמונה של המילה' },
            el('img', { src: item.photo, alt: '', draggable: 'false' }));
          if (wide.matches) { side.appendChild(pic); root.classList.add('g-split'); if (!side.parentNode) root.appendChild(side); }
          else top.insertBefore(pic, top.firstChild);
        }
        var hintText = sp.cat && !item.phrase ? 'נושא: ' + item.cat : item.phrase ? 'צירוף של כמה מילים' : 'נחשו את המילה';
        var catEl = el('p', { class: 'gw-cat' }, hintText);
        var clueEl = el('p', { class: 'gw-clue', hidden: true });
        var slots = letters.map(function (ch) {
          return el('div', { class: 'gw-slot' + (ch === ' ' ? ' is-gap' : ''), style: { '--n': letters.length } });
        });
        var slotsEl = el('div', { class: 'gw-slots', 'aria-label': 'המילה' }, slots);
        var count = el('p', { class: 'gw-count' });
        var keys = {};
        root.__tutNext = function () { // "לימוד הכללים": a letter that is in the word
          if (done) return null;
          for (var q = 0; q < need.length; q++) if (!got[need[q]]) return keys[need[q]];
          return null;
        };
        var kbd = el('div', { class: 'gw-kbd' }, ABC.split('').map(function (l) {
          keys[l] = el('button', { class: 'gw-key', type: 'button', onclick: function () { guess(l); } }, l);
          return keys[l];
        }));
        var hintBtn = el('button', { class: 'btn btn-secondary gw-hint', type: 'button', onclick: clue }, '💡 רמז');
        var showBtn = el('button', { class: 'btn btn-quiet', type: 'button', onclick: function () { end(false, true); } }, 'הראו את המילה');
        var acts = el('div', { class: 'g-actions gw-acts' }, [hintBtn, showBtn]);
        // on a phone the photo sits beside the subject and the clue, so a long description does not push the keys down
        var top = el('div', { class: 'gw-top' }, el('div', { class: 'gw-info' }, [catEl, clueEl]));
        [top, slotsEl, count, kbd, acts].forEach(function (x) { main.appendChild(x); });
        root.appendChild(main);
        if (item.photo && sp.photo) addPic(false);
        ctx.setStatus('לחצו על אותיות כדי לגלות את המילה');
        updateCount();
        setTimeout(fit, 0);
        ctx.onScreenChange(root, fit, 'gw-fit');

        /* the photo as big as the room allows: beside the board on a computer, above it on a phone */
        function fit() {
          if (!root.isConnected) return;
          root.classList.remove('gw-c1', 'gw-c2', 'gw-c3', 'gw-c4', 'gw-c5');
          if (pic) {
            if (wide.matches) {
              var top = root.getBoundingClientRect().top + window.scrollY;
              pic.style.setProperty('--pic', Math.round(Math.max(200, Math.min(460, window.innerHeight - top - 24))) + 'px');
            } else {
              // first the photo gives up some room (not below 160px), then the keys get smaller, then the photo again
              pic.style.setProperty('--pic', 'min(54vw, 16rem)'); // a little bigger when the phone has room
              shrinkPic(160);
              ctx.fitSteps(root, ['gw-c1', 'gw-c2', 'gw-c3', 'gw-c4', 'gw-c5']);
              shrinkPic(100);
              return;
            }
          }
          ctx.fitSteps(root, ['gw-c1', 'gw-c2', 'gw-c3', 'gw-c4', 'gw-c5']);
        }
        function shrinkPic(min) {
          // a smaller photo also gives the description beside it more width (fewer lines), so measure again
          for (var k = 0; k < 4; k++) {
            var over = document.documentElement.scrollHeight - window.innerHeight;
            var now = pic.getBoundingClientRect().height;
            if (over <= 0 || now <= min) return;
            pic.style.setProperty('--pic', Math.round(Math.max(min, now - Math.max(over, 12))) + 'px');
          }
        }
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!done) fit(); });

        function updateCount() {
          count.innerHTML = '';
          count.appendChild(document.createTextNode('טעויות: '));
          count.appendChild(el('b', null, String(wrong)));
          count.appendChild(document.createTextNode(wrong <= sp.allowed ? ' (אפשר עד ' + sp.allowed + ')' : ' (ממשיכים בכל זאת)'));
        }

        function reveal(l, cls) {
          letters.forEach(function (ch, i) {
            if (base(ch) === l) { slots[i].textContent = ch; slots[i].classList.add(cls); }
          });
        }

        /* The first clue is the photo when the word has one and this level does not show it; after that a clue at
           random among the kinds still left: a letter (never the last ones: the player finishes the word) or the
           description. A clue is not a mistake. */
        function clueKinds() {
          var missing = need.filter(function (x) { return !got[x]; });
          var maxGiven = Math.max(1, Math.ceil(need.length / 3));
          var kinds = [];
          if (missing.length >= 2 && Object.keys(given).length < maxGiven) kinds.push('letter');
          if (!clueDesc) kinds.push('desc');
          if (item.photo && !pic) kinds.push('pic');
          return kinds;
        }
        function clue() {
          if (done) return;
          var kinds = clueKinds();
          if (!kinds.length) return;
          // the photo first, when the word has one and it is not shown yet; then the other kinds at random
          var k = kinds.indexOf('pic') >= 0 ? 'pic' : ctx.pick(kinds);
          root.__gwClues++;
          if (k === 'letter') {
            var missing = need.filter(function (x) { return !got[x]; });
            var l = ctx.pick(missing);
            got[l] = 1; given[l] = 1;
            keys[l].disabled = true; keys[l].classList.add('is-good');
            reveal(l, 'is-given');
            ctx.setStatus('רמז: האות ' + l + ' נמצאת במילה');
          } else if (k === 'desc') {
            clueDesc = true;
            clueEl.textContent = item.desc;
            clueEl.hidden = false;
            ctx.setStatus('רמז: קראו את ההסבר על המילה');
          } else {
            cluePic = true;
            addPic(true);
            ctx.setStatus('רמז: הנה תמונה של המילה');
          }
          ctx.sound('good');
          if (!clueKinds().length) noMore();
          setTimeout(fit, 0);
        }

        function noMore() { hintBtn.disabled = true; hintBtn.setAttribute('aria-label', 'אין עוד רמזים'); }

        function guess(l) {
          if (done || got[l]) return;
          got[l] = 1;
          keys[l].disabled = true;
          if (need.indexOf(l) >= 0) {
            keys[l].classList.add('is-good');
            ctx.sound('good');
            reveal(l, 'is-new');
            ctx.setStatus('יפה! האות ' + l + ' במילה');
            if (need.every(function (x) { return got[x]; })) end(wrong <= sp.allowed, false);
            else if (!clueKinds().length) noMore();
          } else {
            keys[l].classList.add('is-bad');
            ctx.sound('bad');
            wrong++;
            updateCount();
            ctx.setStatus('האות ' + l + ' לא נמצאת במילה');
            if (wrong >= sp.allowed + 4) end(false, true);
          }
        }

        function end(ok, showAll) {
          if (done) return;
          done = true;
          if (showAll) letters.forEach(function (ch, i) { if (ch !== ' ' && !slots[i].textContent) { slots[i].textContent = ch; slots[i].classList.add('is-shown'); } });
          Object.keys(keys).forEach(function (k) { keys[k].disabled = true; });
          if (ok) good++;
          // the word, its picture (when there is one) and what it means, so the round ends with something to keep
          if (item.photo && !pic) addPic(false);
          clueEl.textContent = item.desc; clueEl.hidden = false;
          ctx.setStatus(ok ? 'נכון! המילה היא: ' + word : showAll ? 'המילה היא: ' + word : 'כל הכבוד, גיליתם את המילה: ' + word);
          kbd.remove();
          acts.innerHTML = '';
          setTimeout(fit, 0);
          ctx.feedback(ok || (showAll ? false : 'fixed'), ok ? undefined : showAll ? 'המילה: ' + word : 'כל הכבוד, גיליתם! 👏').then(function () { // found after many wrong letters: a success all the same (user)
            if (!showAll) { ctx.wait(ctx.SOLVED_MS).then(next); return; } // a found word moves on by itself
            var go = ctx.next(round >= ROUNDS ? 'לסיכום' : 'למילה הבאה', acts);
            fit();
            go.then(next);
          });
        }
      }

      next();
    }
  });
})();
