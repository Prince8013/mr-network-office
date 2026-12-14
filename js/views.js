// views.js — شاشات التطبيق
import { STATUSES, STATUS_LABEL, STATUS_COLOR, ROLE_LABEL, ROLE_DESC, VERSION, esc, dueInfo, daysDiff, fmtDate, timeAgo, todayISO } from './core.js';
import { avatarSVG } from './avatars.js';
import { ICONS, el, roleCan } from './ui.js';

export const deptOf = (s, id) => s.depts.find((d) => d.id === id) || { name: 'بدون قسم', color: '#8A90AE', icon: '•' };
export const personOf = (s, id) => s.people.find((p) => p.id === id) || null;
export const openTasksOf = (s, pid) => s.tasks.filter((t) => t.ownerId === pid && t.status !== 'done');

function taskCard(t, s) {
  const p = personOf(s, t.ownerId);
  const d = deptOf(s, t.dept);
  const due = dueInfo(t.due, t.status);
  return `<button class="tcard" data-task="${t.id}">
    <h4>${esc(t.title)}</h4>
    <div class="meta">
      <span class="proj">${esc(t.project || 'بدون مشروع')}</span>
      <span class="owner">${p ? `<span class="avatar">${avatarSVG(p.avatar)}</span>${esc(p.name.split(' ')[0])}` : 'بدون مسؤول'}</span>
      <span class="due ${due.cls}">${esc(due.text)}</span>
    </div>
  </button>`;
}

/* ================= المكتب ================= */
export function viewOffice(app) {
  const s = app.state;
  const node = el(`<div>
    <div class="view-head">
      <div><h2>المكتب</h2><p>${esc(s.company.tagline || '')}</p></div>
    </div>
    <div class="office-wrap">
      <canvas id="scene"></canvas>
      <div class="office-top">
        <button class="pill on" data-mode="3d">3D</button>
        <button class="pill" data-mode="2d">لوحة 2D</button>
      </div>
      <div class="office-hint" id="office-hint">اضغط على أي حد تعرف شغله · اسحب بإصبعك تلف الغرفة</div>
      <div class="office-zones" id="office-zones"></div>
    </div>
    <div id="office-2d" style="display:none"></div>
    <div id="office-stats"></div>
  </div>`);

  const zones = node.querySelector('#office-zones');
  const zlist = [{ id: 'overview', name: 'نظرة عامة' }]
    .concat(s.depts.map((d) => ({ id: 'dept:' + d.id, name: d.name })))
    .concat([{ id: 'meeting', name: 'غرفة الاجتماعات' }, { id: 'board', name: 'لوحة المهام' }]);
  zones.innerHTML = zlist.map((z, i) => `<button class="${i === 0 ? 'on' : ''}" data-zone="${z.id}">${esc(z.name)}</button>`).join('');

  node.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    const mode = b.dataset.mode;
    node.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('on', x === b));
    const is3d = mode === '3d';
    node.querySelector('.office-wrap').style.display = is3d ? '' : 'none';
    node.querySelector('#office-2d').style.display = is3d ? 'none' : 'block';
    if (!is3d) render2D(node.querySelector('#office-2d'), app);
    app.officeMode = mode;
  }));

  zones.querySelectorAll('[data-zone]').forEach((b) => b.addEventListener('click', () => {
    zones.querySelectorAll('[data-zone]').forEach((x) => x.classList.toggle('on', x === b));
    const z = b.dataset.zone;
    if (!app.office) return;
    if (z === 'overview') app.office.focus('overview');
    else if (z === 'board') app.office.focus('board');
    else if (z === 'meeting') app.office.focus('meeting');
    else app.office.focus('dept', z.split(':')[1]);
  }));

  bindStats(node.querySelector('#office-stats'), app);

  setTimeout(() => { const h = node.querySelector('#office-hint'); if (h) h.classList.add('hide'); }, 4200);
  if (app.officeMode === '2d') {
    node.querySelector('.office-wrap').style.display = 'none';
    const d2 = node.querySelector('#office-2d');
    d2.style.display = 'block';
    render2D(d2, app);
  }
  return node;
}

export function bindStats(host, app) {
  host.innerHTML = officeStatsHTML(app);
  host.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => app.go(b.dataset.go)));
  host.querySelectorAll('[data-task]').forEach((b) => b.addEventListener('click', () => app.openTask(b.dataset.task)));
  host.querySelectorAll('[data-person]').forEach((b) => b.addEventListener('click', () => app.openPerson(b.dataset.person)));
}

