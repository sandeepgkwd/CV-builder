/* =====================================================================
   export.js — renders the CV model as
     1) HTML (on-screen preview + browser print)
     2) Word .docx (docx.js)
     3) PDF (pdfmake, Liberation Serif = Times-compatible font)
   ===================================================================== */
'use strict';

const CV_COLORS = { blue: '1F4E9A', green: '2E7D32', grey: '555555', link: '0563C1' };

function downloadBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function contactLines(p) {
  return [...p.header, ...p.links].filter(([k, v]) => k && v).map(([k, v]) => [k, String(v).replace(/\n/g, ', ')]);
}
function declDateText(model) {
  const d = model.opts.declDate ? new Date(model.opts.declDate) : new Date();
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/* ============================ HTML ============================ */
function runsHtml(runs) {
  return runs.map(r => {
    let t = esc(r.text);
    if (r.link) t = `<a href="${esc(r.link)}" target="_blank" rel="noopener">${t}</a>`;
    if (r.bold) t = `<b>${t}</b>`;
    if (r.italic) t = `<i>${t}</i>`;
    return t;
  }).join('');
}
function renderCvHtml(model) {
  const p = model.profile, o = model.opts;
  const h = [];
  h.push('<div class="cv-doc" style="font-size:' + (o.fontSize || 11) + 'pt">');
  if (o.header) {
  h.push('<div class="cv-head"><div class="cv-head-text">');
  h.push('<div class="cv-title">CURRICULUM VITAE</div>');
  h.push(`<div class="cv-name">${esc(p.name)}</div>`);
  if (p.degrees) h.push(`<div class="cv-degrees">[${esc(p.degrees)}]</div>`);
  h.push('<div class="cv-contact">' + contactLines(p).map(([k, v]) => `<div><b>${esc(k)}:</b> ${runsHtml(toRuns(v, { boldNames: false }))}</div>`).join('') + '</div>');
  h.push('</div>');
  if (o.includePhoto && p.photo) h.push(`<img class="cv-photo" src="${p.photo}" alt="Photo">`);
  h.push('</div>');
  }
  for (const b of model.blocks) {
    if (b.type === 'heading') h.push(`<h2 class="cv-h1"><span>${esc(b.num)}</span> ${esc(b.text)}</h2>`);
    else if (b.type === 'subheading') h.push(`<h3 class="cv-h2"><span>${esc(b.num)}</span> ${esc(b.text)}</h3>`);
    else if (b.type === 'cat') h.push(`<div class="cv-cat">${esc(b.text)}</div>`);
    else if (b.type === 'para') h.push(`<p class="cv-para">${runsHtml(b.runs)}</p>`);
    else if (b.type === 'item') {
      h.push(`<div class="cv-item"><div class="cv-num">${esc(b.num)}</div><div class="cv-item-body">`);
      if (b.title) h.push(`<div>${runsHtml(b.title)}</div>`);
      b.lines.forEach(l => h.push(`<div>${runsHtml(l)}</div>`));
      h.push('</div></div>');
    } else if (b.type === 'labeled') {
      h.push('<table class="cv-labeled">' + b.rows.map(r => `<tr><td class="lbl">${esc(r.label)}</td><td>${r.lines.map(l => `<div>${runsHtml(l)}</div>`).join('')}</td></tr>`).join('') + '</table>');
    } else if (b.type === 'kv') {
      h.push('<table class="cv-kv">' + b.rows.map(([k, v]) => `<tr><td class="lbl">${esc(k)}</td><td>${runsHtml(v)}</td></tr>`).join('') + '</table>');
    } else if (b.type === 'summary') {
      h.push(`<div class="cv-sum-name">Name: ${esc(p.name)}</div>`);
      h.push('<table class="cv-summary"><thead><tr>' + b.header.map(x => `<th>${esc(x)}</th>`).join('') + '</tr></thead><tbody>' +
        b.rows.map(r => '<tr>' + r.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>');
    }
  }
  if (o.includeDeclaration && p.declaration) {
    h.push(`<p class="cv-para cv-decl">${esc(p.declaration)}</p>`);
    h.push(`<div class="cv-sign"><div>Place: ${esc(p.place || '')}<br>Date: ${esc(declDateText(model))}</div><div class="cv-sign-name">${esc(p.name)}</div></div>`);
  }
  h.push('</div>');
  return h.join('\n');
}
const CV_PRINT_CSS = `
.cv-doc{font-family:"Times New Roman",Times,"Liberation Serif",serif;color:#111;line-height:1.35;max-width:780px;margin:0 auto;overflow-wrap:anywhere}
.cv-head{display:flex;gap:16px;align-items:flex-start;margin-bottom:8px}
.cv-head-text{flex:1}
.cv-title{text-align:center;color:#2E7D32;font-weight:bold;font-size:1.35em;letter-spacing:.5px}
.cv-name{text-align:center;color:#1F4E9A;font-weight:bold;font-size:1.75em}
.cv-degrees{text-align:center;margin-bottom:8px}
.cv-contact div{margin:1px 0}
.cv-contact a,.cv-doc a{color:#0563C1}
.cv-photo{width:110px;height:auto;border:1px solid #ccc}
.cv-h1{color:#1F4E9A;font-size:1.22em;font-weight:bold;border-bottom:1.5px solid #1F4E9A;margin:18px 0 8px;padding-bottom:2px}
.cv-h1 span{margin-right:6px}
.cv-h2{color:#2E7D32;font-size:1.08em;font-weight:bold;margin:12px 0 6px}
.cv-h2 span{margin-right:6px}
.cv-cat{font-weight:bold;font-style:italic;margin:8px 0 4px}
.cv-para{text-align:justify;margin:4px 0 6px}
.cv-item{display:flex;gap:6px;margin:0 0 5px;text-align:justify}
.cv-num{min-width:26px}
.cv-item-body{flex:1}
.cv-labeled,.cv-kv{width:100%;border-collapse:collapse;margin:4px 0}
.cv-labeled td,.cv-kv td{vertical-align:top;padding:3px 6px 6px 0}
.cv-labeled td.lbl{width:110px;font-weight:bold}
.cv-kv td.lbl{width:190px;font-weight:bold}
.cv-sum-name{color:#2E7D32;font-weight:bold;margin:4px 0}
.cv-summary{width:100%;border-collapse:collapse;font-size:.95em}
.cv-summary th,.cv-summary td{border:1px solid #444;padding:3px 5px;vertical-align:top}
.cv-summary th{background:#E8EEF8}
.cv-decl{margin-top:18px}
.cv-sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:18px}
.cv-sign-name{font-weight:bold}
`;
function printCv(model) {
  const w = window.open('', '_blank');
  if (!w) { toast('Allow pop-ups to print the CV.', 'warning'); return; }
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(model.profile.name)} - CV</title>
    <style>${CV_PRINT_CSS} @page{size:A4;margin:16mm} body{margin:0}</style></head><body>${renderCvHtml(model)}</body></html>`);
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 400);
}

/* ============================ WORD (.docx) ============================ */
async function exportDocx(model, filename) {
  const D = window.docx;
  const fs = (model.opts.fontSize || 11) * 2;      // half-points
  const FONT = 'Times New Roman';
  const p = model.profile;
  const tr = (r, extra = {}) => {
    const base = { text: r.text, bold: !!r.bold, italics: !!r.italic, font: FONT, size: fs, ...extra };
    if (r.link) return new D.ExternalHyperlink({ link: r.link, children: [new D.TextRun({ ...base, color: CV_COLORS.link, underline: {} })] });
    return new D.TextRun(base);
  };
  const runs = (rs, extra) => rs.map(r => tr(r, extra));
  const none = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
  const thin = { style: D.BorderStyle.SINGLE, size: 4, color: '444444' };
  const thinBorders = { top: thin, bottom: thin, left: thin, right: thin, insideHorizontal: thin, insideVertical: thin };
  const para = (children, o = {}) => new D.Paragraph({ children, ...o, spacing: { after: 80, line: 276, lineRule: D.LineRuleType.AUTO, ...(o.spacing || {}) } });

  const children = [];
  // ----- header -----
  const head = [];
  head.push(para([new D.TextRun({ text: 'CURRICULUM VITAE', bold: true, font: FONT, size: fs + 6, color: CV_COLORS.green })], { alignment: D.AlignmentType.CENTER, spacing: { after: 40 } }));
  head.push(para([new D.TextRun({ text: p.name || '', bold: true, font: FONT, size: fs + 14, color: CV_COLORS.blue })], { alignment: D.AlignmentType.CENTER, spacing: { after: 40 } }));
  if (p.degrees) head.push(para([new D.TextRun({ text: `[${p.degrees}]`, font: FONT, size: fs })], { alignment: D.AlignmentType.CENTER, spacing: { after: 120 } }));
  contactLines(p).forEach(([k, v]) => head.push(para([new D.TextRun({ text: `${k}: `, bold: true, font: FONT, size: fs - 2 }), ...runs(toRuns(v, { boldNames: false }), { size: fs - 2 })], { spacing: { after: 20 } })));
  const photo = model.opts.includePhoto && p.photo && /^data:image\/(jpe?g|png)/.test(p.photo);
  if (!model.opts.header) { /* section-only export */ } else if (photo) {
    const type = /png/.test(p.photo.slice(0, 20)) ? 'png' : 'jpg';
    const bytes = Uint8Array.from(atob(p.photo.split(',')[1]), c => c.charCodeAt(0));
    const dim = await imageSize(p.photo);
    const w = 105, hgt = Math.round(w * dim.h / dim.w);
    children.push(new D.Table({
      width: { size: 100, type: D.WidthType.PERCENTAGE }, borders: noBorders,
      rows: [new D.TableRow({ children: [
        new D.TableCell({ width: { size: 80, type: D.WidthType.PERCENTAGE }, borders: noBorders, children: head }),
        new D.TableCell({ width: { size: 20, type: D.WidthType.PERCENTAGE }, borders: noBorders, verticalAlign: D.VerticalAlign.TOP,
          children: [new D.Paragraph({ alignment: D.AlignmentType.RIGHT, children: [new D.ImageRun({ type, data: bytes, transformation: { width: w, height: hgt } })] })] }),
      ] })],
    }));
  } else children.push(...head);

  // ----- body -----
  for (const b of model.blocks) {
    if (b.type === 'heading') {
      children.push(para([new D.TextRun({ text: `${b.num}  ${b.text}`, bold: true, font: FONT, size: fs + 4, color: CV_COLORS.blue })],
        { spacing: { before: 260, after: 100 }, keepNext: true, border: { bottom: { color: CV_COLORS.blue, space: 1, style: D.BorderStyle.SINGLE, size: 8 } } }));
    } else if (b.type === 'subheading') {
      children.push(para([new D.TextRun({ text: `${b.num}  ${b.text}`, bold: true, font: FONT, size: fs + 2, color: CV_COLORS.green })], { spacing: { before: 180, after: 80 }, keepNext: true }));
    } else if (b.type === 'cat') {
      children.push(para([new D.TextRun({ text: b.text, bold: true, italics: true, font: FONT, size: fs })], { spacing: { before: 120, after: 60 }, keepNext: true }));
    } else if (b.type === 'para') {
      children.push(para(runs(b.runs), { alignment: D.AlignmentType.JUSTIFIED }));
    } else if (b.type === 'item') {
      const ind = { left: 440, hanging: 440 };
      const first = [new D.TextRun({ text: b.num, font: FONT, size: fs }), new D.TextRun({ children: [new D.Tab()], font: FONT, size: fs })];
      const lines = b.lines.slice();
      if (b.title) first.push(...runs(b.title));
      else if (lines.length) first.push(...runs(lines.shift()));
      const al = [b.title, ...b.lines].some(l => l && l.some(r => r.link)) ? D.AlignmentType.LEFT : D.AlignmentType.JUSTIFIED;
      children.push(para(first, { indent: ind, tabStops: [{ type: D.TabStopType.LEFT, position: 440 }], alignment: al, spacing: { after: lines.length ? 0 : 80, line: 276 } }));
      lines.forEach((l, i) => children.push(para(runs(l), { indent: { left: 440 }, alignment: al, spacing: { after: i === lines.length - 1 ? 80 : 0, line: 276 } })));
    } else if (b.type === 'labeled' || b.type === 'kv') {
      const lw = b.type === 'labeled' ? 18 : 28;
      children.push(new D.Table({
        width: { size: 100, type: D.WidthType.PERCENTAGE }, borders: noBorders,
        rows: b.rows.map(r => new D.TableRow({ cantSplit: b.type === 'kv', children: [
          new D.TableCell({ width: { size: lw, type: D.WidthType.PERCENTAGE }, borders: noBorders,
            children: [para([new D.TextRun({ text: b.type === 'labeled' ? r.label : r[0], bold: true, font: FONT, size: fs })])] }),
          new D.TableCell({ width: { size: 100 - lw, type: D.WidthType.PERCENTAGE }, borders: noBorders,
            children: b.type === 'labeled' ? r.lines.map((l, i) => para(runs(l), { spacing: { after: i === r.lines.length - 1 ? 120 : 0 } })) : [para(runs(r[1]))] }),
        ] })),
      }));
    } else if (b.type === 'summary') {
      children.push(para([new D.TextRun({ text: `Name: ${p.name}`, bold: true, font: FONT, size: fs, color: CV_COLORS.green })]));
      const widths = [7, 25, 13, 55];
      const cell = (t, i, head) => new D.TableCell({
        width: { size: widths[i], type: D.WidthType.PERCENTAGE },
        shading: head ? { type: D.ShadingType.CLEAR, color: 'auto', fill: 'E8EEF8' } : undefined,
        margins: { top: 40, bottom: 40, left: 80, right: 80 },
        children: [new D.Paragraph({ children: [new D.TextRun({ text: t, bold: head, font: FONT, size: fs - 2 })] })],
      });
      children.push(new D.Table({
        width: { size: 100, type: D.WidthType.PERCENTAGE }, borders: thinBorders,
        rows: [new D.TableRow({ tableHeader: true, children: b.header.map((t, i) => cell(t, i, true)) }),
          ...b.rows.map(r => new D.TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, i, false)) }))],
      }));
    }
  }
  if (model.opts.includeDeclaration && p.declaration) {
    children.push(para([new D.TextRun({ text: p.declaration, font: FONT, size: fs })], { spacing: { before: 360, after: 240 }, alignment: D.AlignmentType.JUSTIFIED }));
    children.push(para([new D.TextRun({ text: `Place: ${p.place || ''}`, font: FONT, size: fs })], { spacing: { after: 0 } }));
    children.push(para([new D.TextRun({ text: `Date: ${declDateText(model)}`, font: FONT, size: fs }),
      new D.TextRun({ children: [new D.Tab()] }), new D.TextRun({ text: p.name || '', bold: true, font: FONT, size: fs })],
      { tabStops: [{ type: D.TabStopType.RIGHT, position: 9600 }] }));
  }

  const doc = new D.Document({
    creator: p.name || 'CV Portfolio Manager', title: `${p.name} - Curriculum Vitae`,
    styles: { default: { document: { run: { font: FONT, size: fs } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } },
      footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.RIGHT,
        children: [new D.TextRun({ children: ['pg. ', D.PageNumber.CURRENT], font: FONT, size: 18, color: CV_COLORS.blue })] })] }) },
      children,
    }],
  });
  const blob = await D.Packer.toBlob(doc);
  if (filename) downloadBlob(blob, filename);
  return blob;
}
function imageSize(src) {
  return new Promise(res => { const i = new Image(); i.onload = () => res({ w: i.naturalWidth || 1, h: i.naturalHeight || 1 }); i.onerror = () => res({ w: 3, h: 4 }); i.src = src; });
}

/* ============================ PDF (pdfmake) ============================ */
function pdfDefinition(model) {
  const p = model.profile, fs = model.opts.fontSize || 11;
  const blue = '#' + CV_COLORS.blue, green = '#' + CV_COLORS.green;
  const W = 595.28 - 90;   // A4 width minus margins
  // break long URLs so they wrap inside the column
  const brk = s => s.replace(/([/_?&=-])/g, '$1​');
  const prun = rs => rs.map(r => r.link
    ? { text: brk(r.text), link: r.link, color: '#' + CV_COLORS.link, decoration: 'underline', bold: !!r.bold, italics: !!r.italic }
    : { text: r.text, bold: !!r.bold, italics: !!r.italic });
  const content = [];
  const head = [
    { text: 'CURRICULUM VITAE', alignment: 'center', bold: true, fontSize: fs + 3, color: green },
    { text: p.name || '', alignment: 'center', bold: true, fontSize: fs + 7, color: blue, margin: [0, 2, 0, 0] },
  ];
  if (p.degrees) head.push({ text: `[${p.degrees}]`, alignment: 'center', margin: [0, 2, 0, 8] });
  contactLines(p).forEach(([k, v]) => head.push({ text: [{ text: `${k}: `, bold: true }, ...prun(toRuns(v, { boldNames: false }))], fontSize: fs - 1, margin: [0, 0, 0, 1] }));
  if (!model.opts.header) { /* section-only export */ } else if (model.opts.includePhoto && p.photo && /^data:image\/(jpe?g|png)/.test(p.photo)) {
    content.push({ columns: [{ width: '*', stack: head }, { width: 90, image: p.photo, fit: [90, 120], alignment: 'right' }], columnGap: 12 });
  } else content.push({ stack: head });

  for (const b of model.blocks) {
    if (b.type === 'heading') {
      content.push({ text: `${b.num}  ${b.text}`, bold: true, fontSize: fs + 2, color: blue, margin: [0, 12, 0, 1], headlineLevel: 1 });
      content.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.9, lineColor: blue }], margin: [0, 0, 0, 6] });
    } else if (b.type === 'subheading') {
      content.push({ text: `${b.num}  ${b.text}`, bold: true, fontSize: fs + 1, color: green, margin: [0, 8, 0, 4], headlineLevel: 2 });
    } else if (b.type === 'cat') {
      content.push({ text: b.text, bold: true, italics: true, margin: [0, 6, 0, 3], headlineLevel: 3 });
    } else if (b.type === 'para') {
      content.push({ text: prun(b.runs), alignment: 'justify', margin: [0, 0, 0, 5] });
    } else if (b.type === 'item') {
      const stack = [];
      if (b.title) stack.push({ text: prun(b.title) });
      b.lines.forEach(l => stack.push({ text: prun(l), alignment: l.some(r => r.link) ? 'left' : 'justify' }));
      content.push({ columns: [{ width: 22, text: b.num }, { width: '*', stack }], columnGap: 2, margin: [0, 0, 0, 4] });
    } else if (b.type === 'labeled' || b.type === 'kv') {
      const lw = b.type === 'labeled' ? 80 : 140;
      content.push({
        table: { widths: [lw, '*'], dontBreakRows: b.type === 'kv', body: b.rows.map(r => b.type === 'labeled'
          ? [{ text: r.label, bold: true }, { stack: r.lines.map(l => ({ text: prun(l) })), margin: [0, 0, 0, 5] }]
          : [{ text: r[0], bold: true }, { text: prun(r[1]) }]) },
        layout: 'noBorders', margin: [0, 0, 0, 4],
      });
    } else if (b.type === 'summary') {
      content.push({ text: `Name: ${p.name}`, bold: true, color: green, margin: [0, 0, 0, 4] });
      content.push({
        table: { headerRows: 1, widths: [22, 115, 50, '*'], dontBreakRows: true,
          body: [b.header.map(x => ({ text: x, bold: true, fillColor: '#E8EEF8' })), ...b.rows.map(r => r.map(c => ({ text: c })))] },
        layout: { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => '#444', vLineColor: () => '#444', paddingTop: () => 2, paddingBottom: () => 2 },
        fontSize: fs - 1,
      });
    }
  }
  if (model.opts.includeDeclaration && p.declaration) {
    content.push({ text: p.declaration, alignment: 'justify', margin: [0, 18, 0, 14] });
    content.push({ columns: [{ text: `Place: ${p.place || ''}\nDate: ${declDateText(model)}` }, { text: p.name || '', bold: true, alignment: 'right', margin: [0, 14, 0, 0] }] });
  }
  return {
    pageSize: 'A4', pageMargins: [45, 45, 45, 50],
    info: { title: `${p.name} - Curriculum Vitae`, author: p.name },
    defaultStyle: { font: 'Serif', fontSize: fs, lineHeight: 1.12 },
    footer: cur => ({ text: `pg. ${cur}`, alignment: 'right', margin: [0, 15, 45, 0], fontSize: 9, color: blue }),
    // keep headings with the text that follows them
    pageBreakBefore: (node, following) => !!node.headlineLevel && following.filter(n => !n.headlineLevel && !n.canvas).length === 0,
    content,
  };
}
const PDF_FONTS = {
  Serif: { normal: 'LiberationSerif-Regular.ttf', bold: 'LiberationSerif-Bold.ttf', italics: 'LiberationSerif-Italic.ttf', bolditalics: 'LiberationSerif-BoldItalic.ttf' },
};
function exportPdf(model, filename) {
  return new Promise((resolve, reject) => {
    try {
      const pdf = pdfMake.createPdf(pdfDefinition(model), null, PDF_FONTS);
      pdf.getBlob(blob => { if (filename) downloadBlob(blob, filename); resolve(blob); });
    } catch (e) { reject(e); }
  });
}
