# Contributing

This guide is for every contributor: people, ChatGPT, Codex, Claude, and any other agent. Writing should be easy; fitting a note into the collection happens when it is [merged](#merging).

## Writing a note

1. **Search for related notes first**, so you know what is already here. Then write a new note or extend an existing one, whichever suits the topic. Some overlap is fine.
2. **Add or edit Markdown files in `docs/notes/<subject>/`**, with images in the `assets/` folder there. Pick the subject that seems closest; the final category is decided when merging. Name new files in lowercase with hyphens, like `positive-definite-matrix.md`.
3. **Open a pull request** from a new branch. Mention the related notes you found, and any overlap, open question, or suggested link, in the description or a comment.

You can also propose [tags](#tags). Whoever merges the note makes the final choice.

The structure, length, tone, and style of a note are up to the writer. Only the formatting below is fixed, because the site needs it.

## Formatting

- **Headings:** start with one `# Title`, then use `##` and `###` for sections.
- **Formulas:** use `$...$` inside text. For a displayed formula, put `$$` on its own line before and after it, with a blank line around the block. Do not use `\(...\)` or `\[...\]`.
- **Long formulas:** split them over several lines, for example with `aligned`. About 60 characters of rendered math fit on one line.
- **Lists:** leave a blank line before a list, and indent formulas and nested lists inside an item by 4 spaces per level.
- **Links and images:** use relative paths, like `[KKT](../optimization/lagrangian-duality-and-kkt.md)` and `![description](assets/name.png)`. Dark mode inverts images; put `photo` in the file name of a photograph to prevent that.

Example:

````markdown
# Quadratic Functions and Their Minimum

A quadratic cost appears in least squares and in optimal control. This note
shows when it has a unique minimum.

## Setup

Let $Q \in \mathbb{R}^{n \times n}$ be symmetric, and define

$$
f(x) = \tfrac12 x^T Q x - b^T x.
$$

There are two cases:

- If $Q$ is positive definite, the minimum is unique:

    $$
    x^* = Q^{-1} b.
    $$

- Otherwise, the minimum may not exist or may not be unique.

## Takeaway

Positive definiteness of $Q$ guarantees a unique minimum.
````

## Tags

Subjects are folders, so each note has one. Tags connect notes across subjects, in the site's article menu and knowledge graph. They go at the very top of the file, before the title:

```yaml
---
tags: [least-squares, projection]
---
```

- Tag a concept that the note explains or derives, not one that it only mentions.
- Look for an existing tag first, in the menu or with `grep -rh '^tags:' docs/notes`. The list is open: propose a new tag when none fits.
- Use lowercase words with hyphens, and one concept per tag.
- One to four tags are usually enough. Do not repeat the subject's name.

## Checks

Every pull request is built and checked automatically for formulas that do not render, missing images, and broken links between notes. To run the same checks yourself:

```bash
pip install -r requirements.txt               # once
npm install --no-save katex@0.16.22           # once
mkdocs build --strict --site-dir site
node check_formulas.mjs site
mkdocs serve                                  # preview at http://localhost:8000
```

## Merging

Merging to `main` publishes the site, so merge only when the owner asks. This is where a note is fitted into the collection:

- Compare it with related notes and the discussion in the pull request. Decide whether to keep both, combine them, or move parts, and agree on larger changes with the owner.
- Decide the note's subject and its [tags](#tags), starting from what the writer proposed. Move the file, with its images, if another subject fits better; create a new subject when needed. Now and then, split a tag that has grown too broad or merge two that overlap.
- Add links between related notes, usually under `## Related material`. One direction is enough: the other note shows it under “Linked from”. List a new note in its subject's `index.md`.
- Check that the math is right, that the `build` check passes, and that no existing content was lost by accident.
- Keep the folder and file name of notes that are already published, because they are part of the page address. If one must change, add its old place to the top of the file, like `moved_from: control/old-name`, and the old address will forward to the new one.

## Learning issues

Learning discussions can be saved as GitHub issues and turned into notes later. See the [learning-issue workflow](docs/learning-issue-workflow.md). The issue keeps the discussion; `docs/notes/` holds the finished notes.

## Maintaining the site

- `mkdocs.yml`: MkDocs configuration.
- `hooks.py`: collects tags and links for the menu, the “Linked from” lists and the knowledge graph (`docs/graph.md`, `theme/js/graph.js`), and forwards the old addresses of moved notes.
- `theme/`: site design on top of the MkDocs `readthedocs` theme (layout, fonts, dark mode, hideable menu). `breadcrumbs.html`, `404.html` and `search.html` are adapted copies of the MkDocs 1.6.1 files; recheck them when upgrading MkDocs. Exceptions to dark-mode image inversion are in `theme/css/dark.css`.
- `draw_graph.mjs`: draws the graph picture in the README. Every publish redraws it, so the README needs no change for a new note.
- `check_formulas.mjs`: checks that every formula in the built site renders.
- `.github/workflows/docs.yml`: builds and checks pull requests, and publishes `main`.

Note-only pull requests should not change these files.
