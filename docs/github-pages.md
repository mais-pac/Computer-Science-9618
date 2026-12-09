# GitHub Pages: public Study Desk

The Pages release is a guest-only static Study Desk. `index.html` and the shared navigation link to the **Master Plan** (`master-plan.html`) and the interactive **Analysis** dashboard (`analysis.html`). The public Master Plan keeps the 11 sections, 20 study diagrams, 129-item checklist, timeline and paper log. Analysis uses a historical sample of 127 papers and 961 tagged questions, with four component views, charts, filters, decisions and historical thresholds. The AS roadmap (`study-plan.html`), personal monthly calendar (`calendar-plan.html`) and archive inventory (`paper-coverage.html`) are separate tools. The archive has 130 paper references and 72 editions with independent worked solutions. The optional official marking view reads the visitor’s own matching PDF locally.

The two reviewed public copies live in `public-desk/pages/`; the originals remain in the local review. The public Plan links to public tools instead of private resources and uses the official syllabus timings. Analysis ships aggregate topic and threshold values, not a source question bank, classroom records or official PDFs. The sample and example thresholds are not predictions or a claim that all 130 editions are represented. Classroom materials, source puzzle/answer images and texts, private resource links, and student-account services are excluded. Plan ticks and log entries stay local to the browser and do not sync with the local preview, another device, the separate AS roadmap, or the Study Desk backup.

## Build and review

```sh
npm ci
npm run test:pages
```

The workflow publishes **only** `build/pages-desk/`. `public-desk/` holds reviewed source for the Pages-specific study tools. The builder reuses the paper catalogue, pinned browser runtimes and verified PDF locators. The separately reviewed `public-desk/data/walkthroughs.json` is the only walkthrough input. See [what goes into the public walkthroughs](pages-walkthroughs.md).

Timed Practice includes 85 original sets: two Studio sprints and 83 reviewed quizzes and mocks under **Study Desk practice**. `public-desk/data/practice-catalogue.json` enumerates the exact approved files and their SHA-256 fingerprints. The builder does not read the private exam index, generated content bundle or classroom tests. Review changed quiz content before updating fingerprints; do not allowlist by source label or filename pattern alone.

On the public site, **Timed Practice → Teacher quizzes → Import classroom sets** can restore a transfer file exported from the full Desk. The supplied mock and all included teacher chapter sets appear together in this section. Original or reconstructed practice stays separate under **Study Desk practice**. Public labels change without changing exam IDs or backup provenance. The classroom sets and completed work are not in the deploy artifact or uploaded. See [transfer instructions](../README.md#move-your-timed-practice-and-progress).

### Archive and Coding Studio updates

**Paper resources** on each edition page leads to the exact Best Exam Help question-paper and mark-scheme PDFs. The links use the component and sitting, not a generic search. The eleven mirror sitting indexes match the 130 editions in this archive (Oct/Nov 2021 has no 33 or 43). The build does not fetch or package the PDFs. Cambridge and the School Support Hub remain as alternatives; the verified inline reader still uses a PDF the visitor chooses. Check the external sitting index and exact PDF paths when adding an edition.

The seven existing pseudocode lessons keep their worked examples and intro exercises. The exercise bank sources live in `public-desk/data/studio/pseudocode-practice/`. Each stable `pc-…` ID has an original question, hint, starter, solution and at least three input/output fixtures. The Pages test runs each solution in the shipped interpreter (including virtual files). Exercise drafts and passed checks use their own IDs in the existing Studio backup; the lesson totals are unchanged. The full lab can open a tracing copy, which does not write back to the Studio draft.

The Studio **Library** shows original, runnable examples of AS Paper 2 syntax and patterns, based on the 2027–2029 Cambridge syllabus and guide. Library examples open in the full lab with their example inputs and virtual files, separate from any exercise draft.

The calendar opens on the current month, Monday through Sunday, without preset study blocks or exam dates. Personal events stay in this browser and are included in backups; older plan checkmarks remain in stored backups but are no longer shown as a schedule.

Don’t select a branch or the repository root as a Pages source. Review any new inputs and the Git diff as well as the staged artifact before publishing.

## First deployment and updates

1. A repository admin opens [Settings → Pages](https://github.com/mais-pac/study-desk/settings/pages) and selects **GitHub Actions** as the source. If Pages currently deploys directly from a branch, switch it to GitHub Actions before pushing the release. The workflow does not change any custom domain or DNS settings.
2. Open [Actions → Deploy static site](https://github.com/mais-pac/study-desk/actions/workflows/pages.yml), select **Run workflow** on `main`, check **Publish the audited public Study Desk to GitHub Pages**, and run it. Leaving the box unchecked only validates the build. A merge or push alone does not publish.
3. Check the workflow's **Verify published HTTPS routes** step and open the deployment URL. Use the URL shown by the deployment for any configured custom domain, and check that it serves HTTPS. Without a custom domain, open the exact [Study Desk homepage](https://mais-pac.github.io/study-desk/index.html). Follow both hero links. Change an Analysis component/filter, then test a Master Plan checkbox and reload. Also check `paper-coverage.html`, `worked-solutions.html`, `calendar-plan.html`, `mark-schemes/`, and `papers/9618-42-mj-2026.html#q1-scheme`.

The [owner-only Cloudflare Worker](cloudflare-owner-desk.md) builds the same audited artifact but denies all requests without the owner’s Access login. Teacher definitions can be loaded from an optional private binding on that Worker; never add them to the Pages artifact. The full local Node build is not a Cloudflare deploy target. Backup and restore can move supported progress between browsers; there is no server-side sync on Pages.
