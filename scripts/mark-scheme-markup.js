/* Shared disclosure markup for full walkthrough cards and text-free paper references. */
const esc = s => String(s).replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locators = require('../assets/data/mark-scheme-locators.json').papers;
const cambridgePapers = 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/past-papers/';

function schemeFilename(slug) {
  const match = /^9618-([1-4][1-3])-(mj|on)-(20[0-9]{2})$/.exec(slug);
  return match && `9618_${match[2] === 'mj' ? 's' : 'w'}${match[3].slice(2)}_ms_${match[1]}.pdf`;
}

function schemeDisclosure(slug, number, source = cambridgePapers) {
  const parts = locators[slug]?.questions[number-1];
  if (!parts) throw Error(`${slug} Q${number}: no verified mark-scheme text locator`);
  const first = parts[0][2][0][0];
  return `<details class="question-scheme" id="q${number}-scheme" data-mark-scheme="${number}">
    <summary class="mark-scheme-answer"><span class="scheme-icon" aria-hidden="true">≡</span><span><strong>Mark Scheme Answer</strong><small>Cambridge · Question ${number} · PDF p. ${first}</small></span><span class="scheme-chevron" aria-hidden="true"></span></summary>
    <div class="scheme-body">
      <div class="scheme-content" data-scheme-content aria-live="polite">
        <p>Use the matching <b translate="no">${schemeFilename(slug)}</b> to see the official marking text here.</p>
        <button type="button" class="scheme-choose" data-scheme-choose hidden>Choose mark scheme PDF</button>
        <noscript><p>Enable JavaScript to extract the marking text in your browser.</p></noscript>
      </div>
      <a class="scheme-source" href="${esc(source)}" target="_blank" rel="noopener noreferrer">${source === cambridgePapers ? 'Find the original at Cambridge' : 'Source PDF'} <span aria-hidden="true">↗</span></a>
    </div>
  </details>`;
}

function schemePicker(slug) {
  return `<aside class="scheme-picker" data-scheme-picker="${esc(slug)}" hidden aria-label="Mark scheme for this paper">
    <div><strong>Your mark scheme</strong><p data-scheme-status role="status">Choose ${schemeFilename(slug)} once for all questions on this page. The PDF stays on this device.</p></div>
    <div class="scheme-picker-actions"><button type="button" class="scheme-choose" data-scheme-choose>Choose PDF</button><button type="button" class="scheme-remove" data-scheme-remove hidden>Remove PDF</button>
      <label class="scheme-remember"><input type="checkbox" data-scheme-remember> Remember on this browser</label>
      <input type="file" hidden data-scheme-file accept=".pdf,application/pdf">
    </div>
  </aside>`;
}

module.exports = { locators, cambridgePapers, schemeFilename, schemeDisclosure, schemePicker };
