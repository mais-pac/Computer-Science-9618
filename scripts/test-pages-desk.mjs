import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const dir = 'build/pages-desk';
const files = (await readdir(dir,{recursive:true,withFileTypes:true})).filter(e=>!e.isDirectory());
const paths = new Set(files.map(e=>join(e.parentPath,e.name).slice(dir.length+1)));
const origin = new URL('https://owner.github.io/study-desk/');
const text = file=>readFile(join(dir,file),'utf8');
const loadBundle=async(file,key)=>JSON.parse((await text(file)).replace(`window.${key} = `,'').trim().slice(0,-1));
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
  const catalogue=JSON.parse(await readFile('public-desk/data/practice-catalogue.json','utf8'));
  assert.deepEqual(Object.keys(content.exams),[...Object.keys(catalogue.studio),...Object.keys(catalogue.generated)]);
  assert.equal(content.index.exams.length,85);
  assert.equal(content.index.exams.filter(e=>e.provenance==='studio-original').length,2);
  for (const exam of Object.values(content.exams)) {
    assert.equal(exam.origin,'ai');
    assert(!exam.provenance.startsWith('teacher-'),exam.id);
    assert.equal(exam.totalMarks,exam.questions.reduce((total,q)=>total+q.marks,0),exam.id);
  }
});

