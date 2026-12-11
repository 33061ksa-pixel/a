{
'use strict';
/* ================= أدوات ================= */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const DAYN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const PAL = ['#2f7de1', '#1f9d74', '#e07b24', '#c2416b', '#7b56d6', '#0e97ad', '#b08a10', '#d1503a', '#5b7d2e', '#8c5a3c', '#3d5bd9', '#a23fa8', '#d64f8f', '#3f8f8f'];
const LK = 'nasaq-school-v1';
const ORD = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
const TABS = [['tt', 'الجداول'], ['gen', 'التوليد'], ['assign', 'الإسناد'], ['teachers', 'المعلمون'], ['classes', 'الفصول'], ['subjects', 'المواد والقاعات'], ['waiting', 'الانتظار'], ['duty', 'المناوبة'], ['reports', 'التقارير'], ['setup', 'الإعدادات']];
const pad = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ================= الحالة ================= */
function blank() {
  return {
    v: 2, at: 0, sample: false,
    school: { name: '', term: '', principal: '', deputy: '' },
    days: DAYN.slice(0, 5), dp: [7, 7, 7, 7, 7],
    times: { start: '06:45', len: 45, breaks: [{ after: 3, min: 25, label: 'الفسحة' }, { after: 5, min: 20, label: 'الصلاة' }] },
    teachers: [], classes: [], subjects: [], rooms: [], lessons: [],
    tt: {}, locks: {}, versions: [], subs: { maxDay: 2, log: [], base: {} }, weights: Object.assign({}, TT.DEFW), rules: Object.assign({}, TT.DEFR)
  };
}
function sample() {
  const S0 = blank(); S0.sample = true;
  S0.school = { name: 'مدرسة نموذجية متوسطة لتحفيظ القرآن', term: 'الفصل الدراسي الثاني', principal: '', deputy: '' };
  S0.dp = [8, 7, 7, 7, 7];
  S0.rooms = [{ id: 'lab', name: 'معمل العلوم' }, { id: 'pc', name: 'معمل الحاسب' }, { id: 'gym', name: 'الصالة الرياضية' }];
  S0.classes = ['1/1', '1/2', '2/1', '2/2', '3/1', '3/2'].map((n, i) => ({ id: 'c' + i, name: n, grade: n[0], un: [] }));
  const T = [['t1', 'عبدالله الغامدي'], ['t2', 'فهد الزهراني'], ['t3', 'ماجد القحطاني'], ['t4', 'سلطان العمري'], ['t5', 'ناصر الحربي'], ['t6', 'تركي المالكي'], ['t7', 'بندر الشمري'], ['t8', 'يوسف الدوسري'], ['t9', 'عمر السبيعي'], ['t10', 'حسن العسيري'], ['t11', 'راكان المطيري'], ['t12', 'وليد الجهني'], ['t13', 'سامي البقمي']];
  S0.teachers = T.map(t => ({ id: t[0], name: t[1], spec: '', maxWeek: 24, maxDay: 6, maxConsec: 4, offDay: '', un: [] }));
  const P = 8; for (let d = 0; d < 2; d++) for (let p = 0; p < P; p++) S0.teachers[12].un.push(d * P + p);
  S0.teachers[9].offDay = '4'; S0.teachers[2].offDay = '3';
  const prev = S; S = S0;
  try {
    UI.pm = { id: 'p7', term: 0, rows: [{ sel: '1' }, { sel: '2' }, { sel: '3' }], rm: true, act: true, auto: false };
    applyOfficialPlan(true);
    const by = n => S.subjects.find(x => normN(x.name) === normN(n));
    const who = [['القرآن الكريم والدراسات الإسلامية', ['t1', 't2']], ['التجويد', ['t3']], ['المهارات الحياتية والأسرية', ['t3']], ['اللغة العربية', ['t4', 't5']], ['الرياضيات', ['t6', 't7']], ['العلوم', ['t8'], 'lab'], ['اللغة الإنجليزية', ['t9']], ['الدراسات الاجتماعية', ['t10']], ['التفكير الناقد', ['t10']], ['المهارات الرقمية', ['t11'], 'pc'], ['التربية البدنية والدفاع عن النفس', ['t12'], 'gym'], ['التربية الفنية', ['t13']]];
    who.forEach(([n, ts, room]) => {
      const sj = by(n); if (!sj) return;
      ts.forEach(t => { const tt = byId(S.teachers, t); if (!tt.spec) tt.spec = sj.id; });
      S.lessons.filter(l => l.subject === sj.id).forEach(l => { const ci = S.classes.findIndex(c => c.id === l.classes[0]); l.teacher = ts[ts.length > 1 && ci >= 3 ? 1 : 0]; if (room) l.room = room; });
    });
  } finally { S = prev; }
  return S0;
}
let S = null, ver = 0, MC = null, MCver = -1;
const undoStack = [];
const UI = { tab: 'tt', ttMode: 'c', ent: {}, sel: null, mm: 't', open: new Set(), lesF: '', subDate: todayStr(), subDay: null, absent: new Set(), plan: null, genOpt: { ms: 15000, mode: 'new' }, result: null, running: false, prog: null };
const P = () => Math.max(1, ...S.dp);
const D = () => S.days.length;
const byId = (arr, id) => arr.find(x => x.id === id);
const tById = id => byId(S.teachers, id), cById = id => byId(S.classes, id), sById = id => byId(S.subjects, id), rById = id => byId(S.rooms, id);
const lastWord = n => { const w = String(n || '').trim().split(/\s+/); return w[w.length - 1] || ''; };
const shortT = id => {
  const t = tById(id); if (!t) return 'شاغر';
  const w = t.name.trim().split(/\s+/), last = w[w.length - 1];
  if (w.length < 2) return w[0];
  return S.teachers.some(x => x.id !== id && lastWord(x.name) === last) ? w[0] + ' ' + last : last;
};
const cNames = ids => ids.map(i => cById(i)?.name || '؟').join('، ');
const subjColor = id => sById(id)?.color || '#888';
const lessonOf = M => ci => byId(S.lessons, M.cards[ci].lesson);

function input() {
  return {
    dayPeriods: S.dp, P: P(),
    teachers: S.teachers.map(t => ({ id: t.id, maxDay: +t.maxDay || 0, maxConsec: +t.maxConsec || 0, offDay: t.offDay === '' ? -1 : +t.offDay, un: t.un, maxLast: t.maxLast == null || t.maxLast === '' ? -1 : +t.maxLast, tmode: t.tmode || '', lastGap: t.lastGap == null ? '' : t.lastGap })),
    classes: S.classes.map(c => ({ id: c.id, un: c.un })),
    rooms: S.rooms.map(r => ({ id: r.id, un: [] })),
    subjects: S.subjects.map(s => ({ id: s.id, early: !!s.early, un: s.un || [] })),
    lessons: S.lessons.map(l => ({ id: l.id, subject: l.subject, teachers: l.teacher ? [l.teacher] : [], classes: l.classes, room: l.room, per: +l.per, double: !!l.double })),
    weights: S.weights, rules: S.rules, tt: S.tt, locks: S.locks
  };
}
function model() {
  if (MCver !== ver) {
    MC = TT.build(input());
    MC.bad = TT.apply(MC, S.tt, S.locks);
    S.tt = TT.toTT(MC);
    // حصص موضوعة بتجاوز قواعد ملزمة (يدويًا، أو بعد تغيير القيود)
    MC.viol = new Uint8Array(MC.cards.length);
    for (let ci = 0; ci < MC.cards.length; ci++) if (MC.pos[ci] >= 0 && !TT.can(MC, ci, MC.pos[ci])) MC.viol[ci] = 1;
    for (const k in S.locks) if (S.tt[k] == null) delete S.locks[k];
    MCver = ver;
  }
  return MC;
}
function commit(fn, keepSel) {
  const before = JSON.stringify(S);
  fn();
  undoStack.push(before); if (undoStack.length > 40) undoStack.shift();
  ver++; if (!keepSel) UI.sel = null;
  scheduleSave(); render();
}

/* ================= الحفظ ================= */
let saveT = null, saving = false, docRef = null, DL = null, storageOK = true;
function setSave(t) { $('#saveState').textContent = t; }
function scheduleSave() { setSave('جارٍ الحفظ…'); clearTimeout(saveT); saveT = setTimeout(flush, 1200); }
async function flush() {
  if (saving) { saveT = setTimeout(flush, 800); return; }
  S.at = Date.now();
  let json = JSON.stringify(S);
  // حد المستند في الحساب 256KB: تُدمج أقدم كشوف الانتظار في عدّاد العدالة دون فقد الأعداد
  while (json.length > 200000 && S.subs.log.length > 10) {
    S.subs.log.splice(0, Math.ceil(S.subs.log.length / 10)).forEach(e => e.rows.forEach(r => { if (r.sub) S.subs.base[r.sub] = (S.subs.base[r.sub] || 0) + 1; }));
    json = JSON.stringify(S);
  }
  if (json.length > 250000) { S.versions = S.versions.slice(0, 3); json = JSON.stringify(S); }
  try { localStorage.setItem(LK, json); } catch (e) { storageOK = false; }
  if (docRef) {
    saving = true;
    try { await docRef.set({ json, at: S.at }); setSave('محفوظ في حسابك'); }
    catch (e) { setSave(storageOK ? 'محفوظ على هذا الجهاز' : 'تعذّر الحفظ'); }
    saving = false;
  } else setSave(storageOK ? 'محفوظ على هذا الجهاز' : 'غير محفوظ — خذ نسخة احتياطية');
}
function migrate(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.teachers)) return null;
  const b = blank();
  const m = Object.assign(b, o);
  m.subs = Object.assign({ maxDay: 2, log: [], base: {} }, o.subs || {});
  m.weights = Object.assign({}, TT.DEFW, o.weights || {});
  if (!(o.v >= 2)) { if (+m.weights.off === 3) m.weights.off = TT.DEFW.off; m.v = 2; }
  m.times = Object.assign(blank().times, o.times || {});
  m.rules = Object.assign({}, TT.DEFR, o.rules || {});
  if (m.imported === 'madrasati-1448-t1') { const SN = { isl: 'الدراسات الاسلامية', taj: 'تجويد', ara: 'اللغة العربية', mat: 'رياضيات', sci: 'علوم', eng: 'إنجليزي', soc: 'اجتماعيات', dig: 'المهارات الرقمية', art: 'فنية', pe: 'التربية البدنية', life: 'مهارات حياتية', crit: 'التفكير الناقد' }; (m.subjects || []).forEach(x => { if (x.sysName == null && SN[x.id]) x.sysName = SN[x.id]; }); }
  return m;
}

/* ================= الأوقات ================= */
/* ملف التوقيت النشط: العادي أو رمضان */
function TM() {
  if (S.timeMode !== 'ram') return S.times;
  if (!S.timesRam) S.timesRam = { start: '09:00', len: 35, breaks: [{ after: 3, min: 15, label: 'الفسحة' }] };
  return S.timesRam;
}
function ptimes() {
  const [h, m] = String(TM().start || '07:00').split(':').map(Number);
  let t = (h || 0) * 60 + (m || 0); const out = [];
  const f = x => { const hh = Math.floor(x / 60) % 24, mm = x % 60; return ((hh + 11) % 12 + 1) + ':' + pad(mm); };
  for (let p = 0; p < P(); p++) {
    const s = t; t += +TM().len || 45; out.push(f(s) + '–' + f(t));
    (TM().breaks || []).filter(b => +b.after === p + 1).forEach(b => t += +b.min || 0);
  }
  return out;
}
const breakAfter = p => (TM().breaks || []).some(b => +b.after === p);

