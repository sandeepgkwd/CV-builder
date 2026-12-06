/* =====================================================================
   ui.js — screens and interactions (Bootstrap 5, no framework)
   CV builder - Dr. Sandeep Gaikwad V 1.0
   ===================================================================== */
'use strict';

const APP_TITLE = 'CV builder - Dr. Sandeep Gaikwad V 1.0';
const ICON = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  folder: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z',
  archive: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4',
  export: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6M9 15l3 3 3-3',
  settings: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  tool: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  edit: 'M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z',
  clip: 'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48',
  up: 'M12 19V5M5 12l7-7 7 7',
  down: 'M12 5v14M19 12l-7 7-7-7',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeoff: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM3 3l18 18',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  open: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3',
  link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
  plus: 'M12 5v14M5 12h14',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  text: 'M4 7V4h16v3M9 20h6M12 4v16',
  rename: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z',
  alert: 'M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z',
  check: 'M20 6L9 17l-5-5',
  refresh: 'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35',
  cap: 'M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5',
  briefcase: 'M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  checksq: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  bookopen: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z',
  users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  award: 'M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM8.21 13.89L7 23l5-3 5 3-1.21-9.12',
  userplus: 'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6',
  mic: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8',
  monitor: 'M20 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8 21h8M12 17v4',
  calendar: 'M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18',
  eyecheck: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM9 12l2 2 4-4',
  layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  box: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.27 6.96L12 12.01l8.73-5.05M12 22.08V12',
  activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
  chart: 'M18 20V10M12 20V4M6 20v-6',
  merge: 'M8 6h8M8 12h8M8 18h8M3 6h.01M3 12h.01M3 18h.01M18 3l3 3-3 3',
  scissors: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4L8.12 15.88M14.47 14.48L20 20M8.12 8.12L12 12',
  image: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
  crop: 'M6.13 1L6 16a2 2 0 0 0 2 2h15M1 6.13L16 6a2 2 0 0 1 2 2v15',
  import: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 11v6M9 14l3 3 3-3',
  mail: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6',
  undo: 'M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13',
};
const SECTION_ICONS = { summary: 'chart', education: 'cap', experience: 'briefcase', positions: 'star', responsibilities: 'checksq', thesis_examined: 'bookopen',
  affiliations: 'users', awards: 'award', phd_students: 'userplus', resource_person: 'mic', presentations: 'monitor', events: 'calendar', reviewer: 'eyecheck',
  projects: 'layers', products: 'box', extracurricular: 'activity', misc: 'layers', publications: 'book' };
const PUB_ICON = { journals: 'book', proceedings: 'monitor', chapters: 'bookopen', patents: 'award', copyrights: 'star', under_review: 'edit' };
const sectionIcon = s => SECTION_ICONS[s.key] || (s.kind === 'text' ? 'text' : 'list');
const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24"><path d="${ICON[n]}"/></svg>`;
const $ = sel => document.querySelector(sel);

const State = {
  view: 'dashboard', sectionId: null, filter: '', tagFilter: '', yearFilter: '', noDocs: false, flash: null,
  catFilter: '', pubType: '', withDocs: false,
  search: '', vaultSearch: '', vaultSection: '', vaultUnlinked: false, selected: new Set(),
  exportOpts: null, staged: [],
};
let modal;

/* ============================ boot ============================ */
document.addEventListener('DOMContentLoaded', async () => {
  document.title = APP_TITLE;
  modal = new bootstrap.Modal('#appModal');
  try { await Store.init(); }
  catch (e) {
    console.error(e);
    $('#main').innerHTML = `<div class="alert alert-danger m-4"><b>Could not start the database.</b><br>${esc(e.message)}<br><br>Please open this app in Google Chrome or Microsoft Edge.</div>`;
    return;
  }
  setSaveStatus('All changes saved');
  wireEvents();
  render();
});

function go(view, extra = {}) {
  Object.assign(State, { view }, extra);
  document.getElementById('sidebar').classList.remove('open');
  render();
  window.scrollTo(0, 0);
}
function render() {
  renderStorageBadge();
  renderSidebar();
  const v = State.view, main = $('#main');
  if (v === 'dashboard') main.innerHTML = viewDashboard();
  else if (v === 'section') main.innerHTML = viewSection();
  else if (v === 'pubs') main.innerHTML = viewPubs();
  else if (v === 'import') main.innerHTML = viewImport();
  else if (v === 'files') { State.sectionId = Store.sectionByKey('files').id; main.innerHTML = viewSection(); }
  else if (v === 'vault') main.innerHTML = viewVault();
  else if (v === 'profile') main.innerHTML = viewProfile();
  else if (v === 'export') { main.innerHTML = viewExport(); refreshPreview(); }
  else if (v === 'settings') main.innerHTML = viewSettings();
  else if (v === 'search') main.innerHTML = viewSearch();
  else if (v === 'tools') { main.innerHTML = Tools.view(); Tools.afterRender(); }
  else if (v === 'about') main.innerHTML = viewAbout();
  if (State.flash) {
    const el = document.querySelector(`[data-entry-row="${State.flash}"]`);
    if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); }
    State.flash = null;
  }
}
function renderStorageBadge() {
  const b = $('#storageBadge');
  if (Store.vault) { b.className = 'badge text-bg-success'; b.textContent = 'Folder: ' + Store.vault.name; b.title = 'Uploaded files are saved in ' + Store.vault.name + '\\Documents'; }
  else if (Store.vaultPending) { b.className = 'badge text-bg-warning'; b.textContent = 'Folder disconnected'; b.title = 'Open Settings to reconnect'; }
  else { b.className = 'badge text-bg-danger'; b.textContent = 'No folder chosen'; b.title = 'Choose the application folder in Settings'; }
}

/* ============================ sidebar ============================ */
function renderSidebar() {
  const counts = Store.countBySection();
  const docN = Store.one('SELECT count(*) n FROM documents').n;
  const fm = Store.sectionByKey('files');
  const link = (view, ic, label, active) => `<a class="side-link ${active ? 'active' : ''}" data-action="go" data-view="${view}">${icon(ic)}<span>${label}</span></a>`;
  let h = '<div class="side-group">Workspace</div>';
  h += link('dashboard', 'grid', 'Dashboard', State.view === 'dashboard');
  h += link('profile', 'user', 'Profile & Contact', State.view === 'profile');
  h += link('vault', 'folder', `Document Vault <span class="badge text-bg-light border">${docN}</span>`, State.view === 'vault');
  h += link('files', 'archive', `File Manager <span class="badge text-bg-light border">${counts[fm.id] || 0}</span>`, State.view === 'files');
  h += link('export', 'export', 'Export CV (Word / PDF)', State.view === 'export');
  h += link('tools', 'tool', 'Document Tools', State.view === 'tools');
  h += link('import', 'import', 'Import CV / Template', State.view === 'import');
  h += link('settings', 'settings', 'Settings & Backup', State.view === 'settings');
  h += link('about', 'info', 'About', State.view === 'about');
  h += '<div class="side-group">CV Sections</div>';
  let pubsShown = false;
  for (const s of Store.sections().filter(x => x.nav && x.exportable)) {
    if (isPubSection(s)) {
      if (pubsShown) continue;
      pubsShown = true;
      const n = pubSections().reduce((t, x) => t + (counts[x.id] || 0), 0);
      h += `<a class="side-link ${State.view === 'pubs' ? 'active' : ''}" data-action="go" data-view="pubs">${icon('book')}<span>Publications</span><span class="badge text-bg-light border">${n}</span></a>`;
      continue;
    }
    const n = ['list', 'labeled', 'misc'].includes(s.kind) ? `<span class="badge text-bg-light border">${counts[s.id] || 0}</span>` : '';
    h += `<a class="side-link ${State.view === 'section' && State.sectionId === s.id ? 'active' : ''} ${s.show_in_cv ? '' : 'dim'}"
      data-action="open-section" data-id="${s.id}">${icon(sectionIcon(s))}<span>${esc(s.name)}</span>${n}</a>`;
  }
  h += `<div class="px-2 mt-3"><button class="btn btn-sm btn-outline-secondary w-100" data-action="add-section">${icon('plus')} New section</button></div>
    <div class="side-foot">© ${new Date().getFullYear()} Dr. Sandeep V. Gaikwad</div>`;
  $('#sidebar').innerHTML = h;
}

