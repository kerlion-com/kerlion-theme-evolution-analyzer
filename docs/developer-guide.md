# Developer Guide

## Architecture

This is a static JavaScript application with a standalone browser bundle. It has no build pipeline, package manager, or server requirement.

| Module | Responsibility |
| --- | --- |
| `app.js` | Modular source for file selection, interaction, rendering, filters, and exports |
| `app-standalone.js` | Browser-ready bundle used by `index.html`; works from `file://` without ES module loading |
| `xml-parser.js` | XML parsing and shared DOM helpers |
| `blogger-analyzer.js` | Blogger structures and references |
| `code-analyzer.js` | HTML elements and CSS/JavaScript blocks |
| `comparison-engine.js` | Matching, difference classification, impact hints |
| `report-generator.js` | JSON and self-contained HTML reports |

## Data flow

1. The standalone script loads with `defer`, including when the page is opened from `file://`.
2. The File API reads both selected files in the browser.
3. DOMParser parses each file as XML.
4. The parser checks the document root.
5. Analyzer modules extract structured records.
6. The comparison engine matches records and generates changes.
7. The UI renders results and applies local filters.
8. Export functions create downloadable report files.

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

## Smart comparison details

- HTML records include normalized attributes, direct text, child element names, and identity keys derived from the element tag plus ID, then tag plus name, then parent path plus sibling position among elements with the same tag. The class attribute is not part of the identity key; it remains in the normalized attributes in the fingerprint, so a class change can be reported as a modification when the record is matched.
- Simple CSS selector blocks are parsed into declaration records. Complex CSS syntax and nested at-rules are outside the current parser scope.
- Modified HTML and CSS records can include structured `details` objects for property-level changes.
- The UI provides copy actions for code snippets and paths, highlighted old/new lines, and a most-common change summary.
- The standalone bundle must be regenerated from the source modules after source changes so direct `file://` execution stays in sync.

## Adding a category

1. Add a collector to the appropriate analyzer module.
2. Return records using the shared record shape.
3. Add a category impact hint in `comparison-engine.js`.
4. Add the category to the filter ordering in `app.js`.
5. Verify that the category appears in the UI and exported reports.

## Security and privacy requirements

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