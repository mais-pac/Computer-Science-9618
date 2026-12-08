import { checkPdf, readPage, readPdfFile, readQuestion } from './mark-scheme-core.mjs';

const picker = document.querySelector('[data-scheme-picker]');
if (picker) start(picker);

function openDatabase() {
  return new Promise((resolve,reject) => {
    const open = indexedDB.open('cs9618.mark-scheme-pdfs.v1',1);
    open.onupgradeneeded = () => open.result.createObjectStore('papers');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
    open.onblocked = () => reject(Error('PDF storage is busy in another tab.'));
  });
}

async function stored(slug, value) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve,reject) => {
      const reading = value === undefined;
      const tx = db.transaction('papers', reading ? 'readonly' : 'readwrite');
      const store = tx.objectStore('papers');
      const op = reading ? store.get(slug) : value === null ? store.delete(slug) : store.put(value,slug);
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => resolve(op.result);
    });
  } finally { db.close(); }
}

const node = (tag,className,text) => {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text) result.textContent = text;
  return result;
};

function start(picker) {
  const slug = picker.dataset.schemePicker;
  const sections = [...document.querySelectorAll('details[data-mark-scheme]')];
  if (!sections.length) return;
  const status = picker.querySelector('[data-scheme-status]');
  const choose = picker.querySelector('[data-scheme-file]');
  const remember = picker.querySelector('[data-scheme-remember]');
  const remove = picker.querySelector('[data-scheme-remove]');
  const defaults = new Map(sections.map(s => [s, s.querySelector('[data-scheme-content]').cloneNode(true)]));
  const originalStatus = status.textContent;
  const runtime = new URL('../runtime/pdfjs/', import.meta.url);
  const fromLibrary = document.documentElement.hasAttribute('data-scheme-library');
  let libraryRequested = false;
  let atlas;
  let loaded = null;
  let selected = null;
  let pending = null;
  let generation = 0;
  let message = '';
  let visible = new WeakSet();
  const serial = new WeakMap();

  function feedback(text, error = false) {
    status.textContent = text;
    status.classList.toggle('scheme-error',error);
  }
  async function getAtlas() {
    atlas ??= fetch(new URL('../data/mark-scheme-locators.json', import.meta.url)).then(async res => {
      if (!res.ok) throw Error('The mark-scheme reference data could not be loaded.');
      const data = await res.json();
      if (data.version !== 1 || !data.papers[slug]) throw Error('There is no verified text locator for this paper.');
      return data.papers[slug];
    }).catch(error => { atlas = null; throw error; });
    return atlas;
  }
  async function openPdf(bytes) {
    const expected = await getAtlas();
    await checkPdf(bytes, expected);
    const engine = await import(new URL('pdf.min.mjs',runtime).href).catch(() => {
      throw Error('The PDF reader could not start. Reload this page in a Safari or browser tab and try again.');
    });
    engine.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs',runtime).href;
    const task = engine.getDocument({ data:bytes, stopAtErrors:true, isEvalSupported:false, enableXfa:false,
      cMapUrl:new URL('cmaps/',runtime).href, cMapPacked:true, standardFontDataUrl:new URL('standard_fonts/',runtime).href,
      wasmUrl:new URL('wasm/',runtime).href, iccUrl:new URL('iccs/',runtime).href });
    try {
      const pdf = await task.promise;
      if (pdf.numPages !== expected.pages) throw Error('The PDF page count does not match this paper.');
      const pages = new Map();
      const loadPage = n => {
        if (!pages.has(n)) pages.set(n, readPage(pdf,n).catch(error => { pages.delete(n); throw error; }));
        return pages.get(n);
      };
      return {expected, task, loadPage};
    } catch (error) { await task.destroy(); throw error; }
  }

  const resetSlots = () => {
    visible = new WeakSet();
    for (const s of sections) {
      s.querySelector('[data-scheme-content]').replaceWith(defaults.get(s).cloneNode(true));
      s.querySelector('[data-scheme-choose]').hidden = false;
    }
  };
  const showOpen = () => sections.filter(s => s.open).forEach(s => void reveal(s));

  function usePdf(getBytes, file, kind) {
    const id = ++generation;
    const job = (async () => {
      feedback('Verifying the exact mark scheme…');
      const data = await getBytes();
      const next = await openPdf(data);
      if (generation !== id) { void next.task.destroy(); return; }
      if (loaded) void loaded.task.destroy();
      loaded = next;
      selected = file;
      message = '';
      remove.hidden = kind === 'school';
      resetSlots();
      feedback('Verified PDF ready. Open Mark Scheme Answer in any question.');
      if (kind === 'chosen') {
        try { await stored(slug, remember.checked ? file : null); }
        catch { if (generation === id && remember.checked) feedback('Verified PDF ready for this visit. This browser could not save it.'); }
      }
    })().catch(error => {
      if (generation !== id) return;
      message = error.message || 'This PDF could not be read.';
      if (kind === 'remembered') void stored(slug,null).catch(() => {});
      feedback(message + (loaded ? ' The previously verified PDF is still ready.' : ''), true);
    }).finally(() => {
      if (generation !== id) return;
      pending = null;
      showOpen();
    });
    pending = job;
    showOpen();
    return job;
  }

  function useFile(file, kind) {
    return usePdf(() => readPdfFile(file), file, kind);
  }

  const restoreGeneration = generation;
  const restored = stored(slug).then(file => {
    if (file instanceof Blob && generation === restoreGeneration) {
      remember.checked = true;
      // Do not await here: open disclosures can call reveal while the PDF is loading.
      void useFile(file,'remembered');
    }
  }).catch(() => {});

  async function reveal(section) {
    if (!section.open || visible.has(section)) return;
    const slot = section.querySelector('[data-scheme-content]');
    const ticket = {};
    serial.set(section,ticket);
    await restored;
    if (serial.get(section) !== ticket || !section.open || visible.has(section)) return;
    if (fromLibrary && !libraryRequested && !pending && !loaded) {
      libraryRequested = true;
      void usePdf(async () => {
        const url = new URL('../../api/mark-scheme',import.meta.url);
        url.searchParams.set('paper',slug);
        const res = await fetch(url,{cache:'no-store'});
        if (!res.ok || !res.headers.get('content-type')?.startsWith('application/pdf')) {
          throw Error('The private copy is unavailable. You can still choose your own matching PDF.');
        }
        return new Uint8Array(await res.arrayBuffer());
      },null,'school');
      return;
    }
    if (pending) {
      if (!loaded) slot.replaceChildren(node('p','scheme-loading','Verifying the mark scheme…'));
      return;
    }
    if (!loaded) {
      const copy = defaults.get(section).cloneNode(true);
      copy.querySelector('[data-scheme-choose]').hidden = false;
      if (message) copy.prepend(node('p','scheme-error',message));
      slot.replaceWith(copy);
      return;
    }
    const doc = loaded;
    slot.setAttribute('aria-busy','true');
    slot.replaceChildren(node('p','scheme-loading','Extracting the official answer…'));
    try {
      const n = Number(section.dataset.markScheme);
      const parts = await readQuestion(doc.loadPage,doc.expected.questions[n-1],n);
      if (serial.get(section) !== ticket || doc !== loaded) return;
      slot.replaceChildren(node('p','scheme-caption','Cambridge marking text · extracted from the verified PDF'),
        ...parts.map(part => partView(part,doc)));
      visible.add(section);
    } catch {
      if (serial.get(section) === ticket && doc === loaded) {
        slot.replaceChildren(node('p','scheme-error','Could not extract this question. Reopen this panel to retry, or use the source link below.'));
      }
    } finally { if (serial.get(section) === ticket) slot.removeAttribute('aria-busy'); }
  }

  function partView(part, doc) {
    const article = node('section','scheme-part');
    const heading = node('h5','scheme-part-heading',`Question ${part.label}`);
    heading.append(node('span','scheme-marks',`${part.marks} ${part.marks === 1 ? 'mark' : 'marks'}`));
    article.append(heading);
    for (const segment of part.segments) {
      const region = node('div','scheme-segment');
      region.append(node('p','scheme-page',`PDF p. ${segment.page}`));
      const add = (blocks, target) => {
        for (const {text,code} of blocks) {
          if (!text.trim()) continue;
          const block = node(code ? 'pre' : 'div',code ? 'scheme-code' : 'scheme-text',text);
          block.translate = false;
          if (code) {
            block.tabIndex = 0;
            block.setAttribute('aria-label',`Code in the mark scheme, question ${part.label}`);
          }
          target.append(block);
        }
      };
      add(segment.answer,region);
      if (segment.guidance.length) {
        const guidance = node('div','scheme-guidance');
        guidance.append(node('strong','','Guidance'));
        add(segment.guidance,guidance);
        region.append(guidance);
      }
      const hasText = [...segment.answer,...segment.guidance].some(b => b.text.trim());
      const excerpt = node('details','scheme-excerpt');
      excerpt.append(node('summary','',`${segment.hasImage ? 'Show diagram or screenshot' : 'Show original layout'} · p. ${segment.page}`));
      const frame = node('div','scheme-canvas');
      excerpt.append(frame);
      let drawn = false;
      const paint = async () => {
        if (!excerpt.open || drawn) return;
        drawn = true;
        frame.textContent = 'Rendering this part of the PDF…';
        try {
          const {page} = await doc.loadPage(segment.page);
          const [,y0,y1,x0,,,,x1] = segment.band;
          const scale = Math.min(2,1500/(x1-x0));
          const canvas = node('canvas','');
          canvas.role = 'img';
          canvas.setAttribute('aria-label',`Original mark scheme layout for question ${part.label}, page ${segment.page}`);
          canvas.width = Math.ceil((x1-x0)*scale);
          canvas.height = Math.ceil((y1-y0)*scale);
          await page.render({canvas, viewport:page.getViewport({scale}), transform:[1,0,0,1,-x0*scale,-y0*scale], annotationMode:0}).promise;
          frame.replaceChildren(canvas);
        } catch {
          frame.textContent = 'Layout preview unavailable. See the separately linked source PDF.';
        }
      };
      excerpt.addEventListener('toggle',paint);
      if (!hasText) {
        region.append(node('p','scheme-caption','This part is graphical in the source PDF.'));
        excerpt.open = true;
      }
      region.append(excerpt);
      article.append(region);
    }
    return article;
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-scheme-choose]')) choose.click();
  });
  choose.addEventListener('change',() => {
    const file = choose.files[0];
    if (file) void useFile(file,'chosen').finally(() => {
      // Keep iOS's selected file alive while reading. Do not clear a newer choice.
      if (choose.files[0] === file) choose.value = '';
    });
  });
  remember.addEventListener('change',async () => {
    if (!selected && remember.checked) return;
    try { await stored(slug,remember.checked ? selected : null); }
    catch { feedback('This browser could not update PDF storage. Your current viewing session is unchanged.',true); }
  });
  remove.addEventListener('click',async () => {
    ++generation;
    pending = null;
    message = '';
    if (loaded) void loaded.task.destroy();
    loaded = selected = null;
    remember.checked = false;
    remove.hidden = true;
    feedback(originalStatus);
    resetSlots();
    try { await stored(slug,null); }
    catch { feedback('PDF removed from this page, but browser storage could not be cleared here.',true); }
  });
  picker.hidden = false;
  if (fromLibrary) feedback('Open Mark Scheme Answer to read from your configured private PDF library.');
  for (const section of sections) {
    section.querySelector('[data-scheme-choose]').hidden = false;
    section.addEventListener('toggle', () => void reveal(section));
  }
  const fromHash = () => {
    const section = sections.find(s => location.hash === '#' + s.id);
    if (section) section.open = true;
  };
  window.addEventListener('hashchange',fromHash);
  fromHash();
  showOpen();
}
