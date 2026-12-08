(function(CS,Cal){
  'use strict';
  if(!Cal)return;
  const $=s=>document.querySelector(s), esc=CS.esc, ui=$('#calendar-ui');
  if(!ui)return;
  const now=Cal.today();
  let done=Cal.normalise(CS.load(Cal.KEY,{})), first=Cal.weekOf(now), active=first;
  const phase=n=>n<5?'Foundations':n<11?'Core theory & coding':n<15?'Structures & projects':n<20?'Timed sections':n<23?'Repair & transfer':'Final review';
  const fmt=(d,weekday='short')=>Cal.format(d,{weekday,day:'numeric',month:'short'});
  const openDate=location.hash.slice(1);
  if(/^\d{4}-\d\d-\d\d$/.test(openDate)&&openDate>=Cal.START&&openDate<Cal.PAPER1) active=Cal.weekOf(openDate);
  ui.innerHTML=`<div class="calendar-controls"><button class="btn btn-sm" type="button" id="calendar-prev" aria-label="Previous week">←</button>
    <label for="calendar-week">Week <select id="calendar-week">${Cal.weeks.map((w,i)=>`<option value="${i}">${i+1} · ${fmt(w.days[0].id)} · ${esc(w.title)}</option>`).join('')}</select></label>
    <button class="btn btn-sm" type="button" id="calendar-forward" aria-label="Next week">→</button><button class="btn btn-sm btn-ghost" type="button" id="calendar-current">Jump to current week</button></div>
    <div class="calendar-weekline"><div><p class="kicker" id="calendar-phase"></p><h3 id="calendar-week-title"></h3></div><p id="calendar-range"></p></div>
    <div id="calendar-days"></div><p class="small workspace-muted" id="calendar-save" role="status"></p>`;
  const filters={weekday:'short',day:'numeric',month:'short'};
  function session(d){
    return `<article class="calendar-day ${done[d.id]?'is-done':''}" id="${d.id}">
      <time datetime="${d.id}"><b>${Cal.format(d.id,{day:'2-digit'})}</b><span>${Cal.format(d.id,{weekday:'short'})}</span></time>
      <div class="calendar-day-body"><p class="kicker">${d.id===now?'TODAY · ':''}${d.kind==='bridge'?'OPTIONAL · ':''}${d.minutes} MIN</p><h4>${esc(d.name)}</h4>
        <ol><li><b>5m · Recall</b> ${esc(d.recall)}</li><li><b>20m · Do</b> ${esc(d.work)}</li><li><b>5m · Check</b> ${esc(d.proof)}</li></ol>
        <div class="workspace-actions"><a class="btn btn-sm" href="${esc(d.link)}">Open study material →</a><label class="calendar-tick"><input type="checkbox" data-session="${d.id}" ${done[d.id]?'checked':''}><span>Done</span><span class="sr-only">: ${esc(d.name)}</span></label></div></div></article>`;
  }
  function paintWeek(){
    const w=Cal.weeks[active];
    $('#calendar-week').value=active;
    $('#calendar-prev').disabled=active===0; $('#calendar-forward').disabled=active===Cal.weeks.length-1;
    $('#calendar-phase').textContent=`WEEK ${active+1} · ${phase(active)}`;
    $('#calendar-week-title').textContent=w.title;
    $('#calendar-range').textContent=`${fmt(w.days[0].id)} – ${fmt(w.days.at(-1).id)}`;
    $('#calendar-days').innerHTML=w.days.map(d=>d.kind==='study'?session(d):`<p class="calendar-rest"><time datetime="${d.id}">${fmt(d.id)}</time><span>Rest or catch up${d.id===now?' · Today':''}</span></p>`).join('');
  }
  function paintSummary(){
    const stat=Cal.summary({done},now), until=Cal.daysBetween(now,Cal.PAPER1), next=stat.next;
    let headline='Your next study block', subtitle=next?`${Cal.format(next.id,filters)} · ${next.minutes} minutes${next.kind==='bridge'?' · optional bridge':''}`:'No more blocks scheduled for today or later.';
    if (now===Cal.PAPER1){headline='Paper 1 is this morning';subtitle='No study block today. Focus on the exam.';}
    if (now===Cal.PAPER2){headline='Paper 2 is this morning';subtitle='No study block today. Good luck.';}
    $('#calendar-next').innerHTML=`<div><p class="kicker">${esc(until>0?`${until} DAYS TO PAPER 1`:until===0?'PAPER 1 TODAY':'PAPER 1 DATE PASSED')}</p><h2>${esc(headline)}</h2><p>${esc(subtitle)}</p>
      ${next&&now!==Cal.PAPER1?`<a class="btn btn-primary" href="#${next.id}" id="calendar-jump">${esc(next.name)} →</a>`:''}</div>
      <div><p class="kicker">BEFORE PAPER 1</p><div class="calendar-progress-numbers"><strong>${stat.completed}<small> / ${stat.total} blocks</small></strong><span>${stat.minutes} minutes done</span></div>
      <progress max="${stat.total}" value="${stat.completed}" aria-label="Paper 1 study blocks completed"></progress><p class="small">${stat.earlier?`${stat.earlier} earlier blocks remain available. No need to do them all.`:'Your check marks are saved on this browser.'}</p></div>`;
    const jump=$('#calendar-jump');
    if(jump)jump.onclick=e=>{e.preventDefault();if(next.kind==='study'){active=next.week;paintWeek();} const d=document.getElementById(next.id);history.replaceState(null,'','#'+d.id);d.scrollIntoView();d.querySelector('h4').setAttribute('tabindex','-1');d.querySelector('h4').focus({preventScroll:true});};
  }
  $('#calendar-week').onchange=e=>{active=Number(e.target.value);paintWeek();};
  function stepWeek(step){active+=step;paintWeek();if(document.activeElement.disabled)$('#calendar-week').focus();}
  $('#calendar-prev').onclick=()=>stepWeek(-1);
  $('#calendar-forward').onclick=()=>stepWeek(1);
  $('#calendar-current').onclick=()=>{active=first;paintWeek();$('#calendar-week').focus();};
  function savedChange(event){
    const target=event.target;
    if (!target.matches('[data-session]'))return;
    if (target.checked)done[target.dataset.session]=true;else delete done[target.dataset.session];
    target.closest('.calendar-day').classList.toggle('is-done',target.checked);
    $('#calendar-save').textContent=CS.save(Cal.KEY,{done})?'Completion updated.':'Storage is unavailable; this check may not persist.';
    paintSummary();
  }
  ui.onchange=savedChange;
  $('#calendar-bridge').onchange=savedChange;
  $('#calendar-export').onclick=()=>{
    const url=URL.createObjectURL(new Blob([Cal.ics()],{type:'text/calendar;charset=utf-8'}));
    const a=document.createElement('a');a.download='CS9618-May-2027-study-plan.ics';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
  window.addEventListener('storage',e=>{if(e.key&&e.key!==Cal.KEY)return;done=Cal.normalise(CS.load(Cal.KEY,{}));paintAll();});
  window.addEventListener('cs9618:restored',()=>{done=Cal.normalise(CS.load(Cal.KEY,{}));paintAll();});
  function paintAll(){paintWeek();paintSummary();$('#calendar-bridge').innerHTML=Cal.bridge.map(session).join('');}
  paintAll();
  if(openDate&&document.getElementById(openDate))window.addEventListener('load',()=>document.getElementById(openDate)?.scrollIntoView(),{once:true});
})(window.CS,window.StudyCalendar);
