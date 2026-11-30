# Student Markdown PDF

Export a set of Markdown chapters to one A4 PDF. The exporter supports Hebrew right-to-left layout, local images, tables, code blocks, linked notes at the end of each chapter, and Mermaid diagrams with automatic portrait or landscape pages. It prints the project title at the top and the page number at the bottom.

## Setup

Install Node.js 22 or newer. From the exporter folder, run these commands once. On Windows, use `npm.cmd` and `npx.cmd` if PowerShell blocks the npm scripts.

```sh
npm ci
npx playwright install chromium
```

## Export a project

Open a terminal in the **student project folder** so relative Markdown image links can reach assets anywhere in that project. Replace the path to `export.mjs` with its location on your computer.

```powershell
node "C:/tools/StudentMarkdownPdf/export.mjs" --folder docs --title "My project" --lang he --toc -o project-book.pdf
```

`--folder docs` includes Markdown files in that folder and its subfolders in path order. Number names such as `00-cover.md`, `01-contents-table.md`, and `02-introduction.md` to set the order. To omit a draft, rename it to start with **`skip-`**, for example `skip-03-draft.md`. The rule applies to every input mode and is case-insensitive.

For a custom order, use `--list chapters.txt` instead of `--folder docs`. Put one Markdown path per line, relative to the list file. You can also pass the chapter paths as command arguments.

`--toc` creates a clickable table of contents with final PDF page numbers from heading levels 1–3. Add `--cover-first` if the first Markdown file is a cover. The contents page will follow that file and list headings from the chapters and the source appendix.

Add `--appendix .` to append Java and Kotlin source, Android manifests and resource XML, Gradle scripts, and TOML files. Review the resulting appendix before submitting. Use `node "C:/tools/StudentMarkdownPdf/export.mjs" --help` for all options.

## Writing chapters

- Use `#`, `##`, and `###` for headings. Use ordinary Markdown images for school logos, screenshots, or diagrams. Image files should be inside the project.
- Use a fenced code block tagged `mermaid` for screen flows, UML class diagrams, or algorithm flowcharts.
- Use `[^source]` in the text and `[^source]: Note text` in the same file for a linked note.
- For a private working note, use an HTML comment or wrap it in `<div class="internal-only">…</div>` with a blank line before and after any Markdown inside the block.

## Israeli Android project book

Use the [Ministry of Education guide](https://meyda.education.gov.il/files/CSIT/Smartphones-Project.pdf) and your course rubric to write the cover and chapters. A first Markdown file can serve as the cover. Include the project coverage table, introduction and domain description, architecture, implementation, user guide, reflection, bibliography, and appendices. Write the source attributions in the Markdown and Javadoc as required by the guide.

Review the finished PDF against the guide and your course rubric before submission.
