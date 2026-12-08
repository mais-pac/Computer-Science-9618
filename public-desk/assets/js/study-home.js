/* Enhance the standalone homepage with a gate demo and accessible paper picker. */
(function () {
  'use strict';
  const gate = document.getElementById('gate-controls');
  if (gate) {
    const bits = { a: 1, b: 1 };
    const show = (id, text) => { document.getElementById(id).textContent = text; };
    for (const button of gate.querySelectorAll('[data-bit]')) button.onclick = () => {
      const key = button.dataset.bit;
      bits[key] = 1 - bits[key];
      button.textContent = `${key.toUpperCase()} = ${bits[key]}`;
      button.setAttribute('aria-pressed', String(Boolean(bits[key])));
      show(`gate-${key}`, `${key.toUpperCase()}=${bits[key]}`);
      const both = bits.a & bits.b;
      const out = 1 - both;
      show('gate-output', out);
      show('gate-formula', `F = ${out}`);
      show('gate-status', `Output: ${out}`);
      show('gate-question', `Why does this gate output ${out}?`);
      show('gate-explanation', both ? 'AND gives 1 when both inputs are 1. NAND inverts that result, giving 0.'
        : 'At least one input is 0, so AND gives 0. NAND inverts that result, giving 1.');
    };
    gate.hidden = false;
  }

  const root = document.getElementById('latest-picker');
  if (!root || !window.PaperCatalog || !window.PaperCoverage || !window.CS) return;
  const { entries, papers } = PaperCatalog;
  const latest = entries.filter(entry => entry.series === 's26');
  const worked = new Set(PaperCoverage.walkthroughs);
  const readable = new Set([...worked,...(PaperCoverage.sourceGuides || [])]);
  const labels = ['Theory', 'Problem-solving', 'Advanced theory', 'Practical'];
  const list = root.querySelector('.study-tablist');
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'May/June 2026 papers');
  const buttons = [...list.children].map((item, index) => {
    item.setAttribute('role', 'presentation');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.id = `edition-paper-${index + 1}`;
    button.setAttribute('aria-controls', 'edition-variants');
    button.textContent = `Paper ${index + 1} · ${labels[index]}`;
    item.replaceChildren(button);
    button.onclick = () => select(index);
    return button;
  });
  const panel = document.createElement('div');
  panel.id = 'edition-variants';
  panel.setAttribute('role', 'tabpanel');
  panel.tabIndex = 0;
  root.append(panel);
  function select(index, focus = false) {
    const n = index + 1;
    for (const [i, button] of buttons.entries()) {
      button.setAttribute('aria-selected', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', buttons[index].id);
    panel.innerHTML = `<p class="variant-caption">${CS.esc(papers[n].level)} · ${CS.esc(papers[n].duration)} · 75 marks</p>
      <div class="study-variants">${latest.filter(entry => entry.paper === n).map(entry => `<a class="variant-tile" href="papers/${entry.slug}.html${worked.has(entry.slug) ? '#worked-paper' : ''}"><strong>9618/${entry.component}</strong><small>${worked.has(entry.slug) ? 'Worked solutions' : 'Paper resources'}</small><span aria-hidden="true">→</span></a>`).join('')}</div>`;
    if (focus) buttons[index].focus();
  }
  list.addEventListener('keydown', event => {
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const next = { ArrowLeft: (index + 3) % 4, ArrowRight: (index + 1) % 4, Home: 0, End: 3 }[event.key];
    if (next !== undefined) { event.preventDefault(); select(next, true); }
  });
  const resume = document.getElementById('continue-paper');
  function showLast() {
    const last = CS.load('cs9618.worked.last.v1', null);
    const entry = last && entries.find(e => e.key === last.key && readable.has(e.slug));
    resume.hidden = !entry || !/^q[1-9]\d?$/.test(last.question || '');
    if (!resume.hidden) {
      resume.href = `papers/${entry.slug}.html#${last.question}`;
      resume.textContent = `Continue: ${entry.title} · ${last.question.toUpperCase()} →`;
    }
    return entry?.paper ?? 1;
  }
  select(showLast() - 1);
  window.addEventListener('pageshow', showLast);
})();
