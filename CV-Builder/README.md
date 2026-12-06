# CV builder - Dr. Sandeep Gaikwad (V 1.0)

An offline CV, publication and document manager for academics. You type each CV entry once in a form, attach its proof documents, and export the finished CV to Word or PDF. Everything runs in the browser, with an SQLite database and no server, account or installation.

![Dashboard](docs/screenshots/03_dashboard.png)

## Features

- **CV sections with forms.** Education, Teaching Experience, Positions Held, Additional Responsibilities, Ph.D. Thesis Examined, Affiliations, Awards, Ph.D. Students, Resource Person, Events, Reviewer, Projects and more. The CV text is generated from the form fields, and you can still edit it.
- **One Publications page.** Journal articles, conference proceedings, book chapters, manuscripts, patents and copyrights are on one page.
  - A type drop-down filters the list, and the same choice changes the new-entry form.
  - Fields for ISSN, ISBN, impact factor, indexing (Scopus, WoS, SCI, UGC Care) and journal rank (Q1–Q4). These are added as tags automatically.
  - DOI search, and filling the fields from a DOI, through Crossref.
- **Counter widgets** above the filters in every section: totals, with and without documents, this year, per type and per index. Click one to filter.
- **Proof documents.** Drop files on any entry. They are copied into a `Documents` folder with unique names such as `doc-awards-2018.pdf`, and existing files are never overwritten. A Document Vault and a separate File Manager hold personal papers.
- **Profile & Contact.** Personal details (you choose where each one is printed), profile links, photo, declaration and citation metrics. Metrics can be fetched from OpenAlex, Semantic Scholar or Scopus, or typed in, and each card has a reset button.
- **Import a CV.** Upload a .docx, .pdf or .txt CV, or the Word template the app provides. Entries are sorted into sections, and you review them before they are added.
- **Export.** Word (.docx), PDF or print, with a live preview. You can use presets, choose sections and set a year range. Sections are numbered and counted, and a Brief Information table is calculated for you.
- **Document tools** (styled like iLovePDF/Smallpdf, with previews): Merge PDF, Split PDF, image resize and compress to a KB limit, PDF→JPG, JPG→PDF, PDF→Word, Word→PDF and JPG→Word. These run locally, and the results can be downloaded or saved to the File Manager.
- **Backup and restore:** a full backup zip (database + documents), the database alone, restore, or start with a blank database.

| Publications | Publication form |
|---|---|
| ![Publications](docs/screenshots/09_publications.png) | ![Publication form](docs/screenshots/11_publication_form.png) |

| Document tools | Split PDF |
|---|---|
| ![Tools](docs/screenshots/17_tools_home.png) | ![Split PDF](docs/screenshots/21_tool_split.png) |

| Export with preview | Import a CV |
|---|---|
| ![Export](docs/screenshots/16_export.png) | ![Import](docs/screenshots/15_import_preview.png) |

## Requirements

- **Google Chrome or Microsoft Edge** (recent version) on Windows, macOS or Linux. The app saves into a folder you choose through the File System Access API, which other browsers do not offer.
- Internet is needed only for the optional DOI search and citation fetch.

## Quick start

1. Download the repository (**Code → Download ZIP**) and unzip it to a permanent place, for example `D:\CV-Builder`.
2. Open `index.html` in Chrome or Edge.
3. Click **Choose application folder** and select the same `CV-Builder` folder. Allow the browser to view and edit files there.
4. The app creates `Documents/` and saves the database as `cv_database.sqlite` in that folder. Start adding entries, or use **Import CV / Template**.

After a browser restart, open **Settings & Backup** and click **Reconnect folder** once.

The full step-by-step guide, with screenshots, is in **[docs/User_Manual.pdf](docs/User_Manual.pdf)**.

## Blank database

The repository starts empty. On first open, the app creates a database with all sections and forms but no records. `database/cv_database_blank.sqlite` is the same empty database as a file. You can:

- load it in **Settings & Backup → Restore from a backup…**, or
- copy it into the app folder, rename it to `cv_database.sqlite`, choose that folder in the app, and answer **OK** when asked to load the database found there.

In the app, **Settings & Backup → Start with a blank database** empties the current database the same way. Take a backup first.

## Where the data is kept

| What | Where |
|---|---|
| Database (all entries and settings) | `cv_database.sqlite` in the folder you chose, plus a working copy in the browser (IndexedDB) |
| Uploaded documents | `Documents/doc-<section>-<year>[-n].<ext>` in the same folder |

Nothing is uploaded to any server. The online features send only a title, DOI or profile ID to Crossref, OpenAlex, Semantic Scholar or Scopus.

> **Keep your data out of GitHub.** `.gitignore` excludes `cv_database.sqlite` and the contents of `Documents/`. Do not commit them: they contain personal details and certificates.

## Project structure

```
CV-Builder/
├── index.html                  App page
├── app/
│   ├── store.js                SQLite storage, documents, folder access, backup
│   ├── forms.js                Entry forms and CV-text generators
│   ├── cvmodel.js              CV model, Brief Information, data checks, DOI helpers
│   ├── export.js               HTML preview, Word and PDF export
│   ├── importcv.js             CV import and Word template
│   ├── tools.js                Document tools (merge, split, convert, resize)
│   ├── ui.js                   Pages, menus and actions
│   ├── seed.js                 Section list used to create a new database
│   └── styles.css
├── lib/                        Third-party libraries (bundled, works offline)
├── database/
│   └── cv_database_blank.sqlite
├── docs/
│   ├── User_Manual.pdf
│   └── screenshots/
└── Documents/                  Your uploaded files (created by the app)
```

## Built with

| Library | Purpose | Licence |
|---|---|---|
| [Bootstrap 5](https://getbootstrap.com/) | Layout and components | MIT |
| [sql.js](https://github.com/sql-js/sql.js) | SQLite compiled to WebAssembly | MIT |
| [docx](https://github.com/dolanmiu/docx) | Word export | MIT |
| [pdfmake](https://pdfmake.github.io/) and [html-to-pdfmake](https://github.com/Aymkdn/html-to-pdfmake) | PDF export | MIT |
| [JSZip](https://stuk.github.io/jszip/) | Zip backups and exports | MIT |
| [PDF.js](https://mozilla.github.io/pdf.js/) | PDF previews, PDF→JPG, CV import | Apache-2.0 |
| [pdf-lib](https://pdf-lib.js.org/) | Merge and split PDF | MIT |
| [mammoth.js](https://github.com/mwilliamson/mammoth.js) | Reading Word files | BSD-2-Clause |
| Liberation Serif font | Font embedded in PDF export | SIL OFL 1.1 |

## Troubleshooting

| Problem | Solution |
|---|---|
| "No folder chosen", and uploads do nothing | Choose the application folder (Quick start, step 3). |
| "Folder disconnected" | Settings & Backup → **Reconnect folder**. |
| The folder button is missing or not supported | Use Chrome or Edge. |
| Data gone after clearing browser history | Choose the folder again and answer **OK** to load `cv_database.sqlite`, or restore a backup. |

More cases are covered in the manual.

## Author and copyright

**Dr. Sandeep V. Gaikwad**, svgaikwad1988@gmail.com

© 2026 Dr. Sandeep V. Gaikwad. All rights reserved.
