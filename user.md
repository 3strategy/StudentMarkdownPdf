# הכנת ספר פרויקט מ־Markdown

[Read this guide in English](user.en.md)

<div dir="rtl">

המדריך מיועד לעבודה עם Android Studio ו־PowerShell ב־Windows. אפשר להפיק שני קבצים נפרדים מאותו פרויקט:

| מה רוצים לקרוא? | קובצי המקור בדוגמת Hex | קובץ הפלט |
| --- | --- | --- |
| ספר פרויקט בעברית, עם שער ותוכן עניינים | הפרקים הממוספרים שבתיקיית `docs/book` | `project-book.pdf` |
| התיעוד הטכני הקיים באנגלית, עם האיורים והתרשימים | `README.md` בשורש הפרויקט וקובצי Markdown ברמה הראשונה של `docs` | `hex-docs.pdf` |

## 1. התקנה חד־פעמית

1. התקינו [Node.js](https://nodejs.org/) בגרסה 22 ומעלה.
2. בקשו מהמורה גישה למאגר הפרטי או קובץ ZIP של הכלי. אם קיבלתם גישה והתקנתם Git, פתחו PowerShell והריצו את הפקודות הבאות.

```powershell
$toolsDir = Join-Path $env:USERPROFILE 'tools'
New-Item -ItemType Directory -Force $toolsDir | Out-Null
Set-Location $toolsDir
git clone https://github.com/3strategy/StudentMarkdownPdf.git
```

אם קיבלתם ZIP, חלצו אותו לתיקייה `tools\StudentMarkdownPdf` בתיקיית המשתמש שלכם, כך שהקבצים `export.mjs` ו־`package.json` יהיו ישירות בתוכה. בשני המקרים המשיכו עם הפקודות הבאות.

```powershell
Set-Location (Join-Path $env:USERPROFILE 'tools\StudentMarkdownPdf')
node --version
npm.cmd ci
npx.cmd playwright install chromium
```

מומלץ להוסיף ל־`Path` של המשתמש את **התיקייה שבה נמצא הקובץ `md2pdf.cmd`**. חפשו ב־Windows את **עריכת משתני הסביבה עבור החשבון שלך**. תחת משתני המשתמש בחרו **Path ← עריכה ← חדש**, הדביקו את הנתיב המלא לתיקיית הכלי ואשרו. פתחו חלון PowerShell חדש, או הפעילו מחדש את Android Studio כדי לעדכן את המסוף שלו. הריצו `md2pdf --help` כדי לבדוק שהפקודה זמינה.

## 2. הכינו את הפרקים בתיקיית הפרויקט

שלב זה מיועד לכתיבת ספר הפרויקט. אם הפרקים שלכם כבר קיימים, או אם אתם מייצאים את התיעוד הטכני בלבד, המשיכו לסעיף 3.

העתיקו את [תיקיית התבנית `docs/book`](docs/book/) מתיקיית הכלי לתיקיית `docs` בפרויקט ה־Android. אם אין תיקיית `docs`, צרו אותה תחילה. אם כבר יש לכם פרקים בתיקייה `docs/book`, העתיקו ממנה רק קבצים שחסרים לכם.

פתחו את הקבצים ב־Android Studio, מלאו את השער ואת הפרקים ושמרו אותם בקידוד UTF-8. ההנחיות שבתוך הערות Markdown מיועדות לעבודה על הספר ומוסתרות בייצוא. תמונות שתוסיפו יישמרו בתיקייה `images`.

```text
MyProject/
└── docs/
    └── book/
        ├── 00-cover.md
        ├── 01-project-coverage.md
        ├── 02-introduction.md
        ├── 03-architecture.md
        ├── 04-implementation.md
        ├── 05-user-guide.md
        ├── 06-reflection.md
        ├── 07-bibliography.md
        ├── 08-appendices.md
        ├── skip-draft.md
        └── images/
            ├── school-logo.png
            └── home-screen.png
```

- **שער.** ב־`00-cover.md` כללו את שם בית הספר והלוגו, שם הפרויקט, שם התלמיד ומספר תעודת הזהות, שם המנחה, שם החלופה ותאריך ההגשה.
- **טבלת תכולות.** ב־`01-project-coverage.md` רשמו את תכולות הפרויקט שמימשתם לפי המחוון. תוכן העניינים ייווצר אוטומטית מהכותרות.
- **סדר הפרקים.** הכלי ממיין לפי נתיב הקובץ. מספרים בתחילת השמות שומרים על הסדר הרצוי. כדי להוציא טיוטה מהספר, הוסיפו `skip-` ממש בתחילת שם הקובץ, למשל `skip-03-draft.md`.
- **כותרות.** התחילו כל פרק ב־`#`. השתמשו ב־`##` וב־`###` לתתי־פרקים שיופיעו בתוכן העניינים.
- **תמונות.** כתבו את הנתיב ביחס לקובץ שבו התמונה מופיעה. לדוגמה, מתוך `03-architecture.md` כתבו `![מסך הבית](images/home-screen.png)`.
- **הערות ותרשימים.** השתמשו ב־`<!-- הערה פנימית -->` להערה שתוסתר מה־PDF. להערה שתפורסם בסוף הפרק, כתבו `[^note]` בגוף הטקסט ו־`[^note]: תוכן ההערה` בשורה נפרדת באותו קובץ. ב־`03-architecture.md` כבר יש תרשים Mermaid שמופיע ב־PDF. הריצו ייצוא כדי לראות אותו, ואז החליפו את המסכים והחצים באלה של האפליקציה שלכם.

עבדו לפי המחוון שקיבלתם ולפי הדרישות לתוכן הפרקים, תרשימי מסכים ומחלקות, מקורות קוד ונספחים. [הנחיות משרד החינוך לכתיבת תיק פרויקט](https://meyda.education.gov.il/files/CSIT/Smartphones-Project.pdf)

## 3. הפיקו את קובץ ה־PDF

פתחו את חלון **Terminal** של Android Studio ובחרו PowerShell. ודאו שאתם בתיקיית הפרויקט הראשית, שבה נמצאים `app` ו־`settings.gradle` או `settings.gradle.kts`. אם פתחתם PowerShell בנפרד, עברו לתיקיית הפרויקט. הפקודה הבאה מתאימה לפרויקט בשם `MyProject` בנתיב ברירת המחדל.

```powershell
Set-Location (Join-Path $env:USERPROFILE 'AndroidStudioProjects\MyProject')
```

בדוגמת Hex החליפו את `MyProject` ב־`hex`. לאחר ההוספה ל־`Path`, הפקודה הבאה סורקת את כל קובצי ה־Markdown בתיקיית `docs` של הפרויקט הנוכחי ובתיקיות המשנה שלה. היא מדלגת על `AGENTS.md` ועל טיוטות ששמן מתחיל ב־`skip-`.

```powershell
md2pdf
```

### א. ספר הפרויקט בעברית

בפרויקט Hex יש בתיקיית `docs` גם תיעוד טכני באנגלית. כדי להפיק רק את הספר בעברית עם נספח הקוד, בחרו בתיקיית הפרקים שלו. הקובץ `00-cover.md` ישמש כשער, ואחריו יופיע תוכן העניינים הלחיץ.

```powershell
md2pdf --folder docs/book
Invoke-Item -LiteralPath .\project-book.pdf
```

הפקודה קוראת את פרקי הספר מתוך `docs/book` ושומרת את `project-book.pdf` בשורש הפרויקט. כותרת השער משמשת ככותרת הרצה. אם היא כוללת עברית, הספר מופק מימין לשמאל. נספח הקוד כולל אוטומטית קובצי Java, Kotlin, XML, תסריטי Gradle, קובצי הגדרות Gradle וקובצי TOML משורש הפרויקט. לכן גם במחשב נוסף הריצו את הכלי מתוך עותק של פרויקט ה־Android.

### ב. התיעוד הטכני של Hex באנגלית

הריצו מאותו שורש פרויקט. הפקודה מתחילה ב־`README.md`, שבו נמצאים הלוח המונפש ותרשים האימון. היא מוסיפה את מסמכי `docs` בסדר אלפביתי, ובהם `ARCHITECTURE.md` עם איור התא ושני תרשימי Mermaid. בחירת הקבצים ברמה הראשונה משאירה את פרקי הספר בעברית מחוץ לפלט, והסינון משמיט את הוראות הסוכן שב־`AGENTS.md`.

```powershell
$chapters = @(Get-ChildItem .\docs -File -Filter '*.md' |
    Where-Object Name -ne 'AGENTS.md' |
    Sort-Object Name |
    ForEach-Object FullName)

md2pdf README.md @chapters --lang en --title "Hex" --no-cover-first --no-appendix -o hex-docs.pdf
Invoke-Item -LiteralPath .\hex-docs.pdf
```

תוכן העניינים יופיע בתחילת התיעוד הטכני. הקישור **Play the illustrated sequence** שמתחת ללוח מוביל לשלושת עמודי ההדגמה. הכפתורים **Next** ו־**Previous** מאפשרים לעבור בין התורות גם בקורא PDF שאינו מקדם עמודים אוטומטית. האפשרות `--lang` קובעת את כיוון הקריאה ואת שפת הפקדים. שפת הפרקים נקבעת לפי הטקסט שכתבתם.

**הגרסה המקוצרת של Hex.** כדי להפיק את המדריך המאויר שמקושר ב־README, אפשר לצמצם את אותה בחירת מקורות לשני קבצים ולשלב את שלושת התרשימים בתוך הפרקים. הפקודה שומרת עותק חדש בשורש הפרויקט.

```powershell
md2pdf README.md docs/ARCHITECTURE.md --no-index --no-appendix --inline-diagrams 1,2,3 --margin-mm 15 --title "Hex | An illustrated field guide" -o hex-field-guide.pdf
```

| אפשרות | תפקיד |
| --- | --- |
| `--folder docs/book` | אוספת את קובצי ה־Markdown מהתיקייה ומתיקיות המשנה שלה |
| `--lang he` | מסדרת את הספר מימין לשמאל. לספר באנגלית השתמשו ב־`--lang en` |
| `--title` | קובעת את שם הפרויקט בכותרת העליונה של העמודים |
| `--no-index` | משמיטה את תוכן העניינים |
| `--no-cover-first` | מציבה את תוכן העניינים לפני הפרק הראשון וכוללת בו גם את כותרות הפרק |
| `--no-appendix` | משמיטה את נספח הקוד לתצוגה מקדימה קצרה |
| `--appendix DIR` | בוחרת תיקייה אחרת כמקור לקובצי הנספח |
| `-o project-book.pdf` | שומרת את הקובץ בתיקיית הפרויקט |

לסדר ידני, צרו בתיקיית הפרויקט קובץ `chapters.txt` עם נתיב אחד בכל שורה, למשל `docs/book/00-cover.md`. סדר השורות קובע את סדר הפרקים. הריצו `md2pdf --list chapters.txt`.

## 4. בדקו לפני ההגשה

- פתחו את ה־PDF ובדקו את פרטי השער, כותרת הפרויקט ומספרי העמודים.
- לחצו על קישור בתוכן העניינים ובדקו שהוא מגיע לפרק ולמספר העמוד המוצג.
- ודאו שכל התמונות והתרשימים קריאים ושקובצי הטיוטה וההערות הפנימיות הושמטו.
- בדקו את הפרקים, הביבליוגרפיה וייחוס קטעי הקוד מול המחוון. עברו גם על נספח הקוד לפני ההגשה.
- אחרי תיקון בקובצי ה־Markdown, הריצו שוב את פקודת הייצוא. אם אתם מקבלים שגיאת הרשאה על קובץ ה־PDF, סגרו אותו ונסו שוב.

אם הייצוא נעצר בגלל תמונה חסרה, בדקו שהנתיב יחסי לקובץ ה־Markdown וששם הקובץ והסיומת תואמים. אם מתקבלת שגיאה על Chromium חסר, חזרו לתיקיית הכלי והריצו שוב `npx.cmd playwright install chromium`.

</div>
