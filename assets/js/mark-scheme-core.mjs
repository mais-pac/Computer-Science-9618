/* Text/table extraction for verified mark-scheme PDFs. No PDF scripting or HTML interpretation. */
export const maxPdfBytes = 20 * 1024 * 1024;

// Some file providers and older browsers need FileReader. Both paths read
// the same local bytes and must still pass exact-edition verification.
export async function readPdfFile(file) {
  if (!(file instanceof Blob) || !file.size) throw Error('This file is empty. Download the original PDF into Files first.');
  if (file.size > maxPdfBytes) throw Error('Choose a mark-scheme PDF no larger than 20 MB.');
  try {
    if (typeof file.arrayBuffer === 'function') return new Uint8Array(await file.arrayBuffer());
  } catch { /* Retry with FileReader before reporting an unreadable file. */ }
  return new Promise((resolve, reject) => {
    const fail = () => reject(Error('Could not read this file. Save the original PDF to Files and choose that copy.'));
    try {
      const reader = new FileReader();
      reader.onload = () => resolve(new Uint8Array(reader.result));
      reader.onerror = reader.onabort = fail;
      reader.readAsArrayBuffer(file);
    } catch { fail(); }
  });
}

export async function checkPdf(data, expected) {
  if (!(data instanceof Uint8Array) || data.length < 5 || data.length > maxPdfBytes ||
      String.fromCharCode(...data.subarray(0,5)) !== '%PDF-') {
    throw Error('Choose the original mark-scheme PDF (up to 20 MB).');
  }
  if (!globalThis.crypto?.subtle) throw Error('PDF verification needs HTTPS or a localhost copy of the site.');
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  if (Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('') !== expected.sha256) {
    throw Error('This file is not the verified mark scheme for this exact paper. Select the original download for this sitting and variant, with “ms” rather than “qp” in its name. Renaming or saving a new copy through Print to PDF will not make it match.');
  }
}

export async function readPage(pdf, pageNumber) {
  const page = await pdf.getPage(pageNumber);
  const view = page.getViewport({scale: 1});
  const {items, styles} = await page.getTextContent({disableNormalization: true});
  const words = items.filter(item => item.str?.trim()).map(item => {
    const [x, y] = view.convertToViewportPoint(item.transform[4], item.transform[5]);
    const h = Math.abs(item.height) || Math.abs(item.transform[3]) || 10;
    return {text: item.str.replaceAll('\u0000',''), x, y, center: y-h*.34, width: item.width, h,
      mono: styles[item.fontName]?.fontFamily?.includes('monospace') || false};
  });
  return {page, words};
}

function rowsFor(items) {
  const rows = [];
  for (const item of items.sort((a,b) => a.y-b.y || a.x-b.x)) {
    let row = rows.at(-1);
    if (!row || Math.abs(item.y-row.y) > 2.1) {
      row = {y:item.y, h:item.h, items:[]};
      rows.push(row);
    }
    row.items.push(item);
  }
  for (const row of rows) {
    row.items.sort((a,b) => a.x-b.x);
    row.mono = row.items.some(w => w.mono);
  }
  return rows;
}

function stitch(rows) {
  const clusters = [];
  for (const row of rows) {
    let tail = clusters.at(-1);
    if (!tail || tail.mono !== row.mono) {
      tail = {mono:row.mono, rows:[]};
      clusters.push(tail);
    }
    tail.rows.push(row);
  }
  return clusters.map(({mono,rows}) => {
    const start = Math.min(...rows.map(r => r.items[0].x));
    const h = rows[0].h;
    const lines = [];
    rows.forEach((row,i) => {
      if (i > 0 && row.y-rows[i-1].y > h*1.85) lines.push('');
      let text = '';
      let after = start;
      for (const item of row.items) {
        const gap = item.x-after;
        if (mono) text += ' '.repeat(Math.min(100,Math.max(0,Math.round(gap/(h*.6)))));
        else if (gap > h*.24 && !/\s$/.test(text) && !/^\s/.test(item.text) && text) text += ' ';
        text += item.text;
        after = Math.max(after,item.x+item.width);
      }
      lines.push(text.trimEnd());
    });
    return {code:mono, text:lines.join('\n')};
  });
}

export function readBand(words, band, partName) {
  const [page, y0, y1, x0, answer, marks, guidance, x1, hasImage] = band;
  const inBand = w => w.center >= y0 && w.center < y1;
  const merged = x0 === answer;
  const a = [], g = [];
  for (const w of words) {
    if (!inBand(w)) continue;
    if (w.x >= answer-0.2 && w.x < marks-0.2) {
      if (merged && (w.text.trim() === partName || (partName === '5(b)(iii)' && w.text.trim() === '5(b(iii)'))) continue;
      a.push(w);
    } else if (w.x >= guidance-0.2 && w.x < x1) g.push(w);
  }
  return {page, band, hasImage: Boolean(hasImage), answer:stitch(rowsFor(a)), guidance:stitch(rowsFor(g))};
}

export async function readQuestion(loadPage, question, number) {
  const pages = [...new Set(question.flatMap(([, , bands]) => bands.map(b => b[0])))];
  // Read the small number of pages that intersect this question, in order.
  const index = new Map();
  for (const n of pages) index.set(n, await loadPage(n));
  return question.map(([label, marks, bands]) => ({label:`${number}${label}`, marks,
    segments:bands.map(band => readBand(index.get(band[0]).words, band, `${number}${label}`))}));
}
