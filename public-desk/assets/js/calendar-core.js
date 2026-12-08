/* Date-only study schedule. Use local today for display; all arithmetic is UTC. */
(function(root){
  'use strict';
  const KEY='cs9618.calendar.v1';
  const START='2026-11-18', PAPER1='2027-05-10', PAPER2='2027-05-13', MONDAY='2026-11-16';
  const DAY=864e5, STUDY_MINUTES=30;
  const yearWeeks=typeof module==='object'&&module.exports?require('../../content/calendar/weeks.js'):root.StudyWeeks;
  const date=(d)=>new Date(d+'T00:00:00Z');
  const add=(d,n)=>new Date(+date(d)+n*DAY).toISOString().slice(0,10);
  const daysBetween=(a,b)=>Math.round((date(b)-date(a))/DAY);
  const today=(now=new Date())=>`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  const format=(d,opts)=>new Intl.DateTimeFormat('en-GB',{...opts,timeZone:'UTC'}).format(date(d));
  const milestones=[{id:PAPER1,name:'Paper 1 · Theory fundamentals (AM)',note:'Official paper, 90 minutes. No study block scheduled.'},
    {id:PAPER2,name:'Paper 2 · Fundamental problem-solving and programming skills (AM)',note:'Official paper, 120 minutes. No study block scheduled.'}];
  const weekdaySlots=[0,1,2,3,5];
  const weeks=yearWeeks.map((w,i)=>{
    const monday=add(MONDAY,i*7);
    const days=Array.from({length:7},(_,d)=>{
      const id=add(monday,d), slot=weekdaySlots.indexOf(d), info=w.days[slot];
      return {id,week:i,kind:info&&id>=START?'study':'rest',...(info&&id>=START?info:{}),minutes:info&&id>=START?STUDY_MINUTES:0};
    }).filter(d=>d.id>=START);
    return {title:w.title,monday,days};
  });
  const sessions=weeks.flatMap(w=>w.days.filter(d=>d.kind==='study'));
  const bridge=[
    {id:'2027-05-11',kind:'bridge',minutes:30,name:'Paper 2 bridge · trace and write',recall:'Refresh assignment, array bounds and a sentinel-first case.',work:'Write a short loop from scratch, then trace two cases without the editor. Compare only after committing your answer.',proof:'Keep one trace and one boundary test.',link:'coding-studio.html?track=pseudocode&lesson=sentinel#lesson'},
    {id:'2027-05-12',kind:'bridge',minutes:30,name:'Paper 2 bridge · files and final checks',recall:'Order OPENFILE, EOF, READFILE and CLOSEFILE.',work:'Do one short file or array prompt. Check variable types and bounds; keep the rest light.',proof:'Put the notes away and confirm your own exam arrangements.',link:'papers/9618-22-mj-2026.html#q3'}
  ];
  const all=[...sessions,...bridge];
  const byId=new Map(all.map(s=>[s.id,s]));
  const normalise=stored=>Object.fromEntries(Object.entries(stored?.done||{}).filter(([k,v])=>v===true&&byId.has(k)));
  function summary(stored,now=today()){
    const done=normalise(stored), completed=sessions.filter(s=>done[s.id]).length;
    const next=all.find(s=>s.id>=now&&!done[s.id]);
    const earlier=sessions.filter(s=>!done[s.id]&&s.id<now).length;
    return {total:sessions.length,completed,minutes:completed*STUDY_MINUTES,bridge:bridge.filter(s=>done[s.id]).length,next,earlier};
  }
  const weekOf=d=>Math.min(weeks.length-1,Math.max(0,Math.floor(daysBetween(MONDAY,d)/7)));
  const crlf='\r\n';
  const icalText=v=>String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
  function fold(line){
    const enc=new TextEncoder(); let size=0,out='';
    for(const c of line){const bytes=enc.encode(c).length;if(size+bytes>75){out+=crlf+' ';size=1;}out+=c;size+=bytes;}
    return out;
  }
  function ics({stamp=new Date(),includeBridge=true}={}){
    const time=stamp.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
    const events=[...sessions,...milestones,...(includeBridge?bridge:[])].sort((a,b)=>a.id.localeCompare(b.id));
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CS9618 Study Desk//AS Calendar Plan//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:CS9618 Calendar Plan'];
    for(const e of events){
      const desc=e.note||`30 minutes.\n5m recall: ${e.recall}\n20m work: ${e.work}\n5m check: ${e.proof}`;
      lines.push('BEGIN:VEVENT',`UID:cs9618-${e.id}@study-desk`, `DTSTAMP:${time}`,`DTSTART;VALUE=DATE:${e.id.replaceAll('-','')}`, `DTEND;VALUE=DATE:${add(e.id,1).replaceAll('-','')}`,`SUMMARY:${icalText(e.minutes?'CS9618 · '+e.name:e.name)}`,`DESCRIPTION:${icalText(desc)}`,'TRANSP:TRANSPARENT','END:VEVENT');
    }
    return [...lines,'END:VCALENDAR'].map(fold).join(crlf)+crlf;
  }
  const api={KEY,START,PAPER1,PAPER2,STUDY_MINUTES,weeks,sessions,milestones,bridge,add,daysBetween,format,today,weekOf,normalise,summary,ics};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.StudyCalendar=api;
})(globalThis);
