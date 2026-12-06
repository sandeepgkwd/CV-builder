/* =====================================================================
   importcv.js — "Import CV" and the downloadable import template.
   Reads a CV (.docx, .pdf or .txt), recognises the section headings,
   splits each section into entries and adds them after a preview.
   ===================================================================== */
'use strict';

/* heading text → target. Checked in order; the first match wins. */
const IMPORT_HEADINGS = [
  [/^declaration\b/, 'stop'],
  [/^(brief information|summary|at a glance)/, 'skip'],
  [/^(biographical|personal (details|information|profile))/, 'bio'],
  [/^(contact( details| information)?|personal & contact( details)?)$/, 'contact'],
  [/^(profile links|research profiles|online profiles|academic profiles)/, 'links'],
  [/^(citation metrics|research metrics)/, 'skip'],
  [/^(career objective|objective)/, 'objective'],
  [/^(education|educational qualification|academic qualification|qualifications?$)/, 'education'],
  [/^(teaching experience|work experience|professional experience|experience)/, 'experience'],
  [/^positions? held/, 'positions'],
  [/^(additional responsibilit|responsibilities)/, 'responsibilities'],
  [/^(ph\.? ?d\.? ?thesis|thesis (examined|evaluated|supervised))/, 'thesis_examined'],
  [/^(area of speciali[sz]ation|speciali[sz]ation)/, 'specialization'],
  [/^(subjects? (of|in) interest|areas? of interest)/, 'interests'],
  [/^(professional affiliation|professional membership|memberships?$)/, 'affiliations'],
  [/^(awards?|honou?rs)/, 'awards'],
  [/^(ph\.? ?d\.? ?(students|scholars)|research scholars|students guided)/, 'phd_students'],
  [/^(resource person|invited talks?|expert talks?)/, 'resource_person'],
  [/^patents?\b/, 'patents'],
  [/^copyrights?\b/, 'copyrights'],
  [/^book chapters?/, 'chapters'],
  [/^(refer+ed )?(conference proceedings|conference papers?|proceedings)/, 'proceedings'],
  [/^(manuscripts?|under review|under revision)/, 'under_review'],
  [/^((peer.reviewed )?journal (articles|papers|publications)|journals?$)/, 'journals'],
  [/^publications?\b/, 'publications'],
  [/^(paper presentations?|presentations?$)/, 'presentations'],
  [/^(reviewer|technical program committee|tpc\b)/, 'reviewer'],
  [/^salient features/, 'misc:Salient Features of Ph.D. Research'],
  [/^significant contribution/, 'misc:Significant Contribution towards Research'],
  [/^(suitab|what makes you)/, 'misc:Suitability for the Post of Assistant Professor (CS)'],
  [/^miscellaneous$/, 'misc'],
  [/^(projects?$|research projects|funded projects)/, 'projects'],
  [/^products?( developed)?$/, 'products'],
  [/^extra.?curricular/, 'extracurricular'],
  [/^(references?|referees?)$/, 'references'],
  [/^(participated in (conferences|training|events)|participation|conferences attended|training programs?|fdp|workshops?|webinars?|orientation|summer school|online courses?|events$)/, 'events'],
];
/* sub-headings that only set a sub-group (category) inside the current section */
const IMPORT_SUBHEADS = [
  [/^international conferences?/, 'International Conference'],
  [/^national conferences?( & symposium| and symposium)?/, 'National Conference'],
  [/^(fdp|faculty development)/, 'Faculty Development Programme (FDP)'],
  [/^orientation/, 'Orientation Programme'],
  [/^workshops?/, 'Workshop'],
  [/^webinars?/, 'Webinar'],
  [/^summer school/, 'Summer School'],
];

