#!/usr/bin/env node
// Checks every formula in the built site with KaTeX, and that no formula was left as plain text.
// usage: npm install --no-save katex@0.16.22 && node check_formulas.mjs site
import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';

const root = process.argv[2] ?? 'site';
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

const pages = fs.readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'));
let formulas = 0;
const problems = [];
for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  // Each block of text on its own, so a stray delimiter cannot pair up across blocks.
  const text = decode(html.replace(/<(pre|code|script|style|head)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<\/?(p|li|ul|ol|div|h[1-6]|td|th|tr|table|details|summary|blockquote|br|a)\b[^>]*>/g, '\u0000')
    .replace(/<[^>]+>/g, ''));
  const rest = text.replace(/\\\(([^\0]+?)\\\)|\\\[([^\0]+?)\\\]/g, (_, inline, display) => {
    formulas += 1;
    try {
      katex.renderToString(inline ?? display, { displayMode: display !== undefined, strict: false });
    } catch (error) {
      problems.push(`${page}: ${error.message.split('\n')[0]}`);
    }
    return ' ';
  });
  // Dollar signs, or LaTeX commands outside a formula, mean the Markdown was not recognized.
  for (const [left] of rest.matchAll(/[^\n\0]{0,30}(\$|\\[a-zA-Z([]+)[^\n\0]{0,50}/g)) problems.push(`${page}: not rendered: ${left.trim()}`);
}
if (!pages.length || !formulas) problems.push(`no formulas found in ${root}`);
for (const problem of problems) console.error(problem);
console.log(`${pages.length} pages, ${formulas} formulas, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
