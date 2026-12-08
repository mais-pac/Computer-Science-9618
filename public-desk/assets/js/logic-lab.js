(function () {
  'use strict';
  const C = window.LogicCore;
  const labs = window.LogicExamples || [];
  const byId = new Map(labs.map(example => [example.id, example]));
  const $ = id => document.getElementById(id);
  const svg = $('lab-board');
  if (!svg || !C) return;
  const layer = $('lab-parts'), wireLayer = $('lab-wires'), livePath = $('lab-drag-wire');
  const status = $('lab-status'), scroll = svg.parentElement;
  const savedKey = 'cs9618.logic-lab.v1';
  const esc = CS.esc;
  const baseHint = 'Add a gate, then drag a wire from a right-hand pin to a left-hand pin. You can also tap the pins in order.';
  const s = (tag, attrs = {}, text = '') => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    if (text) element.textContent = text;
    return element;
  };
  let graph = C.blank(), switches = {}, selected = null, active = null;
  let pending = '', pointer = null, width = 880, height = 430;
  let undo = [], redo = [];
  try {
    const draft = CS.load(savedKey, {});
    if (draft.graph) {
      graph = C.sanitize(draft.graph);
      active = byId.get(draft.example) || null;
      switches = Object.fromEntries(C.inputIds(graph).map(id => [id, Number(draft.switches?.[id] === 1)]));
    }
  } catch (_) { /* Discard an invalid draft without breaking the workbench. */ }

  function save() { CS.save(savedKey, { graph, switches, example: active?.id }); }
  function say(text) { status.textContent = text; }
  function snap() { return { graph: C.clone(graph), switches: { ...switches }, active }; }
  function updateExampleURL() {
    const url = new URL(location.href);
    const old = url.searchParams.get('example');
    if (active?.id === old || (!old && !active)) return;
    if (active) url.searchParams.set('example', active.id);
    else url.searchParams.delete('example');
    history.replaceState(null, '', url);
  }
  function changed(message) {
    pending = '';
    selected = graph.gates.some(g => g.id === selected) ? selected : null;
    livePath.setAttribute('visibility','hidden');
    draw(); save(); updateExampleURL(); say(message || baseHint);
  }
  function edit(next, message) {
    undo.push(snap()); if (undo.length > 60) undo.shift();
    redo = [];
    graph = next;
    changed(message);
  }
  function restore(source, into, message) {
    if (!source.length) return;
    into.push(snap());
    ({ graph, switches, active } = source.pop());
    changed(message);
  }
  function setSignal(id, value) { switches[id] = value; draw(); save(); }
  function resize() {
    width = Math.max(880, ...graph.gates.map(g => g.x + 220));
    height = Math.max(430, ...graph.gates.map(g => g.y + 118));
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.style.minWidth = `${Math.round(width * .75)}px`;
  }
  const display = n => n == null ? '—' : String(n);
  const name = p => `${p.id.toUpperCase()} · ${p.type}`;
  function printName(id, index, role) {
    const original = role === 'out' ? active?.results[index]?.[0] : active?.inputNames[index];
    return original && original !== id ? `${id} (${original})` : id;
  }
  function point(id, dir, port = 0) {
    const input = C.inputIds(graph).indexOf(id), output = C.outputIds(graph).indexOf(id);
    if (input >= 0) return { x: 109, y: 65 + input * 76 };
    if (output >= 0) return { x: width - 124, y: 94 + output * 112 };
    const g = graph.gates.find(n => n.id === id);
    return { x: g.x + (dir === 'from' ? 88 : -5), y: g.y + (dir === 'from' || C.gates[g.type] === 1 ? 29 : port === 0 ? 17 : 41) };
  }
  function pin(id, dir, port, label) {
    const { x, y } = point(id, dir, port);
    const p = s('circle', { cx:x, cy:y, r:8, class:`lab-pin${pending === id && dir === 'from' ? ' pending' : ''}`, 'data-dir':dir, 'data-pin':id, 'data-port':port, tabindex:0, role:'button', 'aria-label':label });
    p.appendChild(s('title', {}, label));
    return p;
  }
  function path(a, b) {
    const dx = Math.max(28, (b.x - a.x) / 2);
    return `M${a.x} ${a.y} C${a.x+dx} ${a.y} ${b.x-dx} ${b.y} ${b.x} ${b.y}`;
  }
  function drawGate(g, value) {
    const { x, y, type } = g;
    const group = s('g', { class:`lab-node lab-gate${g.id === selected ? ' sel' : ''}`, 'data-node':g.id, tabindex:0, role:'button', 'aria-label':`${name(g)}, output ${display(value)}. Select with Enter. Move with arrow keys.` });
    const body = s('g', { transform:`translate(${x} ${y})` });
    // Short terminal leads meet each symbol instead of stopping at its bounding box.
    const lead = (x1,y1,x2,y2) => s('path', { d:`M${x1} ${y1} H${x2} V${y2}`, stroke:'currentColor', 'stroke-width':2, fill:'none' });
    const shape = d => s('path', { d, class:'lab-body' });
    const bubble = (cx, cy) => s('circle', { cx, cy, r:5, class:'lab-body' });
    if (type === 'NOT') {
      body.append(lead(-5,29,4,29), lead(65,29,88,29), shape('M4 4 L55 29 L4 54Z'), bubble(60,29));
    } else if (type === 'AND' || type === 'NAND') {
      body.append(lead(-5,17,4,17), lead(-5,41,4,41), lead(67,29,88,29), shape('M4 2 H39 A27 27 0 0 1 39 56 H4Z'));
      if (type === 'NAND') body.append(bubble(71,29));
    } else {
      body.append(lead(-5,17,24,17), lead(-5,41,24,41), lead(72,29,88,29), shape('M10 2 Q48 0 72 29 Q48 58 10 56 Q29 29 10 2Z'));
      if (type.startsWith('X')) body.append(s('path', { d:'M3 2 Q21 29 3 56', stroke:'currentColor', 'stroke-width':2, fill:'none' }));
      if (['NOR','XNOR'].includes(type)) body.append(bubble(77,29));
    }
    body.append(s('text', { x:39, y:75, 'text-anchor':'middle' }, `${g.id.toUpperCase()} ${type}`));
    group.append(body);
    layer.append(group);
    for (let i=0;i<C.gates[type];i++) layer.append(pin(g.id,'to',i,`${name(g)} input ${i+1}`));
    layer.append(pin(g.id,'from',0,`${name(g)} output`));
  }
  function readout(values, inputs, outputs) {
    const switchesBox = $('lab-switches');
    switchesBox.innerHTML = inputs.map((id,i) => `<button type="button" data-switch="${id}" aria-label="Toggle input ${esc(printName(id,i,'in'))}" aria-pressed="${values[id] === 1}">${esc(printName(id,i,'in'))} = ${values[id]}</button>`).join('');
    $('lab-readout').innerHTML = outputs.map((id,i) => `<output id="lab-output-${id}" aria-label="Output ${esc(printName(id,i,'out'))}">${esc(printName(id,i,'out'))} = ${display(values[id])}</output>`).join('');
  }
  function fillMenu(id, options) {
    const select = $(id), old = select.value;
    const key = JSON.stringify(options);
    if (select.dataset.options === key) return;
    select.dataset.options = key;
    select.replaceChildren(...options.map(([value,label]) => new Option(label, value)));
    if (options.some(o => o[0] === old)) select.value = old;
  }
  function draw() {
    // Re-focus the equivalent SVG pin or switch after an update.
    const focus = document.activeElement;
    const key = focus?.getAttribute('data-pin');
    const focusNode = focus?.getAttribute('data-node');
    const focusSwitch = focus?.getAttribute('data-switch');
    const focusRow = focus?.getAttribute('data-row');
    resize();
    const inputs = C.inputIds(graph), outputs = C.outputIds(graph), values = C.evaluate(graph, switches);
    layer.replaceChildren(); wireLayer.replaceChildren();
    for (const [from, to, port] of graph.wires) wireLayer.append(s('path', { d:path(point(from,'from'),point(to,'to',port)), class:`lab-wire${values[from] === 1 ? ' live' : values[from] == null ? ' unknown' : ''}` }));
    for (const [role, ids] of [['in', inputs],['out',outputs]]) ids.forEach((id, i) => {
      const input = role === 'in', dir = input ? 'from' : 'to';
      const { x, y } = point(id,dir);
      const group = s('g', { class:`lab-node lab-${input ? 'switch' : 'output'}${values[id] === 1 ? ' active' : ''}`, ...(input ? { 'data-svg-switch':id } : {}) });
      const label = printName(id,i,role);
      group.append(s('rect', { x:input ? 12 : x + 4, y:y-17, width:94, height:34, rx:6, class:'lab-body' }), s('text', { x:input ? 58 : x + 51, y:y + 5, 'text-anchor':'middle' }, `${label.length > 9 ? id : label} · ${display(values[id])}`));
      layer.append(group, pin(id,dir,0, input ? `Source ${label}` : `Destination ${label}`));
    });
    graph.gates.forEach(g => drawGate(g, values[g.id]));
    readout(values, inputs, outputs);
    const g = graph.gates.flatMap(p => Array.from({ length:C.gates[p.type] }, (_, i) => [`${p.id}:${i}`, `${name(p)}, pin ${i+1}`]));
    fillMenu('lab-from', [...inputs.map((id,i) => [id, `Input ${printName(id,i,'in')}`]), ...graph.gates.map(p => [p.id, `${name(p)} output`])]);
    fillMenu('lab-to', [...g, ...outputs.map((id,i) => [`${id}:0`, `Output ${printName(id,i,'out')}`])]);
    $('lab-undo').disabled = !undo.length;
    $('lab-redo').disabled = !redo.length;
    $('lab-delete').disabled = !selected;
    $('lab-inputs').value = graph.inputs;
    $('lab-outputs').value = graph.outputs;
    $('lab-example-name').textContent = active ? `${active.ref} · ${active.part} · Editable copy` : 'Sandbox';
    if ($('lab-truth').open) drawTruth(inputs, outputs);
    renderMethod();
    if (key) layer.querySelector(`[data-pin="${key}"][data-dir="${focus.getAttribute('data-dir')}"][data-port="${focus.getAttribute('data-port')}"]`)?.focus({ preventScroll:true });
    else if (focusNode) layer.querySelector(`[data-node="${focusNode}"]`)?.focus({ preventScroll:true });
    else if (focusSwitch) $('lab-switches').querySelector(`[data-switch="${focusSwitch}"]`)?.focus({ preventScroll:true });
    else if (focusRow && $('lab-truth').open) $('lab-table').querySelector(`[data-row="${focusRow}"]`)?.focus({ preventScroll:true });
  }
  function drawTruth(inputs = C.inputIds(graph), outputs = C.outputIds(graph)) {
    const here = inputs.map(id => switches[id] || 0).join('');
    const columns = [...inputs.map((id,i) => printName(id,i,'in')), ...outputs.map((id,i) => printName(id,i,'out'))];
    $('lab-table').innerHTML = `<table class="lab-truth-table"><caption class="desk-sr">Circuit truth table</caption><thead><tr>${columns.map(id => `<th scope="col">${esc(id)}</th>`).join('')}<th scope="col">Try row</th></tr></thead><tbody>${C.truth(graph).map(row => {
      const bits = row.slice(0,inputs.length).join('');
      return `<tr${bits === here ? ' class="current"' : ''}>${row.map(value => `<td>${display(value)}</td>`).join('')}<td><button type="button" aria-label="Set inputs to ${bits}" data-row="${bits}" aria-pressed="${bits === here}">Set</button></td></tr>`;
    }).join('')}</tbody></table>`;
  }
  function add(type, x, y) {
    if (!Object.hasOwn(C.gates,type)) return;
    if (graph.gates.length >= C.maxGates) { say(`This board has room for ${C.maxGates} gates. Remove one to add another.`); return; }
    let seq = 1;
    while (graph.gates.some(g => g.id === `g${seq}`)) seq++;
    if (x == null) {
      for (let i=0;i<C.maxGates;i++) {
        const X = 175 + 141 * Math.floor(i / 4), Y = 38 + 91 * (i % 4);
        if (!graph.gates.some(g => Math.abs(g.x-X) < 92 && Math.abs(g.y-Y) < 78)) { x = X; y = Y; break; }
      }
    }
    const node = { id:`g${seq}`, type, x:Math.round(Math.max(124,Math.min(7900,x ?? 165))), y:Math.round(Math.max(12,Math.min(5900,y ?? 372))) };
    selected = node.id;
    edit({ ...graph, gates:[...graph.gates,node] }, `Added ${name(node)}. Wire its inputs and connect its output.`);
  }
  function changeCount(kind, count) {
    const next = { ...graph, [kind]:count };
    const [inputs, outputs] = [C.inputIds(next), C.outputIds(next)];
    next.wires = next.wires.filter(([a,b]) => (a.startsWith('g') || inputs.includes(a)) && (b.startsWith('g') || outputs.includes(b)));
    edit(next, `${inputs.length} inputs, ${outputs.length} outputs. Wires to removed terminals were cleared.`);
  }
  function connect(from,to,port) {
    try { edit(C.wire(graph,from,to,port), `Connected ${from.toUpperCase()} → ${to.toUpperCase()}${to.startsWith('g') ? ` pin ${port+1}` : ''}.`); }
    catch (err) { say(err.message); }
  }
  function pinPick(p) {
    if (!p) return;
    const { dir,pin:id,port } = p.dataset;
    if (dir === 'from') { pending = pending === id ? '' : id; draw(); say(pending ? `${id.toUpperCase()} selected. Choose a destination pin.` : baseHint); }
    else if (pending) connect(pending,id,Number(port));
    else say('Choose a source pin on the right first.');
  }
  function svgPoint(event) {
    const pt = svg.createSVGPoint();
    pt.x = event.clientX; pt.y = event.clientY;
    const matrix = svg.getScreenCTM();
    return matrix ? pt.matrixTransform(matrix.inverse()) : pt;
  }
  function move(id,x,y) {
    const node = graph.gates.find(g => g.id === id);
    x = Math.max(124,Math.min(7900,Math.round(x)));
    y = Math.max(12,Math.min(5900,Math.round(y)));
    if (node.x === x && node.y === y) { draw(); return; }
    edit({ ...graph, gates:graph.gates.map(g => g.id === id ? { ...g, x, y } : g) }, `Moved ${name(node)}.`);
  }
  svg.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointer) return;
    const p = event.target.closest('[data-pin]');
    if (p?.dataset.dir === 'to') { event.preventDefault(); pinPick(p); return; }
    const gate = event.target.closest('[data-node]');
    if (!p && !gate) {
      const input = event.target.closest('[data-svg-switch]')?.dataset.svgSwitch;
      if (input) setSignal(input,switches[input] ? 0 : 1);
      else if (selected || pending) { selected = null; pending = ''; draw(); say(baseHint); }
      return;
    }
    event.preventDefault();
    const local = svgPoint(event);
    const node = graph.gates.find(g => g.id === gate?.dataset.node);
    pointer = { id:event.pointerId, x:event.clientX, y:event.clientY, pin:p, node, dx:node ? local.x-node.x : 0, dy:node ? local.y-node.y : 0, moved:false };
    try { svg.setPointerCapture(event.pointerId); } catch (_) { /* Keyboard and click wiring do not need capture. */ }
    if (node) { selected = node.id; draw(); }
  });
  svg.addEventListener('pointermove', event => {
    const p = pointer;
    if (!p || p.id !== event.pointerId) return;
    if (Math.hypot(event.clientX-p.x,event.clientY-p.y)>4) p.moved = true;
    if (!p.moved) return;
    const pt = svgPoint(event);
    if (p.pin) {
      livePath.removeAttribute('visibility');
      livePath.setAttribute('d',path(point(p.pin.dataset.pin,'from'),pt));
    } else if (p.node) {
      const shape = layer.querySelector(`[data-node="${p.node.id}"]`);
      const dx = Math.round(Math.max(124, Math.min(width-160, pt.x-p.dx)) - p.node.x);
      const dy = Math.round(Math.max(12, Math.min(height-85, pt.y-p.dy)) - p.node.y);
      shape?.setAttribute('transform',`translate(${dx} ${dy})`);
      for (const pin of layer.querySelectorAll(`[data-pin="${p.node.id}"]`)) pin.setAttribute('transform',`translate(${dx} ${dy})`);
      p.preview = [p.node.x + dx,p.node.y + dy];
    }
  });
  svg.addEventListener('pointerup', event => {
    const p = pointer;
    if (!p || p.id !== event.pointerId) return;
    pointer = null;
    livePath.setAttribute('visibility','hidden');
    if (p.pin) {
      const target = document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-dir="to"]');
      if (p.moved && target) connect(p.pin.dataset.pin,target.dataset.pin,Number(target.dataset.port));
      else if (p.moved) { pending = ''; draw(); say('Wire cancelled. Drop on an input pin or tap both pins in order.'); }
      else pinPick(p.pin);
    } else if (p.moved && p.preview) move(p.node.id,...p.preview);
    else if (p.node) say(`Selected ${name(p.node)}. Drag to move or use Remove selected gate.`);
  });
  svg.addEventListener('pointercancel', () => { pointer = null; livePath.setAttribute('visibility','hidden'); draw(); });
  svg.addEventListener('keydown', event => {
    const pin = event.target.closest('[data-pin]');
    const g = graph.gates.find(node => node.id === event.target.closest('[data-node]')?.dataset.node);
    if (['Enter',' '].includes(event.key) && (pin || g)) {
      event.preventDefault();
      if (pin) pinPick(pin);
      else { selected = g.id; draw(); say(`Selected ${name(g)}.`); }
    }
    if (g && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      selected = g.id;
      const n = event.shiftKey ? 40 : 12;
      move(g.id,g.x + (event.key === 'ArrowRight' ? n : event.key === 'ArrowLeft' ? -n : 0),g.y + (event.key === 'ArrowDown' ? n : event.key === 'ArrowUp' ? -n : 0));
    }
    if (event.key === 'Escape') { pending = ''; draw(); say(baseHint); }
  });
  $('gate-palette').innerHTML = Object.keys(C.gates).map(type => `<button type="button" draggable="true" data-gate="${type}" title="Add or drag ${type}">${type}</button>`).join('');
  $('gate-palette').addEventListener('click',event => add(event.target.closest('[data-gate]')?.dataset.gate));
  $('gate-palette').addEventListener('dragstart',event => {
    const type = event.target.closest('[data-gate]')?.dataset.gate;
    if (type) { event.dataTransfer.setData('text/cs9618-gate',type); event.dataTransfer.effectAllowed = 'copy'; }
  });
  scroll.addEventListener('dragover',event => { if (event.dataTransfer.types.includes('text/cs9618-gate')) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; } });
  scroll.addEventListener('drop',event => {
    const type = event.dataTransfer.getData('text/cs9618-gate');
    if (!Object.hasOwn(C.gates,type)) return;
    event.preventDefault();
    const p = svgPoint(event);
    add(type,Math.min(p.x,width-165)-30,Math.min(p.y,height-68)-22);
  });
  $('lab-undo').onclick = () => restore(undo,redo,'Undid the last circuit edit.');
  $('lab-redo').onclick = () => restore(redo,undo,'Restored the next circuit edit.');
  $('lab-clear').onclick = () => {
    undo.push(snap()); if (undo.length > 60) undo.shift(); redo = [];
    graph = C.blank(graph.inputs,graph.outputs); active = null; switches = {};
    changed('Blank circuit. Undo will restore the previous board.');
  };
  $('lab-delete').onclick = () => {
    const id = selected;
    if (id) edit({ ...graph, gates:graph.gates.filter(g => g.id !== id), wires:graph.wires.filter(([a,b]) => a !== id && b !== id) }, `Removed ${id.toUpperCase()} and its wires.`);
  };
  $('lab-inputs').onchange = event => changeCount('inputs',Number(event.target.value));
  $('lab-outputs').onchange = event => changeCount('outputs',Number(event.target.value));
  $('lab-switches').onclick = event => { const id = event.target.closest('[data-switch]')?.dataset.switch; if (id) setSignal(id,switches[id] ? 0 : 1); };
  $('lab-wire-form').onsubmit = event => {
    event.preventDefault();
    const [to, port] = $('lab-to').value.split(':'); connect($('lab-from').value,to,Number(port));
  };
  $('lab-unwire').onclick = () => {
    const [to,p] = $('lab-to').value.split(':');
    const next = graph.wires.filter(([,id,port]) => id !== to || port !== Number(p));
    if (next.length === graph.wires.length) say('That destination is already empty.');
    else edit({ ...graph, wires:next }, 'Disconnected that destination.');
  };
  $('lab-fit').onclick = () => {
    const fit = scroll.classList.toggle('lab-fit');
    $('lab-fit').setAttribute('aria-pressed', String(fit));
    if (fit) scroll.scrollLeft = 0;
  };
  $('lab-truth').ontoggle = () => { if ($('lab-truth').open) drawTruth(); };
  $('lab-table').onclick = event => {
    const bits = event.target.closest('[data-row]')?.dataset.row;
    if (!bits) return;
    switches = Object.fromEntries(C.inputIds(graph).map((id,i) => [id,Number(bits[i])])); draw(); save();
  };
  let methodId = '';
  function renderMethod() {
    if (methodId === (active?.id || '')) return;
    const panel = $('lab-method');
    methodId = active?.id || '';
    panel.hidden = !active;
    if (!active) { panel.replaceChildren(); return; }
    panel.innerHTML = `<p class="kicker">${esc(active.ref)} · ${esc(active.part)}</p><h3>${esc(active.title)}</h3><div class="lab-rule"><b>Key formula</b>${active.results.map(([id,exp]) => `<code>${esc(id)} = ${esc(exp)}</code>`).join('<br>')}</div><ol>${active.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol><div class="lab-result"><b>Answer</b> ${esc(active.answer || (active.kind === 'draw' ? 'The workbench shows one complete circuit; restore the example if you have edited the wiring.' : 'Follow the labelled outputs in the circuit. Open the truth table to check every combination.'))}</div><div class="lab-rule"><b>Key takeaway</b>${esc(active.takeaway)}</div><p class="desk-meta">Printed names are shown in brackets when they differ from the lab’s ports.</p><div class="desk-actions"><a class="desk-btn" href="${esc(active.href)}">Open exact question ↗</a><button type="button" class="desk-btn" id="lab-reset-example">Restore this example</button><button type="button" class="desk-btn" id="lab-open-truth">Open truth table ↑</button></div>`;
    $('lab-reset-example').onclick = () => load(active,false);
    $('lab-open-truth').onclick = () => {
      $('lab-truth').open = true;
      $('lab-truth').querySelector('summary').focus({ preventScroll:true });
      $('lab-truth').scrollIntoView({ block:'center' });
    };
  }
  function load(preset, jump = true) {
    try {
      const data = C.compile(preset);
      undo.push(snap()); if (undo.length > 60) undo.shift(); redo = [];
      active = preset; graph = data; switches = {}; selected = null;
      changed(`${preset.ref}, ${preset.part} loaded. Toggle the inputs, or edit the circuit.`);
      if (jump) {
        const target = $('lab-title'); target.setAttribute('tabindex','-1'); target.focus({ preventScroll:true });
        $('lab-workbench').scrollIntoView({ block:'start' });
      }
    } catch (_) { say('This example could not be loaded. The previous circuit is unchanged.'); }
  }
  let limit = 12;
  const filters = () => {
    const year = $('lab-year').value, search = $('lab-search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return labs.filter(p => (!year || p.year === Number(year)) && search.every(s => p.search.includes(s)));
  };
  function renderList() {
    const list = filters();
    $('lab-count').textContent = list.length ? `${list.length} editable circuits${limit < list.length ? ` · showing ${limit}` : ''}` : (labs.length ? 'No exam circuits match. Try a different search or year.' : 'The exam circuit library could not be loaded. The workbench is still available.');
    $('lab-presets').innerHTML = list.slice(0,limit).map(p => `<article class="lab-card"><p class="kicker">${esc(p.ref)} · ${esc(p.part)}</p><h3>${esc(p.title)}</h3><p>${esc(p.hint || p.steps[0])}</p><div class="desk-actions"><button class="desk-btn desk-btn-main" type="button" data-preset="${esc(p.id)}">Load circuit</button><a class="desk-btn" href="${esc(p.href)}">Read question ↗</a></div></article>`).join('');
    $('lab-more').hidden = list.length <= limit;
  }
  $('lab-year').append(...[...new Set(labs.map(p => p.year))].sort((a,b) => b-a).map(y => new Option(y,y)));
  $('lab-year').onchange = $('lab-search').oninput = () => { limit = 12; renderList(); };
  $('lab-more').onclick = () => {
    const old = limit; limit += 12; renderList(); $('lab-presets').querySelectorAll('[data-preset]')[old]?.focus();
  };
  $('lab-presets').onclick = event => {
    const preset = byId.get(event.target.closest('[data-preset]')?.dataset.preset);
    if (preset) load(preset);
  };
  const linked = byId.get(new URLSearchParams(location.search).get('example'));
  if (linked && linked !== active) load(linked, false);
  else { draw(); say(baseHint); }
  renderList();
})();