export function officeStatsHTML(app) {
  const s = app.state;
  const today = todayISO();
  const list = app.tasks();
  const active = list.filter((t) => t.status !== 'done');
  const late = list.filter((t) => t.status !== 'done' && t.due && daysDiff(t.due) < 0);
  const review = list.filter((t) => t.status === 'review');
  const dueToday = list.filter((t) => t.status !== 'done' && t.due === today);
  const top = [...late, ...review, ...dueToday].filter((t, i, a) => a.indexOf(t) === i).slice(0, 3);
  return `
  <div class="row" style="gap:8px;margin-top:12px">
    <button class="card grow" data-go="work" style="text-align:start;padding:12px">
      <div class="tiny muted" style="font-weight:800">شغّال دلوقتي</div>
      <div style="font-size:22px;font-weight:850;margin-top:2px">${active.length}</div>
    </button>
    <button class="card grow" data-go="work" style="text-align:start;padding:12px">
      <div class="tiny muted" style="font-weight:800">متأخر</div>
      <div style="font-size:22px;font-weight:850;margin-top:2px;color:var(--red)">${late.length}</div>
    </button>
    <button class="card grow" data-go="work" style="text-align:start;padding:12px">
      <div class="tiny muted" style="font-weight:800">مستني قرارك</div>
      <div style="font-size:22px;font-weight:850;margin-top:2px;color:var(--violet)">${review.length}</div>
    </button>
  </div>
  <div class="sect-title"><h3>محتاج نظرة منك</h3><span class="n">${top.length} من ${active.length}</span></div>
  ${top.length ? top.map((t) => taskCard(t, s)).join('') : `<div class="card empty"><span class="em">☕</span>مفيش حاجة مستعجلة دلوقتي</div>`}
  <div class="sect-title"><h3>الفريق</h3><span class="n">${s.people.length} أشخاص</span></div>
  <div class="row" style="gap:8px;overflow-x:auto;padding-bottom:4px">
    ${s.people.map((p) => `<button data-person="${p.id}" style="flex:none;display:grid;justify-items:center;gap:5px;width:66px">
      <span class="avatar" style="width:52px;height:52px">${avatarSVG(p.avatar)}</span>
      <span class="tiny" style="font-weight:750;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:66px">${esc(p.name.split(' ')[0])}</span>
    </button>`).join('')}
  </div>`;
}

function render2D(host, app) {
  const s = app.state;
  host.className = 'office2d';
  host.innerHTML = s.depts.map((d) => {
    const ppl = s.people.filter((p) => p.dept === d.id);
    const n = s.tasks.filter((t) => t.dept === d.id && t.status !== 'done').length;
    return `<div class="zcard" data-dept="${d.id}">
      <div class="bar" style="background:${d.color}"></div>
      <div class="row"><div class="grow">
        <h4>${esc(d.name)}</h4>
        <div class="tiny muted">${esc(d.desc || '')}</div>
      </div><span class="chip">${n} شغّال</span></div>
      <div class="ppl">${ppl.map((p) => `<span class="pchip"><span class="avatar">${avatarSVG(p.avatar)}</span>${esc(p.name.split(' ')[0])}</span>`).join('') || '<span class="tiny muted">مفيش حد هنا</span>'}</div>
    </div>`;
  }).join('');
  host.querySelectorAll('[data-dept]').forEach((c) => c.addEventListener('click', () => app.openDept(c.dataset.dept)));
}

