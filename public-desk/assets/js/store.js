/* store.js — global namespace + storage + helpers
   CS9618 Topical Quiz — personal exam platform
   Exam attempts, notes, custom exams and backups stay in this browser. */
window.CS = window.CS || {};

(function (CS) {
  'use strict';

  const KEYS = {
    results: 'cs9618.results.v1',   // array of attempt objects
    notes: 'cs9618.notes.v1',       // { noteId: { done:bool, updatedAt } }
    prefs: 'cs9618.prefs.v1',       // theme, flags, filters
    drafts: 'cs9618.drafts.v1',     // in-progress attempts (resume support)
    custom: 'cs9618.custom.v1',     // user-added questions / exams (local)
    bookmarks: 'cs9618.bookmarks.v1',// flagged questions
    calendar: 'cs9618.calendar.v1',
    studio: 'cs9618.studio.v1',
    timedSets: 'cs9618.timed-sets.v1' // privately copied catalogue entries, never uploaded
  };

  const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const obj = v => record(v) ? v : {};
  const key = k => typeof k === 'string' && /^[a-z\d_.:-]{1,128}$/i.test(k) && !Object.hasOwn(Object.prototype,k) && k!== 'prototype';
  // Only the signed-in Worker can extend its content script. Keep hosted
  // definitions in the page, not in browser storage or user backup files.
  let hostedTeacher = null;
  const builtIn = () => hostedTeacher ? {...hostedTeacher,...window.CS_EMBEDDED?.exams} : (window.CS_EMBEDDED?.exams || {});
  CS.hostedTeacherCount = () => hostedTeacher ? Object.keys(hostedTeacher).length : 0;
  CS.KEYS = KEYS;

  const read = (k, fallback) => {
    try {
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { console.warn('storage write failed', e); return false; }
  };

  CS.load = read;
  CS.save = write;

  /* ---------- prefs ---------- */
  const DEFAULT_PREFS = { theme: 'light', defaultMode: 'exam', shuffleQuestions: false, showTimer: true, instantFeedback: false };
  CS.prefs = () => ({...DEFAULT_PREFS,...obj(read(KEYS.prefs, {}))});
  CS.setPref = (k, v) => { const p = CS.prefs(); p[k] = v; write(KEYS.prefs, p); };

  /* ---------- ids ---------- */
  CS.uid = (p = 'id') => p + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);

  /* ---------- text helpers ---------- */
  CS.esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /* Tiny inline markdown: **bold**, *italic*, `code`, _sub_, ^sup^, ==mark== */
  CS.md = (s) => {
    // Protect code and math before applying the small Markdown dialect.
    const saved = [];
    const hold = html => { const key = '\u0001' + saved.length + '\u0002'; saved.push(html); return key; };
    const source = String(s == null ? '' : s).replace(/`([^`]+)`|\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (match, code, display, inline) => {
      if (code != null) return hold('<code>' + CS.esc(code) + '</code>');
      const tex = display != null ? display : inline;
      if (!window.katex) return hold(CS.esc(match));
      try { return hold(window.katex.renderToString(tex, { displayMode: display != null, throwOnError: false, trust: false })); }
      catch (_) { return hold(CS.esc(match)); }
    });
    return CS.esc(source)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/==([^=]+)==/g, '<mark>$1</mark>')
      .replace(/_([^_\n]+)_/g, '<sub>$1</sub>')
      .replace(/\^([^\^\n]+)\^/g, '<sup>$1</sup>')
      .replace(/\n/g, '<br>')
      .replace(/\u0001(\d+)\u0002/g, (_, i) => saved[Number(i)]);
  };

  /* ---------- dates ---------- */
  CS.fmtDate = (iso, opts) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleString(undefined, opts || { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  };
  CS.fmtDay = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' });
  };
  CS.relTime = (iso) => {
    const t = new Date(iso).getTime();
    if (isNaN(t)) return '—';
    const diff = Date.now() - t;
    const m = Math.round(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    const h = Math.round(m / 60);
    if (h < 24) return h + ' h ago';
    const d = Math.round(h / 24);
    if (d < 30) return d + ' d ago';
    return CS.fmtDay(iso);
  };

  const TOPIC_LABELS = {
    'info-rep': '1 · Information representation',
    communication: '2 · Communication',
    hardware: '3 · Hardware',
    processor: '4 · Processor fundamentals',
    'system-software': '5 · System software',
    security: '6 · Security & integrity',
    ethics: '7 · Ethics & ownership',
    databases: '8 · Databases',
    algorithms: '9 · Algorithms',
    'data-types': '10 · Data types & structures',
    programming: '11 · Programming',
    'software-dev': '12 · Software development',
    other: 'Other'
  };
  function topicLabel(t) { return TOPIC_LABELS[t] || t; }
  CS.topicLabel = topicLabel;

  /* ---------- misc ---------- */
  CS.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  CS.clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  CS.pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  CS.plural = (n, s, p) => n + ' ' + (n === 1 ? s : (p || s + 's'));
  CS.mmss = (secs) => {
    secs = Math.max(0, Math.round(secs));
    const m = Math.floor(secs / 60), s = secs % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };
  CS.debounce = (fn, ms) => {
    let t;
    return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms || 200); };
  };

  /* toast */
  CS.toast = (msg, kind) => {
    let host = document.getElementById('toasts');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toasts';
      document.body.appendChild(host);
    }
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' toast-' + kind : '');
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2600);
  };

  /* copy to clipboard with fallback */
  CS.copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove();
      return ok;
    }
  };

  /* ---------- data loading ---------- */
  CS.state = { index: null, exams: {}, notes: [], loaded: false };

  CS.loadIndex = async function () {
    if (CS.state.loaded) return CS.state.index;
    if (!window.CS_EMBEDDED || !window.CS_EMBEDDED.index) {
      throw new Error('Content index not found. Run `node scripts/build-content.js` first.');
    }
    CS.state.index = window.CS_EMBEDDED.index;
    CS.state.loaded = true;
    return CS.state.index;
  };

  // Rebrand visible study-set titles without changing their IDs, provenance or saved definitions.
  CS.practiceTitle = (title,origin) => origin==='ai' && typeof title==='string' ? title
    .replace(/\bAI practice\b/gi,'Study Desk practice')
    .replace(/\bAI Quiz\b/gi,'Study Desk quiz')
    .replace(/\bAI Mock\b/gi,'Study Desk mock')
    .replace(/\bAI reconstruction\b/gi,'Study Desk reconstruction') : title;
  const examView = e => {
    const title = CS.practiceTitle(e.title,e.origin);
    return title===e.title?e:{...e,title};
  };
  CS.importedExams = () => obj(read(KEYS.timedSets, {}));
  CS.getExam = async function (id) {
    if (!key(id)) return null;
    for (const set of [builtIn(), CS.importedExams(), CS.customExams()]) {
      if (Object.hasOwn(set,id)) return examView(set[id]);
    }
    return null;
  };

  CS.getAllExams = async function () {
    await CS.loadIndex();
    const published = builtIn();
    const copied = CS.importedExams();
    const custom = CS.customExams();
    return [...Object.values(published),
      ...Object.values(copied).filter(e=>!Object.hasOwn(published,e.id)),
      ...Object.values(custom).filter(e=>!Object.hasOwn(published,e.id) && !Object.hasOwn(copied,e.id))].map(examView);
  };

  CS.getNotesIndex = function () {
    return (window.CS_EMBEDDED && window.CS_EMBEDDED.notes) || [];
  };

  CS.getPaperNotes = async function (paper) {
    const all = CS.getNotesIndex();
    const entry = all.find((n) => n.paper === paper);
    if (entry && entry.html) return entry;
    if (entry && entry.file) {
      try {
        const res = await fetch(entry.file, { cache: 'no-store' });
        if (res.ok) return Object.assign({}, entry, { html: await res.text() });
      } catch (e) { /* ignore */ }
    }
    return entry || null;
  };

  /* ---------- results ---------- */
  CS.results = () => read(KEYS.results, []);
  CS.addResult = (r) => {
    const all = read(KEYS.results, []);
    const existing = all.findIndex(item=>item.id===r.id);
    if (existing<0) all.push(r);
    else all[existing]=r;
    if (!write(KEYS.results, all)) return null;
    CS.renderChrome && CS.renderChrome();
    return r;
  };
  CS.resultsFor = (examId) => CS.results().filter((r) => r.examId === examId)
    .sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt));
  CS.bestResult = (examId) => {
    const rs = CS.resultsFor(examId);
    if (!rs.length) return null;
    return rs.reduce((a, b) => (b.marks / (b.total || 1) > a.marks / (a.total || 1) ? b : a));
  };

  /* ---------- notes progress ---------- */
  CS.noteProgress = () => read(KEYS.notes, {});
  CS.toggleNoteDone = (id) => {
    const p = read(KEYS.notes, {});
    if (p[id] && p[id].done) delete p[id];
    else p[id] = { done: true, updatedAt: new Date().toISOString() };
    write(KEYS.notes, p);
    return !!(p[id] && p[id].done);
  };

  /* ---------- drafts ---------- */
  CS.saveDraft = (attempt) => {
    const d = read(KEYS.drafts, {});
    d[attempt.examId] = attempt;
    write(KEYS.drafts, d);
  };
  CS.getDraft = (examId) => read(KEYS.drafts, {})[examId] || null;
  CS.clearDraft = (examId) => {
    const d = read(KEYS.drafts, {});
    delete d[examId];
    write(KEYS.drafts, d);
  };

  /* ---------- bookmarks ---------- */
  CS.bookmarks = () => read(KEYS.bookmarks, []);
  CS.toggleBookmark = (key) => {
    const b = read(KEYS.bookmarks, []);
    const i = b.indexOf(key);
    if (i >= 0) b.splice(i, 1); else b.push(key);
    write(KEYS.bookmarks, b);
    return i < 0;
  };
  CS.isBookmarked = (key) => read(KEYS.bookmarks, []).includes(key);

  /* ---------- custom content ---------- */
  CS.customExams = () => obj(read(KEYS.custom, {}));
  CS.saveCustomExam = (exam) => {
    validateExam(exam);
    if (Object.hasOwn(builtIn(),exam.id) || Object.hasOwn(CS.importedExams(),exam.id)) throw Error('Use a different ID for your custom exam.');
    const c = CS.customExams();
    c[exam.id] = exam;
    if (!write(KEYS.custom, c)) throw Error('This browser could not save the exam.');
  };
  CS.deleteCustomExam = (id) => {
    const c = read(KEYS.custom, {});
    delete c[id];
    write(KEYS.custom, c);
  };

  /* ---------- export / import ---------- */
  CS.exportAll = () => ({
    app: 'cs9618-topical-quiz',
    version: 2,
    exportedAt: new Date().toISOString(),
    results: CS.results(),
    notes: CS.noteProgress(),
    bookmarks: CS.bookmarks(),
    custom: CS.customExams(),
    prefs: CS.prefs(),
    drafts: read(KEYS.drafts, {}),
    calendar: read(KEYS.calendar, {}),
    studio: read(KEYS.studio, {}),
    timedSets: Object.values(CS.importedExams())
  });

  const list = (v,max) => Array.isArray(v) && v.length<=max;
  const string = v => typeof v==='string';
  const scalar = v => v==null || string(v) || Number.isFinite(v);
  const date = v => string(v) && Number.isFinite(Date.parse(v));
  const marks = v => Number.isFinite(v) && v>=0 && v<=10000;
  const dictOf = (v,valid,max=250) => record(v) && Object.keys(v).length<=max && Object.entries(v).every(([k,value])=>key(k) && valid(value));
  const dayKey = v => string(v) && /^(?:19\d{2}|20\d{2}|21\d{2})-\d{2}-\d{2}$/.test(v) && date(v) && new Date(v).toISOString().slice(0,10)===v;
  const eventTypes = Object.freeze({study:'Study', exam:'Exam', deadline:'Deadline', personal:'Personal'});
  const maxCalendarEvents = 1200;
  const validCalendarEvent = e => record(e) && dayKey(e.date) && string(e.title) && !!e.title.trim() && e.title.length<=90 &&
    (e.time==='' || (string(e.time) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.time))) &&
    string(e.notes) && e.notes.length<=600 && string(e.type) && Object.hasOwn(eventTypes,e.type) && typeof e.done==='boolean';
  const safeCalendarEvents = v => Object.fromEntries(Object.entries(obj(v)).filter(([id,e])=>key(id) && validCalendarEvent(e)));
  CS.calendarTypes=eventTypes;
  CS.isCalendarDay=dayKey;
  CS.calendarEvents=()=>safeCalendarEvents(obj(read(KEYS.calendar,{})).events);
  CS.setCalendarEvent=(id,event)=>{
    if(!key(id) || (event!==null && !validCalendarEvent(event)))throw Error('Enter a title, a valid date and an optional time.');
    const current=obj(read(KEYS.calendar,{})), events=safeCalendarEvents(current.events);
    if(event===null)delete events[id];
    else events[id]=event;
    if(Object.keys(events).length>maxCalendarEvents)throw Error('Your calendar is full. Remove an older event first.');
    return write(KEYS.calendar,{...current,events});
  };
  const row = v => list(v,60) && v.every(scalar);
  const grid = v => list(v,250) && v.every(r=>r==null || row(r));
  const graph = v => record(v) && list(v.parts,100) && v.parts.every(p=>record(p) && key(p.id) && /^[A-Z]+$/.test(p.type) && Number.isFinite(p.x) && Number.isFinite(p.y) && (p.label==null || string(p.label))) &&
    list(v.wires,300) && v.wires.every(w=>record(w) && key(w.from) && key(w.to) && Number.isInteger(w.term));
  const ticks = v => list(v,100) && v.every(t=>t==null || typeof t==='boolean');
  const answer = v => scalar(v) || row(v) || grid(v) || graph(v) || (record(v) && ticks(v.ticks));
  const ids = v => list(v,250) && v.every(key) && new Set(v).size===v.length;
  const validWork = v => (v.answers==null || dictOf(v.answers,answer)) &&
    (v.tableAnswers==null || dictOf(v.tableAnswers,grid)) && (v.fullscreenExits==null || (list(v.fullscreenExits,10000) && v.fullscreenExits.every(date)));
  const validResult = r => record(r) && key(r.id) && key(r.examId) && marks(r.marks) && marks(r.total) &&
    (r.examTitle==null || string(r.examTitle)) && (r.finishedAt==null || date(r.finishedAt)) && (r.paper==null || string(r.paper)) &&
    (r.durationUsedSec==null || (Number.isFinite(r.durationUsedSec) && r.durationUsedSec>=0)) &&
    (r.order==null || ids(r.order)) && (r.ticks==null || dictOf(r.ticks,ticks)) && validWork(r);
  function validateExam(exam) {
    const bad = () => { throw Error('A timed set in this file has invalid questions, marks or settings.'); };
    if (!record(exam) || !key(exam.id) || !string(exam.title) || !exam.title.trim() ||
        !Number.isInteger(exam.durationMin) || exam.durationMin<1 || exam.durationMin>360 || !list(exam.questions,250) || !exam.questions.length ||
        (exam.chapter!=null && !Number.isInteger(exam.chapter)) ||
        (exam.topics!=null && (!list(exam.topics,50) || !exam.topics.every(key))) ||
        (exam.chapters!=null && (!list(exam.chapters,20) || !exam.chapters.every(Number.isInteger))) ||
        !['description','instructions','examDate','origin','paper','provenance','sourceNote'].every(k=>exam[k]==null || string(exam[k]))) bad();
    let total=0, page=0;
    const questionIds=new Set();
    for (const q of exam.questions) {
      if (!record(q) || !key(q.id) || questionIds.has(q.id) || !marks(q.marks) || !string(q.text) ||
          !['number','part','section','context','explanation','sourceNote','unit'].every(k=>scalar(q[k])) ||
          (q.topic!=null && !key(q.topic))) bad();
      questionIds.add(q.id); total+=q.marks;
      if (exam.provenance==='teacher-mock-pdf') {
        if (exam.origin!=='teacher' || !Number.isInteger(q.number) || q.number<Math.max(page,1) || q.number>page+1) bad();
        page=q.number;
      }
      if (q.type==='mcq') {
        if (!list(q.options,26) || !q.options.every(o=>record(o) && key(o.id) && typeof o.text==='string') || !q.options.some(o=>o.id===q.answer)) bad();
      } else if (q.type==='trace') {
        if (!list(q.columns,60) || !q.columns.length || !q.columns.every(scalar) || !grid(q.answer) || !q.answer.length ||
            !q.answer.every(r=>Array.isArray(r) && r.length===q.columns.length) || (q.given!=null && (!grid(q.given) || q.given.length!==q.answer.length)) ||
            (q.choices!=null && (!list(q.choices,60) || !q.choices.every(c=>typeof c==='string')))) bad();
      } else if (q.type==='numeric') {
        if (!Number.isFinite(q.answer) || (q.tolerance!=null && (!Number.isFinite(q.tolerance) || q.tolerance<0))) bad();
      } else if (q.type==='text' || q.type==='circuit') {
        if (!list(q.answer,100) || !q.answer.every(p=>record(p) && string(p.text) && marks(p.marks))) bad();
        if (q.solution!=null && !graph(q.solution)) bad();
        if (q.responseFields!=null && (!list(q.responseFields,60) || !q.responseFields.every(f=>record(f) && typeof f.label==='string' && ['line','multiline'].includes(f.kind)))) bad();
        if (q.table!=null && (!list(q.table.columns,60) || !q.table.columns.every(scalar) || !grid(q.table.rows) || !q.table.rows.every(Array.isArray))) bad();
      } else bad();
    }
    if (exam.totalMarks!==total) bad();
    return exam;
  }

  CS.installHostedTeacherSets = sets => {
    if (!list(sets,64) || !sets.length) return false;
    const next=Object.create(null);
    try {
      for (const set of sets) {
        validateExam(set);
        if (set.origin!=='teacher' || !/^teacher-[a-z0-9-]{1,80}$/.test(set.id) ||
            Object.hasOwn(next,set.id) || Object.hasOwn(window.CS_EMBEDDED?.exams || {},set.id)) return false;
        next[set.id]=set;
      }
    } catch { return false; }
    hostedTeacher=next;
    return true;
  };

  CS.readBackup = async file => {
    if (!file.size || file.size>8*1024*1024) throw Error('Choose a non-empty backup no larger than 8 MB.');
    let text;
    try { if (typeof file.text==='function') text=await file.text(); } catch (_) { /* fallback for file providers */ }
    if (typeof text!=='string') text=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=reader.onabort=()=>reject(Error('This file could not be read. Save it to Files and select it again.'));
      reader.readAsText(file);
    });
    try { return JSON.parse(text); } catch (_) { throw Error('Choose a CS9618 JSON backup.'); }
  };

  CS.importAll = (data, mode) => {
    if (!record(data) || data.app !== 'cs9618-topical-quiz' || (data.version!=null && ![1,2].includes(data.version))) throw Error('Choose a CS9618 backup file.');
    const replace=mode==='replace';
    for (const name of ['notes','custom','prefs','drafts','calendar','studio']) {
      if (data[name]!=null && !record(data[name])) throw Error('The backup is incomplete or invalid.');
    }
    if (data.results!=null && (!list(data.results,10000) || !data.results.every(validResult))) throw Error('The backup contains an invalid attempt.');
    if (data.bookmarks!=null && (!list(data.bookmarks,10000) || !data.bookmarks.every(string))) throw Error('The backup contains an invalid bookmark.');
    if (data.timedSets!=null && !list(data.timedSets,250)) throw Error('The copied timed sets could not be read.');
    if (data.calendar?.events!=null && !dictOf(data.calendar.events,validCalendarEvent,maxCalendarEvents)) throw Error('The backup contains an invalid calendar event.');
    for (const [id,draft] of Object.entries(obj(data.drafts))) {
      if (!record(draft) || !key(id) || draft.examId!==id || !key(draft.id) || !date(draft.startedAt) || !Number.isFinite(draft.endsAt) ||
          draft.endsAt<Date.parse(draft.startedAt) || draft.endsAt>Date.parse(draft.startedAt)+360*60000 ||
          !ids(draft.order) || !Number.isInteger(draft.index) || draft.index<0 || draft.index>=draft.order.length ||
          !ids(draft.flags) || !draft.flags.every(id=>draft.order.includes(id)) || !record(draft.answers) || !validWork(draft)) throw Error('The backup contains an invalid timed draft.');
    }
    const copied=new Map(Object.entries(replace?{}:CS.importedExams()));
    const before=copied.size;
    const destinationCustom=replace?{}:CS.customExams();
    const newSets = new Set();
    for (const set of data.timedSets || []) {
      validateExam(set);
      if (newSets.has(set.id)) throw Error('The backup lists a timed set more than once.');
      newSets.add(set.id);
      if (!Object.hasOwn(builtIn(),set.id) && !Object.hasOwn(destinationCustom,set.id) && !copied.has(set.id)) copied.set(set.id,set);
    }
    for (const [id,exam] of Object.entries(obj(data.custom))) {
      validateExam(exam);
      if (id!==exam.id) throw Error('A custom exam ID does not match its backup entry.');
    }
    const results = new Map((replace?[]:CS.results()).map(r=>[r.id,r]));
    const attemptsBefore=results.size;
    for (const r of data.results || []) if (!results.has(r.id)) results.set(r.id,r);
    const drafts = replace?{}:obj(read(KEYS.drafts,{}));
    const newDrafts = Object.fromEntries(Object.entries(obj(data.drafts)).filter(([id,d])=>!Object.hasOwn(drafts,id) && !results.has(d.id)));
    const merged={
      results: Array.from(results.values()),
      notes: {...obj(data.notes),...(replace?{}:CS.noteProgress())},
      bookmarks: Array.from(new Set([...(replace?[]:CS.bookmarks()),...(data.bookmarks||[])])),
      custom: {...obj(data.custom),...destinationCustom}
    };
    if (data.timedSets!=null || replace) merged.timedSets=Object.fromEntries(copied);
    if (data.drafts!=null) merged.drafts={...newDrafts,...drafts};
    if (data.prefs!=null && replace) merged.prefs=data.prefs;
    if (data.calendar!=null) {
      const current=replace ? {} : obj(read(KEYS.calendar,{}));
      const events={...obj(data.calendar.events),...safeCalendarEvents(current.events)};
      if(Object.keys(events).length>maxCalendarEvents)throw Error('The restored calendar would contain too many events.');
      merged.calendar={...data.calendar,...current,done:{...obj(data.calendar.done),...obj(current.done)},events};
    }
    if (data.studio!=null) {
      const current=replace ? {} : obj(read(KEYS.studio,{}));
      merged.studio={passed:{...obj(data.studio.passed),...obj(current.passed)},drafts:{...obj(data.studio.drafts),...obj(current.drafts)},last:current.last||data.studio.last};
    }
    // Validate the whole file first. If storage rejects the merge, restore each
    // key already written, in reverse order, so existing attempts aren't lost.
    const rollback=[];
    try {
      for (const [name,value] of Object.entries(merged)) {
        const k=KEYS[name], previous=localStorage.getItem(k), next=JSON.stringify(value);
        if (previous===next) continue;
        localStorage.setItem(k,next);
        rollback.push([k,previous]);
      }
    } catch (_) {
      for (const [k,previous] of rollback.reverse()) {
        try { if (previous===null) localStorage.removeItem(k); else localStorage.setItem(k,previous); } catch (_) { /* browser may block storage */ }
      }
      throw Error('This browser could not restore the backup. Keep your file and try with browser storage enabled and enough free space.');
    }
    CS.renderChrome && CS.renderChrome();
    return {attempts:results.size-attemptsBefore,drafts:Object.keys(newDrafts).length,timedSets:copied.size-before};
  };
  CS.resetAll = () => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    CS.renderChrome && CS.renderChrome();
  };

  /* ---------- theme, applied in <head> before the first paint ---------- */
  const themeModes = ['system', 'light', 'dark'];
  const systemTheme = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  CS.themeMode = () => {
    const choice = CS.prefs().theme;
    return themeModes.includes(choice) ? choice : 'system';
  };
  CS.applyTheme = () => {
    const choice = CS.themeMode();
    document.documentElement.dataset.theme = choice === 'system' ? (systemTheme?.matches ? 'dark' : 'light') : choice;
    const control = document.getElementById('theme-select');
    if (control) control.value = choice;
  };
  systemTheme?.addEventListener?.('change', CS.applyTheme);
  window.addEventListener('storage', event => { if (!event.key || event.key === KEYS.prefs) CS.applyTheme(); });

  /* The static shell already contains the links. This only adds controls. */
  CS.renderChrome = function () {
    const host = document.getElementById('nav');
    if (!host) return;
    if (host.hasAttribute('data-enhanced')) {
      CS.applyTheme();
      CS.syncNavHeight();
      return;
    }
    const theme = host.querySelector('#theme-select');
    const menu = host.querySelector('.nav-menu');
    const more = host.querySelector('.nav-more');
    const backup = host.querySelector('#nav-backup');
    if (!theme || !menu || !more || !backup) return;
    theme.onchange = () => {
      if (!themeModes.includes(theme.value)) return;
      CS.setPref('theme', theme.value);
      CS.applyTheme();
    };
    const expanded = () => menu.getAttribute('aria-expanded') === 'true';
    const close = () => {
      menu.setAttribute('aria-expanded', 'false');
      more.open = false;
    };
    menu.onclick = () => expanded() ? close() : menu.setAttribute('aria-expanded', 'true');
    host.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (more.open && more.contains(document.activeElement)) {
        more.open = false;
        more.querySelector('summary').focus();
      } else if (expanded()) {
        close();
        menu.focus();
      }
    });
    host.addEventListener('focusout', event => { if (event.relatedTarget && !host.contains(event.relatedTarget)) close(); });
    document.addEventListener('pointerdown', event => { if (!host.contains(event.target)) close(); });
    backup.onclick = () => CS.openBackup();
    menu.hidden = false;
    host.querySelector('.nav-right').hidden = false;
    host.setAttribute('data-enhanced','');
    CS.applyTheme();
    CS.syncNavHeight();
  };

  /* ---------- pinned nav: keep body padding in sync with the bar ----------
   * The nav is position:fixed (see app.css) so it stays put regardless of
   * scroll, scroll containers or ancestor transforms. Its height varies with
   * font metrics and viewport width, so we measure it and publish it as
   * --nav-h on :root for body padding plus any sticky siblings that need to
   * sit below the bar (question navigator, notes sidebar, anchor offsets).
   */
  /* current pinned-nav height in px (fallback 61) — use for scroll offsets */
  CS.navOffset = function () {
    const cs = getComputedStyle(document.documentElement);
    const v = parseInt(cs.getPropertyValue('--nav-h'), 10);
    return isNaN(v) ? 61 : v;
  };

  CS.syncNavHeight = function () {
    const host = document.getElementById('nav');
    if (!host) return;
    if (CS._measuredNav === host) return CS._measureNav();
    const apply = () => {
      const h = Math.round(host.getBoundingClientRect().height || 0);
      if (h > 0) {
        document.documentElement.style.setProperty('--nav-h', h + 'px');
        document.body.classList.add('nav-measured');
      }
    };
    CS._measuredNav = host;
    CS._measureNav = apply;
    apply();
    /* re-measure after webfonts settle and whenever the bar reflows */
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(apply);
    if (typeof ResizeObserver === 'function') {
      try {
        const ro = new ResizeObserver(apply);
        ro.observe(host);
        CS._navRO = ro;
      } catch (e) { /* ignore */ }
    } else {
      window.addEventListener('resize', apply);
    }
  };

  /* ---------- tiny icon set (inline SVG) ---------- */
  const PATHS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/>',
    code: '<path d="m9 8-5 4 5 4"/><path d="m15 8 5 4-5 4"/>',
    chart: '<path d="M4 20V6"/><path d="M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-7"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
    download: '<path d="M12 4v10"/><path d="m8 11 4 4 4-4"/><path d="M4 19h16"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    check: '<path d="m5 13 4.5 4.5L19 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    flag: '<path d="M5 21V4h9l-1 3h6l-1.5 4 1.5 4H13l1-3H5"/>',
    arrowLeft: '<path d="M15 5l-7 7 7 7"/>',
    arrowRight: '<path d="m9 5 7 7-7 7"/>',
    play: '<path d="M7 4.5 19 12 7 19.5z"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.5h-4.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 14h10l1-14"/>',
    upload: '<path d="M12 20V10"/><path d="m8 13 4-4 4 4"/><path d="M4 5h16"/>',
    spark: '<path d="M12 3v4M12 17v4M4.5 12h4M15.5 12h4"/><path d="M7 7l2.5 2.5M14.5 14.5 17 17M17 7l-2.5 2.5M9.5 14.5 7 17"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>'
  };
  CS.icon = (name, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || ''}</svg>`;

  CS.applyTheme();
})(window.CS);
