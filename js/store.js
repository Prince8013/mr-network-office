// store.js — تخزين حقيقي على الجهاز (IndexedDB) + تصدير/استيراد
import { makeSeed, uid } from './core.js';

const DB_NAME = 'mrn-office';
const DB_VERSION = 1;
const STORE = 'kv';
const KEY = 'state';

let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

export async function idbGet(key = KEY) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readonly');
    const r = tx.objectStore(STORE).get(key);
    r.onsuccess = () => resolve(r.result || null);
    r.onerror = () => reject(r.error);
  });
}
export async function idbSet(val, key = KEY) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(val, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export function migrate(s) {
  const seed = makeSeed();
  if (!s || typeof s !== 'object') return seed;
  const out = {
    version: 1,
    company: s.company && s.company.name ? s.company : seed.company,
    depts: Array.isArray(s.depts) ? s.depts : seed.depts,
    people: Array.isArray(s.people) ? s.people : seed.people,
    tasks: Array.isArray(s.tasks) ? s.tasks : seed.tasks,
    leads: Array.isArray(s.leads) ? s.leads : [],
    settings: Object.assign({ roleView: 'owner', theme: 'auto', introSeen: true }, s.settings || {})
  };
  out.tasks = out.tasks.map((t) => Object.assign({ handoffs: [], notes: '', project: '', output: '', status: 'new' }, t));
  out.people = out.people.map((p) => Object.assign({ responsibilities: [], avatar: {} }, p));
  return out;
}

export async function loadState() {
  // التخزين ممكن يرفض (وضع خاص) أو يعلّق (بعض المتصفحات بتمنع IndexedDB من غير خطأ).
  // في الحالتين التطبيق بيفتح في الذاكرة بدل ما يقف على شاشة التحميل للأبد.
  let storageError = '';
  let raw = null;
  try {
    raw = await Promise.race([
      idbGet(),
      new Promise((resolve) => setTimeout(() => resolve('timeout'), 3000))
    ]);
    if (raw === 'timeout') {
      raw = null;
      storageError = 'التخزين على الجهاز مش بيرد';
    }
  } catch (e) {
    raw = null;
    storageError = String((e && e.message) || e);
  }
  if (storageError) {
    return { state: makeSeed(), fresh: true, storageError };
  }
  if (!raw) {
    const seed = makeSeed();
    try { await idbSet(seed); } catch (e) { /* الحفظ هيفشل برضه، وهنبين الحالة */ }
    return { state: seed, fresh: true };
  }
  return { state: migrate(raw), fresh: false };
}

// حفظ تلقائي مؤجَّل
let timer = null;
let lastStatus = { at: 0, ok: true, error: '' };
const listeners = new Set();
export function onSaveStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function saveStatus() { return lastStatus; }

export function queueSave(getState) {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      await idbSet(getState());
      lastStatus = { at: Date.now(), ok: true, error: '' };
    } catch (e) {
      lastStatus = { at: Date.now(), ok: false, error: String(e && e.message || e) };
    }
    listeners.forEach((f) => f(lastStatus));
  }, 260);
}

export async function saveNow(state) {
  clearTimeout(timer);
  try {
    await idbSet(state);
    lastStatus = { at: Date.now(), ok: true, error: '' };
  } catch (e) {
    lastStatus = { at: Date.now(), ok: false, error: String(e && e.message || e) };
  }
  listeners.forEach((f) => f(lastStatus));
  return lastStatus;
}

// ---------- تصدير / استيراد ----------
export function exportFile(state) {
  const payload = { app: 'mr-network-office', version: state.version || 1, exportedAt: new Date().toISOString(), state };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  a.href = url;
  a.download = `mr-network-office-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function readImport(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  const s = data && data.state ? data.state : data;
  if (!s || typeof s !== 'object' || !Array.isArray(s.tasks) || !Array.isArray(s.people)) {
    throw new Error('الملف مش نسخة احتياطية صالحة من التطبيق.');
  }
  return migrate(s);
}

export async function wipe() {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).clear();
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export function estimateBytes(state) {
  try { return new Blob([JSON.stringify(state)]).size; } catch { return 0; }
}
export { uid };
