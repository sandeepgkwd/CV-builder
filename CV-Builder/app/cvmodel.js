/* =====================================================================
   cvmodel.js — turns the database into a neutral "CV model" (blocks of
   formatted runs). Word, PDF and on-screen preview all draw from it.
   Also: profile/header data, auto summary, experience, data checks.
   ===================================================================== */
'use strict';

const PUB_KEYS = ['journals', 'proceedings', 'chapters'];
const PUB_SECTION_KEYS = ['patents', 'copyrights', 'journals', 'proceedings', 'chapters', 'under_review'];
const DOI_SECTION_KEYS = ['journals', 'proceedings', 'chapters', 'under_review'];
const TAG_SUGGESTIONS = ['Scopus', 'SCI', 'WoS', 'UGC Care', 'Q1', 'Q2', 'Q3', 'Q4', 'IEEE', 'Springer', 'Elsevier',
  'Granted', 'Published', 'National', 'International', 'Online', 'Current'];

/* ---------- profile / header ---------- */
function profileData() {
  const contact = Store.entriesByKey('contact');
  const get = name => { const e = contact.find(x => x.title.toLowerCase() === name.toLowerCase()); return e ? e.body : ''; };
  const s = Store.settings();
  return {
    name: get('Name'), degrees: get('Degrees'),
    header: contact.filter(e => ['header', 'both'].includes(e.f.placement || 'header') && !/^(name|degrees)$/i.test(e.title)).map(e => [e.title, e.body]),
    bio: contact.filter(e => ['bio', 'both'].includes(e.f.placement)).map(e => [e.title, e.body]),
    links: Store.entriesByKey('links').filter(e => e.show_in_cv).map(e => [e.title, e.body]),
    photo: s.photo || '', declaration: s.declaration || '', place: s.place || '',
  };
}
/** author-name variants generated from the Name field, printed in bold in publications */
function nameVariants(name) {
  const t = String(name || '').replace(/\b(Dr|Prof|Mr|Mrs|Ms|Shri|Smt)\.?\s+/gi, '').trim().split(/\s+/).filter(Boolean);
  if (t.length < 2) return t;
  const F = t[0], L = t[t.length - 1], M = t.length > 2 ? t[1] : '';
  const f = F[0], m = M ? M[0] : '';
  const v = [`${F} ${L}`, `${L}, ${F}`, `${L} ${F}`, `${L}, ${f}.`, `${f}. ${L}`];
  if (M) v.push(`${F} ${M} ${L}`, `${F} ${m}. ${L}`, `${F} ${m} ${L}`, `${L}, ${F} ${m}.`, `${L}, ${f}. ${m}.`, `${L} ${f}. ${m}.`,
    `${L} ${f}${m}`, `${f}. ${m}. ${L}`, `${f}.${m}. ${L}`, `${L}, ${F} ${M}`);
  return v;
}
function nameRegex(name) {
  const names = nameVariants(name).sort((a, b) => b.length - a.length)
    .map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\.\s*/g, '\\.?\\s*').replace(/,\s*/g, ',?\\s*').replace(/\s+/g, '\\s*'));
  return names.length ? new RegExp(`\\b(${names.join('|')})(?![a-z])`, 'g') : null;
}

