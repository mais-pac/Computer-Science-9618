# Mark Scheme Reader

On a supported 9618 paper, expand **Mark Scheme Answer** inside the numbered question. The reader presents the text from the Cambridge PDF, in subpart order, including guidance and pages that continue the same answer. Code keeps its indentation. **Show original layout** displays the relevant rows inline for diagrams, tables or screenshots. The separately labelled source link is optional; expanding the answer never opens a PDF viewer or a new tab.

## Reading on a static site

Select the original mark-scheme PDF **once per paper**. The picker lists the filename and checks the bytes against the audited edition. A question paper, different variant or changed revision will be rejected rather than matched to the wrong answer. Open other questions without selecting the file again. **Remember on this browser** opts in to storing the PDF on that device; **Remove PDF** clears it from this paper on the device. The public reader does not upload files, include an extractor service, ship answer text or distribute PDFs. Cambridge samples may not cover every variant; use a copy you are authorized to access.

The reference-only build has 130 paper routes; 72 editions have inline support (AS 2021–May/June 2026 and Papers 3–4 May/June 2026). It does not include independent worked answers, class materials, private links, or the full Study Desk. Other paper routes state that they are source references only.

## Build and test

```sh
npm ci                         # Node 22.13+ (use the current Node 22 patch)
npm run build:public-reader    # build/public-reader
npm run test:mark-schemes      # synthetic PDF, locator and public artifact tests
```

Serve the output on HTTPS or localhost. The embedded PDF.js runtime and worker are staged from the pinned npm dependency (Apache 2.0 notice included). The layout metadata consists of paper codes, marks, PDF hashes, page ranges and table coordinates, not the answer text. The public build does not read any source PDFs or the private review build. The standard hosted site build stages this reader under `/mark-schemes/` and links it from Past Papers. The standalone GitHub Pages deployment is a separate manual step after publication review.

## Authorized private library

An operator with permission to serve the exact PDFs can configure the existing authenticated Node server. Set `SITE_USERNAME` and `SITE_PASSWORD` via your local secret configuration; point `CS9618_AS_PDF_DIR` and/or `CS9618_A_LEVEL_PDF_DIR` at directories outside the static build and Git. Leave the filenames listed by the picker intact. Use `CS9618_READER_ONLY=1` with the reference build above (or leave it unset for a full study build that includes these disclosures), then run `node server.mjs` locally. Use HTTPS for any hosted private instance. After sign-in, expanding the disclosure can read the matching private PDF automatically; the endpoint checks the file digest and requires the same session as the private site. Without those settings the browser picker remains available. Do not configure the opt-in library on public hosting.
