# Student Markdown PDF

Turn a folder of Markdown chapters into one A4 PDF for an Android project book.

**Writing your project book?** Copy the [Hebrew starter book](docs/book/) into your Android project and follow the student guide in [English](user.en.md) or [עברית](user.md).

| Feature | What appears in the PDF |
| --- | --- |
| Cover and contents | A student-written cover followed by a clickable table of contents with final page numbers |
| Hebrew and English | Right-to-left layout with `--lang he`, plus a running project title and page numbers |
| Screenshots and diagrams | Local images and Mermaid diagrams, with automatic portrait or landscape diagram pages |
| Drafts and notes | Files named `skip-…` and internal notes are excluded. Published notes appear at the end of their chapter |
| Source appendix | Optional Java, Kotlin, Android XML, Gradle, and TOML listings |

## Quick start

Requires Node.js 22 or newer. From the exporter directory, install dependencies and Chromium once.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
```

From the Android project root, run the exporter. Replace the path to `export.mjs` with its location on your computer. The starter book has a cover, the project-book chapters, and a Mermaid screen-flow example that renders directly to the PDF.

```powershell
node "C:/tools/StudentMarkdownPdf/export.mjs" --folder docs/book --lang he --title "My project" --toc --cover-first -o project-book.pdf
```

Number filenames to set chapter order, or pass an ordered file list with `--list chapters.txt`. Add `--appendix .` to include source listings. Run `node "C:/tools/StudentMarkdownPdf/export.mjs" --help` for all options.

The exporter assembles and formats the material you write. Review the result against your course rubric and the [Ministry of Education Android project-book guide](https://meyda.education.gov.il/files/CSIT/Smartphones-Project.pdf).
