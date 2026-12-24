# Repository profile

Reinspect this repository on every curation run. This is the setup-time baseline.

## Authoring and rendering

- Notes are Markdown under `docs/notes/<subject>/`. There is one copy and no generated notes.
- Follow the formatting rules in `CONTRIBUTING.md`: `$...$` and `$$` formulas, 4-space list content, a blank line before lists.
- Notes use descriptive stable filenames, heading-first Markdown, lists, fenced code, and LaTeX. Front matter holds `tags: [...]`, as described in `CONTRIBUTING.md`; writers propose tags and whoever merges decides.
- Subject indexes such as `docs/notes/<subject>/index.md` are hand-maintained.

## Site and CI

- `mkdocs.yml` uses the ReadTheDocs theme customized in `theme/`, arithmatex with KaTeX, superfences, details, and a permalinked TOC. It has no explicit `nav`.
- `.github/workflows/docs.yml` runs the strict build and `check_formulas.mjs` on pull requests and on `main`, and deploys GitHub Pages from `main`.
- Images live beside their note, commonly in `docs/notes/<subject>/assets/`.
- No repository test directory, `AGENTS.md`, contributor guide, or existing Codex skill was present during setup.

## Validation

Run:

```bash
mkdocs build --strict --site-dir site
npm install --no-save katex@0.16.22
node check_formulas.mjs site
git diff --check
```

Use the existing repository `.venv` when available. Add or run other checks discovered on a future run.

## Remote

The local checkout uses `git@github.com:longhongc/robotics-engineering-notes.git` for fetch and push. Verify the remote and default branch before creating a branch or PR.
