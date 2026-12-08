/* Enhance the static archive: links and every card still exist without JavaScript. */
(function () {
  'use strict';
  const host=document.getElementById('papers-content');
  const controls=document.getElementById('archive-filters');
  if (!host || !controls) return;
  const kind=host.dataset.archiveKind;
  const fields=controls.elements;
  const results=document.getElementById('archive-results');
  const count=document.getElementById('archive-count');
  const empty=document.getElementById('archive-empty');
  const components=document.getElementById('archive-components');
  const cards=[...results.querySelectorAll('.papers-card')];
  const sittings=[...results.querySelectorAll('.papers-series')];
  const years=[...results.querySelectorAll('.papers-year')];
  const validPaper=s=>/^[1-4]$/.test(s||'');
  let paper='';
  const filterNames=['year','sitting','variant','q'];
  function read() {
    const q=new URLSearchParams(location.search);
    const byHash=/^#paper-([1-4])$/.exec(location.hash)?.[1];
    paper=validPaper(q.get('paper')) ? q.get('paper') : (byHash||'');
    for (const name of filterNames) fields[name].value=(q.get(name)||'').slice(0,160);
    if (fields.worked) fields.worked.checked=q.get('worked')==='1';
  }
  function url(nextPaper=paper, hash='') {
    const result=new URL(controls.getAttribute('action'),location.href);
    if (nextPaper) result.searchParams.set('paper',nextPaper);
    for (const k of filterNames) if (fields[k].value.trim()) result.searchParams.set(k,fields[k].value.trim());
    if (fields.worked?.checked) result.searchParams.set('worked','1');
    result.hash=hash;
    return result;
  }
  function render() {
    const terms=fields.q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let matches=0, worked=0;
    for (const card of cards) {
      const d=card.dataset;
      card.hidden=!!((paper && d.paper!==paper) || (fields.year.value && d.year!==fields.year.value) ||
        (fields.sitting.value && d.sitting!==fields.sitting.value) || (fields.variant.value && d.variant!==fields.variant.value) ||
        (fields.worked?.checked && d.worked!=='1') || !terms.every(term=>d.search.includes(term)));
      if (!card.hidden) { matches++; if(d.worked==='1')worked++; }
    }
    for (const node of sittings) node.hidden=!node.querySelector('.papers-card:not([hidden])');
    for (const node of years) node.hidden=!node.querySelector('.papers-series:not([hidden])');
    for (const link of components.querySelectorAll('[data-component]')) {
      link.href=url(link.dataset.component,'papers-results');
      if (link.dataset.component===paper) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    count.textContent=kind==='schemes'?`${matches} verified edition${matches===1?'':'s'}`:`${matches} paper${matches===1?'':'s'} · ${worked} worked solution${worked===1?'':'s'}`;
    empty.hidden=matches!==0;
  }
  function changed(replace=false) {
    const next=url();
    if (next.href!==location.href) history[replace?'replaceState':'pushState'](null,'',next);
    render();
  }
  components.addEventListener('click',event=>{
    const link=event.target.closest('a[data-component]');
    if (!link||event.button||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey) return;
    event.preventDefault();paper=link.dataset.component;changed();
  });
  fields.q.addEventListener('input',()=>changed(true));
  controls.addEventListener('change',event=>{if(event.target!==fields.q)changed();});
  controls.addEventListener('submit',event=>{event.preventDefault();changed(true);});
  document.getElementById('archive-reset').onclick=()=>{controls.reset();paper='';changed();};
  const sync=()=>{read();render();};
  window.addEventListener('popstate',sync);
  window.addEventListener('hashchange',sync);
  controls.hidden=false;
  sync();
})();
