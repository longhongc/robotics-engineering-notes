"""MkDocs hooks: note tags, "Linked from" lists, the knowledge graph, and forwarding of moved notes.

A note's front matter can hold `tags: [one, two]` and, after a move, `moved_from: old/folder/name`.
"""
import json
import logging
import posixpath
import re
from collections import defaultdict
from pathlib import Path

log = logging.getLogger("mkdocs.hooks.notes")  # warnings fail the strict build
# Dot colors in the knowledge graph. A new subject gets a spare color until it is added here.
COLORS = {
    "linear-algebra": "#3b8fd0", "optimization": "#e08a2c", "control": "#3fa66b",
    "probability": "#a06cd5", "modeling": "#d0525f", "trajectory-generation": "#1fa8a8",
}
SPARE_COLORS = ["#b08d1e", "#c65fa8", "#7a8f2a", "#6b7fd7"]
graph = {}
moved = {}


def on_nav(nav, config, files):
    """Leave the graph page out of the Previous/Next chain."""
    for page in nav.pages:
        if page.file.src_uri == "graph.md":
            before, after = page.previous_page, page.next_page
            if before:
                before.next_page = after
            if after:
                after.previous_page = before
            page.previous_page = page.next_page = None
    return nav


def note_tags(page):
    tags = page.meta.get("tags") or []
    if not isinstance(tags, list) or not all(re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", str(t)) for t in tags):
        log.warning("%s: tags must look like [least-squares, projection]", page.file.src_uri)
        return []
    return tags


def plain(title):
    """A title for the graph, which cannot show formulas."""
    title = re.sub(r"\\[()]|\$", "", title).replace(r"\lambda", "λ").replace("^{-1}", "⁻¹").replace("^T", "ᵀ")
    return re.sub(r"\^\{(\w+)\}", r"^\1", title)


def on_env(env, config, files):
    notes = {
        f.src_uri: f.page for f in files.documentation_pages()
        if f.src_uri.startswith("notes/") and f.name != "index"
    }
    by_tag, links_to, linked_from = defaultdict(list), defaultdict(set), defaultdict(set)
    moved.clear()
    for uri, page in notes.items():
        for tag in note_tags(page):
            by_tag[tag].append(page)
        for href in re.findall(r"\]\(([^)#\s]+\.md)", page.markdown):
            target = posixpath.normpath(posixpath.join(posixpath.dirname(uri), href))
            if target in notes and target != uri:
                links_to[uri].add(target)
                linked_from[target].add(uri)
        if page.meta.get("moved_from"):
            moved[f"notes/{page.meta['moved_from']}/"] = page.url

    def title(page):
        return page.title.lower()

    env.globals["tag_list"] = [(tag, sorted(by_tag[tag], key=title)) for tag in sorted(by_tag)]
    # Only notes that this note does not link to itself.
    env.globals["linked_from"] = {
        uri: sorted((notes[u] for u in linked_from[uri] - links_to[uri]), key=title) for uri in notes
    }
    used = {uri.split("/")[1] for uri in notes}
    colors = {s: c for s, c in COLORS.items() if s in used}
    for i, subject in enumerate(sorted(used - set(COLORS))):
        colors[subject] = SPARE_COLORS[i % len(SPARE_COLORS)]
    graph.update(
        colors=colors,
        nodes=[
            dict(id=uri, title=plain(p.title), url=p.url, subject=uri.split("/")[1], tags=note_tags(p))
            for uri, p in notes.items()
        ],
        links=sorted({tuple(sorted((a, b))) for a in links_to for b in links_to[a]}),
    )
    return env


def on_post_build(config):
    site = Path(config["site_dir"])
    (site / "graph.json").write_text(json.dumps(graph, ensure_ascii=False), encoding="utf-8")
    for old, new in moved.items():
        page = site / old / "index.html"
        if page.exists():
            log.warning("moved_from points at an existing page: %s", old)
            continue
        target = posixpath.relpath(new, old) + "/"
        page.parent.mkdir(parents=True, exist_ok=True)
        page.write_text(
            f'<!doctype html><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="{config["site_url"]}{new}">'
            f'<meta http-equiv="refresh" content="0; url={target}"><script>location.replace("{target}"+location.hash)</script>'
            f'<p>This note has <a href="{target}">moved</a>.</p>\n',
            encoding="utf-8",
        )