test('credits identify the maintainer without licensing third-party content',async()=>{
  assert.match(await text('index.html'),/href="credits\.html">Licensing &amp; credits/);
  const credits=await text('credits.html');
  assert.match(credits,/maintained by <a href="https:\/\/github.com\/mais-pac\/study-desk">mais-pac/);
  assert.match(credits,/repository’s MIT notice/);
  assert.match(credits,/There is no site-wide Creative Commons license/);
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
    if (file.startsWith('papers/')) {
      const [,component,sitting,year]=file.match(/^papers\/9618-(\d+)-(mj|on)-(\d{4})\.html$/);
      const box=d.querySelector('nav[aria-label="Paper resources"]');
      const direct=[...box.querySelectorAll('a[href$=".pdf"]')];
      assert.deepEqual(direct.map(a=>a.querySelector('strong').textContent),['Question paper PDF','Mark scheme PDF'],file);
      const series=(sitting==='mj'?'s':'w')+year.slice(-2);
      for (const [i,type] of ['qp','ms'].entries()) {
        assert.equal(direct[i],box.querySelectorAll('a')[i],`${file}: the exact PDFs should lead`);
        assert.equal(direct[i].href,`https://bestexamhelp.com/exam/cambridge-international-a-level/computer-science-9618/${year}/9618_${series}_${type}_${component}.pdf`,file);
        assert.equal(direct[i].target,'_blank');
        assert.match(direct[i].rel,/noopener/);
      }
      if (d.querySelector('#q1-scheme')) assert(box.querySelector('a[href="#q1-scheme"]'),`${file} lost the inline reader link`);
    }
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
  for (const {target,fragment,file,ref} of references) {
    if (target==='coding-studio.html' && fragment==='your-turn') continue; // Checked after mounting Studio below.
    assert(fragments.get(target)?.has(fragment),`${file}: no anchor for ${ref}`);
  }
  assert.equal(schemes,563);
  assert.equal(workedQuestions,563);
  assert.equal(workedEditions,72);
  assert.equal((await text('study-plan.html')).match(/data-plan-skill=/g)?.length,129);
  assert(!paths.has('assets/js/calendar-weeks.js'),'The dated plan must not ship');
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

test('hosted teacher definitions augment timed practice in memory only',async()=>{
  const p=await page('exams.html','#teacher-quizzes'), w=p.window, d=w.document;
  const fixture={id:'teacher-hosted-fixture',title:'Hosted classroom fixture',origin:'teacher',
    chapter:3,paper:'paper-1',durationMin:10,totalMarks:1,questions:[
      {id:'1',number:1,type:'numeric',text:'What is two plus two?',marks:1,answer:4}
    ]};
  try {
    w.fetch=()=>assert.fail('The public client must not make a private API request');
    w.requestAnimationFrame=fn=>fn();
    w.HTMLElement.prototype.scrollIntoView=()=>{};
    for (const script of ['assets/js/store.js','content/data.js','assets/js/timed-practice.js']) w.eval(await text(script));
    assert.equal(w.CS.installHostedTeacherSets([fixture,{...fixture,totalMarks:10}]),false);
    assert.equal(w.CS.hostedTeacherCount(),0);
    assert.equal(w.CS.installHostedTeacherSets([fixture]),true);
    assert.equal(w.CS.hostedTeacherCount(),1);
    assert.equal((await w.CS.getExam(fixture.id)).title,fixture.title);
    assert.equal((await w.CS.getAllExams()).length,86);
    await w.CS.initExams();
    assert.match(d.querySelector('#teacher-quizzes').textContent,/available after owner sign-in/);
    assert.equal(d.querySelector('#teacher-quizzes h3 a').textContent,fixture.title);
    assert.equal(d.querySelector('#teacher-quizzes a[href="/cdn-cgi/access/logout"]').textContent,'Sign out');
    assert.equal(w.localStorage.getItem(w.CS.KEYS.timedSets),null);
    assert.equal(w.CS.exportAll().timedSets.length,0);
  } finally { w.close(); }
});

test('timed sets and progress restore locally from a private backup without changing published sets',async()=>{
  const [target,visitor]=await Promise.all([page('exams.html','#local-practice'),page('exams.html')]);
  const scripts=await Promise.all(['assets/js/store.js','content/data.js','assets/js/timed-practice.js'].map(text));
  const now=Date.now(), date=new Date(now).toISOString();
  const mock={id:'local-mock-fixture',title:'Test classroom mock',origin:'teacher',provenance:'teacher-mock-pdf',paper:'paper-1',durationMin:45,totalMarks:2,questions:[
    {id:'1',number:1,type:'text',topic:'info-rep',text:'Explain the test value.',marks:1,answer:[{text:'One point.',marks:1}]},
    {id:'2',number:2,type:'numeric',topic:'info-rep',text:'Enter the test value.',marks:1,answer:3}
  ]};
  const r={id:'att-copy',examId:mock.id,examTitle:mock.title,paper:'paper-1',origin:'teacher',finishedAt:date,marks:1,total:2,answers:{'1':'My original answer','2':'3'},ticks:{'1':[false]}};
  const draft={id:'att-open',examId:mock.id,examTitle:mock.title,startedAt:date,endsAt:now+2700000,order:['1','2'],answers:{'1':'My draft answer'},flags:['1'],index:0};
  const chapters=[[1,2],[3],[4],[5],[6]].map(group=>({...mock,id:`local-quiz-fixture-${group.join('-')}`,
    title:`Test teacher quiz ${group.join(' & ')}`,provenance:'teacher-source-transcription',chapter:group[0],chapters:group}));
  const reconstruction={...chapters[0],id:'local-reconstruction-fixture',title:'Test AI reconstruction',origin:'ai',provenance:'class-topic-reconstruction'};
  const backup={app:'cs9618-topical-quiz',version:2,timedSets:[mock,...chapters,reconstruction],results:[r],drafts:{[mock.id]:draft},calendar:{done:{'2026-11-18':true}}};
  try {
    for (const p of [target,visitor]) {
      p.window.fetch=()=>{assert.fail('Public timed practice should not fetch private data');};
      p.window.requestAnimationFrame=fn=>fn();
      p.window.HTMLElement.prototype.scrollIntoView=()=>{};
      scripts.forEach(s=>p.window.eval(s));
      await p.window.CS.initExams();
    }
    const w=target.window, d=w.document, CS=w.CS;
    assert.match(d.getElementById('catalog-count').textContent,/^85 sets/);
    assert.match(d.querySelector('#teacher-quizzes').textContent,/No classroom sets/);
    assert(d.querySelector('nav a[href="#teacher-quizzes"]'));
    assert(d.getElementById('restore-teacher'));
    assert.equal(d.querySelector('#study-desk-practice h2').textContent,'Study Desk practice');
    assert(!/\bAI (?:mock|quiz|practice)\b/i.test(d.getElementById('examList').textContent));
    const original=await CS.getExam('ai-chapter-quiz-01');
    assert.equal(original.origin,'ai');
    assert.equal(original.id,'ai-chapter-quiz-01');
    assert.match(original.title,/Study Desk quiz/);
    assert.match(w.CS_EMBEDDED.exams[original.id].title,/AI Quiz/);
    const blob=new w.File([JSON.stringify(backup)],'private-fixture.json',{type:'application/json'});
    assert.equal(typeof blob.text,'undefined'); // FileReader fallback, as on older file providers
    const result=CS.importAll(await CS.readBackup(blob),'merge');
    assert.deepEqual({...result},{attempts:1,drafts:1,timedSets:7});
    await CS.initExams();
    assert.match(d.getElementById('catalog-count').textContent,/^92 sets/);
    assert.match(d.querySelector('#teacher-quizzes .teacher-mock-card').textContent,/Resume mock/);
    assert.match(d.querySelector('#teacher-quizzes').textContent,/6 teacher sets/);
    assert.equal(d.querySelector('#teacher-quizzes details'),null);
    assert.deepEqual([...d.querySelectorAll('#teacher-quizzes .teacher-set-list h3 a')].map(a=>new URL(a.href).searchParams.get('id')),chapters.map(e=>e.id));
    assert.match(d.querySelector('#teacher-quizzes .practice-row').textContent,/Chapters 1 & 2/);
    assert(!d.querySelector('#teacher-quizzes').textContent.includes(reconstruction.title));
    assert.match(d.querySelector('#study-desk-practice').textContent,/Test Study Desk reconstruction/);
    assert.equal((await CS.getExam(mock.id)).questions.length,2);
    assert.equal(CS.getDraft(mock.id).endsAt,draft.endsAt);
    assert.deepEqual(JSON.parse(JSON.stringify(CS.getDraft(mock.id).flags)),['1']);
    assert.equal(CS.results()[0].answers['1'],'My original answer');
    assert.equal(CS.load(CS.KEYS.calendar,{}).done['2026-11-18'],true);
    assert.equal(CS.exportAll().timedSets.length,7);
    const collision={...mock,id:'studio-foundations-theory',title:'Not a published replacement'};
    const repeat=CS.importAll({...backup,results:[{...r,marks:0}],timedSets:[mock,collision]},'merge');
    assert.deepEqual({...repeat},{attempts:0,drafts:0,timedSets:0});
    assert.equal(CS.results()[0].marks,1);
    assert.notEqual((await CS.getExam(collision.id)).title,collision.title);
    assert.equal(await visitor.window.CS.getExam(mock.id),null);
    assert.equal(visitor.window.CS.results().length,0);

    const before=w.localStorage.getItem(CS.KEYS.results);
    assert.throws(()=>CS.importAll({...backup,timedSets:[{...mock,durationMin:'unknown'}]},'merge'),/invalid questions/);
    assert.equal(w.localStorage.getItem(CS.KEYS.results),before);
    const storage=w.Storage.prototype, set=storage.setItem;
    storage.setItem=function(k,v){ if(k===CS.KEYS.timedSets)throw new Error('synthetic quota limit'); return set.call(this,k,v); };
    try {
      assert.throws(()=>CS.importAll({...backup,timedSets:[{...mock,id:'another-mock'}],results:[{...r,id:'another-attempt'}]},'merge'),/could not restore/);
      assert.equal(w.localStorage.getItem(CS.KEYS.results),before);
      assert.equal(Object.keys(CS.importedExams()).length,7);
    } finally { storage.setItem=set; }
    const legacy=CS.importAll({app:backup.app,version:1,results:[{...r,id:'att-legacy'}]},'merge');
    assert.equal(legacy.attempts,1);
    assert.equal(CS.getDraft(mock.id).endsAt,draft.endsAt);
  } finally { target.window.close(); visitor.window.close(); }
});

test('all 100 pseudocode solutions run on the published interpreter, with independent edge cases',async()=>{
  const [bank,tracks,engine]=await Promise.all([
    loadBundle('assets/js/studio/practice.js','PseudocodePractice'),
    loadBundle('assets/js/studio/lessons.js','StudioLessons'),text('assets/js/pseudo/engine.js')
  ]);
  const track=tracks.find(t=>t.id==='pseudocode'), all=Object.values(bank).flat();
  assert.deepEqual(Object.keys(bank),track.lessons.map(l=>l.id));
  assert.equal(all.length,100);
  assert.deepEqual(all.map(q=>q.id),track.exerciseIds);
  assert.equal(new Set(track.exerciseIds).size,100);
  assert.equal(new Set(all.map(q=>q.title)).size,100);
  assert.deepEqual(['easy','medium','hard'].map(level=>all.filter(q=>q.level===level).length),[36,42,22]);
  const p=new JSDOM('',{runScripts:'outside-only'});
  try {
    p.window.eval(engine);
    const run=(source,input)=>{
      const m=new p.window.PseudoEngine.Machine(source,input.signal===''?[]:input.signal.split('\n'),JSON.parse(input.setup||'{}'));
      while(m.step()) {}
      return m;
    };
    for (const [topic,group] of Object.entries(bank)) {
      assert(group.length>=14,topic);
      assert.deepEqual([...new Set(group.map(q=>q.level))],['easy','medium','hard'],topic);
      for (const q of group) {
        assert.match(q.id,/^pc-[a-z\d-]+$/);
        assert(q.title&&q.concept&&q.prompt&&q.hint&&q.cases.length>=3,q.id);
        assert(q.starter.includes('// TODO')&&!q.solution.includes('// TODO'),q.id);
        assert(new Set(q.cases.map(c=>JSON.stringify([c.signal,c.setup]))).size===q.cases.length,`${q.id}: duplicate fixtures`);
        for (const [i,c] of q.cases.entries()) {
          const label=`${q.id}: case ${i+1}`;
          const m=run(q.solution,c);
          assert.equal(m.output.join('\n'),c.expected.text,label);
          for (const [name,value] of Object.entries(c.expected.files||{})) assert.equal(m.fileText(name),value,`${label} file ${name}`);
        }
      }
    }
  } finally { p.window.close(); }
});

test('Your Turn opens distinct exercises, filters levels, checks output and preserves lesson and exercise drafts',async()=>{
  const files=['store','studio/lessons','studio/practice','pseudo/engine','studio/studio'];
  const scripts=await Promise.all(files.map(n=>text(`assets/js/${n}.js`)));
  const key='cs9618.studio.v1', lessonKey='pseudocode:values';
  const first=await page('coding-studio.html','?track=pseudocode#your-turn');
  const w=first.window, d=w.document, $=id=>d.getElementById(id);
  const open=async()=>{await new Promise(resolve=>setImmediate(resolve));};
  const select=(el,value)=>{el.value=value;el.dispatchEvent(new w.Event('change',{bubbles:true}));};
  const edit=source=>{$('studio-code').value=source;$('studio-code').dispatchEvent(new w.Event('input',{bubbles:true}));};
  const setup=(win,raw)=>{
    win.localStorage.setItem(key,raw);
    win.HTMLElement.prototype.scrollIntoView=()=>{};
    win.requestAnimationFrame=fn=>fn();
    scripts.forEach(s=>win.eval(s));
  };
  const previous='// previous lesson draft';
  const prior=JSON.stringify({passed:{[lessonKey]:true},drafts:{[lessonKey]:{mode:'practice',practice:{code:previous}},'sql:select':{example:{code:'SELECT 1;'}}}});
  try {
    setup(w,prior);
    assert($('your-turn'));
    assert.equal(d.querySelectorAll('.studio-outline ol li').length,7);
    assert(d.querySelector('.studio-outline a[href="#library"]'));
    assert.equal($('studio-code').value,previous);
    assert.match($('studio-track-count').textContent,/1 of 7 lesson checks/);
    assert.match($('studio-bank-count').textContent,/0 of 100/);
    assert.equal($('studio-exercise').options.length,15); // original intro plus 14 exercises
    $('studio-next-exercise').click();
    const q=w.PseudocodePractice.values[0], id=q.id;
    assert.equal(new URL(w.location.href).searchParams.get('exercise'),id);
    assert.equal($('studio-code').value,q.starter);
    assert.match($('studio-editor-prompt').textContent,/Total distance · Easy/);
    select($('studio-level'),'hard');
    assert.equal($('studio-exercise').options.length,4); // current Easy, intro, two Hard
    assert.equal($('studio-exercise').value,id);
    $('studio-check').click();
    await open();
    assert.equal(d.querySelectorAll('.case-fail').length,q.cases.length);
    assert.match($('studio-bank-count').textContent,/0 of 100/);
    edit(q.solution);
    $('studio-check-workbench').click();
    await open();
    assert.equal(d.querySelectorAll('.case-pass').length,q.cases.length);
    assert.match($('studio-bank-count').textContent,/1 of 100/);
    assert.match($('studio-exercise').selectedOptions[0].textContent,/Checked/);
    $('studio-example').click();
    assert.match($('studio-code').value,/Area/);
    $('studio-practice').click();
    assert.equal($('studio-code').value,q.solution);
    $('studio-next-exercise').click();
    assert.match($('studio-editor-prompt').textContent,/Find the finish time · Hard/);
    select($('studio-exercise'),'');
    assert.equal($('studio-code').value,previous);
    select($('studio-level'),'all');
    select($('studio-exercise'),id);
    assert.equal($('studio-code').value,q.solution);
    const transfer=w.CS.exportAll();
    assert.equal(transfer.studio.drafts['sql:select'].example.code,'SELECT 1;');
    assert.equal(transfer.studio.drafts[`pseudocode:${id}`].practice.code,q.solution);
    const reload=await page('coding-studio.html',w.location.search+'#workbench');
    try {
      setup(reload.window,JSON.stringify(transfer.studio));
      assert.equal(reload.window.document.getElementById('studio-code').value,q.solution);
      assert.match(reload.window.document.getElementById('studio-bank-count').textContent,/1 of 100/);
    } finally { reload.window.close(); }
  } finally { w.close(); }
});

test('the full pseudocode lab traces a separate copy of an exercise with its input files',async()=>{
  const lab=await page('pseudocode.html','?exercise=pc-file-first-line#lab-exercise'), w=lab.window, d=w.document;
  const studio=await page('coding-studio.html','?track=pseudocode&exercise=pc-file-first-line#workbench'), s=studio.window;
  const read=async(win,names)=>{for (const n of names) win.eval(await text(`assets/js/${n}.js`));};
  try {
    s.HTMLElement.prototype.scrollIntoView=()=>{};
    s.requestAnimationFrame=fn=>fn();
    await read(s,['store','studio/lessons','studio/practice','pseudo/engine','studio/studio']);
    const q=s.PseudocodePractice.files[0];
    const code=s.document.getElementById('studio-code');
    code.value=q.solution;
    code.dispatchEvent(new s.Event('input'));
    assert.equal(s.document.getElementById('studio-setup-box').open,true);
    assert.equal(s.document.getElementById('studio-full-lab').href,w.location.href);
    w.localStorage.setItem(s.CS.KEYS.studio,s.localStorage.getItem(s.CS.KEYS.studio));
    await read(w,['store','pseudo/engine','studio/practice','pseudo/editor']);
    assert.equal(d.getElementById('lab-exercise').hidden,false);
    assert.equal(d.getElementById('lab-exercise-title').textContent,q.title);
    assert.equal(d.getElementById('source').value,q.solution);
    assert.match(d.getElementById('seed-files').textContent,/note\.txt/);
    assert.match(d.getElementById('lab-exercise-back').href,/lesson=files&exercise=pc-file-first-line&mode=practice#workbench$/);
    d.getElementById('step').click();
    assert.match(d.getElementById('status').textContent,/line/i);
    d.getElementById('source').value='';
    d.getElementById('source').dispatchEvent(new w.Event('input'));
    assert.equal(w.CS.load(w.CS.KEYS.studio,{}).drafts[`pseudocode:${q.id}`].practice.code,q.solution);
  } finally { w.close(); s.close(); }
});

test('the AS Library is searchable and all 47 original worked examples run as shown',async()=>{
  const studio=await page('coding-studio.html','?track=pseudocode#library-bubble-sort');
  const w=studio.window, d=w.document, $=id=>d.getElementById(id);
  const examples=await loadBundle('assets/js/studio/library-examples.js','PseudocodeLibraryExamples');
  try {
    w.eval(await text('assets/js/pseudo/engine.js'));
    const cards=[...d.querySelectorAll('[data-library-card]')];
    assert.equal(cards.length,47);
    assert.deepEqual(cards.map(card=>card.dataset.libraryCard),Object.keys(examples));
    for (const id of ['input','output','declare','array-1d','array-2d','record','linear-search','bubble-sort','for','while','repeat','if','case','function','procedure','passing-parameters','eof','append-file','int','rand','mid','length','right','ucase-lcase']) assert(examples[id],id);
    for (const card of cards) {
      const id=card.dataset.libraryCard, sample=examples[id];
      assert(card.querySelector('.library-syntax code').textContent.trim(),id);
      assert(card.querySelector('summary span').textContent.trim(),id);
      assert.equal(card.querySelector('.library-code code').textContent,sample.source,id);
      assert.equal(card.querySelector('a').getAttribute('href'),`pseudocode.html?library=${id}#library-example`);
      const m=new w.PseudoEngine.Machine(sample.source,sample.inputs?.split('\n')||[],sample.files||{});
      while(m.step()) {}
      const sections=[...card.querySelectorAll('.library-sample > div')];
      const output=sections.find(el=>el.querySelector('h5').textContent==='Console output');
      assert.equal(m.output.join('\n'),output?.querySelector('pre').textContent||'',id);
      const written=sections.find(el=>el.querySelector('h5').textContent==='Resulting file contents');
      for (const row of written?.querySelectorAll('dl div')||[]) assert.equal(m.fileText(row.querySelector('dt').textContent),row.querySelector('pre').textContent,id);
    }
    w.requestAnimationFrame=fn=>fn();
    w.eval(await text('assets/js/studio/library.js'));
    assert($('library-bubble-sort').open);
    assert.match($('library-count').textContent,/47 entries/);
    const search=value=>{ $('library-search').value=value; $('library-search').dispatchEvent(new w.Event('input')); };
    search('  BUBBLE   sort  ');
    assert.deepEqual(cards.filter(c=>!c.hidden).map(c=>c.id),['library-bubble-sort']);
    search('zznothinghere');
    assert.match($('library-count').textContent,/No entries match/);
    $('library-clear').click();
    assert(cards.every(card=>!card.hidden));
  } finally { w.close(); }

  const lab=await page('pseudocode.html','?library=eof#library-example');
  try {
    const p=lab.window, doc=p.document;
    p.requestAnimationFrame=fn=>fn();
    p.localStorage.setItem('cs9618.studio.v1','{"drafts":{"pseudocode:files":{"code":"do not overwrite"}}}');
    for (const name of ['store','pseudo/engine','studio/practice','studio/library-examples','pseudo/editor']) p.eval(await text(`assets/js/${name}.js`));
    assert(!doc.getElementById('library-example').hidden);
    assert.equal(doc.getElementById('source').value,examples.eof.source);
    assert.match(doc.getElementById('seed-files').textContent,/survey\.txt/);
    assert.match(doc.getElementById('library-example-back').href,/#library-eof$/);
    assert.match(p.localStorage.getItem('cs9618.studio.v1'),/do not overwrite/);
  } finally { lab.window.close(); }
});

test('the blank monthly calendar starts on Monday, handles leap dates and stores only personal events',async()=>{
  const p=await page('calendar-plan.html','?date=2028-02-29'), w=p.window, d=w.document, $=id=>d.getElementById(id);
  try {
    w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
    w.HTMLDialogElement.prototype.close=function(){this.open=false;};
    w.confirm=()=>true;
    w.eval(await text('assets/js/store.js'));
    const CS=w.CS;
    const key=CS.KEYS.calendar;
    const old={done:{'2026-11-18':true},retired:'kept'};
    w.localStorage.setItem(key,JSON.stringify(old));
    for(const file of ['calendar-core','calendar-plan'])w.eval(await text(`assets/js/${file}.js`));
    const Cal=w.StudyCalendar;
    const grid=() => [...d.querySelectorAll('tbody [data-calendar-date]')].map(b=>b.dataset.calendarDate);
    const check=(title,first,last,number)=>{
      assert.equal($('calendar-title').textContent,title);
      assert.equal(grid().length,number);
      assert.equal(grid()[0],first);
      assert.equal(grid().at(-1),last);
      assert(d.querySelectorAll('.month-grid td.saturday:nth-child(6)').length===number/7);
      assert(d.querySelectorAll('.month-grid td.sunday:nth-child(7)').length===number/7);
      assert.equal(d.querySelectorAll('.month-day[tabindex="0"]').length,1);
    };
    assert.deepEqual([...d.querySelectorAll('.month-grid th')].map(th=>th.abbr),['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']);
    check('February 2028','2028-01-31','2028-03-05',35);
    assert.match($('calendar-agenda').textContent,/No events on this day/);
    assert.equal(d.querySelectorAll('.month-chip').length,0);
    assert.equal(w.localStorage.getItem(key),JSON.stringify(old));
    assert.equal(Cal.monthWeeks('2021-02-01').length,4);
    assert.equal(Cal.monthWeeks('2026-11-01').length,6);
    $('calendar-prev').click();
    check('January 2028','2027-12-27','2028-02-06',42);
    $('calendar-prev').click();
    check('December 2027','2027-11-29','2028-01-02',35);
    $('calendar-next').click();$('calendar-next').click();
    d.querySelector('[data-calendar-date="2028-02-28"]').click();
    d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert.equal(d.activeElement.dataset.calendarDate,'2028-02-29');
    $('calendar-add').click();
    assert($('calendar-editor').open);
    assert.equal($('event-date').value,'2028-02-29');
    $('event-title').value='Revisit <arrays>';
    $('event-time').value='18:00';
    $('event-notes').value='<img src=x>\nBring notes';
    const save=()=>$('calendar-event-form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
    save();
    assert(!$('calendar-editor').open);
    assert.match($('calendar-agenda').textContent,/Revisit <arrays>/);
    assert(!d.querySelector('#calendar-agenda img'));
    const [id]=Object.keys(CS.calendarEvents());
    assert.equal(CS.calendarEvents()[id].date,'2028-02-29');
    $('calendar-agenda').querySelector('button').click();
    $('event-date').value='2028-03-01';
    $('event-type').value='exam';
    $('event-complete').checked=true;
    save();
    assert.match($('calendar-title').textContent,/March 2028/);
    assert.match($('calendar-agenda').textContent,/Exam · 18:00 · Complete/);
    const backup=CS.exportAll(), expectedEvent={...backup.calendar.events[id]};
    assert.equal(backup.calendar.done['2026-11-18'],true);
    assert.throws(()=>CS.importAll({...backup,calendar:{events:{bad:{...expectedEvent,date:'2028-02-30'}}}},'merge'),/invalid calendar event/);
    assert.throws(()=>CS.importAll({...backup,calendar:{events:{bad:{...expectedEvent,type:'constructor'}}}},'merge'),/invalid calendar event/);
    $('calendar-agenda').querySelector('button').click();$('calendar-delete').click();
    assert.equal(Object.keys(CS.calendarEvents()).length,0);
    assert.match($('calendar-agenda').textContent,/No events/);
    CS.importAll(backup,'merge');
    w.dispatchEvent(new w.Event('cs9618:restored'));
    assert.deepEqual({...CS.calendarEvents()[id]},expectedEvent);
    assert.match($('calendar-agenda').textContent,/Revisit <arrays>/);
    const second={...expectedEvent,title:'New event'};
    CS.importAll({app:backup.app,version:1,calendar:{done:{old:true},events:{[id]:second,second}}},'merge');
    assert.equal(CS.calendarEvents()[id].title,expectedEvent.title);
    assert.equal(CS.calendarEvents().second.title,'New event');
    assert.equal(CS.exportAll().calendar.done.old,true);
    assert.equal(CS.exportAll().calendar.retired,'kept');
    $('calendar-today').click();
    assert.equal(d.querySelector('.month-day[aria-current="date"]').dataset.calendarDate,Cal.today());
  } finally { w.close(); }
});

test('Progress shows personal calendar activity and one Study Desk practice source for old attempts',async()=>{
  const p=await page('progress.html'), w=p.window, d=w.document;
  try {
    for(const file of ['assets/js/store.js','content/data.js','assets/js/calendar-core.js','assets/js/studio/lessons.js','assets/js/progress-page.js'])w.eval(await text(file));
    const {CS}=w, date='2095-01-01';
    CS.setCalendarEvent('calendar-test',{date,time:'',type:'study',title:'Review files',notes:'',done:false});
    const r={marks:3,total:5,finishedAt:'2026-11-18T12:00:00.000Z',durationUsedSec:65,paper:'paper-1'};
    CS.addResult({...r,id:'hist-1',examId:'ai-chapter-quiz-01',examTitle:'AI Quiz — Old title',origin:'ai'});
    CS.addResult({...r,id:'hist-2',examId:'studio-foundations-theory',examTitle:'Studio sprint',origin:'ai'});
    CS.addResult({...r,id:'hist-3',examId:'local-class',examTitle:'Classroom title',origin:'teacher'});
    await CS.initProgress();
    assert(d.querySelector(`.progress-start a[href="calendar-plan.html?date=${date}"]`));
    assert.match(d.querySelector('.study-tiles').textContent,/0\/1 events complete/);
    assert(!/before Paper 1|study block|AI (?:Quiz|practice)/.test(d.getElementById('progress').textContent));
    const select=d.getElementById('history-source');
    assert.equal([...select.options].filter(option=>option.value==='Study Desk practice').length,1);
    select.value='Study Desk practice';select.dispatchEvent(new w.Event('change'));
    assert.match(d.getElementById('history-count').textContent,/2 attempts/);
    assert.match(d.getElementById('history-results').textContent,/Study Desk quiz — Old title/);
    assert(!d.getElementById('history-results').textContent.includes('Classroom title'));
    assert.match(CS.results().find(e=>e.id==='hist-1').examTitle,/AI Quiz/);
  } finally { w.close(); }
});
