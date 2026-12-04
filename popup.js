'use strict';

/* PDF Quick Tools — popup logic.
 * All work happens locally in the browser with pdf-lib.
 * No file is uploaded, no network request is made.
 */

const { PDFDocument } = window.PDFLib;

const pdfInput = document.getElementById('pdfFiles');
const pdfList = document.getElementById('pdfList');
const mergeBtn = document.getElementById('mergeBtn');
const imgInput = document.getElementById('imgFiles');
const imgList = document.getElementById('imgList');
const imgBtn = document.getElementById('imgBtn');
const statusEl = document.getElementById('status');

function setStatus(message, kind) {
  statusEl.textContent = message;
  statusEl.className = kind || '';
}

function listNames(files) {
  return Array.from(files)
    .map((f, i) => (i + 1) + '. ' + f.name)
    .join('\n');
}

function downloadBytes(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

pdfInput.addEventListener('change', () => {
  const files = pdfInput.files;
  pdfList.textContent = files.length ? listNames(files) : '';
  mergeBtn.disabled = files.length < 2;
  if (files.length === 1) {
    setStatus('Pick at least two PDF files to merge.', 'error');
  } else if (files.length >= 2) {
    setStatus('', '');
  }
});

imgInput.addEventListener('change', () => {
  const files = imgInput.files;
  imgList.textContent = files.length ? listNames(files) : '';
  imgBtn.disabled = files.length < 1;
  if (files.length >= 1) setStatus('', '');
});

mergeBtn.addEventListener('click', async () => {
  const files = Array.from(pdfInput.files);
  if (files.length < 2) return;
  mergeBtn.disabled = true;
  setStatus('Merging ' + files.length + ' PDFs…', '');
  try {
    const merged = await PDFDocument.create();
    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const pages = await merged.copyPages(src, src.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }
    const out = await merged.save();
    downloadBytes(out, 'merged.pdf');
    setStatus('Done — merged.pdf downloaded (' + files.length + ' files).', 'ok');
  } catch (err) {
    setStatus('Could not merge: ' + (err && err.message ? err.message : err), 'error');
  } finally {
    mergeBtn.disabled = false;
  }
});

imgInput.addEventListener('change', () => {
  // keep the convert button state in sync if files change after an error
  imgBtn.disabled = imgInput.files.length < 1;
});

imgBtn.addEventListener('click', async () => {
  const files = Array.from(imgInput.files);
  if (files.length < 1) return;
  imgBtn.disabled = true;
  setStatus('Converting ' + files.length + ' image(s)…', '');
  try {
    const doc = await PDFDocument.create();
    // A4 page in points (595.28 x 841.89), images are scaled to fit.
    const PAGE_W = 595.28;
    const PAGE_H = 841.89;
    const MARGIN = 36;
    for (const file of files) {
      const bytes = await file.arrayBuffer();
      let image;
      if (file.type === 'image/png' || /\.png$/i.test(file.name)) {
        image = await doc.embedPng(bytes);
      } else if (file.type === 'image/jpeg' || /\.(jpe?g)$/i.test(file.name)) {
        image = await doc.embedJpg(bytes);
      } else {
        throw new Error('Unsupported image type: ' + file.name + ' (use PNG or JPEG).');
      }
      const maxW = PAGE_W - MARGIN * 2;
      const maxH = PAGE_H - MARGIN * 2;
      const scale = Math.min(maxW / image.width, maxH / image.height, 1);
      const w = image.width * scale;
      const h = image.height * scale;
      const page = doc.addPage([PAGE_W, PAGE_H]);
      page.drawImage(image, {
        x: (PAGE_W - w) / 2,
        y: (PAGE_H - h) / 2,
        width: w,
        height: h,
      });
    }
    const out = await doc.save();
    downloadBytes(out, 'images.pdf');
    setStatus('Done — images.pdf downloaded (' + files.length + ' page(s)).', 'ok');
  } catch (err) {
    setStatus('Could not convert: ' + (err && err.message ? err.message : err), 'error');
  } finally {
    imgBtn.disabled = false;
  }
});