/* ================= الشغل ================= */
export function viewWork(app, tab) {
  const s = app.state;
  const role = s.settings.roleView;
  const list = app.tasks();
  const projects = Array.from(new Set(s.tasks.map((t) => t.project).filter(Boolean)));
  const curProj = s.settings.clientProject || projects[0] || '';
  const canAdd = roleCan(role, 'addTask');
  const node = el(`<div>
    <div class="view-head">
      <div><h2>الشغل</h2><p>${list.filter((t) => t.status !== 'done').length} مهمة مفتوحة من ${list.length}</p></div>
      ${canAdd ? `<button class="btn sm" data-new>${ICONS.plus} مهمة</button>` : ''}
    </div>
    <div class="seg">
      <button data-t="board" class="${tab === 'board' ? 'on' : ''}">اللوحة</button>
      <button data-t="today" class="${tab === 'today' ? 'on' : ''}">النهاردة</button>
      <button data-t="log" class="${tab === 'log' ? 'on' : ''}">التسليمات</button>
    </div>
    ${role === 'client' ? `<div class="field" style="margin:0 0 12px"><label>المشروع</label><select id="proj-sel">${projects.map((p) => `<option ${p === curProj ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div>` : ''}
    <div id="work-body"></div>
  </div>`);
  const ps = node.querySelector('#proj-sel');
  if (ps) ps.addEventListener('change', () => { app.state.settings.clientProject = ps.value; app.save(); app.go('work/' + tab); });
  node.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => app.go('work/' + b.dataset.t)));
  const nb = node.querySelector('[data-new]');
  if (nb) nb.addEventListener('click', () => app.newTask());
  const body = node.querySelector('#work-body');

  if (tab === 'today') {
    const today = todayISO();
    const late = list.filter((t) => t.status !== 'done' && t.due && daysDiff(t.due) < 0);
    const due = list.filter((t) => t.status !== 'done' && t.due === today);
    const review = list.filter((t) => t.status === 'review');
    const group = (cls, title, list) => `<div class="tgroup">
      <div class="tgroup-h ${cls}"><b>${title}</b><span class="c">${list.length}</span></div>
      ${list.length ? list.map((t) => taskCard(t, s)).join('') : `<div class="card empty" style="padding:18px">مفيش حاجة هنا</div>`}
    </div>`;
    body.innerHTML = group('red', 'متأخر', late) + group('violet', 'مستني قرارك', review) + group('amber', 'مستحق النهاردة', due);
  } else if (tab === 'log') {
    const log = [];
    list.forEach((t) => (t.handoffs || []).forEach((h) => log.push({ t, h })));
    log.sort((a, b) => b.h.at - a.h.at);
    body.innerHTML = log.length ? log.map(({ t, h }) => {
      const from = deptOf(s, h.from), to = deptOf(s, h.to);
      return `<div class="card" data-task="${t.id}" style="cursor:pointer">
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <span class="chip"><span class="d" style="background:${from.color}"></span>${esc(from.name)}</span>
          <span style="color:var(--ink3)">←</span>
          <span class="chip"><span class="d" style="background:${to.color}"></span>${esc(to.name)}</span>
          <span class="tiny muted" style="margin-inline-start:auto">${timeAgo(h.at)}</span>
        </div>
        <div style="font-weight:750;font-size:13.5px;margin-top:7px">${esc(t.title)}</div>
        ${h.note ? `<div class="small muted" style="margin-top:3px">${esc(h.note)}</div>` : ''}
      </div>`;
    }).join('') : `<div class="card empty"><span class="em">⇄</span>مفيش تسليمات لسه.<br>أي مهمة تتحول من قسم لقسم بتتسجل هنا.</div>`;
    body.querySelectorAll('[data-task]').forEach((b) => b.addEventListener('click', () => app.openTask(b.dataset.task)));
  } else {
    body.innerHTML = `<div class="kanban">${STATUSES.map((st) => {
      const items = list.filter((t) => t.status === st);
      return `<div class="kcol">
        <div class="kcol-head"><span class="d" style="width:8px;height:8px;border-radius:50%;background:${STATUS_COLOR[st]}"></span>
          <b>${STATUS_LABEL[st]}</b><span class="c">${items.length}</span></div>
        <div class="kcol-body">${items.map((t) => taskCard(t, s)).join('') || '<div class="tiny muted" style="padding:6px 4px">فاضي</div>'}</div>
        ${canAdd ? `<button class="kadd" data-new-col="${st}" style="margin-top:8px">+ مهمة</button>` : ''}
      </div>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-task]').forEach((b) => b.addEventListener('click', () => app.openTask(b.dataset.task)));
    body.querySelectorAll('[data-new-col]').forEach((b) => b.addEventListener('click', () => app.newTask(b.dataset.newCol)));
  }
  return node;
}

/* ================= الفريق ================= */
export function viewTeam(app, tab) {
  const s = app.state;
  const role = s.settings.roleView;
  const canEdit = role === 'owner';
  const node = el(`<div>
    <div class="view-head">
      <div><h2>الفريق</h2><p>${s.people.length} أشخاص · ${s.depts.length} أقسام</p></div>
      ${canEdit ? `<button class="btn sm" data-add>${ICONS.plus} ${tab === 'depts' ? 'قسم' : 'شخص'}</button>` : ''}
    </div>
    <div class="seg">
      <button data-t="people" class="${tab !== 'depts' ? 'on' : ''}">الأشخاص</button>
      <button data-t="depts" class="${tab === 'depts' ? 'on' : ''}">الأقسام</button>
    </div>
    <div id="team-body"></div>
  </div>`);
  node.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => app.go('team/' + b.dataset.t)));
  const ab = node.querySelector('[data-add]');
  if (ab) ab.addEventListener('click', () => (tab === 'depts' ? app.newDept() : app.newPerson()));
  const body = node.querySelector('#team-body');

  if (tab === 'depts') {
    body.innerHTML = `<div class="plist">${s.depts.map((d) => {
      const n = s.people.filter((p) => p.dept === d.id).length;
      const open = s.tasks.filter((t) => t.dept === d.id && t.status !== 'done').length;
      return `<button class="drow" data-dept="${d.id}">
        <span class="ic" style="background:${d.color}">${esc(d.icon || '•')}</span>
        <span class="grow"><span class="nm">${esc(d.name)}</span>
        <span class="rl" style="display:block">${esc(d.desc || '')}</span></span>
        <span class="ct">${n} · ${open} شغّال</span>
      </button>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-dept]').forEach((b) => b.addEventListener('click', () => app.openDept(b.dataset.dept)));
  } else {
    body.innerHTML = `<div class="plist">${s.people.map((p) => {
      const d = deptOf(s, p.dept);
      const n = openTasksOf(s, p.id).length;
      return `<button class="prow" data-person="${p.id}">
        <span class="avatar" style="width:48px;height:48px">${avatarSVG(p.avatar)}</span>
        <span class="grow"><span class="nm">${esc(p.name)}</span>
        <span class="rl" style="display:block">${esc(p.role)} · ${esc(d.name)}</span></span>
        <span class="ct">${n}</span>
      </button>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-person]').forEach((b) => b.addEventListener('click', () => app.openPerson(b.dataset.person)));
  }
  return node;
}

/* ================= العملاء المحتملين ================= */
const LEAD_STATUS = ['جديد', 'كلام', 'عرض سعر', 'مكسوب', 'خسران'];
export function viewLeads(app) {
  const s = app.state;
  const role = s.settings.roleView;
  const node = el(`<div>
    <div class="view-head">
      <div><h2>عملاء محتملين</h2><p>${s.leads.length} اسم في القائمة</p></div>
      ${role === 'owner' ? `<button class="btn sm" data-add>${ICONS.plus} اسم</button>` : ''}
    </div>
    <div id="leads-body"></div>
  </div>`);
  const body = node.querySelector('#leads-body');
  const ab = node.querySelector('[data-add]');
  if (ab) ab.addEventListener('click', () => app.editLead(null));
  if (!s.leads.length) {
    body.innerHTML = `<div class="card empty"><span class="em">★</span>مفيش عملاء محتملين.<br>ده الجزء الاختياري — ضيف أول اسم لما تحتاجه.</div>`;
  } else {
    body.innerHTML = `<div class="plist">${s.leads.slice().sort((a, b) => b.at - a.at).map((l) => `
      <button class="card" data-lead="${l.id}" style="text-align:start;width:100%">
        <div class="row"><div class="grow">
          <div style="font-weight:800;font-size:14.5px">${esc(l.name)}</div>
          <div class="tiny muted" style="margin-top:2px">${esc(l.source || '')} · ${timeAgo(l.at)}</div>
        </div>
        <span class="chip ${l.status === 'مكسوب' ? 'done' : ''}">${esc(l.status)}</span></div>
        ${l.value ? `<div class="small" style="margin-top:6px;font-weight:750">${l.value.toLocaleString('en-US')} ج.م</div>` : ''}
        ${l.note ? `<div class="small muted" style="margin-top:4px">${esc(l.note)}</div>` : ''}
      </button>`).join('')}</div>`;
    body.querySelectorAll('[data-lead]').forEach((b) => b.addEventListener('click', () => app.editLead(b.dataset.lead)));
  }
  return node;
}

/* ================= الإعدادات ================= */
export function viewSettings(app) {
  const s = app.state;
  const role = s.settings.roleView;
  const save = app.saveInfo();
  const node = el(`<div>
    <div class="view-head"><div><h2>الإعدادات</h2><p>النسخة ${VERSION}</p></div></div>

    <div class="sect-title"><h3>وضع العرض</h3><span class="n">${ROLE_LABEL[role]}</span></div>
    <div class="seg" id="role-seg">
      ${['owner', 'team', 'client'].map((r) => `<button data-role="${r}" class="${role === r ? 'on' : ''}">${ROLE_LABEL[r]}</button>`).join('')}
    </div>
    <div class="note info">${esc(ROLE_DESC[role])}<br><b>دي طريقة عرض على نفس الجهاز — مفيش حسابات ولا كلمات سر ولا صلاحيات مفروضة.</b></div>

    <div class="sect-title"><h3>المظهر</h3></div>
    <div class="seg" id="theme-seg">
      ${[['light', 'فاتح'], ['dark', 'داكن'], ['auto', 'تلقائي']].map(([v, l]) => `<button data-theme="${v}" class="${s.settings.theme === v ? 'on' : ''}">${l}</button>`).join('')}
    </div>

    <div class="sect-title"><h3>البيانات</h3><span class="n">محفوظة على الجهاز</span></div>
    <div class="set-list">
      <div class="set-item"><span class="ic">${ICONS.data}</span><span class="grow"><span class="tt">آخر حفظ</span>
        <span class="ss">${save.at ? timeAgo(save.at) + ' · ' + (save.ok ? 'تمام' : 'فشل: ' + esc(save.error)) : 'لسه محصلش'}</span></span>
        <span class="end">${(save.bytes / 1024).toFixed(0)} ك.ب</span></div>
      <button class="set-item" id="exp"><span class="ic">${ICONS.down}</span><span class="grow"><span class="tt">تصدير نسخة</span>
        <span class="ss">ملف JSON ينقل كل الشغل لجهاز تاني</span></span><span class="end">${ICONS.chev}</span></button>
      <button class="set-item" id="imp"><span class="ic">${ICONS.up}</span><span class="grow"><span class="tt">استيراد نسخة</span>
        <span class="ss">بيستبدل اللي على الجهاز ده بالملف</span></span><span class="end">${ICONS.chev}</span></button>
      <button class="set-item" id="wipe"><span class="ic" style="background:rgba(244,63,94,.12)">${ICONS.trash}</span><span class="grow"><span class="tt" style="color:var(--red)">مسح كل البيانات</span>
        <span class="ss">يرجّع البيانات التجريبية من الأول</span></span><span class="end">${ICONS.chev}</span></button>
    </div>
    <input type="file" id="impfile" accept="application/json,.json" hidden>

    <div class="sect-title"><h3>عن التطبيق</h3></div>
    <div class="set-list">
      <button class="set-item" id="truth"><span class="ic">${ICONS.info}</span><span class="grow"><span class="tt">إيه اللي بيشتغل وإيه اللي لأ</span>
        <span class="ss">بصراحة، من غير مبالغة</span></span><span class="end">${ICONS.chev}</span></button>
      <button class="set-item" id="install"><span class="ic">${ICONS.home}</span><span class="grow"><span class="tt">تسطيبه على الشاشة الرئيسية</span>
        <span class="ss">آيفون وأندرويد</span></span><span class="end">${ICONS.chev}</span></button>
      <div class="set-item"><span class="ic">${ICONS.user}</span><span class="grow"><span class="tt">${esc(s.company.name)}</span>
        <span class="ss">${esc(s.company.tagline || '')}</span></span><span class="end">v${VERSION}</span></div>
    </div>
    <div class="note warn" style="margin-top:14px">البيانات بتتخزن في المتصفح ده بس. مفيش سيرفر، مفيش مزامنة بين الأجهزة، ومفيش حسابات. للنقل استخدم تصدير واستيراد.</div>
  </div>`);

  node.querySelectorAll('[data-role]').forEach((b) => b.addEventListener('click', () => app.setRole(b.dataset.role)));
  node.querySelectorAll('[data-theme]').forEach((b) => b.addEventListener('click', () => app.setTheme(b.dataset.theme)));
  node.querySelector('#exp').addEventListener('click', () => app.exportData());
  node.querySelector('#imp').addEventListener('click', () => node.querySelector('#impfile').click());
  node.querySelector('#impfile').addEventListener('change', (e) => app.importData(e.target.files[0]));
  node.querySelector('#wipe').addEventListener('click', () => app.wipeData());
  node.querySelector('#truth').addEventListener('click', () => app.truthSheet());
  node.querySelector('#install').addEventListener('click', () => app.installSheet());
  return node;
}
