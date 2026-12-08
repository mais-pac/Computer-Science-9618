import { deskShell, escape as esc } from './pages-chrome.mjs';
const short=['Theory','Problem-solving','Advanced theory','Practical'];
const plural=(n,s)=>`${n} ${s}${n===1?'':'s'}`;
const tally=counts=>`${plural(counts.editions,'paper')} · ${plural(counts.worked,'worked solution')}`;
const names={all:'Past papers',worked:'Worked solutions',schemes:'Mark Scheme Reader'};
const intro={
  all:'Find the exact sitting and variant. Attempt the original, then use the worked solution and the mark scheme to check your reasoning.',
  worked:'Read the technique, working and independent answer in the same numbered question cards as the Study Desk. Get the question paper from Cambridge or your school.',
  schemes:'Select an edition and open Mark Scheme Answer inside any question. The matching PDF stays on your device.'
};
export function renderArchive({kind,entries,sessions,worked,locators,topics}) {
  const base=kind==='schemes'?'../':'';
  const file=kind==='worked'?'worked-solutions.html':kind==='schemes'?'./':'past-papers.html';
  const visible=entries.filter(e=>kind==='all'||(kind==='worked'?worked.has(e.slug):locators[e.slug]));
  const years=[...new Set(visible.map(e=>e.session.year))];
  const renderCard=e=>{
    const w=worked.has(e.slug), hasScheme=!!locators[e.slug];
    const search=`${e.title} ${e.slug} ${e.series}_${e.component} 9618/${e.component}/${e.session.shorthand}/${String(e.session.year).slice(-2)} Paper ${e.paper} ${short[e.paper-1]} ${topics[e.slug]||''}`;
    return `<a class="papers-card${w?' has-worked':''}" href="${base}papers/${e.slug}.html${kind==='schemes'?'#q1-scheme':w?'#worked-paper':''}" data-paper="${e.paper}" data-year="${e.session.year}" data-sitting="${e.session.code}" data-variant="${e.variant}" data-worked="${w?'1':'0'}" data-search="${esc(search.toLowerCase())}"><span><strong>9618/${e.component}</strong><small>Paper ${e.paper} · ${short[e.paper-1]}</small>${kind==='schemes'?'<small class="papers-coverage">Inline mark scheme</small>':w?'<small class="papers-coverage">Worked solutions</small>':hasScheme?'<small>Inline mark scheme</small>':'<small>Paper resources</small>'}</span><span class="papers-arrow" aria-hidden="true">→</span></a>`;
  };
  const yearSections=years.map(y=>`<section id="year-${y}" class="papers-year"><h2>${y}</h2>${sessions.filter(s=>s.year===y&&visible.some(e=>e.session===s)).map(s=>`<div class="papers-series"><h3>${s.name}</h3><div class="papers-grid">${visible.filter(e=>e.session===s).map(renderCard).join('')}</div></div>`).join('')}</section>`).join('\n');
  const cards=visible.filter(e=>worked.has(e.slug)).length;
  const numQuestions=[...worked.values()].reduce((n,questions)=>n+questions.length,0);
  return deskShell({page:kind==='schemes'?'mark-schemes/':kind==='worked'?'worked-solutions':'past-papers',base,title:names[kind],styles:['past-papers'],scripts:['past-papers'],
    main:`<main class="papers-page archive-page" id="main-content" tabindex="-1"><div class="papers-wrap" id="papers-content" data-archive-kind="${kind}">
    <nav class="papers-breadcrumb" aria-label="Breadcrumb"><a href="${base}index.html">Home</a><span aria-hidden="true">/</span><span aria-current="page">${names[kind]}</span></nav>
    <header class="archive-hero"><div><p class="kicker">Cambridge 9618 / Exam archive</p><h1 class="site-display">${names[kind]}</h1><p class="papers-intro">${intro[kind]}</p></div>
    <a class="archive-feature" href="${base}worked-solutions.html?year=2026#papers-results"><span class="kicker">Latest collection</span><strong>May/June 2026</strong><span>Find worked solutions <b aria-hidden="true">→</b></span></a></header>
    <div class="archive-scope"><span><b>${numQuestions} worked questions</b> · ${worked.size} editions</span><span class="archive-study-links"><a href="${base}study-plan.html#technique">Exam technique</a><a href="${kind==='schemes'?`${base}past-papers.html`:`${base}mark-schemes/`}">${kind==='schemes'?'Full paper archive':'Mark Scheme Reader'} →</a></span></div>
    <nav class="archive-components" id="archive-components" aria-label="Filter by paper">${['','1','2','3','4'].map(n=>`<a data-component="${n}" href="${file}${n?`?paper=${n}#papers-results`:''}"${n?` id="paper-${n}"`:''}>${n?`Paper ${n} <span>${short[+n-1]}</span>`:'All papers'}</a>`).join('')}</nav>
    <form id="archive-filters" class="archive-filters" action="${file}" method="get" hidden>
      <label class="archive-search"><span>Search by code or topic</span><input type="search" name="q" placeholder="e.g. 9618/12 or database" maxlength="160"></label>
      <label><span>Year</span><select name="year"><option value="">All years</option>${years.map(y=>`<option>${y}</option>`).join('')}</select></label>
      <label><span>Sitting</span><select name="sitting"><option value="">All sittings</option><option value="mj">May/June</option><option value="on">Oct/Nov</option></select></label>
      <label><span>Variant</span><select name="variant"><option value="">All variants</option><option>1</option><option>2</option><option>3</option></select></label>
      <div class="archive-options">${kind==='all'?'<label><input type="checkbox" name="worked" value="1"> Worked solutions only</label>':''}<button type="button" class="btn btn-sm btn-ghost" id="archive-reset">Reset filters</button></div></form>
    <section id="papers-results" aria-label="Matching past papers"><p class="papers-intro" role="status" id="archive-count">${kind==='schemes'?plural(visible.length,'verified edition'):tally({editions:visible.length,worked:cards})}</p>
      <div id="archive-results">${yearSections}</div><div class="worked-empty" id="archive-empty" hidden><h2>No papers match</h2><p>Try another variant, year or search term, or reset the filters.</p></div></section>
    <p class="papers-notice"><strong>About the archive.</strong> Independent study guides, not a Cambridge publication. Use your own original paper and mark scheme. Worked text does not include Cambridge’s printed questions.</p>
    </div></main>`});
}
