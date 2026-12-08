# GitHub Pages: public Study Desk

The Pages release is a guest-only static Study Desk. `index.html` and the shared navigation link to the **Master Plan** (`master-plan.html`) and the interactive **Analysis** dashboard (`analysis.html`). The public Master Plan keeps the 11 sections, 20 study diagrams, 129-item checklist, timeline and paper log. Analysis uses a historical sample of 127 papers and 961 tagged questions, with four component views, charts, filters, decisions and historical thresholds. The AS roadmap (`study-plan.html`), dated study calendar (`calendar-plan.html`) and archive inventory (`paper-coverage.html`) are separate tools. The archive has 130 paper references and 72 editions with independent worked solutions. The optional official marking view reads the visitor’s own matching PDF locally.

The two reviewed public copies live in `public-desk/pages/`; the originals remain in the local review. The public Plan links to public tools instead of private resources and uses the official syllabus timings. Analysis ships aggregate topic and threshold values, not a source question bank, classroom records or official PDFs. The sample and example thresholds are not predictions or a claim that all 130 editions are represented. Classroom materials, source puzzle/answer images and texts, private resource links, and student-account services are excluded. Plan ticks and log entries stay local to the browser and do not sync with the local preview, another device, the separate AS roadmap, or the Study Desk backup.

## Build and review

```sh
npm ci
npm run test:pages
```

The workflow publishes **only** `build/pages-desk/`. `public-desk/` holds reviewed source for the Pages-specific study tools. The builder reuses the paper catalogue, pinned browser runtimes and verified PDF locators. The separately reviewed `public-desk/data/walkthroughs.json` is the only walkthrough input. See [what goes into the public walkthroughs](pages-walkthroughs.md).

Timed Practice includes 85 original sets: two Studio sprints and 83 reviewed, existing AI practice sets. `public-desk/data/practice-catalogue.json` enumerates the exact approved files and their SHA-256 fingerprints. The builder does not read the private exam index, generated content bundle or classroom tests. Review changed quiz content before updating fingerprints; do not allowlist by source label or filename pattern alone.

On the public site, **Timed practice → Copy timed sets and progress → Restore a backup** can restore a transfer file exported from the full Desk. The exact Teacher Mock and completed work can be used after import in that browser. They are not in the deploy artifact and are not uploaded, and another visitor does not see them. See [transfer instructions](../README.md#move-your-timed-practice-and-progress).

Don’t select a branch or the repository root as a Pages source. Review any new inputs and the Git diff as well as the staged artifact before publishing.

## First deployment and updates

1. A repository admin opens [Settings → Pages](https://github.com/mais-pac/Computer-Science-9618/settings/pages) and selects **GitHub Actions** as the source. If Pages currently deploys directly from a branch, switch it to GitHub Actions before pushing the release. The workflow does not change any custom domain or DNS settings.
2. Open [Actions → Deploy static site](https://github.com/mais-pac/Computer-Science-9618/actions/workflows/pages.yml), select **Run workflow** on `main`, check **Publish the audited public Study Desk to GitHub Pages**, and run it. Leaving the box unchecked only validates the build. A merge or push alone does not publish.
3. Check the workflow's **Verify published HTTPS routes** step and open the deployment URL. Use the URL shown by the deployment for any configured custom domain, and check that it serves HTTPS. Without a custom domain, open the exact [Study Desk homepage](https://mais-pac.github.io/Computer-Science-9618/index.html). Follow both hero links. Change an Analysis component/filter, then test a Master Plan checkbox and reload. Also check `paper-coverage.html`, `worked-solutions.html`, `calendar-plan.html`, `mark-schemes/`, and `papers/9618-42-mj-2026.html#q1-scheme`.

The clean-checkout Cloudflare build and the full local Study Desk are separate from this release. Backup and restore can move supported progress between browsers; there is no server-side sync on Pages.
