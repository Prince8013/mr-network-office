// app.js — التطبيق: التوجيه، الحالة، الشيتات
import { STATUSES, STATUS_LABEL, STATUS_COLOR, ROLE_LABEL, ROLE_DESC, VERSION, uid, esc, todayISO, addDays, daysDiff, fmtDate, timeAgo, dueInfo, PALETTE, makeSeed } from './core.js';
import { loadState, queueSave, saveNow, saveStatus, exportFile, readImport, wipe, estimateBytes } from './store.js';
import { avatarSVG } from './avatars.js';
import { sheet, toast, confirmBox, el, ICONS, roleCan, $ } from './ui.js';
import * as V from './views.js';
import { Office } from './office3d.js';

const TABS = [
  { id: 'office', label: 'المكتب', icon: 'office' },
  { id: 'work', label: 'الشغل', icon: 'work' },
  { id: 'team', label: 'الفريق', icon: 'team' },
  { id: 'leads', label: 'العملاء', icon: 'leads' },
  { id: 'settings', label: 'الإعدادات', icon: 'settings' }
];
const TITLES = { office: 'المقر', work: 'الشغل', team: 'الفريق', leads: 'عملاء محتملين', settings: 'الإعدادات' };

const app = {
  state: null,
  route: 'office',
  sub: null,
  office: null,
  officeMode: '3d',
  saveInfo() {
    const st = saveStatus();
    return { at: st.at, ok: st.ok, error: st.error || '', bytes: estimateBytes(this.state) };
  },
  tasks() {
    const s = this.state;
    if (s.settings.roleView !== 'client') return s.tasks;
    const proj = s.settings.clientProject || (s.tasks[0] && s.tasks[0].project) || '';
    return s.tasks.filter((t) => t.project === proj);
  },
  save() {
    queueSave(() => this.state);
  },
  go(route) {
    location.hash = '#/' + route;
  },
  setRole(r) {
    this.state.settings.roleView = r;
    this.save();
    render();
    toast('وضع العرض: ' + ROLE_LABEL[r]);
  },
  setTheme(t) {
    this.state.settings.theme = t;
    this.save();
    applyTheme();
    render();
  },
  exportData() {
    exportFile(this.state);
    toast('اتعمل ملف النسخة الاحتياطية');
  },
  async importData(file) {
    if (!file) return;
    try {
      const next = await readImport(file);
      const ok = await confirmBox({ title: 'استيراد نسخة', text: 'البيانات اللي على الجهاز ده هتتستبدل بالملف. متأكد؟', ok: 'استورد', danger: true });
      if (!ok) return;
      this.state = next;
      await saveNow(this.state);
      applyTheme();
      if (this.office && this.office.ok) this.office.build(this.state);
      render();
      toast('تم الاستيراد');
    } catch (e) {
      toast('الملف مش صالح: ' + (e.message || 'خطأ'));
    }
  },
  async wipeData() {
    const ok = await confirmBox({ title: 'مسح كل البيانات', text: 'هيتم مسح كل حاجة على الجهاز ده وترجع البيانات التجريبية. متأكد؟', ok: 'امسح', danger: true });
    if (!ok) return;
    await wipe();
    this.state = makeSeed();
    this.state.settings.introSeen = true;
    await saveNow(this.state);
    applyTheme();
    if (this.office && this.office.ok) this.office.build(this.state);
    render();
    toast('اتمسحت البيانات');
  }
};

/* ---------------- الثيم ---------------- */
const mq = window.matchMedia('(prefers-color-scheme: dark)');
function currentDark() {
  const t = app.state ? app.state.settings.theme : 'auto';
  return t === 'dark' || (t === 'auto' && mq.matches);
}
function applyTheme() {
  const dark = currentDark();
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0E1020' : '#F5F6FB');
  if (app.office && app.office.ok) app.office.setTheme(dark);
}
mq.addEventListener('change', () => { applyTheme(); });

/* ---------------- التوجيه ---------------- */
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const parts = h.split('/').filter(Boolean);
  return { route: parts[0] || 'office', sub: parts[1] || null };
}

function renderTop() {
  const role = app.state.settings.roleView;
  const tb = $('#topbar');
  tb.innerHTML = `
    <div class="tb-logo"><svg viewBox="0 0 64 64" fill="none"><path d="M12 46V18l10 12 10-12 10 12 10-12v28" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="46" r="4.5" fill="#fff"/><circle cx="52" cy="46" r="4.5" fill="#fff"/></svg></div>
    <div class="tb-title"><b>${esc(TITLES[app.route] || 'المقر')}</b><span>${esc(app.state.company.name)}</span></div>
    <span class="tb-chip"><span class="dot" style="background:${role === 'owner' ? 'var(--green)' : role === 'team' ? 'var(--amber)' : 'var(--blue)'}"></span>${ROLE_LABEL[role]}</span>`;
}

function renderTabs() {
  const nav = $('#tabbar');
  const late = app.tasks().filter((t) => t.status !== 'done' && t.due && daysDiff(t.due) < 0).length;
  nav.innerHTML = TABS.map((t) => `<button class="tab ${app.route === t.id ? 'on' : ''}" data-tab="${t.id}">
      ${ICONS[t.icon]}<span>${t.label}</span>
      ${t.id === 'work' && late ? `<span class="badge">${late}</span>` : ''}
    </button>`).join('');
  nav.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => app.go(b.dataset.tab)));
}

