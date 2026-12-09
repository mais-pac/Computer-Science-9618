import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';
import worker from './index.mjs';

const issuer='https://study-desk-test.cloudflareaccess.com';
const audience='a'.repeat(64);
const email='owner@example.test';
const { privateKey, publicKey }=await generateKeyPair('RS256');
const kid='fixture-key';
const key={...(await exportJWK(publicKey)),kid,alg:'RS256',use:'sig'};
const now=Math.floor(Date.now()/1000);
const jwt=(overrides={},signingKey=privateKey)=>new SignJWT({
  iss:issuer,aud:[audience],email,exp:now+3600,iat:now,nbf:now-5,type:'app',sub:'owner-fixture',...overrides
}).setProtectedHeader({alg:'RS256',kid}).sign(signingKey);
const req=(path,token,method='GET',headers={})=>new Request('https://study-desk.example.workers.dev'+path,{
  method, headers:{...(token&&{'Cf-Access-Jwt-Assertion':token}),...headers}
});

function mockKeys(t) {
  t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(String(url),issuer+'/cdn-cgi/access/certs','untrusted tokens must not pick the key server');
    return Response.json({keys:[key]});
  });
}

test('owner-only Access gates document and asset requests, with no public fallback',async t=>{
  mockKeys(t);
  const visits=[];
  const env={CF_ACCESS_TEAM_DOMAIN:issuer,CF_ACCESS_AUD:audience,STUDY_DESK_OWNER_EMAIL:email,
    ASSETS:{fetch(request){visits.push(request);return new Response(request.method==='HEAD'?null:'authorized asset',{headers:{'Content-Type':'text/html','Cache-Control':'public, max-age=300'}});}}};
  for (const path of ['/','/exams.html','/content/data.js','/assets/js/store.js','/mark-schemes/']) {
    for (const method of ['GET','HEAD']) {
      const res=await worker.fetch(req(path,null,method),env);
      assert.equal(res.status,403,path);
      assert.equal(res.headers.get('Cache-Control'),'private, no-store');
    }
  }
  const valid=await jwt();
  for (const opts of [
    {CF_ACCESS_TEAM_DOMAIN:undefined},{CF_ACCESS_TEAM_DOMAIN:'https://bad.example'},
    {CF_ACCESS_AUD:undefined},{STUDY_DESK_OWNER_EMAIL:undefined},{STUDY_DESK_OWNER_EMAIL:'one@example.test,two@example.test'},
    {ASSETS:undefined}
  ]) assert.equal((await worker.fetch(req('/',valid),{...env,...opts})).status,403);
  const {privateKey:otherKey}=await generateKeyPair('RS256');
  for (const token of ['not-a-jwt',await jwt({email:'other@example.test'}),await jwt({iss:'https://bad.example'}),
    await jwt({aud:['b'.repeat(64)]}),await jwt({exp:now-30}),await jwt({exp:undefined}),await jwt({nbf:now+3600}),
    await jwt({email:undefined}),await jwt({sub:''}),await jwt({type:'org'}),await jwt({},otherKey)]) {
    assert.equal((await worker.fetch(req('/content/data.js',token),env)).status,403);
  }
  assert.equal((await worker.fetch(req('/',null,'GET',{'Cf-Access-Authenticated-User-Email':email,Cookie:'CF_Authorization='+valid}),env)).status,403);
  assert.equal((await worker.fetch(req('/exams.html',valid,'POST'),env)).status,405);
  assert.equal(visits.length,0);
  const ok=await worker.fetch(req('/exams.html',valid),env);
  assert.equal(await ok.text(),'authorized asset');
  assert.equal(ok.headers.get('Cache-Control'),'private, no-store');
  assert.equal(ok.headers.get('X-Robots-Tag'),'noindex, nofollow');
  assert.equal(visits.length,1);
  // A successful owner's request does not make the next guest request public.
  assert.equal((await worker.fetch(req('/exams.html'),env)).status,403);
  assert.equal(visits.length,1);
});

