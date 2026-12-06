/* =====================================================================
   forms.js — one form per CV section. Each form knows its fields and how
   to turn them into the text printed in the CV (the text stays editable).
   ===================================================================== */
'use strict';

const PUB_TYPE_TAG = { journal: 'Journal Article', proceeding: 'Conference Paper', chapter: 'Book Chapter', manuscript: 'Manuscript', patent: 'Patent', copyright: 'Copyright' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fmtDate(iso) {
  if (!iso) return '';
  const m = String(iso).match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
  if (!m) return iso;
  if (!m[2]) return m[1];
  if (!m[3]) return `${MONTHS[+m[2] - 1]} ${m[1]}`;
  return `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}`;
}
function fmtMonthYear(iso) { const m = String(iso || '').match(/^(\d{4})-(\d{2})/); return m ? `${MONTHS[+m[2] - 1]} ${m[1]}` : (iso || ''); }
function yearOf(...vals) { for (const v of vals) { const m = String(v || '').match(/(19|20)\d{2}/); if (m) return +m[0]; } return null; }
function span(from, to, presentWord = 'till date') {
  if (!from && !to) return '';
  if (from && !to) return ` from ${fmtDate(from)} to ${presentWord}`;
  if (!from) return ` until ${fmtDate(to)}`;
  if (from === to) return ` on ${fmtDate(from)}`;
  return ` from ${fmtDate(from)} to ${fmtDate(to)}`;
}
function rangeParen(from, to) {
  if (!from && !to) return '';
  return ` (${from ? fmtDate(from) : ''} – ${to ? fmtDate(to) : 'till date'})`;
}
const j = (arr, sep = ', ') => arr.filter(x => x && String(x).trim()).join(sep);
const q = t => (t ? `“${String(t).trim().replace(/^["“]|["”]$/g, '')}”` : '');
const dot = s => (s && !/[.!?]$/.test(s.trim()) ? s.trim() + '.' : (s || '').trim());

/* ---------- dropdown lists (each also offers "+ Add new…") ---------- */
const LISTS = {
  degrees: ['S.S.C.', 'H.S.C.', 'Diploma', 'B.A.', 'B.Com.', 'B.Sc.', 'BCA', 'BBA', 'B.E.', 'B.Tech.', 'M.A.', 'M.Com.', 'M.Sc.',
    'MCA', 'MBA', 'M.E.', 'M.Tech.', 'PG Diploma', 'M.Phil.', 'Ph.D.', 'Ph.D. Internship', 'Post-Doc', 'NET', 'SET', 'GATE', 'Certification'],
  designations: ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Visiting Faculty', 'Contributory Teacher',
    'Research Fellow', 'Teaching Assistant', 'Head of Department', 'Program Head', 'Director'],
  emptypes: ['Full Time', 'Part Time', 'Clock Hour Basis', 'Contract', 'Visiting', 'Ad-hoc'],
  respRoles: ['Coordinator', 'Program Head', 'Convener', 'Organizer', 'Member', 'In-charge', 'Counsellor / Mentor', 'TPC Member', 'Chairperson'],
  examinerRoles: ['Examiner', 'External Examiner', 'Viva-voce Examiner', 'Referee'],
  memberTypes: ['Member', 'Life Member', 'Senior Member', 'Fellow', 'Associate Member', 'Student Member'],
  awardCats: ['International', 'National', 'State', 'University', 'Institute', 'Fellowship', 'Special Achievement'],
  talkRoles: ['Invited Talk', 'Expert Talk', 'Guest Lecture', 'Keynote Address', 'Resource Person', 'Session Chair', 'Judge', 'Panelist'],
  modes: ['Offline', 'Online', 'Hybrid'],
  eventTypes: ['International Conference', 'National Conference', 'Symposium', 'Seminar', 'Faculty Development Programme (FDP)', 'Orientation Programme',
    'Refresher Course', 'Summer School', 'Workshop', 'Webinar', 'Short Term Training Programme (STTP)', 'Online Course', 'Training Programme', 'Other'],
  presTypes: ['International Conference', 'National Conference', 'Seminar', 'Symposium'],
  reviewRoles: ['Reviewer', 'TPC Member', 'TPC Member & Reviewer', 'Session Chair', 'Editorial Board Member', 'Guest Editor'],
  projectRoles: ['Principal Investigator', 'Co-Investigator', 'Team Leader', 'Consultant', 'Member'],
  productTypes: ['Software', 'Web Application', 'Mobile App', 'IoT Device', 'Online Tool', 'Dataset'],
  patentOffices: ['Indian Patent Office', 'German Patent and Trade Mark Office', 'UK Intellectual Property Office', 'USPTO', 'WIPO (PCT)'],
  patentStatus: ['Filed', 'Published', 'Granted'],
  patentTypes: ['Utility Patent', 'Design Patent', 'Copyright'],
  indexing: ['Scopus', 'SCI', 'SCIE', 'Web of Science', 'UGC Care', 'ESCI', 'Scopus & SCIE', 'Scopus & WoS', 'Not indexed'],
  quartiles: ['Q1', 'Q2', 'Q3', 'Q4'],
  msStatus: ['Submitted', 'Under Review', 'Under Revision', 'Accepted'],
  miscHeads: ['Salient Features of Ph.D. Research', 'Significant Contribution towards Research', 'Suitability for the Post of Assistant Professor (CS)'],
  fileTypes: ['Identity', 'Bank', 'Salary', 'Tax', 'Certificate', 'Email / Screenshot', 'Letter', 'Other'],
  contactFields: ['Name', 'Degrees', 'Designation', 'Address', 'Correspondence Address', 'Permanent Address', 'Email', 'Phone', 'Website',
    'Gender', 'Date of Birth', 'Nationality', 'Marital Status', 'Caste & Category', 'Languages', 'Hobbies'],
  linkPlatforms: ['LinkedIn', 'ORCID', 'Scopus', 'Web of Science (Publons)', 'Google Scholar', 'ResearchGate', 'Vidwan', 'IRINS',
    'Academia.edu', 'Semantic Scholar', 'GitHub', 'YouTube'],
  metricSources: ['Google Scholar', 'Scopus', 'Web of Science', 'ResearchGate', 'OpenAlex', 'Semantic Scholar'],
};
/** all institutes / universities already typed anywhere, for the institute dropdowns */
function knownInstitutes() {
  const set = new Set();
  const add = v => { v = String(v || '').trim(); if (v.length > 2) set.add(v); };
  ['experience', 'positions', 'responsibilities', 'education', 'thesis_examined'].forEach(k =>
    Store.entriesByKey(k).forEach(e => { add(e.f.institute); add(e.f.university); }));
  return [...set].sort();
}
function existingValues(sectionKey, field) {
  return [...new Set(Store.entriesByKey(sectionKey).map(e => e.f[field]).filter(Boolean))];
}