/* ---------- metadata detection (year, indexing tags, DOI) ---------- */
function detectMeta(text, sectionKey) {
  const s = String(text || '').replace(/\(?https?:\/\/\S+|\(?www\.\S+/g, ' ');
  let year = null, m;
  if ((m = s.match(/Publication\s*date:\s*\d{2}\/\d{2}\/((?:19|20)\d{2})/i))) year = +m[1];
  else if ((m = s.match(/\(((?:19|20)\d{2})/))) year = +m[1];
  else if ((m = s.match(/\b\d{2}[-/]\d{2}[-/]((?:19|20)\d{2})\b/))) year = +m[1];
  else {
    const ys = [...s.matchAll(/(?<![/\d])(?<!\d-)((?:19|20)\d{2})(?![-\d])/g)].map(x => +x[1]).filter(y => y >= 1980 && y <= new Date().getFullYear() + 1);
    if (ys.length) year = ys[ys.length - 1];
  }
  const t = [];
  const add = (re, tag) => { if (re.test(text)) t.push(tag); };
  add(/scopus/i, 'Scopus'); add(/\bSCIE?\b/, 'SCI'); add(/web of science|\bWoS\b/i, 'WoS');
  add(/UGC[\s-]*Care/i, 'UGC Care'); add(/\bQ1\b/, 'Q1'); add(/\bQ2\b/, 'Q2'); add(/\bQ3\b/, 'Q3'); add(/\bQ4\b/, 'Q4');
  add(/IEEE/, 'IEEE'); add(/Springer/, 'Springer'); add(/Elsevier/, 'Elsevier');
  if (sectionKey === 'patents') {
    t.push(/Status:\s*Granted/i.test(text) ? 'Granted' : 'Published');
    t.push(/German|International Patent|\bPCT\b|USPTO|\bUK\b/i.test(text) ? 'International' : 'National');
  }
  return { year, tags: t, doi: findDoi(text) };
}
function findDoi(text) {
  const m = String(text || '').match(/\b(10\.\d{4,9}\/[^\s"<>]+)/);
  return m ? m[1].replace(/[).,;\]]+$/, '') : '';
}

/* ---------- experience ---------- */
function monthsBetween(from, to) {
  const a = new Date(from), b = to ? new Date(to) : new Date();
  if (isNaN(a) || isNaN(b) || b < a) return 0;
  let m = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) m -= 1;
  return Math.max(0, m);
}
function fmtMonths(m) {
  const y = Math.floor(m / 12), r = m % 12;
  const ys = `${y} Year${y === 1 ? '' : 's'}`, ms = `${r} Month${r === 1 ? '' : 's'}`;
  return y && r ? `${ys} ${ms}` : y ? ys : ms;
}
function totalExperience() {
  return Store.entriesByKey('experience').filter(e => e.show_in_cv && e.date_from).reduce((t, e) => t + monthsBetween(e.date_from, e.date_to), 0);
}

/* ---------- auto summary ("Brief Information") ---------- */
function computeSummary() {
  const get = key => { const s = Store.sectionByKey(key); return s ? Store.entries(s.id).filter(e => e.show_in_cv) : null; };
  const hasTag = (e, t) => tagList(e.tags).some(x => x.toLowerCase() === t.toLowerCase());
  const countTag = (list, t) => list.filter(e => hasTag(e, t)).length;
  const byCat = list => {
    const m = {};
    list.forEach(e => { if (e.category) m[e.category] = (m[e.category] || 0) + 1; });
    return Object.entries(m).map(([k, v]) => `${k} ${pad(v)}`).join(', ');
  };
  const rows = [];
  const push = (title, total, detail) => rows.push([title, total, detail || '']);

  const aw = get('awards'); if (aw && aw.length) push('Awards and Honors', pad(aw.length), byCat(aw));
  const af = get('affiliations'); if (af && af.length) push('Professional Memberships', pad(af.length));
  const months = totalExperience();
  if (months) push('Teaching Experience', fmtMonths(months), `Calculated up to ${fmtDate(new Date().toISOString().slice(0, 10))}`);
  const pt = get('patents');
  if (pt && pt.length) push('Patents', pad(pt.length), [`Granted ${pad(countTag(pt, 'Granted'))}`, `Published ${pad(countTag(pt, 'Published'))}`,
    `National ${pad(countTag(pt, 'National'))}`, `International ${pad(countTag(pt, 'International'))}`].join(', '));
  const cr = get('copyrights'); if (cr && cr.length) push('Copyrights', pad(cr.length), 'Registered');
  const pubs = PUB_KEYS.map(k => [k, get(k) || []]);
  const allPubs = pubs.flatMap(p => p[1]);
  if (allPubs.length) {
    const names = { journals: 'Journal articles', proceedings: 'Conference proceedings', chapters: 'Book chapters' };
    const idx = ['Scopus', 'SCI', 'WoS', 'UGC Care'].map(t => [t, countTag(allPubs, t)]).filter(x => x[1]).map(x => `${x[0]} ${pad(x[1])}`);
    push('Research Publications', pad(allPubs.length), pubs.filter(p => p[1].length).map(p => `${names[p[0]]} ${pad(p[1].length)}`).join(', ') + (idx.length ? ` [Indexing: ${idx.join(', ')}]` : ''));
  }
  const ur = get('under_review'); if (ur && ur.length) push('Manuscripts Under Review', pad(ur.length));
  const pr = get('presentations'); if (pr && pr.length) push('Paper Presentations', pad(pr.length), byCat(pr));
  const rv = get('reviewer'); if (rv && rv.length) push('Reviewer / TPC Member', pad(rv.length));
  const th = get('thesis_examined'); if (th && th.length) push('Ph.D. Thesis Examined', pad(th.length));
  const ps = get('phd_students'); if (ps && ps.length) push('Ph.D. Students (Guiding)', pad(ps.length), ps.filter(e => /JRF/.test(e.body)).length ? `JRF ${pad(ps.filter(e => /JRF/.test(e.body)).length)}` : '');
  const rp = get('resource_person'); if (rp && rp.length) push('Resource Person / Invited Talks', pad(rp.length));
  const ev = get('events'); if (ev && ev.length) push('Events / Training Attended', pad(ev.length), byCat(ev));
  const mt = preferredMetrics();
  if (mt.length) push('Citations', String(mt[0].f.citations || ''), mt.map(e => metricLine(e.f)).join('; '));
  const pj = get('projects'); if (pj && pj.length) push('Projects', pad(pj.length));
  const pd = get('products'); if (pd && pd.length) push('Products Developed', pad(pd.length));
  return rows.map((r, i) => [String(i + 1), ...r]);
}
/** metric sources that have numbers, Google Scholar first (its total is the headline citation count) */
function preferredMetrics() {
  const rank = src => { const i = ['google scholar', 'scopus', 'web of science', 'researchgate', 'openalex', 'semantic scholar'].indexOf(String(src || '').toLowerCase()); return i < 0 ? 9 : i; };
  return Store.entriesByKey('metrics').filter(e => String(e.f.citations || '').trim() || String(e.f.h_index || '').trim() || String(e.f.other || '').trim())
    .map((e, i) => [e, i]).sort((a, b) => rank(a[0].f.source) - rank(b[0].f.source) || a[1] - b[1]).map(x => x[0]);
}
function pad(n) { return n < 10 ? '0' + n : String(n); }

/* ---------- text -> runs (bold own name, clickable links) ---------- */
function toRuns(text, opts, base = {}) {
  const runs = [];
  const urlRe = /(https?:\/\/[^\s)]+[^\s).,;]|www\.[^\s)]+[^\s).,;])/g;
  String(text).split(urlRe).forEach((part, i) => {
    if (!part) return;
    if (i % 2 === 1) { runs.push({ ...base, text: part, link: part.startsWith('http') ? part : 'http://' + part }); return; }
    if (opts.nameRe && opts.boldNames) {
      opts.nameRe.lastIndex = 0;
      part.split(opts.nameRe).forEach((p, k) => { if (p) runs.push({ ...base, text: p, bold: base.bold || k % 2 === 1 }); });
    } else runs.push({ ...base, text: part });
  });
  return runs;
}
/** keep entry order, but put entries of the same sub-group together (groups in order of first appearance) */
function groupByCategory(entries) {
  const groups = [];
  entries.forEach(e => {
    const c = e.category || '';
    let g = groups.find(x => x.name === c);
    if (!g) groups.push(g = { name: c, items: [] });
    g.items.push(e);
  });
  return groups;
}

