(function () {
  'use strict';
  const $ = id => document.getElementById(id), esc = CS.esc;
  const guestKey = 'cs9618.bank.progress.v1';
  const { topics, official, practice } = StudyBankData;
  const topicMap = new Map(topics.map(t => [t[0], t]));
  const exams = window.CS_EMBEDDED.exams;
  const pageSize = 12, maxPicks = 24, sheetKey = 'cs9618.bank.worksheet.v1';
  const sourceLabels = { 'studio-original': 'Original Study Desk practice' };
  const plain = s => s.replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();
  const summarize = s => s.length <= 96 ? s : `${s.slice(0, 93).trimEnd()}…`;
  const rows = official.map(e => ({ ...e, source: 'cambridge', ref: `9618/${e.variants.map(v => v[0]).join(' & ')} · ${e.sitting} ${e.year} · Q${e.qn}` }));
  for (const [id, examId, qId, paper] of practice) {
    const exam = exams[examId], q = exam?.questions.find(q => q.id === qId);
    if (!q) continue;
    rows.push({ id, title: summarize(plain(q.text)), ref: sourceLabels[exam.provenance] || 'AI-written site practice', paper,
      marks: q.marks, topics: [q.topic], source: 'practice', q, exam });
  }
  for (const row of rows) row.search = [row.title, row.q?.text, row.exam?.title, row.ref, row.paper,
    ...(row.variants || []).flatMap(([comp, slug]) => [`9618/${comp}`, slug]), ...row.topics.map(t => topicMap.get(t)[2])].join(' ').toLowerCase();
  const byId = new Map(rows.map(row => [row.id, row]));
  const queries = new URLSearchParams(location.search);
  const fields = ['search', 'paper', 'topic', 'source', 'year', 'progress'];
  const progress = Object.assign(Object.create(null), CS.load(guestKey, {}));
  let page = 1, shared = false;
  const field = name => $(`bank-${name}`);
  const selectFrom = (name, options, empty, val) => {
    const sel = field(name); sel.replaceChildren(new Option(empty, ''), ...options.map(([k, label]) => new Option(label, k)));
    if (options.some(([k]) => String(k) === val)) sel.value = val;
  };
  function refreshTopics(val) {
    selectFrom('topic', topics.filter(([, paper]) => !field('paper').value || String(paper) === field('paper').value).map(([k, , name]) => [k, name]), 'All topics', val);
    const item = topicMap.get(field('topic').value);
    field('notes').hidden = !item;
    if (item) field('notes').href = `notes.html?paper=paper-${item[1]}#${item[3]}`;
  }
  selectFrom('year', [...new Set(official.map(e => e.year))].sort((a, b) => b - a).map(y => [y, y]), 'All years', queries.get('year'));
  for (const name of ['paper', 'source', 'progress']) if (queries.has(name)) {
    field(name).value = queries.get(name);
    if (field(name).selectedIndex === -1) field(name).value = '';
  }
  field('search').value = (queries.get('q') || '').slice(0, 80);
  refreshTopics(queries.get('topic'));
  $('bank-coverage').textContent = `${official.length} Cambridge references (2021 and May/June 2026) · ${rows.length - official.length} site practice questions`;
  const normalizePicks = list => Array.isArray(list) ? [...new Set(list)].filter(id => byId.has(id)).slice(0, maxPicks) : [];
  let picks = normalizePicks(CS.load(sheetKey, []));
  if (location.hash.startsWith('#worksheet=')) {
    try {
      picks = normalizePicks(decodeURIComponent(location.hash.slice(11, 4211)).split(','));
      shared = true; $('bank-sheet').open = true;
    } catch (_) { $('sheet-status').textContent = 'This worksheet link could not be read.'; }
  }
  function filtered() {
    const [search, paper, topic, source, year, status] = fields.map(name => field(name).value);
    const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return rows.filter(row => (!paper || Number(paper) === row.paper) && (!topic || row.topics.includes(topic)) &&
      (!source || source === row.source) && (!year || Number(year) === row.year) && (!status || status === (progress[row.id] || 'new')) &&
      terms.every(term => row.search.includes(term)));
  }
  function table(q, answer) {
    const grid = answer ? q.answer : (q.given || q.answer.map(row => row.map(() => '')));
    return `<table class="worksheet-table"><thead><tr>${q.columns.map(h => `<th scope="col">${CS.md(h)}</th>`).join('')}</tr></thead><tbody>${grid.map(row => `<tr>${row.map(v => `<td>${CS.md(v) || '&nbsp;'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function prompt(q) {
    return CS.rich(q.text) + (q.type === 'mcq' ? `<ol type="A">${q.options.map(o => `<li>${CS.md(o.text)}</li>`).join('')}</ol>` : q.type === 'trace' ? table(q, false) : '');
  }
  function answer(q) {
    if (q.type === 'trace') return table(q, true);
    if (q.type === 'mcq') return `<p><strong>${esc(q.answer)}.</strong> ${CS.md(q.options.find(o => o.id === q.answer)?.text)}</p>`;
    if (q.type === 'numeric') return `<p><strong>${esc(q.answer)}</strong> ${esc(q.unit || '')}</p>`;
    if (Array.isArray(q.answer)) return `<ul>${q.answer.map(p => `<li>${CS.md(p.text)} <span class="bank-chip">${esc(p.marks)}m</span></li>`).join('')}</ul>`;
    return CS.rich(q.answer);
  }
  function inside(row) {
    const topic = row.topics[0], id = esc(row.id);
    let content;
    if (row.source === 'cambridge') {
      content = `<p>Find <strong>Question ${row.qn}</strong> in the exact paper. Try it first, then open its independent worked solution.</p><div class="desk-actions">${row.variants.map(([component,slug])=>`<a class="desk-btn" href="papers/${slug}.html#q${row.qn}">Worked solution · ${component} →</a>`).join('')}</div>`;
    } else {
      const q = row.q;
      content = `<div class="bank-question">${prompt(q)}</div>
        <details class="bank-answer"><summary>Reveal ${Array.isArray(q.answer) && q.type !== 'trace' ? 'mark points' : 'answer'}</summary>${answer(q)}${q.explanation ? CS.rich(q.explanation) : ''}</details>
        <p class="desk-meta">From <a href="exam.html?id=${encodeURIComponent(row.exam.id)}">${esc(row.exam.title)} →</a>${q.type === 'circuit' ? ' · Use the original set to open the circuit simulator.' : ''}</p>`;
    }
    return `${content}<div class="desk-actions"><button type="button" class="desk-btn" data-pick="${id}" aria-pressed="${picks.includes(row.id)}">${picks.includes(row.id) ? 'On worksheet ✓' : '+ Worksheet'}</button>
      <label>Progress <select aria-label="Review status for ${esc(row.title)}" data-status="${id}">${[['new','Not started'],['revisit','Revisit'],['confident','Confident']].map(([value,label]) => `<option value="${value}"${(progress[row.id] || 'new') === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
      <a class="desk-inline" href="study-plan.html#topic-${encodeURIComponent(topic)}">Open the topic guide →</a></div>`;
  }
  function draw() {
    const list = filtered(), last = Math.max(1, Math.ceil(list.length / pageSize));
    page = Math.max(1, Math.min(page, last));
    $('bank-count').textContent = `${list.length} ${list.length === 1 ? 'question' : 'questions'}`;
    const visible = list.slice((page - 1) * pageSize, page * pageSize);
    $('bank-list').innerHTML = visible.map(row => `<details class="bank-entry" data-id="${esc(row.id)}"><summary>
      <span><span class="entry-name">${esc(row.title)}</span><span class="entry-ref">${esc(row.ref)}</span>
      <span class="bank-tags">${row.topics.map(t => `<span class="bank-chip">${esc(topicMap.get(t)[2])}</span>`).join('')}
      <span class="bank-chip" data-current="${esc(row.id)}"${!progress[row.id] ? ' hidden' : ''}>${progress[row.id] === 'confident' ? 'Confident' : 'Revisit'}</span></span></span>
      <span class="bank-mark" aria-label="${row.marks} marks">${row.marks}m</span></summary><div class="bank-body"></div></details>`).join('') ||
      '<p class="bank-empty">No questions match. Try another keyword or clear some filters.</p>';
    for (const details of $('bank-list').children) {
      if (!details.dataset.id) continue;
      details.addEventListener('toggle', () => {
        const body = details.querySelector('.bank-body');
        if (details.open && body.children.length === 0) body.innerHTML = inside(byId.get(details.dataset.id));
      });
    }
    $('bank-pages').hidden = last < 2;
    $('page-label').textContent = `${page} / ${last}`;
    $('page-prev').disabled = page <= 1; $('page-next').disabled = page >= last;
  }
  function updateURL() {
    const next = new URL(location.href); next.search = '';
    fields.forEach(name => { if (field(name).value) next.searchParams.set(name === 'search' ? 'q' : name, field(name).value); });
    // Do not put free-text practice searches in a URL (history, referrers, worksheet links).
    next.searchParams.delete('q');
    if (next.href !== location.href) try { history.replaceState(null, '', next); } catch (_) { /* file:// */ }
  }
  function filter() { page = 1; refreshTopics(field('topic').value); updateURL(); draw(); }
  function refreshSheet() {
    $('sheet-count').textContent = `${picks.length} picked`;
    $('sheet-count-small').textContent = `(${picks.length})`;
    $('sheet-explain').textContent = shared ? 'Shared worksheet. This list is separate from your saved worksheet until you change it.' : 'Pick up to 24 questions. Cambridge entries print as references; open the paper for the actual prompt.';
    $('sheet-list').innerHTML = picks.map(id => { const row = byId.get(id); return `<li>${esc(row.source === 'cambridge' ? row.ref : row.title)} <button class="desk-inline" type="button" data-pick="${esc(id)}" aria-label="Remove ${esc(row.title)} from worksheet">Remove</button></li>`; }).join('');
    $('sheet-actions').hidden = !picks.length; $('sheet-url-wrap').hidden = true;
    for (const btn of $('bank-list').querySelectorAll('button[data-pick]')) {
      const selected = picks.includes(btn.dataset.pick);
      btn.textContent = selected ? 'On worksheet ✓' : '+ Worksheet'; btn.setAttribute('aria-pressed', selected);
    }
  }
  function savePicks() {
    shared = false;
    if (location.hash.startsWith('#worksheet=')) history.replaceState(null, '', `${location.pathname}${location.search}`);
    return CS.save(sheetKey, picks);
  }
  function pick(id) {
    if (!byId.has(id)) return;
    const remove = picks.includes(id);
    if (!remove && picks.length >= maxPicks) { $('sheet-status').textContent = 'This worksheet is full (24 questions).'; $('bank-sheet').open = true; return; }
    picks = remove ? picks.filter(x => x !== id) : picks.concat(id);
    const stored = savePicks(); refreshSheet();
    $('sheet-status').textContent = !stored ? 'Storage is unavailable. Copy or print this worksheet before leaving.' : remove ? 'Removed.' : 'Added.';
  }
  $('bank-filters').addEventListener('submit', event => { event.preventDefault(); filter(); });
  field('search').addEventListener('input', CS.debounce(filter, 150));
  for (const name of fields.slice(1)) field(name).addEventListener('change', filter);
  $('bank-clear').onclick = () => { $('bank-filters').reset(); filter(); field('search').focus(); };
  for (const [id, delta] of [['page-prev', -1], ['page-next', 1]]) $(id).onclick = () => {
    page += delta; draw(); const heading = $('bank-count'); heading.tabIndex = -1; heading.focus(); heading.scrollIntoView({ block: 'nearest' });
  };
  $('sheet-jump').onclick = () => { $('bank-sheet').open = true; };
  $('sheet-list').addEventListener('click', event => { if (event.target.dataset.pick) { pick(event.target.dataset.pick); $('bank-sheet').querySelector('summary').focus(); } });
  $('sheet-clear').onclick = () => { picks = []; savePicks(); refreshSheet(); $('sheet-status').textContent = 'Worksheet cleared.'; $('bank-sheet').querySelector('summary').focus(); };
  $('sheet-copy').onclick = async () => {
    const url = new URL(location.pathname, location.href); url.hash = `worksheet=${encodeURIComponent(picks.join(','))}`;
    try { await navigator.clipboard.writeText(url.href); $('sheet-status').textContent = 'Worksheet link copied. Only the question IDs are shared.'; }
    catch (_) { $('sheet-url-wrap').hidden = false; $('sheet-url').value = url.href; $('sheet-url').select(); $('sheet-status').textContent = 'Copy the selected link.'; }
  };
  $('sheet-print').onclick = () => {
    const selected = picks.map(id => byId.get(id));
    $('worksheet-print').innerHTML = `<div class="folio">CS9618 · AS Level</div><h1>Topical practice worksheet</h1><p>${selected.length} questions · ${selected.reduce((n, row) => n + row.marks, 0)} marks</p><ol>${selected.map(row =>
      `<li><h2>${esc(row.source === 'cambridge' ? row.ref : topicMap.get(row.topics[0])[2])} [${row.marks}]</h2>${row.source === 'cambridge' ? `<p>${esc(row.title)}. Refer to the original question paper.</p>` : prompt(row.q)}<div class="worksheet-lines"></div></li>`).join('')}</ol>`;
    window.print();
  };
  $('bank-list').addEventListener('click', event => { const btn = event.target.closest('button[data-pick]'); if (btn) { pick(btn.dataset.pick); $('sheet-count-small').ariaLive = 'polite'; } });
  $('bank-list').addEventListener('change', async event => {
    const el = event.target, id = el.dataset.status;
    if (!byId.has(id)) return;
    const value = el.value, old = progress[id] || 'new';
    field('message').textContent = '';

    if (value === 'new') delete progress[id]; else progress[id] = value;
    if (!CS.save(guestKey, progress)) field('message').textContent = 'Progress could not be saved to this browser.';
    if (field('progress').value) { draw(); $('bank-count').tabIndex = -1; $('bank-count').focus(); }
    else {
      const badge = el.closest('.bank-entry')?.querySelector('[data-current]');
      if (badge) { badge.hidden = value === 'new'; badge.textContent = value === 'confident' ? 'Confident' : 'Revisit'; }
    }
  });
  draw(); refreshSheet();
})();