/* ---------- publication citation (APA-like) ---------- */
function pubText(f, kind, year) {
  const parts = [];
  if (f.authors) parts.push(dot(f.authors));
  if (year) parts.push(`(${year}).`);
  if (f.title) parts.push(dot(f.title));
  let venue = (f.venue || '').trim();
  if (venue && (kind === 'proceeding' || kind === 'chapter')) venue = 'In ' + venue;
  let vol = '';
  if (f.volume) vol += `, ${f.volume}`;
  if (f.issue) vol += `(${f.issue})`;
  if (f.pages) vol += `, ${kind === 'journal' ? '' : 'pp. '}${f.pages}`;
  if (venue) parts.push(venue + vol + '.');
  if (f.publisher) parts.push(dot(f.publisher));
  if (f.issn) parts.push(dot(`ISSN: ${f.issn}`));
  if (f.isbn) parts.push(dot(`ISBN: ${f.isbn}`));
  if (f.impact_factor) parts.push(dot(`Impact factor: ${f.impact_factor}`));
  if (f.status) parts.push(`[${f.status}]`);
  const idx = j([f.indexing, f.quartile], ' - ');
  if (idx) parts.push(`(${idx})`);
  return parts.join(' ');
}

/* ---------- form definitions ----------
   field: { n: name, l: label, t: type (text|textarea|date|number|combo|select), o: options, c: column width, req }
   gen(f, ctx) -> { body, title?, category? }   dates: [from, to]   year(f) */
