/* Render real navigation links in the Pages HTML, including when scripts are disabled. */
const main = [ ['index','Home'], ['master-plan','Master Plan'], ['past-papers','Past papers'],
  ['worked-solutions','Worked solutions'], ['questions','Question bank'], ['analysis','Analysis'] ];
const tools = [ ['study-plan','AS roadmap'], ['calendar-plan','Calendar plan'], ['coding-studio','Coding Studio'], ['exams','Timed practice'],
  ['progress','Progress'], ['pseudocode','Pseudocode lab'], ['logic-gates','Logic Gate Lab'],
  ['notes','Revision notes'], ['paper-coverage','Paper coverage'], ['mark-schemes/','Mark Scheme Reader'], ['builder','Exam builder'] ];
export const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = path => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const skip = '<a class="skip-link" href="#main-content">Skip to content</a>';

export function navigation({ page, base='', location=false, mainContent=true }) {
  const link = ([slug,label]) => `<a href="${base}${slug.endsWith('/') ? slug : `${slug}.html`}"${page===slug ? ` class="on" aria-current="${location?'location':'page'}"` : ''}>${label}</a>`;
  return `<header id="nav"${location?' data-section-nav="true"':''}>
  ${mainContent?skip:''}<div class="nav-inner">
    <a class="brand" href="${base}index.html" aria-label="CS9618 home"><img class="brand-mark" src="${base}assets/img/study-mark.svg" width="33" height="33" alt=""><span class="brand-text">CS9618 <em>Study Desk</em></span></a>
    <button class="nav-menu icon-btn" type="button" aria-label="Site menu" aria-expanded="false" aria-controls="site-links" hidden>${icon('<path d="M4 6h16M4 12h16M4 18h16"/>')}</button>
    <nav class="nav-links" id="site-links" aria-label="Main navigation">${main.map(link).join('')}
      <details class="nav-more"><summary${tools.some(([slug])=>slug===page)?' class="on"':''}>Study tools</summary><div>${tools.map(link).join('')}</div></details>
    </nav>
    <div class="nav-right" hidden>
      <label class="nav-theme" title="Colour theme">${icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>')}<select id="theme-select" aria-label="Colour theme"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
      <button class="icon-btn" id="nav-backup" type="button" aria-label="Backup" title="Backup / restore">${icon('<path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/>')}</button>
    </div>
  </div></header>`;
}
export function withNavigation(html,page) {
  const slot = /<(header|div) id="nav"><\/\1>/;
  if (!slot.test(html)) throw Error(`Missing navigation slot on ${page}`);
  if (!html.includes('id="main-content"')) html = html.replace(/<main(?=[ >])/,'<main id="main-content" tabindex="-1"');
  return html.replace(slot,navigation({page}));
}

export function deskShell({ page, title, main, base='', active=page, styles=[], scripts=[], module }) {
  return `<!doctype html><html lang="en" data-theme="light" data-edition="links"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} · CS9618 Study Desk</title>
<script src="${base}assets/js/store.js"></script><link rel="icon" type="image/svg+xml" href="${base}assets/img/study-mark.svg">
<link rel="stylesheet" href="${base}assets/css/app.css">${styles.map(name=>`<link rel="stylesheet" href="${base}assets/css/${name}.css">`).join('')}
</head><body data-page="${page}">${navigation({page:active,base,location:page==='paper-detail'})}
${main}<footer class="papers-footer"><div class="papers-wrap">CS9618 Study Desk · Independent Computer Science revision</div></footer>
<script src="${base}assets/js/app.js"></script>${scripts.map(name=>`<script src="${base}assets/js/${name}.js"></script>`).join('')}
${module?`<script type="module" src="${base}assets/js/${module}.mjs"></script>`:''}</body></html>\n`;
}
