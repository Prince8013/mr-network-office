// ui.js — عناصر الواجهة المشتركة: شيت، توست، تأكيد، أيقونات
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const ICONS = {
  office: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><path d="M5 21V8l7-4 7 4v13"/><path d="M9 21v-5h6v5"/><path d="M9 11h.01M15 11h.01"/></svg>',
  work: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="5" height="16" rx="1.6"/><rect x="10" y="4" width="5" height="10" rx="1.6"/><rect x="17" y="4" width="4" height="13" rx="1.6"/></svg>',
  team: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.2 2.7-5.4 6-5.4s6 2.2 6 5.4"/><circle cx="17.5" cy="9" r="2.4"/><path d="M16 14.4c3 .2 5 2.3 5 5.1"/></svg>',
  leads: '<svg viewBox="0 0 24 24"><path d="M12 3l2.3 5.4 5.7.5-4.3 3.8 1.3 5.6L12 15.6 7 18.3l1.3-5.6L4 8.9l5.7-.5z"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 3v13"/><path d="M7 12l5 5 5-5"/><path d="M4 21h16"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 17V4"/><path d="M7 8l5-5 5 5"/><path d="M4 21h16"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>',
  move: '<svg viewBox="0 0 24 24"><path d="M4 12h14"/><path d="M13 7l5 5-5 5"/></svg>',
  data: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 8h.01"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 1 0-5.6l2-2a4 4 0 0 1 5.6 5.6l-1 1"/><path d="M14 10a4 4 0 0 1 0 5.6l-2 2A4 4 0 0 1 6.4 12l1-1"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/></svg>'
};

let toastTimer = null;
export function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.innerHTML = `<div class="t"></div>`;
  t.querySelector('.t').textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2100);
}

let sheetSeq = 0;
export function sheet({ title, body, footer, onClose, size }) {
  const root = $('#sheet-root');
  root.innerHTML = '';
  const id = 'sh' + (++sheetSeq);
  const back = el('<div class="sheet-back"></div>');
  const wrap = el(`<div class="sheet" role="dialog" aria-modal="true"></div>`);
  wrap.innerHTML = `
    <div class="sheet-grab"></div>
    <div class="sheet-head"><h3></h3><button class="sheet-x" aria-label="إغلاق">${ICONS.close}</button></div>
    <div class="sheet-body"></div>`;
  wrap.querySelector('h3').textContent = title || '';
  const bodyEl = wrap.querySelector('.sheet-body');
  if (typeof body === 'string') bodyEl.innerHTML = body;
  else if (body) bodyEl.appendChild(body);
  if (footer) {
    const f = el('<div class="sheet-foot"></div>');
    if (typeof footer === 'string') f.innerHTML = footer; else f.appendChild(footer);
    wrap.appendChild(f);
  }
  root.appendChild(back);
  root.appendChild(wrap);
  document.body.classList.add('sheet-open');
  requestAnimationFrame(() => root.classList.add('open'));

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    root.classList.remove('open');
    document.body.classList.remove('sheet-open');
    setTimeout(() => { if (root.classList.contains('open')) return; root.innerHTML = ''; }, 320);
    if (onClose) onClose();
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  document.addEventListener('keydown', onKey);
  back.addEventListener('click', close);
  wrap.querySelector('.sheet-x').addEventListener('click', close);
  return { close, body: bodyEl, root: wrap, id };
}

export function confirmBox({ title, text, ok = 'تأكيد', cancel = 'إلغاء', danger = false }) {
  return new Promise((resolve) => {
    const back = el(`<div class="modal-back"><div class="modal">
      <h3></h3><p></p>
      <div class="acts"><button class="btn ghost" data-x></button><button class="btn ${danger ? 'danger' : ''}" data-ok></button></div>
    </div></div>`);
    back.querySelector('h3').textContent = title;
    back.querySelector('p').textContent = text || '';
    back.querySelector('[data-x]').textContent = cancel;
    back.querySelector('[data-ok]').textContent = ok;
    document.body.appendChild(back);
    requestAnimationFrame(() => back.classList.add('on'));
    const done = (v) => {
      back.classList.remove('on');
      setTimeout(() => back.remove(), 220);
      resolve(v);
    };
    back.querySelector('[data-x]').addEventListener('click', () => done(false));
    back.querySelector('[data-ok]').addEventListener('click', () => done(true));
    back.addEventListener('click', (e) => { if (e.target === back) done(false); });
  });
}

export function roleCan(role, action) {
  if (role === 'owner') return true;
  if (role === 'team') return ['status', 'addTask', 'editTask', 'handoff', 'review'].includes(action);
  return false;
}
