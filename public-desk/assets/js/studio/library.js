(function(){
  'use strict';
  const root=document.getElementById('library');
  if(!root)return;
  const $=id=>document.getElementById(id), input=$('library-search');
  const normalise=text=>text.toLowerCase().replace(/\s+/g,' ').trim();
  const entries=[...root.querySelectorAll('[data-library-card]')].map(el=>({el,text:normalise(el.textContent)}));
  const groups=[...root.querySelectorAll('[data-library-group]')];
  function filter(){
    const query=normalise(input.value).split(' ').filter(Boolean);
    let count=0;
    for(const {el,text} of entries){
      el.hidden=!query.every(word=>text.includes(word));
      if(!el.hidden)count++;
    }
    for(const group of groups){
      group.hidden=!group.querySelector('[data-library-card]:not([hidden])');
      root.querySelector(`.library-nav a[href="#${group.id}"]`).hidden=group.hidden;
    }
    $('library-count').textContent=count===0?'No entries match. Try a keyword such as FOR, ARRAY or EOF.':`${count} ${count===1?'entry':'entries'}`;
  }
  input.addEventListener('input',filter);
  $('library-clear').onclick=()=>{input.value='';filter();input.focus();};
  $('library-tools').hidden=false;
  filter();
  function deepLink(){
    const id=location.hash.slice(1), target=$(/^library(?:-[a-z\d-]+)?$/.test(id)?id:'');
    if(!target || !root.contains(target))return;
    if(target.hidden){input.value='';filter();}
    if(target.matches('details'))target.open=true;
    requestAnimationFrame(()=>target.scrollIntoView?.());
  }
  deepLink();
  window.addEventListener('hashchange',deepLink);
})();
