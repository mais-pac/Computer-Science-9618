import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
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

test('owner-only Access gates document and asset requests, with no public fallback',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(String(url),issuer+'/cdn-cgi/access/certs','untrusted tokens must not pick the key server');
    return Response.json({keys:[key]});
  });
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

test('the owner Worker uses only audited Pages assets and checks every path first',async()=>{
  const text=await readFile(new URL('../../wrangler.owner.jsonc',import.meta.url),'utf8');
  const config=JSON.parse(text.replace(/^\s*\/\/.*$/mg,''));
  assert.equal(config.name,'study-desk');
  assert.equal(config.preview_urls,false);
  assert.equal(config.main,'worker/owner/index.mjs');
  assert.deepEqual(config.assets,{directory:'./build/pages-desk',binding:'ASSETS',run_worker_first:true});
  assert(!config.routes&&!config.route&&!config.vars&&!config.env);
});


test('the default Git-linked Worker also excludes the local full Desk',async()=>{
  const config=JSON.parse(await readFile(new URL('../../wrangler.jsonc',import.meta.url),'utf8'));
  assert.equal(config.assets.directory,'./build/pages-desk');
  assert.equal(config.build.command,'npm run build:pages');
  assert.equal(config.preview_urls,false);
});
