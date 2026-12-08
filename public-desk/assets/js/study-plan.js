(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!$('first-trace') || !window.CS) return;

  const trace = $('first-trace');
  const rows = [...trace.querySelectorAll('[data-step]')];
  const lines = [...trace.querySelectorAll('[data-line]')];
  const explanations = [
    'Start with Total = 0. No readings have been added yet.',
    '7 meets the condition, so add it: 0 + 7 = 7.',
    '3 is below 5. Skip the addition; Total is still 7.',
    '10 meets the condition, so 7 + 10 = 17.',
    'The loop has read all three values. The program outputs 17 once.'
  ];
  const activeLines = [['init'], ['read','test','add'], ['read','test'], ['read','test','add'], ['output']];
  let step = 0;
  function displayTrace() {
    rows.forEach((row, i) => { row.hidden = i > step; row.classList.toggle('is-step', i === step); });
    lines.forEach(line => line.classList.toggle('is-step', activeLines[step].includes(line.dataset.line)));
    $('trace-prev').disabled = step === 0;
    $('trace-next').disabled = step === rows.length - 1;
    $('plan-trace-status').textContent = `Step ${step + 1} of ${rows.length}. ${explanations[step]}`;
  }
  trace.querySelector('.plan-trace-controls').hidden = false;
  $('plan-trace-status').hidden = false;
  $('trace-prev').onclick = () => { step = Math.max(0, step - 1); displayTrace(); };
  $('trace-next').onclick = () => { step = Math.min(rows.length - 1, step + 1); displayTrace(); };
  $('trace-reset').onclick = () => { step = 0; displayTrace(); };
  displayTrace();

  function revealTopic() {
    const id = location.hash.slice(1);
    const topic = /^topic-[a-z-]+$/.test(id) ? $(id) : null;
    if (topic) {
      topic.open = true;
      topic.scrollIntoView?.({ block:'start' });
    }
  }
  window.addEventListener('hashchange', revealTopic);
  document.querySelectorAll('a[href^="#topic-"]').forEach(link => {
    link.addEventListener('click', () => { const topic = $(link.hash.slice(1)); if (topic) topic.open = true; });
  });
  revealTopic();

  const key = 'cs9618.as-plan.v1';
  const checks = [...document.querySelectorAll('.mastery-check input')];
  const topicIds = new Set(checks.map(check => check.value));
  const skillChecks = [...document.querySelectorAll('[data-plan-skill]')];
  const skillIds = new Set(skillChecks.map(check => check.dataset.planSkill));
  const skillCounters = [...document.querySelectorAll('[data-skill-count]')].map(counter => ({
    counter, inputs: [...counter.closest('.topic-skill-detail').querySelectorAll('[data-plan-skill]')]
  }));
  const maxAttempts = 30;
  const validEntry = entry => entry && (entry.paper === 1 || entry.paper === 2) &&
    typeof entry.ref === 'string' && entry.ref.trim() && entry.ref.length <= 38 &&
    typeof entry.fix === 'string' && entry.fix.trim() && entry.fix.length <= 150 &&
    Number.isInteger(entry.score) && entry.score >= 0 && entry.score <= 75;
  const read = () => {
    const saved = CS.load(key, {}) || {};
    return {
      passed: [...new Set(Array.isArray(saved.passed) ? saved.passed.filter(t => topicIds.has(t)) : [])],
      skills: [...new Set(Array.isArray(saved.skills) ? saved.skills.filter(id => skillIds.has(id)) : [])],
      attempts: Array.isArray(saved.attempts) ? saved.attempts.filter(validEntry).slice(0, maxAttempts) : []
    };
  };
  let state = read();
  const save = () => CS.save(key, state);
  function displayChecks() {
    for (const check of checks) check.checked = state.passed.includes(check.value);
    $('mastery-progress').value = state.passed.length;
    $('mastery-count').textContent = `${state.passed.length} of ${checks.length}`;
    const passed = new Set(state.skills);
    for (const check of skillChecks) check.checked = passed.has(check.dataset.planSkill);
    for (const {counter, inputs} of skillCounters) counter.textContent = `${inputs.filter(i => i.checked).length}/${inputs.length} skills`;
    $('mastery-skill-total').textContent = `${passed.size} of ${skillChecks.length} individual skills checked`;
  }
  function displayLog() {
    const el = $('plan-log-entries');
    el.replaceChildren();
    state.attempts.forEach((entry, index) => {
      const item = document.createElement('li');
      const description = document.createElement('div');
      const heading = document.createElement('strong');
      heading.textContent = `Paper ${entry.paper} · ${entry.ref} · ${entry.score}/75`;
      const fix = document.createElement('span'); fix.textContent = `Next fix: ${entry.fix}`;
      description.append(heading, fix);
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'btn btn-sm'; remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove attempt ${entry.ref}`);
      remove.onclick = () => {
        state.attempts.splice(index, 1);
        $('plan-log-message').textContent = save() ? 'Attempt removed.' : 'Removed for now; browser storage is unavailable.';
        displayLog();
        $('plan-score-form').elements.ref.focus();
      };
      item.append(description, remove); el.append(item);
    });
    const mean = paper => {
      const recent = state.attempts.filter(a => a.paper === paper).slice(0, 3);
      if (!recent.length) return `P${paper} —`;
      const average = recent.reduce((sum, a) => sum + a.score, 0) / recent.length;
      return `P${paper} ${Number(average.toFixed(1))}/75 (${recent.length})`;
    };
    $('plan-log-summary').textContent = state.attempts.length ? `Up to last 3 per paper: ${mean(1)} · ${mean(2)}` : 'No timed scores logged yet';
  }
  for (const check of checks) {
    check.closest('label').hidden = false;
    check.onchange = () => {
      state.passed = checks.filter(c => c.checked).map(c => c.value);
      $('mastery-status').textContent = save() ? 'Saved on this browser' : 'Browser storage is unavailable';
      displayChecks();
    };
  }
  for (const check of skillChecks) {
    check.hidden = false;
    check.onchange = () => {
      state.skills = skillChecks.filter(c => c.checked).map(c => c.dataset.planSkill);
      $('mastery-status').textContent = save() ? 'Saved on this browser' : 'Browser storage is unavailable';
      displayChecks();
    };
  }
  $('mastery-meter').hidden = false;
  $('plan-log').hidden = false;
  const form = $('plan-score-form');
  const paperFromCode = value => /\b9618\s*[/_-]\s*([12])[123]\b/i.exec(value)?.[1];
  form.elements.ref.addEventListener('input', event => {
    const matched = paperFromCode(event.target.value);
    if (matched) form.elements.paper.value = matched;
  });
  form.onsubmit = event => {
    event.preventDefault();
    const { paper, ref, score, fix } = form.elements;
    const entry = {paper:Number(paper.value), ref:ref.value.trim(), score:score.valueAsNumber, fix:fix.value.trim()};
    const status = $('plan-log-message');
    if (!validEntry(entry)) { status.textContent = 'Enter a paper code, a whole-number score from 0 to 75, and one next fix.'; return; }
    const matched = paperFromCode(entry.ref);
    if (matched && Number(matched) !== entry.paper) { status.textContent = `That code is Paper ${matched}. Select the matching paper.`; return; }
    const canonical = value => value.toUpperCase().replace(/\s+/g,'');
    if (state.attempts.some(a => a.paper === entry.paper && canonical(a.ref) === canonical(entry.ref))) {
      status.textContent = 'This paper is already logged. Use fresh papers to compare scores.';
      return;
    }
    if (state.attempts.length >= maxAttempts) { status.textContent = 'The log holds 30 attempts. Remove one to make room.'; return; }
    state.attempts.unshift(entry);
    status.textContent = save() ? 'Timed score logged.' : 'Logged for now; browser storage is unavailable.';
    form.reset(); displayLog();
  };
  window.addEventListener('storage', event => {
    if (event.key && event.key !== key) return;
    state = read(); displayChecks(); displayLog();
  });
  displayChecks(); displayLog();
})();
