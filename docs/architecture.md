# Architecture Notes

## Scope

This repository compares two Blogger theme versions and organizes detected differences. It is distinct from a static theme QA tool: it is a version comparison workflow, not a general-purpose validator.

## Categories

- Widgets
- Sections
- Includables
- Include calls
- HTML markup
- CSS
- JavaScript
- Blogger data and selected settings

## Structured comparison

- HTML records capture attributes, direct text, child tags, and a key derived from ID, name, class, or fallback position.
- CSS rules are extracted for simple `selector { declarations }` blocks and compared by property.
- Related nested HTML modifications can be grouped when their DOM paths are ancestor/descendant paths.
- The most-common category is calculated from final classified changes; ties are retained.

## Classification

- **Added:** a record appears only in the updated theme.
- **Deleted:** a record appears only in the original theme.
- **Modified:** a matched record has a different fingerprint.
- **Moved:** a removed and added record share category and fingerprint. This is heuristic.

## Initial non-goals

- Executing or emulating Blogger templates.
- Predicting exact runtime or visual impact.
- Full CSS parsing or JavaScript AST analysis.
- Uploading theme files to a remote service.
- Replacing manual testing in Blogger.