test('only an authorized owner can load the hosted definitions from one dedicated key',async t=>{
  mockKeys(t);
  const valid=await jwt(), rejected=await jwt({email:'other@example.test'});
  const sets=[{id:'teacher-fixture',origin:'teacher',title:'A literal </script> and "quotes"'}];
  const good=JSON.stringify({app:'cs9618-topical-quiz',version:2,timedSets:sets});
  const code='window.CS_EMBEDDED = {"exams":{}};';
  let value=good, reads=0;
  const requests=[];
  const env={CF_ACCESS_TEAM_DOMAIN:issuer,CF_ACCESS_AUD:audience,STUDY_DESK_OWNER_EMAIL:email,
    ASSETS:{fetch(request){requests.push(request);return new Response(request.method==='HEAD'?null:code,{
      headers:{'Content-Type':'application/javascript','ETag':'"published-tag"'}});}},
    TEACHER_QUIZZES:{async get(id){reads+=1;assert.equal(id,'teacher-quizzes');return value;}}};
  const url='/content/data.js?v=abc';
  assert.equal((await worker.fetch(req(url),env)).status,403);
  assert.equal((await worker.fetch(req(url,rejected),env)).status,403);
  assert.equal((await worker.fetch(req(url,valid,'POST'),env)).status,405);
  assert.equal(reads,0);
  assert.equal(requests.length,0);

  const head=await worker.fetch(req(url,valid,'HEAD'),env);
  assert.equal(head.status,200);
  assert.equal(await head.text(),'');
  assert.equal(reads,0);
  const res=await worker.fetch(req(url,valid,'GET',{'If-None-Match':'"published-tag"',Range:'bytes=0-5'}),env);
  assert.equal(res.status,200);
  assert.equal(res.headers.get('Cache-Control'),'private, no-store');
  assert.equal(res.headers.get('Cross-Origin-Resource-Policy'),'same-origin');
  assert.equal(res.headers.get('ETag'),null);
  assert.equal(requests.at(-1).headers.has('If-None-Match'),false);
  assert.equal(requests.at(-1).headers.has('Range'),false);
  let installed;
  const script=await res.text();
  assert(!script.includes('</script>'));
  runInNewContext(script,{window:{CS:{installHostedTeacherSets:data=>{installed=JSON.parse(JSON.stringify(data));}}}});
  assert.deepEqual(installed,sets);
  assert.equal(reads,1);
  assert.equal((await worker.fetch(req(url),env)).status,403);
  assert.equal(reads,1);

  for (const invalid of [null,'not JSON',JSON.stringify({app:'cs9618-topical-quiz',version:2,timedSets:sets,results:[]}),
    good.replace('"origin":"teacher"','"origin":"ai"')]) {
    value=invalid;
    assert.equal(await (await worker.fetch(req(url,valid),env)).text(),code);
  }
  assert.equal(await (await worker.fetch(req(url,valid),{...env,TEACHER_QUIZZES:undefined})).text(),code);
  const prior=reads;
  assert.equal(await (await worker.fetch(req('/exams.html',valid),env)).text(),code);
  assert.equal(reads,prior);
});

for (const [file,name] of [['wrangler.jsonc','computer-science-9618'],['wrangler.owner.jsonc','study-desk']]) {
  test(`${name} makes the gate the entry point for all assets`,async()=>{
    const text=await readFile(new URL(`../../${file}`,import.meta.url),'utf8');
    const config=JSON.parse(text.replace(/^\s*\/\/.*$/mg,''));
    assert.equal(config.name,name);
    assert.equal(config.preview_urls,false);
    assert.equal(config.main,'worker/owner/index.mjs');
    assert.equal(config.build.command,'npm ci --prefix worker/owner --no-audit --no-fund && npm run build:pages');
    assert.deepEqual(config.assets,{directory:'./build/pages-desk',binding:'ASSETS',run_worker_first:true});
    assert(!config.routes&&!config.route&&!config.vars&&!config.env&&!config.kv_namespaces);
  });
}
