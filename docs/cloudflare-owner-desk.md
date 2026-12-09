# A private `study-desk` address on Cloudflare

Use a **Worker with Cloudflare Access**, not the legacy Worker or the Pages preview-only privacy toggle. The free hobby URL will look like `https://study-desk.<your-workers-subdomain>.workers.dev`. The account subdomain is shown under **Workers & Pages**. Cloudflare determines availability; if `study-desk` is already a Worker in your account, choose a different name before deploying rather than overwriting it.

The Worker in [`wrangler.owner.jsonc`](../wrangler.owner.jsonc) runs the audited Desk build. Cloudflare presents the login; the Worker also checks the signed application token and exact owner email **before returning a page or an asset**. With no configuration or an invalid token it returns 403, never the site. There is no sign-up page or shared password. Quiz definitions, answers, calendar events, and drafts stay in the browser you import or create them in. This setup does **not** replace the Node installation's separate student sync or server-side PDF library.

## If you want to sit the mock first

Download the teacher-quiz JSON from your **restricted Google Drive** using the same Google account that owns it. In the Desk, open **Timed Practice → Teacher quizzes → Import classroom sets → Import backup**. Select that JSON (not a PDF). Choose **Open mock** or **Resume mock**, then start when you're ready for the timer. The import is local to that browser and address, so repeat it on a new device or export a backup with your progress to carry it over. Keep the file off shared drives and out of this public repository. On iPhone, save the download in Files first.

## Set up the owner-only Worker

1. In your Cloudflare account, enable [Cloudflare Zero Trust](https://developers.cloudflare.com/cloudflare-one/setup/) on the Free plan and note its team domain (`https://<team-name>.cloudflareaccess.com`). This is distinct from your `workers.dev` subdomain. Enable an identity provider you control or use Cloudflare's email **One-time PIN**. Protect that login or mailbox with MFA. Do not put your email, login codes, or tokens in this repo or in chat.
2. **Use a new Worker for this setup.** A Git connection only grants build access. The default `wrangler.jsonc` is for the guest edition, not the owner-only Worker. Do not deploy `build/worker-site` or the repository root to any public hostname. If Cloudflare already runs another Worker/Pages project from this repository, check its production URL, preview URLs, routes and build settings separately. This setup will not change them. Change or disable that project's deployment if it serves classroom materials without access control.
3. From a clean checkout with Node.js 22.13 or newer, run these commands. Wrangler opens Cloudflare's own login page if needed. Make sure it's your account; check the Worker name in the dashboard before approving the deploy. This first deployment contains only the guest-safe assets and is **blocked** until configured.

   ```sh
   npm ci
   npm run test:pages
   npm ci --prefix worker/owner
   npm test --prefix worker/owner
   npx wrangler@4.172.1 deploy --config wrangler.owner.jsonc
   ```

   For later Git-connected releases of **this** Worker, the build must run `npm ci && npm run test:pages && npm ci --prefix worker/owner && npm test --prefix worker/owner`. Set the deploy command to `npx wrangler@4.172.1 deploy --config wrangler.owner.jsonc`. Keep automatic branch previews off. For personal use the manual deploy above is enough.
4. In **Workers & Pages → study-desk → Access**, protect **All traffic**, not just previews. In **Zero Trust → Access controls → Applications**, edit the policy for that Worker to have only **Allow → Include → Emails → your exact email address**. Remove any temporary policy that allows an entire domain, account, or everyone. Do not add a bypass or service token. Check that the intended login method is enabled. If a separate hostname-level policy already exists, check that it does not supersede the owner-only policy.
5. From the same Access application, copy the **Application Audience (AUD) Tag** (under **Additional settings**). Under the Worker's **Settings → Variables and Secrets**, set these values *in the dashboard* and deploy the settings. Store the owner email as an encrypted secret.

   | Name | Value |
   | --- | --- |
   | `CF_ACCESS_TEAM_DOMAIN` | Exact Zero Trust team URL `https://<team-name>.cloudflareaccess.com`, no trailing slash |
   | `CF_ACCESS_AUD` | The 64-character AUD tag from this Access application |
   | `STUDY_DESK_OWNER_EMAIL` | The exact email allowed by the Access policy |

6. Verify with a new private browser window: opening `/`, `/exams.html`, or `/content/data.js` must show the Access sign-in or be denied, never return the Desk or its data. Confirm a different account cannot enter, then sign in with your own email and verify both the site and assets load. Copy the actual HTTPS URL from **Domains & Routes**. Only after these checks, import your JSON there using **Teacher quizzes**. The Worker ships without that file.

For sign-out, open `/cdn-cgi/access/logout` on your Desk's host. Signing out does not erase browser-local work. Use a personal browser profile; export a private backup before clearing site data. If you're moving from GitHub Pages or the Node host, **Progress → Backup / restore** transfers supported attempts, drafts and sets, but not accounts or login sessions.

A protected Worker doesn't make GitHub private. Some legacy teacher chapter files are already tracked in this public repository. Restricting the Drive file and the new Worker won't remove prior public copies or Git history. Don't put new classroom material in Git.

**Cloudflare documentation:** [Workers subdomains](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) · [Protect a Worker with Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) · [Why to verify Access tokens](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)
