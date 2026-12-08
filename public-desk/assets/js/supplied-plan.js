/* User-supplied Master Plan tracker. Its local progress is separate from the AS roadmap. */

(function(){
  var KEY='cs9618-plan-v1';
  var store={};
  try{store=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){store={};}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}}

  // --- tick boxes ---
  var boxes=Array.prototype.slice.call(document.querySelectorAll('input[type=checkbox][data-k]'));
  boxes.forEach(function(b){
    if(store[b.getAttribute('data-k')]){b.checked=true;}
    b.addEventListener('change',function(){
      var k=b.getAttribute('data-k');
      if(b.checked){store[k]=1;}else{delete store[k];}
      save();render();
    });
  });

  function render(){
    var done=boxes.filter(function(b){return b.checked;}).length;
    var pct=boxes.length?Math.round(done/boxes.length*100):0;
    var bar=document.getElementById('overallBar');
    var lab=document.getElementById('overallN');
    if(bar){bar.style.width=pct+'%';}
    if(lab){lab.textContent=done+' / '+boxes.length+' items · '+pct+'%';}
    document.querySelectorAll('.trk').forEach(function(row){
      var id=row.getAttribute('data-topic');
      var t=document.getElementById(id);
      if(!t){return;}
      var tb=t.querySelectorAll('input[data-k]');
      var d=Array.prototype.filter.call(tb,function(b){return b.checked;}).length;
      row.querySelector('.bar>i').style.width=(tb.length?d/tb.length*100:0)+'%';
      row.querySelector('.n').textContent=d+' / '+tb.length;
    });
  }
  render();

  // --- collapsible topic cards ---
  document.querySelectorAll('.topic>header').forEach(function(h){
    h.tabIndex=0;
    h.setAttribute('role','button');
    h.setAttribute('aria-expanded',String(!h.parentNode.classList.contains('collapsed')));
    function toggle(){
      h.setAttribute('aria-expanded',String(!h.parentNode.classList.toggle('collapsed')));
    }
    h.addEventListener('click',toggle);
    h.addEventListener('keydown',function(event){
      if(event.key==='Enter'||event.key===' '){event.preventDefault();toggle();}
    });
  });

  // --- animate the mark bars when they scroll into view ---
  var groups=Array.prototype.slice.call(document.querySelectorAll('.bars'));
  groups.forEach(function(g){
    Array.prototype.forEach.call(g.querySelectorAll('.fill'),function(f){
      f.setAttribute('data-w',f.style.width||'0%');f.style.width='0';
    });
  });
  function showBars(g){
    Array.prototype.forEach.call(g.querySelectorAll('.fill'),function(f){
      f.style.width=f.getAttribute('data-w');
    });
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){showBars(en.target);io.unobserve(en.target);}
      });
    },{threshold:0.15});
    groups.forEach(function(g){io.observe(g);});
  }else{
    groups.forEach(showBars);
  }

  // --- paper log ---
  function bindLog(parent){
    parent.querySelectorAll('input[data-l]').forEach(function(inp){
      var k=inp.getAttribute('data-l');
      if(store[k]){inp.value=store[k];}
      inp.addEventListener('input',function(){
        if(inp.value){store[k]=inp.value;}else{delete store[k];}
        save();
      });
    });
  }
  var body=document.getElementById('logBody');
  var addRow=document.getElementById('addRow');
  var rowCount=body ? body.rows.length : 0;
  function appendLogRow(){
    var tr=document.createElement('tr');
    var fields={d:'Date',p:'Paper',t:'Component',m:'Mark out of 75',f:'Thing to fix'};
    Object.keys(fields).forEach(function(s){
      var td=document.createElement('td');
      var inp=document.createElement('input');
      inp.setAttribute('data-l','log'+rowCount+s);
      inp.setAttribute('aria-label','Attempt '+(rowCount+1)+': '+fields[s]);
      td.appendChild(inp);tr.appendChild(td);
    });
    body.appendChild(tr);rowCount++;bindLog(tr);
  }
  if(body){
    bindLog(body);
    var savedExtra=Object.keys(store).reduce(function(max,k){
      var match=/^log(\d+)[dptmf]$/.exec(k);
      return match ? Math.max(max,Number(match[1])+1) : max;
    },rowCount);
    while(rowCount<Math.min(savedExtra,30)){appendLogRow();}
  }
  if(addRow){addRow.addEventListener('click',function(){if(body&&rowCount<30){appendLogRow();}});}

  // --- export ---
  var exportBtn=document.getElementById('exportBtn');
  if(exportBtn){
    exportBtn.addEventListener('click',function(){
      var lines=['CS 9618 Master Plan — progress export',new Date().toString(),''];
      var done=boxes.filter(function(b){return b.checked;}).length;
      lines.push('Overall: '+done+' / '+boxes.length+' items ticked');
      document.querySelectorAll('.topic').forEach(function(t){
        var h=t.querySelector('h3');
        var tb=t.querySelectorAll('input[data-k]');
        var d=Array.prototype.filter.call(tb,function(b){return b.checked;}).length;
        lines.push((h?h.textContent:t.id)+': '+d+' / '+tb.length);
      });
      lines.push('','Unfinished items:');
      boxes.forEach(function(b){
        if(!b.checked){lines.push(' - '+b.parentNode.textContent.trim());}
      });
      lines.push('','Past-paper log:');
      document.querySelectorAll('#logBody tr').forEach(function(tr){
        var vals=Array.prototype.map.call(tr.querySelectorAll('input'),function(i){return i.value.trim();});
        if(vals.some(function(v){return v;})){lines.push('  '+vals.join(' | '));}
      });
      var blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});
      var a=document.createElement('a');
      a.href=URL.createObjectURL(blob);a.download='cs9618-progress.txt';
      document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},200);
    });
  }

  // --- print ---
  var printBtn=document.getElementById('printBtn');
  if(printBtn){printBtn.addEventListener('click',function(){window.print();});}

  // --- reset ---
  var resetBtn=document.getElementById('resetBtn');
  if(resetBtn){
    resetBtn.addEventListener('click',function(){
      if(!window.confirm('Clear every tick on this page? Your paper log will be kept.')){return;}
      boxes.forEach(function(b){b.checked=false;delete store[b.getAttribute('data-k')];});
      save();render();
    });
  }
})();
