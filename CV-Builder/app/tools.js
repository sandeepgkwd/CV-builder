/* =====================================================================
   tools.js — Document Tools (all offline, in the browser)
   Image resizer / crop / DPI / compress · PDF → JPG · Images → PDF
   PDF → Word · Word → PDF · Images → Word
   ===================================================================== */
'use strict';

const LIBS = {};
function loadScript(src) {
  if (LIBS[src]) return LIBS[src];
  LIBS[src] = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src));
    document.head.appendChild(s);
  });
  return LIBS[src];
}
async function pdfjs() {
  await loadScript('lib/pdf.worker.min.js');   // registers a main-thread worker (works from file://)
  await loadScript('lib/pdf.min.js');
  return window.pdfjsLib;
}
const baseNameOf = n => String(n || 'file').replace(/\.[^.]+$/, '');
const blobToBytes = async b => new Uint8Array(await b.arrayBuffer());
function canvasToBlob(c, type, q) { return new Promise(r => c.toBlob(r, type, q)); }
function loadImage(fileOrUrl) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('This file is not an image the browser can read.'));
    img.src = typeof fileOrUrl === 'string' ? fileOrUrl : URL.createObjectURL(fileOrUrl);
  });
}
function kb(b) { return b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB'; }
/** write DPI into the JFIF header of a JPEG */
async function setJpegDpi(blob, dpi) {
  const b = await blobToBytes(blob);
  if (b[2] === 0xFF && b[3] === 0xE0 && b[6] === 0x4A && b[7] === 0x46) {
    b[13] = 1; b[14] = dpi >> 8; b[15] = dpi & 255; b[16] = dpi >> 8; b[17] = dpi & 255;
  }
  return new Blob([b], { type: 'image/jpeg' });
}

const TOOL_LIST = [
  { k: 'merge', t: 'Merge PDF', d: 'Combine several PDFs into one, in the order you want.', i: 'merge', c: '#e5322d', accept: 'application/pdf', multi: true, btn: 'Merge PDF' },
  { k: 'split', t: 'Split PDF', d: 'Extract pages, split by ranges or save every page as its own PDF.', i: 'scissors', c: '#e5322d', accept: 'application/pdf', multi: false, btn: 'Split PDF' },
  { k: 'resize', t: 'Resize & compress image', d: 'Crop, change size, aspect ratio and DPI, or squeeze under a KB limit.', i: 'crop', c: '#16a34a', accept: 'image/*', multi: false, btn: 'Resize image' },
  { k: 'pdf2img', t: 'PDF to JPG', d: 'Turn every page of a PDF into a JPG image.', i: 'image', c: '#f59e0b', accept: 'application/pdf', multi: false, btn: 'Convert to JPG' },
  { k: 'img2pdf', t: 'JPG to PDF', d: 'Put one or more images into a PDF, one per page.', i: 'file', c: '#f59e0b', accept: 'image/*', multi: true, btn: 'Make PDF' },
  { k: 'pdf2word', t: 'PDF to Word', d: 'Editable text, or an exact copy with each page as a picture.', i: 'text', c: '#2563eb', accept: 'application/pdf', multi: false, btn: 'Convert to Word' },
  { k: 'word2pdf', t: 'Word to PDF', d: 'Convert a .docx document to PDF.', i: 'export', c: '#2563eb', accept: '.docx', multi: false, btn: 'Convert to PDF' },
  { k: 'img2word', t: 'JPG to Word', d: 'Place images in a Word document.', i: 'image', c: '#7c3aed', accept: 'image/*', multi: true, btn: 'Make Word file' },
];

const Tools = {
  tab: '',
  out: [],          // [{name, blob, info}]
  img: null, crop: null, files: [], docs: [], thumbs: {}, selected: new Set(), busy: false,

  def() { return TOOL_LIST.find(x => x.k === this.tab); },
  view() {
    if (!this.tab) return this.home();
    const d = this.def();
    let h = `<div class="tool-head"><a href="#" class="small" data-action="tool-tab" data-tab="">${icon('grid')} All tools</a>
      <div class="d-flex align-items-center justify-content-center gap-3 mt-2"><div class="tool-ico" style="--c:${d.c}">${icon(d.i)}</div>
      <div><h1 class="page-title mb-0">${d.t}</h1><div class="page-sub">${d.d}</div></div></div></div>`;
    if (!this.files.length) {
      return h + `<div class="tool-drop" data-dropzone="tool" data-accept="${d.accept}" data-multiple="${d.multi ? 1 : 0}" style="--c:${d.c}">
        <button class="btn btn-lg tool-btn" style="--c:${d.c}">${icon('upload')} Select ${d.accept.includes('pdf') ? 'PDF' : d.accept.includes('docx') ? 'Word' : 'image'} file${d.multi ? 's' : ''}</button>
        <div class="mt-2 text-muted">or drop ${d.multi ? 'them' : 'it'} here</div></div>
        <div class="text-center mt-3"><button class="btn btn-sm btn-outline-secondary" data-action="tool-vault">${icon('folder')} Choose from Document Vault</button></div>
        <div class="text-center small text-muted mt-2">Files stay on this computer. Nothing is uploaded to the internet.</div>`;
    }
    h += `<div class="row g-3 mt-1"><div class="col-xl-8"><div class="card tool-preview"><div class="card-header d-flex justify-content-between align-items-center">
        <span>${icon('eye')} Preview</span><span class="d-flex gap-2">
        ${d.multi ? `<button class="btn btn-sm btn-outline-primary" data-action="tool-add">${icon('plus')} Add files</button>` : `<button class="btn btn-sm btn-outline-primary" data-action="tool-add">${icon('refresh')} Change file</button>`}
        <button class="btn btn-sm btn-outline-secondary" data-action="tool-vault">${icon('folder')} From vault</button>
        <button class="btn btn-sm btn-outline-danger" data-action="tool-clear">${icon('trash')} Clear</button></span></div>
        <div class="card-body" data-dropzone="tool" data-accept="${d.accept}" data-multiple="${d.multi ? 1 : 0}" data-noclick="1">${this.preview()}</div></div></div>
      <div class="col-xl-4"><div class="card tool-side"><div class="card-body" id="toolForm">${this.options()}
        <button class="btn btn-lg w-100 mt-3 tool-btn" style="--c:${d.c}" data-action="tool-run">${d.btn} ${icon('down')}</button></div></div>
        <div id="toolOut" class="mt-3">${this.outHtml()}</div></div></div>`;
    return h;
  },
  home() {
    return `<h1 class="page-title mb-1">${icon('tool', 'icon-lg')} Document Tools</h1><div class="page-sub mb-4">Everything runs on this computer. Pick a tool:</div>
      <div class="tool-grid">${TOOL_LIST.map(x => `<a class="tool-card" href="#" data-action="tool-tab" data-tab="${x.k}">
        <div class="tool-ico" style="--c:${x.c}">${icon(x.i)}</div><div class="fw-semibold mt-2">${x.t}</div><div class="small text-muted">${x.d}</div></a>`).join('')}</div>`;
  },
  /* left panel: thumbnails / crop canvas */
  preview() {
    const t = this.tab;
    if (t === 'resize') return `<div class="small text-muted mb-1">Drag on the picture to crop.</div><canvas id="cropCanvas" class="border w-100" style="cursor:crosshair;max-height:520px;object-fit:contain"></canvas><div class="small mt-1" id="cropInfo"></div>`;
    if (t === 'merge') return `<div class="thumb-grid">${this.files.map((f, i) => `<div class="thumb">
        <div class="thumb-img" data-thumb="${i}:1"></div><div class="thumb-name" title="${esc(f.name)}">${i + 1}. ${esc(f.name)}</div>
        <div class="small text-muted">${this.docs[i] ? this.docs[i].numPages + ' page(s)' : ''}</div>
        <div class="thumb-tools"><button class="btn-icon" data-action="tool-move" data-i="${i}" data-dir="-1" title="Move left">${icon('up')}</button><button class="btn-icon" data-action="tool-move" data-i="${i}" data-dir="1" title="Move right">${icon('down')}</button>
        <button class="btn-icon danger" data-action="tool-remove" data-i="${i}" title="Remove">${icon('trash')}</button></div></div>`).join('')}
        <div class="thumb add" data-action="tool-add">${icon('plus', 'icon-lg')}<div class="small">Add PDF</div></div></div>`;
    if (t === 'split' || t === 'pdf2img' || t === 'pdf2word') {
      const n = this.docs[0] ? this.docs[0].numPages : 0;
      const sel = t === 'split';
      return `<div class="small text-muted mb-2">${esc(this.files[0].name)} · ${n} page(s)${sel ? ' · click pages to select them for "Extract selected pages"' : ''}</div>
        <div class="thumb-grid">${Array.from({ length: n }, (_, k) => `<div class="thumb page ${sel && this.selected.has(k + 1) ? 'sel' : ''}" ${sel ? `data-action="tool-select-page" data-p="${k + 1}"` : ''}>
        <div class="thumb-img" data-thumb="0:${k + 1}"></div><div class="small">Page ${k + 1}</div></div>`).join('')}</div>`;
    }
    if (t === 'img2pdf' || t === 'img2word') return `<div class="thumb-grid">${this.files.map((f, i) => `<div class="thumb">
        <div class="thumb-img"><img src="${this.thumbUrl(f)}"></div><div class="thumb-name">${i + 1}. ${esc(f.name)}</div>
        <div class="thumb-tools"><button class="btn-icon" data-action="tool-move" data-i="${i}" data-dir="-1">${icon('up')}</button><button class="btn-icon" data-action="tool-move" data-i="${i}" data-dir="1">${icon('down')}</button>
        <button class="btn-icon danger" data-action="tool-remove" data-i="${i}">${icon('trash')}</button></div></div>`).join('')}
        <div class="thumb add" data-action="tool-add">${icon('plus', 'icon-lg')}<div class="small">Add image</div></div></div>`;
    if (t === 'word2pdf') return `<div class="d-flex align-items-center gap-3 p-3 border rounded"><div class="tool-ico" style="--c:#2563eb">${icon('file')}</div>
      <div><div class="fw-semibold">${esc(this.files[0].name)}</div><div class="small text-muted">${kb(this.files[0].size)}</div></div></div><div id="wordPreview" class="word-preview mt-3"></div>`;
    return '';
  },
  thumbUrl(f) { return f._url || (f._url = URL.createObjectURL(f)); },
  /* right panel: options */
  options() {
    const t = this.tab;
    if (t === 'resize') return `<div class="row g-2">
        <div class="col-6"><label class="small fw-semibold">Aspect ratio</label><select class="form-select form-select-sm" id="tAspect">
          <option value="free">Free</option><option value="orig">Original</option><option value="1">1:1 (square)</option><option value="1.3333">4:3</option>
          <option value="0.75">3:4</option><option value="1.7778">16:9</option><option value="0.7778">Passport 3.5 × 4.5 cm</option><option value="0.8">Photo 4 × 5</option></select></div>
        <div class="col-6 d-flex align-items-end"><button class="btn btn-sm btn-outline-secondary w-100" data-action="tool-reset-crop">Reset crop</button></div>
        <div class="col-4"><label class="small fw-semibold">Width (px)</label><input class="form-control form-control-sm" type="number" id="tW" min="1"></div>
        <div class="col-4"><label class="small fw-semibold">Height (px)</label><input class="form-control form-control-sm" type="number" id="tH" min="1"></div>
        <div class="col-4 d-flex align-items-end"><div class="form-check"><input class="form-check-input" type="checkbox" id="tLock" checked><label class="form-check-label small" for="tLock">Keep ratio</label></div></div>
        <div class="col-4"><label class="small fw-semibold">Resolution</label><select class="form-select form-select-sm" id="tDpi">${[72, 96, 150, 200, 300, 600].map(x => `<option ${x === 300 ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div class="col-4"><label class="small fw-semibold">Format</label><select class="form-select form-select-sm" id="tFmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div>
        <div class="col-4"><label class="small fw-semibold">Quality</label><input type="range" class="form-range" id="tQ" min="10" max="100" value="90"></div>
        <div class="col-12"><label class="small fw-semibold">Compress to at most (KB, optional)</label><input class="form-control form-control-sm" type="number" id="tMaxKb" placeholder="e.g. 50 for online forms"></div>
        <div class="col-12 small text-muted" id="tPrint"></div></div>`;
    if (t === 'merge') return `<h6>Merge options</h6><p class="small text-muted">Files are joined in the order shown. Use the arrows to reorder.</p>
      <label class="small fw-semibold">Output file name</label><input class="form-control form-control-sm" id="tName" value="merged">`;
    if (t === 'split') return `<h6>Split mode</h6>
      <div class="list-group mb-2">
        <label class="list-group-item"><input class="form-check-input me-2" type="radio" name="tSplit" value="ranges" checked> Split by ranges</label>
        <label class="list-group-item"><input class="form-check-input me-2" type="radio" name="tSplit" value="extract"> Extract selected pages into one PDF</label>
        <label class="list-group-item"><input class="form-check-input me-2" type="radio" name="tSplit" value="each"> Every page as a separate PDF</label></div>
      <label class="small fw-semibold">Ranges (for "Split by ranges")</label><input class="form-control form-control-sm" id="tRanges" placeholder="e.g. 1-3, 4-6, 7">
      <div class="form-text">Each range becomes its own PDF.</div>
      <div class="d-flex gap-2 mt-2"><button class="btn btn-sm btn-outline-secondary" data-action="tool-select-all">Select all pages</button><button class="btn btn-sm btn-outline-secondary" data-action="tool-select-none">Select none</button></div>
      <div class="small mt-1 text-muted">${this.selected.size} page(s) selected</div>`;
    if (t === 'pdf2img') return `<div class="row g-2"><div class="col-6"><label class="small fw-semibold">Resolution (DPI)</label><select class="form-select form-select-sm" id="tDpi">${[72, 100, 150, 200, 300].map(x => `<option ${x === 150 ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="col-6"><label class="small fw-semibold">Pages (empty = all)</label><input class="form-control form-control-sm" id="tPages" placeholder="e.g. 1-3,5"></div>
      <div class="col-12"><label class="small fw-semibold">JPG quality</label><input type="range" class="form-range" id="tQ" min="30" max="100" value="90"></div></div>`;
    if (t === 'img2pdf' || t === 'img2word') return `<div class="row g-2">${t === 'img2pdf' ? `<div class="col-6"><label class="small fw-semibold">Page size</label><select class="form-select form-select-sm" id="tPage"><option value="a4">A4</option><option value="letter">Letter</option><option value="fit">Same as image</option></select></div>
      <div class="col-6"><label class="small fw-semibold">Margin (mm)</label><input class="form-control form-control-sm" type="number" id="tMargin" value="10"></div>` : ''}
      <div class="col-12"><label class="small fw-semibold">Output file name</label><input class="form-control form-control-sm" id="tName" value="images"></div></div>`;
    if (t === 'pdf2word') return `<h6>Conversion</h6>
      <div class="list-group"><label class="list-group-item"><input class="form-check-input me-2" type="radio" name="tMode" id="tm1" value="text" checked> Editable text (layout simplified)</label>
      <label class="list-group-item"><input class="form-check-input me-2" type="radio" name="tMode" id="tm2" value="image"> Exact look (each page as a picture)</label></div>
      <div class="form-text">Scanned PDFs have no text layer; use "Exact look" for them.</div>`;
    if (t === 'word2pdf') return `<p class="small text-muted mb-0">Text, headings, lists, tables and pictures are converted. Complex layouts (text boxes, columns) are simplified.</p>`;
    return '';
  },
  outHtml() {
    if (!this.out.length) return '';
    const d = this.def();
    return `<div class="card tool-result"><div class="card-body text-center">
      <div class="tool-ico mx-auto" style="--c:#16a34a">${icon('check')}</div><h5 class="mt-2">${this.out.length === 1 ? 'Your file is ready' : `${this.out.length} files are ready`}</h5>
      <button class="btn btn-lg w-100 tool-btn" style="--c:${d.c}" data-action="tool-download-all">${icon('download')} Download${this.out.length > 1 ? ' all (.zip)' : ''}</button>
      <div class="d-flex gap-2 justify-content-center mt-2"><button class="btn btn-sm btn-outline-success" data-action="tool-save-fm">${icon('folder')} Save to File Manager</button>
      <button class="btn btn-sm btn-outline-secondary" data-action="tool-clear">${icon('refresh')} Start over</button></div></div>
      <div class="list-group list-group-flush">${this.out.map((o, i) => `<div class="list-group-item d-flex gap-2 align-items-center">
        ${/^image\//.test(o.blob.type) ? `<img src="${o.url || (o.url = URL.createObjectURL(o.blob))}" style="width:48px;height:48px;object-fit:cover" class="border">` : `<span class="text-primary">${icon('file', 'icon-lg')}</span>`}
        <div class="flex-grow-1 text-start"><div class="small fw-semibold text-truncate" style="max-width:220px">${esc(o.name)}</div><div class="small text-muted">${kb(o.blob.size)}${o.info ? ' · ' + esc(o.info) : ''}</div></div>
        ${/pdf/.test(o.blob.type) ? `<button class="btn-icon" data-action="tool-open" data-i="${i}" title="Open">${icon('open')}</button>` : ''}
        <button class="btn-icon" data-action="tool-download" data-i="${i}" title="Download">${icon('download')}</button></div>`).join('')}</div></div>`;
  },
  refresh() { const m = document.getElementById('main'); if (m) { m.innerHTML = this.view(); this.afterRender(); } },
  afterRender() {
    if (this.tab === 'resize' && this.img) {
      this.drawCrop();
      const w = document.getElementById('tW'), h = document.getElementById('tH');
      if (w && !w.value) { w.value = Math.round(this.crop.w); h.value = Math.round(this.crop.h); }
      this.updatePrintInfo();
    }
    this.renderThumbs();
    if (this.tab === 'word2pdf' && this.files[0]) this.previewWord();
  },
  async renderThumbs() {
    const els = [...document.querySelectorAll('[data-thumb]')];
    for (const el of els) {
      const [fi, p] = el.dataset.thumb.split(':').map(Number);
      const key = `${fi}:${p}:${this.files[fi] && this.files[fi].name}`;
      if (!this.thumbs[key]) {
        const doc = this.docs[fi];
        if (!doc) continue;
        try {
          const page = await doc.getPage(p);
          const vp0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 150 / vp0.width });
          const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: g, viewport: vp }).promise;
          this.thumbs[key] = c.toDataURL('image/jpeg', 0.8);
        } catch (e) { console.warn(e); continue; }
      }
      if (el.isConnected) el.innerHTML = `<img src="${this.thumbs[key]}">`;
    }
  },
  async previewWord() {
    const box = document.getElementById('wordPreview');
    if (!box) return;
    try {
      await loadScript('lib/mammoth.browser.min.js');
      const res = await window.mammoth.convertToHtml({ arrayBuffer: await this.files[0].arrayBuffer() });
      box.innerHTML = res.value;
    } catch (e) { box.textContent = 'Preview not available: ' + e.message; }
  },

  async setFiles(files) {
    const d = this.def();
    if (!d) return;
    const ok = files.filter(f => d.accept === 'application/pdf' ? /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)
      : d.accept === 'image/*' ? /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name) : /\.docx$/i.test(f.name));
    if (ok.length < files.length) toast(`${files.length - ok.length} file(s) skipped: this tool needs ${d.accept === 'image/*' ? 'images' : d.accept === '.docx' ? 'Word .docx files' : 'PDF files'}.`, 'warning');
    if (!ok.length) return;
    this.files = d.multi ? this.files.concat(ok) : ok.slice(0, 1);
    if (!d.multi) { this.docs = []; this.selected = new Set(); }
    this.out = [];
    if (d.accept === 'application/pdf') {
      const lib = await pdfjs();
      for (let i = 0; i < this.files.length; i++) {
        if (!this.docs[i]) this.docs[i] = await lib.getDocument({ data: new Uint8Array(await this.files[i].arrayBuffer()) }).promise;
      }
    }
    if (this.tab === 'resize') {
      this.img = await loadImage(this.files[0]);
      this.crop = { x: 0, y: 0, w: this.img.naturalWidth, h: this.img.naturalHeight };
    }
    this.refresh();
  },
  clear() { this.files = []; this.docs = []; this.out = []; this.img = null; this.selected = new Set(); this.refresh(); },
  move(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= this.files.length) return;
    [this.files[i], this.files[j]] = [this.files[j], this.files[i]];
    [this.docs[i], this.docs[j]] = [this.docs[j], this.docs[i]];
    this.out = []; this.refresh();
  },
  remove(i) { this.files.splice(i, 1); this.docs.splice(i, 1); this.out = []; this.refresh(); },
  vaultPicker() {
    const d = this.def();
    const docs = Store.documents().filter(x => d.accept === 'application/pdf' ? /\.pdf$/i.test(x.name) : d.accept === 'image/*' ? /\.(jpe?g|png|webp|gif|bmp)$/i.test(x.name) : /\.docx$/i.test(x.name));
    showModal(`<div class="modal-header"><h5 class="modal-title">${icon('folder')} Choose from Document Vault</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body">${docs.length ? `<div class="list-group">${docs.map(x => `<label class="list-group-item d-flex gap-2 align-items-center">
        <input class="form-check-input" type="${d.multi ? 'checkbox' : 'radio'}" name="vpick" value="${x.id}"><span class="flex-grow-1"><b class="small">${esc(x.name)}</b>
        <div class="small text-muted text-truncate">${esc(x.section_name || 'Not linked')} · ${esc(shorten(x.e_title || x.e_body || '', 80))}</div></span></label>`).join('')}</div>`
        : '<div class="text-muted">No suitable files in the vault.</div>'}</div>
      <div class="modal-footer"><button class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" data-action="tool-vault-use">Use selected</button></div>`);
  },
  async useVault() {
    const ids = [...document.querySelectorAll('[name=vpick]:checked')].map(x => +x.value);
    const files = [];
    for (const id of ids) {
      const d = Store.document(id);
      try { const b = await Store.getFile(d); files.push(new File([b], d.name, { type: b.type || d.mime })); } catch (e) { toast(e.message, 'danger'); }
    }
    modal.hide();
    if (files.length) await this.setFiles(files);
  },

  /* ----- crop canvas ----- */
  drawCrop() {
    const c = document.getElementById('cropCanvas');
    if (!c || !this.img) return;
    const W = this.img.naturalWidth, H = this.img.naturalHeight, k = Math.min(1, 900 / Math.max(W, H));
    c.width = Math.round(W * k); c.height = Math.round(H * k);
    const g = c.getContext('2d');
    g.drawImage(this.img, 0, 0, c.width, c.height);
    const r = this.crop;
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(0, 0, c.width, r.y * k); g.fillRect(0, (r.y + r.h) * k, c.width, c.height);
    g.fillRect(0, r.y * k, r.x * k, r.h * k); g.fillRect((r.x + r.w) * k, r.y * k, c.width, r.h * k);
    g.strokeStyle = '#ffd400'; g.lineWidth = 2; g.strokeRect(r.x * k, r.y * k, r.w * k, r.h * k);
    c._k = k;
    const info = document.getElementById('cropInfo');
    if (info) info.textContent = `Original ${W} × ${H}px · crop ${Math.round(r.w)} × ${Math.round(r.h)}px · file ${kb(this.files[0].size)}`;
  },
  aspect() {
    const v = (document.getElementById('tAspect') || {}).value || 'free';
    if (v === 'free') return null;
    if (v === 'orig') return this.img.naturalWidth / this.img.naturalHeight;
    return +v;
  },
  applyAspectToCrop() {
    const a = this.aspect();
    if (!a || !this.img) return;
    const W = this.img.naturalWidth, H = this.img.naturalHeight;
    let w = W, h = W / a;
    if (h > H) { h = H; w = H * a; }
    this.crop = { x: (W - w) / 2, y: (H - h) / 2, w, h };
    this.drawCrop(); this.syncSizeFromCrop();
  },
  syncSizeFromCrop() {
    const w = document.getElementById('tW'), h = document.getElementById('tH');
    if (w && h) { w.value = Math.round(this.crop.w); h.value = Math.round(this.crop.h); }
    this.updatePrintInfo();
  },
  updatePrintInfo() {
    const w = +(document.getElementById('tW') || {}).value, h = +(document.getElementById('tH') || {}).value, dpi = +(document.getElementById('tDpi') || {}).value || 300;
    const el = document.getElementById('tPrint');
    if (el && w && h) el.textContent = `Print size at ${dpi} DPI: ${(w / dpi * 2.54).toFixed(2)} × ${(h / dpi * 2.54).toFixed(2)} cm (${(w / dpi).toFixed(2)} × ${(h / dpi).toFixed(2)} in)`;
  },
  cropMouse(ev, phase) {
    const c = ev.target, k = c._k || 1, rect = c.getBoundingClientRect();
    const sx = c.width / rect.width;
    const x = Math.max(0, Math.min(c.width, (ev.clientX - rect.left) * sx)) / k, y = Math.max(0, Math.min(c.height, (ev.clientY - rect.top) * sx)) / k;
    if (phase === 'down') { this.drag = { x, y }; return; }
    if (!this.drag) return;
    let w = x - this.drag.x, h = y - this.drag.y;
    const a = this.aspect();
    if (a) { const sw = Math.sign(w) || 1, sh = Math.sign(h) || 1; if (Math.abs(w) / a > Math.abs(h)) h = sh * Math.abs(w) / a; else w = sw * Math.abs(h) * a; }
    let rx = w < 0 ? this.drag.x + w : this.drag.x, ry = h < 0 ? this.drag.y + h : this.drag.y;
    w = Math.abs(w); h = Math.abs(h);
    const W = this.img.naturalWidth, H = this.img.naturalHeight;
    if (rx + w > W) w = W - rx; if (ry + h > H) h = H - ry;
    if (w > 4 && h > 4) { this.crop = { x: rx, y: ry, w, h }; this.drawCrop(); }
    if (phase === 'up') { this.drag = null; this.syncSizeFromCrop(); }
  },

  /* ----- run the selected tool ----- */
  async run() {
    if (!this.files.length) return toast('Choose a file first.', 'warning');
    const t = this.tab;
    this.out = [];
    if (t === 'resize') await this.runResize();
    if (t === 'merge') await this.runMerge();
    if (t === 'split') await this.runSplit();
    if (t === 'pdf2img') await this.runPdf2Img();
    if (t === 'img2pdf') await this.runImg2Pdf();
    if (t === 'img2word') await this.runImg2Word();
    if (t === 'pdf2word') await this.runPdf2Word();
    if (t === 'word2pdf') await this.runWord2Pdf();
    document.getElementById('toolOut').innerHTML = this.outHtml();
    toast(`${this.out.length} file(s) ready.`);
  },
  async runResize() {
    const w = Math.max(1, Math.round(+document.getElementById('tW').value)), h = Math.max(1, Math.round(+document.getElementById('tH').value));
    const fmt = document.getElementById('tFmt').value, dpi = +document.getElementById('tDpi').value;
    let q = +document.getElementById('tQ').value / 100;
    const maxKb = +document.getElementById('tMaxKb').value || 0;
    const r = this.crop;
    const draw = (cw, ch) => {
      const c = document.createElement('canvas'); c.width = cw; c.height = ch;
      const g = c.getContext('2d');
      if (fmt === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); }
      g.imageSmoothingQuality = 'high';
      g.drawImage(this.img, r.x, r.y, r.w, r.h, 0, 0, cw, ch);
      return c;
    };
    let cw = w, ch = h, c = draw(cw, ch), blob = await canvasToBlob(c, fmt, q);
    if (maxKb && fmt !== 'image/png') {
      const limit = maxKb * 1024;
      for (let pass = 0; pass < 12 && blob.size > limit; pass++) {
        let lo = 0.05, hi = q, best = null;
        for (let i = 0; i < 8; i++) {
          const mid = (lo + hi) / 2, b = await canvasToBlob(c, fmt, mid);
          if (b.size <= limit) { best = b; lo = mid; } else hi = mid;
        }
        if (best) { blob = best; break; }
        cw = Math.round(cw * 0.85); ch = Math.round(ch * 0.85); c = draw(cw, ch); blob = await canvasToBlob(c, fmt, q);
      }
    } else if (maxKb && blob.size > maxKb * 1024) {
      for (let i = 0; i < 15 && blob.size > maxKb * 1024; i++) { cw = Math.round(cw * 0.85); ch = Math.round(ch * 0.85); c = draw(cw, ch); blob = await canvasToBlob(c, fmt); }
    }
    if (fmt === 'image/jpeg') blob = await setJpegDpi(blob, dpi);
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[fmt];
    this.out.push({ name: `${baseNameOf(this.files[0].name)}_${cw}x${ch}.${ext}`, blob, info: `${cw} × ${ch}px${fmt === 'image/jpeg' ? `, ${dpi} DPI` : ''}${maxKb && blob.size > maxKb * 1024 ? ' (could not reach the size limit)' : ''}` });
  },
  pageList(spec, total) {
    if (!spec.trim()) return Array.from({ length: total }, (_, i) => i + 1);
    const set = new Set();
    spec.split(',').forEach(p => {
      const m = p.trim().match(/^(\d+)(?:-(\d+))?$/);
      if (m) for (let i = +m[1]; i <= +(m[2] || m[1]); i++) if (i >= 1 && i <= total) set.add(i);
    });
    return [...set].sort((a, b) => a - b);
  },
  async runPdf2Img() {
    const lib = await pdfjs();
    const pdf = await lib.getDocument({ data: await blobToBytes(this.files[0]) }).promise;
    const dpi = +document.getElementById('tDpi').value, q = +document.getElementById('tQ').value / 100;
    for (const p of this.pageList(document.getElementById('tPages').value, pdf.numPages)) {
      const page = await pdf.getPage(p);
      const vp = page.getViewport({ scale: dpi / 72 });
      const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: g, viewport: vp }).promise;
      const blob = await setJpegDpi(await canvasToBlob(c, 'image/jpeg', q), dpi);
      this.out.push({ name: `${baseNameOf(this.files[0].name)}_page${p}.jpg`, blob, info: `${c.width} × ${c.height}px` });
    }
  },
  async runMerge() {
    if (this.files.length < 2) throw new Error('Add at least two PDF files to merge.');
    await loadScript('lib/pdf-lib.min.js');
    const { PDFDocument } = window.PDFLib;
    const out = await PDFDocument.create();
    let pages = 0;
    for (const f of this.files) {
      const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      const copied = await out.copyPages(src, src.getPageIndices());
      copied.forEach(p => out.addPage(p));
      pages += copied.length;
    }
    this.out.push({ name: `${document.getElementById('tName').value || 'merged'}.pdf`, blob: new Blob([await out.save()], { type: 'application/pdf' }), info: `${this.files.length} files, ${pages} pages` });
  },
  async runSplit() {
    await loadScript('lib/pdf-lib.min.js');
    const { PDFDocument } = window.PDFLib;
    const src = await PDFDocument.load(await this.files[0].arrayBuffer(), { ignoreEncryption: true });
    const total = src.getPageCount(), base = baseNameOf(this.files[0].name);
    const mode = document.querySelector('[name=tSplit]:checked').value;
    let groups = [];
    if (mode === 'each') groups = Array.from({ length: total }, (_, i) => [i + 1]);
    else if (mode === 'extract') {
      if (!this.selected.size) throw new Error('Click the pages you want in the preview first.');
      groups = [[...this.selected].sort((a, b) => a - b)];
    } else {
      const spec = document.getElementById('tRanges').value.trim();
      if (!spec) throw new Error('Type the ranges, e.g. 1-3, 4-6.');
      groups = spec.split(',').map(r => this.pageList(r, total)).filter(g => g.length);
      if (!groups.length) throw new Error('No valid pages in those ranges.');
    }
    for (const g of groups) {
      const doc = await PDFDocument.create();
      (await doc.copyPages(src, g.map(p => p - 1))).forEach(p => doc.addPage(p));
      const label = g.length === 1 ? `page${g[0]}` : mode === 'extract' ? 'selected_pages' : `pages${g[0]}-${g[g.length - 1]}`;
      this.out.push({ name: `${base}_${label}.pdf`, blob: new Blob([await doc.save()], { type: 'application/pdf' }), info: `${g.length} page(s)` });
    }
  },
  async imageAsJpegOrPng(file) {
    if (/^image\/(jpeg|png)$/.test(file.type)) return { bytes: await blobToBytes(file), type: file.type };
    const img = await loadImage(file);
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0);
    return { bytes: await blobToBytes(await canvasToBlob(c, 'image/jpeg', 0.92)), type: 'image/jpeg' };
  },
  async runImg2Pdf() {
    await loadScript('lib/pdf-lib.min.js');
    const { PDFDocument } = window.PDFLib;
    const doc = await PDFDocument.create();
    const size = document.getElementById('tPage').value, mm = Math.max(0, +document.getElementById('tMargin').value || 0) * 72 / 25.4;
    for (const f of this.files) {
      const { bytes, type } = await this.imageAsJpegOrPng(f);
      const im = type === 'image/png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
      let pw, ph;
      if (size === 'fit') { pw = im.width * 0.75 + 2 * mm; ph = im.height * 0.75 + 2 * mm; }
      else { [pw, ph] = size === 'a4' ? [595.28, 841.89] : [612, 792]; if (im.width > im.height) [pw, ph] = [ph, pw]; }
      const page = doc.addPage([pw, ph]);
      const k = Math.min((pw - 2 * mm) / im.width, (ph - 2 * mm) / im.height);
      const w = im.width * k, h = im.height * k;
      page.drawImage(im, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
    }
    const bytes = await doc.save();
    this.out.push({ name: `${document.getElementById('tName').value || 'images'}.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }), info: `${this.files.length} page(s)` });
  },
  async runImg2Word() {
    const D = window.docx, children = [];
    for (const f of this.files) {
      const { bytes, type } = await this.imageAsJpegOrPng(f);
      const img = await loadImage(new Blob([bytes], { type }));
      const k = Math.min(1, 600 / img.naturalWidth, 860 / img.naturalHeight);
      children.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.ImageRun({ type: type === 'image/png' ? 'png' : 'jpg', data: bytes, transformation: { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) } })] }));
    }
    const doc = new D.Document({ sections: [{ properties: { page: { margin: { top: 720, bottom: 720, left: 720, right: 720 } } }, children }] });
    this.out.push({ name: `${document.getElementById('tName').value || 'images'}.docx`, blob: await D.Packer.toBlob(doc), info: `${this.files.length} picture(s)` });
  },
  async runPdf2Word() {
    const lib = await pdfjs();
    const pdf = await lib.getDocument({ data: await blobToBytes(this.files[0]) }).promise;
    const mode = document.querySelector('[name=tMode]:checked').value;
    const D = window.docx, children = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      if (mode === 'image') {
        const vp = page.getViewport({ scale: 2 });
        const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        await page.render({ canvasContext: g, viewport: vp }).promise;
        const bytes = await blobToBytes(await canvasToBlob(c, 'image/jpeg', 0.9));
        const w = 620, h = Math.round(620 * vp.height / vp.width);
        children.push(new D.Paragraph({ pageBreakBefore: p > 1, children: [new D.ImageRun({ type: 'jpg', data: bytes, transformation: { width: w, height: h } })] }));
        continue;
      }
      const tc = await page.getTextContent();
      const lines = [];
      tc.items.filter(it => it.str !== undefined).forEach(it => {
        const y = it.transform[5], x = it.transform[4], size = Math.abs(it.transform[3]) || it.height || 10;
        let ln = lines.find(l => Math.abs(l.y - y) < size * 0.5);
        if (!ln) lines.push(ln = { y, size, items: [] });
        ln.items.push({ x, str: it.str, w: it.width });
        ln.size = Math.max(ln.size, size);
      });
      lines.sort((a, b) => b.y - a.y);
      const sizes = lines.map(l => l.size).sort((a, b) => a - b);
      const body = sizes[Math.floor(sizes.length / 2)] || 10;
      let para = null, prevY = null, first = true;
      const flush = () => {
        if (!para) return;
        const heading = para.size > body * 1.25;
        children.push(new D.Paragraph({ pageBreakBefore: first && p > 1, spacing: { after: 120 },
          children: [new D.TextRun({ text: para.text.replace(/\s+/g, ' ').trim(), bold: heading, size: Math.round(Math.min(Math.max(para.size, 8), 28) * 2) })] }));
        first = false; para = null;
      };
      lines.forEach(l => {
        l.items.sort((a, b) => a.x - b.x);
        let text = '', lastEnd = null;
        l.items.forEach(it => { if (lastEnd !== null && it.x - lastEnd > l.size * 0.15 && !text.endsWith(' ')) text += ' '; text += it.str; lastEnd = it.x + (it.w || 0); });
        if (!text.trim()) return;
        const gap = prevY === null ? 0 : prevY - l.y;
        if (!para || gap > l.size * 1.8 || Math.abs(l.size - para.size) > 1.5) { flush(); para = { text, size: l.size }; }
        else para.text += (para.text.endsWith('-') ? '' : ' ') + text;
        prevY = l.y;
      });
      flush();
      if (first && p > 1) children.push(new D.Paragraph({ pageBreakBefore: true, children: [] }));
    }
    if (!children.length) children.push(new D.Paragraph({ children: [new D.TextRun('No text found in this PDF. Try "Exact look" mode.')] }));
    const doc = new D.Document({ styles: { default: { document: { run: { font: 'Times New Roman' } } } }, sections: [{ children }] });
    this.out.push({ name: `${baseNameOf(this.files[0].name)}.docx`, blob: await D.Packer.toBlob(doc), info: `${pdf.numPages} page(s), ${mode === 'image' ? 'pictures' : 'editable text'}` });
  },
  async runWord2Pdf() {
    await loadScript('lib/mammoth.browser.min.js');
    await loadScript('lib/html-to-pdfmake.js');
    const res = await window.mammoth.convertToHtml({ arrayBuffer: await this.files[0].arrayBuffer() });
    const content = window.htmlToPdfmake(res.value || '<p></p>', { window, defaultStyles: { h1: { fontSize: 18, bold: true, marginBottom: 6 }, h2: { fontSize: 15, bold: true, marginBottom: 5 }, h3: { fontSize: 13, bold: true, marginBottom: 4 }, p: { margin: [0, 0, 0, 6] } } });
    const fit = (node, inTable) => {   // keep pictures inside the page / table cell
      if (Array.isArray(node)) return node.forEach(n => fit(n, inTable));
      if (node && typeof node === 'object') {
        if (node.image) { node.fit = inTable ? [160, 220] : [480, 680]; delete node.width; delete node.height; }
        Object.entries(node).forEach(([k, v]) => typeof v === 'object' && fit(v, inTable || k === 'table'));
      }
    };
    fit(content);
    const blob = await new Promise((r, rej) => { try { pdfMake.createPdf({ pageSize: 'A4', pageMargins: [50, 50, 50, 50], defaultStyle: { font: 'Serif', fontSize: 11 }, content }, null, PDF_FONTS).getBlob(r); } catch (e) { rej(e); } });
    this.out.push({ name: `${baseNameOf(this.files[0].name)}.pdf`, blob, info: res.messages && res.messages.length ? `${res.messages.length} conversion note(s)` : '' });
  },
  async downloadAll() {
    if (this.out.length === 1) return downloadBlob(this.out[0].blob, this.out[0].name);
    const zip = new JSZip();
    this.out.forEach(o => zip.file(o.name, o.blob));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'converted_files.zip');
  },
  async saveToFileManager() {
    const s = Store.sectionByKey('files');
    for (const o of this.out) {
      const f = { title: o.name, ftype: 'Converted', details: `Created with Document Tools (${o.info || ''})` };
      const id = Store.saveEntry({ section_id: s.id, title: f.title, category: f.ftype, body: f.details, fields: f, year: new Date().getFullYear(), tags: 'Document Tools', show_in_cv: 0, position: 'top' });
      await Store.addDocument(new File([o.blob], o.name, { type: o.blob.type }), id);
    }
    toast(`${this.out.length} file(s) saved to the File Manager.`);
  },
};