/* ---------- build the CV model ---------- */
function buildCvModel(opts) {
  const profile = profileData();
  opts = Object.assign({ boldNames: true, showDuration: true, order: 'saved', includePhoto: true, includeDeclaration: true, appendDoi: true, header: true }, opts);
  opts.nameRe = nameRegex(profile.name);
  const inRange = e => (!opts.fromYear || !e.year || e.year >= opts.fromYear) && (!opts.toYear || !e.year || e.year <= opts.toYear);

  const chosen = Store.sections().filter(s => s.exportable && (opts.sectionIds ? opts.sectionIds.has(s.id) : s.show_in_cv)).map(s => {
    let entries = ['summary', 'bio'].includes(s.kind) ? [] : Store.entries(s.id).filter(e => e.show_in_cv);
    if (['list', 'labeled'].includes(s.kind)) entries = entries.filter(inRange);
    if (opts.order === 'newest' && s.kind === 'list') {
      entries = entries.map((e, i) => [e, i]).sort((a, b) => (b[0].year || 0) - (a[0].year || 0) || a[1] - b[1]).map(x => x[0]);
    }
    return { s, entries };
  }).filter(x => x.s.kind === 'summary' || (x.s.kind === 'bio' ? profile.bio.length : x.entries.length));

  const chunks = [];
  chosen.forEach(x => {
    const g = x.s.group_name, last = chunks[chunks.length - 1];
    if (g && last && last.group === g) last.items.push(x); else chunks.push({ group: g, items: [x] });
  });
  const blocks = [];
  let n = 0;
  for (const ch of chunks) {
    n++;
    if (ch.group && ch.items.length > 1) {
      const total = ch.items.reduce((t, x) => t + (x.s.kind === 'list' ? x.entries.length : 0), 0);
      blocks.push({ type: 'heading', num: `${n}.`, text: `${ch.group}${total ? ` (${total})` : ''}` });
      ch.items.forEach((x, i) => sectionBlocks(blocks, x, `${n}.${i + 1}`, 2, opts, profile));
    } else ch.items.forEach(x => sectionBlocks(blocks, x, `${n}.`, 1, opts, profile));
  }
  return { profile, blocks, opts };
}

