# Changelog

All notable project changes are documented here.

## [1.0.0] - 2026-12-23

### Added
- Browser-based comparison of two Blogger XML theme versions.
- Analysis of Blogger widgets, sections, includables, include calls, and selected Blogger data/settings.
- HTML markup, CSS block, and JavaScript block comparison.
- Added, deleted, modified, and heuristic moved classifications.
- Original and updated code snippets for detected changes.
- Search and filters for change types and theme areas.
- HTML and JSON report downloads.
- English and Arabic interface with RTL support.

### Improved
- Standalone browser bundle supports opening index.html directly from the local filesystem.
- Refined comparison result cards with more readable typography and improved spacing.
- Theme files are processed locally in the browser without a backend or third-party runtime dependency.

### Notes
- Move detection is heuristic and may not identify moves when the content changes at the same time.
- CSS and JavaScript are compared as complete blocks rather than parsed into individual rules or functions.
- Runtime behavior and Blogger expressions are not evaluated.
