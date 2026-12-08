(function(CS){
  'use strict';
  const key='cs9618.studio.v1', tracks=window.StudioLessons, esc=CS.esc, md=CS.md;
  if(!tracks?.length)return;
  const route=new URLSearchParams(location.search);
  const track=tracks.find(t=>t.id===route.get('track'))||tracks[0];
  const lesson=track.lessons.find(l=>l.id===route.get('lesson'))||track.lessons[0];
  const lessonKey=`${track.id}:${lesson.id}`, number=track.lessons.indexOf(lesson)+1;
  const link=(tr,l)=>`coding-studio.html?track=${tr.id}${l?`&amp;lesson=${l.id}`:''}#lesson`;
  const baseline=CS.load(key,{})||{};
  const state={passed:baseline.passed||{},drafts:baseline.drafts||{},last:lessonKey};
  const save=()=>CS.save(key,state);
  const $=s=>document.querySelector(s);
  let mode=route.get('mode')==='practice' || state.drafts[lessonKey]?.mode==='practice' ? 'practice':'example';
  let runner, machine, runVersion=0, running=false;
  const chapterHref=([slug,n])=>`papers/${slug}.html#q${n}`;
  const fmtPaper=s=>{const [,c,sitting,year]=s.split('-');return `9618/${c} ${sitting==='mj'?'May/June':'Oct/Nov'} ${year}`;};
  $('#studio-tracks').innerHTML=tracks.map(t=>`<a href="${link(t)}" ${t===track?'aria-current="page"':''}><span class="track-glyph" aria-hidden="true">${esc(t.symbol)}</span><span><strong>${esc(t.name)}</strong><small>${esc(t.label)}</small></span></a>`).join('');
  $('#studio-course').innerHTML=`<section class="studio-course" id="lesson" aria-labelledby="lesson-title">
    <aside class="studio-outline" aria-label="${esc(track.name)} lessons"><p class="kicker">${esc(track.name.toUpperCase())} TRACK</p><strong id="studio-track-count"></strong>
      <ol>${track.lessons.map((l,i)=>`<li><a href="${link(track,l)}" ${l===lesson?'aria-current="page"':''}><b>${String(i+1).padStart(2,'0')}</b><span>${esc(l.title)}</span><i data-lesson-status="${l.id}"></i></a></li>`).join('')}</ol>
      <p>${esc(track.intro)}</p>${track.reading?`<a href="${esc(track.reading[1])}" target="_blank" rel="noopener">${esc(track.reading[0])} ↗</a>`:''}${track.id==='pseudocode'?'<a class="studio-longlab" href="pseudocode.html">Full pseudocode lab →</a>':''}
    </aside>
    <div class="studio-lesson">
      <p class="kicker">LESSON ${String(number).padStart(2,'0')} / ${track.lessons.length} · ${number===track.lessons.length?'CHALLENGE':number<3?'FOUNDATIONS':'BUILD YOUR SKILLS'}</p>
      <h2 id="lesson-title">${esc(lesson.title)}</h2><p class="studio-concept">${md(lesson.concept)}</p>
      <ol class="studio-steps">${lesson.steps.map((s,i)=>`<li><b aria-hidden="true">${String(i+1).padStart(2,'0')}</b><span>${md(s)}</span></li>`).join('')}</ol>
      <section class="studio-lab" aria-labelledby="studio-bench">
        <div class="lab-head"><div><p class="kicker">THE WORKBENCH</p><h3 id="studio-bench">Try it in the editor</h3><small>${esc(track.engine)}</small></div><div class="studio-modes" role="group" aria-label="Editor mode"><button type="button" class="btn btn-sm" id="studio-example">Worked example</button><button type="button" class="btn btn-sm" id="studio-practice">Practice</button></div></div>
        <p id="studio-editor-prompt" class="studio-editor-prompt" hidden>${md(lesson.prompt)}</p>
        <div class="lab-panel">
          <div class="studio-editor"><label for="studio-code" id="studio-code-label">Source code</label><textarea id="studio-code" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="22000"></textarea>
            <label class="studio-extra" ${track.id==='sql'?'hidden':''} for="studio-signal">${track.id==='assembly'?'IN values (numbers separated by spaces)':'Input (one value per line)'}</label>
            <textarea id="studio-signal" rows="2" ${track.id==='sql'?'hidden':''} maxlength="10000" spellcheck="false"></textarea>
            <details class="studio-setup" ${track.id==='sql'?'':'hidden'} id="studio-setup-box"><summary>${esc(track.inputs.label)}</summary><textarea id="studio-setup" aria-label="${esc(track.inputs.label)}" rows="4" maxlength="22000" spellcheck="false"></textarea></details>
          </div>
          <div class="studio-output"><div class="lab-label">OUTPUT / TRACE</div><div id="studio-status" class="studio-status" role="status">Ready. Predict what the program will do, then run it.</div><div id="studio-result" tabindex="0" aria-label="Run output"></div></div>
        </div>
        <div class="studio-actions"><button class="btn btn-primary" type="button" id="studio-run">${CS.icon('play')} Run <span class="kbd">Ctrl ↵</span></button>
          ${['assembly','pseudocode'].includes(track.id)?'<button class="btn" type="button" id="studio-step">Step</button>':''}
          <button class="btn" type="button" id="studio-stop" disabled>Stop</button>
          <button class="btn btn-ghost" type="button" id="studio-reset">Reset editor</button>
          <button class="btn btn-ghost" type="button" id="studio-save-code">Download code</button><small id="studio-saved" class="small">Saved in this browser</small></div>
        <p class="runtime-note">${esc(track.note)}</p>
      </section>
      <section class="studio-task" aria-labelledby="studio-task-title"><div><p class="kicker">${number===track.lessons.length?'PUT IT TOGETHER':'YOUR TURN'}</p><h3 id="studio-task-title">${number===track.lessons.length?'Try the challenge':'Practise without copying'}</h3><p>${md(lesson.prompt)}</p></div>
        <div class="studio-task-options"><button class="btn" id="studio-open-task" type="button">Open exercise ↑</button><button class="btn btn-primary" id="studio-check" type="button">Check my work</button></div>
        <p class="small study-check-count" id="studio-check-status" role="status">${lesson.cases.length} example ${lesson.cases.length===1?'case':'cases'} · These checks are for learning, not grading.</p>
        <div id="studio-check-results"></div>
        <details><summary>One hint</summary><p>${md(lesson.hint)}</p></details>
        <details><summary>Study one possible solution</summary><p>Compare paths, not just spelling. Explain why yours works on every test case.</p><pre><code>${esc(lesson.solution)}</code></pre></details>
      </section>
      <section class="studio-real" aria-labelledby="studio-real-title"><p class="kicker">TRANSFER THE SKILL</p><h3 id="studio-real-title">Real past-paper questions</h3><p>Each reference names the component, sitting and question. Open the paper, try the question, then compare with the mark scheme or available walkthrough.</p><div>${track.references.map(ref=>`<article><p class="kicker">${fmtPaper(ref[0])} · Q${ref[1]}</p><h4><a href="${chapterHref(ref)}">${esc(ref[2])} →</a></h4><p>${esc(ref[3])}</p></article>`).join('')}</div></section>
      ${number===track.lessons.length&&track.extension?`<section class="studio-task studio-extension"><p class="kicker">BEYOND THE EXERCISES · BUILD FROM A BLANK PAGE</p><h3>${esc(track.extension.title)}</h3><p>Turn the idea into your own program. The checklist is your brief; design your own tests.</p><ol>${track.extension.steps.map(s=>`<li>${md(s)}</li>`).join('')}</ol></section>`:''}
      <nav class="studio-pagination" aria-label="Lesson sequence">${number>1?`<a class="btn" href="${link(track,track.lessons[number-2])}">← Previous lesson</a>`:''}${number<track.lessons.length?`<a class="btn btn-primary" href="${link(track,track.lessons[number])}">Next lesson →</a>`:`<a class="btn btn-primary" href="${link(tracks[(tracks.indexOf(track)+1)%tracks.length])}">Explore the next track →</a>`}</nav>
    </div>
  </section>`;
  const code=$('#studio-code'), setup=$('#studio-setup'), signal=$('#studio-signal'), output=$('#studio-result'), status=$('#studio-status');
  const cases=lesson.cases;
  const forMode=m=>({code:m==='example'?lesson.example:lesson.starter,setup:m==='practice'&&cases[0].setup!=null?cases[0].setup:lesson.setup??track.inputs.value,
    signal:m==='practice'&&cases[0].signal!=null?cases[0].signal:lesson.signal??''});
  const msg=text=>{status.textContent=text;};
  function progress(){
    let n=0;
    for(const l of track.lessons){const passed=Boolean(state.passed[`${track.id}:${l.id}`]); n+=Number(passed); $(`[data-lesson-status="${l.id}"]`).textContent=passed?'✓':'';}
    $('#studio-track-count').textContent=`${n} of ${track.lessons.length} checks passed`;
  }
  function store(){
    const drafts=state.drafts[lessonKey] ||= {};
    drafts.mode=mode;
    drafts[mode]={code:code.value,setup:setup.value,signal:signal.value};
    $('#studio-saved').textContent=save()?'Saved in this browser':'Not saved · storage unavailable';
  }
  function busy(on){
    running=on;
    for(const id of ['run','step','check']){const el=$(`#studio-${id}`); if(el)el.disabled=on;}
    $('#studio-stop').disabled=!on;
  }
  function stop(clear=false){runVersion++; if(runner)runner.stop(); machine=null; busy(false); if(clear)output.replaceChildren();}
  function loadMode(next,reset=false){
    stop(true); mode=next;
    const data=reset?forMode(mode):Object.assign(forMode(mode),state.drafts[lessonKey]?.[mode]);
    code.value=data.code; setup.value=data.setup; signal.value=data.signal;
    for(const [id,value] of [['example','example'],['practice','practice']]) {
      const b=$(`#studio-${id}`); b.setAttribute('aria-pressed',String(mode===value)); b.classList.toggle('on',mode===value);
    }
    $('#studio-editor-prompt').hidden=mode!=='practice';
    $('#studio-code-label').textContent=mode==='example'?'Worked example · editable':'Your practice code';
    $('#studio-setup-box').hidden= !['sql','assembly'].includes(track.id) && !(track.id==='pseudocode' && lesson.id==='files');
    msg(mode==='example'?'Ready. Predict the output, then run it.':'Practice loaded. Edit the starter and check it against the test cases.');
    store();
  }
  function pre(text){const node=document.createElement('pre');node.textContent=text;return node;}
  function table(label,columns,rows){
    const wrap=document.createElement('div');wrap.className='studio-table-wrap';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',label);
    const t=document.createElement('table');t.className='studio-table';const cap=t.createCaption();cap.textContent=label;
    const head=t.createTHead().insertRow();for(const field of columns){const th=document.createElement('th');th.scope='col';th.textContent=field;head.append(th);}
    const body=t.createTBody();for(const row of rows){const tr=body.insertRow();for(const value of row){tr.insertCell().textContent=value===null?'NULL':String(value);}}
    wrap.append(t);return wrap;
  }
  function renderResult(data){
    output.replaceChildren();
    if(track.id==='sql'){
      if(data.text)output.append(pre(data.text));
      for(const [i,r] of data.sets.entries())output.append(table(`Result ${i+1} · ${r.rows.length} rows`,r.columns,r.rows));
      if(data.schema?.length){const d=document.createElement('details');d.innerHTML='<summary>Database schema after this run</summary>';d.append(pre(data.schema.map(x=>x[1]).join('\n\n')));output.append(d);}
    }else if(track.id==='assembly'){
      output.append(pre(`ACC ${data.acc}   IX ${data.ix}   Steps ${data.steps}\nOUT ${data.text?JSON.stringify(data.text):'—'}`));
      if(data.trace.length)output.append(table(data.steps>150?'Trace · first and last 75 steps':'Trace · after each instruction',['#','Address','Executed','Next PC','ACC','IX','Equal?','Change'],data.trace));
      if(data.memory.length)output.append(table('Data memory',['Address','Value'],data.memory));
    }else{
      output.append(pre(data.text||'No output yet.'));
      if(data.warning)output.append(pre(data.warning));
      if(data.trace?.length)output.append(table('Pseudocode trace · most recent steps',['Step','Line','Routine','Variables'],data.trace.map(r=>[r.step,r.line,r.routine,JSON.stringify(r.vars)])));
      if(data.files && Object.keys(data.files).length) output.append(pre(Object.entries(data.files).map(([name,content])=>`${name}\n${content}`).join('\n\n')));
    }
  }
  function instantiate(source,s,sig){
    if(track.id==='assembly')return new StudioAssembly.Machine(source,s,sig);
    let files;
    try{files=JSON.parse(s||'{}');if(!files||Array.isArray(files)||typeof files!=='object'||Object.values(files).some(x=>typeof x!=='string'))throw Error();}
    catch(_){throw Error('Virtual files need JSON such as {"log.txt":"OK\\nNO"}.');}
    return new PseudoEngine.Machine(source,sig===''?[]:sig.split(/\r?\n/),files);
  }
  function codeResult(m){
    if(track.id==='assembly')return m.result();
    return {text:m.output.join('\n'),trace:m.trace,files:Object.fromEntries([...m.files.keys()].map(name=>[name,m.fileText(name)]))};
  }
  const traced=['assembly','pseudocode'].includes(track.id);
  async function execute(source,s,sig){
    if(traced){const m=instantiate(source,s,sig);while(m.step()){}return codeResult(m);}
    runner ||= new StudioSandbox();return runner.run(track.id,source,s,sig);
  }
  async function run(){
    const token=++runVersion; machine=null; busy(true); msg('Running…');
    try{const result=await execute(code.value,setup.value,signal.value);if(token!==runVersion)return;renderResult(result);msg('Finished. Compare this with your prediction.');}
    catch(err){if(token===runVersion){output.replaceChildren();msg(err.message);}}
    finally{if(token===runVersion)busy(false);}
  }
  function step(){
    try{
      machine ||= instantiate(code.value,setup.value,signal.value);
      if(track.id==='assembly'?machine.halted:!machine.current)machine=instantiate(code.value,setup.value,signal.value);
      machine.step();renderResult(codeResult(machine));
      msg(track.id==='assembly'?(machine.halted?'END reached.':'Next PC: '+machine.pc):(machine.current?'Next: line '+machine.current.line:'Finished.'));
    }catch(error){msg(error.message);machine=null;}
  }
  function matches(result, expected){
    return Object.entries(expected).every(([k,v])=>{
      if(k==='text')return String(result.text??'').trimEnd()===String(v).trimEnd();
      if(k==='memory')return v.every(([address,want])=>result.memory.some(([a,got])=>a===address&&want===got));
      if(k==='rows')return JSON.stringify(result.sets?.at(-1)?.rows)===JSON.stringify(v);
      if(k==='files')return Object.entries(v).every(([name,text])=>result.files?.[name]===text);
      return result[k]===v;
    });
  }
  async function check(){
    if(mode!=='practice'){loadMode('practice'); $('#studio-check-status').textContent='Practice starter loaded. Edit it, then select Check my work again.'; code.focus(); return;}
    const token=++runVersion, results=$('#studio-check-results'), feedback=$('#studio-check-status');
    results.replaceChildren(); busy(true); feedback.textContent='Checking your program…';
    const saved=forMode('practice'); let hits=0;
    try{
      for(const [i,c] of cases.entries()){
        let passed=false,label='';
        try{const res=await execute(code.value,c.setup??saved.setup,c.signal??saved.signal); if(token!==runVersion)return; passed=matches(res,c.expected);
          label=passed?'Matches the expected result':`Expected ${JSON.stringify(c.expected)}; got ${JSON.stringify(Object.fromEntries(Object.keys(c.expected).map(k=>[k,k==='rows'?(res.sets?.at(-1)?.rows||[]):res[k]])))}`;
        }catch(err){if(token!==runVersion)return;label=err.message;}
        const row=document.createElement('p');row.className=passed?'case-pass':'case-fail';row.textContent=`Case ${i+1} ${passed?'passed':'needs work'}${c.signal!=null?` · input ${JSON.stringify(c.signal)}`:''}: ${label}`;results.append(row);if(passed)hits++;
      }
      if(hits===cases.length){state.passed[lessonKey]=true;save();progress();}
      feedback.textContent=`${hits}/${cases.length} cases passed. ${hits===cases.length?'Try changing the data or explaining why it works.':'Run and inspect the first failing case.'}`;
    }finally{if(token===runVersion)busy(false);}
  }
  for(const control of [code,setup,signal])control.oninput=()=>{stop();store();msg('Edited. Run or step to see the new result.');};
  $('#studio-example').onclick=()=>loadMode('example');$('#studio-practice').onclick=()=>loadMode('practice');
  $('#studio-open-task').onclick=()=>{loadMode('practice');$('#studio-bench').scrollIntoView();code.focus({preventScroll:true});};
  $('#studio-reset').onclick=()=>loadMode(mode,true);
  $('#studio-save-code').onclick=()=>{
    const ext={sql:'sql',python:'py',pseudocode:'txt',assembly:'asm'}[track.id];
    const anchor=document.createElement('a'), url=URL.createObjectURL(new Blob([code.value],{type:'text/plain;charset=utf-8'}));
    anchor.download=`${track.id}-${lesson.id}.${ext}`;anchor.href=url;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
  $('#studio-run').onclick=run;
  if($('#studio-step'))$('#studio-step').onclick=step;
  $('#studio-stop').onclick=()=>{stop();msg('Run stopped.');$('#studio-check-status').textContent='Check stopped; try again when ready.';};
  $('#studio-check').onclick=check;
  code.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!running){e.preventDefault();run();}
    else if(e.key==='Enter'&&!e.altKey&&!e.shiftKey&&code.selectionStart===code.selectionEnd){
      const until=code.value.slice(0,code.selectionStart), last=until.slice(until.lastIndexOf('\n')+1), indent=/^ */.exec(last)[0];
      if(last.trim() && (indent || track.id==='python'&&last.trimEnd().endsWith(':'))){
        e.preventDefault();code.setRangeText('\n'+indent+(track.id==='python'&&last.trimEnd().endsWith(':')?'    ':''),code.selectionStart,code.selectionEnd,'end');code.oninput();
      }
    }
    // Keep Tab as normal keyboard navigation.

  };
  window.addEventListener('pagehide',()=>{if(runner)runner.stop();});
  window.addEventListener('cs9618:restored',()=>{
    const restored=CS.load(key,{})||{};
    state.passed=restored.passed||{};state.drafts=restored.drafts||{};loadMode(state.drafts[lessonKey]?.mode==='practice'?'practice':'example');progress();
  });
  loadMode(mode);progress();
})(window.CS);
