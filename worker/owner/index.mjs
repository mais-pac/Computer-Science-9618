import { createRemoteJWKSet, jwtVerify } from 'jose';

// Cloudflare Access presents the login. Independently verify the application's
// signed identity on every request before touching the static asset binding.
const issuerPattern = /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.cloudflareaccess\.com$/;
const audiencePattern = /^[0-9a-f]{64}$/i;
const emailPattern = /^[^@\s,]+@[^@\s,]+\.[^@\s,]+$/;
const privateHeaders = {
  'Cache-Control':'private, no-store',
  'X-Robots-Tag':'noindex, nofollow',
  'Cross-Origin-Resource-Policy':'same-origin',
  'Content-Security-Policy':"frame-ancestors 'none'",
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer'
};
let cachedIssuer, keys;

function deny(status=403) {
  return new Response(status===405?'Method not allowed.':'Private Study Desk: owner sign-in required.',{
    status, headers:{...privateHeaders,'Content-Type':'text/plain; charset=utf-8',
      ...(status===405&&{Allow:'GET, HEAD'})}
  });
}

async function readTeacherSets(namespace) {
  try {
    const raw=await namespace.get('teacher-quizzes');
    if (typeof raw!=='string' || raw.length>1_000_000) return null;
    const backup=JSON.parse(raw);
    if (backup?.app!=='cs9618-topical-quiz' || ![1,2].includes(backup.version) ||
        Object.keys(backup).some(k=>!['app','version','timedSets'].includes(k)) ||
        !Array.isArray(backup.timedSets) || !backup.timedSets.length || backup.timedSets.length>64 ||
        !backup.timedSets.every(e=>e?.origin==='teacher' && typeof e.id==='string' && /^teacher-[a-z0-9-]{1,80}$/.test(e.id))) return null;
    return backup.timedSets;
  } catch {
    // A missing or invalid optional value must not break the rest of the Desk.
    return null;
  }
}

async function serveAssets(request, env) {
  const url=new URL(request.url);
  if (url.pathname!=='/content/data.js' || !env.TEACHER_QUIZZES) return env.ASSETS.fetch(request);
  // This variant can change independently of the static bundle. Ask for the
  // whole public asset without forwarding conditional headers, ranges or cookies.
  const asset=await env.ASSETS.fetch(new Request(url.origin+url.pathname,{method:request.method}));
  if (!asset.ok) return asset;
  const headers={'Content-Type':'application/javascript; charset=utf-8'};
  if (request.method==='HEAD') return new Response(null,{headers});
  const sets=await readTeacherSets(env.TEACHER_QUIZZES);
  const data=sets ? `\nwindow.CS?.installHostedTeacherSets?.(JSON.parse(${JSON.stringify(JSON.stringify(sets)).replace(/</g,'\\u003c')}));\n` : '';
  return new Response((await asset.text())+data,{headers});
}

export default {
  async fetch(request, env) {
    const issuer=env.CF_ACCESS_TEAM_DOMAIN;
    const audience=env.CF_ACCESS_AUD;
    const email=env.STUDY_DESK_OWNER_EMAIL;
    if (!env.ASSETS || typeof issuer!=='string' || !issuerPattern.test(issuer) ||
        typeof audience!=='string' || !audiencePattern.test(audience) ||
        typeof email!=='string' || !emailPattern.test(email)) return deny();

    const token=request.headers.get('Cf-Access-Jwt-Assertion');
    if (!token || token.length>15000) return deny();
    try {
      if (cachedIssuer!==issuer) {
        keys=createRemoteJWKSet(new URL('/cdn-cgi/access/certs',issuer),{timeoutDuration:3500});
        cachedIssuer=issuer;
      }
      const { payload }=await jwtVerify(token,keys,{
        issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','nbf','sub','email','type']
      });
      if (payload.type!=='app' || typeof payload.sub!=='string' || !payload.sub ||
          typeof payload.email!=='string' || payload.email.toLowerCase()!==email.toLowerCase()) return deny();
    } catch {
      return deny();
    }

    if (request.method!=='GET' && request.method!=='HEAD') return deny(405);
    const asset=await serveAssets(request,env);
    const response=new Response(asset.body,asset);
    for (const [name,value] of Object.entries(privateHeaders)) response.headers.set(name,value);
    return response;
  }
};