const FORMS = {
  education: {
    fields: [
      { n: 'degree', l: 'Degree', t: 'combo', o: () => [...new Set([...LISTS.degrees, ...Store.entriesByKey('education').map(e => e.f.degree || e.title)])].filter(Boolean), c: 4, req: 1 },
      { n: 'subject', l: 'Subject / Specialization', c: 8 },
      { n: 'start', l: 'Start date', t: 'date', c: 4 }, { n: 'end', l: 'End date', t: 'date', c: 4 }, { n: 'award', l: 'Award / Passing date', t: 'date', c: 4 },
      { n: 'university', l: 'University / Board', t: 'combo', o: knownInstitutes, c: 6 },
      { n: 'institute', l: 'Institute / College', t: 'combo', o: knownInstitutes, c: 6 },
      { n: 'score', l: 'Percentage / CGPA', c: 4, ph: 'e.g. 86.48% or CGPA 7.71' }, { n: 'grade', l: 'Grade', c: 4, ph: 'e.g. A+' },
      { n: 'guide', l: 'Guide / Advisor', c: 4 },
      { n: 'research', l: 'Thesis / Project title', c: 12 },
      { n: 'details', l: 'Other details (each line prints on its own line)', t: 'textarea', c: 12 },
    ],
    dates: ['start', 'end'],
    year: f => yearOf(f.award, f.end, f.start),
    gen: f => {
      const score = f.score ? (/cgpa|gpa|%/i.test(f.score) ? (/%/.test(f.score) ? `Percentage: ${f.score}` : f.score) : `CGPA: ${f.score}`) : '';
      const lines = [
        j([f.subject, score, f.grade && `Grade: ${f.grade}`, f.award && `Award Date: ${fmtDate(f.award)}`]),
        f.institute && `Institute: ${f.institute}`,
        f.university && `University: ${f.university}`,
        (f.start || f.end) && `Duration: ${fmtDate(f.start)} – ${f.end ? fmtDate(f.end) : 'till date'}`,
        f.research && `Title: ${f.research}`,
        f.guide && `Guide: ${f.guide}`,
        ...(f.details || '').split('\n'),
      ];
      return { title: f.degree || '', body: j(lines, '\n') };
    },
  },
  experience: {
    fields: [
      { n: 'institute', l: 'Institute name', t: 'combo', o: knownInstitutes, c: 12, req: 1 },
      { n: 'designation', l: 'Designation', t: 'combo', o: () => LISTS.designations, c: 6, req: 1 },
      { n: 'emptype', l: 'Type', t: 'combo', o: () => LISTS.emptypes, c: 6 },
      { n: 'department', l: 'Department', c: 6 }, { n: 'location', l: 'Location', c: 6 },
      { n: 'join', l: 'Joining date', t: 'date', c: 6, req: 1 }, { n: 'end', l: 'End date (empty = currently working)', t: 'date', c: 6 },
      { n: 'details', l: 'Other details', t: 'textarea', c: 12 },
    ],
    dates: ['join', 'end'],
    year: f => yearOf(f.join),
    gen: f => ({ body: j([`${f.end ? 'Worked' : 'Working'} as ${f.designation || ''}${f.emptype ? ` (${f.emptype})` : ''} at ${j([f.department, f.institute, f.location])}${span(f.join, f.end, 'present')}.`, f.details], '\n') }),
  },
  position: {
    fields: [
      { n: 'position', l: 'Position held', c: 12, req: 1, ph: 'e.g. Program Head of BCA and BBA (IT)' },
      { n: 'institute', l: 'Institute', t: 'combo', o: knownInstitutes, c: 12 },
      { n: 'start', l: 'Start date', t: 'date', c: 6 }, { n: 'end', l: 'End date (empty = till date)', t: 'date', c: 6 },
      { n: 'details', l: 'Details', t: 'textarea', c: 12 },
    ],
    dates: ['start', 'end'],
    year: f => yearOf(f.start, f.end),
    gen: f => ({ body: j([dot(`${f.position || ''}${f.institute ? ', ' + f.institute : ''}${rangeParen(f.start, f.end)}`), f.details], '\n') }),
  },
  responsibility: {
    fields: [
      { n: 'role', l: 'Role', t: 'combo', o: () => LISTS.respRoles, c: 4 },
      { n: 'responsibility', l: 'Responsibility / committee / activity', c: 8, req: 1, ph: 'e.g. ISRO-IIRS Outreach Program' },
      { n: 'institute', l: 'Institute', t: 'combo', o: knownInstitutes, c: 12 },
      { n: 'start', l: 'Start date', t: 'date', c: 6 }, { n: 'end', l: 'End date (empty = till date)', t: 'date', c: 6 },
      { n: 'details', l: 'Details', t: 'textarea', c: 12 },
    ],
    dates: ['start', 'end'],
    year: f => yearOf(f.start, f.end),
    gen: f => ({ body: j([dot(`${f.role ? f.role + ' – ' : ''}${f.responsibility || ''}${f.institute ? ', ' + f.institute : ''}${rangeParen(f.start, f.end)}`), f.details], '\n') }),
  },
  thesis: {
    fields: [
      { n: 'role', l: 'Role', t: 'combo', o: () => LISTS.examinerRoles, c: 4 },
      { n: 'subject', l: 'Subject', c: 8, ph: 'e.g. Computer Science and Engineering' },
      { n: 'title', l: 'Thesis title', c: 12, req: 1 },
      { n: 'candidate', l: 'Candidate name', c: 6 }, { n: 'date', l: 'Date of evaluation', t: 'date', c: 6 },
      { n: 'university', l: 'University', t: 'combo', o: knownInstitutes, c: 12 },
    ],
    dates: ['date', 'date'],
    year: f => yearOf(f.date),
    gen: f => ({ body: dot(`${f.role || 'Examiner'} for the Ph.D. thesis${f.subject ? ` in the subject of ${f.subject}` : ''} entitled ${q(f.title)}${f.candidate ? `, submitted by ${f.candidate}` : ''}${f.university ? `, ${f.university}` : ''}${f.date ? `, ${fmtDate(f.date)}` : ''}`) }),
  },
  affiliation: {
    fields: [
      { n: 'organization', l: 'Professional body', c: 8, req: 1, ph: 'e.g. IEEE Geoscience and Remote Sensing Society' },
      { n: 'short', l: 'Abbreviation', c: 4, ph: 'e.g. IEEE-GRSS' },
      { n: 'mtype', l: 'Membership type', t: 'combo', o: () => LISTS.memberTypes, c: 4 },
      { n: 'mid', l: 'Membership No.', c: 4 }, { n: 'since', l: 'Member since', t: 'date', c: 4 },
    ],
    dates: ['since', ''],
    year: f => yearOf(f.since),
    gen: f => ({ body: dot(`${f.short ? f.short + (f.mid ? ` (MN-${f.mid.replace(/^MN-?/i, '')})` : '') + ': ' : ''}${f.mtype || 'Member'} of ${f.organization || ''}${!f.short && f.mid ? ` (Membership No. ${f.mid})` : ''}${f.since ? `, since ${fmtMonthYear(f.since)}` : ''}`) }),
  },
  award: {
    fields: [
      { n: 'award', l: 'Award / honour', c: 8, req: 1, ph: 'e.g. Best Paper Award' },
      { n: 'category', l: 'Level', t: 'combo', o: () => LISTS.awardCats, c: 4 },
      { n: 'event', l: 'Event / occasion', c: 12 },
      { n: 'by', l: 'Awarded / organized by', c: 8 }, { n: 'date', l: 'Date', t: 'date', c: 4 },
      { n: 'details', l: 'Details', t: 'textarea', c: 12 },
    ],
    dates: ['date', ''],
    year: f => yearOf(f.date),
    gen: f => ({ body: j([dot(`Received ${f.award || ''}${f.event ? ` in ${q(f.event)}` : ''}${f.by ? `, organized by ${f.by}` : ''}${f.date ? `, on ${fmtDate(f.date)}` : ''}`), f.details], '\n') }),
  },
  resource: {
    fields: [
      { n: 'role', l: 'Role', t: 'combo', o: () => LISTS.talkRoles, c: 4 },
      { n: 'topic', l: 'Topic / title of talk', c: 8, req: 1 },
      { n: 'event', l: 'Event (FDP, webinar, conference…)', c: 12 },
      { n: 'organizer', l: 'Organized by', t: 'combo', o: knownInstitutes, c: 8 }, { n: 'mode', l: 'Mode', t: 'combo', o: () => LISTS.modes, c: 4 },
      { n: 'date', l: 'Date', t: 'date', c: 6 },
    ],
    dates: ['date', ''],
    year: f => yearOf(f.date),
    gen: f => {
      const r = f.role || 'Invited Talk';
      const head = /talk|lecture|keynote|address/i.test(r) ? `Delivered ${r.toLowerCase()} on ${q(f.topic)}` : `Worked as ${r} on ${q(f.topic)}`;
      return { body: dot(`${head}${f.event ? ` in ${f.event}` : ''}${f.organizer ? `, organized by ${f.organizer}` : ''}${f.mode ? ` (${f.mode})` : ''}${f.date ? `, on ${fmtDate(f.date)}` : ''}`) };
    },
  },
  event: {
    fields: [
      { n: 'type', l: 'Event type', t: 'combo', o: () => [...new Set([...LISTS.eventTypes, ...existingValues('events', 'type')])], c: 6, req: 1 },
      { n: 'mode', l: 'Mode', t: 'combo', o: () => LISTS.modes, c: 6 },
      { n: 'title', l: 'Title', c: 12, req: 1 },
      { n: 'details', l: 'Details (organizer, venue, sponsor…)', t: 'textarea', c: 12 },
      { n: 'start', l: 'Start date', t: 'date', c: 6 }, { n: 'end', l: 'End date', t: 'date', c: 6 },
    ],
    dates: ['start', 'end'],
    year: f => yearOf(f.start, f.end),
    gen: f => {
      const t = f.type || 'Event';
      const verb = /course/i.test(t) ? 'Completed' : 'Participated in';
      return { category: t, body: dot(`${verb} ${/course/i.test(t) ? 'the online course' : t} on ${q(f.title)}${f.details ? `, ${f.details.replace(/\s*\n\s*/g, ', ')}` : ''}${f.mode ? ` (${f.mode})` : ''}${span(f.start, f.end)}`) };
    },
  },
  phdstudent: {
    fields: [
      { n: 'name', l: 'Student name', c: 6, req: 1, ph: 'e.g. Mrs. Vandana Babrekar' }, { n: 'batch', l: 'Batch (year)', c: 3 },
      { n: 'fellowship', l: 'Fellowship', t: 'combo', o: () => ['JRF', 'SRF', 'NFSC', 'Institute fellowship', 'Self-financed'], c: 3 },
      { n: 'faculty', l: 'Faculty / department', c: 6 }, { n: 'university', l: 'University', t: 'combo', o: knownInstitutes, c: 6 },
      { n: 'topic', l: 'Research topic', c: 8 }, { n: 'status', l: 'Status', t: 'combo', o: () => ['Ongoing', 'Thesis submitted', 'Awarded'], c: 4 },
    ],
    dates: ['', ''],
    year: f => yearOf(f.batch),
    gen: f => ({ body: dot(j([f.name, f.batch && `Batch ${f.batch}`, f.faculty, f.university, f.topic && `Topic: ${q(f.topic)}`]) + (f.fellowship ? ` (${f.fellowship})` : '') + (f.status && f.status !== 'Ongoing' ? ` – ${f.status}` : '')) }),
  },
  copyright: {
    pubType: 'Copyright',
    fields: [
      { n: 'authors', l: 'Authors / creators', c: 12 }, { n: 'title', l: 'Title of the work', c: 12, req: 1 },
      { n: 'appno', l: 'Application No.', c: 4 }, { n: 'roc', l: 'ROC / Registration No.', c: 4 }, { n: 'regdate', l: 'Registration date', t: 'date', c: 4 },
      { n: 'wtype', l: 'Type of work', t: 'combo', o: () => ['Computer Software', 'Literary', 'Artistic'], c: 6 },
    ],
    dates: ['regdate', ''],
    year: f => yearOf(f.regdate),
    gen: f => ({ body: dot(j([f.authors, q(f.title), f.wtype, f.appno && `Application No.: ${f.appno}`, f.roc && `ROC No.: ${f.roc}`, f.regdate && `Reg. Date: ${fmtDate(f.regdate)}`])) }),
  },
  journal: pubForm('journal'),
  proceeding: pubForm('proceeding'),
  chapter: pubForm('chapter'),
  manuscript: pubForm('manuscript'),
  patent: {
    pubType: 'Patent',
    fields: [
      { n: 'inventors', l: 'Inventors', c: 12, ph: 'e.g. Karbhari Kale, Sandeep Gaikwad, …' },
      { n: 'title', l: 'Title of the invention', c: 12, req: 1 },
      { n: 'office', l: 'Patent office', t: 'combo', o: () => LISTS.patentOffices, c: 6 }, { n: 'ptype', l: 'Type', t: 'combo', o: () => LISTS.patentTypes, c: 6 },
      { n: 'appno', l: 'Application No.', c: 6 }, { n: 'patentno', l: 'Patent / Reg. No.', c: 6 },
      { n: 'filed', l: 'Filing date', t: 'date', c: 4 }, { n: 'published', l: 'Publication date', t: 'date', c: 4 }, { n: 'granted', l: 'Grant date', t: 'date', c: 4 },
      { n: 'status', l: 'Status', t: 'combo', o: () => LISTS.patentStatus, c: 6 }, { n: 'assignee', l: 'Assignee', c: 6 },
    ],
    dates: ['filed', 'granted'],
    year: f => yearOf(f.granted, f.published, f.filed),
    gen: f => ({ body: dot(j([f.inventors, q(f.title), f.ptype, f.office, f.appno && `Application No.: ${f.appno}`, f.patentno && `Patent No.: ${f.patentno}`,
      f.filed && `Filed: ${fmtDate(f.filed)}`, f.published && `Published: ${fmtDate(f.published)}`, f.granted && `Granted: ${fmtDate(f.granted)}`,
      f.assignee && `Assignee: ${f.assignee}`, f.status && `Status: ${f.status}`])) }),
  },
  presentation: {
    fields: [
      { n: 'ptype', l: 'Level', t: 'combo', o: () => LISTS.presTypes, c: 6 }, { n: 'date', l: 'Date', t: 'date', c: 6 },
      { n: 'authors', l: 'Authors', c: 12 }, { n: 'title', l: 'Paper title', c: 12, req: 1 },
      { n: 'conference', l: 'Conference', c: 12 }, { n: 'organizer', l: 'Organized by / venue', c: 12 },
    ],
    dates: ['date', ''],
    year: f => yearOf(f.date),
    gen: f => ({ category: f.ptype ? f.ptype + 's' : '', body: dot(`${f.authors ? f.authors + ', ' : ''}${q(f.title)}, presented at ${f.conference || ''}${f.organizer ? `, ${f.organizer}` : ''}${f.date ? `, ${fmtDate(f.date)}` : ''}`) }),
  },
  reviewer: {
    fields: [
      { n: 'role', l: 'Role', t: 'combo', o: () => LISTS.reviewRoles, c: 4 },
      { n: 'forwhat', l: 'Journal / conference', c: 8, req: 1 },
      { n: 'publisher', l: 'Publisher / organizer', c: 12 },
      { n: 'start', l: 'From', t: 'date', c: 6 }, { n: 'end', l: 'To', t: 'date', c: 6 },
    ],
    dates: ['start', 'end'],
    year: f => yearOf(f.start, f.end),
    gen: f => ({ body: dot(`${f.role || 'Reviewer'} of ${f.forwhat || ''}${f.publisher ? `, ${f.publisher}` : ''}${span(f.start, f.end)}`) }),
  },
  project: {
    fields: [
      { n: 'title', l: 'Project title', c: 12, req: 1 },
      { n: 'agency', l: 'Funding agency', c: 6 }, { n: 'role', l: 'Role', t: 'combo', o: () => LISTS.projectRoles, c: 6 },
      { n: 'amount', l: 'Amount', c: 4 }, { n: 'start', l: 'Start', t: 'date', c: 4 }, { n: 'end', l: 'End', t: 'date', c: 4 },
      { n: 'status', l: 'Status', t: 'combo', o: () => ['Ongoing', 'Completed'], c: 6 },
    ],
    dates: ['start', 'end'],
    year: f => yearOf(f.start, f.end),
    gen: f => ({ body: j([dot(f.title), f.agency && dot(`Agency: ${f.agency}`), f.role && dot(`Role: ${f.role}`), f.amount && dot(`Amount: ${f.amount}`),
      (f.start || f.end) && dot(`Duration:${rangeParen(f.start, f.end).replace(/[()]/g, '')}`), f.status && dot(`Status: ${f.status}`)], ' ') }),
  },
  product: {
    fields: [
      { n: 'name', l: 'Product name', c: 8, req: 1 }, { n: 'ptype', l: 'Type', t: 'combo', o: () => LISTS.productTypes, c: 4 },
      { n: 'description', l: 'Description', t: 'textarea', c: 12 },
    ],
    dates: ['', ''],
    year: () => null,
    gen: f => ({ body: dot(`${f.name || ''}${f.ptype ? ` (${f.ptype})` : ''}${f.description ? ' – ' + f.description : ''}`) }),
  },
  generic: {
    fields: [
      { n: 'category', l: 'Sub-group (optional)', t: 'combo', o: ctx => existingCategories(ctx.section), c: 6 },
      { n: 'heading', l: 'Bold heading (optional)', c: 6 },
      { n: 'details', l: 'Details', t: 'textarea', c: 12, req: 1 },
      { n: 'start', l: 'Start date', t: 'date', c: 6 }, { n: 'end', l: 'End date', t: 'date', c: 6 },
    ],
    dates: ['start', 'end'],
    year: f => yearOf(f.start, f.end),
    gen: f => ({ category: f.category || '', title: f.heading || '', body: f.details || '' }),
  },
  misc: {
    fields: [
      { n: 'heading', l: 'Heading', t: 'combo', o: () => [...new Set([...LISTS.miscHeads, ...existingValues('misc', 'heading')])], c: 12, req: 1 },
      { n: 'text', l: 'Text', t: 'textarea', c: 12, req: 1, rows: 6 },
    ],
    dates: ['', ''],
    year: () => null,
    gen: f => ({ category: f.heading || '', body: f.text || '' }),
  },
  file: {
    fields: [
      { n: 'title', l: 'Title', c: 8, req: 1, ph: 'e.g. PAN card, Salary slip March 2026' },
      { n: 'ftype', l: 'Type', t: 'combo', o: () => [...new Set([...LISTS.fileTypes, ...existingValues('files', 'ftype')])], c: 4 },
      { n: 'details', l: 'Details', t: 'textarea', c: 12 },
    ],
    dates: ['', ''],
    year: () => null,
    gen: f => ({ category: f.ftype || '', title: f.title || '', body: f.details || '' }),
  },
  reference: {
    fields: [
      { n: 'name', l: 'Name', c: 6, req: 1 }, { n: 'designation', l: 'Designation', c: 6 },
      { n: 'organization', l: 'Organization', c: 12 }, { n: 'address', l: 'Address', c: 12 },
      { n: 'phone', l: 'Phone', c: 4 }, { n: 'email', l: 'Email', c: 8 },
    ],
    dates: ['', ''],
    year: () => null,
    noYear: true,
    gen: f => ({ title: f.name || '', body: j([j([f.designation, f.organization]), f.address, f.phone && `Phone: ${f.phone}`, f.email && `Email: ${f.email}`], '\n') }),
  },
  contact: {
    fields: [
      { n: 'field', l: 'Field', t: 'combo', o: () => LISTS.contactFields, c: 6, req: 1 },
      { n: 'placement', l: 'Print in', t: 'select', o: () => [['header', 'CV header'], ['bio', 'Biographical Information'], ['both', 'Both'], ['hidden', 'Do not print']], c: 6 },
      { n: 'value', l: 'Value', t: 'textarea', c: 12, req: 1, rows: 2 },
    ],
    dates: ['', ''], year: () => null, noYear: true, noText: true, noDocs: true,
    gen: f => ({ title: f.field || '', body: f.value || '' }),
  },
  link: {
    fields: [
      { n: 'platform', l: 'Platform', t: 'combo', o: () => LISTS.linkPlatforms, c: 5, req: 1 },
      { n: 'url', l: 'Profile link', c: 7, req: 1, ph: 'https://…' },
    ],
    dates: ['', ''], year: () => null, noYear: true, noText: true, noDocs: true,
    gen: f => ({ title: f.platform || '', body: f.url || '' }),
  },
  metric: {
    fields: [
      { n: 'source', l: 'Source', t: 'combo', o: () => LISTS.metricSources, c: 6, req: 1 },
      { n: 'profile', l: 'Profile ID / ORCID / URL', c: 6, ph: 'ORCID for OpenAlex, author ID for Scopus' },
      { n: 'citations', l: 'Total citations', c: 3, ph: 'e.g. 1170' }, { n: 'h_index', l: 'h-index', c: 3 },
      { n: 'i10_index', l: 'i10-index', c: 3 }, { n: 'documents', l: 'Total documents', c: 3 },
      { n: 'other', l: 'Other (e.g. RG Score 10.25)', c: 6 }, { n: 'updated', l: 'Last updated', t: 'date', c: 6 },
    ],
    dates: ['', ''], year: () => null, noYear: true, noText: true, noDocs: true,
    gen: f => ({ title: f.source || '', body: metricLine(f) }),
  },
};
function pubForm(kind) {
  const venueLabel = { journal: 'Journal name', proceeding: 'Conference / proceedings title', chapter: 'Book title (series)', manuscript: 'Journal (submitted to)' }[kind];
  const fields = [
    { n: 'authors', l: 'Authors (as printed)', c: 12, ph: 'e.g. Gaikwad, S. V., Vibhute, A. D., & Kale, K. V.' },
    { n: 'title', l: 'Title', c: 12, req: 1 },
    { n: 'venue', l: venueLabel, c: 8 }, { n: 'publisher', l: 'Publisher', c: 4 },
    { n: 'volume', l: 'Volume', c: 3 }, { n: 'issue', l: 'Issue', c: 3 }, { n: 'pages', l: 'Pages / article no.', c: 3 }, { n: 'date', l: 'Publication date', t: 'date', c: 3 },
    { n: 'issn', l: 'ISSN', c: 4, ph: 'e.g. 2661-8907' }, { n: 'isbn', l: 'ISBN', c: 4, ph: 'books / proceedings' },
    { n: 'impact_factor', l: 'Impact factor', c: 4, ph: 'e.g. 8.9 (JCR 2024)' },
    { n: 'indexing', l: 'Indexing', t: 'combo', o: () => LISTS.indexing, c: 6 }, { n: 'quartile', l: 'Journal rank (quartile)', t: 'combo', o: () => LISTS.quartiles, c: 6 },
  ];
  if (kind === 'manuscript') fields.push({ n: 'status', l: 'Status', t: 'combo', o: () => LISTS.msStatus, c: 6 });
  return { fields, dates: ['date', ''], pub: true, pubType: PUB_TYPE_TAG[kind], year: f => yearOf(f.date), gen: (f, ctx) => ({ body: pubText(f, kind, ctx.year) }) };
}
/** tags that follow from a publication's fields: type, indexing, rank */
function pubAutoTags(formKey, f) {
  const t = [];
  if (PUB_TYPE_TAG[formKey]) t.push(PUB_TYPE_TAG[formKey]);
  const ix = String(f.indexing || '');
  if (/scopus/i.test(ix)) t.push('Scopus');
  if (/web of science|\bwos\b/i.test(ix)) t.push('WoS');
  if (/\bSCIE?\b/.test(ix)) t.push('SCI');
  if (/\bESCI\b/.test(ix)) t.push('ESCI');
  if (/ugc/i.test(ix)) t.push('UGC Care');
  if (/^Q[1-4]$/.test(f.quartile || '')) t.push(f.quartile);
  if (formKey === 'patent' && f.status) t.push(f.status);
  return t;
}
function existingCategories(section) {
  return section ? [...new Set(Store.entries(section.id).map(e => e.category).filter(Boolean))] : [];
}
function metricLine(f) {
  const ix = j([f.h_index !== '' && f.h_index != null && `h-index ${f.h_index}`, f.i10_index !== '' && f.i10_index != null && `i10-index ${f.i10_index}`, f.documents && `${f.documents} documents`]);
  return j([`${f.source || ''}${f.citations ? ` ${f.citations} citations` : ''}${ix ? ` [${ix}]` : ''}`, f.other]);
}
function formOf(section) { return FORMS[section.form] || FORMS.generic; }