/* ============================ dashboard ============================ */
function folderBanner() {
  if (Store.vault) return '';
  if (Store.vaultPending) return `<div class="card vault-banner mb-3"><div class="card-body d-flex align-items-center gap-3 flex-wrap">
      <div class="flex-grow-1"><b>The application folder needs permission again.</b><div class="page-sub">Chrome asks for this after a restart. Allow access to <b>${esc(Store.vaultPending.name)}</b> so documents can be opened and saved.</div></div>
      <button class="btn btn-warning btn-sm" data-action="reconnect-vault">Reconnect folder</button></div></div>`;
  if (!Store.vaultSupported()) return `<div class="alert alert-warning">This browser cannot save files to a folder on your computer. Please use Google Chrome or Microsoft Edge.</div>`;
  return `<div class="card vault-banner mb-3"><div class="card-body d-flex align-items-center gap-3 flex-wrap">
    <div class="flex-grow-1"><b>Choose the application folder before uploading documents.</b>
    <div class="page-sub">Pick the folder where this app is kept (the one with <i>index.html</i>). The app creates a <b>Documents</b> folder inside it and saves every uploaded file there with a unique name like <code>doc-journals-2024.pdf</code>. The database is saved in the same folder.</div></div>
    <button class="btn btn-primary btn-sm" data-action="pick-vault">${icon('folder')} Choose application folder</button></div></div>`;
}
function viewDashboard() {
  const p = profileData();
  const secs = Store.sections().filter(s => s.exportable);
  const counts = Store.countBySection();
  const dc = Store.docCountByEntry();
  const keyCount = k => { const s = Store.sectionByKey(k); return s ? (counts[s.id] || 0) : 0; };
  const pubs = keyCount('journals') + keyCount('proceedings') + keyCount('chapters');
  const listSecs = secs.filter(s => ['list', 'labeled'].includes(s.kind) && s.nav);
  const listEntries = Store.q(`SELECT id, section_id FROM entries WHERE section_id IN (${listSecs.map(s => s.id).join(',') || 0})`);
  const withDoc = listEntries.filter(e => dc[e.id]).length;
  const cover = listEntries.length ? Math.round(withDoc * 100 / listEntries.length) : 0;
  const months = totalExperience();
  const stat = (num, lbl) => `<div class="col-6 col-md-4 col-xl-2"><div class="card stat h-100"><div class="num">${num}</div><div class="lbl">${lbl}</div></div></div>`;
  const issues = qualityIssues();
  const recent = Store.documents().slice(0, 6);
  const metrics = preferredMetrics();

  let h = `<div class="d-flex justify-content-between align-items-end mb-3 flex-wrap gap-2">
    <div><h1 class="page-title">${esc(p.name || 'My CV')}</h1><div class="page-sub">${esc(p.degrees || '')}</div></div>
    <div class="d-flex gap-2"><button class="btn btn-outline-primary btn-sm" data-action="go" data-view="vault">${icon('upload')} Upload documents</button>
    <button class="btn btn-primary btn-sm" data-action="go" data-view="export">${icon('export')} Export CV</button></div></div>`;
  h += folderBanner();
  h += '<div class="row g-3 mb-3">';
  h += stat(listEntries.length, 'CV entries');
  h += stat(pubs, 'Research publications');
  h += stat(keyCount('patents'), 'Patents');
  h += stat(months ? fmtMonths(months).replace(/ Years?/, 'y').replace(/ Months?/, 'm') : '—', 'Teaching experience');
  h += stat(metrics[0] ? (metrics[0].f.citations || '—') : '—', metrics[0] ? `Citations (${esc(metrics[0].f.source)})` : 'Citations');
  h += stat(cover + '%', 'Entries with proof attached');
  h += '</div><div class="row g-3">';
  const rows = computeSummary();
  h += `<div class="col-xl-7"><div class="card h-100"><div class="card-header d-flex justify-content-between"><span>Brief Information (calculated automatically)</span><span class="page-sub fw-normal">updates as you add entries</span></div>
    <div class="card-body p-0"><table class="table table-sm sum-table mb-0"><thead class="table-light"><tr><th class="ps-3">#</th><th>Title</th><th>Total</th><th>Detail</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td class="ps-3">${r[0]}</td><td>${esc(r[1])}</td><td class="fw-semibold">${esc(r[2])}</td><td class="text-muted">${esc(r[3])}</td></tr>`).join('') || '<tr><td colspan="4" class="text-muted p-3">No entries yet.</td></tr>'}</tbody></table></div></div></div>`;
  h += `<div class="col-xl-5 d-flex flex-column gap-3"><div class="card"><div class="card-header">Data checks <span class="badge text-bg-${issues.length ? 'warning' : 'success'} ms-1">${issues.length}</span></div><div class="card-body py-2" style="max-height:280px;overflow:auto">`;
  h += issues.length ? issues.map(i => `<div class="issue">${icon(i.level === 'warning' ? 'alert' : 'file')}<div class="flex-grow-1">${esc(i.text)}</div>
      <div class="text-nowrap"><button class="btn btn-link btn-sm p-0" data-action="goto-entry" data-id="${i.entryId}">Open</button> · <button class="btn btn-link btn-sm p-0 text-muted" data-action="ignore-issue" data-key="${esc(i.key)}">Ignore</button></div></div>`).join('')
    : `<div class="text-success py-2">${icon('check')} No duplicates, placeholders, missing years or DOIs found.</div>`;
  h += `</div></div><div class="card"><div class="card-header">Proof documents by section</div><div class="card-body py-2" style="max-height:330px;overflow:auto">`;
  listSecs.forEach(s => {
    const es = listEntries.filter(e => e.section_id === s.id);
    if (!es.length) return;
    const w = es.filter(e => dc[e.id]).length, pc = Math.round(w * 100 / es.length);
    h += `<div class="mb-2" role="button" data-action="open-section" data-id="${s.id}" data-nodocs="1"><div class="d-flex justify-content-between small"><span>${esc(s.name)}</span><span class="text-muted">${w}/${es.length}</span></div>
      <div class="progress"><div class="progress-bar ${pc === 100 ? 'bg-success' : ''}" style="width:${pc}%"></div></div></div>`;
  });
  h += `</div></div></div></div><div class="card mt-3"><div class="card-header">Recently uploaded</div><div class="card-body">`;
  h += recent.length ? recent.map(d => docChip(d, true)).join(' ') : '<span class="text-muted">No documents yet. Open any CV entry and drop a certificate or paper on it.</span>';
  return h + '</div></div>';
}

/* ============================ section view ============================ */
function viewSection() {
  const s = Store.section(State.sectionId);
  if (!s) { State.view = 'dashboard'; return viewDashboard(); }
  const isFiles = s.key === 'files';
  const head = `<div class="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
    <div><div class="page-sub">${isFiles ? 'Personal documents (not printed in the CV)' : esc(s.group_name || 'CV section')}${s.show_in_cv || isFiles ? '' : ' · <span class="text-danger">hidden from CV export</span>'}</div>
    <h1 class="page-title">${isFiles ? 'File Manager' : esc(s.name)}</h1></div><div class="d-flex gap-2 flex-wrap">`;

  if (s.kind === 'summary') {
    const rows = computeSummary();
    return head + `</div></div><div class="alert alert-info">This table is calculated from your entries every time you open it or export the CV. Citation figures come from <a href="#" data-action="go" data-view="profile">Profile & Contact → Citation Metrics</a>.</div>
      <div class="card"><div class="card-body p-0"><table class="table mb-0 sum-table"><thead class="table-light"><tr><th class="ps-3">Sr</th><th>Title</th><th>Total</th><th>Detail</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td class="ps-3">${r[0]}</td><td>${esc(r[1])}</td><td class="fw-semibold">${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></div>`;
  }
  if (s.kind === 'text') {
    const e = Store.entries(s.id)[0] || { body: '' };
    return head + `</div></div><div class="card"><div class="card-body"><textarea class="form-control" id="text_${s.id}" rows="10">${esc(e.body)}</textarea>
      <button class="btn btn-primary mt-3" data-action="save-text-section" data-id="${s.id}">Save</button></div></div>`;
  }

  const all = Store.entries(s.id);
  const dc = Store.docCountByEntry();
  const list = applyFilters(all, dc);
  const isDoiSec = DOI_SECTION_KEYS.includes(s.key);
  let h = head + `
    <button class="btn btn-primary btn-sm" data-action="new-entry" data-id="${s.id}">${icon('plus')} Add ${isFiles ? 'file' : 'entry'}</button>
    ${isDoiSec ? `<button class="btn btn-outline-primary btn-sm" data-action="find-dois" data-id="${s.id}">${icon('search')} Find missing DOIs</button>` : ''}
    ${sortMenu([s])}${exportMenu(s)}</div></div>`;
  h += countersHtml(all, dc, s.kind === 'labeled' ? [] : categoryCounters(all));
  h += filterRow(all, list);
  h += '<div class="card overflow-hidden">';
  if (!list.length) h += `<div class="p-4 text-center text-muted">${all.length ? 'No entries match the filters.' : 'No entries yet. Click "Add".'}</div>`;
  const grouped = s.kind === 'labeled' ? [{ name: '', items: list }] : groupByCategory(list);
  grouped.forEach(g => {
    if (g.name) h += `<div class="cat-head">${esc(g.name)} <span class="text-muted fw-normal">(${g.items.length})</span></div>`;
    g.items.forEach((e, i) => { h += entryRow(e, s, i + 1, dc[e.id] || 0); });
  });
  return h + '</div>';
}

/* ---------- shared list helpers: filters, counters ---------- */
function applyFilters(all, dc) {
  let list = all;
  const f = State.filter.trim().toLowerCase();
  if (f) list = list.filter(e => `${e.title} ${e.body} ${e.tags} ${e.category} ${e.year || ''} ${e.doi} ${Object.values(e.f).join(' ')}`.toLowerCase().includes(f));
  if (State.tagFilter) list = list.filter(e => tagList(e.tags).some(t => t.toLowerCase() === State.tagFilter.toLowerCase()));
  if (State.yearFilter) list = list.filter(e => String(e.year) === State.yearFilter);
  if (State.catFilter) list = list.filter(e => (e.category || '') === State.catFilter);
  if (State.noDocs) list = list.filter(e => !dc[e.id]);
  if (State.withDocs) list = list.filter(e => dc[e.id]);
  return list;
}
function filterRow(all, list, extra = '') {
  const tags = [...new Set(all.flatMap(e => tagList(e.tags)))].sort();
  const years = [...new Set(all.map(e => e.year).filter(Boolean))].sort((a, b) => b - a);
  const any = State.filter || State.tagFilter || State.yearFilter || State.catFilter || State.noDocs || State.withDocs || State.pubType;
  return `<div class="d-flex gap-2 mb-2 flex-wrap align-items-center filter-row">${extra}
    <input class="form-control form-control-sm" style="max-width:260px" placeholder="Filter…" id="sectionFilter" value="${esc(State.filter)}">
    <select class="form-select form-select-sm" style="max-width:120px" id="yearFilter"><option value="">All years</option>${years.map(y => `<option ${String(y) === State.yearFilter ? 'selected' : ''}>${y}</option>`).join('')}</select>
    ${tags.length ? `<select class="form-select form-select-sm" style="max-width:170px" id="tagFilter"><option value="">All tags</option>${tags.map(t => `<option ${t === State.tagFilter ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : ''}
    <div class="form-check form-switch ms-1"><input class="form-check-input" type="checkbox" id="noDocsFilter" ${State.noDocs ? 'checked' : ''}><label class="form-check-label small" for="noDocsFilter">Without documents</label></div>
    ${any ? `<button class="btn btn-sm btn-link" data-action="clear-filters">Clear filters</button>` : ''}
    <span class="ms-auto page-sub">${list.length} of ${all.length} shown · drop files on an entry to attach them</span></div>`;
}
function categoryCounters(all) {
  const m = new Map();
  all.forEach(e => { if (e.category) m.set(e.category, (m.get(e.category) || 0) + 1); });
  return [...m.entries()].map(([k, v]) => ({ label: k, n: v, kind: 'cat', val: k }));
}
/** counter widgets above the filter row; each one filters the list when clicked */
function countersHtml(all, dc, extra = []) {
  const thisYear = new Date().getFullYear();
  const items = [
    { label: 'Total', n: all.length, kind: 'all', val: '', cls: 'c-total' },
    { label: 'With documents', n: all.filter(e => dc[e.id]).length, kind: 'withdocs', val: '1', cls: 'c-ok' },
    { label: 'Without documents', n: all.filter(e => !dc[e.id]).length, kind: 'nodocs', val: '1', cls: 'c-warn' },
    { label: `Year ${thisYear}`, n: all.filter(e => e.year === thisYear).length, kind: 'year', val: String(thisYear) },
    ...extra,
  ];
  const active = c => (c.kind === 'all' && !State.catFilter && !State.tagFilter && !State.noDocs && !State.withDocs && !State.yearFilter && !State.pubType) ||
    (c.kind === 'cat' && State.catFilter === c.val) || (c.kind === 'tag' && State.tagFilter === c.val) || (c.kind === 'nodocs' && State.noDocs) ||
    (c.kind === 'withdocs' && State.withDocs) || (c.kind === 'year' && State.yearFilter === c.val) || (c.kind === 'pubtype' && State.pubType === c.val);
  return `<div class="counter-row mb-2">${items.map(c => `<button class="counter ${c.cls || ''} ${active(c) ? 'active' : ''}" data-action="counter" data-kind="${c.kind}" data-val="${esc(c.val)}" title="Show ${esc(c.label)}">
    <span class="cn">${c.n}</span><span class="cl">${c.icon ? icon(c.icon) + ' ' : ''}${esc(c.label)}</span></button>`).join('')}</div>`;
}
function sortMenu(secs) {
  const ids = secs.map(s => s.id).join(',');
  return `<div class="dropdown"><button class="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown">Sort</button>
      <ul class="dropdown-menu"><li><a class="dropdown-item" data-action="sort-section" data-mode="newest" data-ids="${ids}">Newest first (by year)</a></li>
      <li><a class="dropdown-item" data-action="sort-section" data-mode="oldest" data-ids="${ids}">Oldest first (by year)</a></li></ul></div>`;
}

/* ============================ publications (all types in one page) ============================ */
function isPubSection(s) { return PUB_SECTION_KEYS.includes(s.key) || s.group_name === 'Publications'; }
function pubSections() { return Store.sections().filter(isPubSection); }
function viewPubs() {
  const secs = pubSections();
  const dc = Store.docCountByEntry();
  const byType = secs.map(s => ({ s, entries: Store.entries(s.id) }));
  const all = byType.flatMap(x => x.entries);
  const shown = State.pubType ? byType.filter(x => x.s.key === State.pubType) : byType;
  const scope = shown.flatMap(x => x.entries);
  const tagN = t => all.filter(e => tagList(e.tags).some(x => x.toLowerCase() === t.toLowerCase())).length;
  const typeCounters = secs.map(s => ({ label: s.name, n: byType.find(x => x.s.id === s.id).entries.length, kind: 'pubtype', val: s.key, cls: 'c-type' }));
  const idxCounters = ['Scopus', 'WoS', 'SCI', 'UGC Care', 'Q1', 'Q2'].map(t => ({ label: t, n: tagN(t), kind: 'tag', val: t, cls: 'c-idx' })).filter(c => c.n);
  const cur = State.pubType ? Store.sectionByKey(State.pubType) : null;
  let h = `<div class="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
    <div><div class="page-sub">Patents, copyrights, journal articles, conference proceedings, book chapters and manuscripts</div><h1 class="page-title">${icon('book', 'icon-lg')} Publications</h1></div>
    <div class="d-flex gap-2 flex-wrap"><button class="btn btn-primary btn-sm" data-action="new-pub">${icon('plus')} Add publication</button>
    <button class="btn btn-outline-primary btn-sm" data-action="find-dois-all">${icon('search')} Find missing DOIs</button>
    ${sortMenu(shown.map(x => x.s))}
    <div class="dropdown"><button class="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown" title="Export">${icon('download')} Export</button>
    <ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item" data-action="zip-pubs">${icon('archive')} Documents of shown publications (.zip)</a></li>
      <li><a class="dropdown-item" data-action="csv-pubs">${icon('list')} List of shown publications (Excel .csv)</a></li><li><hr class="dropdown-divider"></li>
      <li><a class="dropdown-item" data-action="pubs-export" data-fmt="pdf">${icon('file')} Shown publications as PDF</a></li>
      <li><a class="dropdown-item" data-action="pubs-export" data-fmt="docx">${icon('file')} Shown publications as Word</a></li></ul></div></div></div>`;
  h += countersHtml(all, dc, [...typeCounters, ...idxCounters]);
  const typeSel = `<select class="form-select form-select-sm" style="max-width:230px" id="pubTypeFilter"><option value="">All publication types</option>
    ${secs.map(s => `<option value="${s.key}" ${State.pubType === s.key ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>`;
  const list = applyFilters(scope, dc);
  h += filterRow(scope, list, typeSel);
  h += '<div class="card overflow-hidden">';
  if (!list.length) h += `<div class="p-4 text-center text-muted">No publications match the filters.</div>`;
  shown.forEach(({ s }) => {
    const items = list.filter(e => e.section_id === s.id);
    if (!items.length) return;
    h += `<div class="cat-head">${esc(s.name)} <span class="text-muted fw-normal">(${items.length})</span></div>`;
    items.forEach((e, i) => { h += entryRow(e, s, i + 1, dc[e.id] || 0); });
  });
  return h + '</div>' + (cur ? '' : '');
}

function exportMenu(s) {
  return `<div class="dropdown"><button class="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown" title="Export">${icon('download')} Export</button>
    <ul class="dropdown-menu dropdown-menu-end">
      <li><a class="dropdown-item" data-action="zip-section" data-id="${s.id}">${icon('archive')} All documents (.zip)</a></li>
      <li><a class="dropdown-item" data-action="csv-section" data-id="${s.id}">${icon('list')} List of entries (Excel .csv)</a></li>
      ${s.exportable ? `<li><hr class="dropdown-divider"></li>
      <li><a class="dropdown-item" data-action="section-export" data-fmt="pdf" data-id="${s.id}">${icon('file')} This section as PDF</a></li>
      <li><a class="dropdown-item" data-action="section-export" data-fmt="docx" data-id="${s.id}">${icon('file')} This section as Word</a></li>` : ''}
    </ul></div>`;
}
function entryRow(e, s, n, docCount) {
  const docs = docCount ? Store.docsForEntry(e.id) : [];
  const t = tagList(e.tags);
  const idxTags = ['Scopus', 'SCI', 'WoS', 'UGC Care', 'Q1', 'Q2', 'Q3', 'Q4'];
  const extra = s.key === 'experience' && e.date_from ? `<span class="tag">${esc(fmtDate(e.date_from))} → ${esc(e.date_to ? fmtDate(e.date_to) : 'present')} · ${fmtMonths(monthsBetween(e.date_from, e.date_to))}</span>` : '';
  return `<div class="entry-row ${e.show_in_cv || s.key === 'files' ? '' : 'hidden-cv'}" data-entry-row="${e.id}" data-drop-entry="${e.id}">
    <div class="entry-num">${n}</div>
    <div class="entry-main">
      ${e.title ? `<div class="entry-title">${esc(e.title)}</div>` : ''}
      <div class="entry-body">${linkify(esc(e.body))}</div>
      <div class="entry-meta">
        ${e.year ? `<span class="tag yr">${e.year}</span>` : ''}${extra}
        ${e.doi ? `<a class="tag doi" href="https://doi.org/${esc(e.doi)}" target="_blank" rel="noopener">DOI ${esc(e.doi)}</a>` : ''}
        ${t.map(x => `<span class="tag ${idxTags.includes(x) ? 'idx' : ''}">${esc(x)}</span>`).join('')}
        ${e.show_in_cv || s.key === 'files' ? '' : '<span class="tag warn">not in CV</span>'}
        ${docs.map(d => docChip(d)).join('')}
        ${!docs.length ? '<span class="no-doc">no document attached</span>' : ''}
        ${e.notes ? `<span class="tag" title="${esc(e.notes)}">note</span>` : ''}
      </div>
    </div>
    <div class="entry-actions">
      <div class="row1"><button class="btn-icon" title="Edit" data-action="edit-entry" data-id="${e.id}">${icon('edit')}</button>
      <button class="btn-icon" title="Attach documents" data-action="attach" data-id="${e.id}">${icon('clip')}</button>
      ${s.key === 'files' ? (docs.length ? `<button class="btn-icon" title="Download documents" data-action="zip-entry" data-id="${e.id}">${icon('download')}</button>` : '') : `<button class="btn-icon" title="${e.show_in_cv ? 'Hide from CV export' : 'Include in CV export'}" data-action="toggle-cv" data-id="${e.id}">${icon(e.show_in_cv ? 'eye' : 'eyeoff')}</button>`}</div>
      <div class="row1"><button class="btn-icon" title="Move up" data-action="move-entry" data-dir="-1" data-id="${e.id}">${icon('up')}</button>
      <button class="btn-icon" title="Move down" data-action="move-entry" data-dir="1" data-id="${e.id}">${icon('down')}</button>
      <button class="btn-icon danger" title="Delete" data-action="delete-entry" data-id="${e.id}">${icon('trash')}</button></div>
    </div></div>`;
}
function docChip(d, withSection) {
  const label = withSection && d.section_name ? `${d.name} · ${d.section_name}` : d.name;
  return `<span class="doc-chip" data-action="open-doc" data-id="${d.id}" title="Open ${esc(d.name)} (${esc(d.original_name || '')})">${icon('file')}${esc(label)}</span>`;
}
function linkify(s) { return s.replace(/(https?:\/\/[^\s<)]+[^\s<).,;])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'); }

/* ============================ entry editor ============================ */
function openEntryModal(entryId, sectionId, carry) {
  let e = entryId ? Store.entry(entryId) : { section_id: sectionId, show_in_cv: 1, tags: '', body: '', title: '', category: '', year: '', url: '', doi: '', notes: '', f: {}, body_custom: 0 };
  if (carry) e = { ...e, ...carry, section_id: sectionId, body: '', body_custom: 0 };
  const s = Store.section(e.section_id);
  const form = formOf(s);
  const ctx = { section: s, formKey: s.form };
  State.staged = [];
  const values = { ...e.f };
  if (s.form === 'contact' && !values.placement) values.placement = 'bio';
  if (!entryId && s.form === 'experience') values.designation = values.designation || '';
  const docs = entryId ? Store.docsForEntry(entryId) : [];
  const isFiles = s.key === 'files';

  const pubSel = isPubSection(s) ? `<div class="pubtype-bar mb-3"><label class="form-label small fw-semibold mb-1" for="pubTypeSel">Publication type</label>
    <div class="btn-group flex-wrap" role="group">${pubSections().map(x => `<button type="button" class="btn btn-sm ${x.id === s.id ? 'btn-primary' : 'btn-outline-primary'}" data-action="pub-type" data-id="${x.id}">${icon(PUB_ICON[x.key] || 'book')} ${esc(x.name)}</button>`).join('')}</div>
    <div class="form-text">The form below changes with the type.${entryId && e.section_id !== Store.entry(entryId).section_id ? ' <b>The entry will move to this type when you save.</b>' : ''}</div></div>` : '';
  let h = `<div class="modal-header"><h5 class="modal-title">${icon(isPubSection(s) ? 'book' : sectionIcon(s))} ${entryId ? 'Edit' : 'Add'} · ${esc(isFiles ? 'File Manager' : isPubSection(s) ? 'Publication' : s.name)}</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
  <div class="modal-body"><form id="entryForm" data-id="${entryId || ''}" data-section="${s.id}" data-custom="${e.body_custom ? 1 : 0}" novalidate>${pubSel}`;
  h += renderFields(form, values, ctx);
  if (s.form === 'experience') h += `<div class="mt-2 small fw-semibold text-primary" id="expCalc"></div>`;
  if (form.pub) {
    h += `<div class="row g-2 mt-1"><div class="col-md-6"><label class="form-label small mb-1" for="e_doi">DOI</label>
      <input class="form-control form-control-sm" id="e_doi" name="doi" value="${esc(e.doi)}" placeholder="10.xxxx/xxxxx"></div>
      <div class="col-md-6 d-flex align-items-end gap-2"><button type="button" class="btn btn-sm btn-outline-primary" data-action="doi-find">${icon('search')} Find DOI online</button>
      <button type="button" class="btn btn-sm btn-outline-secondary" data-action="doi-fill">Fill fields from DOI</button></div>
      <div class="col-12" id="doiResults"></div></div>`;
  }
  if (!form.noText) {
    h += `<div class="mt-3"><div class="d-flex justify-content-between align-items-end"><label class="form-label small mb-1 fw-semibold" for="e_body">Text printed in the CV
      <span class="fw-normal text-muted">(generated from the fields; you can edit it)</span></label>
      <span class="small" id="customFlag">${e.body_custom ? `<span class="text-warning">edited by you</span> · <a href="#" data-action="regen-text">Regenerate from fields</a>` : ''}</span></div>
      <textarea class="form-control" id="e_body" name="body" rows="${s.form === 'misc' ? 3 : 4}">${esc(e.body)}</textarea>
      ${s.kind === 'labeled' ? '<div class="form-text">Each line prints on its own line; the first line is bold.</div>' : ''}</div>`;
  }
  if (!form.noYear) {
    h += `<div class="row g-2 mt-1"><div class="col-md-3"><label class="form-label small mb-1" for="e_year">Year</label>
      <input class="form-control form-control-sm" id="e_year" name="year" type="number" min="1950" max="2100" value="${e.year || ''}" data-touched="${entryId && e.year ? 1 : 0}"></div>
      <div class="col-md-9"><label class="form-label small mb-1" for="e_tags">Tags (comma separated)</label><input class="form-control form-control-sm" id="e_tags" name="tags" value="${esc(e.tags)}">
      <div class="tag-suggest mt-1 d-flex flex-wrap gap-1">${(isFiles ? ['Identity', 'Bank', 'Salary', 'Tax', 'Important'] : TAG_SUGGESTIONS).map(t => `<span class="tag" data-action="add-tag" data-tag="${t}">+ ${t}</span>`).join('')}</div></div></div>`;
    h += `<div class="row g-2 mt-1"><div class="col-md-6"><label class="form-label small mb-1" for="e_url">Link / URL</label><input class="form-control form-control-sm" id="e_url" name="url" value="${esc(e.url)}"></div>
      <div class="col-md-6"><label class="form-label small mb-1" for="e_notes">Private notes (not exported)</label><input class="form-control form-control-sm" id="e_notes" name="notes" value="${esc(e.notes)}"></div></div>`;
  }
  if (!isFiles && !['contact', 'metric'].includes(s.form)) h += `<div class="form-check mt-3"><input class="form-check-input" type="checkbox" name="show_in_cv" id="showInCv" ${e.show_in_cv ? 'checked' : ''}><label class="form-check-label" for="showInCv">Include in CV export</label></div>`;
  if (!entryId && !['contact', 'link', 'metric'].includes(s.form)) h += `<div class="form-check"><input class="form-check-input" type="checkbox" name="position_top" id="posTop" ${s.kind === 'labeled' || s.form === 'misc' ? '' : 'checked'}><label class="form-check-label" for="posTop">Add at the top of the list</label></div>`;
  if (!form.noDocs) {
    h += `<label class="form-label small mt-3 mb-1 fw-semibold">Documents (PDF, images, any file — several at once)</label>
      <div id="entryDocs" class="d-flex flex-wrap gap-2 mb-2">${docChipsEditable(docs)}</div>
      <div class="dropzone" data-dropzone="entry">${icon('upload', 'icon-lg')}<div>Drop files here or click to choose</div><div class="small" id="stagedList"></div></div>`;
  }
  h += `</form></div><div class="modal-footer">
    ${entryId ? `<button class="btn btn-outline-danger me-auto" data-action="delete-entry" data-id="${entryId}" data-close="1">Delete</button>` : ''}
    <button class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
    <button class="btn btn-primary" data-action="save-entry">Save</button></div>`;
  showModal(h, form.fields.length > 6 ? 'modal-xl' : 'modal-lg');
  initCombos($('#entryForm'));
  updateGenerated(!entryId);
}
function docChipsEditable(docs) {
  return docs.map(d => `<span class="doc-chip">${icon('file')}<span data-action="open-doc" data-id="${d.id}">${esc(d.name)}</span>
    <button type="button" class="btn-icon danger p-0 ms-1" data-action="delete-doc" data-id="${d.id}" data-refresh="modal" title="Delete">${icon('trash')}</button></span>`).join('');
}
function initCombos(root) {
  root.querySelectorAll('[data-combo-for]').forEach(sel => {
    const inp = document.getElementById(sel.dataset.comboFor);
    const box = root.querySelector(`[data-combo-new="${sel.dataset.comboFor}"]`);
    sel.dataset.prev = sel.value;
    sel.addEventListener('change', () => {
      if (sel.value === '__new') {
        box.classList.remove('d-none'); inp.value = ''; sel.required = false; inp.focus();
      } else {
        box.classList.add('d-none'); sel.required = !!sel.dataset.req; inp.value = sel.value; sel.dataset.prev = sel.value;
      }
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
}
/** confirm a value typed under "+ Add new…": it becomes a normal option and is remembered for next time */
function comboSave(id) {
  const inp = document.getElementById(id);
  const sel = document.querySelector(`[data-combo-for="${id}"]`);
  const box = document.querySelector(`[data-combo-new="${id}"]`);
  const v = inp.value.trim();
  if (!v) { inp.focus(); return toast('Type a value first.', 'warning'); }
  if (![...sel.options].some(o => o.value === v)) {
    const o = document.createElement('option'); o.value = v; o.textContent = v;
    sel.insertBefore(o, sel.querySelector('option[value="__new"]'));
  }
  sel.value = v; sel.dataset.prev = v; sel.required = !!sel.dataset.req;
  inp.value = v; box.classList.add('d-none');
  if (inp.dataset.comboKey) addCustomOption(inp.dataset.comboKey, v);
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  toast(`"${v}" saved to the list.`);
}
function comboCancel(id) {
  const inp = document.getElementById(id);
  const sel = document.querySelector(`[data-combo-for="${id}"]`);
  sel.value = sel.dataset.prev || ''; sel.required = !!sel.dataset.req;
  inp.value = sel.value === '__new' ? '' : sel.value;
  document.querySelector(`[data-combo-new="${id}"]`).classList.add('d-none');
  inp.dispatchEvent(new Event('input', { bubbles: true }));
}
/** regenerate the CV text from the fields (unless the user edited the text) */
function updateGenerated(initial) {
  const formEl = $('#entryForm');
  if (!formEl) return;
  const s = Store.section(+formEl.dataset.section), form = formOf(s);
  const f = readFields(form, formEl);
  const yearEl = formEl.querySelector('[name=year]');
  const autoYear = form.year(f);
  if (yearEl && yearEl.dataset.touched !== '1' && autoYear) yearEl.value = autoYear;
  const gen = form.gen(f, { year: (yearEl && yearEl.value) || autoYear, section: s });
  const body = formEl.querySelector('[name=body]');
  if (body && formEl.dataset.custom !== '1' && !(initial === false && false)) {
    if (gen.body || !body.value) body.value = gen.body;
  }
  const exp = document.getElementById('expCalc');
  if (exp) exp.textContent = f.join ? `Experience: ${fmtMonths(monthsBetween(f.join, f.end))}${f.end ? '' : ' (currently working)'}` : '';
}

async function saveEntryForm() {
  const formEl = $('#entryForm');
  if (!formEl.reportValidity()) return;
  const fd = new FormData(formEl);
  const id = +formEl.dataset.id || null;
  const s = Store.section(+formEl.dataset.section);
  const form = formOf(s);
  const old = id ? Store.entry(id) : null;
  const f = readFields(form, formEl);
  const year = +fd.get('year') || form.year(f) || null;
  const gen = form.gen(f, { year, section: s });
  const custom = formEl.dataset.custom === '1';
  const body = form.noText ? gen.body : (String(fd.get('body') || '').trim() || gen.body);
  if (!body.trim() && !gen.title) return toast('Please fill in the form first.', 'warning');
  const [df, dt] = form.dates || ['', ''];
  const e = {
    id, section_id: s.id, fields: f, body, body_custom: custom ? 1 : 0,
    title: gen.title !== undefined ? gen.title : (old ? old.title : ''),
    category: gen.category !== undefined ? gen.category : (old ? old.category : ''),
    year, date_from: df ? f[df] || '' : '', date_to: dt ? f[dt] || '' : '',
    tags: fd.get('tags') ?? (old ? old.tags : ''), url: String(fd.get('url') ?? (old ? old.url : '')).trim(),
    doi: String(fd.get('doi') ?? (old ? old.doi : '')).trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, ''),
    notes: String(fd.get('notes') ?? (old ? old.notes : '')).trim(),
    show_in_cv: formEl.querySelector('[name=show_in_cv]') ? !!fd.get('show_in_cv') : (s.key === 'files' ? 0 : 1),
    position: fd.get('position_top') ? 'top' : 'bottom',
  };
  if (form.pub || form.pubType) {
    const typeTags = Object.values(PUB_TYPE_TAG);
    e.tags = normTags([...tagList(e.tags).filter(t => !typeTags.includes(t)), ...pubAutoTags(s.form, f)]);
  }
  if (s.form === 'metric' && JSON.stringify(f) !== JSON.stringify(old ? old.f : {})) { f.updated = f.updated && old && old.f.updated !== f.updated ? f.updated : new Date().toISOString().slice(0, 10); e.body = metricLine(f); }
  if (s.form === 'link' && e.body && !/^https?:\/\//i.test(e.body)) { e.body = 'https://' + e.body; e.fields.url = e.body; }
  if (!id && ['list', 'labeled'].includes(s.kind) && s.key !== 'files') {
    const k = titleKey(e);
    const ids = Store.sections().filter(x => PUB_SECTION_KEYS.includes(x.key) || x.id === s.id).map(x => x.id);
    const dup = k.length >= 25 && Store.q(`SELECT * FROM entries WHERE section_id IN (${ids.join(',')})`).map(parseFields).find(x => titleKey(x) === k);
    if (dup && !confirm(`This looks like an entry that already exists in "${Store.section(dup.section_id).name}":\n\n${shorten(dup.body, 200)}\n\nSave anyway?`)) return;
  }
  const moved = old && old.section_id !== s.id;
  const newId = Store.saveEntry(e);
  if (moved) for (const d of Store.docsForEntry(newId)) { try { await Store.linkDocument(d.id, newId); } catch (x) { console.warn(x); } }
  const staged = State.staged; State.staged = [];
  try { for (const file of staged) await Store.addDocument(file, newId); }
  catch (err) { toast('Saved, but a document could not be stored: ' + err.message, 'danger'); }
  modal.hide();
  toast(`Saved${staged.length ? ` with ${staged.length} document${staged.length > 1 ? 's' : ''}` : ''}.`);
  State.flash = newId;
  render();
}

/* ============================ DOI (Crossref) ============================ */
function wordsOf(s) { return String(s || '').toLowerCase().replace(/<[^>]+>/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 2); }
function similarity(a, b) {
  const A = new Set(wordsOf(a)), B = new Set(wordsOf(b));
  if (!A.size || !B.size) return 0;
  let n = 0; A.forEach(w => B.has(w) && n++);
  return n / Math.max(A.size, B.size);
}
function titleForSearch(e) {
  if (e.f && e.f.title) return e.f.title;
  const m = String(e.body).match(/[“"]([^”"]{15,})[”"]/);
  if (m) return m[1];
  const a = String(e.body).replace(/https?:\/\/\S+/g, '').match(/\(\d{4}\)\.?\s*([^.]{15,})\./);
  return a ? a[1] : String(e.body).slice(0, 180);
}
async function crossrefSearch(title, extra = '') {
  const url = `https://api.crossref.org/works?rows=5&select=DOI,title,container-title,issued,author,type&query.bibliographic=${encodeURIComponent((title + ' ' + extra).slice(0, 300))}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('Crossref answered ' + r.status);
  const j = await r.json();
  return (j.message.items || []).map(it => ({
    doi: it.DOI, title: (it.title || [''])[0], venue: (it['container-title'] || [''])[0],
    year: it.issued && it.issued['date-parts'] && it.issued['date-parts'][0][0], score: similarity(title, (it.title || [''])[0]),
    authors: (it.author || []).map(a => a.family).filter(Boolean).slice(0, 4).join(', '),
  })).sort((a, b) => b.score - a.score);
}
async function crossrefWork(doi) {
  const r = await fetch('https://api.crossref.org/works/' + encodeURIComponent(doi));
  if (!r.ok) throw new Error(r.status === 404 ? 'DOI not found' : 'Crossref answered ' + r.status);
  const it = (await r.json()).message;
  const au = (it.author || []).map(a => `${a.family || ''}${a.given ? ', ' + a.given.split(/[\s.-]+/).filter(Boolean).map(x => x[0] + '.').join(' ') : ''}`);
  const authors = au.length > 1 ? au.slice(0, -1).join(', ') + ', & ' + au[au.length - 1] : (au[0] || '');
  const dp = (it.issued && it.issued['date-parts'] && it.issued['date-parts'][0]) || [];
  return { authors, title: (it.title || [''])[0], venue: (it['container-title'] || [''])[0], volume: it.volume || '', issue: it.issue || '', pages: it.page || '',
    publisher: it.publisher || '', isbn: (it.ISSN || it.ISBN || [])[0] || '', date: dp.length === 3 ? `${dp[0]}-${String(dp[1]).padStart(2, '0')}-${String(dp[2]).padStart(2, '0')}` : '', year: dp[0] };
}
async function findDoisForSection(sectionIds) {
  const ids = [].concat(sectionIds);
  const title = ids.length === 1 ? Store.section(ids[0]).name : 'Publications';
  const todo = ids.flatMap(id => Store.entries(id)).filter(e => !e.doi && !/No DOI registered/i.test(e.notes || ''));
  if (!todo.length) return toast('Every publication here already has a DOI (or is marked as having none).');
  showModal(`<div class="modal-header"><h5 class="modal-title">Find missing DOIs · ${esc(title)}</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body"><div id="doiProgress" class="mb-2 small">Searching Crossref… 0 / ${todo.length}</div><div id="doiTable"></div></div>
    <div class="modal-footer"><span class="small text-muted me-auto">Matches with ≥ 85% title similarity are ticked automatically. Check the others before applying.</span>
    <button class="btn btn-secondary" data-bs-dismiss="modal">Close</button><button class="btn btn-primary" data-action="apply-dois" disabled>Apply ticked DOIs</button></div>`, 'modal-xl');
  const rows = [];
  for (let i = 0; i < todo.length; i++) {
    const e = todo[i];
    let best = null, err = '';
    try { best = (await crossrefSearch(titleForSearch(e), e.year || ''))[0] || null; } catch (x) { err = x.message; }
    rows.push({ e, best, err });
    const prog = document.getElementById('doiProgress');
    if (!prog) return;          // modal closed
    prog.textContent = `Searching Crossref… ${i + 1} / ${todo.length}`;
    if (err && i === 0) { prog.innerHTML = `<span class="text-danger">Could not reach Crossref (${esc(err)}). Check the internet connection.</span>`; return; }
  }
  document.getElementById('doiProgress').textContent = `${rows.filter(r => r.best && r.best.score >= 0.85).length} confident matches out of ${rows.length}.`;
  document.getElementById('doiTable').innerHTML = `<table class="table table-sm small"><thead><tr><th></th><th>Entry</th><th>Best match on Crossref</th><th>DOI</th><th>Match</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td><input type="checkbox" class="form-check-input" data-doi-entry="${r.e.id}" data-doi="${r.best ? esc(r.best.doi) : ''}" ${r.best && r.best.score >= 0.85 ? 'checked' : ''} ${r.best ? '' : 'disabled'}></td>
      <td style="max-width:300px">${esc(shorten(titleForSearch(r.e), 120))}</td><td style="max-width:300px">${r.best ? esc(shorten(r.best.title, 120)) + `<div class="text-muted">${esc(r.best.venue || '')} ${r.best.year || ''}</div>` : esc(r.err || 'no match')}</td>
      <td>${r.best ? `<a href="https://doi.org/${esc(r.best.doi)}" target="_blank" rel="noopener">${esc(r.best.doi)}</a>` : ''}</td><td>${r.best ? Math.round(r.best.score * 100) + '%' : ''}</td></tr>`).join('')}</tbody></table>`;
  document.querySelector('[data-action="apply-dois"]').disabled = false;
}

/* ============================ citation metrics fetch ============================ */
async function fetchMetric(entryId) {
  const e = Store.entry(entryId);
  const src = (e.f.source || '').toLowerCase();
  let prof = e.f.profile || '';
  const orcidLink = Store.entriesByKey('links').find(l => /orcid/i.test(l.title));
  const res = {};
  if (src.includes('openalex')) {
    const orcid = (prof.match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/) || (orcidLink && orcidLink.body.match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/)) || [])[0];
    const aid = (prof.match(/\bA\d{6,}\b/) || [])[0];
    if (!orcid && !aid) throw new Error('Add your ORCID (or OpenAlex author ID) in the Profile ID field.');
    const r = await fetch(`https://api.openalex.org/authors/${aid || 'orcid:' + orcid}`);
    if (!r.ok) throw new Error('OpenAlex answered ' + r.status);
    const j = await r.json();
    Object.assign(res, { citations: j.cited_by_count, h_index: j.summary_stats && j.summary_stats.h_index, i10_index: j.summary_stats && j.summary_stats.i10_index, documents: j.works_count });
  } else if (src.includes('semantic')) {
    const id = (prof.match(/\d{5,}/) || [])[0];
    if (!id) throw new Error('Add your Semantic Scholar author ID in the Profile ID field.');
    const r = await fetch(`https://api.semanticscholar.org/graph/v1/author/${id}?fields=hIndex,citationCount,paperCount`);
    if (!r.ok) throw new Error('Semantic Scholar answered ' + r.status);
    const j = await r.json();
    Object.assign(res, { citations: j.citationCount, h_index: j.hIndex, documents: j.paperCount });
  } else if (src.includes('scopus')) {
    const id = (prof.match(/authorId=(\d+)/) || prof.match(/\b(\d{8,})\b/) || [])[1];
    const key = Store.setting('scopus_api_key');
    if (!id) throw new Error('Add your Scopus author ID in the Profile ID field.');
    if (!key) throw new Error('Scopus needs a free API key from dev.elsevier.com. Add it under Citation Metrics → Scopus API key, or enter the numbers manually.');
    const r = await fetch(`https://api.elsevier.com/content/author/author_id/${id}?view=METRICS&apiKey=${encodeURIComponent(key)}&httpAccept=application/json`);
    if (!r.ok) throw new Error('Scopus answered ' + r.status + (r.status === 401 ? ' (API key not accepted)' : ''));
    const j = (await r.json())['author-retrieval-response'][0];
    Object.assign(res, { citations: +j.coredata['citation-count'], documents: +j.coredata['document-count'], h_index: +j['h-index'] });
  } else {
    throw new Error(`${e.f.source} does not offer automatic access. Open the profile, then click Edit and type the numbers.`);
  }
  const f = { ...e.f };
  Object.entries(res).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') f[k] = String(v); });
  f.updated = new Date().toISOString().slice(0, 10);
  Store.saveEntry({ ...e, fields: f, body: metricLine(f) });
  return f;
}

/* ============================ vault view ============================ */
function viewVault() {
  const secs = Store.sections().filter(s => !['summary', 'text', 'bio'].includes(s.kind) && s.form !== 'contact' && s.form !== 'link' && s.form !== 'metric');
  let docs = Store.documents();
  const words = State.vaultSearch.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length) docs = docs.filter(d => { const t = `${d.name} ${d.original_name} ${d.tags} ${d.e_title || ''} ${d.e_body || ''} ${d.section_name || ''}`.toLowerCase(); return words.every(w => t.includes(w)); });
  if (State.vaultSection) docs = docs.filter(d => String(d.section_id) === State.vaultSection);
  if (State.vaultUnlinked) docs = docs.filter(d => !d.entry_id);
  const sel = State.selected;
  let h = `<div class="d-flex justify-content-between align-items-end mb-3 flex-wrap gap-2"><div><h1 class="page-title">Document Vault</h1>
    <div class="page-sub">All uploaded files. ${Store.vault ? `Saved in <b>${esc(Store.vault.name)}\\Documents</b>` : 'No application folder chosen yet'} · names follow <code>doc-section-year.ext</code> and are never overwritten.</div></div>
    <div class="d-flex gap-2"><button class="btn btn-primary btn-sm" data-action="vault-upload">${icon('upload')} Upload files</button>
    <div class="dropdown"><button class="btn btn-outline-primary btn-sm dropdown-toggle" data-bs-toggle="dropdown">${icon('download')} Export</button>
      <ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item ${sel.size ? '' : 'disabled'}" data-action="zip-selected">Selected files (${sel.size}) as .zip</a></li>
      <li><a class="dropdown-item" data-action="csv-vault">Document list (Excel .csv)</a></li></ul></div></div></div>`;
  h += folderBanner();
  h += `<div class="dropzone mb-3" data-dropzone="vault">${icon('upload', 'icon-lg')}<div>Drop files here to add them to the vault. You can link each one to a CV entry afterwards.</div></div>`;
  h += `<div class="d-flex gap-2 mb-2 flex-wrap align-items-center">
    <input class="form-control form-control-sm" style="max-width:320px" id="vaultSearch" placeholder="Search file names and linked entries…" value="${esc(State.vaultSearch)}">
    <select class="form-select form-select-sm" style="max-width:260px" id="vaultSection"><option value="">All sections</option>${secs.map(s => `<option value="${s.id}" ${String(s.id) === State.vaultSection ? 'selected' : ''}>${esc(s.key === 'files' ? 'File Manager' : s.name)}</option>`).join('')}</select>
    <div class="form-check form-switch"><input class="form-check-input" type="checkbox" id="vaultUnlinked" ${State.vaultUnlinked ? 'checked' : ''}><label class="form-check-label small" for="vaultUnlinked">Not linked only</label></div>
    <span class="ms-auto page-sub">${docs.length} file(s)</span></div>`;
  h += `<div class="card"><div class="table-responsive"><table class="table table-hover table-docs mb-0"><thead class="table-light"><tr>
    <th style="width:30px"><input type="checkbox" class="form-check-input" data-action="select-all" ${docs.length && docs.every(d => sel.has(d.id)) ? 'checked' : ''}></th>
    <th>File</th><th>Linked to</th><th>Size</th><th>Added</th><th>Stored</th><th class="text-end">Actions</th></tr></thead><tbody>`;
  if (!docs.length) h += '<tr><td colspan="7" class="text-center text-muted p-4">No documents yet.</td></tr>';
  docs.forEach(d => {
    h += `<tr><td><input type="checkbox" class="form-check-input" data-action="select-doc" data-id="${d.id}" ${sel.has(d.id) ? 'checked' : ''}></td>
      <td class="fname"><a href="#" data-action="open-doc" data-id="${d.id}">${esc(d.name)}</a><div class="small text-muted text-truncate">${esc(d.original_name || '')}</div></td>
      <td style="max-width:380px">${d.entry_id ? `<span class="tag cat">${esc(d.section_key === 'files' ? 'File Manager' : d.section_name || '')}</span> <a href="#" class="small" data-action="goto-entry" data-id="${d.entry_id}">${esc(shorten(d.e_title || d.e_body, 90))}</a>` : '<span class="text-warning small">Not linked</span>'}</td>
      <td class="small text-muted">${fmtSize(d.size)}</td><td class="small text-muted">${esc((d.uploaded_at || '').slice(0, 10))}</td>
      <td><span class="badge ${d.storage === 'vault' ? 'text-bg-success' : 'text-bg-light border'}">${d.storage === 'vault' ? 'Folder' : 'Browser'}</span></td>
      <td class="text-end text-nowrap"><button class="btn-icon" title="Open" data-action="open-doc" data-id="${d.id}">${icon('open')}</button>
        <button class="btn-icon" title="Download / export" data-action="download-doc" data-id="${d.id}">${icon('download')}</button>
        <button class="btn-icon" title="Link to an entry" data-action="link-doc" data-id="${d.id}">${icon('link')}</button>
        <button class="btn-icon" title="Rename" data-action="rename-doc" data-id="${d.id}">${icon('rename')}</button>
        <button class="btn-icon danger" title="Delete" data-action="delete-doc" data-id="${d.id}">${icon('trash')}</button></td></tr>`;
  });
  return h + '</tbody></table></div></div>';
}
function fmtSize(b) { return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
function openLinkModal(docId) {
  const d = Store.document(docId);
  const secs = Store.sections().filter(s => ['list', 'labeled', 'misc', 'files'].includes(s.kind));
  const cur = d.entry_id ? Store.entry(d.entry_id) : null;
  const sid = cur ? cur.section_id : secs[0].id;
  showModal(`<div class="modal-header"><h5 class="modal-title">Link "${esc(d.name)}"</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body"><label class="form-label small">Section</label>
    <select class="form-select mb-2" id="linkSection">${secs.map(s => `<option value="${s.id}" ${s.id === sid ? 'selected' : ''}>${esc(s.key === 'files' ? 'File Manager' : s.name)}</option>`).join('')}</select>
    <input class="form-control form-control-sm mb-2" id="linkFilter" placeholder="Filter entries…"><select class="form-select" id="linkEntry" size="10"></select>
    <div class="form-text">The file is renamed to match the new section and year.</div></div>
    <div class="modal-footer"><button class="btn btn-outline-secondary me-auto" data-action="unlink-doc" data-id="${docId}">Unlink</button>
    <button class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" data-action="save-link" data-id="${docId}">Link</button></div>`);
  const fill = () => {
    const f = $('#linkFilter').value.toLowerCase();
    $('#linkEntry').innerHTML = Store.entries(+$('#linkSection').value).filter(e => !f || (e.title + ' ' + e.body).toLowerCase().includes(f))
      .map(e => `<option value="${e.id}" ${cur && cur.id === e.id ? 'selected' : ''}>${esc((e.year ? e.year + ' · ' : '') + shorten(e.title ? e.title + ' — ' + e.body : e.body, 140))}</option>`).join('');
  };
  $('#linkSection').addEventListener('change', fill);
  $('#linkFilter').addEventListener('input', fill);
  fill();
}

/* ============================ search ============================ */
function viewSearch() {
  const words = State.search.toLowerCase().split(/\s+/).filter(Boolean);
  const secs = Object.fromEntries(Store.sections().map(s => [s.id, s]));
  const match = t => words.every(w => t.toLowerCase().includes(w));
  const entries = Store.q('SELECT * FROM entries').map(parseFields).filter(e => match(`${e.title} ${e.body} ${e.tags} ${e.category} ${e.notes} ${e.url} ${e.doi} ${e.year || ''} ${secs[e.section_id].name}`));
  const docs = Store.documents().filter(d => match(`${d.name} ${d.original_name} ${d.tags} ${d.notes}`));
  const hl = s => { let x = esc(s); words.forEach(w => { x = x.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark>$1</mark>'); }); return x; };
  let h = `<h1 class="page-title mb-1">Search: “${esc(State.search)}”</h1><div class="page-sub mb-3">${entries.length} entries · ${docs.length} documents by file name</div>`;
  if (docs.length) h += `<div class="card mb-3"><div class="card-header">Documents</div><div class="card-body d-flex flex-wrap gap-2">${docs.map(d => docChip(d, true)).join('')}</div></div>`;
  h += '<div class="card"><div class="card-header">Entries</div>';
  if (!entries.length) h += '<div class="p-4 text-muted">No entries found.</div>';
  entries.slice(0, 200).forEach(e => {
    const ds = Store.docsForEntry(e.id), sec = secs[e.section_id];
    h += `<div class="entry-row search-hit"><div class="entry-main"><div class="small mb-1"><span class="tag cat">${esc(sec.key === 'files' ? 'File Manager' : sec.name)}</span> ${e.year ? `<span class="tag yr">${e.year}</span>` : ''}</div>
      ${e.title ? `<div class="entry-title">${hl(e.title)}</div>` : ''}<div class="entry-body">${hl(snippet(e.body, words))}</div>
      <div class="entry-meta">${ds.map(d => docChip(d)).join('') || '<span class="no-doc">no document attached</span>'}</div></div>
      <div class="entry-actions"><button class="btn btn-sm btn-outline-primary" data-action="goto-entry" data-id="${e.id}">Open</button>
      <button class="btn btn-sm btn-outline-secondary mt-1" data-action="attach" data-id="${e.id}">${icon('clip')} Attach</button></div></div>`;
  });
  return h + '</div>';
}
function snippet(text, words) {
  text = String(text || '');
  if (text.length <= 420) return text;
  const low = text.toLowerCase();
  const i = Math.min(...words.map(w => low.indexOf(w)).filter(x => x >= 0), text.length);
  const start = i > 160 && i < text.length ? i - 140 : 0;
  return (start ? '…' : '') + text.slice(start, start + 400) + (start + 400 < text.length ? '…' : '');
}

/* ============================ profile & contact ============================ */
function miniTable(key, cols, empty) {
  const s = Store.sectionByKey(key);
  const list = Store.entries(s.id);
  const rows = list.map((e, i) => `<tr data-entry-row="${e.id}"><td class="text-muted small">${i + 1}</td>${cols.map(c => `<td class="${c.cls || ''}">${c.v(e)}</td>`).join('')}
    <td class="text-end text-nowrap"><button class="btn-icon" title="Edit" data-action="edit-entry" data-id="${e.id}">${icon('edit')}</button>
    <button class="btn-icon" title="Move up" data-action="move-entry" data-dir="-1" data-id="${e.id}">${icon('up')}</button>
    <button class="btn-icon" title="Move down" data-action="move-entry" data-dir="1" data-id="${e.id}">${icon('down')}</button>
    <button class="btn-icon danger" title="Delete" data-action="delete-entry" data-id="${e.id}">${icon('trash')}</button></td></tr>`).join('');
  return `<table class="table table-sm align-middle mb-0"><thead class="table-light"><tr><th style="width:30px"></th>${cols.map(c => `<th>${c.h}</th>`).join('')}<th></th></tr></thead>
    <tbody>${rows || `<tr><td colspan="${cols.length + 2}" class="text-muted p-3">${empty}</td></tr>`}</tbody></table>`;
}
function viewProfile() {
  const set = Store.settings();
  const place = { header: 'CV header', bio: 'Biographical Information', both: 'Header + Biographical', hidden: 'Not printed' };
  const addBtn = (key, label) => `<button class="btn btn-sm btn-primary" data-action="new-entry" data-id="${Store.sectionByKey(key).id}">${icon('plus')} ${label}</button>`;
  const textCard = (key, title) => {
    const s = Store.sectionByKey(key);
    if (!s) return '';
    const e = Store.entries(s.id)[0] || { body: '' };
    return `<div class="col-lg-4"><div class="card h-100"><div class="card-header d-flex justify-content-between align-items-center"><span>${title}</span>
      <div class="form-check form-switch small mb-0"><input class="form-check-input" type="checkbox" data-secfield="show_in_cv" data-id="${s.id}" ${s.show_in_cv ? 'checked' : ''} id="cv${s.id}"><label class="form-check-label" for="cv${s.id}">In CV</label></div></div>
      <div class="card-body d-flex flex-column"><textarea class="form-control flex-grow-1" id="text_${s.id}" rows="6">${esc(e.body)}</textarea>
      <button class="btn btn-sm btn-primary mt-2 align-self-start" data-action="save-text-section" data-id="${s.id}">Save</button></div></div></div>`;
  };
  const metrics = Store.entriesByKey('metrics');
  const auto = src => /openalex|semantic|scopus/i.test(src || '');
  let h = `<h1 class="page-title mb-3">Profile & Contact</h1><div class="row g-3">`;
  h += `<div class="col-xl-8"><div class="card h-100"><div class="card-header d-flex justify-content-between align-items-center"><span>Personal & contact details <span class="page-sub fw-normal">(includes Biographical Information)</span></span>${addBtn('contact', 'Add field')}</div>
    ${miniTable('contact', [{ h: 'Field', v: e => `<b>${esc(e.title)}</b>` }, { h: 'Value', v: e => esc(e.body).replace(/\n/g, '<br>') }, { h: 'Printed in', cls: 'text-nowrap', v: e => `<span class="tag">${place[e.f.placement || 'bio']}</span>` }], 'No details yet.')}</div></div>`;
  h += `<div class="col-xl-4"><div class="card h-100"><div class="card-header">Photograph & declaration</div><div class="card-body">
    <div class="text-center">${set.photo ? `<img src="${set.photo}" style="max-width:130px" class="border mb-2 d-block mx-auto">` : '<div class="text-muted mb-2">No photo added</div>'}
    <button class="btn btn-outline-primary btn-sm" data-action="pick-photo">${set.photo ? 'Change photo' : 'Add photo'}</button>
    ${set.photo ? '<button class="btn btn-outline-danger btn-sm ms-1" data-action="remove-photo">Remove</button>' : ''}</div>
    <label class="form-label small mt-3 mb-1 fw-semibold">Declaration</label><textarea class="form-control form-control-sm" id="setDecl" rows="3">${esc(set.declaration || '')}</textarea>
    <label class="form-label small mt-2 mb-1 fw-semibold">Place</label><input class="form-control form-control-sm" id="setPlace" value="${esc(set.place || '')}">
    <button class="btn btn-sm btn-primary mt-2" data-action="save-decl">Save</button></div></div></div>`;
  h += `<div class="col-xl-6"><div class="card h-100"><div class="card-header d-flex justify-content-between align-items-center"><span>Profile links</span>${addBtn('links', 'Add link')}</div>
    ${miniTable('links', [{ h: 'Platform', v: e => `<b>${esc(e.title)}</b>` }, { h: 'Profile link', cls: 'text-truncate', v: e => `<a href="${esc(e.body)}" target="_blank" rel="noopener" class="small">${esc(shorten(e.body, 60))}</a>` },
      { h: 'In CV', v: e => `<input type="checkbox" class="form-check-input" data-action="toggle-cv" data-id="${e.id}" ${e.show_in_cv ? 'checked' : ''}>` }], 'No links yet.')}</div></div>`;
  h += `<div class="col-xl-6"><div class="card h-100"><div class="card-header d-flex justify-content-between align-items-center"><span>Citation metrics</span>
    <span class="d-flex gap-2"><button class="btn btn-sm btn-outline-primary" data-action="fetch-all-metrics">${icon('refresh')} Fetch all</button>${addBtn('metrics', 'Add source')}</span></div>
    <div class="card-body"><div class="row g-2">${metrics.map(e => `<div class="col-md-6"><div class="metric-card" data-entry-row="${e.id}">
      <div class="d-flex justify-content-between"><b>${esc(e.f.source || e.title)}</b><span class="small text-muted">${e.f.updated ? 'updated ' + esc(fmtDate(e.f.updated)) : 'not updated'}</span></div>
      <div class="metric-grid"><div><span>${esc(mv(e.f.citations))}</span>Citations</div><div><span>${esc(mv(e.f.h_index))}</span>h-index</div>
      <div><span>${esc(mv(e.f.i10_index))}</span>i10-index</div><div><span>${esc(mv(e.f.documents))}</span>Documents</div></div>
      ${e.f.other ? `<div class="small text-muted">${esc(e.f.other)}</div>` : ''}
      <div class="d-flex gap-1 mt-2 flex-wrap">${auto(e.f.source) ? `<button class="btn btn-sm btn-outline-primary" data-action="fetch-metric" data-id="${e.id}">${icon('refresh')} Fetch</button>` : '<span class="small text-muted align-self-center me-1">manual</span>'}
        <button class="btn btn-sm btn-outline-secondary" data-action="edit-entry" data-id="${e.id}">${icon('edit')} Edit</button>
        ${metricUrl(e) ? `<a class="btn btn-sm btn-outline-secondary" href="${esc(metricUrl(e))}" target="_blank" rel="noopener">${icon('open')} Profile</a>` : ''}
        <button class="btn btn-sm btn-outline-warning" data-action="reset-metric" data-id="${e.id}" title="Clear the numbers">${icon('undo')} Reset</button>
        <button class="btn-icon danger ms-auto" data-action="delete-entry" data-id="${e.id}" title="Remove this source">${icon('trash')}</button></div></div></div>`).join('') || '<div class="text-muted">No sources yet.</div>'}</div>
      <div class="small text-muted mt-3">Automatic: <b>OpenAlex</b> (uses the ORCID link), <b>Semantic Scholar</b>, and <b>Scopus</b> (with a free Elsevier API key). Google Scholar, ResearchGate and Web of Science do not allow automatic access, so type those numbers in with Edit.</div>
      <div class="input-group input-group-sm mt-2"><span class="input-group-text">Scopus API key</span><input class="form-control" id="scopusKey" value="${esc(set.scopus_api_key || '')}" placeholder="optional"><button class="btn btn-outline-secondary" data-action="save-scopus-key">Save</button></div>
    </div></div></div>`;
  h += textCard('objective', 'Career objective') + textCard('specialization', 'Area of specialisation') + textCard('interests', 'Subjects of interest');
  const ref = Store.sectionByKey('references');
  h += `<div class="col-12"><div class="card"><div class="card-header d-flex justify-content-between align-items-center"><span>References (persons)</span>
    <span class="d-flex gap-2 align-items-center"><div class="form-check form-switch small mb-0"><input class="form-check-input" type="checkbox" data-secfield="show_in_cv" data-id="${ref.id}" ${ref.show_in_cv ? 'checked' : ''} id="cvref"><label class="form-check-label" for="cvref">In CV</label></div>${addBtn('references', 'Add reference')}</span></div>
    ${miniTable('references', [{ h: 'Name', v: e => `<b>${esc(e.title)}</b>` }, { h: 'Details', v: e => esc(e.body).replace(/\n/g, '<br>') }], 'No references yet.')}</div></div>`;
  return h + '</div>';
}
function mv(v) { return v === undefined || v === null || String(v).trim() === '' ? '—' : String(v); }
function metricUrl(e) {
  const p = e.f.profile || '';
  if (/^https?:/.test(p)) return p;
  const src = (e.f.source || '').toLowerCase();
  const link = Store.entriesByKey('links').find(l => {
    const t = l.title.toLowerCase();
    return (src.includes('scholar') && !src.includes('semantic') && t.includes('scholar')) || (src.includes('scopus') && t.includes('scopus')) ||
      (src.includes('research') && t.includes('research')) || (src.includes('web of') && (t.includes('publons') || t.includes('web of'))) ||
      (src.includes('openalex') && t.includes('orcid'));
  });
  if (src.includes('openalex')) { const o = (p.match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/) || (link && link.body.match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/)) || [])[0]; return o ? `https://openalex.org/authors/orcid:${o}` : ''; }
  return link ? link.body : '';
}

/* ============================ export view ============================ */
function exportableSections() { return Store.sections().filter(s => s.exportable); }
function defaultExportOpts() {
  const p = profileData();
  return {
    sectionIds: new Set(exportableSections().filter(s => s.show_in_cv).map(s => s.id)),
    fromYear: '', toYear: '', order: 'saved', fontSize: 11, includePhoto: true, includeDeclaration: true, appendDoi: true,
    boldNames: true, showDuration: true, declDate: new Date().toISOString().slice(0, 10),
    fileName: `CV_${slug(p.name || 'CV', 40)}_${new Date().toISOString().slice(0, 7)}`,
  };
}
function viewExport() {
  if (!State.exportOpts) State.exportOpts = defaultExportOpts();
  const o = State.exportOpts, counts = Store.countBySection();
  return `<div class="d-flex justify-content-between align-items-end mb-3 flex-wrap gap-2"><div><h1 class="page-title">Export CV</h1>
    <div class="page-sub">Sections are numbered and counted automatically. The preview on the right is what you will get.</div></div></div>
  <div class="row g-3"><div class="col-xl-4"><div class="card"><div class="card-body" id="exportForm">
    <div class="mb-3"><div class="small fw-semibold mb-1">Quick presets</div><div class="d-flex flex-wrap gap-1">
      ${[['full', 'Full CV'], ['short', 'Short CV'], ['pubs', 'Publications only'], ['last5', 'Last 5 years']].map(([k, l]) => `<button class="btn btn-sm btn-outline-secondary" data-action="preset" data-p="${k}">${l}</button>`).join('')}</div></div>
    <div class="mb-3"><div class="d-flex justify-content-between"><span class="small fw-semibold">Sections</span><span class="small"><a href="#" data-action="sec-all">all</a> · <a href="#" data-action="sec-none">none</a></span></div>
      <div class="border rounded p-2" style="max-height:300px;overflow:auto">${exportableSections().map(s => `<div class="form-check">
        <input class="form-check-input" type="checkbox" data-sec="${s.id}" id="xs${s.id}" ${o.sectionIds.has(s.id) ? 'checked' : ''}>
        <label class="form-check-label small" for="xs${s.id}">${esc(s.name)} ${['list', 'labeled', 'misc'].includes(s.kind) ? `<span class="text-muted">(${counts[s.id] || 0})</span>` : ''}</label></div>`).join('')}</div></div>
    <div class="row g-2 mb-3"><div class="col-6"><label class="small fw-semibold">From year</label><input class="form-control form-control-sm" type="number" data-opt="fromYear" value="${o.fromYear}"></div>
      <div class="col-6"><label class="small fw-semibold">To year</label><input class="form-control form-control-sm" type="number" data-opt="toYear" value="${o.toYear}"></div>
      <div class="col-12 form-text mt-0">Entries without a year are always kept.</div></div>
    <div class="row g-2 mb-3"><div class="col-7"><label class="small fw-semibold">Order within sections</label><select class="form-select form-select-sm" data-opt="order">
      <option value="saved" ${o.order === 'saved' ? 'selected' : ''}>As arranged in the app</option><option value="newest" ${o.order === 'newest' ? 'selected' : ''}>Newest first</option></select></div>
      <div class="col-5"><label class="small fw-semibold">Font size</label><select class="form-select form-select-sm" data-opt="fontSize">${[10, 11, 12].map(n => `<option ${+o.fontSize === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    ${[['includePhoto', 'Include photograph'], ['boldNames', 'Print my name in bold in author lists'], ['appendDoi', 'Add the DOI link to publications'], ['showDuration', 'Show experience durations (calculated)'], ['includeDeclaration', 'Include declaration & signature block']]
      .map(([k, l]) => `<div class="form-check"><input class="form-check-input" type="checkbox" data-opt="${k}" id="xo${k}" ${o[k] ? 'checked' : ''}><label class="form-check-label small" for="xo${k}">${l}</label></div>`).join('')}
    <div class="row g-2 mt-2 mb-3"><div class="col-6"><label class="small fw-semibold">Declaration date</label><input class="form-control form-control-sm" type="date" data-opt="declDate" value="${o.declDate}"></div>
      <div class="col-6"><label class="small fw-semibold">File name</label><input class="form-control form-control-sm" data-opt="fileName" value="${esc(o.fileName)}"></div></div>
    <div class="d-grid gap-2"><button class="btn btn-primary" data-action="export-docx">${icon('download')} Download Word (.docx)</button>
      <button class="btn btn-danger" data-action="export-pdf">${icon('download')} Download PDF</button>
      <button class="btn btn-outline-secondary btn-sm" data-action="export-print">Print…</button></div>
  </div></div></div><div class="col-xl-8"><div class="preview-wrap"><div class="preview-page" id="cvPreview"></div></div></div></div>`;
}
function exportModelOpts() {
  const o = State.exportOpts;
  return { ...o, fromYear: +o.fromYear || null, toYear: +o.toYear || null, fontSize: +o.fontSize };
}
let previewTimer;
function refreshPreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    const el = $('#cvPreview');
    if (!el) return;
    if (!document.getElementById('cvPrintCss')) { const st = document.createElement('style'); st.id = 'cvPrintCss'; st.textContent = CV_PRINT_CSS; document.head.appendChild(st); }
    el.innerHTML = renderCvHtml(buildCvModel(exportModelOpts()));
  }, 150);
}
function applyPreset(p) {
  const o = State.exportOpts = defaultExportOpts();
  const byKey = keys => new Set(exportableSections().filter(s => keys.includes(s.key)).map(s => s.id));
  if (p === 'short') o.sectionIds = byKey(['objective', 'education', 'summary', 'experience', 'positions', 'specialization', 'awards', 'patents', 'journals', 'proceedings', 'chapters', 'projects', 'products']);
  if (p === 'pubs') { o.sectionIds = byKey(PUB_SECTION_KEYS); o.includeDeclaration = false; }
  if (p === 'last5') o.fromYear = new Date().getFullYear() - 5;
  if (p !== 'full') o.fileName += '_' + p;
  render();
}

/* ============================ settings ============================ */
function viewSettings() {
  const idbDocs = Store.one("SELECT count(*) n FROM documents WHERE storage='idb'").n;
  const secs = exportableSections(), counts = Store.countBySection();
  let h = `<h1 class="page-title mb-3">Settings & Backup</h1><div class="row g-3">`;
  h += `<div class="col-lg-6"><div class="card h-100"><div class="card-header">Application folder (document storage)</div><div class="card-body">`;
  if (!Store.vaultSupported()) h += `<div class="alert alert-warning small">This browser cannot save files to a folder. Please use Google Chrome or Microsoft Edge.</div>`;
  if (Store.vault) h += `<p class="mb-1">Folder: <b>${esc(Store.vault.name)}</b></p><ul class="small text-muted"><li>Database: <code>${esc(Store.vault.name)}\\cv_database.sqlite</code></li>
      <li>Uploaded files: <code>${esc(Store.vault.name)}\\Documents\\doc-&lt;section&gt;-&lt;year&gt;.ext</code></li></ul>
    <button class="btn btn-sm btn-outline-primary" data-action="pick-vault">Change folder</button> <button class="btn btn-sm btn-outline-secondary" data-action="disconnect-vault">Disconnect</button>`;
  else if (Store.vaultPending) h += `<p>Folder <b>${esc(Store.vaultPending.name)}</b> needs permission again.</p><button class="btn btn-sm btn-warning" data-action="reconnect-vault">Reconnect folder</button> <button class="btn btn-sm btn-outline-secondary" data-action="disconnect-vault">Forget folder</button>`;
  else if (Store.vaultSupported()) h += `<p class="small">Choose the folder where this application is kept (the folder that contains <i>index.html</i>). A <b>Documents</b> folder is created inside it for all uploaded files.</p>
    <button class="btn btn-sm btn-primary" data-action="pick-vault">${icon('folder')} Choose application folder</button>`;
  if (Store.vault && idbDocs) h += `<hr><p class="small mb-2">${idbDocs} document(s) are still stored inside the browser.</p><button class="btn btn-sm btn-success" data-action="migrate-vault">Move them into the Documents folder</button>`;
  h += `</div></div></div><div class="col-lg-6"><div class="card h-100"><div class="card-header">Backup & restore</div><div class="card-body">
    <div class="d-flex flex-wrap gap-2 mb-3"><button class="btn btn-sm btn-primary" data-action="backup-full">${icon('download')} Full backup (.zip: database + documents)</button>
    <button class="btn btn-sm btn-outline-primary" data-action="backup-db">${icon('download')} Database only (.sqlite)</button></div>
    <button class="btn btn-sm btn-outline-danger" data-action="restore">${icon('upload')} Restore from a backup…</button>
    <hr><div class="d-flex flex-wrap gap-2"><button class="btn btn-sm btn-outline-danger" data-action="delete-all">Delete all records</button>
    ${(window.CV_SEED.sections || []).some(s => (s.entries || []).length) ? `<button class="btn btn-sm btn-outline-danger" data-action="reset-seed">Reset to the CV data</button>` : ''}
    <button class="btn btn-sm btn-outline-danger" data-action="blank-db">Start with a blank database</button></div></div></div></div>`;
  h += `<div class="col-12"><div class="card"><div class="card-header d-flex justify-content-between"><span>CV sections (order in the exported CV)</span><button class="btn btn-sm btn-primary" data-action="add-section">${icon('plus')} Add section</button></div>
    <div class="table-responsive"><table class="table table-sm align-middle mb-0"><thead class="table-light"><tr><th style="width:70px">Order</th><th>Name</th><th>Where to edit</th><th>Group heading</th><th class="text-center">Count in heading</th><th class="text-center">In CV</th><th>Entries</th><th></th></tr></thead><tbody>`;
  secs.forEach(s => {
    h += `<tr><td><button class="btn-icon" data-action="move-section" data-dir="-1" data-id="${s.id}">${icon('up')}</button><button class="btn-icon" data-action="move-section" data-dir="1" data-id="${s.id}">${icon('down')}</button></td>
      <td><input class="form-control form-control-sm" data-secfield="name" data-id="${s.id}" value="${esc(s.name)}"></td>
      <td class="small text-muted">${s.nav ? (s.kind === 'summary' ? 'automatic' : 'CV Sections menu') : 'Profile & Contact'}</td>
      <td><input class="form-control form-control-sm" data-secfield="group_name" data-id="${s.id}" value="${esc(s.group_name || '')}" placeholder="—"></td>
      <td class="text-center"><input type="checkbox" class="form-check-input" data-secfield="show_count" data-id="${s.id}" ${s.show_count ? 'checked' : ''}></td>
      <td class="text-center"><input type="checkbox" class="form-check-input" data-secfield="show_in_cv" data-id="${s.id}" ${s.show_in_cv ? 'checked' : ''}></td>
      <td class="small text-muted">${['summary', 'bio'].includes(s.kind) ? '—' : counts[s.id] || 0}</td>
      <td>${s.key.startsWith('custom_') ? `<button class="btn-icon danger" data-action="delete-section" data-id="${s.id}" title="Delete section">${icon('trash')}</button>` : ''}</td></tr>`;
  });
  return h + `</tbody></table></div><div class="card-footer small text-muted">Consecutive sections with the same group heading are printed under one number (e.g. <i>Publications</i> → Patents, Journal Articles…).</div></div></div></div>`;
}

/* ============================ about ============================ */
function viewAbout() {
  return `<div class="card mx-auto" style="max-width:720px"><div class="card-body p-4 text-center">
    <div class="text-primary mb-2">${icon('file', 'icon-xl')}</div>
    <h1 class="page-title mb-1">${esc(APP_TITLE)}</h1>
    <div class="page-sub mb-4">CV, document and portfolio management system</div>
    <h5 class="mb-1">Dr. Sandeep V. Gaikwad</h5>
    <p class="mb-1">© ${new Date().getFullYear()} Dr. Sandeep V. Gaikwad. All rights reserved.</p>
    <p class="mb-4">${icon('mail')} Contact: <a href="mailto:svgaikwad1988@gmail.com">svgaikwad1988@gmail.com</a></p>
    <hr><p class="small text-muted mb-1">Works offline. Data is stored in a SQLite database and files in the application's Documents folder on this computer.</p>
    <p class="small text-muted mb-0">Built with open-source software: Bootstrap, sql.js (SQLite), docx, pdfmake, pdf.js, pdf-lib, mammoth, html-to-pdfmake, JSZip and the Liberation Serif font.</p>
  </div></div>`;
}

/* ============================ actions ============================ */
const Actions = {
  'go': el => go(el.dataset.view, ['pubs', 'files'].includes(el.dataset.view) ? { filter: '', tagFilter: '', yearFilter: '', catFilter: '', noDocs: false, withDocs: false, pubType: '' } : {}),
  'toggle-sidebar': () => $('#sidebar').classList.toggle('open'),
  'open-section': el => {
    const s = Store.section(+el.dataset.id);
    const reset = { filter: '', tagFilter: '', yearFilter: '', catFilter: '', withDocs: false, noDocs: !!el.dataset.nodocs, pubType: '' };
    if (s && isPubSection(s)) return go('pubs', { ...reset, pubType: s.key });
    go('section', { sectionId: +el.dataset.id, ...reset });
  },
  'goto-entry': el => {
    const e = Store.entry(+el.dataset.id);
    if (!e) return;
    modal.hide();
    const s = Store.section(e.section_id);
    if (!s.nav) return go('profile', { flash: e.id });
    if (s.key === 'files') return go('files', { filter: '', tagFilter: '', yearFilter: '', catFilter: '', withDocs: false, noDocs: false, flash: e.id });
    if (isPubSection(s)) return go('pubs', { filter: '', tagFilter: '', yearFilter: '', catFilter: '', withDocs: false, noDocs: false, pubType: s.key, flash: e.id });
    go('section', { sectionId: e.section_id, filter: '', tagFilter: '', yearFilter: '', noDocs: false, flash: e.id });
  },
  'new-entry': el => openEntryModal(null, +el.dataset.id),
  'edit-entry': el => openEntryModal(+el.dataset.id),
  'save-entry': () => saveEntryForm().catch(err => { console.error(err); toast(err.message, 'danger'); }),
  'delete-entry': async el => {
    const id = +el.dataset.id, n = Store.docsForEntry(id).length;
    if (!confirm(`Delete this entry${n ? ` and its ${n} document(s)` : ''}?`)) return;
    await Store.deleteEntry(id);
    if (el.dataset.close) modal.hide();
    toast('Deleted.'); render();
  },
  'move-entry': el => { Store.moveEntry(+el.dataset.id, +el.dataset.dir); render(); },
  'toggle-cv': el => { const e = Store.entry(+el.dataset.id); Store.run('UPDATE entries SET show_in_cv=? WHERE id=?', [e.show_in_cv ? 0 : 1, e.id]); render(); },
  'sort-section': el => { String(el.dataset.ids || el.dataset.id).split(',').forEach(id => Store.sortSection(+id, el.dataset.mode)); render(); },
  'counter': el => {
    const k = el.dataset.kind, v = el.dataset.val;
    if (k === 'all') Object.assign(State, { filter: '', tagFilter: '', yearFilter: '', catFilter: '', noDocs: false, withDocs: false, pubType: '' });
    if (k === 'cat') State.catFilter = State.catFilter === v ? '' : v;
    if (k === 'tag') State.tagFilter = State.tagFilter === v ? '' : v;
    if (k === 'year') State.yearFilter = State.yearFilter === v ? '' : v;
    if (k === 'nodocs') { State.noDocs = !State.noDocs; State.withDocs = false; }
    if (k === 'withdocs') { State.withDocs = !State.withDocs; State.noDocs = false; }
    if (k === 'pubtype') State.pubType = State.pubType === v ? '' : v;
    render();
  },
  'clear-filters': () => { Object.assign(State, { filter: '', tagFilter: '', yearFilter: '', catFilter: '', noDocs: false, withDocs: false, pubType: '' }); render(); },
  'new-pub': () => openEntryModal(null, (Store.sectionByKey(State.pubType || 'journals') || pubSections()[0]).id),
  'pub-type': el => {
    const formEl = $('#entryForm'), cur = Store.section(+formEl.dataset.section);
    if (+el.dataset.id === cur.id) return;
    const f = readFields(formOf(cur), formEl), fd = new FormData(formEl);
    if (f.authors && !f.inventors) f.inventors = f.authors;
    if (f.inventors && !f.authors) f.authors = f.inventors;
    const carry = { f, year: +fd.get('year') || '', tags: String(fd.get('tags') || ''), doi: String(fd.get('doi') || ''), url: String(fd.get('url') || ''),
      notes: String(fd.get('notes') || ''), show_in_cv: formEl.querySelector('[name=show_in_cv]') ? (fd.get('show_in_cv') ? 1 : 0) : 1 };
    const staged = State.staged;
    openEntryModal(+formEl.dataset.id || null, +el.dataset.id, carry);
    State.staged = staged;
    if (staged.length && $('#stagedList')) $('#stagedList').innerHTML = 'Will be attached when you save: ' + staged.map(x => `<b>${esc(x.name)}</b>`).join(', ');
  },
  'combo-save': el => comboSave(el.dataset.for),
  'download-template': el => runExport(el, () => downloadTemplate(), true),
  'do-import': el => runExport(el, () => doImport(), true),
  'combo-cancel': el => comboCancel(el.dataset.for),
  'zip-pubs': () => {
    const ids = pubSections().filter(x => !State.pubType || x.key === State.pubType).map(x => x.id);
    const docs = Store.q(`SELECT d.* FROM documents d JOIN entries e ON e.id=d.entry_id WHERE e.section_id IN (${ids.join(',')})`);
    if (!docs.length) return toast('No documents attached to these publications yet.', 'warning');
    zipDocs(docs, 'Publications');
  },
  'csv-pubs': () => {
    const rows = [['Type', 'Year', 'Title', 'Authors', 'Journal / venue', 'ISSN', 'ISBN', 'Impact factor', 'Indexing', 'Rank', 'DOI', 'Tags', 'Text in CV', 'Documents']];
    pubSections().filter(x => !State.pubType || x.key === State.pubType).forEach(s => Store.entries(s.id).forEach(e => rows.push([s.name, e.year || '', e.f.title || '', e.f.authors || e.f.inventors || '',
      e.f.venue || e.f.office || '', e.f.issn || '', e.f.isbn || '', e.f.impact_factor || '', e.f.indexing || '', e.f.quartile || '', e.doi, e.tags, e.body, Store.docsForEntry(e.id).map(d => d.name).join('; ')])));
    downloadBlob(csvBlob(rows), 'Publications.csv');
  },
  'pubs-export': el => {
    const ids = pubSections().filter(x => !State.pubType || x.key === State.pubType).map(x => x.id);
    const model = buildCvModel({ sectionIds: new Set(ids), header: false, includeDeclaration: false, includePhoto: false });
    runExport(el, () => el.dataset.fmt === 'pdf' ? exportPdf(model, 'Publications.pdf') : exportDocx(model, 'Publications.docx'));
  },
  'reset-metric': el => {
    const e = Store.entry(+el.dataset.id);
    if (!confirm(`Clear the numbers of ${e.f.source}? The source and profile link are kept.`)) return;
    const f = { source: e.f.source, profile: e.f.profile || '' };
    Store.saveEntry({ ...e, fields: f, body: metricLine(f) });
    toast('Values cleared.'); render();
  },
  'attach': el => pickFiles(files => attachFiles(+el.dataset.id, files)),
  'save-text-section': el => {
    const sid = +el.dataset.id, e = Store.entries(sid)[0], body = $(`#text_${sid}`).value.trim();
    if (e) Store.run('UPDATE entries SET body=?, updated_at=? WHERE id=?', [body, now(), e.id]);
    else Store.saveEntry({ section_id: sid, body, show_in_cv: 1 });
    toast('Saved.');
  },
  'save-decl': () => { Store.setSetting('declaration', $('#setDecl').value.trim()); Store.setSetting('place', $('#setPlace').value.trim()); toast('Saved.'); },
  'save-scopus-key': () => { Store.setSetting('scopus_api_key', $('#scopusKey').value.trim()); toast('Saved.'); },
  'regen-text': () => { const f = $('#entryForm'); f.dataset.custom = '0'; $('#customFlag').innerHTML = ''; updateGenerated(); },
  'add-tag': el => { const i = $('#entryForm [name=tags]'); i.value = normTags(tagList(i.value).concat(el.dataset.tag)); },
  'ignore-issue': el => {
    let list = [];
    try { list = JSON.parse(Store.setting('ignored_issues') || '[]'); } catch { list = []; }
    list.push(el.dataset.key); Store.setSetting('ignored_issues', JSON.stringify(list)); render();
  },

  'doi-find': async el => {
    const form = $('#entryForm'), out = $('#doiResults');
    const title = (form.querySelector('[name=f_title]') || {}).value || form.querySelector('[name=body]').value;
    if (!title.trim()) return toast('Type the title first.', 'warning');
    out.innerHTML = '<div class="small text-muted py-1">Searching Crossref…</div>';
    try {
      const res = await crossrefSearch(title, (form.querySelector('[name=f_authors]') || {}).value || '');
      out.innerHTML = res.length ? `<div class="list-group mt-1">${res.map(r => `<button type="button" class="list-group-item list-group-item-action small" data-action="doi-use" data-doi="${esc(r.doi)}">
        <b>${esc(r.title)}</b><div class="text-muted">${esc(r.authors)} · ${esc(r.venue || '')} ${r.year || ''} · <span class="text-primary">${esc(r.doi)}</span> · match ${Math.round(r.score * 100)}%</div></button>`).join('')}</div>` : '<div class="small text-muted">No match found.</div>';
    } catch (e) { out.innerHTML = `<div class="small text-danger">Could not reach Crossref: ${esc(e.message)}. An internet connection is needed for this.</div>`; }
  },
  'doi-use': el => { $('#entryForm [name=doi]').value = el.dataset.doi; $('#doiResults').innerHTML = `<div class="small text-success">DOI set to ${esc(el.dataset.doi)}.</div>`; },
  'doi-fill': async () => {
    const form = $('#entryForm'), doi = form.querySelector('[name=doi]').value.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
    if (!doi) return toast('Enter the DOI first.', 'warning');
    try {
      const w = await crossrefWork(doi);
      let n = 0;
      Object.entries(w).forEach(([k, v]) => {
        const inp = form.querySelector(`[name=f_${k}]`);
        if (inp && v && !inp.value) { inp.value = v; n++; }
      });
      if (w.year && form.querySelector('[name=year]') && !form.querySelector('[name=year]').value) form.querySelector('[name=year]').value = w.year;
      if (!form.querySelector('[name=url]').value) form.querySelector('[name=url]').value = 'https://doi.org/' + doi;
      updateGenerated();
      toast(`${n} empty field(s) filled from Crossref.`);
    } catch (e) { toast('Could not fetch the DOI: ' + e.message, 'danger'); }
  },
  'find-dois': el => findDoisForSection(+el.dataset.id),
  'find-dois-all': () => findDoisForSection(pubSections().filter(x => DOI_SECTION_KEYS.includes(x.key) && (!State.pubType || x.key === State.pubType)).map(x => x.id)),
  'apply-dois': () => {
    let n = 0;
    document.querySelectorAll('[data-doi-entry]:checked').forEach(c => {
      const e = Store.entry(+c.dataset.doiEntry);
      Store.saveEntry({ ...e, doi: c.dataset.doi, fields: e.f });
      n++;
    });
    modal.hide(); toast(`${n} DOI(s) added.`); render();
  },
  'fetch-metric': async el => {
    el.disabled = true;
    try { await fetchMetric(+el.dataset.id); toast('Metrics updated.'); render(); }
    catch (e) { toast(e.message, 'warning'); el.disabled = false; }
  },
  'fetch-all-metrics': async () => {
    let ok = 0; const msgs = [];
    for (const e of Store.entriesByKey('metrics')) {
      if (!/openalex|semantic|scopus/i.test(e.f.source || '')) continue;
      try { await fetchMetric(e.id); ok++; } catch (x) { msgs.push(`${e.f.source}: ${x.message}`); }
    }
    toast(`${ok} source(s) updated.${msgs.length ? ' ' + msgs.join(' ') : ''}`, msgs.length ? 'warning' : 'success');
    render();
  },

  'open-doc': async el => {
    const d = Store.document(+el.dataset.id);
    try {
      const f = await Store.getFile(d);
      const blob = f.type ? f : new Blob([f], { type: d.mime || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      if (/pdf|image|text/.test(blob.type)) window.open(url, '_blank'); else downloadBlob(blob, d.name);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) { toast(e.message, 'danger'); }
  },
  'download-doc': async el => {
    const d = Store.document(+el.dataset.id);
    try { downloadBlob(await Store.getFile(d), d.name); } catch (e) { toast(e.message, 'danger'); }
  },
  'delete-doc': async el => {
    const d = Store.document(+el.dataset.id);
    if (!confirm(`Delete "${d.name}"?${d.storage === 'vault' ? ' The file is also removed from the Documents folder.' : ''}`)) return;
    await Store.deleteDocument(d.id);
    State.selected.delete(d.id);
    toast('Document deleted.');
    if (el.dataset.refresh === 'modal') el.closest('.doc-chip').remove();
    render();
  },
  'rename-doc': async el => {
    const d = Store.document(+el.dataset.id);
    const n = prompt('New file name:', d.name);
    if (n && n !== d.name) { try { await Store.renameDocument(d.id, n); } catch (e) { toast(e.message, 'danger'); } render(); }
  },
  'link-doc': el => openLinkModal(+el.dataset.id),
  'save-link': async el => {
    const eid = +$('#linkEntry').value;
    if (!eid) return toast('Choose an entry first.', 'warning');
    await Store.linkDocument(+el.dataset.id, eid); modal.hide(); toast('Linked.'); render();
  },
  'unlink-doc': async el => { await Store.linkDocument(+el.dataset.id, null); modal.hide(); render(); },
  'vault-upload': () => pickFiles(files => attachFiles(null, files)),
  'select-doc': el => { const id = +el.dataset.id; el.checked ? State.selected.add(id) : State.selected.delete(id); render(); },
  'select-all': el => { document.querySelectorAll('[data-action="select-doc"]').forEach(b => el.checked ? State.selected.add(+b.dataset.id) : State.selected.delete(+b.dataset.id)); render(); },
  'zip-selected': () => zipDocs([...State.selected].map(id => Store.document(id)).filter(Boolean), 'Selected_documents'),
  'zip-section': el => {
    const s = Store.section(+el.dataset.id);
    const docs = Store.q('SELECT d.* FROM documents d JOIN entries e ON e.id=d.entry_id WHERE e.section_id=?', [s.id]);
    if (!docs.length) return toast('No documents attached in this section yet.', 'warning');
    zipDocs(docs, slug(s.key === 'files' ? 'File_Manager' : s.name, 50));
  },
  'zip-entry': el => zipDocs(Store.docsForEntry(+el.dataset.id), 'documents'),
  'csv-section': el => {
    const s = Store.section(+el.dataset.id), form = formOf(s);
    const fieldNames = form.fields.map(f => f.n);
    const rows = [['#', 'Year', 'Category', 'Title', 'Text in CV', 'DOI', 'Tags', 'Link', 'Documents', ...form.fields.map(f => f.l)]];
    Store.entries(s.id).forEach((e, i) => rows.push([i + 1, e.year || '', e.category, e.title, e.body, e.doi, e.tags, e.url, Store.docsForEntry(e.id).map(d => d.name).join('; '), ...fieldNames.map(n => e.f[n] || '')]));
    downloadBlob(csvBlob(rows), `${slug(s.key === 'files' ? 'File_Manager' : s.name, 50)}.csv`);
  },
  'csv-vault': () => {
    const rows = [['File name', 'Original name', 'Section', 'Linked entry', 'Size (KB)', 'Added', 'Stored']];
    Store.documents().forEach(d => rows.push([d.name, d.original_name, d.section_key === 'files' ? 'File Manager' : d.section_name || '', d.e_title || d.e_body || '', Math.round(d.size / 1024), d.uploaded_at, d.storage === 'vault' ? d.path : 'browser']));
    downloadBlob(csvBlob(rows), 'Document_list.csv');
  },
  'section-export': el => {
    const s = Store.section(+el.dataset.id);
    const model = buildCvModel({ sectionIds: new Set([s.id]), header: false, includeDeclaration: false, includePhoto: false });
    const name = slug(s.name, 50);
    runExport(el, () => el.dataset.fmt === 'pdf' ? exportPdf(model, name + '.pdf') : exportDocx(model, name + '.docx'));
  },

  'pick-vault': async () => {
    try {
      const h = await Store.pickVault();
      if (await Store.vaultExists('cv_database.sqlite')) {
        if (confirm(`"${h.name}" already contains a CV database.\n\nOK = load that database (replaces what is in this browser)\nCancel = keep the current data and save it into the folder`)) {
          const f = await Store.vaultRead('cv_database.sqlite');
          try { await Store.replaceDatabase(new Uint8Array(await f.arrayBuffer())); State.exportOpts = null; }
          catch (e) { toast(e.message + ' The current data is kept.', 'warning'); }
        }
      }
      await Store.saveNow();
      const idbDocs = Store.one("SELECT count(*) n FROM documents WHERE storage='idb'").n;
      if (idbDocs && confirm(`Move the ${idbDocs} document(s) kept in the browser into "${h.name}\\Documents"?`)) await Store.migrateToVault();
      toast(`Using folder "${h.name}". Uploaded files go to ${h.name}\\Documents.`); render();
    } catch (e) {
      if (e.name === 'AbortError') return;
      Store.vaultBlocked = true;
      toast(`This browser refused folder access (${e.message}). Documents will be kept inside the browser for now; use Settings → Full backup regularly.`, 'warning');
      render();
    }
  },
  'reconnect-vault': async () => { if (await Store.reconnectVault()) { toast('Folder reconnected.'); await Store.saveNow(); } render(); },
  'disconnect-vault': async () => {
    if (!confirm('Disconnect the folder? Files stay on your disk, but they cannot be opened from the app until you connect the folder again.')) return;
    await Store.disconnectVault(); render();
  },
  'migrate-vault': async () => { const n = await Store.migrateToVault(); toast(`${n} document(s) moved.`); render(); },
  'backup-db': () => downloadBlob(new Blob([Store.exportBytes()], { type: 'application/x-sqlite3' }), `cv_database_${new Date().toISOString().slice(0, 10)}.sqlite`),
  'backup-full': () => fullBackup().catch(e => toast(e.message, 'danger')),
  'restore': () => pickFiles(files => restoreBackup(files[0]).catch(e => toast('Restore failed: ' + e.message, 'danger')), '.zip,.sqlite,.db', false),
  'delete-all': async () => {
    if (!confirm('Delete ALL entries and ALL documents in every section, the profile and the File Manager?')) return;
    if (!confirm('This cannot be undone. Download a full backup first if unsure. Continue?')) return;
    for (const d of Store.q('SELECT id FROM documents')) await Store.deleteDocument(d.id);
    Store.run('DELETE FROM entries'); await IDB.clear('files'); await Store.saveNow();
    State.exportOpts = null; toast('All records deleted.'); go('dashboard');
  },
  'reset-seed': async () => {
    if (!confirm('Replace ALL data with the CV data that came with the app? Documents are removed from the app (files already in the Documents folder stay on disk).')) return;
    Store.createFromSeed(); await IDB.clear('files'); await Store.saveNow(); State.exportOpts = null; toast('Reset done.'); go('dashboard');
  },

  'blank-db': async () => {
    if (!confirm('Replace ALL data with an empty database? The sections stay; every record, profile field, photo and document link is removed (files already in the Documents folder stay on disk).')) return;
    if (!confirm('This cannot be undone. Download a full backup first if unsure. Continue?')) return;
    Store.createBlank(); await IDB.clear('files'); await Store.saveNow(); State.exportOpts = null; toast('Blank database ready.'); go('dashboard');
  },
  'add-section': () => showModal(`<div class="modal-header"><h5 class="modal-title">New CV section</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body"><label class="form-label small">Name</label><input class="form-control mb-2" id="nsName" placeholder="e.g. Funded Projects">
      <label class="form-label small">Type</label><select class="form-select mb-2" id="nsKind"><option value="list">Numbered list</option><option value="text">Paragraph text</option></select>
      <label class="form-label small">Group heading (optional)</label><input class="form-control" id="nsGroup" placeholder="e.g. Publications"></div>
      <div class="modal-footer"><button class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary" data-action="save-section">Create</button></div>`),
  'save-section': () => {
    const name = $('#nsName').value.trim();
    if (!name) return;
    const id = Store.addSection(name, $('#nsKind').value, $('#nsGroup').value.trim());
    modal.hide(); State.exportOpts = null; go('section', { sectionId: id });
  },
  'move-section': el => { Store.moveSection(+el.dataset.id, +el.dataset.dir); render(); },
  'delete-section': async el => {
    const s = Store.section(+el.dataset.id), n = Store.entries(s.id).length;
    if (!confirm(`Delete section "${s.name}"${n ? ` with its ${n} entries and their documents` : ''}?`)) return;
    await Store.deleteSection(s.id); State.exportOpts = null; render();
  },
  'pick-photo': () => pickFiles(async files => { Store.setSetting('photo', await resizeImage(files[0], 420)); render(); }, 'image/*', false),
  'remove-photo': () => { Store.setSetting('photo', ''); render(); },

  'preset': el => applyPreset(el.dataset.p),
  'sec-all': () => { State.exportOpts.sectionIds = new Set(exportableSections().map(s => s.id)); render(); },
  'sec-none': () => { State.exportOpts.sectionIds = new Set(); render(); },
  'export-docx': el => runExport(el, () => exportDocx(buildCvModel(exportModelOpts()), State.exportOpts.fileName + '.docx')),
  'export-pdf': el => runExport(el, () => exportPdf(buildCvModel(exportModelOpts()), State.exportOpts.fileName + '.pdf')),
  'export-print': () => printCv(buildCvModel(exportModelOpts())),

  'tool-tab': el => { Tools.tab = el.dataset.tab; Tools.files = []; Tools.docs = []; Tools.out = []; Tools.img = null; Tools.selected = new Set(); render(); },
  'tool-run': el => runExport(el, () => Tools.run(), true),
  'tool-reset-crop': () => { if (Tools.img) { Tools.crop = { x: 0, y: 0, w: Tools.img.naturalWidth, h: Tools.img.naturalHeight }; Tools.drawCrop(); Tools.syncSizeFromCrop(); } },
  'tool-download': el => { const o = Tools.out[+el.dataset.i]; downloadBlob(o.blob, o.name); },
  'tool-open': el => { const o = Tools.out[+el.dataset.i]; window.open(URL.createObjectURL(o.blob), '_blank'); },
  'tool-download-all': () => Tools.downloadAll(),
  'tool-save-fm': el => runExport(el, () => Tools.saveToFileManager(), true),
  'tool-move': el => Tools.move(+el.dataset.i, +el.dataset.dir),
  'tool-remove': el => Tools.remove(+el.dataset.i),
  'tool-add': () => { const d = Tools.def(); pickFiles(files => Tools.setFiles(files).catch(x => toast(x.message, 'danger')), d.accept, d.multi); },
  'tool-clear': () => Tools.clear(),
  'tool-vault': () => Tools.vaultPicker(),
  'tool-vault-use': el => runExport(el, () => Tools.useVault(), true),
  'tool-select-page': el => { const p = +el.dataset.p; Tools.selected.has(p) ? Tools.selected.delete(p) : Tools.selected.add(p); Tools.out = []; Tools.refresh(); },
  'tool-select-all': () => { Tools.selected = new Set(Array.from({ length: Tools.docs[0] ? Tools.docs[0].numPages : 0 }, (_, i) => i + 1)); Tools.refresh(); },
  'tool-select-none': () => { Tools.selected = new Set(); Tools.refresh(); },
};
async function runExport(btn, fn, quiet) {
  const old = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Working…';
  try { await fn(); if (!quiet) toast('Export ready. Check your downloads.'); }
  catch (e) { console.error(e); toast('Failed: ' + e.message, 'danger'); }
  finally { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = old; } }
}
function csvBlob(rows) {
  return new Blob(['﻿' + rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' });
}

/* ============================ files: pick / drop / zip / backup ============================ */
function pickFiles(cb, accept = '', multiple = true) {
  const inp = $('#hiddenFile');
  inp.value = ''; inp.accept = accept; inp.multiple = multiple;
  inp.onchange = () => { if (inp.files.length) cb([...inp.files]); };
  inp.click();
}
function needFolder() {
  if (Store.vault || !Store.vaultSupported() || Store.vaultBlocked) return false;
  toast(Store.vaultPending ? 'Reconnect the application folder first (Settings).' : 'Choose the application folder first (Settings → Application folder).', 'warning');
  return true;
}
async function attachFiles(entryId, files) {
  if (needFolder()) return;
  try {
    for (const f of files) await Store.addDocument(f, entryId);
    toast(`${files.length} document${files.length > 1 ? 's' : ''} added.`);
    if (entryId) State.flash = entryId;
    render();
  } catch (e) { console.error(e); toast(e.message, 'danger'); }
}
async function zipDocs(docs, name) {
  if (!docs.length) return toast('Nothing to download.', 'warning');
  const zip = new JSZip();
  const rows = [['File', 'Section', 'Year', 'Entry']];
  for (const d of docs) {
    const e = d.entry_id ? Store.entry(d.entry_id) : null;
    const s = e ? Store.section(e.section_id) : null;
    try { zip.file(d.name, await Store.getFile(d)); } catch (err) { toast(`Skipped ${d.name}: ${err.message}`, 'warning'); continue; }
    rows.push([d.name, s ? (s.key === 'files' ? 'File Manager' : s.name) : '', e && e.year ? e.year : '', e ? (e.title ? e.title + ' — ' : '') + e.body.replace(/\s+/g, ' ') : '']);
  }
  zip.file('index.csv', '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n'));
  downloadBlob(await zip.generateAsync({ type: 'blob' }), `${name}.zip`);
}
async function fullBackup() {
  const zip = new JSZip();
  zip.file('cv_database.sqlite', Store.exportBytes());
  const docs = Store.q('SELECT * FROM documents');
  for (const d of docs) { try { zip.file(`Documents/${d.name}`, await Store.getFile(d)); } catch (e) { console.warn('skip', d.name, e); } }
  zip.file('README.txt', `${APP_TITLE} full backup.\nRestore it from Settings → Restore from a backup.\n`);
  downloadBlob(await zip.generateAsync({ type: 'blob' }), `CV_full_backup_${new Date().toISOString().slice(0, 10)}.zip`);
  toast(`Backup ready: database + ${docs.length} document(s).`);
}
async function restoreBackup(file) {
  if (!confirm(`Restore from "${file.name}"? Everything currently in the app is replaced.`)) return;
  if (/\.zip$/i.test(file.name)) {
    const zip = await JSZip.loadAsync(file);
    const dbf = zip.file('cv_database.sqlite');
    if (!dbf) throw new Error('cv_database.sqlite not found in the zip.');
    await Store.replaceDatabase(await dbf.async('uint8array'));
    await IDB.clear('files');
    for (const d of Store.q('SELECT * FROM documents')) {
      const f = zip.file(`Documents/${d.name}`);
      if (!f) continue;
      const blob = new Blob([await f.async('uint8array')], { type: d.mime || '' });
      if (Store.vault) {
        const path = `${DOC_DIR}/${d.name}`;
        if (!(await Store.vaultExists(path))) await Store.vaultWrite(path, blob);
        Store.db.run("UPDATE documents SET storage='vault', path=? WHERE id=?", [path, d.id]);
      } else {
        await IDB.set('files', d.id, blob);
        Store.db.run("UPDATE documents SET storage='idb', path='' WHERE id=?", [d.id]);
      }
    }
    await Store.saveNow();
  } else await Store.replaceDatabase(new Uint8Array(await file.arrayBuffer()));
  State.exportOpts = null; toast('Restore complete.'); go('dashboard');
}
function resizeImage(file, max) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => rej(new Error('Not an image'));
    img.src = URL.createObjectURL(file);
  });
}

/* ============================ modal / toast ============================ */
function showModal(html, size = 'modal-lg') {
  const dlg = document.querySelector('#appModal .modal-dialog');
  dlg.className = `modal-dialog modal-dialog-scrollable ${size}`;
  $('#appModalContent').innerHTML = html;
  modal.show();
}
function toast(msg, kind = 'success') {
  const el = document.createElement('div');
  el.className = `toast align-items-center text-bg-${kind} border-0`;
  el.innerHTML = `<div class="d-flex"><div class="toast-body">${esc(msg)}</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
  $('#toasts').appendChild(el);
  const t = new bootstrap.Toast(el, { delay: kind === 'danger' || kind === 'warning' ? 7000 : 3000 });
  el.addEventListener('hidden.bs.toast', () => el.remove());
  t.show();
}

/* ============================ event wiring ============================ */
function wireEvents() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (el) {
      const fn = Actions[el.dataset.action];
      if (!fn) return;
      if (el.type !== 'checkbox') e.preventDefault();
      if (el.classList.contains('disabled')) return;
      fn(el, e);
      return;
    }
    const dz = e.target.closest('[data-dropzone]');
    if (!dz || dz.dataset.noclick) return;
    if (dz.dataset.dropzone === 'entry') pickFiles(files => stageFiles(files));
    if (dz.dataset.dropzone === 'vault') pickFiles(files => attachFiles(null, files));
    if (dz.dataset.dropzone === 'import') pickFiles(files => startImport(files[0]).catch(x => { console.error(x); toast('Could not read this file: ' + x.message, 'danger'); }), '.docx,.pdf,.txt', false);
    if (dz.dataset.dropzone === 'tool') pickFiles(files => Tools.setFiles(files).catch(x => toast(x.message, 'danger')), dz.dataset.accept, dz.dataset.multiple === '1');
  });

  let searchTimer;
  $('#globalSearch').addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      State.search = e.target.value.trim();
      if (State.search.length >= 2) go('search'); else if (State.view === 'search') go('dashboard');
    }, 250);
  });
  $('#globalSearchForm').addEventListener('submit', e => { e.preventDefault(); State.search = $('#globalSearch').value.trim(); if (State.search) go('search'); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.comboKey !== undefined) { e.preventDefault(); comboSave(e.target.id); }
    else if (e.key === 'Escape' && e.target.dataset && e.target.dataset.comboKey !== undefined) { e.preventDefault(); e.stopPropagation(); comboCancel(e.target.id); }
  }, true);
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#globalSearch').focus(); $('#globalSearch').select(); } });

  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'sectionFilter') { State.filter = t.value; rerenderKeepFocus(t.id); }
    if (t.id === 'vaultSearch') { State.vaultSearch = t.value; rerenderKeepFocus(t.id); }
    if (t.dataset.opt && State.exportOpts && t.type !== 'checkbox') { State.exportOpts[t.dataset.opt] = t.value; refreshPreview(); }
    if (t.closest('#entryForm')) {
      if (t.name === 'body') { $('#entryForm').dataset.custom = '1'; $('#customFlag').innerHTML = `<span class="text-warning">edited by you</span> · <a href="#" data-action="regen-text">Regenerate from fields</a>`; }
      else if (t.name === 'year') { t.dataset.touched = '1'; updateGenerated(); }
      else if ((t.name || '').startsWith('f_')) updateGenerated();
    }
    if (['tW', 'tH'].includes(t.id) && Tools.img && $('#tLock').checked) {
      const r = Tools.crop.w / Tools.crop.h;
      if (t.id === 'tW') $('#tH').value = Math.max(1, Math.round(t.value / r)); else $('#tW').value = Math.max(1, Math.round(t.value * r));
      Tools.updatePrintInfo();
    }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'tagFilter') { State.tagFilter = t.value; render(); }
    if (t.id === 'yearFilter') { State.yearFilter = t.value; render(); }
    if (t.id === 'pubTypeFilter') { State.pubType = t.value; render(); }
    if (t.id === 'noDocsFilter') { State.noDocs = t.checked; render(); }
    if (t.id === 'vaultSection') { State.vaultSection = t.value; render(); }
    if (t.id === 'vaultUnlinked') { State.vaultUnlinked = t.checked; render(); }
    if (t.dataset.sec && State.exportOpts) { const id = +t.dataset.sec; t.checked ? State.exportOpts.sectionIds.add(id) : State.exportOpts.sectionIds.delete(id); refreshPreview(); }
    if (t.dataset.opt && State.exportOpts) { State.exportOpts[t.dataset.opt] = t.type === 'checkbox' ? t.checked : t.value; refreshPreview(); }
    if (t.dataset.secfield) {
      Store.updateSection(+t.dataset.id, { [t.dataset.secfield]: t.type === 'checkbox' ? t.checked : t.value });
      State.exportOpts = null; renderSidebar();
    }
    if (t.closest('#entryForm') && (t.name || '').startsWith('f_')) updateGenerated();
    if (t.id === 'tAspect') Tools.applyAspectToCrop();
    if (t.id === 'tDpi') Tools.updatePrintInfo();
  });
  document.addEventListener('submit', e => { if (e.target.id === 'entryForm') { e.preventDefault(); saveEntryForm(); } });
  document.addEventListener('mousedown', e => { if (e.target.id === 'cropCanvas') Tools.cropMouse(e, 'down'); });
  document.addEventListener('mousemove', e => { if (Tools.drag && e.target.id === 'cropCanvas') Tools.cropMouse(e, 'move'); });
  document.addEventListener('mouseup', e => { if (Tools.drag) { if (e.target.id === 'cropCanvas') Tools.cropMouse(e, 'up'); else { Tools.drag = null; Tools.syncSizeFromCrop(); } } });

  const zoneOf = t => t.closest && (t.closest('[data-drop-entry]') || t.closest('[data-dropzone]'));
  document.addEventListener('dragover', e => {
    const z = zoneOf(e.target);
    if (!z || !e.dataTransfer.types.includes('Files')) return;
    e.preventDefault(); z.classList.add('drag');
  });
  document.addEventListener('dragleave', e => { const z = zoneOf(e.target); if (z && !z.contains(e.relatedTarget)) z.classList.remove('drag'); });
  document.addEventListener('drop', e => {
    const z = zoneOf(e.target);
    if (!z) return;
    e.preventDefault(); z.classList.remove('drag');
    const files = [...e.dataTransfer.files];
    if (!files.length) return;
    if (z.dataset.dropEntry) attachFiles(+z.dataset.dropEntry, files);
    else if (z.dataset.dropzone === 'vault') attachFiles(null, files);
    else if (z.dataset.dropzone === 'entry') stageFiles(files);
    else if (z.dataset.dropzone === 'import') startImport(files[0]).catch(x => toast('Could not read this file: ' + x.message, 'danger'));
    else if (z.dataset.dropzone === 'tool') Tools.setFiles(files).catch(x => toast(x.message, 'danger'));
  });
  window.addEventListener('dragover', e => e.preventDefault());
  window.addEventListener('drop', e => e.preventDefault());
}
async function stageFiles(files) {
  if (needFolder()) return;
  const form = $('#entryForm');
  const id = form && +form.dataset.id;
  if (id) {
    try { for (const f of files) await Store.addDocument(f, id); } catch (e) { return toast(e.message, 'danger'); }
    $('#entryDocs').innerHTML = docChipsEditable(Store.docsForEntry(id));
    toast(`${files.length} document(s) attached.`);
    render();
    return;
  }
  State.staged.push(...files);
  $('#stagedList').innerHTML = 'Will be attached when you save: ' + State.staged.map(f => `<b>${esc(f.name)}</b>`).join(', ');
}
function rerenderKeepFocus(id) {
  const el = document.getElementById(id);
  const pos = el ? el.selectionStart : 0;
  render();
  const n = document.getElementById(id);
  if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch { /* ignore */ } }
}
