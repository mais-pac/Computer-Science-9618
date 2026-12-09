import { deskShell, escape as esc } from './pages-chrome.mjs';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const { coach }=require('./worked-coaching.js');
const { papers }=require('../../assets/js/paper-catalog.js');
const { cambridgePapers, locators, schemeDisclosure, schemePicker }=require('../mark-scheme-markup.js');
const hub='https://schoolsupporthub.cambridgeinternational.org/';
const mirror='https://bestexamhelp.com/exam/cambridge-international-a-level/computer-science-9618';
// Best Exam Help's 11 sitting indexes list both documents for every edition in
// this archive. The viewer's “View full screen” link uses the original filename.
// Check the mirror's index and PDF path before extending this range.
const mirroredSeries=new Set(['s21','w21','s22','w22','s23','w23','s24','w24','s25','w25','s26']);
const mirrorPdf=(entry,type)=>`${mirror}/${entry.session.year}/9618_${entry.series}_${type}_${entry.component}.pdf`;
const external='target="_blank" rel="noopener noreferrer"';
const fileIcon='<svg class="paper-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5"/></svg>';
const marks=n=>`${n} ${n===1?'mark':'marks'}`;
const plain=s=>typeof s==='string' && s.trim()!=='' && s.length<=24000;
const keys=(o,allow)=>o && !Array.isArray(o) && typeof o==='object' && Object.keys(o).every(k=>allow.includes(k));
const fmt=value=>esc(value).replace(/`([^`\n]+)`/g,'<code>$1</code>');
const ps=value=>value.split(/\n\n+/).map(p=>`<p>${fmt(p)}</p>`).join('');
const list=steps=>`<ol class="solution-steps">${steps.map(step=>`<li>${fmt(step)}</li>`).join('')}</ol>`;
const distinct=values=>[...new Set(values.filter(Boolean))];

export function validatedWalkthroughs(editions,entries) {
  if (editions?.provenance!=='independent-editorial' || !Array.isArray(editions.records)) throw Error('Expected reviewed independent walkthroughs.');
  const known=new Set(entries.map(e=>e.slug));
  const map=new Map();
  for (const source of editions.records) {
    if (!keys(source,['papers','questions']) || !source.papers?.length || !source.questions?.length) throw Error('Malformed walkthrough record.');
    for (const slug of source.papers) {
      const expected=locators[slug]?.questions;
      if (!known.has(slug) || map.has(slug) || expected?.length!==source.questions.length) throw Error(`Invalid walkthrough edition: ${slug}`);
      for (const [i,q] of source.questions.entries()) {
        const fail=()=>{throw Error(`Malformed public walkthrough for ${slug} Q${i+1}`);};
        if (!keys(q,['topic','takeaway','parts']) || !plain(q.topic) || (q.takeaway!==undefined && !plain(q.takeaway)) || !Array.isArray(q.parts) || q.parts.length!==expected[i].length) fail();
        for (const [j,p] of q.parts.entries()) {
          if (!keys(p,['label','marks','title','steps','answer','formula','takeaway','code','table','sourceMedia'])) fail();
          const [label,score]=expected[i][j];
          if (p.label!==label || p.marks!==score || !plain(p.answer) ||
              !['title','formula','takeaway','code'].every(k=>p[k]===undefined||plain(p[k])) ||
              (p.steps!==undefined && (!Array.isArray(p.steps)||!p.steps.every(plain))) ||
              (p.sourceMedia!==undefined && !['diagram','code','table'].includes(p.sourceMedia))) fail();
          const t=p.table;
          if (t && (!keys(t,['caption','columns','rows']) || !plain(t.caption) || !t.columns?.length || !t.columns.every(plain) ||
             !Array.isArray(t.rows) || !t.rows.length || !t.rows.every(row=>Array.isArray(row) && row.length===t.columns.length && row.every(v=>typeof v==='string'||Number.isFinite(v))))) fail();
        }
      }
      map.set(slug,source.questions);
    }
  }
  return map;
}

const arrow=char=>` <span class="paper-arrow" aria-hidden="true">${char}</span>`;
const resource=(label,hint,href)=>`<a class="paper-action" href="${href}" ${external}>${fileIcon}<span><strong>${label}</strong><small>${hint}</small></span>${arrow('↗')}</a>`;
const partId=(n,label)=>`q${n}${label.replace(/\(([a-z0-9]+)\)/g,'-$1')}`;
function working(n,p) {
  const id=partId(n,p.label), label=`${n}${p.label}`;
  return `<div class="worked-part"${p.label?` id="${id}" tabindex="-1"`:''}>
    <div class="part-head"><h5>${p.label?`<a class="part-anchor part-label" href="#${id}" aria-label="Link to question ${label}">${label}</a>`:`<span class="part-label">${label}</span>`}<span class="part-marks">${marks(p.marks)}</span></h5>
    ${p.title?`<strong>${fmt(p.title)}</strong>`:''}<a class="part-answer-link" href="#${id}-answer">${p.steps?.length?'Answer':'Read the worked reasoning'}${arrow('↓')}</a></div>
    ${p.steps?.length?list(p.steps):''}</div>`;
}
function answer(n,p) {
  const id=partId(n,p.label), t=p.table;
  const table=t?`<div class="worked-table" tabindex="0" role="region" aria-label="${esc(t.caption)}"><table><caption>${esc(t.caption)}</caption><thead><tr>${t.columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(row=>`<tr>${row.map(cell=>`<td>${fmt(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
  return `<div class="part-solution" id="${id}-answer" tabindex="-1">${p.label?`<span class="solution-label" aria-label="Answer to question ${n}${p.label}">${p.label}</span>`:''}
    <div class="solution-final">${ps(p.answer)}${p.code?`<pre class="worked-code" tabindex="0" aria-label="Code for question ${n}${p.label}"><code>${esc(p.code)}</code></pre>`:''}${table}</div>
    ${p.sourceMedia?`<p class="solution-tip">This ${p.sourceMedia==='code'?'code example':p.sourceMedia==='table'?'table':'drawing'} is not republished here. Use the original paper and its <a href="#q${n}-scheme">mark scheme</a> for the exact detail.</p>`:''}</div>`;
}
function card(entry,q,i,topic) {
  const n=i+1,id=`q${n}`;
  const rule=coach(q.topic);
  const technique=distinct(q.parts.map(p=>p.formula));
  const tips=distinct(q.parts.map(p=>p.takeaway));
  const pts=q.parts.reduce((sum,p)=>sum+p.marks,0);
  return `<article class="worked-question" id="${id}" tabindex="-1" aria-labelledby="${id}-title">
    <header class="question-heading"><h3 class="q-topic" id="${id}-title"><span class="q-prefix">Question ${n}</span><span class="q-divider"> — </span>${esc(q.topic)} <span class="q-marks">[${marks(pts)}]</span></h3></header>
    <div class="worked-answer">
      <section class="worked-callout technique-note" aria-labelledby="${id}-technique"><h4 id="${id}-technique">Technique</h4>${technique.length>1?`<ul class="question-techniques">${technique.map(t=>`<li>${fmt(t)}</li>`).join('')}</ul>`:ps(technique[0]||rule.formula)}</section>
      <section class="worked-method" aria-labelledby="${id}-solution"><h4 class="reader-section-title" id="${id}-solution" tabindex="-1">Step By Step</h4>
        ${q.parts.every(p=>!p.steps?.length)?`<div class="question-method">${list(rule.steps)}</div>`:''}${q.parts.map(p=>working(n,p)).join('')}</section>
      <section class="question-answers" aria-labelledby="${id}-answer-title"><h4 class="reader-section-title" id="${id}-answer-title">Answer</h4><div class="question-answer-sheet">${q.parts.map(p=>answer(n,p)).join('')}</div></section>
      ${schemeDisclosure(entry.slug,n)}
      <section class="worked-callout key-takeaway" aria-labelledby="${id}-takeaway"><h4 id="${id}-takeaway">Key Takeaway</h4>${ps(q.takeaway||(tips.length===1?tips[0]:rule.takeaway))}</section>
      ${topic?`<aside class="worked-resources" aria-label="Resources for question ${n}"><h4>Practise this skill</h4><ul><li><a href="../study-plan.html#topic-${esc(topic)}">Read the topic guide</a></li><li><a href="../questions.html?paper=${entry.paper}&amp;topic=${esc(topic)}">More practice</a></li></ul></aside>`:''}
      <div class="question-foot"><label class="review-check" hidden><input type="checkbox" value="${id}"> Mark Q${n} reviewed</label><a class="question-index-link" href="#question-index">Question index ↑</a></div>
    </div></article>`;
}
function walkthrough(entry,questions,topics) {
  return `<div class="worked-walkthrough"><div class="worked-overview"><p>Try the original first. Compare your reasoning below, then open the matching mark scheme inside the card with your own PDF.</p><span class="paper-tag">${questions.length} questions · 75 marks</span></div>
    ${schemePicker(entry.slug)}
    <div class="solution-layout">
      <aside class="solution-sidebar" id="question-index" tabindex="-1" aria-label="Questions and review progress"><div class="solution-sidebar-head"><p class="paper-label">On this paper</p><span id="review-count" aria-live="polite" hidden></span></div>
        <nav class="question-jumps" aria-label="Jump to a question">${questions.map((q,i)=>`<a href="#q${i+1}" aria-label="Question ${i+1}: ${esc(q.topic)}"><b>Q${i+1}</b><span>${esc(q.topic)}</span><i aria-hidden="true"></i></a>`).join('')}</nav></aside>
      <div class="worked-questions">${questions.map((q,i)=>card(entry,q,i,topics.get(i+1))).join('\n')}</div>
    </div></div>`;
}
export function renderPaper(entry,questions,topics=new Map()) {
  const { session, key, paper, variant, component, slug, title }=entry;
  const meta=papers[paper], available=!!questions, verified=!!locators[slug];
  const back=`../past-papers.html?paper=${paper}#year-${session.year}`;
  const heading=available?'Worked solutions':verified?'Mark scheme reader':'Paper resources';
  return deskShell({page:'paper-detail',active:'past-papers',base:'../',title:`${title} · ${heading}`,
    styles:['past-papers',...(verified?['mark-scheme']:[])],scripts:available?['paper-page']:[],module:verified?'mark-scheme-reader':undefined,
    main:`<main class="papers-page paper-detail-page" id="main-content" tabindex="-1"><div class="papers-wrap" id="paper-detail" data-paper-key="${key}">
      <nav class="papers-breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span aria-hidden="true">›</span><a href="../past-papers.html">Past papers</a><span aria-hidden="true">›</span><a href="${back}">Paper ${paper}</a><span aria-hidden="true">›</span><span aria-current="page">${esc(session.name)} ${session.year}</span></nav>
      <div class="paper-heading"><div class="paper-heading-copy"><p class="papers-kicker">Cambridge International · Computer Science</p><h1 class="site-display">${esc(title).replace('May/June','May/<wbr>June').replace('October/November','October/<wbr>November')}</h1><p class="paper-subtitle">Paper ${paper} · ${esc(meta.title)}</p>
        <ul class="paper-facts" aria-label="Paper details"><li>${meta.level}</li><li>Variant ${variant}</li><li>75 marks</li><li>${meta.duration}</li></ul>
        ${available?`<a class="btn btn-primary paper-start" href="#worked-paper">Read worked solutions${arrow('↓')}</a>`:''}
        <p class="papers-alias">Also known as <span>9618/${component}/${session.shorthand}/${String(session.year).slice(-2)}</span> or <span>9618 ${entry.series} ${component}</span></p></div>
        <nav class="paper-actions" aria-label="Paper resources"><p class="paper-label">Paper resources</p>
          ${mirroredSeries.has(entry.series)?`${resource('Question paper PDF','Best Exam Help · opens in a new tab',mirrorPdf(entry,'qp'))}${resource('Mark scheme PDF','Best Exam Help · opens in a new tab',mirrorPdf(entry,'ms'))}`:''}
          ${verified?`<a class="paper-action worked" href="#q1-scheme">${fileIcon}<span><strong>Mark Scheme Answer</strong><small>Open your matching PDF in the local reader</small></span>${arrow('↓')}</a>`:''}
          <p class="paper-resource-fallback">Other sources: <a href="${cambridgePapers}" ${external}>Cambridge</a> · <a href="${hub}" ${external}>School Support Hub</a></p>
        </nav>
      </div>
      <section class="paper-content" id="worked-paper" tabindex="-1" aria-labelledby="worked-heading"><div class="worked-title"><div><p class="paper-label">Review &amp; revise</p><h2 id="worked-heading">${heading}</h2></div><span class="paper-tag">${available?'Independent walkthrough':verified?'Verified PDF':'Reference only'}</span></div>
        ${available?walkthrough(entry,questions,topics):verified?`${schemePicker(slug)}${locators[slug].questions.map((_,i)=>`<article id="q${i+1}"><h3>Question ${i+1}</h3>${schemeDisclosure(slug,i+1)}</article>`).join('')}`:`<div class="worked-empty"><h3>No worked solution for this sitting yet</h3><p>Find the original using the paper code above, or <a href="../worked-solutions.html?paper=${paper}">browse worked solutions for Paper ${paper}</a>.</p></div>`}
      </section><p class="papers-notice"><strong>Independent study resource.</strong> The walkthrough is not an official Cambridge answer. Cambridge owns the original question paper and mark scheme; use your own PDF to view marking text in the browser.</p>
      <a class="papers-back" href="${back}">← Back to Paper ${paper} · ${session.year}</a></div></main>`});
}
