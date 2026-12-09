(function(CS,Cal){
  'use strict';
  const $=id=>document.getElementById(id), host=$('calendar');
  if(!host)return;
  const {today,addDays,shiftMonth,mondayOffset,monthWeeks,formatDay,formatMonth}=Cal;
  const {esc,calendarTypes,isCalendarDay}=CS;
  const days=$('calendar-days'), agenda=$('calendar-agenda'), editor=$('calendar-editor'), form=$('calendar-event-form');
  const initial=new URLSearchParams(location.search).get('date');
  let selected=isCalendarDay(initial)?initial:today(), month=shiftMonth(selected,0), editing=null;
  const dayButton=key=>days.querySelector(`[data-calendar-date="${key}"]`);
  $('event-type').innerHTML=Object.entries(calendarTypes).map(([id,label])=>`<option value="${id}">${label}</option>`).join('');

  function render() {
    const byDate=new Map();
    for(const entry of Object.entries(CS.calendarEvents())) {
      const date=entry[1].date;
      if(!byDate.has(date))byDate.set(date,[]);
      byDate.get(date).push(entry);
    }
    for(const list of byDate.values())list.sort(([,a],[,b])=>a.time.localeCompare(b.time)||a.title.localeCompare(b.title));
    const current=today();
    $('calendar-title').textContent=formatMonth(month);
    $('calendar-prev').disabled=!isCalendarDay(shiftMonth(month,-1));
    $('calendar-next').disabled=!isCalendarDay(shiftMonth(month,1));
    days.innerHTML=monthWeeks(month).map(week=>`<tr>${week.map((key,i)=>{
      const events=byDate.get(key)||[], inMonth=key.slice(0,7)===month.slice(0,7), active=key===selected;
      const classes=[i===5?'saturday':i===6?'sunday':'',inMonth?'':'other-month'].join(' ');
      const chips=events.slice(0,2).map(([,e])=>`<span class="month-chip ${e.type}${e.done?' is-done':''}">${esc(e.title)}</span>`).join('');
      return `<td class="${classes}"><button class="month-day" type="button" data-calendar-date="${key}" aria-pressed="${active}" ${key===current?'aria-current="date"':''} ${isCalendarDay(key)?'':'disabled'} tabindex="${active?0:-1}" aria-label="${formatDay(key)}${events.length?`, ${CS.plural(events.length,'event')}`:''}"><time datetime="${key}">${Number(key.slice(-2))}</time><span class="month-chips" aria-hidden="true">${chips}${events.length>2?`<span class="month-more">+${events.length-2} more</span>`:''}</span>${events.length?`<span class="month-count" aria-hidden="true">${events.length}</span>`:''}</button></td>`;
    }).join('')}</tr>`).join('');
    $('calendar-day-title').textContent=formatDay(selected);
    const list=byDate.get(selected)||[];
    agenda.innerHTML=list.length?`<ul class="day-events">${list.map(([id,e])=>`<li class="day-event ${e.type}"><p class="day-event-meta">${calendarTypes[e.type]} · ${e.time?`<time datetime="${e.time}">${e.time}</time>`:'All day'}${e.done?' · Complete':''}</p><h3>${esc(e.title)}</h3>${e.notes?`<p class="day-event-notes">${esc(e.notes)}</p>`:''}<button class="btn btn-sm btn-ghost" data-edit-event="${esc(id)}" type="button" aria-label="Edit ${esc(e.title)}">Edit</button></li>`).join('')}</ul>`:'<p class="day-empty">No events on this day. Select any date to start planning.</p>';
  }
  function pick(key,focus=false) {
    if(!isCalendarDay(key))return;
    selected=key;month=shiftMonth(key,0);
    $('calendar-status').textContent='';
    render();
    if(focus)dayButton(key)?.focus({preventScroll:true});
  }
  days.addEventListener('click',e=>{
    const key=e.target.closest('[data-calendar-date]')?.dataset.calendarDate;
    if(key)pick(key,true);
  });
  days.addEventListener('keydown',e=>{
    const key=e.target.dataset.calendarDate;
    if(!key || e.altKey || e.ctrlKey || e.metaKey)return;
    const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-mondayOffset(key),End:6-mondayOffset(key)};
    const dest=e.key==='PageUp'?shiftMonth(key,-1):e.key==='PageDown'?shiftMonth(key,1):Object.hasOwn(offsets,e.key)?addDays(key,offsets[e.key]):null;
    if(dest){e.preventDefault();pick(dest,true);}
  });
  $('calendar-prev').onclick=()=>pick(shiftMonth(month,-1));
  $('calendar-next').onclick=()=>pick(shiftMonth(month,1));
  $('calendar-today').onclick=()=>pick(today());
  $('calendar-add').onclick=()=>open();
  agenda.addEventListener('click',e=>{
    const id=e.target.closest('[data-edit-event]')?.dataset.editEvent;
    if(id)open(id);
  });

  function open(id=null) {
    const event=id?CS.calendarEvents()[id]:null;
    if(id && !event)return;
    editing=id;
    $('calendar-editor-title').textContent=id?'Edit event':'Add event';
    $('event-title').value=event?.title||'';
    $('event-date').value=event?.date||selected;
    $('event-time').value=event?.time||'';
    $('event-type').value=event?.type||'study';
    $('event-notes').value=event?.notes||'';
    $('event-complete').checked=event?.done||false;
    $('calendar-form-message').textContent='';
    $('calendar-delete').hidden=!id;
    editor.showModal();
    $('event-title').focus();
  }
  function persist(id,event) {
    try{
      if(!CS.setCalendarEvent(id,event))throw Error('Could not save to this browser. Check your storage settings and try again.');
      editor.close();
      pick(event?.date||selected);
      $('calendar-status').textContent=event?'Event saved.':'Event deleted.';
      const editButton=event && [...agenda.querySelectorAll('button')].find(b=>b.dataset.editEvent===id);
      (editButton||$('calendar-add')).focus();
    }catch(error){$('calendar-form-message').textContent=error.message;}
  }
  form.onsubmit=e=>{
    e.preventDefault();
    persist(editing||CS.uid('event'),{
      date:$('event-date').value,title:$('event-title').value.trim(),time:$('event-time').value,
      type:$('event-type').value,notes:$('event-notes').value.trim(),done:$('event-complete').checked
    });
  };
  $('calendar-cancel').onclick=()=>editor.close();
  $('calendar-delete').onclick=()=>{if(editing && confirm('Delete this calendar event?'))persist(editing,null);};
  window.addEventListener('cs9618:restored',render);
  window.addEventListener('storage',e=>{if(!e.key || e.key===CS.KEYS.calendar)render();});
  render();
  host.hidden=false;
})(window.CS,window.StudyCalendar);
