(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const source = $('source'), inputs = $('inputs'), gutter = $('line-numbers');
  const seed = new Map();
  const startExample = 'First trace · threshold total';
  const examples = {
    'Loop & total': { source: source.value },
    [startExample]: { inputs: '7\n3\n10', source: `DECLARE I, Reading, Total : INTEGER
Total ← 0
FOR I ← 1 TO 3
    INPUT Reading
    IF Reading >= 5 THEN
        Total ← Total + Reading
    ENDIF
NEXT I
OUTPUT Total` },
    'Selection & input': { inputs: '15\n3', source: `DECLARE Choice : INTEGER
REPEAT
   INPUT Choice
UNTIL Choice >= 1 AND Choice <= 5
CASE OF Choice
   1 TO 2 : OUTPUT "Low"
   3 : OUTPUT "Middle"
   OTHERWISE : OUTPUT "High"
ENDCASE` },
    '1D array · bubble sort': { source: `DECLARE Values : ARRAY[1:3] OF INTEGER
DECLARE I, Limit, Temp : INTEGER
Values[1] ← 9
Values[2] ← 4
Values[3] ← 2
FOR Limit ← 2 TO 1 STEP -1
   FOR I ← 1 TO Limit
      IF Values[I] > Values[I + 1] THEN
         Temp ← Values[I]
         Values[I] ← Values[I + 1]
         Values[I + 1] ← Temp
      ENDIF
   NEXT I
NEXT Limit
OUTPUT Values[1], ", ", Values[2], ", ", Values[3]` },
    '2D array · nested loops': { source: `DECLARE Grid : ARRAY[1:2,0:2] OF INTEGER
DECLARE Row, Col : INTEGER
FOR Row ← 1 TO 2
   FOR Col ← 0 TO 2
      Grid[Row, Col] ← Row * 10 + Col
   NEXT Col
NEXT Row
OUTPUT Grid[2, 0], ", ", Grid[2, 2]` },
    'Records & dates': { source: `TYPE Booking
   DECLARE Guest : STRING
   DECLARE Arrival : DATE
ENDTYPE
DECLARE Visits : ARRAY[1:2] OF Booking
Visits[1].Guest ← "Saraa"
Visits[1].Arrival ← 20/11/2026
Visits[2] ← Visits[1]
Visits[2].Guest ← "Nara"
OUTPUT Visits[2].Guest, " arrives on ", Visits[2].Arrival` },
    'Procedure & function': { source: `PROCEDURE Swap(BYREF A : INTEGER, B : INTEGER)
   DECLARE Temp : INTEGER
   Temp ← A
   A ← B
   B ← Temp
ENDPROCEDURE

FUNCTION Span(Low : INTEGER, High : INTEGER) RETURNS INTEGER
   RETURN High - Low + 1
ENDFUNCTION

DECLARE First, Last : INTEGER
First ← 10
Last ← 3
CALL Swap(First, Last)
OUTPUT "Count inclusive: ", Span(First, Last)` },
    'Sequential text files': { files: { 'names.txt': 'Nara\nSaraa\n' }, source: `DECLARE NameLine : STRING
OPENFILE "names.txt" FOR READ
OPENFILE "uppercase.txt" FOR WRITE
WHILE NOT EOF("names.txt")
   READFILE "names.txt", NameLine
   WRITEFILE "uppercase.txt", TO_UPPER(NameLine)
ENDWHILE
CLOSEFILE "names.txt"
CLOSEFILE "uppercase.txt"` }
  };
  let machine = null, timer = null, running = false, errorLine = null;
  function message(text, error = false) { $('status').textContent = text; $('status').classList.toggle('lab-error', error); }
  function stop() {
    if (timer !== null) clearTimeout(timer);
    timer = null; running = false;
    $('pause').disabled = true; $('run').disabled = false;
  }
  function numbers() {
    const active = errorLine || machine?.current?.line;
    if (gutter.childElementCount !== source.value.split('\n').length) {
      const lines = document.createDocumentFragment();
      source.value.split('\n').forEach((_, index) => { const n = document.createElement('span'); n.textContent = index + 1; lines.append(n); });
      gutter.replaceChildren(lines);
    }
    gutter.querySelector('.at-line')?.classList.remove('at-line', 'at-error');
    if (active) {
      gutter.children[active - 1]?.classList.add('at-line');
      if (errorLine) gutter.children[active - 1]?.classList.add('at-error');
    }
    gutter.scrollTop = source.scrollTop;
  }
  function reset() {
    stop(); machine = null; errorLine = null;
    for (const id of ['variables', 'output']) $(id).textContent = '—';
    $('scope').textContent = 'Main'; $('trace').replaceChildren(); $('run-files').replaceChildren();
    message('Ready'); numbers();
  }
  function fail(error) {
    stop();
    errorLine = Number(error.message.match(/^Line (\d+)/)?.[1]) || null;
    message(error.message, true); numbers();
    if (errorLine) {
      const height = parseFloat(getComputedStyle(source).lineHeight) || 22;
      source.scrollTop = Math.max(0, (errorLine - 5) * height); gutter.scrollTop = source.scrollTop;
    }
  }
  function makeFile(name, data, remove) {
    const d = document.createElement('details'), lbl = document.createElement('summary'), pre = document.createElement('pre');
    lbl.textContent = name; pre.textContent = data || '(empty)'; d.append(lbl, pre);
    if (remove) {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'desk-inline'; btn.textContent = 'Remove file'; btn.onclick = remove; d.append(btn);
    }
    return d;
  }
  function showSeed() {
    $('seed-files').replaceChildren();
    for (const [name, data] of seed) {
      const li = document.createElement('li');
      li.append(makeFile(name, data, () => { seed.delete(name); reset(); showSeed(); })); $('seed-files').append(li);
    }
  }
  function render() {
    $('variables').textContent = Object.entries(machine.snapshot()).map(([k, v]) => `${k} = ${v === null ? 'uninitialised' : JSON.stringify(v)}`).join('\n') || '—';
    $('scope').textContent = machine.current?.frame.name || 'Main';
    $('output').textContent = machine.output.length ? machine.output.join('\n') : '—';
    if (machine.current) {
      const height = parseFloat(getComputedStyle(source).lineHeight) || 22, lineTop = (machine.current.line - 1) * height;
      if (lineTop < source.scrollTop || lineTop > source.scrollTop + source.clientHeight - 35) source.scrollTop = Math.max(0, lineTop - 2 * height);
    }
    numbers();
  }
  function finish() {
    stop();
    message(`Finished · ${machine.steps} ${machine.steps === 1 ? 'step' : 'steps'}`);
    const list = $('run-files'); list.replaceChildren();
    if (machine.files.size) {
      const heading = document.createElement('h3'); heading.textContent = 'Files after this run'; list.append(heading);
      for (const name of machine.files.keys()) list.append(makeFile(name, machine.fileText(name)));
    }
  }
  function go(batch) {
    if (errorLine) return;
    try {
      machine ||= new PseudoEngine.Machine(source.value, inputs.value === '' ? [] : inputs.value.split(/\r?\n/), Object.fromEntries(seed));
      const last = machine.steps;
      for (let i = 0; i < batch && machine.current; i++) machine.step();
      const staged = document.createDocumentFragment();
      for (const r of machine.trace.slice(-Math.min(PseudoEngine.LIMIT.trace, machine.steps - last))) {
        if (r.step <= last) continue;
        const tr = document.createElement('tr');
        for (const v of [r.step, r.line, r.routine, JSON.stringify(r.vars)]) {
          const td = document.createElement('td'); td.textContent = v; tr.append(td);
        }
        staged.append(tr);
      }
      const list = $('trace'); list.append(staged);
      while (list.children.length > PseudoEngine.LIMIT.trace) list.firstChild.remove();
      if (machine.steps > last) list.parentElement.parentElement.scrollTop = list.parentElement.parentElement.scrollHeight;
      render();
      if (!machine.current) finish();
      else if (!running || last === 0) message(`Next: line ${machine.current.line} · ${machine.current.frame.name}`);
    } catch (error) { fail(error); }
  }
  $('run').onclick = () => {
    if (running) return;
    if (errorLine || (machine && !machine.current)) reset();
    running = true; $('pause').disabled = false; $('run').disabled = true;
    function tick() {
      timer = null;
      const delay = Number($('speed').value);
      go(delay === 0 ? 24 : 1);
      if (running) timer = setTimeout(tick, delay);
    }
    tick();
  };
  $('step').onclick = () => { stop(); go(1); };
  $('pause').onclick = () => { stop(); message(machine?.current ? `Paused · next line ${machine.current.line}` : 'Paused'); };
  $('reset').onclick = reset;
  $('check').onclick = () => {
    reset();
    try { PseudoEngine.compile(source.value); message('Syntax and types checked. Run to test your input and logic.'); }
    catch (error) { fail(error); }
  };
  const replace = text => { source.setRangeText(text, source.selectionStart, source.selectionEnd, 'end'); source.focus(); reset(); };
  $('insert-arrow').onclick = () => replace('←');
  source.onkeydown = e => {
    // Do not capture Tab: students can navigate the editor by keyboard.
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('run').click(); }
  };
  source.addEventListener('input', reset); inputs.addEventListener('input', reset);
  source.addEventListener('scroll', () => { gutter.scrollTop = source.scrollTop; });
  for (const name of Object.keys(examples)) { const opt = document.createElement('option'); opt.textContent = name; $('examples').append(opt); }
  function loadProgram(program) {
    source.value = program.source; inputs.value = program.inputs || '';
    seed.clear();
    for (const [filename, data] of Object.entries(program.files || {})) if (typeof data==='string') seed.set(filename, data);
    $('file-form').reset(); reset(); showSeed();
  }
  function loadExample(name) {
    const example = examples[name]; if (!example) return;
    $('examples').value = name; loadProgram(example);
  }
  $('examples').onchange = () => {
    if (!Object.values(examples).some(e => e.source === source.value) && !confirm('Replace your current program with this example?')) {
      $('examples').selectedIndex = -1; return;
    }
    loadExample($('examples').value);
  };
  $('file-form').onsubmit = e => {
    e.preventDefault();
    const name = $('file-name').value.trim(), contents = $('file-data').value;
    if (!name || /[\x00-\x1f]/.test(name)) { message('Enter a valid virtual filename.', true); return; }
    if ((!seed.has(name) && seed.size >= PseudoEngine.LIMIT.files) || contents.length + [...seed].reduce((n, [key, value]) => n + (key === name ? 0 : value.length), 0) > PseudoEngine.LIMIT.text) {
      message('Keep virtual files to 12 files and 64,000 characters in total.', true); return;
    }
    seed.set(name, contents); e.currentTarget.reset(); reset(); showSeed(); message(`${name} set as a virtual input file.`);
  };
  const route = new URLSearchParams(location.search);
  const practiceId = route.get('exercise');
  const topic = Object.entries(window.PseudocodePractice||{}).find(([,group])=>group.some(q=>q.id===practiceId));
  const libraryId = route.get('library');
  const library = window.PseudocodeLibraryExamples || {};
  if (Object.hasOwn(library, libraryId)) {
    const sample=library[libraryId];
    $('examples').selectedIndex=-1;
    loadProgram(sample);
    $('library-example-title').textContent=sample.title;
    $('library-example-back').href=`coding-studio.html?track=pseudocode#library-${libraryId}`;
    $('library-example').hidden=false;
    if(location.hash==='#library-example')requestAnimationFrame(()=>$('library-example').scrollIntoView?.());
  } else if (topic) {
    const CS=window.CS, q=topic[1].find(q=>q.id===practiceId), sample=q.cases[0];
    const draft=CS.load(CS.KEYS.studio,{})?.drafts?.[`pseudocode:${q.id}`]?.practice;
    let files=JSON.parse(sample.setup||'{}');
    try {
      const draftFiles=JSON.parse(draft?.setup);
      if(draftFiles && !Array.isArray(draftFiles) && typeof draftFiles==='object' && Object.values(draftFiles).every(v=>typeof v==='string')) files=draftFiles;
    } catch (_) { /* A missing or invalid draft setup uses the sample files. */ }
    $('examples').selectedIndex=-1;
    loadProgram({source:typeof draft?.code==='string'?draft.code:q.starter,inputs:typeof draft?.signal==='string'?draft.signal:sample.signal,files});
    $('lab-exercise-title').textContent=q.title;
    $('lab-exercise-prompt').innerHTML=CS.md(q.prompt);
    $('lab-exercise-back').href=`coding-studio.html?track=pseudocode&lesson=${topic[0]}&exercise=${q.id}&mode=practice#workbench`;
    $('lab-exercise').hidden=false;
  } else if (route.get('example') === 'first-trace') loadExample(startExample);
  else reset();
})();
