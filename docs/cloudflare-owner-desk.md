# Publish your owner-only Study Desk on Cloudflare

Use **Cloudflare Workers + Zero Trust Access**, not Cloudflare Pages preview protection. GitHub supplies the code; Access controls who can visit. There is no public sign-up. You sign in with your own email and an email code or an identity provider you manage. The Worker independently verifies the signed Access token and exact email before returning any page, script, or quiz. It denies access when settings are missing.

## Fast path: use your Git-connected Worker

1. Open [Cloudflare → Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) and select the Git-linked **`computer-science-9618`** Worker. The GitHub rename to `mais-pac/study-desk` does not rename the Worker. In **Settings → Build**, check the repo is `mais-pac/study-desk`, production branch is `main`, and use these settings. Turn off non-production branch builds. This deploys the audited Study Desk, not the full Node site.

   | Setting | Value |
   | --- | --- |
   | Root directory | `/` (repository root) |
   | Build command | `npm ci --include=dev --no-audit --no-fund` |
   | Deploy command | `npx --yes wrangler@4.172.1 deploy` |
   | Build variable `NODE_VERSION` (if a version override is needed) | `22.22.3` |

   Retry the latest **main** build after saving. The deploy command builds the reviewed static artifact and bundles the login check. Don't deploy `build/worker-site` or the repository root as static files. If your connected project is **Pages** (`*.pages.dev`), create a **Worker** instead; Pages preview protection does not cover its production URL.
2. Enable [Zero Trust](https://developers.cloudflare.com/cloudflare-one/setup/) if you haven't already. On the Worker, choose **Access → Protect this Worker behind Access → All traffic → Apply Access**. In **Zero Trust → Access controls → Applications**, edit that Worker’s policy to **Allow → Include → Emails → your exact email only**. Turn on **One-time PIN** or your identity provider. Remove any broader Allow, Bypass or service-token rule and review hostname/path overrides. Use MFA on your mailbox or identity provider. Do not put your credentials or sign-in codes in chat or Git.
3. Copy the Access application's **Application Audience (AUD) Tag** from its **Additional settings**. In the same Worker's **Settings → Variables and Secrets**, add these three runtime values, then deploy the settings:

   | Name | Value |
   | --- | --- |
   | `CF_ACCESS_TEAM_DOMAIN` | Your exact `https://<team>.cloudflareaccess.com` URL, without a trailing slash (not the `workers.dev` address) |
   | `CF_ACCESS_AUD` | The 64-character AUD tag from this Worker’s Access application |
   | `STUDY_DESK_OWNER_EMAIL` | The same exact email as the policy; store as an encrypted secret |

4. Copy the real HTTPS address from **Settings → Domains & Routes**. In a fresh private window, open `/`, `/exams.html`, and `/content/data.js`. Each must show the Access login or deny access, not return site files. Verify an unapproved email is refused and that your email opens the Desk. If you have other routes or an older Pages project, check or disable those separately. Do not add classroom data to a deployment that hasn't passed this check.

## Open Teacher quizzes

**Use it now:** Download the definitions-only JSON from your owner-restricted Drive. While signed in to your verified Cloudflare URL, choose **Timed Practice → Teacher quizzes → Import classroom sets → Import backup → Open mock → Start exam**. This is a local import in that browser; it does not publish the JSON or upload your work. On iPhone, save the file to Files first. If you don't have the Worker live yet, the same import works on [the public edition](https://mais-pac.github.io/study-desk/exams.html#teacher-quizzes) without uploading the file, but the public site itself does not require a login.

**Have the six sets appear automatically on every signed-in device:** In [Cloudflare → Workers KV](https://dash.cloudflare.com/?to=/:account/workers/kv/namespaces), create a dedicated namespace named `study-desk-classroom`. Open **KV Pairs → Add entry**. Use `teacher-quizzes` as the key and the **raw contents of the definitions-only JSON** as the value. Do not use a full student-progress backup. In the Worker's **Bindings → Add binding → KV namespace**, bind it as `TEACHER_QUIZZES`, select `study-desk-classroom`, and deploy. Reload Timed Practice. The mock and five chapter quizzes should appear under **Teacher quizzes** without any browser import. The Worker only reads this key after owner authentication; it doesn't accept uploads. Check that a signed-out `/content/data.js` still returns no data. If a future Wrangler deploy removes the dashboard binding, reattach it to the same namespace; the value doesn't need to be uploaded again. Don't bind it to an unguarded Worker or share access to the namespace.

**Your work:** Written answers, drafts, attempts and calendar events stay in the browser. The optional hosted JSON contains definitions only. Progress → Backup / restore moves supported browser records; it excludes hosted definitions, and it does not move login sessions. To learn offline or to move a hosted assessment to another installation, keep the original restricted definitions file. Sign out via `/cdn-cgi/access/logout` on your Worker address. Sign-out is not a device wipe: don't import or sit the mock in a shared browser profile.

## Optional: use the Worker name `study-desk`

The existing `computer-science-9618` Worker is the quickest path. The optional `wrangler.owner.jsonc` targets `study-desk.<your-account-subdomain>.workers.dev` if that name is available in your account. Create a new **Worker** with that matching name and the build settings above, changing the deploy command to `npx --yes wrangler@4.172.1 deploy --config wrangler.owner.jsonc`. Alternatively, run that command from a clean checkout after `npm ci` in your own Cloudflare-authorized terminal. Apply the Access policy and runtime settings to the new Worker too. A repo rename, custom domain, or different Worker name is not an Access rule.

## What this does not make private

- [GitHub Pages](https://mais-pac.github.io/study-desk/) and a public Git repository are separate from Cloudflare. To remove public access to the existing copy, first verify Cloudflare, then **unpublish GitHub Pages** and change the repository visibility to **private** if you want to restrict the source too. Review any alternate Cloudflare Pages or Worker URLs. Some legacy chapter files were tracked while the repo was public, so no setting can recall previous downloads, caches, or copies. Keep new classroom files out of Git.
- The old [private Node install](private-host-quickstart.md) is a separate self-hosted application, not a URL that already exists. Its student accounts, SQLite and sync are not part of the Worker. For one owner, you don't need student sign-up, a database of passwords, or a second paid host.

[Cloudflare Access for Workers](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) · [Workers Builds settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [Workers KV guide](https://developers.cloudflare.com/kv/get-started/)
