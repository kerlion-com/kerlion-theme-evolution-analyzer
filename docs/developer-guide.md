# Developer Guide

## Architecture

This is a static JavaScript ES module project. It has no build pipeline or package manager.

| Module | Responsibility |
| --- | --- |
| `app.js` | File selection, interaction, rendering, filters, exports |
| `xml-parser.js` | XML parsing and shared DOM helpers |
| `blogger-analyzer.js` | Blogger structures and references |
| `code-analyzer.js` | HTML elements and CSS/JavaScript blocks |
| `comparison-engine.js` | Matching, difference classification, impact hints |
| `report-generator.js` | JSON and self-contained HTML reports |

## Data flow

1. The File API reads both selected files in the browser.
2. DOMParser parses each file as XML.
3. The parser checks the document root.
4. Analyzer modules extract structured records.
5. The comparison engine matches records and generates changes.
6. The UI renders results and applies local filters.
7. Export functions create downloadable report files.

## Record model

```js
{
  key: "stable-or-derived-identifier",
  label: "Human-readable label",
  category: "Widgets",
  source: "Blogger widget",
  path: "/html/body/section#main/widget#Blog1",
  fingerprint: "serialized comparison payload",
  snippet: "<b:widget ...>...</b:widget>"
}
```

Prefer stable identifiers. Derived positional keys can be less reliable when surrounding markup changes.

## Adding a category

1. Add a collector to the appropriate analyzer module.
2. Return records using the shared record shape.
3. Add a category impact hint in `comparison-engine.js`.
4. Add the category to the filter ordering in `app.js`.
5. Verify that the category appears in the UI and exported reports.

## Attribution cooldown\n\nThe app checks the footer KERLION credit link and starts a local 120-minute cooldown if it is removed or changed. The expiry timestamp is stored in localStorage. This is intentionally described as a deterrent, not a security boundary: static client-side code cannot enforce a tamper-proof ban because the person running the copy controls its source and browser storage. A trusted server would be required for enforceable bans.\n\n## Security and privacy requirements

- Treat theme files as untrusted data.
- Escape dynamic values before rendering; never insert raw file content into HTML.
- Never execute extracted scripts, event handlers, or Blogger expressions.
- Do not add network uploads or remote processing.
- Generate report downloads locally.
- Keep the file-size limit and useful parse errors.

## Validation checklist

- Valid Blogger-like XML parses.
- Empty, malformed, and non-HTML-root XML is rejected.
- Both files are required.
- Added, deleted, modified, and heuristic move cases are represented.
- Filters do not mutate the underlying report.
- HTML and JSON exports contain all comparison results.
- Special characters in snippets remain text, not executable markup.
- The app runs as a static site without a build step.