function sectionBlocks(blocks, { s, entries }, num, level, opts, profile) {
  const count = s.kind === 'list' && s.show_count ? ` (${entries.length})` : '';
  blocks.push({ type: level === 1 ? 'heading' : 'subheading', num, text: s.name + count });
  const lines = (e, base) => String(e.body || '').split('\n').filter(l => l.trim()).map(l => toRuns(l.trim(), opts, base));

  if (s.kind === 'summary') { blocks.push({ type: 'summary', header: ['Sr', 'Title', 'Total', 'Detail'], rows: computeSummary() }); return; }
  if (s.kind === 'bio') { blocks.push({ type: 'kv', rows: profile.bio.map(([k, v]) => [k, toRuns(v.replace(/\n/g, ', '), { boldNames: false })]) }); return; }
  if (s.kind === 'text') {
    entries.forEach(e => String(e.body || '').split(/\n\s*\n/).forEach(p => p.trim() && blocks.push({ type: 'para', runs: toRuns(p.replace(/\s*\n\s*/g, ' ').trim(), opts) })));
    return;
  }
  if (s.kind === 'labeled') {
    blocks.push({ type: 'labeled', rows: entries.map(e => ({ label: e.title, lines: lines(e).map((r, i) => i === 0 ? r.map(x => ({ ...x, bold: true })) : r) })) });
    return;
  }
  if (s.kind === 'misc') {
    groupByCategory(entries).forEach((g, gi) => {
      blocks.push({ type: 'subheading', num: `${num.replace(/\.$/, '')}.${gi + 1}`, text: g.name || 'Other' });
      if (g.items.length === 1) String(g.items[0].body).split(/\n\s*\n/).forEach(p => p.trim() && blocks.push({ type: 'para', runs: toRuns(p.replace(/\s*\n\s*/g, ' ').trim(), opts) }));
      else g.items.forEach((e, i) => blocks.push({ type: 'item', num: `${i + 1}.`, title: null, lines: lines(e) }));
    });
    return;
  }
  const groups = groupByCategory(entries);
  const useCats = groups.length > 1 || (groups[0] && groups[0].name);
  groups.forEach(g => {
    if (useCats && g.name) blocks.push({ type: 'cat', text: `${g.name} (${g.items.length})` });
    g.items.forEach((e, i) => {
      const ls = lines(e);
      if (s.key === 'experience' && opts.showDuration && e.date_from && ls.length) {
        ls[ls.length - 1].push({ text: ` (${fmtMonths(monthsBetween(e.date_from, e.date_to))}${e.date_to ? '' : ', Current'})`, italic: true });
      }
      if (opts.appendDoi && e.doi && DOI_SECTION_KEYS.includes(s.key) && !String(e.body).toLowerCase().includes(e.doi.toLowerCase()) && ls.length) {
        ls[ls.length - 1].push({ text: ' ' }, { text: `https://doi.org/${e.doi}`, link: `https://doi.org/${e.doi}` });
      }
      blocks.push({ type: 'item', num: `${i + 1}.`, title: e.title ? toRuns(e.title, { ...opts, boldNames: false }, { bold: true }) : null, lines: ls });
    });
  });
}

