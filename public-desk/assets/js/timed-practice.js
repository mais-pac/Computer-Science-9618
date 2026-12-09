(function(CS){
  'use strict';
  const labels=['Information representation','Communication and networking','Hardware','Logic gates and logic circuits','Processor fundamentals','Assembly language programming','Monitoring and control systems','System software','Security, privacy and data integrity','Ethics and ownership','Databases','Algorithm design and problem-solving','Data types and structures','Programming and data representation','Software development'];
  const $=id=>document.getElementById(id), esc=CS.esc;
  const examHref=e=>`exam.html?id=${encodeURIComponent(e.id)}`;
  const paperName=e=>e.paper==='paper-1'?'Paper 1':e.paper==='paper-2'?'Paper 2':'Mixed papers';
  function kind(e){return e.provenance==='studio-original'?'studio':e.origin==='teacher' ? (e.provenance==='teacher-mock-pdf'?'mock':'teacher') : e.origin==='ai' ? (e.id.startsWith('ai-teacher-mock-')?'ai-mock':'ai'):'custom';}
  const names={studio:'Studio sprint',mock:'Teacher mock',teacher:'Teacher chapter quiz','ai-mock':'Study Desk mock',ai:'Study Desk practice',custom:'Custom'};
  const chapterLinks=exams=>`<div class="grid grid-2 practice-chapters">${labels.map((name,i)=>{
    const group=exams.filter(e=>(e.chapters||[e.chapter]).includes(i+1));
    return `<div class="card"><h4>${i+1} · ${esc(name)}</h4>${group.length?group.map(e=>`<a href="${examHref(e)}">${esc(e.title)} →</a>`).join(''):'<p class="small workspace-muted">No set in this chapter</p>'}</div>`;
  }).join('')}</div>`;
  CS.initExams=async()=>{
    const exams=await CS.getAllExams(), host=$('examList');
    const results=CS.results(), drafts=CS.load(CS.KEYS.drafts,{}) || {};
    const draftList=exams.map(e=>({e,d:drafts[e.id]})).filter(o=>o.d).sort((a,b)=>Date.parse(b.d.startedAt)-Date.parse(a.d.startedAt));
    const unfinished=draftList[0], recent=results.slice().sort((a,b)=>Date.parse(b.finishedAt)-Date.parse(a.finishedAt))[0];
    const params=new URLSearchParams(location.search);
    let limit=10;
    const studioSets=exams.filter(e=>kind(e)==='studio');
    const mock=exams.filter(e=>kind(e)==='mock'), teachers=exams.filter(e=>kind(e)==='teacher'), aiSets=exams.filter(e=>kind(e)==='ai'), aiMocks=exams.filter(e=>kind(e)==='ai-mock');
    const hasTeacher=mock.length>0 || teachers.length>0;
    const hosted=CS.hostedTeacherCount();
    const imported=CS.importedExams();
    const copied=exams.filter(e=>Object.hasOwn(imported,e.id));
    const chapterName=e=>e.chapters?.length>1?`Chapters ${e.chapters.map(esc).join(' &amp; ')}`:e.chapter?`Chapter ${esc(e.chapter)}`:'';
    const attemptAction=(e,noun='')=>{
      const attempts=results.filter(r=>r.examId===e.id), best=attempts.length?Math.max(...attempts.map(r=>CS.pct(r.marks,r.total))):null;
      const draft=drafts[e.id], action=draft?'Resume':best!=null?'Retake':'Open';
      return `<div class="practice-row-actions">${best!=null?`<small>Best ${best}% · ${CS.plural(attempts.length,'attempt')}</small>`:''}<a class="btn btn-sm ${draft||noun===' mock'?'btn-primary':''}" href="${examHref(e)}">${action}${noun} →<span class="sr-only"> ${esc(e.title)}</span></a></div>`;
    };
    const practiceRow=e=>`<article class="practice-row"><div><span class="origin-pill ${kind(e)}">${kind(e)==='ai' && /reconstruction$/.test(e.provenance||'')?'Study Desk reconstruction':names[kind(e)]}</span><h3><a href="${examHref(e)}">${esc(e.title)}</a></h3><p>${paperName(e)}${chapterName(e)?` · ${chapterName(e)}`:''} · ${esc(e.durationMin)} min · ${esc(e.totalMarks)} marks${e.status==='closed'?' · open here':''}</p></div>${attemptAction(e)}</article>`;
    const aiChapters=aiSets.some(e=>e.id==='as-chapters-1-2-test-2026-09-21')?aiSets.map(e=>e.id==='as-chapters-1-2-test-2026-09-21'?{...e,chapters:[1,2]}:e):aiSets;
    host.innerHTML=`<section class="workspace-surface practice-start" aria-label="Start or continue timed practice"><div><p class="kicker">${unfinished?'PICK UP WHERE YOU LEFT OFF':'START HERE'}</p>
      <h2>${unfinished?esc(unfinished.e.title):'Choose a set that fits your time'}</h2><p>${unfinished?'Your answers and original start time are saved. Opening the draft does not restart the clock.':'Choose a 30-minute-or-less set for today, or open a full paper when you have longer.'}</p>
      <div class="workspace-actions">${unfinished?`<a class="btn btn-primary" href="${examHref(unfinished.e)}">Continue attempt →</a>`:'<a class="btn btn-primary" id="practice-short" href="#exam-catalog">Find a short set →</a>'}${recent?`<a class="btn" href="result.html?attempt=${encodeURIComponent(recent.id)}">Review last attempt</a>`:'<a class="btn" href="past-papers.html">Open an official paper</a>'}</div></div>
      <div class="practice-snapshot"><p class="kicker">ON THIS BROWSER</p><strong>${results.length}<small> submitted</small></strong><span>${draftList.length} ${draftList.length===1?'draft':'drafts'}</span><a href="progress.html#history">See attempt history →</a></div></section>
      <nav class="workspace-jumps" aria-label="Timed practice sections"><a href="#teacher-quizzes">Teacher quizzes${hasTeacher?` · ${mock.length+teachers.length}`:''}</a><a href="#exam-catalog">All timed sets</a><a href="#local-practice">Copy timed sets and progress</a><a href="#study-desk-practice">Study Desk practice</a><a href="past-papers.html">Official papers ↗</a></nav>
      <section class="workspace-section" id="teacher-quizzes" aria-labelledby="teacher-title"><div class="workspace-head"><div><p class="kicker">CLASSROOM SETS · ${hosted?'OWNER DESK':'PRIVATE TO THIS BROWSER'}</p><h2 id="teacher-title">Teacher quizzes</h2><p>${hosted?`${CS.plural(hosted,'set')} available after owner sign-in. Your answers and progress stay in this browser.`:hasTeacher?`${CS.plural(mock.length+teachers.length,'teacher set')} in this browser. The supplied mock and chapter quizzes are separate from Study Desk practice and official Cambridge papers.`:'No classroom sets have been copied to this browser yet.'}</p></div>${hosted?'<a class="btn btn-ghost" href="/cdn-cgi/access/logout">Sign out</a>':''}</div>
        ${hasTeacher?`${mock.map(e=>`<article class="card teacher-mock-card"><div><p class="kicker">${paperName(e).toUpperCase()} · TEACHER MOCK</p><h3><a href="${examHref(e)}">${esc(e.title)}</a></h3><p class="small">Recreated from the supplied teacher paper. The timer and unconfirmed marks are practice settings.</p><ul aria-label="Mock details"><li>${new Set(e.questions.map(q=>q.number)).size} questions</li><li>${e.totalMarks} practice marks</li><li>${e.durationMin}-minute practice timer</li></ul></div>${attemptAction(e,' mock')}</article>`).join('')}
          ${teachers.length?`<div class="teacher-sets"><h3>Chapter quizzes</h3><p class="small workspace-muted">Partial transcriptions of teacher quizzes. Some source context is missing; marking is self-assessed.</p><div class="teacher-set-list">${teachers.map(practiceRow).join('')}</div></div>`:''}`:
          `<div class="workspace-surface teacher-empty"><p>Import a classroom backup to see the teacher mock and every included chapter quiz here, without making them public.</p><div class="workspace-actions"><button class="btn btn-primary" id="restore-teacher" type="button">Import classroom sets</button><a href="#exam-catalog">Browse original practice →</a></div></div>`}
      </section>
      <section class="workspace-surface practice-start" id="local-practice" aria-labelledby="local-practice-title"><div><p class="kicker">PRIVATE TO THIS BROWSER</p>
        <h2 id="local-practice-title">${copied.length?'Your copied timed sets':'Bring your timed practice over'}</h2>
        <p>${copied.length?`${CS.plural(copied.length,'timed set')} copied to this browser. They are included in the catalogue below, not shared with other visitors.`:'In the full Study Desk, open Progress → Backup / restore → Export backup with timed sets. Restore that file here to bring your teacher quizzes, other timed sets and progress.'}</p>
        <div class="workspace-actions"><button class="btn" id="restore-practice" type="button">Restore a backup</button><a href="progress.html#history">Attempt history →</a></div>
      </div><p class="small workspace-muted">Backups and answers are read on your device. They are not uploaded.</p></section>
      <section class="workspace-section" id="exam-catalog" aria-labelledby="exam-catalog-title"><div class="workspace-head"><div><p class="kicker">THE CATALOGUE</p><h2 id="exam-catalog-title">Find a timed set</h2><p>Official Cambridge papers are in the archive, not mixed with these quizzes.</p></div><a class="btn btn-ghost" href="builder.html">+ Add a custom exam</a></div>
        <div class="workspace-surface practice-filters"><label for="examSearch">Search<input id="examSearch" type="search" placeholder="Topic, chapter or title"></label>
          <label for="exam-kind">Source<select id="exam-kind"><option value="all">Any source</option>${Object.entries(names).filter(([k])=>['studio','ai','ai-mock','custom'].includes(k)||hasTeacher).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
          <label for="exam-paper">Paper<select id="exam-paper"><option value="all">Both papers</option><option value="paper-1">Paper 1</option><option value="paper-2">Paper 2</option></select></label>
          <label for="exam-chapter">Chapter<select id="exam-chapter"><option value="all">Any chapter</option>${labels.map((x,i)=>`<option value="${i+1}">${i+1} · ${esc(x)}</option>`).join('')}</select></label>
          <label for="exam-time">Time available<select id="exam-time"><option value="all">Any length</option><option value="short">Up to 30 minutes</option><option value="long">Over 30 minutes</option></select></label></div>
        <p class="catalog-status workspace-muted small" role="status" id="catalog-count"></p><div id="examGrid"></div><div class="workspace-actions"><button class="btn" id="exam-more" type="button">Show more sets</button><button class="btn btn-ghost" id="exam-clear" type="button">Clear filters</button></div></section>
      <section class="workspace-section" id="study-desk-practice" aria-labelledby="study-desk-title"><div class="workspace-head"><div><p class="kicker">ORIGINAL / RECONSTRUCTED PRACTICE</p><h2 id="study-desk-title">Study Desk practice</h2><p>Original and AI-assisted quizzes and mocks. These are not supplied teacher papers or predictions of what you will be asked.</p></div></div>
        <details class="workspace-disclosure" id="practice-quizzes"><summary>Practice quizzes <span>${aiSets.length} sets</span></summary><p>Short quizzes and class-topic reconstructions. Chapters 7 and 8 also have separately labelled prediction exercises.</p>${chapterLinks(aiChapters)}
        <div class="mixed-practice"><h4>Mixed practice</h4>${aiSets.filter(e=>!e.chapter&&e.id!=='as-chapters-1-2-test-2026-09-21').map(e=>`<a href="${examHref(e)}">${esc(e.title)} →</a>`).join('')}</div></details>
        <details class="workspace-disclosure" id="practice-mocks"><summary>Practice mocks <span>${aiMocks.length} sets</span></summary><p>Generated mocks inspired by the topics of available teacher quizzes. Written answers are self-marked.</p>${chapterLinks(aiMocks)}</details></section>`;
    $('restore-practice').onclick=()=>CS.openBackup();
    if($('restore-teacher'))$('restore-teacher').onclick=()=>{CS.openBackup();$('backup-import')?.focus();};
    const selects=['exam-kind','exam-paper','exam-chapter','exam-time'];
    for(const name of selects){const el=$(name), value=params.get(name.replace('exam-',''));if([...el.options].some(o=>o.value===value))el.value=value;}
    function render(){
      const q=$('examSearch').value.trim().toLowerCase(), source=$('exam-kind').value, paper=$('exam-paper').value, chapter=$('exam-chapter').value, time=$('exam-time').value;
      const items=[...studioSets,...exams.filter(e=>kind(e)!=='studio')].filter(e=>{
        const k=kind(e);
        return (source==='all'||k===source) && (paper==='all'||e.paper===paper) && (chapter==='all'||(e.chapters||[e.chapter]).includes(Number(chapter))||(Number(chapter)<=2 && e.id==='as-chapters-1-2-test-2026-09-21')) &&
          (time==='all'||(time==='short')===(+e.durationMin<=30)) && (!q||[e.title,e.description,...(e.topics||[]),paperName(e),names[k],labels[e.chapter-1]].join(' ').toLowerCase().includes(q));
      });
      $('catalog-count').textContent=`${items.length} ${items.length===1?'set':'sets'}${items.length>limit?` · showing ${limit}`:''}`;
      $('exam-more').hidden=items.length<=limit;
      $('examGrid').innerHTML=items.length?items.slice(0,limit).map(practiceRow).join(''):'<div class="workspace-surface"><h3>No sets match these filters</h3><p>Try a wider search, or clear the filters below.</p></div>';
    }
    const resetPage=()=>{limit=10;render();};
    for(const id of selects)$(id).onchange=resetPage;
    $('examSearch').oninput=CS.debounce(resetPage,110);
    $('exam-more').onclick=()=>{const old=limit;limit+=10;render();$('examGrid').children[old]?.querySelector('a')?.focus();};
    $('exam-clear').onclick=()=>{for(const id of selects)$(id).value='all';$('examSearch').value='';resetPage();$('examSearch').focus();};
    if($('practice-short'))$('practice-short').onclick=()=>{$('exam-time').value='short';resetPage();};
    for(const a of host.querySelectorAll('a[href^="#"]'))a.addEventListener('click',()=>{const s=$(a.hash.slice(1));if(s?.tagName==='DETAILS')s.open=true;});
    render();
    const hash=location.hash.slice(1), previousIds=new Map([['ai-section','study-desk-practice'],['ai-quizzes','practice-quizzes'],['ai-mocks','practice-mocks']]);
    const section=hash?$(previousIds.get(hash)||hash):null;
    if(section){if(section.tagName==='DETAILS')section.open=true;requestAnimationFrame(()=>section.scrollIntoView());}
  };
})(window.CS);
