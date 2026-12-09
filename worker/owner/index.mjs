import { createRemoteJWKSet, jwtVerify } from 'jose';

// Cloudflare Access presents the login. Independently verify the application's
// signed identity on every request before touching the static asset binding.
const issuerPattern = /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.cloudflareaccess\.com$/;
const audiencePattern = /^[0-9a-f]{64}$/i;
const emailPattern = /^[^@\s,]+@[^@\s,]+\.[^@\s,]+$/;
const noCache = 'private, no-store';
let cachedIssuer, keys;

function deny(status=403) {
  return new Response(status===405?'Method not allowed.':'Private Study Desk: owner sign-in required.',{
    status, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':noCache,'X-Robots-Tag':'noindex, nofollow',
      ...(status===405&&{Allow:'GET, HEAD'})}
  });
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
    const asset=await env.ASSETS.fetch(request);
    const response=new Response(asset.body,asset);
    response.headers.set('Cache-Control',noCache);
    response.headers.set('X-Robots-Tag','noindex, nofollow');
    return response;
  }
};
