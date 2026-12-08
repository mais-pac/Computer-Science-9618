/* Browser runtime boundary: a sandboxed, opaque-origin frame creates disposable workers.
   Worker source and WASM bytes come from the parent; execution has no network or real disk. */
(function(root){
  'use strict';
  const runtimePaths={sql:['sql-wasm.js','sql-wasm.wasm'],python:['micropython.js','micropython.wasm']};
  const bundles=new Map();
  const assetRoot=new URL('../../runtime/', document.currentScript.src);
  async function load(url, binary) {
    const res=await fetch(url,{credentials:'same-origin',cache:'default'});
    if(!res.ok) throw Error('The local runtime is missing. Rebuild the site.');
    return binary?res.arrayBuffer():res.text();
  }
  function bundle(runtime) {
    if(!bundles.has(runtime)) {
      const [js,wasm]=runtimePaths[runtime];
      const ready=Promise.all([load(new URL(js,assetRoot)),load(new URL(wasm,assetRoot),true),load(new URL('../js/studio/worker.js',assetRoot))])
        .then(([runtimeCode,bytes,driver])=>({driver:runtimeCode+'\n'+driver,bytes}));
      bundles.set(runtime,ready);
      ready.catch(()=>bundles.delete(runtime));
    }
    return bundles.get(runtime);
  }
  function frameHost() {
    'use strict';
    window.addEventListener('message', e=>{
      if(e.source!==window.parent||e.data!=='studio:init'||!e.ports[0]) return;
      const port=e.ports[0];
      let current;
      const stop=()=>{
        if(!current)return;
        current.worker.terminate();
        URL.revokeObjectURL(current.url);
        clearTimeout(current.deadline);
        current=null;
      };
      port.onmessage=ev=>{
        stop();
        const {id,source,...options}=ev.data;
        if(!source)return;
        let url;
        try{
          url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
          const worker=new Worker(url);
          current={worker,url};
          const finish=data=>{stop();port.postMessage({id,...data});};
          current.deadline=setTimeout(()=>finish({error:'Time limit reached. Check for a loop or narrow your query.'}),4500);
          worker.onmessage=m=>finish(m.data);
          worker.onerror=m=>{m.preventDefault();finish({error:m.message||'The runtime stopped unexpectedly.'});};
          worker.postMessage(options,[options.wasm]);
        }catch(error){if(url) URL.revokeObjectURL(url);port.postMessage({id,error:String(error.message||error)});}
      };
      port.postMessage({ready:true});
    },{once:true});
  }
  class Runner {
    constructor() {
      const frame=this.frame=document.createElement('iframe');
      frame.hidden=true; frame.title='Isolated coding runtime'; frame.setAttribute('sandbox','allow-scripts');
      frame.srcdoc=`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; connect-src blob:; worker-src blob:; object-src 'none'; base-uri 'none'; form-action 'none'"><script>(${frameHost.toString()})()<\/script>`;
      this.channel=new MessageChannel();
      this.ready=new Promise(resolve=>{
        this.channel.port1.onmessage=({data})=>{
          if (data.ready) {resolve();return;}
          if (!this.pending||data.id!==this.pending.id) return;
          const done=this.pending; this.pending=null;
          clearTimeout(done.timeout);
          if(data.error) done.reject(Error(data.error)); else done.resolve(data.result);
        };
      });
      frame.addEventListener('load',()=>frame.contentWindow.postMessage('studio:init','*',[this.channel.port2]),{once:true});
      document.body.append(frame);
      this.job=0;
    }
    async run(runtime, code, setup, signal) {
      if(!runtimePaths[runtime]) throw Error('Unknown runtime.');
      this.stop(); const id=++this.job;
      // Fetch once, lazily. Each execution gets a fresh worker, not a reused Python or SQL state.
      let timeout;
      try{
        const [{driver,bytes}]=await Promise.race([Promise.all([bundle(runtime),this.ready]),new Promise((_,reject)=>{
          timeout=setTimeout(()=>reject(Error('The local runtime did not load. Try again.')),8000);
        })]);
        if(id!==this.job) throw Error('Run stopped.');
        const wasm=bytes.slice(0);
        return await new Promise((resolve,reject)=>{
          this.pending={id,resolve,reject,timeout:setTimeout(()=>this.stop('The runtime stopped responding.'),6500)};
          this.channel.port1.postMessage({id,source:driver,runtime,code,setup,signal,wasm},[wasm]);
        });
      }finally{clearTimeout(timeout);}
    }
    stop(message='Run stopped.') {
      this.job++;
      if(!this.pending)return;
      const pending=this.pending; this.pending=null;
      clearTimeout(pending.timeout); pending.reject(Error(message));
      this.channel.port1.postMessage({id:this.job});
    }
  }
  root.StudioSandbox=Runner;
})(window);