function render() {
  const p = parseHash();
  const prevRoute = app.route;
  app.route = p.route;
  app.sub = p.sub;
  renderTop();
  renderTabs();
  const view = $('#view');
  const keepOffice = app.route === 'office' && prevRoute === 'office' && app.office && app.office.ok && view.querySelector('#scene');
  if (keepOffice) {
    const stats = view.querySelector('#office-stats');
    if (stats) { stats.innerHTML = V.officeStatsHTML(app); V.bindStats(stats, app); }
    app.office.update(app.state);
    return;
  }
  if (app.office) { app.office.dispose(); app.office = null; }
  view.innerHTML = '';
  let node;
  if (app.route === 'work') node = V.viewWork(app, app.sub || 'board');
  else if (app.route === 'team') node = V.viewTeam(app, app.sub || 'people');
  else if (app.route === 'leads') node = V.viewLeads(app);
  else if (app.route === 'settings') node = V.viewSettings(app);
  else node = V.viewOffice(app);
  view.appendChild(node);
  if (app.route === 'office') mountOffice();
}

function mountOffice() {
  const canvas = document.getElementById('scene');
  if (!canvas) return;
  app.office = new Office(canvas, {
    onPerson: (id) => app.openPerson(id),
    onZone: (id) => app.openDept(id),
    onBoard: () => app.go('work/board')
  });
  if (!app.office.ok) {
    const wrap = canvas.parentElement;
    canvas.style.display = 'none';
    wrap.insertAdjacentHTML('beforeend', '<div id="scene-fallback">المتصفح ده مش بيدعم 3D. استخدم «لوحة 2D» فوق.</div>');
    document.getElementById('scene-fallback').style.display = 'block';
    return;
  }
  app.office.setTheme(currentDark());
  app.office.build(app.state);
}

/* ---------------- شيت الشخص ---------------- */
app.openPerson = function (id) {
  const s = this.state;
  const p = s.people.find((x) => x.id === id);
  if (!p) return;
  const d = V.deptOf(s, p.dept);
  const tasks = s.tasks.filter((t) => t.ownerId === p.id);
  const sh = sheet({ title: 'بطاقة شخص' });
  sh.body.innerHTML = `
    <div class="row" style="gap:14px;margin-bottom:14px">
      <span class="avatar" style="width:72px;height:72px">${avatarSVG(p.avatar)}</span>
      <div class="grow">
        <div style="font-size:18px;font-weight:850;line-height:1.25">${esc(p.name)}</div>
        <div class="small muted" style="font-weight:700">${esc(p.role)}</div>
        <span class="chip" style="margin-top:6px"><span class="d" style="background:${d.color}"></span>${esc(d.name)}</span>
      </div>
    </div>
    <div class="sect-title" style="margin-top:4px"><h3>المسؤوليات</h3></div>
    <ul class="small" style="display:grid;gap:6px">${(p.responsibilities || []).map((r) => `<li style="display:flex;gap:7px"><span style="color:${d.color};font-weight:900">•</span><span>${esc(r)}</span></li>`).join('') || '<li class="muted">مفيش مسؤوليات مكتوبة</li>'}</ul>
    <div class="sect-title"><h3>آخر تحديث</h3></div>
    <div class="card small">${esc(p.lastUpdate || 'مفيش تحديث مكتوب')}</div>
    <div class="sect-title"><h3>المهام</h3><span class="n">${tasks.length}</span></div>
    ${tasks.length ? tasks.map((t) => {
      return `<button class="card" data-task="${t.id}" style="text-align:start;width:100%;margin-bottom:8px;padding:11px">
        <div style="font-weight:750;font-size:13.5px">${esc(t.title)}</div>
        <div class="row" style="gap:6px;margin-top:6px">
          <span class="chip"><span class="d" style="background:${STATUS_COLOR[t.status]}"></span>${STATUS_LABEL[t.status]}</span>
          <span class="tiny muted">${esc(projectOf(s, t))}</span>
        </div>
      </button>`;
    }).join('') : '<div class="card empty" style="padding:16px">مفيش مهام مسندة</div>'}
  `;
  if (s.settings.roleView === 'owner') {
    const f = el('<div class="sheet-foot"></div>');
    f.innerHTML = `<button class="btn wide" id="editp">${ICONS.edit} تعديل البيانات</button>`;
    sh.root.appendChild(f);
    f.querySelector('#editp').addEventListener('click', () => { sh.close(); setTimeout(() => app.personEditor(id), 200); });
  }
  sh.body.querySelectorAll('[data-task]').forEach((b) => b.addEventListener('click', () => { sh.close(); setTimeout(() => app.openTask(b.dataset.task), 200); }));
};

const projectOf = (s, t) => t.project || 'بدون مشروع';

