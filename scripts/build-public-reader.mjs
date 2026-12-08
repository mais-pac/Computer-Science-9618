/* Self-contained, text-free static reader. Never reads the full study site, source PDFs or Drive. */
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { stageMarkSchemeRuntime } from './stage-mark-scheme-runtime.mjs';
const require = createRequire(import.meta.url);
const { entries, papers } = require('../assets/js/paper-catalog.js');
const { cambridgePapers, locators, schemePicker, schemeDisclosure } = require('./mark-scheme-markup.js');
const out = process.argv.includes('--worker') ? 'build/worker-site/mark-schemes' : 'build/public-reader';
const hub = 'https://schoolsupporthub.cambridgeinternational.org/';
const esc = s => String(s).replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sources = `<nav class="reader-links" aria-label="Original resources"><a href="${cambridgePapers}" target="_blank" rel="noopener noreferrer">Cambridge past papers ↗</a><a href="${hub}" target="_blank" rel="noopener noreferrer">School Support Hub ↗</a></nav>`;
const shell = (title, prefix, body, verified = false) => `<!doctype html><html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · CS9618 Study Desk</title><link rel="stylesheet" href="${prefix}assets/css/reference-reader.css">
${verified ? `<link rel="stylesheet" href="${prefix}assets/css/mark-scheme.css"><script type="module" src="${prefix}assets/js/mark-scheme-reader.mjs"></script>` : ''}</head>
<body><header><div class="reader-wrap"><a class="reader-brand" href="${prefix}index.html"><b>9618</b> CS Study Desk</a></div></header>
<main class="reader-wrap" id="main-content">${body}</main>
<footer class="reader-footer"><div class="reader-wrap">Independent study tool. Not affiliated with Cambridge International.</div></footer></body></html>\n`;

await rm(out,{recursive:true,force:true});
await mkdir(join(out,'papers'),{recursive:true});
for (const asset of ['assets/js/mark-scheme-core.mjs','assets/js/mark-scheme-reader.mjs','assets/data/mark-scheme-locators.json',
  'assets/css/mark-scheme.css','assets/css/reference-reader.css']) await cp(asset,join(out,asset));
await stageMarkSchemeRuntime(out);

const groups = Object.keys(papers).map(key => {
  const list = entries.filter(e => e.paper === Number(key));
  const years = [...new Set(list.map(e => e.session.year))];
  return `<section class="reader-panel" id="paper-${key}"><h2>Paper ${key} · ${esc(papers[key].title)}</h2>${years.map(year =>
    `<p class="reader-year">${year}</p><ul class="reader-grid">${list.filter(e => e.session.year === year).map(e =>
      `<li><a href="papers/${e.slug}.html">9618/${e.component} · ${e.session.shorthand}<small>${locators[e.slug] ? 'Inline PDF reader' : 'Source reference'}</small></a></li>`).join('')}</ul>`).join('')}</section>`;
});
await writeFile(join(out,'index.html'),shell('Mark Scheme Reader','',`<p class="reader-kicker">Cambridge Computer Science · 9618</p>
<h1>Mark Scheme Reader</h1><p class="reader-intro">Choose the sitting and variant, then select your original mark scheme PDF. Open <strong>Mark Scheme Answer</strong> to read the official marking text for a question without leaving the page.</p>
<p class="reader-intro">The PDF stays in your browser. Inline extraction is available for ${Object.keys(locators).length} verified editions; other papers are source references only.</p>
<nav class="reader-links" aria-label="Jump to paper">${Object.keys(papers).map(key => `<a href="#paper-${key}">Paper ${key}</a>`).join('')}</nav>${groups.join('\n')}`));

for (const entry of entries) {
  const {title,slug,paper,variant} = entry;
  const q = locators[slug]?.questions;
  const jump = q ? `<nav class="reader-jumps" aria-label="Jump to a question">${q.map((_,i) => `<a href="#q${i+1}" aria-label="Question ${i+1}">Q${i+1}</a>`).join('')}</nav>` : '';
  const body = `<nav aria-label="Breadcrumb"><a href="../index.html#paper-${paper}">Paper references</a></nav>
    <p class="reader-kicker">Paper ${paper} · Variant ${variant} · ${papers[paper].level}</p><h1>${esc(title)}</h1>
    <p class="reader-intro">${q ? 'Select the matching PDF once, then expand any answer below. For papers not available as Cambridge samples, get the original from your school.' : 'This edition has no verified inline extract. Use the original resources for this exact sitting and variant.'}</p>
    ${sources}${q ? `${schemePicker(slug)}${jump}<section id="worked-paper" aria-label="Question references">${q.map((_,i) =>
      `<article class="reader-panel reader-question" id="q${i+1}"><h3>Question ${i+1}</h3>${schemeDisclosure(slug,i+1)}</article>`).join('\n')}</section>` : ''}`;
  await writeFile(join(out,'papers',`${slug}.html`),shell(title,'../',body,Boolean(q)));
}
console.log(`Prepared public reader: ${entries.length} references; ${Object.keys(locators).length} verified editions. No PDFs or answer text staged.`);
