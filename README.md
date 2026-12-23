# KERLION Theme Evolution Analyzer

<p align="center">
  <img src="assets/kerlion-theme-evolution-analyzer.jpg" alt="KERLION Theme Evolution Analyzer — Blogger XML theme comparison and analysis tool" width="100%">
</p>

A privacy-first, bilingual (English and Arabic) browser-based tool for comparing and analyzing Blogger XML theme versions. It organizes detected changes across Blogger structures, HTML markup, CSS, and JavaScript instead of presenting only raw line differences.

**Latest release:** v1.1.0  
**License:** MIT  
**Processing:** Local in the browser — theme files are not uploaded to a server.

## Features

- Compare two Blogger XML theme files.
- English and Arabic interface with automatic left-to-right and right-to-left layout direction.
- Open and use the application directly from index.html, including from a local file:// path.
- Validate XML parsing and the expected Blogger theme document root.
- Inspect widgets, sections, includables, include calls, HTML markup, CSS blocks, JavaScript blocks, and selected Blogger data/settings.
- Classify changes as **Added**, **Deleted**, **Modified**, or heuristically **Moved**.
- Inspect changed HTML attributes and CSS declarations as individual properties.
- Review grouped nested HTML changes and line-level code differences.
- Copy original/updated snippets and element paths directly from each result.
- See the most common change type, including tied results.
- Review original and updated snippets for detected changes.
- Filter by change type and theme area, and search visible results.
- Export the complete comparison as HTML or JSON.
- No backend, build step, package manager, or third-party runtime dependency.

## Run locally

1. Download or clone this repository.
2. Open index.html in a modern browser. The standalone JavaScript build works directly from your computer without a local server.
3. Select the original and updated Blogger XML files.
4. Select **Compare themes** and review the results.

The application loads assets/js/app-standalone.js, a browser-ready bundle that avoids ES module loading restrictions when opening the page through file://. The individual JavaScript modules remain in the repository as maintainable source files.

## Project structure

- index.html - application entry point.
- assets/css/style.css - responsive interface styles.
- assets/js/app-standalone.js - standalone browser build used by the page.
- assets/js/app.js - modular application source.
- assets/js/xml-parser.js - XML parsing helpers.
- assets/js/blogger-analyzer.js - Blogger structure analysis.
- assets/js/code-analyzer.js - HTML, CSS, and JavaScript block analysis.
- assets/js/comparison-engine.js - matching and change classification.
- assets/js/report-generator.js - HTML and JSON report generation.
- docs/developer-guide.md - developer guide.
- docs/architecture.md - architecture notes.
- CHANGELOG.md - release history.
- LICENSE - MIT License.

## How comparison works

Each XML document is parsed into a browser DOM. Analyzer modules extract structured records with a category, key, fingerprint, location, and snippet. For HTML markup, the identity key uses the element tag and its id when present; otherwise it uses the tag and name when present; otherwise it falls back to the parent path and sibling position among elements with the same tag. The class attribute is not part of the identity key, but it remains in the normalized attributes used by the record fingerprint, so a class change can be reported as a modification when the record is matched. The comparison engine matches records and classifies differences.

Move detection is heuristic: it pairs removed and added records in the same category when their fingerprints match. A move may not be recognized if content changes at the same time. Positional matching can also be ambiguous for repeated, unkeyed elements.

The tool does not execute scripts or evaluate Blogger expressions. Impact notes are review guidance, not runtime diagnostics and do not prove that a theme is broken or safe.

## Privacy and safety

- Files are read with the browser File API.
- The application does not send theme content to a remote server.
- XML is parsed as data; extracted scripts and expressions are never executed.
- Files larger than 15 MB are rejected to limit browser memory use.
- A successful comparison does not replace testing the theme in Blogger.

## Current limitations

- Matching is strongest when identifiers remain stable between theme versions.
- Some unkeyed HTML changes may appear as additions/deletions when surrounding markup is rearranged.
- CSS declarations are additionally parsed into simple selector/property records; complex nested at-rules and advanced CSS syntax are not fully parsed. JavaScript is still compared as complete script blocks.
- Blogger expressions and runtime dependencies are not evaluated.
- Impact notes cannot predict every visual or runtime consequence.
- No visual preview of either theme is provided.

## Browser support

Use a current browser with support for the File API, DOMParser, XMLSerializer, and modern JavaScript features.

## License

MIT. See LICENSE.

## Project links

- Website: https://www.kerlionvip.com
- GitHub: https://github.com/kerlion-com/kerlion-theme-evolution-analyzer
- Organization: https://github.com/kerlion-com

Built by **KERLION** for developers working with Blogger themes.
