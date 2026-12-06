/* =====================================================================
   store.js — data layer
   - SQLite (sql.js) running inside the browser: no server
   - Application folder on disk (File System Access API, Chrome / Edge):
        <folder>/cv_database.sqlite
        <folder>/Documents/doc-<section>-<year>.<ext>   (unique names, never overwritten)
   - IndexedDB keeps a working copy of the database (and documents only if no
     folder can be used, e.g. in Firefox)
   ===================================================================== */
'use strict';

const SCHEMA_VERSION = '2';
const DOC_DIR = 'Documents';

const IDB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('cv-builder-sg', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('files'); };
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(store, mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode);
      const req = fn(t.objectStore(store));
      t.oncomplete = () => res(req ? req.result : undefined);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
  },
  get(store, key) { return this.tx(store, 'readonly', s => s.get(key)); },
  set(store, key, val) { return this.tx(store, 'readwrite', s => s.put(val, key)); },
  del(store, key) { return this.tx(store, 'readwrite', s => s.delete(key)); },
  clear(store) { return this.tx(store, 'readwrite', s => s.clear()); },
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS sections(
  id INTEGER PRIMARY KEY, key TEXT, name TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'list', form TEXT DEFAULT 'generic',
  group_name TEXT DEFAULT '', show_count INTEGER DEFAULT 1, show_in_cv INTEGER DEFAULT 1,
  nav INTEGER DEFAULT 1, exportable INTEGER DEFAULT 1, sort_order INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS entries(
  id INTEGER PRIMARY KEY, section_id INTEGER NOT NULL, category TEXT DEFAULT '',
  title TEXT DEFAULT '', body TEXT DEFAULT '', year INTEGER, date_from TEXT DEFAULT '', date_to TEXT DEFAULT '',
  tags TEXT DEFAULT '', url TEXT DEFAULT '', doi TEXT DEFAULT '', notes TEXT DEFAULT '', fields TEXT DEFAULT '{}',
  body_custom INTEGER DEFAULT 0, show_in_cv INTEGER DEFAULT 1, sort_order INTEGER DEFAULT 0, created_at TEXT, updated_at TEXT);
CREATE TABLE IF NOT EXISTS documents(
  id INTEGER PRIMARY KEY, entry_id INTEGER, name TEXT, original_name TEXT, mime TEXT,
  size INTEGER, storage TEXT, path TEXT DEFAULT '', tags TEXT DEFAULT '', notes TEXT DEFAULT '', uploaded_at TEXT);
CREATE INDEX IF NOT EXISTS ix_entries_section ON entries(section_id);
CREATE INDEX IF NOT EXISTS ix_docs_entry ON documents(entry_id);
`;

const Store = {
  SQL: null,
  db: null,
  vault: null,            // FileSystemDirectoryHandle of the application folder
  vaultPending: null,     // remembered folder that needs permission again (after a browser restart)
  saveTimer: null,

  /* ---------- startup ---------- */
  async init() {
    this.SQL = await initSqlJs();
    const bytes = await IDB.get('kv', 'db');
    let ok = false;
    if (bytes) {
      try {
        const db = new this.SQL.Database(new Uint8Array(bytes));
        const v = db.exec("SELECT value FROM meta WHERE key='schema'");
        if (v[0] && v[0].values[0][0] === SCHEMA_VERSION) { this.db = db; ok = true; }
        else db.close();
      } catch (e) { console.warn(e); }
    }
    if (!ok) { this.createFromSeed(); await this.saveNow(); }
    const h = await IDB.get('kv', 'vault').catch(() => null);
    if (h && h.queryPermission) {
      const p = await h.queryPermission({ mode: 'readwrite' }).catch(() => 'denied');
      if (p === 'granted') this.vault = h; else this.vaultPending = h;
    }
  },

  createFromSeed(seed = window.CV_SEED) {
    if (this.db) this.db.close();
    this.db = new this.SQL.Database();
    this.db.run(SCHEMA);
    this.db.run("INSERT INTO meta VALUES('schema',?),('created',?)", [SCHEMA_VERSION, now()]);
    for (const [k, v] of Object.entries(seed.settings || {})) this.db.run('INSERT INTO settings VALUES(?,?)', [k, v]);
    seed.sections.forEach((s, i) => {
      this.db.run(`INSERT INTO sections(key,name,kind,form,group_name,show_count,show_in_cv,nav,exportable,sort_order) VALUES(?,?,?,?,?,?,?,?,?,?)`,
        [s.key, s.name, s.kind, s.form || 'generic', s.group_name || '', s.show_count ? 1 : 0, s.show_in_cv === 0 ? 0 : 1,
          s.nav === 0 ? 0 : 1, s.exportable === 0 ? 0 : 1, i + 1]);
      const sid = this.lastId();
      (s.entries || []).forEach((e, j) => {
        this.db.run(`INSERT INTO entries(section_id,category,title,body,year,date_from,date_to,tags,url,doi,notes,fields,body_custom,show_in_cv,sort_order,created_at,updated_at)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?,?)`,
          [sid, e.category || '', e.title || '', e.body || '', e.year || null, e.date_from || '', e.date_to || '',
            normTags(e.tags || []), e.url || '', e.doi || '', e.notes || '', JSON.stringify(e.fields || {}), e.body_custom ? 1 : 0, j + 1, now(), now()]);
      });
    });
  },

  // Same sections, section order and form layout as the CV data, but no records.
  createBlank(seed = window.CV_SEED) {
    const settings = {};
    if (seed.settings && seed.settings.declaration) settings.declaration = seed.settings.declaration;
    this.createFromSeed({ settings, sections: seed.sections.map(s => ({ ...s, entries: [] })) });
  },

  /* ---------- SQL helpers ---------- */
  q(sql, params = []) {
    const st = this.db.prepare(sql);
    st.bind(params.map(p => (p === undefined ? null : p)));
    const rows = [];
    while (st.step()) rows.push(st.getAsObject());
    st.free();
    return rows;
  },
  one(sql, params) { return this.q(sql, params)[0] || null; },
  run(sql, params = []) {
    this.db.run(sql, params.map(p => (p === undefined ? null : p)));
    this.scheduleSave();
  },
  lastId() { return this.q('SELECT last_insert_rowid() AS id')[0].id; },

  /* ---------- persistence ---------- */
  scheduleSave() {
    setSaveStatus('Saving…');
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.saveNow(), 350);
  },
  async saveNow() {
    clearTimeout(this.saveTimer);
    const bytes = this.db.export();
    try {
      await IDB.set('kv', 'db', bytes);
      if (this.vault) await this.vaultWrite('cv_database.sqlite', new Blob([bytes]));
      setSaveStatus('All changes saved');
    } catch (err) {
      console.error(err);
      setSaveStatus('Save failed!', true);
    }
  },
  exportBytes() { return this.db.export(); },
  async replaceDatabase(bytes) {
    const test = new this.SQL.Database(new Uint8Array(bytes));
    const v = test.exec("SELECT value FROM meta WHERE key='schema'");
    if (!v[0] || v[0].values[0][0] !== SCHEMA_VERSION) { test.close(); throw new Error('This file is not a CV Builder v1.0 database.'); }
    this.db.close();
    this.db = test;
    await this.saveNow();
  },

  /* ---------- settings (key/value) ---------- */
  settings() {
    const p = {};
    this.q('SELECT key,value FROM settings').forEach(r => (p[r.key] = r.value));
    return p;
  },
  setting(k) { const r = this.one('SELECT value FROM settings WHERE key=?', [k]); return r ? r.value : ''; },
  setSetting(key, value) { this.run('INSERT OR REPLACE INTO settings VALUES(?,?)', [key, value]); },

  /* ---------- sections & entries ---------- */
  sections() { return this.q('SELECT * FROM sections ORDER BY sort_order, id'); },
  section(id) { return this.one('SELECT * FROM sections WHERE id=?', [id]); },
  sectionByKey(key) { return this.one('SELECT * FROM sections WHERE key=?', [key]); },
  entries(sectionId) { return this.q('SELECT * FROM entries WHERE section_id=? ORDER BY sort_order, id', [sectionId]).map(parseFields); },
  entriesByKey(key) { const s = this.sectionByKey(key); return s ? this.entries(s.id) : []; },
  entry(id) { const e = this.one('SELECT * FROM entries WHERE id=?', [id]); return e ? parseFields(e) : null; },
  countBySection() {
    const m = {};
    this.q('SELECT section_id, count(*) n FROM entries GROUP BY section_id').forEach(r => (m[r.section_id] = r.n));
    return m;
  },
  saveEntry(e) {
    const f = [e.category || '', e.title || '', e.body || '', e.year || null, e.date_from || '', e.date_to || '',
      normTags(e.tags), e.url || '', e.doi || '', e.notes || '', JSON.stringify(e.fields || {}), e.body_custom ? 1 : 0, e.show_in_cv ? 1 : 0];
    if (e.id) {
      const cur = this.one('SELECT section_id FROM entries WHERE id=?', [e.id]);
      if (cur && e.section_id && cur.section_id !== e.section_id) {
        const top = (this.one('SELECT min(sort_order) m FROM entries WHERE section_id=?', [e.section_id]).m || 1) - 1;
        this.db.run('UPDATE entries SET section_id=?, sort_order=? WHERE id=?', [e.section_id, top, e.id]);
      }
      this.run(`UPDATE entries SET category=?,title=?,body=?,year=?,date_from=?,date_to=?,tags=?,url=?,doi=?,notes=?,fields=?,body_custom=?,show_in_cv=?,updated_at=? WHERE id=?`,
        [...f, now(), e.id]);
      return e.id;
    }
    const pos = e.position === 'top'
      ? (this.one('SELECT min(sort_order) m FROM entries WHERE section_id=?', [e.section_id]).m || 1) - 1
      : (this.one('SELECT max(sort_order) m FROM entries WHERE section_id=?', [e.section_id]).m || 0) + 1;
    this.run(`INSERT INTO entries(category,title,body,year,date_from,date_to,tags,url,doi,notes,fields,body_custom,show_in_cv,section_id,sort_order,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [...f, e.section_id, pos, now(), now()]);
    return this.lastId();
  },
  async deleteEntry(id) {
    for (const d of this.docsForEntry(id)) await this.deleteDocument(d.id);
    this.run('DELETE FROM entries WHERE id=?', [id]);
  },
  moveEntry(id, dir) {
    const e = this.entry(id);
    const list = this.entries(e.section_id);
    const i = list.findIndex(x => x.id === id), j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    list.forEach((x, k) => this.db.run('UPDATE entries SET sort_order=? WHERE id=?', [k + 1, x.id]));
    this.scheduleSave();
  },
  sortSection(sectionId, mode) {
    const list = this.entries(sectionId);
    const y = e => e.year || (mode === 'newest' ? 0 : 9999);
    const d = e => e.date_from || '';
    list.sort((a, b) => mode === 'newest'
      ? (y(b) - y(a)) || d(b).localeCompare(d(a)) || a.sort_order - b.sort_order
      : (y(a) - y(b)) || d(a).localeCompare(d(b)) || a.sort_order - b.sort_order);
    list.forEach((x, k) => this.db.run('UPDATE entries SET sort_order=? WHERE id=?', [k + 1, x.id]));
    this.scheduleSave();
  },
  addSection(name, kind, group) {
    const max = this.one('SELECT max(sort_order) m FROM sections WHERE exportable=1').m || 0;
    this.db.run('UPDATE sections SET sort_order=sort_order+1 WHERE sort_order>?', [max]);
    this.run('INSERT INTO sections(key,name,kind,form,group_name,show_count,show_in_cv,nav,exportable,sort_order) VALUES(?,?,?,?,?,?,1,1,1,?)',
      ['custom_' + Date.now(), name, kind, 'generic', group || '', kind === 'list' ? 1 : 0, max + 1]);
    return this.lastId();
  },
  updateSection(id, fields) {
    const v = Object.assign({}, this.section(id), fields);
    this.run('UPDATE sections SET name=?,kind=?,group_name=?,show_count=?,show_in_cv=? WHERE id=?',
      [v.name, v.kind, v.group_name || '', v.show_count ? 1 : 0, v.show_in_cv ? 1 : 0, id]);
  },
  moveSection(id, dir) {
    const list = this.sections().filter(s => s.exportable);
    const i = list.findIndex(x => x.id === id), j = i + dir;
    if (j < 0 || j >= list.length) return;
    const a = list[i].sort_order, b = list[j].sort_order;
    this.db.run('UPDATE sections SET sort_order=? WHERE id=?', [b, list[i].id]);
    this.db.run('UPDATE sections SET sort_order=? WHERE id=?', [a, list[j].id]);
    this.scheduleSave();
  },
  async deleteSection(id) {
    for (const e of this.entries(id)) await this.deleteEntry(e.id);
    this.run('DELETE FROM sections WHERE id=?', [id]);
  },

  /* ---------- documents ---------- */
  documents() {
    return this.q(`SELECT d.*, e.section_id, e.title AS e_title, e.body AS e_body, e.year AS e_year, s.name AS section_name, s.key AS section_key
      FROM documents d LEFT JOIN entries e ON e.id=d.entry_id LEFT JOIN sections s ON s.id=e.section_id
      ORDER BY d.uploaded_at DESC, d.id DESC`);
  },
  docsForEntry(entryId) { return this.q('SELECT * FROM documents WHERE entry_id=? ORDER BY id', [entryId]); },
  docCountByEntry() {
    const m = {};
    this.q('SELECT entry_id, count(*) n FROM documents WHERE entry_id IS NOT NULL GROUP BY entry_id').forEach(r => (m[r.entry_id] = r.n));
    return m;
  },
  document(id) { return this.one('SELECT * FROM documents WHERE id=?', [id]); },

  /** File name rule: doc-<section>-<year>.<ext>, then doc-<section>-<year>-2.<ext>, -3 … (never overwrites) */
  baseName(file, entry) {
    const ext = ((file.name || '').match(/\.[a-z0-9]{1,6}$/i) || [''])[0].toLowerCase() || extFromMime(file.type);
    if (!entry) return { base: 'doc-unlinked-' + new Date().getFullYear(), ext };
    const sec = this.section(entry.section_id);
    const secSlug = sec ? (sec.key && !sec.key.startsWith('custom_') ? sec.key : sec.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'misc';
    return { base: `doc-${secSlug}-${entry.year || 'na'}`, ext };
  },
  async uniqueName(base, ext, ignoreId) {
    const taken = new Set(this.q('SELECT lower(name) n FROM documents WHERE id<>?', [ignoreId || 0]).map(r => r.n));
    let n = 1, name = base + ext;
    for (;;) {
      if (!taken.has(name.toLowerCase()) && !(this.vault && await this.vaultExists(`${DOC_DIR}/${name}`))) return name;
      name = `${base}-${++n}${ext}`;
    }
  },

  async addDocument(file, entryId) {
    const entry = entryId ? this.entry(entryId) : null;
    const { base, ext } = this.baseName(file, entry);
    const name = await this.uniqueName(base, ext);
    this.run(`INSERT INTO documents(entry_id,name,original_name,mime,size,storage,path,uploaded_at) VALUES(?,?,?,?,?,?,?,?)`,
      [entryId || null, name, file.name || name, file.type || '', file.size, 'pending', '', now()]);
    const id = this.lastId();
    try {
      if (this.vault) {
        const path = `${DOC_DIR}/${name}`;
        await this.vaultWrite(path, file);
        this.run("UPDATE documents SET storage='vault', path=? WHERE id=?", [path, id]);
      } else {
        await IDB.set('files', id, file);
        this.run("UPDATE documents SET storage='idb' WHERE id=?", [id]);
      }
    } catch (e) {
      this.run('DELETE FROM documents WHERE id=?', [id]);
      throw e;
    }
    return id;
  },
  async getFile(doc) {
    if (doc.storage === 'vault') {
      if (!this.vault) throw new Error('The application folder is not connected. Open Settings and reconnect it.');
      return this.vaultRead(doc.path);
    }
    const blob = await IDB.get('files', doc.id);
    if (!blob) throw new Error('File not found.');
    return blob;
  },
  async deleteDocument(id) {
    const d = this.document(id);
    if (!d) return;
    try {
      if (d.storage === 'vault' && this.vault) await this.vaultRemove(d.path);
      if (d.storage === 'idb') await IDB.del('files', id);
    } catch (e) { console.warn(e); }
    this.run('DELETE FROM documents WHERE id=?', [id]);
  },
  /** Link to another entry; the file is renamed to match the new section/year. */
  async linkDocument(id, entryId) {
    const d = this.document(id);
    this.run('UPDATE documents SET entry_id=? WHERE id=?', [entryId || null, id]);
    const entry = entryId ? this.entry(entryId) : null;
    const { base, ext } = this.baseName({ name: d.name, type: d.mime }, entry);
    if (d.name.toLowerCase().startsWith(base.toLowerCase())) return;   // already follows the rule
    await this.renameDocument(id, null, base, ext);
  },
  async renameDocument(id, newName, base, ext) {
    const d = this.document(id);
    if (newName) {
      newName = newName.replace(/[\\/:*?"<>|]+/g, '-').trim();
      if (!newName) return;
      const m = newName.match(/^(.*?)(\.[a-z0-9]{1,6})?$/i);
      base = m[1]; ext = m[2] || (d.name.match(/\.[a-z0-9]{1,6}$/i) || [''])[0];
    }
    const name = await this.uniqueName(base, ext, id);
    if (name === d.name) return;
    if (d.storage === 'vault' && this.vault) {
      const target = `${DOC_DIR}/${name}`;
      const f = await this.vaultRead(d.path);
      await this.vaultWrite(target, f);
      await this.vaultRemove(d.path);
      this.run('UPDATE documents SET name=?, path=? WHERE id=?', [name, target, id]);
    } else {
      this.run('UPDATE documents SET name=? WHERE id=?', [name, id]);
    }
  },

  /* ---------- application folder (File System Access API) ---------- */
  vaultSupported() { return 'showDirectoryPicker' in window; },
  async pickVault() {
    const h = await window.showDirectoryPicker({ id: 'cv-builder-folder', mode: 'readwrite' });
    await this.useVault(h);
    await IDB.set('kv', 'vault', h);
    return h;
  },
  async useVault(h) {
    this.vault = h; this.vaultPending = null;
    await h.getDirectoryHandle(DOC_DIR, { create: true });
  },
  async reconnectVault() {
    const h = this.vaultPending;
    if (!h) return false;
    const p = await h.requestPermission({ mode: 'readwrite' });
    if (p === 'granted') { await this.useVault(h); return true; }
    return false;
  },
  async disconnectVault() {
    await IDB.del('kv', 'vault');
    this.vault = null; this.vaultPending = null;
  },
  async vaultDir(path, create) {
    let dir = this.vault;
    for (const p of path.split('/').filter(Boolean)) dir = await dir.getDirectoryHandle(p, { create });
    return dir;
  },
  async vaultWrite(path, blob) {
    const parts = path.split('/');
    const name = parts.pop();
    const dir = await this.vaultDir(parts.join('/'), true);
    const fh = await dir.getFileHandle(name, { create: true });
    const w = await fh.createWritable();
    await w.write(blob);
    await w.close();
  },
  async vaultRead(path) {
    const parts = path.split('/');
    const name = parts.pop();
    const dir = await this.vaultDir(parts.join('/'), false);
    return (await dir.getFileHandle(name)).getFile();
  },
  async vaultExists(path) {
    try {
      const parts = path.split('/');
      const name = parts.pop();
      const dir = await this.vaultDir(parts.join('/'), false);
      await dir.getFileHandle(name);
      return true;
    } catch { return false; }
  },
  async vaultRemove(path) {
    const parts = path.split('/');
    const name = parts.pop();
    const dir = await this.vaultDir(parts.join('/'), false);
    await dir.removeEntry(name);
  },
  /** Move documents kept in browser storage into the Documents folder. */
  async migrateToVault() {
    const docs = this.q("SELECT * FROM documents WHERE storage='idb'");
    let n = 0;
    for (const d of docs) {
      const blob = await IDB.get('files', d.id);
      if (!blob) continue;
      const m = d.name.match(/^(.*?)(\.[a-z0-9]{1,6})?$/i);
      const name = await this.uniqueName(m[1], m[2] || '', d.id);
      const path = `${DOC_DIR}/${name}`;
      await this.vaultWrite(path, blob);
      this.db.run("UPDATE documents SET storage='vault', path=?, name=? WHERE id=?", [path, name, d.id]);
      await IDB.del('files', d.id);
      n++;
    }
    await this.saveNow();
    return n;
  },
};

/* ---------- small shared helpers ---------- */
function parseFields(e) {
  try { e.f = JSON.parse(e.fields || '{}') || {}; } catch { e.f = {}; }
  return e;
}
function extFromMime(m) {
  return ({ 'application/pdf': '.pdf', 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx' })[m] || '';
}
function now() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
function slug(s, max = 40) {
  return String(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/).join('_').slice(0, max) || 'item';
}
function normTags(t) {
  const arr = Array.isArray(t) ? t : String(t || '').split(',');
  const seen = new Set();
  return arr.map(x => String(x).trim()).filter(x => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase())).join(', ');
}
function tagList(t) { return String(t || '').split(',').map(x => x.trim()).filter(Boolean); }
function setSaveStatus(msg, bad) {
  const el = document.getElementById('saveStatus');
  if (el) { el.textContent = msg; el.classList.toggle('text-danger', !!bad); }
}
