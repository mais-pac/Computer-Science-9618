/* The entire reader is visible without JS. Enhance question links, review and resume. */
(function () {
  'use strict';
  const detail = document.getElementById('paper-detail');
  if (!detail) return;
  const key = detail.dataset.paperKey;
  const jumps = detail.querySelector('.question-jumps');
  if (!jumps) return;
  const links = [...jumps.querySelectorAll('a')];
  const questions = [...detail.querySelectorAll('.worked-question')];
  let active;
  function markActive(id) {
    if (id === active) return;
    active = id;
    for (const link of links) {
      if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  const last = id => {
    if (questions.some(q => q.id === id)) window.CS?.save('cs9618.worked.last.v1', { key, question: id });
  };
  function targetFor(hash) {
    if (!/^#q\d+(?:-(?:[a-z]+)){0,3}$/.test(hash)) return null;
    const target = document.getElementById(hash.slice(1));
    return target?.closest('.worked-question') ? target : null;
  }
  function recordTarget(target) {
    const id = target.closest('.worked-question').id;
    markActive(id);
    last(id);
  }
  detail.addEventListener('click', event => {
    const link = event.target.closest('.question-jumps a, .part-anchor, .part-answer-link, .question-index-link');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    const target = targetFor(link.hash);
    if (target) recordTarget(target);
    (target || document.getElementById(link.hash.slice(1)))?.focus({ preventScroll: true });
    // Native anchors still handle scroll, history, and the same-hash case.
  });
  const jump = () => {
    const target = targetFor(location.hash);
    if (target) recordTarget(target);
  };
  jump();
  window.addEventListener('hashchange', jump);

  let scrollFrame = 0;
  window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      const navHeight = document.getElementById('nav')?.getBoundingClientRect().height || 61;
      const line = navHeight + 95;
      const current = questions.findLast(q => q.offsetHeight && q.getBoundingClientRect().top < line);
      if (current && current.id !== active) {
        markActive(current.id);
        last(current.id);
      }
    });
  }, { passive: true });
  if (!window.CS) return;
  const progressKey = `cs9618.worked.review.v1:${key}`;
  const counter = document.getElementById('review-count');
  const checks = [...detail.querySelectorAll('.review-check input')];
  const load = () => {
    const data = CS.load(progressKey, []);
    return Array.isArray(data) ? data.filter(id => questions.some(q => q.id === id)) : [];
  };
  let reviewed = new Set(load());
  let persistenceFailed = false;
  function render() {
    for (const check of checks) check.checked = reviewed.has(check.value);
    for (const link of links) link.classList.toggle('reviewed', reviewed.has(link.hash.slice(1)));
    counter.textContent = `${reviewed.size}/${questions.length} reviewed${persistenceFailed ? ' · this visit only' : ''}`;
  }
  counter.hidden = false;
  for (const check of checks) {
    check.parentElement.hidden = false;
    check.onchange = () => {
      if (!persistenceFailed) reviewed = new Set(load());
      if (check.checked) reviewed.add(check.value);
      else reviewed.delete(check.value);
      persistenceFailed = !CS.save(progressKey, [...reviewed]);
      last(check.value);
      render();
    };
  }
  window.addEventListener('storage', event => {
    if (!event.key || event.key === progressKey) { reviewed = new Set(load()); render(); }
  });
  window.addEventListener('pageshow', () => { if (!persistenceFailed) { reviewed = new Set(load()); render(); } });
  render();
})();
