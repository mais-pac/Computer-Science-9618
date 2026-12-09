/* Civil date arithmetic: use UTC for day math, local components only for today. */
(function(root){
  'use strict';
  const DAY = 86400000;
  const iso = d => d.toISOString().slice(0,10);
  const pad = n => String(n).padStart(2,'0');
  const today = (d=new Date()) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const addDays = (key, n) => iso(new Date(Date.parse(key)+n*DAY));
  const shiftMonth = (key, n) => {
    const d=new Date(key);
    return iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,1)));
  };
  const mondayOffset = key => (new Date(key).getUTCDay()+6)%7;
  function monthWeeks(key) {
    const first=shiftMonth(key,0), end=shiftMonth(key,1);
    const startOffset=mondayOffset(first), size=(Date.parse(end)-Date.parse(first))/DAY;
    return Array.from({length:Math.ceil((startOffset+size)/7)},(_,week)=>
      Array.from({length:7},(_,day)=>addDays(first,week*7+day-startOffset)));
  }
  const dayText = new Intl.DateTimeFormat('en',{dateStyle:'full',timeZone:'UTC'});
  const monthText = new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'});
  const formatDay = key => dayText.format(new Date(key));
  const formatMonth = key => monthText.format(new Date(key));
  root.StudyCalendar = {today,addDays,shiftMonth,mondayOffset,monthWeeks,formatDay,formatMonth};
})(window);
