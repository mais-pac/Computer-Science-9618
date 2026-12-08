/* Appended to a pinned runtime in an opaque-origin worker. No server calls. */
const maxSource = 22000;
function queryResults(db, sql) {
  const sets = [];
  let statements = 0, cells = 0;
  for (const stmt of db.iterateStatements(sql)) {
    if (++statements > 40) throw Error('Use at most 40 SQL statements per run.');
    const columns = stmt.getColumnNames();
    if (columns.length > 40) throw Error('Select at most 40 columns.');
    const rows = [];
    while(stmt.step()) {
      if (rows.length >= 160 || (cells += columns.length) > 4000) throw Error('Result limit reached. Add a WHERE filter or LIMIT.');
      rows.push(stmt.get().map(v=> typeof v === 'string' ? v.slice(0,300) : v instanceof Uint8Array ? `[${v.length} bytes]` : v));
    }
    if (columns.length) sets.push({columns,rows});
  }
  return sets;
}
async function sqlRun(data, url) {
  const SQL=await initSqlJs({locateFile:()=>url});
  const db=new SQL.Database();
  try {
    db.run('PRAGMA foreign_keys = ON; PRAGMA max_page_count = 1024;');
    queryResults(db,data.setup);
    const sets=queryResults(db,data.code);
    const schema=db.exec("SELECT name, sql FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name LIMIT 30")[0]?.values || [];
    return {sets,schema:schema.map(([name,sql])=>[name,sql?.slice(0,4000)]),text:sets.length?'':'Statements ran. Add SELECT to inspect rows.'};
  } finally {db.close();}
}
async function pythonRun(data, url) {
  let captured=0;
  const output=[], errors=[];
  const capture=arr=>bytes=>{for(const b of bytes){if(captured++ >= 10000) throw Error('Output limit reached (10 KB)'); arr.push(b);}};
  const python=await loadMicroPython({url,heapsize:2*1024*1024,linebuffer:false,
    stdout:capture(output),stderr:capture(errors)});
  // A pre-entered input tape: the upstream browser stdin waits for an interactive prompt.
  const inputJSON=JSON.stringify(JSON.stringify(data.signal.replace(/\r\n?/g,'\n').split('\n')));
  python.runPython(`import json as _studio_json
_studio_input = iter(_studio_json.loads(${inputJSON}))
def input(prompt=''):
    if prompt:
        print(prompt, end='')
    try:
        return next(_studio_input)
    except StopIteration:
        raise EOFError('No more input lines. Add values in the input box.')`);
  python.runPython(data.code);
  const decode = arr => new TextDecoder().decode(new Uint8Array(arr));
  return {text:decode(output),warning:decode(errors)};
}
self.onmessage=async event=>{
  const data=event.data;
  let url;
  try {
    if(typeof data.code!=='string'||data.code.length>maxSource||data.signal.length>10000||data.setup.length>maxSource) throw Error('Source or input exceeds the lab limit.');
    url=URL.createObjectURL(new Blob([data.wasm],{type:'application/wasm'}));
    const result=await (data.runtime==='python'?pythonRun:sqlRun)(data,url);
    self.postMessage({result});
  } catch(error) { self.postMessage({error:String(error?.message||error).slice(0,1400)}); }
  finally {if(url) URL.revokeObjectURL(url);}
};
