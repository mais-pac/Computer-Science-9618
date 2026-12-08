# GitHub Pages: public Study Desk

The Pages release is a guest-only static site: an AS roadmap, study calendar, Coding Studio, two original timed practice sets, local progress, a topical reference bank, independent worked solutions, and the mark-scheme reader. The site uses the same Study Desk archive and question-card layout as the local review. The paper catalogue has 130 references; 72 editions can show an inline answer when the visitor selects their own matching PDF. That file stays in the visitor’s browser. The supplied Master Plan and Analysis export, classroom materials, transcripts, source diagrams and matching source-code blocks, private Drive links, and student-account services are not part of this release.

## Build and review

```sh
npm ci
npm run test:pages
```

The workflow publishes **only** `build/pages-desk/`. `public-desk/` holds reviewed source for the Pages-specific study tools. The builder reuses the standalone reader’s static output, the paper catalogue, and the pinned browser runtimes. It does not read the local review build, the rights-review links-only export, or the class content bundle. The separately reviewed `public-desk/data/walkthroughs.json` is the only walkthrough input. See [what goes into the public walkthroughs](pages-walkthroughs.md). Don’t select a branch or the repository root as a Pages source. Review any new inputs and the Git diff as well as the staged artifact before publishing.

## First deployment and updates

1. A repository admin opens [Settings → Pages](https://github.com/mais-pac/Computer-Science-9618/settings/pages) and selects **GitHub Actions** as the source. If Pages currently deploys directly from a branch, switch it to GitHub Actions before pushing the release. The workflow does not change any custom domain or DNS settings.
2. Open [Actions → Deploy static site](https://github.com/mais-pac/Computer-Science-9618/actions/workflows/pages.yml), select **Run workflow** on `main`, check **Publish the audited public Study Desk to GitHub Pages**, and run it. Leaving the box unchecked only validates the build. A merge or push alone does not publish.
3. Check the workflow's **Verify published HTTPS routes** step and open the deployment URL. Use the URL shown by the deployment for any configured custom domain, and check that it serves HTTPS. Without a custom domain the default project URL is `https://mais-pac.github.io/Computer-Science-9618/`. The root should show Study Desk; `worked-solutions.html`, `calendar-plan.html`, `mark-schemes/`, and `papers/9618-42-mj-2026.html#q1-scheme` should also work.

The clean-checkout Cloudflare build and the full local Study Desk are separate from this release. Backup and restore can move supported progress between browsers; there is no server-side sync on Pages.
