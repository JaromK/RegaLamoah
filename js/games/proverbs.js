/* השלם את הפתגם — complete a well-known Hebrew proverb or saying. */
(function () {
  'use strict';

  var ROUNDS = 8;
  var BLANK = '___';

  /* t: the saying with ___ for the missing word, a: answer, d: three wrong choices,
     m: one-line plain explanation. Tier 1 = very famous, 2 = well known, 3 = less common,
     biblical or talmudic. */
  var T1 = [
    { t: 'אין עשן בלי ___', a: 'אש', d: ['מים', 'רוח', 'ענן'], m: 'כשיש שמועה או סימנים, כנראה יש לזה בסיס אמיתי.' },
    { t: 'כל ההתחלות ___', a: 'קשות', d: ['קלות', 'טובות', 'ארוכות'], m: 'בתחילת כל דבר חדש קשה, ועם הזמן זה נעשה קל יותר.' },
    { t: 'אין חכם כבעל ___', a: 'ניסיון', d: ['ידע', 'ספר', 'ממון'], m: 'מי שהתנסה בדבר בעצמו מבין אותו יותר מכולם.' },
    { t: 'מרוב עצים לא רואים את ___', a: 'היער', d: ['השמיים', 'הדרך', 'הפרחים'], m: 'כשמתמקדים בפרטים הקטנים, מפספסים את התמונה הכללית.' },
    { t: 'אין ורד בלי ___', a: 'קוצים', d: ['עלים', 'ריח', 'מים'], m: 'לכל דבר טוב יש גם צד פחות נעים.' },
    { t: 'ואהבת לרעך ___', a: 'כמוך', d: ['תמיד', 'מאוד', 'היום'], m: 'התייחסו לאחרים כמו שהייתם רוצים שיתייחסו אליכם.' },
    { t: 'אין חדש תחת ___', a: 'השמש', d: ['הירח', 'השמיים', 'הגג'], m: 'מה שקורה היום כבר קרה בעבר, רק בצורה אחרת.' },
    { t: 'ציפור אחת ביד עדיפה על שתיים על ה___', a: 'עץ', d: ['גג', 'הר', 'חוף'], m: 'עדיף דבר בטוח שכבר יש לכם מאשר הבטחה גדולה שאולי לא תתממש.' },
    { t: 'אל תהיה צודק, היה ___', a: 'חכם', d: ['נחמד', 'שקט', 'חזק'], m: 'לפעמים עדיף לוותר על הוויכוח ולפעול בתבונה.' },
    { t: 'על טעם ו___ אין להתווכח', a: 'ריח', d: ['צבע', 'מראה', 'קול'], m: 'לכל אחד יש העדפות משלו, ואין טעם להתווכח עליהן.' },
    { t: 'יד רוחצת ___', a: 'יד', d: ['רגל', 'פנים', 'ראש'], m: 'כשעוזרים זה לזה, כל הצדדים מרוויחים.' },
    { t: 'עין ___ עין', a: 'תחת', d: ['מול', 'בתוך', 'ליד'], m: 'מי שפוגע באחר צריך לקבל עונש שווה לנזק שגרם.' },
    { t: 'רחוק מהעין, רחוק מה___', a: 'לב', d: ['בית', 'ראש', 'יד'], m: 'כשלא רואים מישהו הרבה זמן, נוטים לשכוח אותו.' },
    { t: 'צרת רבים חצי ___', a: 'נחמה', d: ['שמחה', 'צרה', 'בעיה'], m: 'כשגם אחרים סובלים מאותה בעיה, קל יותר להתמודד איתה.' },
    { t: 'השקט שלפני ה___', a: 'סערה', d: ['שינה', 'ארוחה', 'זריחה'], m: 'רגע של שקט מתוח לפני שקורה משהו גדול.' },
    { t: 'סוף טוב, הכול ___', a: 'טוב', d: ['נגמר', 'יפה', 'נשכח'], m: 'אם הדבר נגמר בטוב, הקשיים בדרך כבר לא חשובים.' },
    { t: 'לא כל הנוצץ ___', a: 'זהב', d: ['כסף', 'יהלום', 'אור'], m: 'לא כל מה שנראה יפה ומבריק באמת שווה משהו.' },
    { t: 'אמור לי מי חבריך ואומר לך מי ___', a: 'אתה', d: ['הם', 'אני', 'אביך'], m: 'אפשר להכיר אדם לפי האנשים שהוא בוחר להיות איתם.' },
    { t: 'אין ארוחות ___', a: 'חינם', d: ['טובות', 'קלות', 'ערב'], m: 'לכל דבר יש מחיר, גם אם לא רואים אותו מיד.' },
    { t: 'כגודל הציפייה, כך גודל ה___', a: 'אכזבה', d: ['שמחה', 'הפתעה', 'הצלחה'], m: 'ככל שמצפים ליותר, מתאכזבים יותר כשזה לא מגיע.' },
    { t: 'החיפזון מן ה___', a: 'שטן', d: ['רע', 'נחש', 'אויב'], m: 'מעשה בחיפזון מוביל לטעויות, ועדיף לעשות דברים בנחת.' },
    { t: 'אחרון אחרון ___', a: 'חביב', d: ['חשוב', 'קטן', 'נשכח'], m: 'הדבר האחרון שמוזכר אינו פחות חשוב, ואולי הוא האהוב מכולם.' },
    { t: 'גם זו ___', a: 'לטובה', d: ['לרעה', 'לשווא', 'לתמיד'], m: 'גם בדבר שנראה רע אפשר למצוא צד טוב.' },
    { t: 'צריך שניים ל___', a: 'טנגו', d: ['ריצה', 'שירה', 'קריאה'], m: 'לריב או לשיתוף פעולה יש תמיד שני צדדים אחראים.' },
    { t: 'מה שרואים משם לא רואים ___', a: 'מכאן', d: ['מהבית', 'מלמטה', 'מהחלון'], m: 'נקודת המבט משתנה לפי המקום והתפקיד שבו נמצאים.' },
    { t: 'זמן זה ___', a: 'כסף', d: ['מים', 'אוויר', 'חלום'], m: 'זמן שמתבזבז הוא כמו כסף שהולך לאיבוד.' },
    { t: 'מי שלא עובד לא ___', a: 'אוכל', d: ['ישן', 'לומד', 'נח'], m: 'מי שלא משקיע מאמץ לא ייהנה מהפירות.' },
    { t: 'עד מאה ___', a: 'ועשרים', d: ['ועשר', 'ושלושים', 'וחמישים'], m: 'ברכה לאריכות ימים, כמו משה רבנו שחי 120 שנה.' },
    { t: 'לא דובים ולא ___', a: 'יער', d: ['עצים', 'שועלים', 'דבש'], m: 'הסיפור כולו לא נכון, אין בו שום אמת.' },
    { t: 'הנה מה טוב ומה נעים שבת ___ גם יחד', a: 'אחים', d: ['חברים', 'ילדים', 'שכנים'], m: 'טוב ונעים כשאנשים קרובים חיים יחד בשלום.' },
    { t: 'ידע הוא ___', a: 'כוח', d: ['כסף', 'זמן', 'אור'], m: 'מי שיודע יותר יכול להשפיע ולהצליח יותר.' },
    { t: 'כבד את אביך ואת ___', a: 'אמך', d: ['אחיך', 'ביתך', 'רעך'], m: 'מצווה לנהוג בהורים בכבוד.' },
    { t: 'הדשא של השכן תמיד ___ יותר', a: 'ירוק', d: ['כחול', 'יבש', 'צהוב'], m: 'תמיד נדמה שלאחרים יש טוב יותר ממה שיש לנו.' },
    { t: 'אין דבר העומד בפני ה___', a: 'רצון', d: ['כוח', 'כסף', 'זמן'], m: 'עם רצון חזק אפשר להתגבר כמעט על כל מכשול.' }
  ];

  var T2 = [
    { t: 'אל תסתכל ב___ אלא במה שיש בו', a: 'קנקן', d: ['ארגז', 'בקבוק', 'ארון'], m: 'אל תשפטו לפי המראה החיצוני אלא לפי התוכן.' },
    { t: 'סוף מעשה במחשבה ___', a: 'תחילה', d: ['שנייה', 'אחרונה', 'עמוקה'], m: 'תוצאה טובה מתחילה בתכנון מראש.' },
    { t: 'מילה בסלע, שתיקה ___', a: 'בשניים', d: ['בשלושה', 'באבן', 'בחצי'], m: 'מילה שווה הרבה, אבל שתיקה שווה פי שניים.' },
    { t: 'תפסת מרובה לא ___', a: 'תפסת', d: ['הצלחת', 'הרווחת', 'ניצחת'], m: 'מי שמנסה לעשות יותר מדי בבת אחת עלול לא להשיג כלום.' },
    { t: 'טוב שכן קרוב מ___ רחוק', a: 'אח', d: ['חבר', 'דוד', 'בן'], m: 'שכן שגר קרוב יכול לעזור יותר מקרוב משפחה שגר רחוק.' },
    { t: 'איזהו חכם? הלומד מכל ___', a: 'אדם', d: ['ספר', 'מורה', 'חבר'], m: 'חכם באמת הוא מי שמוכן ללמוד מכל אחד.' },
    { t: 'איזהו עשיר? השמח ב___', a: 'חלקו', d: ['כספו', 'ביתו', 'עבודתו'], m: 'עשיר באמת הוא מי ששמח ומסתפק במה שיש לו.' },
    { t: 'אם אין אני לי, מי ___?', a: 'לי', d: ['לך', 'לנו', 'יודע'], m: 'כל אדם צריך קודם כול לפעול ולדאוג לעצמו.' },
    { t: 'מה ששנוא עליך, אל ___ לחברך', a: 'תעשה', d: ['תגיד', 'תיתן', 'תראה'], m: 'אל תעשו לאחרים מה שלא הייתם רוצים שיעשו לכם.' },
    { t: 'אל תדון את חברך עד שתגיע ל___', a: 'מקומו', d: ['ביתו', 'גילו', 'עירו'], m: 'אל תשפטו אדם לפני שהייתם במצב שלו.' },
    { t: 'הוי דן את כל האדם לכף ___', a: 'זכות', d: ['חובה', 'אשמה', 'אמת'], m: 'נסו לפרש את מעשי האחרים לטובה.' },
    { t: 'אל תמכור את עור ה___ לפני שצדת אותו', a: 'דוב', d: ['אריה', 'שועל', 'זאב'], m: 'אל תחגגו הצלחה לפני שהשגתם אותה בפועל.' },
    { t: 'התיאבון בא בשעת ה___', a: 'אכילה', d: ['שינה', 'בישול', 'קנייה'], m: 'ככל שמתחילים לעשות משהו, כך גדל הרצון להמשיך.' },
    { t: 'כל ישראל ___ זה לזה', a: 'ערבים', d: ['אחים', 'חברים', 'שווים'], m: 'כל אחד אחראי גם לגורלם של האחרים.' },
    { t: 'עשה לך ___ וקנה לך חבר', a: 'רב', d: ['בית', 'שם', 'ספר'], m: 'מצאו לעצמכם מורה שילמד אתכם וחבר שילך איתכם בדרך.' },
    { t: 'המתחיל במצווה, אומרים לו ___', a: 'גמור', d: ['שמח', 'תודה', 'נוח'], m: 'מי שהתחיל דבר טוב צריך גם להשלים אותו.' },
    { t: 'אדם קרוב אצל ___', a: 'עצמו', d: ['אחיו', 'ביתו', 'חברו'], m: 'כל אדם נוטה לדאוג קודם כול לעצמו.' },
    { t: 'מוות וחיים ביד ___', a: 'לשון', d: ['לב', 'גורל', 'מלך'], m: 'למילים יש כוח עצום, לטוב ולרע.' },
    { t: 'שלח לחמך על פני ה___', a: 'מים', d: ['שדה', 'חול', 'אדמה'], m: 'עשו טוב בלי לצפות לתמורה, והטוב עוד יחזור אליכם.' },
    { t: 'אל תפתח פה ל___', a: 'שטן', d: ['רע', 'אויב', 'זר'], m: 'אל תאמרו דברים רעים, כי הם עלולים להתגשם.' },
    { t: 'אחד בפה ואחד ב___', a: 'לב', d: ['יד', 'ראש', 'עין'], m: 'כך מתארים מי שאומר דבר אחד וחושב דבר אחר.' },
    { t: 'אכלו לי, שתו ___', a: 'לי', d: ['לכם', 'להם', 'מים'], m: 'כשאחרים נהנים על חשבוננו ואנחנו נשארים עם ההפסד.' },
    { t: 'הרבה צעקה ומעט ___', a: 'צמר', d: ['חלב', 'כסף', 'צבע'], m: 'הרבה רעש ודיבורים, ומעט תוצאות.' },
    { t: 'גלגל ___ בעולם', a: 'חוזר', d: ['מסתובב', 'נוסע', 'גדול'], m: 'מה שקרה לאחד יכול לקרות לאחר, והמזל מתהפך.' },
    { t: 'המטרה ___ את האמצעים', a: 'מקדשת', d: ['מסתירה', 'מבטלת', 'משנה'], m: 'הטענה שמטרה חשובה מתירה כל דרך כדי להשיג אותה.' },
    { t: 'דברים היוצאים מן הלב נכנסים אל ה___', a: 'לב', d: ['ראש', 'אוזן', 'בית'], m: 'מילים כנות באמת נוגעות באחרים.' },
    { t: 'ההרגל הוא ___ שני', a: 'טבע', d: ['חבר', 'צל', 'רצון'], m: 'מה שעושים פעמים רבות הופך לחלק מאיתנו.' },
    { t: 'כ___ אשר על שפת הים', a: 'חול', d: ['מים', 'צדפים', 'דגים'], m: 'הרבה מאוד, בלי ספור.' },
    { t: 'חסל סדר ___', a: 'פסח', d: ['חנוכה', 'שבת', 'היום'], m: 'אומרים בסוף אירוע או עניין: זהו, זה הסתיים.' },
    { t: 'בין הפטיש ל___', a: 'סדן', d: ['קיר', 'מסמר', 'שולחן'], m: 'נתונים בלחץ משני הצדדים בבת אחת.' },
    { t: 'מעז יצא ___', a: 'מתוק', d: ['מר', 'חמוץ', 'רך'], m: 'מתוך דבר קשה או רע צמח דבר טוב.' },
    { t: 'קשה כקריעת ים ___', a: 'סוף', d: ['המלח', 'כנרת', 'התיכון'], m: 'דבר קשה מאוד לביצוע.' },
    { t: 'אין נביא ב___', a: 'עירו', d: ['ביתו', 'ארצו', 'דורו'], m: 'אנשים מתקשים להעריך את מי שגדל ביניהם.' },
    { t: 'מי שטרח בערב שבת, יאכל ב___', a: 'שבת', d: ['חג', 'פסח', 'חנוכה'], m: 'מי שמתכונן מראש ועושה את העבודה, נהנה אחר כך מהתוצאות.' },
    { t: 'בעל הבית ___', a: 'השתגע', d: ['הלך', 'התעייף', 'נרדם'], m: 'אומרים כשמישהו מוריד מחירים או מבזבז פתאום בלי חשבון.' },
    { t: 'אשת חיל מי ___', a: 'ימצא', d: ['יראה', 'יבחר', 'יכיר'], m: 'אישה חרוצה, חכמה וטובה היא אוצר נדיר.' },
    { t: 'צדיק באמונתו ___', a: 'יחיה', d: ['ילך', 'ישמח', 'יאמין'], m: 'כל אדם חי לפי האמונה וההשקפה שלו.' },
    { t: 'דרך ארץ קדמה ל___', a: 'תורה', d: ['חכמה', 'עבודה', 'פרנסה'], m: 'התנהגות הגונה ומנומסת קודמת אפילו ללימוד.' },
    { t: 'אם אין קמח, אין ___', a: 'תורה', d: ['לחם', 'עוגה', 'אוכל'], m: 'בלי פרנסה בסיסית קשה לעסוק בלימוד ובדברי רוח.' },
    { t: 'יש לו מנה, רוצה ___', a: 'מאתיים', d: ['שתיים', 'עשר', 'אלף'], m: 'מי שיש לו, רוצה תמיד עוד.' },
    { t: 'ללכת בין ה___', a: 'טיפות', d: ['עצים', 'קווים', 'אנשים'], m: 'להצליח להתחמק מבעיות או מהחלטה ברורה בלי להיפגע.' }
  ];

  var T3 = [
    { t: 'איזהו גיבור? הכובש את ___', a: 'יצרו', d: ['אויבו', 'ארצו', 'ביתו'], m: 'גבורה אמיתית היא שליטה בעצמנו וביצרים שלנו.' },
    { t: 'ואם לא עכשיו, ___?', a: 'אימתי', d: ['לעולם', 'מחר', 'היום'], m: 'אל תדחו; הזמן לפעול הוא עכשיו.' },
    { t: 'דע מאין באת ולאן אתה ___', a: 'הולך', d: ['חוזר', 'רץ', 'נוסע'], m: 'זכרו מאין באתם ולאן אתם הולכים, וזה ישמור אתכם מגאווה.' },
    { t: 'לכל זמן, ועת לכל ___ תחת השמיים', a: 'חפץ', d: ['אדם', 'יום', 'שעה'], m: 'לכל דבר יש את הזמן המתאים לו.' },
    { t: 'כורה ___ בה ייפול', a: 'שחת', d: ['מערה', 'תעלה', 'גומה'], m: 'מי שמתכנן רעה לאחרים נופל בה בעצמו.' },
    { t: 'שומר מצווה לא ידע דבר ___', a: 'רע', d: ['טוב', 'חדש', 'אחר'], m: 'מי שנוהג כשורה נשמר מצרות.' },
    { t: 'חכם עדיף מ___', a: 'נביא', d: ['מלך', 'כוהן', 'שופט'], m: 'חוכמה ותבונה שוות יותר אפילו מנבואה.' },
    { t: 'אחרי מות קדושים ___', a: 'אמור', d: ['נאמר', 'יקרים', 'אהובים'], m: 'אחרי שאדם הולך לעולמו, נוטים לדבר רק בשבחו. (שמות של שלוש פרשות בספר ויקרא)' },
    { t: 'לא המדרש עיקר אלא ה___', a: 'מעשה', d: ['לימוד', 'דיבור', 'רצון'], m: 'מה שחשוב הוא מה שעושים, לא רק מה שלומדים או אומרים.' },
    { t: 'יפה ___ אחת קודם', a: 'שעה', d: ['דקה', 'פעם', 'יום'], m: 'עדיף לעשות דבר מוקדם ככל האפשר.' },
    { t: 'לא הביישן למד, ולא ה___ מלמד', a: 'קפדן', d: ['עצלן', 'שתקן', 'פחדן'], m: 'מי שמתבייש לשאול לא ילמד, ומורה קצר רוח לא ילמד היטב.' },
    { t: 'אין בור ירא ___', a: 'חטא', d: ['אלוהים', 'עונש', 'מורה'], m: 'מי שאינו יודע דבר גם אינו יודע להיזהר מלחטוא.' },
    { t: 'הקול קול יעקב, והידיים ידי ___', a: 'עשו', d: ['יצחק', 'לבן', 'אברהם'], m: 'הדיבור נשמע של אחד, אבל המעשים מגלים מישהו אחר.' },
    { t: 'אין מוקדם ומאוחר ב___', a: 'תורה', d: ['חיים', 'היסטוריה', 'זמן'], m: 'הסדר שבו הדברים כתובים אינו בהכרח הסדר שבו קרו.' },
    { t: 'שתיקה כ___ דמיא', a: 'הודאה', d: ['סירוב', 'שאלה', 'תשובה'], m: 'מי ששותק כשמאשימים אותו נחשב כמי שמודה.' },
    { t: 'לא עליך המלאכה לגמור, ולא אתה בן חורין ל___ ממנה', a: 'היבטל', d: ['ברוח', 'נוח', 'צאת'], m: 'לא חייבים לסיים הכול לבד, אבל אסור להתחמק מלעשות את חלקנו.' },
    { t: 'מים גנובים ___', a: 'ימתקו', d: ['יחמיצו', 'יתייבשו', 'יזרמו'], m: 'דבר אסור נראה מושך יותר.' },
    { t: 'כי שבע ייפול צדיק ___', a: 'וקם', d: ['ונפל', 'ושב', 'ונח'], m: 'גם אדם טוב נופל לפעמים, והעיקר הוא לקום ולהמשיך.' },
    { t: 'יצא שכרו ב___', a: 'הפסדו', d: ['רווחו', 'עבודתו', 'כספו'], m: 'הרווח שהשיג קטן מההפסד שגרם לעצמו.' },
    { t: 'לא ב___ היא', a: 'שמיים', d: ['ספרים', 'הרים', 'ארמון'], m: 'הדבר אינו רחוק או בלתי אפשרי, הוא בהישג יד.' },
    { t: 'דברי חכמים ב___ נשמעים', a: 'נחת', d: ['צעקה', 'סוד', 'כתב'], m: 'דברים שנאמרים ברוגע ובשקט מתקבלים טוב יותר.' },
    { t: 'הפה שאסר הוא הפה ש___', a: 'התיר', d: ['אמר', 'שתק', 'ביקש'], m: 'מי שקבע את הכלל הוא גם זה שרשאי לבטל אותו.' },
    { t: 'לא ראי זה כ___ זה', a: 'ראי', d: ['צל', 'דבר', 'יום'], m: 'שני הדברים שונים, ואין להשוות ביניהם.' },
    { t: 'לא מדובשך ולא מ___', a: 'עוקצך', d: ['כעסך', 'מתנתך', 'חסדך'], m: 'אינני רוצה ממך דבר, לא את הטוב ולא את הרע.' },
    { t: 'אין אדם יוצא מן העולם וחצי ___ בידו', a: 'תאוותו', d: ['ממונו', 'ימיו', 'כוחו'], m: 'אדם לעולם אינו מסתפק, ותמיד ירצה עוד.' },
    { t: 'אוי לי מיוצרי ואוי לי מ___', a: 'יצרי', d: ['ביתי', 'חבריי', 'עצמי'], m: 'מצב שבו כל בחירה קשה, כי שני הצדדים מושכים לכיוונים מנוגדים.' },
    { t: 'כל המוסיף ___', a: 'גורע', d: ['זוכה', 'מרוויח', 'מצליח'], m: 'לפעמים תוספת מיותרת דווקא מקלקלת.' },
    { t: 'כל המרבה, הרי זה ___', a: 'משובח', d: ['מיותר', 'משוגע', 'מבוזבז'], m: 'בדבר טוב, כל תוספת רק משפרת.' },
    { t: 'דבר ב___ מה טוב', a: 'עתו', d: ['פיו', 'ביתו', 'ליבו'], m: 'מילה שנאמרת בזמן הנכון שווה הרבה.' },
    { t: 'מכלל לאו אתה שומע ___', a: 'הן', d: ['אמת', 'שקר', 'קול'], m: 'מתוך מה שנאמר בשלילה אפשר להבין גם את הצד החיובי.' },
    { t: 'מכל מלמדיי ___', a: 'השכלתי', d: ['שמחתי', 'נהניתי', 'התעשרתי'], m: 'למדתי מכל אחד שלימד אותי משהו.' }
  ];

  /* Tier 4 (levels 31–50): rarer sayings from the Bible (mostly Proverbs and Ecclesiastes) and the sages,
     with wrong choices that fit the sentence almost as well as the right word. */
  var T4 = [
    { t: 'כל הפוסל, ב___ פוסל', a: 'מומו', d: ['כוחו', 'שמו', 'דינו'], m: 'מי שממהר למצוא פגמים באחרים, מוצא בהם את הפגמים של עצמו.' },
    { t: 'אין הקומץ משביע את ה___', a: 'ארי', d: ['רעב', 'עני', 'דוב'], m: 'מעט מדי אינו מספיק למי שצריך הרבה.' },
    { t: 'מתוך שלא לשמה בא ___', a: 'לשמה', d: ['לעולם', 'בשלום', 'לטובה'], m: 'מי שמתחיל לעשות דבר טוב מסיבה אחרת, יגיע בסוף לעשות אותו בלב שלם.' },
    { t: 'קנאת סופרים תרבה ___', a: 'חכמה', d: ['שנאה', 'מחלוקת', 'ספרים'], m: 'תחרות בין חכמים ולומדים מגדילה את הידע של כולם.' },
    { t: 'טובים השניים מן ה___', a: 'אחד', d: ['שלושה', 'רבים', 'אחרון'], m: 'שניים שעובדים יחד מצליחים יותר מאדם אחד לבדו.' },
    { t: 'החוט המשולש לא במהרה ___', a: 'יינתק', d: ['ייקרע', 'יישבר', 'ייפול'], m: 'קשר בין כמה אנשים חזק ועמיד יותר.' },
    { t: 'מוסיף דעת מוסיף ___', a: 'מכאוב', d: ['כבוד', 'שמחה', 'עושר'], m: 'ככל שיודעים יותר, כך מבינים יותר גם את הצער שבעולם.' },
    { t: 'הבל הבלים, הכול ___', a: 'הבל', d: ['אבק', 'חלום', 'צל'], m: 'הכול חולף, ואין בדברי העולם הזה ממש.' },
    { t: 'שומר ___ ה׳', a: 'פתאים', d: ['ישרים', 'עניים', 'צדיקים'], m: 'אנשים תמימים ניצלים מצרות, כאילו מישהו שומר עליהם.' },
    { t: 'אל תען כסיל כ___', a: 'איוולתו', d: ['דבריו', 'כעסו', 'חכמתו'], m: 'אל תענו לטיפש בטיפשות שלו, כדי שלא תהיו דומים לו.' },
    { t: 'גם אוויל מחריש חכם ___', a: 'ייחשב', d: ['ייקרא', 'יהיה', 'ייראה'], m: 'גם טיפש נראה חכם כל עוד הוא שותק.' },
    { t: 'לפני שבר ___', a: 'גאון', d: ['פחד', 'כעס', 'שקט'], m: 'גאווה ויהירות באות לפני נפילה.' },
    { t: 'ברוב עם הדרת ___', a: 'מלך', d: ['שר', 'שופט', 'בית'], m: 'כשהרבה אנשים משתתפים, האירוע מכובד יותר.' },
    { t: 'שונא מתנות ___', a: 'יחיה', d: ['ישמח', 'יצליח', 'יעשיר'], m: 'מי שאינו מקבל טובות הנאה שומר על חירותו ועל יושרו.' },
    { t: 'אין סומכין על ה___', a: 'נס', d: ['מזל', 'גורל', 'חלום'], m: 'אל תסמכו על כך שמשהו נפלא יציל אתכם; פעלו בעצמכם.' },
    { t: 'כבדהו ו___', a: 'חשדהו', d: ['אהבהו', 'שמעהו', 'שמרהו'], m: 'כבדו את האדם, אבל אל תסמכו עליו בעיניים עצומות.' },
    { t: 'אדם מועד ___', a: 'לעולם', d: ['לטעות', 'לנפול', 'לחטוא'], m: 'אדם תמיד אחראי לנזק שגרם, גם כשלא התכוון.' },
    { t: 'אין צדיק בארץ אשר יעשה טוב ולא ___', a: 'יחטא', d: ['יטעה', 'ייפול', 'יכעס'], m: 'אין אדם מושלם; כולם טועים לפעמים.' },
    { t: 'שמע בני מוסר אביך ואל תיטוש תורת ___', a: 'אמך', d: ['רבך', 'אחיך', 'ביתך'], m: 'הקשיבו לעצות ולחינוך של שני ההורים.' },
    { t: 'יגעת ומצאת, ___', a: 'תאמין', d: ['תשמח', 'תצליח', 'תזכה'], m: 'מי שמשקיע מאמץ אמיתי, מגיע לתוצאה.' },
    { t: 'הכול צפוי והרשות ___', a: 'נתונה', d: ['פתוחה', 'ידועה', 'שמורה'], m: 'אף שהכול ידוע מראש, לאדם יש בחירה חופשית.' },
    { t: 'עת לחשות ועת ל___', a: 'דבר', d: ['שמוע', 'שיר', 'שאול'], m: 'יש זמן לשתוק ויש זמן לדבר.' },
    { t: 'טוב שם משמן ___', a: 'טוב', d: ['זית', 'זך', 'יקר'], m: 'שם טוב בין הבריות שווה יותר מכל דבר יקר.' },
    { t: 'אל תאמין בעצמך עד יום ___', a: 'מותך', d: ['זקנתך', 'משפטך', 'חופתך'], m: 'אל תבטחו בעצמכם יותר מדי; כל אחד יכול לטעות, כל החיים.' },
    { t: 'יפה שתיקה ל___', a: 'חכמים', d: ['זקנים', 'מלכים', 'צדיקים'], m: 'שתיקה מכבדת גם אדם חכם, ועל אחת כמה וכמה את מי שאינו חכם.' }
  ];

  /* Idiom meaning rounds (level 16+): choose what the expression means. */
  var IDIOMS = [
    { i: 'לקנות חתול בשק', m: 'לקנות משהו בלי לבדוק אותו קודם' },
    { i: 'לשבור את הקרח', m: 'להפיג מבוכה ולפתוח בשיחה' },
    { i: 'לשים מקל בגלגלים', m: 'להפריע ולעכב התקדמות' },
    { i: 'על קצה המזלג', m: 'בקצרה, רק מעט מהעניין' },
    { i: 'בכייה לדורות', m: 'טעות שהנזק שלה נמשך זמן רב מאוד' },
    { i: 'לחפש מחט בערימת שחת', m: 'לחפש דבר שכמעט אי אפשר למצוא' },
    { i: 'ירד לטמיון', m: 'אבד או התבזבז לגמרי' },
    { i: 'כאבן שאין לה הופכין', m: 'דבר שאיש אינו מתעניין בו או דואג לו' },
    { i: 'קם על רגליו האחוריות', m: 'התקומם והתנגד בתוקף' },
    { i: 'הלך בתלם', m: 'נהג כמקובל, בלי לחרוג מהכללים' },
    { i: 'חרב פיפיות', m: 'דבר שיכול להועיל, אבל גם לפגוע במי שמשתמש בו' },
    { i: 'שעיר לעזאזל', m: 'מי שמטילים עליו את האשמה במקום האשמים האמיתיים' },
    { i: 'סוס טרויאני', m: 'דבר תמים למראה שמסתיר בתוכו סכנה' },
    { i: 'עקב אכילס', m: 'נקודת התורפה, המקום החלש' },
    { i: 'היכה שורש', m: 'התבסס והתקבע במקום' },
    { i: 'על כרעי תרנגולת', m: 'רעוע ולא יציב' },
    { i: 'טמן את ראשו בחול', m: 'התעלם מבעיה כאילו היא לא קיימת' },
    { i: 'כמו פיל בחנות חרסינה', m: 'מתנהג בגסות ובחוסר זהירות וגורם נזק' },
    { i: 'דמעות תנין', m: 'צער מזויף, בכי של העמדת פנים' },
    { i: 'יצא מכליו', m: 'איבד שליטה מרוב כעס או התרגשות' },
    { i: 'הלך סחור סחור', m: 'דיבר מסביב לעניין בלי להגיע לעיקר' },
    { i: 'פרקליט השטן', m: 'מי שטוען בכוונה את העמדה ההפוכה כדי לבחון רעיון' },
    { i: 'טיפה בים', m: 'כמות זעירה לעומת מה שנדרש' },
    { i: 'ניצל בעור שיניו', m: 'ניצל ברגע האחרון ובקושי רב' },
    { i: 'חתם בשתי ידיים', m: 'הסכים בשמחה ובלי היסוס' },
    // more expressions for levels 21–30
    { i: 'לחתוך בבשר החי', m: 'לקבל החלטה קשה שפוגעת במשהו יקר' },
    { i: 'להוציא את הערמונים מהאש', m: 'לעשות את העבודה הקשה או המסוכנת בשביל אחרים' },
    { i: 'לשפוך את התינוק עם המים', m: 'לוותר על הדבר הטוב יחד עם הרע' },
    { i: 'להפוך כל אבן', m: 'לחפש בכל מקום ולעשות כל מאמץ' },
    { i: 'לטפס על עץ גבוה', m: 'להתעקש על עמדה שקשה לרדת ממנה' },
    { i: 'הכדור בידיים שלך', m: 'עכשיו תורך להחליט ולפעול' },
    { i: 'לשחות נגד הזרם', m: 'לפעול אחרת מרוב האנשים' },
    { i: 'לבנות מגדלים באוויר', m: 'לתכנן תוכניות דמיוניות שלא יתגשמו' },
    { i: 'ראש קטן', m: 'לעשות רק את המינימום, בלי לקחת אחריות' },
    { i: 'הקש ששבר את גב הגמל', m: 'הדבר הקטן האחרון שגרם לקריסה' },
    { i: 'לרקוד על שתי החתונות', m: 'לנסות להיות בשני צדדים או בשני מקומות בבת אחת' },
    { i: 'ללכת על ביצים', m: 'להתנהג בזהירות רבה כדי לא לפגוע או להרגיז' },
    { i: 'נפל בין הכיסאות', m: 'נשכח, כי אף אחד לא לקח עליו אחריות' },
    { i: 'לשים את כל הביצים בסל אחד', m: 'לסמוך על אפשרות אחת בלבד ולהסתכן' },
    { i: 'אור בקצה המנהרה', m: 'סימן לכך שתקופה קשה עומדת להסתיים' },
    { i: 'ירד מהפסים', m: 'יצא משליטה והפסיק להתנהג כרגיל' },
    { i: 'לא סוף העולם', m: 'זה לא אסון גדול, אפשר להתגבר' }
  ];

  /* Levels 31–50: harder expressions. n is a "near miss": a wrong meaning that sounds right if the
     expression is read word by word, or that mixes it up with a similar one. It is always one of the
     wrong choices when the expression's meaning is asked. */
  var HARD_IDIOMS = [
    { i: 'עשה אוזן ערלה', m: 'התעלם בכוונה ממה שאמרו לו', n: 'לא שמע בגלל רעש חזק' },
    { i: 'נתן כתף', m: 'עזר והשתתף במאמץ', n: 'התעלם ממישהו בכוונה' },
    { i: 'עלה על שרטון', m: 'נתקע ונכשל באמצע הדרך', n: 'הצליח יותר ממה שציפו' },
    { i: 'אחז את השור בקרניו', m: 'התמודד עם הבעיה ישירות ובאומץ', n: 'התעקש בלי שום סיבה' },
    { i: 'השליך את הכפפה', m: 'קרא לאחר להתמודד איתו', n: 'ויתר והפסיק להיאבק' },
    { i: 'הרים ידיים', m: 'התייאש ונכנע', n: 'התנדב לעזור' },
    { i: 'שם את הקלפים על השולחן', m: 'גילה בגלוי את כוונותיו', n: 'הפסיק לשחק ופרש' },
    { i: 'בלע את הצפרדע', m: 'קיבל בלית ברירה דבר לא נעים', n: 'אמר דבר מגעיל' },
    { i: 'רוח גבית', m: 'תמיכה ועידוד שעוזרים להתקדם', n: 'ביקורת שאומרים מאחורי הגב' },
    { i: 'עמד בפרץ', m: 'נאבק להגן כשאחרים לא עשו זאת', n: 'עמד בדרכם של אחרים והפריע' },
    { i: 'לקח את הרגליים', m: 'ברח מהר', n: 'התחיל ללכת ברגל' },
    { i: 'בשורה התחתונה', m: 'התוצאה הסופית, מה שחשוב באמת', n: 'בסוף התור' },
    { i: 'נכנס לנעליו של', m: 'תפס את מקומו ואת תפקידו של מישהו', n: 'חיקה את סגנון הלבוש של מישהו' },
    { i: 'הוריד את הכובע', m: 'הביע הערכה רבה', n: 'נכנע והודה בטעות' },
    { i: 'דגי רקק', m: 'אנשים חסרי חשיבות, לא האשמים הגדולים', n: 'אנשים שמתחמקים מאחריות' },
    { i: 'מתחת לאף', m: 'קרוב מאוד, ובכל זאת לא שמו לב', n: 'בסוד ובלחישה' },
    { i: 'הכה על חטא', m: 'הודה בטעותו והצטער עליה', n: 'העניש מישהו אחר על טעות' },
    { i: 'שפך את ליבו', m: 'סיפר בגלוי על רגשותיו ודאגותיו', n: 'התאהב במישהו' },
    { i: 'ירה לעצמו ברגל', m: 'פגע בעצמו במעשה שלו', n: 'הבטיח הבטחה ולא קיים' },
    { i: 'עשה סלט', m: 'בלבל וערבב הכול', n: 'עשה עבודה קלה' },
    { i: 'מעל ומעבר', m: 'הרבה יותר ממה שנדרש', n: 'מחוץ לתחום הסמכות' },
    { i: 'יצא בשן ועין', m: 'יצא ממצב קשה, אבל עם נזק', n: 'יצא בלי שום נזק' }
  ];

  /* Chance of each tier per level (index = level - 1). */
  var W = [
    [1, 0, 0], [1, 0, 0], [1, 0, 0], [0.85, 0.15, 0], [0.7, 0.3, 0],
    [0.55, 0.45, 0], [0.4, 0.6, 0], [0.3, 0.7, 0], [0.2, 0.7, 0.1], [0.1, 0.7, 0.2],
    [0.1, 0.6, 0.3], [0, 0.6, 0.4], [0, 0.5, 0.5], [0, 0.4, 0.6], [0, 0.3, 0.7],
    [0, 0.25, 0.75], [0, 0.2, 0.8], [0, 0.15, 0.85], [0, 0.1, 0.9], [0, 0, 1],
    [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1],
    [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1],
    // 31–50: more and more of the rare tier 4 (fourth number)
    [0, 0, 0.75, 0.25], [0, 0, 0.7, 0.3], [0, 0, 0.6, 0.4], [0, 0, 0.55, 0.45], [0, 0, 0.5, 0.5],
    [0, 0, 0.45, 0.55], [0, 0, 0.4, 0.6], [0, 0, 0.35, 0.65], [0, 0, 0.3, 0.7], [0, 0, 0.25, 0.75],
    [0, 0, 0.2, 0.8], [0, 0, 0.2, 0.8], [0, 0, 0.15, 0.85], [0, 0, 0.15, 0.85], [0, 0, 0.1, 0.9],
    [0, 0, 0.1, 0.9], [0, 0, 0.05, 0.95], [0, 0, 0.05, 0.95], [0, 0, 0, 1], [0, 0, 0, 1]
  ];
  // Idiom rounds per session, and (levels 21+) how many of them go the other way:
  // the meaning is shown and the player picks the matching expression.
  var IDIOM_ROUNDS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7,
    6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4];
  var REV_ROUNDS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 4,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];
  // 41–50: "which word is wrong?" rounds: the saying is shown with one word swapped for a look-alike choice.
  var SWAP_ROUNDS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3];
  // 31–50: chance that an idiom round uses a hard expression (with its near-miss wrong meaning).
  var P_HARD_IDIOM = [0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.8, 0.8, 0.85, 0.85, 0.9, 0.9, 0.95, 0.95, 1, 1, 1];

  /* A "which word is wrong?" round (pure, also used by tests): the saying with its missing word replaced by
     one of the wrong choices; the buttons are that word and three other words of the saying, in reading
     order. Returns null if the saying is too short or a word would repeat. */
  function swapRound(item, R) {
    var parts = item.t.split(BLANK);
    var ds = R.shuffle(item.d.slice());
    for (var k = 0; k < ds.length; k++) {
      var text = parts[0] + ds[k] + (parts[1] || '');
      var words = text.split(' ');
      var clean = function (w) { return w.replace(/[,?.!:;]/g, ''); };
      // the swapped word is the one that contains the place of the blank
      var pos = parts[0].split(' ').length - 1;
      var wrongWord = clean(words[pos]);
      var others = [];
      words.forEach(function (w, i) { if (i !== pos) others.push({ w: clean(w), i: i }); });
      var all = others.map(function (o) { return o.w; }).concat([wrongWord]);
      if (words.length < 4 || all.some(function (w, i) { return !w || all.indexOf(w) !== i; })) continue;
      var pick = R.shuffle(others).slice(0, 3).concat([{ w: wrongWord, i: pos }]).sort(function (a, b) { return a.i - b.i; });
      return { text: text, wrong: wrongWord, choices: pick.map(function (o) { return o.w; }) };
    }
    return null;
  }

  var CSS = [
    '.pv-wrap{width:100%;display:flex;flex-direction:column;align-items:center;gap:1.1rem}',
    '.pv-card{width:100%;max-width:34rem;padding:1.1rem 1.2rem;border-radius:var(--radius);background:var(--language-soft);color:var(--ink);',
    'font-family:var(--font-display);font-weight:700;font-size:clamp(1.45rem,6vw,1.9rem);line-height:1.45;text-align:center;text-wrap:balance;overflow-wrap:anywhere}',
    '.pv-meaning{font-family:var(--font-body);font-size:clamp(1.3rem,5.5vw,1.6rem)}',
    '.pv-gap{display:inline-block;min-width:3.2em;border-bottom:3px solid var(--language);margin:0 .15em;line-height:1.1}',
    '.pv-fill{color:var(--language);text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:.2em}',
    '.pv-choices{max-width:34rem}',
    '.pv-choice{font-size:clamp(1.25rem,5vw,1.5rem);min-height:4.4rem;overflow-wrap:anywhere}',
    '.pv-choices.is-long{grid-template-columns:1fr}',
    '.pv-choices.is-long .pv-choice{font-size:1.15rem;min-height:3.8rem;text-align:start}',
    '.pv-explain{font-size:1.1rem;text-align:center;text-wrap:balance;color:var(--ink);padding:.7rem 1rem;border-radius:var(--radius-sm);',
    'background:var(--surface-2);max-width:34rem;width:100%}',
    '.pv-explain strong{display:block;font-size:1.05rem;margin-bottom:.15rem}',
    '.pv-explain.is-good strong{color:var(--good)}',
    '.pv-explain.is-bad strong{color:var(--bad)}',
    /* "put the words in order" rounds */
    '.pv-built{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.4rem .5rem;direction:rtl;min-height:3.2rem}',
    '.pv-slot{font:inherit;font-size:inherit;color:inherit;background:none;border:0;border-bottom:3px solid var(--language);min-width:2.6em;min-height:1.5em;',
    'padding:0 .15em;line-height:1.2;cursor:pointer;border-radius:0}',
    '.pv-slot.is-empty{cursor:default}',
    '.pv-slot.is-hint{color:var(--language);cursor:default}',
    '.pv-slot.is-wrong{color:var(--bad);border-bottom-color:var(--bad);background:var(--bad-soft)}',
    '.pv-words{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem;direction:rtl;max-width:34rem;width:100%}',
    '.pv-word{min-height:3.4rem;padding:.3rem .9rem;border-radius:var(--radius-sm);border:2px solid var(--line);background:var(--surface);box-shadow:var(--shadow);',
    'font-family:var(--font-display);font-weight:800;font-size:clamp(1.25rem,5vw,1.5rem);color:var(--ink);cursor:pointer}',
    '.pv-word.is-used{visibility:hidden}',
    '.pv-sol{background:none;border:0;padding:.2rem .4rem;font:inherit;font-size:.95rem;font-weight:700;color:var(--ink-soft);text-decoration:underline;cursor:pointer}'
  ].join('');

  BrainGames.register({
    id: 'proverbs',
    maxLevel: 100,
    name: 'השלם את הפתגם',
    skill: 'language',
    tagline: 'השלימו את המילה החסרה בפתגם מוכר',
    benefit: 'זיכרון ארוך טווח, שליפת מילים והבנת שפה',
    instructions: [
      'קראו את הפתגם. מילה אחת בו חסרה.',
      'בחרו מבין ארבע האפשרויות את המילה החסרה.',
      'אחרי כל תשובה תראו את הפתגם המלא ואת פירושו. לחצו "המשך" כשתהיו מוכנים.',
      'בשלבים מתקדמים תתבקשו לפעמים לבחור את הפירוש של ביטוי, או את הביטוי שמתאים לפירוש.',
      'בשלבים הגבוהים ביותר יש פתגמים נדירים, ולפעמים הפתגם מופיע שלם אבל מילה אחת בו הוחלפה. מצאו אותה.',
      'מרמה 6 יש גם פתגמים שהמילים שלהם התבלבלו: לחצו על המילים לפי הסדר (מימין לשמאל) כדי לבנות את הפתגם. "⌫ מחקו" מחזיר את המילה האחרונה. פתגם לא חוזר על עצמו.'
    ],
    css: CSS,
    _model: { T1: T1, T2: T2, T3: T3, T4: T4, IDIOMS: IDIOMS, HARD_IDIOMS: HARD_IDIOMS, W: W, IDIOM_ROUNDS: IDIOM_ROUNDS,
      REV_ROUNDS: REV_ROUNDS, SWAP_ROUNDS: SWAP_ROUNDS, swapRound: swapRound },
    tutorial: BrainGames.answerTutorial('משלימים את הפתגם או הביטוי במילה שחסרה בו.',
      'איזו מילה חסרה? המסומנת: לחצו עליה.',
      function (a) { return 'נכון! "' + a + '" משלימה את הפתגם.'; }),
    start: function (root, ctx) {
      var level = Math.max(1, Math.min(100, Math.round(Number(ctx.level) || 1)));
      var lv = Math.min(50, level); // the tables end at 50; 51–100 change the round kinds below
      var weights = W[lv - 1].concat([0, 0, 0, 0]).slice(0, 4);
      var tiers = [T1, T2, T3, T4];
      var used = [{}, {}, {}, {}];
      var pHardIdiom = level > 30 ? P_HARD_IDIOM[lv - 31] : 0;
      var usedIdioms = {};
      var round = 0;
      var correct = 0;
      var idiomTotal = 0;
      var idiomCorrect = 0;

      var nIdiom = IDIOM_ROUNDS[lv - 1];
      var nRev = REV_ROUNDS[lv - 1];
      var nSwap = SWAP_ROUNDS[lv - 1];
      // 51–100: mostly "which word is wrong?" (4, then 5 a session), the rarest sayings and the hard idioms
      if (level > 50) { nIdiom = level <= 75 ? 3 : 2; nRev = level <= 75 ? 2 : 1; nSwap = level <= 75 ? 4 : 5; }
      /* from level 6, "put the words in order" rounds, mixed among the others (user: "in a mixed way"); they come from
         the same memory of sayings, so a saying is never asked twice (not even as another kind of question) */
      var nOrder = level < 6 ? 0 : level <= 20 ? 1 : 2;
      while (nIdiom + nSwap + nOrder > ROUNDS - 1) { if (nSwap > 1) nSwap--; else if (nIdiom > Math.max(1, nRev)) nIdiom--; else nOrder--; }
      var ORDER_LEN = level <= 20 ? [3, 5] : level <= 50 ? [4, 7] : [5, 10];
      var kinds = [];
      for (var k = 0; k < ROUNDS - 1; k++) kinds.push(k < nRev ? 'rev' : k < nIdiom ? 'idiom' : k < nIdiom + nSwap ? 'swap' : k < nIdiom + nSwap + nOrder ? 'order' : 'fill');
      kinds = ['fill'].concat(ctx.shuffle(kinds));

      function pickTier() {
        var r = Math.random();
        for (var t = 0; t < 4; t++) { r -= weights[t]; if (r < 0 && weights[t] > 0) return t; }
        for (var u = 3; u >= 0; u--) if (weights[u] > 0) return u;
        return 0;
      }

      /* a saying not shown before (in any session, until all were shown: ctx.freshAll), from the tier the level
         asks for, or the nearest tier that still has unshown ones */
      var ALL_SAYINGS = [].concat(T1, T2, T3, T4);
      function tierOf(o) { for (var q = 0; q < 4; q++) if (tiers[q].indexOf(o) !== -1) return q; return 0; }
      function pickItem() {
        var t = pickTier();
        return ctx.freshAll('saying', ALL_SAYINGS, 1, function (o) { return o.t; }, function (o) { return Math.abs(tierOf(o) - t); })[0];
      }

      // the words of a whole saying, without punctuation (it would tell where a word goes)
      function sayingWords(o) { return o.t.split(BLANK).join(o.a).split(' ').map(function (w) { return w.replace(/[,?.!:;"]/g, ''); }).filter(Boolean); }
      function pickOrderItem() {
        var t = pickTier();
        return ctx.freshAll('saying', ALL_SAYINGS, 1, function (o) { return o.t; }, function (o) {
          var n = sayingWords(o).length;
          return Math.abs(tierOf(o) - t) + (n < ORDER_LEN[0] || n > ORDER_LEN[1] ? 10 : 0);
        })[0];
      }

      function pickIdiom() {
        var hard = Math.random() < pHardIdiom;
        var item = ctx.freshAll('idiom', IDIOMS.concat(level > 30 ? HARD_IDIOMS : []), 1, function (o) { return o.i; },
          function (o) { return (HARD_IDIOMS.indexOf(o) !== -1) === hard ? 0 : 1; })[0];
        var all = IDIOMS.concat(level > 30 ? HARD_IDIOMS : []);
        var others = ctx.shuffle(all.filter(function (o) { return o !== item; })).slice(0, item.n ? 2 : 3);
        var wrong = others.map(function (o) { return o.m; });
        if (item.n) wrong.push(item.n);   // the near miss is always among the wrong meanings
        return { item: item, wrong: wrong, others: all.filter(function (o) { return o !== item; }) };
      }

      /* Renders a saying with the gap (or with the answer filled in). */
      function sayingNode(text, fill) {
        var parts = text.split(BLANK);
        var kids = [parts[0]];
        kids.push(fill
          ? ctx.el('span', { class: 'pv-fill', text: fill })
          : ctx.el('span', { class: 'pv-gap', 'aria-label': 'מילה חסרה' }, ' '));
        kids.push(parts[1] || '');
        return kids;
      }

      function nextRound() {
        round++;
        if (round > ROUNDS) {
          var note = 'השלמתם ' + correct + ' מתוך ' + ROUNDS + '.';
          if (idiomTotal) note += ' פירושי ביטויים: ' + idiomCorrect + ' מתוך ' + idiomTotal + '.';
          ctx.finish({ correct: correct, total: ROUNDS, note: note });
          return;
        }
        ctx.setProgress(round, ROUNDS);
        if (kinds[round - 1] === 'order') { orderRound(); return; }
        var isRev = kinds[round - 1] === 'rev';
        var isIdiom = kinds[round - 1] === 'idiom' || isRev;
        var isSwap = kinds[round - 1] === 'swap';
        var card, choicesList, answerText, item, idiom, sw;
        if (isSwap) {
          for (var tries = 0; tries < 12 && !sw; tries++) { item = pickItem(); sw = swapRound(item, ctx); }
          if (!sw) isSwap = false;
        }

        if (isRev) {
          idiomTotal++;
          idiom = pickIdiom();
          item = idiom.item;
          answerText = item.i;
          var otherIdioms = ctx.shuffle(idiom.others).slice(0, 3);
          choicesList = ctx.shuffle([item.i].concat(otherIdioms.map(function (o) { return o.i; })));
          ctx.setStatus('שימו לב, שאלה הפוכה: איזה ביטוי אומר את זה?');
          card = ctx.el('p', { class: 'pv-card pv-meaning', text: item.m });
        } else if (isIdiom) {
          idiomTotal++;
          idiom = pickIdiom();
          item = idiom.item;
          answerText = item.m;
          choicesList = ctx.shuffle([item.m].concat(idiom.wrong));
          ctx.setStatus('מה פירוש הביטוי?');
          card = ctx.el('p', { class: 'pv-card', text: '"' + item.i + '"' });
        } else if (isSwap) {
          answerText = sw.wrong;
          choicesList = sw.choices;
          ctx.setStatus('איזו מילה בפתגם לא נכונה?');
          card = ctx.el('p', { class: 'pv-card', text: sw.text });
        } else {
          item = pickItem();
          answerText = item.a;
          choicesList = ctx.shuffle([item.a].concat(item.d));
          ctx.setStatus('איזו מילה חסרה בפתגם?');
          card = ctx.el('p', { class: 'pv-card' }, sayingNode(item.t));
        }

        var explain = ctx.el('div', { class: 'pv-explain', hidden: true, 'aria-live': 'polite' });
        var nextBtn = ctx.el('button', { class: 'btn btn-primary btn-lg', type: 'button', hidden: true, onclick: function () {
          nextBtn.disabled = true;
          nextRound();
        } }, round === ROUNDS ? 'לתוצאות' : 'הבנתי, ממשיכים');
        var choices = ctx.el('div', { class: 'g-choices pv-choices' + (isIdiom && !isRev ? ' is-long' : '') });
        var buttons = [];
        var answered = false;

        choicesList.forEach(function (c) {
          var b = ctx.el('button', { class: 'g-choice pv-choice', type: 'button', text: c, 'data-tut': ctx.tutorial && c === answerText ? 'answer' : null,
            // "לימוד הכללים": the whole saying and what it means
            'data-tut-say': ctx.tutorial && c === answerText ? (isIdiom
              ? '"' + item.i + '" פירושו: ' + item.m.replace(/\.$/, '') + '. לכן התשובה "' + answerText + '".'
              : 'הפתגם המלא: "' + item.t.split(BLANK).join(item.a) + '". פירושו: ' + item.m.replace(/\.$/, '') + '. ' +
                (isSwap ? 'במקום "' + sw.wrong + '" צריך "' + item.a + '", לכן "' + answerText + '".' : 'לכן המילה החסרה "' + item.a + '".')) : null,
            onclick: function () { answer(c, b); } });
          buttons.push({ c: c, btn: b });
          choices.appendChild(b);
        });

        root.innerHTML = '';
        root.appendChild(ctx.el('div', { class: 'pv-wrap' }, [card, choices, explain, nextBtn]));

        function answer(c, btn) {
          if (answered) return;
          answered = true;
          var ok = c === answerText;
          buttons.forEach(function (o) {
            o.btn.disabled = true;
            if (o.c === answerText) o.btn.classList.add('is-correct');
          });
          if (!ok) btn.classList.add('is-wrong');
          // keep only the right answer and the chosen one, so the explanation and the button fit the screen
          buttons.forEach(function (o) { if (o.c !== answerText && o.btn !== btn) o.btn.style.display = 'none'; });
          if (ok) { correct++; if (isIdiom) idiomCorrect++; }

          explain.innerHTML = '';
          explain.className = 'pv-explain ' + (ok ? 'is-good' : 'is-bad');
          if (isIdiom) {
            explain.appendChild(ctx.el('strong', { text: ok ? 'נכון!' : 'הפירוש הנכון:' }));
            explain.appendChild(document.createTextNode('"' + item.i + '" פירושו: ' + item.m + '.'));
          } else {
            card.innerHTML = '';
            sayingNode(item.t, item.a).forEach(function (n) { card.appendChild(typeof n === 'string' ? document.createTextNode(n) : n); });
            explain.appendChild(ctx.el('strong', { text: isSwap
              ? (ok ? 'נכון! במקום "' + sw.wrong + '" צריך "' + item.a + '". הפירוש:' : 'במקום "' + sw.wrong + '" צריך "' + item.a + '". הפירוש:')
              : ok ? 'נכון! הפירוש:' : 'המילה החסרה: ' + item.a + '. הפירוש:' }));
            explain.appendChild(document.createTextNode(item.m));
          }
          explain.hidden = false;
          ctx.feedback(ok, ok ? null : (isIdiom ? 'לא הפעם' : isSwap ? 'המילה שהוחלפה: ' + sw.wrong : 'המילה החסרה: ' + item.a))
            .then(function () { return ctx.wait(200); })
            .then(function () { if (ok) return ctx.wait(2200).then(function () { if (!nextBtn.disabled) { nextBtn.disabled = true; nextRound(); } }); nextBtn.hidden = false; nextBtn.focus(); });
        }
      }

      /* "Put the words in order": the words of a saying, mixed; tap them in order to build it (right to left). A wrong
         order is marked and stays to fix; "רמז" puts the next word in place; the answer only on asking, after two
         tries or clues. Counted with no wrong try and at most one clue. */
      function orderRound() {
        var item = pickOrderItem();
        var target = sayingWords(item), n = target.length;
        var tiles = ctx.shuffle(target.map(function (w, i) { return { w: w, i: i }; }));
        for (var tr = 0; tr < 20 && tiles.map(function (o) { return o.w; }).join(' ') === target.join(' '); tr++) tiles = ctx.shuffle(tiles);
        var slots = [], hints = 0, wrongs = 0, done = false; // slots: tile indexes, in reading order; locked = given by a hint
        var locked = 0;
        ctx.setStatus('המילים של הפתגם התבלבלו. סדרו אותן');
        var built = ctx.el('div', { class: 'pv-built', 'aria-label': 'הפתגם שבניתם' });
        var card = ctx.el('div', { class: 'pv-card' }, [built]);
        var tileBtns = tiles.map(function (o, k) {
          return ctx.el('button', { class: 'pv-word', type: 'button', onclick: function () { put(k); } }, o.w);
        });
        var words = ctx.el('div', { class: 'pv-words', 'aria-label': 'המילים' }, tileBtns);
        var hintBtn = ctx.el('button', { class: 'btn btn-secondary', type: 'button', onclick: hint }, 'רמז');
        var backBtn = ctx.el('button', { class: 'btn btn-secondary', type: 'button', 'aria-label': 'מחקו את המילה האחרונה', onclick: back }, '⌫ מחקו');
        var acts = ctx.el('div', { class: 'g-actions' }, [hintBtn, backBtn]);
        var solLink = ctx.el('button', { class: 'pv-sol', type: 'button', onclick: function () { if (!done) finish(true); } }, 'לא מצליחים? הראו לי את הפתגם');
        ctx.lastResort(solLink, hintBtn);
        var explain = ctx.el('div', { class: 'pv-explain', hidden: true, 'aria-live': 'polite' });
        var nextBtn = ctx.el('button', { class: 'btn btn-primary btn-lg', type: 'button', hidden: true, onclick: function () {
          nextBtn.disabled = true; nextRound();
        } }, round === ROUNDS ? 'לתוצאות' : 'הבנתי, ממשיכים');
        root.innerHTML = '';
        root.appendChild(ctx.el('div', { class: 'pv-wrap' }, [card, words, acts, solLink, explain, nextBtn]));
        // "לימוד הכללים" is never an order round (level 1); the next word, for tests
        root.__tutNext = function () {
          if (done) return null;
          var j = slots.length;
          for (var k = 0; k < tiles.length; k++) if (slots.indexOf(k) === -1 && tiles[k].w === target[j]) return tileBtns[k];
          return null;
        };
        draw();

        function draw(wrongAt) {
          built.innerHTML = '';
          for (var j = 0; j < n; j++) {
            (function (j) {
              var k = slots[j];
              var b = ctx.el('button', { class: 'pv-slot' + (k == null ? ' is-empty' : '') + (j < locked ? ' is-hint' : '') + (wrongAt && wrongAt[j] ? ' is-wrong' : ''),
                type: 'button', 'aria-label': k == null ? 'מקום ריק' : tiles[k].w + (j < locked ? '' : ', לחצו כדי להחזיר') }, k == null ? '' : tiles[k].w);
              b.disabled = done || k == null || j < locked;
              b.addEventListener('click', function () { take(j); });
              built.appendChild(b);
            })(j);
          }
          tileBtns.forEach(function (b, k) { b.classList.toggle('is-used', slots.indexOf(k) !== -1); b.disabled = done || slots.indexOf(k) !== -1; });
          backBtn.disabled = done || slots.length <= locked;
          hintBtn.disabled = done;
          if (done) { acts.hidden = true; words.hidden = true; solLink.hidden = true; }
        }
        function put(k) {
          if (done || slots.indexOf(k) !== -1 || slots.length >= n) return;
          ctx.sound('tap'); slots.push(k); draw();
          if (slots.length === n) check();
          else ctx.setStatus('סדרו את המילים של הפתגם');
        }
        function take(j) { // a word taken back: the ones after it close the gap
          if (done || j < locked || slots[j] == null) return;
          ctx.sound('tap'); slots.splice(j, 1); draw(); ctx.setStatus('סדרו את המילים של הפתגם');
        }
        function back() { if (slots.length > locked) take(slots.length - 1); }
        function check() {
          var wrongAt = {}, bad = 0;
          for (var j = 0; j < n; j++) if (tiles[slots[j]].w !== target[j]) { wrongAt[j] = true; bad++; }
          if (!bad) { finish(false); return; }
          wrongs++;
          ctx.sound('bad');
          draw(wrongAt);
          ctx.setStatus((bad === 1 ? 'מילה אחת לא במקום (באדום).' : bad + ' מילים לא במקום (באדום).') + ' לחצו עליהן כדי להחזיר אותן, וסדרו שוב');
          if (solLink.__lastResort) solLink.__lastResort();
        }
        function hint() {
          if (done) return;
          hints++;
          var j = locked;
          while (j < slots.length && tiles[slots[j]].w === target[j]) j++; // the first word not in its place
          if (j >= n) return;
          slots = slots.slice(0, j); // the words from there on go back
          for (var k = 0; k < tiles.length; k++) if (slots.indexOf(k) === -1 && tiles[k].w === target[j]) { slots.push(k); break; }
          locked = j + 1;
          ctx.sound('tap'); draw();
          ctx.setStatus('רמז: המילה ' + (j === 0 ? 'הראשונה' : 'ה-' + (j + 1)) + ' היא "' + target[j] + '"' + (j ? ' (והמילים שלפניה כבר במקום)' : ''));
          if (slots.length === n) check();
        }
        function finish(asked) {
          done = true;
          if (asked) { slots = []; target.forEach(function (w) { for (var k = 0; k < tiles.length; k++) if (slots.indexOf(k) === -1 && tiles[k].w === w) { slots.push(k); break; } }); }
          draw();
          card.innerHTML = ''; card.appendChild(document.createTextNode(item.t.split(BLANK).join(item.a)));
          var ok = !asked && !wrongs && hints <= 1;
          if (ok) correct++;
          explain.innerHTML = '';
          explain.className = 'pv-explain ' + (asked ? 'is-bad' : 'is-good'); // fixed by the player: green too (user: gentle after a fix)
          explain.appendChild(ctx.el('strong', { text: ok ? 'נכון! הפירוש:' : asked ? 'זה הפתגם. הפירוש:' : 'כל הכבוד, סידרתם את הפתגם! 👏 הפירוש:' }));
          explain.appendChild(document.createTextNode(item.m));
          explain.hidden = false;
          if (ok) ctx.setStatus('יפה!');
          else if (asked) ctx.setStatus('בפעם הבאה: חשבו על הפתגם כולו לפני שמסדרים');
          else { ctx.cheer('תיקנתם והצלחתם! בפעם הבאה ננסה ' + (wrongs ? 'בלי טעויות' : 'עם רמז אחד לכל היותר') + ', כדי שייספר'); nextBtn.textContent = 'ממשיכים ←'; }
          if (ok) { ctx.sound('good'); ctx.wait(Math.max(2200, ctx.readMs(item.m))).then(function () { if (!nextBtn.disabled) { nextBtn.disabled = true; nextRound(); } }); }
          else { nextBtn.hidden = false; nextBtn.focus(); }
        }
      }

      nextRound();
      return function cleanup() { root.innerHTML = ''; };
    }
  });
})();
