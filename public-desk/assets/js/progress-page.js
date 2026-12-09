(function(CS,Cal){
  'use strict';
  const $=id=>document.getElementById(id), esc=CS.esc;
  const tracks=window.StudioLessons || [];
  const topicIds=['info-rep','communication','hardware','processor','system-software','security','ethics','databases','algorithms','data-types','programming','software-dev'];
  const topicPaper=id=>topicIds.indexOf(id)<8?'Paper 1':'Paper 2';
  const pct=(marks,total)=>Math.max(0,Math.min(100,CS.pct(marks,total)));
  const num=n=>Number.isFinite(n)&&n>=0?n:0;
  const array=v=>Array.isArray(v)?v:[];
  const source=r=>r.origin==='teacher'?'Teacher':r.origin==='ai'||r.examId?.startsWith('studio-foundations-')?'Study Desk practice':r.origin==='custom'?'Custom':'Unlabelled';
  const paper=r=>r.paper==='paper-1'?'Paper 1':r.paper==='paper-2'?'Paper 2':'Other';
  const dateLabel=value=>{const d=new Date(value);return Number.isFinite(+d)?d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Date unavailable';};
  const review=r=>`result.html?attempt=${encodeURIComponent(r.id)}`;
  const meter=(checked,total,label)=>`<progress class="learn-meter" max="${total||1}" value="${checked}" aria-label="${esc(label)}"></progress>`;
  CS.initProgress=async()=>{
    const exams=await CS.getAllExams(), allIds=new Set(exams.map(e=>e.id)), host=$('progress');
    const data=array(CS.results()).filter(r=>r&&typeof r.id==='string').slice().sort((a,b)=>(Date.parse(b.finishedAt)||0)-(Date.parse(a.finishedAt)||0));
    const results=data.filter(r=>num(r.total)>0);
    const events=Object.values(CS.calendarEvents()), completed=events.filter(e=>e.done).length;
    const today=Cal.today(), next=events.filter(e=>!e.done && e.date>=today)
      .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
    const plan=CS.load('cs9618.as-plan.v1',{})||{}, studio=CS.load('cs9618.studio.v1',{})||{};
    const checked=new Set(array(plan.skills)).size, noteCount=Object.values(CS.noteProgress()||{}).filter(n=>n?.done).length;
    const tracksProgress=tracks.map(t=>[t,t.lessons.filter(l=>studio.passed?.[`${t.id}:${l.id}`]===true).length]);
    const tried=new Set(data.map(r=>r.examId).filter(id=>allIds.has(id))).size;
    const topicStats=Object.fromEntries(topicIds.map(id=>[id,{got:0,tot:0}]));
    for(const r of results){
      for(const [id,value] of Object.entries(r.perTopic||{})){
        if(!Object.hasOwn(topicStats,id)||!value)continue;
        topicStats[id].got+=num(value.got);topicStats[id].tot+=num(value.tot);
      }
    }
    const lowest=topicIds.filter(id=>topicStats[id].tot>=5).sort((a,b)=>topicStats[a].got/topicStats[a].tot-topicStats[b].got/topicStats[b].tot)[0];
    const last=data[0], ongoing=exams.filter(e=>CS.getDraft(e.id)).length;
    const totals=results.reduce((n,r)=>n+num(r.durationUsedSec),0);
    host.innerHTML=`<section class="workspace-surface practice-start progress-start" aria-label="Next steps"><div><p class="kicker">A USEFUL NEXT STEP</p>
      <h2>${lowest?`Revisit ${esc(CS.topicLabel(lowest).replace(/^\d+ · /,''))}`:ongoing?'Finish a saved attempt':next?'Open your calendar':'Start with a short practice set'}</h2>
      <p>${lowest?'This is your lowest recorded topic with at least 5 marks available across attempts. Check a recent answer, then try a fresh question.':ongoing?'Timed practice keeps your existing draft and its original start time.':next?`${esc(next.title)} · ${Cal.formatDay(next.date)}. Or start a timed set to collect marks.`:'There is not enough timed evidence yet. Run a short set and review the answers before comparing scores.'}</p>
      <div class="workspace-actions">${lowest?`<a class="btn btn-primary" href="study-plan.html#topic-${lowest}">Open the topic guide →</a>`:ongoing?'<a class="btn btn-primary" href="exams.html">Continue in Timed practice →</a>':next?`<a class="btn btn-primary" href="calendar-plan.html?date=${next.date}">Open calendar →</a>`:'<a class="btn btn-primary" href="exams.html?time=short#exam-catalog">Find a short set →</a>'}${last?`<a class="btn" href="${review(last)}">Review latest attempt</a>`:''}</div></div>
      <div class="practice-snapshot"><p class="kicker">TIMED PRACTICE</p><strong>${data.length}<small> submitted</small></strong><span>${Math.round(totals/60)} min recorded · ${tried}/${exams.length} current sets tried</span><a href="#history">Jump to history ↓</a></div></section>
      <nav class="workspace-jumps" aria-label="Progress sections"><a href="#study-activity">Study activity</a><a href="#timed-evidence">Timed evidence</a><a href="#history">Attempt history</a></nav>
      <section class="workspace-section" id="study-activity" aria-labelledby="study-activity-title"><div class="workspace-head"><div><p class="kicker">THE WORK YOU PUT IN</p><h2 id="study-activity-title">Study activity</h2><p>Completion shows what you practised, not a prediction of your exam grade.</p></div></div>
      <div class="study-tiles"><article class="workspace-surface"><p class="kicker">CALENDAR PLAN</p><h3>${events.length?`${completed}/${events.length} events complete`:'No events yet'}</h3>${events.length?meter(completed,events.length,'Personal calendar events complete'):''}<p>${next?`Next: ${esc(next.title)} · ${Cal.formatDay(next.date)}`:'Add your own study sessions or deadlines.'}</p><a href="calendar-plan.html">Open your calendar →</a></article>
       <article class="workspace-surface"><p class="kicker">MASTER PLAN</p><h3>${checked} skills checked</h3><p>${noteCount} notes sections ticked · ${array(plan.attempts).length} paper scores logged separately.</p><a href="study-plan.html">See the Master Plan →</a></article>
       <article class="workspace-surface"><p class="kicker">CODING STUDIO</p><h3>${tracksProgress.reduce((a,[,v])=>a+v,0)}/${tracksProgress.reduce((a,[t])=>a+t.lessons.length,0)} lesson checks</h3>
       <ul class="study-track-list">${tracksProgress.map(([t,v])=>`<li><a href="coding-studio.html?track=${t.id}#lesson">${esc(t.name)}</a><span>${v}/${t.lessons.length}</span></li>`).join('')}${tracks.filter(t=>t.exerciseIds?.length).map(t=>`<li><a href="coding-studio.html?track=${t.id}#your-turn">Pseudocode exercises</a><span>${t.exerciseIds.filter(id=>studio.passed?.[`${t.id}:${id}`]===true).length}/${t.exerciseIds.length}</span></li>`).join('')}</ul></article></div></section>
      <section class="workspace-section" id="timed-evidence" aria-labelledby="timed-evidence-title"><div class="workspace-head"><div><p class="kicker">MARKS FROM SUBMITTED SETS</p><h2 id="timed-evidence-title">Timed evidence</h2><p>Latest scores and topic marks include self-marking; unmarked written work can lower the totals shown. Different sets and sources are not directly comparable.</p></div></div>
      <div class="progress-papers">${['paper-1','paper-2'].map((id,i)=>{
        const group=results.filter(r=>r.paper===id), latest=group[0];
        return `<article class="workspace-surface"><p class="kicker">PAPER ${i+1} · ${i?'PROGRAMMING':'THEORY'}</p><h3>${latest?`${pct(latest.marks,latest.total)}% <small>latest</small>`:'No submitted set yet'}</h3><p>${latest?`${esc(CS.practiceTitle(latest.examTitle,latest.origin))} · ${num(latest.marks)}/${num(latest.total)} · ${group.length} attempts`:'Start with a short set before drawing conclusions.'}</p>${latest?`<a href="${review(latest)}">Review this attempt →</a>`:`<a href="exams.html?paper=${id}&amp;time=short#exam-catalog">Find a short set →</a>`}</article>`;
      }).join('')}</div>
      <details class="workspace-disclosure" ${lowest?'open':''}><summary>Marks recorded by topic <span>${topicIds.filter(id=>topicStats[id].tot>0).length}/12 with evidence</span></summary>
       <div class="topic-evidence">${topicIds.map(id=>{const {got,tot}=topicStats[id];return `<div><span><a href="study-plan.html#topic-${id}">${esc(CS.topicLabel(id))}</a><small>${topicPaper(id)}</small></span>${meter(pct(got,tot),100,CS.topicLabel(id)+' marks percentage')}<b>${tot?`${Number(got.toFixed(1))}/${tot}`:'—'}</b></div>`;}).join('')}</div></details></section>
      <section class="workspace-section" id="history" aria-labelledby="attempt-history-title"><div class="workspace-head"><div><p class="kicker">YOUR RECORD</p><h2 id="attempt-history-title">Attempt history</h2><p>Attempts are saved to this browser. Use <strong>Backup / restore</strong> to bring over results from another Study Desk. Manually logged papers remain in the <a href="study-plan.html#plan-log">Master Plan</a>.</p></div></div>
       <div class="workspace-surface"><div class="practice-filters history-filters"><label>Paper<select id="history-paper"><option>All papers</option><option>Paper 1</option><option>Paper 2</option><option>Other</option></select></label>
       <label>Source<select id="history-source"><option>All sources</option><option>Teacher</option><option>Study Desk practice</option><option>Custom</option><option>Unlabelled</option></select></label></div>
       <p class="small workspace-muted" id="history-count" role="status"></p><div id="history-results"></div><button class="btn btn-sm" id="history-more" type="button">Show more attempts</button></div></section>`;
    let visible=12;
    function draw(){
      const p=$('history-paper').value,s=$('history-source').value;
      const list=data.filter(r=>(p==='All papers'||paper(r)===p)&&(s==='All sources'||source(r)===s));
      $('history-count').textContent=`${list.length} ${list.length===1?'attempt':'attempts'}${list.length>visible?` · showing ${visible}`:''}`;
      $('history-more').hidden=list.length<=visible;
      $('history-results').innerHTML=list.length?`<ol class="history-list">${list.slice(0,visible).map(r=>`<li class="history-row"><div><small>${esc(dateLabel(r.finishedAt))} · ${paper(r)} · ${source(r)}</small><h3>${esc(CS.practiceTitle(r.examTitle,r.origin)||'Practice set')}</h3>${r.autoSubmitted?'<small>Timer ended · auto-submitted</small>':''}</div><div class="history-score"><b>${num(r.marks)}/${num(r.total)}</b><small>${pct(r.marks,r.total)}% · ${CS.mmss(num(r.durationUsedSec))}</small></div><a class="btn btn-sm" href="${review(r)}">Review<span class="sr-only"> ${esc(CS.practiceTitle(r.examTitle,r.origin)||'attempt')}</span> →</a></li>`).join('')}</ol>`:`<div class="history-empty"><h3>${data.length?'No attempts match':'No submitted attempts yet'}</h3><p>${data.length?'Try a different paper or source.':'Start with one short set, then review it to start building a useful record.'}</p>${data.length?'':'<a href="exams.html?time=short#exam-catalog">Find your first set →</a>'}</div>`;
    }
    $('history-paper').onchange=$('history-source').onchange=()=>{visible=12; draw();};
    $('history-more').onclick=()=>{const previous=visible;visible+=12;draw();$('history-results').querySelectorAll('.history-row a')[previous]?.focus();};
    $('backupBtn').onclick=()=>CS.openBackup();
    draw();
    if(location.hash)requestAnimationFrame(()=>$(location.hash.slice(1))?.scrollIntoView());
  };
})(window.CS,window.StudyCalendar);
