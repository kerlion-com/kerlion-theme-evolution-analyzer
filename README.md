# KERLION Theme Evolution Analyzer

A privacy-first, browser-based tool for comparing and analyzing Blogger XML theme versions. It organizes detected changes across Blogger structures, HTML markup, CSS, and JavaScript instead of presenting only raw line differences.

**Status:** Initial MVP implementation  
**Processing:** Local in the browser — theme files are not uploaded to a server.

## Features

- Compare two Blogger XML theme files.
- Validate XML parsing and the expected Blogger theme document root.
- Inspect widgets, sections, includables, include calls, HTML markup, CSS blocks, JavaScript blocks, and selected Blogger data/settings.
- Classify changes as **Added**, **Deleted**, **Modified**, or heuristically **Moved**.
- Review original and updated snippets for detected changes.
- Filter by change type and theme area, and search visible results.
- Export the complete comparison as HTML or JSON.
- No backend, build step, package manager, or third-party runtime dependency.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Select the original and updated Blogger XML files.
4. Select **Compare themes** and review the results.

The app uses JavaScript ES modules. If your browser restricts module loading from `file://`, run a static server in the project folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Project structure

```text
.
├── index.html
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── app.js
│       ├── blogger-analyzer.js
│       ├── code-analyzer.js
│       ├── comparison-engine.js
│       ├── report-generator.js
│       └── xml-parser.js
├── docs/
│   ├── architecture.md
│   └── developer-guide.md
├── CHANGELOG.md
└── LICENSE
```

## How comparison works

Each XML document is parsed into a browser DOM. Analyzer modules extract structured records with a category, key, fingerprint, location, and snippet. The comparison engine matches records and classifies differences.

Move detection is heuristic: it pairs removed and added records in the same category when their fingerprints match. A move may not be recognized if content changes at the same time. Positional matching can also be ambiguous for repeated, unkeyed elements.

The tool does not execute scripts or evaluate Blogger expressions. Impact notes are review guidance, not runtime diagnostics and do not prove that a theme is broken or safe.

## Attribution check\n\nThe page checks that the visible KERLION website credit link remains present and unchanged. If the check detects removal or alteration, it starts a 120-minute cooldown stored in that browser. This is a local deterrent only: because this is a public, client-side project, users can modify the source, disable JavaScript, or clear browser storage. It is not an enforceable access-control or anti-tampering system.\n\n## Privacy and safety

- Files are read with the browser File API.
- The application does not send theme content to a remote server.
- XML is parsed as data; extracted scripts and expressions are never executed.
- Files larger than 15 MB are rejected to limit browser memory use.
- A successful comparison does not replace testing the theme in Blogger.

## Current limitations

- Matching is strongest when identifiers remain stable between theme versions.
- Some unkeyed HTML changes may appear as additions/deletions when surrounding markup is rearranged.
- CSS and JavaScript are compared as complete `style` and `script` blocks, not parsed into rules, functions, or syntax trees.
- Blogger expressions and runtime dependencies are not evaluated.
- Impact notes cannot predict every visual or runtime consequence.
- No visual preview of either theme is provided.

## Browser support

Use a current browser supporting ES modules, the File API, `DOMParser`, and `XMLSerializer`.

## License

MIT. See [LICENSE](LICENSE).

## Project links

- Website: https://www.kerlionvip.com
- GitHub: https://github.com/kerlion-com/kerlion-theme-evolution-analyzer
- Organization: https://github.com/kerlion-com

Built by **KERLION** for developers working with Blogger themes.