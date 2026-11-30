# הכנת ספר פרויקט מ־Markdown

<div dir="rtl">

המדריך מיועד לתלמידים שעובדים עם Android Studio ו־PowerShell ב־Windows. בסוף התהליך יהיה לכם קובץ בשם `project-book.pdf` בתיקיית הפרויקט.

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

צרו את התיקייה `docs/book` בתוך פרויקט ה־Android. שמרו בה את פרקי הספר כקובצי Markdown בקידוד UTF-8. כך אפשר לסדר אותם.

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
- **הערות ותרשימים.** השתמשו ב־`<!-- הערה פנימית -->` להערה שתוסתר מה־PDF. להערה שתפורסם בסוף הפרק, כתבו `[^note]` בגוף הטקסט ו־`[^note]: תוכן ההערה` בשורה נפרדת באותו קובץ. לתרשים Mermaid פתחו בלוק קוד עם שלושה גרשים הפוכים ואחריהם `mermaid`.

עבדו לפי המחוון שקיבלתם ולפי הדרישות לתוכן הפרקים, תרשימי מסכים ומחלקות, מקורות קוד ונספחים. [הנחיות משרד החינוך לכתיבת תיק פרויקט](https://meyda.education.gov.il/files/CSIT/Smartphones-Project.pdf)

## 3. הפיקו את קובץ ה־PDF

פתחו את חלון **Terminal** של Android Studio ובחרו PowerShell. ודאו שאתם בתיקיית הפרויקט הראשית, שבה נמצאים `app` ו־`settings.gradle` או `settings.gradle.kts`. אם פתחתם PowerShell בנפרד, עברו לתיקיית הפרויקט. הפקודה הבאה מתאימה לפרויקט בשם `MyProject` בנתיב ברירת המחדל.

```powershell
Set-Location (Join-Path $env:USERPROFILE 'AndroidStudioProjects\MyProject')
```

החליפו את הכותרת בשם הפרויקט שלכם והריצו את הפקודות הבאות.

```powershell
$exporter = Join-Path $env:USERPROFILE 'tools\StudentMarkdownPdf\export.mjs'
node $exporter --folder docs/book --lang he --title "שם הפרויקט" --toc --cover-first --appendix . -o project-book.pdf
Invoke-Item -LiteralPath .\project-book.pdf
```

אם התקנתם את הכלי בתיקייה אחרת, עדכנו את הנתיב בשורת `$exporter`.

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
