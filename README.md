# Student Markdown PDF

Turn a folder of Markdown chapters into one A4 PDF for an Android project book.

**Writing your project book?** Copy the [Hebrew starter book](docs/book/) into your Android project and follow the student guide in [English](user.en.md) or [עברית](user.md).

| Feature | What appears in the PDF |
| --- | --- |
| Cover and contents | A student-written cover followed by a clickable table of contents with final page numbers |
| Hebrew and English | A Hebrew cover heading selects right-to-left layout. The cover heading also supplies the running title |
| Screenshots and diagrams | Local images and Mermaid diagrams, with automatic portrait or landscape diagram pages |
| Drafts and notes | Files named `skip-…` and internal notes are excluded. Published notes appear at the end of their chapter |
| Source appendix | Project Java, Kotlin, XML, Gradle scripts, Gradle properties, and TOML listings are included by default |

## Quick start

Requires Node.js 22 or newer. From the exporter directory, install dependencies and Chromium once.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
```

On Windows, add the **folder containing `md2pdf.cmd`** to your user `Path`. Open **Edit environment variables for your account**, select **Path → Edit → New**, and paste the exporter's folder path. Open a new terminal (restart Android Studio for its integrated terminal). From your Android project root, run:

```powershell
md2pdf
```

This scans `.\docs` and its subfolders and writes `project-book.pdf` in the current project. A file named `00-cover.md` and the chapters in its folder come first. Other Markdown files follow in path order. Folder scans skip `AGENTS.md` and `skip-*` drafts. To select just the Hebrew book in Hex, run `md2pdf --folder docs/book`.

The index follows the cover. Source listings come from the project root, skipping hidden and build directories. Use `--no-appendix` for a chapter preview, `--no-index` to omit the contents, or `--no-cover-first` to place the contents before the first chapter. Run `md2pdf --help` for other options. You can also invoke the same CLI directly with `node "C:/tools/StudentMarkdownPdf/export.mjs"`.

The exporter assembles and formats the material you write. Review the result against your course rubric and the [Ministry of Education Android project-book guide](https://meyda.education.gov.il/files/CSIT/Smartphones-Project.pdf).

To keep compact Mermaid diagrams beside their explanation, pass
`--inline-diagrams 1,3`. Indices start at one and follow document order.
Larger diagrams can keep their dedicated pages.

## Give an SVG a PDF replay

A student can follow a board game, circuit or sorting example one step at a
time. Embed a local SVG with ordinary Markdown image syntax. Set
`data-pdf-seconds` on its root and put each pose in a labelled, top-level
`<g data-pdf-frame="…">`. Keep shared artwork outside the frame groups.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" data-pdf-seconds="2">
  <title>A stone changes position</title>
  <path d="M20 20H80" stroke="gray"/>
  <g data-pdf-frame="Start at the left" display="none"><circle cx="20" cy="20" r="8"/></g>
  <g data-pdf-frame="Arrive at the right"><circle cx="80" cy="20" r="8"/></g>
</svg>
```

The final pose appears in the chapter. Its replay link opens consecutive
landscape pages with Previous, Next, Replay and Back to reading controls.
Readers can also turn pages with the arrow keys. In a presentation viewer
that honors PDF page durations, the frames advance automatically and hold on
the last pose. Each page prints as vector artwork when the SVG uses vectors.

For motion on the web, animate the groups with SVG or CSS and provide a
reduced-motion pose. The exporter disables animation and shows one labelled
group at a time. Draw each pose in its resting state so the PDF can reproduce it.
