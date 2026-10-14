# העלאת פוקר שקרני ל־Vercel

הקוד בענף `vercel-ready` מותאם ל־Next.js על Vercel. המשחק משתמש ב־Supabase עבור התחברות באימייל וסיסמה ומסד נתונים PostgreSQL. אין צורך בחשבון ChatGPT כדי לשחק בגרסה הזו.

## 1. יצירת פרויקט Supabase

1. היכנס אל https://supabase.com/dashboard וצור פרויקט חדש.
2. תן לו שם, למשל `liars-poker`, בחר אזור ושמור את סיסמת מסד הנתונים אצלך.
3. המתן לסיום יצירת הפרויקט.
4. ב־Connect או Project Settings → API / API Keys, מצא:
   - Project URL — מתחיל ב־`https://` ומסתיים בדרך כלל ב־`.supabase.co`.
   - Publishable key — מתחיל ב־`sb_publishable_`.
   - Secret key — מתחיל ב־`sb_secret_`. זהו מפתח שרת סודי.

אם בפרויקט יש רק מפתחות ישנים: `anon` מתאים למשתנה Publishable ו־`service_role` מתאים למשתנה Secret. אין צורך להכניס את סיסמת מסד הנתונים ל־Vercel.

## 2. יצירת טבלת המשחק

1. פתח ב־Supabase את SQL Editor → New query.
2. העתק את כל תוכן [supabase/setup.sql](../supabase/setup.sql).
3. לחץ Run.
4. ודא שב־Table Editor קיימת הטבלה `game_state` עם שורה אחת, `id = 1`.

הקובץ מפעיל RLS ומונע גישה ישירה לטבלה ממשתמשי דפדפן. רק שרת המשחק קורא את כל הקלפים. אין להוסיף מדיניות SELECT ציבורית לטבלה. הרצה חוזרת של הקובץ אינה מאפסת את המשחק.

## 3. הגדרות המשתמשים

ב־Authentication → Sign In / Providers (או Providers, בהתאם לממשק):

- הפעל Email ו־Allow new users to sign up.
- השאר Confirm email פעיל.
- הגדר מינימום 8 תווים לסיסמה. האתר מקבל סיסמאות באורך 8–128 תווים.

האתר כולל הרשמה, התחברות, יציאה ואיפוס סיסמה. משתמשי גרסת ChatGPT Sites אינם מועתקים אוטומטית; בגרסת Vercel יוצרים חשבונות חדשים.

## 4. ייבוא הפרויקט ל־Vercel

1. פתח https://vercel.com/new והתחבר לחשבון GitHub שלך.
2. Import למאגר `ArikAx/Liars-poker`.
3. אם המאגר הפרטי אינו מופיע, הענק לאפליקציית Vercel ב־GitHub גישה למאגר הזה.
4. בחר:

| הגדרה | ערך |
|---|---|
| Framework Preset | Next.js |
| Production Branch | vercel-ready |
| Root Directory | שורש המאגר (`./`) |
| Node.js Version | 24.x |
| Install Command | npm ci |
| Build Command | npm run build |
| Output Directory | ברירת המחדל של Next.js — ללא Override |

`vercel.json` ו־`package.json` כבר מגדירים את המסגרת ופקודות הבנייה.

### משתני הסביבה

הוסף לפני Deploy את שלושת המשתנים, עם הערכים מאותו פרויקט Supabase:

| שם מדויק | ערך |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key, או anon הישן |
| `SUPABASE_SECRET_KEY` | Secret key, או service_role הישן |

הגדר לפחות ל־Production. אם גם Preview מופעל, עדיף פרויקט Supabase נפרד כדי שבדיקות לא ישנו משחק חי. אל תוסיף קידומת NEXT_PUBLIC למפתח הסודי. אל תעלה מפתחות ל־GitHub ואל תשלח אותם בצ׳אט.

אם מסך הייבוא אינו מאפשר לבחור ענף, לאחר יצירת הפרויקט היכנס ל־Settings → Environments → Production → Branch Tracking והגדר `vercel-ready`, ואז צור Deployment מהענף הזה. ניסיון בנייה אוטומטי מ־`main` הישן אינו הגרסה המוכנה ל־Vercel.

לחץ Deploy. בסיום העתק את כתובת הייצור הקבועה של הפרויקט, לדוגמה `https://YOUR-PROJECT.vercel.app` — לא כתובת פריסה זמנית עם מזהה commit.

## 5. כתובת האתר והחזרה מאימייל

ב־Supabase → Authentication → URL Configuration:

- Site URL: כתובת הייצור שלך, למשל `https://YOUR-PROJECT.vercel.app`.
- Redirect URLs: הוסף `https://YOUR-PROJECT.vercel.app/auth/confirm`.
- לפיתוח מקומי אפשר להוסיף `http://localhost:3000/auth/confirm`.

