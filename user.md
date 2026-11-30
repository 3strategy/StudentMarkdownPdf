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

בדוגמת Hex החליפו את `MyProject` ב־`hex`. הגדירו פעם אחת את הנתיב לכלי לפי מיקומו במחשב הנוכחי. הפקודות הבאות בוחרות בעותק שבתיקיית `source\repos` אם הוא קיים, ואחרת בעותק שהותקן בסעיף 1.

```powershell
$exporter = Join-Path $env:USERPROFILE 'source\repos\StudentMarkdownPdf\export.mjs'
if (-not (Test-Path -LiteralPath $exporter)) {
    $exporter = Join-Path $env:USERPROFILE 'tools\StudentMarkdownPdf\export.mjs'
}
```

אם התקנתם את הכלי בתיקייה אחרת, עדכנו את הנתיב בשורת `$exporter`.

### א. ספר הפרויקט בעברית

הריצו משורש פרויקט ה־Android שבו נמצאים הפרקים שלכם. הקובץ הראשון לפי סדר השמות (למשל `00-cover.md`) ישמש כשער, ואחריו יופיע תוכן העניינים הלחיץ.

```powershell
node $exporter --folder docs/book --lang he --title "Hex" --toc --cover-first -o project-book.pdf
Invoke-Item -LiteralPath .\project-book.pdf
```

החליפו את `Hex` בשם הפרויקט שלכם. כדי לכלול גם נספח קוד, הוסיפו `--appendix .` לפני `-o`. במחשב נוסף נדרשים גם פרקי הספר וקובצי האיורים של פרויקט ה־Android. תיקיית `docs/book` שבעותק של כלי הייצוא מכילה את תבנית ההתחלה.

### ב. התיעוד הטכני של Hex באנגלית

הריצו מאותו שורש פרויקט. הפקודה מתחילה ב־`README.md`, שבו נמצאים הלוח המונפש ותרשים האימון. היא מוסיפה את מסמכי `docs` בסדר אלפביתי, ובהם `ARCHITECTURE.md` עם איור התא ושני תרשימי Mermaid. בחירת הקבצים ברמה הראשונה משאירה את פרקי הספר בעברית מחוץ לפלט, והסינון משמיט את הוראות הסוכן שב־`AGENTS.md`.

```powershell
$chapters = @(Get-ChildItem .\docs -File -Filter '*.md' |
    Where-Object Name -ne 'AGENTS.md' |
    Sort-Object Name |
    ForEach-Object FullName)

node $exporter README.md @chapters --lang en --title "Hex" --toc -o hex-docs.pdf
Invoke-Item -LiteralPath .\hex-docs.pdf
```

תוכן העניינים יופיע בתחילת התיעוד הטכני. הקישור **Play the illustrated sequence** שמתחת ללוח מוביל לשלושת עמודי ההדגמה. הכפתורים **Next** ו־**Previous** מאפשרים לעבור בין התורות גם בקורא PDF שאינו מקדם עמודים אוטומטית. האפשרות `--lang` קובעת את כיוון הקריאה ואת שפת הפקדים. שפת הפרקים נקבעת לפי הטקסט שכתבתם.

**הגרסה המקוצרת של Hex.** כדי להפיק את המדריך המאויר שמקושר ב־README, אפשר לצמצם את אותה בחירת מקורות לשני קבצים ולשלב את שלושת התרשימים בתוך הפרקים. הפקודה שומרת עותק חדש בשורש הפרויקט.

```powershell
node $exporter README.md docs/ARCHITECTURE.md --inline-diagrams 1,2,3 --margin-mm 15 --title "Hex | An illustrated field guide" -o hex-field-guide.pdf
```

| אפשרות | תפקיד |
| --- | --- |
| `--folder docs/book` | אוספת את קובצי ה־Markdown מהתיקייה ומתיקיות המשנה שלה |
| `--lang he` | מסדרת את הספר מימין לשמאל. לספר באנגלית השתמשו ב־`--lang en` |
| `--title` | קובעת את שם הפרויקט בכותרת העליונה של העמודים |
| `--toc --cover-first` | משאירה את הקובץ הראשון כשער ומציבה אחריו תוכן עניינים לחיץ. דרושים לפחות שני קובצי Markdown שנכללים בייצוא. לספר ללא שער השתמשו רק ב־`--toc` |
| `--appendix .` | מוסיפה נספח קוד וקובצי תצורה מתוך תיקיית הפרויקט. לתצוגה מקדימה קצרה אפשר להסיר אפשרות זו |
| `-o project-book.pdf` | שומרת את הקובץ בתיקיית הפרויקט |

לסדר ידני, צרו בתיקיית הפרויקט קובץ `chapters.txt` עם נתיב אחד בכל שורה, למשל `docs/book/00-cover.md`. סדר השורות קובע את סדר הפרקים. החליפו את `--folder docs/book` ב־`--list chapters.txt`.

## 4. בדקו לפני ההגשה

- פתחו את ה־PDF ובדקו את פרטי השער, כותרת הפרויקט ומספרי העמודים.
- לחצו על קישור בתוכן העניינים ובדקו שהוא מגיע לפרק ולמספר העמוד המוצג.
- ודאו שכל התמונות והתרשימים קריאים ושקובצי הטיוטה וההערות הפנימיות הושמטו.
- בדקו את הפרקים, הביבליוגרפיה וייחוס קטעי הקוד מול המחוון. עברו גם על נספח הקוד לפני ההגשה.
- אחרי תיקון בקובצי ה־Markdown, הריצו שוב את פקודת הייצוא. אם אתם מקבלים שגיאת הרשאה על קובץ ה־PDF, סגרו אותו ונסו שוב.

אם הייצוא נעצר בגלל תמונה חסרה, בדקו שהנתיב יחסי לקובץ ה־Markdown וששם הקובץ והסיומת תואמים. אם מתקבלת שגיאה על Chromium חסר, חזרו לתיקיית הכלי והריצו שוב `npx.cmd playwright install chromium`.

</div>
