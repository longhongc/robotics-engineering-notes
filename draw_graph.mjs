#!/usr/bin/env node
// Draws the knowledge graph as pictures for the README: graph-light.svg and graph-dark.svg.
// Reads graph.json from the built site and writes the pictures beside it.
// usage: npm install --no-save d3-force@3.0.0 && node draw_graph.mjs site
import fs from 'node:fs';
import path from 'node:path';
import * as d3 from 'd3-force';

const site = process.argv[2] ?? 'site';
const { nodes: notes, links: pairs, colors } = JSON.parse(fs.readFileSync(path.join(site, 'graph.json'), 'utf8'));
const WIDTH = 1200, HEIGHT = 640, LEGEND = 64, MARGIN = 36;
const FONT = 17, LETTER = 9; // LETTER: estimated width of one character
const words = (s) => s.replaceAll('-', ' ');

const tags = [...new Set(notes.flatMap((n) => n.tags))].map((t) => ({ id: `#${t}`, title: words(t), tag: true }));
const nodes = [...notes, ...tags];
const links = [
  ...pairs.map(([source, target]) => ({ source, target })),
  ...notes.flatMap((n) => n.tags.map((t) => ({ source: n.id, target: `#${t}`, tag: true }))),
];
const degree = new Map(nodes.map((n) => [n.id, 0]));
for (const l of links) for (const id of [l.source, l.target]) degree.set(id, degree.get(id) + 1);
const radius = (n) => (n.tag ? 3 : 5 + Math.sqrt(degree.get(n.id)) * 1.5);

// Layout: a wide cloud, then stretched to fill the picture.
d3.forceSimulation(nodes)
  .force('link', d3.forceLink(links).id((n) => n.id).distance((l) => (l.tag ? 48 : 60)).strength(0.32))
  .force('charge', d3.forceManyBody().strength(-260).distanceMax(420))
  .force('x', d3.forceX().strength(0.045))
  .force('y', d3.forceY().strength(0.16))
  .force('collide', d3.forceCollide((n) => radius(n) + 6))
  .stop().tick(400);
const range = (key) => [Math.min(...nodes.map((n) => n[key])), Math.max(...nodes.map((n) => n[key]))];
const [x0, x1] = range('x'), [y0, y1] = range('y');
const fitX = (WIDTH - 4 * MARGIN) / (x1 - x0), fitY = (HEIGHT - LEGEND - 2 * MARGIN) / (y1 - y0);
const scaleX = Math.min(fitX, fitY * 1.35), scaleY = Math.min(fitY, fitX * 1.35);
for (const n of nodes) {
  n.x = WIDTH / 2 + scaleX * (n.x - (x0 + x1) / 2);
  n.y = (HEIGHT - LEGEND) / 2 + scaleY * (n.y - (y0 + y1) / 2);
}

// Tag names, most used first, beside, above or below their dot. Those without room are left out.
const taken = nodes.map((n) => [n.x - radius(n), n.y - radius(n), n.x + radius(n), n.y + radius(n)]);
const free = (b) => b[0] > 6 && b[2] < WIDTH - 6 && b[1] > 6 && b[3] < HEIGHT - LEGEND
  && !taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
const labels = [];
for (const n of [...tags].sort((a, b) => degree.get(b.id) - degree.get(a.id))) {
  const w = n.title.length * LETTER, gap = 8;
  const spot = [[gap, FONT / 3], [-gap - w, FONT / 3], [-w / 2, -gap], [-w / 2, gap + FONT * 0.8]]
    .map(([dx, dy]) => ({ x: n.x + dx, y: n.y + dy }))
    .map((p) => ({ ...p, box: [p.x, p.y - FONT * 0.8, p.x + w, p.y + 3] }))
    .find((p) => free(p.box));
  if (!spot) continue;
  taken.push(spot.box);
  // Anchor on the dot's side, since the real width depends on the reader's font.
  const anchor = spot.x > n.x ? 'start' : spot.x + w < n.x ? 'end' : 'middle';
  labels.push({ title: n.title, y: spot.y, anchor, x: { start: spot.x, end: spot.x + w, middle: n.x }[anchor] });
}

const px = (v) => v.toFixed(1);
const subjects = Object.keys(colors);
const legendWidth = (s) => 40 + s.length * LETTER;
let legendX = (WIDTH - subjects.reduce((sum, s) => sum + legendWidth(s), -20)) / 2;
const legend = subjects.map((s) => {
  const x = legendX;
  legendX += legendWidth(s);
  return `<circle cx="${px(x)}" cy="${HEIGHT - 24}" r="6" fill="${colors[s]}"/><text x="${px(x + 13)}" y="${HEIGHT - 18}">${words(s)}</text>`;
});

for (const [mode, ink, background] of [['light', '#3d4852', '#ffffff'], ['dark', '#c9d1d9', '#0d1117']]) {
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="-apple-system,'Segoe UI',Helvetica,Arial,sans-serif" font-size="${FONT}" fill="${ink}">`,
    `<title>Knowledge graph of ${notes.length} notes</title>`,
    `<g stroke="${ink}">`,
    ...links.map((l) => `<line x1="${px(l.source.x)}" y1="${px(l.source.y)}" x2="${px(l.target.x)}" y2="${px(l.target.y)}" ${l.tag ? 'stroke-opacity=".13"' : 'stroke-opacity=".42" stroke-width="1.5"'}/>`),
    '</g>',
    ...nodes.map((n) => `<circle cx="${px(n.x)}" cy="${px(n.y)}" r="${px(radius(n))}" fill="${n.tag ? '#8a949c' : colors[n.subject]}"/>`),
    `<g stroke="${background}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">`,
    ...labels.map((l) => `<text x="${px(l.x)}" y="${px(l.y)}" text-anchor="${l.anchor}">${l.title}</text>`),
    '</g>',
    ...legend,
    '</svg>',
  ].join('\n');
  fs.writeFileSync(path.join(site, `graph-${mode}.svg`), `${svg}\n`);
}
console.log(`graph pictures: ${notes.length} notes, ${links.length} lines, ${labels.length} of ${tags.length} tag names`);
