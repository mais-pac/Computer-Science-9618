import { escape as esc } from './pages-chrome.mjs';

export function renderLibrary(groups) {
  const files = list=>Object.entries(list||{}).map(([name,contents])=>`<div><dt><code>${esc(name)}</code></dt><dd><pre>${esc(contents)}</pre></dd></div>`).join('');
  const blocks = groups.map(({id,title,intro,cards})=>`<section class="library-group" id="library-group-${id}" data-library-group aria-labelledby="library-heading-${id}">
    <h3 id="library-heading-${id}">${esc(title)}</h3><p>${esc(intro)}</p>
    ${cards.map(c=>`<details class="library-card" id="library-${c.id}" data-library-card="${c.id}">
      <summary><strong>${esc(c.title)}</strong><span>${esc(c.purpose)}</span></summary>
      <div class="library-card-body"><h4>Required structure</h4><pre class="library-syntax" tabindex="0"><code>${esc(c.syntax)}</code></pre><p>${esc(c.rule)}</p>
      <h4>Worked example</h4><pre class="library-code" tabindex="0"><code>${esc(c.source)}</code></pre>
      <div class="library-sample">
        ${c.inputs!=null?`<div><h5>Sample input</h5><pre>${esc(c.inputs)}</pre></div>`:''}
        ${c.files?`<div><h5>Starting file contents</h5><dl>${files(c.files)}</dl></div>`:''}
        ${c.output?`<div><h5>Console output</h5><pre>${esc(c.output)}</pre></div>`:''}
        ${c.written?`<div><h5>Resulting file contents</h5><dl>${files(c.written)}</dl></div>`:''}
      </div>
      ${c.walkthrough?`<p class="library-explain">${esc(c.walkthrough)}</p>`:''}
      <a class="btn btn-sm" href="pseudocode.html?library=${c.id}#library-example">Try in pseudocode lab →</a></div>
    </details>`).join('\n')}
  </section>`).join('\n');
  return `<section class="studio-library" id="library" aria-labelledby="library-title">
    <header class="library-head"><div><p class="kicker">CAMBRIDGE 9618 · AS PAPER 2 · 2027–2029</p><h2 id="library-title">Pseudocode Library</h2><p>Look up what a statement or function does, exactly how to write it, and a worked example you can trace. In an exam, follow the declarations and routine definitions given in the question.</p></div>
      <div class="library-sources"><a href="https://www.cambridgeinternational.org/Images/721401-2027-2029-pseudocode-guide.pdf">Cambridge pseudocode guide ↗</a><a href="https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf">AS syllabus (sections 9–12) ↗</a></div></header>
    <div id="library-tools" hidden><div class="library-search"><label for="library-search">Find a statement or topic</label><div><input id="library-search" type="search" placeholder="e.g. INPUT, BYREF, bubble sort"><button type="button" id="library-clear" class="btn">Clear</button></div></div>
      <p id="library-count" class="small" role="status"></p></div>
    <nav class="library-nav" aria-label="Library topics">${groups.map(({id,title})=>`<a href="#library-group-${id}">${esc(title)}</a>`).join('')}</nav>
    ${blocks}
    <aside class="library-scope"><p><strong>What is in AS?</strong> Practise arrays, records and text files; AS also asks you to trace operations on stacks (last in, first out), queues (first in, first out) and linked lists (follow links between nodes), but not to write their implementations in pseudocode. Random-access record files, pointers as a data type, sets and classes are not part of this AS writing reference.</p><a href="coding-studio.html?track=pseudocode#your-turn">Put it into practice with the Studio exercises →</a></aside>
  </section>`;
}