/* ---------------- محرر الشخص ---------------- */
app.personEditor = function (id) {
  const s = this.state;
  const isNew = !id;
  const p = isNew
    ? { id: uid('p'), name: '', role: '', dept: s.depts[0] && s.depts[0].id, responsibilities: [], lastUpdate: '', avatar: { skin: PALETTE.skins[0], hair: PALETTE.hairs[0], dress: PALETTE.dresses[0], style: 'long' } }
    : JSON.parse(JSON.stringify(s.people.find((x) => x.id === id)));
  const sh = sheet({ title: isNew ? 'شخص جديد' : 'تعديل شخص' });

  const draw = () => {
    sh.body.innerHTML = `
      <div class="row" style="gap:12px;margin-bottom:12px">
        <span class="avatar" id="preview" style="width:64px;height:64px">${avatarSVG(p.avatar)}</span>
        <div class="grow small muted" style="font-weight:700">الشكل بيظهر في المكتب وفي البطاقة.</div>
      </div>
      <div class="field"><label>الاسم</label><input id="f-name" value="${esc(p.name)}" placeholder="مثال: نهى عبد الرحمن"></div>
      <div class="field"><label>الدور</label><input id="f-role" value="${esc(p.role)}" placeholder="مثال: مهندسة أمن"></div>
      <div class="field"><label>القسم</label><select id="f-dept">${s.depts.map((d) => `<option value="${d.id}" ${d.id === p.dept ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></div>
      <div class="field"><label>المسؤوليات (سطر لكل واحدة)</label><textarea id="f-resp" placeholder="مراجعة الثغرات&#10;تقارير الاختراق">${esc((p.responsibilities || []).join('\n'))}</textarea></div>
      <div class="field"><label>آخر تحديث</label><textarea id="f-upd" style="min-height:60px" placeholder="مثال: خلصت تقرير المراجعة">${esc(p.lastUpdate || '')}</textarea></div>
      <div class="field"><label>لون البشرة</label><div class="swatches" id="sw-skin">${PALETTE.skins.map((c) => `<button class="sw ${p.avatar.skin === c ? 'on' : ''}" data-skin="${c}" style="background:${c}"></button>`).join('')}</div></div>
      <div class="field"><label>لون الشعر</label><div class="swatches" id="sw-hair">${PALETTE.hairs.map((c) => `<button class="sw ${p.avatar.hair === c ? 'on' : ''}" data-hair="${c}" style="background:${c}"></button>`).join('')}</div></div>
      <div class="field"><label>لون اللبس</label><div class="swatches" id="sw-dress">${PALETTE.dresses.map((c) => `<button class="sw ${p.avatar.dress === c ? 'on' : ''}" data-dress="${c}" style="background:${c}"></button>`).join('')}</div></div>
      <div class="field"><label>الشعر</label><div class="seg" style="margin:0">${[['long', 'طويل'], ['curly', 'كيرلي'], ['bun', 'مرفوع'], ['short', 'قصير']].map(([v, l]) => `<button data-style="${v}" class="${p.avatar.style === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    `;
    const upd = () => {
      p.name = sh.body.querySelector('#f-name').value.trim();
      p.role = sh.body.querySelector('#f-role').value.trim();
      p.dept = sh.body.querySelector('#f-dept').value;
      p.responsibilities = sh.body.querySelector('#f-resp').value.split('\n').map((x) => x.trim()).filter(Boolean);
      p.lastUpdate = sh.body.querySelector('#f-upd').value.trim();
    };
    const repaint = () => { sh.body.querySelector('#preview').innerHTML = avatarSVG(p.avatar); };
    sh.body.querySelectorAll('[data-skin]').forEach((b) => b.addEventListener('click', () => { p.avatar.skin = b.dataset.skin; sh.body.querySelectorAll('[data-skin]').forEach((x) => x.classList.toggle('on', x === b)); repaint(); }));
    sh.body.querySelectorAll('[data-hair]').forEach((b) => b.addEventListener('click', () => { p.avatar.hair = b.dataset.hair; sh.body.querySelectorAll('[data-hair]').forEach((x) => x.classList.toggle('on', x === b)); repaint(); }));
    sh.body.querySelectorAll('[data-dress]').forEach((b) => b.addEventListener('click', () => { p.avatar.dress = b.dataset.dress; sh.body.querySelectorAll('[data-dress]').forEach((x) => x.classList.toggle('on', x === b)); repaint(); }));
    sh.body.querySelectorAll('[data-style]').forEach((b) => b.addEventListener('click', () => { p.avatar.style = b.dataset.style; sh.body.querySelectorAll('[data-style]').forEach((x) => x.classList.toggle('on', x === b)); repaint(); }));
    sh.body.querySelectorAll('input,textarea,select').forEach((i) => i.addEventListener('change', upd));
  };
  draw();

  const foot = el('<div class="sheet-foot"></div>');
  foot.innerHTML = `<button class="btn wide" id="savep">${isNew ? 'أضف للفريق' : 'حفظ'}</button>
    ${isNew ? '' : '<button class="btn danger" id="delp" style="width:auto;padding:0 16px">' + ICONS.trash + '</button>'}`;
  sh.root.appendChild(foot);
  foot.querySelector('#savep').addEventListener('click', () => {
    if (!p.name) { toast('اكتب الاسم الأول'); return; }
    if (isNew) s.people.push(p);
    else {
      const i = s.people.findIndex((x) => x.id === p.id);
      s.people[i] = p;
    }
    app.save();
    sh.close();
    refreshAll();
    toast(isNew ? 'اتضاف للفريق' : 'اتحفظ');
  });
  const del = foot.querySelector('#delp');
  if (del) del.addEventListener('click', async () => {
    const ok = await confirmBox({ title: 'حذف شخص', text: 'المهام المسندة له هتفضل بدون مسؤول. متأكد؟', ok: 'احذف', danger: true });
    if (!ok) return;
    s.people = s.people.filter((x) => x.id !== p.id);
    s.tasks.forEach((t) => { if (t.ownerId === p.id) t.ownerId = ''; });
    app.save();
    sh.close();
    refreshAll();
    toast('اتحذف');
  });
};

/* ---------------- شيت المهمة ---------------- */
app.openTask = function (id) {
  const s = this.state;
  const t = s.tasks.find((x) => x.id === id);
  if (!t) return;
  const role = s.settings.roleView;
  const canStatus = roleCan(role, 'status');
  const canEdit = roleCan(role, 'editTask');
  const sh = sheet({ title: 'مهمة' });
  const draw = () => {
    const d = V.deptOf(s, t.dept);
    const due = dueInfo(t.due, t.status);
    sh.body.innerHTML = `
      <div class="row" style="gap:8px;margin-bottom:6px;flex-wrap:wrap">
        <span class="chip"><span class="d" style="background:${d.color}"></span>${esc(d.name)}</span>
        <span class="chip">${esc(projectOf(s, t))}</span>
        <span class="chip ${due.cls}">${esc(due.text)}</span>
      </div>
      ${canEdit ? `<div class="field" style="margin-top:10px"><label>عنوان المهمة</label><input id="t-title" value="${esc(t.title)}"></div>`
        : `<div style="font-size:18px;font-weight:850;line-height:1.35;margin:8px 0 12px">${esc(t.title)}</div>`}

      <div class="field"><label>الحالة</label>
        <div class="status-pick" id="st-pick">
          ${STATUSES.map((st) => `<button data-st="${st}" class="${t.status === st ? 'on' : ''}" ${canStatus ? '' : 'disabled'}>${STATUS_LABEL[st]}</button>`).join('')}
        </div>
      </div>

      <div class="field-row">
        <div class="field"><label>المسؤول</label>
          <select id="t-owner" ${canEdit ? '' : 'disabled'}>
            <option value="">بدون مسؤول</option>
            ${s.people.map((p) => `<option value="${p.id}" ${p.id === t.ownerId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
          </select></div>
        <div class="field"><label>التسليم</label><input type="date" id="t-due" value="${t.due || ''}" ${canEdit ? '' : 'disabled'}></div>
      </div>

      <div class="field"><label>المخرج المطلوب</label>
        <textarea id="t-out" style="min-height:60px" placeholder="إيه اللي المفروض يتسلّم؟" ${canEdit ? '' : 'disabled'}>${esc(t.output || '')}</textarea></div>

      ${role !== 'client' ? `<div class="field"><label>ملاحظات داخلية</label>
        <textarea id="t-notes" style="min-height:56px" placeholder="أي حاجة تخص الشغل" ${canEdit ? '' : 'disabled'}>${esc(t.notes || '')}</textarea></div>` : ''}

      ${(t.handoffs || []).length && role !== 'client' ? `<div class="sect-title"><h3>سجل التسليم</h3></div>
        ${t.handoffs.map((h) => {
          const f = V.deptOf(s, h.from), to = V.deptOf(s, h.to);
          return `<div class="card" style="padding:10px;margin-bottom:7px">
            <div class="row" style="gap:5px;flex-wrap:wrap"><span class="chip"><span class="d" style="background:${f.color}"></span>${esc(f.name)}</span>
            <span class="muted">←</span><span class="chip"><span class="d" style="background:${to.color}"></span>${esc(to.name)}</span>
            <span class="tiny muted" style="margin-inline-start:auto">${timeAgo(h.at)}</span></div>
            ${h.note ? `<div class="tiny muted" style="margin-top:5px">${esc(h.note)}</div>` : ''}</div>`;
        }).join('')}` : ''}

      <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">
        ${canEdit ? `<button class="btn ghost sm" id="t-move">${ICONS.move} تحويل لقسم</button>` : ''}
        ${role === 'owner' ? `<button class="btn danger sm" id="t-del">${ICONS.trash} حذف</button>` : ''}
      </div>
      ${role !== 'owner' ? `<div class="note info" style="margin-top:12px">وضع ${ROLE_LABEL[role]}: ${esc(ROLE_DESC[role])}</div>` : ''}
    `;
    const upd = () => {
      if (canEdit) {
        t.title = sh.body.querySelector('#t-title').value.trim() || t.title;
        t.output = sh.body.querySelector('#t-out').value.trim();
        const nEl = sh.body.querySelector('#t-notes');
        if (nEl) t.notes = nEl.value.trim();
        t.due = sh.body.querySelector('#t-due').value || '';
      }
      t.updatedAt = Date.now();
      app.save();
    };
    sh.body.querySelectorAll('input,textarea,select').forEach((i) => i.addEventListener('change', () => { upd(); toast('اتحفظ'); }));
    sh.body.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => {
      if (!canStatus) return;
      const prev = t.status;
      t.status = b.dataset.st;
      t.updatedAt = Date.now();
      app.save();
      draw();
      refreshAll();
      toast('الحالة: ' + STATUS_LABEL[t.status]);
      if (prev !== 'review' && t.status === 'review' && role === 'team') toast('اتبعتت للمراجعة');
    }));
    const ownerSel = sh.body.querySelector('#t-owner');
    if (ownerSel && canEdit) ownerSel.addEventListener('change', () => {
      const pid = ownerSel.value;
      const np = s.people.find((p) => p.id === pid);
      if (np && np.dept !== t.dept) {
        addHandoff(t, t.dept, np.dept, 'تحويل عند تغيير المسؤول إلى ' + np.name);
        t.dept = np.dept;
      }
      t.ownerId = pid;
      t.updatedAt = Date.now();
      app.save();
      draw();
      refreshAll();
      toast('المسؤول اتغيّر');
    });
    const mv = sh.body.querySelector('#t-move');
    if (mv) mv.addEventListener('click', () => handoffSheet(t, () => { draw(); refreshAll(); }));
    const del = sh.body.querySelector('#t-del');
    if (del) del.addEventListener('click', async () => {
      const ok = await confirmBox({ title: 'حذف مهمة', text: 'المهمة هتتشال نهائي.', ok: 'احذف', danger: true });
      if (!ok) return;
      s.tasks = s.tasks.filter((x) => x.id !== t.id);
      app.save();
      sh.close();
      refreshAll();
      toast('اتحذفت');
    });
  };
  draw();
};

function addHandoff(t, from, to, note) {
  if (from === to) return;
  t.handoffs = t.handoffs || [];
  t.handoffs.push({ id: uid('h'), from, to, at: Date.now(), note: note || '' });
}

function handoffSheet(t, onDone) {
  const s = app.state;
  const sh = sheet({ title: 'تحويل مهمة' });
  const depts = s.depts.filter((d) => d.id !== t.dept);
  sh.body.innerHTML = `
    <div class="small muted" style="margin-bottom:10px;font-weight:700">المهمة دلوقتي في ${esc(V.deptOf(s, t.dept).name)}. تحوّلها فين؟</div>
    <div class="field"><label>القسم</label><select id="h-dept">${depts.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></div>
    <div class="field"><label>المسؤول الجديد (اختياري)</label><select id="h-owner"><option value="">سيبها بدون مسؤول</option></select></div>
    <div class="field"><label>ملاحظة التسليم</label><textarea id="h-note" placeholder="إيه اللي محتاجينه من القسم التاني؟"></textarea></div>
  `;
  const dSel = sh.body.querySelector('#h-dept');
  const oSel = sh.body.querySelector('#h-owner');
  const fillOwners = () => {
    const list = s.people.filter((p) => p.dept === dSel.value);
    oSel.innerHTML = '<option value="">سيبها بدون مسؤول</option>' + list.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  };
  dSel.addEventListener('change', fillOwners);
  fillOwners();
  const foot = el('<div class="sheet-foot"><button class="btn wide" id="h-ok">حوّل</button></div>');
  sh.root.appendChild(foot);
  foot.querySelector('#h-ok').addEventListener('click', () => {
    const to = dSel.value;
    const note = sh.body.querySelector('#h-note').value.trim();
    addHandoff(t, t.dept, to, note);
    t.dept = to;
    t.ownerId = oSel.value || '';
    t.updatedAt = Date.now();
    app.save();
    sh.close();
    toast('اتحوّلت للقسم التاني');
    if (onDone) onDone();
  });
}

/* ---------------- مهمة جديدة ---------------- */
app.newTask = function (status) {
  const s = this.state;
  const t = {
    id: uid('t'), title: '', project: (s.tasks[0] && s.tasks[0].project) || 'عام', ownerId: '', dept: (s.depts[0] && s.depts[0].id) || '',
    due: addDays(2), status: status || 'new', output: '', notes: '', createdAt: Date.now(), updatedAt: Date.now(), handoffs: []
  };
  const sh = sheet({ title: 'مهمة جديدة' });
  sh.body.innerHTML = `
    <div class="field"><label>عنوان المهمة</label><input id="n-title" placeholder="مثال: مراجعة شاشة التقارير"></div>
    <div class="field-row">
      <div class="field"><label>المشروع</label><input id="n-proj" value="${esc(t.project)}"></div>
      <div class="field"><label>التسليم</label><input type="date" id="n-due" value="${t.due}"></div>
    </div>
    <div class="field"><label>القسم</label><select id="n-dept">${s.depts.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></div>
    <div class="field"><label>المسؤول</label><select id="n-owner"></select></div>
    <div class="field"><label>المخرج المطلوب</label><textarea id="n-out" placeholder="إيه اللي المفروض يتسلّم؟"></textarea></div>
  `;
  const dSel = sh.body.querySelector('#n-dept');
  const oSel = sh.body.querySelector('#n-owner');
  const fill = () => {
    const list = s.people.filter((p) => p.dept === dSel.value);
    oSel.innerHTML = '<option value="">بدون مسؤول</option>' + list.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  };
  dSel.addEventListener('change', fill);
  fill();
  const foot = el('<div class="sheet-foot"><button class="btn wide" id="n-ok">أضف المهمة</button></div>');
  sh.root.appendChild(foot);
  foot.querySelector('#n-ok').addEventListener('click', () => {
    const title = sh.body.querySelector('#n-title').value.trim();
    if (!title) { toast('اكتب عنوان المهمة'); return; }
    t.title = title;
    t.project = sh.body.querySelector('#n-proj').value.trim() || 'عام';
    t.due = sh.body.querySelector('#n-due').value;
    t.dept = dSel.value;
    t.ownerId = oSel.value;
    t.output = sh.body.querySelector('#n-out').value.trim();
    s.tasks.unshift(t);
    app.save();
    sh.close();
    refreshAll();
    toast('اتضافت');
  });
};

/* ---------------- شيت القسم ---------------- */
app.openDept = function (id) {
  const s = this.state;
  const d = s.depts.find((x) => x.id === id);
  if (!d) return;
  const ppl = s.people.filter((p) => p.dept === id);
  const tasks = s.tasks.filter((t) => t.dept === id);
  const sh = sheet({ title: d.name });
  sh.body.innerHTML = `
    <div class="row" style="gap:12px;margin-bottom:14px">
      <span style="width:56px;height:56px;border-radius:16px;background:${d.color};display:grid;place-items:center;color:#fff;font-size:24px">${esc(d.icon || '•')}</span>
      <div class="grow"><div style="font-weight:850;font-size:17px">${esc(d.name)}</div>
      <div class="small muted" style="font-weight:700">${esc(d.desc || '')}</div></div>
    </div>
    <div class="row" style="gap:8px;margin-bottom:6px">
      <div class="card grow" style="padding:10px"><div class="tiny muted">أشخاص</div><div style="font-weight:850;font-size:19px">${ppl.length}</div></div>
      <div class="card grow" style="padding:10px"><div class="tiny muted">مهام مفتوحة</div><div style="font-weight:850;font-size:19px">${tasks.filter((t) => t.status !== 'done').length}</div></div>
    </div>
    <div class="sect-title"><h3>الفريق</h3></div>
    <div class="plist">${ppl.map((p) => `<button class="prow" data-person="${p.id}" style="padding:9px 10px">
      <span class="avatar" style="width:40px;height:40px">${avatarSVG(p.avatar)}</span>
      <span class="grow"><span class="nm" style="font-size:13.5px">${esc(p.name)}</span><span class="rl" style="display:block">${esc(p.role)}</span></span>
      <span class="ct">${s.tasks.filter((t) => t.ownerId === p.id && t.status !== 'done').length}</span></button>`).join('') || '<div class="tiny muted">مفيش حد في القسم ده</div>'}</div>
    <div class="sect-title"><h3>المهام</h3></div>
    ${tasks.length ? tasks.map((t) => `<button class="card" data-task="${t.id}" style="text-align:start;width:100%;margin-bottom:7px;padding:10px">
      <div style="font-weight:750;font-size:13px">${esc(t.title)}</div>
      <div class="row" style="gap:6px;margin-top:5px"><span class="chip"><span class="d" style="background:${STATUS_COLOR[t.status]}"></span>${STATUS_LABEL[t.status]}</span></div></button>`).join('') : '<div class="card empty" style="padding:16px">مفيش مهام</div>'}
  `;
  sh.body.querySelectorAll('[data-person]').forEach((b) => b.addEventListener('click', () => { sh.close(); setTimeout(() => app.openPerson(b.dataset.person), 200); }));
  sh.body.querySelectorAll('[data-task]').forEach((b) => b.addEventListener('click', () => { sh.close(); setTimeout(() => app.openTask(b.dataset.task), 200); }));
  if (s.settings.roleView === 'owner') {
    const f = el('<div class="sheet-foot"></div>');
    f.innerHTML = `<button class="btn wide" id="editd">${ICONS.edit} تعديل القسم</button>`;
    sh.root.appendChild(f);
    f.querySelector('#editd').addEventListener('click', () => { sh.close(); setTimeout(() => app.deptEditor(id), 200); });
  }
};

app.newDept = function () { app.deptEditor(null); };
app.deptEditor = function (id) {
  const s = app.state;
  const isNew = !id;
  const d = isNew ? { id: uid('d'), name: '', color: PALETTE.dresses[0], icon: '◆', desc: '', x: 0, z: 0 } : JSON.parse(JSON.stringify(s.depts.find((x) => x.id === id)));
  const sh = sheet({ title: isNew ? 'قسم جديد' : 'تعديل قسم' });
  sh.body.innerHTML = `
    <div class="field"><label>اسم القسم</label><input id="d-name" value="${esc(d.name)}" placeholder="مثال: التسويق"></div>
    <div class="field"><label>وصف قصير</label><input id="d-desc" value="${esc(d.desc || '')}" placeholder="شوية كلمات عن شغله"></div>
    <div class="field"><label>اللون</label><div class="swatches" id="d-colors">${PALETTE.dresses.map((c) => `<button class="sw ${d.color === c ? 'on' : ''}" data-color="${c}" style="background:${c}"></button>`).join('')}</div></div>
    <div class="field"><label>الرمز</label><input id="d-icon" value="${esc(d.icon || '◆')}" maxlength="2" style="width:70px;text-align:center"></div>
    <div class="note info">مكان القسم في المكتب الـ3D بيتحدد تلقائي. لو عايز تظبطه، ده في الكود.</div>
  `;
  sh.body.querySelectorAll('[data-color]').forEach((b) => b.addEventListener('click', () => {
    d.color = b.dataset.color;
    sh.body.querySelectorAll('[data-color]').forEach((x) => x.classList.toggle('on', x === b));
  }));
  const foot = el('<div class="sheet-foot"></div>');
  foot.innerHTML = `<button class="btn wide" id="d-ok">${isNew ? 'أضف القسم' : 'حفظ'}</button>${isNew ? '' : '<button class="btn danger" id="d-del" style="width:auto;padding:0 16px">' + ICONS.trash + '</button>'}`;
  sh.root.appendChild(foot);
  foot.querySelector('#d-ok').addEventListener('click', () => {
    d.name = sh.body.querySelector('#d-name').value.trim();
    if (!d.name) { toast('اكتب اسم القسم'); return; }
    d.desc = sh.body.querySelector('#d-desc').value.trim();
    d.icon = sh.body.querySelector('#d-icon').value.trim() || '◆';
    if (isNew) {
      const n = s.depts.length;
      d.x = -5.2 + (n % 4) * 2.9;
      d.z = 0.6 + Math.floor(n / 4) * 2.4;
      s.depts.push(d);
    } else {
      const i = s.depts.findIndex((x) => x.id === d.id);
      s.depts[i] = d;
    }
    app.save();
    sh.close();
    refreshAll(true);
    toast(isNew ? 'اتضاف القسم' : 'اتحفظ');
  });
  const del = foot.querySelector('#d-del');
  if (del) del.addEventListener('click', async () => {
    const ppl = s.people.filter((p) => p.dept === d.id);
    if (ppl.length) { toast('انقل الناس الأول — القسم مش فاضي'); return; }
    const ok = await confirmBox({ title: 'حذف قسم', text: 'القسم هيتشال من المكتب.', ok: 'احذف', danger: true });
    if (!ok) return;
    s.depts = s.depts.filter((x) => x.id !== d.id);
    app.save();
    sh.close();
    refreshAll(true);
    toast('اتحذف');
  });
};

/* ---------------- عميل محتمل ---------------- */
app.editLead = function (id) {
  const s = this.state;
  const isNew = !id;
  const l = isNew ? { id: uid('l'), name: '', source: '', status: 'جديد', value: 0, note: '', at: Date.now() } : JSON.parse(JSON.stringify(s.leads.find((x) => x.id === id)));
  const sh = sheet({ title: isNew ? 'اسم جديد' : 'تعديل' });
  sh.body.innerHTML = `
    <div class="field"><label>الاسم / الشركة</label><input id="l-name" value="${esc(l.name)}"></div>
    <div class="field-row">
      <div class="field"><label>جاي منين</label><input id="l-src" value="${esc(l.source || '')}" placeholder="واتساب، توصية…"></div>
      <div class="field"><label>الحالة</label><select id="l-st">${['جديد', 'كلام', 'عرض سعر', 'مكسوب', 'خسران'].map((x) => `<option ${x === l.status ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    </div>
    <div class="field"><label>القيمة التقديرية (ج.م)</label><input id="l-val" type="number" inputmode="numeric" value="${l.value || 0}"></div>
    <div class="field"><label>ملاحظة</label><textarea id="l-note">${esc(l.note || '')}</textarea></div>
  `;
  const foot = el('<div class="sheet-foot"></div>');
  foot.innerHTML = `<button class="btn wide" id="l-ok">${isNew ? 'أضف' : 'حفظ'}</button>${isNew ? '' : '<button class="btn danger" id="l-del" style="width:auto;padding:0 16px">' + ICONS.trash + '</button>'}`;
  sh.root.appendChild(foot);
  foot.querySelector('#l-ok').addEventListener('click', () => {
    l.name = sh.body.querySelector('#l-name').value.trim();
    if (!l.name) { toast('اكتب الاسم'); return; }
    l.source = sh.body.querySelector('#l-src').value.trim();
    l.status = sh.body.querySelector('#l-st').value;
    l.value = Number(sh.body.querySelector('#l-val').value) || 0;
    l.note = sh.body.querySelector('#l-note').value.trim();
    if (isNew) s.leads.push(l);
    else {
      const i = s.leads.findIndex((x) => x.id === l.id);
      s.leads[i] = l;
    }
    app.save();
    sh.close();
    render();
    toast('اتحفظ');
  });
  const del = foot.querySelector('#l-del');
  if (del) del.addEventListener('click', () => {
    s.leads = s.leads.filter((x) => x.id !== l.id);
    app.save();
    sh.close();
    render();
    toast('اتحذف');
  });
};

/* ---------------- شيتات معلومات ---------------- */
app.truthSheet = function () {
  const sh = sheet({ title: 'إيه اللي بيشتغل وإيه اللي لأ' });
  sh.body.innerHTML = `
    <div class="note ok">بيشتغل:</div>
    <ul class="small" style="display:grid;gap:7px;margin:8px 0 16px">
      <li>• المكتب الـ3D والفريق والمهام — كله بيتحفظ على الجهاز.</li>
      <li>• بيشتغل من غير نت بعد أول فتحة (Service Worker).</li>
      <li>• بيتسطّب على الشاشة الرئيسية ويفتح كامل الشاشة.</li>
      <li>• تصدير واستيراد ملف JSON لنقل الشغل لجهاز تاني.</li>
    </ul>
    <div class="note warn">مش موجود — وده مقصود:</div>
    <ul class="small" style="display:grid;gap:7px;margin:8px 0 16px">
      <li>• حسابات وكلمات سر. مفيش تسجيل دخول أصلاً.</li>
      <li>• مزامنة بين الأجهزة أو بين أشخاص. كل جهاز لوحده.</li>
      <li>• صلاحيات مفروضة. أوضاع المالك/الفريق/العميل هي طريقة عرض على نفس الجهاز.</li>
      <li>• إشعارات أو تنبيهات وقت التسليم.</li>
      <li>• سيرفر أو نسخة احتياطية سحابية.</li>
    </ul>
    <div class="note info">لو عايز فريق حقيقي بيشتغل مع بعض على نفس البيانات، ده محتاج سيرفر وقاعدة بيانات — مش حاجة الويب المحلي بيعملها.</div>
  `;
};

app.installSheet = function () {
  const sh = sheet({ title: 'تسطيبه على الشاشة الرئيسية' });
  sh.body.innerHTML = `
    <div class="sect-title" style="margin-top:0"><h3>آيفون / آيباد (سفاري)</h3></div>
    <ol class="small" style="display:grid;gap:6px;padding-inline-start:18px;list-style:decimal">
      <li>افتح اللينك في <b>سفاري</b> — مش من واتساب أو فيسبوك.</li>
      <li>اضغط زرار المشاركة (المربع اللي فوقه سهم).</li>
      <li>اختار «إضافة إلى الشاشة الرئيسية» ثم «إضافة».</li>
    </ol>
    <div class="sect-title"><h3>أندرويد (كروم)</h3></div>
    <ol class="small" style="display:grid;gap:6px;padding-inline-start:18px;list-style:decimal">
      <li>افتح اللينك في كروم.</li>
      <li>اضغط القائمة (٣ نقط) ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li>
    </ol>
    <div class="note info" style="margin-top:14px">بعد التسطيب بيفتح من غير شريط المتصفح، وبيشتغل من غير نت.</div>
  `;
};

app.introSheet = function () {
  const s = app.state;
  const sh = sheet({ title: 'أهلاً في مقر ' + s.company.name });
  sh.body.innerHTML = `
    <div style="text-align:center;margin:6px 0 16px">
      <div style="width:76px;height:76px;border-radius:22px;margin:0 auto;background:linear-gradient(135deg,var(--teal),var(--violet));display:grid;place-items:center;box-shadow:0 12px 30px rgba(123,92,250,.35)">
        <svg viewBox="0 0 64 64" fill="none" style="width:44px;height:44px"><path d="M12 46V18l10 12 10-12 10 12 10-12v28" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="46" r="4.5" fill="#fff"/><circle cx="52" cy="46" r="4.5" fill="#fff"/></svg>
      </div>
    </div>
    <div class="small" style="display:grid;gap:9px">
      <div>• امشي في المكتب بالـ3D، اضغط على أي حد من الفريق تشوف دوره وشغله.</div>
      <div>• المهام بتتحرك بين أربع حالات، وأي تحويل بين قسمين بيتسجل لوحده.</div>
      <div>• «النهاردة» بيجمع المتأخر واللي مستني قرارك في مكان واحد.</div>
    </div>
    <div class="note warn" style="margin-top:14px">اللي جوه دلوقتي <b>بيانات تجريبية</b> — غيّر الأسماء والأقسام من «الفريق».</div>
    <div class="note info" style="margin-top:10px">كل حاجة بتتحفظ على الجهاز ده لوحده. مفيش حسابات ولا مزامنة — للنقل استخدم تصدير واستيراد من الإعدادات.</div>
  `;
  const foot = el('<div class="sheet-foot"><button class="btn wide" id="go">يلا ندخل</button></div>');
  sh.root.appendChild(foot);
  foot.querySelector('#go').addEventListener('click', () => {
    s.settings.introSeen = true;
    app.save();
    sh.close();
  });
};

/* ---------------- تحديث ---------------- */
function refreshAll(fullOffice) {
  render();
  if (app.office && app.office.ok && fullOffice) app.office.build(app.state);
}

/* ---------------- الإقلاع ---------------- */
async function boot() {
  const { state, storageError } = await loadState();
  app.state = state;
  applyTheme();
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) document.body.classList.add('standalone');
  $('#app').hidden = false;
  const bootEl = $('#boot');
  bootEl.classList.add('done');
  setTimeout(() => bootEl.remove(), 500);

  if (!location.hash) location.replace('#/office');
  window.addEventListener('hashchange', render);
  window.addEventListener('scroll', () => $('#topbar').classList.toggle('scrolled', window.scrollY > 4), { passive: true });
  render();
  if (storageError) {
    toast('التخزين على الجهاز مش متاح هنا — الشغل هيفضل في الذاكرة ومش هيتحفظ بعد ما تقفل التطبيق');
  }
  if (!state.settings.introSeen) setTimeout(() => app.introSheet(), 450);

  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) toast('نسخة جديدة جاهزة — اقفل التطبيق وافتحه');
        });
      });
    } catch (e) { /* التسجيل بيفشل لو مش على https */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) applyTheme(); });
}

window.addEventListener('DOMContentLoaded', boot);
window.__app = app;