/* ================= الهيكل ================= */
function renderTabs() {
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-act="tab" data-k="${k}" aria-current="${UI.tab === k}">${n}</button>`).join('');
  const cur = $('#tabs [aria-current=true]'); if (cur) { try { cur.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { } }
}
function render() {
  $('#schoolName').textContent = (S.school.name || 'منظومة الجداول المدرسية') + (S.school.term ? ' — ' + S.school.term : '');
  $('#undoBtn').disabled = !undoStack.length;
  renderTabs();
  const v = { tt: vTT, gen: vGen, assign: vAssign, teachers: vTeachers, classes: vClasses, subjects: vSubjects, waiting: vWait, duty: vDuty, reports: vReports, setup: vSetup }[UI.tab] || vTT;
  $('#view').innerHTML = v();
  if (UI.tab === 'gen' && UI.running) paintProg();
}
const sampleNote = () => S.sample ? `<div class="panel" style="border-color:var(--pri);display:flex;gap:12px;flex-wrap:wrap;align-items:center"><p style="margin:0;flex:1 1 260px"><span class="sample">بيانات تجريبية لمدرسة افتراضية.</span> بيانات مدرسة الشيخ عبدالعزيز بن باز المتوسطة لتحفيظ القرآن جاهزة: 32 معلمًا، 12 فصلًا، والجدول الحالي للفصل الأول.</p><button class="btn pri" data-act="impSchool">استيراد بيانات مدرستي</button></div>` : '';

/* ================= الجداول ================= */
function entities(mode) {
  return mode === 'c' ? S.classes.map(c => [c.id, c.name]) : mode === 't' ? S.teachers.map(t => [t.id, t.name]) : S.rooms.map(r => [r.id, r.name]);
}
function curEnt() {
  const list = entities(UI.ttMode);
  if (!list.length) return null;
  if (!list.some(x => x[0] === UI.ent[UI.ttMode])) UI.ent[UI.ttMode] = list[0][0];
  return UI.ent[UI.ttMode];
}
function curRes(M) { const id = curEnt(); if (id == null) return -1; const r = M.resIdx.get(UI.ttMode + ':' + id); return r == null ? -1 : r; }
function moveStatus(M, si, s, r) {
  if (M.locked[si]) return { st: 'no', why: 'locked' };
  const ch = TT.check(M, si, s);
  if (ch.ok) return { st: 'ok' };
  const v = r >= 0 ? M.res[r].occ[s] : 0, cj = v ? v - 1 : -1, s0 = M.pos[si];
  const swapable = cj >= 0 && cj !== si && s0 >= 0 && M.pos[cj] === s && !M.locked[cj] && M.cards[cj].len === M.cards[si].len && M.cards[cj].li !== M.cards[si].li;
  if (swapable) {
    TT.unplace(M, si); TT.unplace(M, cj);
    let ok = false, loose = false; const hard = [];
    const c1 = TT.check(M, si, s), l1 = TT.checkLoose(M, si, s);
    if (l1.ok) {
      TT.place(M, si, s);
      const c2 = TT.check(M, cj, s0), l2 = TT.checkLoose(M, cj, s0);
      ok = c1.ok && c2.ok; loose = l2.ok;
      if (!c1.ok) hard.push(whyText(M, { ch: c1 })); if (!c2.ok && l2.ok) hard.push(cardLabel(M, cj) + ': ' + whyText(M, { ch: c2 }));
      TT.unplace(M, si);
    }
    TT.place(M, si, s0); TT.place(M, cj, s);
    if (ok) return { st: 'swap', cj };
    if (loose) return { st: 'fswap', cj, hard };
  }
  if (TT.checkLoose(M, si, s).ok) return { st: 'fmove', hard: [whyText(M, { ch })] };
  return { st: 'no', ch };
}
/* ما الذي يخالفه التعديل من قواعد الجدول المفضّلة؟ (مقارنة قبل/بعد) */
function softDiff(M, doMove) {
  const b = TT.stats(M), undo = doMove(), a = TT.stats(M); undo();
  const out = [], R = S.rules;
  S.teachers.forEach(t => {
    const x = b.per['t:' + t.id], y = a.per['t:' + t.id]; if (!x || !y) return;
    const nm = t.name, ml = t.maxLast === '' || t.maxLast == null ? -1 : +t.maxLast, tm = t.tmode || R.tmode || 'adj';
    if (ml >= 0 && y.last > ml && y.last > x.last) out.push(`${nm}: يتجاوز حد الحصص الأخيرة (${y.last} من ${ml})`);
    if ((y.lastGapHits || 0) > (x.lastGapHits || 0)) out.push(`${nm}: حصة قبل الحصة الأخيرة مباشرة (قاعدة الفاصل)`);
    if (tm === 'apart' && (y.adjPairs || 0) > (x.adjPairs || 0)) out.push(`${nm}: حصص متجاورة وقاعدته «غير متتالية»`);
    if (tm === 'adj' && y.gaps > x.gaps) out.push(`${nm}: فراغ جديد بين حصصه وقاعدته «متتالية»`);
    if (t.offDay !== '' && t.offDay != null && (y.offEnd > x.offEnd || y.offCnt > x.offCnt)) out.push(`${nm}: يتأخر خروجه المبكر يوم ${S.days[+t.offDay] || ''}`);
    if ((y.below || 0) > (x.below || 0)) out.push(`${nm}: أقل من الحد الأدنى اليومي لحصصه`);
    if (y.consec > x.consec) out.push(`${nm}: يتجاوز أقصى حصص متتالية`);
  });
  if (a.cgaps > b.cgaps) out.push('فراغ في جدول فصل');
  if (!R.noRepeat && a.repeats > b.repeats) out.push('تتكرر مادة للفصل في اليوم نفسه');
  if (a.repeatViol > b.repeatViol) out.push('ترتيب الحصص المكررة في اليوم يخالف القاعدة');
  if (a.spreadViol > b.spreadViol) out.push('المادة في يومين متتاليين (قاعدة توزيع الأيام)');
  if (a.varyViol > b.varyViol) out.push('المادة في رقم الحصة نفسه (قاعدة تنويع التوقيت)');
  if (a.late > b.late) out.push('مادة أساسية في آخر حصتين');
  if (a.lastOver > b.lastOver && !out.some(m => m.includes('حد الحصص الأخيرة'))) out.push('تجاوز حدود الحصص الأخيرة');
  return out;
}
function whyText(M, info) {
  if (!info) return 'غير ممكن';
  if (info.why === 'locked') return 'الحصة مثبّتة — ألغِ التثبيت أولاً';
  const ch = info.ch || info; const R = ch.r != null ? M.res[ch.r] : null;
  const nm = R ? (R.kind === 't' ? 'المعلم ' + (tById(R.id)?.name || '') : R.kind === 'c' ? 'الفصل ' + (cById(R.id)?.name || '') : (rById(R.id)?.name || 'القاعة')) : '';
  switch (ch.why) {
    case 'busy': return nm + ' مشغول بحصة ' + cardLabel(M, ch.other);
    case 'unavail': return nm + ' غير متاح في هذا الوقت';
    case 'maxday': return 'يتجاوز الحد اليومي لـ' + nm;
    case 'repeat': return ch.cap > 1 ? `بلغت المادة حدها اليومي (${ch.cap} حصص) لهذا الفصل` : 'المادة موجودة في هذا اليوم لنفس الفصل';
    case 'subj': return 'هذه المادة ممنوعة في هذا الوقت (أوقات المادة)';
    case 'out': return 'لا تتسع الحصة في هذا اليوم';
  }
  return 'غير ممكن';
}
function cardLabel(M, ci) { const L = lessonOf(M)(ci); if (!L) return ''; return (sById(L.subject)?.short || '') + ' (' + cNames(L.classes) + ')'; }
function cellText(M, ci) {
  const L = lessonOf(M)(ci); if (!L) return ['', ''];
  const s = sById(L.subject)?.short || '؟';
  if (UI.ttMode === 'c') return [s, !L.teacher && L.classes.length > 1 ? 'مشتركة' : shortT(L.teacher)];
  if (UI.ttMode === 't') return [cNames(L.classes), s];
  return [s, cNames(L.classes)];
}
const LOCK = '<svg class="lk" viewBox="0 0 12 12" aria-label="مثبّتة"><rect x="2" y="5" width="8" height="6" rx="1.5" fill="currentColor"/><path d="M4 5V3.6a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

function vTT() {
  const M = model(), mode = UI.ttMode, list = entities(mode), id = curEnt();
  const head = `<div class="row" style="justify-content:space-between">
    <div class="seg" role="group">${[['c', 'الفصول'], ['t', 'المعلمون'], ['r', 'القاعات'], ['m', 'الجدول العام']].map(([k, n]) => `<button data-act="ttmode" data-k="${k}" aria-pressed="${mode === k}">${n}</button>`).join('')}</div>
    ${mode !== 'm' && list.length ? `<div class="row" style="flex:1 1 240px;justify-content:flex-end;flex-wrap:nowrap"><button class="btn sm" data-act="entnav" data-d="-1" aria-label="السابق">→</button><select data-ch="ent" style="max-width:260px">${list.map(([i, n]) => `<option value="${esc(i)}" ${i === id ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><button class="btn sm" data-act="entnav" data-d="1" aria-label="التالي">←</button></div>` : ''}
  </div>`;
  if (!S.lessons.length) return head + `<div class="panel empty" style="margin-top:12px">${sampleNote()}لا توجد حصص مسندة بعد. ابدأ بإضافة المواد والفصول والمعلمين ثم الإسناد، ثم اضغط <b>التوليد</b>.<br><br><button class="btn pri" data-act="tab" data-k="assign">انتقل إلى الإسناد</button></div>`;
  if (mode === 'm') {
    const si = UI.sel ? M.byKey.get(UI.sel) : null, rr = si != null ? M.cards[si].rs.find(x => M.res[x].kind === UI.mm) : null;
    return head + selBar(M, rr != null ? markSlots(M, rr) : {}) + vMaster(M) + trayAll(M) + `<p class="hint" style="margin-top:14px">اضغط حصة لتحديدها، ثم اضغط خانة <b style="color:var(--ok)">خضراء</b> في صفها لنقلها أو <b style="color:var(--warn)">برتقالية</b> للتبديل المباشر أو <b style="color:#7b56d6">بنفسجية</b> لتبديل متسلسل أو <b style="color:var(--acc)">حمراء منقّطة</b> لنقلها بتجاوز القواعد، بعد عرض الخطة وموافقتك. المخطط بخطوط مائلة غير متاح، والمعلّمة بخط أحمر موضوعة بتجاوز قاعدة.</p>`;
  }
  if (id == null) return head + '<div class="panel empty" style="margin-top:12px">لا توجد عناصر في هذا القسم.</div>';
  const r = curRes(M); const st = M.stats || (M.stats = TT.stats(M));
  const placed = st.placed, total = st.total;
  let sum = '';
  if (r >= 0) {
    const R = M.res[r]; let load = 0; for (let s = 0; s < M.N; s++) if (R.occ[s]) load++;
    const info = st.per[mode + ':' + id] || { gaps: 0 };
    const extra = mode === 't' ? ` · النصاب ${load}/${tById(id)?.maxWeek || '—'} · فراغات ${info.gaps}` : mode === 'c' ? ` · ${load} حصة · فراغات ${info.gaps}` : ` · ${load} حصة`;
    sum = `<p class="hint" style="margin:10px 0 0">${placed === total ? '<span class="pill ok">كل الحصص موزّعة</span>' : `<span class="pill bad">${total - placed} حصة غير موزّعة</span>`}${extra}</p>`;
  }
  const marks = markSlots(M, r);
  return head + sampleNote() + sum + selBar(M, marks) + grid(M, r, marks) + tray(M, r) + `<p class="hint" style="margin-top:14px">اضغط حصة لتحديدها، ثم اضغط خانة <b style="color:var(--ok)">خضراء</b> لنقلها أو <b style="color:var(--warn)">برتقالية</b> للتبديل المباشر أو <b style="color:#7b56d6">بنفسجية</b> لتبديل متسلسل يشمل أكثر من معلم أو <b style="color:var(--acc)">حمراء منقّطة</b> لنقلها بتجاوز القواعد. يعرض البرنامج الخطة قبل التنفيذ ويأخذ موافقتك. المخطط بخطوط مائلة غير متاح، والمعلّمة بـ «!» موضوعة بتجاوز قاعدة.</p>`;
}
const MCLS = { ok: ' okm', swap: ' swp', chain: ' chn', fmove: ' frc', fswap: ' frc' };
function markSlots(M, r) {
  const mark = {}, si = UI.sel ? M.byKey.get(UI.sel) : null;
  if (si == null || r < 0) return mark;
  let budget = 60000;
  for (let s = 0; s < M.N; s++) {
    const p = s % M.P, d = (s / M.P) | 0; if (p >= M.dp[d] || s === M.pos[si]) continue;
    const ms = moveStatus(M, si, s, r);
    if (ms.st === 'ok' || ms.st === 'swap') { mark[s] = ms.st; continue; }
    if (budget > 0 && !M.locked[si] && M.pos[si] >= 0) { const res = chainSearch(M, si, s, { maxMoves: 3, budget: Math.min(4000, budget), any: true }); budget -= res.nodes; if (res.plan) { mark[s] = 'chain'; continue; } }
    if (ms.st !== 'no') mark[s] = ms.st;
  }
  return mark;
}
/* البحث عن سلسلة تبديلات قصيرة تضع الحصة si في الخانة s دون مخالفة أي قاعدة ملزمة.
   كل حصة تتحرك مرة واحدة فقط؛ تُفضَّل الخانات التي أُخليت (تبديل)، ثم الأقل حركة، ثم الأفضل جودة. */
function chainSearch(M, si, s, opt) {
  const maxMoves = opt.maxMoves || 4, budget = opt.budget || 40000, orig = M.pos.slice(), s0 = orig[si];
  let nodes = 0, best = null;
  const occupants = (ci, t) => {
    const c = M.cards[ci], d = (t / M.P) | 0, p = t % M.P; if (p + c.len > M.dp[d]) return null;
    const set = new Set();
    for (const r of c.rs) for (let i = 0; i < c.len; i++) { const v = M.res[r].occ[t + i]; if (v && v - 1 !== ci) { if (M.locked[v - 1]) return null; set.add(v - 1); } }
    return set;
  };
  const restore = () => { for (let i = 0; i < M.cards.length; i++) if (M.pos[i] !== orig[i] && M.pos[i] >= 0) TT.unplace(M, i); for (let i = 0; i < M.cards.length; i++) if (orig[i] >= 0 && M.pos[i] < 0) TT.place(M, i, orig[i]); };
  const moves = [[si, s0, s]], moved = new Set([si]), vac = new Set([s0]);
  const base = opt.any ? 0 : TT.totalCost(M);
  const rec = pending => {
    if (++nodes > budget || (opt.any && best)) return;
    if (!pending.length) { const cost = opt.any ? 0 : TT.totalCost(M) - base; if (!best || moves.length < best.moves.length || (moves.length === best.moves.length && cost < best.cost)) best = { cost, moves: moves.map(x => x.slice()) }; return; }
    if (best && moves.length + pending.length > best.moves.length) return;
    const ci = pending[0], rest = pending.slice(1);
    const cands = M.starts[ci].slice().sort((a, b) => (vac.has(b) ? 1 : 0) - (vac.has(a) ? 1 : 0));
    for (const t of cands) {
      if (nodes > budget || (opt.any && best)) return;
      if (t === orig[ci]) continue;
      const occ = occupants(ci, t); if (!occ) continue;
      if ([...occ].some(x => moved.has(x)) || occ.size > 1) continue;
      if (moves.length + 1 + rest.length + occ.size > maxMoves) continue;
      occ.forEach(x => TT.unplace(M, x));
      if (TT.can(M, ci, t)) {
        TT.place(M, ci, t); moves.push([ci, orig[ci], t]); occ.forEach(x => moved.add(x)); vac.add(orig[ci]);
        rec(rest.concat([...occ]));
        moves.pop(); TT.unplace(M, ci); occ.forEach(x => moved.delete(x)); vac.delete(orig[ci]);
      }
      occ.forEach(x => TT.place(M, x, orig[x]));
    }
  };
  TT.unplace(M, si);
  const occ0 = occupants(si, s);
  if (occ0) {
    occ0.forEach(x => TT.unplace(M, x));
    if (TT.can(M, si, s)) { TT.place(M, si, s); occ0.forEach(x => moved.add(x)); rec([...occ0]); }
  }
  restore();
  return { plan: best ? best.moves : null, nodes };
}
/* عرض الخطة وأخذ الموافقة، ثم التنفيذ وتقرير ما تغيّر */
const slotLabel = (M, t) => t < 0 ? 'غير موزّعة' : `${S.days[(t / M.P) | 0] || ''} الحصة ${ORD[t % M.P] || t % M.P + 1}`;
function planLines(M, moves) {
  return moves.map(([ci, from, to]) => { const L = lessonOf(M)(ci); return `${tById(L.teacher)?.name || (L.classes.length > 1 ? 'حصة مشتركة' : 'شاغر')}: ${sById(L.subject)?.name || ''} (${cNames(L.classes)}) — من ${slotLabel(M, from)} إلى ${slotLabel(M, to)}`; });
}
function proposePlan(M, moves, kind, hard) {
  const sim = () => { moves.forEach(([ci]) => TT.unplace(M, ci)); moves.forEach(([ci, , to]) => TT.place(M, ci, to)); return () => { moves.forEach(([ci]) => TT.unplace(M, ci)); moves.forEach(([ci, from]) => { if (from >= 0) TT.place(M, ci, from); }); }; };
  const issues = (hard || []).concat(softDiff(M, sim));
  const teachers = [...new Set(moves.map(([ci]) => lessonOf(M)(ci).teacher).filter(Boolean))];
  const keys = moves.map(([ci, from, to]) => [M.cards[ci].key, from, to]);
  const go = () => {
    const before = Object.assign({}, S.tt);
    commit(() => { keys.forEach(([k, , to]) => { S.tt[k] = to; }); S.editLog = (S.editLog || []).concat([{ id: uid(), at: Date.now(), kind, lines: planLines(M, moves), teachers }]).slice(-200); });
    if (kind === 'move' && !issues.length) { toast('نُقلت الحصة'); return; }
    UI.lastEdit = { before, teachers, lines: planLines(model(), moves.map(([ci, from, to]) => [model().byKey.get(M.cards[ci].key), from, to])) };
    modal(`<h2>تقرير التعديل</h2><p class="hint">تم ${kind === 'chain' ? 'التبديل المتسلسل' : kind === 'swap' ? 'التبديل' : 'النقل'} — تأثر ${teachers.length} ${teachers.length > 2 ? 'معلمين' : teachers.length === 2 ? 'معلمان' : 'معلم'}:</p><ol style="line-height:1.8;padding-inline-start:20px">${UI.lastEdit.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="row"><button class="btn pri" data-act="editNotice">طباعة إشعارات للمعلمين المعنيين</button><button class="btn" data-act="mclose">تم</button></div>`);
  };
  if (kind === 'move' && !issues.length) { go(); return; }
  const title = kind === 'chain' ? `تبديل متسلسل: ${moves.length} حصص لـ ${teachers.length} معلمين` : kind === 'swap' ? 'تبديل بسيط ومباشر بين حصتين' : kind === 'force' ? 'نقل بتجاوز القواعد' : 'نقل مباشر';
  const intro = kind === 'chain' ? 'لا يمكن التبديل المباشر، والحل الأقصر يحتاج تحريك الحصص التالية بالترتيب:' : kind === 'swap' ? 'يمكن تبديل الحصتين مباشرة:' : 'سيتم:';
  onYes = go;
  modal(`<h2>${title}</h2><p class="hint">${intro}</p><ol style="line-height:1.8;padding-inline-start:20px;margin:6px 0 12px">${planLines(M, moves).map(x => `<li>${esc(x)}</li>`).join('')}</ol>${issues.length ? `<p style="margin:0 0 4px;font-weight:600;color:var(--acc)">يتجاوز قواعد الجدول:</p><ul style="margin:0 0 12px;padding-inline-start:20px;line-height:1.8">${[...new Set(issues)].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="pill ok" style="margin:0 0 12px">لا يخالف أي قاعدة</p>'}<div class="row"><button class="btn ${issues.length ? 'acc' : 'pri'}" data-act="myes">موافقة وتنفيذ</button><button class="btn" data-act="mclose">إلغاء</button></div>`);
}
function selBar(M, marks) {
  if (!UI.sel) return '';
  const si = M.byKey.get(UI.sel); if (si == null) { UI.sel = null; return ''; }
  const L = lessonOf(M)(si), s = M.pos[si];
  const where = s >= 0 ? `${S.days[(s / M.P) | 0]} — الحصة ${ORD[s % M.P] || (s % M.P + 1)}` : 'غير موزّعة';
  return `<div class="selbar"><p><b>${esc(sById(L.subject)?.name || '')}</b> · ${esc(cNames(L.classes))} · ${esc(tById(L.teacher)?.name || 'شاغر')}${M.cards[si].len > 1 ? ' · حصة مزدوجة' : ''}<br>${where}${M.locked[si] ? ' · مثبّتة' : !Object.keys(marks || {}).length ? ' · لا توجد خانة متاحة لنقلها في هذا الجدول — جرّب من جدول المعلم أو أعد التوليد' : ''}</p>
   ${s >= 0 ? `<button class="btn" data-act="lock">${M.locked[si] ? 'إلغاء التثبيت' : 'تثبيت'}</button><button class="btn" data-act="unplace">إزالة من الجدول</button>` : ''}<button class="btn" data-act="desel">إلغاء التحديد</button></div>`;
}
function grid(M, r, mark) {
  const Pn = M.P, Dn = M.D, times = ptimes(), vert = innerWidth < 700;
  mark = mark || {};
  let h = `<div class="tt" style="grid-template-columns:${vert ? `minmax(52px,auto) repeat(${Dn},minmax(0,1fr))` : `minmax(64px,auto) repeat(${Pn},minmax(0,1fr))`}">`;
  const at = (row, col, rs, cs) => `grid-row:${row}/span ${rs};grid-column:${col}/span ${cs}`;
  h += `<div style="${at(1, 1, 1, 1)}"></div>`;
  if (vert) {
    S.days.forEach((dn, d) => h += `<div class="dn" style="${at(1, d + 2, 1, 1)}">${esc(dn)}</div>`);
    for (let p = 0; p < Pn; p++) h += `<div class="h" style="${at(p + 2, 1, 1, 1)};align-self:center;${breakAfter(p) ? 'border-top:3px dotted var(--line)' : ''}"><b>${p + 1}</b><span dir="ltr">${times[p].split('–')[0]}</span></div>`;
  } else {
    for (let p = 0; p < Pn; p++) h += `<div class="h${breakAfter(p) ? ' brk' : ''}" style="${at(1, p + 2, 1, 1)}"><b>${ORD[p] || p + 1}</b><span dir="ltr">${times[p]}</span></div>`;
    S.days.forEach((dn, d) => h += `<div class="dn" style="${at(d + 2, 1, 1, 1)}">${esc(dn)}</div>`);
  }
  const R = r >= 0 ? M.res[r] : null;
  for (let d = 0; d < Dn; d++) for (let p = 0; p < Pn; p++) {
    const s = d * Pn + p, v = R ? R.occ[s] : 0, ci = v ? v - 1 : -1;
    if (ci >= 0 && M.pos[ci] !== s) continue; // تكملة حصة مزدوجة
    const len = ci >= 0 ? M.cards[ci].len : 1;
    const pos = vert ? at(p + 2, d + 2, len, 1) : at(d + 2, p + 2, 1, len);
    const mk = mark[s] ? MCLS[mark[s]] : '';
    if (ci >= 0) {
      const [a, b] = cellText(M, ci), L = lessonOf(M)(ci);
      h += `<button class="cell c${UI.sel === M.cards[ci].key ? ' sel' : ''}${M.viol && M.viol[ci] ? ' vio' : ''}${mk}" style="${pos};--c:${esc(subjColor(L.subject))}" data-act="cell" data-s="${s}">${M.locked[ci] ? LOCK : ''}<span class="s">${esc(a)}</span><span class="w">${esc(b)}</span></button>`;
    } else if (p >= M.dp[d] || (R && !R.avail[s])) {
      h += `<div class="cell na" style="${pos}" aria-label="غير متاح"></div>`;
    } else h += `<button class="cell${mk}" style="${pos}" data-act="cell" data-s="${s}" aria-label="خانة فارغة"></button>`;
  }
  return h + '</div>';
}
function tray(M, r) {
  if (r < 0) return '';
  const un = []; M.cards.forEach((c, ci) => { if (M.pos[ci] < 0 && c.rs.includes(r)) un.push(ci); });
  if (!un.length) return '';
  return `<div class="panel" style="margin-top:14px"><h3>حصص لم توزّع (${un.length})</h3><div class="tray">${un.map(ci => { const L = lessonOf(M)(ci), [a, b] = cellText(M, ci); return `<button class="cell c${UI.sel === M.cards[ci].key ? ' sel' : ''}" style="--c:${esc(subjColor(L.subject))}" data-act="pick" data-k="${esc(M.cards[ci].key)}"><span class="s">${esc(a)}${M.cards[ci].len > 1 ? ' ×2' : ''}</span><span class="w">${esc(b)}</span></button>`; }).join('')}</div><p class="hint">اضغط حصة ثم خانة خضراء لوضعها، أو أعد التوليد من قسم التوليد.</p></div>`;
}
function vMaster(M) {
  const kind = UI.mm, list = kind === 't' ? S.teachers : S.classes, Pn = M.P;
  const si = UI.sel ? M.byKey.get(UI.sel) : null;
  const rows = si != null ? M.cards[si].rs.filter(x => M.res[x].kind === kind) : [];
  const marks = {}; rows.forEach(r => { marks[r] = markSlots(M, r); });
  let h = `<div class="row" style="margin-top:12px"><div class="seg">${[['t', 'المعلمون'], ['c', 'الفصول']].map(([k, n]) => `<button data-act="mm" data-k="${k}" aria-pressed="${kind === k}">${n}</button>`).join('')}</div><span class="hint" style="margin:0">اضغط اسمًا لفتح جدوله.</span></div>`;
  h += `<div class="scroll panel" style="margin-top:12px;padding:8px"><table class="master"><thead><tr><th class="nm" rowspan="2">${kind === 't' ? 'المعلم' : 'الفصل'}</th>${S.days.map(d => `<th colspan="${Pn}" class="ds">${esc(d)}</th>`).join('')}<th rowspan="2">المجموع</th></tr><tr>${S.days.map(() => Array.from({ length: Pn }, (_, p) => `<th${p === 0 ? ' class="ds"' : ''}>${p + 1}</th>`).join('')).join('')}</tr></thead><tbody>`;
  list.forEach(e => {
    const r = M.resIdx.get(kind + ':' + e.id), R = r != null ? M.res[r] : null, mk = r != null ? marks[r] : null; let n = 0;
    h += `<tr${mk ? ' class="hot"' : ''}><th class="nm"><button class="btn ghost sm" data-act="openEnt" data-k="${kind}" data-id="${esc(e.id)}">${esc(e.name)}</button></th>`;
    for (let s = 0; s < M.N; s++) {
      const p = s % Pn, d = (s / Pn) | 0, v = R ? R.occ[s] : 0, ds = p === 0 ? ' ds' : '';
      if (p >= M.dp[d]) { h += `<td class="${ds}" style="opacity:.3"></td>`; continue; }
      const m = mk && mk[s] ? MCLS[mk[s]] : '', act = r != null ? ` data-act="mcell" data-r="${r}" data-s="${s}"` : '';
      if (!v) { h += `<td class="${ds}${m}${R && !R.avail[s] ? ' na' : ''}"${act}></td>`; continue; }
      n++; const L = lessonOf(M)(v - 1), on = si != null && v - 1 === si;
      h += `<td class="c${ds}${m}${on ? ' sel' : ''}${M.locked[v - 1] ? ' lk' : ''}${M.viol && M.viol[v - 1] ? ' vio' : ''}" style="--c:${esc(subjColor(L.subject))}" title="${esc(sById(L.subject)?.name || '')}"${act}>${esc(kind === 't' ? cNames(L.classes) : shortT(L.teacher))}</td>`;
    }
    h += `<td class="n">${n}</td></tr>`;
  });
  return h + '</tbody></table></div>';
}
function trayAll(M) {
  const un = []; M.cards.forEach((c, ci) => { if (M.pos[ci] < 0) un.push(ci); });
  if (!un.length) return '';
  return `<div class="panel" style="margin-top:14px"><h3>حصص لم توزّع (${un.length})</h3><div class="tray">${un.map(ci => { const L = lessonOf(M)(ci); return `<button class="cell c${UI.sel === M.cards[ci].key ? ' sel' : ''}" style="--c:${esc(subjColor(L.subject))}" data-act="pick" data-k="${esc(M.cards[ci].key)}"><span class="s">${esc(sById(L.subject)?.short || '')}${M.cards[ci].len > 1 ? ' ×2' : ''}</span><span class="w">${esc(cNames(L.classes))} — ${esc(shortT(L.teacher))}</span></button>`; }).join('')}</div><p class="hint">اضغط حصة ثم خانة خضراء في صف معلمها أو فصلها.</p></div>`;
}
function tapCell(s, rowR) {
  const M = model(), r = rowR != null ? rowR : curRes(M), v = r >= 0 ? M.res[r].occ[s] : 0, ci = v ? v - 1 : -1;
  if (!UI.sel) { if (ci >= 0) { UI.sel = M.cards[ci].key; render(); } return; }
  const si = M.byKey.get(UI.sel);
  if (si == null) { UI.sel = null; render(); return; }
  if (ci === si) { UI.sel = null; render(); return; }
  if (rowR != null && !M.cards[si].rs.includes(r)) { if (ci >= 0) { UI.sel = M.cards[ci].key; render(); } else toast('اختر خانة في صف المعلم أو الفصل المظلّل'); return; }
  const ms = moveStatus(M, si, s, r), s0 = M.pos[si];
  if (ms.st === 'ok') { proposePlan(M, [[si, s0, s]], 'move'); return; }
  if (ms.st === 'swap') { proposePlan(M, [[si, s0, s], [ms.cj, M.pos[ms.cj], s0]], 'swap'); return; }
  if (!M.locked[si] && s0 >= 0) { const res = chainSearch(M, si, s, { maxMoves: 4, budget: 60000 }); if (res.plan) { proposePlan(M, res.plan, res.plan.length === 2 ? 'swap' : 'chain'); return; } }
  if (ms.st === 'fswap') { proposePlan(M, [[si, s0, s], [ms.cj, M.pos[ms.cj], s0]], 'force', ms.hard); return; }
  if (ms.st === 'fmove') { proposePlan(M, [[si, s0, s]], 'force', ms.hard); return; }
  toast(whyText(M, ms));
  if (ci >= 0) { UI.sel = M.cards[ci].key; render(); }
}

/* ================= التوليد ================= */
function diagnose() {
  const M = model(), out = [], load = {};
  M.cards.forEach(c => c.rs.forEach(r => { load[r] = (load[r] || 0) + c.len; }));
  const availOf = r => { let n = 0; for (let s = 0; s < M.N; s++) if (M.res[r].avail[s]) n++; return n; };
  S.classes.forEach(c => {
    const r = M.resIdx.get('c:' + c.id); if (r == null) return;
    const l = load[r] || 0, a = availOf(r);
    if (l > a) out.push(['e', `الفصل ${c.name}: ${l} حصة أكثر من الخانات المتاحة (${a}).`]);
    const miss = S.subjects.filter(s => perFor(s, c) > 0 && !S.lessons.some(x => x.subject === s.id && x.classes.includes(c.id)));
    if (miss.length) out.push(['w', `الفصل ${c.name} بلا إسناد في: ${miss.map(s => s.short || s.name).join('، ')}.`]);
  });
  S.teachers.forEach(t => {
    const r = M.resIdx.get('t:' + t.id); if (r == null) return;
    const l = load[r] || 0, a = availOf(r);
    let days = 0; for (let d = 0; d < M.D; d++) { let any = 0; for (let p = 0; p < M.dp[d]; p++) if (M.res[r].avail[d * M.P + p]) any = 1; days += any; }
    if (l > a) out.push(['e', `${t.name}: ${l} حصة أكثر من أوقات توفره (${a}).`]);
    else if (l > (+t.maxDay || M.P) * days) out.push(['e', `${t.name}: ${l} حصة لا تتسع مع حد ${t.maxDay} حصص يوميًا في ${days} أيام.`]);
    if (+t.maxWeek && l > +t.maxWeek) out.push(['w', `${t.name}: النصاب ${l} يتجاوز الحد ${t.maxWeek}.`]);
    if (!l) out.push(['i', `${t.name}: لا توجد له حصص مسندة.`]);
  });
  const vac = S.lessons.filter(l => !l.teacher && !isActivity(sById(l.subject)?.name));
  if (vac.length) out.push(['w', `${vac.length} إسناد بلا معلم (شاغر) — ستوزّع حصصها على الفصول دون معلم.`]);
  if (S.rules.noRepeat) { const many = S.subjects.filter(s => S.lessons.some(l => l.subject === s.id && +l.per > D() && !l.double)); if (many.length) out.push(['i', `مع منع التكرار: ${many.map(s => s.short || s.name).join('، ')} حصصها أكثر من أيام الدراسة، فتُقسم بحد أقصى ${Math.ceil(Math.max(...S.lessons.filter(l => many.some(s => s.id === l.subject)).map(l => +l.per)) / D())} حصص يوميًا.`]); }
  { const lim = S.teachers.filter(t => t.maxLast !== '' && t.maxLast != null);
    if (lim.length) {
      const M2 = model(); const full = S.classes.filter(c => { const r = M2.resIdx.get('c:' + c.id); if (r == null) return false; let a = 0, l = 0; for (let s = 0; s < M2.N; s++) if (M2.res[r].avail[s]) a++; M2.cards.forEach(x => { if (x.rs.includes(r)) l += x.len; }); return l >= a; });
      const need = full.length * M2.lastCells.length;
      if (lim.length === S.teachers.length) { const cap = lim.reduce((a, t) => a + (+t.maxLast || 0), 0); if (need > cap) out.push(['w', `مجموع حدود الحصص الأخيرة (${cap}) أقل من الحصص الأخيرة التي يجب شغلها (${need})، فسيتجاوز بعض المعلمين حدودهم. ارفع الحدود أو اترك بعض المعلمين بلا حد.`]); }
    } }
  { const ld2 = loads(), capA = S.dp.reduce((a, n) => a + Math.ceil(n / 2), 0);
    const tight = S.teachers.filter(t => (t.tmode || S.rules.tmode) === 'apart' && (ld2[t.id] || 0) > capA);
    if (tight.length) out.push(['i', `لا يمكن فصل كل حصص ${tight.map(t => shortT(t.id)).join('، ')} لأن النصاب أكبر من ${capA} حصة (حصة وفاصل)، فسيقلّل البرنامج الحصص المتجاورة قدر الإمكان.`]); }
  if (+S.rules.minDay) { const ld = loads(); const low = S.teachers.filter(t => (ld[t.id] || 0) && (ld[t.id] || 0) < +S.rules.minDay * D()); if (low.length) out.push(['i', `الحد الأدنى اليومي لا يُطبق على ${low.map(t => shortT(t.id)).join('، ')} لأن نصابهم أقل من ${+S.rules.minDay * D()} حصص.`]); }
  { const nv = M.viol ? M.viol.reduce((a, x) => a + x, 0) : 0; if (nv) out.push(['w', `${nv} حصة في الجدول تتجاوز قواعد ملزمة (وُضعت يدويًا بموافقتك أو بعد تغيير القيود). التوليد الجديد يعيد توزيعها وفق القواعد إلا المثبّتة.`]); }
  M.cards.forEach((c, ci) => { if (!M.starts[ci].length) out.push(['e', `الحصة ${cardLabel(M, ci)}${c.len > 1 ? ' المزدوجة' : ''} لا تجد أي خانة متاحة.`]); });
  return out;
}
function rulesPanel() {
  const R = S.rules, on = (k, t, hint) => `<label class="row" style="flex-wrap:nowrap;align-items:flex-start;margin-bottom:10px"><input type="checkbox" data-ch="rule" data-k="${k}" ${R[k] ? 'checked' : ''} style="margin-top:3px"><span><b>${t}</b>${hint ? `<br><span class="hint" style="margin:0">${hint}</span>` : ''}</span></label>`;
  const forb = S.subjects.filter(x => x.un && x.un.length);
  return `<div class="panel"><h2>قواعد الجدول</h2><p class="hint">قواعد تضبط شكل الجدول. القواعد الملزمة لا تُكسر أبدًا، والمفضّلة يحققها المحرك قدر الإمكان ويعرض لك مدى تحققها بعد التوليد.</p>
   ${on('noRepeat', 'منع تكرار المادة للفصل في اليوم الواحد <span class="pill">ملزمة</span>', 'المادة التي حصصها أكثر من أيام الدراسة (مثل القرآن 8 حصص في 5 أيام) تتوزّع بالتساوي: حصتان يوميًا كحد أقصى.')}
   <label class="f" style="margin:0 0 12px"><span>إذا تكررت المادة في اليوم نفسه فلتكن الحصتان</span><select data-ch="ruleSel" data-k="repeatMode"><option value="any" ${R.repeatMode === 'any' ? 'selected' : ''}>لا يهم</option><option value="adj" ${R.repeatMode === 'adj' ? 'selected' : ''}>متتاليتين (مثل الحصة المزدوجة)</option><option value="apart" ${R.repeatMode === 'apart' ? 'selected' : ''}>متباعدتين (ليستا متتاليتين)</option></select></label>
   <label class="f" style="margin:0 0 12px"><span>الحد الأدنى لحصص المعلم في كل يوم</span><select data-ch="ruleSel" data-k="minDay"><option value="0" ${!+R.minDay ? 'selected' : ''}>بدون حد أدنى</option><option value="1" ${+R.minDay === 1 ? 'selected' : ''}>حصة واحدة — لا يوجد يوم بدون حصص</option><option value="2" ${+R.minDay === 2 ? 'selected' : ''}>حصتان على الأقل</option><option value="3" ${+R.minDay === 3 ? 'selected' : ''}>3 حصص على الأقل</option></select></label>
   <div style="border-top:1px solid var(--line);margin:4px 0 12px;padding-top:12px"><b>الحصص الأخيرة</b>
   <div class="grid2" style="margin-top:8px"><label class="f"><span>الحصة الأخيرة تعني</span><select data-ch="ruleSel" data-k="lastN"><option value="1" ${+R.lastN !== 2 ? 'selected' : ''}>آخر حصة في اليوم</option><option value="2" ${+R.lastN === 2 ? 'selected' : ''}>آخر حصتين في اليوم</option></select></label>
   <label class="f"><span>حد أقصى لكل المعلمين (في الأسبوع)</span><div class="row" style="flex-wrap:nowrap"><input type="number" min="0" max="10" id="lastAll" placeholder="مثل 2"><button class="btn sm" data-act="lastAll">تطبيق</button><button class="btn sm" data-act="lastNone">بلا حد</button></div></label></div>
   <label class="f" style="margin:14px 0 12px"><span>إذا كانت للمعلم الحصة الأخيرة في يوم</span><select data-ch="ruleSel" data-k="lastGap">${lgOpts(String(+S.rules.lastGap || 0), false)}</select></label>
   ${on('lastFair', 'توزيع الحصص الأخيرة بعدل بين المعلمين', 'يقارب البرنامج بين المعلمين في عدد حصصهم الأخيرة فلا يتحملها بعضهم دون بعض. ولكل معلم حدّ خاص من بطاقته في قسم «المعلمون».')}
   ${lastLimitsInfo()}</div>
   <div style="border-top:1px solid var(--line);margin:4px 0 12px;padding-top:12px"><b>حصص المعلم في اليوم</b>
   <label class="f" style="margin-top:8px"><span>القاعدة العامة لكل المعلمين</span><select data-ch="ruleSel" data-k="tmode">${tmOpts(R.tmode || 'adj', false)}</select></label>
   <p class="hint" style="margin:6px 0 0">متتالية: تُجمع حصص المعلم دون فراغات بينها. غير متتالية: يفصل بين كل حصتين فاصل راحة أو تحضير. ويمكن تخصيص كل معلم في الجدول أدناه.</p></div>
   ${teacherRulesTable()}
   ${on('spread', 'توزيع المادة على أيام غير متتالية', 'للمواد التي لها حصتان أو ثلاث أسبوعيًا: مثلًا الأحد والثلاثاء بدل الأحد والاثنين، ليتسع وقت المذاكرة والواجبات.')}
   ${on('vary', 'تنويع توقيت المادة', 'ألا تأتي المادة في رقم الحصة نفسه كل يوم، فلا يفوت الطالب المتأخر صباحًا المادة نفسها دائمًا.')}
   <p class="hint" style="margin:6px 0 0"><b>قواعد أخرى متاحة:</b> أوقات ممنوعة لكل مادة (مثل منع البدنية في آخر حصتين وقت الحر) من قسم «المواد والقاعات»${forb.length ? ` — مفعّلة لـ ${forb.length} مادة` : ''}. ولكل معلم: أقصى حصص يوميًا، وأقصى حصص متتالية، ويوم الخروج المبكر، وأوقات عدم التوفر من قسم «المعلمون».</p></div>`;
}
const TMODES = [['', 'حسب القاعدة العامة'], ['adj', 'متتالية دون فراغات'], ['apart', 'غير متتالية (فاصل بين الحصص)'], ['any', 'لا يهم']];
const LGAPS = [['', 'حسب القاعدة العامة'], ['0', 'بدون فاصل'], ['1', 'لا يُعطى الحصة التي قبلها'], ['2', 'لا يُعطى الحصتين اللتين قبلها']];
const lgOpts = (v, withDefault) => LGAPS.filter(x => withDefault || x[0]).map(([k, n]) => `<option value="${k}" ${String(v ?? '') === k ? 'selected' : ''}>${n}</option>`).join('');
const tmOpts = (v, withDefault) => TMODES.filter(x => withDefault || x[0]).map(([k, n]) => `<option value="${k}" ${String(v || '') === k ? 'selected' : ''}>${n}</option>`).join('');
function teacherRulesTable() {
  if (!S.teachers.length) return '';
  const M = model(), st = M.stats || (M.stats = TT.stats(M)), ld = loads();
  return `<details class="ed" ${UI.open.has('rtT') ? 'open' : ''} style="margin:0 0 12px"><summary data-act="tog" data-id="rtT"><b>تخصيص لكل معلم</b><span class="hint" style="margin:0">حد الحصص الأخيرة وترتيب الحصص</span></summary><div class="in"><div class="scroll"><table class="t stack" style="margin-top:8px"><thead><tr><th>المعلم</th><th class="n">النصاب</th><th class="n">حصصه الأخيرة الآن</th><th>حد الحصص الأخيرة</th><th>فاصل قبل الأخيرة</th><th>ترتيب حصصه</th></tr></thead><tbody>${S.teachers.map(t => { const i = st.per['t:' + t.id] || {}; return `<tr><td>${esc(t.name)}</td><td class="n">${ld[t.id] || 0}</td><td class="n">${i.last ?? 0}</td><td><input type="number" min="0" max="10" placeholder="بلا حد" value="${t.maxLast === '' || t.maxLast == null ? '' : +t.maxLast}" data-f="maxLast" data-k="teachers" data-id="${esc(t.id)}" style="max-width:110px"></td><td><select data-f="lastGap" data-k="teachers" data-id="${esc(t.id)}" style="min-width:170px">${lgOpts(t.lastGap, true)}</select></td><td><select data-f="tmode" data-k="teachers" data-id="${esc(t.id)}" style="min-width:170px">${tmOpts(t.tmode, true)}</select></td></tr>`; }).join('')}</tbody></table></div><p class="hint" style="margin:8px 0 0">الحد 0 يعني ألا يأخذ المعلم أي حصة أخيرة. اترك الخانة فارغة لعدم وضع حد.</p></div></details>`;
}
function lastLimitsInfo() {
  const lim = S.teachers.filter(t => t.maxLast !== '' && t.maxLast != null);
  return lim.length ? `<p class="hint" style="margin:0">حدود مفعّلة لـ ${lim.length} من ${S.teachers.length} معلمًا.</p>` : '';
}
function rulesReport(st) {
  const R = S.rules, out = [], pill = (ok, t) => `<span class="pill ${ok ? 'ok' : 'bad'}">${t}</span>`;
  if (R.noRepeat) out.push(pill(true, 'منع التكرار: محقق'));
  if (R.repeatMode !== 'any') out.push(pill(!st.repeatViol, st.repeatViol ? `ترتيب الحصص المكررة: ${st.repeatViol} استثناء` : 'ترتيب الحصص المكررة: محقق'));
  if (+R.minDay) out.push(pill(!st.emptyDays, st.emptyDays ? `الحد الأدنى اليومي: ${st.emptyDays} يوم معلم دون الحد` : 'الحد الأدنى اليومي: محقق'));
  if (R.spread) out.push(pill(!st.spreadViol, st.spreadViol ? `أيام متتالية للمادة: ${st.spreadViol}` : 'توزيع المادة على الأيام: محقق'));
  if (R.vary) out.push(pill(!st.varyViol, st.varyViol ? `تكرار التوقيت نفسه: ${st.varyViol}` : 'تنويع التوقيت: محقق'));
  if (S.subjects.some(x => x.un && x.un.length)) out.push(pill(true, 'أوقات المواد: محققة'));
  if (S.teachers.some(t => t.maxLast !== '' && t.maxLast != null)) out.push(pill(!st.lastOver, st.lastOver ? `حدود الحصص الأخيرة: ${st.lastOver} حصة زائدة` : 'حدود الحصص الأخيرة: محققة'));
  if (S.teachers.some(t => (t.tmode || R.tmode) === 'apart')) out.push(pill(!st.apartViol, st.apartViol ? `حصص غير متتالية: ${st.apartViol} حصة متجاورة` : 'حصص غير متتالية: محققة'));
  if (+R.lastGap > 0 || S.teachers.some(t => +t.lastGap > 0)) out.push(pill(!st.lastGapViol, st.lastGapViol ? `فاصل قبل الحصة الأخيرة: ${st.lastGapViol} مخالفة` : 'فاصل قبل الحصة الأخيرة: محقق'));
  if (R.lastFair && st.lastMin >= 0) out.push(pill(st.lastMax - st.lastMin <= 2, `الحصص الأخيرة لكل معلم: من ${st.lastMin} إلى ${st.lastMax}`));
  return out.length ? `<div class="chips" style="margin-top:12px">${out.join('')}</div>` : '';
}
const WN = [['tgap', 'فراغات المعلمين بين الحصص'], ['cgap', 'فراغات الفصول'], ['rep', 'تكرار المادة في اليوم نفسه'], ['early', 'المواد الأساسية في آخر اليوم'], ['off', 'تبكير الخروج في يوم الخروج المبكر'], ['consec', 'تجاوز الحصص المتتالية'], ['minDay', 'الحد الأدنى اليومي للمعلم'], ['adj', 'ترتيب الحصص المكررة (متتالية/متباعدة)'], ['spread', 'توزيع المادة على أيام غير متتالية'], ['vary', 'تنويع توقيت المادة'], ['last', 'حد الحصص الأخيرة لكل معلم'], ['tapart', 'الفصل بين حصص المعلم (غير المتتالية)'], ['lastGap', 'الفاصل قبل الحصة الأخيرة'], ['lastFair', 'عدالة توزيع الحصص الأخيرة']];
function vGen() {
  const dg = diagnose(), M = model(), st = M.stats || (M.stats = TT.stats(M));
  const errs = dg.filter(x => x[0] === 'e').length;
  let h = sampleNote() + `<div class="panel"><h2>فحص البيانات قبل التوليد</h2>`;
  h += (dg.some(x => x[0] !== 'i') ? '' : '<span class="pill ok">البيانات سليمة وجاهزة للتوليد</span>') + (dg.length ? `<ul class="diag">${dg.map(([k, m]) => `<li class="${k}">${k === 'e' ? '<b>خطأ:</b> ' : k === 'w' ? '<b>تنبيه:</b> ' : '<b>للعلم:</b> '}${esc(m)}</li>`).join('')}</ul>` : '');
  h += `</div>` + rulesPanel() + `<div class="panel"><h2>توليد الجدول</h2>
   <p class="hint">يوزّع المحرك ${st.total} حصة على ${S.classes.length} فصول و${S.teachers.length} معلمًا، ويحترم الحصص المثبّتة. الإحكام الأفضل يحتاج وقتًا أطول.</p>
   <div class="grid2"><label class="f"><span>مدة البحث</span><select data-ch="gms">${[[5000, '5 ثوانٍ'], [15000, '15 ثانية'], [30000, '30 ثانية'], [60000, 'دقيقة'], [120000, 'دقيقتان']].map(([v, n]) => `<option value="${v}" ${UI.genOpt.ms === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <label class="f"><span>طريقة التوليد</span><select data-ch="gmode"><option value="new" ${UI.genOpt.mode === 'new' ? 'selected' : ''}>جدول جديد (مع الحفاظ على المثبّت)</option><option value="improve" ${UI.genOpt.mode === 'improve' ? 'selected' : ''}>تحسين الجدول الحالي</option></select></label></div>
   <div class="row" style="margin-top:14px">${UI.running ? '<button class="btn acc" data-act="stop">إيقاف</button>' : `<button class="btn pri" data-act="gen">${errs ? 'توليد رغم الأخطاء' : 'ابدأ التوليد'}</button>`}<button class="btn" data-act="clearTT">مسح غير المثبّت</button></div>
   <div id="progBox" ${UI.running ? '' : 'hidden'}><div class="prog"><i id="progBar"></i></div><p class="hint" id="progTxt">جارٍ التحضير…</p></div>`;
  if (UI.result && !UI.running) {
    const r = UI.result;
    h += r.error ? `<p class="pill bad">تعذّر التوليد: ${esc(r.error)}</p>` : `<div class="kpis" style="margin-top:12px"><div class="kpi"><b>${r.stats.placed}/${r.stats.total}</b><span>حصص موزّعة</span></div><div class="kpi"><b>${r.stats.tgaps}</b><span>فراغات المعلمين</span></div><div class="kpi"><b>${r.stats.repeats}</b><span>تكرار مادة في يوم</span></div><div class="kpi"><b>${r.runs}</b><span>محاولة في ${(r.ms / 1000).toFixed(1)} ث</span></div></div>${rulesReport(r.stats)}
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="tab" data-k="tt">عرض الجداول</button></div>`;
  }
  h += `</div><details class="ed"><summary><b>أوزان الجودة</b><span class="hint" style="margin:0">ما الأهم عند المفاضلة</span></summary><div class="in"><div class="grid2">${WN.map(([k, n]) => `<label class="f"><span>${n}: ${S.weights[k]}</span><input type="range" min="0" max="40" value="${S.weights[k]}" data-ch="w" data-k="${k}"></label>`).join('')}</div><button class="btn sm" data-act="wreset" style="margin-top:8px">الأوزان الافتراضية</button></div></details>`;
  h += `<div class="panel"><h2>نسخ الجدول</h2><p class="hint">احفظ الجدول الحالي كنسخة لتقارن أو تعود إليها. «إشعارات التغيير» تقارن النسخة بالجدول الحالي وتطبع لكل معلم تغيّر جدوله إشعارًا بما تغيّر مع جدوله الجديد.</p><div class="row"><input type="text" id="verName" placeholder="اسم النسخة، مثل: النسخة المعتمدة" style="flex:1 1 220px"><button class="btn" data-act="verSave">حفظ نسخة</button></div>
   ${S.versions.length ? `<table class="t" style="margin-top:10px"><tbody>${S.versions.map(v => `<tr><td>${esc(v.name)}</td><td class="hint">${new Date(v.at).toLocaleDateString('ar-SA-u-ca-gregory')}</td><td class="n"><button class="btn sm" data-act="verDiff" data-id="${esc(v.id)}">إشعارات التغيير</button> <button class="btn sm" data-act="verLoad" data-id="${esc(v.id)}">استعادة</button> <button class="btn sm danger" data-act="verDel" data-id="${esc(v.id)}">حذف</button></td></tr>`).join('')}</tbody></table>` : ''}</div>`;
  return h;
}
let solverSrc = null, worker = null;
async function getWorker() {
  try {
    if (!solverSrc) solverSrc = await (await fetch('solver.js')).text();
    return new Worker(URL.createObjectURL(new Blob([solverSrc], { type: 'text/javascript' })));
  } catch (e) {
    try { return new Worker('solver.js'); } catch (e2) { return null; }
  }
}
function paintProg() {
  const p = UI.prog, bar = $('#progBar'), txt = $('#progTxt');
  if (!bar || !p) return;
  bar.style.width = Math.min(100, Math.round(p.t * 100)) + '%';
  txt.textContent = `المحاولة ${p.run} — غير الموزّعة ${p.unplaced} — درجة الإحكام ${p.cost} (الأقل أفضل)`;
}
async function runSolve(opt, silent) {
  UI.running = true; UI.prog = { run: 0, unplaced: '—', cost: '—', t: 0 }; if (!silent) render();
  const inp = input(); const t0 = Date.now();
  const tick = setInterval(() => { if (UI.prog) { UI.prog.t = Math.max(UI.prog.t, (Date.now() - t0) / opt.ms); paintProg(); } }, 400);
  const r = await new Promise(async res => {
    const w = await getWorker();
    if (!w) { setTimeout(() => res(TT.solve(inp, Object.assign({}, opt, { ms: Math.min(opt.ms, 4000) }))), 50); return; }
    worker = w; w._res = res;
    w.onmessage = e => { const m = e.data; if (m.type === 'prog') { UI.prog = m.p; paintProg(); } else { w.terminate(); worker = null; res(m.type === 'done' ? m.r : { error: m.msg }); } };
    w.onerror = () => { w.terminate(); worker = null; res(TT.solve(inp, Object.assign({}, opt, { ms: Math.min(opt.ms, 4000) }))); };
    w.postMessage({ cmd: 'solve', inp, opt });
  });
  clearInterval(tick); UI.running = false;
  if (!r) { render(); return null; }
  UI.result = r;
  if (!r.error) commit(() => { S.tt = r.tt; });
  else render();
  return r;
}

/* ================= الإسناد ================= */
function loads() { const m = {}; S.lessons.forEach(l => { if (l.teacher) m[l.teacher] = (m[l.teacher] || 0) + (+l.per || 0); }); return m; }
function teacherOpts(sel, subj, mx) {
  const a = S.teachers.filter(t => t.spec === subj), b = S.teachers.filter(t => t.spec !== subj);
  const o = t => `<option value="${esc(t.id)}" ${t.id === sel ? 'selected' : ''}>${esc(t.name)}</option>`;
  return `${mx ? `<option value="__del" ${sel == null ? 'selected' : ''}>— لا تُدرّس</option><option value="" ${sel === '' ? 'selected' : ''}>شاغر (بلا معلم)</option>` : `<option value="">${sel === '' ? 'شاغر' : '—'}</option>`}${a.length ? `<optgroup label="التخصص">${a.map(o).join('')}</optgroup>` : ''}${b.length ? `<optgroup label="آخرون">${b.map(o).join('')}</optgroup>` : ''}`;
}
function planPerLabel(s) {
  const v = s.perG ? [...new Set(S.classes.map(c => perFor(s, c)))] : [+s.per];
  return v.length === 1 ? v[0] : v.sort((a, b) => a - b).join('–');
}
function vAssign() {
  if (!S.classes.length || !S.subjects.length) return `<div class="panel empty">أضف الفصول والمواد أولاً.<br><br><button class="btn pri" data-act="tab" data-k="classes">الفصول</button> <button class="btn" data-act="tab" data-k="subjects">المواد</button></div>`;
  const ld = loads();
  let h = sampleNote() + `<div class="panel"><h2>أنصبة المعلمين</h2><div class="chips">${S.teachers.map(t => { const l = ld[t.id] || 0, over = +t.maxWeek && l > +t.maxWeek; return `<span class="pill${over ? ' bad' : ''}">${esc(shortT(t.id))} ${l}/${t.maxWeek || '—'}</span>`; }).join('') || '<span class="hint">لا يوجد معلمون.</span>'}</div></div>`;
  h += `<div class="panel"><h2>مصفوفة الإسناد</h2><p class="hint">اختر معلم كل مادة لكل فصل. عدد الحصص يؤخذ من الخطة حسب الصف${S.plan ? ' (' + esc(S.plan.title) + ')' : ''}، ويمكن تعديله في القائمة التفصيلية. الخانة المؤطّرة بالبرتقالي حصص شاغرة بلا معلم.</p><div class="row" style="margin-bottom:10px"><button class="btn" data-act="addLesson">إضافة حصة مشتركة بين فصول</button></div><div class="scroll"><table class="t mx"><thead><tr><th>الفصل</th>${S.subjects.map(s => `<th><span class="row" style="gap:6px;flex-wrap:nowrap"><i class="sw" style="--c:${esc(s.color)}"></i>${esc(s.short || s.name)} <span class="hint" style="margin:0">${planPerLabel(s)}</span></span></th>`).join('')}<th class="n">المجموع</th></tr></thead><tbody>`;
  S.classes.forEach(c => {
    let tot = 0;
    h += `<tr><th class="cn">${esc(c.name)}</th>` + S.subjects.map(s => {
      const ls = S.lessons.filter(l => l.subject === s.id && l.classes.includes(c.id));
      ls.forEach(l => tot += +l.per || 0);
      if (ls.some(l => l.classes.length > 1)) return `<td><span class="pill">مشترك</span></td>`;
      const l = ls[0];
      return `<td><select class="${l && !l.teacher ? 'vac' : ''}" data-ch="mx" data-c="${esc(c.id)}" data-s="${esc(s.id)}" aria-label="${esc(s.name + ' ' + c.name)}">${teacherOpts(l ? l.teacher : null, s.id, true)}</select>${l && +l.per !== perFor(s, c) ? `<small class="hint" style="display:block;margin:2px 0 0">${+l.per} حصص</small>` : ''}</td>`;
    }).join('') + `<td class="n">${tot}</td></tr>`;
  });
  h += `</tbody></table></div></div>`;
  const fl = UI.lesF ? S.lessons.filter(l => l.classes.includes(UI.lesF)) : S.lessons;
  h += `<details class="ed" ${UI.open.has('lesList') ? 'open' : ''}><summary data-act="tog" data-id="lesList"><b>القائمة التفصيلية (${S.lessons.length} إسنادًا)</b><span class="hint" style="margin:0">الحصص المزدوجة، القاعات، الحصص المشتركة</span></summary><div class="in"><p class="hint">عدّل عدد الحصص، الحصص المزدوجة، القاعة، أو الحصص المشتركة بين أكثر من فصل.</p>
  <div class="row"><select data-ch="lesF" style="max-width:240px"><option value="">كل الفصول</option>${S.classes.map(c => `<option value="${esc(c.id)}" ${UI.lesF === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
  <div class="scroll"><table class="t stack" style="margin-top:10px"><thead><tr><th>المادة</th><th>الفصول</th><th>المعلم</th><th>حصص/أسبوع</th><th>مزدوجة</th><th>القاعة</th><th></th></tr></thead><tbody>
  ${fl.map(l => `<tr><td><span class="row" style="gap:6px;flex-wrap:nowrap"><i class="sw" style="--c:${esc(subjColor(l.subject))}"></i>${esc(sById(l.subject)?.name || '؟')}</span></td><td>${esc(cNames(l.classes))}</td>
   <td><select data-f="teacher" data-k="lessons" data-id="${esc(l.id)}">${teacherOpts(l.teacher, l.subject)}</select></td>
   <td><input type="number" min="1" max="20" value="${+l.per}" data-f="per" data-k="lessons" data-id="${esc(l.id)}" style="max-width:90px"></td>
   <td><input type="checkbox" ${l.double ? 'checked' : ''} data-f="double" data-k="lessons" data-id="${esc(l.id)}" aria-label="مزدوجة"></td>
   <td><select data-f="room" data-k="lessons" data-id="${esc(l.id)}"><option value="">—</option>${S.rooms.map(r => `<option value="${esc(r.id)}" ${l.room === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></td>
   <td><button class="btn sm danger" data-act="del" data-k="lessons" data-id="${esc(l.id)}">حذف</button></td></tr>`).join('')}
  </tbody></table></div></div></details>`;
  return h;
}
function lessonModal() {
  modal(`<h2>حصة مشتركة أو خاصة</h2><p class="hint">مثال: التربية البدنية لفصلين معًا مع معلم واحد.</p><div class="grid2">
   <label class="f"><span>المادة</span><select id="nlS">${S.subjects.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select></label>
   <label class="f"><span>المعلم</span><select id="nlT"><option value="">—</option>${S.teachers.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}</select></label>
   <label class="f"><span>حصص في الأسبوع</span><input type="number" id="nlP" min="1" max="20" value="2"></label>
   <label class="f"><span>القاعة</span><select id="nlR"><option value="">—</option>${S.rooms.map(r => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('')}</select></label></div>
   <p style="margin:12px 0 6px;font-weight:600">الفصول</p><div class="chips" id="nlC">${S.classes.map(c => `<button class="chip" data-act="chipT" data-id="${esc(c.id)}" aria-pressed="false">${esc(c.name)}</button>`).join('')}</div>
   <label class="row" style="margin-top:12px"><input type="checkbox" id="nlD"> حصص مزدوجة متتالية</label>
   <div class="row" style="margin-top:16px"><button class="btn pri" data-act="nlGo">إضافة</button><button class="btn" data-act="mclose">إلغاء</button></div>`);
}

/* ================= المعلمون والفصول ================= */
function offInfo(t, info) {
  if (t.offDay === '' || t.offDay == null || !info || info.offEnd == null || info.offEnd < 0) return '';
  const dn = S.days[+t.offDay] || '';
  return info.offCnt ? `يوم ${dn}: ${info.offCnt} حصص، ينتهي بعد الحصة ${ORD[info.offEnd - 1] || info.offEnd}${info.offEnd > info.offCnt ? ' (غير متتالية من البداية)' : ''}` : `يوم ${dn}: بلا حصص`;
}
function availGrid(k, o) {
  const Pn = P(); const un = new Set(o.un || []);
  let h = `<div class="avg" style="grid-template-columns:auto repeat(${Pn},minmax(0,1fr))"><span></span>${Array.from({ length: Pn }, (_, p) => `<span>${p + 1}</span>`).join('')}`;
  S.days.forEach((d, di) => {
    h += `<span>${esc(d)}</span>`;
    for (let p = 0; p < Pn; p++) { const s = di * Pn + p; h += p < S.dp[di] ? `<button class="${un.has(s) ? 'x' : ''}" data-act="un" data-k="${k}" data-id="${esc(o.id)}" data-s="${s}" aria-pressed="${un.has(s)}" aria-label="${esc(d)} ${p + 1}">${un.has(s) ? '✕' : ''}</button>` : '<span></span>'; }
  });
  return h + `</div><div class="row" style="margin-top:6px"><button class="btn sm" data-act="unAll" data-k="${k}" data-id="${esc(o.id)}" data-v="0">الكل متاح</button>${S.days.map((d, di) => `<button class="btn sm" data-act="unDay" data-k="${k}" data-id="${esc(o.id)}" data-d="${di}">${esc(d)}</button>`).join('')}</div>`;
}
function vTeachers() {
  const ld = loads(), M = model(), st = M.stats || (M.stats = TT.stats(M));
  let h = sampleNote() + `<div class="row" style="margin-bottom:12px"><button class="btn pri" data-act="addT">إضافة معلم</button><button class="btn" data-act="bulkT">لصق قائمة معلمين</button><button class="btn" data-act="survey">نماذج رغبات المعلمين للطباعة</button><span class="hint" style="margin:0">${S.teachers.length} معلمًا</span></div>`;
  if (!S.teachers.length) return h + '<div class="panel empty">لا يوجد معلمون بعد.</div>';
  S.teachers.forEach(t => {
    const l = ld[t.id] || 0, info = st.per['t:' + t.id];
    h += `<details class="ed" ${UI.open.has(t.id) ? 'open' : ''}><summary data-act="tog" data-id="${esc(t.id)}"><b>${esc(t.name)}</b><span class="pill">${esc(sById(t.spec)?.short || t.spec || 'بلا تخصص')}</span><span class="pill${+t.maxWeek && l > +t.maxWeek ? ' bad' : ''}">${l}/${t.maxWeek || '—'}</span>${t.un?.length ? `<span class="pill">قيود ${t.un.length}</span>` : ''}</summary><div class="in">
     <div class="grid2" style="margin-top:10px"><label class="f"><span>الاسم</span><input type="text" value="${esc(t.name)}" data-f="name" data-k="teachers" data-id="${esc(t.id)}"></label>
     <label class="f"><span>التخصص</span><select data-f="spec" data-k="teachers" data-id="${esc(t.id)}"><option value="">—</option>${S.subjects.map(s => `<option value="${esc(s.id)}" ${t.spec === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
     <label class="f"><span>الحد الأعلى للنصاب الأسبوعي</span><input type="number" min="0" max="40" value="${+t.maxWeek || 0}" data-f="maxWeek" data-k="teachers" data-id="${esc(t.id)}"></label>
     <label class="f"><span>أقصى حصص في اليوم</span><input type="number" min="1" max="12" value="${+t.maxDay || 0}" data-f="maxDay" data-k="teachers" data-id="${esc(t.id)}"></label>
     <label class="f"><span>أقصى حصص متتالية</span><input type="number" min="1" max="12" value="${+t.maxConsec || 0}" data-f="maxConsec" data-k="teachers" data-id="${esc(t.id)}"></label>
     <label class="f"><span>أقصى حصص أخيرة في الأسبوع</span><input type="number" min="0" max="10" placeholder="بلا حد" value="${t.maxLast === '' || t.maxLast == null ? '' : +t.maxLast}" data-f="maxLast" data-k="teachers" data-id="${esc(t.id)}"></label>
     <label class="f"><span>فاصل قبل الحصة الأخيرة</span><select data-f="lastGap" data-k="teachers" data-id="${esc(t.id)}">${lgOpts(t.lastGap, true)}</select></label>
     <label class="f"><span>ترتيب حصصه في اليوم</span><select data-f="tmode" data-k="teachers" data-id="${esc(t.id)}">${tmOpts(t.tmode, true)}</select></label>
     <label class="f"><span>يوم الخروج المبكر</span><select data-f="offDay" data-k="teachers" data-id="${esc(t.id)}"><option value="">لا يوجد</option>${S.days.map((d, i) => `<option value="${i}" ${String(t.offDay) === String(i) ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></label></div>
     <p style="margin:14px 0 0;font-weight:600">أوقات عدم التوفر <span class="hint">— اضغط الخانة لتعليمها</span></p>${availGrid('teachers', t)}
     <p class="hint" style="margin-top:6px">في يوم الخروج المبكر تُجمع حصص المعلم متتالية من أول الدوام لينصرف بعد آخر حصة، ولا يُكلَّف بالانتظار بعدها.</p>
     ${info ? `<p class="hint" style="margin-top:10px">في الجدول الحالي: ${info.load} حصة على ${info.days} أيام · فراغات ${info.gaps} · حصص أخيرة ${info.last ?? 0}${t.maxLast !== '' && t.maxLast != null ? ' من ' + t.maxLast : ''}${offInfo(t, info) ? ' · ' + offInfo(t, info) : ''}</p>` : ''}
     <div class="row" style="margin-top:12px"><button class="btn sm" data-act="openEnt" data-k="t" data-id="${esc(t.id)}">عرض جدوله</button><button class="btn sm danger" data-act="del" data-k="teachers" data-id="${esc(t.id)}">حذف المعلم</button></div></div></details>`;
  });
  return h;
}
function vClasses() {
  const M = model(), st = M.stats || (M.stats = TT.stats(M));
  let h = sampleNote() + `<div class="panel"><h2>إضافة فصول دفعة واحدة</h2><div class="row"><label class="f" style="flex:1 1 120px"><span>الصف</span><input type="text" id="bcG" placeholder="مثل: 1 أو أول"></label><label class="f" style="flex:1 1 120px"><span>عدد الفصول</span><input type="number" id="bcN" min="1" max="20" value="2"></label><button class="btn pri" data-act="bulkC" style="align-self:end">إضافة</button></div><p class="hint">تُسمّى الفصول تلقائيًا: الصف/1، الصف/2 … ويمكن تعديلها.</p></div>`;
  if (!S.classes.length) return h + '<div class="panel empty">لا توجد فصول بعد.</div>';
  S.classes.forEach(c => {
    const info = st.per['c:' + c.id], tot = S.lessons.filter(l => l.classes.includes(c.id)).reduce((a, l) => a + (+l.per || 0), 0);
    h += `<details class="ed" ${UI.open.has(c.id) ? 'open' : ''}><summary data-act="tog" data-id="${esc(c.id)}"><b>${esc(c.name)}</b><span class="pill">${tot} حصة</span>${info && info.gaps ? `<span class="pill bad">فراغات ${info.gaps}</span>` : ''}</summary><div class="in">
     <div class="grid2" style="margin-top:10px"><label class="f"><span>اسم الفصل</span><input type="text" value="${esc(c.name)}" data-f="name" data-k="classes" data-id="${esc(c.id)}"></label><label class="f"><span>الصف</span><input type="text" value="${esc(c.grade || '')}" data-f="grade" data-k="classes" data-id="${esc(c.id)}"></label></div>
     <p style="margin:14px 0 0;font-weight:600">أوقات لا تُوضع فيها حصص <span class="hint">— مثل نشاط أو خروج مبكر</span></p>${availGrid('classes', c)}
     <div class="row" style="margin-top:12px"><button class="btn sm" data-act="openEnt" data-k="c" data-id="${esc(c.id)}">عرض جدوله</button><button class="btn sm" data-act="copyC" data-id="${esc(c.id)}">نسخ الفصل بإسناده</button><button class="btn sm danger" data-act="del" data-k="classes" data-id="${esc(c.id)}">حذف</button></div></div></details>`;
  });
  return h;
}
function vSubjects() {
  let h = sampleNote() + `<div class="panel"><h2>الخطط الدراسية الرسمية</h2><p class="hint">الإصدار السادس 1448هـ — ${PLANS.length} خطة: التعليم العام، وتحفيظ القرآن، والثانوية بمساراتها، ودار الحديث، والتعليم المستمر، وذوو الإعاقة. اختر خطة مدرستك فتُنشأ المواد وعدد حصص كل صف، وتُسند للمعلمين حسب التخصص.</p>${S.plan ? `<p style="margin:0 0 10px">الخطة المطبّقة: <b>${esc(S.plan.title)}</b>${S.plan.term != null ? ' — الفصل الدراسي ' + (S.plan.term ? 'الثاني' : 'الأول') : ''}</p>` : ''}<button class="btn pri" data-act="planOpen">اختيار خطة وتطبيقها</button></div>
  <div class="panel"><h2>المواد والخطة الأسبوعية</h2><p class="hint">«أساسية» = يُفضّل وضعها في أول اليوم. «مزدوجة» = تُجمع حصتين متتاليتين.</p><div class="scroll"><table class="t stack"><thead><tr><th>اللون</th><th>اسم المادة</th><th>الاسم في مدرستي ونور</th><th>الاختصار</th><th>حصص/أسبوع</th><th>مزدوجة</th><th>أساسية</th><th></th></tr></thead><tbody>
  ${S.subjects.map(s => `<tr><td><input type="color" value="${esc(s.color)}" data-f="color" data-k="subjects" data-id="${esc(s.id)}" aria-label="اللون"></td>
   <td><input type="text" value="${esc(s.name)}" data-f="name" data-k="subjects" data-id="${esc(s.id)}"></td>
   <td><input type="text" value="${esc(s.sysName || '')}" placeholder="${esc(s.name)}" data-f="sysName" data-k="subjects" data-id="${esc(s.id)}" style="min-width:140px"></td>
   <td><input type="text" value="${esc(s.short)}" data-f="short" data-k="subjects" data-id="${esc(s.id)}" style="max-width:130px"></td>
   <td>${s.perG && Object.keys(s.perG).length ? `<div class="row" style="gap:6px">${Object.entries(s.perG).sort().map(([g, n]) => `<label class="row" style="gap:4px;flex-wrap:nowrap;font-size:13px">ص${esc(g)}<input type="number" min="0" max="20" value="${+n}" data-ch="perG" data-id="${esc(s.id)}" data-g="${esc(g)}" style="width:66px"></label>`).join('')}</div>` : `<input type="number" min="0" max="20" value="${+s.per}" data-f="per" data-k="subjects" data-id="${esc(s.id)}" style="max-width:90px">`}</td>
   <td><input type="checkbox" ${s.double ? 'checked' : ''} data-f="double" data-k="subjects" data-id="${esc(s.id)}" aria-label="مزدوجة"></td>
   <td><input type="checkbox" ${s.early ? 'checked' : ''} data-f="early" data-k="subjects" data-id="${esc(s.id)}" aria-label="أساسية"></td>
   <td><button class="btn sm danger" data-act="del" data-k="subjects" data-id="${esc(s.id)}">حذف</button></td></tr>`).join('')}
  </tbody></table></div><div class="row" style="margin-top:10px"><button class="btn pri" data-act="addS">إضافة مادة</button><button class="btn" data-act="applyPlan">تطبيق الخطة على كل الإسنادات</button></div></div>`;
  h += `<div class="panel"><h2>أوقات ممنوعة للمواد</h2><p class="hint">حدّد أوقاتًا لا تُوضع فيها المادة أبدًا، مثل التربية البدنية في آخر حصتين وقت الحر، أو مادة لا تكون في الحصة الأولى.</p>${S.subjects.map(sj => `<details class="ed" ${UI.open.has('sf' + sj.id) ? 'open' : ''}><summary data-act="tog" data-id="sf${esc(sj.id)}"><i class="sw" style="--c:${esc(sj.color)}"></i><b>${esc(sj.name)}</b>${sj.un && sj.un.length ? `<span class="pill">${sj.un.length} خانة ممنوعة</span>` : ''}</summary><div class="in">${availGrid('subjects', sj)}<div class="row" style="margin-top:6px"><button class="btn sm" data-act="unPer" data-id="${esc(sj.id)}" data-w="last2">منع آخر حصتين يوميًا</button><button class="btn sm" data-act="unPer" data-id="${esc(sj.id)}" data-w="first">منع الحصة الأولى</button></div></div></details>`).join('')}</div>`;
  h += `<div class="panel"><h2>القاعات والمعامل</h2><p class="hint">اربط الحصة بقاعة من قائمة الإسناد التفصيلية، فلا تُجدول حصتان في القاعة نفسها معًا.</p>${S.rooms.map(r => `<div class="row" style="margin-bottom:8px"><input type="text" value="${esc(r.name)}" data-f="name" data-k="rooms" data-id="${esc(r.id)}" style="flex:1 1 200px"><button class="btn sm" data-act="openEnt" data-k="r" data-id="${esc(r.id)}">جدولها</button><button class="btn sm danger" data-act="del" data-k="rooms" data-id="${esc(r.id)}">حذف</button></div>`).join('')}<button class="btn" data-act="addR">إضافة قاعة</button></div>`;
  return h;
}

/* ================= الخطط الدراسية الرسمية ================= */
const PLANS = window.PLANS || [];
const normN = x => String(x || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim().split(/\s+/).map(w => w.replace(/^(و?ال)/, '')).join('');
const normFirst = x => normN(String(x || '').trim().split(/\s+/)[0]);
const SHORTS = { 'قرانكريمدراساتاسلاميه': 'قرآن', 'تجويد': 'تجويد', 'لغهعربيه': 'لغتي', 'دراساتاجتماعيه': 'اجتماعيات', 'رياضيات': 'رياضيات', 'علوم': 'علوم', 'لغهانجليزيه': 'إنجليزي', 'مهاراترقميه': 'رقمية', 'تربيهفنيه': 'فنية', 'تربيهبدنيهدفاععننفس': 'بدنية', 'مهاراتحياتيهاسريه': 'حياتية', 'مهاراتحياتيه': 'حياتية', 'تفكيرناقد': 'تفكير ناقد', 'نشاط': 'نشاط', 'قرانكريم': 'قرآن', 'قرانكريموتفسيره': 'قرآن وتفسير', 'تقنيهرقميه': 'تقنية رقمية', 'كفاياتلغويه': 'كفايات', 'تربيهصحيهبدنيه': 'بدنية', 'تربيهبدنيهصحيه': 'بدنية', 'دراساتاسلاميه': 'إسلامية', 'معرفهماليه': 'معرفة مالية', 'تربيهمهنيه': 'مهنية', 'علمبيئه': 'بيئة', 'لياقهثقافهصحيه': 'لياقة', 'بحثمصادرمعلومات': 'بحث', 'مشروعتخرج': 'مشروع', 'علومارضفضاء': 'أرض وفضاء', 'دراساتنفسيهاجتماعيه': 'نفسية', 'دراساتبلاغيهنقديه': 'بلاغة', 'نحوصرف': 'نحو', 'فنونبصريه': 'بصرية', 'فنونموسيقيه': 'موسيقى', 'فنونادائيه': 'أدائية' };
function shortName(n) {
  const k = normN(n); if (SHORTS[k]) return SHORTS[k];
  const w = String(n).trim().split(/\s+/).filter(x => !/^(و|في|عن)$/.test(x));
  const a = (w[0] || n).replace(/^ال/, ''), b = w[1] ? ' ' + w[1].replace(/^(و?ال)/, '') : '';
  return (a + b).length <= 12 ? a + b : a.slice(0, 12);
}
const isEarly = n => { const k = normN(n); return k.includes('قران') || k.startsWith('رياضيات') || k.startsWith('لغهعربيه'); };
const isActivity = n => normN(n).startsWith('نشاط');
const ORDW = ['اول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس'];
function gradeNum(g) {
  const m = String(g || '').match(/\d+/); if (m) return +m[0];
  const k = normN(g); const i = ORDW.findIndex(w => k.includes(w)); return i >= 0 ? i + 1 : 0;
}
const perFor = (s, c) => (s && s.perG && c && s.perG[c.grade] != null) ? +s.perG[c.grade] : +(s ? s.per : 0);
const wkv = (v, t) => Array.isArray(v) ? (+v[t] || 0) : (+v || 0);
const classGrades = () => [...new Set(S.classes.map(c => String(c.grade || '')))].filter(Boolean);
function initPM(id) {
  const pl = PLANS.find(p => p.id === id) || PLANS[0]; if (!pl) return;
  const gs = classGrades();
  UI.pm = { id: pl.id, term: 0, rm: true, act: true, auto: true,
    rows: pl.grades.map(g => { const hit = gs.find(x => gradeNum(x) && gradeNum(x) === gradeNum(g)); return { sel: hit != null ? hit : (S.classes.length ? '' : '__new'), n: 2 }; }) };
}
function planModal() {
  const pm = UI.pm, pl = PLANS.find(p => p.id === pm.id); if (!pl) return;
  const groups = {}; PLANS.forEach(p => { const g = p.title.split(' - ')[0]; (groups[g] = groups[g] || []).push(p); });
  const gs = classGrades();
  const tot = pl.grades.map((_, gi) => pl.subj.reduce((a, [, v]) => a + wkv(v[gi], pm.term), 0));
  modal(`<h2>تطبيق خطة دراسية رسمية</h2><p class="hint">الخطط الدراسية — الإصدار السادس 1448هـ، التوزيع الأسبوعي. راجع الأرقام مع تعميم الوزارة لمدرستك.</p>
   <label class="f"><span>الخطة</span><select data-ch="pmId">${Object.entries(groups).map(([g, ps]) => `<optgroup label="${esc(g)}">${ps.map(p => `<option value="${esc(p.id)}" ${p.id === pl.id ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}</optgroup>`).join('')}</select></label>
   ${pl.note ? `<p class="pill bad" style="white-space:normal;margin-top:8px">${esc(pl.note)}</p>` : ''}
   ${pl.terms ? `<label class="f" style="margin-top:10px"><span>الفصل الدراسي (بعض المواد في فصل واحد)</span><select data-ch="pmTerm"><option value="0" ${pm.term === 0 ? 'selected' : ''}>الفصل الدراسي الأول</option><option value="1" ${pm.term === 1 ? 'selected' : ''}>الفصل الدراسي الثاني</option></select></label>` : ''}
   <div class="scroll" style="max-height:260px;overflow:auto;margin-top:12px;border:1px solid var(--line);border-radius:10px"><table class="t"><thead><tr><th>المادة</th>${pl.grades.map(g => `<th class="n">${esc(g.replace(/^(الصف|السنة) /, ''))}</th>`).join('')}</tr></thead><tbody>${pl.subj.map(([n, v]) => `<tr><td>${esc(n)}</td>${v.map(x => `<td class="n">${wkv(x, pm.term) || '—'}</td>`).join('')}</tr>`).join('')}<tr><th>المجموع الأسبوعي</th>${tot.map(t => `<th class="n">${t}</th>`).join('')}</tr></tbody></table></div>
   <h3 style="margin-top:14px">ربط الصفوف بفصول مدرستك</h3>
   ${pl.grades.map((g, i) => { const r = pm.rows[i] || { sel: '', n: 2 }; return `<div class="row" style="margin-bottom:8px"><b style="flex:1 1 120px">${esc(g)}</b><select data-ch="pmSel" data-i="${i}" style="flex:1 1 180px"><option value="" ${r.sel === '' ? 'selected' : ''}>لا يوجد في مدرستي</option>${gs.map(x => `<option value="${esc(x)}" ${r.sel === x ? 'selected' : ''}>فصول الصف ${esc(x)} (${S.classes.filter(c => String(c.grade) === x).length})</option>`).join('')}<option value="__new" ${r.sel === '__new' ? 'selected' : ''}>إنشاء فصول جديدة</option></select>${r.sel === '__new' ? `<label class="row" style="gap:6px">العدد<input type="number" min="1" max="20" value="${r.n || 2}" data-ch="pmN" data-i="${i}" style="width:80px"></label>` : ''}</div>`; }).join('')}
   <label class="row" style="margin-top:8px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" data-ch="pmChk" data-k="rm" ${pm.rm ? 'checked' : ''}> إزالة المواد غير الموجودة في الخطة من هذه الفصول</label>
   <label class="row" style="margin-top:6px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" data-ch="pmChk" data-k="act" ${pm.act ? 'checked' : ''}> حصة النشاط في وقت موحّد لكل الفصول</label>
   <label class="row" style="margin-top:6px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" data-ch="pmChk" data-k="auto" ${pm.auto ? 'checked' : ''}> إسناد المعلمين تلقائيًا حسب التخصص (للحصص الشاغرة)</label>
   <div class="row" style="margin-top:16px"><button class="btn pri" data-act="planGo">تطبيق الخطة</button><button class="btn" data-act="mclose">إلغاء</button></div>`);
}
function applyOfficialPlan(quiet) {
  const pm = UI.pm, pl = PLANS.find(p => p.id === pm.id); if (!pl) return null;
  const T = pm.term || 0, map = [];
  pl.grades.forEach((g, gi) => {
    const r = pm.rows[gi]; if (!r || r.sel === '') return;
    let key = r.sel;
    if (key === '__new') {
      key = String(gradeNum(g) || gi + 1);
      const have = S.classes.filter(c => String(c.grade) === key).length;
      for (let k = 1; k <= Math.max(1, Math.min(20, +r.n || 1)); k++) S.classes.push({ id: 'c' + uid(), name: key + '/' + (have + k), grade: key, un: [] });
    }
    if (!map.some(m => m.grade === key)) map.push({ gi, grade: key });
  });
  if (!map.length) return null;
  const cls = S.classes.filter(c => map.some(m => m.grade === String(c.grade)));
  const inCls = id => cls.some(c => c.id === id);
  const keep = new Set(); let made = 0, vac = 0;
  pl.subj.forEach(([name, vals]) => {
    const perBy = {}; map.forEach(m => { perBy[m.grade] = wkv(vals[m.gi], T); });
    const any = Object.values(perBy).some(x => x > 0);
    let sj = S.subjects.find(x => normN(x.name) === normN(name));
    if (!any && !sj) return;
    if (!sj) { sj = { id: 's' + uid(), name, short: shortName(name), per: 0, double: false, early: isEarly(name), color: PAL[S.subjects.length % PAL.length] }; S.subjects.push(sj); made++; }
    keep.add(sj.id);
    sj.perG = Object.assign({}, sj.perG || {}, perBy);
    sj.per = Math.max(0, ...Object.values(sj.perG).map(Number));
    if (isActivity(name) && pm.act) {
      S.lessons = S.lessons.filter(l => !(l.subject === sj.id && l.classes.some(inCls)));
      const groups = {}; cls.forEach(c => { const n = perBy[String(c.grade)] || 0; if (n > 0) (groups[n] = groups[n] || []).push(c.id); });
      Object.entries(groups).forEach(([n, ids]) => S.lessons.push({ id: 'L' + uid(), subject: sj.id, teacher: '', classes: ids, per: +n, double: false, room: '' }));
      return;
    }
    cls.forEach(c => {
      const n = perBy[String(c.grade)] || 0;
      const ls = S.lessons.filter(l => l.subject === sj.id && l.classes.length === 1 && l.classes[0] === c.id);
      if (!n) { S.lessons = S.lessons.filter(l => !ls.includes(l)); return; }
      if (ls.length) { ls[0].per = n; if (n < 2) ls[0].double = false; S.lessons = S.lessons.filter(l => !ls.slice(1).includes(l)); }
      else { S.lessons.push({ id: 'L' + uid(), subject: sj.id, teacher: '', classes: [c.id], per: n, double: false, room: '' }); vac++; }
    });
  });
  let removed = [];
  if (pm.rm) {
    S.lessons = S.lessons.filter(l => keep.has(l.subject) || !l.classes.every(inCls));
    const used = new Set(S.lessons.map(l => l.subject));
    removed = S.subjects.filter(x => !keep.has(x.id) && !used.has(x.id));
    S.subjects = S.subjects.filter(x => !removed.includes(x));
    S.teachers.forEach(t => { const old = removed.find(x => x.id === t.spec); if (old) { const nw = S.subjects.find(x => normFirst(x.name) === normFirst(old.name)); t.spec = nw ? nw.id : ''; } });
  }
  let auto = 0;
  if (pm.auto) {
    const ld = loads();
    S.lessons.filter(l => !l.teacher && l.classes.length === 1 && inCls(l.classes[0])).sort((a, b) => S.classes.findIndex(c => c.id === a.classes[0]) - S.classes.findIndex(c => c.id === b.classes[0])).forEach(l => {
      const cand = S.teachers.filter(t => t.spec === l.subject && (ld[t.id] || 0) + (+l.per) <= (+t.maxWeek || 99));
      if (!cand.length) return;
      cand.sort((a, b) => (ld[a.id] || 0) - (ld[b.id] || 0));
      l.teacher = cand[0].id; ld[cand[0].id] = (ld[cand[0].id] || 0) + (+l.per); auto++;
    });
  }
  S.plan = { id: pl.id, title: pl.title, term: pl.terms ? T : null };
  return { made, vac, auto, removed: removed.length, classes: cls.length };
}

/* ================= الانتظار ================= */
function waitCounts() { const m = Object.assign({}, S.subs.base || {}); S.subs.log.forEach(e => e.rows.forEach(r => { if (r.sub) m[r.sub] = (m[r.sub] || 0) + 1; })); return m; }
function nextSchoolDate() {
  const d = new Date();
  for (let i = 0; i < 7; i++) { if (S.days.indexOf(DAYN[d.getDay()]) >= 0) break; d.setDate(d.getDate() + 1); }
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function dayOfDate(str) { const [y, m, d] = str.split('-').map(Number); const dt = new Date(y, m - 1, d); return S.days.indexOf(DAYN[dt.getDay()]); }
function subPlan(d) {
  const M = model(), Pn = M.P, counts = waitCounts(), today = {}, rows = [];
  const absent = [...UI.absent];
  const dayLoad = r => { let n = 0; for (let p = 0; p < Pn; p++) if (M.res[r].occ[d * Pn + p]) n++; return n; };
  for (let p = 0; p < M.dp[d]; p++) {
    const s = d * Pn + p, usedNow = new Set();
    absent.forEach(a => {
      const r = M.resIdx.get('t:' + a); if (r == null) return;
      const v = M.res[r].occ[s]; if (!v) return;
      const L = lessonOf(M)(v - 1); if (!L) return;
      const cands = S.teachers.filter(t => !UI.absent.has(t.id)).map(t => {
        const tr = M.resIdx.get('t:' + t.id); if (tr == null) return null;
        const R = M.res[tr]; if (!R.avail[s] || R.occ[s] || usedNow.has(t.id)) return null;
        if (t.offDay !== '' && t.offDay != null && +t.offDay === d) { let lastP = -1; for (let q = 0; q < Pn; q++) if (R.occ[d * Pn + q]) lastP = q; if (p > lastP) return null; } // انصرف مبكرًا
        const dl = dayLoad(tr) + (today[t.id] || 0);
        // فوق الحد: تجاوز أقصى انتظار يومي أو أقصى حصص يومية — يُقترح فقط إن لم يوجد غيره
        const over = (today[t.id] || 0) >= (+S.subs.maxDay || 99) || dl >= (+t.maxDay || Pn) + 1;
        const teachesC = S.lessons.some(x => x.teacher === t.id && x.classes.some(c => L.classes.includes(c)));
        const score = (over ? 1000 : 0) + (counts[t.id] || 0) * 10 + (today[t.id] || 0) * 6 + dl * 2 - (t.spec === L.subject ? 8 : 0) - (teachesC ? 4 : 0);
        return { id: t.id, score, over };
      }).filter(Boolean).sort((x, y) => x.score - y.score);
      const pick = cands[0]?.id || '';
      if (pick) { today[pick] = (today[pick] || 0) + 1; usedNow.add(pick); }
      rows.push({ p, absent: a, classes: L.classes, subject: L.subject, sub: pick, cands: cands.map(c => c.id), over: cands.filter(c => c.over).map(c => c.id) });
    });
  }
  return rows;
}
function vWait() {
  if (!S.teachers.length) return '<div class="panel empty">أضف المعلمين أولاً.</div>';
  const dd = dayOfDate(UI.subDate), d = UI.subDay != null ? UI.subDay : (dd < 0 ? 0 : dd), counts = waitCounts();
  let h = sampleNote() + `<div class="panel"><h2>توزيع حصص الانتظار</h2><p class="hint">اختر الغائبين، فيقترح النظام المنتظرين بعدل: الأقل انتظارًا هذا الفصل، ثم من التخصص نفسه، ثم من يدرّس الفصل.</p>
  <div class="grid2"><label class="f"><span>التاريخ</span><input type="date" value="${esc(UI.subDate)}" data-ch="subDate"></label><label class="f"><span>اليوم الدراسي</span><select data-ch="subDay">${S.days.map((n, i) => `<option value="${i}" ${i === d ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><label class="f"><span>أقصى انتظار للمعلم في اليوم</span><input type="number" min="1" max="7" value="${+S.subs.maxDay}" data-f="maxDay" data-k="subs"></label></div>
  ${dd < 0 && UI.subDay == null ? '<p class="pill bad" style="margin-top:8px">التاريخ ليس يوم دراسة — اختر اليوم يدويًا.</p>' : ''}
  <p style="margin:14px 0 6px;font-weight:600">المعلمون الغائبون</p><div class="chips">${S.teachers.map(t => `<button class="chip" data-act="abs" data-id="${esc(t.id)}" aria-pressed="${UI.absent.has(t.id)}">${esc(t.name)}</button>`).join('')}</div>
  <div class="row" style="margin-top:14px"><button class="btn pri" data-act="plan" ${UI.absent.size ? '' : 'disabled'}>اقترح المنتظرين</button><button class="btn" data-act="blankWait">النموذج الرسمي فارغًا</button></div><p class="hint" style="margin:10px 0 0">يُطبع الكشف على نموذج «سجل توزيع الانتظار اليومي» رقم (٧): خانة لكل معلم غائب بحصصه والمنتظرين، و٤ خانات في الصفحة.</p></div>`;
  if (UI.plan) {
    const rows = UI.plan.rows;
    h += `<div class="panel"><h2>كشف الانتظار — ${esc(S.days[UI.plan.d])} <span dir="ltr">${esc(UI.plan.date)}</span></h2>${rows.length ? `<div class="scroll"><table class="t stack"><thead><tr><th>الحصة</th><th>الفصل</th><th>المادة</th><th>الغائب</th><th>المنتظر</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${ORD[r.p] || r.p + 1}</td><td>${esc(cNames(r.classes))}</td><td>${esc(sById(r.subject)?.short || '')}</td><td>${esc(tById(r.absent)?.name || '')}</td><td><select data-ch="planSub" data-i="${i}"><option value="">— لا يوجد —</option>${r.cands.concat(r.sub && !r.cands.includes(r.sub) ? [r.sub] : []).map(id => `<option value="${esc(id)}" ${id === r.sub ? 'selected' : ''}>${esc(tById(id)?.name || '')} (${counts[id] || 0})${(r.over || []).includes(id) ? ' — فوق الحد' : ''}</option>`).join('')}</select>${r.sub && (r.over || []).includes(r.sub) ? '<small class="hint" style="display:block;margin:4px 0 0;color:var(--warn)">لا يوجد متاح ضمن الحد اليومي</small>' : ''}</td></tr>`).join('')}</tbody></table></div>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="planSave">اعتماد وحفظ في السجل</button><button class="btn" data-act="planPrint">طباعة على النموذج الرسمي</button><button class="btn" data-act="waMsg">رسالة للمعلمين (واتساب)</button></div>` : '<p class="hint">لا توجد حصص للغائبين في هذا اليوم.</p>'}</div>`;
  }
  if (!UI.repFrom) UI.repFrom = monthStart();
  const rp = waitReport(UI.repFrom, UI.repTo);
  h += `<div class="panel"><h2>تقرير الانتظار</h2><div class="grid2"><label class="f"><span>من</span><input type="date" value="${esc(UI.repFrom)}" data-ch="repFrom"></label><label class="f"><span>إلى (فارغ = حتى الآن)</span><input type="date" value="${esc(UI.repTo || '')}" data-ch="repTo"></label></div>
   <p class="hint" style="margin-top:8px">${rp.days} يوم مسجل في هذه المدة.</p>${rp.days ? `<table class="t"><thead><tr><th>المعلم</th><th class="n">أيام غياب</th><th class="n">حصص انتظار</th></tr></thead><tbody>${rp.rows.filter(x => x.a || x.w).map(x => `<tr><td>${esc(x.t.name)}</td><td class="n">${x.a}</td><td class="n">${x.w}</td></tr>`).join('')}</tbody></table>` : ''}
   <div class="row" style="margin-top:10px"><button class="btn" data-act="waitRep" ${rp.days ? '' : 'disabled'}>طباعة التقرير</button></div></div>`;
  const tot = S.teachers.map(t => [t, counts[t.id] || 0]).sort((a, b) => b[1] - a[1]);
  const mx = Math.max(1, ...tot.map(x => x[1]));
  h += `<div class="panel"><h2>عدالة التوزيع</h2><table class="t"><tbody>${tot.map(([t, n]) => `<tr><td>${esc(t.name)}</td><td style="width:45%"><div class="meter"><i style="width:${n / mx * 100}%"></i></div></td><td class="n">${n}</td></tr>`).join('')}</tbody></table></div>`;
  if (S.subs.log.length) h += `<div class="panel"><h2>السجل (${S.subs.log.length})</h2><table class="t"><tbody>${S.subs.log.slice().reverse().map(e => `<tr><td dir="ltr" style="text-align:end">${esc(e.date)}</td><td>${esc(S.days[e.day] || '')}</td><td>${e.rows.length} حصة</td><td class="n"><button class="btn sm" data-act="logPrint" data-id="${esc(e.id)}">تحميل</button> <button class="btn sm danger" data-act="logDel" data-id="${esc(e.id)}">حذف</button></td></tr>`).join('')}</tbody></table><button class="btn sm danger" data-act="logClear" style="margin-top:10px">تصفير السجل (بداية فصل جديد)</button></div>`;
  return h;
}

/* ================= المناوبة والإشراف ================= */
const DKINDS = [['before', 'قبل الطابور الصباحي'], ['break', 'أثناء فسحة / صلاة'], ['after', 'عند الانصراف']];
function dutyInit() {
  if (S.duty && Array.isArray(S.duty.posts)) return S.duty;
  const posts = [{ id: 'pb', name: 'الإشراف الصباحي (قبل الطابور)', kind: 'before', after: 0, need: 2 }];
  (S.times.breaks || []).forEach((b, i) => posts.push({ id: 'pk' + i, name: 'إشراف ' + (b.label || 'الفسحة'), kind: 'break', after: +b.after || 3, need: 2 }));
  posts.push({ id: 'pa', name: 'إشراف الانصراف', kind: 'after', after: 0, need: 2 });
  S.duty = { posts, exempt: [], plan: {}, maxWeek: 2 };
  return S.duty;
}
/* هل المعلم في المدرسة وقت الإشراف؟ 0 = مثالي، 1 = مقبول، 3 = بعيد، null = غير موجود */
function dutyScore(M, t, d, post) {
  const r = M.resIdx.get('t:' + t.id); if (r == null) return null;
  const R = M.res[r], ps = []; for (let p = 0; p < M.dp[d]; p++) if (R.occ[d * M.P + p]) ps.push(p);
  if (!ps.length) return null;
  const first = ps[0], last = ps[ps.length - 1], n = M.dp[d];
  if (post.kind === 'before') return first === 0 ? 0 : first === 1 ? 1 : 3;
  if (post.kind === 'after') { if (t.offDay !== '' && t.offDay != null && +t.offDay === d) return null; return last === n - 1 ? 0 : last === n - 2 ? 1 : 3; }
  const k = +post.after || 0, bf = ps.some(p => p < k), af = ps.some(p => p >= k);
  return bf && af ? 0 : (bf || af) ? 1 : null;
}
function dutyCounts() { const c = {}; Object.values((S.duty && S.duty.plan) || {}).forEach(a => a.forEach(id => { if (id) c[id] = (c[id] || 0) + 1; })); return c; }
function dutyGenerate() {
  const M = model(), Dt = dutyInit(), cnt = {}, plan = {}, pool = S.teachers.filter(t => !Dt.exempt.includes(t.id));
  S.days.forEach((dn, d) => {
    const used = new Set();
    Dt.posts.forEach(post => {
      const key = d + '|' + post.id; plan[key] = [];
      for (let i = 0; i < (+post.need || 1); i++) {
        let best = null, bs = Infinity;
        pool.forEach(t => {
          if (used.has(t.id)) return;
          const sc = dutyScore(M, t, d, post); if (sc == null) return;
          const c = cnt[t.id] || 0, v = c * 10 + sc * 3 + (c >= (+Dt.maxWeek || 99) ? 100 : 0) + Math.random();
          if (v < bs) { bs = v; best = t; }
        });
        if (best) { plan[key].push(best.id); used.add(best.id); cnt[best.id] = (cnt[best.id] || 0) + 1; }
      }
    });
  });
  Dt.plan = plan;
}
function vDuty() {
  if (!S.teachers.length) return '<div class="panel empty">أضف المعلمين أولاً.</div>';
  const Dt = dutyInit(), M = model(), cnt = dutyCounts(), has = Object.keys(Dt.plan || {}).length;
  let h = sampleNote() + `<div class="panel"><h2>مواقع الإشراف والمناوبة</h2><p class="hint">يوزّع البرنامج الإشراف بعدل على المعلمين الموجودين في المدرسة وقتها: الإشراف الصباحي لمن عنده الحصة الأولى، والانصراف لمن عنده آخر حصة، ولا يُكلَّف المعلم في يوم خروجه المبكر بالانصراف، ولا بأكثر من إشراف في اليوم.</p>
   <div class="scroll"><table class="t stack"><thead><tr><th>الموقع</th><th>الوقت</th><th>بعد الحصة</th><th>عدد المعلمين</th><th></th></tr></thead><tbody>${Dt.posts.map((p, i) => `<tr><td><input type="text" value="${esc(p.name)}" data-ch="dpost" data-i="${i}" data-f2="name"></td><td><select data-ch="dpost" data-i="${i}" data-f2="kind">${DKINDS.map(([k, n]) => `<option value="${k}" ${p.kind === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td><td>${p.kind === 'break' ? `<input type="number" min="1" max="12" value="${+p.after || 1}" data-ch="dpost" data-i="${i}" data-f2="after" style="max-width:80px">` : '—'}</td><td><input type="number" min="1" max="10" value="${+p.need || 1}" data-ch="dpost" data-i="${i}" data-f2="need" style="max-width:80px"></td><td><button class="btn sm danger" data-act="dpostDel" data-i="${i}">حذف</button></td></tr>`).join('')}</tbody></table></div>
   <div class="row" style="margin-top:10px"><button class="btn" data-act="dpostAdd">إضافة موقع</button><label class="row" style="gap:6px">أقصى إشراف للمعلم في الأسبوع<input type="number" min="1" max="10" value="${+Dt.maxWeek || 2}" data-ch="dmax" style="width:80px"></label></div>
   <p style="margin:14px 0 6px;font-weight:600">معفون من المناوبة <span class="hint">(اضغط الاسم)</span></p><div class="chips">${S.teachers.map(t => `<button class="chip" data-act="dexempt" data-id="${esc(t.id)}" aria-pressed="${Dt.exempt.includes(t.id)}">${esc(t.name)}</button>`).join('')}</div>
   <div class="row" style="margin-top:14px"><button class="btn pri" data-act="dutyGen">${has ? 'إعادة التوزيع' : 'توزيع المناوبة تلقائيًا'}</button>${has ? '<button class="btn" data-act="dutyPrint">طباعة جدول المناوبة</button>' : ''}</div></div>`;
  if (has) {
    const warn = [];
    h += `<div class="panel"><h2>جدول المناوبة الأسبوعي</h2><p class="hint">يمكنك تغيير أي اسم يدويًا. الخانة البرتقالية تعني أن المعلم ليس في المدرسة وقتها أو مكلّف بإشراف آخر في اليوم نفسه.</p><div class="scroll"><table class="t"><thead><tr><th>اليوم</th>${Dt.posts.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${S.days.map((dn, d) => {
      const dayIds = []; Dt.posts.forEach(p => (Dt.plan[d + '|' + p.id] || []).forEach(x => x && dayIds.push(x)));
      return `<tr><th>${esc(dn)}</th>${Dt.posts.map(p => { const key = d + '|' + p.id, arr = Dt.plan[key] || []; return `<td>${Array.from({ length: +p.need || 1 }, (_, i) => { const id = arr[i] || '', t = tById(id); const bad = id && (dutyScore(M, t || {}, d, p) == null || dayIds.filter(x => x === id).length > 1); if (bad) warn.push(1); return `<select data-ch="dcell" data-k="${esc(key)}" data-i="${i}" style="margin:2px 0;min-width:150px${bad ? ';border:2px solid var(--warn)' : ''}"><option value="">—</option>${S.teachers.map(x => `<option value="${esc(x.id)}" ${x.id === id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`; }).join('')}</td>`; }).join('')}</tr>`;
    }).join('')}</tbody></table></div>${warn.length ? `<p class="pill bad" style="margin-top:8px">${warn.length} خانة تحتاج مراجعة</p>` : ''}</div>`;
    const list = S.teachers.map(t => [t, cnt[t.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...list.map(x => x[1]));
    h += `<div class="panel"><h2>عدالة التوزيع</h2><table class="t"><tbody>${list.map(([t, n]) => `<tr><td>${esc(t.name)}${Dt.exempt.includes(t.id) ? ' <span class="pill">معفى</span>' : ''}</td><td style="width:45%"><div class="meter"><i style="width:${n / mx * 100}%"></i></div></td><td class="n">${n}</td></tr>`).join('')}</tbody></table></div>`;
  }
  return h;
}
function dutyPrintHTML() {
  const Dt = dutyInit(), cnt = dutyCounts();
  const tbl = `<table><thead><tr><th>اليوم</th>${Dt.posts.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${S.days.map((dn, d) => `<tr><th>${esc(dn)}</th>${Dt.posts.map(p => `<td>${(Dt.plan[d + '|' + p.id] || []).filter(Boolean).map(id => esc(tById(id)?.name || '')).join('<br>')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const tally = `<p class="note">عدد مرات الإشراف لكل معلم: ${S.teachers.filter(t => cnt[t.id]).map(t => esc(t.name) + ' (' + cnt[t.id] + ')').join('، ')}</p>`;
  return printDoc('جدول المناوبة والإشراف', [{ title: 'جدول المناوبة والإشراف اليومي', sub: S.school.term || '', body: tbl + tally }]);
}

/* ================= إشعارات تغيير الجدول ================= */
function changeNotices(v) {
  const M = model(), L = Object.fromEntries(S.lessons.map(l => [l.id, l]));
  const sig = tt => { const m = {}; for (const k in tt) { const l = L[k.split('#')[0]]; if (!l || !l.teacher) continue; const ci = M.byKey.get(k), len = ci != null ? M.cards[ci].len : 1; for (let q = 0; q < len; q++) (m[l.teacher] = m[l.teacher] || new Map()).set(tt[k] + q, l); } return m; };
  const a = sig(v.tt || {}), b = sig(S.tt), out = {};
  S.teachers.forEach(t => {
    const A = a[t.id] || new Map(), B = b[t.id] || new Map(), rem = [], add = [];
    A.forEach((l, s) => { const n = B.get(s); if (!n || n.id !== l.id) rem.push([s, l]); });
    B.forEach((l, s) => { const o = A.get(s); if (!o || o.id !== l.id) add.push([s, l]); });
    if (rem.length || add.length) out[t.id] = { rem: rem.sort((x, y) => x[0] - y[0]), add: add.sort((x, y) => x[0] - y[0]) };
  });
  return out;
}
function noticesHTML(v, ch) {
  const M = model(), lab = ([s, l]) => `${esc(S.days[(s / M.P) | 0] || '')} — الحصة ${ORD[s % M.P] || s % M.P + 1}: ${esc(sById(l.subject)?.name || '')} (${esc(cNames(l.classes))})`;
  return printDoc('إشعارات تعديل الجدول', Object.keys(ch).map(id => ({ title: 'إشعار تعديل الجدول', sub: 'المعلم: ' + (tById(id)?.name || ''),
    body: `<p class="note" style="font-size:13px">المكرم الأستاذ/ ${esc(tById(id)?.name || '')} — نفيدكم بتعديل جدولكم الدراسي اعتبارًا من ......../......../........ هـ (مقارنة بـ«${esc(v.name)}»):</p>
    <div style="display:flex;gap:16px;margin:8px 0 12px"><div style="flex:1"><b>حصص أُلغيت أو نُقلت (${ch[id].rem.length})</b><ul style="margin:4px 0;font-size:12.5px">${ch[id].rem.map(x => `<li>${lab(x)}</li>`).join('') || '<li>—</li>'}</ul></div><div style="flex:1"><b>حصص جديدة أو منقولة إليها (${ch[id].add.length})</b><ul style="margin:4px 0;font-size:12.5px">${ch[id].add.map(x => `<li>${lab(x)}</li>`).join('') || '<li>—</li>'}</ul></div></div>
    <b>جدولكم بعد التعديل</b>${printTable('t', id, M)}<p class="note">توقيع المعلم بالعلم: ..............................</p>` })));
}

/* ================= تقرير الانتظار ================= */
function monthStart() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-01'; }
function waitReport(from, to) {
  const sub = {}, abs = {}, days = new Set();
  S.subs.log.forEach(e => { if ((from && e.date < from) || (to && e.date > to)) return; days.add(e.date); e.rows.forEach(r => { if (r.sub) sub[r.sub] = (sub[r.sub] || 0) + 1; (abs[r.absent] = abs[r.absent] || new Set()).add(e.date); }); });
  return { rows: S.teachers.map(t => ({ t, w: sub[t.id] || 0, a: abs[t.id] ? abs[t.id].size : 0 })).sort((x, y) => y.w - x.w || y.a - x.a), days: days.size };
}
function waitReportHTML(from, to) {
  const r = waitReport(from, to);
  return printDoc('تقرير حصص الانتظار', [{ title: 'تقرير حصص الانتظار', sub: `من ${from || '—'} إلى ${to || 'الآن'} — ${r.days} يوم مسجل`, body: `<table><thead><tr><th>م</th><th>المعلم</th><th>أيام الغياب المسجلة</th><th>حصص الانتظار المنفذة</th></tr></thead><tbody>${r.rows.map((x, i) => `<tr><td>${i + 1}</td><td style="text-align:start">${esc(x.t.name)}</td><td>${x.a}</td><td>${x.w}</td></tr>`).join('')}</tbody></table>` }]).replace('td{border:1px solid #999;padding:6px 4px;text-align:center;font-size:13px;height:52px', 'td{border:1px solid #999;padding:4px;text-align:center;font-size:13px;height:24px');
}
function waitMessage(p) {
  const head = `حصص الانتظار — يوم ${S.days[p.d] || ''} ${hijri(p.date)}`;
  const lines = p.rows.map(r => `• الحصة ${ORD[r.p] || r.p + 1}: ${cNames(r.classes)} — ${sById(r.subject)?.short || sById(r.subject)?.name || ''} — المنتظر: ${tById(r.sub)?.name || 'لم يُحدد'} (بدل ${tById(r.absent)?.name || ''})`);
  return [head, ...lines, '', 'نأمل الالتزام بالحصص وتوقيع السجل، ولكم الشكر.'].join('\n');
}

/* ================= نموذج رغبات المعلمين ================= */
function surveyHTML() {
  const Pn = P(), sc = S.school;
  const blk = t => `<div class="sv"><p class="h">نموذج رغبات المعلم في الجدول الدراسي — ${esc(sc.term || '')}</p><p>الاسم: <b>${esc(t.name)}</b>&nbsp;&nbsp; التخصص: <b>${esc(sById(t.spec)?.name || '')}</b></p>
   <p>ضع علامة (✕) في الحصص التي لا تناسبك (لظرف رسمي أو عمل آخر):</p>
   <table><thead><tr><th>اليوم</th>${Array.from({ length: Pn }, (_, p) => `<th>${ORD[p] || p + 1}</th>`).join('')}</tr></thead><tbody>${S.days.map((d, di) => `<tr><th>${esc(d)}</th>${Array.from({ length: Pn }, (_, p) => `<td${p >= S.dp[di] ? ' style="background:#ddd"' : ''}></td>`).join('')}</tr>`).join('')}</tbody></table>
   <p>يوم الخروج المبكر المفضل: ☐ لا يوجد ${S.days.map(d => '☐ ' + esc(d)).join(' ')}</p>
   <p>ترتيب حصصي في اليوم: ☐ متتالية دون فراغات ☐ غير متتالية ☐ لا يهم &nbsp;&nbsp; الحصص الأخيرة: ☐ لا مانع ☐ بحد أقصى ...... في الأسبوع</p>
   <p>ملاحظات: ...........................................................................................................</p><p style="display:flex;justify-content:space-between"><span>التوقيع: ....................</span><span>التاريخ: ....../....../......هـ</span></p></div>`;
  const pages = []; for (let i = 0; i < S.teachers.length; i += 2) pages.push(S.teachers.slice(i, i + 2));
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>نماذج رغبات المعلمين</title><style>@page{size:A4 portrait;margin:10mm}body{font-family:"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pg{page-break-after:always;padding:4mm}.pg:last-child{page-break-after:auto}.sv{border:1.5px solid #1b6f7a;border-radius:8px;padding:8px 12px;margin-bottom:8mm;font-size:12.5px}.sv p{margin:5px 0}.sv .h{font-weight:700;font-size:14px;color:#1b6f7a}table{width:100%;border-collapse:collapse}th,td{border:1px solid #444;height:7mm;font-size:12px;text-align:center}th{background:#eef0f8}.tip{background:#1b6f7a;color:#fff;padding:8px 12px;margin:8px}@media print{.tip{display:none}}</style></head><body><div class="tip">نموذجان في كل صفحة — للطباعة اضغط Ctrl+P أو مشاركة ← طباعة.</div>${pages.map(pg => `<section class="pg">${pg.map(blk).join('')}</section>`).join('')}</body></html>`;
}

/* ================= ملف الجداول للمعلمين (يعمل دون إنترنت على الجوال) ================= */
function viewerHTML() {
  const M = model(), times = ptimes();
  const pack = (kind, list) => list.map(e => { const r = M.resIdx.get(kind + ':' + e.id), R = r != null ? M.res[r] : null, cells = []; if (R) for (let s = 0; s < M.N; s++) { const v = R.occ[s]; if (!v) continue; const L = lessonOf(M)(v - 1); cells.push([(s / M.P) | 0, s % M.P, sById(L.subject)?.short || sById(L.subject)?.name || '', kind === 't' ? cNames(L.classes) : (tById(L.teacher)?.name || '')]); } return { n: e.name, c: cells }; });
  const data = { school: S.school.name || '', term: S.school.term || '', days: S.days, dp: S.dp, P: M.P, times, t: pack('t', S.teachers), c: pack('c', S.classes), at: hijri(todayStr()) || todayStr() };
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الجداول الدراسية</title><style>
:root{color-scheme:light dark}body{margin:0;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:light-dark(#f6f5f1,#111318);color:light-dark(#1a2030,#e9eaee)}header{background:#1b6f7a;color:#fff;padding:14px 16px}header b{display:block;font-size:18px}header small{opacity:.85}
main{padding:12px;max-width:900px;margin:auto}.row{display:flex;gap:8px;flex-wrap:wrap}select,button{font:inherit;font-size:16px;min-height:44px;border-radius:10px;border:1px solid #bbb;padding:6px 10px;background:light-dark(#fff,#1a1d24);color:inherit}select{flex:1 1 220px}
button[aria-pressed=true]{background:#1b6f7a;color:#fff;border-color:#1b6f7a}table{width:100%;border-collapse:separate;border-spacing:3px;margin-top:12px;table-layout:fixed}th{font-size:13px;opacity:.75;font-weight:600}td{background:light-dark(#fff,#1a1d24);border-radius:8px;padding:6px 4px;font-size:13px;text-align:center;height:46px;vertical-align:middle}td b{display:block;font-size:14px}td.x{background:light-dark(#e9f3f4,#16363a)}
.dn{font-weight:700;width:64px;white-space:pre-line}p{font-size:13px;opacity:.7}</style></head><body><header><b id="sch"></b><small id="term"></small></header><main>
<div class="row"><button data-k="t" aria-pressed="true">المعلمون</button><button data-k="c" aria-pressed="false">الفصول</button><select id="sel" aria-label="الاسم"></select></div><div id="out"></div><p id="upd"></p></main>
<script>{const D=${json};const $=s=>document.querySelector(s);let k='t';$('#sch').textContent=D.school;$('#term').textContent=D.term;$('#upd').textContent='آخر تحديث: '+D.at;
function fill(){const s=$('#sel');s.innerHTML='';D[k].forEach((e,i)=>{const o=document.createElement('option');o.value=i;o.textContent=e.n;s.appendChild(o)});try{const v=localStorage.getItem('nsq-'+k);if(v!=null&&v<D[k].length)s.value=v}catch(e){}draw()}
function draw(){const e=D[k][+$('#sel').value||0];try{localStorage.setItem('nsq-'+k,$('#sel').value)}catch(x){}const vert=innerWidth<620;const t=document.createElement('table');const map={};(e?e.c:[]).forEach(c=>map[c[0]+'|'+c[1]]=c);
const head=document.createElement('tr');head.appendChild(document.createElement('th'));(vert?D.days:Array.from({length:D.P},(_,p)=>p+1)).forEach(h=>{const th=document.createElement('th');th.textContent=h;head.appendChild(th)});t.appendChild(head);
(vert?Array.from({length:D.P},(_,p)=>p):D.days.map((_,d)=>d)).forEach(a=>{const tr=document.createElement('tr');const th=document.createElement('td');th.className='dn';th.textContent=vert?(a+1)+'\\n'+(D.times[a]||'').split('–')[0]:D.days[a];tr.appendChild(th);(vert?D.days.map((_,d)=>d):Array.from({length:D.P},(_,p)=>p)).forEach(b=>{const d=vert?b:a,p=vert?a:b,td=document.createElement('td');const c=map[d+'|'+p];if(c){td.className='x';const bb=document.createElement('b');bb.textContent=c[2];td.appendChild(bb);td.appendChild(document.createTextNode(c[3]))}else if(p>=D.dp[d]){td.style.opacity='.3'}tr.appendChild(td)});t.appendChild(tr)});
const o=$('#out');o.innerHTML='';o.appendChild(t)}
document.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{k=b.dataset.k;document.querySelectorAll('button[data-k]').forEach(x=>x.setAttribute('aria-pressed',x===b));fill()});$('#sel').onchange=draw;addEventListener('resize',draw);fill()}</script></body></html>`;
}

/* ================= التقارير ================= */
const KINDN = { move: 'نقل', swap: 'تبديل مباشر', chain: 'تبديل متسلسل', force: 'بتجاوز القواعد' };
function editLogPanel() {
  const L = (S.editLog || []).slice().reverse();
  if (!L.length) return '';
  return `<div class="panel"><h2>سجل التعديلات اليدوية (${L.length})</h2><div class="scroll" style="max-height:320px;overflow:auto"><table class="t"><tbody>${L.slice(0, 30).map(e => `<tr><td style="white-space:nowrap;vertical-align:top" class="hint">${esc(new Date(e.at).toLocaleString('ar-SA-u-ca-islamic-umalqura-nu-latn', { dateStyle: 'short', timeStyle: 'short' }))}<br><span class="pill">${esc(KINDN[e.kind] || '')}</span></td><td style="font-size:14px">${e.lines.map(esc).join('<br>')}</td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:10px"><button class="btn" data-act="editLogPrint">طباعة السجل</button><button class="btn danger" data-act="editLogClear">مسح السجل</button></div></div>`;
}
function vReports() {
  const M = model(), st = M.stats || (M.stats = TT.stats(M)), wc = waitCounts();
  let h = sampleNote() + rulesReport(st).replace('margin-top:12px', 'margin-bottom:12px') + `<div class="kpis"><div class="kpi"><b>${st.total ? Math.round(st.placed / st.total * 100) : 0}%</b><span>نسبة توزيع الحصص (${st.placed}/${st.total})</span></div><div class="kpi"><b>${st.tgaps}</b><span>فراغات المعلمين</span></div><div class="kpi"><b>${st.cgaps}</b><span>فراغات الفصول</span></div><div class="kpi"><b>${st.repeats}</b><span>تكرار مادة في يوم</span></div><div class="kpi"><b>${st.late}</b><span>مادة أساسية آخر اليوم</span></div></div>`;
  h += `<div class="panel" style="margin-top:16px"><h2>التصدير والطباعة</h2><p class="hint">ملفات HTML تُفتح في المتصفح ثم تُطبع أو تُحفظ PDF، وكل جدول في صفحة مستقلة مع خانات التوقيع.</p><div class="row">
   <button class="btn pri" data-act="exp" data-k="cls">جداول الفصول</button><button class="btn pri" data-act="exp" data-k="tea">جداول المعلمين</button><button class="btn" data-act="exp" data-k="master">الجدول العام</button><button class="btn" data-act="exp" data-k="xlsx">ملف Excel شامل</button><button class="btn" data-act="exp" data-k="csv">CSV</button></div></div>
  <div class="panel"><h2>مشاركة الجداول مع المعلمين</h2><p class="hint">ملف واحد يعمل على الجوال دون إنترنت: يرسل في مجموعة المعلمين، ويختار كل معلم اسمه فيظهر جدوله، أو يختار فصلًا. أعد إرساله كلما عدّلت الجدول.</p><div class="row"><button class="btn pri" data-act="exp" data-k="viewer">ملف الجداول للمعلمين</button></div></div>
  <div class="panel"><h2>التصدير لمنصة مدرستي ونظام نور</h2><p class="hint">لا تتيح منصة مدرستي ولا نظام نور رفع ملف جدول رسميًا: يُدخل الجدول فيهما يدويًا أو بإضافات المتصفح. هذه الملفات مرتّبة بترتيب شاشاتهما لتسريع الإدخال، وملف aSc لنقل الجدول إلى البرامج والإضافات التي تقبل هذه الصيغة.</p><div class="row">
   <button class="btn pri" data-act="exp" data-k="madrasati">مدرستي: جدول كل فصل (Excel)</button><button class="btn pri" data-act="exp" data-k="noor">نور: العلاقات التدريسية (Excel)</button><button class="btn" data-act="exp" data-k="asc">aSc Timetables (XML)</button></div>
   <details class="ed" style="margin-top:12px"><summary><b>طريقة الإدخال</b></summary><div class="in"><ol style="margin:10px 0 0;padding-inline-start:20px;line-height:1.9">
   <li><b>مدرستي:</b> من «إعداد الجدول والفصول» افتح جدول الفصل، وانقل من ورقته في الملف المادة والمعلم لكل يوم وحصة، ثم اضغط «حفظ». الأسماء في الملف كما هي في برنامجك، فطابقها مع أسماء مدرستي إن اختلفت.</li>
   <li><b>نور:</b> من «جدول الحصص» عرّف العلاقات التدريسية (المعلم، المادة، الفصل، عدد الحصص) من ورقة «العلاقات التدريسية»، ثم ضع الحصص في جدول كل فصل من ورقة «جداول الفصول».</li>
   <li><b>aSc:</b> يُستورد في aSc Timetables من «ملف ← استيراد ← XML»، وفي البرامج التي تقبل ملفات aSc.</li></ol></div></details></div>`;
  h += `<div class="panel"><h2>أنصبة المعلمين وجودة جداولهم</h2><div class="scroll"><table class="t stack"><thead><tr><th>المعلم</th><th>التخصص</th><th>النصاب</th><th></th><th class="n">أيام</th><th class="n">فراغات</th><th class="n">انتظار</th><th class="n">حصص أخيرة</th><th>الخروج المبكر</th></tr></thead><tbody>${S.teachers.map(t => {
    const i = st.per['t:' + t.id] || { load: 0, days: 0, gaps: 0 }, mx = +t.maxWeek || 24, pc = Math.min(100, i.load / mx * 100);
    return `<tr><td>${esc(t.name)}</td><td>${esc(sById(t.spec)?.short || '')}</td><td class="n">${i.load}/${t.maxWeek || '—'}</td><td style="min-width:90px"><div class="meter"><i class="${i.load > mx ? 'over' : ''}" style="width:${pc}%"></i></div></td><td class="n">${i.days}</td><td class="n">${i.gaps}</td><td class="n">${wc[t.id] || 0}</td><td class="n">${i.last ?? 0}${t.maxLast !== '' && t.maxLast != null ? '/' + t.maxLast : ''}</td><td>${t.offDay !== '' && t.offDay != null ? esc(i.offCnt ? `${S.days[+t.offDay] || ''} بعد ${ORD[i.offEnd - 1] || i.offEnd}` : `${S.days[+t.offDay] || ''} بلا حصص`) : ''}</td></tr>`;
  }).join('')}</tbody></table></div></div>`;
  h += editLogPanel();
  h += `<div class="panel"><h2>الفصول</h2><table class="t stack"><thead><tr><th>الفصل</th><th class="n">الحصص</th><th class="n">فراغات</th></tr></thead><tbody>${S.classes.map(c => { const i = st.per['c:' + c.id] || { load: 0, gaps: 0 }; return `<tr><td>${esc(c.name)}</td><td class="n">${i.load}</td><td class="n">${i.gaps}</td></tr>`; }).join('')}</tbody></table></div>`;
  return h;
}

/* ================= الإعدادات ================= */
function vSetup() {
  const sc = S.school;
  let h = `<div class="panel"><h2>بيانات المدرسة</h2><div class="grid2">${[['name', 'اسم المدرسة'], ['term', 'الفصل الدراسي / العام'], ['principal', 'اسم مدير المدرسة'], ['deputy', 'اسم وكيل الشؤون التعليمية'], ['edu', 'إدارة التعليم (مثل: بمحافظة جدة)']].map(([k, n]) => `<label class="f"><span>${n}</span><input type="text" value="${esc(sc[k] || '')}" data-f="${k}" data-k="school"></label>`).join('')}</div><p class="hint">تظهر الأسماء في رأس الجداول المطبوعة وخانات التوقيع.</p>
   <h3 style="margin-top:16px">شعار الترويسة</h3><p class="hint">ارفع صورة الشعار الذي تستخدمه مدرستك في المطبوعات، فيظهر في رأس نموذج الانتظار والجداول المطبوعة. يُحفظ مع بيانات مدرستك فقط.</p>
   <div class="row">${logoOK(sc.logo) ? `<img src="${esc(sc.logo)}" alt="الشعار" style="height:64px;max-width:200px;object-fit:contain;background:#1b6f7a;border-radius:8px;padding:6px">` : ''}<label class="btn">${logoOK(sc.logo) ? 'تغيير الشعار' : 'رفع صورة الشعار'}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-ch="logo" hidden></label>${logoOK(sc.logo) ? '<button class="btn danger" data-act="logoDel">حذف الشعار</button>' : ''}</div></div>`;
  h += `<div class="panel"><h2>أيام الدراسة والحصص</h2><div class="grid2"><label class="f"><span>عدد أيام الدراسة</span><select data-ch="ndays">${[5, 6].map(n => `<option ${D() === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${S.days.map((d, i) => `<label class="f"><span>حصص يوم ${esc(d)}</span><input type="number" min="1" max="12" value="${S.dp[i]}" data-ch="dp" data-i="${i}"></label>`).join('')}</div>
   <div class="grid2" style="margin-top:12px"><label class="f"><span>بداية الحصة الأولى</span><input type="time" value="${esc(TM().start)}" data-f="start" data-k="times"></label><label class="f"><span>مدة الحصة (دقيقة)</span><input type="number" min="20" max="90" value="${+TM().len}" data-f="len" data-k="times"></label></div>
   <h3 style="margin-top:16px">الفُسح والصلاة${S.timeMode === 'ram' ? ' — توقيت رمضان' : ''}</h3>${TM().breaks.map((b, i) => `<div class="row" style="margin-bottom:8px"><input type="text" value="${esc(b.label)}" data-ch="brk" data-i="${i}" data-f2="label" style="flex:1 1 140px" aria-label="الاسم"><label class="row" style="gap:4px">بعد الحصة<input type="number" min="1" max="12" value="${+b.after}" data-ch="brk" data-i="${i}" data-f2="after" style="width:80px"></label><label class="row" style="gap:4px">المدة<input type="number" min="5" max="90" value="${+b.min}" data-ch="brk" data-i="${i}" data-f2="min" style="width:80px"></label><button class="btn sm danger" data-act="brkDel" data-i="${i}">حذف</button></div>`).join('')}<button class="btn sm" data-act="brkAdd">إضافة فسحة</button>
   <p class="hint" style="margin-top:10px">${ptimes().map((t, i) => `${i + 1}: <span dir="ltr">${t}</span>`).join(' · ')}</p></div>`;
  h += `<div class="panel"><h2>التوقيت</h2><label class="f" style="max-width:360px"><span>التوقيت المعتمد الآن</span><select data-ch="timeMode"><option value="" ${S.timeMode !== 'ram' ? 'selected' : ''}>التوقيت العادي</option><option value="ram" ${S.timeMode === 'ram' ? 'selected' : ''}>توقيت رمضان</option></select></label><p class="hint" style="margin-top:6px">لكل توقيت بدايته ومدة حصته وفسحه، وتُعدَّل من «أيام الدراسة والحصص» أعلاه للتوقيت المختار. التبديل يغيّر الأوقات في الجداول والمطبوعات فقط ولا يمس توزيع الحصص.</p></div>`;
  h += `<div class="panel"><h2>بدء فصل دراسي جديد</h2><p class="hint">يحفظ الجدول الحالي نسخةً باسم الفصل المنتهي، ويغيّر اسم الفصل إلى الفصل الثاني، ويصفّر سجل الانتظار وعدّاد العدالة، ويُبقي المعلمين والإسناد والجدول كما هي لتعدّلها أو تعيد التوليد. لخطط الثانوية ذات الفصلين طبّق خطة الفصل الثاني بعدها من «المواد والقاعات».</p><button class="btn" data-act="newTerm">بدء الفصل الدراسي الثاني</button></div>`;
  h += `<div class="panel"><h2>النسخ الاحتياطي</h2><p class="hint">يُحفظ عملك تلقائيًا. خذ نسخة احتياطية قبل التعديلات الكبيرة أو لنقل البيانات إلى جهاز آخر.</p><div class="row"><button class="btn pri" data-act="exp" data-k="json">تحميل نسخة احتياطية</button><button class="btn" data-act="copyJson">نسخ البيانات</button><label class="btn">استيراد نسخة<input type="file" accept=".json,application/json" data-ch="imp" hidden></label></div>
   <details class="ed" style="margin-top:12px"><summary><b>لصق بيانات منسوخة</b></summary><div class="in"><textarea id="pasteJ" rows="4" style="margin-top:10px" placeholder="ألصق هنا نص النسخة الاحتياطية"></textarea><button class="btn" data-act="pasteJ" style="margin-top:8px">استيراد</button></div></details></div>`;
  h += `<div class="panel"><h2>بيانات مدرستي</h2><p class="hint">جدول مدرسة الشيخ عبدالعزيز بن باز المتوسطة لتحفيظ القرآن الكريم — الفصل الأول 1448هـ كما في «مدرستي»: 32 معلمًا، 12 فصلًا، 420 حصة. الاستيراد يستبدل البيانات الحالية (يمكنك التراجع).</p><button class="btn pri" data-act="impSchool">استيراد بيانات مدرستي</button></div>`;
  h += `<div class="panel"><h2>البدء من جديد</h2><div class="row"><button class="btn danger" data-act="newSchool">مدرسة جديدة فارغة</button><button class="btn" data-act="loadSample">تحميل البيانات التجريبية</button></div></div>`;
  return h;
}

/* ================= التصدير ================= */
function slotsOf(kind, id, M) {
  const r = M.resIdx.get(kind + ':' + id), out = {};
  if (r == null) return out;
  const R = M.res[r];
  for (let s = 0; s < M.N; s++) if (R.occ[s] && M.pos[R.occ[s] - 1] === s) out[s] = R.occ[s] - 1;
  return out;
}
function printTable(kind, id, M) {
  const Pn = M.P, times = ptimes(), map = slotsOf(kind, id, M);
  let h = `<table><thead><tr><th>اليوم</th>${Array.from({ length: Pn }, (_, p) => `<th>${ORD[p] || p + 1}<small dir="ltr">${times[p]}</small></th>`).join('')}</tr></thead><tbody>`;
  S.days.forEach((dn, d) => {
    h += `<tr><th>${esc(dn)}</th>`;
    for (let p = 0; p < Pn; p++) {
      const s = d * Pn + p;
      if (p >= M.dp[d]) { h += '<td class="x"></td>'; continue; }
      if (map[s] == null) {
        const r = M.resIdx.get(kind + ':' + id); const v = r != null ? M.res[r].occ[s] : 0;
        if (v) continue; h += '<td></td>'; continue;
      }
      const ci = map[s], L = lessonOf(M)(ci), c = M.cards[ci];
      const a = sById(L.subject)?.name || '', b = kind === 'c' ? (tById(L.teacher)?.name || (L.classes.length > 1 ? 'لكل الفصول' : 'شاغر')) : kind === 't' ? cNames(L.classes) : cNames(L.classes) + ' — ' + shortT(L.teacher);
      h += `<td colspan="${c.len}" style="background:${esc(subjColor(L.subject))}22;border-top:3px solid ${esc(subjColor(L.subject))}"><b>${esc(a)}</b><small>${esc(b)}</small></td>`;
    }
    h += '</tr>';
  });
  return h + '</tbody></table>';
}
function printDoc(title, pages) {
  const sc = S.school;
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@page{size:A4 landscape;margin:12mm}body{font-family:"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif;color:#111;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{page-break-after:always;padding:8px}.pg:last-child{page-break-after:auto}header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #27348b;padding-bottom:6px;margin-bottom:10px}
h1{font-size:22px;margin:0}h2{font-size:15px;margin:0;color:#444;font-weight:500}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #999;padding:6px 4px;text-align:center;font-size:13px;height:52px;vertical-align:middle}
thead th{background:#eef0f8}th small,td small{display:block;font-size:11px;color:#444;font-weight:400}td b{display:block;font-size:13px}td.x{background:#eee}tbody th{background:#eef0f8;width:80px}
.sig{display:flex;justify-content:space-between;margin-top:22px;font-size:14px}.sig div{min-width:220px}.note{font-size:12px;color:#555;margin-top:8px}
@media screen{body{background:#f3f3f3}.pg{background:#fff;max-width:1100px;margin:16px auto;box-shadow:0 1px 6px #0002;padding:20px}.tip{max-width:1100px;margin:16px auto;background:#27348b;color:#fff;padding:10px 16px;border-radius:8px}}@media print{.tip{display:none}}
</style></head><body><div class="tip">لطباعة الملف أو حفظه PDF: اضغط Ctrl+P (أو مشاركة ← طباعة على الجوال).</div>${pages.map(p => `<section class="pg"><header><div style="display:flex;gap:12px;align-items:center">${logoOK(sc.logo) ? `<img src="${esc(sc.logo)}" alt="" style="height:52px;max-width:150px;object-fit:contain;background:#1b6f7a;border-radius:6px;padding:4px">` : ''}<div><h1>${esc(p.title)}</h1><h2>${esc(sc.name || '')}${sc.term ? ' — ' + esc(sc.term) : ''}</h2></div></div><h2>${esc(p.sub || '')}</h2></header>${p.body}<div class="sig"><div>وكيل الشؤون التعليمية: ${esc(sc.deputy || '....................')}</div><div>مدير المدرسة: ${esc(sc.principal || '....................')}</div></div></section>`).join('')}</body></html>`;
}
function masterHTML(M, kind) {
  const Pn = M.P, list = kind === 't' ? S.teachers : S.classes;
  let h = `<table style="font-size:11px"><thead><tr><th rowspan="2" style="width:110px">${kind === 't' ? 'المعلم' : 'الفصل'}</th>${S.days.map(d => `<th colspan="${Pn}">${esc(d)}</th>`).join('')}</tr><tr>${S.days.map(() => Array.from({ length: Pn }, (_, p) => `<th>${p + 1}</th>`).join('')).join('')}</tr></thead><tbody>`;
  list.forEach(e => {
    const r = M.resIdx.get(kind + ':' + e.id), R = r != null ? M.res[r] : null;
    h += `<tr><th style="font-size:12px">${esc(e.name)}</th>`;
    for (let s = 0; s < M.N; s++) { const v = R ? R.occ[s] : 0; if (!v) { h += '<td style="height:26px"></td>'; continue; } const L = lessonOf(M)(v - 1); h += `<td style="height:26px;font-size:11px;background:${esc(subjColor(L.subject))}30">${esc(kind === 't' ? cNames(L.classes) : (sById(L.subject)?.short || ''))}</td>`; }
    h += '</tr>';
  });
  return h + '</tbody></table>';
}
/* سجل توزيع الانتظار اليومي — نموذج رقم (7)، رمز (و.ت.ع.ن – 01 – 01) */
const ARD = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function hijri(str) {
  if (!str) return '';
  try { const [y, m, d] = str.split('-').map(Number); return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(new Date(y, m - 1, d)).replace(/\s*هـ$/, '') + 'هـ'; }
  catch (e) { return ''; }
}
function clsSplit(n) { const m = String(n || '').match(/^(.*?)[\s/]*(\d+)$/); return m && m[1] ? `${m[1].trim()} / ${ARD(m[2])}` : String(n || '/'); }
const logoOK = v => typeof v === 'string' && /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(v);
function waitForm(e) {
  const sc = S.school, d = e && e.day >= 0 ? e.day : -1, np = d >= 0 ? (S.dp[d] || 7) : 7;
  const groups = [], seen = {};
  (e && e.rows || []).forEach(r => { if (!seen[r.absent]) { seen[r.absent] = { absent: r.absent, rows: [] }; groups.push(seen[r.absent]); } seen[r.absent].rows.push(r); });
  while (!groups.length || groups.length % 4) groups.push(null);
  const dots = '........................................', sdots = '...............', BLANKDATE = '<span class="bd"><i></i><b>/</b><i></i><b>/</b><i>١٤٤</i><b>هـ</b></span>';
  const dayTxt = d >= 0 ? `<b>${esc(S.days[d] || '')}</b>` : sdots, dateTxt = e && e.date ? `<b>${esc(hijri(e.date))}</b>` : BLANKDATE;
  const block = g => {
    const rows = Array.from({ length: np }, (_, p) => {
      const r = g && g.rows.find(x => x.p === p);
      return `<tr><td class="c">${ARD(p + 1)}</td><td class="c">${r ? esc(clsSplit(cNames(r.classes))) : '/'}</td><td>${r ? esc(sById(r.subject)?.name || '') : ''}</td><td>${r ? esc(tById(r.sub)?.name || '') : ''}</td><td></td><td></td><td></td></tr>`;
    }).join('');
    return `<div class="blk"><p>إخواني المعلمين / نظرًا لغياب الزميل: ${g ? `<b>${esc(tById(g.absent)?.name || '')}</b>` : dots}</p>
      <p>هذا اليوم: ${g ? dayTxt : sdots} الموافق: ${g ? dateTxt : BLANKDATE} أمل تسديد مكانه حسب الجدول الموضح والتوقيع بالعلم.. ولكم جزيل الشكر</p>
      <table><colgroup><col style="width:6%"><col style="width:11%"><col style="width:15%"><col style="width:21%"><col style="width:23%"><col style="width:12%"><col style="width:12%"></colgroup>
      <thead><tr><th>الحصة</th><th>الفصل</th><th>المادة</th><th>المعلم المنتظر</th><th>ما تم تنفيذه في حصة الانتظار</th><th>التوقيع</th><th>ملحوظات</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  const pages = []; for (let i = 0; i < groups.length; i += 4) pages.push(groups.slice(i, i + 4));
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>سجل توزيع الانتظار اليومي</title><style>
@page{size:A4 portrait;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#eee}
.pg{width:210mm;height:297mm;margin:0 auto;background:#fff;position:relative;overflow:hidden;page-break-after:always;padding:0 11mm}.pg:last-child{page-break-after:auto}
.band{margin:0 -11mm;height:25mm;background:linear-gradient(90deg,#1b6f7a,#14646f);color:#fff;display:flex;justify-content:space-between;align-items:center;padding:0 12mm;border-bottom-left-radius:14mm;border-bottom-right-radius:14mm}
.band .r b{display:block;font-size:17px;letter-spacing:.5px}.band .r span{font-size:10px;opacity:.85}.band .l{font-size:12.5px;line-height:1.55;text-align:right}
.sch{width:115mm;margin:-3mm auto 0;background:#fff;border:1.5px solid #1b6f7a;border-top:0;border-radius:0 0 4mm 4mm;text-align:center;padding:2.5mm 3mm;font-size:13px;font-weight:700;position:relative}
.code{display:flex;justify-content:space-between;font-size:10.5px;margin:5mm 0 2mm;color:#222}
.blk{margin-top:2.6mm}.blk p{margin:0 0 1mm;font-size:11px;font-weight:600}.blk p b{font-weight:700;border-bottom:1px dotted #555;padding:0 3px}.bd i,.bd b{display:inline-block;font-style:normal;border:0!important;padding:0!important}.bd i{min-width:7mm;text-align:center}.bd b{margin:0 1px}
table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #222;font-size:10.5px;height:5.6mm;padding:0 3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
th{background:#e9eef0;font-weight:700;height:6mm}td.c{text-align:center}
.foot{position:absolute;bottom:13mm;right:11mm;left:11mm;display:flex;justify-content:space-between;font-size:11.5px;font-weight:600}
.wave{position:absolute;bottom:0;left:0;right:0;height:8mm;background:linear-gradient(90deg,#2aa79b,#57b8e3);border-top-left-radius:60% 100%;border-top-right-radius:40% 70%}
.tip{max-width:210mm;margin:10px auto;background:#1b6f7a;color:#fff;padding:8px 14px;border-radius:8px;font-size:14px}@media print{.tip{display:none}body{background:#fff}.pg{margin:0}}
</style></head><body><div class="tip">للطباعة أو الحفظ PDF: اضغط Ctrl+P، وعلى الجوال: مشاركة ← طباعة. اختر حجم A4 بدون هوامش.</div>
${pages.map(pg => `<section class="pg"><div class="band"><div class="r">${logoOK(sc.logo) ? `<img src="${esc(sc.logo)}" alt="" style="height:17mm;max-width:60mm;object-fit:contain;display:block">` : '<b>وزارة التعليم</b><span>Ministry of Education</span>'}</div><div class="l">الإدارة العامة للتعليم ${esc(sc.edu || 'بمنطقة ..................')}</div></div>
<div class="sch">${esc(sc.name || 'اسم المدرسة')}</div>
<div class="code"><span>رقم النموذج (٧) اسم النموذج: سجل توزيع الانتظار اليومي</span><span>رمز النموذج: (و.ت.ع.ن – ٠١ – ٠١)</span></div>
${pg.map(block).join('')}
<div class="foot"><span>وكيل الشؤون التعليمية / ${esc(sc.deputy || '..............................')}</span><span>التوقيع: ..............................</span></div><div class="wave"></div></section>`).join('')}</body></html>`;
}
async function saveFile(name, data) {
  if (!DL) { // خارج Claude (مثل Netlify): تحميل مباشر من المتصفح
    try {
      const ext = (name.split('.').pop() || '').toLowerCase();
      const type = { html: 'text/html;charset=utf-8', json: 'application/json;charset=utf-8', csv: 'text/csv;charset=utf-8', xml: 'application/xml;charset=utf-8', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }[ext] || 'application/octet-stream';
      const blob = new Blob([typeof data === 'string' && ext === 'csv' && data.charCodeAt(0) !== 0xFEFF ? '\uFEFF' + data : data], { type });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toast('تم تنزيل الملف');
    } catch (e) { toast('تعذّر التحميل'); }
    return;
  }
  try { await DL.save({ filename: name, data }); toast('تم تجهيز الملف'); }
  catch (e) { toast(e && e.code === 'declined' ? 'أُلغي التحميل' : e && e.code === 'host_unavailable' ? 'افتح الصفحة في المتصفح لحفظ الملفات' : 'تعذّر التحميل'); }
}
function loadXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = () => window.XLSX ? res(window.XLSX) : rej(); s.onerror = rej; document.head.appendChild(s); });
  return load('xlsx.full.min.js').catch(() => load('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'));
}
function masterAOA(M, kind) {
  const Pn = M.P, list = kind === 't' ? S.teachers : S.classes;
  const head = [kind === 't' ? 'المعلم' : 'الفصل']; S.days.forEach(d => { for (let p = 0; p < Pn; p++) head.push(d + ' ' + (p + 1)); });
  const rows = [head];
  list.forEach(e => {
    const r = M.resIdx.get(kind + ':' + e.id), R = r != null ? M.res[r] : null, row = [e.name];
    for (let s = 0; s < M.N; s++) { const v = R ? R.occ[s] : 0; if (!v) { row.push(''); continue; } const L = lessonOf(M)(v - 1); row.push((sById(L.subject)?.short || '') + ' - ' + (kind === 't' ? cNames(L.classes) : shortT(L.teacher))); }
    rows.push(row);
  });
  return rows;
}
/* ملف aSc Timetables XML القياسي (حصة واحدة لكل بطاقة) */
function ascXML(M) {
  const x = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
  const Dn = S.days.length, dayStr = d => Array.from({ length: Dn }, (_, i) => i === d ? '1' : '0').join('');
  const t24 = m => Math.floor(m / 60) + ':' + pad(m % 60);
  const [h0, m0] = String(TM().start || '07:00').split(':').map(Number); let t = h0 * 60 + m0; const per = [];
  for (let p = 0; p < M.P; p++) { const a = t; t += +TM().len || 45; per.push(`<period name="${p + 1}" short="${p + 1}" period="${p + 1}" starttime="${t24(a)}" endtime="${t24(t)}"/>`); (TM().breaks || []).filter(b => +b.after === p + 1).forEach(b => t += +b.min || 0); }
  const lessons = [], cards = [];
  S.lessons.forEach(l => {
    const keys = Object.keys(S.tt).filter(k => k.split('#')[0] === l.id);
    lessons.push(`<lesson id="${x(l.id)}" classids="${x(l.classes.join(','))}" subjectid="${x(l.subject)}" periodspercard="1" periodsperweek="${(+l.per).toFixed(1)}" teacherids="${x(l.teacher || '')}" classroomids="${x(l.room || '')}" groupids="${x(l.classes.map(c => 'g_' + c).join(','))}" capacity="*" seminargroup="" termsdefid="T1" weeksdefid="W1" daysdefid="D0" partner_id=""/>`);
    keys.forEach(k => { const s0 = S.tt[k], ci = M.byKey.get(k), len = ci != null ? M.cards[ci].len : 1; for (let q = 0; q < len; q++) { const s = s0 + q, d = (s / M.P) | 0, p = s % M.P; cards.push(`<card lessonid="${x(l.id)}" classroomids="${x(l.room || '')}" period="${p + 1}" weeks="1" terms="1" days="${dayStr(d)}"/>`); } });
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<timetable importtype="database" options="idprefix:NSQ,daynumbering1" displayname="${x(S.school.name || 'Nasaq')}">
<periods options="canadd,export:silent" columns="period,name,short,starttime,endtime">${per.join('')}</periods>
<daysdefs options="canadd,select,export:silent" columns="id,days,name,short"><daysdef id="D0" name="كل يوم" short="X" days="${Array.from({ length: Dn }, (_, i) => dayStr(i)).join(',')}"/>${S.days.map((dn, d) => `<daysdef id="D${d + 1}" name="${x(dn)}" short="${x(dn.slice(0, 2))}" days="${dayStr(d)}"/>`).join('')}</daysdefs>
<weeksdefs options="canadd,select,export:silent" columns="id,weeks,name,short"><weeksdef id="W1" name="كل أسبوع" short="All" weeks="1"/></weeksdefs>
<termsdefs options="canadd,select,export:silent" columns="id,terms,name,short"><termsdef id="T1" name="${x(S.school.term || 'الفصل الدراسي')}" short="T" terms="1"/></termsdefs>
<subjects options="canadd,export:silent" columns="id,name,short,partner_id">${S.subjects.map(s => `<subject id="${x(s.id)}" name="${x(s.name)}" short="${x(s.short || s.name)}" partner_id=""/>`).join('')}</subjects>
<teachers options="canadd,export:silent" columns="id,firstname,lastname,name,short,gender,color,email,mobile,partner_id">${S.teachers.map(t => { const w = t.name.trim().split(/\s+/); return `<teacher id="${x(t.id)}" firstname="${x(w[0] || '')}" lastname="${x(w.slice(1).join(' '))}" name="${x(t.name)}" short="${x(shortT(t.id))}" gender="M" color="" email="" mobile="" partner_id=""/>`; }).join('')}</teachers>
<buildings options="canadd,export:silent" columns="id,name,partner_id"></buildings>
<classrooms options="canadd,export:silent" columns="id,name,short,capacity,buildingid,partner_id">${S.rooms.map(r => `<classroom id="${x(r.id)}" name="${x(r.name)}" short="${x(r.name)}" capacity="*" buildingid="" partner_id=""/>`).join('')}</classrooms>
<grades options="canadd,export:silent" columns="grade,name,short">${[...new Set(S.classes.map(c => gradeNum(c.grade)).filter(Boolean))].map(g => `<grade name="${g}" short="${g}" grade="${g}"/>`).join('')}</grades>
<classes options="canadd,export:silent" columns="id,name,short,classroomids,teacherid,grade,partner_id">${S.classes.map(c => `<class id="${x(c.id)}" name="${x(c.name)}" short="${x(c.name)}" teacherid="" classroomids="" grade="${gradeNum(c.grade) || ''}" partner_id=""/>`).join('')}</classes>
<groups options="canadd,export:silent" columns="id,classid,name,entireclass,divisiontag,studentcount,studentids">${S.classes.map(c => `<group id="g_${x(c.id)}" name="الفصل كاملًا" classid="${x(c.id)}" studentids="" entireclass="true" divisiontag="0" studentcount=""/>`).join('')}</groups>
<students options="canadd,export:silent" columns="id,classid,name,number,email,mobile,partner_id,firstname,lastname"></students>
<studentsubjects options="canadd,export:silent" columns="studentid,subjectid,seminargroup,importance,alternatefor_subjectid"></studentsubjects>
<lessons options="canadd,export:silent" columns="id,classids,groupids,studentids,subjectid,periodspercard,periodsperweek,teacherids,classroomids,buildingids,termsdefid,weeksdefid,daysdefid,capacity,seminargroup,partner_id">${lessons.join('')}</lessons>
<cards options="canadd,export:silent" columns="lessonid,period,days,weeks,terms,classroomids">${cards.join('')}</cards>
</timetable>`;
}
async function doExport(k) {
  const M = model(), nm = (S.school.name || 'المدرسة').replace(/[^\p{L}\p{N} _.-]/gu, '').trim() || 'school';
  if (k === 'cls') return saveFile(`جداول الفصول ${nm}.html`, printDoc('جداول الفصول', S.classes.map(c => ({ title: 'جدول الفصل ' + c.name, sub: '', body: printTable('c', c.id, M) }))));
  if (k === 'tea') { const ld = loads(); return saveFile(`جداول المعلمين ${nm}.html`, printDoc('جداول المعلمين', S.teachers.map(t => ({ title: 'جدول المعلم: ' + t.name, sub: `${sById(t.spec)?.name || ''} — النصاب ${ld[t.id] || 0}${(() => { const o = offInfo(t, TT.stats(M).per['t:' + t.id]); return o ? ' — الخروج المبكر: ' + o.replace(' (غير متتالية من البداية)', '') : ''; })()}`, body: printTable('t', t.id, M) })))); }
  if (k === 'master') return saveFile(`الجدول العام ${nm}.html`, printDoc('الجدول العام', [{ title: 'الجدول العام للمعلمين', body: masterHTML(M, 't') }, { title: 'الجدول العام للفصول', body: masterHTML(M, 'c') }]));
  if (k === 'json') return saveFile(`نسخة احتياطية ${nm} ${todayStr()}.json`, JSON.stringify(S, null, 1));
  if (k === 'csv') {
    const rows = masterAOA(M, 't'); const csv = '﻿' + rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    return saveFile(`الجدول العام ${nm}.csv`, csv);
  }
  if (k === 'madrasati' || k === 'noor') {
    toast('جارٍ تجهيز الملف…');
    let X; try { X = await loadXLSX(); } catch (e) { toast('تعذّر تحميل مكتبة Excel'); return; }
    const wb = X.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] };
    const sheetName = (n) => { let b = String(n).replace(/[\\/?*[\]:]/g, '-').slice(0, 28), sn = b, q = 2; while (wb.SheetNames.includes(sn)) sn = b + ' ' + q++; return sn; };
    const add = (aoa, name, widths) => { const ws = X.utils.aoa_to_sheet(aoa); ws['!cols'] = (widths || []).map(w => ({ wch: w })); X.utils.book_append_sheet(wb, ws, sheetName(name)); };
    const times = ptimes(), GN = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];
    const stage = /متوسط/.test((S.plan && S.plan.title) || S.school.name) ? ' المتوسط' : /ثانوي/.test((S.plan && S.plan.title) || S.school.name) ? ' الثانوي' : /ابتدائ/.test((S.plan && S.plan.title) || S.school.name) ? ' الابتدائي' : '';
    const gradeName = c => { const g = gradeNum(c.grade); return g ? 'الصف ' + GN[g - 1] + stage : String(c.grade || ''); };
    const section = c => { const m = String(c.name).match(/(\d+)\s*$/); return m ? +m[1] : c.name; };
    const sysN = id => { const x = sById(id); return x ? (x.sysName || x.name) : ''; };
    const cellOf = (c, s) => { const r = M.resIdx.get('c:' + c.id), v = r != null ? M.res[r].occ[s] : 0; if (!v) return null; return lessonOf(M)(v - 1); };
    const classGrid = (c, withTeacher) => {
      const aoa = [['اليوم / الحصة'].concat(Array.from({ length: M.P }, (_, p) => `${ORD[p] || p + 1} (${times[p]})`))];
      S.days.forEach((dn, d) => { const row = [dn]; for (let p = 0; p < M.P; p++) { if (p >= M.dp[d]) { row.push(''); continue; } const L = cellOf(c, d * M.P + p); row.push(L ? sysN(L.subject) + (withTeacher ? ' - ' + (tById(L.teacher)?.name || (L.classes.length > 1 ? 'مشتركة' : 'شاغر')) : '') : ''); } aoa.push(row); });
      return aoa;
    };
    if (k === 'madrasati') {
      // ورقة قائمة: سطر لكل حصة بالترتيب الذي تُدخل به في مدرستي
      const flat = [['الفصل', 'الصف', 'رقم الفصل', 'اليوم', 'الحصة', 'المادة', 'المعلم']];
      S.classes.forEach(c => S.days.forEach((dn, d) => { for (let p = 0; p < M.dp[d]; p++) { const L = cellOf(c, d * M.P + p); if (L) flat.push([c.name, gradeName(c), section(c), dn, p + 1, sysN(L.subject), tById(L.teacher)?.name || '']); } }));
      S.classes.forEach(c => add(classGrid(c, true), c.name, [14].concat(Array(M.P).fill(30))));
      add(flat, 'كل الحصص (قائمة)', [10, 18, 10, 10, 7, 30, 28]);
      return saveFile(`مدرستي - جداول الفصول ${nm}.xlsx`, new Uint8Array(X.write(wb, { bookType: 'xlsx', type: 'array' })));
    }
    // نور: العلاقات التدريسية + الأنصبة + جداول الفصول
    const rel = [['م', 'اسم المعلم', 'التخصص', 'المادة', 'الصف', 'الفصل', 'عدد الحصص الأسبوعية']]; let i = 0;
    S.lessons.slice().sort((a, b) => (tById(a.teacher)?.name || 'ي').localeCompare(tById(b.teacher)?.name || 'ي', 'ar') || S.classes.findIndex(c => c.id === a.classes[0]) - S.classes.findIndex(c => c.id === b.classes[0])).forEach(l => {
      l.classes.forEach(cid => { const c = cById(cid); if (!c) return; rel.push([++i, tById(l.teacher)?.name || (l.classes.length > 1 ? 'حصة مشتركة' : 'شاغر'), sysN(tById(l.teacher)?.spec), sysN(l.subject), gradeName(c), section(c), +l.per]); });
    });
    add(rel, 'العلاقات التدريسية', [5, 30, 22, 30, 20, 8, 12]);
    const ld = loads();
    add([['م', 'اسم المعلم', 'التخصص', 'النصاب الأسبوعي']].concat(S.teachers.map((t, j) => [j + 1, t.name, sysN(t.spec), ld[t.id] || 0])), 'أنصبة المعلمين', [5, 30, 24, 14]);
    const all = []; S.classes.forEach(c => { all.push([`${gradeName(c)} — الفصل ${section(c)} (${c.name})`]); classGrid(c, true).forEach(r => all.push(r)); all.push([]); });
    add(all, 'جداول الفصول', [14].concat(Array(M.P).fill(30)));
    return saveFile(`نور - العلاقات التدريسية والجداول ${nm}.xlsx`, new Uint8Array(X.write(wb, { bookType: 'xlsx', type: 'array' })));
  }
  if (k === 'viewer') return saveFile(`الجداول الدراسية ${nm}.html`, viewerHTML());
  if (k === 'asc') return saveFile(`aSc - ${nm}.xml`, ascXML(M));
  if (k === 'xlsx') {
    toast('جارٍ تجهيز ملف Excel…');
    let X; try { X = await loadXLSX(); } catch (e) { toast('تعذّر تحميل مكتبة Excel — جرّب CSV'); return; }
    const wb = X.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] };
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(masterAOA(M, 't')), 'العام - المعلمون');
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(masterAOA(M, 'c')), 'العام - الفصول');
    const st = TT.stats(M), ld = loads(), wc = waitCounts();
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['المعلم', 'التخصص', 'النصاب', 'الحد', 'أيام', 'فراغات', 'انتظار']].concat(S.teachers.map(t => { const i = st.per['t:' + t.id] || {}; return [t.name, sById(t.spec)?.name || '', ld[t.id] || 0, +t.maxWeek || '', i.days || 0, i.gaps || 0, wc[t.id] || 0]; }))), 'الأنصبة');
    S.classes.forEach(c => {
      const map = slotsOf('c', c.id, M), aoa = [['اليوم'].concat(ptimes().map((t, p) => (ORD[p] || p + 1) + ' ' + t))];
      S.days.forEach((dn, d) => { const row = [dn]; for (let p = 0; p < M.P; p++) { const s = d * M.P + p; let ci = map[s]; if (ci == null) { const r = M.resIdx.get('c:' + c.id), v = r != null ? M.res[r].occ[s] : 0; ci = v ? v - 1 : null; } if (ci == null) { row.push(''); continue; } const L = lessonOf(M)(ci); row.push((sById(L.subject)?.name || '') + ' - ' + (tById(L.teacher)?.name || '')); } aoa.push(row); });
      let sn = ('فصل ' + c.name).replace(/[\\/?*[\]:]/g, '-').slice(0, 28), base = sn, q = 2;
      while (wb.SheetNames.includes(sn)) sn = base + ' ' + q++;
      X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(aoa), sn);
    });
    const buf = X.write(wb, { bookType: 'xlsx', type: 'array' });
    return saveFile(`جداول ${nm}.xlsx`, new Uint8Array(buf));
  }
}

/* ================= النوافذ ================= */
let onYes = null;
function modal(html) { $('#mbox').innerHTML = html; $('#modal').classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); onYes = null; }
function ask(msg, yes, label) { onYes = yes; modal(`<p style="font-size:17px;margin-top:0">${esc(msg)}</p><div class="row"><button class="btn acc" data-act="myes">${esc(label || 'تأكيد')}</button><button class="btn" data-act="mclose">إلغاء</button></div>`); }

/* ================= تعديل البيانات ================= */
const coll = k => ({ teachers: S.teachers, classes: S.classes, subjects: S.subjects, rooms: S.rooms, lessons: S.lessons }[k]);
const NUMF = new Set(['per', 'maxWeek', 'maxDay', 'maxConsec', 'len']);
function setField(t) {
  const k = t.dataset.k, f = t.dataset.f, id = t.dataset.id;
  let v = t.type === 'checkbox' ? t.checked : t.value;
  if (f === 'maxLast') v = String(v).trim() === '' ? '' : Math.max(0, parseInt(v, 10) || 0);
  else if (NUMF.has(f) || (k === 'subs' && f === 'maxDay')) v = Math.max(0, parseInt(v, 10) || 0);
  if (f === 'name' && typeof v === 'string' && !v.trim()) { toast('الاسم مطلوب'); render(); return; }
  commit(() => {
    const o = k === 'school' ? S.school : k === 'times' ? TM() : k === 'subs' ? S.subs : byId(coll(k), id);
    if (!o) return;
    const old = o[f]; o[f] = v;
    if (k === 'subjects' && (f === 'per' || f === 'double')) S.lessons.forEach(l => { if (l.subject === id && l.classes.length === 1 && (f === 'double' || +l.per === +old)) l[f] = v; });
  }, true);
}
function remap(oldP, newP, newD) {
  const m = s => { const d = (s / oldP) | 0, p = s % oldP; return p < newP && d < newD ? d * newP + p : -1; };
  for (const k in S.tt) { const n = m(S.tt[k]); if (n < 0) delete S.tt[k]; else S.tt[k] = n; }
  S.teachers.concat(S.classes, S.subjects).forEach(o => { o.un = (o.un || []).map(m).filter(x => x >= 0); });
  S.versions.forEach(v => { for (const k in v.tt) { const n = m(v.tt[k]); if (n < 0) delete v.tt[k]; else v.tt[k] = n; } });
}
function newTeacher(name, spec) { return { id: 't' + uid(), name, spec: spec || '', maxWeek: 24, maxDay: 6, maxConsec: 4, offDay: '', un: [] }; }

const A = {
  tab(b) { UI.tab = b.dataset.k; UI.sel = null; try { history.replaceState(null, '', '#' + UI.tab); } catch (e) { } render(); scrollTo(0, 0); },
  undo() { if (!undoStack.length) return; S = migrate(JSON.parse(undoStack.pop())); ver++; UI.sel = null; scheduleSave(); render(); toast('تم التراجع'); },
  ttmode(b) { UI.ttMode = b.dataset.k; UI.sel = null; render(); },
  mm(b) { UI.mm = b.dataset.k; render(); },
  entnav(b) { const l = entities(UI.ttMode); if (!l.length) return; const i = l.findIndex(x => x[0] === curEnt()); UI.ent[UI.ttMode] = l[(i + +b.dataset.d + l.length) % l.length][0]; render(); },
  openEnt(b) { UI.tab = 'tt'; UI.ttMode = b.dataset.k; UI.ent[b.dataset.k] = b.dataset.id; UI.sel = null; render(); scrollTo(0, 0); },
  cell(b) { tapCell(+b.dataset.s); },
  mcell(b) { tapCell(+b.dataset.s, +b.dataset.r); },
  pick(b) { UI.sel = UI.sel === b.dataset.k ? null : b.dataset.k; render(); },
  desel() { UI.sel = null; render(); },
  lock() { const k = UI.sel; commit(() => { if (S.locks[k]) delete S.locks[k]; else S.locks[k] = 1; }, true); },
  unplace() { const k = UI.sel; commit(() => { delete S.tt[k]; delete S.locks[k]; }); },
  gen() { runSolve({ ms: UI.genOpt.ms, fromCurrent: UI.genOpt.mode === 'improve' }); },
  stop() { if (worker) { worker.terminate(); const r = worker._res; worker = null; r && r(null); toast('أُوقف التوليد'); } },
  clearTT() { ask('مسح كل الحصص غير المثبّتة من الجدول؟', () => commit(() => { const n = {}; for (const k in S.locks) if (S.tt[k] != null) n[k] = S.tt[k]; S.tt = n; })); },
  wreset() { commit(() => { S.weights = Object.assign({}, TT.DEFW); }); },
  verSave() { const n = ($('#verName')?.value || '').trim() || ('نسخة ' + (S.versions.length + 1)); commit(() => { S.versions.unshift({ id: uid(), name: n, at: Date.now(), tt: Object.assign({}, S.tt), locks: Object.assign({}, S.locks) }); S.versions = S.versions.slice(0, 8); }); toast('حُفظت النسخة'); },
  verLoad(b) { const v = byId(S.versions, b.dataset.id); if (v) { commit(() => { S.tt = Object.assign({}, v.tt); S.locks = Object.assign({}, v.locks); }); toast('استُعيدت النسخة'); } },
  verDel(b) { commit(() => { S.versions = S.versions.filter(v => v.id !== b.dataset.id); }); },
  tog(b, e) { const id = b.dataset.id; setTimeout(() => { const d = b.parentElement; if (d.open) UI.open.add(id); else UI.open.delete(id); }, 0); },
  un(b) { const o = byId(coll(b.dataset.k), b.dataset.id), s = +b.dataset.s; commit(() => { const st = new Set(o.un || []); st.has(s) ? st.delete(s) : st.add(s); o.un = [...st]; }, true); },
  unPer(b) {
    const o = sById(b.dataset.id), Pn = P(); if (!o) return;
    commit(() => {
      const st = new Set(o.un || []), cells = [];
      S.dp.forEach((n, d) => { if (b.dataset.w === 'first') cells.push(d * Pn); else for (let p = Math.max(0, n - 2); p < n; p++) cells.push(d * Pn + p); });
      const on = cells.every(c => st.has(c)); cells.forEach(c => on ? st.delete(c) : st.add(c)); o.un = [...st];
    }, true);
  },
  dpostAdd() { commit(() => { dutyInit().posts.push({ id: 'p' + uid(), name: 'موقع جديد', kind: 'break', after: 3, need: 1 }); }); },
  dpostDel(b) { commit(() => { const Dt = dutyInit(), p = Dt.posts.splice(+b.dataset.i, 1)[0]; if (p) Object.keys(Dt.plan).forEach(k => { if (k.endsWith('|' + p.id)) delete Dt.plan[k]; }); }); },
  dexempt(b) { const id = b.dataset.id; commit(() => { const Dt = dutyInit(); Dt.exempt = Dt.exempt.includes(id) ? Dt.exempt.filter(x => x !== id) : Dt.exempt.concat(id); }); },
  dutyGen() { commit(() => { dutyGenerate(); }); toast('وُزّعت المناوبة'); },
  dutyPrint() { saveFile(`جدول المناوبة والإشراف ${S.school.name || ''}.html`, dutyPrintHTML()); },
  async verDiff(b) { const v = byId(S.versions, b.dataset.id); if (!v) return; const ch = changeNotices(v), n = Object.keys(ch).length; if (!n) { toast('لا يوجد فرق بين النسخة والجدول الحالي'); return; } await saveFile(`إشعارات تعديل الجدول ${todayStr()}.html`, noticesHTML(v, ch)); toast(`إشعارات لـ ${n} معلمًا تغيّر جدولهم`); },
  survey() { saveFile('نماذج رغبات المعلمين.html', surveyHTML()); },
  waitRep() { saveFile(`تقرير الانتظار ${UI.repFrom} - ${UI.repTo || todayStr()}.html`, waitReportHTML(UI.repFrom, UI.repTo)); },
  async waMsg() {
    const p = UI.plan; if (!p) return; const txt = waitMessage(p);
    try { await navigator.clipboard.writeText(txt); toast('نُسخت الرسالة — الصقها في مجموعة المعلمين'); }
    catch (e) { modal(`<h2>رسالة الانتظار</h2><p class="hint">انسخ النص والصقه في مجموعة المعلمين.</p><textarea id="waTxt" rows="10" style="font-size:14px">${esc(txt)}</textarea><div class="row" style="margin-top:12px"><button class="btn" data-act="mclose">إغلاق</button></div>`); const ta = $('#waTxt'); if (ta) { ta.focus(); ta.select(); } }
  },
  newTerm() {
    ask('بدء الفصل الدراسي الثاني؟ سيُحفظ الجدول الحالي نسخةً ويُصفَّر سجل الانتظار.', () => commit(() => {
      S.versions.unshift({ id: uid(), name: 'جدول ' + (S.school.term || 'الفصل المنتهي'), at: Date.now(), tt: Object.assign({}, S.tt), locks: Object.assign({}, S.locks) }); S.versions = S.versions.slice(0, 8);
      const t = S.school.term || ''; S.school.term = /الأول/.test(t) ? t.replace('الأول', 'الثاني') : (t ? t + ' — الفصل الثاني' : 'الفصل الدراسي الثاني');
      S.subs.log = []; S.subs.base = {}; if (S.plan && S.plan.term != null) S.plan.term = 1;
    }), 'ابدأ');
  },
  editNotice() { const e = UI.lastEdit; if (!e) return; const ch = changeNotices({ tt: e.before }); const only = {}; e.teachers.forEach(t => { if (ch[t]) only[t] = ch[t]; }); if (!Object.keys(only).length) { toast('لا يوجد ما يُطبع'); return; } closeModal(); saveFile(`إشعارات تعديل ${todayStr()}.html`, noticesHTML({ name: 'الجدول قبل التعديل' }, only)); },
  editLogPrint() { const L = (S.editLog || []).slice().reverse(); saveFile('سجل التعديلات اليدوية.html', printDoc('سجل التعديلات اليدوية', [{ title: 'سجل التعديلات اليدوية على الجدول', sub: S.school.term || '', body: `<table><thead><tr><th style="width:16%">التاريخ</th><th style="width:14%">النوع</th><th>التعديلات</th></tr></thead><tbody>${L.map(e => `<tr><td>${esc(new Date(e.at).toLocaleString('ar-SA-u-ca-islamic-umalqura-nu-latn', { dateStyle: 'short', timeStyle: 'short' }))}</td><td>${esc(KINDN[e.kind] || '')}</td><td style="text-align:start;font-size:12px">${e.lines.map(esc).join('<br>')}</td></tr>`).join('')}</tbody></table>` }]).replace('height:52px', 'height:auto')); },
  editLogClear() { ask('مسح سجل التعديلات اليدوية؟', () => commit(() => { S.editLog = []; }), 'مسح'); },
  logoDel() { commit(() => { delete S.school.logo; }, true); toast('حُذف الشعار'); },
  lastAll() { const v = parseInt(($('#lastAll')?.value || ''), 10); if (!(v >= 0)) { toast('أدخل عددًا'); return; } commit(() => { S.teachers.forEach(t => { t.maxLast = v; }); }); toast(`حُدّد ${v} حصص أخيرة كحد أقصى لكل المعلمين`); },
  lastNone() { commit(() => { S.teachers.forEach(t => { t.maxLast = ''; }); }); toast('أُزيلت حدود الحصص الأخيرة'); },
  unAll(b) { const o = byId(coll(b.dataset.k), b.dataset.id); commit(() => { o.un = []; }, true); },
  unDay(b) { const o = byId(coll(b.dataset.k), b.dataset.id), d = +b.dataset.d, Pn = P(); commit(() => { const st = new Set(o.un || []); const all = Array.from({ length: S.dp[d] }, (_, p) => d * Pn + p); const on = all.every(s => st.has(s)); all.forEach(s => on ? st.delete(s) : st.add(s)); o.un = [...st]; }, true); },
  addT() { const t = newTeacher('معلم جديد ' + (S.teachers.length + 1)); commit(() => { S.teachers.push(t); S.sample = false; }); UI.open.add(t.id); render(); },
  bulkT() { modal(`<h2>لصق قائمة معلمين</h2><p class="hint">سطر لكل معلم: <b>الاسم - التخصص</b>. يمكنك النسخ من Excel مباشرة (عمود للاسم وعمود للتخصص).</p><textarea id="bulkTx" rows="8" placeholder="أحمد الشهري - رياضيات&#10;خالد العتيبي - علوم"></textarea><div class="row" style="margin-top:12px"><button class="btn pri" data-act="bulkTgo">إضافة</button><button class="btn" data-act="mclose">إلغاء</button></div>`); },
  bulkTgo() {
    const lines = ($('#bulkTx').value || '').split(/\n/).map(x => x.trim()).filter(Boolean);
    const add = lines.map(l => { const [n, sp = ''] = l.split(/\t| - |-|،|,/).map(x => x.trim()); const s = S.subjects.find(x => sp && (x.name.includes(sp) || sp.includes(x.short) || x.short.includes(sp))); return newTeacher(n, s ? s.id : ''); }).filter(t => t.name);
    closeModal(); if (!add.length) return;
    commit(() => { S.teachers.push(...add); }); toast(`أُضيف ${add.length} معلمًا`);
  },
  bulkC() {
    const g = ($('#bcG').value || '').trim(), n = Math.min(20, parseInt($('#bcN').value, 10) || 0);
    if (!g || !n) { toast('أدخل الصف وعدد الفصول'); return; }
    commit(() => { for (let i = 1; i <= n; i++) S.classes.push({ id: 'c' + uid(), name: g + '/' + i, grade: g, un: [] }); });
  },
  copyC(b) {
    const c = cById(b.dataset.id); if (!c) return;
    const nc = { id: 'c' + uid(), name: c.name + ' (نسخة)', grade: c.grade, un: (c.un || []).slice() };
    commit(() => { S.classes.push(nc); S.lessons.filter(l => l.classes.length === 1 && l.classes[0] === c.id).forEach(l => S.lessons.push(Object.assign({}, l, { id: 'L' + uid(), classes: [nc.id] }))); });
    UI.open.add(nc.id); render();
  },
  addS() { commit(() => { S.subjects.push({ id: 's' + uid(), name: 'مادة جديدة', short: 'مادة', per: 2, double: false, early: false, color: PAL[S.subjects.length % PAL.length] }); }); },
  applyPlan() { ask('تحديث عدد حصص كل إسناد (فصل واحد) ليطابق خطة مادته؟', () => commit(() => { S.lessons.forEach(l => { const s = sById(l.subject); if (s && l.classes.length === 1) { l.per = perFor(s, cById(l.classes[0])); l.double = !!s.double; } }); })); },
  planOpen() { if (!PLANS.length) { toast('مكتبة الخطط غير متاحة'); return; } initPM(S.plan ? S.plan.id : 'p7'); if (S.plan && S.plan.term != null) UI.pm.term = S.plan.term; planModal(); },
  planGo() {
    let r = null; closeModal();
    commit(() => { r = applyOfficialPlan(); S.sample = false; });
    if (!r) { toast('اربط صفًا واحدًا على الأقل بفصول مدرستك'); return; }
    toast(`طُبّقت الخطة على ${r.classes} فصول${r.made ? ' · ' + r.made + ' مادة جديدة' : ''}${r.auto ? ' · أُسند ' + r.auto + ' تلقائيًا' : ''}`);
  },
  addR() { commit(() => { S.rooms.push({ id: 'r' + uid(), name: 'قاعة ' + (S.rooms.length + 1) }); }); },
  addLesson() { lessonModal(); },
  chipT(b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); },
  nlGo() {
    const cls = [...document.querySelectorAll('#nlC .chip[aria-pressed=true]')].map(x => x.dataset.id);
    if (!cls.length) { toast('اختر فصلًا واحدًا على الأقل'); return; }
    const l = { id: 'L' + uid(), subject: $('#nlS').value, teacher: $('#nlT').value, classes: cls, per: Math.max(1, parseInt($('#nlP').value, 10) || 1), double: $('#nlD').checked, room: $('#nlR').value };
    closeModal(); commit(() => { S.lessons.push(l); }); toast('أُضيفت الحصة');
  },
  del(b) {
    const k = b.dataset.k, id = b.dataset.id, o = byId(coll(k), id); if (!o) return;
    const go = () => commit(() => {
      if (k === 'teachers') { S.teachers = S.teachers.filter(x => x.id !== id); S.lessons.forEach(l => { if (l.teacher === id) l.teacher = ''; }); }
      else if (k === 'classes') { S.classes = S.classes.filter(x => x.id !== id); S.lessons.forEach(l => l.classes = l.classes.filter(c => c !== id)); S.lessons = S.lessons.filter(l => l.classes.length); }
      else if (k === 'subjects') { S.subjects = S.subjects.filter(x => x.id !== id); S.lessons = S.lessons.filter(l => l.subject !== id); S.teachers.forEach(t => { if (t.spec === id) t.spec = ''; }); }
      else if (k === 'rooms') { S.rooms = S.rooms.filter(x => x.id !== id); S.lessons.forEach(l => { if (l.room === id) l.room = ''; }); }
      else if (k === 'lessons') S.lessons = S.lessons.filter(x => x.id !== id);
    });
    if (k === 'lessons') go(); else ask(`حذف «${o.name}»؟ ${k === 'teachers' ? 'تصبح حصصه شاغرة.' : k === 'subjects' ? 'تُحذف كل إسناداتها.' : k === 'classes' ? 'تُحذف إسناداته.' : ''}`, go, 'حذف');
  },
  abs(b) { const id = b.dataset.id; UI.absent.has(id) ? UI.absent.delete(id) : UI.absent.add(id); UI.plan = null; render(); },
  plan() { const dd = dayOfDate(UI.subDate), d = UI.subDay != null ? UI.subDay : (dd < 0 ? 0 : dd); UI.plan = { d, date: UI.subDate, rows: subPlan(d) }; render(); },
  planSave() {
    const p = UI.plan; if (!p) return;
    const seen = {}; for (const r of p.rows) { if (!r.sub) continue; const k = r.p + ':' + r.sub; if (seen[k]) { toast(`${tById(r.sub)?.name || ''} مُسند مرتين في الحصة ${ORD[r.p] || r.p + 1}`); return; } seen[k] = 1; }
    commit(() => { S.subs.log.push({ id: uid(), date: p.date, day: p.d, rows: p.rows.map(r => ({ p: r.p, absent: r.absent, classes: r.classes, subject: r.subject, sub: r.sub })) }); if (S.subs.log.length > 400) S.subs.log.shift(); }); UI.plan = null; render(); toast('حُفظ الكشف في السجل'); },
  planPrint() { const p = UI.plan; if (p) saveFile(`سجل توزيع الانتظار ${p.date}.html`, waitForm({ date: p.date, day: p.d, rows: p.rows })); },
  blankWait() { saveFile('سجل توزيع الانتظار اليومي فارغ.html', waitForm(null)); },
  logPrint(b) { const e = byId(S.subs.log, b.dataset.id); if (e) saveFile(`سجل توزيع الانتظار ${e.date}.html`, waitForm(e)); },
  logDel(b) { commit(() => { S.subs.log = S.subs.log.filter(e => e.id !== b.dataset.id); }); },
  logClear() { ask('تصفير سجل الانتظار بالكامل؟', () => commit(() => { S.subs.log = []; S.subs.base = {}; }), 'تصفير'); },
  exp(b) { doExport(b.dataset.k); },
  async copyJson() { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('نُسخت البيانات'); } catch (e) { toast('تعذّر النسخ'); } },
  pasteJ() { importText($('#pasteJ').value); },
  brkAdd() { commit(() => { TM().breaks.push({ after: 4, min: 15, label: 'فسحة' }); }); },
  brkDel(b) { commit(() => { TM().breaks.splice(+b.dataset.i, 1); }); },
  newSchool() { ask('بدء مدرسة جديدة فارغة؟ خذ نسخة احتياطية أولاً إن احتجت البيانات الحالية.', () => { resetUI(); commit(() => { const n = blank(); Object.keys(S).forEach(k => delete S[k]); Object.assign(S, n); }); }, 'ابدأ'); },
  loadSample() { ask('استبدال البيانات الحالية بالبيانات التجريبية؟', () => { resetUI(); commit(() => { const n = sample(); Object.keys(S).forEach(k => delete S[k]); Object.assign(S, n); }); runSolve({ ms: 3000 }, true).then(() => render()); }, 'تحميل'); },
  async impSchool() {
    let txt = null;
    try { const r = await fetch('school-binbaz.json'); if (r.ok) txt = await r.text(); } catch (e) { }
    if (!txt) { toast('تعذّر تحميل بيانات المدرسة'); return; }
    const go = () => { importText(txt); UI.tab = 'tt'; UI.ttMode = 'c'; render(); scrollTo(0, 0); toast('استُوردت بيانات مدرستك وجدولها الحالي'); };
    if (S.sample) go(); else ask('استبدال البيانات الحالية ببيانات مدرستك وجدولها الحالي؟ (يمكنك التراجع بعدها)', go, 'استيراد');
  },
  mclose() { closeModal(); },
  myes() { const f = onYes; closeModal(); f && f(); }
};
function resetUI() { UI.sel = null; UI.plan = null; UI.result = null; UI.absent = new Set(); UI.ent = {}; UI.lesF = ''; }
function importText(txt) {
  let o; try { o = migrate(JSON.parse(txt)); } catch (e) { o = null; }
  if (!o) { toast('الملف غير صالح'); return; }
  resetUI(); commit(() => { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, o); });
  toast('تم الاستيراد');
}
const CH = {
  ent(t) { UI.ent[UI.ttMode] = t.value; UI.sel = null; render(); },
  gms(t) { UI.genOpt.ms = +t.value; },
  gmode(t) { UI.genOpt.mode = t.value; },
  w(t) { const k = t.dataset.k; commit(() => { S.weights[k] = +t.value; }); },
  rule(t) { const k = t.dataset.k; commit(() => { S.rules[k] = t.checked; }); },
  ruleSel(t) { const k = t.dataset.k, v = t.value; commit(() => { S.rules[k] = (k === 'minDay' || k === 'lastN' || k === 'lastGap') ? +v : v; }); },
  mx(t) {
    const c = t.dataset.c, s = t.dataset.s, v = t.value;
    commit(() => {
      const l = S.lessons.find(x => x.subject === s && x.classes.length === 1 && x.classes[0] === c);
      if (v === '__del') { if (l) S.lessons = S.lessons.filter(x => x !== l); return; }
      if (l) l.teacher = v;
      else { const sj = sById(s), rm = S.lessons.find(x => x.subject === s && x.room)?.room || ''; S.lessons.push({ id: 'L' + uid(), subject: s, teacher: v, classes: [c], per: perFor(sj, cById(c)) || 1, double: !!sj.double, room: rm }); }
    }, true);
  },
  pmId(t) { initPM(t.value); planModal(); },
  pmTerm(t) { UI.pm.term = +t.value; planModal(); },
  pmSel(t) { const r = UI.pm.rows[+t.dataset.i]; r.sel = t.value; if (!r.n) r.n = 2; planModal(); },
  pmN(t) { UI.pm.rows[+t.dataset.i].n = Math.max(1, Math.min(20, parseInt(t.value, 10) || 1)); },
  pmChk(t) { UI.pm[t.dataset.k] = t.checked; },
  perG(t) {
    const sj = sById(t.dataset.id), g = t.dataset.g, v = Math.max(0, parseInt(t.value, 10) || 0);
    commit(() => { const old = +sj.perG[g]; sj.perG[g] = v; sj.per = Math.max(0, ...Object.values(sj.perG).map(Number)); S.lessons.forEach(l => { if (l.subject === sj.id && l.classes.length === 1 && String(cById(l.classes[0])?.grade) === g && +l.per === old) l.per = v; }); }, true);
  },
  lesF(t) { UI.lesF = t.value; render(); },
  subDate(t) { UI.subDate = t.value || nextSchoolDate(); UI.subDay = null; UI.plan = null; render(); },
  subDay(t) { UI.subDay = +t.value; UI.plan = null; render(); },
  planSub(t) { if (UI.plan) UI.plan.rows[+t.dataset.i].sub = t.value; },
  ndays(t) { const n = +t.value, oP = P(); commit(() => { const nd = DAYN.slice(0, n), dp = nd.map((_, i) => S.dp[i] || S.dp[S.dp.length - 1] || 7); remap(oP, Math.max(...dp), n); S.days = nd; S.dp = dp; }); },
  dp(t) { const i = +t.dataset.i, v = Math.max(1, Math.min(12, parseInt(t.value, 10) || 1)), oP = P(); commit(() => { const dp = S.dp.slice(); dp[i] = v; remap(oP, Math.max(...dp), S.days.length); S.dp = dp; }); },
  brk(t) { const b = TM().breaks[+t.dataset.i], f = t.dataset.f2; commit(() => { b[f] = f === 'label' ? t.value : (+t.value || 0); }); },
  logo(t) {
    const f = t.files && t.files[0]; t.value = ''; if (!f) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) { toast('اختر صورة PNG أو JPG'); return; }
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 420 / img.width, 180 / img.height), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      let d = c.toDataURL('image/png'); if (d.length > 90000) d = c.toDataURL('image/webp', 0.8);
      if (d.length > 110000) { toast('الصورة كبيرة جدًا، جرّب صورة أصغر'); return; }
      commit(() => { S.school.logo = d; }, true); toast('حُفظ الشعار');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('تعذّر قراءة الصورة'); };
    img.src = url;
  },
  dpost(t) { const i = +t.dataset.i, f = t.dataset.f2; commit(() => { const p = dutyInit().posts[i]; if (!p) return; p[f] = (f === 'after' || f === 'need') ? Math.max(1, parseInt(t.value, 10) || 1) : t.value; }); },
  dcell(t) { const key = t.dataset.k, i = +t.dataset.i; commit(() => { const Dt = dutyInit(); const a = (Dt.plan[key] || []).slice(); a[i] = t.value; Dt.plan[key] = a; }); },
  dmax(t) { commit(() => { dutyInit().maxWeek = Math.max(1, parseInt(t.value, 10) || 1); }); },
  repFrom(t) { UI.repFrom = t.value; render(); },
  repTo(t) { UI.repTo = t.value; render(); },
  timeMode(t) { commit(() => { S.timeMode = t.value === 'ram' ? 'ram' : ''; TM(); }); toast(S.timeMode === 'ram' ? 'التوقيت الآن: رمضان' : 'التوقيت الآن: العادي'); },
  imp(t) { const f = t.files && t.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { importText(String(rd.result)); t.value = ''; }; rd.readAsText(f); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) { if (e.target.id === 'modal') closeModal(); return; }
  const a = A[b.dataset.act]; if (!a) return;
  if (b.tagName !== 'SUMMARY') e.preventDefault();
  a(b, e);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ch && CH[t.dataset.ch]) CH[t.dataset.ch](t);
  else if (t.dataset.f && t.dataset.k) setField(t);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#modal').classList.contains('on')) closeModal(); else if (UI.sel) { UI.sel = null; render(); } }
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) { e.preventDefault(); A.undo(); }
});
let lastW = innerWidth;
addEventListener('resize', () => { if ((lastW < 700) !== (innerWidth < 700)) { lastW = innerWidth; if (UI.tab === 'tt') render(); } lastW = innerWidth; });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS.some(t => t[0] === h) && h !== UI.tab) { UI.tab = h; render(); } });

/* عناوين الأعمدة للجداول المكدّسة على الجوال */
function labelStacks(root) {
  for (const c of root.querySelectorAll('.stack td:not([data-l])')) {
    let i = 0, q = c; while ((q = q.previousElementSibling)) i += q.colSpan;
    const t = c.closest('table'); c.dataset.l = (t && t.rows[0] && t.rows[0].cells[i] ? t.rows[0].cells[i].textContent : '');
  }
}
new MutationObserver(() => labelStacks(document)).observe(document.getElementById('view'), { childList: true, subtree: true });

/* ================= البدء ================= */
async function init() {
  let loaded = null;
  try { const j = localStorage.getItem(LK); if (j) loaded = migrate(JSON.parse(j)); } catch (e) { storageOK = false; }
  S = loaded || sample();
  UI.subDate = nextSchoolDate();
  const h = location.hash.slice(1); if (TABS.some(t => t[0] === h)) UI.tab = h;
  render();
  setSave(loaded ? 'محفوظ على هذا الجهاز' : 'بيانات تجريبية');
  if (!loaded) runSolve({ ms: 3000 }, true).then(() => render());
  const use = window.claude && typeof window.claude.use === 'function' ? n => window.claude.use(n).catch(() => null) : () => Promise.resolve(null);
  use('downloads').then(d => { DL = d; });
  try {
    const [db, u] = await Promise.all([use('db'), use('user')]);
    if (!db || !u) return;
    const id = await u.id(); if (!id) return;
    docRef = db.doc('data/users/' + id + '/school');
    const snap = await Promise.race([docRef.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
    const remote = snap && snap.exists ? snap.data() : null;
    if (remote && remote.json && (+remote.at || 0) > (+S.at || 0)) {
      const o = migrate(JSON.parse(remote.json));
      if (o) {
        if (worker) { worker.terminate(); const r = worker._res; worker = null; r && r(null); }
        S = o; ver++; UI.sel = null; render(); setSave('محفوظ في حسابك'); return;
      }
    }
    if (loaded) flush(); else setSave('بيانات تجريبية');
  } catch (e) { docRef = docRef || null; }
}
init();
}
