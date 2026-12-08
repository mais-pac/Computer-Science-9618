import { cp, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

// The pinned, self-hosted PDF.js runtime. A worker extracts only the chosen
// document; the site never calls a remote parser or includes the PDF viewer.
export async function stageMarkSchemeRuntime(destination) {
  const out = join(destination, 'assets/runtime/pdfjs');
  const source = new URL('../node_modules/pdfjs-dist/', import.meta.url);
  await mkdir(out,{recursive:true});
  await Promise.all([
    ['legacy/build/pdf.min.mjs','pdf.min.mjs'], ['legacy/build/pdf.worker.min.mjs','pdf.worker.min.mjs'],
    ...['LICENSE','cmaps','standard_fonts','wasm','iccs'].map(s => [s,s])
  ].map(([from,to]) => cp(new URL(from,source),join(out,to),{recursive:true})));
}
