/* מילה מבולגנת — rebuild a Hebrew word from its shuffled letters. */
(function () {
  'use strict';

  var ROUNDS = 6;

  /* Word bank by category. The label is shown as "רמז: <label>".
     Words were chosen so their letters do not spell another common word
     (e.g. no בצל/צלב, רופא/אפור, חום/מוח). */
  var BANK = [
    { label: 'פרי', words: 'תות אגס תפוח בננה מלון שזיף תאנה תפוז אננס מנגו משמש רימון אבטיח אפרסק לימון ענבים קיווי דובדבן אבוקדו אשכולית קלמנטינה אוכמניות' },
    { label: 'ירק', words: 'שום חסה סלק גזר פלפל חציל צנון תירס דלעת בטטה קישוא אפונה מלפפון כרובית שעועית עגבנייה ברוקולי פטרוזיליה' },
    { label: 'בעל חיים', words: 'פיל סוס דוב כלב נמר זאב קוף נחש כבש צבי חתול אריה ארנב זברה סנאי תנין קרנף עכבר אייל צפרדע תמנון עכביש גורילה קנגורו דולפין לוויתן חילזון שימפנזה היפופוטם' },
    { label: 'ציפור', words: 'נשר יונה תוכי דרור טווס ברווז ינשוף חסידה תרנגול סנונית פלמינגו תרנגולת פינגווין' },
    { label: 'חלק בגוף', words: 'עין בטן אוזן גרון מרפק אצבע לשון סנטר עפעף צוואר קרסול ריסים אגודל ריאות שפתיים ציפורן' },
    { label: 'בגד', words: 'שמלה מעיל כובע צעיף סנדל חולצה חצאית עניבה סוודר חליפה כפפות חגורה מטפחת גופייה נעליים מגפיים מכנסיים' },
    { label: 'רהיט', words: 'ספה מדף כיסא מיטה שידה שולחן כורסה ספרייה' },
    { label: 'בבית', words: 'דלת מראה שטיח כרית מקרר מזגן חלון מפתח שעון מנורה וילון שמיכה מקלחת מרפסת אמבטיה מדרגות טלוויזיה' },
    { label: 'כלי מטבח', words: 'סיר מזלג כפית צלחת מחבת מצקת מסננת מערוך קולפן בקבוק מטרפה קומקום מיקרוגל פומפייה' },
    { label: 'מקצוע', words: 'נגר צלם גנן רופא מורה שוטר טייס רוקח כבאי אופה צייר שחקן מלצר דייג חקלאי שרברב מתכנת מהנדס טכנאי חשמלאי ספרנית וטרינר עיתונאי פסיכולוג' },
    { label: 'כלי תחבורה', words: 'רכבת מטוס מסוק רכבל משאית מונית ספינה צוללת מכונית אופנוע טרקטור מעבורת אוטובוס אופניים קורקינט אמבולנס' },
    { label: 'בטבע', words: 'נהר פרח שמש ירח יער אגם חוף עמק מפל סלע ענן רעם קשת כוכב מדבר מערה גבעה ערפל סופה יבשת שקיעה זריחה קרחון אוקיינוס' },
    { label: 'צבע', words: 'זהב כסף כחול ירוק צהוב סגול כתום ורוד שחור תכלת בורדו טורקיז' },
    { label: 'ספורט', words: 'סקי טניס ריצה יוגה שחמט גולף שחייה אגרוף חתירה רכיבה כדורגל כדורסל כדורעף כדוריד התעמלות טריאתלון' },
    { label: 'כלי נגינה', words: 'תוף חליל עוגב גיטרה פסנתר כינור חצוצרה מפוחית קלרינט סקסופון טרומבון אקורדיון מצילתיים' },
    { label: 'רגש', words: 'כעס פחד שמחה אהבה קנאה בושה הקלה תקווה געגוע הפתעה גאווה אכזבה ייאוש שלווה סקרנות בדידות סבלנות התרגשות' },
    { label: 'משפחה', words: 'אמא אבא סבא דוד נכד כלה חתן בעל סבתא אחות דודה נכדה חותן הורים אחיין נכדים משפחה תאומים' },
    { label: 'מאכל', words: 'מרק סלט דבש פיצה ביצה פסטה עוגה ריבה חומוס פלאפל גבינה גלידה שניצל בורקס חביתה לביבה קציצה טחינה שקשוקה מלאווח פתיתים עוגייה שוקולד סופגנייה' },
    { label: 'עיר בישראל', words: 'צפת עכו חיפה אילת נצרת חדרה נתניה טבריה אשדוד רעננה עפולה הרצליה רחובות דימונה אשקלון ירושלים' },
    { label: 'ארץ', words: 'סין צרפת ספרד יוון הודו קנדה מצרים ברזיל רוסיה הולנד איטליה גרמניה טורקיה אנגליה שווייץ מקסיקו פורטוגל ארגנטינה אוסטרליה' },
    { label: 'חג', words: 'פסח פורים חנוכה סוכות שבועות' },
    { label: 'כלי עבודה', words: 'צבת פטיש מברג מסור מעדר סולם מקדחה מגרפה מלטשת מספריים' },
    { label: 'ציוד לבית הספר', words: 'מחדד סרגל קלמר מחשב מחברת ילקוט עיפרון מחשבון' }
  ];

  /* a short description of every word: the first "רמז" (like "נחשו את המילה") */
  var DESC = {};
  [
    'תות|פרי אדום וקטן עם גרעינים קטנים מבחוץ', 'אגס|פרי ירקרק, רחב למטה וצר למעלה', 'תפוח|פרי עגול, אדום או ירוק, שנוגסים בו',
    'בננה|פרי ארוך וצהוב שמקלפים לפני שאוכלים', 'מלון|פרי עגול וגדול עם בשר כתום ומתוק', 'שזיף|פרי קטן וסגול עם גלעין; מייבשים אותו לפרונים',
    'תאנה|פרי רך ומתוק, אחד משבעת המינים', 'תפוז|פרי כתום שסוחטים ממנו מיץ', 'אננס|פרי צהוב עם קליפה קשה וכתר של עלים',
    'מנגו|פרי טרופי כתום ומתוק עם גלעין שטוח', 'משמש|פרי כתום וקטן של תחילת הקיץ', 'רימון|פרי מלא גרגרים אדומים, אוכלים אותו בראש השנה',
    'אבטיח|פרי ענק של הקיץ, ירוק מבחוץ ואדום מבפנים', 'אפרסק|פרי קיץ רך ועסיסי עם קליפה קטיפתית', 'לימון|פרי צהוב וחמוץ מאוד',
    'ענבים|פירות קטנים באשכול; עושים מהם יין', 'קיווי|פרי חום ושעיר מבחוץ, ירוק מבפנים', 'דובדבן|פרי אדום קטן על גבעול ארוך',
    'אבוקדו|פרי ירוק שמורחים על לחם, עם גלעין גדול', 'אשכולית|פרי הדר גדול ומריר, אוכלים אותו בחצאים עם כפית', 'קלמנטינה|פרי הדר קטן שקל מאוד לקלף',
    'אוכמניות|פירות יער קטנים בצבע כחול-סגול', 'שום|ראש לבן עם שיניים וריח חזק', 'חסה|עלים ירוקים ורכים לסלט',
    'סלק|ירק שורש סגול-אדום שצובע את הידיים', 'גזר|ירק כתום וארוך שגדל באדמה; ארנבים אוהבים אותו', 'פלפל|ירק חלול, אדום, צהוב או ירוק',
    'חציל|ירק סגול כהה; עושים ממנו סלט על האש', 'צנון|ירק שורש קטן, אדום מבחוץ ולבן וחריף מבפנים', 'תירס|קלח צהוב מלא גרגרים, אוכלים אותו מבושל',
    'דלעת|ירק כתום וגדול מאוד; עושים ממנו מרק', 'בטטה|ירק שורש כתום ומתוק, טוב אפוי בתנור', 'קישוא|ירק ירוק בהיר; ממלאים אותו באורז',
    'אפונה|כדורים ירוקים קטנים בתוך תרמיל', 'מלפפון|ירק ירוק וארוך שחותכים לסלט', 'כרובית|ראש לבן של פרחים צפופים, טעימה מטוגנת',
    'שעועית|תרמילים ירוקים וארוכים, או גרגרים לבנים לחמין', 'עגבנייה|ירק אדום ועסיסי, הבסיס של הסלט', 'ברוקולי|ירק ירוק שנראה כמו עץ קטן',
    'פטרוזיליה|עלים ירוקים וריחניים שמפזרים על האוכל ושמים בטבולה', 'פיל|בעל החיים הגדול ביבשה, עם חדק ארוך', 'סוס|בעל חיים גדול ומהיר שרוכבים עליו',
    'דוב|גדול ושעיר, אוהב דבש וישן כל החורף', 'כלב|החבר הכי טוב של האדם, נובח ומכשכש בזנב', 'נמר|חתול גדול ופראי עם כתמים',
    'זאב|חי בלהקה ומיילל אל הירח', 'קוף|מטפס על עצים, אוהב בננות ומחקה אותנו', 'נחש|זוחל ארוך בלי רגליים',
    'כבש|הזכר בעדר, עם צמר ולפעמים קרניים מסולסלות', 'צבי|בעל חיים זריז ויפה עם קרניים, סמל ארץ ישראל', 'חתול|חיית בית שמגרגרת ורודפת אחרי עכברים',
    'אריה|מלך החיות, עם רעמה', 'ארנב|קופץ, יש לו אוזניים ארוכות והוא אוהב גזר', 'זברה|דומה לסוס, עם פסים שחורים ולבנים',
    'סנאי|מכרסם קטן עם זנב עבות שאוסף אגוזים', 'תנין|זוחל ענק עם שיניים חדות, חי בנהר', 'קרנף|בעל חיים ענק עם עור עבה וקרן על האף',
    'עכבר|מכרסם קטן שחתולים רודפים אחריו', 'אייל|בעל חיים מהיר עם קרניים מסתעפות, חי ביער', 'צפרדע|קופצת ליד המים ואומרת "קווה קווה"',
    'תמנון|חי בים ויש לו שמונה זרועות', 'עכביש|טווה קורים ויש לו שמונה רגליים', 'גורילה|הקוף הגדול והחזק ביותר, חי ביערות אפריקה',
    'קנגורו|קופץ באוסטרליה ונושא את הגור בכיס', 'דולפין|חי בים, חכם ושמח, קופץ מעל הגלים', 'לוויתן|היונק הגדול ביותר, חי בים ומתיז מים',
    'חילזון|זוחל לאט מאוד ונושא את הבית על הגב', 'שימפנזה|קוף חכם מאוד, הקרוב ביותר לאדם',
    'היפופוטם|בעל חיים כבד מאוד שמבלה את היום בתוך נהר באפריקה', 'נשר|ציפור טרף גדולה שדואה גבוה מעל ההרים', 'יונה|ציפור אפורה, סמל השלום',
    'תוכי|ציפור צבעונית שיודעת לחקות דיבור', 'דרור|ציפור קטנה וחומה שמקפצת בכל חצר', 'טווס|ציפור שפורשת זנב ענק וצבעוני כמו מניפה',
    'ברווז|עוף מים עם מקור שטוח שאומר "גע גע"', 'ינשוף|עוף של הלילה עם עיניים גדולות ועגולות', 'חסידה|ציפור לבנה עם רגליים ומקור ארוכים שנודדת',
    'תרנגול|קורא "קוקוריקו" בבוקר', 'סנונית|ציפור עם זנב מפוצל שמגיעה באביב', 'פלמינגו|ציפור ורודה שעומדת על רגל אחת', 'תרנגולת|מטילה ביצים בלול',
    'פינגווין|ציפור שלא עפה וחיה בקור, כאילו לבושה בחליפה', 'עין|רואים בה', 'בטן|האוכל מגיע אליה', 'אוזן|שומעים בה',
    'גרון|כואב לנו כשמצטננים, ומשם יוצא הקול', 'מרפק|מתכופף באמצע היד', 'אצבע|יש חמש בכל יד', 'לשון|טועמים בה', 'סנטר|בתחתית הפנים',
    'עפעף|מכסה את העין כשעוצמים אותה', 'צוואר|מחבר את הראש לגוף', 'קרסול|מחבר את כף הרגל לרגל', 'ריסים|שערות קטנות בקצה העפעף',
    'אגודל|האצבע העבה והקצרה ביד', 'ריאות|שתיים בחזה, נושמים בעזרתן', 'שפתיים|מנשקים בהן', 'ציפורן|קשה, בקצה האצבע, וגוזרים אותה',
    'שמלה|בגד של אישה, חולצה וחצאית ביחד', 'מעיל|בגד חם לחורף שלובשים מעל הכול', 'כובע|שמים על הראש נגד השמש', 'צעיף|כורכים אותו סביב הצוואר בקור',
    'סנדל|נעל פתוחה עם רצועות, לקיץ', 'חולצה|לובשים אותה על הגוף; יש לה שרוולים', 'חצאית|בגד של אישה מהמותניים ומטה',
    'עניבה|קושרים אותה סביב הצוואר עם חליפה', 'סוודר|בגד צמר חם עם שרוולים', 'חליפה|מקטורן ומכנסיים מאותו בד, לובשים לאירוע חגיגי',
    'כפפות|שמים אותן על הידיים בחורף', 'חגורה|מחזיקה את המכנסיים במותניים', 'מטפחת|בד קטן לראש או לאף',
    'גופייה|חולצה בלי שרוולים שלובשים מתחת לחולצה', 'נעליים|נועלים אותן על הרגליים לפני שיוצאים מהבית', 'מגפיים|נעליים גבוהות לגשם ולבוץ',
    'מכנסיים|בגד עם שתי רגליים', 'ספה|מושב רך וארוך בסלון לכמה אנשים', 'מדף|לוח על הקיר שמניחים עליו ספרים וחפצים', 'כיסא|יושבים עליו ליד השולחן',
    'מיטה|ישנים עליה בלילה', 'שידה|רהיט נמוך עם מגירות לבגדים', 'שולחן|אוכלים עליו; יש לו ארבע רגליים', 'כורסה|כיסא רך ונוח עם משענות לידיים',
    'ספרייה|ארון עם מדפים מלאים ספרים', 'דלת|נכנסים דרכה לבית; פותחים וסוגרים אותה', 'מראה|רואים בה את עצמנו', 'שטיח|פרוש על הרצפה, רך מתחת לרגליים',
    'כרית|שמים מתחת לראש בשינה', 'מקרר|שומר על האוכל קר', 'מזגן|מקרר את הבית בקיץ ומחמם בחורף', 'חלון|מסתכלים דרכו החוצה ונכנס ממנו אור',
    'מפתח|פותחים בו את הדלת הנעולה', 'שעון|מראה מה השעה, עם מחוגים', 'מנורה|מדליקים אותה כשחשוך', 'וילון|תולים אותו על החלון',
    'שמיכה|מתכסים בה במיטה כשקר', 'מקלחת|עומדים מתחת למים זורמים וחופפים את השיער', 'מרפסת|יוצאים אליה מהבית כדי לשבת באוויר הפתוח',
    'אמבטיה|ממלאים אותה במים חמים ושוכבים בה', 'מדרגות|עולים בהן לקומה העליונה', 'טלוויזיה|מסך בסלון שרואים בו חדשות וסרטים',
    'סיר|מבשלים בו מרק על הכיריים', 'מזלג|אוכלים בו; יש לו שיניים', 'כפית|כף קטנה לבחישת תה וקפה', 'צלחת|שמים עליה את האוכל', 'מחבת|מטגנים בה חביתה',
    'מצקת|כף גדולה ועמוקה שמוזגים בה מרק', 'מסננת|כלי עם חורים, מסננים בו פסטה מהמים', 'מערוך|גליל עץ לרידוד בצק',
    'קולפן|כלי קטן שמסירים בו קליפה מתפוחי אדמה', 'בקבוק|שותים ממנו מים; יש לו פקק', 'מטרפה|כלי מחוטי מתכת לטריפת ביצים ושמנת',
    'קומקום|מרתיחים בו מים לתה', 'מיקרוגל|מכשיר שמחמם אוכל בתוך דקה', 'פומפייה|מגררת שמגררים בה גזר וגבינה', 'נגר|בונה רהיטים מעץ',
    'צלם|עובד עם מצלמה בחתונות ובאירועים', 'גנן|מטפל בצמחים ובדשא בגינה', 'רופא|מטפל בחולים ובודק אותם', 'מורה|מלמד תלמידים בכיתה',
    'שוטר|שומר על החוק ועל הסדר', 'טייס|מטיס מטוסים', 'רוקח|נותן לנו את התרופות בבית המרקחת', 'כבאי|מכבה שריפות', 'אופה|מכין לחם ועוגות במאפייה',
    'צייר|יוצר תמונות בצבעים ובמכחול', 'שחקן|משחק בתיאטרון ובסרטים', 'מלצר|מביא את האוכל לשולחן במסעדה', 'דייג|יוצא לים בסירה ותופס דגים',
    'חקלאי|מגדל ירקות ופירות בשדה', 'שרברב|מתקן ברזים וצינורות שדולפים', 'מתכנת|כותב תוכנות למחשב', 'מהנדס|מתכנן גשרים, בניינים ומכונות',
    'טכנאי|בא הביתה לתקן מכשיר שהתקלקל', 'חשמלאי|מתקן חוטים ושקעים', 'ספרנית|עובדת בספרייה ועוזרת למצוא ספר', 'וטרינר|רופא של בעלי חיים',
    'עיתונאי|כותב ידיעות וכתבות בעיתון', 'פסיכולוג|מקשיב לבעיות ועוזר להרגיש טוב יותר בעזרת שיחה', 'רכבת|נוסעת על פסים עם הרבה קרונות',
    'מטוס|טס בשמיים ולוקח אותנו לחו"ל', 'מסוק|טס בעזרת להבים שמסתובבים מעליו', 'רכבל|קרונית תלויה על כבל שעולה להר', 'משאית|רכב גדול שמוביל סחורה',
    'מונית|משלמים לנהג שייקח אותנו לאן שרוצים', 'ספינה|שטה בים, גדולה מאוד', 'צוללת|שטה מתחת למים', 'מכונית|נוסעים בה בכביש; יש לה ארבעה גלגלים',
    'אופנוע|רכב על שני גלגלים עם מנוע רועש', 'טרקטור|רכב חזק שעובד בשדה', 'מעבורת|ספינה שמעבירה אנשים ומכוניות מחוף לחוף',
    'אוטובוס|רכב גדול עם הרבה נוסעים ותחנות', 'אופניים|רוכבים עליהם ודוושים ברגליים', 'קורקינט|עומדים עליו ודוחפים ברגל',
    'אמבולנס|ממהר עם סירנה לבית החולים', 'נהר|מים שזורמים כל הזמן אל הים, כמו הירדן', 'פרח|צבעוני וריחני, נותנים זר כזה ליום הולדת',
    'שמש|מאירה ומחממת ביום', 'ירח|מאיר בלילה, לפעמים עגול ולפעמים חצי', 'יער|הרבה מאוד עצים ביחד', 'אגם|הרבה מים מתוקים מוקפים ביבשה, כמו הכנרת',
    'חוף|חול ליד הים, משתזפים בו', 'עמק|שטח נמוך בין הרים', 'מפל|מים שנופלים מגובה', 'סלע|אבן גדולה וקשה', 'ענן|לבן או אפור בשמיים; ממנו יורד גשם',
    'רעם|רעש חזק בשמיים אחרי ברק', 'קשת|צבעונית בשמיים אחרי גשם', 'כוכב|נוצץ בשמיים בלילה', 'מדבר|מקום חם ויבש עם הרבה חול',
    'מערה|חלל גדול בתוך הר או סלע', 'גבעה|הר קטן ונמוך', 'ערפל|ענן נמוך שמסתיר את הדרך בבוקר', 'סופה|רוח חזקה מאוד עם גשם',
    'יבשת|אחת משבע הגדולות: אסיה, אפריקה, אירופה ועוד', 'שקיעה|השמש יורדת באופק בערב', 'זריחה|השמש עולה בבוקר', 'קרחון|הר של קרח שצף בים הקר',
    'אוקיינוס|ים ענק בין יבשות', 'זהב|מתכת יקרה וצהובה', 'כסף|מתכת לבנה ונוצצת, וגם משלמים בו', 'כחול|הצבע של השמיים והים',
    'ירוק|הצבע של הדשא והעלים', 'צהוב|הצבע של הלימון והשמש', 'סגול|הצבע של החציל', 'כתום|הצבע של התפוז והגזר', 'ורוד|הצבע של הפלמינגו',
    'שחור|הצבע של הלילה והפחם', 'תכלת|כחול בהיר, כמו בדגל ישראל', 'בורדו|אדום כהה, כמו יין', 'טורקיז|כחול-ירקרק, כמו ים טרופי',
    'סקי|גולשים על שלג במדרון, עם מקלות', 'טניס|חובטים בכדור צהוב מעל רשת', 'ריצה|ספורט של רגליים מהירות', 'יוגה|מתיחות ונשימות לגוף ולנפש',
    'שחמט|משחק עם מלך, מלכה ופרשים', 'גולף|מכניסים כדור קטן לגומה בעזרת מקל', 'שחייה|עושים אותה בבריכה או בים', 'אגרוף|ספורט עם כפפות, בזירה',
    'חתירה|משיטים סירה במשוטים', 'רכיבה|על סוס או על אופניים', 'כדורגל|בועטים בכדור לשער', 'כדורסל|זורקים כדור לתוך סל',
    'כדורעף|מעבירים כדור בידיים מעל רשת גבוהה', 'כדוריד|זורקים כדור ביד אל השער', 'התעמלות|תרגילים לחיזוק הגוף, גם על מכשירים',
    'טריאתלון|תחרות של שחייה, אופניים וריצה, אחת אחרי השנייה', 'תוף|מכים בו במקלות: בום, בום', 'חליל|כלי נשיפה דק עם חורים',
    'עוגב|כלי ענק עם צינורות, שומעים אותו בכנסייה', 'גיטרה|כלי עם שישה מיתרים שפורטים עליו', 'פסנתר|כלי עם קלידים שחורים ולבנים',
    'כינור|מנגנים בו בקשת, והוא מונח על הכתף', 'חצוצרה|כלי נשיפה מנחושת נוצצת', 'מפוחית|כלי קטן עם חורים שנושפים בו ליד הפה',
    'קלרינט|כלי נשיפה שחור וארוך, שומעים אותו הרבה בכליזמרים', 'סקסופון|כלי נשיפה מעוקל ונוצץ, שומעים אותו הרבה בג׳אז',
    'טרומבון|כלי נשיפה ממתכת עם מוט שמזיזים קדימה ואחורה', 'אקורדיון|כלי שמותחים ולוחצים, עם קלידים בצד', 'מצילתיים|שתי צלחות מתכת שמכים זו בזו',
    'כעס|מרגישים אותו כשמשהו מרגיז אותנו', 'פחד|מרגישים אותו מול סכנה או בחושך', 'שמחה|מרגישים אותה ביום הולדת ובחתונה',
    'אהבה|מה שמרגישים כלפי בן הזוג והילדים', 'קנאה|רוצים את מה שיש למישהו אחר', 'בושה|הלחיים מאדימות אחרי טעות מביכה',
    'הקלה|מרגישים אותה כשדבר מדאיג נגמר בטוב', 'תקווה|מאמינים שיהיה טוב יותר', 'געגוע|מרגישים אותו כלפי מי שרחוק מאיתנו',
    'הפתעה|מה שמרגישים כשקורה משהו שלא ציפינו לו', 'גאווה|מרגישים אותה כשהנכד מצליח', 'אכזבה|מה שמרגישים כשמשהו לא יצא כמו שקיווינו',
    'ייאוש|מרגישים שאין יותר סיכוי', 'שלווה|רוגע ושקט בלב', 'סקרנות|רוצים לדעת ולגלות דברים חדשים', 'בדידות|מרגישים אותה כשאין איש לידנו',
    'סבלנות|היכולת לחכות בלי לכעוס', 'התרגשות|הלב דופק לפני אירוע חשוב', 'אמא|ילדה אותנו וגידלה אותנו', 'אבא|ההורה הגבר',
    'סבא|האבא של אבא או של אמא', 'דוד|האח של אבא או של אמא', 'נכד|הבן של הבן או של הבת', 'כלה|האישה ביום החתונה, בשמלה לבנה', 'חתן|הגבר ביום החתונה',
    'בעל|הגבר שהאישה נשואה לו', 'סבתא|האמא של אמא או של אבא', 'אחות|בת של אותם הורים', 'דודה|האחות של אבא או של אמא', 'נכדה|הבת של הבן או של הבת',
    'חותן|האבא של האישה', 'הורים|אבא ואמא יחד', 'אחיין|הבן של האח או של האחות', 'נכדים|הילדים של הילדים',
    'משפחה|הורים, ילדים, סבים ונכדים, כולם יחד', 'תאומים|שני אחים שנולדו באותו יום', 'מרק|אוכל חם ונוזלי בקערה, טוב לחורף',
    'סלט|ירקות חתוכים עם שמן ולימון', 'דבש|מתוק וזהוב, הדבורים עושות אותו', 'פיצה|מאפה עגול עם רוטב עגבניות וגבינה, חותכים למשולשים',
    'ביצה|התרנגולת מטילה אותה; עושים ממנה חביתה', 'פסטה|אוכל איטלקי: ספגטי, מקרונים', 'עוגה|מאפה מתוק ליום הולדת, עם נרות',
    'ריבה|פירות מבושלים בסוכר, מורחים על לחם', 'חומוס|ממרח מגרגרים, אוכלים אותו עם פיתה', 'פלאפל|כדורים מטוגנים בתוך פיתה',
    'גבינה|עשויה מחלב: לבנה, צהובה או מלוחה', 'גלידה|קינוח קר ומתוק בגביע, של הקיץ', 'שניצל|חזה עוף בפירורי לחם, מטוגן',
    'בורקס|מאפה בצק עלים ממולא בגבינה או בתפוחי אדמה', 'חביתה|ביצה טרופה שמטגנים במחבת', 'לביבה|מטגנים אותה בשמן ואוכלים בחנוכה',
    'קציצה|כדור בשר טחון ברוטב', 'טחינה|ממרח משומשום, שמים בפיתה עם פלאפל', 'שקשוקה|ביצים ברוטב עגבניות במחבת',
    'מלאווח|בצק עלים מטוגן, אוכלים עם עגבנייה מגוררת וביצה', 'פתיתים|כדורים קטנים של בצק שמבשלים כמו אורז',
    'עוגייה|מאפה קטן ופריך, טובלים אותו בחלב', 'שוקולד|ממתק חום ומתוק עשוי מקקאו', 'סופגנייה|מאפה מטוגן עם ריבה בפנים, של חנוכה',
    'צפת|עיר המקובלים והאמנים בגליל', 'עכו|עיר עתיקה עם חומה על הים בצפון', 'חיפה|עיר על הכרמל עם נמל והגנים הבהאיים',
    'אילת|העיר הדרומית, על ים סוף', 'נצרת|עיר גדולה בגליל, עם כנסיית הבשורה', 'חדרה|עיר בשרון עם תחנת כוח גדולה ליד החוף',
    'נתניה|עיר חוף בין תל אביב לחדרה', 'טבריה|עיר על חוף הכנרת', 'אשדוד|עיר נמל גדולה בדרום', 'רעננה|עיר ירוקה בשרון, ליד כפר סבא',
    'עפולה|עיר בעמק יזרעאל', 'הרצליה|עיר על שם חוזה המדינה', 'רחובות|עיר מכון ויצמן', 'דימונה|עיר בנגב', 'אשקלון|עיר חוף בדרום עם גן לאומי עתיק',
    'ירושלים|בירת ישראל, עם הכותל המערבי', 'סין|הארץ עם הכי הרבה אנשים, ושם החומה הגדולה', 'צרפת|ארץ פריז ומגדל אייפל',
    'ספרד|ארץ מדריד, ברצלונה וריקוד הפלמנקו', 'יוון|ארץ אתונה והאיים עם הבתים הלבנים', 'הודו|ארץ ענקית באסיה, שם נמצא הטאג׳ מהאל',
    'קנדה|הארץ הגדולה שמצפון לארצות הברית', 'מצרים|ארץ הפירמידות והנילוס', 'ברזיל|הארץ הגדולה בדרום אמריקה, של הכדורגל והקרנבל',
    'רוסיה|הארץ הגדולה בעולם, בירתה מוסקבה', 'הולנד|ארץ הצבעונים, טחנות הרוח ואמסטרדם', 'איטליה|ארץ הפיצה, הפסטה ורומא',
    'גרמניה|ארץ ברלין, שבה נוסעים מהר בכבישים', 'טורקיה|ארץ איסטנבול, שכנה שלנו מצפון', 'אנגליה|ארץ לונדון והמלך, שותים בה תה בחמש',
    'שווייץ|ארץ ההרים, השוקולד והשעונים', 'מקסיקו|הארץ שמדרום לארצות הברית, עם הסומבררו', 'פורטוגל|ארץ ליסבון, בקצה המערבי של אירופה',
    'ארגנטינה|ארץ הטנגו ובואנוס איירס', 'אוסטרליה|הארץ הרחוקה של הקנגורו והקואלה', 'פסח|חג המצות והיציאה ממצרים', 'פורים|חג התחפושות ומשלוחי המנות',
    'חנוכה|חג האורות והסופגניות', 'סוכות|חג שיושבים בו בסוכה', 'שבועות|חג מתן תורה ומאכלי החלב', 'צבת|תופסים ומכופפים בה חוטי ברזל',
    'פטיש|דופקים בו מסמרים', 'מברג|מסובבים בו ברגים', 'מסור|חותכים בו עצים וקרשים', 'מעדר|כלי לחפירה ולעידור האדמה בגינה',
    'סולם|עולים עליו כדי להגיע גבוה', 'מקדחה|עושים בה חורים בקיר', 'מגרפה|אוספים בה עלים בגינה', 'מלטשת|מכשיר שמחליק עץ בעזרת נייר זכוכית',
    'מספריים|גוזרים בהם נייר ובד', 'מחדד|כלי קטן עם להב, מסובבים בו עיפרון שהתקהה', 'סרגל|מותחים בו קווים ישרים', 'קלמר|קופסה לעפרונות ולעטים',
    'מחשב|מכשיר עם מסך ומקלדת, גולשים בו באינטרנט', 'מחברת|כותבים בה בכיתה, יש בה דפים עם שורות', 'ילקוט|תיק על הגב שנושאים בו ספרים לבית הספר',
    'עיפרון|כותבים בו, ואפשר למחוק', 'מחשבון|מכשיר קטן לחישובים'
  ].forEach(function (l) { var p = l.split('|'); DESC[p[0]] = p[1]; });

  var TO_REG = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var TO_FIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
  var DECOYS = 'אבגדהזחטילמנסעפקרשת'.split('');

  function normLetters(w) { return w.split('').map(function (c) { return TO_REG[c] || c; }); }
  function normWord(w) { return normLetters(w).join(''); }
  /* Builds the displayed word from regular letters, with a final form at the end. */
  function withFinal(letters) {
    var a = letters.slice();
    var last = a.length - 1;
    if (last >= 0 && TO_FIN[a[last]]) a[last] = TO_FIN[a[last]];
    return a.join('');
  }

  var WORDS = [];
  var NORM_SET = {};
  BANK.forEach(function (c) {
    c.words.split(' ').forEach(function (w) {
      if (!w) return;
      var n = normLetters(w);
      WORDS.push({ w: w, n: n, len: n.length, label: c.label });
      NORM_SET[n.join('')] = w;
    });
  });

  /* Word length range by level (index = level - 1). */
  var LEN = [[3, 3], [3, 3], [3, 4], [4, 4], [4, 4], [4, 5], [5, 5], [5, 5], [5, 6], [5, 6],
             [6, 6], [6, 6], [6, 7], [6, 7], [7, 7], [7, 7], [7, 8], [7, 8], [8, 9], [8, 9],
             [7, 8], [7, 9], [6, 8], [7, 8], [7, 9], [6, 8], [7, 8], [7, 9], [7, 9], [8, 9],
             // 31–50: long words with extra letters that look like the word's own letters
             [7, 8], [7, 9], [7, 9], [8, 9], [8, 9], [7, 8], [7, 8], [7, 9], [7, 9], [8, 9],
             [8, 9], [8, 9], [8, 9], [8, 9], [8, 9], [7, 8], [7, 9], [8, 9], [8, 9], [8, 9]];
  // Extra letter tiles that do not belong to the word.
  var DECOY_N = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3,
                 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4];
  // From this level the extra letters look like letters of the word (ה/ח, ב/כ, ד/ר…), so they are harder to rule out.
  var ALIKE_FROM = 31;
  var ALIKE = { 'ה': 'חק', 'ח': 'הת', 'ב': 'כפ', 'כ': 'בנ', 'ד': 'ר', 'ר': 'ד', 'ו': 'זי', 'ז': 'ו', 'ס': 'טם', 'ט': 'ס',
    'ע': 'צש', 'צ': 'ע', 'נ': 'גכ', 'ג': 'נ', 'י': 'ו', 'ק': 'ה', 'ש': 'ע', 'ת': 'ח', 'מ': 'ט', 'ל': 'ד', 'א': 'ע', 'פ': 'כ' };
  // From this level the category hint is hidden (only the number of letters is shown).
  var NO_CATEGORY_FROM = 23;

  /* Shuffle tile order so the word letters never appear in the original order
     and never spell any word from the bank. */
  function scrambleOrder(letters, nDecoy, shuffle, alike) {
    var tiles = letters.slice();
    for (var d = 0; d < nDecoy; d++) {
      var free = DECOYS.filter(function (l) { return tiles.indexOf(l) === -1; });
      if (alike) {
        // a look-alike of one of the word's letters, when there is one not already on the board
        var near = [];
        letters.forEach(function (l) { (ALIKE[l] || '').split('').forEach(function (a) { if (free.indexOf(a) !== -1 && near.indexOf(a) === -1) near.push(a); }); });
        if (near.length) free = near;
      }
      tiles.push(free[Math.floor(Math.random() * free.length)]);
    }
    var target = letters.join('');
    var order = null;
    for (var tries = 0; tries < 200; tries++) {
      var cand = shuffle(tiles.map(function (_, i) { return i; }));
      var seq = cand.filter(function (i) { return i < letters.length; })
        .map(function (i) { return tiles[i]; }).join('');
      if (seq !== target && !NORM_SET[seq]) { order = cand; break; }
    }
    if (!order) { // fallback: reverse, rotated if needed
      order = tiles.map(function (_, i) { return tiles.length - 1 - i; });
    }
    return order.map(function (i) { return tiles[i]; });
  }

  var CSS = [
    '.ws-wrap{width:100%;display:flex;flex-direction:column;align-items:center;gap:.45rem}',
    '.ws-cat{display:inline-block;padding:.3rem 1rem;border-radius:999px;background:var(--language-soft);color:var(--language);font-weight:800;font-size:1.1rem}',
    /* at most 4 slots per line: long words wrap onto more lines instead of shrinking the slots */
    /* one line for the whole word; slot height and letter size shrink with the number of letters */
    '.ws-slots{--n:4;display:grid;grid-template-columns:repeat(var(--n),minmax(0,3.6rem));gap:min(.45rem,calc(8vw / var(--n)));',
    'justify-content:center;width:100%;direction:rtl}',
    '.ws-slot{min-width:0;height:min(3.2rem,calc(110vw / var(--n)));padding:0;border-radius:min(var(--radius-sm),calc(30vw / var(--n)));',
    'border:2px dashed var(--line);background:var(--surface-2);',
    'color:var(--ink);font-family:var(--font-display);font-weight:900;font-size:min(1.9rem,calc(55vw / var(--n)));cursor:pointer;line-height:1}',
    '.ws-slot.is-filled{border-style:solid;border-color:var(--accent);background:var(--accent-soft)}',
    '.ws-slot.is-hint{border-style:solid;border-color:var(--sun);background:var(--sun-soft);cursor:default}',
    '.ws-slot.is-correct{border-style:solid;border-color:var(--good);background:var(--good-soft);color:var(--good)}',
    '.ws-slot.is-wrong{border-style:solid;border-color:var(--bad);background:var(--bad-soft);color:var(--bad)}',
    '.ws-slot:disabled{cursor:default}',
    '.ws-c1 .ws-tile{width:3.2rem;height:3.2rem;}.ws-c1 .ws-wrap{gap:.5rem;}',
    '.ws-c2 .ws-explain{min-height:0;}.ws-c2 .g-actions .btn{min-height:2.5rem;padding-block:.2rem;}',
    '.ws-tiles{display:flex;flex-wrap:wrap;justify-content:center;gap:.45rem;width:100%;max-width:17rem;direction:rtl}',
    '.ws-tile{width:3.6rem;height:3.6rem;padding:0;border-radius:var(--radius-sm);border:2px solid var(--line);background:var(--surface);',
    'box-shadow:var(--shadow);color:var(--ink);font-family:var(--font-display);font-weight:900;font-size:2.1rem;line-height:1;cursor:pointer;',
    'transition:background-color .2s,border-color .2s}',
    '.ws-tile:hover:not(:disabled){border-color:var(--accent);background:var(--accent-soft)}',
    '.ws-tile.is-used{background:transparent;border-style:dashed;box-shadow:none;color:transparent}',
    '.ws-tile:disabled{cursor:default}',
    '.ws-explain{min-height:2.2rem;margin:0;font-size:1.05rem;line-height:1.3;font-weight:600;text-align:center;text-wrap:balance;color:var(--ink);',
    'padding:.2rem .6rem;border-radius:var(--radius-sm);max-width:34rem;width:100%}',
    '.ws-explain.is-good{background:var(--good-soft);color:var(--good)}',
    '.ws-explain.is-bad{background:var(--bad-soft);color:var(--ink)}',
    '.ws-explain.is-info{background:var(--surface-2)}',
    '.ws-clue{margin:0;padding:.35rem .9rem;border-radius:12px;background:var(--sun-soft);font-size:1.15rem;font-weight:700;text-align:center;max-width:30rem;text-wrap:balance;}',
    '.ws-clue::before{content:"💡 ";}',
    '.ws-pic{display:block;max-width:min(70vw,14rem);max-height:min(22vh,9rem);width:auto;height:auto;border-radius:12px;object-fit:contain;box-shadow:var(--shadow);}',
    '.ws-c1 .ws-pic{max-height:min(16vh,6.5rem);}.ws-c2 .ws-pic{max-height:min(12vh,5rem);}',
    '.ws-c3 .ws-tile{width:2.8rem;height:2.8rem;font-size:1.7rem;}.ws-c3 .ws-tiles{max-width:21rem;gap:.3rem;}.ws-c3 .ws-clue{font-size:1rem;padding:.2rem .6rem;}',
    '.ws-c4 .ws-tile{width:2.5rem;height:2.5rem;font-size:1.5rem;}.ws-c4 .ws-cat{padding:.1rem .8rem;font-size:1rem;}.ws-c4 .ws-pic{max-height:3.4rem;}.ws-c4 .ws-wrap{gap:.2rem;}',
    '.ws-c3 .ws-pic{max-height:min(10vh,4.2rem);}.ws-c3 .ws-wrap{gap:.3rem;}.ws-c3 .ws-explain{font-size:.98rem;min-height:0;}.ws-c3 .ws-sol{margin-top:0;}',
    '.ws-sol{background:none;border:0;padding:.2rem .4rem;margin-top:.3rem;font:inherit;font-size:.95rem;font-weight:700;color:var(--ink-soft);text-decoration:underline;cursor:pointer;}'
  ].join('');

  BrainGames.register({
    id: 'word-scramble',
    maxLevel: 100,
    name: 'מילה מבולגנת',
    skill: 'language',
    tagline: 'סדרו את האותיות למילה הנכונה',
    benefit: 'שליפת מילים, איות וגמישות מחשבתית',
    instructions: [
      'האותיות של מילה אחת מעורבבות. למעלה כתוב לאיזה תחום היא שייכת (ברמות הגבוהות כתוב רק כמה אותיות יש).',
      'לחצו על האותיות לפי הסדר כדי לבנות את המילה, מימין לשמאל.',
      '"⌫ מחקו" מוחק את האות האחרונה, לחיצה על אות שהנחתם מחזירה אותה, ו"ניקוי" מתחיל מחדש.',
      'לא המילה? מתקנים ומנסים שוב. נתקעתם? "רמז" נותן קודם הסבר קצר על המילה, אחר כך תמונה, ואז את האות הבאה. אין שעון.'
    ],
    css: CSS,
    tutorial: { level: 1, free: true, steps: [
      { say: 'האותיות של מילה התבלבלו. מסדרים אותן מחדש למילה נכונה, אות אחרי אות.' },
      { say: 'לחצו על האותיות לפי הסדר של המילה. האות המסומנת היא הבאה.', tap: function (b) { return b.__tutNext && b.__tutNext(); },
        wait: function (b) { return !(b.__tutNext && b.__tutNext()); }, why: 'נכון! טיפ: אם נתקעים, "רמז" מגלה את האות הבאה.' }
    ] },
    start: function (root, ctx) {
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level) || 1)));
      var lv = Math.min(50, level);
      var range = LEN[lv - 1];
      var nDecoy = DECOY_N[lv - 1];
      if (level > 50) { range = [8, 9]; nDecoy = level <= 75 ? 5 : 6; } // 51–100: the longest words, more extra letters
      var round = 0;
      var correct = 0;
      var hintRounds = 0;
      var usedWords = {};
      var usedLabels = [];

      function pickWord() {
        var pool = WORDS.filter(function (o) { return o.len >= range[0] && o.len <= range[1] && !usedWords[o.w]; });
        var fresh = pool.filter(function (o) { return usedLabels.indexOf(o.label) === -1; });
        var w = ctx.freshAll('w', fresh.length ? fresh : pool, 1, function (o) { return o.w; })[0]; // not shown before (any session)
        usedWords[w.w] = true;
        usedLabels.push(w.label);
        return w;
      }

      function finish() {
        var note = 'סידרתם ' + correct + ' מילים מתוך ' + ROUNDS + '.';
        if (hintRounds > 0) note += ' ב-' + hintRounds + ' מהן נעזרתם ברמז.';
        else if (correct === ROUNDS) note += ' בלי אף רמז!';
        ctx.finish({ correct: correct, total: ROUNDS, note: note });
      }

      function nextRound() {
        round++;
        if (round > ROUNDS) { finish(); return; }
        ctx.setProgress(round, ROUNDS);
        ctx.setStatus('סדרו את האותיות למילה');

        var word = pickWord();
        var target = word.n;           // regular letter forms
        var n = target.length;
        var tiles = scrambleOrder(target, nDecoy, ctx.shuffle, level >= ALIKE_FROM);
        var tileUsed = tiles.map(function () { return false; });
        var slots = [];                // n entries: null or { ti, locked }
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

        // the whole word on one line: long words get smaller slots (and letters) instead of more lines
        var slotCols = n;
        var slotsEl = ctx.el('div', { class: 'ws-slots', style: { '--n': slotCols }, 'aria-label': 'המילה שבניתם' });
        var tilesEl = ctx.el('div', { class: 'ws-tiles', 'aria-label': 'אותיות' });
        var explain = ctx.el('p', { class: 'ws-explain', 'aria-live': 'polite' });
        var clearBtn = ctx.el('button', { class: 'btn btn-quiet', type: 'button', onclick: onClear }, 'ניקוי');
        // backspace (user: "add a backspace button"): the last letter placed comes back
        var backBtn = ctx.el('button', { class: 'btn btn-secondary', type: 'button', 'aria-label': 'מחקו את האות האחרונה', onclick: onBack }, '⌫ מחקו');
        var hintBtn = ctx.el('button', { class: 'btn btn-secondary', type: 'button', onclick: onHint }, 'רמז');
        // clues come one at a time (as in "נחשו את המילה"): a short description, then the photo, then letters
        var desc = DESC[word.w] || '', photos = {};
        ((window.PhotoBank && window.PhotoBank.items) || []).forEach(function (o) { photos[o.w] = o.src; });
        var photo = photos[word.w] || '', clueDesc = false, cluePic = false;
        var clueEl = ctx.el('p', { class: 'ws-clue', hidden: true });
        var picEl = ctx.el('img', { class: 'ws-pic', alt: 'תמונה של המילה', hidden: true });
        // the answer is the last resort: a small line after two clues or two wrong tries
        var actionsEl = ctx.el('div', { class: 'g-actions' }, [hintBtn, backBtn, clearBtn]);
        var solLink = ctx.el('button', { class: 'ws-sol', type: 'button', onclick: showAnswer }, 'לא מצליחים? הראו לי את המילה');
        ctx.lastResort(solLink, hintBtn);
        var slotBtns = [];
        var tileBtns = [];

        for (var s = 0; s < n; s++) {
          (function (j) {
            var b = ctx.el('button', { class: 'ws-slot', type: 'button', onclick: function () { onSlot(j); } });
            slotBtns.push(b);
            slotsEl.appendChild(b);
          })(s);
        }
        tiles.forEach(function (l, ti) {
          var b = ctx.el('button', { class: 'ws-tile', type: 'button', text: l, onclick: function () { onTile(ti); } });
          tileBtns.push(b);
          tilesEl.appendChild(b);
        });

        // Warm-up level 1: the first letter is already in place.
        if (level === 1) placeLocked(0);

        // One short line: the category and the length. Extra guidance goes to the status line.
        if (nDecoy) ctx.setStatus('סדרו את המילה. ' + (nDecoy === 1 ? 'יש אות אחת מיותרת' : 'יש ' + nDecoy + ' אותיות מיותרות'));
        else if (level === 1) ctx.setStatus('האות הראשונה כבר במקום. השלימו');

        root.innerHTML = '';
        root.appendChild(ctx.el('div', { class: 'ws-wrap' }, [
          ctx.el('span', { class: 'ws-cat', text: level >= NO_CATEGORY_FROM ? n + ' אותיות' : word.label + ' · ' + n + ' אותיות' }),
          clueEl,
          picEl,
          slotsEl,
          tilesEl,
          actionsEl,
          explain,
          solLink
        ]));
        render();
        setTimeout(function () { ctx.fitSteps(root, ['ws-c1', 'ws-c2', 'ws-c3', 'ws-c4']); }, 0); // a short phone screen

        function letterAt(j) { return slots[j] ? tiles[slots[j].ti] : ''; }

        function render() {
          for (var j = 0; j < n; j++) {
            var b = slotBtns[j];
            var l = letterAt(j);
            if (l && j === n - 1 && TO_FIN[l]) l = TO_FIN[l];
            b.textContent = l;
            b.className = 'ws-slot' + (slots[j] ? (slots[j].locked ? ' is-hint' : ' is-filled') : '');
            b.setAttribute('aria-label', slots[j] ? 'אות ' + l + (slots[j].locked ? ' (רמז)' : ', לחצו כדי להחזיר') : 'משבצת ריקה');
          }
          tileBtns.forEach(function (b, ti) {
            b.classList.toggle('is-used', tileUsed[ti]);
            b.disabled = answered || tileUsed[ti];
          });
          hintBtn.disabled = answered;
          clearBtn.disabled = answered || !slots.some(function (o) { return o && !o.locked; });
          backBtn.disabled = clearBtn.disabled;
          if (answered) solLink.hidden = true;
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
          explain.className = 'ws-explain';
          explain.textContent = '';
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
            if (slots[j] && !slots[j].locked) {
              ctx.sound('tap'); tileUsed[slots[j].ti] = false; slots[j] = null;
              explain.className = 'ws-explain'; explain.textContent = '';
              render(); return;
            }
          }
        }
        function onClear() {
          if (answered || busy) return;
          for (var j = 0; j < n; j++) {
            if (slots[j] && !slots[j].locked) { tileUsed[slots[j].ti] = false; slots[j] = null; }
          }
          explain.className = 'ws-explain';
          explain.textContent = '';
          render();
        }

        /* Puts the correct letter into slot j and locks it. */
        function placeLocked(j) {
          if (slots[j]) { tileUsed[slots[j].ti] = false; slots[j] = null; }
          var need = target[j];
          var ti = -1;
          for (var t = 0; t < tiles.length; t++) if (!tileUsed[t] && tiles[t] === need) { ti = t; break; }
          if (ti === -1) { // the letter sits in another (unlocked) slot: take it from there
            for (var k = 0; k < n; k++) {
              if (slots[k] && !slots[k].locked && tiles[slots[k].ti] === need) {
                ti = slots[k].ti; slots[k] = null; break;
              }
            }
          }
          if (ti === -1) return;
          slots[j] = { ti: ti, locked: true };
          tileUsed[ti] = true;
        }

        function onHint() {
          if (answered || busy) return;
          if (desc && !clueDesc) { // 1st: what the word is
            clueDesc = true; hints++; ctx.sound('tap');
            clueEl.textContent = (level >= NO_CATEGORY_FROM ? word.label + ': ' : '') + desc;
            clueEl.hidden = false;
            explain.className = 'ws-explain'; explain.textContent = '';
            refit(); return;
          }
          if (photo && !cluePic) { // 2nd: its photo
            cluePic = true; hints++; ctx.sound('tap');
            picEl.src = photo; picEl.hidden = false;
            picEl.onload = refit;
            explain.className = 'ws-explain'; explain.textContent = '';
            refit(); return;
          }
          var j = -1;
          for (var k = 0; k < n; k++) {
            if (!slots[k] || tiles[slots[k].ti] !== target[k]) { j = k; break; }
          }
          if (j === -1) return;
          hints++;
          ctx.sound('tap');
          placeLocked(j);
          explain.className = 'ws-explain is-info';
          explain.textContent = 'האות במקום ' + (j + 1) + ' היא ' + (j === n - 1 && TO_FIN[target[j]] ? TO_FIN[target[j]] : target[j]) + '.';
          render(); refit();
          if (firstEmpty() === -1) check();
        }

        function refit() { root.classList.remove('ws-c1', 'ws-c2', 'ws-c3', 'ws-c4'); ctx.fitSteps(root, ['ws-c1', 'ws-c2', 'ws-c3', 'ws-c4']); }
        // the word is done: the letters and buttons are not needed, the explanation and "ממשיכים" get their room
        function wrapUp() { tilesEl.hidden = true; actionsEl.hidden = true; solLink.hidden = true; refit(); }
        function setSlotState(cls) {
          slotBtns.forEach(function (b) { b.classList.remove('is-filled', 'is-hint'); b.classList.add(cls); });
        }

        function check() {
          var built = [];
          for (var j = 0; j < n; j++) built.push(tiles[slots[j].ti]);
          var str = built.join('');
          var ok = str === target.join('') || !!NORM_SET[str];
          var shown = withFinal(built);
          if (ok) {
            answered = true;
            if (!attempts) correct++; // a word that came after a wrong try does not count (and is said so)
            if (hints > 0) hintRounds++;
            render();
            setSlotState('is-correct');
            slotBtns.forEach(function (b) { b.disabled = true; });
            var alt = str !== target.join('');
            explain.className = 'ws-explain is-good';
            explain.textContent = alt
              ? 'גם "' + shown + '" היא מילה נכונה! (חשבנו על "' + word.w + '")'
              : 'נכון! המילה היא "' + word.w + '"' + (hints > 0 ? ' (בעזרת ' + (hints === 1 ? 'רמז אחד' : hints + ' רמזים') + ')' : '') + '.';
            if (attempts) { // fixed after a wrong try: said, not counted, and the player goes on when ready
              explain.className = 'ws-explain is-bad';
              explain.textContent = 'נכון, המילה היא "' + word.w + '"! אבל קודם ' + (attempts === 1 ? 'היה ניסיון אחד לא נכון' : 'היו ' + attempts + ' ניסיונות לא נכונים') + ', ולכן היא לא נספרת. בפעם הבאה נסו לחשוב על המילה לפני שממלאים את כל האותיות.';
              wrapUp();
              ctx.next(round >= ROUNDS ? 'לסיכום' : 'הבנתי, ממשיכים').then(nextRound);
              return;
            }
            ctx.feedback(true).then(function () { return ctx.wait(800); }).then(nextRound);
            return;
          }
          // not the word: say so; the letters stay, to fix (⌫ / a tap on a letter / ניקוי) - no answer given
          attempts++;
          ctx.sound('bad');
          setSlotState('is-wrong');
          explain.className = 'ws-explain is-bad';
          explain.textContent = '"' + shown + '" זו לא המילה. מחקו אותיות (⌫ מחקו) וסדרו אותן אחרת' + (hints ? '.' : ', או לחצו "רמז".');
          if (solLink.__lastResort) solLink.__lastResort();
          refit(); // the explanation (and the small line) take room
        }
        // asked for (two taps): the word is shown, and the round does not count
        function showAnswer() {
          if (answered) return;
          answered = true;
          for (var r = 0; r < n; r++) { if (slots[r]) tileUsed[slots[r].ti] = false; slots[r] = null; }
          for (var q = 0; q < n; q++) placeLocked(q);
          render();
          setSlotState('is-correct');
          slotBtns.forEach(function (b) { b.disabled = true; });
          explain.className = 'ws-explain is-info';
          explain.textContent = 'המילה היא "' + word.w + '"' + (desc ? ': ' + desc : '') + '. בפעם הבאה נסו קודם את הרמזים.';
          wrapUp();
          ctx.next(round >= ROUNDS ? 'לסיכום' : 'הבנתי, ממשיכים').then(nextRound);
        }
      }

      nextRound();
      return function cleanup() { root.innerHTML = ''; };
    }
  });

})();
