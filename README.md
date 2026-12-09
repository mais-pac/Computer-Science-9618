# CS9618 Study Desk

An independent revision workspace for **Cambridge International AS & A Level Computer Science (9618)**. Plan your study, practise under timed conditions, and review how to approach past-paper questions.

**[Open the public Study Desk](https://mais-pac.github.io/Computer-Science-9618/index.html)** · [Move your progress](#move-your-timed-practice-and-progress) · [Run locally](#run-locally) · [Hosting and privacy](#hosting-and-privacy)

## Study tools

| Tool | What it does |
| --- | --- |
| [Master Plan](https://mais-pac.github.io/Computer-Science-9618/master-plan.html), [AS Roadmap](https://mais-pac.github.io/Computer-Science-9618/study-plan.html), and [Calendar](https://mais-pac.github.io/Computer-Science-9618/calendar-plan.html) | Use the milestones and topic checklists, then schedule your own sessions in a blank Monday-first monthly calendar. |
| [Topic Analysis](https://mais-pac.github.io/Computer-Science-9618/analysis.html) | Explore historical topic patterns, mark distributions, and grade thresholds. These are not predictions. |
| [Past Papers](https://mais-pac.github.io/Computer-Science-9618/past-papers.html), [Worked Solutions](https://mais-pac.github.io/Computer-Science-9618/worked-solutions.html), and [Question Bank](https://mais-pac.github.io/Computer-Science-9618/questions.html) | Open exact question-paper and mark-scheme PDFs under **Paper resources**, review independent walkthroughs, or select questions by topic. |
| [Coding Studio](https://mais-pac.github.io/Computer-Science-9618/coding-studio.html) and [Logic Gate Lab](https://mais-pac.github.io/Computer-Science-9618/logic-gates.html) | Practise SQL, assembly, Python, and pseudocode, or build and test a circuit. The [Pseudocode track](https://mais-pac.github.io/Computer-Science-9618/coding-studio.html?track=pseudocode#your-turn) has 100 original exercises with separate drafts, tests, hints and solutions. The [AS Pseudocode Library](https://mais-pac.github.io/Computer-Science-9618/coding-studio.html?track=pseudocode#library) explains the syntax with runnable examples. |
| [Timed Practice](https://mais-pac.github.io/Computer-Science-9618/exams.html) and [Progress](https://mais-pac.github.io/Computer-Science-9618/progress.html) | Open **Study Desk practice** or import the Teacher quizzes separately. Self-mark written answers and review attempt history. |

## Public and private editions

- **Public Study Desk:** A static, guest-only site with 85 built-in timed practice sets, including Studio sprints, chapter quizzes, mixed practice, and teacher-inspired practice mocks. It does not bundle the classroom assessments or provide student accounts. A private backup can add your own timed sets and progress to the browser you use.
- **Private Study Desk:** A separate, access-controlled Node.js installation with Teacher quizzes, the supplied Teacher Mock, and student sign-up and sign-in. Signed-in students can sync question-bank statuses and built-in attempt summaries on that installation. Written answers, drafts, and full reviews stay in the browser unless you export them.

- **Owner-only Cloudflare Desk:** A separate Worker using the public-safe build behind Cloudflare Access for one email address. Import the definitions from your private Drive after sign-in. [Set up a free `study-desk` Worker](docs/cloudflare-owner-desk.md). This option keeps work browser-local; it is not the Node student-sync service.

## Move your timed practice and progress

1. In the **same browser and 8080 Study Desk preview where you practised**, open **Progress → Backup / restore → Export backup with timed sets**. Reload that preview if you still see the old backup dialog. This creates a private JSON file with your local attempts, answers, drafts, and timed sets.
2. In [Timed Practice → Teacher quizzes](https://mais-pac.github.io/Computer-Science-9618/exams.html#teacher-quizzes), select **Import classroom sets → Import backup** and choose the file. If you’ve already imported quizzes, use **Copy timed sets and progress → Restore a backup** instead. The site reads the file locally, keeps existing records with the same IDs, and leaves the source unchanged.
3. **Teacher quizzes** lists the mock and all imported chapter quizzes together. Open, resume, or retake any set. Check **Progress → Attempt history** for imported results. A resumed draft keeps its original deadline.

A definitions-only Teacher quiz JSON can be imported directly with step 2; it does not contain your previous attempts or drafts. Keep any backup file private. This moves browser records; it does not migrate logins, server-only scores, or create cross-device sync on the public site.

## Mark schemes

The [Mark Scheme Reader](docs/mark-scheme-reader.md) keeps independent walkthroughs separate from official marking. On the public site, select the matching PDF once per paper to open supported **Mark Scheme Answer** sections inline. The file is checked against the exact edition and processed on the device, not uploaded. The private installation can use a separately configured library of authorised PDFs.

## Run locally

Use **Node.js 22.13 or later** (see [the pinned version](.node-version)). To build and preview the public edition, run these commands from the repository root. The last command uses Python 3 to serve only the generated public files.

```sh
npm ci
npm run build:pages
python3 -m http.server 8090 --bind 127.0.0.1 --directory build/pages-desk
```

Open [http://127.0.0.1:8090](http://127.0.0.1:8090). This serves the public guest edition, not the private application. Run `npm run test:pages` to validate the public build and `npm run test:mark-schemes` to check the PDF reader. `public-desk/` contains the reviewed site inputs; `scripts/` contains the builders and tests. Edit the inputs rather than the generated `build/` files.

## Hosting and privacy

| Goal | Recommended setup |
| --- | --- |
| Publish the public edition on GitHub | Follow the [GitHub Pages release guide](docs/github-pages.md). Publish only `build/pages-desk/`, not the repository root. |
| Give the public edition a free Cloudflare address | Use [Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/git-integration/) with `npm run build:pages` as the build command and `build/pages-desk` as the output directory. The selected project name determines its `*.pages.dev` address, subject to availability. |
| Use a free Cloudflare address with an owner-only login | Use the [Access-gated Worker](docs/cloudflare-owner-desk.md) at `study-desk.<account-subdomain>.workers.dev`. Restrict it to your exact email and verify guest access is denied before importing classroom material. |
| Use a domain you control | If you already own a domain, you can [attach a subdomain](https://developers.cloudflare.com/pages/configuration/custom-domains/) such as `study.example.com` without registering another domain. Registering a new domain normally has a renewal cost. |
| Open the full edition privately from another device | Use the separate Windows bundle with [Tailscale Serve](https://tailscale.com/docs/features/tailscale-serve), not Funnel. Enable Serve, launch `Start Study Desk.cmd` from the extracted bundle, and paste the assigned `*.ts.net` HTTPS address. Open that same address from a device connected to the tailnet. The Windows host must stay awake and running. No separate domain is needed. |

Repository visibility, automatic deployments, and visitor access are separate settings. If you use Cloudflare for the public edition, deploy only the reviewed static build from a reviewed branch. A Git connection does not make the website private or add student accounts. On GitHub Free, making the repository private unpublishes its GitHub Pages site; it does not secure a site deployed elsewhere. Cloudflare Pages preview protection does not protect the production `pages.dev` URL. An owner-only site also does not remove legacy files from public Git history.

## Attribution

CS9618 Study Desk is not affiliated with Cambridge International Education. Exam materials remain subject to their rights holders’ terms. Do not add official PDFs, private classroom resources, backups, or student data to a public build.
