import assert from 'node:assert/strict';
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