/* ---------- data quality checks ---------- */
function titleKey(e) {
  const t = String(e.body || '');
  const m = t.match(/[“"]([^”"]{15,})[”"]/);
  const basis = (e.f && e.f.title) ? e.f.title + (e.year || '') : m ? m[1] + (e.year || '') : (e.title + ' ' + t).replace(/https?:\/\/\S+/g, '');
  return basis.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 300);
}
function qualityIssues() {
  const issues = [];
  const secs = Store.sections();
  const secById = Object.fromEntries(secs.map(s => [s.id, s]));
  const all = Store.q('SELECT * FROM entries').map(parseFields).filter(e => secById[e.section_id] && secById[e.section_id].exportable);
  const listIds = new Set(secs.filter(s => s.kind === 'list').map(s => s.id));
  const groups = {};
  all.filter(e => listIds.has(e.section_id) && String(e.body).length > 40).forEach(e => {
    const k = titleKey(e);
    if (k.length >= 25) (groups[k] = groups[k] || []).push(e);
  });
  Object.values(groups).filter(g => g.length > 1).forEach(g => {
    const pubLike = id => PUB_SECTION_KEYS.includes(secById[id].key);
    const sameSection = g.length !== new Set(g.map(e => e.section_id)).size;
    if (sameSection || g.filter(e => pubLike(e.section_id)).length > 1) {
      const where = [...new Set(g.map(e => secById[e.section_id].name))];
      issues.push({ key: 'dup:' + g.map(e => e.id).join('-'), level: 'warning', text: `Possible duplicate (${g.length}×): "${shorten(g[0].body, 90)}" in ${where.join(' and ')}`, entryId: g[1].id });
    }
  });
  all.forEach(e => {
    const sk = secById[e.section_id].key;
    if (/\[\s*insert|lorem ipsum|\bTODO\b|\bXXX\b/i.test(e.body + e.title)) issues.push({ key: 'ph:' + e.id, level: 'warning', text: `Placeholder text left in "${secById[e.section_id].name}"`, entryId: e.id });
    if (PUB_SECTION_KEYS.includes(sk) && sk !== 'under_review' && !e.year) issues.push({ key: 'yr:' + e.id, level: 'info', text: `No year: "${shorten(e.body, 80)}"`, entryId: e.id });
    if (['journals', 'proceedings', 'chapters'].includes(sk) && !e.doi && !/No DOI registered/i.test(e.notes || '')) issues.push({ key: 'doi:' + e.id, level: 'info', text: `No DOI: "${shorten(e.f.title || e.body, 80)}"`, entryId: e.id });
  });
  let ignored = [];
  try { ignored = JSON.parse(Store.setting('ignored_issues') || '[]'); } catch { ignored = []; }
  return issues.filter(i => !ignored.includes(i.key));
}
function shorten(s, n) { s = String(s || '').replace(/\s+/g, ' '); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
