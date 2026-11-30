# Build your Android project book from Markdown

[קראו את המדריך בעברית](user.md)

This guide uses Android Studio and PowerShell on Windows. You’ll export a file named `project-book.pdf` in your Android project folder.

## 1. Install the exporter

Install [Node.js](https://nodejs.org/) version 22 or newer. Ask your teacher for access to the private GitHub repository or for a ZIP of the exporter.

If you have repository access and Git installed, open PowerShell and run:

```powershell
$toolsDir = Join-Path $env:USERPROFILE 'tools'
New-Item -ItemType Directory -Force $toolsDir | Out-Null
Set-Location $toolsDir
git clone https://github.com/3strategy/StudentMarkdownPdf.git
```

If you received a ZIP, extract it to `tools\StudentMarkdownPdf` in your Windows user folder. Check that `export.mjs` and `package.json` are directly inside that folder.

From PowerShell, install the dependencies and Chromium once:

```powershell
Set-Location (Join-Path $env:USERPROFILE 'tools\StudentMarkdownPdf')
node --version
npm.cmd ci
npx.cmd playwright install chromium
```

On Windows, add the folder containing `md2pdf.cmd` to your user `Path`. Open **Edit environment variables for your account**, select **Path → Edit → New**, and paste the folder path. Open a new PowerShell window, or restart Android Studio for its terminal. Run `md2pdf --help` to verify the setup.

## 2. Copy the starter book and write your chapters

Copy the [starter `docs/book` folder](docs/book/) from the exporter into the `docs` folder of your Android project. Create `docs` first if needed. You should end up with `docs/book/00-cover.md` in your Android project. If you already have a book folder, copy across only the files you need.

The starter is in Hebrew. To write an English book, replace the starter headings and text with your own English content and export with `--lang en`. Save your Markdown files as UTF-8.

| File | What to include |
| --- | --- |
| `00-cover.md` | Project title, school name and logo, student name and ID, supervisor, specialization, and submission date |
| `01-project-coverage.md` | The features you implemented, mapped to your course rubric |
| `02-introduction.md` | Background, audience, research, challenges, and the problem domain |
| `03-architecture.md` | Screens, screenshots, navigation, and class relationships |
| `04-implementation.md` | Project components, important classes and operations, and data storage |
| `05-user-guide.md` | Installation, app usage, messages and limitations, and tested devices or versions |
| `06-reflection.md` | What you learned, how you handled difficulties, and what you would change |
| `07-bibliography.md` | Sources and code attribution |
| `08-appendices.md` | Any supplementary material you want to include |

- **Chapter order.** Keep the numeric prefixes to control the order. To hide a draft, add `skip-` at the very start of its filename, for example `skip-03-draft.md`.
- **Headings.** Use `#` for chapter titles and `##` or `###` for sections. These three levels appear in the generated contents.
- **Images.** Save screenshots or the school logo in `docs/book/images`. In a chapter, write a path relative to that Markdown file, for example `![Home screen](images/home-screen.png)`.
- **Mermaid.** Export the starter once to see the screen-flow diagram from `03-architecture.md`. Then replace its sample screen names and arrows with your own.
- **Notes.** Use `<!-- working note -->` to leave a note that stays in the Markdown. To create a linked note at the end of the chapter, write `[^note]` in the text and `[^note]: Your note` on its own line in the same file.

Use your course rubric to check the requirements for each chapter, including diagrams, source attribution, and code appendices. [Ministry of Education project-book guide (Hebrew)](https://meyda.education.gov.il/files/CSIT/Smartphones-Project.pdf)

## 3. Export and open the PDF

In Android Studio, open **Terminal** and select PowerShell. Run the export from your Android project root, the folder containing `app` and `settings.gradle` or `settings.gradle.kts`. If you opened PowerShell separately and your project is named `MyProject` in the default location, switch to it with:

```powershell
Set-Location (Join-Path $env:USERPROFILE 'AndroidStudioProjects\MyProject')
```

The command reads Markdown recursively from `.\docs` in the current project, inserts a clickable index after the cover, and includes source listings from the project root. If your project also has other documentation and you want just the book chapters, use `md2pdf --folder docs/book`.

```powershell
md2pdf
Invoke-Item -LiteralPath .\project-book.pdf
```

| Option | What it does |
| --- | --- |
| `--folder docs/book` | Includes Markdown chapters in the book folder and its subfolders |
| `--lang he` | Sets Hebrew headings for generated sections and right-to-left layout. Use `--lang en` for an English book |
| `--title "My project"` | Sets the project title in the running page header |
| `--no-index` | Omits the clickable contents page |
| `--no-cover-first` | Places the contents before the first chapter and includes that chapter in the index |
| `--no-appendix` | Omits the default Java, Kotlin, XML, Gradle, and TOML listings for a shorter preview |
| `--appendix DIR` | Reads the source listings from another directory |
| `-o project-book.pdf` | Saves the output in your current folder |

To specify the chapter order yourself, create `chapters.txt` in the Android project root with one relative Markdown path per line, such as `docs/book/00-cover.md`. Run `md2pdf --list chapters.txt`.

## 4. Check the book before submitting

- Check the cover details, running header, and page numbers.
- Click a contents entry and confirm it opens the heading at the page number shown.
- Check that screenshots and diagrams are legible and that drafts and working notes are absent.
- Check chapter content, citations, and the source appendix against your course rubric.

After editing the Markdown, run the export again. If the exporter reports a permissions error on the output file, close the PDF and retry. If it reports a missing image, check the relative path, filename, and extension. If Chromium is missing, return to the exporter folder and run `npx.cmd playwright install chromium` again.