אם תחבר דומיין משלך, עדכן גם את Site URL וגם את Redirect URLs. תבניות האימייל הבאות מפנות תמיד ל־Site URL, ולכן פרויקט Supabase נפרד מומלץ לבדיקת Preview.

## 6. תבניות אימייל — נדרש לאישור חשבון ואיפוס סיסמה

ב־Authentication → Email → Templates (או Email Templates):

### Confirm signup

החלף את תוכן התבנית בקטע הבא:

```html
<h2 dir="rtl">ברוך הבא לפוקר שקרני</h2>
<p dir="rtl">לחץ כדי לאשר את כתובת האימייל ולהיכנס למשחק:</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=email">אישור חשבון</a></p>
```

### Reset password

```html
<h2 dir="rtl">איפוס סיסמה לפוקר שקרני</h2>
<p dir="rtl">לחץ כדי לבחור סיסמה חדשה:</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=recovery">בחירת סיסמה חדשה</a></p>
```

הנתיב `/auth/confirm` כבר קיים בקוד. הוא מאמת את הקישור ב־Supabase, שומר התחברות בעוגיות ומעביר למשחק או למסך בחירת סיסמה חדשה.

## 7. שליחת אימיילים לחברים

לשליחת מיילי אישור ואיפוס למשתמשים שאינם חברי צוות הפרויקט, הגדר Custom SMTP ב־Supabase Authentication. שירות האימייל המובנה של Supabase מיועד לבדיקה ומוגבל לכתובות צוות הפרויקט.

הזן את Host, Port, Username, Password וכתובת השולח שספק האימייל שלך מספק, ואמת את דומיין השליחה אם הספק דורש זאת. הגדרות SMTP נשמרות ב־Supabase, לא במשתני Vercel.

לבדיקה ראשונית של המשחק לפני SMTP: צור שני משתמשי בדיקה ב־Authentication → Users → Add user, עם סיסמה ואישור אימייל אוטומטי אם האפשרות זמינה. התחבר איתם באתר. בדיקה זו אינה מאמתת משלוח אימייל או שחזור סיסמה; יש לבדוק גם אותם לאחר חיבור SMTP.

## 8. בדיקה אחרי הפריסה

1. פתח את האתר ובדוק ״אימון״.
2. התחבר בשני מכשירים או בשני פרופילי דפדפן שונים.
3. הושב את שני המשתמשים בשולחן והתחל משחק.
4. בדוק שלכל אחד מוצגים רק הקלפים שלו, שהתורות מתעדכנים ושהחשיפה עובדת.
5. בדוק הרשמה ואישור באימייל ואחר כך ״שכחת סיסמה״.
6. בדוק התקנת PWA מהכתובת החדשה. באייפון: Safari → שיתוף → הוסף למסך הבית.

אייקון שהותקן מהכתובת הישנה ממשיך לפתוח את האתר הישן. יש להתקין מחדש מהכתובת של Vercel. אין מעבר אוטומטי של משתמשים, סשנים או מצב השולחן מהפריסה הישנה.

## אם משהו נכשל

| תסמין | בדיקה |
|---|---|
| שירות ההתחברות אינו זמין | בדוק URL ו־Publishable key ב־Vercel |
| אפשר להתחבר אבל השולחן אינו זמין | הרץ SQL ובדוק את Secret key מאותו פרויקט |
| email address not authorized | הגדר Custom SMTP או השתמש במשתמש בדיקה שאושר מראש |
| קישור אימייל מחזיר שגיאה | בדוק Site URL, התבנית, תוקף הקישור ושכבר לא השתמשת בו |
| השינוי במשתני הסביבה לא השפיע | בצע Redeploy אחרי שמירת המשתנים |
| המאגר לא מופיע בייבוא | בדוק הרשאת Vercel למאגר הפרטי ב־GitHub |

## מה כבר נבדק ומה עוד תלוי בהגדרה שלך

הבנייה המקומית של Next.js, בדיקות המשחק וה־PWA, ובדיקות הגנת בקשות נבדקות לפני העלאה. חיבור לפרויקט Supabase שלך, משלוח אימייל, משחק בין שני חשבונות אמיתיים והתקנה בטלפון דורשים את ההגדרות והבדיקה אחרי הפריסה.

מקורות להגדרות השירותים:
- https://vercel.com/docs/frameworks/full-stack/nextjs
- https://vercel.com/docs/environment-variables
- https://supabase.com/docs/guides/auth/server-side/creating-a-client
- https://supabase.com/docs/guides/getting-started/tutorials/with-nextjs
- https://supabase.com/docs/guides/auth/auth-smtp

הגרסה זמינה בענף נפרד ובבקשת מיזוג כדי להשאיר את תשתית Sites המקורית ב־main. אפשר לפרוס ישירות מ־vercel-ready; מיזוג ל־main אינו תנאי לפריסה.
