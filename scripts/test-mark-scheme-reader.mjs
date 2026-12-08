import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { test } from 'node:test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { JSDOM } from 'jsdom';
import { checkPdf, readPage, readPdfFile, readQuestion } from '../assets/js/mark-scheme-core.mjs';
import { createServer } from '../server.mjs';
import markup from './mark-scheme-markup.js';
const { locators,schemeDisclosure,schemeFilename } = markup;
const digest = data => createHash('sha256').update(data).digest('hex');

// A generated, unrelated PDF. No Cambridge data in the test fixture.
function examplePdf() {
  const line = (font, x, y, text) => `BT /${font} 11 Tf ${x} ${y} Td (${text}) Tj ET`;
  const contents = [line('F1',20,365,'1'),line('F1',100,365,'Only the first answer.'),
    line('F1',405,365,'1'),line('F1',450,365,'First guidance.'),
    line('F2',100,340,'IF Ready THEN'),line('F2',126.4,326,'OUTPUT "Yes"'),line('F2',100,312,'ENDIF'),
    line('F1',20,280,'2'),line('F1',100,280,'A different numbered question.')].join('\n');
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 400] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>',
    `<< /Length ${contents.length} >>\nstream\n${contents}\nendstream`];
  let file = '%PDF-1.7\n';
  const at = objects.map((object,i) => {
    const pos = file.length;
    file += `${i+1} 0 obj\n${object}\nendobj\n`;
    return pos;
  });
  const xref = file.length;
  file += `xref\n0 7\n0000000000 65535 f \n${at.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(file));
}

test('reads a device-selected File even when arrayBuffer is missing or fails', async () => {
  const dom = new JSDOM('');
  const globals = { Blob: globalThis.Blob, FileReader: globalThis.FileReader };
  const bytes = examplePdf(), expected = { sha256: digest(bytes) };
  try {
    globalThis.Blob = dom.window.Blob;
    globalThis.FileReader = dom.window.FileReader;
    const old = new dom.window.File([bytes], 'original.pdf', { type: 'application/pdf' });
    assert.equal(typeof old.arrayBuffer, 'undefined');
    await checkPdf(await readPdfFile(old), expected);
    const provider = new dom.window.File([bytes], 'downloaded.pdf');
    provider.arrayBuffer = async () => { throw Error('Synthetic provider failure'); };
    await checkPdf(await readPdfFile(provider), expected);
    const different = new dom.window.File(['%PDF-1.7\nwrong bytes'], 'original.pdf');
    await assert.rejects(async () => checkPdf(await readPdfFile(different), expected), /not the verified mark scheme/);
    await assert.rejects(readPdfFile(new dom.window.File([], 'not-downloaded.pdf')), /file is empty/);
  } finally {
    globalThis.Blob = globals.Blob;
    if (globals.FileReader === undefined) delete globalThis.FileReader; else globalThis.FileReader = globals.FileReader;
    dom.window.close();
  }
});

test('checks the precise PDF digest and extracts only the requested answer and guidance',async () => {
  const pdf = examplePdf();
  await checkPdf(pdf,{sha256:digest(pdf)});
  await assert.rejects(checkPdf(pdf,{sha256:'0'.repeat(64)}),/not the verified mark scheme/);
  await assert.rejects(checkPdf(new Uint8Array([32,34]),{}),/original mark-scheme PDF/);
  const task = getDocument({data:pdf,verbosity:0,stopAtErrors:true});
  try {
    const doc = await task.promise;
    const answer = await readQuestion(n=>readPage(doc,n),[['',1,[[1,20,105,10,80,400,435,580,0]]]],1);
    const [a] = answer;
    assert.equal(a.label,'1');
    assert.deepEqual(a.segments[0].answer,[{code:false,text:'Only the first answer.'},{code:true,text:'IF Ready THEN\n    OUTPUT "Yes"\nENDIF'}]);
    assert.deepEqual(a.segments[0].guidance,[{code:false,text:'First guidance.'}]);
  } finally { await task.destroy(); }
});

test('the locator atlas contains only verified identities, numeric geometry and marks',() => {
  let questions = 0, parts = 0;
  assert.equal(Object.keys(locators).length,72);
  for (const [slug,paper] of Object.entries(locators)) {
    assert.match(schemeFilename(slug),/^9618_[sw]\d{2}_ms_[1-4][1-3]\.pdf$/);
    assert.deepEqual(Object.keys(paper).sort(),['pages','questions','sha256']);
    assert.match(paper.sha256,/^[\da-f]{64}$/);
    assert(paper.pages > 0 && paper.pages <= 100);
    let marks = 0, prev = null;
    for (const [i,q] of paper.questions.entries()) {
      questions++;
      const html = schemeDisclosure(slug,i+1);
      assert.match(html,/^<details .*? data-mark-scheme="\d+">\s*<summary/);
      assert.match(html,/<\/summary>[\s\S]+class="scheme-source"/);
      assert.equal(new Set(q.map(([label])=>label)).size,q.length);
      for (const [label,max,segments] of q) {
        parts++;
        assert.match(label,/^(?:\([a-z]{1,4}\)){0,2}$/);
        assert(Number.isInteger(max) && max > 0);
        marks += max;
        assert(segments.length);
        for (const segment of segments) {
          assert.equal(segment.length,9);
          assert(segment.every(Number.isFinite));
          const [page,top,bottom,left,answer,marksColumn,guidance,right,image] = segment;
          assert(page > 0 && page <= paper.pages);
          assert(0 < top && top < bottom && bottom <= 842);
          assert(0 < left && left <= answer && answer < marksColumn && marksColumn <= guidance && guidance <= right && right <= 842);
          assert(image === 0 || image === 1);
          if (prev) assert(page > prev[0] || (page === prev[0] && top >= prev[2]), `${slug}: overlapping or out-of-order answer rows`);
          prev = segment;
        }
      }
    }
    assert.equal(marks,75,slug);
  }
  assert.equal(questions,563);
  assert.equal(parts,1852);
});

test('public build includes a paper catalogue and empty client-side disclosures, not source content',async () => {
  // Run after npm run build:public-reader. Both paths are independent of the private study edition.
  const dir = 'build/public-reader';
  assert.deepEqual((await readdir(dir)).sort(),['assets','index.html','papers']);
  assert.equal((await readdir(join(dir,'papers'))).length,130);
  const names = await readdir(dir,{recursive:true});
  assert(!names.some(name=>name.startsWith('.') || /\.(?:pdf|py|sqlite|csv)$/i.test(name)));
  assert((await readFile(join(dir,'assets/runtime/pdfjs/LICENSE'),'utf8')).includes('Apache License'));
  let sections = 0;
  for (const file of names.filter(name=>name.endsWith('.html'))) {
    const html = await readFile(join(dir,file),'utf8');
    sections += [...html.matchAll(/data-mark-scheme="\d+"/g)].length;
    assert(!/drive\.google\.com|docs\.google\.com|raw\.githubusercontent\.com|papacambridge\.com|scheme-part-heading|data-scheme-library/.test(html),file);
  }
  assert.equal(sections,563);
});

test('local PDF library requires a session and an exact audited file', async () => {
  const temp = await mkdtemp(join(tmpdir(),'cs9618-reader-test-'));
  const server = createServer({ CS9618_READER_ONLY:'1',CS9618_AS_PDF_DIR:temp,SITE_USERNAME:'reader-test',SITE_PASSWORD:'synthetic-test-only' });
  try {
    await writeFile(join(temp,'9618_s26_ms_11.pdf'),examplePdf());
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    const url = base+'/api/mark-scheme?paper=9618-11-mj-2026';
    const guard = await fetch(url,{redirect:'manual'});
    assert.equal(guard.status,303);
    assert.equal(guard.headers.get('location'),'/login');
    const signed = await fetch(base+'/login',{method:'POST',body:new URLSearchParams({username:'reader-test',password:'synthetic-test-only'}),redirect:'manual'});
    assert.equal(signed.status,303);
    const cookie = signed.headers.get('set-cookie').split(';')[0];
    const config = {headers:{cookie}};
    const page = await fetch(base+'/papers/9618-11-mj-2026.html',config);
    assert((await page.text()).includes('data-scheme-library'));
    const wrong = await fetch(url,config);
    assert.equal(wrong.status,404);
    assert.match(wrong.headers.get('cache-control'),/no-store/);
  } finally { await new Promise(resolve=>server.close(resolve)); await rm(temp,{recursive:true,force:true}); }
});
