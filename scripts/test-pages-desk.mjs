import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const dir = 'build/pages-desk';
const files = (await readdir(dir,{recursive:true,withFileTypes:true})).filter(e=>!e.isDirectory());
const paths = new Set(files.map(e=>join(e.parentPath,e.name).slice(dir.length+1)));
const origin = new URL('https://owner.github.io/Computer-Science-9618/');
const text = file=>readFile(join(dir,file),'utf8');
const localPath = (ref,owner) => {
  const url = new URL(ref,new URL(owner,origin));
  if (url.origin!==origin.origin) return null;
  assert(url.pathname.startsWith(origin.pathname),`${owner}: leaves the project prefix: ${ref}`);
  let target = decodeURIComponent(url.pathname.slice(origin.pathname.length));
  if (!target || target.endsWith('/')) target += 'index.html';
  assert(paths.has(target),`${owner}: missing ${ref}`);
  return {target,fragment:decodeURIComponent(url.hash.slice(1))};
};

test('only the static, guest-only payload is in the Pages artifact',async()=>{
  assert(files.every(e=>e.isFile()),'The artifact must not contain symlinks or special files');
  assert(paths.has('.nojekyll'));
  assert(![...paths].some(p=>p!=='.nojekyll' && (p.startsWith('.') || /(?:^|\/)(?:api|google_drive|backup|worked|paper-questions)(?:\/|\.|$)|\.(?:pdf|csv|sqlite[\w-]*|py|zip)$/i.test(p))));
  const restricted = /(?:drive|docs)\.google\.com|papacambridge\.com|papermunch\.org|raw\.githubusercontent\.com|question-transcript|question-original-pages|teacher-paper-1-theory-mock|(?:href|fetch\()["'`][\w./]*api\//i;
  for (const file of paths) {
    if (!/\.(?:html|json|m?js|css|svg)$/.test(file) || /^assets\/(?:runtime|vendor)\//.test(file)) continue;
    assert(!restricted.test(await text(file)),`Unexpected restricted/publication marker in ${file}`);
  }
  assert.equal([...paths].filter(p=>p.startsWith('papers/')&&p.endsWith('.html')).length,130);
  for (const file of ['assets/runtime/pdfjs/LICENSE','assets/runtime/sql.js-LICENSE.txt','assets/vendor/micropython/LICENSE','assets/vendor/katex/LICENSE']) assert(paths.has(file),file);
  const embedded = await text('content/data.js');
  const content = JSON.parse(embedded.replace(/^window\.CS_EMBEDDED = /,'').trim().slice(0,-1));
  assert.deepEqual(Object.keys(content.exams),['studio-foundations-theory','studio-foundations-programming']);
  assert(content.index.exams.every(e=>e.provenance==='studio-original'));
});

test('HTML and lesson references work under a GitHub Pages project prefix',async()=>{
  const fragments = new Map(), references = [];
  let schemes = 0, workedQuestions = 0, workedEditions = 0;
  for (const file of paths) {
    if (!file.endsWith('.html')) continue;
    const dom = new JSDOM(await text(file));
    const d = dom.window.document;
    if (!['exam.html','result.html'].includes(file)) assert(d.querySelector('h1'),`${file} needs a page heading`);
    assert(!d.documentElement.hasAttribute('data-scheme-library'),`${file} exposes the private PDF loader`);
    const ids = [...d.querySelectorAll('[id]')].map(e=>e.id);
    fragments.set(file,new Set(ids));
    assert.equal(fragments.get(file).size,ids.length,`${file} has duplicate anchors`);
    const nav = d.querySelector('#nav nav[aria-label="Main navigation"]');
    assert(nav,`${file} lacks the static Study Desk nav`);
    assert(nav.querySelector('a[href$="worked-solutions.html"]'),`${file} loses the worked-solutions link`);
    assert(nav.querySelector('a[href$="past-papers.html"]'),`${file} loses the archive link`);
    for (const route of ['master-plan','analysis']) assert(nav.querySelector(`:scope > a[href$="${route}.html"]`),`${file} loses the ${route} link`);
    for (const route of ['study-plan','calendar-plan','paper-coverage']) assert(nav.querySelector(`details a[href$="${route}.html"]`),`${file} loses the ${route} link`);
    const cards=[...d.querySelectorAll('.worked-question')];
    if (cards.length) workedEditions++;
    workedQuestions += cards.length;
    for (const card of cards) {
      const sections = [...card.querySelector('.worked-answer').children].slice(0,5);
      assert.deepEqual(sections.map(e=>e.matches('details') ? 'Mark Scheme Answer' : e.querySelector('h4')?.textContent),
        ['Technique','Step By Step','Answer','Mark Scheme Answer','Key Takeaway'],`${file} #${card.id}`);
      assert(card.querySelector(`#${card.id}-solution`),`${file} needs a shareable solution link`);
      assert(card.querySelector('.solution-final p')?.textContent.trim().length,`${file} has no independent answer`);
    }
    schemes += d.querySelectorAll('details[data-mark-scheme] > summary').length;
    for (const el of d.querySelectorAll('a[href],link[href],script[src],img[src]')) {
      const ref = el.getAttribute('href')??el.getAttribute('src');
      if (!ref || ref === '#') continue;
      const target = localPath(ref,file);
      if (!target) {
        assert(el.matches('a[href^="https:"]'),`${file}: external page asset: ${ref}`);
        continue;
      }
      if (target.fragment) references.push({...target,file,ref});
    }
    dom.window.close();
  }
  for (const {target,fragment,file,ref} of references) assert(fragments.get(target)?.has(fragment),`${file}: no anchor for ${ref}`);
  assert.equal(schemes,563);
  assert.equal(workedQuestions,563);
  assert.equal(workedEditions,72);
  assert.equal((await text('study-plan.html')).match(/data-plan-skill=/g)?.length,129);
  const loadBundle=async(file,key)=>JSON.parse((await text(file)).replace(`window.${key} = `,'').trim().slice(0,-1));
  const weeks=await loadBundle('assets/js/calendar-weeks.js','StudyWeeks');
  assert.equal(weeks.length,25);
  const days=weeks.flatMap(w=>w.days).filter(Boolean);
  assert.equal(days.length,123);
  for (const {link} of days) {
    const target=localPath(link,'calendar-plan.html');
    assert(target,link);
    if (target.target.startsWith('papers/') && target.fragment) assert(fragments.get(target.target)?.has(target.fragment),link);
  }
  const tracks=await loadBundle('assets/js/studio/lessons.js','StudioLessons');
  assert.equal(tracks.reduce((n,t)=>n+t.lessons.length,0),29);
  const bank=await loadBundle('assets/js/bank-data.js','StudyBankData');
  for (const question of bank.official) for (const [,slug] of question.variants) {
    assert(fragments.get(`papers/${slug}.html`)?.has(`q${question.qn}`),`${slug} Q${question.qn}`);
  }
});


test('archive filtering preserves paper, variant and worked-only views under the Pages prefix',async()=>{
  const archive = new JSDOM(await text('past-papers.html'),{
    url:new URL('past-papers.html?paper=4&worked=1',origin),runScripts:'outside-only'
  });
  const win=archive.window, d=win.document;
  try {
    win.eval(await text('assets/js/past-papers.js'));
    const visible = ()=>[...d.querySelectorAll('.papers-card:not([hidden])')];
    assert.equal(visible().length,3);
    const search=d.querySelector('input[name=q]');
    search.value='9618/42';
    search.dispatchEvent(new win.Event('input',{bubbles:true}));
    assert.equal(visible().length,1);
    assert.equal(visible()[0].getAttribute('href'),'papers/9618-42-mj-2026.html#worked-paper');
    assert.equal(new URL(win.location.href).searchParams.get('worked'),'1');
    d.querySelector('#archive-reset').click();
    assert.equal(visible().length,130);
    assert(!d.getElementById('archive-filters').hidden);
  } finally { archive.window.close(); }
});

const page = async (file,hash='') => new JSDOM(await text(file),{
  url:new URL(file+hash,origin),runScripts:'outside-only'
});

test('the homepage links to distinct, reviewed Plan, Analysis, and paper coverage',async()=>{
  const pages=await Promise.all(['index','master-plan','analysis','paper-coverage'].map(p=>page(p+'.html')));
  try {
    const [home,plan,analysis,coverage]=pages.map(p=>p.window.document);
    for (const route of ['master-plan','analysis']) assert(home.querySelector(`.study-hero a[href="${route}.html"]`));
    assert(home.querySelector('main a[href="paper-coverage.html"]'));
    for (const d of [plan,analysis]) {
      const route=d.location.pathname.split('/').pop();
      assert.equal(d.querySelector('#site-links > [aria-current="page"]')?.getAttribute('href'),route);
      assert(!d.querySelector('iframe,canvas,image,object,embed,form[action],script:not([src]),input[value],input[checked]'),route);
      for (const a of d.querySelectorAll('main a[href^="https:"],.export-companion a[href^="https:"]')) {
        assert(['www.youtube.com','www.cambridgeinternational.org'].includes(a.hostname),`Unreviewed external link in ${route}`);
      }
    }
    assert.equal(plan.querySelector('h1').textContent,'Master Plan');
    assert.match(analysis.querySelector('h1').textContent,/Topic Statistics Dashboard/);
    assert.equal(coverage.querySelector('h1').textContent,'Paper coverage');
    assert.equal(coverage.querySelectorAll('tbody tr').length,4);
  } finally { pages.forEach(p=>p.window.close()); }
});

test('Master Plan keeps all sections, diagrams and browser-local tracker/log controls',async()=>{
  const route='master-plan.html', script=await text('assets/js/supplied-plan.js');
  const [first,second]=await Promise.all([page(route,'#topics'),page(route,'#tracker')]);
  const w=first.window, d=w.document, w2=second.window, d2=w2.document;
  const key='cs9618-plan-v1';
  try {
    assert.equal(d.querySelectorAll('main section.block').length,11);
    assert.equal(d.querySelectorAll('main svg').length,20);
    assert.equal(d.querySelectorAll('main .topic').length,12);
    const boxes=[...d.querySelectorAll('input[data-k]')];
    assert.equal(boxes.length,129);
    assert.equal(new Set(boxes.map(b=>b.dataset.k)).size,129);
    w.eval(script);
    const header=d.querySelector('.topic > header');
    header.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    assert.equal(header.getAttribute('aria-expanded'),'false');
    header.click();
    assert.equal(header.getAttribute('aria-expanded'),'true');
    boxes[0].click();
    assert.match(d.getElementById('overallN').textContent,/^1 \/ 129 items/);
    d.getElementById('addRow').click();
    const score=d.querySelector('[data-l="log8m"]');
    score.value='61';
    score.dispatchEvent(new w.Event('input',{bubbles:true}));
    w2.localStorage.setItem(key,w.localStorage.getItem(key));
    w2.eval(script);
    assert(d2.querySelector('input[data-k]').checked);
    assert.equal(d2.querySelector('[data-l="log8m"]').value,'61');
    w2.confirm=()=>true;
    d2.getElementById('resetBtn').click();
    assert.match(d2.getElementById('overallN').textContent,/^0 \/ 129 items/);
    assert.equal(d2.querySelector('[data-l="log8m"]').value,'61');
    assert.equal(w2.localStorage.getItem('cs9618.as-plan.v1'),null);
  } finally { w.close(); w2.close(); }
});

test('Topic Analysis uses the reviewed aggregates and supports component, marks, topic, sort and variant controls',async()=>{
  const p=await page('analysis.html'), w=p.window, d=w.document;
  const code=await text('assets/js/analysis.js');
  const raw=code.match(/^const DATA = (.*);$/m)?.[1];
  assert(raw,'Expected the reviewed aggregate JSON');
  assert.equal(createHash('sha256').update(raw).digest('hex'),'d5daa263674cec7dbd0b8ca2e0988da20a72f84d4d66166b46bf312fbc3bb86a','Review and update the data fingerprint for a new sample');
  try {
    w.eval(code);
    if (!d.querySelector('#tabs button')) w.dispatchEvent(new w.Event('DOMContentLoaded'));
    const names=['P1 · Theory Fundamentals','P2 · Problem-solving and Programming','P3 · Advanced Theory','P4 · Practical'];
    const tab=[...d.querySelectorAll('#tabs button')];
    assert.deepEqual(tab.map(b=>b.textContent),names);
    for (const [i,b] of tab.entries()) {
      b.click();
      assert.equal(b.getAttribute('aria-pressed'),'true');
      assert.equal(d.getElementById('compTitle').textContent,names[i]);
      const kpis=[...d.querySelectorAll('#kpis .v')].map(e=>+e.textContent);
      assert.deepEqual(kpis.slice(0,2),[[270,33],[251,33],[353,32],[87,29]][i]);
      for (const id of ['chartTopMarks','chartTopQ','chartScatter','chartPareto','chartHeatmap','chartSize','chartGradeTrend','chartAstar','chartRuler']) assert(d.querySelector(`#${id} svg`),id);
      assert(d.querySelector('#astarTable tbody tr'));
    }
    tab[0].click();
    const svg=()=>d.querySelector('#chartTopMarks svg').outerHTML;
    const split=svg();
    d.querySelector('[data-m="f"]').click();
    assert.notEqual(svg(),split);
    assert.equal(d.querySelector('[data-m="f"]').getAttribute('aria-pressed'),'true');
    const sort=()=>d.querySelector('button[data-k="marks"]');
    sort().click();
    assert.equal(sort().parentElement.getAttribute('aria-sort'),'descending');
    sort().click();
    assert.equal(sort().parentElement.getAttribute('aria-sort'),'ascending');
    const search=d.getElementById('search');
    search.value=' databases ';
    search.dispatchEvent(new w.Event('input',{bubbles:true}));
    assert.equal(d.querySelectorAll('#rpiTable tbody tr').length,1);
    assert.match(d.querySelector('#rpiTable tbody tr td').textContent,/Databases/i);
    const allVariants=d.getElementById('spreadTable').textContent;
    const variant=d.querySelector('#vfGrades button[data-v="2"]');
    variant.click();
    assert.equal(d.querySelector('#vfGrades button[data-v="2"]').getAttribute('aria-pressed'),'true');
    assert.notEqual(d.getElementById('spreadTable').textContent,allVariants);
  } finally { w.close(); }
});