function normHeading(t) {
  return String(t).toLowerCase().replace(/^\s*(?:\d+(?:\.+\d+)*\.*|[ivx]+[.)]|\(?[a-z]\))\s*/, '').replace(/\(\s*\d+\s*\)/g, '').replace(/[:.]+$/, '').replace(/\s+/g, ' ').trim();
}
function matchHeading(text, isHeadingStyle) {
  const raw = String(text).trim();
  if (!raw || raw.length > 95) return null;
  const n = normHeading(raw);
  if (!n || n.split(' ').length > 10) return null;
  if (!isHeadingStyle) {
    const numbered = /^\s*\d+(\.+\d+)*\.+\s*[A-Za-z]/.test(raw) || /^\s*\d+(\.\d+)+\s+[A-Za-z]/.test(raw);
    const bare = n.replace(/\(\s*\d+\s*\)/g, '').replace(/:\s*\d+$/, '');
    if (!numbered && (/[\d,“"”]/.test(bare) || bare.split(' ').length > 6)) return null;   // unnumbered lines must look like a plain heading
    if (/^(attended|completed|received|delivered|worked|working|examiner|member|arranged|organi[sz]ed|the |a |an )/.test(n)) return null;
    if (/^participated/.test(n) && !/^participated in (conferences|training|events)/.test(n)) return null;
    if (/[.,;]\s+[a-z].*[.,;]\s+[a-z]/i.test(n)) return null;          // reads like a sentence
  }
  if (n.split(' ').length <= 5) for (const [re, key] of IMPORT_SUBHEADS) if (re.test(n)) return { sub: key };
  for (const [re, key] of IMPORT_HEADINGS) if (re.test(n)) return { key };
  return null;
}

/* ---------- reading the file into lines ---------- */
async function readCvLines(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.docx')) {
    await loadScript('lib/mammoth.browser.min.js');
    const res = await window.mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
    const doc = new DOMParser().parseFromString(`<div>${res.value}</div>`, 'text/html');
    const lines = [];
    const walk = node => {
      for (const el of node.children) {
        const tag = el.tagName.toLowerCase();
        if (/^h[1-6]$/.test(tag)) lines.push({ text: el.textContent.trim(), heading: true });
        else if (tag === 'p') {
          const t = el.textContent.trim();
          if (!t) { lines.push({ text: '', blank: true }); continue; }
          const strong = el.querySelector('strong') && el.querySelector('strong').textContent.trim() === t;
          lines.push({ text: t, heading: strong && t.length < 90, p: true });
        } else if (tag === 'ol' || tag === 'ul') {
          for (const li of el.children) {
            const sub = li.querySelector('ol,ul');
            const own = sub ? li.textContent.replace(sub.textContent, '') : li.textContent;
            lines.push({ text: own.trim(), li: true });
            if (sub) walk({ children: [sub] });
          }
        } else if (tag === 'table') {
          el.querySelectorAll('tr').forEach(tr => lines.push({ text: [...tr.children].map(td => td.textContent.trim()).filter(Boolean).join(' | '), row: true }));
        } else walk(el);
      }
    };
    walk(doc.body.firstChild);
    return lines;
  }
  if (name.endsWith('.pdf')) {
    const lib = await pdfjs();
    const pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const lines = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const tc = await (await pdf.getPage(p)).getTextContent();
      const rows = [];
      tc.items.forEach(it => {
        if (!it.str) return;
        const y = it.transform[5], x = it.transform[4], h = Math.abs(it.transform[3]) || 10;
        let r = rows.find(r0 => Math.abs(r0.y - y) < h * 0.5);
        if (!r) rows.push(r = { y, h, items: [] });
        r.items.push({ x, s: it.str, w: it.width });
      });
      rows.sort((a, b) => b.y - a.y).forEach(r => {
        r.items.sort((a, b) => a.x - b.x);
        let t = '', end = null;
        r.items.forEach(it => { if (end !== null && it.x - end > r.h * 0.2 && !t.endsWith(' ')) t += ' '; t += it.s; end = it.x + (it.w || 0); });
        t = t.replace(/\s+/g, ' ').trim();
        if (t && !/^pg\.?\s*\d+$|^page \d+( of \d+)?$/i.test(t)) lines.push({ text: t, x: r.items[0].x });
      });
    }
    return lines;
  }
  const txt = await file.text();
  return txt.split(/\r?\n/).map(t => ({ text: t.trim(), blank: !t.trim() }));
}

/* ---------- splitting into sections and entries ---------- */
const NUM_RE = /^\s*(?:\(?\d{1,3}[.)]|\d{1,3}\s(?=[A-Z“"]))\s*/;
function parseCvLines(lines) {
  const sections = {};   // key -> { key, items: [ {text, cat} ], subcats }
  let cur = null, cat = '';
  const unmatched = [];
  for (const ln of lines) {
    if (ln.blank) { if (cur) cur.lines.push({ blank: true }); continue; }
    let h = matchHeading(ln.text, ln.heading);
    // inside a table such as "Brief information", only a numbered heading ("4. Teaching …") ends it
    if (h && cur && cur.key === 'skip' && !ln.heading && !/^\s*\d+(\.\d+)*\.\s*[A-Za-z]/.test(ln.text)) h = null;
    if (h && h.key === 'stop') { cur = null; break; }
    if (h && h.key) {
      if (h.key === 'skip') { cur = { key: 'skip', lines: [] }; continue; }
      let key = h.key, c = '';
      if (key.startsWith('misc:')) { c = key.slice(5); key = 'misc'; }
      if (key === 'publications') key = 'journals';
      cur = sections[key] = sections[key] || { key, lines: [] };
      cat = c;
      if (key === 'events') cat = eventTypeFromHeading(ln.text);
      continue;
    }
    if (h && h.sub && cur) { cat = h.sub; continue; }
    if (!cur) { unmatched.push(ln.text); continue; }
    cur.lines.push({ ...ln, cat });
  }
  const out = {};
  for (const s of Object.values(sections)) {
    if (s.key === 'skip') continue;
    const numbered = s.lines.some(l => !l.blank && (l.li || NUM_RE.test(l.text)));
    const items = [];
    let cur2 = null;
    const start = l => { cur2 = { text: l.text.replace(NUM_RE, '').trim(), cat: l.cat || '' }; items.push(cur2); };
    const append = (l, sep) => { cur2.text += (cur2.text.endsWith('-') ? '' : sep) + l.text; };
    s.lines.forEach(l => {
      if (l.blank) { if (isTextSection(s.key) && cur2) cur2.text += '\n\n'; else if (!numbered) cur2 = null; return; }
      if (isTextSection(s.key)) { if (!cur2) start(l); else append(l, ' '); return; }
      if (isSingleLineSection(s.key) || l.row) { start(l); return; }
      if (s.key === 'education' && DEGREE_RE.test(l.text)) { start(l); return; }
      if (numbered) { if (!cur2 || l.li || NUM_RE.test(l.text)) start(l); else append(l, isMultiLineKind(s.key) ? '\n' : ' '); return; }
      if (l.p) { start(l); return; }                                   // a Word paragraph is one entry
      if (!cur2 || (/[.)”"]$/.test(cur2.text) && /^[A-Z“"(]/.test(l.text))) start(l); else append(l, ' ');
    });
    items.forEach(i => { i.text = i.text.replace(/\n{3,}/g, '\n\n').trim(); });
    out[s.key] = { key: s.key, items: items.filter(i => i.text.trim()) };
  }
  // drop exact repeats, and proceedings that are also listed as book chapters
  const sig = t => { const q = String(t).match(/[“"]([^”"]{15,})[”"]/); return (q ? q[1] : t).toLowerCase().replace(/[^a-z0-9]/g, ''); };
  let removed = 0;
  Object.values(out).forEach(sec => {
    const seen = new Set();
    sec.items = sec.items.filter(i => { const k = i.text.toLowerCase().replace(/[^a-z0-9]/g, ''); if (seen.has(k)) { removed++; return false; } seen.add(k); return true; });
  });
  if (out.chapters && out.proceedings) {
    const ch = new Set(out.chapters.items.map(i => sig(i.text).slice(0, 60)));
    out.proceedings.items = out.proceedings.items.filter(i => { if (ch.has(sig(i.text).slice(0, 60))) { removed++; return false; } return true; });
  }
  return { sections: out, unmatched, removed };
}
function isTextSection(k) { return ['objective', 'specialization', 'interests'].includes(k); }
function isSingleLineSection(k) { return ['contact', 'bio', 'links'].includes(k); }
function isMultiLineKind(k) { return ['education', 'references'].includes(k); }
function eventTypeFromHeading(t) {
  const n = String(t).toLowerCase();
  if (/orientation/.test(n)) return 'Orientation Programme';
  if (/summer school/.test(n)) return 'Summer School';
  if (/international conference/.test(n)) return 'International Conference';
  if (/national conference/.test(n)) return 'National Conference';
  return '';
}
function classifyEvent(text, hint) {
  const t = String(text);
  const rules = [[/symposium/i, 'Symposium'], [/webinar|online session/i, 'Webinar'], [/outreach programme|online course|\bNPTEL\b|coursera|MOOC/i, 'Online Course'],
    [/\bSTTP\b|short term training/i, 'Short Term Training Programme (STTP)'], [/summer school/i, 'Summer School'], [/refresher/i, 'Refresher Course'],
    [/\bFDP\b|faculty development|ATAL Academy/i, 'Faculty Development Programme (FDP)'], [/workshop/i, 'Workshop'], [/seminar/i, 'Seminar'],
    [/orientation/i, 'Orientation Programme'], [/training/i, 'Training Programme'],
    [/conference/i, /international/i.test(t) ? 'International Conference' : 'National Conference']];
  if (hint && /conference/i.test(hint)) return /symposium/i.test(t) ? 'Symposium' : hint;
  for (const [re, ty] of rules) if (re.test(t)) return ty;
  return hint || 'Other';
}

/* ---------- turning parsed items into entries ---------- */
const DEGREE_RE = /^(post[- ]?doc(toral)?|ph\.?\s?d\.?( internship)?|m\.?\s?phil\.?|m\.?\s?sc\.?|b\.?\s?sc\.?|mca|bca|mba|bba|m\.?\s?tech\.?|b\.?\s?tech\.?|m\.?\s?e\.?|b\.?\s?e\.?|m\.?\s?a\.?|b\.?\s?a\.?|m\.?\s?com\.?|b\.?\s?com\.?|h\.?\s?s\.?\s?c\.?|s\.?\s?s\.?\s?c\.?|diploma|pg diploma|net|set|gate)\b\.?/i;
function quotedTitle(t) { const m = String(t).match(/[“"]\s*([^”"]{6,}?)\s*[”"]/); return m ? m[1].trim() : ''; }
function buildImportEntry(key, item) {
  const t = item.text.trim();
  const meta = detectMeta(t, key);
  const base = { body: t, body_custom: 1, year: meta.year, tags: meta.tags.join(', '), doi: meta.doi || '', fields: {}, category: item.cat || '' };
  if (key === 'contact' || key === 'bio') {
    const m = t.match(/^([^:|]{2,40})\s*[:|]\s*(.+)$/);
    if (!m) return null;
    const k = m[1].trim(), v = m[2].trim();
    const head = /^(name|degrees?|address|e-?mail|phone|mobile|contact|website)$/i.test(k);
    return { title: k, body: v, fields: { field: k, value: v, placement: key === 'bio' ? 'bio' : head ? (/^(name|e-?mail|phone)$/i.test(k) ? 'both' : 'header') : 'bio' }, year: null, tags: '' };
  }
  if (key === 'links') {
    const url = (t.match(/https?:\/\/\S+|www\.\S+/) || [''])[0];
    if (!url) return null;
    let label = t.replace(url, '').replace(/[:|–-]\s*$/, '').trim();
    if (!label) label = (url.match(/\/\/(?:www\.)?([^./]+)/) || ['', 'Link'])[1];
    const full = /^https?:/.test(url) ? url : 'https://' + url;
    return { title: label, body: full, fields: { platform: label, url: full }, year: null, tags: '' };
  }
  if (key === 'education') {
    let label = '', rest = t;
    const p = t.match(/^([^|:\n]{2,40})\s*[|:]\s*([\s\S]+)$/);
    const d = t.match(DEGREE_RE);
    if (p && DEGREE_RE.test(p[1].trim())) { label = p[1].trim(); rest = p[2].trim(); }
    else if (d) { label = d[0].trim(); rest = t.slice(d[0].length).replace(/^[\s,:–-]+/, ''); }
    else if (p) { label = p[1].trim(); rest = p[2].trim(); }
    return { ...base, title: label, body: rest, fields: { degree: label }, tags: '' };
  }
  if (key === 'references') {
    const lines = t.split('\n');
    const p = t.match(/^([^|\n]{3,80})\s*\|\s*([\s\S]+)$/);
    const name = p ? p[1].trim() : lines[0].trim();
    const rest = p ? p[2].trim() : lines.slice(1).join('\n').trim();
    return { title: name, body: rest, fields: { name }, year: null, tags: '' };
  }
  if (key === 'events') {
    const ty = classifyEvent(t, item.cat);
    return { ...base, category: ty, fields: { type: ty, title: quotedTitle(t) }, tags: '' };
  }
  if (key === 'presentations') {
    const c = item.cat ? item.cat + 's' : (/international/i.test(t) ? 'International Conferences' : 'National Conferences');
    return { ...base, category: c, fields: { title: quotedTitle(t) }, tags: '' };
  }
  if (key === 'misc') return { ...base, category: item.cat || 'Salient Features of Ph.D. Research', fields: { heading: item.cat || 'Salient Features of Ph.D. Research', text: t }, year: null, tags: '' };
  if (PUB_SECTION_KEYS.includes(key)) {
    let title = quotedTitle(t);
    if (!title) { const m = t.match(/\(\s*(?:19|20)\d\d[a-z]?(?:,\s*\w+)?\)\.?\s*([^.]{10,}?)\.\s/); if (m) title = m[1].trim(); }
    const ix = [/scopus/i.test(t) && 'Scopus', /web of science|\bwos\b/i.test(t) && 'Web of Science', /\bSCIE?\b/.test(t) && 'SCIE', /ugc/i.test(t) && 'UGC Care'].filter(Boolean).join(' & ');
    const q = (t.match(/\bQ([1-4])\b/) || [])[1];
    const issn = (t.match(/ISSN[\s:No.-]*([0-9]{4}-[0-9]{3}[0-9Xx])/) || [])[1] || '';
    const f = { title, indexing: ix, quartile: q ? 'Q' + q : '', issn };
    const sec = Store.sectionByKey(key);
    return { ...base, fields: f, tags: normTags([...meta.tags, ...pubAutoTags(sec ? sec.form : '', f)]) };
  }
  return base;
}

/* ---------- UI: preview + import ---------- */
let IMPORT_STATE = null;
async function startImport(file) {
  const lines = await readCvLines(file);
  const parsed = parseCvLines(lines);
  IMPORT_STATE = { file: file.name, parsed };
  const rows = Object.values(parsed.sections).map(s => {
    const sec = Store.sectionByKey(s.key === 'bio' ? 'contact' : s.key);
    const label = s.key === 'bio' ? 'Biographical Information (→ Profile)' : sec ? (sec.key === 'contact' ? 'Personal & Contact Details' : sec.name) : s.key;
    const first = s.items[0] ? shorten(s.items[0].text, 110) : '';
    return `<tr><td><input type="checkbox" class="form-check-input" data-import-key="${s.key}" ${s.items.length && sec ? 'checked' : ''} ${sec ? '' : 'disabled'}></td>
      <td class="fw-semibold">${esc(label)}</td><td class="text-center">${s.items.length}</td><td class="small text-muted">${esc(first)}</td></tr>`;
  }).join('');
  showModal(`<div class="modal-header"><h5 class="modal-title">${icon('import')} Import "${esc(file.name)}"</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body">
    ${rows ? `<p class="small">These sections were recognised. Untick any you do not want. Every entry keeps its original text, and the year, DOI and indexing tags are detected automatically.</p>
    <table class="table table-sm align-middle"><thead class="table-light"><tr><th></th><th>Section</th><th class="text-center">Entries</th><th>First entry</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="d-flex gap-4 flex-wrap"><div class="form-check"><input class="form-check-input" type="radio" name="impMode" id="impAppend" value="append" checked><label class="form-check-label" for="impAppend">Add to existing entries (skip duplicates)</label></div>
    <div class="form-check"><input class="form-check-input" type="radio" name="impMode" id="impReplace" value="replace"><label class="form-check-label" for="impReplace">Replace the entries of the ticked sections</label></div></div>`
    : '<div class="alert alert-warning">No section headings were recognised in this file. Use the import template (it shows the headings the importer understands) and try again.</div>'}
    ${parsed.removed ? `<div class="small text-success mt-2">${parsed.removed} repeated item(s) were left out (exact duplicates, or proceedings that are also listed as book chapters).</div>` : ''}
    ${parsed.unmatched.length ? `<details class="mt-3 small"><summary>${parsed.unmatched.length} line(s) before the first recognised heading were skipped</summary><div class="text-muted mt-1">${parsed.unmatched.slice(0, 30).map(esc).join('<br>')}</div></details>` : ''}
    </div><div class="modal-footer"><button class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
    <button class="btn btn-primary" data-action="do-import" ${rows ? '' : 'disabled'}>${icon('import')} Import</button></div>`, 'modal-xl');
}
async function doImport() {
  const st = IMPORT_STATE;
  if (!st) return;
  const mode = document.querySelector('[name=impMode]:checked').value;
  const keys = [...document.querySelectorAll('[data-import-key]:checked')].map(c => c.dataset.importKey);
  let added = 0, skipped = 0;
  for (const key of keys) {
    const target = Store.sectionByKey(key === 'bio' ? 'contact' : key);
    if (!target) continue;
    const items = st.parsed.sections[key].items;
    if (['objective', 'specialization', 'interests'].includes(key)) {
      const body = items.map(i => i.text).join('\n\n');
      const cur = Store.entries(target.id)[0];
      if (cur && mode === 'append' && cur.body.trim()) { skipped++; continue; }
      if (cur) Store.saveEntry({ ...cur, body, fields: cur.f }); else Store.saveEntry({ section_id: target.id, body, show_in_cv: 1 });
      added++; continue;
    }
    if (mode === 'replace' && key !== 'bio') { for (const e of Store.entries(target.id)) await Store.deleteEntry(e.id); }
    const existing = Store.entries(target.id);
    const seen = new Set(existing.map(e => (e.title + '|' + e.body).toLowerCase().replace(/[^a-z0-9]/g, '')));
    const keysSeen = new Set(existing.map(e => e.title.toLowerCase()));
    for (const it of items) {
      const e = buildImportEntry(key, it);
      if (!e) { skipped++; continue; }
      const sig = ((e.title || '') + '|' + e.body).toLowerCase().replace(/[^a-z0-9]/g, '');
      if (seen.has(sig) || (['contact', 'bio', 'links'].includes(key) && keysSeen.has((e.title || '').toLowerCase()))) { skipped++; continue; }
      seen.add(sig); keysSeen.add((e.title || '').toLowerCase());
      Store.saveEntry({ ...e, section_id: target.id, show_in_cv: 1, position: 'bottom' });
      added++;
    }
  }
  await Store.saveNow();
  IMPORT_STATE = null;
  modal.hide();
  State.exportOpts = null;
  toast(`Import finished: ${added} entr${added === 1 ? 'y' : 'ies'} added${skipped ? `, ${skipped} skipped (duplicates or unreadable lines)` : ''}.`);
  go('dashboard');
}

/* ---------- the downloadable template (.docx) ---------- */
async function downloadTemplate() {
  const D = window.docx;
  const P = (text, o = {}) => new D.Paragraph({ children: [new D.TextRun({ text, ...o.run })], spacing: { after: 80 }, ...o.p });
  const H = text => new D.Paragraph({ text, heading: D.HeadingLevel.HEADING_1, spacing: { before: 280, after: 120 } });
  const H2 = text => new D.Paragraph({ text, heading: D.HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } });
  const N = (items) => items.map((t, i) => P(`${i + 1}. ${t}`));
  const c = [];
  c.push(new D.Paragraph({ text: 'CV builder – Import Template', heading: D.HeadingLevel.TITLE }));
  c.push(P('How to use: keep the headings exactly as they are, replace the example lines with your own, delete sections you do not need, save as .docx and open Import CV in CV builder. ' +
    'Write one entry per numbered line (1., 2., 3. …). Profile lines use "Field: Value". Education and references use "Label | details". The year, DOI and indexing (Scopus, WoS, SCI, UGC Care, Q1–Q4) are detected from the text.', { run: { italics: true, color: '555555' } }));
  c.push(H('Personal & Contact Details'));
  ['Name: Dr. Your Full Name', 'Degrees: Ph.D., M.Sc.', 'Address: Street, City, PIN', 'Email: you@example.com', 'Phone: +91-00000 00000', 'Website: https://example.com'].forEach(t => c.push(P(t)));
  c.push(H('Profile Links'));
  ['ORCID: https://orcid.org/0000-0000-0000-0000', 'Google Scholar: https://scholar.google.com/citations?user=XXXX', 'Scopus: https://www.scopus.com/authid/detail.uri?authorId=0000000000'].forEach(t => c.push(P(t)));
  c.push(H('Career Objective'));
  c.push(P('One short paragraph about your career goal.'));
  c.push(H('Education'));
  c.push(...N(['Ph.D. | Computer Science, Award Date: October 13, 2021, University: Name of University', 'M.Sc. | Information Technology, CGPA 8.63, April 2011, Institute: Name of Institute']));
  c.push(H('Teaching Experience'));
  c.push(...N(['Working as Assistant Professor at Institute Name, City from Feb 04, 2023 to present.', 'Worked as Assistant Professor at Institute Name from August 02, 2021 to January 31, 2023.']));
  c.push(H('Positions Held'));
  c.push(...N(['Program Head of BCA, Institute Name (June 2024 – till date).']));
  c.push(H('Additional Responsibilities'));
  c.push(...N(['Coordinator – ISRO-IIRS Outreach Program, Institute Name (2023 – till date).']));
  c.push(H('Ph.D. Thesis Examined'));
  c.push(...N(['Examiner for the Ph.D. thesis in the subject of Computer Science entitled “Thesis title”, University Name, 2024.']));
  c.push(H('Area of Specialization'));
  c.push(P('Remote sensing, GIS, machine learning.'));
  c.push(H('Subjects of Interest'));
  c.push(P('Python programming, data science, image processing.'));
  c.push(H('Professional Affiliations'));
  c.push(...N(['CSI (MN-12345): Life Member of Computer Society of India, since May 2019.']));
  c.push(H('Awards & Honors'));
  c.push(...N(['Received Best Paper Award in “Conference Name 2024”, organized by Institute, on February 10, 2024.']));
  c.push(H('Ph.D. Students (Guiding)'));
  c.push(...N(['Mr. Student Name, Batch 2024, Faculty of Computer Science (JRF)']));
  c.push(H('Resource Person / Invited Talks'));
  c.push(...N(['Delivered an invited talk on “Topic” in FDP organized by Institute on March 05, 2025.']));
  c.push(H('Patents'));
  c.push(...N(['Inventor A, Inventor B, “Title of the invention”, Application No.: 201921000000, Publication date: 12/07/2019, Status: Granted.']));
  c.push(H('Copyrights'));
  c.push(...N(['Author A, Author B, “Title of the software”, Application No: 11891/2025-CO/L, ROC No. LD-20250168583, Reg. Date: 21-07-2025.']));
  c.push(H('Journal Articles'));
  c.push(...N(['Author, A., & Author, B. (2024). Title of the article. Journal Name, 5(8), 1125. ISSN: 2661-8907 (Scopus- Q1) https://doi.org/10.xxxx/xxxxx']));
  c.push(H('Conference Proceedings'));
  c.push(...N(['Author, A. (2025, August). Title of the paper. In Conference Name (pp. 1-5). IEEE. https://doi.org/10.1109/xxxxx']));
  c.push(H('Book Chapters'));
  c.push(...N(['Author, A. (2019). Title of the chapter. In Book Title (pp. 100-110). Springer. https://doi.org/10.1007/xxxxx']));
  c.push(H('Manuscripts Submitted / Under Revision'));
  c.push(...N(['Author, A. Title of the manuscript. Submitted to Journal Name (Under Review).']));
  c.push(H('Paper Presentations'));
  c.push(H2('International Conferences'));
  c.push(...N(['Presented a paper “Title” at International Conference Name, Organizer, City, January 2024.']));
  c.push(H2('National Conferences'));
  c.push(...N(['Presented a paper “Title” at National Conference Name, Organizer, 2019.']));
  c.push(H('Participation in Events'));
  c.push(P('(FDPs, orientation programmes, workshops, webinars, conferences attended, online courses. The type is recognised from the text.)', { run: { italics: true, color: '777777' } }));
  c.push(...N(['Participated in Faculty Development Programme (FDP) on “Topic”, organized by Institute, from 05-01-2024 to 10-01-2024.', 'Participated in Webinar on “Topic” organized by Organizer (Online) on March 10, 2023.']));
  c.push(H('Reviewer & Technical Program Committee'));
  c.push(...N(['Reviewer of Journal Name, Publisher, 2024.']));
  c.push(H('Projects'));
  c.push(...N(['Project title. Agency: Funding agency. Role: Principal Investigator.']));
  c.push(H('Products Developed'));
  c.push(...N(['Drought Monitoring System (Software)']));
  c.push(H('Extracurricular Activities'));
  c.push(...N(['Organized a tree plantation drive, 2023.']));
  c.push(H('Salient Features of Ph.D. Research'));
  c.push(...N(['First salient feature.', 'Second salient feature.']));
  c.push(H('Significant Contribution towards Research'));
  c.push(P('One paragraph.'));
  c.push(H('Suitability for the Post of Assistant Professor'));
  c.push(P('One paragraph.'));
  c.push(H('Biographical Information'));
  ['Gender: Male', 'Date of Birth: 01 January 1990', 'Nationality: Indian', 'Languages: English, Hindi, Marathi'].forEach(t => c.push(P(t)));
  c.push(H('References'));
  c.push(...N(['Dr. Reference Name | Professor, Institute Name, City; Phone: +91-00000 00000; Email: ref@example.com']));
  const doc = new D.Document({ styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } }, sections: [{ children: c }] });
  downloadBlob(await D.Packer.toBlob(doc), 'CV_builder_import_template.docx');
}

/* ---------- page ---------- */
function viewImport() {
  return `<h1 class="page-title mb-1">${icon('import', 'icon-lg')} Import CV</h1><div class="page-sub mb-3">Add records from an existing CV instead of typing them in.</div>
  <div class="row g-3"><div class="col-lg-6"><div class="card h-100"><div class="card-body p-4">
    <div class="tool-ico" style="--c:#2563eb">${icon('file')}</div><h5 class="mt-3">1. Download the template (optional)</h5>
    <p class="small text-muted">A Word file with every heading the importer understands and an example line for each section. Fill it in, or copy your own text under the headings.</p>
    <button class="btn btn-outline-primary" data-action="download-template">${icon('download')} Download template (.docx)</button></div></div></div>
  <div class="col-lg-6"><div class="card h-100"><div class="card-body p-4">
    <div class="tool-ico" style="--c:#16a34a">${icon('upload')}</div><h5 class="mt-3">2. Import a CV</h5>
    <p class="small text-muted">Upload the filled template or your own CV (Word .docx, PDF or .txt). Section headings such as <i>Education</i>, <i>Teaching Experience</i>, <i>Patents</i>, <i>Journal Articles</i> or <i>FDP/Workshops</i> are recognised, numbered items become entries, and you see a preview before anything is added.</p>
    <div class="dropzone" data-dropzone="import">${icon('upload', 'icon-lg')}<div>Drop the CV here or click to choose</div></div></div></div></div></div>
  <div class="alert alert-light border mt-3 small mb-0">Tip: download a full backup first (Settings) if you plan to use "Replace".</div>`;
}