/* ---------- rendering a form ---------- */
function customOptions(key) {
  try { return (JSON.parse(Store.setting('combo_options') || '{}')[key]) || []; } catch { return []; }
}
function addCustomOption(key, value) {
  let all = {};
  try { all = JSON.parse(Store.setting('combo_options') || '{}') || {}; } catch { all = {}; }
  all[key] = [...new Set([...(all[key] || []), value])];
  Store.setSetting('combo_options', JSON.stringify(all));
}
function renderFields(form, values, ctx) {
  return '<div class="row g-2">' + form.fields.map(fd => {
    const v = values[fd.n] ?? '';
    const id = 'f_' + fd.n;
    const label = `<label class="form-label small mb-1" for="${id}">${esc(fd.l)}${fd.req ? ' <span class="text-danger">*</span>' : ''}</label>`;
    let input;
    if (fd.t === 'textarea') input = `<textarea class="form-control form-control-sm" id="${id}" name="${id}" rows="${fd.rows || 3}" ${fd.req ? 'required' : ''} placeholder="${esc(fd.ph || '')}">${esc(v)}</textarea>`;
    else if (fd.t === 'select') input = `<select class="form-select form-select-sm" id="${id}" name="${id}">${fd.o(ctx).map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    else if (fd.t === 'combo') input = comboHtml(id, v, [...fd.o(ctx), ...customOptions(`${ctx.formKey}.${fd.n}`)], fd.req, `${ctx.formKey}.${fd.n}`);
    else input = `<input class="form-control form-control-sm" id="${id}" name="${id}" type="${fd.t === 'date' ? 'date' : fd.t === 'number' ? 'number' : 'text'}" value="${esc(v)}" ${fd.req ? 'required' : ''} placeholder="${esc(fd.ph || '')}" ${fd.t === 'number' ? 'step="any"' : ''}>`;
    return `<div class="col-md-${fd.c || 12}">${label}${input}</div>`;
  }).join('') + '</div>';
}
function comboHtml(id, value, options, req, key = '') {
  const opts = [...new Set(options.filter(Boolean))];
  if (value && !opts.includes(value)) opts.unshift(value);
  return `<div class="combo"><select class="form-select form-select-sm" data-combo-for="${id}" ${req ? 'required data-req="1"' : ''}>
    <option value="">— choose —</option>${opts.map(o => `<option value="${esc(o)}" ${o === value ? 'selected' : ''}>${esc(o)}</option>`).join('')}
    <option value="__new">+ Add new…</option></select>
    <div class="input-group input-group-sm mt-1 d-none" data-combo-new="${id}">
      <input class="form-control" id="${id}" name="${id}" value="${esc(value)}" placeholder="Type a new value, then Enter" data-combo-key="${esc(key)}">
      <button type="button" class="btn btn-success" data-action="combo-save" data-for="${id}" title="Save this value">${icon('check')} Save</button>
      <button type="button" class="btn btn-outline-secondary" data-action="combo-cancel" data-for="${id}" title="Cancel">✕</button></div></div>`;
}
/** reads field values from a form element */
function readFields(form, formEl) {
  const fd = new FormData(formEl), f = {};
  form.fields.forEach(x => { f[x.n] = String(fd.get('f_' + x.n) ?? '').trim(); });
  return f;
}
