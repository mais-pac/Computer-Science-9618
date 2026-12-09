(function(CS){
  'use strict';
  const key='cs9618.studio.v1', tracks=window.StudioLessons, esc=CS.esc, md=CS.md;
  if(!tracks?.length)return;
  const route=new URLSearchParams(location.search);
  const track=tracks.find(t=>t.id===route.get('track'))||tracks[0];
  const groups=track.id==='pseudocode' ? window.PseudocodePractice||{} : {};
  const linkedTopic=Object.keys(groups).find(id=>groups[id].some(q=>q.id===route.get('exercise')));
  const lesson=track.lessons.find(l=>l.id===(linkedTopic||route.get('lesson')))||track.lessons[0];
  const lessonKey=`${track.id}:${lesson.id}`, number=track.lessons.indexOf(lesson)+1;
  const bank=groups[lesson.id]||[], allExercises=Object.values(groups).flat();
  const link=(tr,l)=>`coding-studio.html?track=${tr.id}${l?`&amp;lesson=${l.id}`:''}#lesson`;
  const object=v=>v && typeof v==='object' && !Array.isArray(v) ? v : {};
  const baseline=object(CS.load(key,{}));
  const state={passed:object(baseline.passed),drafts:object(baseline.drafts),last:lessonKey};
  const save=()=>CS.save(key,state);
  const $=s=>document.querySelector(s);
  const levels={easy:'Easy',medium:'Medium',hard:'Hard'};
  const exerciseKey=q=>`${track.id}:${q.id}`;
  let exercise=bank.find(q=>q.id===route.get('exercise'))||null;
  const scope=()=>exercise ? exerciseKey(exercise) : lessonKey;
  const task=()=>exercise||lesson;
  const savedMode=()=>state.drafts[scope()]?.mode || (exercise?'practice':'example');
  let mode=route.get('mode')==='practice' || savedMode()==='practice' ? 'practice':'example';
  let runner, machine, runVersion=0, running=false;
  const chapterHref=([slug,n])=>`papers/${slug}.html#q${n}`;
  const fmtPaper=s=>{const [,c,sitting,year]=s.split('-');return `9618/${c} ${sitting==='mj'?'May/June':'Oct/Nov'} ${year}`;};
  $('#studio-tracks').innerHTML=tracks.map(t=>`<a href="${link(t)}" ${t===track?'aria-current="page"':''}><span class="track-glyph" aria-hidden="true">${esc(t.symbol)}</span><span><strong>${esc(t.name)}</strong><small>${esc(t.label)}</small></span></a>`).join('');
  $('#studio-course').innerHTML=`<section class="studio-course" id="lesson" aria-labelledby="lesson-title">
    <aside class="studio-outline" aria-label="${esc(track.name)} lessons"><p class="kicker">${esc(track.name.toUpperCase())} TRACK</p><strong id="studio-track-count"></strong>
      ${track.id==='pseudocode'?'<a class="studio-outline-library" href="#library"><strong>Library ↓</strong><small>AS pseudocode syntax &amp; worked examples</small></a>':''}
      <ol>${track.lessons.map((l,i)=>`<li><a href="${link(track,l)}" ${l===lesson?'aria-current="page"':''}><b>${String(i+1).padStart(2,'0')}</b><span>${esc(l.title)}${groups[l.id]?.length?`<small>${groups[l.id].length} exercises</small>`:''}</span><i data-lesson-status="${l.id}"></i></a></li>`).join('')}</ol>
      ${allExercises.length?`<div class="studio-outline-practice"><a href="#your-turn">Practise this topic ↓</a><small id="studio-bank-count"></small></div>`:''}
      <p>${esc(track.intro)}</p>${track.reading?`<a href="${esc(track.reading[1])}" target="_blank" rel="noopener">${esc(track.reading[0])} ↗</a>`:''}${track.id==='pseudocode'?'<a class="studio-longlab" href="pseudocode.html">Full pseudocode lab →</a>':''}
    </aside>
    <div class="studio-lesson">
      <p class="kicker">LESSON ${String(number).padStart(2,'0')} / ${track.lessons.length} · ${number===track.lessons.length?'CHALLENGE':number<3?'FOUNDATIONS':'BUILD YOUR SKILLS'}</p>
      <h2 id="lesson-title">${esc(lesson.title)}</h2><p class="studio-concept">${md(lesson.concept)}</p>
      <ol class="studio-steps">${lesson.steps.map((s,i)=>`<li><b aria-hidden="true">${String(i+1).padStart(2,'0')}</b><span>${md(s)}</span></li>`).join('')}</ol>
      <section class="studio-lab" id="workbench" aria-labelledby="studio-bench">
        <div class="lab-head"><div><p class="kicker">THE WORKBENCH</p><h3 id="studio-bench">Try it in the editor</h3><small>${esc(track.engine)}</small></div><div class="studio-modes" role="group" aria-label="Editor mode"><button type="button" class="btn btn-sm" id="studio-example">Worked example</button><button type="button" class="btn btn-sm" id="studio-practice">Practice</button></div></div>
        ${bank.length?`<p class="studio-bank-link"><a href="#your-turn">${bank.length} exercises in this topic ↓</a><span>Easy, medium and hard</span></p>`:''}
        <div id="studio-editor-prompt" class="studio-editor-prompt" hidden></div>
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
          ${bank.length?'<button class="btn" type="button" id="studio-check-workbench" hidden>Check exercise</button>':''}
          <button class="btn btn-ghost" type="button" id="studio-reset">Reset editor</button>
          <button class="btn btn-ghost" type="button" id="studio-save-code">Download code</button><small id="studio-saved" class="small">Saved in this browser</small></div>
        <p class="runtime-note">${esc(track.note)}</p>
      </section>
      <section class="studio-task" id="your-turn" aria-labelledby="studio-task-title"><div><p class="kicker">YOUR TURN</p><h3 id="studio-task-title">${bank.length?'Practise this topic':number===track.lessons.length?'Try the challenge':'Practise without copying'}</h3></div>
        ${bank.length?`<p class="studio-bank-subtitle"><strong>${allExercises.length} original exercises</strong> across the seven pseudocode topics. Start with Easy, then move to Medium and Hard as you need less help.</p>
          <div class="studio-picker"><div><label for="studio-level">Difficulty</label><select id="studio-level"><option value="all">All levels</option>${Object.entries(levels).map(([id,name])=>`<option value="${id}">${name} · ${bank.filter(q=>q.level===id).length}</option>`).join('')}</select></div>
            <div><label for="studio-exercise">Exercise</label><select id="studio-exercise"></select></div>
            <button class="btn btn-sm" id="studio-next-exercise" type="button">Next exercise →</button></div>`:''}
        <div id="studio-task-detail"></div>
        <div class="studio-task-options"><button class="btn" id="studio-open-task" type="button">Edit in Workbench ↑</button><button class="btn btn-primary" id="studio-check" type="button">Check my work</button>${bank.length?'<a class="btn btn-ghost" id="studio-full-lab" href="pseudocode.html" hidden>Trace in full lab →</a>':''}</div>
        <p class="small study-check-count" id="studio-check-status" role="status" tabindex="-1"></p>
        <div id="studio-check-results"></div>
        <div id="studio-task-help"></div>
      </section>
      <section class="studio-real" aria-labelledby="studio-real-title"><p class="kicker">TRANSFER THE SKILL</p><h3 id="studio-real-title">Real past-paper questions</h3><p>Each reference names the component, sitting and question. Open the paper, try the question, then compare with the mark scheme or available walkthrough.</p><div>${track.references.map(ref=>`<article><p class="kicker">${fmtPaper(ref[0])} · Q${ref[1]}</p><h4><a href="${chapterHref(ref)}">${esc(ref[2])} →</a></h4><p>${esc(ref[3])}</p></article>`).join('')}</div></section>
      ${number===track.lessons.length&&track.extension?`<section class="studio-task studio-extension"><p class="kicker">BEYOND THE EXERCISES · BUILD FROM A BLANK PAGE</p><h3>${esc(track.extension.title)}</h3><p>Turn the idea into your own program. The checklist is your brief; design your own tests.</p><ol>${track.extension.steps.map(s=>`<li>${md(s)}</li>`).join('')}</ol></section>`:''}
      <nav class="studio-pagination" aria-label="Lesson sequence">${number>1?`<a class="btn" href="${link(track,track.lessons[number-2])}">← Previous lesson</a>`:''}${number<track.lessons.length?`<a class="btn btn-primary" href="${link(track,track.lessons[number])}">Next lesson →</a>`:`<a class="btn btn-primary" href="${link(tracks[(tracks.indexOf(track)+1)%tracks.length])}">Explore the next track →</a>`}</nav>
    </div>
  </section>`;
  const code=$('#studio-code'), setup=$('#studio-setup'), signal=$('#studio-signal'), output=$('#studio-result'), status=$('#studio-status');
  const forMode=m=>m==='example' ? {code:lesson.example,setup:lesson.setup??track.inputs.value,signal:lesson.signal??''} : {
    code:task().starter,setup:task().cases[0].setup??lesson.setup??track.inputs.value,signal:task().cases[0].signal??lesson.signal??''
  };
  const msg=text=>{status.textContent=text;};
  const describe=q=>`${String(bank.indexOf(q)+1).padStart(2,'0')} · ${q.title} · ${levels[q.level]}`;
  const currentLevel=()=>$('#studio-level').value;
  const filtered=()=>bank.filter(q=>currentLevel()==='all'||q.level===currentLevel());
  const nextExercise=()=>{const list=filtered();return list[list.indexOf(exercise)+1];};
  function renderPicker(){
    if(!bank.length)return;
    const list=filtered(), options=exercise&&!list.includes(exercise)?[exercise,...list]:list;
    const picker=$('#studio-exercise');
    picker.replaceChildren(new Option('Intro exercise · lesson check',''),...options.map(q=>new Option(
      `${describe(q)}${state.passed[exerciseKey(q)]?' · Checked':''}${list.includes(q)?'':' (current, outside filter)'}`,q.id
    )));
    picker.value=exercise?.id||'';
    $('#studio-next-exercise').disabled=!nextExercise();
  }
  function clearFeedback(){
    const n=task().cases.length;
    $('#studio-check-status').textContent=`${n} test ${n===1?'case':'cases'} · Checks compare results on sample data; they do not award exam marks.`;
    $('#studio-check-results').replaceChildren();
  }
  function renderTask(){
    const q=task(), sample=q.cases[0];
    $('#studio-task-detail').innerHTML=`${bank.length?`<div class="studio-task-heading"><span class="studio-level ${q.level||'intro'}">${levels[q.level]||'Intro'}</span><h4>${esc(exercise?q.title:'Lesson exercise')}</h4></div>${exercise?`<p class="studio-skill">${esc(q.concept)}</p>`:''}`:''}<p>${md(q.prompt)}</p>`;
    $('#studio-editor-prompt').innerHTML=`${exercise?`<strong>${esc(q.title)} · ${levels[q.level]}</strong><br>`:''}${md(q.prompt)}`;
    $('#studio-task-help').innerHTML=`${exercise?`<details><summary>Sample input and expected result</summary><dl class="studio-sample">
      <div><dt>Input</dt><dd><pre>${esc(sample.signal||'(no keyboard input)')}</pre></dd></div>
      ${sample.setup&&sample.setup!=='{}'?`<div><dt>Starting files (JSON)</dt><dd><pre>${esc(sample.setup)}</pre></dd></div>`:''}
      <div><dt>Console output</dt><dd><pre>${esc(sample.expected.text||'(no console output)')}</pre></dd></div>
      ${Object.entries(sample.expected.files||{}).map(([name,text])=>`<div><dt>File output: ${esc(name)}</dt><dd><pre>${esc(text||'(empty file)')}</pre></dd></div>`).join('')}</dl></details>`:''}
      <details><summary>One hint</summary><p>${md(q.hint)}</p></details>
      <details><summary>Study one possible solution</summary><p>Try it first. Compare your algorithm with this one and explain why it works for the boundary cases.</p><pre tabindex="0" aria-label="Reference solution"><code>${esc(q.solution)}</code></pre></details>`;
    if(bank.length){
      const lab=$('#studio-full-lab');lab.hidden=!exercise;
      if(exercise)lab.href=`pseudocode.html?exercise=${exercise.id}#lab-exercise`;
    }
    clearFeedback();
  }
  function progress(){
    let n=0;
    for(const l of track.lessons){const passed=Boolean(state.passed[`${track.id}:${l.id}`]); n+=Number(passed); $(`[data-lesson-status="${l.id}"]`).textContent=passed?'✓':'';}
    $('#studio-track-count').textContent=`${n} of ${track.lessons.length} lesson checks passed`;
    if(allExercises.length)$('#studio-bank-count').textContent=`${allExercises.filter(q=>state.passed[exerciseKey(q)]).length} of ${allExercises.length} exercises checked`;
    renderPicker();
  }
  const draftKey=m=>m==='example'?lessonKey:scope();
  function store(){
    state.last=scope();
    state.drafts[scope()]=object(state.drafts[scope()]);
    state.drafts[scope()].mode=mode;
    const k=draftKey(mode);
    state.drafts[k]=object(state.drafts[k]);
    state.drafts[k][mode]={code:code.value,setup:setup.value,signal:signal.value};
    $('#studio-saved').textContent=save()?'Saved in this browser':'Not saved · storage unavailable';
  }
  function busy(on){
    running=on;
    for(const id of ['run','step','check','check-workbench']){const el=$(`#studio-${id}`); if(el)el.disabled=on;}
    $('#studio-stop').disabled=!on;
  }
  function stop(clear=false){runVersion++; if(runner)runner.stop(); machine=null; busy(false); if(clear)output.replaceChildren();}
  function loadMode(next,reset=false){
    stop(true); mode=next;
    const defaults=forMode(mode), draft=reset?{}:object(state.drafts[draftKey(mode)]?.[mode]);
    for(const [el,name] of [[code,'code'],[setup,'setup'],[signal,'signal']])el.value=typeof draft[name]==='string'?draft[name]:defaults[name];
    for(const [id,value] of [['example','example'],['practice','practice']]) {
      const b=$(`#studio-${id}`); b.setAttribute('aria-pressed',String(mode===value)); b.classList.toggle('on',mode===value);
    }
    $('#studio-editor-prompt').hidden=mode!=='practice';
    if(bank.length)$('#studio-check-workbench').hidden=mode!=='practice';
    $('#studio-code-label').textContent=mode==='example'?'Worked example · editable':'Your practice code';
    const fileLesson=track.id==='pseudocode' && lesson.id==='files';
    $('#studio-setup-box').hidden= !['sql','assembly'].includes(track.id) && !fileLesson;
    if(fileLesson&&mode==='practice')$('#studio-setup-box').open=true;
    msg(mode==='example'?'Ready. Predict the output, then run it.':'Practice ready. Edit the code, then run it or check it with the supplied cases.');
    clearFeedback();store();
  }
  function choose(next){
    exercise=next||null;
    const url=new URL(location.href);
    url.searchParams.set('track',track.id);
    url.searchParams.set('lesson',lesson.id);
    if(exercise)url.searchParams.set('exercise',exercise.id);
    else url.searchParams.delete('exercise');
    url.searchParams.delete('mode');
    history.replaceState(null,'',url);
    renderTask();loadMode('practice');progress();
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
    if(mode!=='practice'){openTask();return;}
    const token=++runVersion, results=$('#studio-check-results'), feedback=$('#studio-check-status'), cases=task().cases;
    results.replaceChildren(); busy(true); feedback.textContent='Checking your program…';
    const saved=forMode('practice'); let hits=0;
    try{
      for(const [i,c] of cases.entries()){
        let passed=false,label='';
        try{const res=await execute(code.value,c.setup??saved.setup,c.signal??saved.signal); if(token!==runVersion)return; passed=matches(res,c.expected);
          label=passed?'Matches the expected result':`Expected ${JSON.stringify(c.expected)}; got ${JSON.stringify(Object.fromEntries(Object.keys(c.expected).map(k=>[k,k==='rows'?(res.sets?.at(-1)?.rows||[]):res[k]])))}`;
        }catch(err){if(token!==runVersion)return;label=err.message;}
        const row=document.createElement('p');row.className=passed?'case-pass':'case-fail';
        const files=c.setup&&exercise?` · files ${JSON.stringify(JSON.parse(c.setup))}`:'';
        row.textContent=`Case ${i+1} ${passed?'passed':'needs work'}${c.signal?` · input ${JSON.stringify(c.signal)}`:''}${files}: ${label}`;results.append(row);if(passed)hits++;
      }
      if(hits===cases.length){state.passed[scope()]=true;const saved=save();progress();$('#studio-saved').textContent=saved?'Saved in this browser':'Not saved · storage unavailable';}
      feedback.textContent=`${hits}/${cases.length} cases passed. ${hits===cases.length?'Try a different boundary input or explain why the algorithm works.':'Run and inspect the first failing case.'}`;
    }finally{if(token===runVersion)busy(false);}
  }
  function openTask(){
    if(mode!=='practice')loadMode('practice');
    $('#workbench').scrollIntoView();code.focus({preventScroll:true});
  }
  for(const control of [code,setup,signal])control.oninput=()=>{stop();clearFeedback();store();msg('Edited. Run or step to see the new result.');};
  $('#studio-example').onclick=()=>loadMode('example');$('#studio-practice').onclick=()=>loadMode('practice');
  $('#studio-open-task').onclick=openTask;
  if(bank.length){
    $('#studio-level').onchange=renderPicker;
    $('#studio-exercise').onchange=e=>choose(bank.find(q=>q.id===e.target.value));
    $('#studio-next-exercise').onclick=()=>{choose(nextExercise());if($('#studio-next-exercise').disabled)$('#studio-exercise').focus();};
    $('#studio-check-workbench').onclick=()=>{
      check();
      $('#studio-check-status').focus();
    };
  }
  $('#studio-reset').onclick=()=>loadMode(mode,true);
  $('#studio-save-code').onclick=()=>{
    const ext={sql:'sql',python:'py',pseudocode:'txt',assembly:'asm'}[track.id];
    const anchor=document.createElement('a'), url=URL.createObjectURL(new Blob([code.value],{type:'text/plain;charset=utf-8'}));
    anchor.download=`${track.id}-${mode==='practice'&&exercise?exercise.id:lesson.id}.${ext}`;anchor.href=url;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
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
    const restored=object(CS.load(key,{}));
    state.passed=object(restored.passed);state.drafts=object(restored.drafts);loadMode(savedMode()==='practice'?'practice':'example');progress();
  });
  renderTask();loadMode(mode);progress();
  if(['#lesson','#workbench','#your-turn'].includes(location.hash))requestAnimationFrame(()=>$(location.hash)?.scrollIntoView?.());
})(window.CS);
